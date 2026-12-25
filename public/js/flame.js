import { paintGlow } from './glow.js';
import { cssNumber, cssText } from './settings.js';

const IGNITE_TIME = 450;
const BLOW_OUT_TIME = 350;

/** Smooth, never quite repeating movement between about -1 and 1. */
const waver = (t, seed) => (Math.sin(t * 2.1 + seed) + Math.sin(t * 3.7 + seed * 2.3)
  + Math.sin(t * 6.1 + seed * 4.1) * 0.6 + Math.sin(t * 11.3 + seed) * 0.4) / 3;

/** The candle flame, its glow, and the flickering light it throws on the table. */
export function createFlame() {
  const canvas = document.getElementById('flame');
  const glow = document.getElementById('flame-glow');
  const candlelight = document.getElementById('candlelight');
  const ink = canvas.getContext('2d');
  glow.width = glow.height = 256;
  let size = 0;       // flame height in canvas pixels
  let life = 0;       // 0 is out, 1 is burning
  let change = null;  // { from, to, start, time, done }
  let frame = 0;
  let brightness, amount, speed;

  function layout({ positions, scale, density, inRoom }) {
    const height = positions.flame.h * scale * 1.15;
    const [x, y] = inRoom(positions.wick_tip[0], positions.flame.y + positions.flame.h);
    size = height * density;
    canvas.width = Math.ceil(size * 2);
    canvas.height = Math.ceil(size * 2);
    // The bottom of the flame sits three quarters of the way down the canvas.
    Object.assign(canvas.style, {
      left: `${x - height}px`, top: `${y - height * 1.5}px`, width: `${height * 2}px`, height: `${height * 2}px`,
    });
    const light = glow.getContext('2d');
    light.setTransform(1, 0, 0, 1, 128, 128);
    light.clearRect(-128, -128, 256, 256);
    paintGlow(light, 128, cssText('--candle-glow-color'));
    const reach = height * 5.5;
    Object.assign(glow.style, {
      left: `${x - reach}px`, top: `${y - height * 0.5 - reach}px`, width: `${reach * 2}px`, height: `${reach * 2}px`,
    });
  }

  function teardrop(width, height, sway, lift = 0) {
    const base = -lift;
    ink.beginPath();
    ink.moveTo(0, base);
    ink.bezierCurveTo(-width * 1.25, base - height * 0.08, -width * 0.95 + sway * 0.3, base - height * 0.5, sway, base - height);
    ink.bezierCurveTo(width * 0.95 + sway * 0.3, base - height * 0.5, width * 1.25, base - height * 0.08, 0, base);
    ink.closePath();
  }

  function draw(t, blown) {
    const height = size * (1 + waver(t * 1.3, 1) * 0.11) * life;
    const width = size * 0.215 * (1 + waver(t * 1.7, 5) * 0.07) * Math.min(1, life * 1.4);
    const sway = size * (waver(t, 9) * 0.075 + blown * 0.7);
    ink.setTransform(1, 0, 0, 1, 0, 0);
    ink.clearRect(0, 0, canvas.width, canvas.height);
    if (life <= 0) return;
    ink.setTransform(1, 0, 0, 1, size, size * 1.5);

    const outer = ink.createLinearGradient(0, 0, 0, -height);
    outer.addColorStop(0, 'rgba(70,110,255,.55)');
    outer.addColorStop(0.16, 'rgba(255,120,30,.75)');
    outer.addColorStop(0.55, 'rgba(255,170,50,.95)');
    outer.addColorStop(1, 'rgba(255,110,20,.35)');
    ink.shadowColor = 'rgba(255,130,30,.9)';
    ink.shadowBlur = size * 0.16;
    ink.fillStyle = outer;
    teardrop(width, height, sway);
    ink.fill();

    const inner = ink.createLinearGradient(0, -height * 0.08, 0, -height * 0.85);
    inner.addColorStop(0, 'rgba(255,190,90,0)');
    inner.addColorStop(0.25, 'rgba(255,232,150,.95)');
    inner.addColorStop(0.65, 'rgba(255,250,225,1)');
    inner.addColorStop(1, 'rgba(255,225,130,.5)');
    ink.shadowColor = 'rgba(255,220,130,.8)';
    ink.shadowBlur = size * 0.08;
    ink.fillStyle = inner;
    teardrop(width * 0.62, height * 0.76, sway * 0.7, height * 0.07);
    ink.fill();
  }

  function tick(now) {
    let blown = 0;
    if (change) {
      const progress = Math.min(1, (now - change.start) / change.time);
      const eased = change.to ? 1 - (1 - progress) ** 3 : progress ** 2;
      life = change.from + (change.to - change.from) * eased;
      if (!change.to) blown = eased;
      if (progress === 1) {
        const { done } = change;
        change = null;
        done();
      }
    }
    const t = (now / 1000) * speed * 2;
    draw(t, blown);
    const flicker = life * Math.max(0, 1 - amount * (0.5 + waver(t * 1.4, 3)));
    candlelight.style.opacity = brightness * flicker;
    glow.style.opacity = 0.34 * flicker;
    canvas.style.opacity = life > 0 ? 1 : 0;
    frame = life > 0 || change ? requestAnimationFrame(tick) : 0;
  }

  function start() {
    brightness = cssNumber('--candle-brightness');
    speed = cssNumber('--candle-flicker-speed');
    amount = cssNumber('--candle-flicker-amount');
    if (!frame) frame = requestAnimationFrame(tick);
  }

  const turn = (to, time) => new Promise((done) => {
    change = { from: life, to, start: performance.now(), time, done };
    start();
  });

  return {
    layout,
    ignite: () => turn(1, IGNITE_TIME),
    blowOut: () => turn(0, BLOW_OUT_TIME),
    /** Burning at full height at once, in the same frame the room lights up. */
    light() {
      life = 1;
      start();
      cancelAnimationFrame(frame);
      tick(performance.now());
    },
  };
}
