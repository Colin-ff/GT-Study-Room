import { moduleProgress } from "../domain/progress.js";
import { createVocabulary } from "../features/notebooks/index.js";
import { createProgressRepository } from "../data/progress-repository.js";

export function startCatalog(window) {
  const { document } = window;
  const vocabulary = createVocabulary(window);
  const repository = createProgressRepository(window.localStorage);

  function formatProgress(progress) {
    return progress === null ? "未练习" : Math.round(progress) + "%";
  }
  function showProgress() {
    for (const card of document.querySelectorAll("[data-storage-key]")) {
      const record = repository.read(card.dataset.storageKey);
      const reading = moduleProgress(record, "reading");
      const writing = moduleProgress(record, "writing");
      card.querySelector('[data-module="reading"]').textContent =
        formatProgress(reading);
      card.querySelector('[data-module="writing"]').textContent =
        formatProgress(writing);
      const total =
        reading === null && writing === null
          ? null
          : ((reading ?? 0) + (writing ?? 0)) / 2;
      card.querySelector("[data-total]").textContent = formatProgress(total);
    }
  }
  document.querySelector("#book-vocabulary")?.addEventListener("click", () => {
    const tests = [...document.querySelectorAll("[data-vocabulary-key]")].map(
      (card) => ({
        key: card.dataset.vocabularyKey,
        label: card.querySelector("h2").textContent,
        url: card.querySelector('[href$="?mode=reading"]').href,
      }),
    );
    vocabulary.open({
      title: document.querySelector("h1").textContent + " vocabulary",
      tests,
    });
  });
  window.addEventListener("pageshow", showProgress);
  window.addEventListener("storage", showProgress);

  showProgress();
}
