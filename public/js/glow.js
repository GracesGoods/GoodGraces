/**
 * Paints a soft round glow centered on 0, 0. The color is filled solid and then
 * faded with a mask, so any CSS color works. Paint it before anything else.
 */
export function paintGlow(ink, reach, color) {
  ink.fillStyle = color;
  ink.fillRect(-reach, -reach, reach * 2, reach * 2);
  const fade = ink.createRadialGradient(0, 0, 0, 0, 0, reach);
  for (let i = 0; i <= 10; i++) fade.addColorStop(i / 10, `rgba(0,0,0,${(1 - i / 10) ** 2.4})`);
  ink.globalAlpha = 1;
  ink.globalCompositeOperation = 'destination-in';
  ink.fillStyle = fade;
  ink.fillRect(-reach, -reach, reach * 2, reach * 2);
  ink.globalCompositeOperation = 'source-over';
}

function teardrop(ink, width, height, sway, lift = 0) {
  const base = -lift;
  ink.beginPath();
  ink.moveTo(0, base);
  ink.bezierCurveTo(-width * 1.25, base - height * 0.08, -width * 0.95 + sway * 0.3, base - height * 0.5, sway, base - height);
  ink.bezierCurveTo(width * 0.95 + sway * 0.3, base - height * 0.5, width * 1.25, base - height * 0.08, 0, base);
  ink.closePath();
}

/** Paints a candle flame standing on 0, 0. Size is its usual height and sets the softness. */
export function paintFlame(ink, size, { width, height, sway }) {
  const outer = ink.createLinearGradient(0, 0, 0, -height);
  outer.addColorStop(0, 'rgba(70,110,255,.55)');
  outer.addColorStop(0.16, 'rgba(255,120,30,.75)');
  outer.addColorStop(0.55, 'rgba(255,170,50,.95)');
  outer.addColorStop(1, 'rgba(255,110,20,.35)');
  ink.shadowColor = 'rgba(255,130,30,.9)';
  ink.shadowBlur = size * 0.16;
  ink.fillStyle = outer;
  teardrop(ink, width, height, sway);
  ink.fill();

  const inner = ink.createLinearGradient(0, -height * 0.08, 0, -height * 0.85);
  inner.addColorStop(0, 'rgba(255,190,90,0)');
  inner.addColorStop(0.25, 'rgba(255,232,150,.95)');
  inner.addColorStop(0.65, 'rgba(255,250,225,1)');
  inner.addColorStop(1, 'rgba(255,225,130,.5)');
  ink.shadowColor = 'rgba(255,220,130,.8)';
  ink.shadowBlur = size * 0.08;
  ink.fillStyle = inner;
  teardrop(ink, width * 0.62, height * 0.76, sway * 0.7, height * 0.07);
  ink.fill();
}
