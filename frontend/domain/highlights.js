/** Half-open UTF-16 ranges; operations never mutate the supplied range array. */
export function subtractHighlight(ranges, start, end) {
  return ranges.flatMap(([left, right, color = "yellow"]) => {
    if (right <= start || left >= end) return [[left, right, color]];
    const pieces = [];
    if (left < start) pieces.push([left, start, color]);
    if (right > end) pieces.push([end, right, color]);
    return pieces;
  });
}

export function addHighlight(ranges, start, end, color = "yellow") {
  const sorted = [
    ...subtractHighlight(ranges, start, end),
    [start, end, color],
  ].sort((a, b) => a[0] - b[0]);
  return sorted.reduce((result, range) => {
    const previous = result.at(-1);
    if (previous && range[0] === previous[1] && range[2] === previous[2])
      previous[1] = range[1];
    else result.push(range);
    return result;
  }, []);
}

// Edits are [oldStart, oldEnd, replacementLength] in UTF-16 units.
// A space inserted at a selection edge belongs to neither adjacent word.
function remapOffset(position, edits, isEnd) {
  let delta = 0;
  for (const [left, right, length] of edits) {
    if (position < left || (position === left && (isEnd || left !== right))) break;
    if (position < right) return left + delta + (isEnd ? length : 0);
    delta += length - (right - left);
  }
  return position + delta;
}

// Run after the original Cambridge 14 migration. Read exclusively from the
// old keys because paragraph joins can reuse a key for a different paragraph.
export function migrateReadingText(record, moves) {
  if (!moves || record.readingTextRevision === 1) return;
  const attempts = [
    record.attempts.reading,
    ...record.history.filter((item) => item.module === "reading"),
  ];
  for (const attempt of attempts) {
    if (!attempt?.highlights) continue;
    const updated = {};
    for (const [key, ranges] of Object.entries(attempt.highlights)) {
      if (!Object.hasOwn(moves, key)) {
        updated[key] = ranges;
      }
    }
    for (const [key, segments] of Object.entries(moves)) {
      // A duplicated stem can split into several option nodes.
      for (const [from, to, target, base, edits] of segments) {
        for (const [start, end, color] of attempt.highlights[key] || []) {
          if (end <= from || start >= to) continue;
          const left = base + remapOffset(Math.max(start, from) - from, edits, false);
          const right = base + remapOffset(Math.min(end, to) - from, edits, true);
          if (left < right) {
            updated[target] = addHighlight(updated[target] || [], left, right, color);
          }
        }
      }
    }
    attempt.highlights = updated;
  }
  record.readingTextRevision = 1;
}
