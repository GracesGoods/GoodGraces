/** Repeatable random numbers from 0 to 1. */
export function seeded(seed) {
  let n = seed;
  return () => {
    n = (n * 16807) % 2147483647;
    return n / 2147483647;
  };
}

/** Soft noise from 0 to 1 that repeats every `period` steps sideways. */
export function noise(seed, period, rows) {
  const random = seeded(seed);
  const grid = Array.from({ length: (rows + 2) * period }, random);
  const ease = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const x0 = Math.floor(x), y0 = Math.floor(y);
    const fx = ease(x - x0), fy = ease(y - y0);
    const at = (i, j) => grid[j * period + (i % period)];
    return (at(x0, y0) * (1 - fx) + at(x0 + 1, y0) * fx) * (1 - fy)
      + (at(x0, y0 + 1) * (1 - fx) + at(x0 + 1, y0 + 1) * fx) * fy;
  };
}
