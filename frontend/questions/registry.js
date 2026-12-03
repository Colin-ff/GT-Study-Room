import { sourceImageRenderer } from "./source-image.js";
import { worksheetRenderer } from "./worksheet.js";
import { standardRenderer } from "./standard.js";

export const defaultQuestionRenderers = Object.freeze([
  sourceImageRenderer,
  worksheetRenderer,
  standardRenderer,
]);

/** Register specific renderers before the final fallback; existing rendering stays unchanged. */
export function createQuestionRegistry(renderers = defaultQuestionRenderers) {
  const handlers = [...renderers];
  if (
    handlers.some(
      (item) =>
        typeof item.supports !== "function" ||
        typeof item.render !== "function",
    )
  ) {
    throw new TypeError(
      "A question renderer needs supports(group) and render(context)",
    );
  }
  return Object.freeze({
    render(context) {
      const handler = handlers.find((item) => item.supports(context.group));
      if (!handler) throw new Error("No renderer for " + context.group.kind);
      return handler.render(context);
    },
  });
}
