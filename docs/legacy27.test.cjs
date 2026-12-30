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
const errors=[]; p.on('pageerror',e=>errors.push(e.message));
await new Promise(resolve=>web.listen(0,'127.0.0.1',resolve));
await p.goto('http://127.0.0.1:'+web.address().port+'/index.html',{waitUntil:'domcontentloaded'});
await p.evaluate(async()=>{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready});
await p.waitForFunction(()=>navigator.serviceWorker.controller);
await p.context().setOffline(true);
await p.reload({waitUntil:'domcontentloaded'});
const assert=require('node:assert/strict');
p.setDefaultTimeout(5000);
await p.evaluate(()=>{
 kidsAudio.speakSequence=async()=>true;
 kidsAudio.speak=async()=>true;
 wallet.addKeys(7);
});
async function inspect(label,selector){
 await p.waitForTimeout(160);
 const stats=await p.locator(selector).evaluate(async root=>{
  const pics=[...root.querySelectorAll('.pi-legacy-art img,.pi-art img')].filter(i=>i.offsetWidth);
  await Promise.all(pics.map(i=>i.decode()));
  return [pics.length,root.scrollWidth-root.clientWidth,root.scrollHeight-root.clientHeight];
 });
 console.log(label,stats);
 if(process.env.PI_SHOTS)await p.screenshot({path:'../'+label+'-v27.png'});
}
await inspect('lessons','#sec-lessons');
await p.evaluate(()=>lessons.startLesson(lessons.trackLessons('tv')[0],1));
await inspect('first','#sec-lessons');
for(const track of ['tv','toan']){
 const ids=await p.evaluate(t=>lessons.trackLessons(t).map(l=>l.id),track);
 for(const id of ids){
  await p.evaluate(i=>lessons.startLesson(lessons.lessonById(i),1),id);
  await p.waitForTimeout(65);
  await p.locator('#sec-lessons .pi-legacy-art img').evaluateAll(list=>Promise.all(list.map(i=>i.decode())));
  if(process.env.PI_SHOTS&&await p.locator('.ls-pic:visible,.ls-count-emoji:visible').count())await p.screenshot({path:'../'+track+'27.png'});
 }
 console.log(track,ids.length);
}
for(const tab of ['alphabet','blend','spelling','math','games']){
 await p.locator('[data-tab="'+tab+'"]').click();
 await inspect(tab,'#sec-'+tab);
}
for(const [name,stop] of Object.entries({Balloon:'mg',Memory:'mm',Rescue:'rs',Paint:'pt',Fish:'fs',Train:'tr'})){
 await p.locator('#mgCard'+name).click();
 await inspect(name,'#'+stop+'Play');
 if(name==='Memory')await p.locator('.mm-card').first().click();
 await p.locator('#'+stop+'Stop').click();
 if(await p.locator('#mgResultLobby').isVisible())await p.locator('#mgResultLobby').click();
}
assert.deepEqual(errors,[]);
assert.equal(await p.locator('.pi-legacy-art .pi-legacy-art').count(),0);
}finally{web.close();await browser.close()}
})();
