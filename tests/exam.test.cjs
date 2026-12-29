const test = require("node:test");
const assert = require("node:assert/strict");
const { mount, attempt } = require("./helpers/exam.cjs");

test("grading accepts case/whitespace variants; blanks and wrong answers do not score", async (t) => {
  const x = await mount({
    saved: {
      attempts: {
        reading: attempt({
          answers: {
            1: " true ",
            2: " FALSE ",
            3: "TRUE",
            15: "hospitality   department",
          },
          submittedAt: 100,
        }),
      },
      history: [],
    },
  });
  t.after(() => x.close());
  assert.equal(x.q("#summary").textContent, "Reading score · 3 / 40");
  assert.ok(x.q('[data-answer="1"]').disabled);
});

test("answers, flags and writing drafts survive reload and remain independent", async (t) => {
  const x = await mount();
  t.after(() => x.close());
  x.input('[data-answer="1"][value="TRUE"]', "TRUE");
  x.click('[data-flag="1"]');
  x.click("#writing-tab");
  x.input("#draft", "A draft with four words.");
  x.click('[data-task="1"]');
  x.input("#draft", "A separate second task.");
  const y = await mount({ storage: Object.fromEntries(x.values) });
  t.after(() => y.close());
  assert.ok(y.q('[data-answer="1"][value="TRUE"]').checked);
  assert.equal(y.q('[data-flag="1"]').getAttribute("aria-pressed"), "true");
  y.click("#writing-tab");
  assert.equal(y.q("#draft").value, "A draft with four words.");
  y.click('[data-task="1"]');
  assert.equal(y.q("#draft").value, "A separate second task.");
});

test("flagged questions stay visible and filterable after submission and in history", async (t) => {
  const legacy = attempt();
  delete legacy.flags;
  const x = await mount({ saved: { attempts: { reading: legacy }, history: [] } });
  t.after(() => x.close());
  assert.equal(x.q('[data-flag="1"]').getAttribute("aria-pressed"), "false");
  x.click('[data-flag="1"]');
  x.submit();
  assert.equal(x.q("#q1 .review-flag").textContent, "Flagged");
  x.click('[data-filter="flagged"]');
  assert.equal(x.d.querySelectorAll("[data-jump]").length, 1);
  assert.ok(x.q('[data-jump="1"].flagged'));
  x.click("#history-button");
  x.click('[data-review="0"]');
  assert.ok(x.q("#q1 .review-flag"));
});

test("mock starts separately, keeps time on reload and submits without changing practice", async (t) => {
  const practice = await mount();
  t.after(() => practice.close());
  practice.input('[data-answer="1"][value="TRUE"]', "TRUE");
  const mock = await mount({ mock: true, storage: Object.fromEntries(practice.values) });
  t.after(() => mock.close());
  assert.equal(mock.q("#mock-start").hidden, false);
  assert.equal(mock.q("#study-layout").hidden, true);
  mock.click("#begin-mock");
  assert.equal(mock.q("#study-layout").hidden, false);
  assert.equal(mock.q(".timer-controls").hidden, true);
  assert.equal(mock.q("#writing-tab").disabled, true);
  assert.equal(mock.q('[data-answer="1"][value="TRUE"]').checked, false);
  const resumed = await mount({ mock: true, storage: Object.fromEntries(mock.values) });
  t.after(() => resumed.close());
  assert.equal(resumed.q("#mock-start").hidden, true);
  resumed.advance(3600000);
  assert.equal(resumed.q("#clock").textContent, "Finished");
  assert.equal(resumed.record().history.length, 1);
  assert.equal(resumed.values.get(practice.key), practice.values.get(practice.key));
});

test("timer auto-starts, pauses durably, resumes, resets, and expires once", async (t) => {
  const x = await mount();
  t.after(() => x.close());
  x.input('[data-answer="1"][value="TRUE"]', "TRUE");
  x.advance(5000);
  assert.equal(x.q("#clock").textContent, "59:55");
  x.click("#start-timer");
  x.advance(10000);
  assert.equal(x.q("#clock").textContent, "59:55");
  x.input('[data-answer="2"][value="FALSE"]', "FALSE");
  assert.equal(x.record().attempts.reading.deadline, null);
  x.click("#start-timer");
  x.advance(1000);
  assert.equal(x.q("#clock").textContent, "59:54");
  x.click("#reset-timer");
  assert.equal(x.q("#clock").textContent, "60:00");
  assert.equal(x.record().attempts.reading.timerPaused, true);
  x.click("#start-timer");
  x.advance(3600000);
  x.advance(1000);
  assert.equal(x.q("#clock").textContent, "Finished");
  assert.equal(x.record().history.length, 1);
});

