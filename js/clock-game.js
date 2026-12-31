// Hai kim dùng chung một mặt đồng hồ ở Bài học và Làm toán.
window.clockGame=function(area,time,level,{setPrompt,correct,wrong}){
  const [hour,minute]=time.split(':').map(Number);
  const words=window.mathLab.clockWords(time);
  const prompt=['Con chỉnh đồng hồ đến '+words+' nhé!'];
  const recordedWords=[String(hour),'giờ'];
  if(minute)recordedWords.push(String(minute));
  const say=()=>window.kidsAudio.speakSequence(prompt,{rate:.84,gap:70,recordedWords});
  const root=document.createElement('div');
  root.className='time-workshop';
  root.innerHTML=`
    <div class="time-face"></div>
    <div class="time-tools">
      <button class="time-listen">🔊 Nghe lại</button>
      <div class="time-select">
        <button class="choose-hour">Kim giờ</button>
        <button class="choose-minute">Kim phút</button>
      </div>
      <div class="time-message" role="status"></div>
      <button class="time-check">Kiểm tra ✓</button>
    </div>`;
  const find=sel=>root.querySelector(sel);
  const msg=find('.time-message'), check=find('.time-check'),listen=find('.time-listen');
  const selectors=[find('.choose-hour'),find('.choose-minute')];
  const svg=window.mathLab.clockSvg('10:10','adjust');
  const ns=svg.namespaceURI;
  svg.setAttribute('viewBox','-14 -14 228 228');
  svg.setAttribute('aria-label','Đồng hồ có kim giờ màu cam và kim phút màu xanh');
  const [minuteLine,hourLine]=svg.querySelectorAll('line');
  const center=svg.lastElementChild;
  const rim=svg.firstElementChild;
  rim.setAttribute('stroke','#454490');
  rim.setAttribute('stroke-width','6');
  // Số phút ngoài vành giúp bé làm quen ở ba chương đầu.
  if(level<=3)for(let i=0;i<12;i++){
    const tick=document.createElementNS(ns,'text'),angle=i*Math.PI/6;
    tick.setAttribute('x',100+Math.sin(angle)*105);
    tick.setAttribute('y',100-Math.cos(angle)*105);
    tick.setAttribute('class','minute-label');
    tick.textContent=String(i*5).padStart(2,'0');
    svg.append(tick);
  }
  const radii=[33,51];
  const hands=[hourLine,minuteLine].map((line,i)=>{
    const g=document.createElementNS(ns,'g');
    const name=i?'minute':'hour';
    g.setAttribute('class','dial-hand '+name);
    g.setAttribute('tabindex','0');
    g.setAttribute('role','slider');
    g.setAttribute('aria-label',i?'Kim phút':'Kim giờ');
    g.setAttribute('aria-valuemin',i?0:1);
    g.setAttribute('aria-valuemax',i?55:12);
    line.removeAttribute('transform');
    line.setAttribute('y2',100-radii[i]);
    line.setAttribute('stroke-width',i?6:9);
    g.append(line);
    const grip=document.createElementNS(ns,'circle');
    grip.setAttribute('cx',100);
    grip.setAttribute('cy',100-radii[i]);
    grip.setAttribute('r',7);
    grip.setAttribute('stroke-width',5);
    grip.setAttribute('fill','#fff');
    g.append(grip);
    svg.insertBefore(g,center);
    return g;
  });
  // Vẽ kim ngắn bên trên để cả hai đầu vẫn cầm được khi trùng nhau.
  svg.insertBefore(hands[0],center);
  find('.time-face').append(svg);
  area.append(root);
  let h=hour===10?9:10,m=minute===10?15:10,selected=0,drag=null,done=false;
  const instruction='Kéo hai kim theo lời cô.';
  msg.textContent=instruction;
  function render(){
    hands.forEach((hand,i)=>{
      hand.setAttribute('transform','rotate('+(i?m*6:h%12*30+m/2)+' 100 100)');
      hand.setAttribute('aria-valuenow',i?m:h);
      selectors[i].setAttribute('aria-pressed',String(i===selected));
      hand.classList.toggle('holding',i===selected&&!!drag);
    });
  }
  function select(i){
    selected=i;
    msg.textContent=i?'Kéo kim dài màu xanh.':'Kéo kim ngắn màu cam.';
    render();
  }
  function move(tick){
    if(selected)m=tick*5;
    else h=tick||12;
    msg.textContent=selected?m+' phút':h+' giờ';
    render();
  }
  selectors.forEach((b,i)=>{
    b.onclick=()=>{if(!done&&!drag)select(i)};
    hands[i].onkeydown=e=>{
      if(done||drag||!['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].includes(e.key))return;
      e.preventDefault();
      selected=i;
      move(((i?m/5:h)+(e.key==='ArrowUp'||e.key==='ArrowRight'?1:11))%12);
    };
  });
  function local(e){
    const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    const x=p.x-100,y=p.y-100;
    return {x,y,r:Math.hypot(x,y),tick:(Math.round(Math.atan2(x,-y)*6/Math.PI)+12)%12};
  }
  svg.onpointerdown=e=>{
    if(done||drag||e.button!==0)return;
    const p=local(e);
    if(p.r<10||p.r>113)return;
    e.preventDefault();
    // Khoảng cách tới đoạn kim và đầu tròn, kể cả khi hai kim chỉ gần nhau.
    const distances=[h%12*30+m/2,m*6].map((deg,i)=>{
      const x=Math.sin(deg*Math.PI/180),y=-Math.cos(deg*Math.PI/180);
      const radius=Math.min(radii[i],Math.max(0,p.x*x+p.y*y));
      return Math.hypot(p.x-radius*x,p.y-radius*y);
    });
    const near=Math.min(...distances);
    const grab=p.r<61&&near<17;
    if(grab){
      selected=distances[0]<=distances[1]?0:1;
      if(Math.abs(distances[0]-distances[1])<2)selected=p.r<=42?0:1;
    }
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:!grab};
    svg.setPointerCapture(e.pointerId);
    if(!grab)move(p.tick);else select(selected);
  };
  svg.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>4)drag.moved=true;
    const p=local(e);
    if(drag.moved&&p.r>=16)move(p.tick);
  };
  svg.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    svg.onpointermove(e);
    drag=null;
    render();
    window.kidsAudio.playPop();
  };
  svg.onlostpointercapture=svg.onpointercancel=e=>{
    if(drag?.id===e.pointerId){drag=null;render()}
  };
  listen.onclick=()=>{if(!done)say()};
  check.onclick=()=>{
    if(drag||done)return;
    if(h===hour&&m===minute){
      done=true;
      root.querySelectorAll('button').forEach(b=>b.disabled=true);
      msg.textContent='Đúng rồi! '+time;
      correct(check,[words]);
    }else{
      const hint=h===hour?'Con chỉnh lại kim phút nhé!':m===minute?'Con chỉnh lại kim giờ nhé!':'Con nghe lại rồi chỉnh cả hai kim nhé!';
      if(h===hour||m===minute)select(h===hour?1:0);
      msg.textContent=hint;
      wrong(check,[hint]);
    }
  };
  render();
  setPrompt('Kim ngắn chỉ giờ, kim dài chỉ phút.',prompt,say);
};
