import { createBackgroundCandles } from './background-candles.js';
import { createBooking } from './booking.js';
import { showCloudsAndFog } from './clouds-and-fog.js';
import { createDog } from './dog.js';
import { createFire } from './fire.js';
import { createFlame } from './flame.js';
import { buildGreeting } from './greeting.js';
import { createLamps } from './lamps.js';
import { createMiniLights } from './mini-lights.js';
import { isDecember } from './salem-time.js';
import { cssTime, readConfig, wait } from './settings.js';
import { createShelfChameleon } from './shelf-chameleon.js';
import { createSigns } from './signs.js';
import { createSky } from './sky.js';
import { createSnowAndRain } from './snow-and-rain.js';
import { createStage } from './stage.js';
import { createStringLights } from './string-lights.js';
import { createTableChameleon } from './table-chameleon.js';
import { createTarot } from './tarot.js';
import { getVisitor } from './visitor.js';
import { followWeather } from './weather.js';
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
const weather = config.sky ? createSnowAndRain() : null;
const fire = config.fire ? createFire() : null;
const miniLights = config.stringLights ? createMiniLights() : null;
const stringLights = config.stringLights ? createStringLights() : null;
const signs = createSigns({ showMain: config.sign });
createBooking(currentTime);
const wheel = createWheel();
const lamps = createLamps();
const animals = [createShelfChameleon(), createTableChameleon(), createDog()];
const backgroundCandles = config.candle ? createBackgroundCandles() : null;
let tarot = null;
let spooky = null;
let scene = null;

if (weather) {
  followWeather(config.weather, (now) => {
    weather.show(now);
    showCloudsAndFog(now);
  });
} else $('sky').style.display = 'none';
if (!config.fire) $('fire-glow').style.display = 'none';

function onLayout(next) {
  scene = next;
  for (const layer of [flame, sky, weather, fire, lamps, miniLights, stringLights, signs, wheel, tarot, ...animals, backgroundCandles, spooky]) if (layer) layer.layout(scene);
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
  if (fire) fire.start();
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
  const isOut = (when) => (when === 'december' ? isDecember(currentTime()) : when === 'on');
  await createStage(onLayout, { hats: isOut(config.santaHats), elf: isOut(config.elf) });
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
