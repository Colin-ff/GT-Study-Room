const test = require("node:test");
const assert = require("node:assert/strict");
const { mount, attempt } = require("./helpers/exam.cjs");

function insert(x, text, inputType = "insertText") {
  const editor = x.q("#draft-revision");
  const range = x.d.createRange();
  range.selectNodeContents(editor);
  range.collapse(false);
  x.w.getSelection().removeAllRanges();
  x.w.getSelection().addRange(range);
  editor.dispatchEvent(new x.w.InputEvent("beforeinput", {
    bubbles: true, cancelable: true, inputType, data: text,
  }));
}

test("finished writing keeps red and green revisions across tasks, reload and history without changing originals", async (t) => {
  const x = await mount({ mode: "writing" });
  t.after(() => x.close());
  const original = "Dear Sam,\n\nMy original response.";
  x.input("#draft", original);
  x.click('[data-task="1"]');
  x.input("#draft", "Second task original.");
  x.click('[data-task="0"]');
  x.submit();
  assert.equal(x.q("#clock").textContent, "Finished");
  insert(x, " Red amendment.");
  x.click('button[data-revision-color="green"]');
  insert(x, "\nGreen correction.");
  assert.match(x.q(".revision-red").textContent, /Red amendment/);
  assert.match(x.q(".revision-green").textContent, /Green correction/);
  assert.equal(x.q(".writing-original-text").textContent, original);
  x.click('[data-task="1"]');
  insert(x, " Independent correction.");
  const saved = x.record();
  assert.deepEqual(saved.attempts.writing.drafts, [original, "Second task original."]);
  assert.deepEqual(saved.history[0].draftRevisions, saved.attempts.writing.draftRevisions);

  const y = await mount({ mode: "writing", storage: Object.fromEntries(x.values) });
  t.after(() => y.close());
  assert.match(y.q("#draft-revision").innerHTML, /Red amendment/);
  assert.match(y.q("#draft-revision").innerHTML, /<br>/);
  y.click("#history-button");
  y.click('[data-review="0"]');
  assert.match(y.q(".revision-green").textContent, /Green correction/);
  assert.equal(y.q("#draft").value, original);
  insert(y, " History-only edit.");
  assert.match(y.record().history[0].draftRevisions[0], /History-only edit/);
  assert.doesNotMatch(y.record().attempts.writing.draftRevisions[0], /History-only edit/);
});

test("an intentionally empty revision survives task switching and reload", async (t) => {
  const x = await mount({ mode: "writing", saved: {
    attempts: { writing: attempt({ drafts: ["Original text", ""], submittedAt: 100 }) }, history: [],
  } });
  t.after(() => x.close());
  x.q("#draft-revision").textContent = "";
  x.q("#draft-revision").dispatchEvent(new x.w.Event("input", { bubbles: true }));
  x.click('[data-task="1"]');
  x.click('[data-task="0"]');
  assert.equal(x.q("#draft-revision").textContent, "");
  const y = await mount({ mode: "writing", storage: Object.fromEntries(x.values) });
  t.after(() => y.close());
  assert.equal(y.q("#draft-revision").textContent, "");
  assert.equal(y.q(".writing-original-text").textContent, "Original text");
});

test("consecutive typing keeps colour markers intact without nesting each new character", async (t) => {
  const x = await mount({ mode: "writing", saved: {
    attempts: { writing: attempt({ drafts: ["Original", ""], submittedAt: 100 }) }, history: [],
  } });
  t.after(() => x.close());
  insert(x, " R");
  x.click('button[data-revision-color="green"]');
  for (const data of "Green") {
    x.q("#draft-revision").dispatchEvent(new x.w.InputEvent("beforeinput", {
      bubbles: true, cancelable: true, inputType: "insertText", data,
    }));
  }
  assert.equal(x.q("#draft-revision span span"), null);
  assert.equal([...x.d.querySelectorAll("#draft-revision .revision-green")].map(n => n.textContent).join(""), "Green");
  assert.doesNotMatch(x.record().attempts.writing.draftRevisions[0], /style=/);
  x.select("#draft-revision", 9, 10);
  x.q("#draft-revision").dispatchEvent(new x.w.InputEvent("beforeinput", {
    bubbles: true, cancelable: true, inputType: "insertText", data: "replacement",
  }));
  assert.equal(x.q("#draft-revision span span"), null);
  assert.equal(x.q("#draft-revision").textContent, "Original replacementGreen");
});

test("legacy originals stay plain and saved revision markup allows only text, breaks and revision colours", async (t) => {
  const x = await mount({ mode: "writing", saved: {
    attempts: { writing: attempt({ drafts: ["<b>Original</b>\nSecond line", ""], submittedAt: 100 }) }, history: [],
  } });
  t.after(() => x.close());
  assert.equal(x.q("#draft-revision b"), null);
  assert.equal(x.q("#draft-revision").innerHTML, "&lt;b&gt;Original&lt;/b&gt;<br>Second line");
  x.q("#draft-revision").innerHTML = '<span data-revision-color="green" onclick="bad()">Correction</span><img src="x" onerror="bad()"><a href="javascript:bad()">text</a>';
  x.q("#draft-revision").dispatchEvent(new x.w.Event("input", { bubbles: true }));
  assert.equal(x.record().attempts.writing.draftRevisions[0], '<span class="revision-green" data-revision-color="green">Correction</span>text');
});

test("merging writing history preserves the latest revision per task, including deleted text", async () => {
  const { mergeHistoryRecords } = await import("../frontend/domain/attempts.js");
  const older = { ...attempt(), module: "writing", submittedAt: 100,
    draftRevisions: ['<span data-revision-color="red">Old</span>', "Task two"],
    draftRevisionTimestamps: { 0: 300, 1: 400 } };
  const newer = { ...attempt(), module: "writing", submittedAt: 200,
    draftRevisions: ["", "Earlier task two"], draftRevisionTimestamps: { 0: 500, 1: 250 } };
  const before = JSON.stringify([newer, older]);
  const merged = mergeHistoryRecords([newer, older], 600);
  assert.deepEqual(merged.draftRevisions, ["", "Task two"]);
  assert.deepEqual(merged.draftRevisionTimestamps, { 0: 500, 1: 400 });
  assert.equal(JSON.stringify([newer, older]), before);
});
