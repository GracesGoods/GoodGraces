import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { chooseView, fit } from '../public/js/fit.js';
import { touchArea } from '../public/js/links.js';

const { views } = JSON.parse(readFileSync(new URL('../public/art/layout.json', import.meta.url)));

test('the room covers every window shape, with the candle in view', () => {
  for (let width = 280; width <= 5200; width += 60) {
    for (let height = 280; height <= 2200; height += 40) {
      const view = chooseView(width, height);
      const { size, sign_board: sign, links, table, flame, beam_y: [beamEdge] } = views[view];
      const { scale, left, roomTop, beamTop } = fit(view, views[view], width, height);
      const where = `${width}x${height}`;
      const covers = left <= 0.01 && left + size[0] * scale >= width - 0.01
        && roomTop <= 0.01 && roomTop + size[1] * scale >= height - 0.01 && beamTop <= 0;
      assert.ok(covers, `${where} shows an edge`);
      assert.ok(roomTop + beamEdge * scale >= beamTop + beamEdge * scale - 0.01 || beamTop + beamEdge * scale < 0.01,
        `${where} shows wall above the beam`);
      const shape = width / height;
      if (shape > 3.6 || shape < 0.45) continue; // stranger than any real screen
      for (const board of [sign, ...links]) {
        const x = left + board.x * scale;
        const y = beamTop + board.y * scale;
        assert.ok(x >= 0 && x + board.w * scale <= width && y >= -2, `${where} crops ${board.label || 'the main sign'}`);
      }
      const flameTop = roomTop + flame.y * scale;
      const lowestSign = Math.max(...links.map((link) => beamTop + (link.y + link.h) * scale));
      assert.ok(flameTop > lowestSign && roomTop + (table.y + table.h) * scale <= height + 0.01,
        `${where} hides the flame or crops the table`);
    }
  }
});

test('touch areas grow without overlapping', () => {
  for (const { links } of Object.values(views)) {
    const signs = links.map((link) => ({ x: link.x * 0.5, y: link.y * 0.5, w: link.w * 0.5, h: link.h * 0.5 }));
    const areas = signs.map((sign) => touchArea(sign, signs));
    areas.forEach((a, i) => {
      assert.ok(a.h >= signs[i].h && a.w >= signs[i].w);
      areas.slice(i + 1).forEach((b) => assert.ok(
        a.x + a.w <= b.x + 0.01 || b.x + b.w <= a.x + 0.01 || a.y + a.h <= b.y + 0.01 || b.y + b.h <= a.y + 0.01));
    });
  }
});
