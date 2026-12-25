import { paintFlame, paintGlow } from './glow.js';
import { cssText } from './settings.js';

const FLAME = 64;  // height of the painted flame, in pixels
const SIDE = 256;  // room around it for the glow

/** One picture of a flame and its glow, shared by every background candle. */
function flamePicture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SIDE;
  const ink = canvas.getContext('2d');
  ink.translate(SIDE / 2, SIDE / 2);
  ink.globalAlpha = 0.5;
  paintGlow(ink, SIDE / 2, cssText('--candle-glow-color'));
  ink.translate(0, FLAME / 2);
  paintFlame(ink, FLAME, { width: FLAME * 0.215, height: FLAME, sway: 0 });
  return canvas.toDataURL();
}

/** The candles around the room. They flicker with plain CSS, which costs almost nothing. */
export function createBackgroundCandles() {
  const root = document.getElementById('background-candles');
  const picture = `url(${flamePicture()})`;
  return {
    layout({ positions, scale, inRoom }) {
      const candles = positions.background_candles;
      while (root.children.length > candles.length) root.lastChild.remove();
      candles.forEach(([wickX, wickY, height], i) => {
        let flame = root.children[i];
        if (!flame) {
          flame = document.createElement('i');
          flame.style.backgroundImage = picture;
          // Different rhythms, so no two candles flicker together.
          flame.style.animationDuration = `${1.7 + (i * 0.37) % 1.1}s`;
          flame.style.animationDelay = `${-(i * 0.71) % 2}s`;
          root.appendChild(flame);
        }
        const size = (height * scale / FLAME) * SIDE;
        const [x, y] = inRoom(wickX, wickY);
        // The bottom of the painted flame is 5/8 of the way down the picture.
        Object.assign(flame.style, {
          left: `${x - size / 2}px`, top: `${y - size * 0.625}px`, width: `${size}px`, height: `${size}px`,
        });
      });
    },
  };
}
