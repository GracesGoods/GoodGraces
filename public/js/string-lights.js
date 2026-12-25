import { paintGlow } from './glow.js';
import { cssNumber, cssText, cssTime } from './settings.js';

const GLOW_REACH = 5; // glow radius, in bulb radii

function drawBulb(color, radius) {
  const reach = radius * GLOW_REACH;
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = Math.ceil(reach * 2);
  const ink = sprite.getContext('2d');
  ink.translate(reach, reach);
  ink.globalAlpha = 0.65;
  paintGlow(ink, reach, color);
  ink.scale(0.8, 1.05);
  ink.fillStyle = color;
  ink.beginPath();
  ink.arc(0, 0, radius, 0, Math.PI * 2);
  ink.fill();
  const shine = ink.createRadialGradient(0, radius * 0.1, 0, 0, 0, radius);
  shine.addColorStop(0, 'rgba(255,255,255,.9)');
  shine.addColorStop(1, 'rgba(255,255,255,0)');
  ink.fillStyle = shine;
  ink.fill();
  return sprite;
}

/** Colored bulbs over the unlit ones in the picture. Redrawn only when they change color. */
export function createStringLights() {
  const canvas = document.getElementById('string-lights');
  const ink = canvas.getContext('2d');
  let bulbs = [];
  let boards = [];
  let sprites = [];
  let step = 0;
  let timer = 0;

  function draw() {
    ink.clearRect(0, 0, canvas.width, canvas.height);
    for (const { x, y, half, lean, order } of bulbs) {
      const sprite = sprites[(order + step) % sprites.length];
      const reach = half * GLOW_REACH;
      // Canvas turns clockwise, which swings a hanging tip left, so the lean is reversed.
      ink.setTransform(1, 0, 0, 1, x, y);
      ink.rotate(-lean * Math.PI / 180);
      ink.drawImage(sprite, -reach, -reach, reach * 2, reach * 2);
    }
    ink.setTransform(1, 0, 0, 1, 0, 0);
    // The signs hang in front of the string, so they hide any light behind them.
    for (const [x, y, w, h] of boards) ink.clearRect(x, y, w, h);
  }

  function layout({ positions, width, height, density, scale, inRoom, onBeam }) {
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    canvas.style.opacity = cssNumber('--string-light-brightness');

    boards = positions.links.map(({ x, y, w, h }) => (
      [...onBeam(x, y).map((n) => n * density), w * scale * density, h * scale * density]));
    bulbs = [];
    let largest = 1;
    for (const [group, list] of Object.entries(positions.bulbs)) {
      const toWindow = group === 'beam' ? onBeam : inRoom;
      list.forEach(([bx, by, bh, lean], order) => {
        const [x, y] = toWindow(bx, by).map((n) => n * density);
        const half = bh * scale * density;
        const reach = half * GLOW_REACH;
        if (x < -reach || x > canvas.width + reach) return;
        largest = Math.max(largest, half);
        bulbs.push({ x, y, half, lean, order });
      });
    }
    // Split on commas that are not inside rgb(...) or hsl(...).
    const colors = cssText('--string-light-colors').split(/,(?![^(]*\))/).map((color) => color.trim());
    sprites = colors.map((color) => drawBulb(color, largest));
    draw();
  }

  return {
    layout,
    start() {
      if (timer) return;
      timer = setInterval(() => {
        if (document.hidden) return;
        step += 1;
        draw();
      }, cssTime('--string-light-interval'));
    },
  };
}
