// Nhiều hồ sơ bé + sao lưu / khôi phục. Nạp đầu tiên (trước wallet.js).
// Dữ liệu của bé đang dùng vẫn nằm ở các key "beHocVui.*" như cũ, nên các module khác không cần biết
// có hồ sơ. Các bé khác được cất nguyên vẹn trong "bhvProfiles.v1".snapshots.
// Đổi hồ sơ = cất key của bé hiện tại -> nạp key của bé kia -> tải lại trang.
(function () {
  const KEY = 'bhvProfiles.v1';
  const PREFIX = 'beHocVui.';
  const AVATARS = ['🐻', '🐰', '🐱', '🐶', '🦊', '🐼', '🐯', '🐸', '🐵', '🦄'];

  let store = null;
  try { store = JSON.parse(localStorage.getItem(KEY)); } catch (e) { store = null; }
  if (!store || !Array.isArray(store.list) || !store.list.length) {
    store = { active: 'p1', list: [{ id: 'p1', name: 'Bé', avatar: '🐻' }], snapshots: {} };
  }
  if (!store.snapshots) store.snapshots = {};
  if (!store.list.some(p => p.id === store.active)) store.active = store.list[0].id;

  // Ném lỗi khi bộ nhớ đầy để nơi gọi dừng lại, không xóa dữ liệu dở dang
  const save = () => localStorage.setItem(KEY, JSON.stringify(store));
  try { save(); } catch (e) { /* private mode */ }

  const liveKeys = () => Object.keys(localStorage).filter(k => k.startsWith(PREFIX));
  function snapshotLive() {
    const o = {};
    liveKeys().forEach(k => { o[k] = localStorage.getItem(k); });
    return o;
  }
  function clearLive() { liveKeys().forEach(k => localStorage.removeItem(k)); }
  function restore(snap) {
    Object.entries(snap || {}).forEach(([k, v]) => {
      if (k.startsWith(PREFIX) && typeof v === 'string') localStorage.setItem(k, v);
    });
  }

  const api = {
    AVATARS,
    switching: false, // parent.js không ghi dữ liệu khi đang đổi hồ sơ
    get list() { return store.list.map(p => ({ ...p })); },
    get activeId() { return store.active; },
    current() { return { ...store.list.find(p => p.id === store.active) }; },

    switchTo(id) {
      if (id === store.active || !store.list.some(p => p.id === id)) return false;
      const prevSnap = store.snapshots[store.active];
      store.snapshots[store.active] = snapshotLive();
      try { save(); } catch (e) {
        store.snapshots[store.active] = prevSnap;
        alert('Bộ nhớ trình duyệt đã đầy, chưa đổi được hồ sơ.');
        return false;
      }
      api.switching = true;
      clearLive();
      restore(store.snapshots[id]);
      delete store.snapshots[id];
      store.active = id;
      save();
      location.reload();
      return true;
    },

    add(name, avatar) {
      const id = `p${Date.now().toString(36)}`;
      store.list.push({ id, name: (name || '').trim() || `Bé ${store.list.length + 1}`, avatar: avatar || AVATARS[store.list.length % AVATARS.length] });
      store.snapshots[id] = {};
      save();
      return id;
    },

    update(id, { name, avatar }) {
      const p = store.list.find(x => x.id === id);
      if (!p) return;
      if (name && name.trim()) p.name = name.trim();
      if (avatar) p.avatar = avatar;
      save();
      api.renderBadge();
    },

    remove(id) {
      if (id === store.active) return false;
      store.list = store.list.filter(p => p.id !== id);
      delete store.snapshots[id];
      save();
      return true;
    },

    // Toàn bộ dữ liệu của mọi bé (để tải về làm file sao lưu)
    exportAll() {
      return {
        app: 'beHocVui', format: 1, exportedAt: new Date().toISOString(),
        active: store.active, list: store.list,
        data: { ...store.snapshots, [store.active]: snapshotLive() }
      };
    },

    // Khôi phục từ file sao lưu: thay toàn bộ dữ liệu trên máy rồi tải lại trang
    importAll(obj) {
      if (!obj || obj.app !== 'beHocVui' || !Array.isArray(obj.list) || !obj.list.length || !obj.data) {
        throw new Error('File không phải bản sao lưu của Bé Học Vui');
      }
      const list = obj.list.filter(p => p && p.id).map(p => ({ id: String(p.id), name: String(p.name || 'Bé'), avatar: String(p.avatar || '🐻') }));
      const active = list.some(p => p.id === obj.active) ? obj.active : list[0].id;
      const snapshots = {};
      list.forEach(p => { snapshots[p.id] = obj.data[p.id] || {}; });
      api.switching = true;
      clearLive();
      restore(snapshots[active]);
      delete snapshots[active];
      store = { active, list, snapshots };
      save();
      location.reload();
    },

    // Hình đại diện của bé trên nút 👪 khi nhà có từ 2 bé
    renderBadge() {
      const btn = document.getElementById('parentBtn');
      if (!btn) return;
      let badge = btn.querySelector('.profile-badge');
      if (store.list.length < 2) {
        if (badge) badge.remove();
        btn.title = 'Dành cho phụ huynh';
        return;
      }
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'profile-badge';
        btn.appendChild(badge);
      }
      const p = api.current();
      badge.textContent = p.avatar;
      btn.title = `Đang học: ${p.name} · Dành cho phụ huynh`;
    }
  };

  window.profiles = api;
  document.addEventListener('DOMContentLoaded', () => api.renderBadge());
})();
