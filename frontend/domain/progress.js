import { countWords } from "./answers.js";

export function moduleProgress(record, mode) {
  const attempt = record?.attempts?.[mode];
  if (attempt?.submittedAt) return 100;
  const history = record?.history;
  if (
    !(attempt?.deadline || attempt?.timerPaused) &&
    Array.isArray(history) &&
    history.some((entry) => entry.module === mode)
  )
    return 100;
  if (mode === "reading") {
    const answered = Object.values(attempt?.answers || {}).filter((value) =>
      String(value ?? "").trim(),
    ).length;
    return answered || attempt?.deadline || attempt?.timerPaused
      ? Math.min(100, (answered * 100) / 40)
      : null;
  }
  const [first, second] = attempt?.drafts || [];
  const words = [countWords(first), countWords(second)];
  return words.some(Boolean) || attempt?.deadline || attempt?.timerPaused
    ? 50 * (Math.min(1, words[0] / 150) + Math.min(1, words[1] / 250))
    : null;
}
