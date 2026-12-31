// Sổ sticker (chạm ⭐ trên header để mở) + mục tiêu phần thưởng do bố mẹ đặt.
// - Mỗi gói sticker giá PACK_PRICE ⭐, ra 1 sticker chưa có (ngẫu nhiên trong mọi chủ đề).
// - Mục tiêu: "Đủ N ⭐ thì được …" tính theo wallet.earned (sao kiếm được từ lúc đặt, tiêu sao không làm tụt).
//   Đạt mục tiêu: ⭐ trên header có 🎁 nhấp nháy; mở sổ thì cô chúc mừng và nhắc bé nhờ bố mẹ trao thưởng.
// Nạp sau wallet.js, parent.js, app.js.
(function () {
  const STORE_KEY = 'beHocVui.stickers.v1';
  const GOAL_KEY = 'beHocVui.goal.v1';
  const PACK_PRICE = 10;
  const audio = () => window.kidsAudio;

  const THEMES = [
    { key: 'animals', name: 'Con vật', icon: '🐾', items: [
      ['🐶', 'con chó'], ['🐱', 'con mèo'], ['🐰', 'con thỏ'], ['🐻', 'con gấu'], ['🐼', 'gấu trúc'], ['🦁', 'sư tử'],
      ['🐯', 'con hổ'], ['🐘', 'con voi'], ['🦒', 'hươu cao cổ'], ['🐵', 'con khỉ'], ['🐔', 'con gà'], ['🐷', 'con lợn']] },
    { key: 'sea', name: 'Biển cả', icon: '🌊', items: [
      ['🐟', 'con cá'], ['🐠', 'cá nhiệt đới'], ['🐡', 'cá nóc'], ['🦈', 'cá mập'], ['🐬', 'cá heo'], ['🐳', 'cá voi'],
      ['🐙', 'bạch tuộc'], ['🦀', 'con cua'], ['🦐', 'con tôm'], ['🐢', 'con rùa'], ['🦑', 'con mực'], ['🐚', 'vỏ ốc']] },
    { key: 'vehicles', name: 'Xe cộ', icon: '🚗', items: [
      ['🚗', 'ô tô'], ['🚌', 'xe buýt'], ['🚓', 'xe cảnh sát'], ['🚑', 'xe cứu thương'], ['🚒', 'xe cứu hỏa'], ['🚜', 'máy cày'],
      ['🚲', 'xe đạp'], ['🛵', 'xe máy'], ['🚂', 'tàu hỏa'], ['✈️', 'máy bay'], ['🚁', 'trực thăng'], ['🚀', 'tên lửa']] },
    { key: 'food', name: 'Đồ ăn', icon: '🍎', items: [
      ['🍎', 'quả táo'], ['🍌', 'quả chuối'], ['🍉', 'dưa hấu'], ['🍇', 'chùm nho'], ['🍓', 'quả dâu'], ['🥭', 'quả xoài'],
      ['🥕', 'cà rốt'], ['🌽', 'bắp ngô'], ['🍞', 'bánh mì'], ['🍦', 'kem'], ['🍰', 'bánh ngọt'], ['🍭', 'kẹo mút']] },
    { key: 'nature', name: 'Thiên nhiên', icon: '🌈', items: [
      ['☀️', 'ông mặt trời'], ['🌙', 'mặt trăng'], ['⭐', 'ngôi sao'], ['🌈', 'cầu vồng'], ['☁️', 'đám mây'], ['❄️', 'bông tuyết'],
      ['🌸', 'bông hoa'], ['🌻', 'hoa hướng dương'], ['🌳', 'cái cây'], ['🍄', 'cây nấm'], ['🦋', 'con bướm'], ['🐞', 'bọ rùa']] },
    { key: 'toys', name: 'Đồ chơi', icon: '🧸', items: [
      ['🧸', 'gấu bông'], ['⚽', 'quả bóng'], ['🎈', 'bóng bay'], ['🎲', 'xúc xắc'], ['🎨', 'bảng màu'], ['🖍️', 'bút sáp'],
      ['🥁', 'cái trống'], ['🎸', 'đàn ghi ta'], ['🧩', 'xếp hình'], ['🎯', 'phi tiêu'], ['🎁', 'hộp quà'], ['👑', 'vương miện']] }
  ];
  const ALL = THEMES.flatMap(t => t.items.map(([emoji, name]) => ({ emoji, name, theme: t.key })));

  const load = (k, d) => { try { return JSON.parse(window.profiles.storage.getItem(k)) || d; } catch (e) { return d; } };
  const store = (k, v) => { try { window.profiles.storage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
  let book = load(STORE_KEY, { have: {} });
  if (!book.have) book.have = {};
  let goal = load(GOAL_KEY, null);
  const saveBook = () => store(STORE_KEY, book);
  const saveGoal = () => (goal ? store(GOAL_KEY, goal) : window.profiles.storage.removeItem(GOAL_KEY));

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }

  // ==================== MỤC TIÊU CỦA BỐ MẸ ====================
  const goalProgress = () => (goal ? Math.max(0, window.wallet.earned - goal.start) : 0);
  function checkGoal() {
    if (goal && !goal.reached && goalProgress() >= goal.target) {
      goal.reached = Date.now();
      goal.announced = false;
      saveGoal();
    }
    const box = document.getElementById('rewardBox');
    if (box) box.classList.toggle('goal-ready', !!(goal && goal.reached && !goal.announced));
  }

  // ==================== GIAO DIỆN SỔ ====================
  let overlay = null;
  let pageKey = THEMES[0].key;
  let busy = false;

  function build() {
    overlay = el('div', 'sb-overlay is-hidden');
    overlay.innerHTML = `
      <div class="sb-panel">
        <div class="sb-head">
          <div class="sb-title">📒 Sổ sticker của bé</div>
          <div class="sb-stars">⭐ <span class="sb-star-num"></span></div>
          <button class="sb-close" title="Đóng">✕</button>
        </div>
        <div class="sb-goal"></div>
        <div class="sb-tabs"></div>
        <div class="sb-grid"></div>
        <div class="sb-foot">
          <div class="sb-count"></div>
          <button class="action-btn big play sb-open">🎁 Mở gói sticker · ${PACK_PRICE}⭐</button>
        </div>
        <div class="sb-reveal is-hidden"><div class="sb-reveal-card"></div><div class="sb-reveal-name"></div></div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector('.sb-close').addEventListener('click', close);
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    overlay.querySelector('.sb-open').addEventListener('click', openPack);
  }

  function render() {
    const q = s => overlay.querySelector(s);
    q('.sb-star-num').textContent = window.wallet.stars;

    // mục tiêu
    const g = q('.sb-goal');
    g.innerHTML = '';
    if (goal) {
      const got = Math.min(goalProgress(), goal.target);
      g.appendChild(el('span', 'sb-goal-gift', goal.reached ? '🎉' : '🎁'));
      g.appendChild(el('span', 'sb-goal-text', goal.reached ? `Đạt rồi! ${goal.text}` : goal.text));
      const bar = el('div', 'sb-goal-bar');
      const fill = el('div', 'sb-goal-fill');
      fill.style.width = `${(got / goal.target) * 100}%`;
      bar.appendChild(fill);
      g.appendChild(bar);
      g.appendChild(el('span', 'sb-goal-num', `${got}/${goal.target}⭐`));
      g.onclick = () => {
        audio().playPop();
        audio().speakSequence(
          goal.reached
            ? ['Con đã đạt mục tiêu rồi! Con nhờ bố mẹ thưởng nhé!']
            : ['Con cố gắng thêm', String(goal.target - got), 'ngôi sao nữa nhé!'],
          { gap: 140, rate: 0.9 }
        );
      };
    }
    g.classList.toggle('is-hidden', !goal);

    // chủ đề
    const tabs = q('.sb-tabs');
    tabs.innerHTML = '';
    THEMES.forEach(t => {
      const n = t.items.filter(([e]) => book.have[e]).length;
      const b = el('button', `sb-tab${t.key === pageKey ? ' active' : ''}`);
      b.append(el('span', 'sb-tab-icon', t.icon), el('span', 'sb-tab-name', t.name), el('span', 'sb-tab-num', `${n}/${t.items.length}`));
      b.addEventListener('click', () => { audio().playPop(); pageKey = t.key; render(); audio().speak(t.name); });
      tabs.appendChild(b);
    });

    // trang sticker
    const grid = q('.sb-grid');
    grid.innerHTML = '';
    THEMES.find(t => t.key === pageKey).items.forEach(([emoji, name]) => {
      const have = !!book.have[emoji];
      const s = el('button', `sb-slot${have ? ' have' : ''}`, emoji);
      s.dataset.emoji = emoji;
      s.addEventListener('click', () => {
        audio().playPop();
        audio().speak(have ? name : 'Con mở gói sticker để tìm bạn này nhé!');
      });
      grid.appendChild(s);
    });

    const total = Object.keys(book.have).length;
    q('.sb-count').textContent = `Bé có ${total}/${ALL.length} sticker`;
    const btn = q('.sb-open');
    const full = total >= ALL.length;
    btn.textContent = full ? '🏆 Bé đã sưu tầm đủ!' : `🎁 Mở gói sticker · ${PACK_PRICE}⭐`;
    btn.disabled = full;
    btn.classList.toggle('poor', !full && window.wallet.stars < PACK_PRICE);
  }

  const sleep = ms => new Promise(r => setTimeout(r, ms));
  async function openPack() {
    if (busy) return;
    const missing = ALL.filter(s => !book.have[s.emoji]);
    if (!missing.length) return;
    if (!window.wallet.spendStars(PACK_PRICE)) {
      audio().playBoing();
      const btn = overlay.querySelector('.sb-open');
      btn.classList.remove('anim-shake');
      void btn.offsetWidth;
      btn.classList.add('anim-shake');
      audio().speakSequence(['Con cần', String(PACK_PRICE), 'ngôi sao để mở gói. Con học thêm để có sao nhé!'], { gap: 140, rate: 0.9 });
      return;
    }
    busy = true;
    const got = missing[Math.floor(Math.random() * missing.length)];
    book.have[got.emoji] = Date.now();
    book.opened = (book.opened || 0) + 1;
    saveBook();
    pageKey = got.theme;
    render();
    const slot = overlay.querySelector(`.sb-slot[data-emoji="${got.emoji}"]`);
    if (slot) slot.classList.remove('have'); // hiện sau khi "dán"

    const reveal = overlay.querySelector('.sb-reveal');
    overlay.querySelector('.sb-reveal-card').textContent = got.emoji;
    overlay.querySelector('.sb-reveal-name').textContent = got.name;
    reveal.classList.remove('is-hidden', 'fly');
    void reveal.offsetWidth;
    reveal.classList.add('show');
    audio().playCelebration();
    if (window.spawnConfetti) window.spawnConfetti();
    await audio().speakSequence(['Con được', got.name], { gap: 120, rate: 0.9 });
    await sleep(500);
    reveal.classList.add('fly');
    await sleep(450);
    reveal.classList.add('is-hidden');
    reveal.classList.remove('show', 'fly');
    if (slot) {
      slot.classList.add('have', 'stuck');
      setTimeout(() => slot.classList.remove('stuck'), 700);
    }
    const theme = THEMES.find(t => t.key === got.theme);
    if (theme.items.every(([e]) => book.have[e])) {
      audio().playCelebration();
      audio().speakSequence(['Hoan hô! Con đã sưu tầm đủ trang', theme.name, 'rồi!'], { gap: 140, rate: 0.9 });
    }
    busy = false;
  }

  function open() {
    if (!overlay) build();
    if (window.minigame && window.minigame.pause) window.minigame.pause();
    audio().stopAll();
    overlay.classList.remove('is-hidden');
    render();
    checkGoal();
    if (goal && goal.reached && !goal.announced) {
      goal.announced = true;
      saveGoal();
      checkGoal();
      audio().playCelebration();
      if (window.spawnConfetti) window.spawnConfetti();
      audio().speak('Hoan hô! Con đã đủ ngôi sao! Con nhờ bố mẹ thưởng nhé!');
    } else {
      audio().speak(window.wallet.stars >= PACK_PRICE
        ? 'Sổ sticker của con đây! Con chạm nút mở gói để nhận sticker mới nhé!'
        : 'Sổ sticker của con đây! Con học thêm để có sao mở gói sticker nhé!');
    }
  }
  function close() {
    if (busy) return;
    audio().playPop();
    audio().stopAll();
    overlay.classList.add('is-hidden');
  }

  // ==================== API ====================
  window.stickerBook = {
    PACK_PRICE, THEMES,
    open,
    stats: () => ({ have: Object.keys(book.have).length, total: ALL.length, opened: book.opened || 0 }),
    getGoal: () => (goal ? { ...goal, progress: Math.min(goalProgress(), goal.target) } : null),
    setGoal(text, target) {
      goal = { text: String(text).trim(), target: +target, start: window.wallet.earned, setAt: Date.now(), reached: 0, announced: false };
      saveGoal();
      checkGoal();
    },
    clearGoal() { goal = null; saveGoal(); checkGoal(); }
  };

  document.addEventListener('DOMContentLoaded', () => {
    const box = document.getElementById('rewardBox');
    box.classList.add('clickable');
    box.title = 'Sổ sticker của bé';
    box.addEventListener('click', () => { audio().playPop(); open(); });
    window.wallet.onChange(() => {
      checkGoal();
      if (overlay && !overlay.classList.contains('is-hidden') && !busy) overlay.querySelector('.sb-star-num').textContent = window.wallet.stars;
    });
  });
})();
