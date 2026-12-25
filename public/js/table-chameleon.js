import { zigzag } from './dragonfly-path.js';
import { halfway, sizeAt } from './growing-up.js';
import { cssNumber, cssTime } from './settings.js';
import { createStrip } from './strip.js';

const FRAMES = 10;
const FLIGHT = 3.6;           // seconds from off screen to the tongue
const LIFT = 0.9;             // the head goes up during the end of the flight
const STRIKE = 0.09;
const PULL = 0.2;
const CHEW = 0.9;
const LOWER = 1.1;
const DRAGONFLY = 0.75;       // width, compared with the chameleon

const $ = (id) => document.getElementById(id);
const clamp = (n) => Math.max(0, Math.min(1, n));
const smooth = (n) => { const t = clamp(n); return t * t * (3 - 2 * t); };

/**
 * The baby chameleon asleep on the table. A click brings a dragonfly for it to catch,
 * and its first one makes it grow up. It stays grown until the page is loaded again.
 */
export function createTableChameleon() {
  const element = $('table-chameleon');
  const dragonfly = $('dragonfly');
  const tongue = $('tongue');
  const looks = { baby: $('baby-chameleon'), grown: $('grown-chameleon') };
  const strips = Object.values(looks).map((look) => createStrip(look, FRAMES));
  const show = (frame) => strips.forEach((strip) => strip(frame));
  let size = 'baby';          // 'baby', 'half' or 'grown'
  let scene = null;
  let hunt = null;            // { started, flight } while one is under way

  const last = FRAMES - 1;

  /** Shows the chameleon at its size of the moment, in its place on the table. */
  function wear(next) {
    size = next;
    looks.baby.style.display = size === 'baby' ? 'block' : 'none';
    looks.grown.style.display = size === 'baby' ? 'none' : 'block';
    if (!scene) return;
    const { table_chameleon: grown, table_chameleon_baby: baby } = scene.positions;
    const at = { baby, grown, half: halfway(baby, grown) }[size];
    const [left, top] = scene.inRoom(at.x, at.y);
    Object.assign(element.style, {
      left: `${left}px`, top: `${top}px`, width: `${at.w * scene.scale}px`, height: `${at.h * scene.scale}px`,
    });
  }

  function drawTongue(from, to, thickness) {
    tongue.style.display = to ? 'block' : 'none';
    if (!to) return;
    const [line, tip] = tongue.children;
    const set = (node, values) => Object.entries(values).forEach(([name, value]) => node.setAttribute(name, value));
    set(line, { x1: from[0], y1: from[1], x2: to[0], y2: to[1], 'stroke-width': thickness });
    set(tip, { cx: to[0], cy: to[1], r: thickness * 1.1 });
  }

  function frame(now) {
    if (!hunt) return;
    const { positions, scale, inRoom, width, height } = scene;
    const grown = positions.table_chameleon;
    const art = hunt.fromBaby ? positions.table_chameleon_baby : grown;
    const speed = cssNumber('--dragonfly-speed');
    const t = (now - hunt.started) / 1000 * speed;
    const mouth = inRoom(art.x + art.mouth[0], art.y + art.mouth[1]);
    const reach = grown.w * scale;   // the dragonfly is the same for a baby
    const facing = art.mouth[0] > art.w / 2 ? 1 : -1;
    // Up and in front of the nose, about a body length and a half away.
    const target = [
      Math.max(reach / 2, Math.min(width - reach / 2, mouth[0] + facing * reach * 0.8)),
      mouth[1] - reach * 1.25,
    ];
    if (!hunt.flight) {
      hunt.flight = zigzag({ side: facing, target: [target[0] / width, target[1] / height] });
    }

    const caught = FLIGHT + STRIKE;
    const eaten = caught + PULL;
    const growing = eaten + CHEW;
    const lowering = growing + (hunt.fromBaby ? cssTime('--grow-up-time') / 1000 * speed : 0);
    const done = lowering + LOWER;

    // Head: up as the dragonfly nears, a few chews, then back to sleep.
    if (t < lowering) show(smooth((t - FLIGHT + LIFT + 0.15) / LIFT) * last - (t > eaten && t < growing ? (Math.sin((t - eaten) * 15) > 0 ? 2 : 0) : 0));
    else show((1 - smooth((t - lowering) / LOWER)) * last);

    // The first meal: a growth spurt with the head still up.
    if (hunt.fromBaby && t >= growing) {
      const next = t >= lowering ? 'grown' : sizeAt((t - growing) / (lowering - growing));
      if (next !== size) wear(next);
    }

    // Dragonfly
    const place = t < FLIGHT ? hunt.flight(Math.max(0, t / FLIGHT)) : hunt.flight(1);
    let at = [place.x * width, place.y * height];
    if (t >= FLIGHT) at = target;
    if (t >= caught) {
      const back = clamp((t - caught) / PULL);
      at = [target[0] + (mouth[0] - target[0]) * back, target[1] + (mouth[1] - target[1]) * back];
    }
    const w = reach * DRAGONFLY;
    dragonfly.style.display = t < eaten ? 'block' : 'none';
    dragonfly.style.width = `${w}px`;
    dragonfly.style.height = `${w}px`;
    const shrink = t > caught ? 1 - 0.5 * clamp((t - caught) / PULL) : 1;
    dragonfly.style.transform = `translate(${at[0] - w / 2}px, ${at[1] - w / 2}px) rotate(${place.tilt}deg) scale(${place.facing * shrink}, ${shrink})`;

    // Tongue
    const thickness = Math.max(1.5, art.w * scale * 0.032);
    if (t >= FLIGHT && t < caught) {
      const out = (t - FLIGHT) / STRIKE;
      drawTongue(mouth, [mouth[0] + (target[0] - mouth[0]) * out, mouth[1] + (target[1] - mouth[1]) * out], thickness);
    } else drawTongue(mouth, t >= caught && t < eaten ? at : null, thickness);

    if (t < done) requestAnimationFrame(frame);
    else {
      hunt = null;
      show(0);
    }
  }

  element.addEventListener('click', () => {
    if (hunt) return;
    hunt = { started: performance.now(), flight: null, fromBaby: size === 'baby' };
    requestAnimationFrame(frame);
  });
  show(0);
  wear(size);

  return {
    layout(next) {
      scene = next;
      wear(size);
    },
  };
}
