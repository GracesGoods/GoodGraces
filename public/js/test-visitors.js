// Made-up visitors for trying each greeting: ?visitor=today&alwaysPlayIntro=1
import { addSalemMonths } from './salem-time.js';

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

export function testVisitors(now) {
  const visitor = (details = {}, ...times) => ({
    fullName: 'Rebecca Nurse',
    nameIsReal: true,
    isReturning: true,
    isNearSalem: false,
    appointments: times.map((scheduledFor) => ({ bookedAt: scheduledFor - 7 * DAY, scheduledFor })),
    ...details,
  });
  return {
    none: visitor({ fullName: '', nameIsReal: false, isReturning: false }),
    new: visitor({ isReturning: false }),
    newInSalem: visitor({ isReturning: false, isNearSalem: true }),
    returning: visitor(),
    returningInSalem: visitor({ isNearSalem: true }),
    nickname: visitor({ fullName: 'xXWitchyXx', nameIsReal: false }),
    recent: visitor({}, now - 10 * DAY),
    threeMonths: visitor({}, addSalemMonths(now, -3)),
    longAgo: visitor({}, addSalemMonths(now, -7)),
    ready: visitor({}, now - 20 * MINUTE),
    today: visitor({}, now + MINUTE),
    tomorrow: visitor({}, now + DAY),
    later: visitor({}, now + 9 * DAY),
  };
}
