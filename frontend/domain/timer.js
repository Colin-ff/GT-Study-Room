export function remainingTime(active, now = Date.now()) {
  return active.deadline
    ? Math.max(0, active.deadline - now)
    : (active.remainingMs ?? 3600000);
}

export function startTimer(active, now) {
  if (!active.deadline && !active.submittedAt && !active.timerPaused)
    active.deadline = now + remainingTime(active, now);
}

export function toggleTimer(active, now) {
  if (active.submittedAt) return;
  if (active.deadline) {
    active.remainingMs = remainingTime(active, now);
    active.deadline = null;
    active.timerPaused = true;
  } else {
    active.timerPaused = false;
    startTimer(active, now);
  }
}

export function resetTimer(active) {
  if (active.submittedAt) return;
  active.deadline = null;
  active.remainingMs = 3600000;
  active.timerPaused = true;
}
