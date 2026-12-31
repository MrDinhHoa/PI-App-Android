const {chromium}=require('playwright');
const http=require('node:http'),path=require('node:path');
const web=http.createServer((req,res)=>{
const url=decodeURIComponent(req.url.split('?')[0]);
const file=path.resolve('.'+(url==='/'?'/index.html':url));
if(!file.startsWith(process.cwd()+path.sep)||!require('fs').existsSync(file)){res.writeHead(404).end();return}
res.setHeader('Content-Type',({'.js':'application/javascript','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream');
require('fs').createReadStream(file).pipe(res);
});
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--allow-file-access-from-files']});
try{
const p=await browser.newPage({viewport:{width:1180,height:760}});
p.on('pageerror',e=>console.log('ERR',e.message));
await new Promise(resolve=>web.listen(0,'127.0.0.1',resolve));
await p.goto('http://127.0.0.1:'+web.address().port+'/index.html',{waitUntil:'domcontentloaded'});
await p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});
await p.waitForFunction(()=>navigator.serviceWorker.controller);
await p.context().setOffline(true);
await p.reload({waitUntil:'domcontentloaded'});
const assert=require('node:assert/strict');
p.setDefaultTimeout(4000);
const click=sel=>p.locator(sel).first().click();
const report=await p.evaluate(async()=>{
 const a=kidsAudio;
 await a._indexReady;
 a.stopAll();
 await a.ctx.resume();
 a.getViVoice=()=>null;
 a.teacher=null;
 const usable=spellLab.BANK.filter(w=>phonicsUtil.spellParts(w.text).every(part=>a.resolveClipUrl(part)));
 const paths=new Set(usable.flatMap(w=>phonicsUtil.spellParts(w.text).map(part=>a.resolveClipUrl(part))));
 const failed=[];
 for(const url of paths){
   if(!await caches.match(url))failed.push(url);
   else await a.loadRecording(url);
 }
 window.heard=[];
 const play=a.recordings.bind(a);
 a.recordings=async(...args)=>{
   const row={texts:args[0].map(part=>part.text),gap:args[1]};
   heard.push(row);
   row.status=await play(...args);
   return row.status;
 };
 a.narrate=async()=>{heard.push({status:'unexpected synthesis'});return 'failed'};
 return {usable:usable.length,paths:paths.size,failed};
});
console.log(report);
assert.ok(report.usable>32);
assert.deepEqual(report.failed,[]);
await click('[data-tab=tv]');
await click('[data-activity=spell]');
await p.waitForFunction(()=>heard.some(x=>x.status==='ok'),null,{timeout:12000});
const w=await p.evaluate(()=>spellLab.st.lastWord);
const option=async(cls,t)=>p.locator('#spArea .sp-tile.'+cls).filter({hasText:new RegExp('^'+t+'$')}).first().click();
await option('onset',w.a.onset);
await option('rhyme',w.a.rhyme);
await p.locator('#spArea .sp-tile.tone').filter({hasText:w.a.tone.mark?w.a.tone.name:'ngang'}).first().click({timeout:12000});
await p.waitForSelector('.sp-beat.reading',{timeout:6500});
await p.screenshot({path:'../beats35.png'});
await p.waitForFunction(()=>spellLab.st.lastWord.text!==window.oldWord&&spellLab.st.solved===false,null,{timeout:18000});
await p.evaluate(()=>spellLab.selectMode('listen'));
await p.waitForFunction(()=>heard.at(-1)?.status==='ok',null,{timeout:17000});
const trace=await p.evaluate(()=>heard);
console.log(JSON.stringify(trace));
assert.ok(trace.every(row=>row.status==='ok'||row.status==='cancel'));
assert.equal(trace.at(-1).gap,430);
assert.ok(trace.at(-1).texts.length>=3);
for(const mode of ['letters','analyze']){
 await p.evaluate(m=>spellLab.selectMode(m),mode);
 await p.waitForFunction(()=>heard.at(-1)?.status==='ok',null,{timeout:10000});
}
}finally{web.close();await browser.close()}
})();
