// Bản đồ bài học (Tiếng Việt 11 bài + Toán 10 bài, nút Ôn tập) + trình chạy bài
(function () {
  const L = window.LESSONS_DATA;
  const PD = window.PHONICS_DATA;
  const P = window.phonicsUtil;
  const audio = () => window.kidsAudio;

  // ==================== HELPERS ====================
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let random=Math.random;
  const pick = a => a[Math.floor(random() * a.length)];
  const shuffle = a => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const sample = (a, n) => shuffle(a).slice(0, n);
  const randInt = (lo, hi) => lo + Math.floor(random() * (hi - lo + 1));
  // Đọc số 0–20: 15 -> "mười lăm", 20 -> "hai mươi"
  const numWord = n => (n <= 10 ? L.numberWords[n]
    : n < 20 ? `mười ${n === 15 ? 'lăm' : L.numberWords[n - 10]}` : n === 20 ? 'hai mươi' : String(n));
  const range = (lo, hi) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function bounce(node, cls, ms = 600) {
    node.classList.remove(cls);
    void node.offsetWidth;
    node.classList.add(cls);
    setTimeout(() => node.classList.remove(cls), ms);
  }
  // n distinct numbers in [lo, hi] including `must`
  function numberOptions(must, n, lo, hi) {
    const pool = [];
    for (let v = lo; v <= hi; v++) if (v !== must) pool.push(v);
    // prefer neighbours so the choice needs real counting
    pool.sort((x, y) => Math.abs(x - must) - Math.abs(y - must) || Math.random() - 0.5);
    return shuffle([must, ...shuffle(pool.slice(0, n + 1)).slice(0, n - 1)]);
  }

  // ==================== PROGRESS (localStorage, optional) ====================
  const STORE_KEY = 'beHocVui.lessons.v1';
  function loadProgress() {
    try { return JSON.parse(window.profiles.storage.getItem(STORE_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveProgress() {
    try { window.profiles.storage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) { /* private mode */ }
  }
  let progress = loadProgress();

  const trackLessons = track => L.lessons.filter(x => x.track === track);
  const lessonById = id => L.lessons.find(l => l.id === id);
  const isReviewId = id => id.startsWith('review');

  // ==================== ÔN TẬP NGẮT QUÃNG (spaced repetition) ====================
  // Chỉ theo dõi mục bé từng làm sai: "<id bài>|<chữ / vần / số của câu>" (chi tiết rỗng = cả bài).
  // Sai -> ôn lại ngày mai. Đến hạn mà làm đúng ngay lần đầu -> giãn ra 3, 7, 14 ngày;
  // đúng ở mốc 14 ngày -> coi là đã thuộc, bỏ khỏi hàng đợi.
  const SRS_KEY = 'beHocVui.review.v1';
  const SRS_DAYS = [1, 3, 7, 14];
  const pad2 = n => String(n).padStart(2, '0');
  function dayKey(offset = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offset);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }
  let srs = {};
  try { srs = JSON.parse(window.profiles.storage.getItem(SRS_KEY)) || {}; } catch (e) { srs = {}; }
  const saveSrs = () => { try { window.profiles.storage.setItem(SRS_KEY, JSON.stringify(srs)); } catch (e) { /* ignore */ } };

  function srsRecord(lessonId, ex, ok) {
    if (!lessonId || isReviewId(lessonId) || !lessonById(lessonId)) return;
    const detail = exDetail(ex);
    const key = `${lessonId}|${detail}`;
    const item = srs[key];
    if (!ok) {
      srs[key] = { lesson: lessonId, detail, box: 0, due: dayKey(1) };
    } else {
      if (!item || item.due > dayKey()) return; // chưa đến hạn thì không tính
      if (item.box >= SRS_DAYS.length - 1) delete srs[key];
      else {
        item.box++;
        item.due = dayKey(SRS_DAYS[item.box]);
      }
    }
    saveSrs();
  }

  // trackKey rỗng = cả hai track
  function dueItems(trackKey) {
    const today = dayKey();
    return Object.values(srs)
      .filter(it => {
        const l = lessonById(it.lesson);
        return l && BUILD[l.id] && it.due <= today && (!trackKey || l.track === trackKey);
      })
      .sort((a, b) => a.box - b.box || (a.due < b.due ? -1 : 1));
  }

  // Tạo một câu đúng mục cần ôn: sinh bài vài lần rồi chọn câu có cùng chữ / vần / số
  function exerciseFor(item) {
    for (let i = 0; i < 25; i++) {
      const list=chapterSet(item.lesson,Math.min(6,marks(item.lesson).length||1));
      const hit = item.detail ? list.find(ex => exDetail(ex) === item.detail) : pick(list);
      if (hit) {
        hit._src = item.lesson;
        return hit;
      }
    }
    return null;
  }

  const doneLessons = trackKey => L.lessons.filter(l => progress[l.id] && BUILD[l.id] && (!trackKey || l.track === trackKey));

  function reviewSummary() {
    const due = dueItems();
    const label = it => it.detail || (lessonById(it.lesson) || {}).title || it.lesson;
    return { tracked: Object.keys(srs).length, due: due.length, dueLabels: due.map(label) };
  }

  // ==================== EXERCISE BUILDERS ====================
  const CONFUSABLE = [
    ['a', 'ă', 'â'], ['o', 'ô', 'ơ'], ['u', 'ư'], ['e', 'ê'],
    ['b', 'd', 'đ', 'p'], ['m', 'n'], ['t', 'th'], ['l', 'n'],
    ['ch', 'tr', 'th'], ['ng', 'ngh', 'nh'], ['c', 'k'], ['g', 'gh'], ['ph', 'th']
  ];

  function letterOptions(target, pool, n = 3) {
    const group = CONFUSABLE.find(g => g.includes(target.letter)) || [];
    const others = pool.filter(x => x !== target && x.sound !== target.sound);
    const close = shuffle(others.filter(x => group.includes(x.letter)));
    const far = shuffle(others.filter(x => !group.includes(x.letter)));
    // one confusable letter (if any) + random ones
    return shuffle([target, ...[...close.slice(0, 1), ...far].slice(0, n - 1)]);
  }

  const vowels = PD.alphabet.vowel.filter(x => x.letter !== 'y'); // y sounds like i
  const consonants = PD.alphabet.consonant.filter(x => x.letter !== 'q'); // q needs u
  const digraphs = PD.alphabet.digraph;

  const dictEntries = Object.entries(PD.words).map(([text, w]) => ({ text, ...w }));
  const uniquePictures = dictEntries.filter(w => dictEntries.filter(x => x.emoji === w.emoji).length === 1);

  // Vần: phương án nhiễu gồm 1 vần dễ nhầm (nếu có) + vần ngẫu nhiên
  const rhymePart = r => ({ text: r, clip: `van-${P.slug(r)}` });
  function rhymeOptions(target, n = 3) {
    const group = (L.rhymeConfusable.find(g => g.includes(target.rhyme)) || []).filter(r => r !== target.rhyme);
    const others = L.rhymes.filter(x => x !== target);
    const close = shuffle(others.filter(x => group.includes(x.rhyme)));
    const far = shuffle(others.filter(x => !group.includes(x.rhyme)));
    return shuffle([target, ...[...close.slice(0, 1), ...far].slice(0, n - 1)]);
  }

  const chapters=['Khởi động','Luyện tập','Khám phá','Vận dụng','Thử sức','Thử thách'];
  const blockNames=['Ghép đến 10','Tách trong 10','Ghép qua 10','Tách qua 10','Cộng trừ đến 20','Tìm khối còn thiếu'];
  function marks(id){
    const saved=progress[id];
    return saved?.chapters || (saved?.stars?[saved.stars]:[]);
  }
  const unlocked=id=>Math.min(6,marks(id).length+1);
  function chooseChapter(lesson,afterLesson=false){
    player.solved=false;
    player.introOnce=null;
    player.token++;
    player.lesson=null;player.prompt=null;
    audio().stopAll();
    showPlayer(true);
    dotsEl.replaceChildren();
    areaEl.replaceChildren();
    titleEl.textContent=lesson.title;
    const grid=el('div','pi-group lesson-chapters');
    const scores=marks(lesson.id);
    const names=lesson.id==='blocks'?blockNames:lesson.id==='clockSet'?
      ['Giờ tròn và rưỡi','15 và 45 phút','Mỗi 10 phút','Mỗi 5 phút','Gần sang giờ','Thử thách']:chapters;
    names.forEach((name,i)=>{
      const btn=el('button','pi-btn','Chương '+(i+1)+' · '+name);
      btn.disabled=i>=unlocked(lesson.id);
        btn.classList.add(btn.disabled?'locked':scores[i]?'completed':'current');
        btn.replaceChildren(el('span','milestone',String(i+1)),el('span','stage-name',name));
        btn.setAttribute('aria-label','Chương '+(i+1)+' · '+name+(btn.disabled?' · Xong chương '+i+' để mở':scores[i]?' · Đã xong':' · Đang học'));
      const step=progress['resume:'+lesson.id+':'+(i+1)]?.idx||0;
      btn.append(el('small','',btn.disabled?'Sau chương '+i:step?'Tiếp tục · '+step+'/5':scores[i]?starsText(scores[i]):'5 bài · Bắt đầu'));
      btn.onclick=()=>{audio().playPop();startLesson(lesson,i+1)};
      grid.append(btn);
    });
    areaEl.append(grid);
    voyage.chart(grid,lesson.id);
    const caption=scores.length===6?'Con đã hoàn thành cả 6 chương!':'Hoàn thành 5 bài để mở chương tiếp theo';
    if(afterLesson){
      bannerEl.textContent=caption;
      player.prompt={text:caption,voice:['Con chọn bài muốn chơi nhé']};
    }else setPrompt(caption,['Con chọn bài muốn chơi nhé']);
  }

  function clockSet(level=1){
    const hours=shuffle(range(1,12));
    const first=window.mathLab.clockTarget(level,0,hours[0]).hour;
    return [first,...hours.filter(n=>n!==first).slice(0,4)].map((hour,i)=>({
      type:'clockSet',level,h:window.mathLab.clockTarget(level,i,hour).time
    }));
  }

  function blockSet(level=1){
    const [lo,hi]=[[6,10],[6,10],[11,15],[11,15],[16,20],[15,20]][level-1];
    return sample(range(lo,hi),5).map((total,i)=>{
      const add=level===1||level===3||(level>=5&&i%2===0);
      const part=randInt(Math.max(1,total-10),Math.min(10,total-1));
      const a=add?total-part:total;
      const answer=level===6?part:add?total:total-part;
      return {type:'blocks',a,b:part,add,missing:level===6,answer,options:numberOptions(answer,level<3?3:4,1,hi)};
    });
  }
  function chapterSet(id,level){
    if(id==='blocks')return blockSet(level);
    if(id==='clockSet')return clockSet(level);
    if(id==='tv10')return sample([...new Set(L.traceGroups.flat())].slice(0,5+level*3),5).map(letter=>({type:'traceLetter',letter}));
    if(id==='tv11'){
      const stories=[...L.stories].sort((a,b)=>a.sentences.join('').length-b.sentences.join('').length);
      return sample(stories.slice(Math.floor((stories.length-5)*(level-1)/5)),5).map(story=>({type:'story',story}));
    }
    if(id==='tv5'||id==='tv4'){
      const list=id==='tv5'?L.sentences:L.words;
      const pool=[...list].sort((a,b)=>a.text.length-b.text.length);
      const start=Math.floor((list.length-5)*(level-1)/5);
      return shuffle(pool.slice(start,start+5)).map(target=>({
        type:id==='tv5'?'sentence':'readWord',target,
        options:shuffle([target,...sample(list.filter(w=>w.emoji!==target.emoji),level<=2?1:level<=4?2:3)])
      }));
    }
    if(id==='toan3'){
      const high=[20,30,40,60,80,100][level-1];
      return sample(range(level===1?11:high-9,high),5).map(n=>({type:'pickNumber',n,options:numberOptions(n,level<3?3:4,11,100)}));
    }
    if(id==='toan7'||id==='toan6'){
      const limit=8+level*2;
      return sample(range(limit-5,limit),5).map((total,i)=>{
        const part=randInt(Math.max(1,total-10),Math.min(10,total-1)),item=pick(L.counters);
        const add=i%2===0;
        if(id==='toan6')return add?{type:'mergeNumbers',a:total-part,b:part,sum:total,item}:{type:'splitNumbers',total,part,remain:total-part,item};
        return {type:'mathOperation',a:add?total-part:total,b:part,op:add?'+':'-',result:add?total:total-part,item};
      });
    }
    if(id==='tv7'){
      const sorted=[...L.spellingQuiz].sort((a,b)=>(a.prefix.length-b.prefix.length)||(a.full.length-b.full.length));
      const first=Math.floor((sorted.length-5)*(level-1)/5);
      return shuffle(sorted.slice(first,first+5)).map(quiz=>({type:'spellingRule',quiz,options:shuffle(quiz.options)}));
    }
    const list=BUILD[id]();
    if(id==='tv9'||id==='tv2'||id==='tv3'){
      if(level>=4)list.reverse();
    }
    const result=list.slice(0,5);
    result.forEach((ex,i)=>{
      if(id==='toan4'||id==='toan5'){
        const max=5+level;
        const high=max-i%3,low=Math.max(1,high-(level<3?3:level<5?2:1));
        const sign=ex.sign||(i===0?'=':i%2?'<':'>');
        ex.a=sign==='<'?low:high;ex.b=sign==='>'?low:high;
      }
      if(id==='toan10'){
        ex.type=i<6-level?'clockRead':'clockFind';
        Object.assign(ex,window.mathLab.clockQuestion(level,i,ex.h));
      }
      if(id==='toan9'){
        ex.n=11+(i+level-1)%10;
        ex.type=i<6-level?'tenFrame':'pickNumber';
        ex.options=numberOptions(ex.n,level<3?3:4,11,20);
      }
      if(id==='toan8'&&ex.type==='patternNext'&&level>2){
        const [a,b]=ex.target.seq;
        const motif=level===3?[a,b,b]:level===4?[a,a,b]:level===5?[a,b,b,a]:[a,a,b,b];
        ex.target={...ex.target,seq:[...motif,...motif]};
      }
      if(ex.options&&level<=2){
        const right=ex.quiz?.prefix??ex.puzzle?.second??ex.target?.next??ex.target;
        if(ex.options.includes(right))ex.options=shuffle([right,pick(ex.options.filter(v=>v!==right))]);
      }
      if(level>=5&&ex.type==='pickLetter'){
        const pool=ex.group==='vowel'?vowels:ex.group==='digraph'?digraphs:consonants;
        ex.options=letterOptions(ex.target,pool,level);
      }
    });
    return result;
  }

  const BUILD = {
    tv1: () => sample(vowels, 5).map(t => ({ type: 'pickLetter', group: 'vowel', target: t, options: letterOptions(t, vowels) })),

    tv2: () => [
      ...sample(consonants, 3).map(t => ({ type: 'pickLetter', group: 'consonant', target: t, options: letterOptions(t, consonants) })),
      ...sample(consonants, 3).map(t => ({
        type: 'pickInitial', target: t,
        options: shuffle([t, ...sample(consonants.filter(x => x !== t), 2)])
      }))
    ],

    tv3: () => [
      ...sample(dictEntries.filter(w => P.analyzeSyllable(w.text).tone.mark), 3).map(w => {
        const base = P.stripTones(w.text);
        const variants = PD.tones.map(t => P.applyTone(base, t.mark)).filter(v => v !== w.text);
        return { type: 'pickSyllable', target: w.text, options: shuffle([w.text, ...sample(variants, 2)]) };
      }),
      ...sample(uniquePictures, 3).map(w => ({
        type: 'pictureWord', target: w,
        options: shuffle([w, ...sample(uniquePictures.filter(x => x !== w), 2)])
      }))
    ],

    tv4: () => sample(L.words, 5).map(w => ({
      type: 'readWord', target: w,
      options: shuffle([w, ...sample(L.words.filter(x => x !== w), 2)])
    })),

    tv5: () => sample(L.sentences, 3).map(s => ({
      type: 'sentence', target: s,
      options: shuffle([s, ...sample(L.sentences.filter(x => x !== s), 2)])
    })),

    tv6: () => [
      ...sample(digraphs, 3).map(t => ({
        type: 'pickLetter', group: 'digraph', target: t,
        options: letterOptions(t, digraphs)
      })),
      ...sample(digraphs, 2).map(t => ({
        type: 'pickInitial', target: t,
        options: shuffle([t, ...sample(digraphs.filter(x => x !== t), 2)])
      }))
    ],

    tv7: () => sample(L.spellingQuiz, 5).map(q => ({
      type: 'spellingRule',
      quiz: q,
      options: q.options
    })),

    tv8: () => sample(L.wordPuzzles, 5).map(p => ({
      type: 'fillWord',
      puzzle: p,
      options: shuffle(p.choices)
    })),

    tv9: () => {
      const picks = sample(L.rhymes, 6);
      return [
        ...picks.slice(0, 2).map(t => ({ type: 'pickRhyme', target: t, options: rhymeOptions(t) })),
        ...picks.slice(2, 4).map(t => ({ type: 'findRhymeWord', target: t, options: rhymeOptions(t) })),
        ...picks.slice(4, 6).map(t => ({ type: 'completeRhyme', target: t, options: rhymeOptions(t) }))
      ];
    },

    tv10: () => pick(L.traceGroups).map(letter => ({ type: 'traceLetter', letter })),

    tv11: () => sample(L.stories, 2).map(story => ({ type: 'story', story })),

    blocks: () => blockSet(),
    toan3: () => chapterSet('toan3',1),
    toan4: () => shuffle([0, 1, 2, 3, 4]).map(k => {
      const a = randInt(1, 8);
      let b = k === 0 ? a : randInt(1, 9);
      while (k !== 0 && b === a) b = randInt(1, 9);
      return { type: 'compareMoreLess', a, b, ask: k % 2 ? 'nhiều' : 'ít', item: pick(L.counters) };
    }),

    toan5: () => shuffle(['>', '<', '=', pick(['>', '<']), pick(['>', '<'])]).map(sign => {
      let a = randInt(1, 8);
      let b = randInt(1, 8);
      if (sign === '=') b = a;
      while (sign !== '=' && a === b) b = randInt(1, 8);
      if ((sign === '>' && a < b) || (sign === '<' && a > b)) [a, b] = [b, a];
      return { type: 'compareSign', a, b, sign, item: pick(L.counters) };
    }),

    toan6: () => [
      ...sample([
        { a: 1, b: 2 }, { a: 2, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 2 },
        { a: 3, b: 3 }, { a: 4, b: 1 }, { a: 2, b: 4 }, { a: 3, b: 4 }
      ], 3).map(pair => ({
        type: 'mergeNumbers',
        a: pair.a,
        b: pair.b,
        sum: pair.a + pair.b,
        item: pick(L.counters)
      })),
      ...sample([
        { total: 4, part: 2 }, { total: 5, part: 2 }, { total: 5, part: 3 },
        { total: 6, part: 2 }, { total: 6, part: 4 }, { total: 7, part: 3 }
      ], 2).map(sp => ({
        type: 'splitNumbers',
        total: sp.total,
        part: sp.part,
        remain: sp.total - sp.part,
        item: pick(L.counters)
      }))
    ],

    toan7: () => [
      ...sample([
        { a: 2, b: 3, op: '+' }, { a: 3, b: 4, op: '+' }, { a: 4, b: 2, op: '+' },
        { a: 5, b: 2, op: '+' }, { a: 3, b: 5, op: '+' }, { a: 1, b: 6, op: '+' }
      ], 3).map(m => ({
        type: 'mathOperation',
        a: m.a, b: m.b, op: '+',
        result: m.a + m.b,
        item: pick(L.counters)
      })),
      ...sample([
        { a: 5, b: 2, op: '-' }, { a: 6, b: 3, op: '-' }, { a: 7, b: 2, op: '-' },
        { a: 8, b: 4, op: '-' }, { a: 6, b: 2, op: '-' }, { a: 5, b: 3, op: '-' }
      ], 2).map(m => ({
        type: 'mathOperation',
        a: m.a, b: m.b, op: '-',
        result: m.a - m.b,
        item: pick(L.counters)
      }))
    ],

    toan8: () => [
      ...sample(L.shapes, 2).map(s => ({
        type: 'pickShape',
        target: s,
        options: shuffle([s, ...sample(L.shapes.filter(x => x !== s), 3)])
      })),
      ...sample(L.patterns, 3).map(p => ({
        type: 'patternNext',
        target: p,
        options: shuffle(p.choices)
      }))
    ]
  };

  Object.assign(BUILD, {
    toan9: () => [
      ...sample(range(11, 20), 3).map(n => ({ type: 'tenFrame', n })),
      ...sample(range(11, 20), 2).map(n => ({ type: 'pickNumber', n, options: numberOptions(n, 4, 11, 20) }))
    ],
    clockSet: () => clockSet(),
    toan10: () => {
      const hours = sample(range(1, 12), 5);
      return [
        ...hours.slice(0, 3).map(h => ({ type: 'clockRead', h, options: numberOptions(h, 3, 1, 12) })),
        ...hours.slice(3).map(h => ({ type: 'clockFind', h, options: numberOptions(h, 3, 1, 12) }))
      ];
    }
  });

  // Ôn tập 5 câu: ưu tiên mục đến hạn ôn (bé từng sai), còn chỗ thì lấy câu ngẫu nhiên
  // từ bài đã học, bài ít sao được chọn nhiều hơn. trackKey rỗng = cả hai track (buổi học hôm nay).
  const REVIEW_SIZE = 5;
  function reviewLesson(trackKey) {
    const id = `review-${trackKey || 'all'}`;
    BUILD[id] = () => {
      const out = [];
      for (const it of dueItems(trackKey)) {
        if (out.length >= REVIEW_SIZE) break;
        const ex = exerciseFor(it);
        if (ex) out.push(ex);
      }
      const done = doneLessons(trackKey);
      const weighted = done.flatMap(l => Array(4 - progress[l.id].stars).fill(l));
      while (out.length < REVIEW_SIZE && weighted.length) {
        const l = pick(weighted);
        const ex=pick(chapterSet(l.id,randInt(1,Math.max(1,marks(l.id).length))));
        ex._src = l.id;
        out.push(ex);
      }
      return shuffle(out);
    };
    const intro = dueItems(trackKey).length
      ? 'Ôn tập! Mình cùng ôn lại những chỗ con hay nhầm nhé!'
      : 'Ôn tập! Mình cùng ôn lại các bài con đã học nhé!';
    return { id, track: trackKey || 'all', icon: '🔁', title: 'Ôn tập', intro };
  }
  // Có đủ câu để mở Ôn tập không
  const canReview = trackKey => dueItems(trackKey).length > 0 || doneLessons(trackKey).length > 0;

  // ==================== DOM ====================
  const section = document.getElementById('sec-lessons');
  const mapEl = document.getElementById('lsMap');
  const tracksEl = document.getElementById('lsTracks');
  const playerEl = document.getElementById('lsPlayer');
  const titleEl = document.getElementById('lsTitle');
  const dotsEl = document.getElementById('lsDots');
  const areaEl = document.getElementById('lsArea');
  const bannerEl = document.getElementById('lsBanner');
  const btnHome = document.getElementById('lsHome');
  const btnReplay = document.getElementById('lsReplay');

  const sectionActive = () => section.classList.contains('active');

  // ==================== MAP ====================
  const TRACKS = [
    { key: 'tv', label: 'Tiếng Việt', icon: '📖', voice: 'Tiếng Việt' },
    { key: 'toan', label: 'Toán', icon: '🔢', voice: 'Toán' }
  ];

  function starsText(n) {
    return '⭐'.repeat(n) + '☆'.repeat(3 - n);
  }

  function renderMap() {
    if (window.dailyPlan) window.dailyPlan.render();
    tracksEl.innerHTML = '';
    TRACKS.forEach(track => {
      const row = el('div', `ls-track ls-track-${track.key}`);
      const list = trackLessons(track.key);
      const label = el('div', 'ls-track-label');
      label.append(el('span', 'ls-track-icon', track.icon), el('span', '', track.label));
      const all=el('button','show-subject','Xem tất cả');
      all.onclick=()=>window.goToTab(track.key==='tv'?'tv':'math');
      label.append(all);
      const starSum = list.reduce((sum,l)=>sum+marks(l.id).reduce((n,s)=>n+s,0),0);
      label.appendChild(el('span', 'ls-track-stars', `⭐ ${starSum}/${list.length * 18}`));
      const doneCount = list.filter(l => progress[l.id]).length;
      const due = dueItems(track.key).length;
      if (doneCount >= 2 || due > 0) {
        const review = el('button', 'ls-review-btn', '🔁 Ôn tập');
        if (due) {
          review.appendChild(el('span', 'ls-review-due', String(due)));
          review.title = `${due} chỗ bé hay nhầm cần ôn hôm nay`;
        }
        review.addEventListener('click', () => { audio().playPop(); startLesson(reviewLesson(track.key)); });
        label.appendChild(review);
      }
      row.appendChild(label);

      const path = el('div', 'ls-path');
      list.forEach((lesson, i) => {

        const wrap = el('div', 'ls-node-wrap');
        const node = el('button', 'ls-node');
        if (marks(lesson.id).length===6) node.classList.add('done');
        window.lessonArt(node,lesson.id);
        node.setAttribute('aria-label',lesson.title+' · Đã xong '+marks(lesson.id).length+' chương');
        node.addEventListener('click', () => onNodeClick(lesson, node));
        const meter=el('span','ls-node-stars');
        for(let n=0;n<6;n++)meter.append(el('i',n<marks(lesson.id).length?'earned':''));
        node.append(el('span','ls-node-title',lesson.title),meter);
        wrap.append(node);
        path.appendChild(wrap);
      });
      const arrow=(dir)=>{
        const b=el('button','shelf-arrow',dir<0?'‹':'›');
        b.setAttribute('aria-label',track.label+(dir<0?' phía trước':' tiếp theo'));
        b.onclick=()=>path.scrollBy({left:dir*path.clientWidth*.82,behavior:'smooth'});
        return b;
      };
      row.append(arrow(-1),path,arrow(1));
      tracksEl.appendChild(row);
    });
  }

  function onNodeClick(lesson, node) {
    audio().playPop();
    chooseChapter(lesson);
  }

  // ==================== PLAYER ====================
  const player = {
    lesson: null, exercises: [], idx: 0, mistakes: 0,
    token: 0, solved: false, prompt: null, introOnce: null, pendingPrompt: false
  };

  function showPlayer(show) {
    mapEl.classList.toggle('is-hidden', show);
    playerEl.classList.toggle('is-hidden', !show);
  }

  function renderDots() {
    dotsEl.innerHTML = '';
    player.exercises.forEach((_, i) => {
      const d = el('span', 'ls-dot');
      if (i < player.idx) d.classList.add('done');
      if (i === player.idx) d.classList.add('current');
      dotsEl.appendChild(d);
    });
  }

  function startLesson(lesson,chapter=1) {
    if(!isReviewId(lesson.id)&&arguments.length===1)return chooseChapter(lesson);
    if(!isReviewId(lesson.id)&&(!Number.isInteger(chapter)||chapter<1||chapter>unlocked(lesson.id)))return chooseChapter(lesson);
    player.chapter=chapter;
    player.token++;
    audio().stopAll();
    player.lesson = lesson;
    const review=isReviewId(lesson.id);
    player.resume=review?null:'resume:'+lesson.id+':'+chapter;
    player.lessonSeed=progress[player.resume]?.seed??Math.floor(Math.random()*4294967296);
    let state=player.lessonSeed;
    if(!review)random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
    try{player.exercises=review?BUILD[lesson.id]():chapterSet(lesson.id,chapter)}
    finally{random=Math.random}
    player.idx=progress[player.resume]?.idx||0;
    player.mistakes=progress[player.resume]?.mistakes||0;
    player.introOnce=review?lesson.intro:null;
    titleEl.textContent=lesson.title+(review?'':' · Chương '+chapter);
    showPlayer(true);
    renderExercise();
  }

  function exitLesson() {
    player.token++;
    player.lesson = null;
    player.prompt = null;
    audio().stopAll();
    showPlayer(false);
    renderMap();
    if(window.subjects?.inLesson())window.subjects.back();
  }

  const phonicsExercises = new Set(['pickLetter','pickInitial','pickSyllable','pictureWord',
    'pickRhyme','findRhymeWord','completeRhyme','traceLetter','readWord','sentence','story']);
  function readExercise(parts, options) {
    const ex = player.exercises[player.idx];
    return phonicsExercises.has(ex?.type) ? audio().readPhonics(parts) : audio().speakSequence(parts, options);
  }

  async function playPrompt() {
    const p = player.prompt;
    if (!p) return;
    player.pendingPrompt = false;
    const token = player.token;
    if (player.introOnce) {
      const intro = player.introOnce;
      player.introOnce = null;
      const ok = await readExercise([intro], { rate: 0.9 });
      if (!ok || token !== player.token || player.prompt !== p) return;
      await sleep(250);
    }
    if (p.play) p.play();
    else readExercise(p.voice, { gap: 180, rate: 0.85 });
  }

  // text: banner text; voice: parts; play: optional custom player (replaces voice)
  function setPrompt(text, voice, play) {
    player.prompt = { text, voice, play };
    bannerEl.textContent = text;
    if (sectionActive()) playPrompt();
    else player.pendingPrompt = true;
  }

  function renderExercise() {
    player.solved = false;
    areaEl.innerHTML = '';
    renderDots();
    const ex = player.exercises[player.idx];
    RENDER[ex.type](ex, areaEl);
  }

  // Báo cáo phụ huynh: dạng bài = tên bài, chi tiết = chữ / vần / số đang hỏi
  function exDetail(ex) {
    if (!ex) return '';
    const t = ex.target;
    if (t && typeof t === 'object') return t.letter || t.rhyme || (t.text && t.text.split(' ').length === 1 ? t.text : '') || '';
    if(ex.type==='blocks')return '';
    if (ex.letter) return ex.letter;
    if (ex.quiz) return ex.quiz.full;
    if (ex.h) return window.mathLab.clockWords(ex.h);
    if (typeof ex.n === 'number') return String(ex.n);
    return '';
  }
  function logAnswer(ok) {
    if (!window.parentLog || !player.lesson) return;
    const ex = player.exercises[player.idx];
    const lesson = player.lesson.id.startsWith('review') ? 'Ôn tập' : player.lesson.title;
    window.parentLog.answer(`Bài học: ${lesson}`, ok, exDetail(ex));
  }
  // Ghi vào hàng đợi ôn tập: sai -> hẹn ôn; đúng ngay lần đầu -> giãn lịch ôn
  function recordReview(ok) {
    const ex = player.exercises[player.idx];
    if (!ex || !player.lesson) return;
    if (ok && ex._missed) return;
    if (!ok) {
      if (ex._missed) return;
      ex._missed = true;
    }
    srsRecord(ex._src || player.lesson.id, ex, ok);
  }

  async function correct(target, extraParts = []) {
    if (player.solved) return;
    player.solved = true;
    logAnswer(true);
    recordReview(true);
    const token = player.token;
    if (target) target.classList.add('right');
    audio().playCelebration();
    if (window.spawnConfetti) window.spawnConfetti();
    const praise = pick(L.praises);
    bannerEl.textContent = `🎉 ${praise}`;
    const dot = dotsEl.children[player.idx];
    if (dot) dot.classList.add('done');

    await readExercise([praise, ...extraParts], { gap: 220, rate: 0.85 });
    await sleep(600);
    if (token !== player.token) return;
    player.idx++;
    if (player.idx >= player.exercises.length) finishLesson();
    else {
      if(player.resume){
        progress[player.resume]={idx:player.idx,seed:player.lessonSeed,mistakes:player.mistakes};
        saveProgress();
      }
      renderExercise();
    }
  }

  function wrong(target, hintParts) {
    if (player.solved) return;
    player.mistakes++;
    logAnswer(false);
    recordReview(false);
    audio().playBoing();
    if (target) bounce(target, 'anim-shake');
    readExercise(hintParts || ['Chưa đúng rồi, con thử lại cùng cô nhé!'], { gap: 180, rate: 0.85 });
  }

  function finishLesson() {
    const lesson = player.lesson;
    const stars = player.mistakes <= 1 ? 3 : player.mistakes <= 3 ? 2 : 1;
    const scores=marks(lesson.id);
    const replay=!!scores[player.chapter-1]||isReviewId(lesson.id);
    const prev = progress[lesson.id] ? progress[lesson.id].stars : 0;
    if (!lesson.id.startsWith('review')) {
      scores[player.chapter-1]=Math.max(scores[player.chapter-1]||0,stars);
      delete progress[player.resume];
      progress[lesson.id]={stars:Math.max(prev,stars),chapters:scores};
      saveProgress();
    }
    // Phụ huynh có thể tắt chìa khóa khi học lại / ôn tập, hoặc giới hạn số chìa mỗi ngày
    const getKey = !window.parentLog || window.parentLog.canAwardKey(replay);
    if (!isReviewId(lesson.id)) {
      const level=player.chapter;
      window.dailyPlan?.lessonFinished(lesson.id);
      window.addStar(stars);
      if(getKey){window.wallet.addKeys(1);window.parentLog?.keyAwarded()}
      // Hiện sẵn bản đồ mới bên dưới hoạt cảnh, cả khi học lại hoặc đã xong đảo cuối.
      chooseChapter(lesson,true);
      voyage.finish(areaEl,level,stars,getKey,replay,lesson.id);
      audio().playCelebration();
      const reward = getKey
        ? 'Hoàn thành bài học rồi! Cô tặng con '+['','một','hai','ba'][stars]+' ngôi sao và một chìa khóa!'
        : 'Con giỏi quá!';
      audio().speakSequence([reward],{preferRecorded:true,vietnameseOnly:true});
      return;
    }
    player.prompt = null;
    renderDots();

    areaEl.innerHTML = '';
    const box = el('div', 'ls-finish');
    box.appendChild(el('div', 'ls-finish-trophy', '🏆'));
    box.appendChild(el('div', 'ls-finish-title', `${isReviewId(lesson.id)?'Hoàn thành ôn tập':'Xong chương '+player.chapter+' · '+lesson.title}!`));
    const starRow = el('div', 'ls-finish-stars');
    for (let i = 0; i < 3; i++) {
      const s = el('span', i < stars ? 'on' : 'off', '⭐');
      s.style.animationDelay = `${0.3 + i * 0.35}s`;
      starRow.appendChild(s);
    }
    box.appendChild(starRow);

    const noKeyText = replay && window.parentLog && !window.parentLog._data().settings.replayKeys
      ? 'Học bài mới để nhận chìa khóa nhé 😊'
      : 'Hôm nay bé đã nhận đủ chìa khóa rồi 😊';
    box.appendChild(el('div', 'ls-finish-key', getKey ? '+1 🔑 Chìa khóa mở trò chơi!' : noKeyText));

    const actions = el('div', 'ls-finish-actions');
    // Buổi học hôm nay: nếu còn bước tiếp theo thì nút đầu dẫn tới bước đó
    const next = window.dailyPlan ? window.dailyPlan.lessonFinished(lesson.id) : null;
    const btnPlay = next
      ? el('button', 'action-btn big play ls-daily-next', `🌟 Tiếp: ${next.label}`)
      : el('button', 'action-btn big play', '🎈 Chơi Bắn Bóng');
    btnPlay.addEventListener('click', () => {
      audio().playPop();
      window.subjects.reset();
      exitLesson();
      if (next) next.run();
      else window.goToTab('games');
    });
    const btnMap = el('button', 'action-btn big', '🗺️ Chọn bài khác');
    btnMap.addEventListener('click', () => { audio().playPop(); exitLesson(); });
    const btnAgain = el('button', 'action-btn big secondary', '🔁 Học lại');
    btnAgain.addEventListener('click', () => { audio().playPop(); startLesson(lesson,player.chapter); });
    actions.append(btnPlay,btnMap,btnAgain);
    box.appendChild(actions);
    areaEl.appendChild(box);

    bannerEl.textContent = getKey ? `Bé được ${stars} ngôi sao và 1 chìa khóa!` : `Bé được ${stars} ngôi sao!`;
    window.addStar(stars);
    if (getKey) {
      if (window.parentLog) window.parentLog.keyAwarded();
      setTimeout(() => window.awardKey(), 900);
    }
    audio().playCelebration();
    setTimeout(() => window.spawnConfetti && window.spawnConfetti(), 400);
    const starWord = ['', 'một', 'hai', 'ba'][stars];
    audio().speakSequence(getKey
      ? [`Hoàn thành bài học rồi! Cô tặng con ${starWord} ngôi sao và một chìa khóa!`, 'Con có thể chơi trò bắn bóng rồi đấy!']
      : [`Hoàn thành bài học rồi! Cô tặng con ${starWord} ngôi sao!`],
    { gap: 260, rate: 0.9 });
  }

  btnHome.addEventListener('click', () => { audio().playPop(); exitLesson(); audio().speak('Chào con! Con chọn bài học cùng cô nhé!'); });
  btnReplay.addEventListener('click', () => { if (!player.solved) { audio().playPop(); playPrompt(); } });

  // ==================== EXERCISE RENDERERS ====================
  function choiceRow(items, makeCard) {
    const row = el('div', 'ls-choices');
    items.forEach(item => row.appendChild(makeCard(item)));
    return row;
  }

  function bigSpeaker() {
    const b = el('button', 'ls-speaker', '🔊');
    b.addEventListener('click', () => { if (!player.solved) { audio().playPop(); playPrompt(); } });
    return b;
  }

  function pictureCard(emoji, onTap) {
    const c = el('button', 'ls-card ls-pic', emoji);
    c.addEventListener('click', () => onTap(c));
    return c;
  }

  // Crocodile head with open jaws facing LEFT (like ">"); add class "flip" to face right ("<").
  // Drawn as SVG because the 🐊 emoji faces different directions on different platforms.
  function crocSvg(extraCls = '') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 64 48');
    svg.setAttribute('class', `ls-croc ${extraCls}`);
    svg.innerHTML =
      '<path d="M54 16 L6 3 Q2 4 4 9 L46 24 Z" fill="#27AE60"/>' +            // upper jaw
      '<path d="M46 24 L4 39 Q2 44 6 45 L54 32 Z" fill="#229954"/>' +          // lower jaw
      '<path d="M12 8 l3 5 l3 -4 M22 11 l3 5 l3 -4 M32 14 l3 5 l3 -4" stroke="#FFF" stroke-width="2.5" fill="none" stroke-linejoin="round"/>' +
      '<path d="M12 40 l3 -5 l3 4 M22 37 l3 -5 l3 4 M32 34 l3 -5 l3 4" stroke="#FFF" stroke-width="2.5" fill="none" stroke-linejoin="round"/>' +
      '<ellipse cx="54" cy="24" rx="9" ry="12" fill="#2ECC71"/>' +             // head
      '<circle cx="53" cy="15" r="5" fill="#FFF"/><circle cx="52" cy="15" r="2.5" fill="#333"/>';
    return svg;
  }

  function groupBox(count, emoji, cls = '') {
    const box = el('div', `ls-group ${cls}`);
    const grid = el('div', 'ls-group-items');
    if (count > 4) grid.classList.add('many');
    for (let i = 0; i < count; i++) grid.appendChild(el('span', 'ls-group-item', emoji));
    box.appendChild(grid);
    return box;
  }

  const RENDER = {
    blocks(ex,area){
      const {a,b,add,missing,answer}=ex;
      const result=add?a+b:a-b;
      const palette=['#fa464f','#ff902a','#ffca14','#41bb68','#30aadf','#9762c9','#e05190','#d53d98','#7389a4','#f26154'];
      const stage=el('div','cube-stage'),scene=el('div','cube-scene'), controls=el('div','cube-actions');
      const formula=el('strong','cube-formula',a+(add?' + ':' − ')+(missing?'?':b)+' = '+(missing?result:'?'));
      const toggle=el('button','pi-btn primary');
      function buddy(n,other=0,show=true){
        const box=el('div','cube-friend');
        const color=palette[(n-1)%10];
        const columns=n<=5?1:n===9?3:n<=10?2:Math.ceil(n/5);
        box.style.setProperty('--paint',color);
        box.style.setProperty('--cols',columns);
        box.setAttribute('aria-label',show?String(n):'Nhóm khối');
        for(let i=0;i<n;i++){
          const unit=el('span','cube-unit');
          if(other)unit.style.backgroundColor=palette[((i<other?other:n-other)-1)%10];
          else if(n===7)unit.style.backgroundColor=palette[i];
          box.append(unit);
        }
        const face=el('span','cube-face');
        face.append(el('i',''),el('i',''),el('b',''));
        box.append(face,el('span','cube-feet'));
        if(show)box.append(el('strong','cube-label',String(n)));
        return box;
      }
      let changed=false;
      function draw(){
        scene.replaceChildren();
        if(missing){
          scene.append(buddy(a),el('b','',add?'+':'−'),el('span','cube-unknown','?'),el('b','','='),buddy(result));
        }else if(add){
          if(changed)scene.append(buddy(result,a,false));
          else scene.append(buddy(a),el('b','','+'),buddy(b));
        }else if(changed){
          const removed=buddy(b);removed.classList.add('removed');
          scene.append(buddy(result,0,false),el('b','','Đã tách →'),removed);
        }else scene.append(buddy(a),el('b','','− '+b));
        toggle.textContent=changed?'Làm lại ↺':add?'Ghép khối':'Tách khối';
      }
      toggle.onclick=()=>{if(!player.solved){changed=!changed;audio().playPop();draw()}};
      scene.onclick=()=>{if(!missing)toggle.click()};
      controls.append(formula);
      if(!missing)controls.append(toggle);
      stage.append(scene,controls);area.append(stage);draw();
      area.append(choiceRow(ex.options,v=>{
        const btn=el('button','ls-card ls-num',String(v));
        btn.onclick=()=>{
          if(v!==answer)return wrong(btn);
          formula.textContent=a+(add?' + ':' − ')+b+' = '+result;
          scene.replaceChildren(buddy(result,add?a:0));
          toggle.hidden=true;
          correct(btn,[String(answer)]);
        };
        return btn;
      }));
      setPrompt(missing?'Tìm khối còn thiếu nhé!':add?'Ghép hai bạn lại rồi chọn kết quả nhé!':'Tách bớt khối rồi chọn số còn lại nhé!',
        [String(a),add?'cộng':'trừ',...(missing?['số mấy','bằng',String(result)]:[String(b),'bằng mấy'])]);
    },

    // Nghe âm -> chọn chữ
    pickLetter(ex, area) {
      area.appendChild(bigSpeaker());
      area.appendChild(choiceRow(ex.options, item => {
        const c = el('button', `ls-card ls-letter grp-${ex.group}`, item.letter);
        c.addEventListener('click', () => {
          if (item === ex.target) correct(c, [P.phonemePart(item, false)]);
          else wrong(c, ['Đây là', P.phonemePart(item, false), 'Con tìm chữ', P.phonemePart(ex.target, false)]);
        });
        return c;
      }));
      setPrompt('Bé nghe và chạm vào chữ đúng nhé!', ['Con tìm chữ', P.phonemePart(ex.target, false)]);
    },

    // Nghe âm đầu -> chọn hình
    pickInitial(ex, area) {
      area.appendChild(bigSpeaker());
      area.appendChild(choiceRow(ex.options, item => pictureCard(item.emoji, c => {
        if (item === ex.target) correct(c, [item.word, ...item.word.split(' ').flatMap(P.spellParts)]);
        else wrong(c, ['Đây là', item.word, 'Con tìm hình có âm', P.phonemePart(ex.target, false)]);
      })));
      setPrompt('Hình nào có âm đầu bé vừa nghe?', ['Hình nào có âm đầu là', P.phonemePart(ex.target, false)]);
    },

    // Nghe tiếng -> chọn tiếng đúng dấu thanh
    pickSyllable(ex, area) {
      area.appendChild(bigSpeaker());
      area.appendChild(choiceRow(ex.options, text => {
        const c = el('button', 'ls-card ls-word', text);
        c.addEventListener('click', () => {
          if (text === ex.target) correct(c, P.spellParts(text));
          else wrong(c, ['Đây là tiếng', text, 'Con tìm tiếng', ex.target]);
        });
        return c;
      }));
      setPrompt('Bé nghe kỹ dấu thanh rồi chọn tiếng đúng nhé!', ['Con tìm tiếng', ex.target]);
    },

    // Nhìn hình -> chọn chữ
    pictureWord(ex, area) {
      area.appendChild(el('div', 'ls-hero-pic', ex.target.emoji));
      area.appendChild(choiceRow(ex.options, w => {
        const c = el('button', 'ls-card ls-word', w.text);
        c.addEventListener('click', () => {
          if (w === ex.target) correct(c, [...P.spellParts(w.text), w.say]);
          else wrong(c, ['Đây là chữ', w.text, 'Con thử lại cùng cô nhé!']);
        });
        return c;
      }));
      setPrompt('Đây là hình gì? Bé chọn chữ đúng nhé!', ['Đây là hình gì? Con chọn chữ đúng nhé!']);
    },

    // Đọc từ 2 tiếng (chạm từng tiếng để nghe đánh vần) -> chọn hình
    readWord(ex, area) {
      const wordRow = el('div', 'ls-word-row');
      ex.target.text.split(' ').forEach(syl => {
        const chip = el('button', 'ls-syl');
        chip.append(el('span', 'ls-syl-text', syl), el('span', 'ls-syl-icon', '🔊'));
        chip.addEventListener('click', () => {
          if (player.solved) return;
          audio().playPop();
          audio().readPhonics(P.spellParts(syl), {
            rate: 0.75,
            onStep: i => chip.classList.toggle('speaking', i >= 0)
          }).then(() => chip.classList.remove('speaking'));
        });
        wordRow.appendChild(chip);
      });
      area.appendChild(wordRow);
      area.appendChild(choiceRow(ex.options, w => pictureCard(w.emoji, c => {
        if (w === ex.target) correct(c, [w.text, w.sound]);
        else wrong(c, ['Chưa đúng rồi, con chạm vào chữ để nghe cô đánh vần nhé!']);
      })));
      setPrompt('Bé đọc từ này rồi chọn hình đúng nhé! (Chạm vào chữ để nghe đánh vần)',
        ['Con đọc từ này rồi chọn hình đúng nhé!',ex.target.text]);
    },

    // Đọc câu: karaoke -> bé chạm từng chữ trái sang phải -> chọn hình
    sentence(ex, area) {
      const words = ex.target.text.split(' ');
      let phase = 'listen';
      let expected = 0;
      const token = player.token;

      const row = el('div', 'ls-sentence');
      const spans = words.map((w, i) => {
        const s = el('button', 'ls-sent-word', w);
        s.addEventListener('click', () => onWordTap(i, s));
        row.appendChild(s);
        return s;
      });
      area.appendChild(row);
      const picRow = el('div', 'ls-choices ls-hidden-row');
      area.appendChild(picRow);

      function markNext() {
        spans.forEach((s, i) => s.classList.toggle('next', phase === 'tap' && i === expected));
      }

      async function karaoke() {
        const ok = await audio().readPhonics([ex.target.text], {
          cueMs: ex.target.cueMs, rate: 0.8,
          onStep: i => spans.forEach((s, j) => {
            s.classList.toggle('karaoke-on', j === i);
            if (j === i) bounce(s, 'anim-jump', 500);
          })
        });
        spans.forEach(s => s.classList.remove('karaoke-on'));
        if (!ok || token !== player.token || phase !== 'listen') return;
        phase = 'tap';
        markNext();
        bannerEl.textContent = 'Giờ bé chạm từng chữ, từ trái sang phải nhé! 👉';
        audio().readPhonics(['Giờ con chạm từng chữ từ trái sang phải nhé!'], { rate: 0.9 });
      }

      function onWordTap(i, span) {
        if (phase === 'listen' || player.solved) return;
        if (phase === 'pick') {
          audio().readPhonics([words[i].toLowerCase()], { rate: 0.8 });
          return;
        }
        if (i !== expected) {
          audio().playBoing();
          bounce(spans[expected], 'anim-jump', 500);
          audio().readPhonics(['Con đọc lần lượt từ bên trái sang nhé!'], { rate: 0.9 });
          return;
        }
        audio().playPop();
        span.classList.add('read');
        bounce(span, 'anim-jump', 500);
        expected++;
        if (expected < words.length) {
          markNext();
          audio().readPhonics([words[i].toLowerCase()], { rate: 0.8 });
          return;
        }
        phase = 'pick';
        markNext();
        ex.options.forEach(s => picRow.appendChild(pictureCard(s.emoji, c => {
          if (s === ex.target) correct(c, [ex.target.text]);
          else wrong(c, ['Chưa đúng rồi, con đọc lại câu và chọn hình nhé!']);
        })));
        picRow.classList.remove('ls-hidden-row');
        bannerEl.textContent = 'Câu này nói về hình nào? Bé chọn nhé!';
        audio().readPhonics([words[i].toLowerCase(), 'Câu này nói về hình nào? Con chọn nhé!']);
      }

      setPrompt('Bé nghe cô đọc câu nhé! 👂', [], () => karaoke());
    },

    // Chạm đếm từng đồ vật -> chọn số
    countTap(ex, area) {
      let counted = 0;
      const { n, item } = ex;
      const grid = el('div', 'ls-count-grid');
      if (n > 5) grid.classList.add('two-rows');
      const choiceWrap = el('div', 'ls-choices ls-hidden-row');

      for (let i = 0; i < n; i++) {
        const it = el('button', 'ls-count-item');
        it.appendChild(el('span', 'ls-count-emoji', item.emoji));
        it.addEventListener('click', () => {
          if (it.dataset.num) {
            audio().speakSequence([numWord(+it.dataset.num)], { rate: 0.85 });
            return;
          }
          counted++;
          it.dataset.num = counted;
          it.classList.add('counted');
          it.appendChild(el('span', 'ls-count-badge', String(counted)));
          audio().playPop();
          bounce(it, 'anim-jump', 500);
          if (counted < n) {
            audio().speakSequence([numWord(counted)], { rate: 0.85 });
          } else {
            choiceWrap.classList.remove('ls-hidden-row');
            const text = `Có tất cả mấy ${item.name}? Bé chọn số nhé!`;
            const voiceParts = ['Có tất cả mấy', item.name, 'Con chọn số nhé!'];
            player.prompt = { text, voice: voiceParts };
            bannerEl.textContent = text;
            audio().speakSequence([numWord(counted), ...voiceParts], { gap: 180, rate: 0.85 });
          }
        });
        grid.appendChild(it);
      }

      numberOptions(n, 3, ex.lo, ex.hi).forEach(v => {
        const c = el('button', 'ls-card ls-num', String(v));
        c.addEventListener('click', () => {
          if (v === n) correct(c, ['Có tất cả', numWord(n), item.name]);
          else wrong(c, ['Chưa đúng rồi, con đếm lại cùng cô nhé!']);
        });
        choiceWrap.appendChild(c);
      });

      area.append(grid, choiceWrap);
      const text = `Bé chạm vào từng ${item.name} để đếm nhé!`;
      setPrompt(text, ['Con chạm vào từng', item.name, 'để đếm cùng cô nhé!']);
    },

    // Nghe số -> chọn thẻ số
    pickNumber(ex, area) {
      area.appendChild(bigSpeaker());
      area.appendChild(choiceRow(ex.options, v => {
        const c = el('button', 'ls-card ls-num', String(v));
        c.addEventListener('click', () => {
          if (v === ex.n) correct(c, ['Số', numWord(v)]);
          else wrong(c, ['Đây là số', numWord(v), 'Con tìm số', numWord(ex.n)]);
        });
        return c;
      }));
      setPrompt('Bé nghe và tìm đúng số nhé!', ['Con tìm số', numWord(ex.n)]);
    },

    // Nghe số -> chọn nhóm có đúng số lượng
    pickGroup(ex, area) {
      area.appendChild(choiceRow(ex.options, v => {
        const g = groupBox(v, ex.item.emoji, 'ls-group-btn');
        g.addEventListener('click', () => {
          if (v === ex.n) correct(g, ['Nhóm này có', numWord(v), ex.item.name]);
          else wrong(g, ['Nhóm này có', numWord(v), ex.item.name, 'Con đếm lại cùng cô nhé!']);
        });
        return g;
      }));
      setPrompt(`Bé tìm nhóm có ${ex.n} ${ex.item.name} nhé!`, ['Con tìm nhóm có', numWord(ex.n), ex.item.name]);
    },

    // Bên nào nhiều hơn / ít hơn / bằng nhau
    compareMoreLess(ex, area) {
      const { a, b, ask, item } = ex;
      const answer = a === b ? 'equal' : ((ask === 'nhiều') === (a > b) ? 'left' : 'right');
      const row = el('div', 'ls-compare');
      const left = groupBox(a, item.emoji, 'ls-group-btn side');
      const mid = el('button', 'ls-card ls-equal-btn', '= Bằng nhau');
      const right = groupBox(b, item.emoji, 'ls-group-btn side');
      const tap = (side, node) => {
        if (side === answer) {
          correct(node, [side === 'equal' ? 'Hai bên bằng nhau!' : (ask === 'nhiều' ? 'Bên này nhiều hơn!' : 'Bên này ít hơn!')]);
        } else {
          wrong(node, ['Chưa đúng rồi, con đếm hai bên cùng cô nhé!']);
        }
      };
      left.addEventListener('click', () => tap('left', left));
      right.addEventListener('click', () => tap('right', right));
      mid.addEventListener('click', () => tap('equal', mid));
      row.append(left, mid, right);
      area.appendChild(row);
      const voiceText = ask === 'nhiều'
        ? 'Bên nào nhiều hơn? Nếu bằng nhau con chọn nút Bằng nhau nhé!'
        : 'Bên nào ít hơn? Nếu bằng nhau con chọn nút Bằng nhau nhé!';
      setPrompt(`Bên nào ${ask.toUpperCase()} hơn? 🤔`, [voiceText]);
    },

    // Chọn dấu >, <, = (cá sấu há miệng về phía nhiều hơn)
    compareSign(ex, area) {
      const { a, b, sign, item } = ex;
      const row = el('div', 'ls-compare');
      const left = groupBox(a, item.emoji, 'side');
      left.appendChild(el('div', 'ls-group-num', String(a)));
      const slot = el('div', 'ls-sign-slot', '?');
      const right = groupBox(b, item.emoji, 'side');
      right.appendChild(el('div', 'ls-group-num', String(b)));
      row.append(left, slot, right);
      area.appendChild(row);

      const rel = { '>': 'lớn hơn', '<': 'bé hơn', '=': 'bằng' };
      area.appendChild(choiceRow(['>', '<', '='], s => {
        const c = el('button', 'ls-card ls-sign');
        c.appendChild(el('span', 'ls-sign-char', s));
        if (s !== '=') c.appendChild(crocSvg(s === '<' ? 'flip' : ''));
        c.addEventListener('click', () => {
          if (s === sign) {
            slot.innerHTML = '';
            slot.appendChild(el('span', 'ls-sign-char', s));
            if (s !== '=') slot.appendChild(crocSvg(`big ${s === '<' ? 'flip' : ''}`));
            slot.classList.add('solved');
            correct(c, [numWord(a), rel[s], numWord(b)]);
          } else {
            wrong(c, ['Chưa đúng rồi, chú cá sấu luôn há miệng về phía nhiều hơn nhé!']);
          }
        });
        return c;
      }));
      setPrompt('Bé chọn dấu đúng nhé! 🐊 Cá sấu há miệng về phía nhiều hơn.',
        ['Con chọn dấu đúng nhé! Cá sấu há miệng về phía nhiều hơn.']);
    },

    // Quy tắc chính tả c/k, g/gh, ng/ngh
    spellingRule(ex, area) {
      const q = ex.quiz;
      const hero = el('div', 'ls-spell-hero');
      hero.appendChild(el('div', 'ls-hero-pic', q.emoji));

      const wordRow = el('div', 'ls-spell-word');
      const slot = el('span', 'ls-spell-slot', '?');
      const tail = el('span', 'ls-spell-tail', q.vowel);
      wordRow.append(slot, tail);
      hero.appendChild(wordRow);
      area.appendChild(hero);

      area.appendChild(choiceRow(ex.options, opt => {
        const c = el('button', 'ls-card ls-letter grp-consonant', opt);
        c.addEventListener('click', () => {
          if (opt === q.prefix) {
            slot.textContent = opt;
            slot.classList.add('filled');
            correct(c, [q.full, q.hint]);
          } else {
            wrong(c, ['Chưa đúng rồi! ' + q.hint]);
          }
        });
        return c;
      }));

      const text = `Bé chọn chữ đúng để điền vào từ "${q.full}" nhé! ✨`;
      setPrompt(text, ['Con chọn chữ đúng để điền vào từ', q.full, 'nhé!']);
    },

    // Ghép từ có nghĩa
    fillWord(ex, area) {
      const p = ex.puzzle;
      area.appendChild(el('div', 'ls-hero-pic', p.emoji));

      const wordRow = el('div', 'ls-fill-row');
      const first = el('span', 'ls-fill-fixed', p.first);
      const slot = el('span', 'ls-fill-slot', '?');
      wordRow.append(first, slot);
      area.appendChild(wordRow);

      area.appendChild(choiceRow(ex.options, w => {
        const c = el('button', 'ls-card ls-word', w);
        c.addEventListener('click', () => {
          if (w === p.second) {
            slot.textContent = w;
            slot.classList.add('filled');
            correct(c, [p.full]);
          } else {
            wrong(c, ['Chưa đúng rồi, con chọn lại cùng cô nhé!']);
          }
        });
        return c;
      }));

      const text = `Bé nhìn hình và chọn tiếng đúng để ghép thành "${p.full}" nhé! 🧩`;
      setPrompt(text, ['Con nhìn hình và chọn tiếng đúng để ghép thành từ', p.full, 'nhé!']);
    },

    // Nghe vần -> chọn vần
    pickRhyme(ex, area) {
      const t = ex.target;
      area.appendChild(bigSpeaker());
      area.appendChild(choiceRow(ex.options, item => {
        const c = el('button', 'ls-card ls-word ls-rhyme', item.rhyme);
        c.addEventListener('click', () => {
          if (item === t) correct(c, ['Vần', rhymePart(t.rhyme), ...P.spellParts(t.word)]);
          else wrong(c, ['Đây là vần', rhymePart(item.rhyme), 'Con tìm vần', rhymePart(t.rhyme)]);
        });
        return c;
      }));
      setPrompt('Bé nghe cô đọc vần rồi chạm vào vần đúng nhé! 🎵', ['Con tìm vần', rhymePart(t.rhyme)]);
    },

    // Nghe vần -> chọn hình có vần đó
    findRhymeWord(ex, area) {
      const t = ex.target;
      area.appendChild(bigSpeaker());
      area.appendChild(choiceRow(ex.options, item => pictureCard(item.emoji, c => {
        if (item === t) correct(c, P.spellParts(t.word));
        else wrong(c, ['Đây là', item.word, 'Con tìm hình có vần', rhymePart(t.rhyme)]);
      })));
      setPrompt('Hình nào có vần bé vừa nghe? 🖼️', ['Hình nào có vần', rhymePart(t.rhyme)]);
    },

    // Nhìn hình -> chọn vần còn thiếu (âm đầu + ? = tiếng)
    completeRhyme(ex, area) {
      const t = ex.target;
      const a = P.analyzeSyllable(t.word);
      const hero = el('div', 'ls-spell-hero');
      hero.appendChild(el('div', 'ls-hero-pic', t.emoji));
      const wordRow = el('div', 'ls-spell-word');
      const slot = el('span', 'ls-spell-slot', '?');
      wordRow.append(el('span', 'ls-spell-tail', a.onset), slot);
      hero.appendChild(wordRow);
      area.appendChild(hero);

      area.appendChild(choiceRow(ex.options, item => {
        const c = el('button', 'ls-card ls-word ls-rhyme', item.rhyme);
        c.addEventListener('click', () => {
          if (item === t) {
            slot.textContent = a.syllable.slice(a.onset.length);
            slot.classList.add('filled');
            correct(c, P.spellParts(t.word));
          } else {
            wrong(c, ['Đây là vần', rhymePart(item.rhyme), 'Con nhìn hình, đọc lại cùng cô nhé!', t.word]);
          }
        });
        return c;
      }));
      setPrompt(`Bé chọn vần đúng để ghép thành "${t.word}" nhé! 🧩`, ['Con chọn vần đúng để ghép thành tiếng', t.word]);
    },

    // Tập viết: tô chữ bằng ngón tay (khối tô chữ của abc-lab.js)
    traceLetter(ex, area) {
      const part = P.phonemePart(P.findLetter(ex.letter), false);
      area.appendChild(window.abcLab.createTracer(ex.letter, {
        isLocked: () => player.solved,
        onPass: () => correct(null, ['Con tô chữ', part, 'đẹp quá!']),
        onFail: (stage, msg) => wrong(stage, window.abcLab.traceHint(msg))
      }));
      setPrompt(`Bé dùng ngón tay tô theo chữ "${ex.letter}" nhé! ✍️`, ['Con tô theo chữ', part, 'nhé!']);
    },

    // Đọc hiểu: cô đọc truyện (tô sáng từng câu) -> hỏi 1 câu -> chọn hình
    story(ex, area) {
      const s = ex.story;
      const token = player.token;
      const box = el('div', 'ls-story');
      box.appendChild(el('div', 'ls-story-scene', s.scene));
      const lines = el('div', 'ls-story-lines');
      lines.appendChild(el('div', 'ls-story-title', s.title));
      let reading = 0;
      const highlight = i => spans.forEach((x, j) => x.classList.toggle('karaoke-on', j === i));
      const spans = s.sentences.map((t, index) => {
        const b = el('button', 'ls-story-line', t);
        b.addEventListener('click', () => {
          if (player.solved) return;
          audio().playPop();
          read(index, !ask.classList.contains('ls-hidden-row'));
        });
        lines.appendChild(b);
        return b;
      });
      box.appendChild(lines);
      area.appendChild(box);

      const ask = el('div', 'ls-story-ask ls-hidden-row');
      const question = el('button', 'ls-story-q', '🔊 ' + s.question);
      question.addEventListener('click', () => {
        if (player.solved) return;
        reading++;
        highlight(-1);
        audio().readPhonics(s.question);
      });
      ask.appendChild(question);
      ask.appendChild(choiceRow(shuffle(s.options), o => {
        const c = el('button', 'ls-card ls-story-opt');
        c.append(el('span', 'ls-story-opt-pic', o.emoji), el('span', 'ls-story-opt-text', o.text));
        c.addEventListener('click', () => {
          if (o === s.options[0]) correct(c, [o.text]);
          else wrong(c, ['Chưa đúng rồi, con thử lại cùng cô nhé!', s.question]);
        });
        return c;
      }));
      area.appendChild(ask);

      async function read(from = 0, oneLine = false) {
        const turn = ++reading;
        highlight(-1);
        const parts = oneLine ? [s.sentences[from]] : [...s.sentences.slice(from), s.question];
        const ok = await audio().readPhonics(parts, {
          rate: 0.82,
          onStep: i => highlight(i < 0 ? -1 : from + i)
        });
        if (turn !== reading) return;
        highlight(-1);
        if (!ok || oneLine || token !== player.token || !area.contains(box) || player.solved) return;
        ask.classList.remove('ls-hidden-row');
        bannerEl.textContent = `${s.question} Bé chọn hình nhé!`;
      }
      setPrompt(`Bé nghe cô đọc truyện "${s.title}" nhé! 📚`, [], () => read());
    },

    // Số đến 20 bằng khung 10 ô: 1 khung đầy (1 chục) + khung còn lại
    tenFrame(ex, area) {
      const { n } = ex;
      const row = el('div', 'ls-tenframes');
      [10, n - 10].forEach(k => {
        const f = el('div', 'ls-tenframe');
        for (let i = 0; i < 10; i++) f.appendChild(el('span', `ls-tf-cell${i < k ? ' on' : ''}`));
        row.appendChild(f);
      });
      area.appendChild(row);
      area.appendChild(choiceRow(numberOptions(n, 3, 11, 20), v => {
        const c = el('button', 'ls-card ls-num', String(v));
        c.addEventListener('click', () => {
          if (v === n) correct(c, ['Mười', 'và', numWord(n - 10), 'là', numWord(n)]);
          else wrong(c, ['Chưa đúng rồi! Khung đầy là mười chấm, con đếm thêm khung bên phải nhé!']);
        });
        return c;
      }));
      setPrompt('Có tất cả bao nhiêu chấm tròn? Khung đầy là 10 chấm nhé! 🔟', ['Có tất cả bao nhiêu chấm tròn? Khung đầy là mười chấm nhé!']);
    },

    // Xem đồng hồ: nhìn đồng hồ -> chọn giờ
    clockSet(ex, area) {
      window.clockGame(area,ex.h,ex.level,{setPrompt,correct,wrong});
    },
    clockRead(ex, area) {
      area.appendChild(window.mathLab.clockSvg(ex.h, 'big'));
      area.appendChild(choiceRow(ex.options, v => {
        const c = el('button', 'ls-card ls-word', String(v).includes(':')?v:v+' giờ');
        c.addEventListener('click', () => {
          if (v === ex.h) correct(c, [window.mathLab.clockWords(ex.h)]);
          else wrong(c, ['Con xem kim ngắn chỉ giờ và kim dài chỉ phút nhé!']);
        });
        return c;
      }));
      setPrompt('Đồng hồ chỉ mấy giờ? 🕐', ['Đồng hồ chỉ mấy giờ?']);
    },

    // Xem đồng hồ: nghe giờ -> chọn đồng hồ
    clockFind(ex, area) {
      area.appendChild(choiceRow(ex.options, v => {
        const c = el('button', 'ls-card ls-clock-card');
        c.appendChild(window.mathLab.clockSvg(v, 'small'));
        c.addEventListener('click', () => {
          if (v === ex.h) correct(c, [window.mathLab.clockWords(ex.h)]);
          else wrong(c, ['Đồng hồ này chỉ', window.mathLab.clockWords(v), 'Con tìm đồng hồ chỉ', window.mathLab.clockWords(ex.h)+' nhé!']);
        });
        return c;
      }));
      setPrompt(`Đồng hồ nào chỉ ${String(ex.h).includes(':')?ex.h:ex.h+' giờ'}? 🕐`, ['Đồng hồ nào chỉ', window.mathLab.clockWords(ex.h)+'?']);
    },

    // Gộp số
    mergeNumbers(ex, area) {
      const { a, b, sum, item } = ex;
      const row = el('div', 'ls-calc-row');

      const grpA = groupBox(a, item.emoji, 'side');
      grpA.appendChild(el('div', 'ls-group-num', String(a)));

      const plus = el('div', 'ls-calc-sym', '+');

      const grpB = groupBox(b, item.emoji, 'side');
      grpB.appendChild(el('div', 'ls-group-num', String(b)));

      const eq = el('div', 'ls-calc-sym', '=');
      const slot = el('div', 'ls-calc-slot', '?');

      row.append(grpA, plus, grpB, eq, slot);
      area.appendChild(row);

      const opts = numberOptions(sum, 3, 1, 20);
      area.appendChild(choiceRow(opts, v => {
        const c = el('button', 'ls-card ls-num', String(v));
        c.addEventListener('click', () => {
          if (v === sum) {
            slot.textContent = String(sum);
            slot.classList.add('solved');
            correct(c, ['Gộp lại có tất cả', numWord(sum), item.name]);
          } else {
            wrong(c, ['Chưa đúng rồi, con đếm hai bên gộp lại cùng cô nhé!']);
          }
        });
        return c;
      }));

      const text = `Gộp ${a} ${item.name} và ${b} ${item.name} được mấy? Bé chọn số nhé! 🤲`;
      setPrompt(text, ['Gộp', numWord(a), item.name, 'và', numWord(b), item.name, 'được mấy? Con chọn số nhé!']);
    },

    // Tách số
    splitNumbers(ex, area) {
      const { total, part, remain, item } = ex;
      const wrap = el('div', 'ls-calc-row');

      const topGrp = groupBox(total, item.emoji, 'side');
      topGrp.appendChild(el('div', 'ls-group-num', `Có tất cả ${total}`));
      const b1 = groupBox(part, item.emoji, 'side');
      b1.appendChild(el('div', 'ls-group-num', `Bớt ${part}`));

      const b2 = el('div', 'ls-split-slot-grp');
      const slot = el('div', 'ls-calc-slot', '?');
      b2.append(slot, el('div', 'ls-group-num', 'Còn lại'));

      wrap.append(topGrp, el('div', 'ls-calc-sym', '−'), b1, el('div', 'ls-calc-sym', '='), b2);
      area.appendChild(wrap);

      const opts = numberOptions(remain, 3, 1, 10);
      area.appendChild(choiceRow(opts, v => {
        const c = el('button', 'ls-card ls-num', String(v));
        c.addEventListener('click', () => {
          if (v === remain) {
            slot.textContent = String(remain);
            slot.classList.add('solved');
            correct(c, ['Còn lại', numWord(remain), item.name]);
          } else {
            wrong(c, ['Chưa đúng rồi, con đếm lại số còn lại cùng cô nhé!']);
          }
        });
        return c;
      }));

      const text = `Có ${total} ${item.name}, bớt đi ${part} thì còn mấy? Bé chọn số nhé! 🔢`;
      setPrompt(text, ['Có tất cả', numWord(total), item.name, 'bớt đi', numWord(part), 'thì còn lại mấy? Con chọn số nhé!']);
    },

    // Phép tính cộng & trừ trực quan
    mathOperation(ex, area) {
      const { a, b, op, result, item } = ex;
      const row = el('div', 'ls-calc-row');

      const cardA = el('div', 'ls-calc-card');
      cardA.appendChild(el('div', 'ls-calc-big-num', String(a)));
      cardA.appendChild(el('div', 'ls-calc-mini-items', a<=6?item.emoji.repeat(a):''));

      const opSym = el('div', 'ls-calc-sym', op);

      const cardB = el('div', 'ls-calc-card');
      cardB.appendChild(el('div', 'ls-calc-big-num', String(b)));
      cardB.appendChild(el('div', 'ls-calc-mini-items', b<=6?item.emoji.repeat(b):''));

      const eqSym = el('div', 'ls-calc-sym', '=');
      const slot = el('div', 'ls-calc-slot', '?');

      row.append(cardA, opSym, cardB, eqSym, slot);
      area.appendChild(row);

      const opts = numberOptions(result, 4, 1, 20);
      area.appendChild(choiceRow(opts, v => {
        const c = el('button', 'ls-card ls-num', String(v));
        c.addEventListener('click', () => {
          if (v === result) {
            slot.textContent = String(result);
            slot.classList.add('solved');
            correct(c, [numWord(a), op === '+' ? 'cộng' : 'trừ', numWord(b), 'bằng', numWord(result)]);
          } else {
            wrong(c, ['Chưa đúng rồi, con tính lại cùng cô nhé!']);
          }
        });
        return c;
      }));

      const opText = op === '+' ? 'cộng' : 'trừ';
      const text = `${a} ${opText} ${b} bằng mấy? Bé chọn kết quả nhé! ➕`;
      setPrompt(text, [numWord(a), opText, numWord(b), 'bằng mấy? Con chọn số nhé!']);
    },

    // Nhận biết hình khối
    pickShape(ex, area) {
      area.appendChild(bigSpeaker());
      area.appendChild(choiceRow(ex.options, s => {
        const c = el('button', 'ls-card ls-shape-card');
        c.appendChild(el('span', 'ls-shape-icon', s.icon));
        c.appendChild(el('span', 'ls-shape-title', s.name));
        c.addEventListener('click', () => {
          if (s.id === ex.target.id) {
            correct(c, [s.name]);
          } else {
            wrong(c, ['Đây là', s.name, 'Con tìm', ex.target.name, 'nhé!']);
          }
        });
        return c;
      }));

      const text = `Bé hãy tìm "${ex.target.name}" nhé! 🔷`;
      setPrompt(text, ['Con hãy tìm', ex.target.name, 'nhé!']);
    },

    // Dãy quy luật tư duy logic
    patternNext(ex, area) {
      const p = ex.target;
      const row = el('div', 'ls-pattern-row');
      p.seq.forEach(ch => {
        const it = el('div', 'ls-pattern-item', ch);
        row.appendChild(it);
      });
      const slot = el('div', 'ls-pattern-slot', '❓');
      row.appendChild(slot);
      area.appendChild(row);

      area.appendChild(choiceRow(ex.options, opt => {
        const c = el('button', 'ls-card ls-pattern-btn', opt);
        c.addEventListener('click', () => {
          if (opt === p.next) {
            slot.textContent = opt;
            slot.classList.add('solved');
            correct(c, ['Đúng rồi!', 'Tiếp theo là', p.name || opt]);
          } else {
            wrong(c, ['Chưa đúng rồi, con quan sát quy luật thật kỹ nhé!']);
          }
        });
        return c;
      }));

      const text = 'Bé nhìn quy luật và tìm hình tiếp theo nhé! 🤔';
      setPrompt(text, ['Bé nhìn quy luật và tìm hình tiếp theo vào dấu hỏi chấm nhé!']);
    }
  };

  // ==================== ENTRY ====================
  function enter(home=false) {
    if(home){window.subjects?.reset();if(!playerEl.classList.contains("is-hidden"))exitLesson()}
    if (!playerEl.classList.contains('is-hidden')) {
      if (player.pendingPrompt) playPrompt();
      return;
    }
    renderMap();
    if (window.dailyPlan && window.dailyPlan.celebrate()) return;
    audio().speak('Chào con! Con chọn bài học cùng cô nhé!');
  }

  // Ưu tiên dạng bài có ít chương hoàn thành nhất.
  const nextLesson = trackKey => trackLessons(trackKey).filter(l=>marks(l.id).length<6)
    .sort((a,b)=>marks(a.id).length-marks(b.id).length)[0]||null;

  renderMap();
  window.lessons = {
    enter, BUILD, player,
    startLesson, chooseChapter, reviewLesson, canReview, renderMap, reviewSummary, nextLesson,
    lessonById, trackLessons, getProgress: () => progress, TRACKS
  };
})();
