import { cssNumber } from './settings.js';
import { createStrip } from './strip.js';

const FRAMES = 12;
const FRAME_TIME = 90;   // milliseconds
const PANTS = 4;         // how many times his tongue goes in and out

/** The frames of one wake-up, in order: head up, a panting smile, and back to sleep. */
export function wakeUp({ lift: [asleep, up], pant }) {
  const rising = Array.from({ length: up - asleep + 1 }, (_, i) => asleep + i);
  const breath = [...pant, ...pant.slice(1, -1).reverse()];
  return [...rising, ...Array.from({ length: PANTS }, () => breath).flat(), ...rising.reverse()];
}

/** The dog asleep on the chest. A click wakes him for a smile. */
export function createDog() {
  const element = document.getElementById('dog');
  const show = createStrip(element, FRAMES);
  let art = null;
  let awake = false;

  element.addEventListener('click', () => {
    if (awake) return;
    awake = true;
    const frames = wakeUp(art);
    const started = performance.now();
    requestAnimationFrame(function step(now) {
      const next = Math.floor(Math.max(0, now - started) / FRAME_TIME * cssNumber('--dog-speed'));
      awake = next < frames.length;
      show(awake ? frames[next] : 0);
      if (awake) requestAnimationFrame(step);
    });
  });
  show(0);

  return {
    layout({ positions, scale, inRoom }) {
      art = positions.dog;
      const [left, top] = inRoom(art.x, art.y);
      Object.assign(element.style, {
        left: `${left}px`, top: `${top}px`, width: `${art.w * scale}px`, height: `${art.h * scale}px`,
      });
    },
  };
}
