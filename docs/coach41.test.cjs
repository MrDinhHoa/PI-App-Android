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
const clips=await p.evaluate(async()=>{
 const a=kidsAudio;
 await a._indexReady;
 a.stopAll();await a.ctx.resume();
 a.teacher=null;a.getViVoice=()=>null;
 const cache=await caches.open('behocvui-v41');
 const urls=Array.from(a.voiceMap.entries()).filter(([,id])=>id.startsWith('pi41_'));
 for(const [text,id] of urls){
   const url=a.resolveClipUrl(text);
   if(!await cache.match(url))throw Error('Not cached '+id);
   const {start,end}=await a.loadRecording(url);
   if(end-start<.9||end-start>6)throw Error('Duration '+id);
 }
 window.lines=[];window.fallback=[];
 a.narrate=async parts=>{fallback.push(parts.map(t=>t.text));return 'failed'};
 const play=a.recordings.bind(a);
 a.recordings=async(...args)=>{
   const line={ids:args[0].map(t=>a.voiceMap.get(a.normalizeText(t.text))),text:args[0].map(t=>t.text)};
   lines.push(line);
   line.status=await play(...args);
   return line.status;
 };
 wallet.addKeys(4);goToTab('games');
 return urls.length;
});
assert.equal(clips,22);
const bar='.mg-play:not(.is-hidden) .coach-replay';
const shot=name=>p.screenshot({path:'../'+name+'41.png'});
const cue=sel=>p.waitForSelector(sel+'.coach-target',{timeout:5500});
const last=()=>p.evaluate(()=>lines.at(-1));
const expected=nums=>nums.map(n=>'pi41_'+String(n).padStart(2,'0'));
const check=async nums=>assert.deepEqual((await last()).ids,expected(nums));
for(const [which,ids,targets] of [
 ['robot',[0,1,2,3],['.rb-cell.start','.rb-cell.key','.rb-cell.chest','.rb-run']],
 ['rally',[10,11,12],['.rx-car.mx-red','.rx-shift input','.rx-go']],
 ['goal',[14,15,16],['.mx-formula','.mx-ball','.mx-net .mx-choice']],
 ['gelato',[17,18],['.mx-wafer','.mx-formula']]]){
 const robot=which==='robot';
 const root=robot?'.rb-play':'.math-games';
 await p.setViewportSize({width:960,height:540});
 await click(robot?'.rb-card':'.mx-card.mx-'+which);
 for(const [i,sel] of targets.entries()){
   await cue(sel);
   if(robot&&i<2)assert.ok(await p.locator('.rb-finger').isVisible());
   if(robot&&i===1){
     // Tua bàn tay đến cuối bước mẫu, kiểm tra ô kề không có vật cản.
     const demo=await p.locator('.rb-finger').evaluate(el=>{
       const move=el.getAnimations()[0];
       move.currentTime=1050;
       const x=el.offsetLeft,y=el.offsetTop;
       const cells=Array.from(document.querySelectorAll('.rb-cell'));
       const from=cells.findIndex(c=>c.classList.contains('start'));
       const to=cells.findIndex(c=>x>=c.offsetLeft&&x<=c.offsetLeft+c.offsetWidth&&y>=c.offsetTop&&y<=c.offsetTop+c.offsetHeight);
       const w=Number(document.querySelector('.rb-map').style.getPropertyValue('--cols'));
       return to>=0&&!cells[to].classList.contains('wall')&&[1,w].includes(Math.abs(to-from));
     });
     assert.ok(demo);
   }
   await check(ids);
   assert.equal(await p.locator(root+' .mg-timer-fill').evaluate(el=>el.style.width),'100%');
   if(i===0||i===1)await shot(which+i);
 }
 await p.waitForFunction(()=>!document.querySelector('.coach-replay.speaking'),null,{timeout:9000});
 if(robot)assert.equal((await last()).status,'ok');
 else {
   await p.waitForFunction(()=>lines.at(-1).status==='ok'&&lines.at(-1).text.some(t=>t==='số mấy'||t==='bằng mấy'),null,{timeout:9000});
 }
 await p.waitForFunction(root=>parseFloat(document.querySelector(root+' .mg-timer-fill').style.width)<100,root);
 await p.setViewportSize({width:740,height:360});
 await click(bar);await cue(targets[0]);await check(robot?[...ids,4]:ids);
 assert.ok(await p.locator(bar+' img').evaluate(el=>el.naturalWidth>0));
 if(robot){
   await click('.rb-help');await cue('.rb-arrows button');
   await click('.rb-arrows button.coach-target');
   await click(bar);await cue(targets[0]);await check([...ids,4]);
   await click('.rb-reset');
   const blocked=await p.evaluate(()=>{
     const w=Number(document.querySelector('.rb-map').style.getPropertyValue('--cols'));
     const cells=Array.from(document.querySelectorAll('.rb-cell'));
     const i=cells.indexOf(document.querySelector('.rb-cell.start'));
     const neighbors=[i%w===w-1?-1:i+1,i+w,i%w?i-1:-1,i-w];
     return neighbors.findIndex(n=>!cells[n]||cells[n].classList.contains('wall'));
   });
   if(blocked!==-1){
     await click('[data-dir="'+blocked+'"]');
     assert.ok(['pi41_06','pi41_21'].includes((await last()).ids[0]));
   }
   await click(bar);await cue(targets[0]);
   await p.evaluate(()=>goToTab('lessons'));
   assert.equal(await p.locator('.coach-target').count(),0);
   await p.evaluate(()=>goToTab('games'));
 }else if(which==='rally'){
   await click('.rx-mode');await cue('.rx-paper canvas');await check([10,13,12]);
   await click('.mx-speak');
   assert.equal(await p.locator('.coach-target').count(),0);
 }else if(which==='gelato'){
   await click('.mx-counter button');await click(bar);await cue('.mx-wafer');await check([17,18,20]);
   await click('.mx-undo');
 }
 await click(robot?'.rb-stop':'.mx-home');
 await click('#mgResultLobby');
 assert.equal(await p.locator('.coach-target,.coach-replay.speaking').count(),0);
 console.log('OK',which);
}
assert.deepEqual(await p.evaluate(()=>lines.filter(l=>l.ids.some(id=>id?.startsWith('pi41_'))&&l.status==='failed')),[]);
assert.deepEqual(await p.evaluate(()=>fallback),[]);
assert.deepEqual(errors,[]);
console.log('OK offline voice, highlights, timer, replay, controls, no system voice');
}finally{web.close();await browser.close()}
})();
