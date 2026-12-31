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
const p=await browser.newPage({hasTouch:true,viewport:{width:1180,height:760}});
p.on('pageerror',e=>console.log('ERR',e.message));
await new Promise(resolve=>web.listen(0,'127.0.0.1',resolve));
await p.goto('http://127.0.0.1:'+web.address().port+'/index.html',{waitUntil:'domcontentloaded'});
await p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});
await p.waitForFunction(()=>navigator.serviceWorker.controller);
await p.context().setOffline(true);
await p.reload({waitUntil:'domcontentloaded'});
const assert=require('node:assert/strict');
p.setDefaultTimeout(6000);
const click=sel=>p.locator(sel).first().click();
const cdp=await p.context().newCDPSession(p);
async function drag(hand,tick){
 const face=await p.locator('.game-section.active .adjust').boundingBox();
 const grip=await p.locator('.game-section.active .dial-hand.'+hand+' circle').boundingBox();
 const angle=tick*Math.PI/6;
 const point={x:face.x+face.width*(.5+Math.sin(angle)*.31),y:face.y+face.height*(.5-Math.cos(angle)*.31)};
 const touch=(type,touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 await touch('touchStart',[{x:grip.x+grip.width/2,y:grip.y+grip.height/2}]);
 await touch('touchMove',[point]);
 await touch('touchEnd',[]);
 const actual=await p.locator('.game-section.active .dial-hand.'+hand).getAttribute('aria-valuenow');
 assert.equal(+actual,hand==='hour'?tick:tick*5);
}
const offline=await p.evaluate(async()=>{
 const a=kidsAudio;
 await a._indexReady;
 await a.ctx.resume();
 a.stopAll();
 const words=['giờ',...Array.from({length:12},(_,i)=>String(i+1)),...Array.from({length:11},(_,i)=>String((i+1)*5))];
 await Promise.all(words.map(s=>a.loadRecording(a.resolveClipUrl(s))));
 let status;
 const recorded=a.recordings.bind(a);
 a.recordings=async(...args)=>status=await recorded(...args);
 a.teacher=null;a.getViVoice=()=>null;
 await a.speakSequence(['tám giờ ba mươi phút'],{recordedWords:['8','giờ','30'],gap:70});
 window.said=[];
 a.speakSequence=async parts=>{said.push(parts.join(' '));return true};
 return status;
});
assert.equal(offline,'ok');
assert.equal(await p.locator('.ls-node .lesson-art').count(),21);
assert.equal(await p.locator('.ls-node[data-world]').count(),0);
await p.evaluate(()=>document.querySelectorAll('.ls-path').forEach(n=>n.scrollLeft=n.scrollWidth));
await p.waitForTimeout(400);
await p.screenshot({path:'../tail34.png'});
await click('[data-lesson=clockSet]');
await click('.lesson-chapters .current');
await p.screenshot({path:'../drag34.png'});
await click('.time-listen');await click('#lsReplay');
const prompts=await p.evaluate(()=>said.slice(-3));
assert.deepEqual(prompts,Array(3).fill('Con chỉnh đồng hồ đến tám giờ ba mươi phút nhé!'));
await drag('hour',8);
await click('.time-check');
assert.match(await p.locator('.time-message').textContent(),/kim phút/);
assert.equal(await p.evaluate(()=>lessons.player.idx),0);
await drag('minute',6);
assert.equal(await p.locator('.dial-hand.hour').getAttribute('transform'),'rotate(255 100 100)');
await click('.time-check');
await p.waitForFunction(()=>lessons.player.idx===1);
await p.setViewportSize({width:844,height:390});
async function compact(){
 const bounds=await p.locator('.time-workshop:visible').evaluate(w=>{
   const parent=w.parentElement.getBoundingClientRect();
   return [...w.querySelectorAll('button,svg')].every(n=>{
     const r=n.getBoundingClientRect();
     return r.bottom<=parent.bottom+1&&r.top>=parent.top-1;
   });
 });
 assert.ok(bounds,'Both hands and all controls must be visible');
}
await p.screenshot({path:'../small34.png'});
await compact();
await p.setViewportSize({width:1180,height:760});
for(let i=1;i<5;i++){
 const [h,m]=await p.evaluate(()=>lessons.player.exercises[lessons.player.idx].h.split(':').map(Number));
 await drag('minute',m/5);
 await drag('hour',h);
 await click('.time-check');
 await p.waitForFunction(idx=>lessons.player.idx>idx,i);
}
await p.waitForSelector('.voyage-screen');
await click('.voyage-skip');
assert.equal(await p.evaluate(()=>lessons.getProgress().clockSet.chapters.length),1);
for(const [level,h,m] of [[2,7,45],[3,5,20]]){
 await p.evaluate(l=>{
   lessons.getProgress().clockSet.chapters=Array(l-1).fill(3);
   lessons.startLesson(lessons.lessonById('clockSet'),l);
 },level);
 await drag('minute',m/5);await drag('hour',h);await click('.time-check');
 await p.waitForFunction(()=>lessons.player.idx===1);
}
await click('[data-tab=math]');
await p.evaluate(()=>{
 mathLab.progress['book:Đồng hồ']={1:{step:1,round:0,seed:1}};
 mathLab.selectMode('clock');
});
await click('#mtArea .lesson-chapters button');
await p.waitForSelector('#mtArea .adjust');
await p.screenshot({path:'../math34.png'});
await p.setViewportSize({width:844,height:390});
await p.screenshot({path:'../mini34.png'});
await compact();
const next=await p.evaluate(()=>mathLab.st.prompt[0]);
const hr=await p.evaluate(()=>Array.from({length:12},(_,i)=>i+1).find(n=>mathLab.st.prompt[0].includes('đến '+mathLab.clockWords(n)+' nhé')));
assert.ok(hr,next);
await drag('hour',hr);
await drag('minute',0);
await click('#mtArea .time-check');
assert.equal(await p.evaluate(()=>mathLab.progress['book:Đồng hồ'][1].step),2);
console.log('OK',offline,prompts[0]);
}finally{web.close();await browser.close()}
})();
