// Cô đọc từng câu thu sẵn. Chạm vào trò chơi để bắt đầu ngay, không cần đợi cô.
window.createGameCoach = (view,timer,explain,onGuideChange) => {
  const audio=window.kidsAudio;
  const button=document.createElement('button');
  button.className='coach-replay';
  button.setAttribute('aria-label','Nghe cô hướng dẫn cách chơi');
  button.innerHTML='<img src="icons/pi26/woman.png" alt="" draggable="false"><span>Cách chơi</span>';
  button.onclick=()=>explain(true);
  view.querySelector('.mx-title').after(button);
  let current=null;
  function clear(){
    view.querySelectorAll('.coach-target').forEach(el=>el.classList.remove('coach-target'));
  }
  function release(){
    if(!current)return;
    current=null;
    clear();
    if(timer.guiding){
      timer.guiding=false;
      timer.last=performance.now();
      button.classList.remove('speaking');
      onGuideChange?.(false);
    }
  }
  function stop(){
    if(current)audio.stopAll();
    release();
  }
  async function play(steps,{guide=false,done}={}){
    if(!timer.active())return;
    stop();
    const session={};
    current=session;
    if(guide){
      timer.guiding=true;
      button.classList.add('speaking');
      onGuideChange?.(true);
    }
    const onStep=i=>{
      if(session!==current)return;
      clear();
      const selector=steps[i]?.[1];
      if(selector)view.querySelectorAll(selector).forEach(el=>el.classList.add('coach-target'));
    };
    let played=false;
    try{
      played=await audio.speakSequence(steps.map(([line])=>line),{
        preferRecorded:true,vietnameseOnly:true,gap:300,onStep
      });
    }finally{
      if(session===current){
        release();
        if(played&&timer.active())done?.();
      }
    }
  }
  return {play,stop};
};
