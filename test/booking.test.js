import test from 'node:test';
import assert from 'node:assert/strict';
import { dayName, dayOfMonth, hourName, hoursLeft, monthOf, moonShape, startOf } from '../public/js/booking-calendar.js';
import { salemDay } from '../public/js/salem-time.js';

const newYearsEve = Date.parse('2026-12-31T23:30:00-05:00'); // already January in London

test('the calendar shows the month it is in Salem', () => {
  const december = monthOf(newYearsEve);
  assert.equal(december.title, 'December 2026');
  assert.equal(december.days.length, 31);
  assert.equal(december.startsOn, 2); // a Tuesday
  assert.equal(december.days[30], salemDay(newYearsEve));
  const february = monthOf(newYearsEve, 2);
  assert.equal(february.title, 'February 2027');
  assert.equal(february.days.length, 28);
  assert.equal(dayOfMonth(february.days[27]), 28);
});

test('only hours still to come can be booked, in Salem time', () => {
  const day = salemDay(Date.parse('2026-07-04T12:00:00-04:00'));
  assert.equal(startOf(day, 19), Date.parse('2026-07-04T19:00:00-04:00'));
  assert.deepEqual(hoursLeft(day, [17, 18, 19], Date.parse('2026-07-04T18:00:00-04:00')), [19]);
  assert.deepEqual(hoursLeft(day - 1, [17], Date.parse('2026-07-04T18:00:00-04:00')), []);
  assert.equal(dayName(day), 'Saturday, July 4');
  assert.deepEqual([9, 12, 17].map(hourName), ['9 AM', '12 PM', '5 PM']);
});

test('the little moons are lit on the correct side', () => {
  const on = (date) => moonShape(salemDay(Date.parse(`${date}T12:00:00-05:00`)));
  // January 2027: first quarter on the 15th, full on the 22nd, last quarter on the 29th.
  assert.match(on('2027-01-11'), /^M0 -10A10 10 0 0 1 0 10A[\d.]+ 10 0 0 0 /); // waxing crescent
  assert.match(on('2027-01-19'), /^M0 -10A10 10 0 0 1 0 10A[\d.]+ 10 0 0 1 /); // waxing gibbous
  assert.match(on('2027-01-26'), /^M0 -10A10 10 0 0 0 0 10A[\d.]+ 10 0 0 0 /); // waning gibbous
  assert.match(on('2027-02-03'), /^M0 -10A10 10 0 0 0 0 10A[\d.]+ 10 0 0 1 /); // waning crescent
});
