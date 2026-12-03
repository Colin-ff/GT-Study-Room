export const escapeHtml = (value) =>
  String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );

export function highlightedText(block, ranges, from, to) {
  let position = from;
  let html = "";
  for (const [start, end, color] of ranges) {
    const markStart = Math.max(start, from);
    const markEnd = Math.min(end, to);
    if (markEnd <= markStart) continue;
    html +=
      escapeHtml(block.slice(position, markStart)) +
      `<mark class="highlight-${color === "green" ? "green" : "yellow"}">` +
      escapeHtml(block.slice(markStart, markEnd)) +
      "</mark>";
    position = markEnd;
  }
  return html + escapeHtml(block.slice(position, to));
}

export function renderEvidenceText(block, ranges, from, to, excerpts) {
  let position = from;
  let html = "";
  for (const excerpt of excerpts) {
    const offset = block.indexOf(excerpt);
    const start = Math.max(position, offset);
    const end = Math.min(to, offset + excerpt.length);
    if (offset < 0 || end <= start) continue;
    html += highlightedText(block, ranges, position, start);
    html += `<span class="evidence">${highlightedText(block, ranges, start, end)}</span>`;
    position = end;
  }
  return html + highlightedText(block, ranges, position, to);
}

export function element(document, tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
