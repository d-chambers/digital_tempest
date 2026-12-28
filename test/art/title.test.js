import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { BOX, OUTLINES, SCARS } from '../../src/art/title/name.js';
import { LAYERS } from '../../src/art/title/stage.js';

test('every picture the title page loads is there', async () => {
  for (const name of [...LAYERS, 'cover', 'name']) await access(new URL(`../../assets/title/${name}.webp`, import.meta.url));
});

test('the name fits its box, with nothing at the edge, where the pictures of it meet', () => {
  for (const [x, y] of [...OUTLINES, ...SCARS].flat()) assert.ok(x > 1 && x < BOX[0] - 1 && y > 1 && y < BOX[1] - 0.9, `${x}, ${y}`);
});
