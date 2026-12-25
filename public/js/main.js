import { createBackgroundCandles } from './background-candles.js';
import { createFlame } from './flame.js';
import { buildGreeting } from './greeting.js';
import { cssTime, readConfig, wait } from './settings.js';
import { createShelfChameleon } from './shelf-chameleon.js';
import { createSigns } from './signs.js';
import { createSky } from './sky.js';
import { createStage } from './stage.js';
import { createStringLights } from './string-lights.js';
import { createTableChameleon } from './table-chameleon.js';
import { createTarot } from './tarot.js';
import { getVisitor } from './visitor.js';
import { createWheel } from './wheel.js';
import { createSpookyMessages, showGreeting } from './words.js';

const INTRO_COOKIE = 'gg_intro_seen=1';
const $ = (id) => document.getElementById(id);

const config = readConfig();
const pretend = Date.parse(config.pretendNow);
const loadedAt = Date.now();
const currentTime = () => (Number.isNaN(pretend) ? Date.now() : pretend + Date.now() - loadedAt);

const flame = createFlame();
const sky = config.sky ? createSky(currentTime) : null;
const stringLights = config.stringLights ? createStringLights() : null;
const signs = createSigns({ showMain: config.sign });
const wheel = createWheel();
const chameleons = [createShelfChameleon(), createTableChameleon()];
const backgroundCandles = config.candle ? createBackgroundCandles() : null;
let tarot = null;
let spooky = null;
let scene = null;

if (!config.sky) $('sky').style.display = 'none';

function onLayout(next) {
  scene = next;
  for (const layer of [flame, sky, stringLights, signs, wheel, tarot, ...chameleons, backgroundCandles, spooky]) if (layer) layer.layout(scene);
}

// A session cookie covers every tab and is forgotten when the browser closes.
// Where cookies are not allowed at all, the opening simply plays every time.
function introSeen() {
  try { return document.cookie.split('; ').includes(INTRO_COOKIE); } catch { return false; }
}
function rememberIntro() {
  try { document.cookie = `${INTRO_COOKIE}; path=/; SameSite=Lax`; } catch { /* see above */ }
}

function lightTheRoom() {
  document.documentElement.classList.add('lit');
  if (config.candle) flame.light();
  if (stringLights) stringLights.start();
  if (sky) sky.start();
  tarot.start();
  rememberIntro();
}

/** Waits for a click, a tap, or Enter or Space. */
function visitorActs() {
  return new Promise((resolve) => {
    const events = [window.PointerEvent ? 'pointerup' : 'click', 'keydown'];
    const act = (event) => {
      if (event.type === 'keydown' && event.key !== 'Enter' && event.key !== ' ') return;
      events.forEach((name) => window.removeEventListener(name, act));
      resolve();
    };
    events.forEach((name) => window.addEventListener(name, act));
  });
}

async function playIntro(visitor, messages) {
  if (config.candle) flame.ignite();

  if (!config.skipGreeting) {
    await wait(cssTime('--greeting-delay'));
    await showGreeting(buildGreeting(await visitor, currentTime()));
  }

  const acted = visitorActs();
  if (config.spookyMessages) {
    spooky = createSpookyMessages(messages);
    spooky.layout(scene);
    const first = setTimeout(() => spooky.start(), cssTime('--spooky-delay'));
    acted.then(() => clearTimeout(first));
  }
  await acted;

  await Promise.all([spooky && spooky.stop(), config.candle && flame.blowOut()]);
  await Promise.all([wait(cssTime('--blowout-darkness')), scene.roomReady]);
  lightTheRoom();
}

async function open() {
  const playing = config.alwaysPlayIntro || !introSeen();
  const visitor = getVisitor(config, currentTime());
  const messages = fetch('data/spooky-messages.json').then((response) => response.json());
  const fonts = Promise.all(['--sign-font', '--greeting-font', '--spooky-font', '--board-font'].map((name, i) => {
    const family = getComputedStyle(document.documentElement).getPropertyValue(name);
    return document.fonts.load(`${i === 2 ? 'italic ' : ''}20px ${family}`);
  })).catch(() => {});
  const darkness = wait(cssTime('--opening-darkness'));

  tarot = await createTarot();
  await fonts; // the sign is measured during layout
  await createStage(onLayout);
  if (playing) {
    const list = await messages;
    await darkness;
    await playIntro(visitor, list);
  } else {
    await scene.roomReady;
    lightTheRoom();
  }
}

open();
