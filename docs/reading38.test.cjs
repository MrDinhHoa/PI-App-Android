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
 const a=kidsAudio,L=LESSONS_DATA,P=phonicsUtil;
 await a._indexReady;
 a.stopAll();await a.ctx.resume();a.teacher=null;a.getViVoice=()=>null;
 const parts=[...L.praises,...L.lessons.filter(l=>['tv4','tv5','tv11'].includes(l.id)).map(l=>l.intro),
 'Con đọc từ này rồi chọn hình đúng nhé!', 'Chưa đúng rồi, con chạm vào chữ để nghe cô đánh vần nhé!',
 'Giờ con chạm từng chữ từ trái sang phải nhé!', 'Con đọc lần lượt từ bên trái sang nhé!',
 'Chưa đúng rồi, con đọc lại câu và chọn hình nhé!', 'Câu này nói về hình nào? Con chọn nhé!',
 'Chưa đúng rồi, con thử lại cùng cô nhé!', 'Con giỏi quá!',
 ...['một','hai','ba'].map(n=>'Hoàn thành bài học rồi! Cô tặng con '+n+' ngôi sao và một chìa khóa!'),
 ...L.words.flatMap(w=>[w.text,w.sound,...w.text.split(' ').flatMap(P.spellParts)]),
 ...L.sentences.flatMap(s=>[s.text,...s.text.split(' ')]),
 ...L.stories.flatMap(s=>[...s.sentences,s.question,...s.options.map(o=>o.text)])];
 const fails=[],urls=new Set();
 for(const part of parts){
  const url=a.resolveClipUrl(part,true);
  if(!url)fails.push(part);
  else urls.add(url);
 }
 for(const url of urls){
  try{
   if(!await caches.match(url.split('#')[0]))fails.push('cache '+url);
   const {buf,start,end}=await a.loadRecording(url);
   if(end-start<.08||end>buf.duration)fails.push(url);
  }catch(e){fails.push([url,e.message])}
 }
 for(const s of L.sentences){
   const {cueMs:c,text}=s;
   const {start,end}=await a.loadRecording(a.resolveClipUrl(text,true));
   if(c.length!==text.split(' ').length||c.some((ms,i)=>ms<0||(i>0&&ms<=c[i-1])||ms>=(end-start)*1000))fails.push(text);
 }
 a.narrate=async()=>{throw new Error('unexpected synthesis')};
 const play=a.recordings.bind(a);window.heard=[];
 a.recordings=async(...args)=>{
   const row={texts:args[0].map(x=>x.text)};heard.push(row);
   row.status=await play(...args);
   return row.status;
 };
 return {words:L.words.length,sentences:L.sentences.length,stories:L.stories.length,urls:urls.size,fails};
});
console.log(report);
assert.deepEqual(report.fails,[]);
const start=id=>p.evaluate(id=>lessons.startLesson(lessons.lessonById(id),1),id);
await start('tv5');
await p.waitForSelector('.ls-sent-word.karaoke-on');
const sentence=await p.evaluate(()=>lessons.player.exercises[0].target.text);
await p.waitForSelector('.ls-sent-word.next',{timeout:9000});
assert.equal(await p.evaluate(t=>heard.some(r=>r.status==='ok'&&r.texts.length===1&&r.texts[0]===t),sentence),true);
for(const w of await p.locator('.ls-sent-word').all())await w.click();
await p.waitForSelector('.ls-sentence + .ls-choices:not(.ls-hidden-row)');
await start('tv4');
await click('.ls-syl');
await p.waitForSelector('.ls-syl.speaking');
await p.waitForSelector('.ls-syl.speaking',{state:'hidden',timeout:9000});
await start('tv11');
await p.waitForSelector('.ls-story-line.karaoke-on');
await p.locator('.ls-story-line').nth(1).click();
await p.locator('.ls-story-line.karaoke-on').waitFor();
assert.equal(await p.locator('.ls-story-q').isVisible(),false);
await p.waitForSelector('.ls-story-q',{timeout:25000});
await click('.ls-story-line');
await p.waitForSelector('.ls-story-line.karaoke-on');
await click('.ls-story-q');
assert.equal(await p.locator('.ls-story-line.karaoke-on').count(),0);
await p.waitForFunction(()=>heard.at(-1)?.status==='ok',null,{timeout:8000});
assert.deepEqual(await p.evaluate(()=>heard.filter(r=>r.status&&!['ok','cancel'].includes(r.status))),[]);
assert.deepEqual(errors,[]);
console.log('offline reading, spelling, highlights and story replay ok');
}finally{web.close();await browser.close()}
})();
