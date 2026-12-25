import assert from 'node:assert/strict';
import test from 'node:test';
import { moonPhaseName } from '../public/js/moon-phase.js';
import { addSalemMonths, fromSalemClock, salemDayBounds, toSalemClock } from '../public/js/salem-time.js';

const HOUR = 3600000;
const iso = (time) => new Date(time).toISOString();

test('Salem clock in winter and summer', () => {
  assert.equal(iso(toSalemClock(Date.parse('2026-01-01T04:30:00Z'))), '2025-12-31T23:30:00.000Z');
  assert.equal(iso(toSalemClock(Date.parse('2026-07-01T04:30:00Z'))), '2026-07-01T00:30:00.000Z');
  for (const time of ['2026-01-15T12:00:00Z', '2026-03-08T12:00:00Z', '2026-11-01T12:00:00Z']) {
    assert.equal(iso(fromSalemClock(toSalemClock(Date.parse(time)))), iso(Date.parse(time)));
  }
});
test('days are 23 or 25 hours long when the clocks change', () => {
  const length = (text) => { const [a, b] = salemDayBounds(Date.parse(text)); return (b - a) / HOUR; };
  assert.equal(length('2026-03-08T12:00:00-04:00'), 23);
  assert.equal(length('2026-11-01T12:00:00-05:00'), 25);
  assert.equal(length('2026-12-25T12:00:00-05:00'), 24);
});
test('adding months keeps to the end of short months', () => {
  assert.equal(iso(addSalemMonths(Date.parse('2026-01-31T15:00:00-05:00'), 1)), '2026-02-28T20:00:00.000Z');
  assert.equal(iso(addSalemMonths(Date.parse('2026-08-31T15:00:00-04:00'), 6)), '2027-02-28T20:00:00.000Z');
});
test('moon phases on known dates', () => {
  const phase = (date) => moonPhaseName(Date.parse(`${date}T19:00:00-04:00`));
  assert.equal(phase('2024-04-08'), 'new');            // total solar eclipse
  assert.equal(phase('2025-03-14'), 'full');           // total lunar eclipse, 2:55 AM in Salem
  assert.equal(phase('2025-03-13'), 'waxing gibbous');
  assert.equal(phase('2026-08-12'), 'new');            // total solar eclipse
  assert.equal(phase('2026-08-15'), 'waxing crescent');
});
