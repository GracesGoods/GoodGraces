// The page each hanging sign opens. A sign with no page yet is not a link.
// The names match the signs listed in art/layout.json.
const PAGES = {
  'who-is-grace': '',
  'what-is-tarot': '',
  'book-a-reading': '',
  merchandise: '',
  talismans: '',
  charms: '',
  amulets: '',
  candles: '',
};

const TOUCH_SIZE = 44; // comfortable to tap, in window pixels

/** Grows a small sign's clickable area toward TOUCH_SIZE without overlapping its neighbors. */
export function touchArea(sign, signs) {
  const overlaps = (a, aSize, b, bSize) => a < b + bSize && b < a + aSize;
  const grow = (start, size, crossStart, crossSize) => {
    let room = Math.max(0, (TOUCH_SIZE - sign[size]) / 2);
    for (const other of signs) {
      if (other === sign || !overlaps(sign[crossStart], sign[crossSize], other[crossStart], other[crossSize])) continue;
      const gap = Math.max(other[start] - sign[start] - sign[size], sign[start] - other[start] - other[size]);
      room = Math.min(room, Math.max(0, gap / 2));
    }
    return room;
  };
  const up = grow('y', 'h', 'x', 'w');
  const across = grow('x', 'w', 'y', 'h');
  return { x: sign.x - across, y: sign.y - up, w: sign.w + across * 2, h: sign.h + up * 2 };
}

/** Clickable areas over the signs painted in the beam picture. */
export function createLinks() {
  const nav = document.getElementById('links');
  const anchors = new Map();

  return {
    layout({ positions, scale, onBeam }) {
      const signs = positions.links.filter(({ id }) => PAGES[id]).map(({ id, label, x, y, w, h }) => {
        const [left, top] = onBeam(x, y);
        return { id, label, x: left, y: top, w: w * scale, h: h * scale };
      });
      for (const sign of signs) {
        if (!anchors.has(sign.id)) {
          const anchor = document.createElement('a');
          anchor.href = PAGES[sign.id];
          anchor.setAttribute('aria-label', sign.label);
          nav.appendChild(anchor);
          anchors.set(sign.id, anchor);
        }
        const { x, y, w, h } = touchArea(sign, signs);
        Object.assign(anchors.get(sign.id).style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
      }
    },
  };
}
