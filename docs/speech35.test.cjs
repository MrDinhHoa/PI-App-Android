const {chromium}=require('playwright');
const http=require('node:http'),path=require('node:path');
let attempts=0;
const web=http.createServer((req,res)=>{
const url=decodeURIComponent(req.url.split('?')[0]);
// Mô phỏng một lần đứt mạng khi lưu vần mới.
if(url==='/audio/phonemes/van-aau.mp3'&&++attempts===1){res.writeHead(503).end();return}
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
 const P=phonicsUtil;
 const paths=new Set(),failed=[];
 const requireClip=part=>{
   const url=a.resolveClipUrl(part);
   if(url)paths.add(url);
   else failed.push(part);
 };
 for(const w of spellLab.BANK){
   P.spellParts(w.text).forEach(requireClip);
   for(const letter of [w.a.onset,...w.a.rhyme])requireClip(P.phonemePart(P.findLetter(letter),false));
 }
 ['Tiếng','bắt đầu bằng âm gì?','có vần gì?','có dấu gì?','Con xếp chữ theo thứ tự nhé!',
  'Con nghe cô đánh vần nhé!','Chưa đúng rồi, con thử lại cùng cô nhé!',
  'gờ','ngờ','gi','i dài','quy','cờ'].forEach(requireClip);
 for(const url of paths){
   if(!await caches.match(url))failed.push(url);
   else {
     const {start,end}=await a.loadRecording(url);
     if(end-start<.12)failed.push(url);
   }
 }
 // Phát đủ từng chuỗi qua Web Audio, tăng tốc riêng trong vòng kiểm thử toàn kho.
 const createSource=a.ctx.createBufferSource.bind(a.ctx);
 let played=0;
 a.ctx.createBufferSource=()=>{
   const source=createSource();
   source.playbackRate.value=16;
   return source;
 };
 try{
   for(const w of spellLab.BANK){
     const parts=P.spellParts(w.text).map(part=>typeof part==='string'?{text:part}:part);
     if(await a.recordings(parts,430,null,a.seqToken)==='ok')played++;
     else failed.push(w.text);
   }
 }finally{delete a.ctx.createBufferSource}
 window.heard=[];
 const play=a.recordings.bind(a);
 a.recordings=async(...args)=>{
   const row={texts:args[0].map(part=>part.text),gap:args[1]};
   heard.push(row);
   row.status=await play(...args);
   return row.status;
 };
 a.narrate=async()=>{heard.push({status:'unexpected synthesis'});return 'failed'};
 return {offline:!navigator.onLine,total:spellLab.BANK.length,played,paths:paths.size,failed};
});
console.log(report);
assert.ok(attempts>=2);
assert.equal(report.offline,true);
assert.equal(report.total,71);
assert.equal(report.played,report.total);
assert.deepEqual(report.failed,[]);
await click('[data-tab=tv]');
await click('[data-activity=spell]');
await p.waitForFunction(()=>heard.some(x=>x.status==='ok'),null,{timeout:12000});
const w=await p.evaluate(()=>{
 window.oldWord=spellLab.st.lastWord.text;
 return spellLab.st.lastWord;
});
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
assert.equal(trace.at(-1).texts[0],'Con nghe cô đánh vần nhé!');
// The large speaker pulses continuously. Hit the centre, then wait for a fresh playback.
await p.locator('.sp-big-speaker').click({force:true});
await p.waitForFunction(count=>heard.length>count&&heard.at(-1)?.status==='ok',trace.length,{timeout:12000});
assert.deepEqual(await p.evaluate(()=>heard.at(-1).texts),trace.at(-1).texts.slice(1));
// Khi máy có giọng Việt, lời cô trong bài vẫn phải dùng bản thu.
await p.evaluate(()=>{kidsAudio.teacher={name:'Test',lang:'vi-VN',localService:true}});
for(const mode of ['letters','analyze']){
 const before=await p.evaluate(()=>heard.length);
 await p.evaluate(m=>spellLab.selectMode(m),mode);
 await p.waitForFunction(n=>heard.length>n&&heard.at(-1)?.status==='ok',before,{timeout:10000});
}
assert.ok(await p.evaluate(()=>heard.every(row=>row.status==='ok'||row.status==='cancel')));
// Sau khi nạp lại khi tắt mạng, kiểm tra một lượt trọn kho và tùy chọn đọc theo sách.
await p.evaluate(()=>{
 const settings={reading:{k:'cờ',q:'quy',gh:'gờ',ngh:'ngờ',gi:'gi',y:'i dài'}};
 localStorage.setItem('beHocVui.parent.v1',JSON.stringify({settings}));
});
await p.reload({waitUntil:'domcontentloaded'});
const book=await p.evaluate(async()=>{
 await kidsAudio._indexReady;
 const P=phonicsUtil,words=[],missing=[];
 for(const w of spellLab.BANK){
   const letters=[w.a.onset,...w.a.rhyme].map(l=>P.phonemePart(P.findLetter(l),false));
   for(const part of [...P.spellParts(w.text),...letters]){
     const url=kidsAudio.resolveClipUrl(part);
     if(!url||!await caches.match(url))missing.push(part);
   }
   spellLab.selectMode('listen');
   words.push(spellLab.st.lastWord.text);
 }
 return {distinct:new Set(words).size,missing,reading:P.findLetter('k').sound};
});
console.log(book);
assert.deepEqual(book,{distinct:71,missing:[],reading:'cờ'});
}finally{web.close();await browser.close()}
})();
