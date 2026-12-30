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
const result=await p.evaluate(async()=>{
await kidsAudio._indexReady;
const missing=new Set(), files=new Set(),errors=[],topics=new Set();
function check(parts){
 for(const part of parts){
 const url=kidsAudio.resolveClipUrl(part);
 if(!url)missing.add(String(part));else files.add(url);
 }
}
check([...LESSONS_DATA.praises,'Chưa đúng rồi, con thử lại cùng cô nhé!','Cô chưa nhận ra số này. Con viết lại nhé','Con viết số','Con kiểm tra xem cô đọc đúng chưa nhé','ở đâu?',...Array.from({length:101},(_,i)=>String(i))]);
document.querySelector('[data-tab=math]').click();
let seq;
kidsAudio.speakSequence=async parts=>{seq=parts;check(parts);return true};
mathLab.selectMode('practice');
const area=document.querySelector('#mtArea'), tabs=()=>[...area.querySelectorAll(".pi-tabs button")];
let count=0;
for(let level=1;level<=6;level++){
 for(let i=0;i<6;i++){
 tabs()[i].click();
 const items=()=>[...area.querySelectorAll('.pi-group button')];
 for(let j=0;j<items().length;j++){
 const name=items()[j].firstChild.textContent;
 topics.add(name);
 mathLab.progress['level:'+name]=level;
 const book=mathLab.progress['book:'+name] ||= {};
 for(let step=0;step<5;step++){
 book[level]={seed:10963,round:0,step};
 seq=null;
 for(let k=1;k<level;k++)book[k].round=1;
 items()[j].click();
 items()[level-1].click();
 const title=area.querySelector('.pi-task')?.textContent;
 if(!seq?.length)errors.push(name);
 const old=seq;seq=null;
 document.querySelector('#mtReplay').click();
 if(JSON.stringify(seq)!==JSON.stringify(old))errors.push(name+' replay');

 count++;
 area.querySelector('button').click();
 }
 }
 }
}
return {count,topics:topics.size,missing:[...missing],errors,files:[...files]};
});

console.log(result.count,result.topics,result.missing,result.errors,result.files.length);
const index=require(process.cwd()+'/audio/voice/index.json');
const all=[...new Set([...result.files,...Object.values(index).filter(x=>x.startsWith('pi24_')).map(x=>'audio/voice/'+x+'.mp3')])];
const decoded=await p.evaluate(async files=>{
const ac=new AudioContext(),bad=[];
for(const f of files){
try {const decoded=await ac.decodeAudioData(await (await fetch(f)).arrayBuffer());if(decoded.duration<0.15)bad.push(f)}
catch(e){bad.push(f)}
}
return [files.length,bad];
},all);
console.log('decode',decoded);
const played=await p.evaluate(async()=>kidsAudio.playUrl(kidsAudio.resolveClipUrl('Con tô theo nét mẫu nhé')));
console.log('play',played);

if(!played||decoded[1].length||result.missing.length||result.errors.length||result.count!==1200)process.exitCode=1;
}finally{web.close();await browser.close()}
})();
