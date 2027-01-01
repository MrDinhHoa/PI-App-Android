// Tự lập trình hành trình cho rô-bốt. Không ép bé đi theo một đáp án định sẵn.
(() => {
  const MG=window.minigame, audio=window.kidsAudio;
  const lobby=document.getElementById('mgLobby');
  const bestKey='beHocVui.treasureBest.v1';
  const card=document.createElement('button');
  card.className='mg-card ready mx-card rb-card';
  card.dataset.bestKey=bestKey;
  const pic=(name,cls='')=>'<img class="'+cls+'" draggable="false" alt="" src="icons/pi26/'+name+'.png">';
  card.innerHTML=`<span class="mg-card-icon">${pic('robot')}</span>
    <span class="mg-card-title">Robot tìm kho báu</span>
    <span class="mg-card-cost">🔑 x1 · ⏱️ 2 phút</span><span class="mg-card-best"></span>`;
  lobby.querySelector('.mx-rally').after(card);
  const dirs=[
    [1,0,'→','bên phải'],[0,1,'↓','phía dưới'],[-1,0,'←','bên trái'],[0,-1,'↑','phía trên']
  ];
  const view=document.createElement('section');
  view.dataset.view='treasure';
  view.className='mg-play rb-play is-hidden';
  view.innerHTML=`
    <div class="mg-topbar">
      <button class="ls-home rb-stop" aria-label="Kết thúc lượt chơi">🏠</button>
      <strong class="mx-title">Robot tìm kho báu</strong>
      <button class="ls-home ls-replay rb-help" aria-label="Nghe gợi ý hoặc nghe lại đường đi">🔊</button>
      <div class="mg-timer"><div class="mg-timer-fill"></div></div><div class="mg-score"></div>
    </div>
    <div class="rb-island">
      <div class="rb-sea">
        <div class="rb-map">
          <div class="rb-tiles"></div>
          <svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline/></svg>
          ${pic('robot','rb-bot')}
          <span class="rb-finger" aria-hidden="true">👆</span>
        </div>
      </div>
      <div class="rb-plan">
        <div class="rb-objective"></div>
        <div class="rb-tip" role="status"></div>
        <div class="rb-steps" aria-label="Đường đi của robot"></div>
        <div class="rb-arrows">${[2,3,1,0].map(n=>`<button data-dir="${n}" aria-label="${dirs[n][3]}">${dirs[n][2]}</button>`).join('')}</div>
        <div class="rb-actions">
          <button class="rb-reset" aria-label="Xóa đường đi">↺</button>
          <button class="rb-undo" aria-label="Lùi một bước">⌫</button>
          <button class="rb-run">▶ Chạy</button>
        </div>
      </div>
    </div>`;
  lobby.after(view);
  const find=s=>view.querySelector(s);
  const timer=window.minigameMore.helpers.makeTimer(find('.mg-timer-fill'),end);
  const coach=window.createGameCoach(view,timer,explain);
  const map=find('.rb-map'), tiles=find('.rb-tiles'), bot=find('.rb-bot'), strip=find('.rb-steps');
  const random=n=>Math.floor(Math.random()*n);
  const speak=parts=>audio.speakSequence(parts,{preferRecorded:true,vietnameseOnly:true,gap:100});
  let board,score,moves,route,phase,trace,drag,queued,job,visited;
  const tip=text=>find('.rb-tip').textContent=text;
  const active=()=>timer.active()&&phase==='plan';
  const X=n=>n%board.w,Y=n=>Math.floor(n/board.w);
  function neighbor(from,dir){
    const [dx,dy]=dirs[dir],x=X(from)+dx,y=Y(from)+dy;
    return x<0||y<0||x>=board.w||y>=board.h?-1:y*board.w+x;
  }
  // Tìm đường ngắn nhất trong trạng thái (ô hiện tại, những chìa khóa đã lấy).
  // Chỉ nhận bản đồ giải được, tăng dần độ dài và số chìa.
  function shortest(){
    const queue=[[board.start,0,0]],seen=new Set();
    for(let i=0;i<queue.length;i++){
      const [from,mask,d,first]=queue[i];
      for(let dir=0;dir<4;dir++){
        const to=neighbor(from,dir);
        if(to<0||board.walls.has(to))continue;
        const key=board.keys.indexOf(to);
        const next=key<0?mask:mask|(1<<key);
        if(to===board.end && next===(1<<board.keys.length)-1){
          board.first=first??dir;
          return d+1;
        }
        const id=to*4+next;
        if(!seen.has(id)){seen.add(id);queue.push([to,next,d+1,first??dir])}
      }
    }
    return Infinity;
  }
  function generate(){
    const tier=Math.min(2,Math.floor(score/2));
    const w=5+tier,h=tier===2?5:4;
    for(let trial=0;trial<100;trial++){
      const ids=Array.from({length:w*h},(_,i)=>i);
      const draw=()=>ids.splice(random(ids.length),1)[0];
      board={w,h,start:draw(),end:draw(),keys:[draw()],walls:new Set()};
      if(tier===2)board.keys.push(draw());
      for(let i=0;i<4+tier*2;i++)board.walls.add(draw());
      const shortestPath=shortest();
      if(shortestPath>=4+tier*2 && shortestPath<=6+tier*2){
        board.limit=shortestPath+(tier===0?2:0);
        return;
      }
    }
    board={w:5,h:4,start:15,end:4,keys:[7],walls:new Set([2,6,11,13,14]),limit:9,first:3};
  }
  function later(fn,ms){
    queued=fn;
    job=setTimeout(()=>{
      if(!timer.active())return;
      queued=null;
      fn();
    },ms);
  }
  function place(n){
    bot.style.left=(X(n)+.5)*100/board.w+'%';
    bot.style.top=(Y(n)+.5)*100/board.h+'%';
  }
  function resetBot(){
    visited=new Set();
    for(const k of board.keys)tiles.children[k].classList.remove('taken');
    place(board.start);
    find('.rb-objective').innerHTML=`<span>Màn ${score+1}</span>
      <b>${pic('key')} × ${board.keys.length} <i>→</i> ${pic('locked')}</b>`;
  }
  function renderPlan(){
    const blocked=phase!=='plan';
    map.classList.toggle('running',blocked);
    for(const b of view.querySelectorAll('.rb-plan button'))b.disabled=blocked||(!moves.length&&!b.hasAttribute('data-dir'));
    for(const e of tiles.children)e.classList.remove('tail');
    tiles.children[route.at(-1)].classList.add('tail');
    map.querySelector('polyline').setAttribute('points',route.map(n=>
      [(X(n)+.5)*100/board.w,(Y(n)+.5)*100/board.h].join(',')).join(' '));
    strip.replaceChildren();
    for(let i=0;i<board.limit;i++){
      const chip=document.createElement('span');
      if(i<moves.length)chip.textContent=dirs[moves[i]][2];
      strip.append(chip);
    }
    if(!blocked)tip(moves.length?'Còn '+(board.limit-moves.length)+' bước · Nhấn Chạy để thử':'Vẽ từ robot qua chìa khóa đến rương');
  }
  function level(){
    generate();
    phase='plan';moves=[];route=[board.start];
    find('.mg-score').textContent='⭐ '+score;
    map.style.setProperty('--cols',board.w);
    map.style.setProperty('--rows',board.h);
    const [dx,dy]=dirs[board.first];
    const finger=find('.rb-finger');
    finger.style.left=(X(board.start)+.5)*100/board.w+'%';
    finger.style.setProperty('--origin-y',(Y(board.start)+.5)*100/board.h+'%');
    finger.style.setProperty('--dx',dx*100/board.w+'%');
    finger.style.setProperty('--dy',dy*100/board.h+'%');
    tiles.replaceChildren();
    const obstacles=['deciduous-tree','rock','palm-tree','mushroom'];
    for(let i=0;i<board.w*board.h;i++){
      const cell=document.createElement('div');
      let type='path';
      if(board.walls.has(i)){type='wall';cell.innerHTML=pic(obstacles[(i+score)%obstacles.length])}
      if(i===board.start)type='start';
      if(board.keys.includes(i)){type='key';cell.innerHTML=pic('key')}
      if(i===board.end){type='chest';cell.innerHTML='<i>'+pic('locked')+'</i>'}
      cell.className='rb-cell '+type;
      tiles.appendChild(cell);
    }
    resetBot();renderPlan();
    if(!score)explain();
    else if(score===4&&board.keys.length===2)coach.play([twoKeys],{guide:true});
  }
  const twoKeys=['Con nhớ lấy đủ hai chìa khóa nhé!','.rb-cell.key'];
  const pressRun=['Bấm nút màu xanh để rô bốt chạy nhé!','.rb-run'];
  const needKey=['Còn thiếu chìa khóa, con nhớ đi qua ô có chìa khóa nhé!','.rb-cell.key:not(.taken)'];
  const needChest=['Con vẽ tiếp đến rương kho báu nhé!','.rb-cell.chest'];
  const outOfSteps=['Hết bước rồi, con bấm mũi tên cong để vẽ lại nhé!','.rb-reset'];
  function explain(replay=false){
    if(!active())return;
    const steps=[
      ['Con đặt ngón tay lên rô bốt nhé!','.rb-cell.start'],
      ['Kéo ngón tay qua từng ô để lấy chìa khóa vàng.','.rb-cell.key'],
      ['Rồi vẽ tiếp đến rương kho báu.','.rb-cell.chest'],
      pressRun
    ];
    if(board.keys.length===2)steps.splice(2,0,twoKeys);
    if(replay)steps.push(['Con cũng có thể bấm các mũi tên để chỉ đường.','.rb-arrows button']);
    coach.play(steps,{guide:true});
  }
  function help(){
    if(!active())return;
    coach.stop();
    if(moves.length){
      coach.play(moves.map((d,i)=>[dirs[d][3],'.rb-steps span:nth-child('+(i+1)+')']),{guide:true});
      tip('Nghe từng bước rồi nhấn Chạy');
    }else{
      const direction=dirs[board.first];
      tip('Gợi ý bước đầu tiên  '+direction[2]);
      const cell=neighbor(board.start,board.first)+1;
      coach.play([[direction[3],'.rb-cell:nth-child('+cell+'),[data-dir="'+board.first+'"]']]);
    }
  }
  function undo(){
    if(!active()||!moves.length)return;
    coach.stop();
    moves.pop();route.pop();
    audio.playPop();renderPlan();
  }
  function append(dir){
    if(!active())return;
    if(moves.length>=board.limit){coach.play([outOfSteps]);return}
    const n=neighbor(route.at(-1),dir);
    if(n<0||board.walls.has(n)){
      tip(n<0?'Đến mép đảo rồi!':'Có vật cản, con đi vòng nhé!');
      audio.playBoing();
      coach.play([n<0?['Con thử đi sang ô bên cạnh nhé!','.rb-cell.tail']:
        ['Có vật cản rồi, con đi vòng nhé!','.rb-cell:nth-child('+(n+1)+')']]);
      if(n>=0)tiles.children[n].animate([{transform:'rotate(-8deg)'},{transform:'rotate(8deg)'},{transform:'none'}],220);
      return;
    }
    coach.stop();
    moves.push(dir);route.push(n);
    renderPlan();audio.playPop();
    const keysReady=board.keys.every(k=>route.includes(k));
    if(n===board.end&&keysReady){
      tip('Đủ chìa khóa rồi · Nhấn Chạy');
      coach.play([pressRun]);
    }else if(moves.length===board.limit){
      tip('Hết bước rồi · Bấm ↺ để vẽ lại');
      coach.play([outOfSteps]);
    }else if(n===board.end)coach.play([needKey]);
    else if(keysReady&&board.keys.includes(n))coach.play([needChest]);
  }
  // Có thể nối các ô bằng ngón tay, chạm ô kề hoặc kéo từng lệnh vào khay.
  function traceTo(e){
    const box=map.getBoundingClientRect();
    const x=Math.floor((e.clientX-box.left)*board.w/box.width);
    const y=Math.floor((e.clientY-box.top)*board.h/box.height);
    if(x<0||y<0||x>=board.w||y>=board.h)return;
    const goal=y*board.w+x;
    if(goal===trace.last)return;
    trace.last=goal;
    const from=route.at(-1);
    if(x!==X(from)&&y!==Y(from)){
      if(e.type==='pointerdown')coach.play([['Con thử đi sang ô bên cạnh nhé!','.rb-cell.tail']]);
      return;
    }
    const dir=x>X(from)?0:x<X(from)?2:y>Y(from)?1:3;
    while(goal!==route.at(-1)){
      // Cho phép quay lại qua ô cũ sau khi lấy chìa trong ngõ cụt.
      const len=moves.length;
      append(dir);
      if(len===moves.length)break;
    }
  }
  map.onpointerdown=e=>{
    if(!active()||!e.isPrimary)return;
    trace={id:e.pointerId};
    map.setPointerCapture(e.pointerId);
    traceTo(e);
  };
  map.onpointermove=e=>{if(active()&&trace?.id===e.pointerId)traceTo(e)};
  map.onpointercancel=map.onlostpointercapture=map.onpointerup=()=>{trace=null};
  function cancelDrag(){
    drag?.ghost.remove();drag=null;trace=null;
  }
  for(const btn of view.querySelectorAll('[data-dir]')){
    const dir=Number(btn.dataset.dir);
    btn.onclick=e=>{if(!e.detail)append(dir)};
    btn.onpointerdown=e=>{
      if(!active()||!e.isPrimary)return;
      cancelDrag();
      btn.setPointerCapture(e.pointerId);
      const ghost=document.createElement('div');
      ghost.className='rb-ghost';ghost.textContent=dirs[dir][2];
      document.body.append(ghost);
      drag={ghost,id:e.pointerId};
      btn.onpointermove(e);
    };
    btn.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      drag.ghost.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)';
    };
    btn.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      cancelDrag();
      const el=document.elementFromPoint(e.clientX,e.clientY);
      if(btn.contains(el)||strip.contains(el)||map.contains(el))append(dir);
    };
    btn.onpointercancel=btn.onlostpointercapture=cancelDrag;
  }
  function run(){
    if(!active()||!moves.length)return;
    coach.stop();
    phase='run';cancelDrag();audio.stopAll();
    renderPlan();tip('Robot đang đi…');
    let index=0;
    function step(){
      const n=route[++index];
      place(n);audio.playPop();
      strip.children[index-1].classList.add('done');
      later(()=>{
        if(board.keys.includes(n)&&!visited.has(n)){
          visited.add(n);tiles.children[n].classList.add('taken');
          audio.playBoing();tip('Đã lấy '+visited.size+'/'+board.keys.length+' chìa khóa!');
        }
        if(n===board.end&&visited.size===board.keys.length){
          phase='win';score++;
          find('.mg-score').textContent='⭐ '+score;
          tip('Mở được kho báu rồi! +1');
          tiles.children[n].innerHTML=pic('trophy');
          tiles.children[n].classList.add('opened');
          audio.playCelebration();window.spawnConfetti?.();speak(['Con giỏi quá!']);
          later(level,1450);
        }else if(index<moves.length)step();
        else{
          tip(visited.size<board.keys.length?'Con nhớ lấy đủ chìa khóa nhé!':'Sắp đến rương rồi!');
          coach.play([moves.length===board.limit?outOfSteps:visited.size<board.keys.length?needKey:needChest]);
          later(()=>{phase='plan';resetBot();renderPlan()},1150);
        }
      },400);
    }
    step();
  }
  function end(expired=false){
    if(!timer.running)return;
    coach.stop();
    timer.stop();cancelDrag();clearTimeout(job);queued=null;
    audio.stopAll();
    MG.showResult({score,bestKey,verb:'Con được',unit:'điểm',icon:'🤖',autoReturn:expired});
  }
  find('.rb-undo').onclick=undo;
  find('.rb-reset').onclick=()=>{if(active()){coach.stop();moves=[];route=[board.start];audio.playPop();renderPlan()}};
  find('.rb-run').onclick=run;
  find('.rb-stop').onclick=()=>end();
  find('.rb-help').onclick=()=>help();
  MG.register({card,start(){
    score=0;MG.showView('treasure');timer.start();level();
  },pause(){timer.pause();coach.stop();cancelDrag();clearTimeout(job)},resume(){
    timer.resume();if(queued){clearTimeout(job);later(queued,350)}
  },isRunning:()=>timer.running,stop:()=>end()});
})();
