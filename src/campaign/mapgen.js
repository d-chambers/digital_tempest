// Seeded battle maps: heights 0 to 9, rubble and ore. The ground is the same turned half a circle, so both edges get equal terms.
import { createRng, random, randomInt } from '../core/rng.js';
import { offsetToAxial } from '../sim/battle.js';
import { neighbour } from '../sim/hex.js';

/** Smooth noise from 0 to 1 over a grid of random points `cell` hexes apart. */
function noise(rng, columns, rows, cell) {
  const wide = Math.ceil(columns / cell) + 2;
  const points = Array.from({ length: wide * (Math.ceil(rows / cell) + 2) }, () => random(rng));
  const ease = (t) => t * t * (3 - 2 * t);
  return (x, y) => {
    const [i, j] = [Math.floor(x / cell), Math.floor(y / cell)];
    const [u, v] = [ease(x / cell - i), ease(y / cell - j)];
    const at = (a, b) => points[(j + b) * wide + i + a];
    return (at(0, 0) * (1 - u) + at(1, 0) * u) * (1 - v) + (at(0, 1) * (1 - u) + at(1, 1) * u) * v;
  };
}

/** Averaged noise bunches around the middle; this spreads it out again. */
const stretch = (n) => Math.max(0, Math.min(1, (n - 0.5) * 1.7 + 0.5));

// Each style turns a place (x and y from -1 to 1 around the middle) and rough noise into a height from 0 to 9.
const STYLES = {
  basin: (x, y, n) => 1 + 8 * Math.min(1, Math.hypot(x * 0.9, y)) ** 2 * n * 1.3,
  ridge: (x, y, n) => 1 + 7.5 * Math.exp(-(((x + y * 0.55) / 0.22) ** 2)) * (0.35 + n) + n * 1.5,
  crater: (x, y, n) => 1 + 7 * Math.exp(-(((Math.hypot(x, y) - 0.55) / 0.16) ** 2)) * (0.2 + n * 1.1) + n,
  terraces: (x, y, n) => Math.round((0.15 + n * 1.1) * 4) * 1.8,
  broken: (x, y, n) => 9 * n ** 1.7 + 0.5,
};
export const MAP_STYLES = Object.keys(STYLES);

/** Hexes that can be walked to from `start`, as a map from index to number of steps. */
function walk(heights, start, maxStep) {
  const rows = heights.length;
  const columns = heights[0].length;
  const steps = new Map([[start[1] * columns + start[0], 0]]);
  const queue = [start];
  for (const [column, row] of queue) {
    const from = offsetToAxial(column, row);
    for (let direction = 0; direction < 6; direction++) {
      const { q, r } = neighbour(from, direction);
      const to = q + (r - (r & 1)) / 2;
      if (r < 0 || r >= rows || to < 0 || to >= columns || steps.has(r * columns + to)) continue;
      if (Math.abs(heights[r][to] - heights[row][column]) > maxStep) continue;
      steps.set(r * columns + to, steps.get(row * columns + column) + 1);
      queue.push([to, r]);
    }
  }
  return steps;
}

/** True when every hex of both starting zones is joined by ground a machine can walk, without a long detour. */
export function isPassable(heights, { maxStep, startColumns, detour }) {
  const columns = heights[0].length;
  const steps = walk(heights, [0, 0], maxStep);
  let across = Infinity;
  for (let row = 0; row < heights.length; row++) {
    for (let i = 0; i < startColumns; i++) {
      if (!steps.has(row * columns + i) || !steps.has(row * columns + columns - 1 - i)) return false;
    }
  }
  const middle = walk(heights, [0, heights.length >> 1], maxStep);
  for (let row = 0; row < heights.length; row++) across = Math.min(across, middle.get(row * columns + columns - 1) ?? Infinity);
  return across <= columns * detour;
}

/**
 * A map as in src/data/index.js, plus two lists of hexes: `ore`, and `sites` worth visiting, spread out past the middle.
 * options: { seed, columns, rows (even), style, ore: number of ore hexes, sites: number wanted }; rules: the `maps` numbers of the campaign data.
 */
