// Decides what the greeting says. It touches nothing on the page, so the server
// can use this same file once sign-in and the visitor database exist.
import { moonPhaseName } from './moon-phase.js';
import { addSalemMonths, salemDay } from './salem-time.js';

const HOUR = 60 * 60 * 1000;

/**
 * visitor: {
 *   fullName,       "" when nobody has signed in
 *   nameIsReal,     the saved answer from the name check
 *   isReturning,    the record existed before this sign-in
 *   isNearSalem,    current location is within 10 miles of Salem
 *   appointments,   [{ bookedAt, scheduledFor }], times in milliseconds
 * }
 * Returns [first, middle, last]. Middle and last can be empty.
 */
export function buildGreeting(visitor, now) {
  let first = 'Welcome';
  let middle = '';
  let last = 'Grace has been waiting for you';
  const times = visitor.appointments.map((a) => a.scheduledFor).sort((a, b) => a - b);

  if (visitor.isReturning) first += ' back';

  const latestPast = times.filter((time) => time < now).pop();
  let isBackSoon = false;
  if (latestPast !== undefined) {
    last = 'Grace has a new fortune waiting for you';
    if (now < addSalemMonths(latestPast, 1)) {
      first = 'Glad to see you back so soon';
      isBackSoon = true;
    } else if (now > addSalemMonths(latestPast, 5)) {
      middle = "It's been a long time";
    }
  }

  const next = times.find((time) => time >= now - HOUR);
  if (next !== undefined) {
    const daysAway = salemDay(next) - salemDay(now);
    if (next <= now) [first, middle, last] = ['Grace is ready for you', '', ''];
    else if (daysAway === 0) last = 'Grace will be ready for you soon';
    else if (daysAway === 1) last = 'Grace will be ready for you tomorrow';
    else last = `Grace will see you on the night of the ${moonPhaseName(next)} moon`;
  } else if (visitor.isNearSalem && !isBackSoon) {
    // "Glad to see you back so soon to Salem" does not read, so it is left alone.
    first += ' to Salem';
  }

  const firstName = visitor.fullName.trim().split(/\s+/)[0];
  if (visitor.nameIsReal && firstName) first += `, ${firstName}`;
  return [first, middle, last];
}
