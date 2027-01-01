import { MAX_SELECTION_LENGTH, clean, wordKey } from "../domain/notebook.js";
import { isSynonymPhrase } from "../domain/synonyms.js";
const vocabularyKey = (testKey) => "g-study-room:vocabulary:v1:" + testKey;
const synonymKey = (testKey) => "g-study-room:synonyms:v1:" + testKey;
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
  const readSynonyms = (testKey, passage) => readArray(synonymKey(testKey))
    .filter((item) => item && item.passage === passage && Array.isArray(item.pair))
    .map((item) => item.pair);
  const addSynonym = (testKey, passage, pair) => {
    if (!Array.isArray(pair) || pair.length < 3 ||
      !isSynonymPhrase(pair[1]) || !isSynonymPhrase(pair[2]))
      throw new Error("Invalid synonym");
    const entries = readArray(synonymKey(testKey));
    entries.push({ passage, pair: [pair[0] ?? null, clean(pair[1]), clean(pair[2]), clean(pair[3] || "")] });
    storage.setItem(synonymKey(testKey), JSON.stringify(entries));
  };
  function addWords(testKey, passage, title, words) {
    const entries = read(testKey);
    const before = JSON.stringify(entries);
    const compare = (a, b) => (a?.[0] ?? Infinity) - (b?.[0] ?? Infinity) ||
      (a?.[1] ?? Infinity) - (b?.[1] ?? Infinity);
    const keys = words.map(({ text: selection, translation, order }) => {
      const text = clean(selection), base = wordKey(text);
      if (!/[\p{L}\p{N}]/u.test(text) || text.length > MAX_SELECTION_LENGTH)
        throw new Error("Invalid word or phrase");
      const candidates = entries.filter((item) => item.passage === passage &&
        wordKey(item.text).replaceAll("’", "'") === base.replaceAll("’", "'"));
      // Keep legacy keys. Different senses of the same spelling need independent notes.
      let entry = candidates.find((item) => !translation || !item.translation ||
        (item.translation.pos === translation.pos && item.translation.context === translation.context));
      if (!entry) {
        let key = base;
        for (let n = 2; entries.some((item) => item.passage === passage && item.key === key); n++)
          key = base + "\u0000" + n;
        entry = { passage, title, key, text, note: "" };
        if (order || translation || words.length > 1) entries.push(entry);
        else entries.unshift(entry);
      }
      if (order && compare(order, entry.order) < 0) entry.order = order;
      if (translation && !entry.translation) entry.translation = translation;
      return entry.key;
    });
    // Only reorder this passage, including results from earlier colour runs.
    const ordered = entries.filter((entry) => entry.passage === passage)
      .sort((a, b) => compare(a.order, b.order));
    let next = 0;
    const result = entries.map((entry) => entry.passage === passage ? ordered[next++] : entry);
    if (JSON.stringify(result) !== before) write(testKey, result);
    return keys;
  }
  return {
    read,
    readSynonyms,
    addSynonym,
    addWords,
    add(testKey, passage, title, text, translation) {
      return addWords(testKey, passage, title, [{ text, translation }])[0];
    },
    setNote(testKey, passage, key, note) {
      const entries = read(testKey),
        entry = entries.find(
          (item) => item.passage === passage && item.key === key,
        );
      if (!entry) throw new Error("Entry removed");
      entry.note = note;
      if (entry.translation) entry.noteEdited = true;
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
