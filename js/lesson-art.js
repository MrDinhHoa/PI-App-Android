// Fixed lesson vocabulary only. The map themes are independent of these illustrations.
window.lessonArt=(()=>{
  const palette=['#fa5d6a','#5080f4','#13b394','#9960ed','#fb952e'];
  const picture=(file,x,y,size)=>`<image href="icons/pi26/${file}.png" x="${x}" y="${y}" width="${size}" height="${size}"/>`;
  const text=(word,x,y,size,fill='white')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle">${word}</text>`;
  function tile(word,x,y,w,h,color,turn=0,size=h*.7){
    const fill=palette[color];
    const rx=Math.min(w,h)*.26;
    return `<g transform="translate(${x} ${y}) rotate(${turn} ${w/2} ${h/2})">
      <rect width="${w}" height="${h+5}" rx="${rx}" fill="${fill}"/>
      <rect width="${w}" height="${h+5}" rx="${rx}" fill="#302357" opacity=".26"/>
      <rect width="${w}" height="${h}" rx="${rx}" fill="${fill}"/>
      <path d="M${rx} 4 H${w-rx}" stroke="white" opacity=".4" stroke-width="3" stroke-linecap="round"/>
      ${text(word,w/2,h/2+size*.38,size)}</g>`;
  }
  const trio=(a,b,c)=>tile(b,43,6,48,51,1,0,32)+tile(a,7,44,52,48,0,-10,33)+tile(c,75,44,52,48,2,10,33);
  const block=(x,y,color)=>tile('',x,y,30,26,color);
  const clock=`<circle cx="62" cy="54" r="45" fill="#423589"/>
    <circle cx="62" cy="50" r="41" fill="#fff" stroke="#7d5be5" stroke-width="8"/>
    ${[12,3,6,9].map((n,i)=>text(n,62+[0,29,0,-29][i],55+[-27,0,28,0][i],14,'#39296a')).join('')}
    <path d="M62 50L47 41" stroke="#ef632f" stroke-width="8" stroke-linecap="round"/>
    <path d="M62 50L81 31" stroke="#1593ed" stroke-width="6" stroke-linecap="round"/>
    <circle cx="62" cy="50" r="5" fill="#2a346a"/>`;
  const designs={
    tv1:trio('a','ă','â'),
    tv2:trio('b','c','d'),
    tv3:tile('ba',9,10,60,42,1,-8,28)+tile('',80,6,35,35,4,10)+'<path d="M92 32L104 19" stroke="white" stroke-width="6" stroke-linecap="round"/>'+tile('bá',38,50,76,44,3,4,28),
    tv4:picture('cat-face',23,0,86)+tile('mèo',26,65,82,31,2,0,22),
    tv5:picture('fish',42,0,65)+tile('Cá bơi.',6,57,122,37,1,-3,24),
    tv6:picture('dog-face',29,0,80)+tile('ch',35,57,65,38,0,-6,28),
    tv7:picture('candy',36,0,68)+tile('kẹo',10,53,88,41,3,-5,27)+tile('✓',90,45,35,35,2,9,27),
    tv8:picture('soccer-ball',34,0,65)+tile('quả',1,56,57,37,1,-3,22)+tile('bóng',61,56,72,37,4,3,22),
    tv9:tile('an',6,13,70,44,0,-8,29)+tile('ong',44,50,84,42,3,6,27),
    tv10:`<rect x="17" y="10" width="91" height="84" rx="13" fill="#fff" stroke="#88b5ff" stroke-width="4"/>
      <path d="M19 34H106M19 58H106M19 82H106" stroke="#bedaff" stroke-width="2"/>`+text('a',50,78,60,'#7356c6')+picture('pencil',57,4,72),
    tv11:picture('open-book',6,6,101)+picture('magnifying-glass-tilted-left',65,23,67),
    blocks:block(7,37,1)+block(7,68,1)+text('+',55,66,34,'#6046ba')+block(74,6,4)+block(74,37,4)+block(74,68,4),
    toan3:trio('1','2','3'),
    toan4:picture('red-apple',0,34,43)+picture('red-apple',81,0,43)+picture('red-apple',57,41,43)+picture('red-apple',93,41,41),
    toan5:trio('&lt;','=','&gt;'),
    toan6:'<path d="M32 67L67 28L102 67" stroke="#856bc9" stroke-width="7" fill="none"/>'+tile('5',44,2,46,40,3)+tile('2',7,54,47,40,0)+tile('3',80,54,47,40,1),
    toan7:tile('+',5,11,65,60,2,-10,49)+tile('−',65,34,62,58,0,10,47),
    toan8:[0,1].map(i=>`<circle cx="${21+64*i}" cy="51" r="15" fill="#ff7070"/>`+tile('',38+i*64,36,28,28,1)).join(''),
    toan9:tile('10',4,7,64,51,2,-7,32)+tile('20',54,41,74,51,4,8,34),
    clockSet:clock+picture('ear',84,42,52),
    toan10:clock
  };
  return (node,id)=>{
    node.dataset.lesson=id;
    const art=document.createElementNS('http://www.w3.org/2000/svg','svg');
    art.setAttribute('viewBox','-4 -4 142 111');
    art.setAttribute('class','lesson-art');
    art.setAttribute('aria-hidden','true');
    art.innerHTML=designs[id];
    node.append(art);
  };
})();
