// Where every sign goes, in window pixels. Each board is { x, y, w, h }.
//
// The signs grow and shrink with the window and always share out its full width
// evenly, with the same gap between every two signs and at both edges.

// Sizes in the wide picture's pixels.
const ROW = { main: [430, 106], sign: [260, 84], falling: [197, 46], chain: 17, tightest: 1560, height: 1140 };
// Sizes in window pixels on a phone 390 wide.
const STACK = { main: [146, 58], sign: [104, 44], falling: [86, 31], chain: 11, top: 5 };
// Below this width five signs in a row are too small to read, so an upright
// window hangs them in pairs instead.
const ROW_NEEDS = 600;

/** One evenly spaced row across the beam. */
function row({ width, height, beamHeight }) {
  // Narrow windows get slightly larger signs, and smaller gaps, to stay readable.
  const k = Math.min(0.07 + width / 2000, width / ROW.tightest, Math.max(height / ROW.height, 0.45));
  const [mainW, mainH] = ROW.main.map((n) => n * k);
  const [w, h] = ROW.sign.map((n) => n * k);
  const gap = (width - mainW - w * 4) / 6;
  const middle = Math.max(beamHeight / 2, mainH / 2 + 2);
  const at = (i) => ({ x: gap + i * (w + gap) + (i > 1 ? mainW + gap : 0), y: middle - h / 2, w, h });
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

/** Phones held upright: two signs chained together on each side of the main one. */
function stack({ width, height, beamHeight }) {
  const k = Math.min(width / 390, height / 700);
  const [mainW, mainH] = STACK.main.map((n) => n * k);
  const [w, h] = STACK.sign.map((n) => n * k);
  const chain = STACK.chain * k;
  const gap = (width - mainW - w * 2) / 4;
  const top = Math.max(STACK.top * k, (beamHeight - mainH) / 2);
  const column = (x) => [0, 1].map((i) => ({ x, y: top + i * (h + chain), w, h, chained: i > 0 }));
  return {
    k,
    twoLines: true,
    main: { x: (width - mainW) / 2, y: top, w: mainW, h: mainH },
    left: column(gap),
    right: column(width - gap - w),
    chain,
    fallingSize: STACK.falling.map((n) => n * k),
  };
}

export const layoutSigns = (scene) => (scene.width < ROW_NEEDS && scene.height > scene.width ? stack(scene) : row(scene));
