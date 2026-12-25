import { cssTime, wait } from './settings.js';

const EDGE = 20; // clear space around a spooky message, in pixels

/** Fades the greeting in line by line, holds it, and fades it out. */
export async function showGreeting(lines) {
  const greeting = document.getElementById('greeting');
  const fade = cssTime('--greeting-fade-time');
  const shown = lines.filter(Boolean).map((text) => {
    const line = document.createElement('p');
    line.className = 'ghostly';
    line.textContent = text;
    greeting.appendChild(line);
    return line;
  });
  greeting.getBoundingClientRect(); // settle the starting look so the first fade runs

  for (const [i, line] of shown.entries()) {
    if (i) await wait(cssTime('--greeting-pause'));
    line.classList.add('visible');
    await wait(fade);
  }
  await wait(cssTime('--greeting-hold'));
  shown.forEach((line) => line.classList.remove('visible'));
  await wait(fade);
  greeting.textContent = '';
}

/** Shows random spooky messages one at a time until stop() is called. */
export function createSpookyMessages(messages) {
  const element = document.getElementById('spooky');
  let stopped = false;
  let previous = -1;
  let flameTop = Infinity;
  let spot = [0.5, 0.5];

  function pickMessage() {
    let index = Math.floor(Math.random() * (messages.length - (previous < 0 ? 0 : 1)));
    if (previous >= 0 && index >= previous) index += 1; // skip over the last one
    previous = index;
    return messages[index];
  }

  /** Puts the message at its random spot, inside the top half and above the flame. */
  function place() {
    const stage = document.getElementById('stage');
    const floor = Math.min(stage.clientHeight / 2, flameTop) - EDGE;
    const widest = stage.clientWidth - EDGE * 2;
    element.style.fontSize = '';
    // Narrow enough to look like a thought, wider if it would not fit in the height.
    let size = parseFloat(getComputedStyle(element).fontSize);
    let width = Math.min(widest, size * 17);
    const setWidth = () => { element.style.maxWidth = `${width}px`; element.style.width = 'max-content'; };
    setWidth();
    while (element.offsetHeight > floor - EDGE && (width < widest || size > 12)) {
      if (width < widest) width = Math.min(widest, width * 1.25);
      else element.style.fontSize = `${--size}px`;
      setWidth();
    }
    const x = EDGE + spot[0] * Math.max(0, widest - element.offsetWidth);
    const y = EDGE + spot[1] * Math.max(0, floor - EDGE - element.offsetHeight);
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
  }

  return {
    layout({ positions, inRoom }) {
      flameTop = inRoom(0, positions.flame.y)[1];
      if (element.textContent) place();
    },
    async start() {
      const fade = cssTime('--spooky-fade-time');
      const perCharacter = cssTime('--spooky-time-per-character');
      while (!stopped) {
        const message = pickMessage();
        element.textContent = message;
        spot = [Math.random(), Math.random()];
        place();
        element.classList.add('visible');
        await wait(fade + message.length * perCharacter);
        if (stopped) return;
        element.classList.remove('visible');
        await wait(fade + cssTime('--spooky-gap'));
      }
    },
    /** Fades out whatever is showing, quickly, for good. */
    async stop() {
      stopped = true;
      element.classList.add('hurried');
      element.classList.remove('visible');
      await wait(cssTime('--spooky-quick-fade-time'));
      element.textContent = '';
    },
  };
}
