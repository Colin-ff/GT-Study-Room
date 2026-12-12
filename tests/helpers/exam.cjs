const { JSDOM, VirtualConsole } = require("jsdom");
const assert = require("node:assert/strict");
const fs = require("node:fs");

async function mount({
  saved,
  storage,
  mode = "reading",
  mock = false,
  blocked = false,
  book = 14,
  number = 1,
  appOptions = {},
} = {}) {
  const file = `dist/tests/cambridge-${book}-gt/test-${number}.html`;
  const html = fs.readFileSync(file, "utf8");
  const errors = [],
    console = new VirtualConsole();
  console.on("jsdomError", (error) => errors.push(error.message));
  const dom = new JSDOM(html, {
    url: `https://gstudyroom.space/tests/cambridge-${book}-gt/test-${number}?mode=${mode}${mock ? "&practice=mock" : ""}`,
    runScripts: "outside-only",
    pretendToBeVisual: true,
    virtualConsole: console,
  });
  const w = dom.window,
    d = w.document;
  const key = `cambridge-${book}-gt-test-${number}-v2${mock ? ":mock" : ""}`;
  const values = new Map(Object.entries(storage || {}));
  if (saved) values.set(key, JSON.stringify(saved));
  const port = {
    getItem: (name) => values.get(name) ?? null,
    setItem(name, value) {
      if (blocked || port.failWrites) throw new Error("Storage unavailable");
      values.set(name, String(value));
    },
  };
  Object.defineProperty(w, "localStorage", { value: port });
  let now = 1800000000000,
    interval;
  w.Date.now = () => now;
  w.setInterval = (callback) => {
    interval = callback;
    return 1;
  };
  w.clearInterval = () => {
    interval = null;
  };
  w.HTMLElement.prototype.scrollIntoView = function () {};
  w.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  w.HTMLDialogElement.prototype.close = function (value) {
    if (value !== undefined) this.returnValue = value;
    this.open = false;
    this.dispatchEvent(new w.Event("close"));
  };
  let app;
  const entry = d.querySelector('script[type="module"][data-entry="exam"]');
  if (entry) {
    const { startExam } = await import("../../frontend/app/exam.js");
    app = startExam(w, appOptions);
  } else {
    for (const script of d.querySelectorAll("script:not([type])"))
      w.eval(script.textContent);
  }
  const q = (selector) => d.querySelector(selector);
  const click = (selector) => q(selector).click();
  const input = (selector, value) => {
    const node = q(selector);
    node.value = value;
    if (node.type === "radio") node.checked = true;
    node.dispatchEvent(new w.Event("input", { bubbles: true }));
  };
  const submit = () => {
    click("#submit");
    q("#submit-dialog").close("submit");
  };
  function select(selector, start, end) {
    const node = q(selector),
      walker = d.createTreeWalker(node, w.NodeFilter.SHOW_TEXT),
      nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    function point(offset) {
      for (const text of nodes) {
        if (offset <= text.length) return [text, offset];
        offset -= text.length;
      }
      throw new Error("Selection out of bounds");
    }
    const range = d.createRange();
    range.setStart(...point(start));
    range.setEnd(...point(end));
    w.getSelection().removeAllRanges();
    w.getSelection().addRange(range);
    d.dispatchEvent(new w.Event("selectionchange"));
  }
  return {
    w,
    d,
    q,
    click,
    input,
    submit,
    select,
    values,
    port,
    key,
    advance(ms) {
      now += ms;
      interval?.();
    },
    record: () => JSON.parse(values.get(key)),
    close() {
      app?.destroy();
      w.close();
      assert.deepEqual(errors, [], "No unhandled browser errors");
    },
  };
}

const attempt = (extras) => ({
  deadline: null,
  remainingMs: 3600000,
  timerPaused: false,
  answers: {},
  flags: {},
  highlights: {},
  drafts: ["", ""],
  submittedAt: null,
  ...extras,
});
module.exports = { mount, attempt };
