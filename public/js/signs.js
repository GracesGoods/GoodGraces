import { FallingSigns } from './falling-signs.js';
import { cssNumber, cssText } from './settings.js';
import { layoutSigns } from './sign-layout.js';
import { createSection } from './section.js';
import { MAIN_SIGN, SIGNS } from './sign-list.js';
import { grainTexture, chainTexture } from './sign-textures.js';

const place = (element, { x, y, w, h }) => Object.assign(element.style, {
  left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`,
});

function make(tag, className, parent) {
  const element = document.createElement(tag);
  element.className = className;
  parent.appendChild(element);
  return element;
}

/** Sets a board's words as large as fit. */
function letter(words, lines, w, h) {
  const key = lines.join('\n');
  if (words.dataset.lines !== key) {
    words.dataset.lines = key;
    words.textContent = '';
    lines.forEach((line) => { make('span', '', words).textContent = line; });
  }
  words.style.fontSize = '100px';
  const size = Math.min(w * 0.84 / words.offsetWidth, h * 0.8 / words.offsetHeight, h * 0.0052);
  words.style.fontSize = `${100 * size}px`;
}

/** Every sign on the beam: boards, lettering, chains, and the three that fall. */
export function createSigns({ showMain }) {
  const root = document.getElementById('signs');
  const chainImage = `url(${chainTexture(cssText('--chain-color'))})`;
  root.style.setProperty('--grain', `url(${grainTexture()})`);

  function createBoard(sign, parent, tag) {
    const element = make(tag || (sign.page ? 'a' : sign.section ? 'button' : 'div'), 'board', parent);
    if (sign.page) element.href = sign.page;
    if (sign.section) {
      const section = createSection(sign.section);
      element.type = 'button';
      element.addEventListener('click', () => section.open(element));
    }
    element.id = `sign-${sign.id}`;
    const chains = [make('i', 'chain', element), make('i', 'chain', element)];
    chains.forEach((chain) => { chain.style.backgroundImage = chainImage; });
    const wood = make('div', 'wood', element);
    // Slide the grain along so no two boards match.
    wood.style.backgroundPosition = `${sign.id.length * 37}px ${sign.id.length * 61}px`;
    const words = make('div', 'words', wood);
    return { sign, element, chains, wood, words };
  }

  const drop = make('div', 'drop', root);
  // Later elements are painted in front, and each board starts behind the one above.
  const falling = [...SIGNS.falling].reverse().map((sign) => createBoard(sign, drop)).reverse();
  const sides = { left: [], right: [] };
  for (const side of ['left', 'right']) {
    sides[side] = SIGNS[side].map((sign) => createBoard(sign, root, sign.id === 'relics-and-charms' ? 'button' : ''));
  }
  const opener = sides.right[1];
  const main = createBoard({ id: 'main' }, root);
  main.words.remove();
  const neon = make('h1', '', main.wood);
  neon.id = 'neon';
  neon.dataset.text = MAIN_SIGN;
  make('span', '', neon).textContent = MAIN_SIGN;
  main.element.hidden = !showMain;

  const physics = new FallingSigns(falling.length);
  let rod = 0;      // a falling board plus its chain, in pixels
  let frame = 0;
  let previous = 0;

  function draw() {
    falling.forEach(({ element, wood }, i) => {
      const board = physics.boards[i];
      element.style.visibility = board ? 'inherit' : 'hidden';
      if (!board) return;
      const above = physics.boards[i - 1] || { y: 0, z: 0 };
      const angle = physics.angle(i);
      element.style.transform = `translate3d(0, ${above.y * rod}px, ${above.z * rod}px) rotateX(${-angle}rad) rotateZ(${physics.tilt(i)}deg)`;
      // A face tipped toward the floor loses the light.
      wood.style.setProperty('--shade', Math.max(0, Math.sin(angle)) * 0.75);
    });
  }

  function tick(now) {
    physics.advance((now - previous) / 1000 * cssNumber('--sign-fall-speed'));
    previous = now;
    draw();
    frame = physics.still ? 0 : requestAnimationFrame(tick);
  }

  opener.element.type = 'button';
  opener.element.setAttribute('aria-expanded', 'false');
  opener.element.addEventListener('click', () => {
    physics.toggle();
    opener.element.setAttribute('aria-expanded', String(physics.open));
    if (!frame) {
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
  });

  function layout(scene) {
    const plan = layoutSigns(scene);
    root.style.setProperty('--k', plan.k);
    const hang = ({ chains }, w) => chains.forEach((chain, i) => Object.assign(chain.style, {
      height: `${plan.chain + 6 * plan.k}px`, top: `${-plan.chain - 3 * plan.k}px`,
      left: `${w * (i ? 0.86 : 0.14) - 3.5 * plan.k}px`, width: `${7 * plan.k}px`,
      backgroundSize: `100% ${11 * plan.k}px`,
    }));

    for (const side of ['left', 'right']) {
      sides[side].forEach((board, i) => {
        const spot = plan[side][i];
        place(board.element, spot);
        hang(board, spot.w);
        board.chains.forEach((chain) => { chain.hidden = !spot.chained; });
        letter(board.words, plan.twoLines ? board.sign.short : [board.sign.label], spot.w, spot.h);
      });
    }

    place(main.element, plan.main);
    main.chains.forEach((chain) => { chain.hidden = true; });
    neon.style.fontSize = '100px';
    neon.style.fontSize = `${100 * Math.min(plan.main.w * 0.8 / neon.offsetWidth, plan.main.h * 0.78 / neon.offsetHeight)}px`;

    const [w, h] = plan.fallingSize;
    const from = plan.right[1];
    const hinge = { x: from.x + (from.w - w) / 2, y: from.y + from.h - 2, w, h: 1 };
    rod = h + plan.chain;
    place(drop, hinge);
    drop.style.perspective = `${Math.max(scene.width * 0.8, scene.height * 1.2)}px`;
    drop.style.perspectiveOrigin = `${scene.width / 2 - hinge.x}px ${scene.height / 2 - hinge.y}px`;
    falling.forEach((board) => {
      place(board.element, { x: 0, y: 0, w, h: rod });
      board.wood.style.top = `${plan.chain}px`;
      hang(board, w);
      board.chains.forEach((chain) => { chain.style.top = `${-3 * plan.k}px`; });
      letter(board.words, [board.sign.label], w, h);
    });
    draw();
  }

  return { layout };
}
