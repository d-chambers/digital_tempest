import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import test from 'node:test';
import { chassisFor } from '../../src/campaign/gear.js';
import { content } from '../../src/data/index.js';
import { story } from '../../src/data/story.js';
import { LOOKS } from '../../src/ui/campaign/parts.js';

const has = (file) => access(new URL(`../../assets/${file}.webp`, import.meta.url));

test('the menus have a picture of every machine and every pilot', async () => {
  for (const faction of Object.keys(story.factions)) {
    for (const { id } of chassisFor({ content }, faction)) await has(`machines/${id}`);
    for (let look = 0; look < LOOKS; look++) await has(`portraits/${faction}-${look}`);
  }
  for (const id of Object.keys(story.named)) await has(`portraits/${id}`);
  assert.ok(LOOKS >= 8, 'enough different faces for a squad and those for hire');
});
