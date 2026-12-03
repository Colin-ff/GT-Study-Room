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
