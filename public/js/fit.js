import { ART, PHONE_BELOW } from './art.js';

const TABLE_MARGIN = 12; // floor kept below the table legs, in picture pixels

export const chooseView = (width, height) => (width / height < PHONE_BELOW ? 'phone' : 'wide');

/**
 * Where the pictures go in a window. Nothing is ever stretched: the picture is
 * scaled evenly and the window shows more or less of it.
 *
 * The beam is flush with the top of the window, and the room, with its table, is
 * pinned to the bottom. In a tall window they move apart and more wall shows.
 *
 * Returns the scale, and the window position of each picture's top left corner.
 */
export function fit(view, { size, table, beam_y: [beamEdge] }, width, height) {
  const [artWidth, artHeight] = size;
  const { bottom, minWidth } = ART[view].frame;
  let scale = Math.min(height / (bottom - beamEdge), width / minWidth);
  scale = Math.max(scale, width / artWidth, height / artHeight);

  const seen = height / scale; // how much of the picture's height fits
  // The picture line that meets the bottom of the window. A tall window runs out
  // of wall and shows more floor. A short one trims bare floor before anything else.
  let floor = Math.max(bottom, seen);
  if (seen < bottom - beamEdge) floor = Math.max(table.y + table.h + TABLE_MARGIN, beamEdge + seen);
  return {
    scale,
    left: (width - artWidth * scale) / 2,
    roomTop: height - floor * scale,
    beamTop: -beamEdge * scale,
  };
}
