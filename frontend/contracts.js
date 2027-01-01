/**
 * @typedef {Object} ReviewProvider
 * @property {(message: string, questionId: number, context: {data: Object, answers: Object}) => string|Promise<string>} reply
 *
 * @typedef {Object} AttemptRepository
 * @property {() => {attempts: Object, history: Array}} load
 * @property {(record: Object) => boolean} save
 *
 * @typedef {{pos: string, meanings: string[], context: string}} Translation
 * @typedef {Object} TranslationProvider
 * @property {(testKey: string) => boolean} supports
 * @property {(word: string, location: {testKey: string, passage: number, block: string, source?: string, start?: number}) => Translation|null|Promise<Translation|null>} translate
 *
 * @typedef {Object} QuestionRenderer
 * @property {(group: Object) => boolean} supports
 * @property {(context: Object) => string} render
 *
 * @typedef {Object} ExamContext
 * @property {Object} data Immutable compiled test pack.
 * @property {Object} record Persisted attempts/history; modify through application commands.
 * @property {Object} session Ephemeral view selection, mode and review state; never persisted.
 * @property {Object} actions Commands assembled only in app/exam.js.
 * @property {Object} services Bound grading, clock and review-provider functions.
 * @property {Object} vocabulary Notebook facade.
 * @property {Document} document Injected document.
 * @property {Window} window Injected browser environment.
 * @property {Function} listen Event registration with lifecycle cleanup.
 * @property {Array<QuestionRenderer>} [questionRenderers] Ordered extension handlers.
 */
export {};
