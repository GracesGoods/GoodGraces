// The baby chameleon's growth spurt: it jumps back and forth between sizes, each
// jump a hard cut, and stays longer at the bigger ones until it is fully grown.
const STEPS = ['baby', 'half', 'baby', 'half', 'baby', 'half', 'grown', 'half', 'grown', 'half', 'grown'];

/** The size to show at a moment of the growth spurt, from 0 to 1. */
export function sizeAt(progress) {
  const step = Math.floor(Math.max(0, progress) * STEPS.length);
  return STEPS[Math.min(STEPS.length - 1, step)];
}

/** Where the half-grown chameleon goes: midway between the two, standing on the same spot. */
export function halfway(baby, grown) {
  const middle = (a, b) => (a + b) / 2;
  const w = middle(baby.w, grown.w);
  const h = w * grown.h / grown.w;
  return {
    x: middle(baby.x + baby.w / 2, grown.x + grown.w / 2) - w / 2,
    y: middle(baby.y + baby.h, grown.y + grown.h) - h,
    w, h,
  };
}
