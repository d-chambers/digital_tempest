import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { HABITS, playTurn } from '../../src/sim/ai.js';
import { createBattle, hitChance, issue, reachable, sight, sideFacing, spreadShields, stepsTo, strike, sum, unitById } from '../../src/sim/battle.js';
import { between, distance } from '../../src/sim/hex.js';

// A flat, open test ground so that only the rule under test matters.
const flat = {
  ...content,
  maps: { flat: { id: 'flat', heights: Array(9).fill('1'.repeat(16)), terrain: Array(9).fill('.'.repeat(16)) } },
};
const duel = (a = ['overburden_line'], b = ['overburden_line']) => createBattle(flat, { map: 'flat', squads: [a, b], seed: 3 });
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`);

/** Puts two frames face to face at a distance. */
function faceOff(gap, a, b) {
  const battle = duel(a, b);
  const [one, two] = battle.units;
  battle.round = 2;
  Object.assign(one, { q: 2, r: 4, facing: 0 });
  Object.assign(two, { q: 2 + gap, r: 4, facing: 3 });
  return { battle, one, two };
}

test('the map is the same for both sides', () => {
  const { heights, terrain } = content.maps.basin;
  for (const grid of [heights, terrain]) {
    grid.forEach((row, i) => {
      assert.equal(row.length, grid[0].length);
      assert.equal(row, [...grid[grid.length - 1 - i]].reverse().join(''), `row ${i}`);
    });
  }
});

test('a machine told to guard turns its shields toward the enemy when its turn ends, until they are set by hand', () => {
  const { battle, one, two } = faceOff(5);
  Object.assign(two, { q: -2, r: 4 }); // behind it
  issue(flat, battle, { type: 'guard', unit: one.id, on: true });
  assert.equal(one.shields.indexOf(Math.max(...one.shields)), 3);
  Object.assign(two, { q: 7, r: 4 });
  const total = sum(one.shields);
  issue(flat, battle, { type: 'endTurn' });
  assert.equal(one.shields.indexOf(Math.max(...one.shields)), 0);
  near(sum(one.shields), total);
  issue(flat, battle, { type: 'endTurn' });
  issue(flat, battle, { type: 'shields', unit: one.id, weights: [1, 1, 1, 1, 1, 1] });
  assert.equal(one.guarding, false);
});

test('a shield drawn toward a point is even in the middle, and takes its shape again each turn after being hit', () => {
  const { battle, one } = faceOff(5), aim = (focus) => issue(flat, battle, { type: 'shields', unit: one.id, focus });
  aim([0, -1]); // between two sides of a full shield: what they cannot hold is shared by all the others
  near(one.shields[4], one.shields[5]);
  one.shields.slice(0, 4).forEach((side) => near(side, one.shields[0]));
  one.shields = one.shields.map(() => sum(one.shields) / 12); // or the strongest sides would all be at the limit
  const total = sum(one.shields);
  aim([0, 0]);
  one.shields.forEach((side) => near(side, total / 6));
  aim([0.5, 0]);
  const [front, right, , back] = one.shields;
  assert.ok(front > right && right > back && back > 0);
  near(one.shields[1], one.shields[5]);
  near(sum(one.shields), total);
  aim([Math.cos(Math.PI / 3), Math.sin(Math.PI / 3)]);
  assert.equal(one.shields.indexOf(Math.max(...one.shields)), 1);
  aim([0, 0]);
  one.shields[0] = 0;
  issue(flat, battle, { type: 'endTurn' });
  issue(flat, battle, { type: 'endTurn' });
  assert.ok(one.shields[0] > 0);
  near(one.shields[0], one.shields[3]);
  issue(flat, battle, { type: 'guard', unit: one.id, on: true });
  assert.equal(one.focus, null);
});

test('unused reactor power charges the battery, then the reactor refills less upkeep', () => {
  const { battle, one } = faceOff(12);
  const type = content.chassis.overburden;
  one.battery = 10;
  one.reactor = 40;
  issue(flat, battle, { type: 'endTurn' });
  issue(flat, battle, { type: 'endTurn' });
  assert.equal(one.battery, 50);
  assert.equal(one.reactor, type.reactor - type.upkeep);
});

test('walking never uses the battery', () => {
  const { battle, one } = faceOff(12);
  one.reactor = 20;
  assert.deepEqual(issue(flat, battle, { type: 'step', unit: one.id, step: 'forward' }), { ok: false, reason: 'no_energy' });
  assert.equal(one.q, 2);
});

test('spreading shields keeps the total and the limit for one side', () => {
  const { one } = faceOff(12);
  const shields = spreadShields(flat, one, [1, 0, 0, 0, 0, 0]);
  const full = content.chassis.overburden.shield;
  near(sum(shields), full);
  near(shields[0], full / 3);
  assert.ok(shields.every((value) => value <= full / 3 + 1e-6));
});

test('a shield that holds stops ordinary damage, and one that breaks lets the same fraction through', () => {
  const { two } = faceOff(5);
  near(strike(flat, two, 'laser', 0, 200).structure, 0);
  near(strike(flat, two, 'laser', 0, 65).structure, 5.625); // half of 45 barely tops the plate, so the guaranteed quarter counts
  near(strike(flat, two, 'laser', 0, 0).structure, 23);
  near(strike(flat, two, 'fluxlance', 0, 300).structure, 36);
  near(strike(flat, two, 'fluxlance', 3, 300).structure, 47);
});

test('an opportunity shot happens once per moving enemy and never triggers another', () => {
  const { battle, one, two } = faceOff(6);
  for (let i = 0; i < 2; i++) issue(flat, battle, { type: 'step', unit: one.id, step: i ? 'left' : 'right' });
  const shots = battle.events.filter((event) => event.type === 'shot');
  assert.equal(shots.length, 1);
  assert.equal(shots[0].unit, two.id);
  assert.equal(shots[0].reaction, 'opportunity');
});

test('return fire answers an attack, and only with weapons that are allowed to', () => {
  for (const allowed of [true, false]) {
    const { battle, one, two } = faceOff(6);
    for (const slot of two.weapons) slot.react = allowed;
    issue(flat, battle, { type: 'fire', unit: one.id, weapon: 0, target: two.id });
    assert.equal(battle.events.filter((event) => event.reaction === 'return').length, allowed ? 1 : 0);
  }
});

test('a frame without energy cannot react with a laser', () => {
  const { battle, one, two } = faceOff(6);
  two.reactor = 0;
  two.battery = 10;
  issue(flat, battle, { type: 'fire', unit: one.id, weapon: 0, target: two.id });
  assert.equal(battle.events.find((event) => event.reaction === 'return').weapon, 'autocannon');
});

test('weapons fire to the front three sides only', () => {
  const { battle, one, two } = faceOff(4);
  const chances = [0, 1, 2, 3, 4, 5].map((facing) => hitChance(flat, battle, 'laser', { ...one, facing }, two) !== null);
  assert.deepEqual(chances, [true, true, false, false, false, true]);
  assert.equal(sideFacing(two, one), 0);
  assert.equal(sideFacing({ ...two, facing: 0 }, one), 3);
});

test('crouching stops movement and lowers hit chances both ways', () => {
  const { battle, one, two } = faceOff(4);
  const before = hitChance(flat, battle, 'laser', one, two);
  issue(flat, battle, { type: 'crouch', unit: one.id });
  assert.equal(issue(flat, battle, { type: 'step', unit: one.id, step: 'left' }).reason, 'crouched');
  near(hitChance(flat, battle, 'laser', one, two), before - 20);
  near(hitChance(flat, battle, 'laser', two, one), before - 15);
});

test('sight is the same in both directions and blocked by the hill in the middle', () => {
  const battle = createBattle(content, { map: 'basin', squads: [['overburden_line'], ['overburden_line']] });
  const hexes = Object.values(battle.hexes);
  let blocked = 0;
  let open = 0;
  for (let i = 0; i < hexes.length; i += 7) {
    for (let j = 0; j < hexes.length; j += 11) {
      const there = sight(content, battle, hexes[i], hexes[j]) > 0;
      assert.equal(there, sight(content, battle, hexes[j], hexes[i]) > 0);
      if (there) open += 1;
      else blocked += 1;
    }
  }
  assert.ok(blocked > 100);
  assert.ok(open > 100);
});

test('a line between two hexes is unbroken', () => {
  const a = { q: 0, r: 0 };
  const b = { q: 7, r: -3 };
  const line = [a, ...between(a, b), b];
  assert.equal(line.length, distance(a, b) + 1);
  for (let i = 1; i < line.length; i++) assert.equal(distance(line[i - 1], line[i]), 1);
});

test('the steps to a reachable place lead there at the stated cost', () => {
  const battle = createBattle(content, { map: 'basin', squads: [['courier_gun'], ['overburden_line']] });
  const unit = unitById(battle, 'a1');
  const places = [...reachable(content, battle, unit).values()];
  const goal = places.reduce((a, b) => (distance(b, unit) > distance(a, unit) ? b : a));
  const before = unit.reactor;
  for (const step of stepsTo(goal)) assert.ok(issue(content, battle, { type: 'step', unit: unit.id, step }).ok);
  assert.deepEqual([unit.q, unit.r, unit.facing], [goal.q, goal.r, goal.facing]);
  near(before - unit.reactor, goal.cost);
});

test('the same seed gives the same battle, and a saved battle carries on the same', () => {
  const play = (interrupt) => {
    let battle = createBattle(content, { map: 'basin', squads: [content.squads.caldian_line, content.squads.hive_brood], seed: 7 });
    for (let turn = 0; turn < 10 && battle.winner === null; turn++) {
      if (interrupt) battle = JSON.parse(JSON.stringify(battle));
      playTurn(content, battle, HABITS.judge);
    }
    return JSON.stringify(battle);
  };
  assert.equal(play(false), play(true));
});
