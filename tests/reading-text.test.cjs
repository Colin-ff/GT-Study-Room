const test = require("node:test");
const assert = require("node:assert/strict");
const { mount, attempt } = require("./helpers/exam.cjs");

test("Harvey's Storage retains practice and history highlights across a joined paragraph and Q2 spacing", async (t) => {
  const original = attempt({
    answers: { 1: "FALSE", 2: "TRUE" },
    highlights: {
      "0:1": [[126, 134, "yellow"]],
      "0:2": [[21, 29, "green"], [401, 408, "yellow"]],
      "0:3": [[0, 9, "green"]],
      "q:0:q2:0": [[5, 13, "yellow"]],
    },
  });
  const x = await mount({book: 15, number: 2, saved: {
    attempts: {reading: original},
    history: [{...original, module: "reading", submittedAt: 100}],
  }});
  t.after(() => x.close());
  function check(page) {
    assert.ok(page.q('[data-block="1"]').textContent.includes("provided to all of our customers"));
    assert.equal(page.q("#q2 .qtext").textContent, "It is possible to arrange to share a storage unit with someone else.");
    assert.deepEqual([...page.d.querySelectorAll("#passage mark, #q2 mark")].map(m=>m.textContent),
      ["tailored", "included", "lorries", "Household", "possible"]);
    assert.equal(page.q('[data-block="2"] .passage-subheading').textContent, "Household storage");
  }
  check(x);
  x.click("#history-button");
  x.click('[data-review="0"]');
  check(x);
  assert.match(x.q("#summary").textContent, /Past attempt .* 1 \/ 40/);
  x.click('[data-evidence="1"]');
  assert.match(x.q(".evidence").textContent, /provided to all of our customers and included/);
  assert.ok(x.q("#q2 input").disabled);
  const y = await mount({book: 15, number: 2, storage: Object.fromEntries(x.values)});
  t.after(() => y.close());
  check(y);
});

test("worksheet joins, repeated options and moved words preserve ranges exactly once", async () => {
  const { migrateReadingText } = await import("../frontend/domain/highlights.js");
  const maps = require("../bank/reading-highlight-map.json");
  const cases = [
    [16, 4, "q:3:instructions:10", [2, 7], "q:3:instructions:9", [20, 25]],
    [16, 4, "q:3:instructions:19", [0, 11], "q:3:instructions:16", [13, 24]],
    [18, 3, "q:5:q37:0", [58, 68], "q:5:q37:1", [5, 15]],
    [19, 4, "q:6:q37:4", [71, 73], "q:6:q37:4", [65, 67]],
    [20, 2, "q:4:q30:0", [143, 147], "q:4:q30:3", [5, 9]],
  ];
  for (const [book, number, key, old, target, next] of cases) {
    const moves = maps["cambridge-" + book + "-gt/test-" + number];
    const writing = attempt({ highlights: { [key]: [old] } });
    const record = {
      attempts: { reading: attempt({ highlights: { [key]: [old] } }), writing },
      history: [{ module: "writing", ...structuredClone(writing) }],
    };
    migrateReadingText(record, moves);
    migrateReadingText(record, moves);
    assert.deepEqual(record.attempts.reading.highlights, { [target]: [[...next, "yellow"]] });
    assert.deepEqual(record.attempts.writing.highlights, { [key]: [old] });
    assert.deepEqual(record.history[0].highlights, { [key]: [old] });
  }
});

test("mock records retain both sides of the inserted Q2 space and unrelated keys", async (t) => {
  const saved = {
    attempts: { reading: attempt({ highlights: {
      "q:0:q2:0": [[0, 2, "green"], [2, 4, "yellow"]],
      "0:title": [[0, 6, "green"]],
    } }) },
    history: [],
  };
  const x = await mount({ book: 15, number: 2, mock: true, saved });
  t.after(() => x.close());
  assert.deepEqual([...x.d.querySelectorAll("#q2 mark")].map(m => m.textContent), ["It", "is"]);
  assert.equal(x.q("#passage h1 mark").textContent, "Harvey");
  assert.equal(x.record().readingTextRevision, 1);
  assert.equal(x.values.has("cambridge-15-gt-test-2-v2"), false);
});
