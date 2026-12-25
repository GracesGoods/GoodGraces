import { noise } from './noise.js';

/** Wood grain as see-through light and dark streaks, to lay over any board color. */
export function grainTexture() {
  const w = 512, h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ink = canvas.getContext('2d');
  const image = ink.createImageData(w, h);
  const bend = noise(5, 5, 6);
  const streak = noise(29, 12, 130);
  const fine = noise(71, 40, 256);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const rings = Math.sin((y / 11 + bend(x / w * 5, y / h * 6) * 9) * Math.PI);
      const value = rings * 0.3 + (streak(x / w * 12, y / 2) - 0.5) * 0.9 + (fine(x / w * 40, y) - 0.5) * 0.5;
      const i = (y * w + x) * 4;
      const tone = value > 0 ? 255 : 0;
      image.data[i] = tone;
      image.data[i + 1] = tone * 0.8;
      image.data[i + 2] = tone * 0.55;
      image.data[i + 3] = Math.min(1, Math.abs(value)) * (value > 0 ? 46 : 150);
    }
  }
  ink.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** One repeat of a chain: a link seen face on, then one seen edge on. */
export function chainTexture(color) {
  const canvas = document.createElement('canvas');
  canvas.width = 28;
  canvas.height = 44;
  const ink = canvas.getContext('2d');
  const link = (width, style) => {
    ink.lineWidth = width;
    ink.strokeStyle = style;
    ink.beginPath();
    ink.ellipse(14, 13, 7.5, 11, 0, 0, Math.PI * 2);
    ink.stroke();
    for (const y of [22, 44, 0]) {
      ink.beginPath();
      ink.moveTo(14, y - (y ? 2 : 0));
      ink.lineTo(14, y + (y === 44 ? 0 : y ? 18 : 4));
      ink.stroke();
    }
  };
  link(6, '#0009');
  link(4.5, color);
  ink.translate(-1, -1);
  link(1.2, 'rgba(255,255,255,.35)');
  return canvas.toDataURL();
}
