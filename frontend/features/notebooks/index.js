import { MAX_SELECTION_LENGTH } from "../../domain/notebook.js";
import { createNotebookRepository } from "../../data/notebook-repository.js";
import { createReadingNotebook } from "./reading.js";
import { createWritingNotebook } from "./writing.js";

/** Public UI facade shared by the home page, catalog and exam. */
export function createVocabulary(
  window,
  { storage = window.localStorage, repository } = {},
) {
  const store = repository || createNotebookRepository(storage);
  return Object.freeze({
    ...createReadingNotebook(window, store),
    ...createWritingNotebook(window, store),
    add: store.add,
    addWords: store.addWords,
    maxSelectionLength: MAX_SELECTION_LENGTH,
  });
}
