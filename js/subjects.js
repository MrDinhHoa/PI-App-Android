// One catalogue. Cards open the original activities, with their existing saved progress.
window.subjects=(()=>{
  const topics=document.getElementById('subjectTopics');
  const cards=document.getElementById('subjectCards');
  const practice=mathLab.MODES.practice;
  const [writing,numbers,calc,stories,logic,life]=Object.values(practice.groups);
  const item=(key,label,icon,run,book)=>({key,label,icon,run,book});
  const lab=(panel,label,icon,mode)=>item(mode,label,icon,()=>{
    showPanel(panel,'tv');
    if(panel==='alphabet')abcLab.selectMode(mode);
    if(panel==='blend')blendLab.enter();
    if(panel==='spelling')spellLab.enter();
  });
  const extra=(key,label,icon)=>item(key,label,icon,()=>mathLab.selectMode(key),mathLab.MODES[key].label);
  const byName={'Tập tô':'Tô số','Nhìn và viết':'Nhìn và viết số','Nghe và viết':'Nghe và viết số',
    'Tính và viết':'Viết kết quả','Xem giờ':'Chọn giờ đúng','Siêu thị':'Mua hàng theo số lượng','Đồng hồ':'Thử thách đồng hồ','Cộng trừ':'Tính nhẩm nhanh','Trước – sau':'Tìm số trước và sau','Lời văn':'Đọc đề và tính','Dài – cao':'Dài và cao'};
  const tasks=(names,icons)=>names.map((name,i)=>item(name,byName[name]||name,icons[i],
    ()=>mathLab.selectMode('practice',name),name));
  const catalogue={
    tv:[
      ['Chữ cái',lab('alphabet','Bảng chữ cái','🔤','board'),'tv1','tv2','tv6'],
      ['Tập viết','tv10',lab('alphabet','Tô từng chữ cái','✍️','trace')],
      ['Ghép vần',lab('blend','Máy ghép vần','⚙️','machine'),'tv3','tv9'],
      ['Đánh vần',lab('spelling','Đánh vần','🔊','spell'),'tv7','tv8'],
      ['Tập đọc','tv4','tv5','tv11']
    ],
    math:[
      ['Số và dãy số','toan3','toan9','toan4','toan5',extra('neighbor','Tìm số trước và sau','🔢'),
        ...tasks(numbers,['✏️','🚀','🐇','⬅️','➡️','🎯','🏆','📊','🧮'])],
      ['Viết số',...tasks(writing,['✍️','👀','👂','🧮'])],
      ['Cộng trừ','blocks','toan6','toan7',extra('calc','Tính nhẩm nhanh','➕'),...tasks(calc,['🔍','🧩','🍎','🎲','🍒','🔟','⚖️','🎯'])],
      ['Đồng hồ','toan10','clockSet',...tasks([life[2]],['🕐']),extra('clock','Thử thách đồng hồ','⏰')],
      ['Toán lời văn',extra('story','Đọc đề và tính','📖'),...tasks(stories,['🥕','🚗','🍬','🧸','🍳'])],
      ['Hình và đo','toan8',extra('measure','Dài và cao','📏'),extra('position','Vị trí','🧭'),...tasks([life[4],logic[5],logic[6]],['📏','🔺','⚖️'])],
      ['Tư duy',...tasks(logic.filter((_,i)=>i!==5&&i!==6),['🔷','🔍','🧩','🌀','🃏','🔑','🦋'])],
      ['Đời sống',...tasks([life[0],life[1],life[3]],['🛒','💰','📅'])]
    ]
  };
  let subject='tv',group='',scroll=0,lessonOpen=false;
  const node=(tag,cls,text)=>{
    const n=document.createElement(tag);
    n.className=cls;
    if(text)n.textContent=text;
    return n;
  };
  function makeCard(entry){
    const lesson=typeof entry==='string'?lessons.lessonById(entry):null;
    const b=node('button','subject-card');
    b.dataset.activity=lesson?.id||entry.key;
    let done;
    if(lesson){
      lessonArt(b,lesson.id);
      const saved=lessons.getProgress()[lesson.id];
      done=saved?.chapters?.length??(saved?.stars?1:0);
    }else{
      b.append(node('span','subject-icon',entry.icon));
      if(entry.book){
        const book=mathLab.progress['book:'+entry.book]||{};
        done=Object.values(book).filter(ch=>ch.round).length;
      }
    }
    b.append(node('span','subject-label',lesson?.title||entry.label));
    if(done!=null){
      const meter=node('span','ls-node-stars');
      for(let i=0;i<6;i++)meter.append(node('i',i<done?'earned':''));
      b.append(meter);
      b.setAttribute('aria-label',(lesson?.title||entry.label)+' · Đã xong '+done+' chương');
    }else b.append(node('small','free-play','Luyện tự do'));
    b.onclick=()=>{
      kidsAudio.playPop();
      scroll=cards.scrollTop;
      if(lesson){
        lessonOpen=true;
        showPanel('lessons',subject);
        lessons.chooseChapter(lesson);
      }else entry.run();
    };
    return b;
  }
  function render(){
    cards.replaceChildren();
    for(const [name,...entries] of catalogue[subject]){
      if(group&&name!==group)continue;
      const row=node('div','subject-row');
      row.append(node('h2','',name),...entries.map(makeCard));
      cards.append(row);
    }
    cards.scrollTop=scroll;
    for(const b of topics.children)b.setAttribute('aria-pressed',String(b.dataset.group===group));
  }
  function open(tab,restore=false){
    showPanel('subject',tab);
    subject=tab;
    lessonOpen=false;
    if(!restore){group='';scroll=0}
    cards.dataset.subject=tab;
    topics.replaceChildren();
    for(const name of ['',...catalogue[tab].map(row=>row[0])]){
      const b=node('button','topic-filter',name||'Tất cả');
      b.dataset.group=name;
      b.onclick=()=>{kidsAudio.playPop();group=name;scroll=0;render()};
      topics.append(b);
    }
    render();
  }
  const back=()=>open(subject,true);
  for(const id of ['abModes','blModes','spModes']){
    const modes=document.getElementById(id);
    const parent=node('div','lab-top');
    const btn=node('button','back-subject','‹ Tiếng Việt');
    btn.onclick=back;
    modes.before(parent);
    parent.append(btn,modes);
  }
  return {open,back,label:name=>byName[name]||name,reset:()=>{lessonOpen=false},inLesson:()=>lessonOpen};
})();
