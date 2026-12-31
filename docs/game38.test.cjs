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
  window.finishedCount=0;
  window.addEventListener('behocvui:game-finished',()=>window.finishedCount++);
  wallet.addKeys(2);goToTab('games');
});
await click('.mg-card.quest-web');
await p.waitForSelector('.quest-field.quest-web');
console.log('start',await p.evaluate(()=>wallet.keys));
await p.waitForSelector('#mgResult:not(.is-hidden)',{timeout:145000});
assert.equal(await p.evaluate(()=>window.finishedCount),1);
await p.waitForSelector('#mgLobby:not(.is-hidden)',{timeout:8000});
assert.equal(await p.evaluate(()=>wallet.keys),1);
await click('.mg-card.quest-web');
await p.waitForSelector('.quest-field.quest-web');
assert.equal(await p.evaluate(()=>wallet.keys),0);
assert.deepEqual(errors,[]);
console.log('Gỡ tơ hết 120 giây, hiện kết quả một lần, tự về sảnh và chơi lại được');
}finally{web.close();await browser.close()}
})();