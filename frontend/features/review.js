import { normalize, isCorrect } from "../domain/answers.js";

/** @param {import("../contracts.js").ExamContext} context */
export function createReviewFeature(context) {
  const { data, session, document, actions, services } = context;
  const $ = (selector) => document.querySelector(selector);
  function hasReview() {
    return (
      session.mode === "reading" &&
      Boolean(data.explanations && actions.attempt().submittedAt)
    );
  }

  function matchesFilter(question) {
    if (session.reviewFilter === "flagged")
      return Boolean(actions.attempt().flags?.[question.id]);
    if (!actions.hasReview() || session.reviewFilter === "all") return true;
    const answers = actions.attempt().answers;
    if (!normalize(answers[question.id]))
      return session.reviewFilter === "unanswered";
    return session.reviewFilter === "wrong" && !isCorrect(question, answers);
  }

  function resetReview() {
    session.reviewFilter = "all";
    session.chatQuestion = null;
    session.chatThreads.clear();
  }

  function renderReviewFilters() {
    const filters = $("#review-filters");
    const active = actions.attempt();
    const hasFlags = Object.values(active.flags || {}).some(Boolean);
    const explanationsAvailable = actions.hasReview();
    filters.hidden =
      session.mode !== "reading" || !active.submittedAt || (!hasFlags && !explanationsAvailable);
    filters.innerHTML = filters.hidden
      ? ""
      : [
          ["all", "All questions"],
          ...(explanationsAvailable ? [["wrong", "Wrong answers"], ["unanswered", "Unanswered"]] : []),
          ...(hasFlags ? [["flagged", "Flagged"]] : []),
        ]
          .map(
            ([value, label]) =>
              `<button data-filter="${value}" aria-pressed="${value === session.reviewFilter}">${label}</button>`,
          )
          .join("");
  }

  function jumpToEvidence() {
    const passage = $("#passage");
    const mark = passage.querySelector(".evidence");
    if (!mark) return;
    passage.scrollTop +=
      mark.getBoundingClientRect().top -
      passage.getBoundingClientRect().top -
      24;
  }

  function selectQuestion(number) {
    if (session.chatQuestion !== number) session.chatQuestion = null;
    session.currentQuestion = number;
    const next = data.groups.findIndex(
      (group) => number >= group.first && number <= group.last,
    );
    if (next !== session.groupIndex) {
      session.groupIndex = next;
      actions.renderReading();
    } else {
      actions.renderNumbers();
      if (actions.hasReview()) {
        actions.renderPassage();
        actions.renderChat();
      }
    }
    const target = $("#review-q" + number) || $("#q" + number);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({
      block: actions.hasReview() ? "nearest" : "center",
    });
    if (actions.hasReview()) actions.jumpToEvidence();
  }

  function appendChat(messages, type, value) {
    const row = document.createElement("p");
    const label = document.createElement("strong");
    label.textContent = type + " · ";
    row.append(label, document.createTextNode(value));
    row.style.whiteSpace = "pre-wrap";
    messages.append(row);
    messages.scrollTop = messages.scrollHeight;
  }

  function renderChat() {
    const panel = $("#review-chat");
    if (!panel) return;
    panel.hidden =
      !actions.hasReview() ||
      session.chatQuestion !== session.currentQuestion ||
      !data.explanations[session.chatQuestion];
    if (panel.hidden) return;
    panel.querySelector("h3").textContent =
      `题目解析 · Q${session.chatQuestion}`;
    const messages = panel.querySelector(".review-messages");
    messages.replaceChildren();
    for (const [type, value] of session.chatThreads.get(session.chatQuestion) ||
      [])
      actions.appendChat(messages, type, value);
  }

  function askReview(message) {
    if (
      !message ||
      !actions.hasReview() ||
      session.chatQuestion !== session.currentQuestion ||
      !data.explanations[session.chatQuestion]
    )
      return;
    const question = session.chatQuestion;
    const thread = session.chatThreads.get(question) || [];
    const response = ["解析", "正在解析…"];
    thread.push(["你", message], response);
    if (thread.length > 20) thread.splice(0, thread.length - 20);
    session.chatThreads.set(question, thread);
    const complete = (value) => {
      // A reset/disposed session must not accept a response from an earlier request.
      if (session.chatThreads.get(question) !== thread) return;
      response[1] = String(value);
      if (session.chatQuestion === question) actions.renderChat();
    };
    try {
      const result = services.reviewReply(message, question);
      if (result && typeof result.then === "function")
        result.then(complete, () => complete("解析暂时不可用，请稍后重试。"));
      else complete(result);
    } catch {
      complete("解析暂时不可用，请稍后重试。");
    }
    actions.renderChat();
  }

  return {
    hasReview,
    matchesFilter,
    resetReview,
    renderReviewFilters,
    jumpToEvidence,
    selectQuestion,
    appendChat,
    renderChat,
    askReview,
  };
}
