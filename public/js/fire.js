import { paintGlow } from './glow.js';
import { seeded } from './noise.js';
import { cssNumber, cssText } from './settings.js';

// The fire is worked out on a tiny grid and enlarged, which blurs it like real
// flames and costs very little.
const W = 72;
const H = 56;
const FRAME_TIME = 1000 / 30;
const GRID = 32;                   // the noise repeats after this many steps

const random = seeded(1626);
const bumps = Array.from({ length: GRID * GRID }, random);
const ease = (t) => t * t * (3 - 2 * t);

function noise(x, y) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const fx = ease(x - x0), fy = ease(y - y0);
  const at = (i, j) => bumps[(((j % GRID) + GRID) % GRID) * GRID + ((i % GRID) + GRID) % GRID];
  return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy)
    + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
}

// Heat from 0 to 1 as red, green, blue and how solid it is.
const COLORS = [[0, 120, 12, 0, 0], [0.25, 200, 45, 5, 0.45], [0.5, 255, 120, 20, 0.85], [0.75, 255, 200, 80, 1], [1, 255, 246, 205, 1]];
const PALETTE = Array.from({ length: 256 }, (_, i) => {
  const heat = i / 255;
  const next = Math.max(1, COLORS.findIndex(([h]) => h >= heat));
  const [a, b] = [COLORS[next - 1], COLORS[next]];
  const t = (heat - a[0]) / (b[0] - a[0]);
  return a.slice(1).map((n, k) => (n + (b[k + 1] - n) * t) * (k === 3 ? 255 : 1));
});

/** The burning logs in the fireplace. */
export function createFire() {
  const canvas = document.getElementById('fire');
  const glow = document.getElementById('fire-glow');
  const ink = canvas.getContext('2d');
  const image = ink.createImageData(W, H);
  canvas.width = W;
  canvas.height = H;
  let onScreen = true;
  let running = false;
  let last = 0;

  function draw(t) {
    const surge = 0.92 + 0.16 * noise(t * 0.9, 7.5);
    for (let py = 0; py < H; py++) {
      const up = 1 - (py + 0.5) / H;                 // 0 at the logs, 1 at the top
      for (let px = 0; px < W; px++) {
        const x = (px + 0.5) / W;
        // Tongues bend more the higher they rise.
        const bent = x * 6 + (noise(x * 3 + 9, up * 2.2 - t * 1.1) - 0.5) * 2.6 * up;
        const body = noise(bent, up * 3 - t * 2.3) * 0.62 + noise(bent * 2.3 + 5, up * 5.5 - t * 3.6) * 0.38;
        const side = Math.abs(x - 0.5) * 2;
        const reach = (1 - side ** 2.6) * surge * (0.62 + 0.5 * noise(x * 5 + 3, t * 0.8));
        const heat = Math.max(0, Math.min(1, (reach - up) * 1.75 * Math.max(0, body * 2.1 - 0.28)));
        const color = PALETTE[Math.round(heat * 255)];
        const i = (py * W + px) * 4;
        image.data[i] = color[0];
        image.data[i + 1] = color[1];
        image.data[i + 2] = color[2];
        image.data[i + 3] = color[3] * Math.min(1, up * 9) * Math.min(1, (1 - side) * 7);
      }
    }
    ink.putImageData(image, 0, 0);
    glow.style.opacity = cssNumber('--fire-brightness') * (0.42 + 0.22 * noise(t * 2.4, 3.5));
  }

  function tick(now) {
    if (!running) return;
    requestAnimationFrame(tick);
    if (!onScreen || now - last < FRAME_TIME - 2) return;
    last = now;
    draw(now / 1000 * cssNumber('--fire-speed'));
  }

  return {
    layout({ positions, scale, width, inRoom }) {
      const { x, y, w, h } = positions.fire;
      const [left, base] = inRoom(x, y);
      onScreen = left < width && left + w * scale > 0;
      canvas.style.opacity = cssNumber('--fire-brightness');
      Object.assign(canvas.style, {
        left: `${left}px`, top: `${base - h * scale}px`, width: `${w * scale}px`, height: `${h * scale}px`,
      });
      const light = glow.getContext('2d');
      glow.width = glow.height = 128;
      light.translate(64, 64);
      paintGlow(light, 64, cssText('--fire-glow-color'));
      const reach = w * scale * 1.15;
      Object.assign(glow.style, {
        left: `${left + w * scale / 2 - reach}px`, top: `${base - h * scale * 0.4 - reach}px`,
        width: `${reach * 2}px`, height: `${reach * 2}px`,
      });
    },
    start() {
      if (running) return;
      running = true;
      draw(0);
      requestAnimationFrame(tick);
    },
  };
}
