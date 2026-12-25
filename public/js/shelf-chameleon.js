import { createPath } from './path.js';
import { cssNumber } from './settings.js';
import { createStrip } from './strip.js';

const STEPS = [2, 4];         // how many walking cycles one click is worth
const CYCLE_TIME = 1.3;       // seconds
const SLOPE_REACH = 0.3;      // the body follows the string's slope over this much of its length

/** The chameleon hanging from the lights. A click sends it a short way along them. */
export function createShelfChameleon() {
  const element = document.getElementById('shelf-chameleon');
  let show = null;
  let scene = null;
  let art = null;
  let path = null;
  let rest = 0;               // where along the string the picture shows it
  let walked = 0;             // walking cycles from there, forwards or backwards
  let walking = false;

  const slope = (d) => {
    const reach = art.w * SLOPE_REACH;
    const [a, b] = [path.at(d - reach), path.at(d + reach)];
    return Math.atan2(b.y - a.y, b.x - a.x);
  };

  function draw() {
    const { scale, inRoom } = scene;
    const d = rest + walked * art.stride;
    const { x, y } = path.at(d);
    const [left, top] = inRoom(x - art.grip[0], y - art.grip[1]);
    element.style.transform = `translate(${left}px, ${top}px) rotate(${slope(d) - slope(rest)}rad)`;
    element.style.transformOrigin = `${art.grip[0] * scale}px ${art.grip[1] * scale}px`;
    show(Math.floor((((walked % 1) + 1) % 1) * art.frames + 0.001) % art.frames);
  }

  element.addEventListener('click', () => {
    if (walking) return;
    const room = {
      1: Math.floor((path.length - rest) / art.stride - walked + 0.001),
      [-1]: Math.floor(rest / art.stride + walked + 0.001),
    };
    let way = Math.random() < 0.5 ? 1 : -1;
    if (room[way] < STEPS[0]) way = room[1] >= room[-1] ? 1 : -1;
    const cycles = Math.min(room[way], STEPS[0] + Math.floor(Math.random() * (STEPS[1] - STEPS[0] + 1)));
    if (cycles < 1) return;

    walking = true;
    const from = walked;
    const duration = cycles * CYCLE_TIME * 1000 / cssNumber('--chameleon-walk-speed');
    const started = performance.now();
    (function step(now) {
      const t = Math.max(0, Math.min(1, (now - started) / duration));
      // Starts and stops gently, with an even pace in between.
      const eased = t - Math.sin(2 * Math.PI * t) / (2 * Math.PI) * 0.5;
      walked = t < 1 ? from + way * cycles * eased : from + way * cycles;
      draw();
      if (t < 1) requestAnimationFrame(step);
      else walking = false;
    }(started));
  });

  return {
    layout(next) {
      const changed = !scene || scene.view !== next.view;
      scene = next;
      if (changed) {
        art = next.positions.shelf_chameleon;
        show = createStrip(element, art.frames);
        path = createPath(art.path);
        rest = path.nearest([art.x + art.grip[0], art.y + art.grip[1]]);
        walked = 0;
      }
      element.style.width = `${art.w * next.scale}px`;
      element.style.height = `${art.h * next.scale}px`;
      draw();
    },
  };
}
