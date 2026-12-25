// Where every sign goes, in window pixels. Each board is { x, y, w, h }.

// Sizes in the wide picture's pixels.
const ROW = { width: 1762, main: [430, 106], sign: [260, 84], falling: [197, 46], chain: 17 };
// Sizes in window pixels on a phone 390 wide.
const STACK = { width: 374, top: 5, main: [146, 58], sign: [104, 44], falling: [86, 31], chain: 11, gap: 10 };

/** Wide windows: one evenly spaced row across the beam. */
function row({ width, scale, beamHeight }) {
  // Small windows get larger signs than the picture's scale would give.
  const k = Math.max(scale, Math.min(width * 0.97, 800) / ROW.width);
  const [mainW, mainH] = ROW.main.map((n) => n * k);
  const [w, h] = ROW.sign.map((n) => n * k);
  const gap = (ROW.width * k - mainW - w * 4) / 4;
  const middle = Math.max(beamHeight / 2, mainH / 2 + 2);
  const start = (width - ROW.width * k) / 2;
  const at = (i) => ({ x: start + i * (w + gap) + (i > 1 ? mainW + gap : 0), y: middle - h / 2, w, h });
  return {
    k: k / 0.775, // 1 on a 1440 by 900 laptop
    twoLines: false,
    main: { x: (width - mainW) / 2, y: middle - mainH / 2, w: mainW, h: mainH },
    left: [at(0), at(1)],
    right: [at(2), at(3)],
    chain: ROW.chain * k,
    fallingSize: ROW.falling.map((n) => n * k),
  };
}

/** Phones and upright tablets: two signs chained together on each side of the main one. */
function stack({ width, height, beamHeight }) {
  const k = Math.min(width / 390, height / 700);
  const [mainW, mainH] = STACK.main.map((n) => n * k);
  const [w, h] = STACK.sign.map((n) => n * k);
  const chain = STACK.chain * k;
  const start = (width - STACK.width * k) / 2;
  const top = Math.max(STACK.top * k, (beamHeight - mainH) / 2);
  const column = (x) => [0, 1].map((i) => ({ x, y: top + i * (h + chain), w, h, chained: i > 0 }));
  return {
    k,
    twoLines: true,
    main: { x: (width - mainW) / 2, y: top, w: mainW, h: mainH },
    left: column(start),
    right: column(width - start - w),
    chain,
    fallingSize: STACK.falling.map((n) => n * k),
  };
}

export const layoutSigns = (scene) => (scene.view === 'phone' ? stack(scene) : row(scene));
