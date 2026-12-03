import { bundledReviewProvider } from "../domain/review.js";
import { defaultQuestionRenderers } from "../questions/registry.js";

/** Register extension implementations here; keep feature controllers unchanged. */
export const examExtensions = Object.freeze({
  reviewProvider: bundledReviewProvider,
  questionRenderers: defaultQuestionRenderers,
});
