import { countWords } from "../domain/answers.js";
import { escapeHtml } from "../shared/html.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createWritingFeature(context) {
  const { data, session, record, vocabulary, document, window, actions, services } = context;
  const $ = (selector) => document.querySelector(selector);
  const revisionColors = new Set(["red", "green"]);

  function revisionColor() {
    return session.writingRevisionColor === "green" ? "green" : "red";
  }

  function revisionClass(color) {
    return color === "green" ? "revision-green" : "revision-red";
  }

  function safeRevisionMarkup(markup) {
    const holder = document.createElement("div");
    holder.innerHTML = String(markup || "");
    const render = (node) => {
      if (node.nodeType === 3) return escapeHtml(node.nodeValue);
      if (node.nodeType !== 1) return "";
      const tag = node.tagName.toLowerCase();
      if (tag === "br") return "<br>";
      const children = [...node.childNodes].map(render).join("");
      if (tag === "div" || tag === "p") return children + "<br>";
      if (tag !== "span") return children;
      const color = revisionColors.has(node.dataset.revisionColor)
        ? node.dataset.revisionColor
        : "";
      return color
        ? `<span class="${revisionClass(color)}" data-revision-color="${color}">${children}</span>`
        : children;
    };
    return [...holder.childNodes].map(render).join("");
  }

  function textFromNode(node) {
    if (!node) return "";
    if (node.nodeType === 3) return node.nodeValue;
    if (node.nodeType !== 1) return "";
    if (node.tagName.toLowerCase() === "br") return "\n";
    const text = [...node.childNodes].map(textFromNode).join("");
    return ["div", "p"].includes(node.tagName.toLowerCase()) ? text + "\n" : text;
  }

  function plainRevisionText(editor) {
    return textFromNode(editor).replace(/\n$/, "");
  }

  function originalMarkup(value) {
    return escapeHtml(value || "").replace(/\r?\n/g, "<br>");
  }

  function revisionMarkup(active, index) {
    const saved = active.draftRevisions?.[index];
    return typeof saved === "string"
      ? safeRevisionMarkup(saved)
      : originalMarkup(active.drafts?.[index]);
  }

  function revisionModeMarkup() {
    const color = revisionColor();
    return `<div class="writing-revision-tools" role="group" aria-label="Revision colour">
      <button type="button" data-revision-color="red" aria-pressed="${color === "red"}">修改</button>
      <button type="button" data-revision-color="green" aria-pressed="${color === "green"}">订正</button>
    </div>`;
  }

  function revisionSelection(editor) {
    const selection = document.getSelection?.();
    if (!selection?.rangeCount || !selection.anchorNode || !editor.contains(selection.anchorNode))
      return null;
    const range = selection.getRangeAt(0);
    return range;
  }

  function normalizeEditorSpans(editor) {
    for (const span of [...editor.querySelectorAll("span[data-revision-color]")]) {
      if (!span.textContent && !span.querySelector("br")) {
        span.remove();
        continue;
      }
      const onlyChild = span.childNodes.length === 1 ? span.firstChild : null;
      if (onlyChild?.nodeType === 1 && onlyChild.tagName.toLowerCase() === "span")
        span.replaceWith(onlyChild);
    }
  }

  function insertRevisionText(editor, value) {
    if (!value) return;
    const range = revisionSelection(editor);
    if (!range) return;
    const color = revisionColor();
    // Insert the semantic colour span directly. Chromium's insertHTML can
    // replace it with an inline style, which sanitization strips on reload.
    range.deleteContents();
    const span = document.createElement("span");
    span.className = revisionClass(color);
    span.dataset.revisionColor = color;
    const lines = String(value).split(/\r?\n/);
    lines.forEach((line, index) => {
      if (index) span.append(document.createElement("br"));
      span.append(document.createTextNode(line));
    });
    range.insertNode(span);
    // Browsers can move a caret after a span back inside it. Split the old
    // colour around the insertion so repeated typing stays flat and recolouring
    // text in the middle retains the surrounding revision colour.
    while (span.parentElement !== editor && span.parentElement?.matches("span[data-revision-color]")) {
      const parent = span.parentElement;
      const after = parent.cloneNode(false);
      while (span.nextSibling) after.append(span.nextSibling);
      parent.after(span);
      if (after.hasChildNodes()) span.after(after);
      if (!parent.hasChildNodes()) parent.remove();
    }
    range.setStartAfter(span);
    range.collapse(true);
    document.getSelection()?.removeAllRanges();
    document.getSelection()?.addRange(range);
    normalizeEditorSpans(editor);
    editor.dispatchEvent(new window.Event("input", { bubbles: true }));
  }

  function setupWritingRevisionEditor() {
    const editor = $("#draft-revision");
    if (!editor) return;
    let compositionStart = null;
    editor.oncompositionstart = () => {
      const range = revisionSelection(editor);
      compositionStart = range
        ? { container: range.startContainer, offset: range.startOffset }
        : null;
    };
    editor.oncompositionend = () => {
      if (!compositionStart) return;
      const selection = document.getSelection?.();
      try {
        if (selection?.rangeCount && selection.anchorNode && editor.contains(selection.anchorNode)) {
          const range = document.createRange();
          range.setStart(compositionStart.container, compositionStart.offset);
          range.setEnd(selection.anchorNode, selection.anchorOffset);
          if (!range.collapsed) {
            const span = document.createElement("span");
            span.className = revisionClass(revisionColor());
            span.dataset.revisionColor = revisionColor();
            span.append(range.extractContents());
            range.insertNode(span);
            range.selectNodeContents(span);
            range.collapse(false);
            selection.removeAllRanges();
            selection.addRange(range);
          }
        }
      } catch {
        // Composition can replace the node containing the initial range.
        // The input handler still saves the resulting plain text safely.
      }
      compositionStart = null;
      editor.dispatchEvent(new window.Event("input", { bubbles: true }));
    };
    editor.onbeforeinput = (event) => {
      if (event.isComposing || event.inputType === "insertCompositionText") return;
      if (event.inputType === "insertText" && event.data) {
        event.preventDefault();
        insertRevisionText(editor, event.data);
      } else if (event.inputType === "insertFromPaste") {
        const text = event.data ?? event.clipboardData?.getData("text/plain") ?? "";
        event.preventDefault();
        insertRevisionText(editor, text);
      } else if (event.inputType === "insertParagraph") {
        event.preventDefault();
        insertRevisionText(editor, "\n");
      }
    };
    editor.onpaste = (event) => {
      event.preventDefault();
      insertRevisionText(editor, event.clipboardData?.getData("text/plain") || "");
    };
    editor.ondrop = (event) => {
      event.preventDefault();
      insertRevisionText(editor, event.dataTransfer?.getData("text/plain") || "");
    };
    editor.onkeydown = (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        insertRevisionText(editor, "\n");
      }
    };
  }

  function setWritingRevisionMode(color) {
    if (!revisionColors.has(color)) return;
    session.writingRevisionColor = color;
    $(".writing-revision-tools")?.querySelectorAll("[data-revision-color]").forEach((button) =>
      button.setAttribute("aria-pressed", String(button.dataset.revisionColor === color)),
    );
  }

  function writingRevisionInput() {
    const editor = $("#draft-revision");
    const active = actions.attempt();
    if (!editor || !active?.submittedAt) return;
    active.draftRevisions ||= [null, null];
    active.draftRevisionTimestamps ||= {};
    active.draftRevisions[session.writingIndex] = safeRevisionMarkup(editor.innerHTML);
    active.draftRevisionTimestamps[session.writingIndex] = services.now();
    // The current submitted attempt has a snapshot in history. Keep that
    // reviewable copy in sync so reopening History restores the revisions.
    if (!session.review) {
      const historyEntry = record.history.find(
        (entry) =>
          entry.module === "writing" && entry.submittedAt === active.submittedAt,
      );
      if (historyEntry && historyEntry !== active) {
        historyEntry.draftRevisions = [...active.draftRevisions];
        historyEntry.draftRevisionTimestamps = {
          ...(active.draftRevisionTimestamps || {}),
        };
      }
    }
    actions.save();
    updateWordCount();
  }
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
      <section class="panel"><div class="panel-bar"><span class="eyebrow">Your response</span><span id="word-count"></span>${active.submittedAt ? revisionModeMarkup() : ""}</div>
        <div class="writing-response-body" id="writing-response-body">${active.submittedAt ? `<textarea class="editor writing-original-source" id="draft" aria-label="Submitted writing response" readonly hidden>${escapeHtml(active.drafts?.[session.writingIndex] || "")}</textarea><div class="editor writing-revision-editor" id="draft-revision" aria-label="Writing response revision" contenteditable="true" role="textbox" aria-multiline="true" spellcheck="false">${revisionMarkup(active, session.writingIndex)}</div><details class="writing-original"><summary>查看交卷原稿</summary><pre class="writing-original-text">${escapeHtml(active.drafts?.[session.writingIndex] || "")}</pre></details>` : `<textarea class="editor" id="draft" aria-label="Writing response" spellcheck="false" placeholder="Type your response here…"></textarea>`}
        ${active.submittedAt && task.reference ? `<div id="writing-resizer" class="writing-resizer" role="separator" aria-orientation="horizontal" aria-label="Resize reference answer" aria-controls="writing-reference" tabindex="0" title="Drag up to expand the reference answer" hidden><span></span></div><details id="writing-reference" class="writing-reference"><summary>${task.model ? "Book model answer" : "Book sample and examiner comments"}</summary><img src="data:image/jpeg;base64,${task.reference}" alt="Writing Task ${session.writingIndex + 1} reference response from the book">${(task.extraReferences || []).map((image, index) => `<img src="data:image/jpeg;base64,${image}" alt="Reference continuation, page ${index + 2}">`).join("")}</details>` : ""}</div></section>`;
    if (active.submittedAt) setupWritingRevisionEditor();
    else $("#draft").value = active.drafts[session.writingIndex];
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
    const revision = $("#draft-revision");
    $("#word-count").textContent =
      countWords(revision ? plainRevisionText(revision) : $("#draft").value) +
      " words · minimum " +
      data.writing[session.writingIndex].minimum;
  }

  return {
    writingPromptMarkup,
    renderWriting,
    setupWritingResizer,
    updateWordCount,
    setupWritingRevisionEditor,
    setWritingRevisionMode,
    writingRevisionInput,
  };
}
