// The hanging signs. "page" is the address a sign opens. A sign with no page yet
// does nothing when clicked. "section" opens an information section in the room
// instead; its words are in index.html, under the same id. "short" splits the words over two lines for phones.
export const MAIN_SIGN = 'Good Graces';

export const SIGNS = {
  left: [
    { id: 'who-is-grace', label: 'Who is Grace?', short: ['Who is', 'Grace?'], page: '' },
    { id: 'what-is-tarot', label: 'What is Tarot?', short: ['What is', 'Tarot?'], section: 'about-tarot' },
  ],
  right: [
    { id: 'book-a-reading', label: 'Book a Reading', short: ['Book a', 'Reading'], page: '' },
    { id: 'relics-and-charms', label: 'Relics and Charms', short: ['Relics and', 'Charms'] },
  ],
  // These fall from behind the last sign on the right when it is clicked.
  falling: [
    { id: 'talismans', label: 'Talismans', page: '' },
    { id: 'incense', label: 'Incense', page: '' },
    { id: 'candles', label: 'Candles', page: '' },
  ],
};
