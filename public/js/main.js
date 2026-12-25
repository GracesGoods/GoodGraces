import { createFlame } from './flame.js';
import { buildGreeting } from './greeting.js';
import { cssTime, readConfig, wait } from './settings.js';
import { createSky } from './sky.js';
import { createStage } from './stage.js';
import { createStringLights } from './string-lights.js';
import { createLinks } from './links.js';
import { getVisitor } from './visitor.js';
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
const links = createLinks();
let spooky = null;
let scene = null;

if (!config.sky) $('sky').style.display = 'none';
if (!config.sign) $('sign').style.display = 'none';

function layoutSign({ positions, onBeam, scale }) {
  const sign = $('sign');
  const board = positions.sign_board;
  sign.style.fontSize = '100px';
  const fontSize = 100 * Math.min(board.w * 0.86 * scale / sign.offsetWidth, board.h * 0.84 * scale / sign.offsetHeight);
  sign.style.fontSize = `${fontSize}px`;
  const [x, y] = onBeam(board.x + board.w / 2, board.y + board.h * 0.47);
  sign.style.left = `${x - sign.offsetWidth / 2}px`;
  sign.style.top = `${y - sign.offsetHeight / 2}px`;
}

function onLayout(next) {
  scene = next;
  for (const layer of [flame, sky, stringLights, links, spooky]) if (layer) layer.layout(scene);
  layoutSign(scene);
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
  const fonts = Promise.all(['--sign-font', '--greeting-font', '--spooky-font'].map((name, i) => {
    const family = getComputedStyle(document.documentElement).getPropertyValue(name);
    return document.fonts.load(`${i === 2 ? 'italic ' : ''}20px ${family}`);
  })).catch(() => {});
  const darkness = wait(cssTime('--opening-darkness'));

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
