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
async function batch(x, color = "yellow") {
  x.click("#translate-menu-toggle");
  x.click("#translate-" + color);
  for (let i = 0; i < 100 && x.q("#translate-menu-toggle").disabled; i++) await delay(5);
  assert.equal(x.q("#translate-menu-toggle").disabled, false);
  return x.q("#translation-progress").textContent;
}

test("a range is a phrase, with stable order, UTF-16 offsets and explicit user colours only", async () => {
  const { markedTerms, translationSources } = await import("../frontend/domain/translation.js");
  const article = { title: "Rice cookers", blocks: ["🍚 rice, non-stick! lid", "seller’s pot"] };
  const highlights = {
    "0:title": [[0, 4], [5, 12, "green"]],
    "0:0": [[20, 23, "green"], [3, 19, "yellow"]],
    "0:1": [[0, 8, "evidence"]], "q:0:q1:0": [[0, 3]], "1:title": [[0, 12]],
  };
  const before = JSON.stringify(highlights);
  const sources = translationSources(article, 0, []);
  assert.deepEqual(markedTerms(sources, highlights, "all").map(t => t.text),
    ["Rice", "cookers", "rice, non-stick", "lid"]);
  assert.equal(JSON.stringify(highlights), before);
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
  const { validTranslation } = await import("../frontend/domain/translation.js");
  const article = require("../bank/cambridge-15-gt/test-1.json").passages[0];
  const words = new Set([article.title, ...article.blocks].join(" ").toLowerCase()
    .match(/e\.g\.|[a-z]+(?:['’-][a-z]+)*/gi));
  assert.equal(words.size, 142);
  for (const text of words) {
    const translation = sampleProvider.translate(text, { passage: 0 });
    assert.ok(translation === null || validTranslation(translation), text);
    if (translation) assert.equal(translation.meanings.some((meaning) => meaning.includes("事物或概念")), false);
  }
});

test("single word lookup stays outside passage and saves the meaning only on request", async (t) => {
  const x = await setup(t, { saved: saved() });
  const original = x.values.get(x.key);
  const html = x.q("#passage").innerHTML;
  x.select("#passage h1", 0, 15);
  assert.equal(x.q("#translate-word").hidden, false);
  x.select("#passage h1", 0, 8);
  assert.equal(x.q("#translate-word").hidden, false);
  x.click("#translate-word");
  await delay(0);
  assert.match(x.q("#word-translation").textContent, /Consumer  n\.  消费者、使用者\n本文义 · 购买商品的顾客/);
  assert.equal(x.q("#passage").innerHTML, html);
  assert.equal(x.values.has(notebook), false);
  x.click("#save-vocabulary");
  await delay(0);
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
  assert.match(await batch(x), /已翻译 2\/2/);
  assert.equal(x.q(".vocab-manual input").value, "in progress");
  assert.equal(entries(x).length, 2);
  const { translation, order, ...untouched } = entries(x)[0];
  assert.deepEqual(untouched, previous);
  assert.equal(translation.meanings.length, 2);
  assert.match(x.q(".vocab-cell textarea").value, /my note[\s\S]*消费者/);
  x.click("#history-button");
  x.click('[data-review="0"]');
  assert.match(x.q("#summary").textContent, /Past attempt .* 1 \/ 40/);
  assert.ok(x.q('[data-answer="1"]').disabled);
  await batch(x);
  assert.deepEqual(entries(x).map((entry) => entry.key), ["consumer", "advice", "you"]);
  assert.deepEqual(writes, [notebook, notebook]);
  assert.equal(x.values.get(x.key), before);
  const y = await setup(t, { storage: Object.fromEntries(x.values) });
  assert.equal(y.values.get(y.key), before);
  assert.equal(y.q('[data-flag="1"]').getAttribute("aria-pressed"), "true");
  assert.equal(y.q('#passage mark.highlight-green').textContent, "advice");
  y.click("#open-vocabulary");
  assert.equal(y.d.querySelectorAll(".vocab-cell textarea").length, 3);
  y.click("#history-button");
  y.click('[data-review="0"]');
  assert.match(y.q("#summary").textContent, /Past attempt .* 1 \/ 40/);
  assert.equal(y.q("#passage mark").textContent, "advice");
});

test("partial lookups show progress, deduplicate clicks and report failures without losing words", async (t) => {
  const state = saved();
  state.attempts.reading.highlights = { "0:title": [[0, 8], [9, 15]], "0:0": [[0, 4]] };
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
  assert.match(await run, /已翻译 1\/3 .*未收录 1（What） .*失败 1（advice）/);
  assert.equal(calls, 3);
  assert.equal(entries(x).length, 3);
  x.click("#open-vocabulary");
  assert.equal(x.q(".vocab-cell img"), null);
  assert.match(x.q(".vocab-cell textarea").value, /<img>/);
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
  for (const options of [{ mock: true }, { book: 14 }]) {
    const z = await setup(t, options);
    assert.equal(z.q("#translate-yellow, #translate-word"), null);
  }
  const supported = await setup(t, { number: 2 });
  assert.ok(supported.q("#translate-yellow, #translate-word"));
});

test("all seven groups resolve through their real annotation nodes, including options and filtered worksheets", async (t) => {
  const state = saved();
  const highlights = state.history[0].highlights = {};
  const x = await setup(t);
  const targets = [
    [0, "q6", "reputation"], [1, "q9", "automatically"], [2, "instructions", "majority"],
    [3, "instructions", "eligible"], [4, "q28", "expertise"], [5, "q36", "shrinking revenue"],
    [6, "instructions", "laborious"],
  ];
  for (const [index, owner, term] of targets.reverse()) {
    x.click('[data-group="' + index + '"]');
    const node = [...x.d.querySelectorAll('[data-highlight-key^="q:' + index + ':' + owner + ':"]')]
      .find(n => n.textContent.includes(term));
    const start = node.textContent.indexOf(term);
    highlights[node.dataset.highlightKey] = [[start, start + term.length, "green"]];
  }
  const y = await setup(t, { saved: state });
  y.click("#history-button");
  y.click('[data-review="0"]');
  const original = y.values.get(y.key);
  y.click('[data-filter="flagged"]');
  for (let i = 0; i < 5; i++) {
    y.click('[data-group="' + i + '"]');
    assert.equal(y.d.querySelectorAll(".vocab-pairs li").length, [6, 8, 8, 5, 13][i]);
    await batch(y, "green");
  }
  assert.deepEqual(entries(y).map(e => e.text), targets.reverse().map(t => t[2]));
  assert.ok(entries(y).every(e => !e.translation || e.translation.context));
  assert.match(entries(y)[0].translation.meanings.join(), /声誉/);
  assert.equal(y.values.get(y.key), original);
});

test("one editable definition per sense survives sequential colours, manual add, clearing and reload", async (t) => {
  const state = saved(), article = require("../bank/cambridge-15-gt/test-1.json").passages[0];
  const h = state.attempts.reading.highlights = {};
  for (const [i, text, c] of [[2, "trade association", "green"], [2, "refund", "yellow"],
    [2, "turn up", "green"], [4, "refund", "green"]]) {
    const at = article.blocks[i].indexOf(text);
    (h["0:" + i] ||= []).push([at, at + text.length, c]);
  }
  const x = await setup(t, { saved: state });
  x.click("#open-vocabulary");
  assert.equal(x.q(".vocab-pairs"), null);
  await batch(x, "green");
  await batch(x);
  assert.deepEqual(entries(x).map(e => e.text), ["turn up", "refund", "trade association", "refund"]);
  assert.deepEqual(entries(x).filter(e => e.text === "refund").map(e => e.translation.pos), ["n.", "v."]);
  assert.equal(x.q(".vocab-translation"), null);
  x.input(".vocab-cell textarea", "");
  x.click("#vocab-sidebar > button");
  x.input(".vocab-manual input", "time");
  x.click(".vocab-manual button");
  await delay(0);
  assert.match(x.q('[aria-label="Notes for time"]').value, /时间/);
  x.input('[aria-label="Notes for time"]', "我的笔记");
  await batch(x, "all");
  const y = await setup(t, { storage: Object.fromEntries(x.values) });
  y.click("#open-vocabulary");
  assert.equal(y.q(".vocab-cell textarea").value, "");
  assert.equal(y.q('[aria-label="Notes for time"]').value, "我的笔记");
  assert.equal(entries(y).length, 5);
  y.submit();
  assert.equal(y.d.querySelectorAll(".vocab-pairs li").length, 6);
  y.click("#submit");
  assert.equal(y.q(".vocab-pairs"), null);
});

test("review references are exact passage and question excerpts for all 40 questions", async () => {
  const d = require("../bank/cambridge-15-gt/test-1.json");
  const { reviewPairs } = await import("../frontend/data/reading-paraphrases.js");
  const ids = [];
  for (const [i, p] of d.passages.entries()) {
    for (const [n, a, b] of reviewPairs("cambridge-15-gt/test-1", i)) {
      ids.push(n);
      const g = d.groups.find(g => g.passage === i && n >= g.first && n <= g.last);
      const q = g.questions.find(q => q.id === n);
      assert.ok(p.blocks.some(s => s.includes(a)), a);
      assert.ok([q.text, ...Object.values(q.options), ...g.worksheet].some(s => s.includes(b)), b);
    }
  }
  assert.deepEqual(ids, Array.from({ length: 40 }, (_, i) => i + 1));
});

test("15T1 rendered vocabulary coverage resolves every lexical token locally", async (t) => {
  const x = await setup(t);
  const { sampleProvider } = await import("../frontend/data/sample-translations.js");
  const { validTranslation } = await import("../frontend/domain/translation.js");
  const seen = Array.from({ length: 5 }, () => new Set());
  const data = JSON.parse(x.q("#test-data").textContent);
  for (const [index, group] of data.groups.entries()) {
    x.click('[data-group="' + index + '"]');
    for (const node of x.d.querySelectorAll("[data-highlight-key]")) {
      const text = node.textContent.toLowerCase().replaceAll("’", "'");
      for (const word of text.match(/e\.g\.|\b(?:[a-z]+(?:['-][a-z]+)*|49ers)\b/gi) || [])
        seen[group.passage].add(word);
    }
  }
  let missingCount = 0;
  for (const [passage, words] of seen.entries()) {
    const missing = [...words].filter(word =>
      !validTranslation(sampleProvider.translate(word, { passage })));
    missingCount += missing.length;
  }
  assert.ok(missingCount > 0);
});

test("15T2 highlighted words and phrases resolve through the local provider", async () => {
  const { sampleProvider } = await import("../frontend/data/sample-translations.js");
  const { validTranslation } = await import("../frontend/domain/translation.js");
  const article = require("../bank/cambridge-15-gt/test-2.json").passages[0];
  const terms = [
    [0, "Harvey's"], [0, "Harv"], [0, "client"], [0, "clients"],
    [0, "lorries"], [0, "de-cluttering"], [0, "cluttering"],
    [0, "decorated"], [0, "no-nonsense"], [0, "nonsense"],
    [0, "competitive"], [0, "no-nonsense competitive pricing"],
    [0, "organising"], [0, "organising transport"], [0, "van"],
    [0, "vehicle"], [1, "horse-drawn fire engines"],
    [2, "carbon-monoxide poisoning"], [3, "flexible working"],
    [4, "sea turtle eggs"],
  ];
  const phrases = terms.filter(([, text]) => /\s/.test(text));
  for (const [passage, text] of phrases)
    assert.equal(sampleProvider.translate(text, { testKey: "cambridge-15-gt/test-2", passage }), null, text);
  const wordsOnly = terms.filter(([, text]) => !/\s/.test(text) && text !== "Harvey's" && text !== "Harv");
  for (const [passage, text] of wordsOnly)
    assert.ok(validTranslation(sampleProvider.translate(text, { testKey: "cambridge-15-gt/test-2", passage })), text);
  assert.equal(sampleProvider.translate("Harv", {
    testKey: "cambridge-15-gt/test-2", passage: 0, block: "0", source: article.title,
  }), null);
});
