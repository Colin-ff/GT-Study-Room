import { countWords } from "../domain/answers.js";
import { mergeHistoryRecords } from "../domain/attempts.js";
import { escapeHtml } from "../shared/html.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createHistoryFeature(context) {
  const { session, record, document, window, actions, services } = context;
  const $ = (selector) => document.querySelector(selector);
  function showHistory() {
    session.displayedHistory = [...record.history];
    $("#history-list").innerHTML = session.displayedHistory.length
      ? session.displayedHistory
          .map((entry, index) => {
            const moduleLabel =
              entry.module === "reading" ? "Reading" : "Writing";
            const detail =
              entry.module === "reading"
                ? `${services.grade(entry.answers)} / 40`
                : `${countWords(entry.drafts[0])} + ${countWords(entry.drafts[1])} words`;
            const date = escapeHtml(
              new window.Date(entry.submittedAt).toLocaleString(),
            );
            return `<div class="history-row"><label class="history-select"><input type="checkbox" data-merge="${index}" aria-label="Select ${moduleLabel} record ${index + 1}"><span><strong>${moduleLabel}</strong> · ${detail}${entry.mergedFrom ? ' <small class="merged-badge">Merged</small>' : ""}<br>
        <small class="muted">${date}</small></span></label>
        <button data-review="${index}">Review</button></div>`;
          })
          .join("")
      : "<p class='muted'>Submitted attempts will appear here.</p>";
    $("#history-merge-status").textContent = "";
    actions.updateMergeSelection();
    if (!$("#history").open) $("#history").showModal();
  }

  function selectedHistoryRecords() {
    return [...$("#history-list").querySelectorAll("[data-merge]:checked")].map(
      (input) => session.displayedHistory[Number(input.dataset.merge)],
    );
  }

  function updateMergeSelection() {
    const selected = actions.selectedHistoryRecords();
    for (const input of $("#history-list").querySelectorAll("[data-merge]")) {
      input.disabled =
        !input.checked &&
        (selected.length === 2 ||
          (selected.length > 0 &&
            session.displayedHistory[Number(input.dataset.merge)].module !==
              selected[0].module));
    }
    $("#merge-history").disabled = selected.length !== 2;
    $("#merge-history").textContent = `Merge selected (${selected.length}/2)`;
  }

  function mergeSelectedHistory() {
    const selected = actions.selectedHistoryRecords();
    if (selected.length !== 2 || selected[0].module !== selected[1].module)
      return;
    const previousHistory = record.history;
    const merged = mergeHistoryRecords(selected, services.now());
    record.history = [merged, ...previousHistory];
    if (!actions.save()) {
      record.history = previousHistory;
      $("#history-merge-status").textContent =
        "Could not save the merged record. Please try again.";
      return;
    }
    actions.showHistory();
    $("#history-merge-status").textContent =
      "Merged into a new record. Ready to review.";
  }

  return {
    showHistory,
    selectedHistoryRecords,
    updateMergeSelection,
    mergeSelectedHistory,
  };
}
