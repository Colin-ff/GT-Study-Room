const test = require("node:test");
const assert = require("node:assert/strict");
const { setTimeout: delay } = require("node:timers/promises");
const { mount, attempt } = require("./helpers/exam.cjs");

const notebook = "g-study-room:vocabulary:v1:cambridge-15-gt/test-1";
const entries = (x) => JSON.parse(x.values.get(notebook));
const current = () => attempt({
  answers: { 1: "NOT GIVEN" }, flags: { 1: true }, answerTimestamps: { 1: 125 },
  timerPaused: true, remainingMs: 100000, extraField: "keep",
  highlights: { "0:title": [[0, 8], [9, 15, "green"]], "1:title": [[0, 4]], "q:0:q1:0": [[0, 3]] },
});
const saved = () => ({
  attempts: { reading: current(), writing: attempt({ drafts: ["draft", "essay"] }) },
  history: [{ ...current(), module: "reading", submittedAt: 555, highlights: { "0:title": [[9, 15]] } }],
  custom: 123,
});

async function setup(t, options = {}) {
  const x = await mount({ book: 15, ...options });
  t.after(() => x.close());
  x.w.Range.prototype.getBoundingClientRect = () => ({ left: 80, top: 80, bottom: 96, width: 90 });
  return x;
}
async function batch(x) {
  x.click("#translate-yellow");
  for (let i = 0; i < 100 && x.q("#translate-yellow").disabled; i++) await delay(5);
  assert.equal(x.q("#translate-yellow").disabled, false);
  return x.q("#translation-progress").textContent;
}

test("yellow words use title and block offsets, old colours, punctuation and per-passage deduplication", async () => {
  const { yellowWords, singleWord } = await import("../frontend/domain/translation.js");
  const article = { title: "Rice cookers", blocks: ["🍚 rice, non-stick! lid", "seller’s pot"] };
  const highlights = {
    "0:title": [[0, 4], [5, 12, "green"]],
    "0:0": [[3, 19, "yellow"], [20, 23, "green"]],
    "0:1": [[0, 8]], "q:0:q1:0": [[0, 2]], "1:title": [[0, 12]],
  };
  const before = JSON.stringify(highlights);
  assert.deepEqual(yellowWords(article, 0, highlights), [
    { text: "Rice", block: "title" }, { text: "non-stick", block: "0" },
    { text: "seller’s", block: "1" },
  ]);
  assert.equal(JSON.stringify(highlights), before);
  assert.equal(singleWord(" ‘chargeback’ "), "chargeback");
  assert.equal(singleWord("consumer advice"), null);
  assert.equal(singleWord("42"), null);
});

test("all five articles have contextual samples and different uses of claim and refund", async () => {
  const { sampleProvider } = await import("../frontend/data/sample-translations.js");
  const { validTranslation } = await import("../frontend/domain/translation.js");
  for (const [passage, word] of ["claim", "rice", "hazard", "claim", "gold"].entries())
    assert.ok(validTranslation(sampleProvider.translate(word, { passage })));
  assert.equal(sampleProvider.translate("claim", { passage: 0 }).pos, "n.");
  assert.equal(sampleProvider.translate("claim", { passage: 3 }).pos, "v.");
  assert.equal(sampleProvider.translate("refund", { passage: 0, block: "4" }).pos, "v.");
  assert.equal(sampleProvider.translate("constructor", { passage: 0 }), null);
});

test("the bundled sample translates every distinct word in Consumer advice", async () => {
  const { sampleProvider } = await import("../frontend/data/sample-translations.js");
  const { yellowWords, validTranslation } = await import("../frontend/domain/translation.js");
  const article = require("../bank/cambridge-15-gt/test-1.json").passages[0];
  const highlights = { "0:title": [[0, article.title.length]] };
  article.blocks.forEach((text, i) => { highlights["0:" + i] = [[0, text.length]]; });
  const words = yellowWords(article, 0, highlights);
  assert.equal(words.length, 142);
  for (const { text, block } of words)
    assert.ok(validTranslation(sampleProvider.translate(text, { passage: 0, block })), text);
});

test("single word lookup stays outside passage and saves the meaning only on request", async (t) => {
  const x = await setup(t, { saved: saved() });
  const original = x.values.get(x.key);
  const html = x.q("#passage").innerHTML;
  x.select("#passage h1", 0, 15);
  assert.ok(x.q("#translate-word").hidden);
  x.select("#passage h1", 0, 8);
  assert.equal(x.q("#translate-word").hidden, false);
  x.click("#translate-word");
  await Promise.resolve();
  await Promise.resolve();
  assert.match(x.q("#word-translation").textContent, /Consumer  n\.  消费者、使用者\n本文义 · 购买商品的顾客/);
  assert.equal(x.q("#passage").innerHTML, html);
  assert.equal(x.values.has(notebook), false);
  x.click("#save-vocabulary");
  assert.equal(entries(x)[0].translation.context, "购买商品的顾客");
  assert.equal(x.values.get(x.key), original);
});

