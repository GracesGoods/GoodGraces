import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { chooseView, fit } from '../public/js/fit.js';
import { layoutSigns } from '../public/js/sign-layout.js';

const { views } = JSON.parse(readFileSync(new URL('../public/art/layout.json', import.meta.url)));

test('the room covers every window shape, with signs, flame and table in place', () => {
  for (let width = 280; width <= 5200; width += 60) {
    for (let height = 280; height <= 2200; height += 40) {
      const view = chooseView(width, height);
      const { size, table, flame, beam_y: beam } = views[view];
      const { scale, left, roomTop, beamTop } = fit(view, views[view], width, height);
      const where = `${width}x${height}`;
      assert.ok(left <= 0.01 && left + size[0] * scale >= width - 0.01
        && roomTop <= 0.01 && roomTop + size[1] * scale >= height - 0.01, `${where} shows an edge`);
      assert.ok(Math.abs(beamTop + beam[0] * scale) < 0.01, `${where} shows a gap above the beam`);

      if (width / height > 3.6 || width / height < 0.45) continue; // stranger than any real screen
      const plan = layoutSigns({ view, width, height, scale, beamHeight: (beam[1] - beam[0]) * scale });
      const boards = [plan.main, ...plan.left, ...plan.right];
      boards.forEach((a, i) => {
        assert.ok(a.x >= 0 && a.x + a.w <= width && a.y >= 0, `${where} crops a sign`);
        boards.slice(i + 1).forEach((b) => assert.ok(
          a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, `${where} overlaps signs`));
      });
      const last = plan.right[1];
      const lowest = last.y + last.h + 3 * (plan.fallingSize[1] + plan.chain);
      const besideFlame = last.x > width / 2 + flame.w * scale * 3;
      assert.ok(besideFlame && lowest < height * 0.75, `${where} drops the signs too low`);
      const flameTop = roomTop + flame.y * scale;
      assert.ok(flameTop > plan.main.y + plan.main.h && roomTop + (table.y + table.h) * scale <= height + 0.01,
        `${where} hides the flame or crops the table`);
    }
  }
});

test('the signs are evenly spread and change size smoothly as the window is dragged', () => {
  const plan = (width, height) => {
    const view = chooseView(width, height);
    const { beam_y: beam } = views[view];
    const { scale } = fit(view, views[view], width, height);
    return layoutSigns({ view, width, height, scale, beamHeight: (beam[1] - beam[0]) * scale });
  };
  for (const height of [360, 500, 700, 900, 1200, 1440]) {
    let before = null;
    for (let width = 320; width <= 3840; width += 1) {
      const signs = plan(width, height);
      const across = signs.twoLines ? [signs.left[0], signs.main, signs.right[0]] : [...signs.left, signs.main, ...signs.right];
      const edges = [0, ...across.flatMap((b) => [b.x, b.x + b.w]), width];
      const gaps = edges.filter((_, i) => i % 2).map((x, i) => x - edges[i * 2]);
      const where = `${width}x${height}`;
      gaps.forEach((gap) => assert.ok(gap > 1 && Math.abs(gap - gaps[0]) < 0.01, `${where} gaps ${gaps}`));
      assert.ok(width < 600 || !signs.twoLines, `${where} chains the signs with room to spare`);
      if (before && before.twoLines === signs.twoLines) {
        assert.ok(Math.abs(signs.main.w - before.main.w) < 1 && signs.main.w >= before.main.w, `${where} jumps`);
      }
      before = signs;
    }
  }
});
