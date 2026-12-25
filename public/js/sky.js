import { moonAngle } from './moon-phase.js';
import { wait } from './settings.js';

const MARGIN = 12;             // sky beyond the glass, in picture pixels
const WITCH_WAIT = [30, 90];   // seconds between flights, about a minute on average
const WITCH_WIDTH = 46;        // picture pixels
const WITCH_SPEED = 85;        // picture pixels a second

const $ = (id) => document.getElementById(id);

/** Repeatable random numbers, so the stars stay put when the window changes. */
function seeded(seed) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

/** Soft noise from 0 to 1 that repeats every `period` steps sideways. */
function noise(seed, period, rows) {
  const random = seeded(seed);
  const grid = Array.from({ length: (rows + 2) * period }, random);
  const ease = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = ease(x - x0), fy = ease(y - y0);
    const at = (i, j) => grid[j * period + (i % period)];
    return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy)
      + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
  };
}

/** A small seamless strip of cloud. It is scaled up, which suits something blurry. */
function cloudTile(seed, cover) {
  const w = 384, h = 96;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ink = canvas.getContext('2d');
  const image = ink.createImageData(w, h);
  const layers = [[6, 3, 0.5], [12, 7, 0.27], [24, 14, 0.15], [48, 28, 0.08]]
    .map(([across, down, weight], i) => [noise(seed + i * 101, across, down), across / w, down / h, weight]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let value = 0;
      for (const [sample, sx, sy, weight] of layers) value += sample(x * sx, y * sy) * weight;
      const thick = Math.max(0, Math.min(1, (value - (1 - cover)) / 0.3));
      const i = (y * w + x) * 4;
      image.data[i] = 92 + thick * 40;
      image.data[i + 1] = 84 + thick * 36;
      image.data[i + 2] = 138 + thick * 40;
      image.data[i + 3] = thick * thick * (3 - 2 * thick) * 190;
    }
  }
  ink.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** The moon as it looks from Salem's half of the world, with the given phase. */
function drawMoon(canvas, pixels, angle) {
  const pad = 2;                                  // room for the glow, in moon radii
  const radius = pixels / 2;
  const side = Math.ceil(radius * 2 * pad);
  canvas.width = canvas.height = side;
  const ink = canvas.getContext('2d');
  const image = ink.createImageData(side, side);
  const sunX = Math.sin(angle * Math.PI / 180);
  const sunZ = -Math.cos(angle * Math.PI / 180);
  const lit = (1 + sunZ) / 2;                     // share of the face in sunlight
  const seas = [[-0.35, -0.4, 0.34], [0.2, -0.42, 0.24], [0.42, -0.1, 0.25], [-0.5, 0.05, 0.36], [-0.2, 0.4, 0.22], [0.68, -0.32, 0.12]];
  const rough = noise(77, 24, 24);
  for (let py = 0; py < side; py++) {
    for (let px = 0; px < side; px++) {
      const x = (px + 0.5 - side / 2) / radius;
      const y = (py + 0.5 - side / 2) / radius;
      const r = Math.hypot(x, y);
      const i = (py * side + px) * 4;
      const edge = Math.max(0, Math.min(1, (1 - r) * radius + 0.5));
      const halo = Math.max(0, 1 - (r - 1) / (pad - 1)) ** 2 * 0.3 * lit;
      let shade = 0;
      let solid = 0;                              // the unlit side is nearly as dark as the sky
      if (edge > 0) {
        const z = Math.sqrt(Math.max(0, 1 - r * r));
        const sunlight = Math.max(0, Math.min(1, (x * sunX + z * sunZ) * 5 + 0.1));
        let face = 1 - 0.12 * rough((x + 1) * 8, (y + 1) * 8);
        for (const [sx, sy, sr] of seas) face -= 0.24 * Math.max(0, 1 - (Math.hypot(x - sx, y - sy) / sr) ** 2);
        shade = face;
        solid = edge * (0.12 + 0.88 * sunlight);
      }
      image.data[i] = 214 * (1 - edge) + 255 * shade * edge;
      image.data[i + 1] = 210 * (1 - edge) + 248 * shade * edge;
      image.data[i + 2] = 255 * (1 - edge) + 228 * shade * edge;
      image.data[i + 3] = 255 * (solid + (1 - edge) * halo);
    }
  }
  ink.putImageData(image, 0, 0);
  return pad;
}

