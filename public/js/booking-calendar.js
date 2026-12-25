import { moonAngle } from './moon-phase.js';
import { fromSalemClock, salemDay } from './salem-time.js';

// Dates here are day numbers, as salemDay() counts them.
const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

/** The month that is `ahead` months after the one a moment falls in. */
export function monthOf(time, ahead = 0) {
  const today = new Date(salemDay(time) * DAY);
  const first = Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + ahead, 1);
  const next = Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + ahead + 1, 1);
  return {
    title: new Date(first).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' }),
    startsOn: new Date(first).getUTCDay(), // 0 is Sunday
    days: Array.from({ length: (next - first) / DAY }, (_, i) => first / DAY + i),
  };
}

export const startOf = (day, hour) => fromSalemClock(day * DAY + hour * HOUR);

/** The hours on a date that are still to come. */
export const hoursLeft = (day, hours, now) => hours.filter((hour) => startOf(day, hour) > now);

export const dayOfMonth = (day) => new Date(day * DAY).getUTCDate();

export const dayName = (day) => new Date(day * DAY)
  .toLocaleDateString('en-US', { timeZone: 'UTC', weekday: 'long', month: 'long', day: 'numeric' });

export const hourName = (hour) => `${hour % 12 || 12} ${hour < 12 ? 'AM' : 'PM'}`;

/** The outline of the lit part of the moon on a date's evening, for a circle of radius 10 around 0,0. */
export function moonShape(day) {
  const angle = moonAngle(startOf(day, 21));
  const waxing = angle < 180;
  const across = Math.cos(angle * Math.PI / 180) * 10; // where the shadow's edge crosses the middle
  const limb = waxing ? 1 : 0;
  const edge = across > 0 ? 1 - limb : limb;
  return `M0 -10A10 10 0 0 ${limb} 0 10A${Math.abs(across).toFixed(2)} 10 0 0 ${edge} 0 -10Z`;
}
