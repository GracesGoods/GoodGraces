// The room pictures. To swap in new renders, replace the files in art/, copy in
// the layout.json exported with them, and update the names and sizes here.
//
// room   everything except the beam, with transparent window glass
// beam   beam, sign boards, light strings and climbing chameleon; the rest transparent
// candle a crop of the table lit only by the candle, on black
//
// frame.top and frame.bottom are the lines, in full-size picture pixels, that
// meet the top and bottom of a typical window. frame.minWidth always stays in view.
export const ART = {
  wide: {
    frame: { top: 131, bottom: 1292, minWidth: 1800 },
    room: { 2160: 'art/room-wide-2160.webp', 4320: 'art/room-wide-4320.webp' },
    beam: { 2160: 'art/beam-wide-2160.webp', 4320: 'art/beam-wide-4320.webp' },
    candle: 'art/candle-wide.webp',
  },
  phone: {
    frame: { top: 161, bottom: 1849, minWidth: 780 },
    room: { 858: 'art/room-phone-858.webp', 1716: 'art/room-phone-1716.webp' },
    beam: { 858: 'art/beam-phone-858.webp', 1716: 'art/beam-phone-1716.webp' },
    candle: 'art/candle-phone.webp',
  },
};

// Windows whose width is less than this many times their height get the phone
// picture: phones and tablets held upright, and square windows.
export const PHONE_BELOW = 1.24;
