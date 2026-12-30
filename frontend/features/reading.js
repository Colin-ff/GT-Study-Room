import { normalize, countWords, isCorrect } from "../domain/answers.js";
import {
  escapeHtml,
  highlightedText,
  renderEvidenceText,
} from "../shared/html.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createReadingFeature(context) {
  const { data, session, vocabulary, document, actions, services } = context;
  const $ = (selector) => document.querySelector(selector);
  const questions = data.groups.flatMap((group) => group.questions);
  function renderNumbers() {
    $("#numbers").innerHTML =
      session.mode === "reading"
        ? questions
            .filter(actions.matchesFilter)
            .map((question) => {
              const active = actions.attempt();
              const answered = Boolean(normalize(active.answers[question.id]));
              const result = active.submittedAt
                ? isCorrect(question, active.answers)
                  ? "right"
                  : "wrong"
                : "";
              const flag = active.flags?.[question.id];
              return `<button data-jump="${question.id}" class="${answered ? "answered" : ""} ${flag ? "flagged" : ""} ${result}" aria-label="Question ${question.id}${flag ? ", flagged" : ""}" aria-current="${question.id === session.currentQuestion}">${question.id}</button>`;
            })
            .join("")
        : "";
  }

  function renderSummary() {
    const active = actions.attempt();
    const summary = $("#summary");
    summary.hidden = !active.submittedAt;
    summary.textContent =
      session.mode === "reading"
        ? `Reading score · ${services.grade(active.answers)} / 40`
        : `Writing saved · Task 1: ${countWords(active.drafts[0])} words · Task 2: ${countWords(active.drafts[1])} words`;
    if (session.review)
      summary.textContent = "Past attempt · " + summary.textContent;
  }

  function renderPassage() {
    session.selection = [];
    const group = data.groups[session.groupIndex];
    const passage = data.passages[group.passage];
    const target = $("#passage");
    const explanation = actions.hasReview()
      ? data.explanations[session.currentQuestion]
      : null;
    const notGiven =
      questions.find((question) => question.id === session.currentQuestion)
        ?.answer === "NOT GIVEN";
    const label = explanation
      ? `<p class="review-label">Q${session.currentQuestion} · ${notGiven ? "Relevant text · the passage does not confirm the claim" : "Answer evidence"}</p>`
      : "";
    const titleKey = `${group.passage}:title`;
    target.innerHTML =
      label +
      `<h1 data-highlight-key="${titleKey}">${highlightedText(passage.title, actions.attempt().highlights[titleKey] || [], 0, passage.title.length)}</h1>` +
      passage.blocks
        .map((block, i) => {
          const ranges =
            actions.attempt().highlights[`${group.passage}:${i}`] || [];
          const heading = passage.headings?.[i] || "";
          const letter = passage.labels?.[i];
          const boundary = Math.max(heading.length, letter ? 1 : 0);
          const excerpts = (explanation?.evidence || [])
            .filter(([index]) => index === i)
            .map(([, text]) => text);
          const details = passage.details?.[i] || [];
          let cursor = boundary;
          let body = "";
          for (let n = 0; n < details.length; n++) {
            const { start, label = "" } = details[n];
            if (cursor < start)
              body += renderEvidenceText(
                block,
                ranges,
                cursor,
                start,
                excerpts,
              );
            const end = details[n + 1]?.start ?? block.length;
            body +=
              '<span class="passage-detail">' +
              (label
                ? "<strong>" +
                  renderEvidenceText(
                    block,
                    ranges,
                    start,
                    start + label.length,
                    excerpts,
                  ) +
                  "</strong>"
                : "") +
              renderEvidenceText(
                block,
                ranges,
                start + label.length,
                end,
                excerpts,
              ) +
              "</span>";
            cursor = end;
          }
          if (cursor < block.length)
            body += renderEvidenceText(
              block,
              ranges,
              cursor,
              block.length,
              excerpts,
            );
          const badge = letter
            ? `<strong class="passage-letter">${renderEvidenceText(block, ranges, 0, 1, excerpts)}</strong>`
            : "";
          if (!heading)
            return `<p data-highlight-key="${group.passage}:${i}" data-block="${i}">${badge}${body}</p>`;

          const title = renderEvidenceText(
            block,
            ranges,
            letter ? 1 : 0,
            boundary,
            excerpts,
          );
          const className =
            boundary === block.length ? ' class="passage-heading-only"' : "";
          return `<p data-highlight-key="${group.passage}:${i}" data-block="${i}"${className}><strong class="passage-subheading" role="heading" aria-level="2">${badge}${title}</strong>${body}</p>`;
        })
        .join("");
    actions.updateSelectionTools();
  }

  function questionContent(group, active, all = false) {
    return `<h2>${group.kind}</h2><p class="muted">${escapeHtml(group.instruction)}</p>
        ${group.kind === "True / False / Not Given" ? '<p class="muted"><strong>TRUE</strong> if the statement agrees with the information<br><strong>FALSE</strong> if it contradicts the information<br><strong>NOT GIVEN</strong> if there is no information on this</p>' : ""}
        ${actions.groupQuestions(group, active, all)}`;
  }

  function renderReading() {
    vocabulary.closeWriting();
    session.selection = [];
    const active = actions.attempt();
    const group = data.groups[session.groupIndex];
    const translate = actions.translationAvailable();
    actions.renderReviewFilters();
    $("#sections").innerHTML = data.groups
      .map(
        (item, index) =>
          `<button data-group="${index}" aria-pressed="${index === session.groupIndex}">Q${item.first}–${item.last}</button>`,
      )
      .join("");
    actions.renderNumbers();
    $("#workspace").innerHTML = `
      <section class="panel"><div class="panel-bar"><span class="eyebrow">Reading passage</span>
        <div class="panel-tools legacy-annotation-tools">
          <button id="highlight" class="highlight-split" title="Left half yellow · Right half green · Arrow keys choose a colour" aria-label="Highlight selection" disabled>Highlight selection</button>
          <div class="clear-tools">
            <button id="clear-highlights" class="clear-toggle" aria-haspopup="menu" aria-expanded="false" aria-controls="clear-menu" disabled>Clear<svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>
            <div id="clear-menu" class="clear-menu" role="menu" aria-label="Clear highlights" hidden>
              <button id="clear-selection" role="menuitem" disabled>Clear selected highlight</button>
              <button id="clear-all" role="menuitem" title="Clear all highlights in this passage and its questions" disabled>Clear all highlights</button>
            </div>
          </div>
        </div>
        <button type="button" id="open-vocabulary" class="vocabulary-link legacy-vocabulary-link" ${session.isMock && !active.submittedAt ? "hidden" : ""}>Vocabulary</button>
        ${translate ? `<div class="translate-tools legacy-translate-tools" lang="zh">
          <button type="button" id="translate-menu-toggle" aria-haspopup="menu"
            aria-expanded="false" aria-controls="translate-menu">一键翻译 ▾</button>
          <div class="clear-menu" id="translate-menu" role="menu" aria-label="一键翻译" hidden>
            <button id="translate-yellow" role="menuitem" data-translate="yellow">翻译黄色标注</button>
            <button id="translate-green" role="menuitem" data-translate="green">翻译绿色标注</button>
            <button id="translate-all" role="menuitem" data-translate="all">翻译全部标注</button>
          </div>
        </div><span id="translation-progress" lang="zh" role="status"></span>` : ""}
        <span id="vocab-selection-status" role="status"></span>
      </div><article class="scroll passage" id="passage"></article></section>
      <div id="selection-tools" role="group" aria-label="Selected text actions" hidden>
        <button type="button" data-highlight-color="yellow" aria-label="Highlight yellow" title="Highlight yellow"></button>
        <button type="button" data-highlight-color="green" aria-label="Highlight green" title="Highlight green"></button>
        <button type="button" id="selection-clear" class="selection-clear-action" aria-label="清除所选高亮" title="清除所选高亮" disabled><svg viewBox="0 0 16 16" aria-hidden="true"><path d="m5 2 9 9-3 3-9-9zM2 13l2-1" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg><span>清除高亮</span></button>
        ${translate ? '<button type="button" id="translate-word" lang="zh" hidden>翻译</button>' : ""}
        <button type="button" id="save-vocabulary" aria-label="Add to vocabulary">+ 收词</button>
        ${translate ? '<div id="word-translation" lang="zh" role="status"></div>' : ""}
      </div>
      <section class="panel"><div class="panel-bar"><span class="eyebrow">Questions ${group.first}–${group.last}</span><span class="muted" id="reading-progress"></span></div>
        <div class="scroll" id="questions">${actions.questionContent(group, active)}</div>
        ${
          actions.hasReview()
            ? `<aside id="review-chat" class="review-chat" lang="zh" aria-labelledby="review-chat-title" hidden>
          <div class="dialog-head"><h3 id="review-chat-title">题目解析</h3><button type="button" data-close-chat>关闭</button></div>
          <p class="muted">可以问这篇原文里的词、短语、句意，也可以问本篇其他题。</p>
          <div class="review-messages" role="log" aria-live="polite" aria-label="解析对话"></div>
          <div class="actions"><button type="button" data-ask="为什么选这个">为什么选这个</button><button type="button" data-ask="为什么不选其他">为什么不选其他</button><button type="button" data-ask="这题原文什么意思">原文怎么理解</button><button type="button" data-ask="关键词">关键词</button></div>
          <form id="review-chat-form"><input aria-label="追问本题" maxlength="180" placeholder="例如：这句话怎么理解？" required><button type="submit">发送</button></form>
        </aside>`
            : ""
        }</section>`;
    actions.renderQuestionHighlights();
    actions.renderPassage();
    actions.renderChat();
    actions.updateProgress();
    if (!actions.vocabularyAvailable()) vocabulary.closeReading();
    else if (vocabulary.isOpen() || (translate && active.submittedAt && session.vocabularyReview !== active))
      actions.openPassageVocabulary(undefined, false);
    session.vocabularyReview = active.submittedAt ? active : null;
  }

  function updateProgress() {
    $("#reading-progress").textContent =
      questions.filter((question) =>
        normalize(actions.attempt().answers[question.id]),
      ).length + " / 40 answered";
  }

  return {
    questionContent,
    renderNumbers,
    renderSummary,
    renderPassage,
    renderReading,
    updateProgress,
  };
}
