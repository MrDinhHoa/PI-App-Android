window.voyage=(()=>{
  const make=(tag,cls,text='')=>{
    const node=document.createElement(tag);
    node.className=cls;
    node.textContent=text;
    return node;
  };
  // Stable destinations for the chapter picker and celebration.
  const covers={tv1:0,tv2:17,tv3:11,tv4:1,tv5:5,tv6:3,tv7:4,tv8:8,tv9:15,tv10:6,tv11:19,
    blocks:-1,toan3:10,toan4:2,toan5:7,toan6:16,toan7:12,toan8:18,toan9:9,toan10:13,clockSet:14};
  const routes=[
    [0,1,2,3,4,6],[5,6,9,7,8,19],[10,13,12,11,14,8],[15,16,17,18,19,4]
  ];
  const names=['Rừng kỳ thú','Miền núi cao','Vũ trụ','Xứ thần tiên'];
  const vehicles=[21,20,22,23];
  function theme(id='blocks'){
    const code=[...id].reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);
    const practice=id.startsWith('practice-')?Number(id.slice(9)):-1;
    const scene=covers[id]??(practice>=0?(practice*7)%20:code%20);
    const group=Math.floor(scene/5);
    const list=routes[group]||[];
    const start=list.indexOf(scene);
    const stops=list.slice(start).concat(list.slice(0,start));
    if(practice>=0){
      const alternate=practice>=20?4:2;
      [stops[1],stops[alternate]]=[stops[alternate],stops[1]];
    }
    return {group,scene,name:names[group]||'Biển xanh',vehicle:vehicles[group],
      stops};
  }
  function sprite(node,n,prop){
    node.style.setProperty(prop,(n%5*25)+'% '+[0,24.8,48.5,72.4,97.1][Math.floor(n/5)]+'%');
  }
  function chart(grid,id,from){
    const islands=[...grid.querySelectorAll('button')];
    const t=theme(id);
    grid.dataset.world=t.group;
    t.stops.forEach((n,i)=>sprite(islands[i],n,'--scene'));
    if(t.vehicle!=null)sprite(grid,t.vehicle,'--vehicle');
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
  function finish(area,level,stars,key,replay,id){
    const overlay=make('div','voyage-screen');
    const title=make('strong','voyage-title',theme(id).name+' · Xong chương '+level+'!');
    const grid=make('div','pi-group lesson-chapters voyage-map');
    const prize=make('div','voyage-prize');
    const skip=make('button','voyage-skip','Về bản đồ ›');
    function dismiss(){
      if(!overlay.isConnected)return;
      overlay.remove();
      area.querySelector('.lesson-chapters button.current, .lesson-chapters button.completed:last-of-type')?.focus({preventScroll:true});
    }
    skip.onclick=dismiss;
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
    const {ship,path,position}=chart(grid,id,level-1);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    function arrive(){
      if(!overlay.isConnected)return;
      const target=islands[moving?level:level-1];
      if(moving){
        target.classList.replace('locked','current');
        target.append(make('span','open-lock','🔓'));
      }
      target.classList.add('arrived');
      title.textContent=moving?'Mở khóa chặng '+(level+1)+'!':level===6?'🏆 Chinh phục cả 6 chặng!':'Giỏi quá, con đã hoàn thành chương '+level+'!';
      for(const icon of [...Array(stars).fill('⭐'),...(key?['🔑']:[])]){
        const reward=make('span','voyage-token',icon);
        reward.style.animationDelay=prize.children.length*140+'ms';
        prize.append(reward);
      }
      setTimeout(()=>{
        if(!overlay.isConnected)return;
        if(reduced||!overlay.animate)return dismiss();
        overlay.animate([{opacity:1},{opacity:0}],{duration:220,easing:'ease-out'}).onfinish=dismiss;
      },reduced?1300:1750);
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
