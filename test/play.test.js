import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { createDeck } from '../public/js/deck.js';
import { wakeUp } from '../public/js/dog.js';
import { zigzag } from '../public/js/dragonfly-path.js';
import { createPath } from '../public/js/path.js';

const site = (file) => new URL(`../public/${file}`, import.meta.url);
const cards = JSON.parse(readFileSync(site('data/tarot-cards.json')));

test('the deck is the full 78, each with a picture and a meaning', () => {
  assert.equal(new Set(cards.map((card) => card.name)).size, 78);
  assert.equal(new Set(cards.map((card) => card.picture)).size, 78);
  for (const suit of ['Wands', 'Cups', 'Swords', 'Pentacles']) {
    assert.equal(cards.filter((card) => card.name.endsWith(` of ${suit}`)).length, 14);
  }
  for (const card of cards) {
    assert.ok(existsSync(site(card.picture)), card.picture);
    assert.ok(card.meaning.length > 80 && card.keywords, card.name);
  }
});

test('the same card never comes up twice in a row, and every card can', () => {
  const deck = createDeck(cards, { last: 'Death' });
  const seen = new Set();
  let previous = 'Death';
  for (let i = 0; i < 5000; i++) {
    const { name } = deck.draw();
    assert.notEqual(name, previous);
    seen.add(name);
    previous = name;
  }
  assert.equal(seen.size, 78);
});

test('the dragonfly starts off screen, stays in view, and ends at the chameleon', () => {
  for (const side of [1, -1]) {
    const at = zigzag({ side, target: [0.55, 0.6] });
    assert.ok(side > 0 ? at(0).x > 1.05 : at(0).x < -0.05);
    let turns = 0;
    let up = null;
    for (let t = 0.17; t < 1; t += 0.005) {
      const { x, y, tilt, facing } = at(t);
      assert.ok(x > 0 && x < 1 && y > 0.15 && y < 0.8, `${x}, ${y} at ${t}`);
      const rising = tilt * facing < 0;
      if (Math.abs(tilt) > 5 && rising !== up) { turns += 1; up = rising; }
    }
    assert.ok(turns >= 5, `${turns} turns`);
    assert.deepEqual([at(1).x, at(1).y], [0.55, 0.6]);
  }
});

test('a path measures distance, slope and the closest point', () => {
  const path = createPath([[0, 0], [30, 0], [30, 40]]);
  assert.equal(path.length, 70);
  assert.deepEqual([path.at(50).x, path.at(50).y], [30, 20]);
  assert.equal(path.at(60).angle, Math.PI / 2);
  assert.equal(path.nearest([33, 10]), 40);
});

test('the dog wakes, smiles and goes back to sleep without skipping a frame', () => {
  const layout = JSON.parse(readFileSync(site('art/layout.json')));
  Object.values(layout.views).forEach(({ dog }) => checkWakeUp(wakeUp(dog)));
});

function checkWakeUp(frames) {
  assert.equal(frames[0], 0);
  assert.equal(frames[frames.length - 1], 0);
  assert.equal(Math.max(...frames), 11);
  frames.slice(1).forEach((frame, i) => assert.ok(Math.abs(frame - frames[i]) <= 1));
}
