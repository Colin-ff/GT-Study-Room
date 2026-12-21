export function sourceImageDetails(group) {
  const value = group?.sourceImage;
  if (!value) return null;
  if (typeof value === "string") {
    return {
      data: value,
      role: group.sourceImageRole || "fallback",
      anchor: group.sourceImageAnchor || "",
    };
  }
  if (typeof value === "object" && typeof value.data === "string") {
    return {
      data: value.data,
      role: value.role || group.sourceImageRole || "fallback",
      anchor: value.anchor || group.sourceImageAnchor || "",
    };
  }
  return null;
}

export function sourceImageIsIllustration(group) {
  return sourceImageDetails(group)?.role === "illustration";
}

export function sourceImageHasStructuredQuestions(group) {
  return Boolean(
    group?.questions?.some(
      (question) =>
        typeof question?.text === "string" && question.text.trim().length > 0,
    ),
  );
}

export const sourceImageRenderer = Object.freeze({
  // A source image is the final layout fallback. Structured worksheets are
  // rendered first so a recovered semantic layout is never hidden by the
  // original-page scan.
  supports: (group) =>
    Boolean(
      sourceImageDetails(group)?.data &&
        !group.worksheet?.length &&
        !sourceImageHasStructuredQuestions(group),
    ),
  render({ group, active, visibleQuestions, questionMarkup }) {
    const image = sourceImageDetails(group);
    const answers = visibleQuestions
      .map((question) => questionMarkup(question, group, active))
      .join("");
    return `<div class="source-layout"><figure class="source-sheet">
      <img src="data:image/jpeg;base64,${image.data}" alt="Original layout for questions ${group.first}–${group.last}">
      </figure><section class="source-answers" aria-label="Answer fields"><h3>Your answers</h3>${answers}</section></div>`;
  },
});
