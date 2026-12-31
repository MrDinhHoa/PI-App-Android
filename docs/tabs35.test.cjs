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
const click=sel=>p.locator(sel).first().click();
const go=tab=>click('.tab-btn[data-tab='+tab+']');
const shot=async name=>{await p.waitForTimeout(450);await p.screenshot({path:'../'+name+'35.png'})};
await shot('home');
await go('games');
await shot('games');
assert.equal(await p.locator('.mg-card').count(),13);
await go('math');
await shot('math');
const entries=await p.locator('.subject-card').evaluateAll(nodes=>nodes.map(n=>n.dataset.activity));
assert.equal(entries.length,56);
assert.equal(new Set(entries).size,56);
await click('[data-group="Viết số"]');
await shot('numbers');
await click('[data-activity="Tập tô"]');
await click('#mtArea .lesson-chapters button');
await shot('write');
assert.ok(await p.locator('#mtArea canvas').count());
await click('#mtArea .pi-chapter button');
assert.equal(await p.locator('.subject-card:visible').count(),4);
await go('tv');await shot('tv');
for(const [key,name] of [['board','alphabet'],['machine','blend'],['spell','spelling']]){
 await click('[data-activity='+key+']');
 await shot(name);
 await click('.game-section.active .back-subject');
}
await go('math');
await click('[data-group="Đồng hồ"]');
assert.equal(await p.locator('.subject-card:visible').count(),4);
await click('[data-activity=clockSet]');await click('#lsHome');
assert.equal(await p.locator('.subject-card:visible').count(),4);
await click('[data-activity=clock]');
await click('#mtArea .lesson-chapters button');
await click('#mtArea .pi-chapter button');
assert.equal(await p.locator('.subject-card:visible').count(),4);
await go('tv');
await click('[data-activity=spell]');
await click('#spReplay');
await p.evaluate(()=>{window.spellPlayback=kidsAudio._cancelClip;window.spellToken=kidsAudio.seqToken});
await go('games');
// Âm Đánh vần phải dừng. Lúc kiểm tra, lời chào của Khu trò chơi có thể đã bắt đầu.
assert.ok(await p.evaluate(()=>kidsAudio.seqToken>spellToken && (!spellPlayback||spellPlayback!==kidsAudio._cancelClip)));
await p.setViewportSize({width:844,height:390});
await shot('compact-games');
await go('math');await shot('compact-math');
await go('tv');await click('[data-activity=spell]');await shot('compact-spell');
console.log('OK catalog, tabs, filters and back');
}finally{web.close();await browser.close()}
})();
