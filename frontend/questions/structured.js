import { escapeHtml } from "../shared/html.js";

function cellObject(cell) {
  return typeof cell === "string" ? { text: cell } : cell;
}

function inlineText(text, context) {
  const { active, answerBox, flagButton } = context;
  return String(text ?? "")
    .split("\n")
    .map((line) =>
      escapeHtml(line).replace(/\[\[(\d+)\]\]/g, (_, id) => {
        const number = Number(id);
        return `<span class="structured-blank" id="q${number}" tabindex="-1"><strong class="qnum">${number}</strong>${answerBox(number, active)}${flagButton(number, active)}</span>`;
      }),
    )
    .join("<br>");
}

function resultsMarkup(group, context) {
  if (!context.active.submittedAt) return "";
  return group.questions
    .filter(context.matchesFilter)
    .map(
      (question) =>
        `<div class="q" id="review-q${question.id}" tabindex="-1"><strong class="qnum">${question.id}.</strong>${context.resultMarkup(question, context.active)}</div>`,
    )
    .join("");
}

function renderTable(layout, context) {
  const title = layout.title
    ? `<caption>${escapeHtml(layout.title)}</caption>`
    : "";
  const header = (layout.columns || [])
    .map((column) => `<th scope="col">${escapeHtml(column)}</th>`)
    .join("");
  const rows = (layout.rows || [])
    .map((row) => {
      const cells = (row.cells || row)
        .map((rawCell) => {
          const cell = cellObject(rawCell);
          const tag = cell.header ? "th" : "td";
          const scope = cell.header ? ' scope="row"' : "";
          const rowSpan = cell.rowSpan > 1 ? ` rowspan="${cell.rowSpan}"` : "";
          const colSpan = cell.colSpan > 1 ? ` colspan="${cell.colSpan}"` : "";
          return `<${tag}${scope}${rowSpan}${colSpan}>${inlineText(cell.text, context)}</${tag}>`;
        })
        .join("");
      return `<tr>${cells}</tr>`;
    })
    .join("");
  return `<div class="structured-layout structured-table"><table>${title}<thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>`;
}

function renderFlow(layout, context) {
  const nodes = (layout.nodes || [])
    .map(
      (node, index) =>
        `<div class="structured-flow-node">${inlineText(node.text ?? node, context)}</div>${
          index < layout.nodes.length - 1
            ? '<div class="structured-flow-arrow" aria-hidden="true">↓</div>'
            : ""
        }`,
    )
    .join("");
  return `<div class="structured-layout structured-flow" aria-label="${escapeHtml(layout.title || "Flow chart")}">${
    layout.title ? `<h3>${escapeHtml(layout.title)}</h3>` : ""
  }${nodes}</div>`;
}

export const structuredLayoutRenderer = Object.freeze({
  supports: (group) => Boolean(group.structuredLayout),
  render({ group, active, ...context }) {
    const layout = group.structuredLayout;
    const body = layout.type === "table"
      ? renderTable(layout, { ...context, active })
      : renderFlow(layout, { ...context, active });
    return body + resultsMarkup(group, { ...context, active });
  },
});
