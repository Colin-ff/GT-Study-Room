import {
  startTimer as startTimerState,
  toggleTimer as toggleTimerState,
  resetTimer as resetTimerState,
} from "../domain/timer.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createTimerFeature(context) {
  const { session, record, document, actions, services } = context;
  const $ = (selector) => document.querySelector(selector);
  function finish(module) {
    const active = record.attempts[module];
    if (active.submittedAt) return;
    active.submittedAt = services.now();
    record.history.unshift({ module, ...JSON.parse(JSON.stringify(active)) });
    actions.save();
  }

  function showTime() {
    const active = actions.attempt();
    const toggle = $("#start-timer");
    const running = Boolean(active.deadline && !active.submittedAt);
    const label = running ? "Pause timer" : "Start timer";
    toggle.textContent = running ? "Ⅱ" : "▶";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    toggle.disabled = $("#reset-timer").disabled = Boolean(active.submittedAt);
    const remaining = Math.ceil(services.remainingTime(active) / 1000);
    $("#clock").classList.toggle(
      "mock-time-low",
      session.isMock && running && remaining <= 300,
    );
    $("#clock").textContent = active.submittedAt
      ? "Finished"
      : [Math.floor(remaining / 60), remaining % 60]
          .map((number) => String(number).padStart(2, "0"))
          .join(":");
  }

  function tick() {
    let rerender = false;
    for (const [module, active] of Object.entries(record.attempts)) {
      if (
        !active.submittedAt &&
        active.deadline &&
        services.now() >= active.deadline
      ) {
        actions.finish(module);
        if (module === session.mode && !session.review) rerender = true;
      }
    }
    if (rerender) actions.render();
    else actions.showTime();
  }

  function startTimer() {
    const active = actions.attempt();
    if (!active.deadline && !active.submittedAt && !active.timerPaused) {
      startTimerState(active, services.now());
      actions.save();
      actions.showTime();
    }
  }

  function toggleTimer() {
    const active = actions.attempt();
    if (session.isMock || active.submittedAt) return;
    actions.tick();
    if (active.submittedAt) return;
    toggleTimerState(active, services.now());
    actions.save();
    actions.showTime();
  }
  function resetTimer() {
    const active = actions.attempt();
    if (session.isMock || active.submittedAt) return;
    resetTimerState(active);
    actions.save();
    actions.showTime();
  }

  return { finish, showTime, tick, startTimer, toggleTimer, resetTimer };
}
