import { normalize } from "./answers.js";
import { subtractHighlight } from "./highlights.js";

export const newAttempt = () => ({
  deadline: null,
  remainingMs: 3600000,
  timerPaused: false,
  answers: {},
  flags: {},
  highlights: {},
  drafts: ["", ""],
  // Submitted writing remains in `drafts`; revisions are an independent,
  // optional pair of sanitized editor fragments. Older records omit this key.
  draftRevisions: [null, null],
  draftRevisionTimestamps: {},
  submittedAt: null,
});

export function migrateHighlights(state, moves) {
  if (!moves || state.highlightRevision === 1) return;
  const attempts = [
    state.attempts.reading,
    ...state.history.filter((entry) => entry.module === "reading"),
  ];
  for (const attempt of attempts) {
    if (!attempt?.highlights) continue;
    const updated = {};
    for (const [key, ranges] of Object.entries(attempt.highlights)) {
      const move = moves[key];
      if (move === null) continue;
      const [target, minimum, offset] = move || [key, 0, 0];
      for (const [start, end, color] of ranges) {
        if (end <= minimum) continue;
        (updated[target] ||= []).push([
          Math.max(start, minimum) + offset,
          end + offset,
          color || "yellow",
        ]);
      }
    }
    for (const ranges of Object.values(updated))
      ranges.sort((a, b) => a[0] - b[0]);
    attempt.highlights = updated;
  }
  state.highlightRevision = 1;
}

export function mergeHistoryRecords(records, submittedAt) {
  if (records.length !== 2 || records[0].module !== records[1].module) {
    throw new Error("Select two records from the same module.");
  }
  const merged = {
    ...newAttempt(),
    module: records[0].module,
    submittedAt,
    answerTimestamps: {},
    draftTimestamps: {},
    mergedFrom: records.map((record) => record.submittedAt),
  };
  // The history list is newest first. Reverse it to resolve equal timestamps consistently.
  const ordered = [...records]
    .reverse()
    .sort((a, b) => a.submittedAt - b.submittedAt);
  for (const record of ordered) {
    for (const [id, value] of Object.entries(record.answers || {})) {
      if (!normalize(value)) continue;
      const timestamp = record.answerTimestamps?.[id] ?? record.submittedAt;
      if (timestamp >= (merged.answerTimestamps[id] ?? 0)) {
        merged.answers[id] = value;
        merged.answerTimestamps[id] = timestamp;
      }
    }
    for (const [index, draft] of (record.drafts || []).entries()) {
      if (!draft.trim()) continue;
      const timestamp = record.draftTimestamps?.[index] ?? record.submittedAt;
      if (timestamp >= (merged.draftTimestamps[index] ?? 0)) {
        merged.drafts[index] = draft;
        merged.draftTimestamps[index] = timestamp;
      }
    }
    for (const [index, revision] of (record.draftRevisions || []).entries()) {
      if (typeof revision !== "string" || !revision) continue;
      const timestamp =
        record.draftRevisionTimestamps?.[index] ?? record.submittedAt;
      if (timestamp >= (merged.draftRevisionTimestamps[index] ?? 0)) {
        merged.draftRevisions[index] = revision;
        merged.draftRevisionTimestamps[index] = timestamp;
      }
    }
    Object.assign(merged.flags, record.flags || {});
    for (const [key, ranges] of Object.entries(record.highlights || {})) {
      let combined = merged.highlights[key] || [];
      for (const [start, end, color = "yellow"] of ranges) {
        combined = [
          ...subtractHighlight(combined, start, end),
          [start, end, color],
        ];
      }
      merged.highlights[key] = combined.sort((a, b) => a[0] - b[0]);
    }
  }
  return merged;
}
