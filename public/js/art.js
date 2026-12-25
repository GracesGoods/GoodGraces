// The room pictures. To swap in new renders, replace the files in art/, copy in
// the layout.json exported with them, and update the names and sizes here.
//
// room   everything except the beam, with transparent window glass
// beam   the bare beam; the rest transparent
// candle a crop of the table lit only by the candle, on black
// wheel  the turning part of the horoscope wheel, square and centered on its hub
// symbols the same square with only the symbols, white, for the glow
// palm   only the lit tubes of the palm reader's neon sign
// shelfChameleon  walking frames side by side; layout.json says how many
// tableChameleon  10 frames side by side, from asleep to head up
// babyChameleon   the same 10 frames of it as a baby, before it eats a dragonfly
// shelfHat, tableHat, babyHat  the Santa hats alone, frame for frame like the chameleons
// candlelitHat  the sleeping baby chameleon's hat by candlelight, cropped like the candle picture
// tree, vines   outside the windows, behind and in front of the snow and rain
// fireFront     whatever stands in front of the flames in the fireplace
// dog    12 frames side by side, from asleep to a panting smile
// elf    the elf on the shelf, for December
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
    palm: 'art/palm-neon-wide.webp',
    shelfChameleon: 'art/shelf-chameleon-wide.webp',
    tableChameleon: 'art/table-chameleon-wide.webp',
    shelfHat: 'art/shelf-chameleon-hat-wide.webp',
    tableHat: 'art/table-chameleon-hat-wide.webp',
    babyChameleon: 'art/table-chameleon-baby-wide.webp',
    babyHat: 'art/table-chameleon-baby-hat-wide.webp',
    candlelitHat: 'art/candlelit-hat-wide.webp',
    tree: 'art/tree-wide.webp',
    vines: 'art/vines-wide.webp',
    fireFront: 'art/fire-front-wide.webp',
    dog: 'art/dog-wide.webp',
    elf: 'art/elf-wide.webp',
  },
  phone: {
    frame: { bottom: 1849, minWidth: 780 },
    room: { 858: 'art/room-phone-858.webp', 1716: 'art/room-phone-1716.webp' },
    beam: { 858: 'art/beam-phone-858.webp', 1716: 'art/beam-phone-1716.webp' },
    candle: 'art/candle-phone.webp',
    wheel: 'art/wheel-phone.webp',
    symbols: 'art/wheel-symbols-phone.webp',
    palm: 'art/palm-neon-phone.webp',
    shelfChameleon: 'art/shelf-chameleon-phone.webp',
    tableChameleon: 'art/table-chameleon-phone.webp',
    shelfHat: 'art/shelf-chameleon-hat-phone.webp',
    tableHat: 'art/table-chameleon-hat-phone.webp',
    babyChameleon: 'art/table-chameleon-baby-phone.webp',
    babyHat: 'art/table-chameleon-baby-hat-phone.webp',
    candlelitHat: 'art/candlelit-hat-phone.webp',
    tree: 'art/tree-phone.webp',
    vines: 'art/vines-phone.webp',
    fireFront: 'art/fire-front-phone.webp',
    dog: 'art/dog-phone.webp',
    elf: 'art/elf-phone.webp',
  },
};

// Windows whose width is less than this many times their height get the phone
// picture: phones and tablets held upright, and square windows.
export const PHONE_BELOW = 1.24;
