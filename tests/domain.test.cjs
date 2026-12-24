const test = require("node:test");
const assert = require("node:assert/strict");

test("grading supports accepted alternatives without awarding blank answers", async () => {
  const { grade } = await import("../frontend/domain/answers.js");
  const questions = [
    { id: 1, answer: "colour", accepted: ["colour", "color"] },
    { id: 2, answer: "two words" },
    { id: 3, answer: "TRUE" },
  ];
  assert.equal(grade(questions, { 1: " COLOR ", 2: "two    words", 3: "" }), 2);
});

test("highlight recolouring splits overlaps and merges adjacent ranges of the same colour", async () => {
  const { addHighlight, subtractHighlight } =
    await import("../frontend/domain/highlights.js");
  const before = [[0, 10, "yellow"]];
  const result = addHighlight(before, 3, 7, "green");
  assert.deepEqual(result, [
    [0, 3, "yellow"],
    [3, 7, "green"],
    [7, 10, "yellow"],
  ]);
  assert.deepEqual(before, [[0, 10, "yellow"]]);
  assert.deepEqual(addHighlight(result, 3, 7, "yellow"), [[0, 10, "yellow"]]);
  assert.deepEqual(subtractHighlight([[0, 10]], 3, 7), [
    [0, 3, "yellow"],
    [7, 10, "yellow"],
  ]);
});

test("timer transitions use the supplied clock and do not resume paused attempts implicitly", async () => {
  const { newAttempt } = await import("../frontend/domain/attempts.js");
  const { startTimer, toggleTimer, resetTimer, remainingTime } =
    await import("../frontend/domain/timer.js");
  const active = newAttempt();
  startTimer(active, 100);
  toggleTimer(active, 1100);
  assert.equal(remainingTime(active, 999999), 3599000);
  startTimer(active, 1200);
  assert.equal(active.deadline, null);
  toggleTimer(active, 2000);
  assert.equal(active.deadline, 3601000);
  resetTimer(active);
  assert.equal(active.remainingMs, 3600000);
  active.submittedAt = 500;
  toggleTimer(active, 20000);
  assert.equal(active.deadline, null);
});

test("history merges highlight overlap deterministically without changing source records", async () => {
  const { newAttempt, mergeHistoryRecords } =
    await import("../frontend/domain/attempts.js");
  const records = [
    {
      ...newAttempt(),
      module: "reading",
      submittedAt: 200,
      highlights: { "0:0": [[3, 7, "green"]] },
    },
    {
      ...newAttempt(),
      module: "reading",
      submittedAt: 100,
      highlights: { "0:0": [[0, 10, "yellow"]] },
    },
  ];
  const before = structuredClone(records),
    merged = mergeHistoryRecords(records, 300);
  assert.deepEqual(merged.highlights["0:0"], [
    [0, 3, "yellow"],
    [3, 7, "green"],
    [7, 10, "yellow"],
  ]);
  assert.deepEqual(records, before);
  assert.throws(() =>
    mergeHistoryRecords(
      [records[0], { ...records[1], module: "writing" }],
      300,
    ),
  );
});

test("attempt repository preserves unreadable records and reports unavailable storage", async () => {
  const { createAttemptRepository } =
    await import("../frontend/data/attempt-repository.js");
  let writes = 0,
    errors = 0;
  const repository = createAttemptRepository({
    key: "legacy-key",
    storage: { getItem: () => "{bad", setItem: () => writes++ },
    onError: () => errors++,
  });
  assert.deepEqual(repository.load(), { attempts: {}, history: [] });
  assert.equal(repository.save({}), false);
  assert.equal(writes, 0);
  assert.equal(errors, 1);
});

test("notebook storage keeps the existing keys, deduplicates per passage and scopes removals", async () => {
  const { createNotebookRepository } =
    await import("../frontend/data/notebook-repository.js");
  const values = new Map();
  const repo = createNotebookRepository({
    getItem: (k) => values.get(k) ?? null,
    setItem: (k, v) => values.set(k, v),
  });
  repo.add("book/test", 0, "First", "Full   Width");
  repo.setNote("book/test", 0, "full width", "备注");
  repo.add("book/test", 0, "First", "Ｆｕｌｌ Width");
  repo.add("book/test", 1, "Second", "full width");
  assert.equal(repo.read("book/test").length, 2);
  assert.equal(values.has("g-study-room:vocabulary:v1:book/test"), true);
  repo.remove("book/test", 1, "full width");
  assert.equal(repo.read("book/test")[0].note, "备注");
  assert.throws(() => repo.add("book/test", 0, "", "!"));
  assert.throws(() => repo.setNote("book/test", 0, "removed", "note"));
});

