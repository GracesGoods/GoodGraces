import { ART } from './art.js';
import { chooseView, fit } from './fit.js';

const $ = (id) => document.getElementById(id);
const MAX_DENSITY = 2; // sharper than this costs memory and cannot be seen

const loaded = new Map();

/** Loads a picture once and gives back its address. */
function load(src) {
  if (!loaded.has(src)) {
    const image = new Image();
    image.src = src;
    loaded.set(src, image.decode().catch(() => console.warn(`Could not load ${src}`)).then(() => src));
  }
  return loaded.get(src);
}

const show = (id, src) => { if ($(id).getAttribute('src') !== src) $(id).src = src; };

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
 * The chameleons' Santa hats and the elf are only loaded when they are out.
 */
export async function createStage(onLayout, { hats, elf }) {
  const stage = $('stage');
  const layout = await (await fetch('art/layout.json')).json();
  let request = 0;
  let shownView = '';   // the view whose pictures are up
  let roomReady = null; // finishes once the lit room can show

  /** Fits the pictures of one view to the window, and everything else to them. */
  function arrange(view) {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    const positions = layout.views[view];
    const { scale, left, roomTop, beamTop } = fit(view, positions, width, height);
    const [w, h] = positions.size.map((n) => n * scale);
    const cropped = (id, crop) => place($(id), left + crop.x * scale, roomTop + crop.y * scale, crop.w * scale, crop.h * scale);
    place($('room'), left, roomTop, w, h);
    place($('beam'), left, beamTop, w, h);
    cropped('candlelight', positions.candlelit_table);
    cropped('palm-neon', positions.palm_neon);
    cropped('tree', positions.tree);
    cropped('vines', positions.vines);
    cropped('fire-front', positions.fire_front);
    cropped('elf', positions.elf);
    onLayout({
      view, width, height, scale, positions, roomReady,
      density: Math.min(window.devicePixelRatio || 1, MAX_DENSITY),
      beamHeight: (positions.beam_y[1] - positions.beam_y[0]) * scale,
      // Turn a position in the room or beam picture into a position in the window.
      inRoom: (x, y) => [left + x * scale, roomTop + y * scale],
      onBeam: (x, y) => [left + x * scale, beamTop + y * scale],
    });
  }

  /** Finishes once the candlelit table can show. scene.roomReady follows later. */
  async function update() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    const mine = ++request;
    // Follow the window at once with the pictures already up, then fetch better ones.
    if (shownView) arrange(shownView);

    const view = chooseView(width, height);
    const art = ART[view];
    const { size, ...positions } = layout.views[view];
    const pixels = size[0] * fit(view, { size, ...positions }, width, height).scale
      * Math.min(window.devicePixelRatio || 1, MAX_DENSITY);
    const pictures = {
      room: load(pick(art.room, pixels)), beam: load(pick(art.beam, pixels)),
      'wheel-face': load(art.wheel), 'wheel-glow': load(art.symbols),
      'palm-neon': load(art.palm),
      'shelf-chameleon-strip': load(art.shelfChameleon), 'table-chameleon-strip': load(art.tableChameleon),
      'baby-chameleon-strip': load(art.babyChameleon),
      tree: load(art.tree), vines: load(art.vines), 'fire-front': load(art.fireFront),
      'dog-strip': load(art.dog),
      ...(elf && { elf: load(art.elf) }),
      ...(hats && { 'shelf-chameleon-hat': load(art.shelfHat), 'table-chameleon-hat': load(art.tableHat), 'baby-chameleon-hat': load(art.babyHat) }),
    };
    const showRoom = async () => {
      const ready = await Promise.all(Object.entries(pictures).map(async ([id, src]) => [id, await src]));
      if (mine === request) ready.forEach(([id, src]) => show(id, src));
    };

    const candle = await load(art.candle);
    const candlelitHat = hats && await load(art.candlelitHat);
    const lit = document.documentElement.classList.contains('lit');
    const showing = showRoom();
    if (lit) await showing;
    if (mine !== request) return;
    show('candlelit-table', candle);
    if (hats) show('candlelit-hat', candlelitHat);
    if (view === shownView) { roomReady = showing; return; }
    shownView = view;
    roomReady = showing;
    arrange(view);
  }

  // The room is wider than the window. Browsers may scroll it to reach a button.
  stage.addEventListener('scroll', () => { stage.scrollLeft = 0; stage.scrollTop = 0; });

  let queued = false;
  window.addEventListener('resize', () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; update(); });
  });
  await update();
}