test("background module timers expire independently and submission locks writing", async (t) => {
  const x = await mount();
  t.after(() => x.close());
  x.click("#start-timer");
  x.click("#writing-tab");
  x.input("#draft", "Saved essay.");
  x.advance(3600000);
  assert.equal(x.record().history.length, 2);
  assert.equal(x.q("#draft").readOnly, true);
  x.click("#reading-tab");
  assert.ok(x.q('[data-answer="1"]').disabled);
});

test("merging history keeps nonempty answers, resolves per-answer times, and preserves originals", async (t) => {
  const newer = {
    module: "reading",
    ...attempt({
      submittedAt: 300,
      answers: { 1: "TRUE", 2: "", 3: "FALSE" },
      answerTimestamps: { 1: 110, 3: 290 },
    }),
  };
  const older = {
    module: "reading",
    ...attempt({
      submittedAt: 200,
      answers: { 1: "FALSE", 2: "TRUE" },
      answerTimestamps: { 1: 150, 2: 180 },
    }),
  };
  const x = await mount({
    saved: { attempts: { reading: attempt() }, history: [newer, older] },
  });
  t.after(() => x.close());
  x.click("#history-button");
  x.q('[data-merge="0"]').click();
  x.q('[data-merge="1"]').click();
  x.click("#merge-history");
  assert.equal(x.record().history.length, 3);
  assert.deepEqual(x.record().history[0].answers, {
    1: "FALSE",
    2: "TRUE",
    3: "FALSE",
  });
  assert.deepEqual(x.record().history.slice(1), [newer, older]);
});

test("writing history merges both tasks; mixed modules cannot be selected", async (t) => {
  const h = [
    {
      module: "writing",
      ...attempt({ submittedAt: 300, drafts: ["", "Second task"] }),
    },
    {
      module: "writing",
      ...attempt({ submittedAt: 200, drafts: ["First task", ""] }),
    },
    { module: "reading", ...attempt({ submittedAt: 100 }) },
  ];
  const x = await mount({
    saved: { attempts: { reading: attempt() }, history: h },
  });
  t.after(() => x.close());
  x.click("#history-button");
  x.q('[data-merge="0"]').click();
  assert.equal(x.q('[data-merge="2"]').disabled, true);
  x.q('[data-merge="1"]').click();
  x.click("#merge-history");
  assert.deepEqual(x.record().history[0].drafts, ["First task", "Second task"]);
});

test("failed merge persistence reports failure and does not add a phantom history record", async (t) => {
  const h = [300, 200].map((submittedAt) => ({
    module: "reading",
    ...attempt({ submittedAt }),
  }));
  const x = await mount({
    saved: { attempts: { reading: attempt() }, history: h },
  });
  t.after(() => x.close());
  x.click("#history-button");
  x.q('[data-merge="0"]').click();
  x.q('[data-merge="1"]').click();
  x.port.failWrites = true;
  x.click("#merge-history");
  assert.match(x.q("#history-merge-status").textContent, /Could not save/);
  assert.equal(x.record().history.length, 2);
});

test("highlights support both colours, partial clearing and passage-scoped clear-all", async (t) => {
  const x = await mount();
  t.after(() => x.close());
  x.select("#passage h1", 0, 10);
  x.click("#highlight");
  assert.equal(x.q("#passage mark").className, "highlight-yellow");
  x.select("#passage h1", 3, 6);
  x.q("#highlight").dispatchEvent(
    new x.w.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
  );
  assert.equal(x.q("#passage mark.highlight-green").textContent, "nsi");
  x.select("#passage h1", 4, 5);
  x.click("#clear-highlights");
  x.click("#clear-selection");
  assert.equal(x.record().attempts.reading.highlights["0:title"].length, 4);
  x.click('[data-group="1"]');
  x.select("#passage h1", 0, 3);
  x.click("#highlight");
  x.click('[data-group="0"]');
  x.click("#clear-highlights");
  x.click("#clear-all");
  assert.equal(x.record().attempts.reading.highlights["0:title"], undefined);
  assert.ok(Object.keys(x.record().attempts.reading.highlights).length > 0);
});

