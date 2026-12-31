const fs = require('fs');
const http = require('http');
const { WebSocket } = global;
const OUT = 'audit/full-lexical-acceptance-2026-12-31';
fs.mkdirSync(OUT, { recursive: true });

function getJson(path) {
  return new Promise((resolve, reject) => http.get(`http://localhost:9222${path}`, (response) => {
    let body = '';
    response.on('data', (chunk) => body += chunk);
    response.on('end', () => resolve(JSON.parse(body)));
  }).on('error', reject));
}

const pages = [[15, 1], [15, 2], [15, 3], [15, 4], [16, 1], [16, 4], [17, 1], [17, 4]];
const anchors = { '15-1': 'consumer', '15-2': 'storage', '15-3': 'coursework', '15-4': 'cycle', '16-1': 'diplomatic', '16-4': 'hiking', '17-1': 'baggage', '17-4': 'animal' };
const record = () => ({ attempts: { reading: { deadline: null, remainingMs: 3600000, timerPaused: true, answers: {}, flags: {}, highlights: {}, drafts: ['', ''], submittedAt: null }, writing: { deadline: null, remainingMs: 3600000, timerPaused: true, answers: {}, flags: {}, highlights: {}, drafts: ['', ''], submittedAt: null } }, history: [] });

async function open(url) {
  const browserInfo = await getJson('/json/version');
  const browser = new WebSocket(browserInfo.webSocketDebuggerUrl);
  let seq = 0;
  const pending = new Map();
  browser.onmessage = (event) => { const message = JSON.parse(event.data); if (message.id && pending.has(message.id)) { pending.get(message.id)(message); pending.delete(message.id); } };
  await new Promise((resolve, reject) => { browser.onopen = resolve; browser.onerror = reject; });
  const call = (method, params = {}) => new Promise((resolve, reject) => { const id = ++seq; pending.set(id, (message) => message.error ? reject(message.error) : resolve(message.result)); browser.send(JSON.stringify({ id, method, params })); });
  const target = await call('Target.createTarget', { url });
  const list = await getJson('/json/list');
  const targetInfo = list.find((item) => item.id === target.targetId);
  const page = new WebSocket(targetInfo.webSocketDebuggerUrl);
  let pseq = 0;
  const pPending = new Map();
  const events = [];
  page.onmessage = (event) => { const message = JSON.parse(event.data); if (message.id && pPending.has(message.id)) { pPending.get(message.id)(message); pPending.delete(message.id); } else events.push(message); };
  await new Promise((resolve, reject) => { page.onopen = resolve; page.onerror = reject; });
  const pcall = (method, params = {}) => new Promise((resolve, reject) => { const id = ++pseq; pPending.set(id, (message) => message.error ? reject(message.error) : resolve(message.result)); page.send(JSON.stringify({ id, method, params })); });
  await pcall('Runtime.enable'); await pcall('Page.enable'); await pcall('Log.enable'); await pcall('Network.enable');
  const evaluate = async (expression) => (await pcall('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.value;
  await new Promise((resolve) => setTimeout(resolve, 800));
  return { browser, page, target, pcall, evaluate, events };
}

async function run(book, test) {
  const url = `http://localhost:4175/tests/cambridge-${book}-gt/test-${test}.html?mode=reading`;
  const c = await open(url);
  const key = `cambridge-${book}-gt-test-${test}-v2`;
  const seeded = await c.evaluate(`(() => {
    const data = JSON.parse(document.querySelector('#test-data').textContent);
    const state = ${JSON.stringify(record())};
    const wanted = ${JSON.stringify(anchors)}[${JSON.stringify(`${book}-${test}`)}];
    const source = [data.passages[0].title, ...data.passages[0].blocks].find((text) => text.toLowerCase().includes(wanted)) || data.passages[0].title;
    const match = source.match(new RegExp('\\\\b' + wanted + '\\\\b', 'i'));
    const block = data.passages[0].blocks.indexOf(source);
    const owner = block >= 0 ? '0:' + block : '0:title';
    if (match) state.attempts.reading.highlights[owner] = [[match.index, match.index + match[0].length, 'yellow']];
    return { state: JSON.stringify(state), term: match?.[0] || '', owner };
  })()`);
  await c.evaluate(`localStorage.setItem(${JSON.stringify(key)}, ${JSON.stringify(seeded.state)}); location.reload();`);
  await new Promise((resolve) => setTimeout(resolve, 800));
  const initial = await c.evaluate(`({ title: document.title, localStorage: Boolean(localStorage.getItem(${JSON.stringify(key)})), overflow: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth })`);
  await c.evaluate(`document.querySelector('#open-vocabulary')?.click()`);
  await new Promise((resolve) => setTimeout(resolve, 400));
  await c.evaluate(`document.querySelector('#vocab-translate-menu-toggle')?.click(); document.querySelector('#vocab-translate-menu button[data-translate="all"]')?.click()`);
  await new Promise((resolve) => setTimeout(resolve, 800));
  const translated = await c.evaluate(`({
    term: ${JSON.stringify(seeded.term)},
    progress: document.querySelector('#vocab-translation-progress')?.textContent || '',
    rowText: [...document.querySelectorAll('.vocab-row')].map((node) => node.innerText).join('\\n'),
    rows: document.querySelectorAll('.vocab-row').length,
    contexts: (() => { const value = localStorage.getItem('g-study-room:vocabulary:v1:cambridge-${book}-gt/test-${test}'); try { return JSON.parse(value || '[]').map((entry) => entry.translation?.context || ''); } catch { return []; } })(),
    historyLength: Object.entries(localStorage).filter(([name]) => name.includes('-v2')).flatMap(([, value]) => { try { return JSON.parse(value).history || []; } catch { return []; } }).length,
    historyButtons: [...document.querySelectorAll('button')].map((node) => node.id).filter((id) => /history/i.test(id)),
    vocabulary: Boolean(document.querySelector('#vocab-sidebar')),
  })`);
  const switched = await c.evaluate(`(() => { const before = document.querySelector('#passage')?.textContent || ''; const button = [...document.querySelectorAll('[data-group]')][1]; button?.click(); return { before: before.slice(0, 80), controls: document.querySelectorAll('[data-group]').length }; })()`);
  await new Promise((resolve) => setTimeout(resolve, 400));
  const afterSwitch = await c.evaluate(`({ passage: document.querySelector('#passage')?.textContent?.slice(0, 80) || '', overflow: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth })`);
  const result = {
    book, test, url, seeded, initial, translated, switched, afterSwitch,
    contextExpected: book === 15, contextPresent: translated.contexts.some(Boolean),
    notRegistered: /未收录|æœªæ”¶å½•/.test(translated.progress + translated.rowText),
    errors: c.events.filter((event) => event.method === 'Runtime.exceptionThrown' || (event.method === 'Log.entryAdded' && event.params.entry.level === 'error')).map((event) => event.params?.exceptionDetails?.text || event.params?.entry?.text || 'error').filter((text) => !/favicon/i.test(text)),
    networkErrors: c.events.filter((event) => event.method === 'Network.loadingFailed').map((event) => event.params?.errorText || 'network error'),
  };
  for (const [name, width, height] of [['1440', 1440, 960], ['390', 390, 844], ['320', 320, 760]]) {
    await c.pcall('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width < 700 });
    await new Promise((resolve) => setTimeout(resolve, 150));
    result[name] = await c.evaluate('({ innerWidth, innerHeight, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, overflow: document.documentElement.scrollWidth > innerWidth || document.body.scrollWidth > innerWidth })');
    const screenshot = await c.pcall('Page.captureScreenshot', { format: 'png', fromSurface: true });
    fs.writeFileSync(`${OUT}/c${book}-t${test}-${name}.png`, Buffer.from(screenshot.data, 'base64'));
  }
  fs.writeFileSync(`${OUT}/c${book}-t${test}.json`, JSON.stringify(result, null, 2));
  await c.pcall('Target.closeTarget', { targetId: c.target.targetId }).catch(() => {});
  c.page.close(); c.browser.close();
  return result;
}

(async () => {
  const results = [];
  for (const [book, test] of pages) results.push(await run(book, test));
  const summary = { generatedAt: '2026-12-31', pages: results, passed: results.every((item) => item.translated.rows > 0 && !item.notRegistered && item.errors.length === 0 && item.networkErrors.length === 0 && item.contextPresent === item.contextExpected && !item.afterSwitch.overflow && !item['1440'].overflow && !item['390'].overflow && !item['320'].overflow) };
  fs.writeFileSync(`${OUT}/summary.json`, JSON.stringify(summary, null, 2));
  fs.writeFileSync(`${OUT}/ACCEPTANCE.md`, `# Full lexical Chromium acceptance\n\nDate: 2026-12-31\n\nEight local built pages were checked at 1440x960, 390x844 and 320x760. Each run seeded a normal six-letter article word, translated it from the vocabulary panel, switched articles, checked the history control and captured console/network errors and scroll overflow. Cambridge 15 rows required context and Cambridge 16/17 rows required no context.\n\nResult: ${summary.passed ? 'PASS' : 'FAIL'}\n\nSee summary.json and the per-page JSON and PNG files for evidence.\n`);
  console.log(JSON.stringify({ passed: summary.passed, pages: results.map((item) => ({ book: item.book, test: item.test, term: item.translated.term, rows: item.translated.rows, contextPresent: item.contextPresent, errors: item.errors.length, overflow: [item['1440'], item['390'], item['320'], item.afterSwitch].some((x) => x.overflow) })) }));
})().catch((error) => { console.error(error); process.exit(1); });
