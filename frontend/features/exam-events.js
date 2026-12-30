import { newAttempt } from "../domain/attempts.js";

/** Bind browser events to feature commands; business rules live in domain/. */
export function bindExamEvents(context) {
  const { data, session, record, vocabulary, document, actions, listen } =
    context;
  const $ = (selector) => document.querySelector(selector);
  $("#history-list").onchange = actions.updateMergeSelection;
  $("#merge-history").onclick = actions.mergeSelectedHistory;

  $("#reading-tab").onclick = () => actions.openModule("reading");
  $("#writing-tab").onclick = () => actions.openModule("writing");
  $("#history-button").onclick = actions.showHistory;

  $("#start-timer").onclick = actions.toggleTimer;
  $("#reset-timer").onclick = actions.resetTimer;
  listen($("#begin-mock"), "click", () => {
    if (!session.isMock) return;
    actions.startTimer();
    actions.render();
    $("#sections button[aria-pressed='true']")?.focus();
  });

  $("#submit").onclick = () => {
    if (session.review) {
      actions.openModule(session.mode);
      return;
    }
    if (actions.attempt().submittedAt) {
      record.attempts[session.mode] = newAttempt();
      actions.resetReview();
      session.currentQuestion = null;
      session.groupIndex = session.writingIndex = 0;
      actions.save();
      actions.render();
      return;
    }
    $("#submit-dialog").returnValue = "";
    $("#submit-dialog").showModal();
  };
  $("#submit-dialog").onclose = (event) => {
    if (event.target.returnValue === "submit") {
      actions.finish(session.mode);
      actions.render();
    }
  };
  $("#sections").onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (session.mode === "reading") {
      session.groupIndex = Number(button.dataset.group);
      session.currentQuestion = null;
      session.chatQuestion = null;
      actions.renderReading();
    } else {
      session.writingIndex = Number(button.dataset.task);
      actions.renderWriting();
    }
  };
  $("#review-filters").onclick = (event) => {
    const filter = event.target.closest("[data-filter]")?.dataset.filter;
    if (!filter || session.mode !== "reading" || !actions.attempt().submittedAt) return;
    session.reviewFilter = filter;
    session.chatQuestion = null;
    session.currentQuestion = null;
    const group = data.groups.findIndex((item) =>
      item.questions.some(actions.matchesFilter),
    );
    if (group >= 0) session.groupIndex = group;
    actions.renderReading();
    $("#review-filters").querySelector('[aria-pressed="true"]').focus();
  };
  $("#numbers").onclick = (event) => {
    const button = event.target.closest("[data-jump]");
    if (button) actions.selectQuestion(Number(button.dataset.jump));
  };
  $("#workspace").onclick = (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    if (button.dataset.evidence)
      actions.selectQuestion(Number(button.dataset.evidence));
    if (button.dataset.explain && actions.hasReview()) {
      const number = Number(button.dataset.explain);
      actions.selectQuestion(number);
      session.chatQuestion = number;
      if (!session.chatThreads.has(number)) actions.askReview("为什么选这个");
      else actions.renderChat();
      $("#review-chat input").focus();
    }
    if (button.hasAttribute("data-close-chat")) {
      const number = session.chatQuestion;
      session.chatQuestion = null;
      actions.renderChat();
      $(`[data-explain="${number}"]`)?.focus();
    }
    if (button.dataset.ask) actions.askReview(button.dataset.ask);
    if (button.id === "highlight") {
      const rect = button.getBoundingClientRect();
      actions.highlight(
        event.detail && event.clientX >= rect.left + rect.width / 2
          ? "green"
          : "yellow",
      );
    }
    if (button.id === "clear-highlights") {
      if (button.getAttribute("aria-expanded") === "true")
        actions.closeClearMenu();
      else actions.openClearMenu(event.detail === 0);
    }
    if (button.id === "clear-selection" || button.id === "clear-all") {
      if (button.id === "clear-selection") actions.clearSelectedHighlights();
      else actions.clearAllHighlights();
      actions.closeClearMenu(true);
    }
    if (button.id === "save-vocabulary") actions.saveSelectedVocabulary();
    if (button.id === "selection-clear") actions.clearSelectedHighlights();
    if (button.id === "translate-word") actions.translateSelection();
    if (button.id === "translate-menu-toggle")
      actions.translationMenu(button.getAttribute("aria-expanded") !== "true", event.detail === 0);
    if (button.dataset.translate) actions.translateHighlights(button.dataset.translate);
    if (button.id === "open-vocabulary") actions.openPassageVocabulary();
    if (button.dataset.highlightColor) actions.highlight(button.dataset.highlightColor);
    if (button.id === "open-writing-notes") vocabulary.openWritingNotes();
    if (button.dataset.revisionColor)
      actions.setWritingRevisionMode(button.dataset.revisionColor);
    if (button.dataset.flag) {
      const number = button.dataset.flag;
      const flags = (actions.attempt().flags ||= {});
      flags[number] = !flags[number];
      button.setAttribute("aria-pressed", flags[number]);
      actions.save();
      actions.renderNumbers();
    }
  };
  listen($("#workspace"), "submit", (event) => {
    if (event.target.id !== "review-chat-form") return;
    event.preventDefault();
    const input = event.target.querySelector("input");
    const value = input.value.trim();
    if (!value) return;
    input.value = "";
    actions.askReview(value);
  });
  $("#workspace").oninput = (event) => {
    const input = event.target;
    const active = actions.attempt();
    if (session.isMock && active.deadline) actions.tick();
    if (input.id === "draft-revision") {
      if (active.submittedAt) actions.writingRevisionInput();
      return;
    }
    if (active.submittedAt || (session.isMock && !active.deadline)) return;
    if (input.dataset.answer) {
      actions.startTimer();
      actions.attempt().answers[input.dataset.answer] = input.value;
      session.currentQuestion = Number(input.dataset.answer);
      actions.save();
      actions.renderNumbers();
      actions.updateProgress();
    }
    if (input.id === "draft") {
      actions.startTimer();
      actions.attempt().drafts[session.writingIndex] = input.value;
      actions.save();
      actions.updateWordCount();
    }
  };
  $("#history-list").onclick = (event) => {
    const button = event.target.closest("[data-review]");
    if (!button) return;
    actions.resetReview();
    session.review = session.displayedHistory[Number(button.dataset.review)];
    session.mode = session.review.module;
    session.groupIndex = session.writingIndex = 0;
    session.currentQuestion = null;
    $("#history").close();
    actions.render();
  };
  let selectingWithMouse = false;
  const hideSelectionTools = () => {
    const tools = $("#selection-tools");
    if (tools) tools.hidden = true;
  };
  listen(document, "selectionchange", () => {
    if (!selectingWithMouse) actions.captureSelection();
  });
  listen(document, "pointerup", () => {
    if (!selectingWithMouse) return;
    selectingWithMouse = false;
    actions.captureSelection();
  });
  listen(document, "pointercancel", () => {
    selectingWithMouse = false;
  });
  listen(document, "scroll", hideSelectionTools, true);
  listen(context.window, "resize", hideSelectionTools);
  listen(document, "keydown", (event) => {
    if (event.key === "Escape") hideSelectionTools();
  });
  listen(document, "click", (event) => {
    if (!event.target.closest(".clear-tools")) actions.closeClearMenu();
    if (!event.target.closest(".translate-tools, .vocab-translation-tools")) actions.translationMenu(false);
  });
  listen($("#workspace"), "keydown", (event) => {
    if (event.target.closest(".clear-tools, .translate-tools")) {
      const translating = event.target.closest(".translate-tools");
      const menu = $(translating ? "#translate-menu" : "#clear-menu");
      const close = translating ? (focus) => actions.translationMenu(false, focus) : actions.closeClearMenu;
      if (event.key === "Escape") {
        event.preventDefault();
        close(true);
      } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
        event.preventDefault();
        const items = [...menu.querySelectorAll("button:not(:disabled)")];
        const index = items.indexOf(event.target);
        if (translating) actions.translationMenu(true);
        else actions.openClearMenu();
        const next =
          event.key === "Home"
            ? 0
            : event.key === "End"
              ? items.length - 1
              : index < 0
                ? event.key === "ArrowUp"
                  ? items.length - 1
                  : 0
                : (index + (event.key === "ArrowUp" ? -1 : 1) + items.length) %
                  items.length;
        items[next]?.focus();
      } else if (event.key === "Tab") close();
    }
    if (
      event.target.id === "highlight" &&
      ["ArrowLeft", "ArrowRight"].includes(event.key)
    ) {
      event.preventDefault();
      actions.highlight(event.key === "ArrowRight" ? "green" : "yellow");
    }
  });
  listen($("#workspace"), "pointerdown", (event) => {
    if (event.target.closest("#highlight, .clear-tools, #selection-tools")) {
      event.preventDefault();
    } else if (event.pointerType === "mouse" && event.button === 0) {
      selectingWithMouse = Boolean(event.target.closest("#passage, #questions"));
      hideSelectionTools();
    }
  });
}
