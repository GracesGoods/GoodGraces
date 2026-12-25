import { salemDayBounds } from './salem-time.js';

const sin = (degrees) => Math.sin(degrees * Math.PI / 180);

/**
 * How far the moon is around its cycle, in degrees: 0 new, 90 first quarter,
 * 180 full, 270 last quarter. Uses the largest terms of the standard formulas in
 * Jean Meeus, "Astronomical Algorithms", chapters 25 and 47.
 */
export function moonAngle(time) {
  const T = (time / 86400000 + 2440587.5 - 2451545) / 36525;
  const D = 297.8501921 + 445267.1114034 * T; // average moon-sun angle
  const S = 357.5291092 + 35999.0502909 * T;  // sun's place in its orbit
  const M = 134.9633964 + 477198.8675055 * T; // moon's place in its orbit
  const F = 93.2720950 + 483202.0175233 * T;  // moon's distance from its node
  const moon = 6.288774 * sin(M) + 1.274027 * sin(2 * D - M) + 0.658314 * sin(2 * D)
    + 0.213618 * sin(2 * M) - 0.185116 * sin(S) - 0.114332 * sin(2 * F)
    + 0.058793 * sin(2 * D - 2 * M) + 0.057066 * sin(2 * D - S - M) + 0.053322 * sin(2 * D + M)
    + 0.045758 * sin(2 * D - S) - 0.040923 * sin(S - M) - 0.034720 * sin(D)
    - 0.030383 * sin(S + M) + 0.015327 * sin(2 * D - 2 * F) - 0.012528 * sin(M + 2 * F)
    + 0.010980 * sin(M - 2 * F) + 0.010675 * sin(4 * D - M) + 0.010034 * sin(3 * M);
  const sun = 1.914602 * sin(S) + 0.019993 * sin(2 * S);
  return (((D + moon - sun) % 360) + 360) % 360;
}

const EXACT = ['new', 'first quarter', 'full', 'last quarter'];
const BETWEEN = ['waxing crescent', 'waxing gibbous', 'waning gibbous', 'waning crescent'];

/** The phase on a Salem date. A date is "full" when the full moon falls on it. */
export function moonPhaseName(time) {
  const [start, end] = salemDayBounds(time);
  const from = moonAngle(start);
  const quarter = Math.floor(from / 90);
  const moved = (moonAngle(end) - from + 360) % 360;
  return from + moved >= (quarter + 1) * 90 ? EXACT[(quarter + 1) % 4] : BETWEEN[quarter];
}
