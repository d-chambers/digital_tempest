import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MAP_STYLES, generateMap, isPassable } from '../../src/campaign/mapgen.js';
import { content } from '../../src/data/index.js';
import { campaign } from '../../src/data/campaign.js';
import { createBattle, hexAt, reachable } from '../../src/sim/battle.js';

const limits = { ...campaign.maps, maxStep: content.rules.maxStep };

test('every map can be crossed, is fair to both edges and has what the mission needs', () => {
  for (const style of MAP_STYLES) for (const size of Object.values(campaign.sizes)) for (let seed = 1; seed <= 25; seed++) {
    const map = generateMap(content, { ...size, seed, style, ore: 14, sites: 4 }, campaign.maps);
    const label = `${style} ${size.columns}x${size.rows} seed ${seed}`;
    assert.equal(map.heights.length, size.rows, label);
    assert.ok(map.heights.every((row) => row.length === size.columns && /^[0-9]+$/.test(row)), label);
    assert.deepEqual(map.heights.map((row) => [...row].reverse().join('')).reverse(), map.heights, label);
    assert.deepEqual(map.terrain.map((row) => [...row].reverse().join('')).reverse(), map.terrain, label);
    assert.ok(isPassable(map.heights.map((row) => [...row].map(Number)), limits), label);
    assert.equal(map.ore.length, 14, label);
    assert.equal(new Set(map.ore.map(({ q, r }) => `${q},${r}`)).size, 14, label);
    assert.equal(map.sites.length, 4, label);
  }
});

test('maps are the same for the same seed, differ by seed and use the full range of heights', () => {
  const make = (seed, style) => generateMap(content, { ...campaign.sizes.large, seed, style }, campaign.maps);
  assert.deepEqual(make(4, 'crater'), make(4, 'crater'));
  assert.notDeepEqual(make(4, 'crater').heights, make(5, 'crater').heights);
  const digits = new Set(MAP_STYLES.flatMap((style) => [1, 2, 3, 4, 5, 6].flatMap((seed) => make(seed, style).heights.flatMap((row) => [...row]))));
  assert.ok(digits.has('9') && digits.size >= 9, [...digits].sort().join(''));
});

test('a wall across the map is refused', () => {
  const wall = Array.from({ length: 14 }, () => Array.from({ length: 18 }, (_, column) => (column === 9 ? 9 : 1)));
  assert.equal(isPassable(wall, limits), false);
});

test('a machine can really walk to every ore hex and site', () => {
  for (const style of MAP_STYLES) {
    const map = generateMap(content, { ...campaign.sizes.medium, seed: 9, style, ore: 14, sites: 3 }, campaign.maps);
    const battle = createBattle(content, { map, squads: [['drover'], ['drover']], seed: 1 });
    const places = [...reachable(content, battle, battle.units[0], Infinity).values()];
    for (const goal of [...map.ore, ...map.sites]) {
      assert.ok(hexAt(battle, goal));
      assert.ok(places.some((place) => place.q === goal.q && place.r === goal.r), style);
    }
  }
});
