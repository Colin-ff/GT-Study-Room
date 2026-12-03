const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { JSDOM } = require("jsdom");

test("adding a sixth tool keeps five visible cards and derives navigation from the registry", async () => {
  const { startHome } = await import("../frontend/app/home.js");
  const { studyTools } = await import("../frontend/config/study-tools.js");
  const dom = new JSDOM(fs.readFileSync("dist/index.html", "utf8"), {
    url: "https://gstudyroom.space/",
    pretendToBeVisual: true,
  });
  const w = dom.window;
  w.scrollTo = () => {};
  for (const id of ["feature-stage", "book-stage"])
    Object.defineProperty(w.document.getElementById(id), "clientWidth", {
      value: 750,
    });
  startHome(w, {
    tools: [
      ...studyTools,
      { id: "extra", title: "Extra tool", image: "papers.webp", ready: false },
    ],
  });
  await new Promise((resolve) => w.setTimeout(resolve, 30));
  const q = (s) => w.document.querySelector(s);
  assert.equal(q("#feature-cards").children.length, 6);
  assert.equal(
    [...q("#feature-cards").children].filter(
      (n) => n.style.visibility === "visible",
    ).length,
    5,
  );
  for (let i = 0; i < 6; i++) q("#feature-next").click();
  assert.equal(q("#feature-title").textContent, "Past paper practice");
  w.close();
});
