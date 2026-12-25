/** Measures a line through a list of [x, y] points, so things can move along it. */
export function createPath(points) {
  const lengths = [0];
  points.slice(1).forEach(([x, y], i) => lengths.push(lengths[i] + Math.hypot(x - points[i][0], y - points[i][1])));
  const length = lengths[lengths.length - 1];

  /** The position and slope, in radians, at a distance along the line. */
  function at(distance) {
    const d = Math.max(0, Math.min(length, distance));
    const i = Math.max(1, lengths.findIndex((l) => l >= d));
    const [[ax, ay], [bx, by]] = [points[i - 1], points[i]];
    const t = (d - lengths[i - 1]) / (lengths[i] - lengths[i - 1] || 1);
    return { x: ax + (bx - ax) * t, y: ay + (by - ay) * t, angle: Math.atan2(by - ay, bx - ax) };
  }

  /** The distance along the line that comes closest to a point. */
  function nearest([px, py]) {
    let best = 0;
    let closest = Infinity;
    for (let d = 0; d <= length; d += 1) {
      const { x, y } = at(d);
      const away = Math.hypot(x - px, y - py);
      if (away < closest) [best, closest] = [d, away];
    }
    return best;
  }

  return { length, at, nearest };
}
