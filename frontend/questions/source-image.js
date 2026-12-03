export const sourceImageRenderer = Object.freeze({
  supports: (group) => Boolean(group.sourceImage),
  render({ group, active, visibleQuestions, questionMarkup }) {
    const answers = visibleQuestions
      .map((question) => questionMarkup(question, group, active))
      .join("");
    return `<div class="source-layout"><figure class="source-sheet">
      <img src="data:image/jpeg;base64,${group.sourceImage}" alt="Original layout for questions ${group.first}–${group.last}">
      </figure><section class="source-answers" aria-label="Answer fields"><h3>Your answers</h3>${answers}</section></div>`;
  },
});
