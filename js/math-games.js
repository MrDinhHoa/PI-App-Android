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
    }else{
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
  let rivalStart, raceFrame;
  const available=()=>timer.active() && !locked;
  const speak=parts=>audio.speakSequence(parts.map(String),{preferRecorded:true,vietnameseOnly:true,gap:90});
  function say(){
    if(!available())return;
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
    timer.stop();
    cancelAnimationFrame(raceFrame);
    clearTimeout(delay);
    pending=null;
    locked=true;
    audio.stopAll();
    stage.replaceChildren();
    MG.showResult({score,bestKey:game.key,unit:'điểm',verb:'Con được',icon:game.icon,autoReturn:expired});
  }
  function resume(){
    timer.resume();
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
    stage.innerHTML=game.id==='rally'?rallyScene():game.id==='goal'?goalScene():shopScene();
    next();
  }
  const slots=()=>question.terms.map(t=>t==='?'?'<b class="mx-blank">?</b>':'<span>'+t+'</span>').join('');
  function next(){
    question=draw(game);
    chosen=[];
    stage.classList.remove('mx-right','mx-wrong','mx-moving','mx-finish');
    find('.mx-formula').innerHTML=slots();
    const choices=find('.mx-choices');
    choices.replaceChildren();
    if(game.id==='rally'){
      if(score%4===0)resetRace();
      hint('Chọn đúng để xe đỏ tiến lên');
    }else if(game.id==='goal'){
      hint('Chạm vào ô đúng để sút bóng');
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
    say();
  }
  function hint(text){find('.mx-hint').textContent=text}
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
    const ok=value===question.answer;
    if(game.id==='goal'){
      motionSound(false);
      stage.style.setProperty('--aim',index-1);
      stage.style.setProperty('--dive',ok?(index===0?1:-1):index-1);
    }
    if(!ok){
      hint(game.id==='rally'?'Xe đỏ chờ con tính lại nhé!':'Thủ môn bắt được rồi!');
      return miss(button,()=>hint(game.id==='rally'?'Chọn đúng để xe đỏ tiến lên':'Chạm vào ô đúng để sút bóng'));
    }
    find('.mx-blank').textContent=value;
    if(game.id==='rally')drive(button);
    else{
      hint('Vào rồi! +1');
      win(button,1150);
    }
  }

  // Mỗi vòng là bốn lần tăng tốc. Xe thỏ chạy theo thời gian thực còn lại của lượt.
  function kart(driver,cls){
    return `<div class="mx-kart ${cls}">
      ${img(driver,'mx-driver')}
      <svg viewBox="0 0 180 100" aria-hidden="true">
        <ellipse cx="91" cy="92" rx="83" ry="6" fill="#111d483d"/>
        <path d="M22 70L10 34H34L59 60H95L111 48L154 55Q172 57 175 78L164 86H20L9 76Z" fill="var(--dark)"/>
        <path d="M5 36V29Q5 24 13 24H37Q44 24 44 30V36Z M11 67Q18 46 43 46L63 57H97L112 47L153 53Q170 54 175 74H11Z" fill="var(--paint)"/>
        <path d="M14 29H38M65 61L96 61L113 51L147 56" fill="none" stroke="#fff9" stroke-linecap="round" stroke-width="4"/>
        <path d="M143 73Q141 58 157 60Q168 60 171 68L168 73Z" fill="#fff8be"/>
        <path d="M34 81H164" stroke="var(--dark)" stroke-width="8" stroke-linecap="round"/>
        <path d="M60 76L103 71L115 60L81 66Z" fill="#ffe16c"/>
        ${[42,132].map(x=>`<g class="mx-wheel">
          <circle cx="${x}" cy="77" r="21" fill="#172443"/>
          <circle cx="${x}" cy="76" r="15" fill="#627291"/>
          <circle cx="${x}" cy="76" r="10" fill="#c9e0ff"/>
          <path d="M${x-12} 76h24m-12 -12v24" stroke="#fff" stroke-width="4"/>
          <circle cx="${x}" cy="76" r="6" fill="var(--dark)"/>
        </g>`).join('')}
      </svg>
    </div>`;
  }
  function rallyScene(){
    return `<div class="mx-circuit">
      <svg class="mx-hills" viewBox="0 0 1000 160" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#bdebf2" d="M0 96Q95 -36 190 62T400 64T620 59T830 40T1000 54V160H0"/>
        <path fill="#63c894" d="M0 83Q88 20 195 99Q225 35 422 99Q582 -12 691 91Q790 43 861 93L1000 49V160H0"/>
        <path fill="#a4db59" d="M0 116Q208 61 394 111T784 108T1000 95V160H0"/>
      </svg>
      ${['cloud','cloud','sun','deciduous-tree','deciduous-tree','deciduous-tree'].map((name,i)=>img(name,'mx-land mx-land-'+i)).join('')}
      <div class="mx-lap"></div><div class="mx-hint"></div>
      <div class="mx-road"><div class="mx-line"></div><div class="mx-flag"></div>
        ${kart('rabbit-face','mx-blue')}${kart('bear','mx-red')}
      </div>
    </div>
    <div class="mx-console"><div class="mx-formula"></div><div class="mx-choices"></div></div>`;
  }
  function resetRace(){
    cancelAnimationFrame(raceFrame);
    rivalStart=null;
    stage.dataset.sky=score/4%3;
    find('.mx-lap').textContent='Vòng '+(1+score/4);
    stage.classList.add('mx-start');
    for(const car of view.querySelectorAll('.mx-kart'))car.style.left='10%';
    void stage.offsetWidth;
    stage.classList.remove('mx-start');
  }
  function race(){
    if(!timer.running || game.id!=='rally')return;
    const progress=Math.min(1,(rivalStart-timer.left)/30);
    find('.mx-blue').style.left=(10+progress*80)+'%';
    if(progress<1)raceFrame=requestAnimationFrame(race);
  }
  function drive(button){
    motionSound(true);
    if(rivalStart===null){rivalStart=timer.left;race()}
    const step=score%4+1;
    find('.mx-red').style.left=(10+step*20)+'%';
    stage.classList.add('mx-moving');
    if(step===4){
      cancelAnimationFrame(raceFrame);
      stage.classList.add('mx-finish');
      hint(rivalStart-timer.left<30?'Về nhất! 🏆':'Về đích rồi! 🏁');
    }else hint('Tăng tốc! +1');
    win(button,step===4?1750:1050);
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
    audio.playPop();
    chosen.pop().disabled=false;
    view.querySelectorAll('.mx-blank')[chosen.length].textContent='?';
    find('.mx-stack').lastChild.remove();
    find('.mx-undo').disabled=!chosen.length;
  }
  function addScoop(n,button){
    if(!available() || button.disabled)return;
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
      pause:timer.pause, resume, stop:()=>finish()
    });
  }
  lobby.querySelector('.mg-cards').prepend(cards);
})();
