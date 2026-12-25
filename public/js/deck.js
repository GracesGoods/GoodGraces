// Picks tarot cards. The same card never comes up twice in a row, even across visits.
const LAST_CARD = 'gg_last_card';

function readLast() {
  try { return localStorage.getItem(LAST_CARD); } catch { return null; }
}

export function createDeck(cards, { random = Math.random, last = readLast() } = {}) {
  let previous = last;
  return {
    draw() {
      const choices = cards.filter((card) => card.name !== previous);
      const card = choices[Math.floor(random() * choices.length)];
      previous = card.name;
      return card;
    },
  };
}

/** Called once the visitor has seen a card, so the next visit starts with another. */
export function rememberCard(card) {
  try { localStorage.setItem(LAST_CARD, card.name); } catch { /* only matters after a reload */ }
}
