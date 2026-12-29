import { wordKey } from "./notebook.js";

const word = /e\.g\.|[a-z]+(?:['’-][a-z]+)*/gi;

export function singleWord(text) {
  const matches = text.match(word);
  return matches?.length === 1 && !/[\p{L}\p{N}]/u.test(text.replace(word, ""))
    ? matches[0]
    : null;
}

// Read only passage text. Question keys, review evidence and neighbouring
// passages must never contribute words to this list.
export function yellowWords(passage, index, highlights) {
  const words = new Map();
  function collect(block, text) {
    for (const [start, end, color = "yellow"] of highlights[index + ":" + block] || []) {
      if (color !== "yellow" || start < 0 || end <= start) continue;
      for (const match of text.slice(start, end).matchAll(word)) {
        const key = wordKey(match[0]);
        if (!words.has(key)) words.set(key, { text: match[0], block });
      }
    }
  }
  collect("title", passage.title);
  passage.blocks.forEach((text, i) => collect(String(i), text));
  return [...words.values()];
}

export function validTranslation(value) {
  const nonempty = (s) => typeof s === "string" && s.trim().length > 0;
  return Boolean(value && nonempty(value.pos) && nonempty(value.context) &&
    Array.isArray(value.meanings) && [2, 3].includes(value.meanings.length) &&
    value.meanings.every(nonempty));
}
