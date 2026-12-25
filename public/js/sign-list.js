// The hanging signs. "section" opens a section in the room; its words are in
// index.html, under the same id. "page" goes to another address instead. "short" splits the words over two lines for phones.
export const MAIN_SIGN = 'Good Graces';

export const SIGNS = {
  left: [
    { id: 'who-is-grace', label: 'Who is Grace?', short: ['Who is', 'Grace?'], section: 'about-grace' },
    { id: 'what-is-tarot', label: 'What is Tarot?', short: ['What is', 'Tarot?'], section: 'about-tarot' },
  ],
  right: [
    { id: 'book-a-reading', label: 'Book a Reading', short: ['Book a', 'Reading'], section: 'booking' },
    { id: 'relics-and-charms', label: 'Relics and Charms', short: ['Relics and', 'Charms'] },
  ],
  // These fall from behind the last sign on the right when it is clicked.
  falling: [
    { id: 'talismans', label: 'Talismans', section: 'out-of-stock' },
    { id: 'incense', label: 'Incense', section: 'out-of-stock' },
    { id: 'candles', label: 'Candles', section: 'out-of-stock' },
  ],
};
