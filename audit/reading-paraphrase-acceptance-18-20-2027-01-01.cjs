const fs = require("fs");
const http = require("http");
const { WebSocket } = global;
const PORT = Number(process.env.PARAPHRASE_AUDIT_PORT || 4176);
const OUT = "audit/reading-paraphrase-acceptance-18-20-2027-01-01";
fs.mkdirSync(OUT, { recursive: true });
const getJson = (path) => new Promise((resolve, reject) => {
  http.get("http://localhost:9222" + path, (res) => { let body = ""; res.on("data", (chunk) => { body += chunk; }); res.on("end", () => resolve(JSON.parse(body))); }).on("error", reject);
});
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function open(url) {
  const version = await getJson("/json/version");
  const browser = new WebSocket(version.webSocketDebuggerUrl);
  let seq = 0; const pending = new Map();
  browser.onmessage = (event) => { const message = JSON.parse(event.data); if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
  await new Promise((resolve, reject) => { browser.onopen = resolve; browser.onerror = reject; });
  const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, (message) => message.error ? reject(message.error) : resolve(message.result)); browser.send(JSON.stringify({ id, method, params })); });
  const target = await call("Target.createTarget", { url }); await sleep(100);
  const list = await getJson("/json/list"); const info = list.find((item) => item.id === target.targetId); const page = new WebSocket(info.webSocketDebuggerUrl);
  let pageSeq = 0; const pagePending = new Map(); const events = [];
  page.onmessage = (event) => { const message = JSON.parse(event.data); if (message.id && pagePending.has(message.id)) { pagePending.get(message.id)(message); pagePending.delete(message.id); } else events.push(message); };
  await new Promise((resolve, reject) => { page.onopen = resolve; page.onerror = reject; });
  const pcall = (method, params = {}) => new Promise((resolve, reject) => { const id = ++pageSeq; pagePending.set(id, (message) => message.error ? reject(message.error) : resolve(message.result)); page.send(JSON.stringify({ id, method, params })); });
  for (const method of ["Runtime.enable", "Page.enable", "Log.enable", "Network.enable"]) await pcall(method);
  const evaluate = async (expression) => (await pcall("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true })).result?.value;
  await sleep(700); return { browser, page, target, pcall, evaluate, events };
}
const state = () => ({ attempts: { reading: { deadline: null, remainingMs: 3600000, timerPaused: true, answers: { 1: "TRUE" }, flags: {}, highlights: {}, drafts: ["", ""], submittedAt: 2027 }, writing: { deadline: null, remainingMs: 3600000, timerPaused: true, answers: { 1: "TRUE" }, flags: {}, highlights: {}, drafts: ["", ""], submittedAt: null } }, history: [] });
async function run(book, test) {
  const url = `http://localhost:${PORT}/tests/cambridge-${book}-gt/test-${test}.html?mode=reading`; const client = await open(url); const key = `cambridge-${book}-gt-test-${test}-v2`;
  await client.evaluate(`localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(JSON.stringify(state()))}); location.reload()`); await sleep(700);
  const initial = await client.evaluate(`({ title: document.title, hasOpen: Boolean(document.querySelector("#open-vocabulary")), overflow: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth })`);
  await client.evaluate(`document.querySelector("#open-vocabulary")?.click()`); await sleep(250); await client.evaluate(`document.querySelector('[data-vocab-tab="pairs"]')?.click()`); await sleep(100);
  const checks = await client.evaluate(`({ tabEnabled: Boolean(document.querySelector('[data-vocab-tab="pairs"]') && !document.querySelector('[data-vocab-tab="pairs"]').disabled), pairsPanel: Boolean(document.querySelector('[data-vocab-panel="pairs"]')), rows: [...document.querySelectorAll(".vocab-pair-row")].map((row) => row.innerText), overflow: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth })`);
  const switches = await client.evaluate(`(async () => {
    const result = []; document.querySelector("#vocab-sidebar .vocab-dialog-bar button")?.click();
    for (const button of document.querySelectorAll("#sections [data-group]")) {
      const passage = button.dataset.group; button.click(); await new Promise((resolve) => setTimeout(resolve, 180)); document.querySelector("#open-vocabulary")?.click(); await new Promise((resolve) => setTimeout(resolve, 120));
      const tab = document.querySelector('[data-vocab-tab="pairs"]'); tab?.click(); await new Promise((resolve) => setTimeout(resolve, 50));
      result.push({ passage, tabEnabled: Boolean(tab && !tab.disabled), rows: document.querySelectorAll(".vocab-pair-row").length, title: document.querySelector(".vocab-subtitle")?.textContent || "" });
      document.querySelector("#vocab-sidebar .vocab-dialog-bar button")?.click();
    }
    return result;
  })()`);
  const view = {};
  for (const [name, width, height] of [["1440", 1440, 960], ["390", 390, 844], ["320", 320, 760]]) {
    await client.pcall("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: width < 700 }); await sleep(100); view[name] = await client.evaluate("({ innerWidth, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, overflow: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth })");
    const shot = await client.pcall("Page.captureScreenshot", { format: "png", fromSurface: true }); fs.writeFileSync(`${OUT}/c${book}-t${test}-${name}.png`, Buffer.from(shot.data, "base64"));
  }
  const errors = client.events.filter((event) => event.method === "Runtime.exceptionThrown" || (event.method === "Log.entryAdded" && event.params.entry.level === "error")).map((event) => event.params?.exceptionDetails?.text || event.params?.entry?.text || "error").filter((text) => !/favicon|404/i.test(text));
  const networkErrors = client.events.filter((event) => event.method === "Network.loadingFailed").map((event) => event.params?.errorText || "network error"); const output = { book, test, url, initial, checks, switches, view, errors, networkErrors };
  fs.writeFileSync(`${OUT}/c${book}-t${test}.json`, JSON.stringify(output, null, 2)); await client.pcall("Target.closeTarget", { targetId: client.target.targetId }).catch(() => {}); try { client.page.close(); client.browser.close(); } catch {} return output;
}
(async () => {
  const jobs = []; for (const book of [18, 19, 20]) for (const test of [1, 2, 3, 4]) jobs.push(await run(book, test));
  const passed = jobs.every((job) => job.checks.rows.length > 0 && job.checks.tabEnabled && job.switches.length > 0 && job.switches.every((item) => item.tabEnabled && item.rows > 0) && job.errors.length === 0 && job.networkErrors.length === 0 && Object.values(job.view).every((item) => !item.overflow));
  const summary = { generatedAt: "2027-01-01", port: PORT, passed, pages: jobs.map((job) => ({ book: job.book, test: job.test, rows: job.checks.rows.length, tabEnabled: job.checks.tabEnabled, switches: job.switches, errors: job.errors.length, networkErrors: job.networkErrors.length, overflow: Object.values(job.view).some((item) => item.overflow), sample: job.checks.rows.slice(0, 3) })) };
  fs.writeFileSync(`${OUT}/summary.json`, JSON.stringify(summary, null, 2)); fs.writeFileSync(`${OUT}/ACCEPTANCE.md`, `# Reading paraphrase Chromium acceptance\n\nDate: 2027-01-01\n\nThe local static server used port ${PORT} and served the moonfish build. All Cambridge 18-20 T1-T4 pages were opened after submission state was seeded. Each page checked an enabled synonym tab with rows, every article switch with rows, row text, console/network errors and overflow at 1440x960, 390x844 and 320x760.\n\nResult: ${passed ? "PASS" : "FAIL"}\n\nSee summary.json, per-page JSON, and PNG screenshots in this directory.\n`); console.log(JSON.stringify(summary));
})().catch((error) => { console.error(error); process.exit(1); });
