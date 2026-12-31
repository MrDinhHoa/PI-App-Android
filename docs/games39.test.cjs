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
 const a=kidsAudio;
 await a._indexReady;
 a.stopAll();await a.ctx.resume();
 a.getViVoice=()=>null;a.teacher=null;
 a.narrate=parts=>{throw Error('unexpected synthesis '+parts.map(p=>p.text).join(' '))};
 window.lines=[];
 const play=a.recordings.bind(a);
 a.recordings=async(...args)=>{
   const line={parts:args[0].map(x=>x.text)};
   lines.push(line);
   line.status=await play(...args);
   return line.status;
 };
 goToTab('games');
});
const read=()=>p.locator('.mx-formula').innerText().then(t=>t.replace(/\s+/g,''));
const score=()=>p.locator('.math-games .mg-score').innerText().then(s=>Number(s.match(/\d+/)[0]));
const keys=()=>p.evaluate(()=>wallet.keys);
const shot=async name=>p.screenshot({path:'../'+name+'39.png'});
const card=id=>'.mx-card.mx-'+id;
const hit=n=>p.locator('.mx-choice').filter({hasText:new RegExp('^'+n+'$')}).click();
const options=()=>p.locator('.mx-choice').allTextContents().then(ls=>ls.map(Number));
await click(card('rally'));
assert.equal(await keys(),0);
assert.equal(await p.locator('#mgLobby').isVisible(),true);
await p.evaluate(()=>{
  wallet.addKeys(3);
  const interval=window.setInterval;
  window.setInterval=(fn,ms,...args)=>{
    if(ms===250)window.tickGame=fn;
    return interval(fn,ms,...args);
  };
});
const complete=async()=>p.waitForFunction(()=>!document.querySelector('.mx-stage:is(.mx-right,.mx-wrong)'));
function answers(formula,buttons){
 const holes=formula.split('?').length-1;
 const add=sub=>sub.split('+').map(Number).reduce((a,b)=>a+b);
 const valid=nums=>{
   let s=formula;
   for(const n of nums)s=s.replace('?',n);
   const [lhs,rhs]=s.split('=');
   return add(lhs.replace('−','+-'))===Number(rhs);
 };
 const sets=buttons.map(n=>[n]);
 for(let i=1;i<holes;i++)sets.splice(0,sets.length,...sets.flatMap(set=>buttons.filter(n=>n>set.at(-1)).map(n=>[...set,n])));
 return sets.filter(valid);
}
for(const [i,id] of ['rally','goal','gelato'].entries()){
 await click(card(id));
 assert.equal(await keys(),2-i);
 await p.waitForSelector('.mx-choice');
 const first=await read(), choices=await options();
 const good=answers(first,choices);
 assert.ok(good.length>0,first);
 await click('.mx-speak');
 await p.waitForFunction(()=>lines.at(-1)?.status==='ok',null,{timeout:8500});
 for(const [width,height] of [[1180,760],[960,540],[740,360]]){
   await p.setViewportSize({width,height});await p.waitForTimeout(120);
   const misses=await p.evaluate(()=>Array.from(document.querySelectorAll('.mx-choice')).filter(b=>{
     const r=b.getBoundingClientRect();
     return r.height<63.9||r.width<63.9||!b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
   }).map(b=>b.innerText));
   assert.deepEqual(misses,[]);
 }
 const wrong=choices.find(n=>n!==good[0][0]);
 if(id==='gelato'){
   await hit(choices[0]);await click('.mx-undo');
   assert.equal(await read(),first);
   await hit(choices[0]);await hit(choices.slice(1).find(n=>choices[0]+n!==Number(first.split('=')[1])));
 }else await hit(wrong);
 assert.equal(await score(),0);
 if(id==='rally')assert.equal(await p.locator('.mx-red').evaluate(el=>el.style.left),'10%');
 await complete();
 assert.equal(await read(),first);
 await p.evaluate(()=>goToTab('lessons'));
 const time=await p.evaluate(()=>document.querySelector('.math-games .mg-timer-fill').style.width);
 await p.waitForTimeout(550);
 assert.equal(await p.evaluate(()=>document.querySelector('.math-games .mg-timer-fill').style.width),time);
 await p.evaluate(()=>goToTab('games'));
 assert.equal(await read(),first);
 const seen=new Set();
 for(let n=0;n<11;n++){
   const f=await read(), opts=await options(), solutions=answers(f,opts);
   assert.ok(solutions.length>0,f+' / '+opts);
   if(id!=='gelato'){
     assert.ok(solutions.length===1 && solutions[0][0]>10,f);
     assert.ok(!seen.has(f),f);seen.add(f);
   }else{
     assert.equal(solutions[0].length,n<8?2:3);
     assert.ok(Number(f.split('=')[1])>10);
   }
   if(n===0||n===4||n===8)console.log(id,n,f,opts);
   if(n===9)await shot(id+'hard');
   for(const v of solutions.at(-1))await hit(v);
   await p.locator('.mx-choice').first().evaluate(b=>b.click());
   assert.equal(await score(),n+1);
   if(id==='rally')assert.equal(await p.locator('.mx-red').evaluate(el=>el.style.left),(10+(n%4+1)*20)+'%');
   if(n===3){await p.waitForTimeout(680);await shot(id+'win')}
   if(n===4)await p.setViewportSize({width:960,height:540});
   if(n===10)break;
   await complete();
 }
 await p.evaluate(()=>{
   const now=performance.now();
   try{
     let t=now;
     performance.now=()=>t;
     for(let i=0;i<122;i++){t+=1000;tickGame()}
   }finally{delete performance.now}
 });
 await p.waitForSelector('#mgResult:not(.is-hidden)');
 assert.equal(await p.locator('#mgResultScore').innerText(),'11');
 if(i===0)await p.waitForSelector('#mgLobby:not(.is-hidden)',{timeout:7000});
 else await click('#mgResultLobby');
 assert.match(await p.locator(card(id)+' .mg-card-best').innerText(),/11/);
}
const failed=await p.evaluate(()=>lines.filter(l=>l.status==='failed'&&l.parts.some(t=>t==='cộng'||t==='trừ'||t==='số mấy'||t==='điểm')));
assert.deepEqual(failed,[]);
assert.deepEqual(errors,[]);
console.log('OK three games, 33 points, wrong choices, undo, pause, speech, 3 timed results, high scores');
}finally{web.close();await browser.close()}
})();