test("selected text opens the color buttons and Escape dismisses the popup", async (t) => {
  const x = await mount();
  t.after(() => x.close());
  x.w.Range.prototype.getBoundingClientRect = () => ({ left: 80, top: 80, bottom: 96, width: 90 });
  x.select("#passage h1", 0, 8);
  assert.equal(x.q("#selection-tools").hidden, false);
  x.click('[data-highlight-color="green"]');
  assert.deepEqual(x.record().attempts.reading.highlights["0:title"], [[0, 8, "green"]]);
  assert.equal(x.q("#selection-tools").hidden, true);
  x.select("#passage h1", 0, 8);
  x.d.dispatchEvent(new x.w.KeyboardEvent("keydown", { key: "Escape" }));
  assert.equal(x.q("#selection-tools").hidden, true);
});

test("review permits passage/question annotations and vocabulary while answers remain locked", async (t) => {
  const submitted = attempt({ submittedAt: 100, answers: { 1: "TRUE" } });
  const x = await mount({
    saved: {
      attempts: { reading: submitted },
      history: [{ module: "reading", ...submitted }],
    },
  });
  t.after(() => x.close());
  x.click("#history-button");
  x.click('[data-review="0"]');
  x.select("#q1 .qtext", 0, 4);
  assert.equal(x.q("#save-vocabulary").disabled, false);
  x.click("#save-vocabulary");
  assert.equal(x.q("#vocab-sidebar"), null);
  assert.equal(x.q("#vocab-selection-status").textContent, "Saved to vocabulary");
  x.click("#open-vocabulary");
  assert.match(x.q("#vocab-sidebar").textContent, /Only/);
  x.select("#passage h1", 0, 10);
  x.click("#highlight");
  const record = x.record();
  assert.deepEqual(record.history[0].highlights["0:title"], [
    [0, 10, "yellow"],
  ]);
  assert.deepEqual(
    record.attempts.reading.highlights,
    record.history[0].highlights,
  );
  assert.ok(x.q('[data-answer="1"]').disabled);
});

test("vocabulary manual add, deduplication and notes are persistent and passage-specific", async (t) => {
  const x = await mount();
  t.after(() => x.close());
  x.click("#open-vocabulary");
  x.click("#vocab-sidebar > button");
  x.input('[aria-label="Word or phrase"]', "  Health   Facility  ");
  x.input('[aria-label="Meaning or notes for new word"]', "医疗机构");
  x.q(".vocab-manual").dispatchEvent(
    new x.w.Event("submit", { bubbles: true, cancelable: true }),
  );
  x.input('[aria-label="Word or phrase"]', "health facility");
  x.q(".vocab-manual").dispatchEvent(
    new x.w.Event("submit", { bubbles: true, cancelable: true }),
  );
  const entries = JSON.parse(
    x.values.get("g-study-room:vocabulary:v1:cambridge-14-gt/test-1"),
  );
  assert.equal(entries.length, 1);
  assert.equal(entries[0].note, "医疗机构");
  assert.equal(entries[0].passage, 0);
});

test("writing notebook has independently editable columns and persists across modules", async (t) => {
  const x = await mount({ mode: "writing" });
  t.after(() => x.close());
  x.click("#open-writing-notes");
  x.click(".writing-notes-sidebar .vocab-entry-actions button");
  x.input(
    '.writing-notes-row textarea[aria-label="好句 / 表达"]',
    "in comparison with",
  );
  x.input('.writing-notes-row textarea[aria-label="改写 / 备注"]', "与……相比");
  assert.equal(
    JSON.parse(x.values.get("g-study-room:writing-notes:v1"))[0].right,
    "与……相比",
  );
  x.click("#reading-tab");
  assert.equal(x.q("#writing-sidebar"), null);
  x.click("#writing-tab");
  x.click("#open-writing-notes");
  assert.equal(x.q(".writing-notes-row textarea").value, "in comparison with");
});

