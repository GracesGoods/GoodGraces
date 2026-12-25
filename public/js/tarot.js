import { createDeck, rememberCard } from './deck.js';
import { cssTime } from './settings.js';

const CARD_BACK = 'art/tarot/back.webp';
const FLIGHT_STEPS = 60;
const $ = (id) => document.getElementById(id);

/** The tarot cards on the table: a click sends one up to the visitor with its meaning. */
export async function createTarot() {
  const reading = $('reading');
  const card = $('card');
  const table = $('tarot-cards');
  const cards = await (await fetch('data/tarot-cards.json')).json();
  const deck = createDeck(cards);
  let next = null;     // drawn ahead of time so its picture is ready
  let state = 'table'; // then 'rising', 'reading' and 'dropping'
  let origin = null;

  function prepare() {
    next = deck.draw();
    const image = new Image();
    image.src = next.picture;
    next.ready = image.decode().catch(() => console.warn(`Could not load ${next.picture}`));
  }

  /** The card's way up from the one that was clicked, as evenly timed still positions. */
  function flightPath() {
    const from = origin.getBoundingClientRect();
    const to = $('card-place').getBoundingClientRect();
    const x = from.left + from.width / 2 - to.left - to.width / 2;
    const y = from.top + from.height / 2 - to.top - to.height / 2;
    const small = from.width / to.width;
    // One unbroken curve from start to finish, so the speed never jumps.
    return Array.from({ length: FLIGHT_STEPS + 1 }, (_, i) => {
      const t = (i / FLIGHT_STEPS) ** 0.72;       // sooner off the table, longer to settle
      const left = 1 - t ** 3 * (10 - 15 * t + 6 * t * t);
      return {
        transform: `translate3d(${x * left}px, ${y * left}px, 0) rotateX(${62 * left}deg) `
          + `rotateY(${180 * left}deg) scale(${small ** left})`,
      };
    });
  }

  async function pick(event) {
    if (state !== 'table') return;
    state = 'rising';
    origin = event.currentTarget;
    const shown = next;
    await shown.ready;
    rememberCard(shown);
    $('card-face').src = shown.picture;
    $('card-name').textContent = shown.name;
    $('card-keywords').textContent = shown.keywords;
    $('card-meaning').textContent = shown.meaning;
    reading.hidden = false;
    reading.focus({ preventScroll: true });
    const path = flightPath();
    reading.classList.add('open');
    const flight = card.animate(path, { duration: cssTime('--card-rise-time') });
    await new Promise((resolve) => { flight.onfinish = resolve; });
    state = 'reading';
    reading.classList.add('readable');
    prepare(); // after the flight, so that loading a picture cannot make it stutter
  }

  async function dismiss() {
    if (state !== 'reading') return;
    state = 'dropping';
    reading.classList.remove('open', 'readable');
    const below = window.innerHeight - $('card-place').getBoundingClientRect().top;
    const fall = card.animate(
      [{ transform: 'none' }, { transform: `translate3d(0, ${below + 20}px, 0)` }],
      { duration: cssTime('--card-drop-time'), easing: 'cubic-bezier(.5, 0, .9, .6)', fill: 'forwards' },
    );
    await new Promise((resolve) => { fall.onfinish = resolve; });
    reading.hidden = true;
    fall.cancel();
    origin.focus({ preventScroll: true });
    state = 'table';
  }

  reading.addEventListener('click', dismiss);
  reading.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') event.preventDefault(); // nothing else to reach while reading
    if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Escape') return;
    event.preventDefault();
    dismiss();
  });

  return {
    layout({ positions, scale, inRoom }) {
      const boxes = positions.tarot;
      while (table.children.length > boxes.length) table.lastChild.remove();
      while (table.children.length < boxes.length) {
        const spot = document.createElement('button');
        spot.type = 'button';
        // One stop is enough for the keyboard and for screen readers.
        if (table.children.length) {
          spot.tabIndex = -1;
          spot.setAttribute('aria-hidden', 'true');
        } else spot.setAttribute('aria-label', 'Draw a tarot card');
        spot.addEventListener('click', pick);
        table.appendChild(spot);
      }
      boxes.forEach(({ x, y, w, h }, i) => {
        const [left, top] = inRoom(x, y);
        Object.assign(table.children[i].style, {
          left: `${left}px`, top: `${top}px`, width: `${w * scale}px`, height: `${h * scale}px`,
        });
      });
    },
    start() {
      $('card-back').src = CARD_BACK;
      prepare();
    },
  };
}
