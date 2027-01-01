// Ba sân chơi toán dùng chung ví, kỷ lục, đồng hồ và giọng đọc ngoại tuyến.
(() => {
  const MG = window.minigame;
  const audio = window.kidsAudio;
  const { makeTimer } = window.minigameMore.helpers;
  const games = [
    { id:'rally', name:'Đua xe tính nhanh', image:'automobile', icon:'🚗' },
    { id:'goal', name:'Siêu sao sút bóng', image:'soccer-ball', icon:'⚽' },
    { id:'gelato', name:'Tiệm kem cầu vồng', image:'soft-ice-cream', icon:'🍦' }
  ];
  const range = (lo, hi) => Array.from({length:hi-lo+1}, (_,i)=>lo+i);
  const pick = items => items[Math.floor(Math.random()*items.length)];
  function shuffle(items) {
    const copy = [...items];
    for(let i=copy.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [copy[i],copy[j]]=[copy[j],copy[i]];
    }
    return copy;
  }

  // Các bộ đề tăng độ khó sau mỗi bốn điểm. Mỗi bộ xáo một lần rồi rút dần.
  function problems(id, tier) {
    const bank=[];
    if(id==='gelato'){
      const count=tier===2?3:2;
      const lo=tier===0?12:21, hi=tier===0?19:30;
      for(let a=3;a<=12;a++)for(let b=a+1;b<=17;b++){
        for(const c of count===2?[0]:range(b+1,18)){
          const total=a+b+c;
          if(total>=lo && total<=hi)bank.push({total, pair:c?[a,b,c]:[a,b]});
        }
      }
    }else if(id==='rally'){
      if(tier===0){
        for(let a=4;a<=9;a++)for(let b=a+1;b<=9;b++){
          if(a+b>10){
            const [x,y]=shuffle([a,b]);
            bank.push({terms:[x,'+',y,'=','?'],answer:a+b});
          }
        }
      }else{
        for(let a=12;a<=24;a++)for(let b=4;b<=9;b++){
          const sum=a+b;
          if(sum<20 || sum>30 || a%10+b<10)continue;
          if(tier===1)bank.push({terms:[a,'+',b,'=','?'],answer:sum});
          else {
            bank.push({terms:['?','+',b,'=',sum],answer:a});
            const c=pick(range(3,8).filter(n=>n!==b));
            bank.push({terms:[a,'+',b,'−',c,'=','?'],answer:sum-c});
          }
        }
      }
    }else{
      for(let a=tier===0?16:21;a<=(tier===0?20:30);a++)for(let b=4;b<=9;b++){
        const diff=a-b;
        if(diff<11 || (tier>0 && a%10>=b))continue;
        if(tier<2)bank.push({terms:[a,'−',b,'=','?'],answer:diff});
        else{
          bank.push({terms:[a,'−','?','=',b],answer:diff});
          const c=pick(range(3,8).filter(n=>n!==b));
          if(diff+c<=30)bank.push({terms:[a,'−',b,'+',c,'=','?'],answer:diff+c});
        }
      }
    }
    return shuffle(bank);
  }
  function draw(game) {
    const tier=Math.min(2,Math.floor(score/4));
    if(game.tier!==tier || !game.deck.length){
      game.tier=tier;
      game.deck=problems(game.id,tier);
    }
    // Luân phiên tìm số thiếu và tính hai bước ở chặng khó nhất.
    const eligible=p=>tier<2 || p.pair || p.terms.length===(score%2?7:5);
    let index=game.deck.findIndex(p=>eligible(p)&&(p.total??p.answer)!==game.last);
    if(index<0)index=game.deck.findIndex(eligible);
    const [q]=game.deck.splice(Math.max(0,index),1);
    game.last=q.total??q.answer;
    if(q.pair){
      const others=shuffle(range(3,tier?18:12).filter(n=>!q.pair.includes(n)));
      q.choices=shuffle([...q.pair,...others.slice(0,5-q.pair.length)]);
      q.terms=q.pair.length===2?['?','+','?','=',q.total]:['?','+','?','+','?','=',q.total];
    }else if(game.id!=='rally'){
      const near=range(Math.max(10,q.answer-3),Math.min(30,q.answer+3)).filter(n=>n!==q.answer);
      q.choices=shuffle([q.answer,...shuffle(near).slice(0,2)]);
    }
    return q;
  }
  const img=(asset,cls='')=>'<img draggable="false" alt="" class="'+cls+'" src="icons/pi26/'+asset+'.png">';
  const lobby=document.getElementById('mgLobby');
  const view=document.createElement('section');
  view.dataset.view='mathGames';
  view.className='mg-play is-hidden math-games';
  view.innerHTML=`
    <div class="mg-topbar">
      <button class="ls-home mx-home" aria-label="Kết thúc lượt chơi">🏠</button>
      <strong class="mx-title"></strong>
      <button class="ls-home ls-replay mx-speak" aria-label="Nghe lại phép tính">🔊</button>
      <div class="mg-timer"><div class="mg-timer-fill"></div></div>
      <div class="mg-score"></div>
    </div>
    <div class="mx-stage"></div>`;
  lobby.after(view);
  const find=sel=>view.querySelector(sel);
  const stage=find('.mx-stage');
  const timer=makeTimer(find('.mg-timer-fill'),finish);
  let game, score, question, locked, pending, delay, chosen;
  let rally;
  const available=()=>timer.active() && !locked;
  const coach=window.createGameCoach(view,timer,explain,guiding=>{
    if(guiding)rally?.pause();
    else if(timer.active())rally?.resume();
  });
  const chooseScoops=()=>[question.pair.length===2?
    'Con kéo hai viên kem lên chiếc bánh ốc quế.':
    'Con kéo ba viên kem lên chiếc bánh ốc quế nhé!','.mx-counter .mx-choices,.mx-wafer'];
  function explain(){
    if(!available())return;
    let steps;
    if(rally){
      steps=[
        ['Xe màu đỏ là xe của con.','.rx-car.mx-red'],
        find('.rx-paper').hidden?
          ['Con tính nhẩm, rồi kéo nút đỏ đến số con vừa tính.','.rx-shift input']:
          ['Con viết mỗi ô một chữ số nhé!','.rx-paper canvas'],
        ['Bấm nút ga màu xanh để xe chạy nhé!','.rx-go']
      ];
    }else if(game.id==='goal'){
      steps=[
        ['Con tính xem dấu hỏi là số mấy nhé!','.mx-formula'],
        ['Đặt ngón tay lên quả bóng.','.mx-ball'],
        ['Vuốt bóng vào ô có kết quả đúng nhé!','.mx-net .mx-choice']
      ];
    }else{
      steps=[chooseScoops(),['Cộng các số trên kem lại cho bằng số bạn muốn nhé!','.mx-formula']];
      if(chosen.length)steps.push(['Bấm mũi tên cong để bỏ viên kem vừa lấy.','.mx-undo']);
    }
    coach.play(steps,{guide:true,done:say});
  }
  const speak=parts=>audio.speakSequence(parts.map(String),{preferRecorded:true,vietnameseOnly:true,gap:90});
  function say(){
    if(!available())return;
    coach.stop();
    const words={'+':'cộng','−':'trừ','?':'số mấy','=':'bằng'};
    const parts=question.terms.map(n=>words[n]||n);
    if(parts.at(-1)==='số mấy')parts.splice(-2,2,'bằng mấy');
    speak(parts);
  }
  function after(ms,action){
    locked=true;
    pending=action;
    delay=setTimeout(()=>{
      if(!timer.active())return;
      pending=null;
      locked=false;
      action();
    },ms);
  }
  function finish(expired=false){
    if(!timer.running)return;
    cancelDrag();
    timer.stop();
    coach.stop();
    rally?.destroy();
    rally=null;
    clearTimeout(delay);
    pending=null;
    locked=true;
    audio.stopAll();
    stage.replaceChildren();
    MG.showResult({score,bestKey:game.key,unit:'điểm',verb:'Con được',icon:game.icon,autoReturn:expired});
  }
  function resume(){
    timer.resume();
    rally?.resume();
    if(pending){
      clearTimeout(delay);
      const action=pending;
      pending=null;
      locked=false;
      action();
    }else say();
  }
  find('.mx-home').onclick=()=>finish();
  find('.mx-speak').onclick=say;
  function updateScore(){find('.mg-score').textContent='⭐ '+score}
  function start(which){
    game=which;
    locked=false;
    score=0;
    updateScore();
    find('.mx-title').textContent=game.name;
    MG.showView('mathGames');
    timer.start();
    stage.className='mx-stage mx-'+game.id;
    if(game.id==='rally')rally=createRally(stage,audio,answer,available,explain,coach.stop);
    else stage.innerHTML=game.id==='goal'?goalScene():shopScene();
    next();
  }
  const slots=()=>question.terms.map(t=>t==='?'?'<b class="mx-blank">?</b>':'<span>'+t+'</span>').join('');
  function next(){
    question=draw(game);
    chosen=[];
    stage.classList.remove('mx-right','mx-wrong','mx-moving','mx-finish');
    find('.mx-formula').innerHTML=slots();
    if(rally){rally.reset(score);if(!score)explain();else say();return}
    const choices=find('.mx-choices');
    choices.replaceChildren();
    if(game.id==='goal'){
      hint('Vuốt bóng vào ô đúng');
    }else{
      hint('Chọn '+question.pair.length+' viên kem');
      find('.mx-customer').src='icons/pi26/'+['panda','pig-face','fox','rabbit-face','bear'][score%5]+'.png';
      clearScoops();
    }
    question.choices.forEach((value,i)=>{
      const button=document.createElement('button');
      button.className='mx-choice';
      button.textContent=value;
      if(game.id==='gelato'){
        button.classList.add('mx-scoop');
        button.dataset.flavor=i;
        button.setAttribute('aria-label','Kem số '+value);
        button.onclick=()=>addScoop(value,button);
      }else button.onclick=()=>answer(value,button,i);
      choices.append(button);
    });
    if(!score)explain();
    else if(game.id==='gelato'&&score===8)coach.play([chooseScoops()],{guide:true,done:say});
    else say();
  }
  function hint(text){find('.mx-hint').textContent=text}
  // Bé có thể vuốt bóng, kéo kem hoặc chạm nhanh như trước.
  let drag, ignoreClick=false;
  function cancelDrag(){
    if(!drag)return;
    drag.copy.remove();
    drag.item.classList.remove('mx-held');
    drag=null;
    stage.classList.remove('mx-aim');
  }
  stage.addEventListener('click',e=>{
    if(ignoreClick&&e.detail){e.stopImmediatePropagation();ignoreClick=false}
  },true);
  stage.onpointerdown=e=>{
    ignoreClick=false;
    if(available()&&e.target.closest('button,input,canvas,.mx-ball'))coach.stop();
    const item=e.target.closest('.mx-ball, .mx-counter button:enabled');
    if(!available()||!e.isPrimary||!item||drag)return;
    const copy=item.cloneNode(true);
    const rect=item.getBoundingClientRect();
    copy.className=item.matches('.mx-ball')?'mx-floating':'mx-scoop mx-floating';
    Object.assign(copy.style,{width:rect.width+'px',height:rect.height+'px',fontSize:getComputedStyle(item).fontSize});
    copy.tabIndex=-1;
    drag={item,copy,x:e.clientX,y:e.clientY,id:e.pointerId};
    item.setPointerCapture(e.pointerId);
  };
  stage.onpointermove=e=>{
    if(drag?.id!==e.pointerId || !available())return;
    const {item,copy,x,y}=drag;
    if(!copy.isConnected){
      if(Math.hypot(e.clientX-x,e.clientY-y)<8)return;
      stage.append(copy);
      item.classList.add('mx-held');
      stage.classList.add('mx-aim');
      ignoreClick=true;
    }
    const r=stage.getBoundingClientRect();
    copy.style.transform='translate('+(e.clientX-r.x)+'px,'+(e.clientY-r.y)+'px) translate(-50%,-50%)';
  };
  stage.onpointercancel=stage.onlostpointercapture=cancelDrag;
  stage.onpointerup=e=>{
    if(drag?.id!==e.pointerId)return;
    const {item,copy,x,y}=drag;
    const moved=copy.isConnected;
    cancelDrag();
    if(!available()||!moved)return;
    if(game.id==='goal'){
      const goal=find('.mx-net').getBoundingClientRect();
      const rise=y-e.clientY;
      if(rise<30)return;
      const aim=x+(e.clientX-x)*Math.max(1,(y-goal.y-goal.height*.3)/rise);
      const index=Math.max(0,Math.min(2,Math.floor(3*(aim-goal.x)/goal.width)));
      const target=find('.mx-choices').children[index];
      answer(Number(target.textContent),target,index);
    }else{
      const cone=find('.mx-cone').getBoundingClientRect();
      const distance=Math.abs(e.clientX-(cone.left+cone.width/2));
      if(e.clientY<cone.bottom+12&&distance<cone.width*.85)addScoop(Number(item.textContent),item);
      else {hint('Kéo viên kem lên ốc quế');coach.play([chooseScoops()])}
    }
  };
  function miss(button,reset){
    button.classList.add('missed');
    stage.classList.add('mx-wrong');
    audio.playBoing();
    speak(['Chưa đúng rồi, con tính lại cùng cô nhé!']);
    after(1100,()=>{
      stage.classList.remove('mx-wrong');
      button.classList.remove('missed');
      reset?.();
    });
  }
  function win(button,ms=1000){
    score++;
    updateScore();
    stage.classList.add('mx-right');
    button.classList.add('hit');
    audio.stopAll();
    if(score%4===0){
      audio.playCelebration();
      window.spawnConfetti?.();
    }else audio.playPop();
    after(ms,next);
  }
  // Hiệu ứng ngắn theo chuyển động. Giảm âm trước khi cô đọc câu kế.
  function motionSound(engine){
    const ctx=audio.ctx;
    if(ctx?.state!=='running')return;
    const src=ctx.createOscillator(), volume=ctx.createGain(), t=ctx.currentTime;
    const duration=engine ? .73 : .19;
    src.type=engine?'triangle':'sine';
    src.frequency.setValueAtTime(engine?72:180,t);
    if(engine)src.frequency.exponentialRampToValueAtTime(225,t+.4);
    src.frequency.exponentialRampToValueAtTime(engine?105:45,t+duration);
    volume.gain.setValueAtTime(0,t);
    volume.gain.linearRampToValueAtTime(engine ? .14 : .23,t+.02);
    volume.gain.exponentialRampToValueAtTime(.001,t+duration);
    src.connect(volume).connect(ctx.destination);
    src.start(t);
    src.stop(t+duration);
  }
  function answer(value,button,index){
    if(!available())return;
    coach.stop();
    const ok=value===question.answer;
    if(game.id==='goal'){
      motionSound(false);
      stage.style.setProperty('--aim',index-1);
      stage.style.setProperty('--dive',ok?(index===0?1:-1):index-1);
    }
    if(!ok){
      hint(game.id==='rally'?'Xe đỏ chờ con tính lại nhé!':'Thủ môn bắt được rồi!');
      return miss(button,()=>rally?rally.resetInput():hint('Vuốt bóng vào ô đúng'));
    }
    find('.mx-blank').textContent=value;
    if(rally){
      const step=score%4+1;
      rally.drive(step);
      motionSound(true);
      win(button,step===4?2000:1200);
    }
    else{
      hint('Vào rồi! +1');
      win(button,1150);
    }
  }

  function goalScene(){
    return `<div class="mx-sky"><div class="mx-formula"></div></div>
      <div class="mx-crowd"></div>
      <div class="mx-pitch"></div>
      <div class="mx-net">
        <div class="mx-choices"></div>
        <div class="mx-keeper">${img('fox')}<b>1</b></div>
      </div>
      <div class="mx-hint"></div>
      ${img('soccer-ball','mx-ball')}`;
  }

  function shopScene(){
    return `<div class="mx-awning"></div>
      <div class="mx-order">
        ${img('panda','mx-customer')}
        <div class="mx-ticket"><div class="mx-hint"></div><div class="mx-formula"></div></div>
      </div>
      <div class="mx-cone"><div class="mx-wafer"></div><div class="mx-stack"></div></div>
      <button class="mx-undo" aria-label="Bỏ viên kem vừa chọn">↶</button>
      <div class="mx-counter"><div class="mx-choices"></div></div>`;
  }
  function clearScoops(){
    chosen=[];
    find('.mx-stack').replaceChildren();
    find('.mx-undo').disabled=true;
    find('.mx-undo').onclick=undo;
    view.querySelectorAll('.mx-choice').forEach(b=>b.disabled=false);
    find('.mx-formula').innerHTML=slots();
  }
  function undo(){
    if(!available() || !chosen.length)return;
    coach.stop();
    audio.playPop();
    chosen.pop().disabled=false;
    view.querySelectorAll('.mx-blank')[chosen.length].textContent='?';
    find('.mx-stack').lastChild.remove();
    find('.mx-undo').disabled=!chosen.length;
  }
  function addScoop(n,button){
    if(!available() || button.disabled)return;
    coach.stop();
    audio.playPop();
    button.disabled=true;
    view.querySelectorAll('.mx-blank')[chosen.length].textContent=n;
    chosen.push(button);
    const scoop=document.createElement('b');
    scoop.className='mx-scoop';
    scoop.dataset.flavor=button.dataset.flavor;
    scoop.textContent=n;
    find('.mx-stack').append(scoop);
    if(chosen.length<question.pair.length){
      find('.mx-undo').disabled=false;
      return;
    }
    find('.mx-undo').disabled=true;
    const sum=chosen.reduce((s,b)=>s+Number(b.textContent),0);
    if(sum===question.total){
      hint('Đúng món rồi! +1');
      win(button,1250);
    }else{
      hint(sum<question.total?'Tổng còn thiếu!':'Tổng lớn quá!');
      miss(button,()=>{
        clearScoops();
        hint('Chọn '+question.pair.length+' viên kem');
      });
    }
  }

  const cards=document.createDocumentFragment();
  for(const entry of games){
    entry.key='beHocVui.'+entry.id+'Best.v1';
    const card=document.createElement('button');
    card.className='mg-card ready mx-card mx-'+entry.id;
    card.dataset.bestKey=entry.key;
    card.innerHTML=`<span class="mg-card-icon">${img(entry.image)}</span>
      <span class="mg-card-title">${entry.name}</span>
      <span class="mg-card-cost">🔑 x1 · ⏱️ 2 phút</span>
      <span class="mg-card-best"></span>`;
    cards.append(card);
    MG.register({
      card, start:()=>start(entry), isRunning:()=>game===entry&&timer.running,
      pause(){timer.pause();coach.stop();cancelDrag();rally?.pause()}, resume, stop:()=>finish()
    });
  }
  lobby.querySelector('.mg-cards').prepend(cards);
})();
