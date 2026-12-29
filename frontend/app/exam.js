import { grade } from "../domain/answers.js";
import { remainingTime } from "../domain/timer.js";
import { bundledReviewProvider } from "../domain/review.js";
import { createAttemptRepository } from "../data/attempt-repository.js";
import { createVocabulary } from "../features/notebooks/index.js";
import { bindExamEvents } from "../features/exam-events.js";
import { createReviewFeature } from "../features/review.js";
import { createQuestionsFeature } from "../features/questions.js";
import { createReadingFeature } from "../features/reading.js";
import { createWritingFeature } from "../features/writing.js";
import { createAnnotationsFeature } from "../features/annotations.js";
import { createTranslationFeature } from "../features/translation.js";
import { sampleProvider } from "../data/sample-translations.js";
import { createHistoryFeature } from "../features/history.js";
import { createTimerFeature } from "../features/timer.js";
import { createNavigationFeature } from "../features/navigation.js";

/** Resolve the stable attempt key while accepting pages built before storageKey was embedded. */
export function examStorageKeys(window, data, isMock = false) {
  let base = typeof data?.storageKey === "string" ? data.storageKey.trim() : "";
  if (!base) {
    const match = String(window.location?.pathname || "").match(
      /\/tests\/([^/]+)\/(test-\d+)(?:\.html)?\/?$/i,
    );
    if (match) base = `${decodeURIComponent(match[1])}-${match[2]}-v2`;
  }
  if (!base) throw new Error("Exam data needs a storageKey or test URL");
  const current = isMock ? `${base}:mock` : base;
  const legacyBase = base.endsWith("-v2") ? base.slice(0, -3) : "";
  const legacy = legacyBase && (isMock ? `${legacyBase}:mock` : legacyBase);
  return { key: current, fallbackKeys: legacy ? [legacy] : [] };
}

/** Composition root. All DOM, storage, clock and review-provider dependencies enter here. */
export function startExam(window, options = {}) {
  const { document } = window;
  const data =
    options.data ||
    JSON.parse(document.querySelector("#test-data").textContent);
  const now = options.now || (() => window.Date.now());
  const parameters = new window.URLSearchParams(window.location.search);
  const isMock = parameters.get("practice") === "mock";
  const cleanup = [];
  const onStorageError = () => {
    document.querySelector("#storage-warning").hidden = false;
  };
  const repository =
    options.attemptRepository ||
    createAttemptRepository({
      storage: options.storage || window.localStorage,
      ...examStorageKeys(window, data, isMock),
      highlightMoves: data.highlightMoves,
      readingTextMoves: data.readingTextMoves,
      onError: onStorageError,
    });
  const record = repository.load();
  const session = {
    isMock,
    mode: "reading",
    groupIndex: 0,
    writingIndex: 0,
    writingRevisionColor: "red",
    writingReferenceHeight: 34,
    currentQuestion: null,
    review: null,
    selection: [],
    reviewFilter: "all",
    chatQuestion: null,
    displayedHistory: [],
    chatThreads: new Map(),
  };
  const vocabulary =
    options.vocabulary ||
    createVocabulary(window, {
      storage: options.storage || window.localStorage,
    });
  const provider = options.reviewProvider || bundledReviewProvider;
  const actions = {
    attempt: () => session.review || record.attempts[session.mode],
    save: () => {
      const saved = repository.save(record);
      if (!saved) onStorageError();
      return saved;
    },
  };
  const services = {
    now,
    translationProvider: options.translationProvider ?? sampleProvider,
    grade: (answers) =>
      grade(
        data.groups.flatMap((group) => group.questions),
        answers,
      ),
    remainingTime: (active) => remainingTime(active, now()),
    reviewReply: (message, number) =>
      provider.reply(message, number, {
        data,
        answers: actions.attempt().answers,
      }),
  };
  const listen = (node, event, handler, options) => {
    node.addEventListener(event, handler, options);
    cleanup.push(() => node.removeEventListener(event, handler, options));
  };
  const context = {
    data,
    record,
    session,
    vocabulary,
    document,
    window,
    actions,
    services,
    listen,
    questionRenderers: options.questionRenderers,
  };
  Object.assign(actions, createReviewFeature(context));
  Object.assign(actions, createQuestionsFeature(context));
  Object.assign(actions, createReadingFeature(context));
  Object.assign(actions, createWritingFeature(context));
  Object.assign(actions, createAnnotationsFeature(context));
  Object.assign(actions, createTranslationFeature(context));
  Object.assign(actions, createHistoryFeature(context));
  Object.assign(actions, createTimerFeature(context));
  Object.assign(actions, createNavigationFeature(context));
  bindExamEvents(context);
  document.body.classList.toggle("mock-exam", isMock);
  if (isMock) {
    const title = document.querySelector("#exam-title");
    title.textContent = title.textContent.replace(/ Practice$/, " Mock");
    document.querySelector("#study-layout").after(document.querySelector("#numbers"));
  }
  if (parameters.has("passage") && !isMock) {
    const index = data.groups.findIndex(
      (group) => String(group.passage) === parameters.get("passage"),
    );
    if (index >= 0) session.groupIndex = index;
  }
  actions.openModule(
    parameters.get("mode") === "writing" ? "writing" : "reading",
  );
  const interval = window.setInterval(actions.tick, 500);
  return {
    destroy() {
      actions.stopTranslations();
      window.clearInterval(interval);
      cleanup.forEach((dispose) => dispose());
      vocabulary.closeReading();
      vocabulary.closeWriting();
      session.chatThreads.clear();
      for (const node of document.querySelectorAll(
        "#history-list, #merge-history, #reading-tab, #writing-tab, #history-button, #start-timer, #reset-timer, #submit, #submit-dialog, #sections, #review-filters, #numbers, #workspace",
      )) {
        node.onclick = node.onchange = node.oninput = node.onclose = null;
      }
    },
  };
}
