const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { mount } = require("./helpers/exam.cjs");

test("table and flow blanks support navigation, scoring and locked history review", async (t) => {
  for (const [book, answer] of [[15, "sewage"], [19, "condition"]]) {
    const exam = await mount({ book, number: 2 });
    t.after(() => exam.close());
    exam.click('[data-jump="15"]');
    assert.equal(exam.d.activeElement.id, "q15");
    exam.input('#q15 [data-answer="15"]', answer);
    exam.click('[data-flag="15"]');
    exam.submit();
    assert.match(exam.q("#summary").textContent, /1 \/ 40/);
    exam.click("#history-button");
    exam.click('[data-review="0"]');
    exam.click('[data-jump="15"]');
    assert.equal(exam.d.activeElement.id, "review-q15");
    assert.ok(exam.q('#q15 [data-answer="15"]').disabled);
    assert.equal(exam.q('#q15 [data-answer="15"]').value, answer);
    assert.ok(exam.q("#review-q15 .right-text"));
    assert.ok(exam.q("#review-q15 .review-flag"));
  }
});

function load(book, testNumber) {
  return JSON.parse(fs.readFileSync(`bank/cambridge-${book}-gt/test-${testNumber}.json`, "utf8"));
}

test("Cambridge 14-17 table and flow groups use structured layouts", () => {
  const targets = [[15, 2, 15], [16, 1, 15], [16, 3, 23], [17, 3, 15], [17, 4, 15], [17, 4, 22]];
  for (const [book, testNumber, first] of targets) {
    const group = load(book, testNumber).groups.find((item) => item.first === first);
    assert.ok(group?.structuredLayout, `${book} test ${testNumber} Q${first} layout`);
    assert.equal(group.sourceImage, undefined);
    assert.ok(["table", "flow"].includes(group.structuredLayout.type));
  }
});

test("Cambridge 17 Q11-14 and Cambridge 18 completion groups retain worksheet blanks", () => {
  const c17 = load(17, 1).groups.find((item) => item.first === 11);
  assert.deepEqual(c17.questions.map((question) => question.text), [
    "The Singapore Marriott Hotel is described as an [[blank]].",
    "The land that Tang bought was located opposite a [[blank]].",
    "The [[blank]] of the new Tang building is very similar to that of the original building.",
    "Access to several [[blank]] at the Singapore Airlines Service Centre means that you don’t need to wait for assistance.",
  ]);
  assert.ok(c17.worksheet.some((line) => line.includes("[[11]]")));
  for (let testNumber = 1; testNumber <= 4; testNumber += 1) {
    const groups = load(18, testNumber).groups.filter((item) => item.worksheet?.length);
    assert.ok(groups.length > 0, `Cambridge 18 test ${testNumber} worksheet groups`);
    assert.ok(groups.every((item) => item.questions.every((question) => question.text === "")));
  }
});

test("Cambridge 15 source-image groups are recovered as semantic worksheets", () => {
  const recovered = [];
  for (let testNumber = 1; testNumber <= 4; testNumber += 1) {
    const groups = load(15, testNumber).groups;
    for (const group of groups) {
      if (group.kind.includes("completion") && group.questions.some((question) => question.text === "")) {
        assert.equal(group.sourceImage, undefined, `Cambridge 15 test ${testNumber} Q${group.first}`);
        assert.ok(group.worksheet.length > 0 || group.structuredLayout, `worksheet ${testNumber} Q${group.first}`);
        const ids = [...group.questions.map((question) => question.id)];
        const blanks = [...JSON.stringify(group.worksheet).matchAll(/\[\[(\d+)\]\]/g)].map((match) => Number(match[1]));
        if (blanks.length) assert.deepEqual(blanks, ids);
        recovered.push(`${testNumber}:${group.first}-${group.last}`);
      }
    }
  }
  assert.equal(recovered.length, 11);
});
