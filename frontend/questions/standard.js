import { escapeHtml } from "../shared/html.js";

// Legacy display fallback, kept explicit so the refactor does not change existing paper layouts.
const legacyHeadings = {
  "Note completion": "Achieving a better work-life balance",
};

export const standardRenderer = Object.freeze({
  supports: () => true,
  render({ group, active, visibleQuestions, questionMarkup }) {
    const labels = Object.entries(group.choiceLabels || {});
    const choiceList = labels.length
      ? `<div class="choice-list">${labels
          .map(
            ([key, label]) =>
              `<div><strong>${escapeHtml(key)}</strong><span>${escapeHtml(label)}</span></div>`,
          )
          .join("")}</div>`
      : "";
    const heading = group.heading ?? legacyHeadings[group.kind];
    return (
      choiceList +
      (heading ? `<h3>${escapeHtml(heading)}</h3>` : "") +
      visibleQuestions
        .map((question) => questionMarkup(question, group, active))
        .join("")
    );
  },
});
