// Cách đọc một số chữ theo sách bé học ở lớp (phụ huynh chọn trong Cài đặt).
// Nạp ngay sau phonics-data.js: sửa PHONICS_DATA tại chỗ trước khi các module khác dùng.
// Đổi cài đặt -> parent.js tải lại trang để áp dụng.
(function () {
  const PD = window.PHONICS_DATA;
  const PARENT_KEY = 'beHocVui.parent.v1';

  // blend: true = đổi cả cách đọc khi ghép vần (k ghép vần cũng đọc theo lựa chọn này)
  const OPTIONS = [
    { letter: 'k', label: 'Chữ k', choices: ['ca', 'cờ'], blend: true },
    { letter: 'q', label: 'Chữ q', choices: ['cu', 'quy', 'cờ'] },
    { letter: 'gh', label: 'Chữ gh', choices: ['gờ kép', 'gờ'] },
    { letter: 'ngh', label: 'Chữ ngh', choices: ['ngờ kép', 'ngờ'] },
    { letter: 'gi', label: 'Chữ gi', choices: ['di', 'gi'] },
    { letter: 'y', label: 'Chữ y', choices: ['i', 'i dài'] }
  ];

  const all = [...PD.alphabet.vowel, ...PD.alphabet.consonant, ...PD.alphabet.digraph];
  const find = l => all.find(x => x.letter === l);

  let reading = {};
  try {
    const parent = JSON.parse(window.profiles.storage.getItem(PARENT_KEY)) || {};
    reading = (parent.settings && parent.settings.reading) || {};
  } catch (e) { reading = {}; }

  OPTIONS.forEach(opt => {
    const item = find(opt.letter);
    if (!item) return;
    opt.default = item.sound;
    const val = reading[opt.letter];
    if (!val || val === item.sound || !opt.choices.includes(val)) return;
    item._rec = { sound: item.sound, blend: item.blend }; // cách đọc gốc (đã có file thu âm)
    if (item.note) item.note = item.note.replace(item.sound, val);
    if (opt.blend) item.blend = val;
    else if (!item.blend) item.blend = item.sound; // ghép vần vẫn giữ cách đọc cũ
    item.sound = val;
  });

  window.bookReading = { OPTIONS, current: { ...reading } };
})();
