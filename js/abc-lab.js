// Tab Chữ Cái: 5 chế độ. "Bảng chữ cái" là phần cũ trong phonics.js; 4 dạng mới luyện tự do
// (không tốn chìa khóa), đúng ngay lần đầu +1⭐.
(function () {
  const PD = window.PHONICS_DATA;
  const P = window.phonicsUtil;
  const L = window.LESSONS_DATA;
  const audio = () => window.kidsAudio;

  // ==================== HELPERS ====================
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const shuffle = a => {
    const b = [...a];
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  };
  const $ = id => document.getElementById(id);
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
  const stripTones = s => s.normalize('NFD').replace(/[̣̀́̃̉]/g, '').normalize('NFC');

  // 29 chữ cái tiếng Việt theo thứ tự
  const ALPHA = ['a', 'ă', 'â', 'b', 'c', 'd', 'đ', 'e', 'ê', 'g', 'h', 'i', 'k', 'l', 'm', 'n',
    'o', 'ô', 'ơ', 'p', 'q', 'r', 's', 't', 'u', 'ư', 'v', 'x', 'y'];
  const CONFUSABLE = [['a', 'ă', 'â'], ['o', 'ô', 'ơ'], ['u', 'ư'], ['e', 'ê'], ['b', 'd', 'đ', 'p', 'q'],
    ['m', 'n', 'u'], ['l', 't', 'i'], ['c', 'e', 'o'], ['g', 'q', 'y'], ['h', 'k'], ['s', 'x'], ['v', 'y']];
  const say = l => {
    const item = P.findLetter(l);
    return item ? P.phonemePart(item, false) : l;
  };
  const isVowel = l => PD.alphabet.vowel.some(x => x.letter === l);
  // n chữ khác nhau gồm đáp án + 1 chữ dễ nhầm (nếu có) + ngẫu nhiên
  function letterOptions(target, n = 3) {
    const group = (CONFUSABLE.find(g => g.includes(target)) || []).filter(x => x !== target);
    const close = shuffle(group).slice(0, 1);
    const far = shuffle(ALPHA.filter(x => x !== target && !close.includes(x)));
    return shuffle([target, ...[...close, ...far].slice(0, n - 1)]);
  }

  // ==================== TIẾN ĐỘ ====================
  const STORE_KEY = 'beHocVui.abcLab.v1';
  let progress = {};
  try { progress = JSON.parse(window.profiles.storage.getItem(STORE_KEY)) || {}; } catch (e) { progress = {}; }
  const saveProgress = () => { try { window.profiles.storage.setItem(STORE_KEY, JSON.stringify(progress)); } catch (e) { /* ignore */ } };

  // ==================== DOM & STATE ====================
  const logAnswer = ok => window.parentLog && window.parentLog.answer(`Chữ cái: ${MODES[st.mode].label}`, ok, '');
  const section = $('sec-alphabet');
  const modesEl = $('abModes');
  const boardView = $('abBoardView');
  const labView = $('abLabView');
  const areaEl = $('abArea');
  const bannerEl = $('abBanner');
  const st = { mode: 'board', token: 0, solved: false, mistakes: 0, prompt: null, started: false };
  const sectionActive = () => section.classList.contains('active');

  function setPrompt(text, voice) {
    st.prompt = voice;
    bannerEl.textContent = text;
    if (sectionActive()) playPrompt();
  }
  function playPrompt() {
    if (st.prompt && !st.solved) audio().readPhonics(st.prompt);
  }
  function choiceRow(items, make) {
    const row = el('div', 'mt-choices');
    items.forEach(it => row.appendChild(make(it)));
    return row;
  }
  async function correct(node, parts = [], { next = true } = {}) {
    if (st.solved) return;
    st.solved = true;
    logAnswer(true);
    const token = st.token;
    if (node) node.classList.add('right');
    audio().playCelebration();
    if (window.spawnConfetti) window.spawnConfetti();
    if (st.mistakes === 0) {
      progress[st.mode] = (progress[st.mode] || 0) + 1;
      saveProgress();
      if (window.addStar) window.addStar(1);
    }
    const praise = pick(L.praises);
    bannerEl.textContent = `🎉 ${praise}`;
    await audio().readPhonics([praise, ...parts]);
    await sleep(600);
    if (next && token === st.token) nextQuestion();
  }
  function wrong(node, parts) {
    if (st.solved) return;
    st.mistakes++;
    logAnswer(false);
    audio().playBoing();
    if (node) bounce(node, 'anim-shake');
    audio().readPhonics(parts || ['Chưa đúng rồi, con thử lại cùng cô nhé!']);
  }
  function letterCard(l, onTap, upper = false) {
    const b = el('button', `mt-card ab-letter ${isVowel(l) ? 'vowel' : 'consonant'}`, upper ? l.toUpperCase() : l);
    b.addEventListener('click', () => onTap(b));
    return b;
  }

  // ==================== ✍️ TẬP TÔ CHỮ (đúng thứ tự nét) ====================
  // Chữ mẫu là các nét trong js/strokes-data.js (đơn vị = 1 ô li). Mỗi nét có số thứ tự ở chỗ đặt bút và
  // mũi tên chỉ chiều viết. Bé tô lần lượt: nét đang tới lượt sáng màu, nét xong chuyển xanh.
  // Tô nét khác trước / tô ngược chiều / tô ra ngoài -> cô nhắc và xóa nét vừa tô (không trừ sao).
  // Tô xong mọi nét -> đạt. Nút "Cô viết mẫu" vẽ lại từng nét theo thứ tự (tự chạy 1 lần khi mở chữ).
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const TRACE_W = 440;
  const TRACE_H = 330;
  const NEED_COVER = 0.8; // phần nét phải phủ để tính là xong nét
  const TOL_PX = 30;      // độ lệch cho phép quanh nét (px ở kích thước gốc)
  const SAMPLE_PX = 7;    // khoảng cách các điểm chấm trên nét
  let traceUid = 0;

  function svgEl(tag, attrs = {}) {
    const e = document.createElementNS(SVG_NS, tag);
    Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v));
    return e;
  }
  // Khung dọc của chữ (theo các điểm trong path; nét cong luôn nằm trong 2 ô li chữ thường)
  function letterBounds(strokes) {
    let top = -2;
    let bottom = 0;
    strokes.forEach(d => {
      let cmd = '';
      let buf = [];
      (d.match(/[MLQA]|-?\d*\.?\d+/g) || []).forEach(tok => {
        if (/[MLQA]/.test(tok)) { cmd = tok; buf = []; return; }
        buf.push(+tok);
        const per = cmd === 'A' ? 7 : 2;
        if (buf.length === per) {
          const y = buf[per - 1];
          top = Math.min(top, y);
          bottom = Math.max(bottom, y);
          buf = [];
        }
      });
    });
    return { top, bottom };
  }

  // Khối tô chữ dùng chung (tab Chữ Cái và bài học Tập viết trong lessons.js).
  // opts: isLocked() -> true khi không cho tô nữa; onPass(stage); onFail(stage, lời nhắc); extraButtons: [nút]
  function traceHint(message) {
    const match = message.match(/^(.* số) (\d+) (.*)$/);
    return match ? [match[1], L.numberWords[Number(match[2])], match[3]] : [message];
  }
  function createTracer(letter, opts) {
    const data = (window.STROKES || {})[letter] || { w: 0, s: ['M0 -2 L0 0'] };
    const say = (() => { const it = P.findLetter(letter); return it ? P.phonemePart(it, false) : letter; })();
    const wrap = el('div', 'ab-trace');
    const stage = el('div', 'ab-trace-stage');

    // --- khung nhìn: chữ nằm giữa, chữ thấp thì phóng to hơn ---
    const { top, bottom } = letterBounds(data.s);
    const vh = Math.max(4.2, bottom - top + 1.4);
    const vw = vh * TRACE_W / TRACE_H;
    const y0 = (top + bottom) / 2 - vh / 2;
    const x0 = data.w / 2 - vw / 2;
    const unit = TRACE_H / vh; // px mỗi ô li ở kích thước gốc
    const px = n => n / unit;  // đổi px -> đơn vị ô li
    const tol = px(TOL_PX);
    const svg = svgEl('svg', { viewBox: `${x0} ${y0} ${vw} ${vh}`, class: 'ab-trace-svg' });
    stage.appendChild(svg);

    const uid = ++traceUid;
    const defs = svgEl('defs');
    const marker = svgEl('marker', {
      id: `trArrow${uid}`, viewBox: '0 0 10 10', refX: 6, refY: 5,
      markerUnits: 'userSpaceOnUse', markerWidth: px(22), markerHeight: px(22), orient: 'auto'
    });
    marker.appendChild(svgEl('path', { d: 'M0 0 L10 5 L0 10 z', class: 'tr-arrow-head' }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    // kẻ ô li như vở tập viết (dòng kẻ dưới và dòng 2 ô li đậm hơn)
    const grid = svgEl('g', { class: 'tr-grid' });
    for (let y = Math.ceil(y0); y <= y0 + vh; y++) {
      grid.appendChild(svgEl('line', {
        x1: x0, x2: x0 + vw, y1: y, y2: y,
        class: y === 0 || y === -2 ? 'tr-line main' : 'tr-line', 'stroke-width': px(y === 0 || y === -2 ? 3 : 2)
      }));
    }
    svg.appendChild(grid);

    const beds = svgEl('g');
    const marks = svgEl('g');
    const inkLayer = svgEl('g', { class: 'tr-ink' });
    const demoLayer = svgEl('g');
    svg.append(beds, marks, inkLayer, demoLayer);

    const strokes = data.s.map((d, i) => {
      const g = svgEl('g', { class: 'tr-stroke' });
      g.appendChild(svgEl('path', { d, class: 'tr-bed', 'stroke-width': px(34) }));
      const dash = svgEl('path', { d, class: 'tr-dash', 'stroke-width': px(4), 'stroke-dasharray': `${px(9)} ${px(9)}` });
      g.appendChild(dash);
      beds.appendChild(g);
      return { d, i, g, dash, samples: [], hit: [], count: 0, closed: false };
    });

    // hình minh họa + nút
    const side = el('div', 'ab-trace-side');
    const item = P.findLetter(letter);
    side.append(el('div', 'ab-trace-pic', item ? item.emoji : '✏️'), el('div', 'ab-trace-word', item ? item.word : ''));
    const btnDone = el('button', 'action-btn play', '✅ Xong');
    const btnDemo = el('button', 'action-btn', '👀 Cô viết mẫu');
    const btnClear = el('button', 'action-btn secondary', '🧽 Xóa');
    side.append(btnDone, btnDemo, btnClear, ...(opts.extraButtons || []));
    wrap.append(stage, side);

    let cur = 0;
    let passed = false;
    let ready = false;
    let demoRunning = false;
    const locked = () => passed || (opts.isLocked && opts.isLocked());

    // --- hình học các nét: điểm chấm, chỗ đặt bút, mũi tên (cần path đã gắn vào trang) ---
    function setup() {
      if (ready) return;
      ready = true;
      strokes.forEach(s => {
        const len = s.dash.getTotalLength();
        s.len = len;
        const n = Math.max(2, Math.ceil(len * unit / SAMPLE_PX) + 1);
        for (let k = 0; k < n; k++) {
          const p = s.dash.getPointAtLength(len * k / (n - 1));
          s.samples.push({ x: p.x, y: p.y });
        }
        s.hit = new Array(n).fill(0);
        s.start = s.samples[0];
        s.end = s.samples[n - 1];
        s.closed = Math.hypot(s.start.x - s.end.x, s.start.y - s.end.y) < tol;
        // mũi tên chiều viết, ngay sau chỗ đặt bút
        if (len > px(40)) {
          const a = s.dash.getPointAtLength(Math.min(len * 0.12, px(30)));
          const b = s.dash.getPointAtLength(Math.min(len * 0.45, px(80)));
          s.arrow = svgEl('path', {
            d: `M${a.x} ${a.y} L${b.x} ${b.y}`, class: 'tr-arrow', 'stroke-width': px(5),
            'marker-end': `url(#trArrow${uid})`
          });
          marks.appendChild(s.arrow);
        }
        // số thứ tự nét: lùi ra trước chỗ đặt bút (ngược chiều viết) để không đè lên nét
        // và không trùng số của nét khác bắt đầu gần đó (a, d, g, q)
        const ahead = s.dash.getPointAtLength(Math.min(len, px(20)));
        const dx = ahead.x - s.start.x;
        const dy = ahead.y - s.start.y;
        const dl = Math.hypot(dx, dy) || 1;
        const bx = s.start.x - (dx / dl) * px(24);
        const by = s.start.y - (dy / dl) * px(24);
        s.badge = svgEl('g', { class: 'tr-badge' });
        s.badge.appendChild(svgEl('circle', { cx: bx, cy: by, r: px(15) }));
        const t = svgEl('text', { x: bx, y: by, 'font-size': px(19), dy: px(7) });
        t.textContent = String(s.i + 1);
        s.badge.appendChild(t);
        marks.appendChild(s.badge);
      });
      paint();
    }

    function paint() {
      strokes.forEach(s => {
        const state = s.i < cur ? 'done' : s.i === cur ? 'cur' : 'todo';
        s.g.setAttribute('class', `tr-stroke ${state}`);
        if (s.badge) s.badge.setAttribute('class', `tr-badge ${state}`);
        if (s.arrow) s.arrow.setAttribute('class', `tr-arrow ${state}`);
      });
    }

    function flash(cls = 'hint') {
      const s = strokes[cur];
      if (!s) return;
      s.g.classList.remove(cls);
      void s.g.getBoundingClientRect();
      s.g.classList.add(cls);
      setTimeout(() => s.g.classList.remove(cls), 1300);
    }

    // --- tô bằng ngón tay ---
    const near = (p, q) => (p.x - q.x) ** 2 + (p.y - q.y) ** 2 <= tol * tol;
    const isDone = s => s.count / s.hit.length >= NEED_COVER && (s.hit[s.hit.length - 1] || s.hit[s.hit.length - 2]);
    let ink = null;

    function toUnits(e) {
      const pt = svg.createSVGPoint();
      pt.x = e.clientX;
      pt.y = e.clientY;
      const m = svg.getScreenCTM();
      return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 };
    }

    // Mỗi lần nhấc tay chỉ hoàn thành tối đa 1 nét: các nét chồng lên nhau (vòng tròn và nét thẳng của a, d, g, q)
    // không được tự "tô hộ" nét sau. ink.cover[j] = các điểm của nét j mà lần tô này chạm tới (để so thứ tự).
    function feed(p) {
      ink.points.push(`${p.x.toFixed(3)},${p.y.toFixed(3)}`);
      ink.line.setAttribute('points', ink.points.join(' '));
      ink.total++;
      if (ink.reversed || ink.completed || cur >= strokes.length) return;
      let nearAny = false;
      strokes.forEach(o => {
        o.samples.forEach((q, k) => {
          if (!near(p, q)) return;
          nearAny = true;
          if (o.i >= ink.from) ink.cover[o.i].add(k);
        });
      });
      if (!nearAny) ink.out++;
      const s = strokes[cur];
      s.samples.forEach((q, k) => {
        if (near(p, q) && !s.hit[k]) { s.hit[k] = 1; s.count++; ink.gained.push(k); }
      });
      if (isDone(s)) {
        ink.completed = true;
        cur++;
        paint();
        if (cur < strokes.length) audio().playPop();
        else finish();
      }
    }
    // Lần tô này giống nét nào nhất (tỉ lệ điểm của nét được chạm tới)
    function wrongOrder() {
      if (ink.completed) return false;
      const frac = j => ink.cover[j].size / strokes[j].samples.length;
      const mine = frac(ink.from);
      return strokes.some(o => o.i > ink.from && frac(o.i) >= 0.5 && frac(o.i) > mine + 0.2);
    }

    function finish() {
      passed = true;
      stage.classList.add('done');
      opts.onPass(stage);
    }

    function reject(msg) {
      ink.line.remove();
      audio().playBoing();
      flash();
      audio().readPhonics(traceHint(msg));
    }

    svg.addEventListener('pointerdown', e => {
      if (locked() || demoRunning) return;
      setup();
      e.preventDefault();
      try { svg.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      const p = toUnits(e);
      const line = svgEl('polyline', { class: 'tr-ink-line', 'stroke-width': px(30) });
      inkLayer.appendChild(line);
      ink = {
        line, points: [], total: 0, gained: [], out: 0, reversed: false, completed: false,
        from: cur, cover: strokes.map(() => new Set())
      };
      const s = strokes[cur];
      if (s && !s.closed && s.count < s.hit.length * 0.3) {
        const dStart = Math.hypot(p.x - s.start.x, p.y - s.start.y);
        const dEnd = Math.hypot(p.x - s.end.x, p.y - s.end.y);
        ink.reversed = dEnd < tol * 1.5 && dStart > tol * 1.5;
      }
      feed(p);
    });
    svg.addEventListener('pointermove', e => {
      if (!ink) return;
      feed(toUnits(e));
    });
    const endInk = () => {
      if (!ink) return;
      const done = ink;
      if (passed) { ink = null; return; }
      const undo = () => {
        const s = strokes[done.from];
        done.gained.forEach(k => { s.hit[k] = 0; });
        s.count -= done.gained.length;
      };
      if (done.reversed) reject(`Con đặt bút ở chấm số ${cur + 1} và viết theo mũi tên nhé!`);
      else if (wrongOrder()) { undo(); reject(`Con viết nét số ${cur + 1} trước nhé!`); }
      else if (!done.completed && done.total > 3 && done.out / done.total > 0.6) reject('Con tô theo nét chấm nhé!');
      ink = null;
    };
    svg.addEventListener('pointerup', endInk);
    svg.addEventListener('pointercancel', endInk);

    // --- cô viết mẫu: vẽ lần lượt từng nét ---
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    async function demo() {
      if (demoRunning) return;
      setup();
      demoRunning = true;
      demoLayer.innerHTML = '';
      for (const s of strokes) {
        if (!wrap.isConnected) break;
        const p = svgEl('path', {
          d: s.d, class: 'tr-demo', 'stroke-width': px(16),
          'stroke-dasharray': `${s.len} ${s.len}`, 'stroke-dashoffset': s.len
        });
        demoLayer.appendChild(p);
        const ms = Math.max(450, s.len * 260);
        if (p.animate) {
          const anim = p.animate([{ strokeDashoffset: s.len }, { strokeDashoffset: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
          await anim.finished.catch(() => {});
        } else {
          await sleep(ms);
        }
        p.setAttribute('stroke-dashoffset', 0);
        await sleep(180);
      }
      await sleep(500);
      demoLayer.innerHTML = '';
      demoRunning = false;
    }

    btnDone.addEventListener('click', () => {
      audio().playPop();
      if (locked()) return;
      setup();
      flash();
      opts.onFail(stage, cur === 0 && !strokes[0].count
        ? 'Con tô theo nét chấm, bắt đầu từ chấm số một nhé!'
        : `Con tô tiếp nét số ${cur + 1} nhé!`);
    });
    btnDemo.addEventListener('click', () => {
      audio().playPop();
      audio().readPhonics(['Con xem cô viết chữ', say, 'nhé!']);
      demo();
    });
    btnClear.addEventListener('click', () => {
      audio().playPop();
      if (passed) return;
      inkLayer.innerHTML = '';
      strokes.forEach(s => { s.hit.fill(0); s.count = 0; });
      cur = 0;
      paint();
    });

    // vẽ mũi tên, số nét rồi cô viết mẫu một lần khi chữ vừa hiện
    Promise.resolve().then(() => {
      if (!wrap.isConnected) return;
      setup();
      setTimeout(() => { if (wrap.isConnected && !ink) demo(); }, 600);
    });
    return wrap;
  }

  function traceLetter(area) {
    // lần lượt theo thứ tự bảng chữ cái, nhớ chữ đang tập
    const idx = (progress.traceIdx || 0) % ALPHA.length;
    const letter = ALPHA[idx];
    const btnNext = el('button', 'action-btn', '⏭️ Chữ khác');
    btnNext.addEventListener('click', () => {
      audio().playPop();
      progress.traceIdx = idx + 1;
      saveProgress();
      nextQuestion();
    });
    area.appendChild(createTracer(letter, {
      isLocked: () => st.solved,
      onPass: () => {
        progress.traceIdx = idx + 1;
        saveProgress();
        correct(null, ['Con tô chữ', say(letter), 'đẹp quá!']);
      },
      onFail: (stage, msg) => wrong(stage, traceHint(msg)),
      extraButtons: [btnNext]
    }));
    setPrompt(`Bé dùng ngón tay tô theo chữ "${letter}" nhé! ✍️`, ['Con tô theo chữ', say(letter), 'nhé!']);
  }

  // ==================== CÁC DẠNG CÂU HỎI ====================
  const MODES = {
    board: { icon: '🔤', label: 'Bảng chữ cái' },
    trace: { icon: '✍️', label: 'Tô chữ cái', render: traceLetter },

    // 🔠 Chữ hoa <-> chữ thường
    cases: {
      icon: '🔠', label: 'Hoa – thường',
      render(area) {
        const l = pick(ALPHA);
        const showUpper = Math.random() < 0.5;
        area.appendChild(el('div', `ab-hero-letter ${isVowel(l) ? 'vowel' : 'consonant'}`, showUpper ? l.toUpperCase() : l));
        area.appendChild(choiceRow(letterOptions(l), x => letterCard(x, c => {
          if (x === l) correct(c, [showUpper ? 'Chữ hoa' : 'Chữ thường', say(l), showUpper ? 'viết thường như thế này!' : 'viết hoa như thế này!']);
          else wrong(c, ['Đây là chữ', say(x), 'Con tìm chữ', say(l), 'nhé!']);
        }, !showUpper)));
        setPrompt(showUpper ? `Chữ "${l.toUpperCase()}" viết thường là chữ nào? 🔠` : `Chữ "${l}" viết hoa là chữ nào? 🔠`,
          [showUpper ? 'Chữ hoa này viết thường là chữ nào?' : 'Chữ này viết hoa là chữ nào?', say(l)]);
      }
    },

    // 🚂 Thứ tự chữ cái: đoàn tàu thiếu 1 toa
    order: {
      icon: '🚂', label: 'Thứ tự chữ',
      render(area) {
        const start = randInt(0, ALPHA.length - 5);
        const win = ALPHA.slice(start, start + 5);
        const miss = randInt(1, 4);
        const ans = win[miss];
        const train = el('div', 'ab-train');
        train.appendChild(el('span', 'ab-engine', '🚂'));
        let slot;
        win.forEach((l, i) => {
          const car = el('div', `ab-car ${i === miss ? 'blank' : ''}`, i === miss ? '?' : l);
          if (i === miss) slot = car;
          else {
            car.addEventListener('click', () => { audio().playPop(); audio().readPhonics([say(l)]); });
          }
          train.appendChild(car);
        });
        area.appendChild(train);
        // phương án nhiễu: chữ dễ nhầm / chữ khác ngoài đoàn tàu
        const outside = ALPHA.filter(x => !win.includes(x));
        const close = shuffle((CONFUSABLE.find(g => g.includes(ans)) || []).filter(x => outside.includes(x)));
        const opts = shuffle([ans, ...[...new Set([...close.slice(0, 1), ...shuffle(outside)])].slice(0, 2)]);
        area.appendChild(choiceRow(opts, x => letterCard(x, c => {
          if (x === ans) {
            slot.textContent = ans;
            slot.classList.remove('blank');
            slot.classList.add('solved');
            correct(c, win.map(say));
          } else {
            wrong(c, ['Sau chữ', say(win[miss - 1]), 'là chữ nào nhỉ?', 'Con đọc lại đoàn tàu cùng cô nhé!']);
          }
        })));
        setPrompt(`Toa tàu nào bị thiếu? Sau chữ "${win[miss - 1]}" là chữ gì? 🚂`, ['Toa tàu nào bị thiếu? Sau chữ', say(win[miss - 1]), 'là chữ gì?']);
      }
    },

    // 🔍 Tìm chữ trong từ
    find: {
      icon: '🔍', label: 'Tìm chữ',
      render(area) {
        const bank = (window.spellLab && window.spellLab.BANK) || [];
        const w = pick(bank);
        const chars = [...w.text];
        const bases = chars.map(stripTones);
        const target = pick([...new Set(bases)].filter(x => ALPHA.includes(x)));
        area.appendChild(el('div', 'ab-find-pic', w.emoji));
        const row = el('div', 'ab-find-word');
        let left = bases.filter(b => b === target).length;
        chars.forEach((ch, i) => {
          const b = el('button', 'ab-find-char', ch);
          b.addEventListener('click', () => {
            if (st.solved || b.classList.contains('found')) return;
            if (bases[i] === target) {
              b.classList.add('found');
              audio().playPop();
              left--;
              if (left === 0) correct(null, ['Chữ', say(target), 'trong tiếng', w.text]);
            } else {
              wrong(b, ['Đây là chữ', say(bases[i]), 'Con tìm chữ', say(target), 'nhé!']);
            }
          });
          row.appendChild(b);
        });
        area.appendChild(row);
        setPrompt(`Bé chạm vào chữ "${target}" trong tiếng "${w.text}" nhé! 🔍`, ['Con tìm chữ', say(target), 'trong tiếng', w.text]);
      }
    }
  };

  // ==================== ĐIỀU KHIỂN ====================
  function renderModes() {
    modesEl.innerHTML = '';
    Object.entries(MODES).forEach(([key, m]) => {
      if((key==='trace')!==(st.mode==='trace'))return;
      const b = el('button', `mt-mode${key === st.mode ? ' active' : ''}`);
      b.append(el('span', 'mt-mode-icon', m.icon), el('span', 'mt-mode-label', m.label));
      b.addEventListener('click', () => {
        audio().playPop();
        selectMode(key);
      });
      modesEl.appendChild(b);
    });
  }

  function selectMode(key) {
    st.mode = key;
    renderModes();
    boardView.classList.toggle('is-hidden', key !== 'board');
    labView.classList.toggle('is-hidden', key === 'board');
    if (key === 'board') {
      st.token++;
      audio().stopAll();
      window.phonics.enterAlphabet();
      audio().readPhonics('Bảng chữ cái! Con chạm vào chữ để nghe cô đọc nhé!');
      return;
    }
    nextQuestion();
  }

  function nextQuestion() {
    st.token++;
    st.solved = false;
    st.mistakes = 0;
    audio().stopAll();
    areaEl.innerHTML = '';
    areaEl.className = `mt-area ab-area mode-${st.mode}`;
    MODES[st.mode].render(areaEl);
  }

  $('abReplay').addEventListener('click', () => {
    audio().playPop();
    playPrompt();
  });

  function enter() {
    window.phonics.enterAlphabet();
    if (!st.started) {
      st.started = true;
      renderModes();
      audio().readPhonics('Bảng chữ cái! Con chạm vào chữ để nghe cô đọc nhé!');
      return;
    }
    if (st.mode !== 'board') playPrompt();
  }

  window.abcLab = { enter, selectMode, st, MODES, ALPHA, progress, createTracer, traceHint };
})();