test("legacy highlight migration runs only once and preserves both current/history records", async (t) => {
  const original = attempt({
    highlights: {
      "4:5": [[152, 160, "green"]],
      "4:10": [[0, 3]],
      "0:0": [[0, 4]],
    },
  });
  const x = await mount({
    saved: {
      attempts: { reading: original },
      history: [{ module: "reading", ...original, submittedAt: 100 }],
    },
  });
  t.after(() => x.close());
  const r = x.record();
  // The extra space before Caesar’s possessive was removed after the original migration.
  assert.deepEqual(r.attempts.reading.highlights["4:4"], [[577, 585, "green"]]);
  x.click('[data-jump="28"]');
  assert.equal(x.q('[data-block="4"] mark').textContent, "eruption");
  assert.equal(r.attempts.reading.highlights["4:10"], undefined);
  const y = await mount({ storage: Object.fromEntries(x.values) });
  t.after(() => y.close());
  assert.deepEqual(y.record(), r);
});

test("storage write failure leaves the practice session usable and displays a warning", async (t) => {
  const x = await mount({ blocked: true });
  t.after(() => x.close());
  x.input('[data-answer="1"][value="TRUE"]', "TRUE");
  assert.equal(x.q("#storage-warning").hidden, false);
  assert.match(x.q("#reading-progress").textContent, /1 \/ 40/);
});

test("review provider cites source evidence and explains a term in the same passage", async (t) => {
  const x = await mount({
    saved: {
      attempts: { reading: attempt({ submittedAt: 100 }) },
      history: [],
    },
  });
  t.after(() => x.close());
  x.click('[data-evidence="5"]');
  assert.match(x.q("#passage .evidence").textContent, /hospital/);
  x.click('[data-explain="5"]');
  assert.match(x.q(".review-messages").textContent, /TRUE/);
  x.input("#review-chat input", "setting什么意思");
  x.q("#review-chat-form").dispatchEvent(
    new x.w.Event("submit", { bubbles: true, cancelable: true }),
  );
  assert.match(x.q(".review-messages").textContent, /setting/);
});

test("a new question renderer can be registered without changing reading or question controllers", async (t) => {
  const { defaultQuestionRenderers } =
    await import("../frontend/questions/registry.js");
  const renderer = {
    supports: (g) => g.kind === "True / False / Not Given",
    render: () => '<p id="extension-proof">Registered renderer</p>',
  };
  const x = await mount({
    appOptions: { questionRenderers: [renderer, ...defaultQuestionRenderers] },
  });
  t.after(() => x.close());
  assert.equal(x.q("#extension-proof").textContent, "Registered renderer");
});

test("an async review provider can be injected and late replies do not leak into a new attempt", async (t) => {
  let resolve;
  const x = await mount({
    saved: {
      attempts: { reading: attempt({ submittedAt: 100 }) },
      history: [],
    },
    appOptions: {
      reviewProvider: { reply: () => new Promise((done) => (resolve = done)) },
    },
  });
  t.after(() => x.close());
  x.click('[data-explain="5"]');
  assert.match(x.q(".review-messages").textContent, /正在解析/);
  resolve("Async source explanation");
  await Promise.resolve();
  assert.match(x.q(".review-messages").textContent, /Async source explanation/);
  x.input("#review-chat input", "More");
  x.q("#review-chat-form").dispatchEvent(
    new x.w.Event("submit", { bubbles: true, cancelable: true }),
  );
  x.click("#submit");
  resolve("Stale answer");
  await Promise.resolve();
  assert.equal(x.q("#review-chat"), null);
  assert.equal(x.record().attempts.reading.submittedAt, null);
});

test("invalid saved JSON is reported without overwriting the original persisted value", async (t) => {
  const key = "cambridge-14-gt-test-1-v2";
  const x = await mount({ storage: { [key]: "{invalid JSON" } });
  t.after(() => x.close());
  x.input('[data-answer="1"][value="TRUE"]', "TRUE");
  assert.equal(x.q("#storage-warning").hidden, false);
  assert.equal(x.values.get(key), "{invalid JSON");
});

test("review-provider failures are contained and shown as a recoverable message", async (t) => {
  const x = await mount({
    saved: {
      attempts: { reading: attempt({ submittedAt: 100 }) },
      history: [],
    },
    appOptions: {
      reviewProvider: { reply: () => Promise.reject(new Error("offline")) },
    },
  });
  t.after(() => x.close());
  x.click('[data-explain="5"]');
  await Promise.resolve();
  assert.match(x.q(".review-messages").textContent, /暂时不可用/);
});
