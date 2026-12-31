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
await p.evaluate(()=>{
window.spoken=[];
kidsAudio.speakSequence=async parts=>{window.spoken.push(parts);return true};
document.querySelector('[data-tab=math]').click();
document.querySelector('[data-activity="Điền số"]').click();
document.querySelector('#mtArea .lesson-chapters button').click();
});
const wallet=()=>p.evaluate(()=>[window.wallet.stars,window.wallet.keys]);
const before=await wallet();
const task=p.locator('.pi-task');
const seen=new Set();
assert.equal(await p.locator('#mtArea canvas').count(),0);
for(let i=0;i<5;i++){
 const text=await task.textContent();seen.add(text);
 const answer=Number(text.split('·')[0])+1;
 await p.locator('#mtArea > div:last-child button').filter({hasText:new RegExp('^'+answer+'$')}).click();
 await p.waitForTimeout(800);
}
assert.equal(seen.size,5);
assert.deepEqual(await wallet(),[before[0]+3,before[1]+1]);
await p.waitForSelector('#mtArea .voyage-screen',{state:'detached',timeout:7000});
assert.equal(await p.locator('#mtArea .lesson-chapters button:enabled').count(),2);
console.log('reward and return to map',await wallet());
await p.evaluate(()=>{
wallet.addKeys(4);
document.querySelector('[data-tab=games]').click();
document.querySelector('#mgCardMarket').click();
});
await p.locator('#mkReplay').click();
if(process.env.PI_SHOTS)await p.screenshot({path:'../market26.png'});
const shelf=p.locator('#mkField .shop-product'),bin=p.locator('#mkField .shop-bin');
const pay=p.locator('#mkField .shop-cart .pi-btn');
await pay.click();
assert.equal(await p.locator('#mkField .shop-msg').textContent(),'Còn thiếu');
const [n,item]=(await p.locator('#mkField .shop-note div').first().textContent()).split(' × ');
for(let i=0;i<Number(n);i++)await shelf.filter({hasText:item}).dragTo(bin);
assert.equal(await bin.locator('button').count(),Number(n));
await pay.click();
assert.equal(await p.locator('#mkScore').textContent(),'1');
console.log('market ok');
await p.locator('#mkStop').click();
for(const k of ['web','spark','orbit']){
 await p.locator('#mgResultLobby').click();
 await p.locator('.mg-card.quest-'+k).click();
 const field=p.locator('.quest-field.quest-'+k);
 await p.locator('.mg-play:not(.is-hidden) .ls-replay').click();
 if(process.env.PI_SHOTS)await p.screenshot({path:'../'+k+'26.png'});
 const hint=await field.locator('.quest-hint').textContent();
 const tiles=field.locator('button');
 const list=await tiles.allTextContents();
 const order=k==='web'?list.sort((a,b)=>a-b):k==='spark'?[String(hint.match(/\d+/g).map(Number).reduce((a,b)=>a+b))]:hint.split('   ')[1].split(' → ');
 if(k==='orbit')await p.waitForTimeout(3450);
 if(k==='web'){
   await tiles.filter({hasText:order[1]}).click();
   assert.equal(await field.locator('path:not(.loose)').count(),order.length);
 }
 for(const [i,v] of order.entries()){
   await tiles.filter({hasText:new RegExp('^'+v+'$')}).click({force:true});
   if(k==='web')assert.equal(await field.locator('path:not(.loose)').count(),order.length-i-1);
 }
 if(k==='web'){
   await p.waitForTimeout(1950);
   assert.equal(await field.locator('path').count(),0);
   assert.equal(await field.locator('.silk-chick').evaluate(el=>getComputedStyle(el).opacity),'0');
 }
 console.log(k,await field.locator('.quest-hint').textContent());
 assert.match(await field.locator('.quest-hint').textContent(),/Giỏi/);
 await p.locator('.mg-play:not(.is-hidden) .ls-home').first().click();
}
const audit=await p.evaluate(async()=>{
 const ac=new AudioContext(),bad=[],urls=new Set();
 const map=await (await fetch('audio/voice/index.json')).json();
 for(const [text,id] of Object.entries(map))if(id.startsWith('pi26_'))urls.add(kidsAudio.resolveClipUrl(text));
 for(const parts of spoken){
   if(!parts)continue;
   for(const text of parts){
     const url=kidsAudio.resolveClipUrl(text);
     if(!url)bad.push(text);else urls.add(url);
   }
 }
 for(const url of urls){
   try{await ac.decodeAudioData(await (await fetch(url)).arrayBuffer())}catch{bad.push(url)}
 }
 const cached=await (await caches.open('behocvui-v39')).keys();
 const island=cached.find(req=>req.url.endsWith('/icons/islands.png'));
 if(!island)throw Error('Missing cached island atlas');
 const atlas=new Image();atlas.src=island.url;await atlas.decode();
 const boat=cached.find(req=>req.url.endsWith("/icons/boat.png"));
 atlas.src=boat.url;await atlas.decode();
 const images=cached.filter(req=>req.url.includes('/icons/pi26/'));
 for(const req of images){
   const img=new Image();img.src=req.url;
   try{await img.decode()}catch{bad.push(req.url)}
 }
 return {bad,images:images.length,clips:urls.size,played:await kidsAudio.playUrl(kidsAudio.resolveClipUrl('Mèo Máy du hành'))};
});
console.log(audit);assert.equal(audit.images,209);assert.ok(audit.played);assert.deepEqual(audit.bad,[]);
}finally{web.close();await browser.close()}
})();
