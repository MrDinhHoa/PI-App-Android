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
const report=await p.evaluate(async()=>{
  const a=kidsAudio;
  await a._indexReady;
  a.stopAll();
  await a.ctx.resume();
  let created=0;
  const make=a.ctx.createBufferSource.bind(a.ctx);
  a.ctx.createBufferSource=()=>{created++;return make()};
  const actual=a.recordings.bind(a);
  const recorded=await actual([{text:'Con chạm vào'},{text:'con rùa'}],140,null,a.seqToken);
  const traces=[],steps=[];
  const teacher={name:'Linh',lang:'vi-VN',localService:true};
  let mode='normal';
  const fake={
    cancel(){},
    getVoices:()=>[teacher],
    speak(u){
      traces.push([u.text,u.voice?.name]);
      if(mode==='before'){u.onerror();return}
      u.onstart();
      if(mode==='during'){u.onerror();return}
      if(mode==='waiting')return;
      u.onboundary?.({charIndex:0});u.onboundary?.({charIndex:u.text.lastIndexOf(' ')+1});u.onend();
    }
  };
  Object.defineProperty(window,'speechSynthesis',{value:fake,configurable:true});
  Object.defineProperty(window,'SpeechSynthesisUtterance',{value:class {constructor(text){this.text=text}},configurable:true});
  a.cachedVoices=[teacher];a.teacher=null;a.teacherFailed=false;
  await a.speakSequence(['Con chạm vào','con rùa']);
  a.cachedVoices=[{name:'Mai',lang:'vi-VN'}];
  await a.speakSequence(['3','cộng','2','bằng mấy']);
  await a.speak('Con giỏi quá!');
  await a.speakSequence(['Mẹ đi chợ.','Mẹ mua cam và cá.'],{onStep:i=>steps.push(i)});
  mode='waiting';
  const interrupted=a.speakSequence(['Câu đầu','đang đọc']);
  await new Promise(r=>setTimeout(r,50));
  mode='normal';await a.speak('Câu mới');
  const stopped=await interrupted;
  mode='during';await a.speakSequence(['Con chạm vào','con rùa']);
  const mid=created;
  mode='before';await a.speakSequence(['Con chạm vào','con rùa']);
  const full=created;
  a.teacher=null;a.cachedVoices=[];fake.getVoices=()=>[];mode='normal';
  await a.speakSequence(['Con chạm vào','tệp bị thiếu','con rùa']);
  return {recorded,mid,full,created,stopped,traces,steps};
});
console.log(report);
assert.equal(report.recorded,'ok');assert.equal(report.mid,1);assert.equal(report.full,2);
assert.equal(report.created,2);assert.equal(report.stopped,false);
assert.deepEqual(report.steps,[0,1,-1]);
assert.equal(report.traces[0][0],'Con chạm vào con rùa');
assert.equal(report.traces[1][0],'3 cộng 2 bằng mấy');
assert.equal(report.traces.at(-1)[0],'Con chạm vào tệp bị thiếu con rùa');
assert.ok(report.traces.slice(0,-1).every(t=>t[1]==='Linh'));
}finally{web.close();await browser.close()}
})();
