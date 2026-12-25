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