export function generateMap(content, options, rules) {
  const { columns, rows, style } = options;
  if (rows % 2) throw new Error('A map needs an even number of rows');
  const rng = createRng(options.seed);
  const large = noise(rng, columns, rows, 5);
  const small = noise(rng, columns, rows, 2);
  const limits = { maxStep: content.rules.maxStep, startColumns: rules.startColumns, detour: rules.detour };
  const mirror = (column, row) => [columns - 1 - column, rows - 1 - row];
  let field = Array.from({ length: rows }, (_, row) => Array.from({ length: columns }, (__, column) => {
    const height = STYLES[style]((column / (columns - 1)) * 2 - 1, (row / (rows - 1)) * 2 - 1, stretch(large(column, row) * 0.7 + small(column, row) * 0.3));
    // Level ground at both edges, rising into the country between them.
    const edge = Math.min(column, columns - 1 - column);
    return edge < rules.startColumns ? 1 : 1 + (height - 1) * Math.min(1, (edge - rules.startColumns + 1) / 3);
  }));
  const turn = (grid) => grid.map((line, row) => line.map((value, column) => (row < rows / 2 ? value : grid[rows - 1 - row][columns - 1 - column])));
  const whole = (grid) => grid.map((line) => line.map((value) => Math.max(0, Math.min(9, Math.round(value)))));
  field = turn(field);
  // Too broken to cross: wear it down a little and look again. Flat ground always passes, so this ends.
  while (!isPassable(whole(field), limits)) field = field.map((line) => line.map((value) => 1 + (value - 1) * 0.93));
  const heights = whole(field);

  const chars = content.terrain;
  const terrain = heights.map((line) => line.map(() => chars.plain.char));
  const put = (column, row, char) => {
    terrain[row][column] = char;
    const [c, r] = mirror(column, row);
    terrain[r][c] = char;
  };
  const inside = () => [randomInt(rng, rules.startColumns, columns - 1 - rules.startColumns), randomInt(rng, 0, rows / 2 - 1)];
  for (let i = 0; i < columns * rows * rules.rubble / 2; i++) put(...inside(), chars.rubble.char);
  const reach = walk(heights, [0, 0], limits.maxStep);
  const reached = ([column, row]) => reach.has(row * columns + column);
  const ore = [];
  if (options.ore) {
    // Ore lies in veins toward the middle.
    const taken = new Set();
    for (let tries = 0; ore.length < options.ore && tries < 4000; tries++) {
      const seed = inside();
      if (!reached(seed) || Math.min(seed[0], columns - 1 - seed[0]) < columns * rules.oreFrom) continue;
      const cluster = [seed, ...[0, 1, 2, 3, 4, 5].map((d) => {
        const { q, r } = neighbour(offsetToAxial(...seed), d);
        return [q + (r - (r & 1)) / 2, r];
      })];
      for (const [column, row] of cluster.slice(0, randomInt(rng, 2, 4))) {
        if (ore.length >= options.ore || row < 0 || row >= rows / 2 || !reached([column, row]) || taken.has(row * columns + column)) continue;
        taken.add(row * columns + column);
        ore.push(offsetToAxial(column, row), offsetToAxial(...mirror(column, row)));
      }
    }
  }
  const sites = [];
  for (let tries = 0; sites.length < (options.sites ?? 0) && tries < 4000; tries++) {
    const place = [randomInt(rng, Math.floor(columns * rules.sitesFrom), columns - 1 - rules.startColumns), randomInt(rng, 1, rows - 2)];
    const hex = offsetToAxial(...place);
    const apart = Math.max(3, Math.floor(rows * 0.45) - Math.floor(tries / 400));
    if (reached(place) && sites.every((other) => (Math.abs(other.q - hex.q) + Math.abs(other.r - hex.r) + Math.abs(other.q + other.r - hex.q - hex.r)) / 2 >= apart)) sites.push(hex);
  }
  return { id: `${style}-${options.seed}`, name: options.name ?? style, heights: heights.map((line) => line.join('')), terrain: terrain.map((line) => line.join('')), ore, sites };
}
