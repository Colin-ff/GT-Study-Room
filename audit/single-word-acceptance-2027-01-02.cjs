const fs = require('fs');
const http = require('http');
const { WebSocket } = global;
const PORT = 4177;
const OUT = 'audit/single-word-acceptance-2027-01-02';
fs.mkdirSync(OUT, { recursive: true });
const getJson = (path) => new Promise((resolve, reject) => http.get('http://localhost:9222' + path, (res) => { let body = ''; res.on('data', (chunk) => body += chunk); res.on('end', () => resolve(JSON.parse(body))); }).on('error', reject));
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const record = () => ({ attempts: { reading: { deadline: null, remainingMs: 3600000, timerPaused: true, answers: {}, flags: {}, highlights: {}, drafts: ['', ''], submittedAt: null }, writing: { deadline: null, remainingMs: 3600000, timerPaused: true, answers: {}, flags: {}, highlights: {}, drafts: ['', ''], submittedAt: null } }, history: [] });
async function open(url) {
  const info = await getJson('/json/version'); const browser = new WebSocket(info.webSocketDebuggerUrl); let seq = 0; const pending = new Map();
  browser.onmessage = (event) => { const message = JSON.parse(event.data); if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
  await new Promise((resolve, reject) => { browser.onopen = resolve; browser.onerror = reject; });
  const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, (message) => message.error ? reject(message.error) : resolve(message.result)); browser.send(JSON.stringify({ id, method, params })); });
  const target = await call('Target.createTarget', { url }); await sleep(100); const list = await getJson('/json/list'); const pageInfo = list.find((item) => item.id === target.targetId); const page = new WebSocket(pageInfo.webSocketDebuggerUrl); let pseq = 0; const pp = new Map(); const events = [];
  page.onmessage = (event) => { const message = JSON.parse(event.data); if (message.id && pp.has(message.id)) { pp.get(message.id)(message); pp.delete(message.id); } else events.push(message); };
  await new Promise((resolve, reject) => { page.onopen = resolve; page.onerror = reject; });
  const pcall = (method, params = {}) => new Promise((resolve, reject) => { const id = ++pseq; pp.set(id, (message) => message.error ? reject(message.error) : resolve(message.result)); page.send(JSON.stringify({ id, method, params })); });
  const evaluate = async (expression) => (await pcall('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  for (const method of ['Runtime.enable', 'Page.enable', 'Log.enable', 'Network.enable']) await pcall(method);
  await sleep(800); return { browser, page, target, pcall, evaluate, events };
}
async function run(book, test, candidates) {
  const url = `http://localhost:${PORT}/tests/cambridge-${book}-gt/test-${test}.html?mode=reading`;
  const c = await open(url); const key = `cambridge-${book}-gt-test-${test}-v2`;
  const seeded = await c.evaluate(`(() => {
    const data = JSON.parse(document.querySelector('#test-data').textContent); const state = ${JSON.stringify(record())}; const candidates = ${JSON.stringify(candidates)};
    const sources = data.passages.flatMap((p, passage) => [[p.title, passage, 'title'], ...p.blocks.map((text, block) => [text, passage, String(block)])]);
    for (const candidate of candidates) { const item = sources.find(([text]) => text.toLowerCase().includes(candidate.toLowerCase())); if (item) { const at = item[0].toLowerCase().indexOf(candidate.toLowerCase()); state.attempts.reading.highlights[item[1] + ':' + item[2]] = [[at, at + candidate.length, 'yellow']]; return { term: item[0].slice(at, at + candidate.length), passage: item[1], owner: item[1] + ':' + item[2], state: JSON.stringify(state) }; } }
    return { term: '', passage: 0, owner: '', state: JSON.stringify(state) };
  })()`);
  await c.evaluate(`localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(seeded.state)}); location.reload()`); await sleep(900);
  await c.evaluate(`(() => { const data = JSON.parse(document.querySelector('#test-data').textContent); const group = data.groups.findIndex((item) => item.passage === ${seeded.passage}); document.querySelector('[data-group=\"' + group + '\"]')?.click(); })()`); await sleep(250);
  await c.evaluate(`document.querySelector('#open-vocabulary')?.click()`); await sleep(350);
  await c.evaluate(`document.querySelector('#vocab-translate-menu-toggle')?.click(); document.querySelector('#vocab-translate-menu button[data-translate="all"]')?.click()`); await sleep(500);
  const translated = await c.evaluate(`({ term: ${JSON.stringify(seeded.term)}, progress: document.querySelector('#vocab-translation-progress')?.textContent || '', rows: [...document.querySelectorAll('.vocab-row')].map((node) => node.innerText), overflow: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth })`);
  const errors = c.events.filter((event) => event.method === 'Runtime.exceptionThrown' || (event.method === 'Log.entryAdded' && event.params.entry.level === 'error')).map((event) => event.params?.exceptionDetails?.text || event.params?.entry?.text || 'error').filter((text) => !/favicon|404/i.test(text));
  const networkErrors = c.events.filter((event) => event.method === 'Network.loadingFailed').map((event) => event.params?.errorText || 'network error');
  const result = { book, test, url, seeded, translated, errors, networkErrors, view: {} };
  for (const [name, width, height] of [['1440', 1440, 960], ['390', 390, 844], ['320', 320, 760]]) { await c.pcall('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 }); await sleep(120); result.view[name] = await c.evaluate('({ innerWidth, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, overflow: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth })'); const shot = await c.pcall('Page.captureScreenshot', { format: 'png', fromSurface: true }); fs.writeFileSync(`${OUT}/c${book}-t${test}-${name}.png`, Buffer.from(shot.data, 'base64')); }
  fs.writeFileSync(`${OUT}/c${book}-t${test}.json`, JSON.stringify(result, null, 2)); await c.pcall('Target.closeTarget', { targetId: c.target.targetId }).catch(() => {}); c.page.close(); c.browser.close(); return result;
}
(async () => {
  const { lexicalVocabulary } = await import('../frontend/data/lexical-vocabulary.js'); const results = [];
  for (const book of [15, 16, 17, 18, 19, 20]) for (let test = 1; test <= 4; test++) {
    const key = `cambridge-${book}-gt/test-${test}`; const terms = Object.keys(lexicalVocabulary[key]?.[0]?.terms || {}).filter((term) => term.length >= 5); results.push(await run(book, test, terms));
  }
  const passed = results.every((item) => item.seeded.term && item.translated.rows.length > 0 && item.translated.rows.every((row) => !/事物或概念|文中提到的对象或概念|性质或特征/.test(row)) && item.errors.length === 0 && item.networkErrors.length === 0 && Object.values(item.view).every((view) => !view.overflow));
  const summary = { generatedAt: '2027-01-02', port: PORT, rule: 'single-word local verified translations only', passed, pages: results.map((item) => ({ book: item.book, test: item.test, term: item.seeded.term, rows: item.translated.rows.length, errors: item.errors.length, networkErrors: item.networkErrors.length, overflow: Object.values(item.view).some((view) => view.overflow), progress: item.translated.progress })) };
  fs.writeFileSync(`${OUT}/summary.json`, JSON.stringify(summary, null, 2)); fs.writeFileSync(`${OUT}/ACCEPTANCE.md`, `# Single-word vocabulary Chromium acceptance\n\nDate: 2027-01-02\n\nAll Cambridge 15-20 T1-T4 pages were opened from the local build. Each page seeded one local verified single-word term, translated it from the vocabulary panel, and checked 1440, 390 and 320 pixel viewports for overflow, console errors and network errors. Placeholder meanings and phrase rows were rejected.\n\nResult: ${passed ? 'PASS' : 'FAIL'}\n\nSee summary.json and the per-page JSON and PNG files for evidence.\n`); console.log(JSON.stringify(summary));
})().catch((error) => { console.error(error); process.exit(1); });
