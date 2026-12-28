import { access } from 'node:fs/promises';
import test from 'node:test';
import { chassisFor } from '../../src/campaign/gear.js';
import { content } from '../../src/data/index.js';
import { story } from '../../src/data/story.js';

test('the menus have a picture of every machine', async () => {
  for (const faction of Object.keys(story.factions)) for (const { id } of chassisFor({ content }, faction)) await access(new URL(`../../assets/machines/${id}.webp`, import.meta.url));
});
