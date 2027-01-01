// Đường đua nhìn từ trên cao. Vẽ nền một lần, chỉ di chuyển xe khi đua.
window.createRally = (stage, audio, onSubmit, available, explain, stopGuide) => {
  const places=[
    ['Thung lũng xanh','#8ed961','#5eb751','#46bad1',['deciduous-tree','sunflower','camping','cow','house','tractor']],
    ['Vịnh cá heo','#ffdc89','#f3bc64','#36d5e3',['palm-tree','beach-with-umbrella','crab','spiral-shell','bucket','turtle']],
    ['Đèo băng tuyết','#e5faff','#9fd5ff','#67a8e7',['snowflake','snowflake','house','rock','rabbit-face','teddy-bear']],
    ['Vườn anh đào','#ffdec6','#f8aab7','#ba91e9',['cherry-blossom','tulip','panda','tanabata-tree','teapot','cherries']],
    ['Dải ngân hà','#333078','#211d4c','#846ac6',['ringed-planet','glowing-star','rocket','crescent-moon','sparkles','robot']],
    ['Rừng nhiệt đới','#5bc596','#2c9a78','#3889bf',['palm-tree','mushroom','tiger-face','wood','monkey','butterfly']]
  ];
  // Mỗi khúc cua được nối bằng tiếp tuyến chung. Chừa đoạn thẳng cho vạch đích.
  const circuits=[
    'M50 82 C66 82 68 87 81 83 S98 59 90 32 S74 12 65 30 S52 48 43 25 S26 13 14 28 S2 73 13 80 S28 67 36 75 S43 82 50 82Z',
    'M50 82 C64 82 65 57 75 63 S95 84 94 50 S83 9 72 18 S58 43 47 28 S29 10 17 19 S2 55 10 74 S22 85 31 77 S42 82 50 82Z',
    'M50 82 C60 82 67 83 77 83 S96 75 93 46 S80 5 69 23 S57 46 50 30 S36 9 29 26 S18 41 13 35 S2 66 11 79 S26 58 34 68 S43 82 50 82Z',
    'M50 82 C64 82 66 53 75 66 S94 91 94 51 S83 18 71 20 S60 37 51 25 S38 14 30 31 S15 14 9 28 S5 75 15 81 S27 60 34 70 S43 82 50 82Z',
    'M50 82 C68 82 62 64 72 67 S90 93 94 57 S87 12 77 21 S61 35 52 20 S37 26 29 31 S7 10 6 47 S15 94 23 77 S33 65 38 76 S45 82 50 82Z',
    'M50 82 C63 82 67 85 76 77 S97 69 92 32 S76 26 69 34 S55 25 47 17 S31 41 22 31 S8 17 6 45 S15 88 24 75 S35 82 50 82Z'
  ];
  stage.innerHTML=`
    <div class="rx-world">
      <canvas></canvas>
      <div class="rx-grid">${['red','blue','gold','plum'].map(color=>
        '<div class="rx-car mx-'+color+'"><i></i><b></b></div>').join('')}</div>

    </div>
    <div class="rx-panel">
      <div class="rx-problem"><div class="mx-formula"></div><div class="mx-hint" role="status"></div></div>
      <div class="rx-input">
        <label class="rx-shift">
          <input type="range" min="10" max="30" step="1" value="10" aria-label="Kéo cần số đến kết quả">
          <span class="rx-ticks"><b>10</b><b>15</b><b>20</b><b>25</b><b>30</b></span>
        </label>
        <div class="rx-paper" hidden></div>
      </div>
      <button class="rx-mode">✎ Viết</button><button class="rx-go">Ga</button>
    </div>`;
  const find=s=>stage.querySelector(s);
  const canvas=find('.rx-world canvas'), ctx=canvas.getContext('2d');
  const cars=Array.from(stage.querySelectorAll('.rx-car'));
  const gauge=find('input'), pen=find('.rx-paper'), change=find('.rx-mode');
  const pads=['chục','đơn vị'].map(name=>{
    const pad=piInk.pad(null,()=>{if(find('.mx-blank'))find('.mx-blank').textContent='?'});
    pad.canvas.setAttribute('aria-label','Viết hàng '+name);
    pen.append(pad.canvas);
    return pad;
  });
  const erase=document.createElement('button');
  erase.textContent='↶';
  erase.setAttribute('aria-label','Xóa chữ số');
  erase.onclick=()=>{if(available()){pads.forEach(p=>p.clear());audio.playPop()}};
  pen.append(erase);
  const hint=msg=>find('.mx-hint').textContent=msg;
  let written=false, moved=false;
  function resetInput(){
    gauge.value=10;
    gauge.style.setProperty('--level','0%');
    moved=false;
    pads.forEach(p=>p.clear());
    hint(written?'Viết mỗi ô một số rồi nhấn Ga':'Kéo cần số rồi nhấn Ga');
  }
  change.onclick=()=>{
    if(!available())return;
    written=!written;
    pen.hidden=!written;
    find('.rx-shift').hidden=written;
    change.textContent=written?'Kéo số':'✎ Viết';
    resetInput();
    audio.playPop();
    explain();
  };
  gauge.oninput=()=>{
    if(!available())return;
    stopGuide();
    moved=true;
    gauge.style.setProperty('--level',((gauge.valueAsNumber-10)*5)+'%');
    find('.mx-blank').textContent=gauge.value;
    hint('Nhấn Ga để tăng tốc!');
  };
  find('.rx-go').onclick=()=>{
    if(!available())return;
    const digits=written?pads.map(p=>p.read()):null;
    if(written?digits.includes(null):!moved){
      hint(written?'Viết rõ hai chữ số nhé!':'Kéo cần số đến kết quả nhé!');
      audio.playBoing();
      explain();
      return;
    }
    const answer=written?Number(digits.join('')):gauge.valueAsNumber;
    find('.mx-blank').textContent=answer;
    onSubmit(answer,find('.rx-go'));
  };
  let lap=0, path, length, width, frame, start, last, elapsed, target, previous, boost, paused;
  const art={};
  function picture(name,x,y,size){
    if(!art[name]){
      const i=art[name]=new Image();
      i.onload=redraw;
      i.src='icons/pi26/'+name+'.png';
    }
    if(art[name].naturalWidth)ctx.drawImage(art[name],x-size/2,y-size*.59,size,size);
  }
  function redraw(){
    if(!canvas.isConnected || !canvas.clientWidth)return;
    const w=canvas.clientWidth,h=canvas.clientHeight,scale=Math.min(devicePixelRatio,2);
    canvas.width=w*scale;canvas.height=h*scale;ctx.scale(scale,scale);
    const [,ground,shade,water,items]=places[lap%places.length];
    let seed=lap*121+1551;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const sky=ctx.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,ground);sky.addColorStop(1,shade);
    ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    function oval(x,y,a,b,color){
      ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,0,0,Math.PI*2);ctx.fill();
    }
    for(let i=0;i<360;i++){
      const r=rand()*h*.019;
      oval(rand()*w,rand()*h,r*1.6,r*.7,lap%6===4?'#fff7':'#ffffff32');
    }
    const island=lap%6===1;
    // Rìa nước, bãi cát, băng và các cụm cây trải ra ngoài đường đua.
    const lakes=island?[[0,0,.54,.3],[1,1,.39,.49],[.52,.48,.195,.245]]:
        [[0,1,.23,.33],[1,0,.23,.32],[.24,.49,.085,.15],[.79,.47,.073,.2]];
    for(const [x,y,a,b] of lakes){
      oval(x*w,y*h,w*a+6,h*b+6,'#fff9');
      oval(x*w,y*h,w*a,h*b,water);
      for(let i=0;i<18;i++){
        const dx=rand()*1.6-.8,dy=rand()*1.2-.6;
        oval((x+a*dx)*w,(y+b*dy)*h,rand()*w*.013,1.3,'#ffffff65');
      }
    }
    const d=circuits[lap%circuits.length].replace(/(\d+) (\d+)/g,(_,x,y)=>
      (x*w/100)+' '+((lap%12>=6?100-y:y)*h/100));
    path=document.createElementNS('http://www.w3.org/2000/svg','path');
    path.setAttribute('d',d);
    length=path.getTotalLength();
    width=Math.min(w*.092,h*.236);
    const track=new Path2D(d);
    // Tránh đặt cây trên mặt đường.
    ctx.lineWidth=width*1.68;
    const trees=[];
    for(let i=0;i<260;i++){
      const x=rand()*w,y=rand()*h,r=width*(.42+.54*rand());
      if(ctx.isPointInStroke(track,x*scale,y*scale)||trees.some(t=>Math.hypot(x-t.x,y-t.y)<.45*(r+t.r)))continue;
      if(y<r*.62||x<r*.48||x>w-r*.48||y>h-r*.28)continue;
      if(lakes.some(([u,v,a,b])=>Math.hypot((x/w-u)/a,(y/h-v)/b)<1.03))continue;
      trees.push({x,y,r});
      if(trees.length>36)break;
    }
    trees.sort((a,b)=>a.y-b.y).forEach(({x,y,r},i)=>{
      oval(x,y+.23*r,r*.33,r*.12,'#10264c24');
      if(lap%6===2 && i%3!==0){
        for(let j=0;j<3;j++){
          ctx.fillStyle=['#378da1','#8dddde','#fff'][j];ctx.beginPath();
          ctx.moveTo(x,y-r*(.37+j*.14));ctx.lineTo(x-r*(.34-.055*j),y+r*(.3-.18*j));
          ctx.lineTo(x+r*(.34-.055*j),y+r*(.3-.18*j));ctx.fill();
        }
      }else picture(i%4<2?items[0]:items[1+i%5],x,y,r);
    });
    if(island)picture('dolphin',w*.51,h*(lap%12>=6 ? .42 : .59),width*.72);
    else if(lap%6===0)picture('duck',w*.23,h*.48,width*.66);
    const stroke=(color,size,dash=[])=>{
      ctx.beginPath();ctx.lineJoin='round';ctx.lineWidth=size;
      ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.stroke(track);
    };
    ctx.save();ctx.translate(0,width*.095);stroke('#1a335158',width*1.22);ctx.restore();
    stroke('#f7f5df',width*1.18);
    stroke(lap%6===4?'#ff73d9':'#fa5550',width*1.16,[width*.28,width*.28]);
    stroke('#36405c',width*1.01);
    stroke('#646d81',width*.94);
    stroke('#535e72',width*.74);
    stroke('#fcfdf596',Math.max(1.6,width*.034),[width*.27,width*.27]);
    ctx.setLineDash([]);
    const {x,y}=path.getPointAtLength(0),cell=width/8;
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
      ctx.fillStyle=(i+j)%2?'#232b45':'#fff';
      ctx.fillRect(x+j*cell,y-width/2+i*cell,cell+.5,cell+.5);
    }
    // Cọc chỉ đường ở các mốc 1/4, 1/2 và 3/4 vòng.
    for(let k=1;k<=3;k++){
      const p=path.getPointAtLength(length*k/4);
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(angle(length*k/4));
      for(let i=-1;i<=1;i++){
        ctx.strokeStyle='#fff5a5';ctx.lineWidth=width*.065;
        ctx.beginPath();ctx.moveTo(i*cell,-cell);ctx.lineTo(i*cell+cell*.58,0);ctx.lineTo(i*cell,cell);ctx.stroke();
      }
      ctx.restore();
    }
    stage.style.setProperty('--car',Math.min(width*.68,w*.077)+'px');
    position();
  }
  function angle(s){
    const a=path.getPointAtLength(Math.max(0,s-1)),b=path.getPointAtLength(Math.min(length,s+1));
    return Math.atan2(b.y-a.y,b.x-a.x);
  }
  function place(i,f,lane,behind){
    // Chạy qua vạch đích, chừa chỗ cho xe tiếp theo trên cùng làn.
    const beyond=i===1 ? 1.28 : .46;
    let s=length*f-width*behind*(1-f)+width*beyond*Math.max(0,f*10-9);
    if(s<0)s+=length;
    if(s>length)s-=length;
    const p=path.getPointAtLength(s),a=angle(s);
    const x=p.x-Math.sin(a)*lane*width,y=p.y+Math.cos(a)*lane*width;
    cars[i].style.transform='translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+a+'rad)';
  }
  function position(){
    if(!path)return;
    const t=Math.min(1,boost/1100);
    const progress=previous+(target-previous)*t*t*(3-2*t);
    place(0,progress,0,.42);
    place(1,Math.min(1,elapsed/26000),-.31,1.03);
    place(2,Math.min(1,elapsed/32000),.31,1.03);
    place(3,Math.min(1,elapsed/39000),-.31,1.87);
  }
  function tick(now){
    if(paused || !canvas.isConnected)return;
    const dt=Math.max(0,Math.min(now-last,100));
    last=now;
    if(start)elapsed+=dt;
    boost+=dt;
    position();
    if((target<1&&elapsed<39000)||boost<1100)frame=requestAnimationFrame(tick);
    else frame=null;
  }
  function resume(){
    paused=false;last=performance.now();
    if(start&&!frame)frame=requestAnimationFrame(tick);
  }
  function pause(){paused=true;cancelAnimationFrame(frame);frame=null}
  const observer=new ResizeObserver(redraw);
  observer.observe(canvas);
  function reset(score){
    if(score%4===0){
      pause();
      lap=score/4;
      cars[0].dataset.step=0;
      stage.closest('.math-games').querySelector('.mx-title').textContent='Vòng '+(lap+1)+' · '+places[lap%places.length][0];
      start=false;elapsed=previous=target=boost=0;
      redraw();
    }
    resetInput();
  }
  function drive(step){
    previous=(step-1)/4;target=step/4;boost=0;
    cars[0].dataset.step=step;
    start=true;
    resume();
    hint(step<4?'Tăng tốc! +1':elapsed+1100<26000?'Về nhất! 🏆':'Về đích rồi! 🏁');
  }
  return {reset,drive,pause,resume,resetInput,destroy(){
    pause();observer.disconnect();Object.values(art).forEach(i=>i.onload=null);
  }};
};
