// "Hôm nay học gì": buổi học 3 bước mỗi ngày ở đầu tab Bài Học
//   📖 Bài mới (bài mở khóa tiếp theo của track đang chậm hơn) -> 🔁 Ôn tập 5 câu -> 🎮 Chơi 1 game.
// Làm lần lượt; xong cả 3 bước thì +2 ⭐ (1 lần/ngày) và tính chuỗi ngày liên tiếp 🔥.
// Nạp sau lessons.js và minigame.js (cần window.lessons, window.goToTab, sự kiện 'behocvui:game-finished').
(function () {
  const STORE_KEY = 'beHocVui.daily.v1';
  const BONUS_STARS = 2;
  const KEEP_DAYS = 120;
  const audio = () => window.kidsAudio;
  const api = () => window.lessons;

  const pad = n => String(n).padStart(2, '0');
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  const freshSteps = () => ({ lesson: false, review: false, game: false });
  let data = { day: '', lessonId: null, replay: false, steps: freshSteps(), rewarded: false, celebrate: false, history: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (saved) data = { ...data, ...saved, steps: { ...freshSteps(), ...(saved.steps || {}) }, history: saved.history || {} };
  } catch (e) { /* ignore */ }
  const save = () => { try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ } };

  // Chọn bài cho hôm nay: bài tiếp theo của track có tỉ lệ hoàn thành thấp hơn
  // (bằng nhau thì xen kẽ theo ngày); học hết rồi thì học lại bài ít sao nhất.
  function chooseLesson() {
    const L = api();
    const prog = L.getProgress();
    const cands = L.TRACKS.map(t => {
      const list = L.trackLessons(t.key);
      return { next: L.nextLesson(t.key), ratio: list.filter(l => prog[l.id]).length / list.length };
    }).filter(c => c.next);
    if (cands.length) {
      cands.sort((a, b) => a.ratio - b.ratio);
      const tie = cands.length > 1 && cands[0].ratio === cands[1].ratio;
      return { id: cands[tie ? new Date().getDate() % 2 : 0].next.id, replay: false };
    }
    const all = L.TRACKS.flatMap(t => L.trackLessons(t.key));
    const minStars = Math.min(...all.map(l => (prog[l.id] ? prog[l.id].stars : 0)));
    const weakest = all.filter(l => (prog[l.id] ? prog[l.id].stars : 0) === minStars);
    return { id: weakest[Math.floor(Math.random() * weakest.length)].id, replay: true };
  }

  function ensure() {
    const today = dayKey();
    if (data.day === today && data.lessonId && api().lessonById(data.lessonId)) return;
    const pick = chooseLesson();
    data.day = today;
    data.lessonId = pick.id;
    data.replay = pick.replay;
    data.steps = freshSteps();
    data.rewarded = false;
    data.celebrate = false;
    Object.keys(data.history).sort().slice(0, -KEEP_DAYS).forEach(k => delete data.history[k]);
    save();
  }

  const STEPS = [
    {
      key: 'lesson', icon: '📖',
      title: () => (data.replay ? 'Học lại' : 'Bài mới'),
      sub: () => (api().lessonById(data.lessonId) || {}).title || ''
    },
    { key: 'review', icon: '🔁', title: () => 'Ôn tập', sub: () => '5 câu' },
    { key: 'game', icon: '🎮', title: () => 'Chơi game', sub: () => '1 lượt' }
  ];
  const currentIndex = () => STEPS.findIndex(s => !data.steps[s.key]); // -1: xong hết

  function runStep(key) {
    const L = api();
    if (key === 'lesson') L.startLesson(L.lessonById(data.lessonId));
    else if (key === 'review') L.startLesson(L.reviewLesson(null));
    else window.goToTab('games');
  }

  function onStepTap(step, i, btn) {
    const cur = currentIndex();
    if (cur !== -1 && i > cur) {
      audio().playBoing();
      btn.classList.remove('anim-shake');
      void btn.offsetWidth;
      btn.classList.add('anim-shake');
      audio().speak('Con làm xong bước trước rồi mới tới bước này nhé!');
      return;
    }
    audio().playPop();
    runStep(step.key);
  }

  function speakPlan() {
    const cur = currentIndex();
    if (cur === -1) {
      audio().speak('Con đã học xong buổi hôm nay rồi! Mai mình học tiếp nhé!');
      return;
    }
    const lesson = api().lessonById(data.lessonId);
    audio().speak(`Hôm nay con học bài ${lesson ? lesson.title : ''}, ôn tập năm câu, rồi chơi một trò chơi nhé!`);
  }

  function streak() {
    const d = new Date();
    if (!data.history[dayKey(d)]) d.setDate(d.getDate() - 1); // hôm nay chưa xong thì tính tới hôm qua
    let n = 0;
    while (data.history[dayKey(d)]) {
      n++;
      d.setDate(d.getDate() - 1);
    }
    return n;
  }

  function render() {
    const box = document.getElementById('lsDaily');
    if (!box || !api()) return;
    ensure();
    box.innerHTML = '';
    const cur = currentIndex();
    const title = el('button', 'ls-daily-title', cur === -1 ? '🎉 Xong buổi học hôm nay!' : '🌟 Hôm nay học gì?');
    title.addEventListener('click', () => { audio().playPop(); speakPlan(); });
    box.appendChild(title);

    const steps = el('div', 'ls-daily-steps');
    STEPS.forEach((s, i) => {
      if (i) steps.appendChild(el('span', 'ls-daily-arrow', '➜'));
      const done = data.steps[s.key];
      const b = el('button', `ls-daily-step ${done ? 'done' : i === cur ? 'current' : 'locked'}`);
      b.appendChild(el('span', 'ls-daily-icon', done ? '✅' : s.icon));
      const txt = el('span', 'ls-daily-text');
      txt.append(el('b', '', s.title()), el('small', '', s.sub()));
      b.appendChild(txt);
      b.addEventListener('click', () => onStepTap(s, i, b));
      steps.appendChild(b);
    });
    box.appendChild(steps);
    const st = streak();
    box.appendChild(el('div', 'ls-daily-streak', st ? `🔥 ${st} ngày` : ''));
  }

  // Gọi từ lessons.js khi học xong một bài. Trả về bước tiếp theo { label, run } nếu bài này
  // vừa giúp hoàn thành một bước của hôm nay, ngược lại null.
  function lessonFinished(lessonId) {
    ensure();
    let advanced = false;
    if (lessonId === data.lessonId && !data.steps.lesson) {
      data.steps.lesson = true;
      advanced = true;
    } else if (lessonId.startsWith('review') && data.steps.lesson && !data.steps.review) {
      data.steps.review = true;
      advanced = true;
    }
    if (data.steps.lesson && !data.steps.review && !api().canReview(null)) data.steps.review = true;
    save();
    if (!advanced) return null;
    const cur = currentIndex();
    if (cur === 1) return { label: 'Ôn tập 5 câu', run: () => runStep('review') };
    if (cur === 2) return { label: 'Chơi 1 trò chơi', run: () => runStep('game') };
    return null;
  }

  // Chơi xong một lượt game (bất kỳ) sau khi đã học + ôn -> hoàn thành buổi học hôm nay
  window.addEventListener('behocvui:game-finished', () => {
    if (!api()) return;
    ensure();
    if (!data.steps.lesson || !data.steps.review || data.steps.game) return;
    data.steps.game = true;
    if (!data.rewarded) {
      data.rewarded = true;
      data.celebrate = true; // khen khi bé quay lại tab Bài Học (tránh đè lời đọc kết quả game)
      data.history[data.day] = 1;
      if (window.addStar) window.addStar(BONUS_STARS);
    }
    save();
  });

  // Gọi khi vào tab Bài Học. Trả về true nếu đã khen (để lessons.js không chào nữa).
  function celebrate() {
    if (!data.celebrate) return false;
    data.celebrate = false;
    save();
    audio().playCelebration();
    if (window.spawnConfetti) window.spawnConfetti();
    const st = streak();
    audio().speakSequence([
      'Con đã hoàn thành buổi học hôm nay rồi! Cô tặng con hai ngôi sao!',
      st >= 2 ? `Con đã học đều ${st} ngày liền, giỏi quá!` : 'Mai mình học tiếp nhé!'
    ], { gap: 260, rate: 0.9 });
    return true;
  }

  // Cho báo cáo phụ huynh
  function summary() {
    if (!api()) return null;
    ensure();
    return {
      steps: { ...data.steps },
      lessonTitle: (api().lessonById(data.lessonId) || {}).title || '',
      replay: data.replay,
      streak: streak(),
      totalDays: Object.keys(data.history).length
    };
  }

  window.dailyPlan = { render, lessonFinished, celebrate, summary };
  render();
})();
