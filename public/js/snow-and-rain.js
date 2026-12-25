import { seeded } from './noise.js';
import { cssNumber, cssText } from './settings.js';
import { skyBand } from './sky.js';
import { liveWeather } from './weather.js';

const TILE = 256;                  // pixels in the painted picture, which repeats
const CHECK_EVERY = 10 * 60 * 1000;

// Far to near. "size" is how wide the repeating picture is shown, in room picture
// pixels, and "time" is how many seconds it takes to fall by its own height.
const SNOW = [
  { count: 70, radius: 1.1, size: 170, time: 15, sway: 7, alpha: 0.55 },
  { count: 42, radius: 1.8, size: 230, time: 13, sway: 9, alpha: 0.8 },
  { count: 20, radius: 2.6, size: 300, time: 11, sway: 6, alpha: 0.95 },
];
const RAIN = [
  { count: 60, length: 26, size: 170, time: 0.75, alpha: 0.28 },
  { count: 38, length: 40, size: 230, time: 0.62, alpha: 0.4 },
  { count: 18, length: 60, size: 300, time: 0.52, alpha: 0.5 },
];

/** Paints a picture that repeats without a seam in both directions. */
function tile(seed, paint) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = TILE;
  const ink = canvas.getContext('2d');
  const random = seeded(seed);
  paint(random, (x, y, draw) => {
    for (const dx of [-TILE, 0, TILE]) {
      for (const dy of [-TILE, 0, TILE]) {
        ink.save();
        ink.translate(x + dx, y + dy);
        draw(ink);
        ink.restore();
      }
    }
  });
  return `url(${canvas.toDataURL()})`;
}

const snowTile = ({ count, radius, alpha }, i, color) => tile(31 + i * 17, (random, each) => {
  for (let n = 0; n < count; n++) {
    const r = radius * (0.6 + random() * 0.8);
    const strength = alpha * (0.6 + random() * 0.4);
    each(random() * TILE, random() * TILE, (ink) => {
      ink.globalAlpha = strength;
      ink.fillStyle = color;
      ink.shadowColor = color;
      ink.shadowBlur = r;
      ink.beginPath();
      ink.arc(0, 0, r, 0, Math.PI * 2);
      ink.fill();
    });
  }
});

const rainTile = ({ count, length, alpha }, i, color) => tile(57 + i * 17, (random, each) => {
  for (let n = 0; n < count; n++) {
    const long = length * (0.6 + random() * 0.6);
    each(random() * TILE, random() * TILE, (ink) => {
      ink.globalAlpha = alpha;
      ink.strokeStyle = color;
      ink.lineWidth = 1.1;
      ink.lineCap = 'round';
      ink.beginPath();
      ink.moveTo(0, 0);
      ink.lineTo(0, long); // the slant comes from style.css, so the picture still repeats
      ink.stroke();
    });
  }
});

/**
 * Snow or rain outside the windows. Repeating pictures slide past in plain CSS,
 * which keeps it smooth on older devices. The setting is "live", "snow", "rain"
 * or "clear".
 */
export function createSnowAndRain(setting) {
  const root = document.getElementById('weather');
  let scene = null;
  let shown = '';
  let layers = [];

  function layout(next) {
    scene = next;
    const { positions, scale, inRoom } = scene;
    const [top, bottom] = skyBand(positions);
    const height = (bottom - top) * scale;
    Object.assign(root.style, { top: `${inRoom(0, top)[1]}px`, height: `${height}px` });
    layers.forEach(({ size }, i) => root.children[i].style.setProperty('--tile', `${Math.round(size * scale)}px`));
  }

  function show({ kind, light, heavy }) {
    const key = `${kind} ${light} ${heavy}`;
    if (key === shown) return;
    shown = key;
    root.textContent = '';
    root.className = kind;
    const snowing = kind === 'snow';
    // Light snow or rain leaves out the nearest layer. Heavy falls faster.
    layers = kind === 'clear' ? [] : (snowing ? SNOW : RAIN).slice(0, light && !heavy ? 2 : 3);
    const color = cssText(snowing ? '--snow-color' : '--rain-color');
    const speed = cssNumber(snowing ? '--snow-speed' : '--rain-speed') * (heavy ? 1.5 : 1);
    layers.forEach((layer, i) => {
      const drift = document.createElement('div');
      const fall = document.createElement('div');
      drift.style.setProperty('--sway-time', `${layer.sway || 0}s`);
      fall.style.setProperty('--fall-time', `${layer.time / speed}s`);
      fall.style.backgroundImage = (snowing ? snowTile : rainTile)(layer, i, color);
      drift.appendChild(fall);
      root.appendChild(drift);
    });
    if (scene) layout(scene);
  }

  async function check() {
    if (!document.hidden) show(await liveWeather());
  }

  if (setting === 'live') {
    check();
    setInterval(check, CHECK_EVERY);
  } else show({ kind: setting });

  return { layout };
}
