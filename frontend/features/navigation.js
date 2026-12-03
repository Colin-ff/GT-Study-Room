import { newAttempt } from "../domain/attempts.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createNavigationFeature(context) {
  const { session, record, document, actions } = context;
  const $ = (selector) => document.querySelector(selector);
  function openModule(next) {
    if (session.mode !== next || session.review) actions.resetReview();
    session.mode = next;
    session.review = null;
    if (!record.attempts[session.mode])
      record.attempts[session.mode] = newAttempt();
    actions.save();
    actions.render();
    actions.tick();
  }

  function render() {
    $("#reading-tab").setAttribute("aria-pressed", session.mode === "reading");
    $("#writing-tab").setAttribute("aria-pressed", session.mode === "writing");
    $("#submit").textContent = session.review
      ? "Back to current"
      : actions.attempt().submittedAt
        ? "New attempt"
        : "Submit";
    session.selection = [];
    actions.renderSummary();
    if (session.mode === "reading") actions.renderReading();
    else actions.renderWriting();
    actions.showTime();
  }

  return { openModule, render };
}
