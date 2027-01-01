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
await p.evaluate(async()=>{
 const a=kidsAudio;await a._indexReady;
 await a.ctx.resume();a.teacher=null;a.getViVoice=()=>null;
 window.unexpected=[];a.narrate=async parts=>{unexpected.push(parts.map(t=>t.text));return 'failed'};
 wallet.addKeys(5);goToTab('games');
 const interval=window.setInterval;
 window.setInterval=(fn,ms,...args)=>{
   if(ms===250)window.tickGame=fn;
   return interval(fn,ms,...args);
 };
});
const shot=name=>p.screenshot({path:'../'+name+'40.png'});
const score=async sel=>Number((await p.locator(sel+' .mg-score').innerText()).match(/\d+/)[0]);
const center=async item=>{const b=await item.boundingBox();return [b.x+b.width/2,b.y+b.height/2]};
assert.equal(await p.locator('.quest-spark').count(),0);
assert.equal(await p.locator('.mg-card').count(),13);
await click('.rb-card');
for(let i=0;i<5;i++){
 const [width,height]=[[960,540],[740,360],[1180,760]][i%3];
 await p.setViewportSize({width,height});
 await p.waitForTimeout(200);
 // Tự giải bản đồ đang hiển thị, kể cả khi cần quay lại qua ngõ cụt.
 const plan=await p.evaluate(()=>{
   const cells=Array.from(document.querySelectorAll('.rb-cell'));
   const start=cells.findIndex(c=>c.classList.contains('start'));
   const finish=cells.findIndex(c=>c.classList.contains('chest'));
   const keys=cells.map((c,i)=>c.classList.contains('key')?i:-1).filter(i=>i>=0);
   const w=Number(document.querySelector('.rb-map').style.getPropertyValue('--cols'));
   const queue=[{at:start,path:[start],moves:[],need:keys}],seen=new Set();
   while(queue.length){
     const plan=queue.shift();
     const {at,path,moves,need}=plan;
     if(at===finish&&!need.length)return plan;
     const state=at+'~'+need.join('.');
     if(seen.has(state))continue;
     seen.add(state);
     for(const [dir,step] of [1,w,-1,-w].entries()){
       const next=at+step;
       if(!cells[next]||cells[next].classList.contains('wall')||Math.abs(next%w-at%w)>1)continue;
       queue.push({at:next,path:[...path,next],moves:[...moves,dir],need:need.filter(n=>n!==next)});
     }
   }
 });
 assert.ok(plan&&plan.moves.length<=await p.locator('.rb-steps span').count());
 console.log('robot',i+1,plan.moves.length);
 const cells=p.locator('.rb-cell');
 if(i===4)await p.waitForFunction(()=>document.querySelectorAll('.rb-cell.key.coach-target').length===2);
 const arrow=dir=>p.locator('.rb-arrows button[data-dir="'+dir+'"]');
 if(i===0){
    await click('.rb-help');
    assert.match(await p.locator('.rb-tip').innerText(),/Gợi ý/);
    await arrow(plan.moves[0]).dragTo(p.locator('.rb-steps'));
    assert.equal(await p.locator('.rb-steps span:not(:empty)').count(),1);
    await click('.rb-undo');
    assert.equal(await p.locator('.rb-steps span:not(:empty)').count(),0);
    await arrow(plan.moves[0]).click();
    await click('.rb-run');
    await p.waitForFunction(()=>!document.querySelector('.rb-map.running'));
    await p.waitForSelector('.rb-cell.key.coach-target,.rb-cell.chest.coach-target');
    assert.equal(await score('.rb-play'),0);
    await click('.rb-reset');
 }
 if(i===1)for(const m of plan.moves)await arrow(m).click();
 else{
    await p.mouse.move(...await center(cells.nth(plan.path[0])));
    await p.mouse.down();
    for(const n of plan.path.slice(1))await p.mouse.move(...await center(cells.nth(n)),{steps:5});
    await p.mouse.up();
 }
 assert.equal(await p.locator('.rb-steps span:not(:empty)').count(),plan.moves.length);
 await p.waitForSelector('.rb-run.coach-target');
 await click('.rb-help');await p.waitForTimeout(170);
 if(i===0||i===4)await shot('path'+i);
 await click('.rb-run');
 if(i===2){
    await p.evaluate(()=>goToTab('lessons'));
    await p.waitForTimeout(600);
    await p.evaluate(()=>goToTab('games'));
 }
 await p.waitForFunction(n=>document.querySelector('.rb-play .mg-score').textContent.includes(n),i+1,{timeout:8000});
 if(i===0)await shot('treasure');
 await p.waitForFunction(()=>!document.querySelector('.rb-map.running'));
}
await p.evaluate(()=>{
 const now=performance.now();
 try{let t=now;performance.now=()=>t;for(let i=0;i<122;i++){t+=1000;tickGame()}}
 finally{delete performance.now}
});
await p.waitForSelector('#mgLobby:not(.is-hidden)',{timeout:7000});
assert.match(await p.locator('.rb-card .mg-card-best').innerText(),/5/);
await p.setViewportSize({width:1180,height:760});await click('.mx-card.mx-rally');
const formula=async()=>p.locator('.mx-formula').innerText().then(s=>s.replace(/\s+/g,''));
const sum=async()=> (await formula()).match(/\d+/g).map(Number).reduce((a,b)=>a+b);
const value=await sum();
await click('.rx-mode');
await click('.rx-go');
assert.equal(await score('.math-games'),0);
const pads=p.locator('.rx-paper canvas');
for(const [i,digit] of [...String(value)].entries()){
 const b=await pads.nth(i).boundingBox();
 const lines=await p.evaluate(n=>piInk.guide(n),Number(digit));
 for(const line of lines){
   for(const [k,[x,y]] of line.entries()){
     await p.mouse.move(b.x+(.12+.08*x)*b.width,b.y+(.12+.08*y)*b.height,{steps:k?6:1});
     if(k===0)await p.mouse.down();
   }
   await p.mouse.up();
 }
}
await shot('ink');
await click('.rx-go');
assert.equal(await score('.math-games'),1);
await p.waitForTimeout(1300);
await click('.rx-mode');
const target=await sum();
const gauge=p.locator('.rx-shift input');
const b=await gauge.boundingBox();
await p.mouse.move(b.x+21,b.y+b.height/2);await p.mouse.down();
await p.mouse.move(b.x+21+(b.width-42)*(target-10)/20,b.y+b.height/2,{steps:12});
await p.mouse.up();assert.equal(Number(await gauge.inputValue()),target);
await click('.rx-go');assert.equal(await score('.math-games'),2);
await p.waitForTimeout(1300);
await click('.mx-home');await click('#mgResultLobby');
assert.deepEqual(errors,[]);assert.deepEqual(await p.evaluate(()=>unexpected),[]);
console.log('OK robot, path trace, drag, run, undo, scoring, ink and gear');
}finally{web.close();await browser.close()}
})();
