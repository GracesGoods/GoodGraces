// The room pictures. To swap in new renders, replace the files in art/, copy in
// the layout.json exported with them, and update the names and sizes here.
//
// room   everything except the beam, with transparent window glass
// beam   the bare beam; the rest transparent
// candle a crop of the table lit only by the candle, on black
// wheel  the turning part of the horoscope wheel, square and centered on its hub
// symbols the same square with only the symbols, white, for the glow
//
// frame.bottom is the line, in full-size picture pixels, that meets the bottom of a
// typical window. frame.minWidth always stays in view.
export const ART = {
  wide: {
    frame: { bottom: 1292, minWidth: 1800 },
    room: { 2160: 'art/room-wide-2160.webp', 4320: 'art/room-wide-4320.webp' },
    beam: { 2160: 'art/beam-wide-2160.webp', 4320: 'art/beam-wide-4320.webp' },
    candle: 'art/candle-wide.webp',
    wheel: 'art/wheel-wide.webp',
    symbols: 'art/wheel-symbols-wide.webp',
  },
  phone: {
    frame: { bottom: 1849, minWidth: 780 },
    room: { 858: 'art/room-phone-858.webp', 1716: 'art/room-phone-1716.webp' },
    beam: { 858: 'art/beam-phone-858.webp', 1716: 'art/beam-phone-1716.webp' },
    candle: 'art/candle-phone.webp',
    wheel: 'art/wheel-phone.webp',
    symbols: 'art/wheel-symbols-phone.webp',
  },
};

// Windows whose width is less than this many times their height get the phone
// picture: phones and tablets held upright, and square windows.
export const PHONE_BELOW = 1.24;