test("batch and history review preserve the record byte for byte, notes, score and reload", async (t) => {
  const previous = { key: "consumer", text: "consumer", note: "my note", passage: 0, title: "old", custom: 1 };
  const x = await setup(t, { saved: saved(), storage: { [notebook]: JSON.stringify([previous]) } });
  const before = x.values.get(x.key);
  const writes = [];
  const write = x.port.setItem;
  x.port.setItem = (key, value) => { writes.push(key); write(key, value); };
  x.click("#open-vocabulary");
  x.click("#vocab-sidebar > .vocab-button");
  x.input(".vocab-manual input", "in progress");
  assert.match(await batch(x), /已翻译 1\/1/);
  assert.equal(x.q(".vocab-manual input").value, "in progress");
  assert.equal(entries(x).length, 1);
  const { translation, ...untouched } = entries(x)[0];
  assert.deepEqual(untouched, previous);
  assert.equal(translation.meanings.length, 2);
  assert.match(x.q(".vocab-translation").textContent, /消费者/);
  x.click("#history-button");
  x.click('[data-review="0"]');
  assert.match(x.q("#summary").textContent, /Past attempt .* 1 \/ 40/);
  assert.ok(x.q('[data-answer="1"]').disabled);
  await batch(x);
  assert.deepEqual(entries(x).map((entry) => entry.key), ["advice", "consumer"]);
  assert.deepEqual(writes, [notebook, notebook]);
  assert.equal(x.values.get(x.key), before);
  const y = await setup(t, { storage: Object.fromEntries(x.values) });
  assert.equal(y.values.get(y.key), before);
  assert.equal(y.q('[data-flag="1"]').getAttribute("aria-pressed"), "true");
  assert.equal(y.q('#passage mark.highlight-green').textContent, "advice");
  y.click("#open-vocabulary");
  assert.equal(y.d.querySelectorAll(".vocab-translation").length, 2);
  y.click("#history-button");
  y.click('[data-review="0"]');
  assert.match(y.q("#summary").textContent, /Past attempt .* 1 \/ 40/);
  assert.equal(y.q("#passage mark").textContent, "advice");
});

test("partial lookups show progress, deduplicate clicks and report failures without losing words", async (t) => {
  const state = saved();
  state.attempts.reading.highlights = { "0:title": [[0, 15]], "0:0": [[0, 4]] };
  let resolve, calls = 0;
  const translationProvider = {
    supports: () => true,
    translate(word, { source }) {
      calls++;
      if (word === "Consumer") {
        assert.equal(source, "Consumer advice");
        return new Promise((done) => { resolve = done; });
      }
      if (word === "advice") throw new Error("Offline");
      return null;
    },
  };
  const x = await setup(t, { saved: state, appOptions: { translationProvider } });
  const run = batch(x);
  x.click("#translate-yellow");
  assert.match(x.q("#translation-progress").textContent, /0\/3/);
  await delay(10);
  resolve({ pos: "n.", meanings: ["消费者", "用户"], context: "<img>" });
  assert.match(await run, /已翻译 1\/3 .*未收录 1 .*失败 1/);
  assert.equal(calls, 3);
  assert.equal(entries(x).length, 3);
  x.click("#open-vocabulary");
  assert.equal(x.q(".vocab-translation img"), null);
  assert.match(x.q(".vocab-translation").textContent, /<img>/);
});

test("empty selection, storage failure, stale requests, mock and unrelated tests are isolated", async (t) => {
  const x = await setup(t);
  assert.match(await batch(x), /请先/);
  assert.equal(x.values.has(notebook), false);
  x.select("#passage h1", 0, 8);
  x.click("#highlight");
  const before = x.values.get(x.key);
  x.port.failWrites = true;
  assert.match(await batch(x), /保存失败/);
  assert.equal(x.values.get(x.key), before);
  assert.equal(x.values.has(notebook), false);
  const y = await setup(t, { saved: saved() });
  y.click("#translate-yellow");
  y.click('[data-group="1"]');
  await delay(10);
  assert.equal(y.values.has(notebook), false);
  assert.equal(y.q("#translation-progress").textContent, "");
  for (const options of [{ mock: true }, { number: 2 }, { book: 14 }]) {
    const z = await setup(t, options);
    assert.equal(z.q("#translate-yellow, #translate-word"), null);
  }
});
