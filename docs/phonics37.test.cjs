const {chromium}=require('playwright');
const http=require('node:http'),path=require('node:path');

const web=http.createServer((req,res)=>{
const url=decodeURIComponent(req.url.split('?')[0]);
const file=path.resolve('.'+(url==='/'?'/index.html':url));
if(!file.startsWith(process.cwd()+path.sep)||!require('fs').existsSync(file)){res.writeHead(404).end();return}
res.setHeader('Content-Type',({'.js':'application/javascript','.wav':'audio/wav','.mp3':'audio/mpeg','.html':'text/html','.css':'text/css','.json':'application/json'})[path.extname(file)]||'application/octet-stream');
require('fs').createReadStream(file).pipe(res);
});
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--allow-file-access-from-files']});
try{
const p=await browser.newPage({viewport:{width:1180,height:760}});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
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
 const a=kidsAudio,D=PHONICS_DATA,P=phonicsUtil,L=LESSONS_DATA;
 await a._indexReady;
 a.stopAll();
 await a.ctx.resume();
 a.teacher=null;
 a.getViVoice=()=>null;
 const failed=[],urls=new Set();
 const check=part=>{
   const url=a.resolveClipUrl(part,true);
   if(!url)failed.push(part);
   else urls.add(url);
 };
 const letters=Object.values(D.alphabet).flat();
 for(const item of letters){
   check(P.phonemePart(item,false));check(P.phonemePart(item,true));check(item.word);
   if(!D.alphabet.vowel.includes(item))item.word.split(' ').flatMap(P.spellParts).forEach(check);
 }
 const rhymes=L.rhymes.map(r=>r.rhyme);
 for(const r of rhymes)check({text:r,clip:'van-'+P.slug(r)});
 for(const word of new Set([...Object.keys(D.words),...spellLab.BANK.map(w=>w.text)])){
   P.spellParts(word).forEach(check);
   check(blendLab.lookup(word).say);
 }
 D.tones.slice(1).map(P.tonePart).forEach(check);
 const built=new Set();
 let table=0;
 for(const c of D.blendConsonants){
   for(const r of [...D.blendVowels,...rhymes]){
     if(D.spellingRules.some(rule=>rule.consonant===c&&rule.front===D.frontVowels.includes(r[0])))continue;
     if(r.length===1)table++;
     for(const tone of D.tones){
       const text=P.placeTone(c+r,tone.mark);
       built.add(text);
       check(text);
     }
   }
 }
 for(let i=1;i<=blendLab.POOL.length;i++)check(String(i));
 [...D.spellingRules.map(r=>r.hint),...L.praises,'Con tìm chữ','Đây là','Con xem cô viết chữ',
  'Con tô theo chữ','Con tìm hình có âm','Hình nào có âm đầu là','Đây là tiếng','Con tìm tiếng',
  'Đây là chữ','Con thử lại cùng cô nhé!','Đây là hình gì? Con chọn chữ đúng nhé!',
  'Đây là vần','Con tìm vần','Hình nào có vần','Con chọn vần đúng để ghép thành tiếng',
  'Con ghép tiếng','Con chạm vào một chữ cái cùng cô nhé!','nhé!','rồi!','Thử thách! Con ghép tiếng',
  'Hoan hô! Con ghép đúng tiếng','Đúng rồi! Giờ con chọn dấu thanh để thành tiếng',
  'Chưa đúng dấu rồi! Con nghe lại nhé:','Khay vần!','Khay nguyên âm!','Phụ âm ghép',
  'Ghép tiếng mới cùng cô nào!', 'Con kéo phụ âm và nguyên âm vào cỗ máy nhé!', 'Con ghép tiếng trước, rồi mới chọn dấu nhé!',
  ...Array.from(a.voiceMap.entries()).filter(([,id])=>id.startsWith('pi37_')).map(([t])=>t)
 ].forEach(check);
 for(const phrase of ['Con đặt bút ở chấm số 1 và viết theo mũi tên nhé!','Con viết nét số 2 trước nhé!','Con tô tiếp nét số 3 nhé!']){
   abcLab.traceHint(phrase).forEach(check);
 }
 const cached=new Set((await (await caches.open('behocvui-v39')).keys()).map(req=>req.url));
 const paths=new Set();
 for(const url of urls){
   const path=url.split('#')[0];
   if(!cached.has(new URL(path,location.href).href))failed.push(path);
   paths.add(path);
   try{
     const {buf,start,end,gain}=await a.loadRecording(url);
     if(!Number.isFinite(gain)||end-start<.1||end>buf.duration)failed.push(url);
   }catch(e){failed.push([url,e.message])}
 }
 window.heard=[];
 const play=a.recordings.bind(a);
 a.recordings=async(...args)=>{
   const row={texts:args[0].map(x=>x.text),gap:args[1]};
   heard.push(row);
   row.status=await play(...args);
   return row.status;
 };
 a.narrate=async()=>{throw new Error('unexpected synthesis')};
 return {offline:!navigator.onLine,letters:letters.length,table,rhymes:rhymes.length,forms:built.size,
   merged:[...urls].filter(u=>u.includes('#')).length,cached:paths.size,failed};
});
console.log(report);
assert.equal(report.offline,true);
assert.equal(report.letters,40);
assert.equal(report.table,189);
assert.equal(report.rhymes,18);
assert.equal(report.forms,3402);
assert.deepEqual(report.failed,[]);
const listen=async(act)=>{
 const count=await p.evaluate(()=>heard.length);
 await act();
 await p.waitForFunction(n=>heard.length>n&&heard.at(-1).status, count, {timeout:14000});
 const last=await p.evaluate(()=>heard.at(-1));
 assert.equal(last.status,'ok',JSON.stringify(last));
 assert.equal(last.gap,430);
 return last.texts;
};
await click('[data-tab=tv]');
await listen(()=>click('[data-activity=board]'));
// Đọc chữ trước, sau đó mới đọc từ minh họa.
assert.deepEqual(await listen(()=>click('#abcGrid .abc-tile')),['a','áo']);
await listen(()=>click('.abc-group-btn[data-group=digraph]'));
assert.deepEqual(await listen(()=>click('#abcGrid .abc-tile')),['chờ','chó']);
assert.deepEqual(await listen(()=>click('#btnAbcReplay')),['chờ','chó']);
for(const m of ['cases','order','find','trace'])await listen(()=>p.evaluate(k=>abcLab.selectMode(k),m));
await listen(()=>p.evaluate(()=>{showPanel('blend','tv');blendLab.enter()}));
await listen(()=>click('#blendConsonants [data-letter=l]'));
assert.deepEqual(await listen(()=>click('#blendVowels [data-letter=u]')),['lờ','u','lu']);
assert.deepEqual(await listen(()=>click('#toneBar [data-tone=sac]')),['lờ','u','lu','sắc','lú']);
await listen(()=>p.evaluate(()=>blendLab.selectMode('challenge',{target:blendLab.POOL.find(w=>w.text==='mèo')})));
assert.deepEqual(await listen(()=>click('#blChallenge .bl-ch-btn')),['mờ','eo','meo','huyền','mèo']);
await listen(()=>p.evaluate(()=>blendLab.selectMode('table')));
await listen(()=>click('#blTable .bl-head-v'));
await listen(()=>click('#blTable .bl-syl.bad'));
await p.evaluate(()=>{kidsAudio.teacher={lang:'vi-VN',localService:true}});
const bi=await listen(async()=>{
 await p.locator('#blTable .bl-syl').filter({hasText:/^bi$/}).click();
 await p.waitForSelector('#blTableStatus .sp-beat.reading');
 await p.screenshot({path:'../blending37.png'});
});
assert.deepEqual(bi,['bờ','i','bi']);
assert.equal(await p.locator('#blTableStatus .sp-beat.reading').count(),0);
await listen(()=>p.evaluate(()=>{phonics.markFound('mèo');blendLab.selectMode('book')}));
await listen(()=>click('#blBook .bl-sticker.got'));
for(const id of ['tv1','tv2','tv3','tv6','tv9','tv10']){
 await listen(()=>p.evaluate(id=>{showPanel('lessons','tv');lessons.startLesson(lessons.lessonById(id),1)},id));
}
console.log('OK alphabet, replay, machine, tones, table, hints, collection and chapters');
assert.deepEqual(errors,[]);
}finally{web.close();await browser.close()}
})();
