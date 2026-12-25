import { cssNumber } from './settings.js';
import { Wheel } from './wheel-physics.js';

/** A wedge from the center out, for showing one symbol of the symbols picture. */
function wedge(middle, width) {
  const corner = (angle) => {
    const a = angle * Math.PI / 180;
    return `${50 + Math.sin(a) * 80}% ${50 - Math.cos(a) * 80}%`;
  };
  return `polygon(50% 50%, ${corner(middle - width / 2)}, ${corner(middle)}, ${corner(middle + width / 2)})`;
}

/** The horoscope wheel. Each click or tap spins it faster. */
export function createWheel() {
  const button = document.getElementById('wheel');
  const disc = document.getElementById('wheel-disc');
  const glow = document.getElementById('wheel-glow');
  let wheel = null;
  let frame = 0;
  let previous = 0;

  function tick(now) {
    wheel.advance((now - previous) / 1000);
    previous = now;
    disc.style.transform = `rotate(${wheel.angle}deg)`;
    if (wheel.speed) {
      frame = requestAnimationFrame(tick);
      return;
    }
    frame = 0;
    const clip = wedge(wheel.top * wheel.segment, wheel.segment);
    glow.style.webkitClipPath = clip;
    glow.style.clipPath = clip;
    glow.classList.add('glowing');
  }

  glow.addEventListener('animationend', () => glow.classList.remove('glowing'));
  button.addEventListener('click', () => {
    glow.classList.remove('glowing');
    wheel.push(cssNumber('--wheel-push'));
    if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  });

  return {
    layout({ positions, scale, inRoom }) {
      const { x, y, w, h, symbols } = positions.wheel;
      if (!wheel) wheel = new Wheel(symbols.length);
      const [left, top] = inRoom(x, y);
      Object.assign(button.style, { left: `${left}px`, top: `${top}px`, width: `${w * scale}px`, height: `${h * scale}px` });
    },
  };
}
