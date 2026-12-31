const fs = require('fs');
const http = require('http');
const {WebSocket} = global;
const out = 'audit/coverage-audit-2026-12-31';
fs.mkdirSync(out, {recursive:true});
function getJson(path){return new Promise((resolve,reject)=>http.get('http://localhost:9222'+path,r=>{let s='';r.on('data',d=>s+=d);r.on('end',()=>resolve(JSON.parse(s)));}).on('error',reject));}
async function attach(url){
  const ver=await getJson('/json/version'); const ws=new WebSocket(ver.webSocketDebuggerUrl); let seq=0,pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pending.has(m.id)){pending.get(m.id)(m);pending.delete(m.id);}};
  await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});
  const call=(method,params={})=>new Promise((r,j)=>{const id=++seq;pending.set(id,m=>m.error?j(new Error(JSON.stringify(m.error))):r(m.result));ws.send(JSON.stringify({id,method,params}));});
  const target=await call('Target.createTarget',{url}); const info=await getJson('/json/list'); const page=info.find(x=>x.id===target.targetId); const pws=new WebSocket(page.webSocketDebuggerUrl); let pseq=0,pp=new Map(),events=[];
  pws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pp.has(m.id)){pp.get(m.id)(m);pp.delete(m.id)}else events.push(m)};
  await new Promise((r,j)=>{pws.onopen=r;pws.onerror=j});
  const pcall=(method,params={})=>new Promise((r,j)=>{const id=++pseq;pp.set(id,m=>m.error?j(new Error(JSON.stringify(m.error))):r(m.result));pws.send(JSON.stringify({id,method,params}))});
  await pcall('Runtime.enable'); await pcall('Page.enable'); await pcall('Log.enable'); await new Promise(r=>setTimeout(r,2500));
  return {target,ws,pws,pcall,events,ev:async expression=>(await pcall('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result?.value};
}
const record=()=>({attempts:{reading:{deadline:null,remainingMs:3600000,timerPaused:true,answers:{},flags:{},highlights:{},drafts:['',''],submittedAt:null},writing:{deadline:null,remainingMs:3600000,timerPaused:true,answers:{},flags:{},highlights:{},drafts:['',''],submittedAt:null}},history:[]});
async function run(test,term){
  const c=await attach(`http://localhost:41763/tests/cambridge-15-gt/test-${test}.html?mode=reading`);
  const key=`cambridge-15-gt-test-${test}-v2`;
  const seededVocabulary = [{ passage: 0, title: test === 1 ? 'Consumer advice' : "Harvey's Storage", key: term.toLowerCase(), text: term, note: 'existing note', translation: { pos: 'n.', meanings: ['词条', '释义'], context: '本文语境义' } }];
  await c.ev(`localStorage.removeItem(${JSON.stringify(key)});localStorage.setItem('g-study-room:vocabulary:v1:cambridge-15-gt/test-${test}', ${JSON.stringify(JSON.stringify(seededVocabulary))});`);
  await c.ev('location.reload()'); await new Promise(r=>setTimeout(r,2500));
  const selected=await c.ev(`(()=>{const term=${JSON.stringify(term)};const walker=document.createTreeWalker(document.querySelector('#passage'),NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode;const i=n.textContent.toLowerCase().indexOf(term.toLowerCase());if(i>=0){const r=document.createRange();r.setStart(n,i);r.setEnd(n,i+term.length);const s=getSelection();s.removeAllRanges();s.addRange(r);document.dispatchEvent(new Event('selectionchange',{bubbles:true}));return true;}}return false})()`);
  await new Promise(r=>setTimeout(r,300));
  const before=await c.ev(`({selected:${JSON.stringify(selected)},hidden:document.querySelector('#translate-word')?.hidden||false})`);
  await c.ev(`document.querySelector('#translate-word')?.click()`); await new Promise(r=>setTimeout(r,600));
  const translation=await c.ev(`document.querySelector('#word-translation')?.textContent||''`);
  await c.ev(`document.querySelector('#open-vocabulary')?.click()`); await new Promise(r=>setTimeout(r,800));
  const panel=await c.ev(`({rows:[...document.querySelectorAll('.vocab-row,.vocab-cell')].map(x=>x.textContent.trim()),menus:[...document.querySelectorAll('#vocab-translate-menu button')].map(x=>x.textContent.trim()),pairs:[...document.querySelectorAll('.vocab-pairs li,.vocab-pair-list li')].map(x=>x.textContent.trim()),history:!!document.querySelector('#history-button'),sidebar:!!document.querySelector('#vocab-sidebar'),panelText:document.querySelector('#vocab-sidebar')?.textContent.trim().slice(0,500)||''})`);
  const widths=[];
  for(const [name,w,h] of [['1440',1440,960],['390',390,844],['320',320,760]]){
    await c.pcall('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<700}); await new Promise(r=>setTimeout(r,300));
    const dim=await c.ev('({innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyScrollWidth:document.body.scrollWidth})'); widths.push({name,...dim});
    const shot=await c.pcall('Page.captureScreenshot',{format:'png',fromSurface:true});fs.writeFileSync(`${out}/fix-t${test}-${name}.png`,Buffer.from(shot.data,'base64'));
  }
  const dom=await c.ev(`({marked:[...document.querySelectorAll('[data-highlight-key] mark')].map(x=>x.textContent),textNodes:[...document.querySelectorAll('[data-highlight-key]')].map(x=>x.textContent).filter(Boolean).length})`);
  const errors=c.events.filter(e=>e.method==='Runtime.exceptionThrown').map(e=>e.params.exceptionDetails.text).concat(c.events.filter(e=>e.method==='Log.entryAdded'&&e.params.entry.level==='error').map(e=>e.params.entry.text));
  const result={test,term,before,translation,panel,widths,dom,consoleErrors:errors}; fs.writeFileSync(`${out}/fix-t${test}.json`,JSON.stringify(result,null,2));
  await c.pcall('Target.closeTarget',{targetId:c.target.targetId}).catch(()=>{}); c.ws.close();c.pws.close(); return result;
}
Promise.all([run(1,'Consumer'),run(2,'client')]).then(results=>{fs.writeFileSync(`${out}/fix-browser-evidence.json`,JSON.stringify(results,null,2));}).catch(e=>{console.error(e);process.exit(1)});

