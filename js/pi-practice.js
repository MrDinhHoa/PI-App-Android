window.piPractice = function({el,randInt:R,pick,shuffle,st,progress,saveProgress,correct,wrong,setPrompt,nextQuestion,clockSvg,audio}) {
  let view='play', topic='Tập tô', writing=true, menu=true;
  const groups={
    '✍️ Viết số':['Tập tô','Nhìn và viết','Nghe và viết','Tính và viết'],
    '🔢 Dãy số':['Điền số','Đếm ngược','Cách hai','Liền trước','Liền sau','Ở giữa','Lớn nhất','Xếp tăng dần','Chục và đơn vị'],
    '🧮 Tính nhẩm':['Tìm số cộng','Tìm số đầu','Cộng ba số','Cộng rồi trừ','Tách số','Bạn của 10','So sánh','Đúng hay sai'],
    '📖 Chuyện kể':['Thỏ ăn cà rốt','Bãi xe','Chia kẹo','Chia đồ chơi','Đầu bếp'],
    '💡 Tư duy':['Quy luật hình','Khác biệt','Sudoku','Mê cung','Ghi nhớ','Đếm tam giác','Cân nặng','Giải mã','Đối xứng'],
    '🛒 Đời sống':['Siêu thị','Tính tiền thừa','Xem giờ','Thứ trong tuần','Đo độ dài']
  };
  // Dùng đúng chuỗi số đang hiển thị, kể cả sau khi xáo trộn đáp án.
  function teacher(topic,title,answer) {
    const nums=title.match(/\d+/g)||[];
    const [x,y,z]=nums;
    const symbols={'+':'cộng','−':'trừ','=':'bằng','?':'số mấy','□':'và'};
    const formula=()=>title.replace(/=\s*\?$/,'bằng mấy').match(/\d+|bằng mấy|[+−=?□]/g).map(v=>symbols[v]||v);
    const series=()=>title.split(/\s*·\s*/).map(t=>t==='?'?'ô trống':t);
    switch(topic){
      case 'Tập tô':return ['Con tô theo nét mẫu nhé','số',x];
      case 'Nhìn và viết':return ['Con nhìn mẫu rồi viết số nhé','số',x];
      case 'Nghe và viết':return ['Con nghe cô đọc rồi viết số nhé',String(answer)];

      case 'Điền số':return ['Con tìm số còn thiếu nhé',...series()];
      case 'Đếm ngược':return ['Con đếm ngược rồi điền số còn thiếu nhé',...series()];
      case 'Cách hai':return ['Con đếm cách hai rồi tìm số tiếp theo nhé',...series()];
      case 'Liền trước':case 'Liền sau':return ['Số '+topic.toLowerCase()+' của số',x,'là số mấy'];
      case 'Ở giữa':return ['Số nào nằm giữa',x,'và',y];
      case 'Lớn nhất':return ['Số nào lớn nhất?',...nums];
      case 'Chục và đơn vị':return ['số',x,'có mấy đơn vị?'];
      case 'Tính và viết':case 'Tìm số cộng':case 'Tìm số đầu':case 'Cộng ba số':
      case 'Cộng rồi trừ':case 'Tách số':case 'Bạn của 10':return formula();
      case 'So sánh':return ['Con so sánh hai phép tính nhé',...formula()];
      case 'Đúng hay sai':return [...formula().slice(0,-1),'Phép tính này đúng hay sai?'];
      case 'Thỏ ăn cà rốt':return ['Thỏ có',x,'củ cà rốt','Thỏ ăn',y,'củ cà rốt','Còn lại mấy củ cà rốt?'];
      case 'Bãi xe':return ['Trong bãi có',x,'chiếc xe','có',y,'xe đi vào','có',z,'xe đi ra','Còn lại mấy chiếc xe?'];
      case 'Chia kẹo':return ['Con chia đều',x,'viên kẹo','cho hai bạn','Mỗi bạn được mấy viên kẹo?'];
      case 'Chia đồ chơi':return ['Con chia đều',x,'đồ chơi','cho hai bạn','Mỗi bạn được mấy món đồ chơi?'];
      case 'Đầu bếp':return ['Mỗi chiếc bánh cần',x,'quả trứng','Làm',y,'chiếc bánh cần mấy quả trứng?'];
      case 'Giải mã':return ['Một quả táo bằng',x,'Một quả lê bằng',y,'Cả hai quả bằng bao nhiêu?'];
      case 'Tính tiền thừa':return ['Chiếc bút giá',x,'xu','Con đưa mười xu','Con nhận lại mấy xu?'];
      case 'Đo độ dài':case 'Cân nặng':return [title];
      case 'Thứ trong tuần':return ['Hôm nay là',title.split('.')[0].slice('Hôm nay là '.length),'Ngày mai là thứ mấy?'];
      case 'Xem giờ':return ['Đồng hồ chỉ mấy giờ?'];
      case 'Quy luật hình':return ['Hình tiếp theo là hình nào? Con chọn nhé'];
      case 'Khác biệt':return ['Con tìm hình khác với các hình còn lại nhé'];
      case 'Đếm tam giác':return ['Có tất cả bao nhiêu hình tam giác?'];
      case 'Sudoku':return ['Con chọn quả còn thiếu sao cho mỗi hàng, mỗi cột và mỗi ô lớn có đủ bốn loại quả nhé'];
      case 'Ghi nhớ':return x?['số',x,'ở đâu?']:['Con nhớ vị trí các số nhé'];
      case 'Đối xứng':return ['Con tô bên phải giống hình trong gương nhé'];
      case 'Mê cung':return ['Con đi theo thứ tự từ một đến hai mươi nhé'];
      case 'Xếp tăng dần':return ['Con chọn các số từ bé đến lớn nhé'];
    }
  }
  let section=Object.keys(groups)[0];
  const button=(label,fn)=>{
    const b=el('button','pi-btn',label);
    b.onclick=()=>{if(!st.solved){audio().playPop();fn(b)}};
    return b;
  };
  function firstOpen(book){
    let n=1;
    while(n<6&&book[n]?.round)n++;
    return n;
  }
  function render(area,external) {
    const row=(cls='')=>{const r=el('div','pi-row '+cls);area.append(r);return r};
    if(menu) {
      setPrompt('Chọn bài con muốn chơi nhé!',['Con chọn bài muốn chơi nhé']);
      const tabs=row('pi-tabs');
      for(const name of Object.keys(groups)){
        const tab=button(name,()=>{section=name;nextQuestion()});
        tab.classList.toggle('selected',name===section);
        tabs.append(tab);
      }
      const box=row('pi-group');
      groups[section].forEach(t=>{
        const item=button(t,()=>{topic=t;menu=false;view='map';nextQuestion()});
        const n=firstOpen(progress['book:'+t]||{});
        const current=progress['book:'+t]?.[n];
        item.append(el('small','', 'Ch. '+n+' · '+(current?.round&&!current.step?'✅':(current?.step||0)+'/5')));
        box.append(item);
      });
      return;
    }
    const key='pi:'+topic, stageKey='level:'+topic;
    const limit=firstOpen(progress['book:'+topic]||{});
    const level=Math.min(progress[stageKey]||1,limit), advanced=level>=3;
    const levels=['Mầm non','Chồi xanh','Khám phá','Thông minh','Siêu nhí','Thử thách'];
    const book=progress['book:'+topic] ||= {};
    const chapter=book[level] ||= {step:0,round:0,seed:Math.floor(Math.random()*1e8)};
    const step=chapter.step;
    const back=()=>{if(external){external.back();return}menu=true;view='play';nextQuestion()};
    const open=n=>{if(n>firstOpen(book))return;progress[stageKey]=n;view='play';saveProgress();nextQuestion()};
    if(view==='done'){
      voyage.finish(area,level,3,chapter.gotKey,chapter.round>1);
      row('pi-task').textContent='🏆 '+topic+' · Hoàn thành chương '+level;
      row('pi-prize').textContent=chapter.gotKey?'+3 ⭐   +1 🔑':'+3 ⭐';
      row().append(button('‹ Các bài',back),button('Chọn chương',()=>{view='map';nextQuestion()}),
        button(level<6?'Chương tiếp theo ›':'Chơi lại ↻',()=>open(Math.min(6,level+1))));
      setPrompt('Giỏi lắm, con đã hoàn thành cả 5 bài!',[chapter.gotKey?'Hoàn thành bài học rồi! Cô tặng con ba ngôi sao và một chìa khóa':'Con giỏi quá!']);
      return;
    }
    if(view==='map'){
      row().append(button('‹ Các bài',back),el('strong','',topic));
      const grid=row('pi-group lesson-chapters');
      levels.forEach((name,i)=>{
        const ch=book[i+1];
        const b=button('Chương '+(i+1)+' · '+name,()=>open(i+1));
        b.disabled=i>=limit;
        b.classList.add(b.disabled?'locked':ch?.round?'completed':'current');
        b.replaceChildren(el('span','milestone',String(i+1)),el('span','stage-name',name));
        b.setAttribute('aria-label','Chương '+(i+1)+' · '+name+(b.disabled?' · Xong chương '+i+' để mở':ch?.round?' · Đã xong':' · Đang học'));
        b.append(el('small','',b.disabled?'Sau chương '+i:ch?.round&&!ch.step?'⭐ Đã xong':(ch?.step||0)+'/5 bài'));
        grid.append(b);
      });
      voyage.chart(grid);
      setPrompt('Mỗi chương 5 bài · Quà hoàn thành 3 ⭐ và 1 🔑',['Con chọn bài muốn chơi nhé']);
      return;
    }
    saveProgress();
    // Cùng một bài khi mở lại. Các đề số chạy qua một hoán vị không lặp.
    let seed=(chapter.seed+step*7919+level*103)>>>0;
    const R=(lo,hi)=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return lo+Math.floor(seed/4294967296*(hi-lo+1))};
    const pick=list=>list[R(0,list.length-1)];
    const shuffle=list=>{
      const copy=[...list];
      for(let i=copy.length-1;i>0;i--){const j=R(0,i);[copy[i],copy[j]]=[copy[j],copy[i]]}
      return copy;
    };
    const cycle=(lo,hi,offset=0)=>{
      const size=hi-lo+1;
      const stride=[3,7,11,13].find(p=>size%p!==0);
      return lo+(chapter.seed+step*stride+offset)%size;
    };
    const top=row('pi-chapter');
    top.append(button('‹ Các bài',back),button('Chương '+level+' · '+levels[level-1],()=>{view='map';nextQuestion()}),el('strong','',topic+' · Bài '+(step+1)+'/5'));
    const task=row('pi-task'), body=row(), actions=row();
    function win(node,answer,parts) {
      if(st.solved)return;
      if(!st.mistakes)progress[key]=(progress[key]||0)+1;
      chapter.step++;
      if(chapter.step===5){
        chapter.round++;
        chapter.step=0;
        chapter.seed=Math.floor(Math.random()*1e8);
        view='done';
        window.wallet.addStars(3);
        chapter.gotKey=!window.parentLog||window.parentLog.canAwardKey(chapter.round>1);
        if(chapter.gotKey){
          window.wallet.addKeys(1);
          window.parentLog?.keyAwarded();
        }
      }
      saveProgress();
      correct(node,parts??(topic==='Siêu thị'?['Đúng và đủ rồi']:typeof answer==='number'?[String(answer)]:[]));
    }

    if(external){
      st.onAnswer=(node,parts)=>win(node,null,parts);
      external.render(area,level);
      return;
    }
    function prompt(title,answer) {
      task.textContent=title;
      const parts=teacher(topic,title,answer);
      setPrompt(topic,parts,()=>audio().speakSequence(parts,{gap:70,rate:0.88}));
    }
    function check(v,ans,b) {
      if(v===ans)win(b,ans);
      else {wrong(b);b.disabled=true}
    }
    function choices(list,ans) {
      shuffle(list).forEach(v=>actions.append(button(String(v),b=>check(v,ans,b))));
    }
    function ask(title,ans,force=false) {
      prompt(title,ans);
      const tracing=topic==='Tập tô';
      if(!force){
        const toggle=button('',()=>{writing=!writing;show()});
        top.append(toggle);
        show();
        function show(){
          toggle.textContent=writing?'👆 Chọn số':'✍️ Viết số';
          actions.replaceChildren();
          body.querySelectorAll('canvas').forEach(x=>x.remove());
          answerArea();
        }
      }else answerArea();
      function answerArea(){
        if(!writing&&!force) {
          choices([ans,...shuffle(Array.from({length:9},(_,i)=>ans+i-4).filter(v=>v>=0&&v<=100&&v!==ans)).slice(0,3)],ans);
          return;
        }
        let value=null;
        const submit=button('Kiểm tra',()=>{
          if(value===null) {
            const digits=pads.map(p=>p.read());
            if(digits.includes(null)){
              submit.textContent='Viết lại nhé';
              audio().speakSequence(['Cô chưa nhận ra số này. Con viết lại nhé']);return;
            }
            value=digits.join('');
            submit.textContent='Con viết '+value+' ✓';
            const spoken=Number(value)<=100 && String(Number(value))===value ? [value] : [...value];
            audio().speakSequence(['Con viết số',...spoken,'Con kiểm tra xem cô đọc đúng chưa nhé'],{gap:80});
          } else if(value===String(ans))win(submit,ans);
          else {
            wrong(submit);
            progress.errors ||= {};
            const k=ans+'→'+value;
            progress.errors[k]=(progress.errors[k]||0)+1;saveProgress();
            pads.forEach(p=>p.clear());submit.textContent='Thử lại nhé';
          }
        });
        const pads=[...String(ans)].map(d=>piInk.pad(tracing?+d:null,()=>{value=null;submit.textContent='Kiểm tra'}));
        submit.classList.add("primary");
        pads.forEach((p,i)=>{
          p.canvas.setAttribute('aria-label','Ô viết số '+(i+1));
          body.append(p.canvas);
        });
        actions.append(button('Xóa',()=>pads.forEach(p=>p.clear())));
        if(pads.length>1)actions.append(button('Xóa ô cuối',()=>pads[pads.length-1].clear()));
        if(tracing)actions.append(button('Xem nét',()=>pads.forEach(p=>p.demo())));
        actions.append(submit);
        if(topic==='Nghe và viết')actions.append(button('Gợi ý',()=>task.textContent='Số '+ans));
      }
    }
    const a=cycle(2,[6,6,7,8,9,10][level-1]), b=cycle(1,Math.min(8,level+4),3), c=R(1,Math.min(3,level+1)), sum=a+b;
    const max=[9,10,20,30,50,100][level-1];
    const n=cycle(1,max-1), digit=cycle([0,5,11,21,31,51][level-1],max);
    const pool=['🍎','🍐','🍊','🍇','🍓','🍋','🥝','🍒','🍉','🥭'].slice(0,level+4);
    const first=pool.splice(cycle(0,pool.length-1),1)[0];
    const fruit=[first,...shuffle(pool).slice(0,3)];
    switch(topic) {
      case 'Tập tô':return ask('Tô số '+digit,digit,true);
      case 'Nhìn và viết':return ask('Viết số '+digit,digit,true);
      case 'Nghe và viết':return ask('🔊 Nghe rồi viết số',digit,true);
      case 'Tính và viết':return pick([true,false])?ask(a+' + '+b+' = ?',sum):ask(sum+' − '+b+' = ?',a);
      case 'Điền số':return ask([n-1,'?',n+1].join('   ·   '),n);
      case 'Đếm ngược':{
        const middle=cycle(2,max-2);
        return ask([middle+2,middle+1,'?',middle-1].join('   ·   '),middle);
      }
      case 'Cách hai':return ask([a,a+2,a+4,'?'].join('   ·   '),a+6);
      case 'Liền trước':return ask('?   →   '+n,n-1);
      case 'Liền sau':return ask(n+'   →   ?',n+1);
      case 'Ở giữa':return ask('Giữa '+(n-1)+' và '+(n+1)+' là số nào?',n);
      case 'Lớn nhất':return ask('Số lớn nhất trong '+shuffle([a,sum,sum+c,b-1]).join(', ')+'?',sum+c);
      case 'Chục và đơn vị':return ask((a%9+1)*10+b+' có mấy đơn vị?',b);
      case 'Tìm số cộng':return ask(a+' + ? = '+sum,b);
      case 'Tìm số đầu':return ask('? − '+b+' = '+a,sum);
      case 'Cộng ba số':return ask(a+' + '+b+' + '+c+' = ?',sum+c);
      case 'Cộng rồi trừ':return ask(a+' + '+b+' − '+c+' = ?',sum-c);
      case 'Tách số':return ask(sum+' = '+a+' + ?',b);
      case 'Bạn của 10':return ask(a+' + ? = 10',10-a);
      case 'So sánh':prompt(a+' + '+b+'  □  '+a+' + '+c);return choices(['<','=','>'],b===c?'=':b<c?'<':'>');
      case 'Đúng hay sai':{
        const v=pick([sum,sum+1]);prompt(a+' + '+b+' = '+v+' ?');return choices(['Đúng','Sai'],v===sum?'Đúng':'Sai');
      }
      case 'Thỏ ăn cà rốt':{
        const eaten=cycle(1,4), left=cycle(1,5,2), total=eaten+left;
        ask('Thỏ có '+total+' củ cà rốt, ăn '+eaten+' củ. Còn mấy củ?',left);
        const tray=el('div','pi-row');tray.style.maxWidth='45%';body.prepend(tray);
        for(let i=0;i<total;i++)tray.append(button('🥕',x=>x.classList.toggle('faded')));
        return;
      }
      case 'Bãi xe':return ask('🚗 Có '+a+' xe, thêm '+b+' xe, rồi '+c+' xe đi. Còn mấy xe?',sum-c);
      case 'Đầu bếp':return ask('🥚 Mỗi bánh cần '+c+' quả trứng. Làm '+a+' bánh cần mấy quả?',a*c);
      case 'Chia kẹo':case 'Chia đồ chơi':{
        const share=cycle(level,level+4);
        const item=topic==='Chia kẹo'?'🍬':'🧸';
        ask('Chia đều '+2*share+(item==='🍬'?' viên kẹo':' đồ chơi')+' cho hai bạn. Mỗi bạn có mấy món?',share);
        const tray=el('div','pi-share');body.prepend(tray);
        const piles=[2*share,0,0];
        function draw(){
          tray.replaceChildren();
          const source=el('div','pi-source','📦 '+item.repeat(piles[0]));
          tray.append(source);
          const targets=[1,2].map(i=>{
            const target=button((i===1?'👧':'👦')+item.repeat(piles[i]),()=>{
              if(piles[0]){piles[0]--;piles[i]++;draw()}
            });
            tray.append(target);
            return target;
          });
          tray.append(button('Chia lại',()=>{piles.splice(0,3,2*share,0,0);draw()}));
          source.onpointerdown=e=>{
            if(!piles[0]||!e.isPrimary||st.solved)return;
            const ghost=el('span','pi-drag',item);
            source.append(ghost);
            source.setPointerCapture(e.pointerId);
            source.onpointermove=ev=>{
              ghost.style.left=ev.clientX+'px';
              ghost.style.top=ev.clientY+'px';
            };
            source.onpointermove(e);
            source.onlostpointercapture=source.onpointercancel=()=>ghost.remove();
            source.onpointerup=ev=>{
              ghost.remove();
              const dest=document.elementFromPoint(ev.clientX,ev.clientY);
              if(targets.includes(dest))dest.click();
            };
          };
        }
        draw();return;
      }
      case 'Giải mã':return ask('🍎 = '+a+'     🍐 = '+b+'     🍎 + 🍐 = ?',sum);
      case 'Siêu thị':{
        const parts=window.piMarket(body,level,step,()=>!st.solved&&body.isConnected,b=>win(b),wrong,shuffle);
        setPrompt('Con tự đếm, rồi bấm Thanh toán nhé!',parts);
        return;
      }
      case 'Tính tiền thừa':return ask('🛍️ Mua bút giá '+a+' xu, đưa 10 xu. Nhận lại mấy xu?',10-a);
      case 'Đo độ dài':{
        ask('Thanh màu cam dài bằng mấy ô vuông?',a);
        const ruler=el('div','pi-ruler');ruler.style.width=a*34+'px';body.prepend(ruler);return;
      }
      case 'Thứ trong tuần':{
        const days=['Chủ nhật','Thứ hai','Thứ ba','Thứ tư','Thứ năm','Thứ sáu','Thứ bảy'],i=cycle(0,6);
        prompt('Hôm nay là '+days[i]+'. Ngày mai là thứ mấy?');
        return choices([0,1,2].map(j=>days[(i+j)%7]),days[(i+1)%7]);
      }
      case 'Xem giờ':{
        const h=cycle(1,12),half=advanced?(level===6?1:R(0,1)):0,clock=clockSvg(h,'big');
        const hands=clock.querySelectorAll('line');
        if(half){
          hands[hands.length-2].setAttribute('y2',172);
          hands[hands.length-1].setAttribute('transform','rotate('+(h*30+15)+' 100 100)');
        }
        prompt('Bây giờ là mấy giờ?');body.append(clock);
        return choices([h+':00',h+':30',(h%12+1)+':00'],h+(half?':30':':00'));
      }
      case 'Quy luật hình':{
        const seq=[[0,1],[0,1,1],[0,1,2],[0,0,1,2],[0,1,2,1],[0,1,2,3]][level-1].map(i=>fruit[i]);
        const i=R(0,seq.length-1);
        prompt([...seq,...seq,...seq.slice(0,i),'?'].join(''));return choices(fruit,seq[i]);
      }
      case 'Khác biệt':
        prompt('Chạm vào hình khác biệt');return choices([...Array(3+level).fill(fruit[0]),fruit[1]],fruit[1]);
      case 'Cân nặng':{
        const heavy=R(0,1);
        prompt('Bên nào nặng hơn?');
        const beam=el('div','pi-beam',fruit[0]+'　　　　 '+fruit[1]);
        beam.style.transform='rotate('+(heavy?12:-12)+'deg)';
        body.append(beam);return choices(fruit.slice(0,2),fruit[heavy]);
      }
      case 'Đếm tam giác':{
        const rays=cycle(1+Math.floor((level-1)/2),5+Math.floor((level-1)/2));
        ask('Có tất cả bao nhiêu tam giác?',rays*(rays+1)/2);
        const fig=el('div','');
        fig.innerHTML='<svg width="230" height="160" stroke="#235daa" stroke-width="4"><path d="M5 150H225 '+Array.from({length:rays+1},(_,i)=>'M115 5L'+(5+i*220/rays)+' 150').join(' ')+'"/></svg>';
        body.prepend(fig);return;
      }
      case 'Sudoku':{
        prompt('Mỗi hàng, cột và ô lớn có đủ bốn quả. Ô trống là gì?');
        const grid=el('div','pi-grid'),blank=cycle(0,15);body.append(grid);
        let answer;
        for(let i=0;i<16;i++){
          const v=fruit[(i+[0,2,1,3][Math.floor(i/4)])%4];
          if(i===blank)answer=v;
          grid.append(el('span','',i===blank?'?':v));
        }
        return choices(fruit,answer);
      }
      case 'Ghi nhớ':{
        const nums=shuffle([1,2,3,4,5,6]),target=cycle(1,6);
        prompt('Ghi nhớ vị trí các số nhé!');
        nums.forEach(v=>{const x=button(v,b=>check(v,target,b));x.disabled=true;body.append(x)});
        const token=st.token;
        setTimeout(()=>{
          if(st.token!==token)return;
          prompt('Số '+target+' ở đâu?');
          for(const x of body.children){x.disabled=false;x.textContent='?'}
        },5500-level*500);
        return;
      }
      case 'Đối xứng':{
        prompt('Tô bên phải giống hình trong gương');
        const grid=el('div','pi-mirror');body.append(grid);
        const cells=[];
        for(let i=0;i<3;i++){
          const pair=[[1,0],[0,1],[1,1]][Math.floor((chapter.seed+step)/3**i)%3];
          pair.forEach(v=>grid.append(el('span',v?'lit':'')));
          pair.reverse().forEach(v=>{
            const x=button('',b=>b.classList.toggle('lit'));
            cells.push([x,v]);grid.append(x);
          });
        }
        actions.append(button('Kiểm tra',b=>cells.every(([x,v])=>x.classList.contains('lit')===!!v)?win(b):wrong(b)));
        return;
      }
      case 'Xếp tăng dần':case 'Mê cung':{
        const maze=topic==='Mê cung';
        const path=[
          [1,2,3,4,8,7,6,5,9,10,11,12,16,15,14,13,17,18,19,20],
          [1,2,3,4,14,15,16,5,13,20,17,6,12,19,18,7,11,10,9,8],
          [1,10,11,20,2,9,12,19,3,8,13,18,4,7,14,17,5,6,15,16]
        ][step%3];
        if(step>=3)path.reverse();
        if(level%2===0)for(let i=0;i<20;i+=4)path.splice(i,4,...path.slice(i,i+4).reverse());
        if(level>=4)path.forEach((v,i)=>path[i]=21-v);
        const list=maze?path:shuffle([a,sum,sum+c,sum+c+1]);
        const sorted=[...list].sort((x,y)=>x-y);
        prompt(maze?'Đi theo đường từ 1 đến 20':'Chọn từ bé đến lớn');
        if(maze)body.classList.add('pi-maze');
        list.forEach(v=>body.append(button(v,b=>{
          if(v!==sorted[0])return wrong(b);
          sorted.shift();b.disabled=true;b.classList.add('right');
          if(!sorted.length)win(b);
        })));
      }
    }
  }
  return {icon:'✍️',label:'Viết & khám phá',render,home:(name)=>{menu=!name;view='map';if(name)topic=name},topic:()=>topic};
};
