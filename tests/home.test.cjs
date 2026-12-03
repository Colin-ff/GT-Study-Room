const { JSDOM } = require("jsdom");
const fs = require("node:fs");
const assert = require("node:assert/strict");
async function mount(saved) {
  const dom = new JSDOM(fs.readFileSync("dist/index.html", "utf8"), {
    url: "https://gstudyroom.space/",
    runScripts: "outside-only",
    pretendToBeVisual: true,
  });
  const w = dom.window;
  w.scrollTo = () => {};
  for (const id of ["feature-stage", "book-stage"])
    Object.defineProperty(w.document.getElementById(id), "clientWidth", {
      value: 750,
    });
  if (saved) w.localStorage.setItem(saved.key, JSON.stringify(saved.record));
  const { startHome } = await import("../frontend/app/home.js");
  startHome(w);
  return w;
}
(async () => {
  let w = await mount();
  const q = (s) => w.document.querySelector(s);
  assert.equal(q("#feature-cards").children.length, 5);
  assert.equal(q("#feature-title").textContent, "Past paper practice");
  assert.equal(q("#feature-open").hidden, false);
  q("#feature-next").click();
  assert.equal(q("#feature-title").textContent, "AI Writing Feedback");
  assert.equal(q("#feature-open").hidden, true);
  assert.equal(q("#feature-planned").hidden, false);
  for (let i = 0; i < 4; i++) q("#feature-next").click();
  assert.equal(q("#feature-title").textContent, "Past paper practice");
  q("#feature-stage").dispatchEvent(
    new w.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
  );
  assert.equal(q("#feature-title").textContent, "AI Speaking Partner");
  w.location.hash = "library";
  await new Promise((r) => w.setTimeout(r, 25));
  assert.equal(q("#library-view").hidden, false);
  assert.equal(q("#home-view").hidden, true);
  assert.equal(q("#book-progress-label").textContent, "Not practised");
  q("#book-numbers").children[6].click();
  assert.equal(q("#selected-title").textContent, "Cambridge IELTS 20");
  assert.equal(
    q("#book-open").getAttribute("href"),
    "books/cambridge-20-gt.html",
  );
  assert.equal(q("#book-next").disabled, true);
  q("#book-numbers").children[0].click();
  assert.equal(q("#book-prev").disabled, true);
  w.close();
  const record = {
    attempts: {
      reading: {
        answers: { 1: "TRUE", 2: "FALSE" },
        answerTimestamps: { 1: 1000, 2: 2000 },
        highlights: { "0:0": [[0, 5, "green"]] },
      },
      writing: { drafts: ["", ""] },
    },
    history: [],
  };
  w = await mount({ key: "cambridge-15-gt-test-2-v2", record });
  await new Promise((r) => w.setTimeout(r, 30));
  assert.match(
    w.document.querySelector(".nav-resume").href,
    /cambridge-15-gt\/test-2.html\?mode=reading$/,
  );
  assert.equal(
    w.document.querySelector("#selected-title").textContent,
    "Cambridge IELTS 15",
  );
  assert.equal(
    w.document.querySelector("#book-progress-label").textContent,
    "1% practised",
  );
  assert.deepEqual(
    JSON.parse(w.localStorage.getItem("cambridge-15-gt-test-2-v2")),
    record,
  );
  w.close();
  console.log(
    "PASS: five cards, cyclic switching, planned feature state, keyboard, library routing, book boundaries, progress, resume and unchanged saved records.",
  );
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
