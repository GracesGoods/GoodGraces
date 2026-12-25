import test from 'node:test';
import assert from 'node:assert/strict';
import { halfway, sizeAt } from '../public/js/growing-up.js';

test('the chameleon starts as a baby, flickers between sizes and ends grown', () => {
  const seen = Array.from({ length: 111 }, (_, i) => sizeAt(i / 110));
  assert.equal(seen[0], 'baby');
  assert.equal(seen.at(-1), 'grown');
  assert.equal(sizeAt(5), 'grown');
  assert.ok(seen.lastIndexOf('baby') < seen.indexOf('grown'), 'never shrinks all the way back');
  assert.ok(seen.filter((size, i) => i && size !== seen[i - 1]).length >= 8);
});

test('the half-grown chameleon stands on the same spot', () => {
  const half = halfway({ x: 40, y: 60, w: 60, h: 40 }, { x: 20, y: 20, w: 100, h: 80 });
  assert.deepEqual(half, { x: 30, y: 36, w: 80, h: 64 });
});
