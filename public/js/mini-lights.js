import { paintGlow } from './glow.js';
import { cssNumber, cssText } from './settings.js';

const REACH = 7;    // glow radius, in bulb radii
const SPRITE = 32;  // half the width of the painted glow, in pixels

/** A steady glow on every mini white light along the beam. */
export function createMiniLights() {
  const canvas = document.getElementById('mini-lights');
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = SPRITE * 2;
  const paint = sprite.getContext('2d');
  paint.translate(SPRITE, SPRITE);
  paintGlow(paint, SPRITE, cssText('--mini-light-color'));

  return {
    layout({ positions, width, density, scale, onBeam }) {
      const lights = positions.mini_lights.map(([x, y, r]) => [...onBeam(x, y), r * scale * REACH]);
      const top = Math.min(...lights.map(([, y, reach]) => y - reach));
      const bottom = Math.max(...lights.map(([, y, reach]) => y + reach));
      canvas.width = Math.round(width * density);
      canvas.height = Math.ceil((bottom - top) * density);
      Object.assign(canvas.style, {
        top: `${top}px`, width: `${width}px`, height: `${bottom - top}px`, opacity: cssNumber('--mini-light-brightness'),
      });
      const ink = canvas.getContext('2d');
      ink.scale(density, density);
      ink.globalCompositeOperation = 'lighter';
      for (const [x, y, reach] of lights) {
        if (x > -reach && x < width + reach) ink.drawImage(sprite, x - reach, y - top - reach, reach * 2, reach * 2);
      }
    },
  };
}
