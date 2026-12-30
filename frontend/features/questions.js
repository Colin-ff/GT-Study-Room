import { isCorrect } from "../domain/answers.js";
import { escapeHtml } from "../shared/html.js";
import { createQuestionRegistry } from "../questions/registry.js";
import { examExtensions } from "../config/exam-extensions.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createQuestionsFeature(context) {
  const { document, actions } = context;
  const $ = (selector) => document.querySelector(selector);
  const registry = createQuestionRegistry(
    context.questionRenderers || examExtensions.questionRenderers,
  );
  function answerBox(number, active) {
    return `<input class="blank" data-answer="${number}" aria-label="Answer ${number}" autocomplete="off"
      spellcheck="false" value="${escapeHtml(active.answers[number] || "")}" ${active.submittedAt ? "disabled" : ""}>`;
  }

  function flagButton(number, active) {
    return active.submittedAt
      ? ""
      : `<button class="flag" data-flag="${number}" aria-label="Flag question ${number}"
      aria-pressed="${Boolean(active.flags?.[number])}">Flag</button>`;
  }

  function resultMarkup(question, active) {
    const correct = isCorrect(question, active.answers);
    return (
      `<p class="key ${correct ? "right-text" : "wrong-text"}">${correct ? "Correct" : "Incorrect"} · Your answer:
      ${escapeHtml(active.answers[question.id] || "—")} · Answer key: <strong>${escapeHtml(question.answer)}</strong></p>` +
      (active.flags?.[question.id]
        ? '<span class="review-flag">Flagged</span>'
        : "") +
      (actions.hasReview()
        ? `<div class="review-actions"><button data-evidence="${question.id}">Locate evidence</button><button data-explain="${question.id}" lang="zh">题目解析</button></div>`
        : "")
    );
  }

  function worksheetMarkup(group, active) {
    const [title, ...blocks] = group.worksheet;
    const contents = blocks
      .map((block) => {
        const escaped = escapeHtml(block).replace(
          /\[\[(\d+)\]\]/g,
          (_, id) =>
            `<span class="worksheet-blank" id="q${id}" tabindex="-1"><strong class="qnum">${id}</strong>${actions.answerBox(id, active)}${actions.flagButton(id, active)}</span>`,
        );
        const bullet = /^[\u2022\ufffd]\s*/.test(block);
        const body = bullet ? escaped.replace(/^[\u2022\ufffd]\s*/, "") : escaped;
        return `<p class="worksheet-row${bullet ? " worksheet-bullet" : ""}">${
          bullet ? `<span class="worksheet-bullet-mark" aria-hidden="true">\u2022</span>` : ""
        }<span>${body}</span></p>`;
      })
      .join("");
    const results = active.submittedAt
      ? group.questions
          .filter(actions.matchesFilter)
          .map(
            (question) =>
              `<div class="q" id="review-q${question.id}" tabindex="-1"><strong class="qnum">${question.id}.</strong>${actions.resultMarkup(question, active)}</div>`,
          )
          .join("")
      : "";
    return `<section class="worksheet ${group.kind === "Flow-chart completion" ? "flow" : ""}" aria-label="Questions ${group.first}–${group.last}">
      <header class="worksheet-header"><div class="worksheet-kicker">${escapeHtml(group.kind)}</div><h3>${escapeHtml(title)}</h3><span class="worksheet-range">Questions ${group.first}–${group.last}</span></header>
      <div class="worksheet-body">${contents}</div>
    </section>${results}`;
  }

  function questionMarkup(question, group, active) {
    const number = question.id;
    const answer = active.answers[number] || "";
    const disabled = active.submittedAt ? "disabled" : "";
    const box = actions.answerBox(number, active);
    const prompt = escapeHtml(question.text);
    const text = prompt.includes("[[blank]]")
      ? prompt.replace("[[blank]]", box)
      : prompt;
    const options = group.choices
      .map((choice) => {
        const description = question.options?.[choice];
        return `<label><input type="radio" name="q${number}" data-answer="${number}" value="${escapeHtml(choice)}"
        ${answer === choice ? "checked" : ""} ${disabled}> ${escapeHtml(choice)}${description ? " · " + escapeHtml(description) : ""}</label>`;
      })
      .join("");
    const result = active.submittedAt
      ? actions.resultMarkup(question, active)
      : "";
    return (
      question.leads
        .map((lead) => `<p class="notes-lead">${escapeHtml(lead)}</p>`)
        .join("") +
      `<div class="q" id="q${number}" tabindex="-1"><div class="qtop">
        <span class="qnum">${number}.</span><p class="qtext">${text}</p>${actions.flagButton(number, active)}
        </div>${
          options
            ? `<div class="options ${question.options?.A ? "long" : ""}" role="group" aria-label="Answer ${number}">${options}</div>`
            : prompt.includes("[[blank]]")
              ? ""
              : `<div class="options">${box}</div>`
        }${result}</div>`
    );
  }

  function groupQuestions(group, active, all = false) {
    const matchesFilter = all ? () => true : actions.matchesFilter;
    const visibleQuestions = group.questions.filter(matchesFilter);
    if (!visibleQuestions.length)
      return '<p class="muted">No matching questions in this group.</p>';
    return registry.render({
      group,
      active,
      visibleQuestions,
      questionMarkup,
      worksheetMarkup,
      answerBox: actions.answerBox,
      flagButton: actions.flagButton,
      resultMarkup: actions.resultMarkup,
      matchesFilter,
    });
  }

  return {
    answerBox,
    flagButton,
    resultMarkup,
    worksheetMarkup,
    questionMarkup,
    groupQuestions,
  };
}
