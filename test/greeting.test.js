import assert from 'node:assert/strict';
import test from 'node:test';
import { buildGreeting } from '../public/js/greeting.js';

const NOW = Date.parse('2026-12-24T20:00:00-05:00'); // 8 PM in Salem on Christmas Eve
const at = (text) => ({ bookedAt: 0, scheduledFor: Date.parse(text) });
const greet = (details, ...appointments) => buildGreeting({
  fullName: 'Rebecca Nurse', nameIsReal: true, isReturning: true, isNearSalem: false, appointments, ...details,
}, NOW);

const WAITING = 'Grace has been waiting for you';
const FORTUNE = 'Grace has a new fortune waiting for you';

test('not signed in', () => {
  assert.deepEqual(greet({ fullName: '', nameIsReal: false, isReturning: false }), ['Welcome', '', WAITING]);
});
test('first visit', () => {
  assert.deepEqual(greet({ isReturning: false }), ['Welcome, Rebecca', '', WAITING]);
});
test('first visit from Salem', () => {
  assert.deepEqual(greet({ isReturning: false, isNearSalem: true }), ['Welcome to Salem, Rebecca', '', WAITING]);
});
test('returning, never booked', () => {
  assert.deepEqual(greet({}), ['Welcome back, Rebecca', '', WAITING]);
  assert.deepEqual(greet({ isNearSalem: true }), ['Welcome back to Salem, Rebecca', '', WAITING]);
});
test('a name that is not real is left out', () => {
  assert.deepEqual(greet({ fullName: 'xXWitchyXx', nameIsReal: false }), ['Welcome back', '', WAITING]);
});
test('last reading under a month ago', () => {
  const soon = ['Glad to see you back so soon, Rebecca', '', FORTUNE];
  assert.deepEqual(greet({}, at('2026-11-24T20:01:00-05:00')), soon);
  assert.deepEqual(greet({ isNearSalem: true }, at('2026-12-10T12:00:00-05:00')), soon);
});
test('between one and five months, nothing special', () => {
  const plain = ['Welcome back, Rebecca', '', FORTUNE];
  assert.deepEqual(greet({}, at('2026-11-24T20:00:00-05:00')), plain);
  assert.deepEqual(greet({}, at('2026-07-24T20:00:00-04:00')), plain);
});
test('over five months ago', () => {
  assert.deepEqual(greet({ isNearSalem: true }, at('2026-07-24T19:59:00-04:00')),
    ['Welcome back to Salem, Rebecca', "It's been a long time", FORTUNE]);
});
test('the most recent past reading decides', () => {
  assert.equal(greet({}, at('2026-12-20T12:00:00-05:00'), at('2025-01-01T12:00:00-05:00'))[0],
    'Glad to see you back so soon, Rebecca');
});
test('appointment time, and up to an hour late', () => {
  const ready = ['Grace is ready for you, Rebecca', '', ''];
  assert.deepEqual(greet({}, at('2026-12-24T20:00:00-05:00')), ready);
  assert.deepEqual(greet({}, at('2026-12-24T19:00:00-05:00'), at('2026-01-01T12:00:00-05:00')), ready);
  assert.equal(greet({}, at('2026-12-24T18:59:00-05:00'))[2], FORTUNE);
});
test('today and tomorrow follow the date in Salem', () => {
  assert.equal(greet({}, at('2026-12-24T23:59:00-05:00'))[2], 'Grace will be ready for you soon');
  assert.equal(greet({}, at('2026-12-25T00:00:00-05:00'))[2], 'Grace will be ready for you tomorrow');
  assert.equal(greet({}, at('2026-12-25T23:59:00-05:00'))[2], 'Grace will be ready for you tomorrow');
});
test('later appointments name the moon and leave out Salem', () => {
  assert.deepEqual(greet({ isNearSalem: true }, at('2027-01-22T19:00:00-05:00')),
    ['Welcome back, Rebecca', '', 'Grace will see you on the night of the full moon']);
});
test('a past reading and an upcoming one combine', () => {
  assert.deepEqual(greet({}, at('2026-12-20T12:00:00-05:00'), at('2026-12-25T12:00:00-05:00')),
    ['Glad to see you back so soon, Rebecca', '', 'Grace will be ready for you tomorrow']);
});
