import { clean, MAX_SELECTION_LENGTH } from "./notebook.js";

export function selectionText(value) {
  const text = clean(value).replace(/^[^a-z0-9£$]+|[^a-z0-9%]+$/gi, "");
  return text.length <= MAX_SELECTION_LENGTH && /[a-z]/i.test(text) ? text : null;
}

export function translationSources(article, passage, questions) {
  return [
    { block: "title", source: article.title },
    ...article.blocks.map((source, i) => ({ block: String(i), source })),
    ...questions,
  ].map((item, index) => ({ key: passage + ":" + item.block, ...item, index }));
}

// A saved interval is one expression, including internal spaces, apostrophes
// and hyphens. Long paragraph selections are split only at word boundaries.
export function markedTerms(sources, highlights, color, skipped = []) {
  const terms = [];
  for (const { key, source, block, index } of sources) {
    const ranges = [...(highlights[key] || [])].sort(([a], [b]) => a - b);
    for (const [left, right, paint = "yellow"] of ranges) {
      if (!["yellow", "green"].includes(paint) || (color !== "all" && color !== paint) ||
          left < 0 || right <= left || right > source.length) continue;
      const raw = source.slice(left, right);
      const chunks = raw.length <= MAX_SELECTION_LENGTH ? [raw] : raw.split(/\s+/);
      let cursor = left;
      for (const chunk of chunks) {
        const start = source.indexOf(chunk, cursor);
        cursor = start + chunk.length;
        const text = selectionText(chunk);
        if (text) terms.push({ text, source, block, start, order: [index, start] });
        else if (/\d/.test(chunk)) skipped.push(clean(chunk));
      }
    }
  }
  return terms;
}

export function validTranslation(value) {
  const nonempty = (s) => typeof s === "string" && s.trim().length > 0;
  return Boolean(value && nonempty(value.pos) &&
    Array.isArray(value.meanings) && [2, 3].includes(value.meanings.length) &&
    value.meanings.every(nonempty) &&
    (value.context == null || nonempty(value.context)));
}
