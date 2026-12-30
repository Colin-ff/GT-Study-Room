import { subtractHighlight, addHighlight } from "../domain/highlights.js";
import { highlightedText } from "../shared/html.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createAnnotationsFeature(context) {
  const { data, session, record, vocabulary, document, window, actions } =
    context;
  const $ = (selector) => document.querySelector(selector);
  const { NodeFilter } = window;
  // Share the exact legacy text-node indices with off-screen groups. Answer
  // feedback never participates in translation, even in filtered History.
  function questionNodes(target, groupIndex) {
    for (const span of target.querySelectorAll("[data-highlight-key]")) {
      span.replaceWith(document.createTextNode(span.textContent));
    }
    target.normalize();
    const walker = document.createTreeWalker(target, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.textContent.trim() &&
          !node.parentElement.closest(
            "button, input, select, textarea, .key, .review-actions, .qnum",
          )
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_REJECT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const counts = new Map();
    return nodes.map((node) => {
      const owner = node.parentElement.closest(".q")?.id || "instructions";
      const index = counts.get(owner) || 0;
      counts.set(owner, index + 1);
      return { key: `q:${groupIndex}:${owner}:${index}`, node };
    });
  }

  function questionSources(passage) {
    const sources = [];
    data.groups.forEach((group, index) => {
      if (group.passage !== passage) return;
      const target = document.createElement("div");
      target.innerHTML = actions.questionContent(group, { answers: {} }, true);
      for (const { key, node } of questionNodes(target, index))
        sources.push({ key, source: node.textContent, block: "question" });
    });
    return sources;
  }

  function renderQuestionHighlights() {
    for (const { node, key } of questionNodes($("#questions"), session.groupIndex)) {
      const span = document.createElement("span");
      span.dataset.highlightKey = key;
      span.innerHTML = highlightedText(
        node.textContent,
        actions.attempt().highlights[key] || [],
        0,
        node.textContent.length,
      );
      node.replaceWith(span);
    }
  }

  function captureSelection() {
    if (session.mode !== "reading") return;
    session.selection = [];
    const selected = window.getSelection();
    if (selected.rangeCount && !selected.isCollapsed) {
      const range = selected.getRangeAt(0);
      const container = [$("#passage"), $("#questions")].find(
        (target) =>
          target?.contains(range.startContainer) &&
          target.contains(range.endContainer),
      );
      if (container) {
        for (const block of container.querySelectorAll(
          "[data-highlight-key]",
        )) {
          if (!range.intersectsNode(block)) continue;
          const prefix = document.createRange();
          prefix.selectNodeContents(block);
          let start = 0;
          let end = block.textContent.length;
          if (block.contains(range.startContainer)) {
            prefix.setEnd(range.startContainer, range.startOffset);
            start = prefix.toString().length;
          }
          if (block.contains(range.endContainer)) {
            prefix.setEnd(range.endContainer, range.endOffset);
            end = prefix.toString().length;
          }
          if (end > start)
            session.selection.push([block.dataset.highlightKey, start, end]);
        }
      }
    }
    actions.updateSelectionTools();
    positionSelectionTools();
  }

  function positionSelectionTools() {
    const selected = window.getSelection();
    const tools = $("#selection-tools");
    if (!tools || !session.selection.length || !selected.rangeCount) return;
    const range = selected.getRangeAt(0);
    const rect = range.getBoundingClientRect?.();
    if (!rect || !rect.width) return;
    tools.hidden = false;
    const gap = 6;
    const left = rect.left + (rect.width - tools.offsetWidth) / 2;
    tools.style.left = Math.max(gap, Math.min(left, window.innerWidth - tools.offsetWidth - gap)) + "px";
    const above = rect.top - tools.offsetHeight - gap;
    const top = above >= gap ? above : rect.bottom + gap;
    tools.style.top = Math.max(gap, Math.min(top, window.innerHeight - tools.offsetHeight - gap)) + "px";
  }

  function selectedPassageText() {
    const passage = data.passages[data.groups[session.groupIndex].passage];
    return session.selection
      .map(([key, start, end]) => {
        const text = key.startsWith("q:")
          ? [...$("#questions").querySelectorAll("[data-highlight-key]")].find(
              (node) => node.dataset.highlightKey === key,
            )?.textContent || ""
          : key.endsWith(":title")
            ? passage.title
            : passage.blocks[Number(key.split(":")[1])];
        return text.slice(start, end);
      })
      .join(" ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function currentHighlightKeys() {
    const passage = data.groups[session.groupIndex].passage;
    const questionPrefixes = data.groups.flatMap((group, index) =>
      group.passage === passage ? [`q:${index}:`] : [],
    );
    return Object.keys(actions.attempt().highlights).filter(
      (key) =>
        key.startsWith(passage + ":") ||
        questionPrefixes.some((prefix) => key.startsWith(prefix)),
    );
  }

  function vocabularyAvailable() {
    const link = $("#open-vocabulary");
    return Boolean(link && !link.hidden);
  }

  function updateSelectionTools() {
    const add = $("#save-vocabulary");
    if (!add) return;
    $("#selection-tools").hidden = true;
    add.hidden = !vocabularyAvailable();
    const text = actions.selectedPassageText();
    actions.updateTranslationTools(text);
    add.disabled =
      !/[\p{L}\p{N}]/u.test(text) ||
      text.length > vocabulary.maxSelectionLength;
    const highlights = actions.attempt().highlights;
    const hasSelectedHighlight = session.selection.some(
      ([key, start, end]) =>
        (highlights[key] || []).some(
          ([left, right]) => start < right && end > left,
        ),
    );
    const clearSelection = $("#selection-clear");
    if (clearSelection) clearSelection.disabled = !hasSelectedHighlight;
    const buttons = document.querySelectorAll("#highlight");
    if (!buttons.length) return;
    for (const button of buttons) button.disabled = !session.selection.length;
    $("#clear-selection").disabled = !hasSelectedHighlight;
    $("#clear-all").disabled = !actions.currentHighlightKeys().length;
    $("#clear-highlights").disabled = $("#clear-all").disabled;
    if ($("#clear-highlights").disabled) actions.closeClearMenu();
  }

  function closeClearMenu(restoreFocus = false) {
    const toggle = $("#clear-highlights");
    if (!toggle) return;
    $("#clear-menu").hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (restoreFocus) toggle.focus();
  }

  function openClearMenu(focusItem = false) {
    const toggle = $("#clear-highlights");
    if (!toggle || toggle.disabled) return;
    $("#clear-menu").hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    if (focusItem) $("#clear-menu button:not(:disabled)")?.focus();
  }

  function refreshHighlights() {
    window.getSelection().removeAllRanges();
    session.selection = [];
    // Submitted answers stay locked; study annotations remain editable and durable.
    const active = actions.attempt();
    if (active.submittedAt) {
      for (const savedRecord of [
        record.attempts.reading,
        ...record.history.filter((item) => item.module === "reading"),
      ]) {
        if (savedRecord?.submittedAt === active.submittedAt)
          savedRecord.highlights = JSON.parse(
            JSON.stringify(active.highlights),
          );
      }
    }
    actions.save();
    actions.renderQuestionHighlights();
    actions.renderPassage();
  }

  function highlight(color) {
    if (!session.selection.length) return;
    const highlights = actions.attempt().highlights;
    for (const [key, start, end] of session.selection) {
      highlights[key] = addHighlight(highlights[key] || [], start, end, color);
    }
    actions.refreshHighlights();
  }

  function clearSelectedHighlights() {
    if (!session.selection.length) return;
    const highlights = actions.attempt().highlights;
    for (const [key, start, end] of session.selection) {
      const remaining = subtractHighlight(highlights[key] || [], start, end);
      if (remaining.length) highlights[key] = remaining;
      else delete highlights[key];
    }
    actions.refreshHighlights();
  }

  function clearAllHighlights() {
    for (const key of actions.currentHighlightKeys())
      delete actions.attempt().highlights[key];
    actions.refreshHighlights();
  }

  function openPassageVocabulary(focusKey, focus = true, manual = false) {
    if (!vocabularyAvailable()) return;
    const passage = data.groups[session.groupIndex].passage;
    vocabulary.open({
      title: "Vocabulary · " + data.passages[passage].title,
      tests: [{ key: data.vocabularyKey }],
      passage,
      passageTitle: data.passages[passage].title,
      ...actions.notebookOptions(passage),
      translation: actions.translationAvailable()
        ? {
            menu: actions.translationMenu,
            translate: actions.translateHighlights,
          }
        : null,
      manual,
      focusKey,
      focus,
    });
  }

  async function saveSelectedVocabulary() {
    const text = actions.selectedPassageText();
    if (!text || !vocabularyAvailable() || $("#save-vocabulary").disabled) return;
    const passage = data.groups[session.groupIndex].passage;
    const { title } = data.passages[passage];
    try {
      const status = $("#vocab-selection-status");
      const lookup = actions.translationAvailable() ? await actions.selectionEntry(text) : { text };
      if (!status.isConnected) return;
      if (actions.translationAvailable()) vocabulary.addWords(data.vocabularyKey, passage, title, [lookup]);
      else vocabulary.add(data.vocabularyKey, passage, title, text);
      status.textContent = "Saved to vocabulary" + (actions.translationAvailable() && !lookup.translation
        ? (lookup.failed ? " · 查询失败 " : " · 未收录 ") + lookup.text : "");
      window.getSelection().removeAllRanges();
      session.selection = [];
      actions.updateSelectionTools();
      vocabulary.refreshReading?.();
    } catch {
      $("#vocab-selection-status").textContent =
        "Could not save vocabulary in this browser.";
    }
  }

  return {
    questionSources,
    vocabularyAvailable,
    renderQuestionHighlights,
    captureSelection,
    positionSelectionTools,
    selectedPassageText,
    currentHighlightKeys,
    updateSelectionTools,
    closeClearMenu,
    openClearMenu,
    refreshHighlights,
    highlight,
    clearSelectedHighlights,
    clearAllHighlights,
    openPassageVocabulary,
    saveSelectedVocabulary,
  };
}
