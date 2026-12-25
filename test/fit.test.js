import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { chooseView, fit } from '../public/js/fit.js';

const { views } = JSON.parse(readFileSync(new URL('../public/art/layout.json', import.meta.url)));

test('the room covers every window shape, with the candle in view', () => {
  for (let width = 280; width <= 5200; width += 60) {
    for (let height = 280; height <= 2200; height += 40) {
      const view = chooseView(width, height);
      const { size, sign_board: sign, flame, beam_y: [beamEdge] } = views[view];
      const { scale, left, roomTop, beamTop } = fit(view, views[view], width, height);
      const where = `${width}x${height}`;
      const covers = left <= 0.01 && left + size[0] * scale >= width - 0.01
        && roomTop <= 0.01 && roomTop + size[1] * scale >= height - 0.01 && beamTop <= 0;
      assert.ok(covers, `${where} shows an edge`);
      assert.ok(roomTop + beamEdge * scale >= beamTop + beamEdge * scale - 0.01 || beamTop + beamEdge * scale < 0.01,
        `${where} shows wall above the beam`);
      if (width / height > 4 || width / height < 0.42) continue; // stranger than any real screen
      assert.ok(left + sign.x * scale >= 0 && beamTop + sign.y * scale >= -2, `${where} crops the sign`);
      const flameTop = roomTop + flame.y * scale;
      assert.ok(flameTop > height * 0.3 && flameTop < height, `${where} hides the flame`);
    }
  }
});
