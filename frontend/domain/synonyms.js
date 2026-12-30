export function isSynonymPhrase(value) {
  const text = String(value ?? "").trim();
  return Boolean(text) && text.length <= 80 && text.split(/\s+/).length <= 8 &&
    /^[^\s.!?,:;\[\]{}]+(?:\s+[^\s.!?,:;\[\]{}]+)*$/u.test(text);
}
