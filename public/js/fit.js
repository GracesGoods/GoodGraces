import { ART, PHONE_BELOW } from './art.js';

export const chooseView = (width, height) => (width / height < PHONE_BELOW ? 'phone' : 'wide');

/**
 * Where the pictures go in a window. Nothing is ever stretched: the picture is
 * scaled evenly and the window shows more or less of it.
 *
 * The beam is pinned to the top and the room, with its table, to the bottom. In
 * a tall window they move apart and more wall shows between them.
 *
 * Returns the scale, and the window position of each picture's top left corner.
 */
export function fit(view, { size, beam_y: [beamEdge] }, width, height) {
  const [artWidth, artHeight] = size;
  const { top, bottom, minWidth } = ART[view].frame;
  let scale = Math.min(height / (bottom - top), width / minWidth);
  scale = Math.max(scale, width / artWidth, height / artHeight);

  const wallAbove = height / scale - bottom;        // wall needed above the picture
  const lift = Math.max(0, wallAbove);              // so show more floor instead
  const roomTop = height - (bottom + lift) * scale;
  // In a short window the wall slides up behind the beam. The beam goes with it
  // until it touches the top, so no wall shows above it.
  const beamTop = Math.max(-beamEdge * scale, Math.min(-top * scale, roomTop));
  return { scale, left: (width - artWidth * scale) / 2, roomTop, beamTop };
}