test("question registry rejects broken extensions and uses the first matching renderer", async () => {
  const { createQuestionRegistry } =
    await import("../frontend/questions/registry.js");
  assert.throws(() => createQuestionRegistry([{}]), /supports/);
  const registry = createQuestionRegistry([
    {
      supports: (g) => g.kind === "new-type",
      render: () => "<p>Extension</p>",
    },
  ]);
  assert.equal(
    registry.render({ group: { kind: "new-type" } }),
    "<p>Extension</p>",
  );
  assert.throws(
    () => registry.render({ group: { kind: "unknown" } }),
    /No renderer/,
  );
});

test("structured worksheets take precedence over source-image fallbacks", async () => {
  const { createQuestionRegistry, defaultQuestionRenderers } =
    await import("../frontend/questions/registry.js");
  const registry = createQuestionRegistry(defaultQuestionRenderers);
  const context = {
    group: {
      kind: "Note completion",
      worksheet: ["Notes", "[[1]]"],
      first: 1,
      last: 1,
    },
    active: { answers: {} },
    visibleQuestions: [{ id: 1, text: "", options: {} }],
    questionMarkup: () => "<p>question</p>",
    worksheetMarkup: () => '<p id="structured">worksheet</p>',
  };
  assert.equal(registry.render(context), '<p id="structured">worksheet</p>');
  assert.match(
    registry.render({
      ...context,
      group: { ...context.group, sourceImage: "encoded-image", worksheet: [] },
      worksheetMarkup: () => '<p id="unexpected">worksheet</p>',
    }),
    /source-sheet/,
  );
  assert.doesNotMatch(
    registry.render({
      ...context,
      group: { ...context.group, sourceImage: "encoded-image" },
    }),
    /worksheet-source/,
  );
  assert.match(
    registry.render({
      ...context,
      group: {
        ...context.group,
        sourceImage: "encoded-image",
        sourceImageRole: "illustration",
        sourceImageAnchor: "q1",
      },
    }),
    /data-source-image-role="illustration"[^>]+data-source-image-anchor="q1"/,
  );
});


test("attempt repository reads the pre-v2 key without changing the stable key contract", async () => {
  const { createAttemptRepository } =
    await import("../frontend/data/attempt-repository.js");
  const legacy = {
    attempts: { reading: { answers: { 1: "TRUE" } } },
    history: [],
  };
  const values = new Map([["cambridge-14-gt-test-1", JSON.stringify(legacy)]]);
  const repository = createAttemptRepository({
    key: "cambridge-14-gt-test-1-v2",
    fallbackKeys: ["cambridge-14-gt-test-1"],
    storage: {
      getItem: (name) => values.get(name) ?? null,
      setItem: (name, value) => values.set(name, String(value)),
    },
  });
  assert.deepEqual(repository.load(), legacy);
  assert.equal(repository.save(legacy), true);
  assert.equal(values.get("cambridge-14-gt-test-1-v2"), JSON.stringify(legacy));
});

test("a valid legacy attempt cannot overwrite an unreadable current record", async () => {
  const { createAttemptRepository } =
    await import("../frontend/data/attempt-repository.js");
  const values = new Map([
    ["test-v2", "{broken"],
    ["test", JSON.stringify({ attempts: {}, history: [] })],
  ]);
  const errors = [];
  const repository = createAttemptRepository({
    key: "test-v2",
    fallbackKeys: ["test"],
    storage: {
      getItem: (name) => values.get(name) ?? null,
      setItem: (name, value) => values.set(name, value),
    },
    onError: (error) => errors.push(error),
  });
  const record = repository.load();
  assert.equal(errors.length, 1);
  assert.equal(repository.save(record), false);
  assert.equal(values.get("test-v2"), "{broken");
});

test("exam storage keys derive old pages and preserve mock suffixes", async () => {
  const { examStorageKeys } = await import("../frontend/app/exam.js");
  const window = { location: { pathname: "/tests/cambridge-14-gt/test-1.html" } };
  assert.deepEqual(examStorageKeys(window, {}, false), {
    key: "cambridge-14-gt-test-1-v2",
    fallbackKeys: ["cambridge-14-gt-test-1"],
  });
  assert.deepEqual(examStorageKeys(window, { storageKey: "stable-key-v2" }, true), {
    key: "stable-key-v2:mock",
    fallbackKeys: ["stable-key:mock"],
  });
});
