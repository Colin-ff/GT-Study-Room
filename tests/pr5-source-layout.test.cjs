const test = require("node:test");
const assert = require("node:assert/strict");

test("source-image fallback yields to recovered question text", async () => {
  const { sourceImageRenderer } = await import("../frontend/questions/source-image.js");

  assert.equal(
    sourceImageRenderer.supports({
      sourceImage: "legacy-scan",
      worksheet: [],
      questions: [{ id: 15, text: "over half of falls are from less than" }],
    }),
    false,
  );
});

test("source-image fallback remains available for empty legacy groups", async () => {
  const { sourceImageRenderer } = await import("../frontend/questions/source-image.js");

  assert.equal(
    sourceImageRenderer.supports({
      sourceImage: "legacy-scan",
      worksheet: [],
      questions: [{ id: 15, text: "" }],
    }),
    true,
  );
});

test("illustrations remain attached to structured worksheets", async () => {
  const { createQuestionRegistry, defaultQuestionRenderers } =
    await import("../frontend/questions/registry.js");
  const registry = createQuestionRegistry(defaultQuestionRenderers);
  const rendered = registry.render({
    group: {
      kind: "Note completion",
      first: 15,
      last: 22,
      worksheet: ["Safety when working on roofs", "[[15]]"],
      sourceImage: { data: "illustration", role: "illustration", anchor: "q15" },
    },
    active: { answers: {} },
    visibleQuestions: [{ id: 15, text: "", options: {} }],
    questionMarkup: () => "",
    worksheetMarkup: () => '<div class="worksheet">structured</div>',
  });

  assert.match(rendered, /worksheet-source/);
  assert.match(rendered, /data-source-image-role="illustration"/);
  assert.match(rendered, /data-source-image-anchor="q15"/);
  assert.doesNotMatch(rendered, /source-answers/);
});
