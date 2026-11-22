// Thứ tự nét của 29 chữ thường (kiểu chữ in như trong app) cho Tập tô.
// Đơn vị = 1 ô li; y = 0 là dòng kẻ dưới (chân chữ), chữ thường cao 2 ô li (y = -2),
// b, h, k, l cao 5 (y = -5); d, đ cao 4; t cao 3; g, y kéo xuống 3 ô li; p, q kéo xuống 2 ô li.
// Mỗi chữ: w = bề rộng, s = các nét theo thứ tự viết (SVG path, điểm đầu path = chỗ đặt bút).
// Quy ước: nét cong tròn viết ngược chiều kim đồng hồ (trừ phần bụng b, p), nét thẳng viết từ trên xuống,
// nét ngang viết từ trái sang phải, dấu phụ (mũ, móc, dấu chấm, gạch ngang) viết sau cùng.
(function () {
  const CIRCLE_A = 'M1.71 -1.71 A1 1 0 1 0 1.71 -0.29 A1 1 0 0 0 1.71 -1.71'; // từ "1 giờ rưỡi" vòng sang trái
  const BOWL = 'M0 -1 A1 1 0 1 1 1 0 A1 1 0 0 1 0 -1';                          // bụng b, p (từ thân, vòng sang phải)
  const O = 'M1 -2 A1 1 0 0 0 1 0 A1 1 0 0 0 1 -2';
  const E = 'M0.05 -1 L1.95 -1 A0.95 1 0 1 0 1.8 -0.4';
  const HAT = 'M0.4 -2.5 L1 -3.1 L1.6 -2.5';      // dấu mũ ^
  const BREVE = 'M0.4 -3.1 Q1 -2.3 1.6 -3.1';     // dấu á ˘
  const ARCH = (x, w, top = -2) => `M${x} ${top + 0.8} Q${x} ${top} ${x + w / 2} ${top} Q${x + w} ${top} ${x + w} ${top + 0.8} L${x + w} 0`;

  window.STROKES = {
    a: { w: 2, s: [CIRCLE_A, 'M2 -2 L2 0'] },
    'ă': { w: 2, s: [CIRCLE_A, 'M2 -2 L2 0', BREVE] },
    'â': { w: 2, s: [CIRCLE_A, 'M2 -2 L2 0', HAT] },
    b: { w: 2, s: ['M0 -5 L0 0', BOWL] },
    c: { w: 1.9, s: ['M1.8 -1.6 A1 1 0 1 0 1.8 -0.4'] },
    d: { w: 2, s: [CIRCLE_A, 'M2 -4 L2 0'] },
    'đ': { w: 2.8, s: [CIRCLE_A, 'M2 -4 L2 0', 'M1.2 -3 L2.8 -3'] },
    e: { w: 2, s: [E] },
    'ê': { w: 2, s: [E, HAT] },
    g: { w: 2, s: [CIRCLE_A, 'M2 -2 L2 2 Q2 3 1 3 Q0.3 3 0.05 2.5'] },
    h: { w: 2, s: ['M0 -5 L0 0', ARCH(0, 2)] },
    i: { w: 0, s: ['M0 -2 L0 0', 'M0 -3 L0 -2.75'] },
    k: { w: 1.7, s: ['M0 -5 L0 0', 'M1.6 -2 L0.05 -0.9', 'M0.6 -1.3 L1.7 0'] },
    l: { w: 0, s: ['M0 -5 L0 0'] },
    m: { w: 3.2, s: ['M0 -2 L0 0', ARCH(0, 1.6), ARCH(1.6, 1.6)] },
    n: { w: 2, s: ['M0 -2 L0 0', ARCH(0, 2)] },
    o: { w: 2, s: [O] },
    'ô': { w: 2, s: [O, HAT] },
    'ơ': { w: 2.3, s: [O, 'M1.75 -1.7 Q2.35 -1.85 2.3 -2.45'] },
    p: { w: 2, s: ['M0 -2 L0 2', BOWL] },
    q: { w: 2, s: [CIRCLE_A, 'M2 -2 L2 2'] },
    r: { w: 1.3, s: ['M0 -2 L0 0', 'M0 -1.2 Q0.15 -2 1.3 -1.9'] },
    s: { w: 1.6, s: ['M1.5 -1.75 Q1.2 -2 0.8 -2 Q0.1 -2 0.1 -1.5 Q0.1 -1.05 0.8 -1 Q1.55 -0.95 1.55 -0.5 Q1.55 0 0.8 0 Q0.3 0 0.05 -0.3'] },
    t: { w: 1.3, s: ['M0.5 -3 L0.5 -0.45 Q0.5 0 1 0 L1.3 0', 'M0 -2 L1.3 -2'] },
    u: { w: 2, s: ['M0 -2 L0 -0.8 Q0 0 1 0 Q2 0 2 -0.8', 'M2 -2 L2 0'] },
    'ư': { w: 2.5, s: ['M0 -2 L0 -0.8 Q0 0 1 0 Q2 0 2 -0.8', 'M2 -2 L2 0', 'M2 -1.85 Q2.55 -2 2.5 -2.55'] },
    v: { w: 2, s: ['M0 -2 L1 0 L2 -2'] },
    x: { w: 2, s: ['M0 -2 L2 0', 'M2 -2 L0 0'] },
    y: { w: 2, s: ['M0 -2 L1 0', 'M2 -2 L-0.2 2.4'] }
  };
})();
