const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

function loadFixture(book, number) {
  const file = path.join(
    __dirname,
    "..",
    "bank",
    `cambridge-${book}-gt`,
    `test-${number}.json`,
  );
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

function groupAt(data, page) {
  const group = data.groups.find((candidate) => candidate.page === page);
  assert.ok(group, `missing imported group for page ${page}`);
  return group;
}

function assertQuestionShape(group) {
  const ids = group.questions.map((question) => question.id);
  assert.deepEqual(ids, Array.from({ length: group.last - group.first + 1 }, (_, i) => group.first + i));
  assert.ok(group.questions.every((question) => typeof question.text === "string"));
  assert.ok(group.questions.every((question) => question.answer));
}

test("Cambridge 15 importer fixtures keep recovered worksheet groups and answer numbering", () => {
  const data = loadFixture(15, 1);
  const group = groupAt(data, 21);
  assertQuestionShape(group);
  assert.equal(group.first, 15);
  assert.equal(group.last, 22);
  assert.equal(group.sourceImage, undefined);
  assert.ok(group.worksheet.length > 0);
  assert.ok(group.worksheet.join(" ").includes("[[15]]"));
  assert.deepEqual(
    group.questions.map((question) => question.answer),
    [
      "3 / three metres / meters",
      "residential building sites",
      "eliminate",
      "(temporary) (work) platforms",
      "safety nets",
      "(maintenance) work",
      "selection",
      "inspection",
    ],
  );
});

test("Cambridge 16 importer fixtures keep worksheet blanks and question numbers", () => {
  const data = loadFixture(16, 1);
  const group = groupAt(data, 31);
  assertQuestionShape(group);
  assert.equal(group.first, 38);
  assert.equal(group.last, 40);
  assert.equal(group.sourceImage, undefined);
  assert.ok(group.worksheet.length > 0);
  assert.deepEqual(
    [...group.worksheet.join(" ").matchAll(/\[\[(\d+)\]\]/g)].map((match) => Number(match[1])),
    [38, 39, 40],
  );
});

test("all imported fixtures preserve contiguous IDs and answers after layout fallback", () => {
  for (const book of [14, 15, 16, 17]) {
    for (let number = 1; number <= 4; number += 1) {
      const data = loadFixture(book, number);
      assert.equal(data.groups.flatMap((group) => group.questions).length, 40);
      for (const group of data.groups) assertQuestionShape(group);
    }
  }
});
