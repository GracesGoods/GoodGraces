import { ART } from './art.js';
import { chooseView, fit } from './fit.js';

const $ = (id) => document.getElementById(id);
const MAX_DENSITY = 2; // sharper than this costs memory and cannot be seen

async function load(src) {
  const image = new Image();
  image.src = src;
  try {
    await image.decode();
  } catch {
    console.warn(`Could not load ${src}`);
  }
  return src;
}

const pick = (files, pixels) => {
  const widths = Object.keys(files).map(Number).sort((a, b) => a - b);
  return files[widths.find((width) => width >= pixels) || widths[widths.length - 1]];
};

function place(element, x, y, w, h) {
  Object.assign(element.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
}

/**
 * Lays out the pictures and keeps them laid out as the window changes.
 * onLayout(scene) runs after every change so the live layers can follow.
 */
export async function createStage(onLayout) {
  const stage = $('stage');
  const layout = await (await fetch('art/layout.json')).json();
  let request = 0;

  /** Finishes once the candlelit table can show. scene.roomReady follows later. */
  async function update() {
    const mine = ++request;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    const density = Math.min(window.devicePixelRatio || 1, MAX_DENSITY);
    const view = chooseView(width, height);
    const art = ART[view];
    const positions = layout.views[view];
    const { scale, left, roomTop, beamTop } = fit(view, positions, width, height);
    const [w, h] = positions.size.map((n) => n * scale);

    // The old picture stays up until the new one is ready, so nothing blinks.
    const room = load(pick(art.room, w * density));
    const beam = load(pick(art.beam, w * density));
    const wheel = load(art.wheel);
    const symbols = load(art.symbols);
    const candle = await load(art.candle);
    const showRoom = async () => {
      const pictures = Object.entries({
        room: await room, beam: await beam, 'wheel-face': await wheel, 'wheel-glow': await symbols,
      });
      if (mine !== request) return;
      for (const [id, src] of pictures) if ($(id).getAttribute('src') !== src) $(id).src = src;
      place($('room'), left, roomTop, w, h);
      place($('beam'), left, beamTop, w, h);
    };
    const isLit = document.documentElement.classList.contains('lit');
    const roomReady = showRoom();
    if (isLit) await roomReady;
    if (mine !== request) return;

    if ($('candlelight').getAttribute('src') !== candle) $('candlelight').src = candle;
    const crop = positions.candlelit_table;
    place($('candlelight'), left + crop.x * scale, roomTop + crop.y * scale, crop.w * scale, crop.h * scale);

    onLayout({
      view, width, height, density, scale, positions, roomReady,
      beamHeight: (positions.beam_y[1] - positions.beam_y[0]) * scale,
      // Turns a position in the room picture into a position in the window.
      inRoom: (x, y) => [left + x * scale, roomTop + y * scale],
    });
  }

  let queued = false;
  window.addEventListener('resize', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  });
  await update();
}
