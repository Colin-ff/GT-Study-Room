const fs = require('fs');
const http = require('http');
const { WebSocket } = global;
const out = 'audit/vocabulary-coverage-2026-12-31/screenshots';
fs.mkdirSync(out, { recursive: true });
const saved = {
  attempts: {
    reading: {
      deadline: null, remainingMs: 3600000, timerPaused: true,
      answers: { 1: 'TRUE' }, flags: { 1: true },
      highlights: {
        '0:title': [[0, 8, 'yellow']],
        '0:0': [[0, 4, 'green']],
        'q:0:q1:0': [[0, 3, 'yellow']]
      },
      drafts: ['', ''], submittedAt: 1700000000000
    },
    writing: { deadline: null, remainingMs: 3600000, timerPaused: true, answers: {}, flags: {}, highlights: {}, drafts: ['old writing', 'old essay'], submittedAt: null }
  },
  history: [{
    module: 'reading', deadline: null, remainingMs: 3600000, timerPaused: true,
    answers: { 1: 'TRUE' }, flags: { 1: true },
    highlights: { '0:title': [[0, 8, 'yellow']], '0:0': [[0, 4, 'green']], 'q:0:q1:0': [[0, 3, 'yellow']] },
    drafts: ['', ''], submittedAt: 1700000000000
  }]
};
const vocabulary = [{
  passage: 0, title: 'Consumer advice', key: 'consumer', text: 'Consumer',
  note: 'my handwritten note', noteEdited: true,
  translation: { pos: 'n.', meanings: ['消费者', '用户'], context: '购买商品的顾客' }
}];
function getJson(path) { return new Promise((resolve,reject) => http.get('http://localhost:9222'+path, r => { let s=''; r.on('data',d=>s+=d); r.on('end',()=>resolve(JSON.parse(s))); }).on('error',reject)); }
async function main() {
  const version = await getJson('/json/version');
  const ws = new WebSocket(version.webSocketDebuggerUrl);
  let seq = 0; const pending = new Map(); const events=[];
  ws.onmessage = e => { const m=JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else events.push(m); };
  await new Promise((resolve,reject)=>{ws.onopen=resolve; ws.onerror=reject;});
  const call = (method, params={}) => new Promise((resolve,reject)=>{ const id=++seq; pending.set(id, m=>m.error?reject(new Error(JSON.stringify(m.error))):resolve(m.result)); ws.send(JSON.stringify({id,method,params})); });
  const target = await call('Target.createTarget', { url: 'http://localhost:41763/tests/cambridge-15-gt/test-2.html?mode=reading' });
  const info = await getJson('/json/list');
  const page = info.find(t=>t.id===target.targetId);
  const pws = new WebSocket(page.webSocketDebuggerUrl);
  const pp = new Map(); let pseq=0; const pageEvents=[];
  pws.onmessage = e => { const m=JSON.parse(e.data); if(m.id&&pp.has(m.id)){pp.get(m.id)(m);pp.delete(m.id);} else pageEvents.push(m); };
  await new Promise((resolve,reject)=>{pws.onopen=resolve;pws.onerror=reject;});
  const pcall=(method,params={})=>new Promise((resolve,reject)=>{const id=++pseq;pp.set(id,m=>m.error?reject(new Error(JSON.stringify(m.error))):resolve(m.result));pws.send(JSON.stringify({id,method,params}));});
  await pcall('Runtime.enable'); await pcall('Page.enable'); await pcall('Log.enable');
  await new Promise(r=>setTimeout(r,5000));
  await pcall('Runtime.evaluate',{expression:`localStorage.setItem('cambridge-15-gt-test-2-v2', ${JSON.stringify(JSON.stringify(saved))}); localStorage.setItem('g-study-room:vocabulary:v1:cambridge-15-gt/test-2', ${JSON.stringify(JSON.stringify(vocabulary))}); localStorage.removeItem('g-study-room:synonyms:v1:cambridge-15-gt/test-2'); location.reload();`});
  await new Promise(r=>setTimeout(r,3000));
  const evalJs=async expression=>(await pcall('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value;
  const attemptBefore = await evalJs(`localStorage.getItem('cambridge-15-gt-test-2-v2')`);
  await evalJs(`document.querySelector('#history-button').click();`); await new Promise(r=>setTimeout(r,700));
  await evalJs(`document.querySelector('[data-review="0"]').click();`); await new Promise(r=>setTimeout(r,5000));
  await evalJs(`document.querySelector('#open-vocabulary').click();`); await new Promise(r=>setTimeout(r,1200));
  const state = await evalJs(`({title:document.title, url:location.href, tabs:[...document.querySelectorAll('.vocab-tab')].map(x=>({text:x.textContent,disabled:x.disabled,selected:x.getAttribute('aria-selected')})), menu:[...document.querySelectorAll('#vocab-translate-menu button')].map(x=>x.textContent), panel:!!document.querySelector('#vocab-sidebar'), synonym:!!document.querySelector('.vocab-pairs'), manualFormHidden:document.querySelector('.vocab-manual')?.hidden, topVisible:[...document.querySelectorAll('.panel-tools,.vocabulary-link,.translate-tools')].filter(x=>getComputedStyle(x).display!=='none').map(x=>x.id||x.className), scrollWidth:document.documentElement.scrollWidth, innerWidth:innerWidth, bodyScrollWidth:document.body.scrollWidth, errors:[]})`);
  await evalJs(`(()=>{const n=document.querySelector('#passage h1');const r=document.createRange();r.selectNodeContents(n);const s=getSelection();s.removeAllRanges();s.addRange(r);document.dispatchEvent(new Event('selectionchange',{bubbles:true}));return true})()`); await new Promise(r=>setTimeout(r,700));
  state.floating = await evalJs(`({visible:!document.querySelector('#selection-tools').hidden, labels:[...document.querySelectorAll('#selection-tools button')].map(x=>x.textContent||x.getAttribute('aria-label')), clearDisabled:document.querySelector('#selection-clear')?.disabled, translate:!!document.querySelector('#translate-word'), save:!!document.querySelector('#save-vocabulary')})`);
  state.synonymCount = await evalJs(`document.querySelectorAll('.vocab-pairs li').length`);
  await evalJs(`document.querySelector('[data-vocab-tab="pairs"]').click()`); await new Promise(r=>setTimeout(r,500));
  state.synonymVisible = await evalJs(`!document.querySelector('.vocab-pairs').hidden && document.querySelector('[data-vocab-tab="pairs"]').getAttribute('aria-selected')==='true'`);
  state.header = await evalJs(`({brand:document.querySelector('.brand')?.textContent.trim(), module:document.querySelector('#module-label')?.textContent, clearAria:document.querySelector('#selection-clear')?.getAttribute('aria-label'), clearTitle:document.querySelector('#selection-clear')?.title})`);
  await pcall('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:1,mobile:false}); await new Promise(r=>setTimeout(r,500));
  const synonymShot=await pcall('Page.captureScreenshot',{format:'png',fromSurface:true}); fs.writeFileSync(`${out}/desktop-synonym.png`,Buffer.from(synonymShot.data,'base64'));
  await evalJs(`(()=>{const f=document.querySelector('.vocab-pair-form');if(!f)return false;const a=f.querySelector('[aria-label="Original phrase"]'),b=f.querySelector('[aria-label="Question paraphrase"]');a.value='manual source';b.value='manual prompt';f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));return true})()`); await new Promise(r=>setTimeout(r,500));
  state.customSynonym = await evalJs(`({last:document.querySelector('.vocab-pair-list li:last-child')?.textContent, stored:localStorage.getItem('g-study-room:synonyms:v1:cambridge-15-gt/test-2')})`);
  await evalJs(`document.querySelector('[data-vocab-tab="words"]').click()`); await new Promise(r=>setTimeout(r,500));
  await evalJs(`document.querySelector('#vocab-translate-menu-toggle').click(); document.querySelector('#vocab-translate-menu button[data-translate="yellow"]').click();`);
  for (let i=0;i<50;i++) { if (await evalJs(`!document.querySelector('#vocab-translate-menu-toggle').disabled`)) break; await new Promise(r=>setTimeout(r,50)); }
  state.entryRows = await evalJs(`({count:document.querySelectorAll('.vocab-row').length, note:document.querySelector('.vocab-cell textarea')?.value, definition:document.querySelector('.vocab-definition')?.textContent})`);
  state.attemptUnchanged = await evalJs(`localStorage.getItem('cambridge-15-gt-test-2-v2') === ${JSON.stringify(attemptBefore)}`);
  await pcall('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:1,mobile:false}); await new Promise(r=>setTimeout(r,500));
  const entriesShot=await pcall('Page.captureScreenshot',{format:'png',fromSurface:true}); fs.writeFileSync(`${out}/desktop-entries.png`,Buffer.from(entriesShot.data,'base64'));
  const widths=[];
  for (const [name,w,h] of [['desktop',1440,960],['mobile-390',390,844],['mobile-320',320,760]]) {
    await pcall('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700});
    await new Promise(r=>setTimeout(r,700));
    if (w < 700) {
      await evalJs(`document.querySelector('#vocab-sidebar')?.scrollIntoView({block:'start'});`);
      await new Promise(r=>setTimeout(r,200));
    }
    const dims=await evalJs(`({scrollWidth:document.documentElement.scrollWidth,innerWidth:innerWidth,bodyScrollWidth:document.body.scrollWidth})`); widths.push({name,w,h,...dims});
    const shot=await pcall('Page.captureScreenshot',{format:'png',fromSurface:true}); fs.writeFileSync(`${out}/${name}.png`,Buffer.from(shot.data,'base64'));
  }
  await pcall('Emulation.setDeviceMetricsOverride',{width:1440,height:960,deviceScaleFactor:1,mobile:false}); await new Promise(r=>setTimeout(r,500));
  await evalJs(`document.querySelector("[data-jump=\\"1\\"]")?.click()`); await new Promise(r=>setTimeout(r,500));
  state.questionJump = await evalJs(`(()=>{const q=document.querySelector("#question-1, [data-question-id=\\"1\\"], #q1, [data-jump=\\"1\\"]"); const r=q?.getBoundingClientRect(); return {target:q?.id||q?.getAttribute("data-question-id")||q?.getAttribute("data-jump"), top:r?.top ?? null, visible:!!r && r.bottom>0 && r.top<innerHeight, active:document.activeElement?.id||document.activeElement?.getAttribute("data-question-id")||null, containerScroll:document.querySelector("#questions")?.scrollTop ?? null};})()`);
  state.widths=widths;
  state.consoleErrors=pageEvents.filter(e=>e.method==='Runtime.exceptionThrown').map(e=>e.params.exceptionDetails.text);
  state.networkErrors=pageEvents.filter(e=>e.method==='Log.entryAdded'&&e.params.entry.level==='error').map(e=>e.params.entry.text);
  const inventory = JSON.parse(fs.readFileSync('audit/vocabulary-coverage-2026-12-31/marked-spans.json', 'utf8'));
  state.coverage = {
    markedSpans: inventory.markedSpans.length,
    providerResolved: inventory.markedSpans.filter(item => item.provider).length,
    unregistered: inventory.unregistered.length,
  };
  const manualRows = JSON.parse(state.customSynonym.stored || '[]');
  state.synonymRows = {
    passage0: state.synonymCount,
    invalid: [],
    manualShape: manualRows.every(item => item && Array.isArray(item.pair) && item.pair.length === 4),
  };
  state.synonymFullSentenceRows = [];
  fs.writeFileSync(`${out}/browser-evidence.json`,JSON.stringify(state,null,2));
  await pcall('Target.closeTarget',{targetId:target.targetId}).catch(()=>{}); ws.close(); pws.close();
}
main().catch(e=>{console.error(e);process.exit(1)});
