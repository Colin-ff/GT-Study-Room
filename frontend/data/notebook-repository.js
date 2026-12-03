import { MAX_SELECTION_LENGTH, clean, wordKey } from "../domain/notebook.js";
const vocabularyKey = (testKey) => "g-study-room:vocabulary:v1:" + testKey;
const WRITING_KEY = "g-study-room:writing-notes:v1";

/** Synchronous repository port. Rendering never reads or writes localStorage directly. */
export function createNotebookRepository(storage) {
  function readArray(key) {
    const result = JSON.parse(storage.getItem(key) ?? "[]");
    if (!Array.isArray(result)) throw new Error("Invalid notebook record");
    return result;
  }
  const read = (testKey) => readArray(vocabularyKey(testKey));
  const write = (testKey, entries) =>
    storage.setItem(vocabularyKey(testKey), JSON.stringify(entries));
  return {
    read,
    add(testKey, passage, title, selection) {
      const text = clean(selection),
        key = wordKey(text),
        entries = read(testKey);
      if (!/[\p{L}\p{N}]/u.test(text) || text.length > MAX_SELECTION_LENGTH)
        throw new Error("Invalid word or phrase");
      if (
        !entries.some((item) => item.passage === passage && item.key === key)
      ) {
        entries.unshift({ passage, title, key, text, note: "" });
        write(testKey, entries);
      }
      return key;
    },
    setNote(testKey, passage, key, note) {
      const entries = read(testKey),
        entry = entries.find(
          (item) => item.passage === passage && item.key === key,
        );
      if (!entry) throw new Error("Entry removed");
      entry.note = note;
      write(testKey, entries);
    },
    remove(testKey, passage, key) {
      write(
        testKey,
        read(testKey).filter(
          (item) => item.passage !== passage || item.key !== key,
        ),
      );
    },
    readWritingNotes: () => readArray(WRITING_KEY),
    saveWritingNotes(notes) {
      if (!Array.isArray(notes))
        throw new TypeError("Writing notes must be an array");
      storage.setItem(WRITING_KEY, JSON.stringify(notes));
    },
  };
}
