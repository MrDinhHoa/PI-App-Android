window.voyage=(()=>{
  const make=(tag,cls,text='')=>{
    const node=document.createElement(tag);
    node.className=cls;
    node.textContent=text;
    return node;
  };
  function chart(grid,from){
    const islands=[...grid.querySelectorAll('button')];
    const index=from??islands.findIndex(b=>b.classList.contains('current'));
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 1000 500');
    svg.setAttribute('preserveAspectRatio','none');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('sea-lanes');
    grid.append(svg);
    const ship=make('div','pi-boat');
    grid.append(ship);
    const points=islands.map(b=>[b.offsetLeft/grid.clientWidth*1000,b.offsetTop/grid.clientHeight*500]);
    const routes=[];
    for(let i=0;i<5;i++){
      const [x,y]=points[i], [u,v]=points[i+1], dy=v-y;
      const bend=[115,132,108,122,110][i];
      const d='M'+x+' '+y+' C'+(x+bend)+' '+y+' '+(x+132)+' '+(y+dy*.31)+' '+(x+78)+' '+(y+dy*.48)+
        ' S'+(u-bend)+' '+v+' '+u+' '+v;
      for(const cls of ['lane','dashes']){
        const path=document.createElementNS(svg.namespaceURI,'path');
        path.setAttribute('d',d);
        path.classList.add(cls);
        svg.append(path);
        if(cls==='dashes')routes.push(path);
      }
    }
    function position(x,y){
      ship.style.left=x/10+'%';
      ship.style.top=y/5+'%';
    }
    const [x,y]=points[index<0?5:index];
    position(x-66,y+35);
    return {ship,path:routes[index],position};
  }
  function finish(area,level,stars,key,replay){
    const overlay=make('div','voyage-screen');
    const title=make('strong','voyage-title','⛵  Hoàn thành chương '+level+'!');
    const grid=make('div','pi-group lesson-chapters voyage-map');
    const prize=make('div','voyage-prize');
    const skip=make('button','voyage-skip','Tiếp tục ›');
    skip.onclick=()=>overlay.remove();
    const moving=!replay&&level<6;
    const islands=Array.from({length:6},(_,i)=>{
      const b=make('button','pi-btn '+(i<level?'completed':replay&&i===level?'current':'locked'));
      b.disabled=true;
      b.append(make('span','milestone',String(i+1)));
      grid.append(b);
      return b;
    });
    overlay.append(title,grid,prize,skip);
    area.append(overlay);
    const {ship,path,position}=chart(grid,level-1);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function arrive(){
      if(!overlay.isConnected)return;
      const target=islands[moving?level:level-1];
      if(moving){
        target.classList.replace('locked','current');
        target.append(make('span','open-lock','🔓'));
      }
      target.classList.add('arrived');
      title.textContent=moving?'Mở khóa đảo '+(level+1)+'!':level===6?'🏆 Chinh phục cả 6 đảo!':'Giỏi quá, con đã hoàn thành chương '+level+'!';
      for(const icon of [...Array(stars).fill('⭐'),...(key?['🔑']:[])]){
        const reward=make('span','voyage-token',icon);
        reward.style.animationDelay=prize.children.length*140+'ms';
        prize.append(reward);
      }
      setTimeout(()=>overlay.remove(),2100);
    }
    if(!moving||reduced){
      if(moving)position(islands[level].offsetLeft/grid.clientWidth*1000-66,islands[level].offsetTop/grid.clientHeight*500+35);
      arrive();return;
    }
    const length=path.getTotalLength();
    ship.classList.add('sailing');
    const start=performance.now();
    function tick(now){
      if(!overlay.isConnected)return;
      const t=Math.min(1,Math.max(0,(now-start)/2200));
      const p=path.getPointAtLength(length*(.5-.5*Math.cos(Math.PI*t))*.86);
      position(p.x,p.y);
      if(t<1)requestAnimationFrame(tick);
      else {ship.classList.remove('sailing');arrive()}
    }
    requestAnimationFrame(tick);
  }
  return {chart,finish};
})();
