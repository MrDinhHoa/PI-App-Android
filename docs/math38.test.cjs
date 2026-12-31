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
await p.evaluate(()=>{
 kidsAudio.speakSequence=async()=>true;
 goToTab('math');
 mathLab.progress['book:Cộng trừ']=Object.fromEntries([1,2,3,4,5].map(n=>[n,{round:1}]));
});
const solve=async (a,b,add=false)=>{
 await p.evaluate(({a,b,add})=>{
   mathLab.selectMode('calc');
   const mode=mathLab.MODES.calc, render=mode.render, list=LESSONS_DATA.counters;
   const seq=[add ? .1 : .9, add?(a-.75)/19:(a-1.75)/19, (b-.75)/(add?20-a:a-1), (list.findIndex(i=>i.name==='ngôi sao')+.1)/list.length];
   mode.render=(...args)=>{
     const orig=Math.random;
     Math.random=()=>seq.length?seq.shift():orig();
     try{return render(...args)}finally{Math.random=orig;mode.render=render}
   };
   document.querySelectorAll('#mtArea .lesson-chapters button')[5].click();
 },{a,b,add});
 assert.equal(await p.locator('.mt-item').count(),add?a+b:a);
 assert.equal(await p.locator('.mt-item.gone').count(),add?0:b);
 assert.match(await p.locator('.mt-banner').last().innerText(),/ngôi sao/);
 assert.equal(await p.locator('.mt-formula span').first().innerText(),a+(add?' + ':' − ')+b+' =');
};
const check=async(sel,num,shot)=>{
 for(const [width,height] of [[1180,760],[1024,600],[960,540],[800,480],[844,390],[740,360]]){
   await p.setViewportSize({width,height});
   await p.waitForTimeout(100);
   const result=await p.evaluate(({sel,num})=>{
     const node=document.querySelector(sel), area=node.closest('.mt-area,.ls-area');
     const box=area.getBoundingClientRect();
     const items=[...area.querySelectorAll('.ls-num,.mt-num,.ls-group-item,.mt-item,.mt-slot,.ls-calc-slot')];
     const answers=[...area.querySelectorAll(sel)];
     const fail=items.filter(e=>{
       const r=e.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
       return r.top<box.top||r.left<box.left||r.bottom>box.bottom||r.right>box.right||
         (e.matches(sel)&&(!e.contains(hit)||r.height<64));
     });
     return [answers.length>=3,answers.some(e=>e.innerText===String(num)),fail.map(e=>e.className),area.scrollHeight-area.clientHeight,area.scrollWidth-area.clientWidth];
   },{sel,num});
   if(width===960||width===740)await p.screenshot({path:'../'+shot+width+'38.png'});
   assert.deepEqual(result,[true,true,[],0,0],shot+' '+width+' '+JSON.stringify(result));
 }
};
await solve(10,2);await check('.mt-num',8,'star');
await p.locator('.mt-num').filter({hasText:/^8$/}).click();
await p.waitForSelector('.mt-slot.solved');
await p.waitForSelector('.pi-chapter strong:text("2/5")');
await solve(5,15,true);await check('.mt-num',20,'add');
await solve(20,10);await check('.mt-num',10,'many');
await p.evaluate(()=>{
 mathLab.progress['book:Lời văn']=Object.fromEntries([1,2,3,4,5].map(n=>[n,{round:1}]));
 mathLab.selectMode('story');
 const mode=mathLab.MODES.story, render=mode.render;
 mode.render=(...args)=>{
   const orig=Math.random, seq=[.2,.9,.99,.52];
   Math.random=()=>seq.length?seq.shift():orig();
   try{return render(...args)}finally{Math.random=orig;mode.render=render}
 };
 document.querySelectorAll('#mtArea .lesson-chapters button')[5].click();
});
assert.equal(await p.locator('.mt-actor').count(),20);
await check('.mt-num',10,'story');
for(const [type,a,b,answer] of [['splitNumbers',10,2,8],['splitNumbers',20,10,10],['mergeNumbers',10,10,20],['mathOperation',10,2,8]]){
 await p.evaluate(({type,a,b,answer})=>{
   window.showPanel('lessons','lessons');
   const item=LESSONS_DATA.counters.find(i=>i.name==='ngôi sao');
   const fixture={type,item,a,b,total:a,part:b,remain:answer,sum:answer,result:answer,op:'-'};
   Object.defineProperty(lessons.player,'exercises',{configurable:true,get:()=>Array(5).fill(fixture),set:()=>{}});
   lessons.startLesson(lessons.lessonById(type==='mathOperation'?'toan7':'toan6'),1);
 },{type,a,b,answer});
 await check('.ls-num',answer,type+a);
}
assert.deepEqual(errors,[]);
console.log('8 phép tính, 6 cỡ màn hình, bấm đúng số 8 chuyển câu thành công');
}finally{web.close();await browser.close()}
})();