/** The live sky behind the window glass. */
export function createSky(currentTime) {
  let scene = null;
  let flying = false;

  $('clouds-far').style.backgroundImage = `url(${cloudTile(11, 0.52)})`;
  $('clouds-near').style.backgroundImage = `url(${cloudTile(83, 0.44)})`;

  function layout(next) {
    const { positions, width, density, scale, inRoom } = next;
    const glass = positions.window_glass;
    const top = Math.min(...glass.map((pane) => pane.y)) - MARGIN;
    const bottom = Math.max(...glass.map((pane) => pane.y + pane.h)) + MARGIN;
    const height = (bottom - top) * scale;
    const skyTop = inRoom(0, top)[1];
    scene = { ...next, height };
    Object.assign($('sky').style, { top: `${skyTop}px`, height: `${height}px` });

    // Stars are placed across the whole picture, so a wider window reveals more.
    const stars = $('stars');
    stars.width = Math.round(width * density);
    stars.height = Math.round(height * density);
    const ink = stars.getContext('2d');
    const random = seeded(1692);
    const [artWidth] = positions.size;
    ink.fillStyle = '#fff';
    for (let i = 0; i < artWidth / 7; i++) {
      const x = inRoom(random() * artWidth, 0)[0] * density;
      const y = random() ** 1.3 * stars.height;
      const bright = random() ** 3;
      ink.globalAlpha = 0.35 + bright * 0.65;
      ink.beginPath();
      ink.arc(x, y, (0.55 + bright * 0.8) * density, 0, Math.PI * 2);
      ink.fill();
    }

    // The moon hangs in the first window to the right of the center.
    const pane = glass.filter(({ x }) => x > artWidth / 2).sort((a, b) => a.x - b.x)[0];
    if (pane) {
      const seen = Math.min(pane.w, artWidth - pane.x); // part of the glass inside the picture
      const size = 50 * scale;
      const pad = drawMoon($('moon'), size * density, moonAngle(currentTime()));
      // Drop to a lower pane when the climbing chameleon would hang in front of it.
      const lizard = positions.chameleon_on_lights;
      const hidden = lizard.y + lizard.h > pane.y && lizard.x < pane.x + pane.w && lizard.x + lizard.w > pane.x;
      const [x, y] = inRoom(pane.x + seen * (seen < pane.w ? 0.5 : 0.26), pane.y + pane.h * (hidden ? 0.5 : 0.19));
      Object.assign($('moon').style, {
        width: `${size * pad}px`, height: `${size * pad}px`,
        left: `${x - size * pad / 2}px`, top: `${y - skyTop - size * pad / 2}px`,
      });
    }

    [['clouds-far', 4, 150], ['clouds-near', 5.5, 95]].forEach(([id, wide, seconds]) => {
      $(id).style.setProperty('--tile', `${Math.round(height * wide)}px`);
      $(id).style.setProperty('--drift-time', `${seconds}s`);
    });
  }

  async function flyWitch() {
    const { width, height, scale } = scene;
    const witch = $('witch');
    const w = WITCH_WIDTH * scale;
    const h = w * 70 / 120;
    const leftward = Math.random() < 0.5;
    const y = height * (0.12 + Math.random() * 0.4);
    const [from, to] = leftward ? [width + w, -2 * w] : [-2 * w, width + w];
    const bob = height * 0.04;
    const steps = 16;
    const path = Array.from({ length: steps + 1 }, (_, i) => ({
      transform: `translate(${from + (to - from) * i / steps}px, ${y + (i % 2 ? bob : -bob)}px) scaleX(${leftward ? -1 : 1})`,
      easing: 'linear',
    }));
    Object.assign(witch.style, { width: `${w}px`, height: `${h}px`, display: 'block' });
    const flight = witch.animate(path, { duration: (Math.abs(to - from) / scale / WITCH_SPEED) * 1000 });
    await new Promise((resolve) => { flight.onfinish = resolve; });
    witch.style.display = 'none';
  }

  return {
    layout,
    async start() {
      if (flying) return;
      flying = true;
      const [least, most] = WITCH_WAIT;
      for (;;) {
        await wait((least + Math.random() * (most - least)) * 1000);
        if (!document.hidden) await flyWitch();
      }
    },
  };
}
