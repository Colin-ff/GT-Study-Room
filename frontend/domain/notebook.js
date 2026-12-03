export const MAX_SELECTION_LENGTH = 180;
export const clean = (text) => String(text).replace(/\s+/g, " ").trim();
export const wordKey = (text) => clean(text).normalize("NFKC").toLowerCase();
