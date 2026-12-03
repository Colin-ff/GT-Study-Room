/** Answer comparison is pure and independent of the DOM and persistence. */
export const normalize = (value) =>
  String(value ?? "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
export const countWords = (value) =>
  (
    String(value ?? "")
      .trim()
      .match(/\S+/g) || []
  ).length;
export const isCorrect = (question, answers) =>
  (question.accepted || [question.answer]).some(
    (answer) => normalize(answers[question.id]) === normalize(answer),
  );
export const grade = (questions, answers) =>
  questions.filter((question) => isCorrect(question, answers)).length;
