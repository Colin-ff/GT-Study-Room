import { newAttempt } from "../domain/attempts.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createNavigationFeature(context) {
  const { session, record, document, window, actions } = context;
  const $ = (selector) => document.querySelector(selector);
  function openModule(next) {
    if (session.mode !== next || session.review) actions.resetReview();
    session.mode = next;
    session.review = null;
    if (session.isMock) {
      const url = new window.URL(window.location.href);
      url.searchParams.set("mode", next);
      window.history.replaceState(null, "", url);
    }
    if (!record.attempts[session.mode])
      record.attempts[session.mode] = newAttempt();
    actions.save();
    actions.render();
    actions.tick();
  }

  function render() {
    const active = actions.attempt();
    const running = session.isMock && Boolean(active.deadline && !active.submittedAt);
    const waiting = session.isMock && !active.deadline && !active.submittedAt;
    const modeLink = $("#exam-mode-link");
    const url = new window.URL(window.location.href);
    url.searchParams.set("mode", session.mode);
    url.searchParams.delete("passage");
    if (session.isMock) url.searchParams.delete("practice");
    else url.searchParams.set("practice", "mock");
    modeLink.href = url.href;
    modeLink.textContent = session.isMock ? "Back to practice" : "Mock exam";
    $("#mock-start").hidden = !waiting;
    $("#mock-title").textContent = session.mode === "reading" ? "Reading mock exam" : "Writing mock exam";
    $("#study-layout").hidden = waiting;
    $("#sections").hidden = waiting;
    $("#numbers").hidden = waiting;
    $("#submit").disabled = waiting;
    $("#history-button").hidden = running;
    $("#reading-tab").disabled = running;
    $("#writing-tab").disabled = running;
    $(".timer-controls").hidden = session.isMock;
    $("#reading-tab").setAttribute("aria-pressed", session.mode === "reading");
    $("#writing-tab").setAttribute("aria-pressed", session.mode === "writing");
    const moduleLabel = $("#module-label");
    if (moduleLabel) moduleLabel.textContent = (session.mode === "reading" ? "Reading" : "Writing") + (session.isMock ? " · Mock" : "");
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
