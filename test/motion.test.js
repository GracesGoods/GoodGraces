import assert from 'node:assert/strict';
import test from 'node:test';
import { FallingSigns } from '../public/js/falling-signs.js';
import { Wheel } from '../public/js/wheel-physics.js';

const run = (thing, seconds, each = () => {}) => {
  for (let t = 0; t < seconds; t += 1 / 60) { thing.advance(1 / 60); each(t); }
};

test('signs fall one after the other, swing past straight, and settle', () => {
  const signs = new FallingSigns(3, () => 0.7);
  signs.toggle();
  const arrived = [];
  let swing = 0;
  run(signs, 8, (t) => {
    if (arrived.length < signs.boards.length) arrived.push(t);
    swing = Math.min(swing, signs.angle(0));
  });
  assert.equal(arrived.length, 3);
  assert.ok(arrived[1] > 0.2 && arrived[2] - arrived[1] > 0.2, `out at ${arrived}`);
  assert.ok(swing < -0.15 && swing > -1.4, `swings ${swing}`);
  assert.ok(signs.still);
  signs.boards.forEach((b, i) => assert.ok(Math.abs(b.y - (i + 1)) < 0.02 && Math.abs(b.z) < 0.02));
});

test('signs roll back up, even when clicked halfway down', () => {
  for (const wait of [0.1, 0.7, 4]) {
    const signs = new FallingSigns(3);
    signs.toggle();
    run(signs, wait);
    signs.toggle();
    run(signs, 2);
    assert.equal(signs.boards.length, 0);
    assert.ok(signs.still);
    signs.toggle();
    run(signs, 8);
    assert.equal(signs.boards.length, 3);
  }
});

test('more taps spin the wheel faster and longer, and it stops on a symbol', () => {
  let before = { speed: 0, time: 0 };
  for (const taps of [1, 3, 6]) {
    const wheel = new Wheel(12);
    for (let i = 0; i < taps; i++) wheel.push();
    const { speed } = wheel;
    let time = 0;
    while (wheel.speed && time < 60) { wheel.advance(1 / 60); time += 1 / 60; }
    assert.ok(speed > before.speed && time > before.time && time < 25, `${taps} taps: ${time}s`);
    assert.equal(wheel.angle % 30, 0);
    before = { speed, time };
  }
});

test('the wheel knows which symbol is at the top', () => {
  const wheel = new Wheel(12);
  wheel.angle = 30;  // one notch clockwise brings up the symbol before it
  assert.equal(wheel.top, 11);
  wheel.angle = 750; // two turns and one notch
  assert.equal(wheel.top, 11);
  wheel.angle = 330;
  assert.equal(wheel.top, 1);
});
