// All date rules use Salem's clock. A "Salem clock" value here is the wall-clock
// date and time in Salem stored as if it were UTC, so ordinary UTC date
// functions can do the arithmetic without daylight saving getting in the way.

const FORMAT = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/New_York', hourCycle: 'h23',
  year: 'numeric', month: 'numeric', day: 'numeric',
  hour: 'numeric', minute: 'numeric', second: 'numeric',
});
const DAY = 24 * 60 * 60 * 1000;

export function toSalemClock(time) {
  const part = {};
  for (const { type, value } of FORMAT.formatToParts(time)) part[type] = Number(value);
  return Date.UTC(part.year, part.month - 1, part.day, part.hour, part.minute, part.second);
}

export function fromSalemClock(clock) {
  const guess = clock + (clock - toSalemClock(clock));
  return guess + (clock - toSalemClock(guess));
}

/** Counts days, so two times on the same Salem date give the same number. */
export const salemDay = (time) => Math.floor(toSalemClock(time) / DAY);

export const isDecember = (time) => new Date(toSalemClock(time)).getUTCMonth() === 11;

/** The moments a Salem date begins and ends. */
export function salemDayBounds(time) {
  const day = salemDay(time);
  return [fromSalemClock(day * DAY), fromSalemClock((day + 1) * DAY)];
}

/** The same Salem date and clock time some months later. Jan 31 + 1 is Feb 28 or 29. */
export function addSalemMonths(time, months) {
  const date = new Date(toSalemClock(time));
  const dayOfMonth = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + months);
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(dayOfMonth, lastDay));
  return fromSalemClock(date.getTime());
}
