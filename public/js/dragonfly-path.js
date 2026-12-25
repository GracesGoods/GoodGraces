const LEGS = 7;               // darts from one side of the window to the chameleon
const HOVER = 0.18;           // share of each dart spent hanging still

/**
 * A dragonfly's way in from off screen: quick darts, up and down in turn, with a
 * short hover after each. Positions are shares of the window's width and height.
 * Returns a function of time, from 0 to 1.
 */
export function zigzag({ side, target: [tx, ty], random = Math.random }) {
  // It comes from the side the chameleon faces, crosses over, and doubles back.
  const start = side > 0 ? 1.12 : -0.12;
  const far = side > 0 ? 0.12 : 0.88;
  const points = [[start, 0.3 + random() * 0.15]];
  for (let i = 1; i < LEGS; i++) {
    const across = i <= 4 ? start + (far - start) * i / 4 : far + (tx - far) * (i - 4) / (LEGS - 4);
    const middle = 0.42;
    const swing = 0.1 + random() * 0.09;
    points.push([across + (random() - 0.5) * 0.05, middle + (i % 2 ? -swing : swing)]);
  }
  points.push([tx, ty]);

  return function at(time) {
    const along = Math.min(0.999999, Math.max(0, time)) * LEGS;
    const i = Math.floor(along);
    const [a, b] = [points[i], points[i + 1]];
    const t = Math.min(1, (along - i) / (1 - HOVER));
    const eased = t * t * (3 - 2 * t);
    const bob = Math.sin(time * 60) * 0.004;
    const end = time >= 1;
    const facing = b[0] >= a[0] ? 1 : -1;
    const speed = 4 * t * (1 - t);
    return {
      x: end ? tx : a[0] + (b[0] - a[0]) * eased,
      y: end ? ty : a[1] + (b[1] - a[1]) * eased + bob,
      facing,
      tilt: facing * Math.sign(b[1] - a[1]) * 24 * speed,
    };
  };
}
