// The room pictures. To swap in new renders, replace the files in art/, copy in
// the layout.json exported with them, and update the names and sizes here.
//
// All measurements are pixels in the full-size render.
// room   everything except the beam, with transparent window glass
// beam   beam, sign board, light strings and climbing chameleon; the rest transparent
// candle a crop of the table lit only by the candle, on black
//
// frame.top and frame.bottom are the lines that meet the top and bottom of a
// typical window. The window never shows less width than frame.minWidth unless
// it is narrower than the picture allows.
export const ART = {
  wide: {
    frame: { top: 131, bottom: 1292, minWidth: 930 },
    room: { 2160: 'art/room-wide-2160.webp', 4320: 'art/room-wide-4320.webp' },
    beam: { 2160: 'art/beam-wide-2160.webp', 4320: 'art/beam-wide-4320.webp' },
    candle: { src: 'art/candle-wide.webp', x: 1860, y: 870, w: 600, h: 400 },
  },
  phone: {
    frame: { top: 0, bottom: 1688, minWidth: 780 },
    room: { 780: 'art/room-phone-780.webp' },
    beam: { 780: 'art/beam-phone-780.webp' },
    candle: { src: 'art/candle-phone.webp', x: 0, y: 980, w: 780, h: 560 },
  },
};

// Windows narrower than this share of their height get the phone render.
export const PHONE_BELOW = 0.65;
