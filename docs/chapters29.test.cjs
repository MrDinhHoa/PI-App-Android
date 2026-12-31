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
await p.evaluate(()=>{kidsAudio.speakSequence=async()=>true;kidsAudio.speak=async()=>true});
const click=sel=>p.locator(sel).first().click();
const count=sel=>p.locator(sel).count();
assert.equal(await count('.ls-node.locked'),0);
assert.equal(await count('.ls-node'),21);
await click('.ls-track-toan .ls-node');
assert.equal(await count('.lesson-chapters button'),6);
assert.equal(await count('.lesson-chapters button:enabled'),1);
await p.screenshot({path:'../locked30.png'});
await p.locator('.lesson-chapters button').nth(2).evaluate(b=>b.click());
assert.equal(await count('.cube-stage'),0);
await click('.lesson-chapters button');
const seen=[];
for(let i=0;i<5;i++){
 const ex=await p.evaluate(()=>lessons.player.exercises[lessons.player.idx]);
 assert.equal(ex.type,'blocks');
 seen.push(ex.a+ex.b);
 assert.equal(await count('.cube-unit'),ex.a+ex.b);
 if(i===0)await p.screenshot({path:'../blocks29.png'});
 await click('.cube-actions button');
 assert.equal(await count('.cube-friend'),1);
 await p.locator('.ls-num').filter({hasText:new RegExp('^'+ex.answer+'$')}).first().click();
 await p.waitForTimeout(710);
}
assert.equal(new Set(seen).size,5);
await p.waitForSelector('.pi-boat.sailing');
await p.waitForTimeout(910);
await p.screenshot({path:'../boat32.png'});
await p.waitForSelector('.voyage-map .arrived.current');
assert.equal(await count('.voyage-token'),4);
await p.waitForTimeout(750);
await p.screenshot({path:'../reward32.png'});
await p.waitForSelector('.voyage-skip',{state:'detached',timeout:6500});
assert.equal(await count('.lesson-chapters button:enabled'),2);
assert.equal(await p.evaluate(()=>wallet.keys),1);
for(const [level,replay] of [[6,false],[3,true]]){
 await p.evaluate(([n,r])=>voyage.finish(document.body,n,2,false,r),[level,replay]);
 assert.equal(await count('.open-lock'),0);
 assert.equal(await count('.voyage-token'),2);
 await click('.voyage-skip');
}
console.log(await p.evaluate(()=>[lessons.getProgress().blocks,wallet.keys,wallet.stars]));
await p.evaluate(()=>lessons.chooseChapter(lessons.lessonById('blocks')));
assert.equal(await count('.lesson-chapters button:enabled'),2);
await p.screenshot({path:'../map32.png'});
await p.locator('.lesson-chapters button').nth(1).click();
await click('.cube-actions button');
assert.equal(await count('.cube-friend.removed'),1);
await p.screenshot({path:'../subtract29.png'});
assert.deepEqual(await p.evaluate(()=>{
const result=[];
for(const l of LESSONS_DATA.lessons){
 lessons.getProgress()[l.id]={stars:3,chapters:[3,3,3,3,3,3]};
 for(let i=1;i<=6;i++){
  lessons.startLesson(l,i);
  const exercises=lessons.player.exercises;
  if(exercises.length!==5||exercises.some(e=>e.type==='countTap'))result.push([l.id,i,exercises.length]);
 }
}
return result;
}),[]);
await click('[data-tab=math]');
await click('[data-activity="Tập tô"]');
assert.equal(await count('#mtArea .pi-group button'),6);
assert.equal(await count('#mtArea .pi-group button:enabled'),1);
for(const m of await p.evaluate(()=>Object.keys(mathLab.MODES).filter(k=>!['practice','blocks'].includes(k)))){
 await p.evaluate(k=>mathLab.selectMode(k),m);
 assert.equal(await count('#mtArea .pi-group button'),6);
assert.equal(await count('#mtArea .pi-group button:enabled'),1);
 await click('#mtArea .pi-group button');
 console.log(m,await p.locator('.pi-chapter strong').textContent());
}
}finally{web.close();await browser.close()}
})();
