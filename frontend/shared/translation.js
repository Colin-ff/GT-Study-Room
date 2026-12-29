import { validTranslation } from "../domain/translation.js";

export function translationText(value) {
  if (!validTranslation(value)) return "";
  return value.pos + "  " + value.meanings.join("、") + "\n本文义 · " + value.context;
}
