// Ví phần thưởng của bé: sao ⭐ (thành tích, tiêu được ở Sổ sticker) và chìa khóa 🔑 (mở 1 lượt chơi mini-game).
// earned = tổng sao đã kiếm từ trước tới nay (không giảm khi tiêu), dùng cho mục tiêu phần thưởng của bố mẹ.
// Lưu vào localStorage nếu trình duyệt cho phép; nếu không, vẫn chạy bình thường trong phiên.
(function () {
  const KEY = 'beHocVui.wallet.v1';
  let state = { stars: 0, keys: 0, earned: 0 };
  try {
    const saved = JSON.parse(window.profiles.storage.getItem(KEY));
    if (saved) {
      const stars = +saved.stars || 0;
      state = { stars, keys: +saved.keys || 0, earned: Math.max(+saved.earned || 0, stars) };
    }
  } catch (e) { /* storage unavailable */ }

  const listeners = [];
  function save() {
    try { window.profiles.storage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore */ }
    listeners.forEach(fn => fn(state));
  }

  window.wallet = {
    get stars() { return state.stars; },
    get keys() { return state.keys; },
    get earned() { return state.earned; },
    addStars(n = 1) { state.stars += n; state.earned += n; save(); },
    spendStars(n) {
      if (state.stars < n) return false;
      state.stars -= n;
      save();
      return true;
    },
    addKeys(n = 1) { state.keys += n; save(); },
    useKey() {
      if (state.keys <= 0) return false;
      state.keys -= 1;
      save();
      return true;
    },
    onChange(fn) { listeners.push(fn); fn(state); }
  };
})();
