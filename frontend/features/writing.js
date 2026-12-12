import { countWords } from "../domain/answers.js";
import { escapeHtml } from "../shared/html.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createWritingFeature(context) {
  const { data, session, vocabulary, document, actions } = context;
  const $ = (selector) => document.querySelector(selector);
  function writingPromptMarkup(prompt) {
    const lines = prompt
      .trim()
      .split(/\r?\n/)
      .map((line) => line.trim());
    const heading = lines.shift();
    const timeIndex = lines.findIndex((line) =>
      /^You should spend about /i.test(line),
    );
    const essay = /TASK 2$/i.test(heading);
    const essayIntro = essay
      ? lines.findIndex((line) =>
          /^Write about the following topic/i.test(line),
        )
      : -1;
    const introIndex = essayIntro >= 0 ? essayIntro : timeIndex;
    const requirementsIndex = lines.findIndex((line) =>
      /^(?:Give reasons for your answer|Write at least \d+ words)/i.test(line),
    );
    if (introIndex < 0 || requirementsIndex <= introIndex)
      return `<p class="writing-plain">${escapeHtml(prompt)}</p>`;

    const paragraphs = (text) =>
      text
        .trim()
        .split(/\n{2,}/)
        .filter(Boolean)
        .map(
          (paragraph) => `<p>${escapeHtml(paragraph.replace(/\n/g, " "))}</p>`,
        )
        .join("");
    const topic = lines
      .slice(introIndex + 1, requirementsIndex)
      .join("\n")
      .replace(/\n(?=Write (?:a letter|an email))/gi, "\n\n");
    const [context, ...bullets] = topic.split(/\n\s*[•●]\s*/);
    const list = bullets.length
      ? `<ul>${bullets.map((item) => `<li>${escapeHtml(item.replace(/\s+/g, " ").trim())}</li>`).join("")}</ul>`
      : "";
    const requirements = lines.slice(requirementsIndex);
    const end = requirements.findIndex((line) =>
      essay ? /^Write at least \d+ words/i.test(line) : /^Dear\b/i.test(line),
    );
    const salutation =
      !essay && end >= 0
        ? requirements[end].replace(/^Dear\s{2,},$/, "Dear …,")
        : "";
    const rules =
      end < 0 ? requirements : requirements.slice(0, end + (essay ? 1 : 0));
    const rulesMarkup = essay
      ? paragraphs(rules.join("\n"))
      : rules
          .filter(Boolean)
          .map(
            (line) =>
              `<p>${escapeHtml(line).replace(/\bNOT\b/g, "<strong>NOT</strong>")}</p>`,
          )
          .join("");
    return `<h1 class="writing-task-title">${escapeHtml(heading)}</h1>
      <p class="writing-time">${escapeHtml(lines[timeIndex] || "")}</p>
      ${essayIntro >= 0 ? `<p>${escapeHtml(lines[essayIntro])}</p>` : ""}
      <div class="writing-topic">${paragraphs(context)}${list}</div>
      <div class="writing-requirements">${rulesMarkup}
      ${salutation ? `<p class="writing-salutation">${escapeHtml(salutation)}</p>` : ""}</div>`;
  }

  function renderWriting() {
    vocabulary.closeReading();
    actions.renderReviewFilters();
    const active = actions.attempt();
    const task = data.writing[session.writingIndex];
    $("#sections").innerHTML = data.writing
      .map(
        (_, index) =>
          `<button data-task="${index}" aria-pressed="${index === session.writingIndex}">Task ${index + 1}</button>`,
      )
      .join("");
    actions.renderNumbers();
    $("#workspace").innerHTML = `
      <section class="panel"><div class="panel-bar"><span class="eyebrow">Writing prompt</span><button id="open-writing-notes">词语积累</button></div>
        <div class="scroll passage writing-prompt">${actions.writingPromptMarkup(task.prompt)}</div></section>
      <section class="panel"><div class="panel-bar"><span class="eyebrow">Your response</span><span id="word-count"></span></div>
        <div class="writing-response-body" id="writing-response-body"><textarea class="editor" id="draft" aria-label="Writing response" spellcheck="false" ${active.submittedAt ? "readonly" : ""} placeholder="Type your response here…"></textarea>
        ${active.submittedAt && task.reference ? `<div id="writing-resizer" class="writing-resizer" role="separator" aria-orientation="horizontal" aria-label="Resize reference answer" aria-controls="writing-reference" tabindex="0" title="Drag up to expand the reference answer" hidden><span></span></div><details id="writing-reference" class="writing-reference"><summary>${task.model ? "Book model answer" : "Book sample and examiner comments"}</summary><img src="data:image/jpeg;base64,${task.reference}" alt="Writing Task ${session.writingIndex + 1} reference response from the book">${(task.extraReferences || []).map((image, index) => `<img src="data:image/jpeg;base64,${image}" alt="Reference continuation, page ${index + 2}">`).join("")}</details>` : ""}</div></section>`;
    $("#draft").value = active.drafts[session.writingIndex];
    $("#open-writing-notes").hidden = session.isMock && !active.submittedAt;
    actions.setupWritingResizer();
    actions.updateWordCount();
  }

  function setupWritingResizer() {
    const handle = $("#writing-resizer");
    if (!handle) return;
    const body = $("#writing-response-body");
    const reference = $("#writing-reference");
    function resize(percent) {
      const height = body.clientHeight;
      const minimum = Math.min(40, (80 / height) * 100);
      const maximum = 100 - minimum - (12 / height) * 100;
      session.writingReferenceHeight = Math.max(
        minimum,
        Math.min(maximum, percent),
      );
      body.style.setProperty(
        "--reference-height",
        session.writingReferenceHeight + "%",
      );
      handle.setAttribute("aria-valuemin", Math.ceil(minimum));
      handle.setAttribute("aria-valuemax", Math.floor(maximum));
      handle.setAttribute(
        "aria-valuenow",
        Math.round(session.writingReferenceHeight),
      );
    }
    reference.ontoggle = () => {
      handle.hidden = !reference.open;
      if (reference.open) resize(session.writingReferenceHeight);
    };
    handle.onpointerdown = (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      handle.setPointerCapture(event.pointerId);
    };
    handle.onpointermove = (event) => {
      if (!handle.hasPointerCapture(event.pointerId)) return;
      const rect = body.getBoundingClientRect();
      resize(((rect.bottom - event.clientY) / rect.height) * 100);
    };
    handle.onpointerup = (event) => {
      if (handle.hasPointerCapture(event.pointerId))
        handle.releasePointerCapture(event.pointerId);
    };
    handle.onkeydown = (event) => {
      if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const percent = {
        ArrowUp: session.writingReferenceHeight + 5,
        ArrowDown: session.writingReferenceHeight - 5,
        Home: 0,
        End: 100,
      }[event.key];
      resize(percent);
    };
  }

  function updateWordCount() {
    $("#word-count").textContent =
      countWords($("#draft").value) +
      " words · minimum " +
      data.writing[session.writingIndex].minimum;
  }

  return {
    writingPromptMarkup,
    renderWriting,
    setupWritingResizer,
    updateWordCount,
  };
}
