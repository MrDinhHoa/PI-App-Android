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
const context=await browser.newContext({viewport:{width:1180,height:760}});
const p=await context.newPage();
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
const shot=async name=>{await p.waitForTimeout(180);await p.screenshot({path:'../'+name+'38.png'})};
console.log('init',errors);
await shot('header');
await click('#accountBtn');await shot('profiles');
await click('.ac-profile[data-id=p1]');await shot('register');
const register=async(name,pin)=>{
  await p.fill('#ac-name',name);await p.fill('#ac-pin',pin);await p.fill('#ac-confirm',pin);
  await Promise.all([p.waitForEvent('domcontentloaded',{timeout:12000}),click('#accountDialog [type=submit]')]);
};
await p.evaluate(()=>{wallet.addStars(7);wallet.addKeys(3);profiles.storage.setItem('beHocVui.lessons.v1',JSON.stringify({tv1:{stars:3,chapters:[3]}}))});
await register('Pi','2468');
const status=()=>p.evaluate(()=>[profiles.current()?.name,wallet.stars,wallet.keys,lessons.getProgress().tv1?.chapters.length||0]);
assert.deepEqual(await status(),['Pi',7,3,1]);
await click('#accountBtn');await click('#acAdd');await register('Na','1345');
assert.deepEqual(await status(),['Na',0,0,0]);
await p.evaluate(()=>wallet.addStars(2));
assert.deepEqual(await p.evaluate(()=>profiles.exportAll().list.map(p=>p.name)),['Na']);
await click('#accountBtn');
await Promise.all([p.waitForEvent('domcontentloaded'),click('#acLogout')]);
await shot('locked');
assert.equal(await p.evaluate(()=>profiles.locked),true);
await p.keyboard.press('Escape');
await click('.ac-profile[data-id=p1]');await p.fill('#ac-pin','1111');
await click('#accountDialog [type=submit]');
await p.locator('.ac-error:not(:empty)').waitFor();await shot('pin');
await p.fill('#ac-pin','2468');
await Promise.all([p.waitForEvent('domcontentloaded'),click('#accountDialog [type=submit]')]);
assert.deepEqual(await status(),['Pi',7,3,1]);
console.log('offline login ok');
// Hai thẻ trên cùng một trình duyệt giữ hai phiên riêng.
const other=await p.context().newPage();
await other.goto(p.url(),{waitUntil:'domcontentloaded'});
assert.equal(await other.evaluate(()=>profiles.locked),true);
await other.locator('.ac-profile').filter({hasText:'Na'}).click();
await other.fill('#ac-pin','1345');
await Promise.all([other.waitForEvent('domcontentloaded'),other.click('#accountDialog [type=submit]')]);
assert.equal(await other.evaluate(()=>wallet.stars),2);
await other.evaluate(()=>wallet.addStars(3));
await p.reload({waitUntil:'domcontentloaded'});
assert.deepEqual(await status(),['Pi',7,3,1]);
await other.close();
// Cấu trúc có sẵn từ v37, gồm dữ liệu đang dùng và một hồ sơ chưa mở.
await p.evaluate(()=>{
 localStorage.setItem('bhvProfiles.v1',JSON.stringify({
   active:'p1',list:[{id:'p1',name:'Pi',avatar:'🐻'},{id:'p2',name:'Mi',avatar:'🐰'}],
   snapshots:{p2:{'beHocVui.wallet.v1':JSON.stringify({stars:11,keys:4})}}
 }));
});
await p.reload({waitUntil:'domcontentloaded'});
await click('#accountBtn');await click('.ac-profile[data-id=p2]');await register('Mi','3456');
assert.deepEqual(await status(),['Mi',11,4,0]);
await click('#accountBtn');await click('.ac-profile[data-id=p1]');await register('Pi','3457');
assert.deepEqual(await status(),['Pi',7,3,1]);
assert.equal(JSON.stringify(await p.evaluate(()=>profiles.exportAll())).includes('auth'),false);
console.log('two independent sessions and legacy migration ok');
assert.deepEqual(errors,[]);
}finally{web.close();await browser.close()}
})();
