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
for(const width of [1180,844]){await p.setViewportSize({width,height:width===844?390:760});await p.waitForTimeout(500);await p.screenshot({path:"../home"+width+".png"})}
assert.equal(await count('.ls-node-num'),0);
assert.equal(await count('.ls-node:enabled'),21);
await p.setViewportSize({width:1180,height:760});
for(const [track,group] of [['tv','3'],['toan','2']]){
 await click('.ls-track-'+track+' .shelf-arrow:last-child');
 await p.locator('.ls-track-'+track+' .ls-node').last().click();
 assert.equal(await p.locator('.lesson-chapters').getAttribute('data-world'),group);
 assert.equal(await count('.lesson-chapters button:enabled'),1);
 await p.screenshot({path:'../home'+track+'.png'});
 await click('#lsHome');
}
await p.evaluate(()=>{
 const api=window.mathLab;
 for(let level=1;level<=6;level++)for(let i=0;i<5;i++){
  const {h,options}=api.clockQuestion(level,i,12);
  if(new Set(options).size!==3||!options.includes(h))throw Error(h);
  const [hour,m]=h.split(':').map(Number);
  const lines=api.clockSvg(h,'big').querySelectorAll('line');
  if(lines[0].getAttribute('transform')!=='rotate('+m*6+' 100 100)'||
     lines[1].getAttribute('transform')!=='rotate('+(hour%12*30+m/2)+' 100 100)')throw Error(h);
 }
 for(const [i,time] of ['8:30','7:45','5:20'].entries()){
   lessons.getProgress().toan10={stars:3,chapters:[3,3,3]};
   lessons.startLesson(lessons.lessonById('toan10'),i+1);
   if(!lessons.player.exercises.some(ex=>ex.h===time))throw Error('Missing '+time);
   console.log(time,api.clockWords(time));
 }
});
await p.screenshot({path:'../clock33.png'});
}finally{web.close();await browser.close()}
})();
