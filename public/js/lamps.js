const REACH = 2.6; // glow radius, compared with the glass globe

/** A soft, steady glow around each glass globe of the lamp. */
export function createLamps() {
  const root = document.getElementById('lamps');
  return {
    layout({ positions, scale, inRoom }) {
      const { lamps } = positions;
      while (root.children.length > lamps.length) root.lastChild.remove();
      while (root.children.length < lamps.length) root.appendChild(document.createElement('i'));
      lamps.forEach(([cx, cy, radius], i) => {
        const [x, y] = inRoom(cx, cy);
        const reach = radius * scale * REACH;
        Object.assign(root.children[i].style, {
          left: `${x - reach}px`, top: `${y - reach}px`, width: `${reach * 2}px`, height: `${reach * 2}px`,
        });
      });
    },
  };
}
