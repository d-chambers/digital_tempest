import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { HABITS, playTurn } from '../../src/sim/ai.js';
import { answerCost, createBattle, hexAt, hitChance, issue, linked, shotCost, sideSees, statsOf, stepCost, strike } from '../../src/sim/battle.js';

const heights = Array(9).fill('1'.repeat(16));
const map = { id: 'flat', heights, terrain: Array(9).fill('.'.repeat(16)) };

function scene(mine, theirs, options = {}) {
  const battle = createBattle(content, { map, squads: [mine.map((u) => u[0]), theirs.map((u) => u[0])], seed: 5, ...options });
  battle.round = 2;
  [...mine, ...theirs].forEach(([, q, r, facing], i) => Object.assign(battle.units[i], { q, r, facing }));
  battle.events.length = 0;
  return { battle, units: battle.units, order: (command) => issue(content, battle, command) };
}
const bare = (chassis, more) => ({ chassis, weapons: content.loadouts[chassis]?.weapons ?? [], ...more });
const passBoth = (order) => { order({ type: 'endTurn' }); order({ type: 'endTurn' }); };
/** Makes sure of a hit: tries until one lands. */
function hitWith(order, unit, weapon, target) {
  for (let i = 0; i < 40; i++) {
    unit.reactor = 999;
    unit.weapons[weapon].shots = 1;
    const before = target.structure + target.shields.reduce((a, b) => a + b, 0);
    assert.ok(order({ type: 'fire', unit: unit.id, weapon, target: target.id }).ok);
    if (target.structure + target.shields.reduce((a, b) => a + b, 0) < before) return;
  }
  assert.fail('never hit');
}

test('every faction has eight machines, each with one part of its own, and legal loadouts', () => {
  for (const faction of ['caldian', 'hive', 'imperion']) {
    const machines = Object.values(content.chassis).filter((type) => type.faction === faction && !type.building);
    assert.equal(machines.length, 8);
    for (const type of machines) assert.equal(Object.values(content.devices).filter((device) => device.only === type.id).length, 1, type.id);
  }
  for (const loadout of Object.values(content.loadouts)) {
    const type = content.chassis[loadout.chassis];
    assert.ok(loadout.devices.length <= type.slots);
    const parts = [...loadout.weapons.map((id) => content.weapons[id]), ...loadout.devices.map((id) => content.devices[id])];
    for (const part of parts) {
      assert.equal(part.faction, type.faction);
      assert.ok(!part.only || part.only === type.id, `${part.id} on ${type.id}`);
    }
    // Largest weapons into the largest mounts.
    const sizes = loadout.weapons.map((id) => content.weapons[id].size).sort((a, b) => b - a);
    const mounts = [...type.mounts].sort((a, b) => b - a);
    assert.ok(sizes.length <= mounts.length && sizes.every((size, i) => size <= mounts[i]), loadout.id);
  }
});

test('devices change numbers, and pilots change aim, evasion and walking', () => {
  assert.ok(Math.abs(statsOf(content, 'drover', ['furnace']).reactor - content.chassis.drover.reactor * 1.12) < 1e-9);
  assert.equal(statsOf(content, 'drover', ['plating']).armor.front, content.chassis.drover.armor.front * 1.15);
  const chanceWith = (mine, theirs) => {
    const { battle, units: [a, b] } = scene([[bare('drover', { pilot: mine }), 2, 4, 0]], [[bare('drover', { pilot: theirs }), 10, 4, 3]]);
    return hitChance(content, battle, 'laser', a, b);
  };
  assert.ok(Math.abs(chanceWith({ gunnery: 80 }, null) - chanceWith(null, null) - 30 * content.rules.pilotAim) < 1e-9);
  assert.ok(chanceWith(null, { handling: 80 }) < chanceWith(null, null));
  const { battle, units: [good, plain] } = scene([[bare('drover', { pilot: { handling: 90 } }), 2, 4, 0], [bare('drover'), 2, 6, 0]], [['drover', 10, 4, 3]]);
  const step = (unit) => stepCost(content, battle, unit, unit, { q: unit.q + 1, r: unit.r });
  assert.ok(step(good) < step(plain));
});

test('a thrifty pilot pays less for every shot and reaction', () => {
  const { battle, units: [a, b] } = scene([[bare('drover', { pilot: { mods: [{ energyCost: -0.1 }] } }), 2, 4, 0], ['drover', 2, 6, 0]], [['drover', 10, 4, 3]]);
  for (const cost of [shotCost, answerCost]) assert.ok(Math.abs(cost(content, battle, a, a.weapons[0]) - cost(content, battle, b, b.weapons[0]) * 0.9) < 1e-9);
});

test('a thrifty pilot’s shot really leaves more power', () => {
  const spent = [0, -0.1].map((energyCost) => {
    const { battle, units: [a, b], order } = scene([[bare('drover', { pilot: { mods: energyCost ? [{ energyCost }] : [] } }), 2, 4, 0]], [['drover', 6, 4, 3]]);
    for (const slot of b.weapons) slot.react = false;
    const before = a.reactor + a.battery;
    assert.ok(order({ type: 'fire', unit: a.id, weapon: 0, target: b.id }).ok);
    return before - a.reactor - a.battery;
  });
  assert.ok(Math.abs(spent[1] - spent[0] * 0.9) < 1e-9 && spent[0] > 0, String(spent));
});

test('a pilot trait counts only while its condition holds', () => {
  const pilot = { mods: [{ when: 'alone', gunnery: 50 }] };
  const { battle, units: [a, friend, foe] } = scene([[bare('drover', { pilot }), 2, 4, 0], ['drover', 3, 5, 0]], [['drover', 10, 4, 3]]);
  const near = hitChance(content, battle, 'laser', a, foe);
  Object.assign(friend, { q: 0, r: 8 });
  assert.ok(Math.abs(hitChance(content, battle, 'laser', a, foe) - near - 50 * content.rules.pilotAim) < 1e-9);
});

test('damage from an earlier battle is carried in, and only half can be mended', () => {
  const { units: [a] } = scene([[bare('retch', { structure: 0.5, tag: 'me' }), 2, 4, 0]], [['drover', 10, 4, 3]]);
  assert.equal(a.tag, 'me');
  assert.equal(a.structure, a.stats.structure / 2);
  assert.equal(a.ceiling, a.stats.structure * 0.75);
});

test('Caldian signatures', () => {
  // Courier: cheaper steps.
  const { battle, units: [fast, slow] } = scene([['courier_gun', 2, 4, 0], [bare('courier'), 2, 6, 0]], [['drover', 10, 4, 3]]);
  const step = (unit) => stepCost(content, battle, unit, unit, { q: unit.q + 1, r: unit.r });
  assert.ok(Math.abs(step(fast) - step(slow) * 0.8) < 1e-9);
  // Lampman: finds a sleeping beast that others pass by.
  for (const [scout, seen] of [['lampman', true], ['courier_gun', false]]) {
    const hunt = scene([[scout, 2, 4, 0]], [['rasp', 7, 4, 3]]);
    hunt.units[1].crouched = true;
    assert.equal(sideSees(content, hunt.battle, 0, hunt.units[1]), seen);
  }
  // Drover: a second debt while repaying.
  const debt = scene([['drover', 2, 4, 0]], [['knell', 9, 4, 3]]);
  debt.units[0].repaying = true;
  debt.units[0].weapons[0].shots = 0;
  assert.ok(debt.order({ type: 'redline', unit: 'a1', weapon: 0 }).ok);
  // Sexton: patches a neighbour, not itself.
  const care = scene([['sexton', 2, 4, 0], ['drover', 3, 4, 0]], [['drover', 13, 4, 3]]);
  for (const unit of care.units.slice(0, 2)) unit.structure -= 100;
  const before = care.units.map((unit) => unit.structure);
  passBoth(care.order);
  assert.equal(care.units[0].structure, before[0]);
  assert.equal(care.units[1].structure, before[1] + 26);
  // Steeplejack: no loss with distance until it walks.
  const far = scene([['steeplejack', 0, 4, 0]], [['drover', 13, 4, 3]]);
  assert.equal(hitChance(content, far.battle, 'longrifle', far.units[0], far.units[1]), content.weapons.longrifle.accuracy);
  far.order({ type: 'step', unit: 'a1', step: 'forward' });
  assert.ok(hitChance(content, far.battle, 'longrifle', far.units[0], far.units[1]) < content.weapons.longrifle.accuracy);
  assert.ok(statsOf(content, 'overburden', ['tithe']).battery > content.chassis.overburden.battery);
  // Foreman: neighbours react better.
  const bell = scene([['drover', 2, 4, 0], ['foreman', 2, 5, 0]], [['drover', 11, 4, 3]]);
  const rung = hitChance(content, bell.battle, 'laser', bell.units[0], bell.units[2], true);
  bell.units[1].alive = false;
  assert.equal(rung - hitChance(content, bell.battle, 'laser', bell.units[0], bell.units[2], true), 15);
});

test('Hiveswarm signatures', () => {
  const hide = scene([['drover', 2, 4, 0]], [['tick', 9, 4, 3], ['rasp', 9, 5, 3]]);
  assert.equal(sideSees(content, hide.battle, 0, hide.units[1]), false);
  assert.ok(sideSees(content, hide.battle, 0, hide.units[2]));
  // Rasp: its bite feeds it.
  const bite = scene([['rasp', 5, 4, 0]], [['hum', 6, 4, 3]]);
  bite.units[0].structure = 100;
  bite.units[1].weapons[0].react = false;
  hitWith(bite.order, bite.units[0], 0, bite.units[1]);
  assert.ok(bite.units[0].structure > 100);
  // Hiss: longer reach.
  const spit = scene([['hiss', 0, 4, 0], [bare('hiss', { devices: [] }), 0, 5, 0]], [['drover', content.weapons.quills.range + 2, 4, 3]]);
  assert.notEqual(hitChance(content, spit.battle, 'quills', spit.units[0], spit.units[2]), null);
  assert.equal(hitChance(content, spit.battle, 'quills', spit.units[1], spit.units[2]), null);
  // Retch: splash on whoever stands beside.
  const splash = scene([['retch', 5, 4, 0]], [['drover', 7, 4, 3], ['drover', 8, 4, 3]]);
  splash.units.slice(1).forEach((unit) => unit.weapons.forEach((slot) => { slot.react = false; }));
  const whole = splash.units[2].shields.reduce((a, b) => a + b, 0);
  hitWith(splash.order, splash.units[0], 0, splash.units[1]);
  assert.ok(splash.units[2].shields.reduce((a, b) => a + b, 0) < whole);
  // Hum: neighbours mend more.
  const song = scene([['hum', 2, 4, 0], ['retch', 3, 4, 0], ['retch', 2, 0, 0]], [['drover', 13, 4, 3]]);
  for (const unit of song.units.slice(1, 3)) unit.structure -= 200;
  passBoth(song.order);
  assert.ok(song.units[1].structure > song.units[2].structure);
  // Gnash: harder hide. Dirge: two of them.
  const tough = scene([['drover', 4, 4, 0]], [['gnash', 6, 4, 3], ['dirge', 6, 5, 3]]);
  tough.units[1].hide = 'kinetic';
  assert.ok(Math.abs(strike(content, tough.units[1], 'autocannon', 0).structure / strike(content, { ...tough.units[1], hide: null }, 'autocannon', 0).structure - 0.4) < 1e-9);
  tough.units[2].weapons.forEach((slot) => { slot.react = false; });
  hitWith(tough.order, tough.units[0], 1, tough.units[2]);
  passBoth(tough.order);
  hitWith(tough.order, tough.units[0], 0, tough.units[2]);
  assert.deepEqual([tough.units[2].hide, tough.units[2].hideToo], ['energy', 'kinetic']);
  // Knell: a cheaper birth.
  const womb = scene([['knell', 4, 4, 0]], [['drover', 13, 4, 3]]);
  womb.units[0].brood = content.rules.broodCost * 0.75;
  womb.units[0].reactor = 0;
  passBoth(womb.order);
  assert.equal(womb.units.at(-1).chassis, 'rasp');
});

test('Imperion signatures', () => {
  const jump = scene([['scud', 2, 4, 0]], [['drover', 13, 4, 3]]);
  const charge = jump.units[0].battery;
  assert.ok(jump.order({ type: 'fold', unit: 'a1', q: 5, r: 4, facing: 0 }).ok);
  assert.equal(jump.units[0].battery, charge - content.rules.foldCost * 0.4);
  const { rules } = content;
  const web = scene([['cirrus', 0, 4, 0], ['virga', rules.linkRange + 3, 4, 0], ['pileus', 0, 5, 0]], [['drover', 13, 4, 3]]);
  assert.ok(linked(content, web.battle, web.units[0]).includes(web.units[1]));
  assert.equal(linked(content, web.battle, web.units[2]).includes(web.units[1]), false);
  const relayed = (unit) => shotCost(content, web.battle, unit, unit.weapons[0], web.units[0]) / shotCost(content, web.battle, unit, unit.weapons[0]);
  assert.deepEqual([relayed(web.units[2]), relayed(web.units[1])], [1, rules.relayCost]);
  // Virga is unharmed by a broken Eye nearby, Cirrus is not.
  const loss = scene([['drover', 2, 4, 0]], [['stratus', 6, 4, 3], ['virga', 7, 4, 3], ['cirrus', 7, 5, 3]]);
  loss.units[1].shields[0] = 1;
  const eyes = loss.units.map((unit) => unit.shields[0]);
  loss.units.slice(1).forEach((unit) => unit.weapons.forEach((slot) => { slot.react = false; }));
  hitWith(loss.order, loss.units[0], 0, loss.units[1]);
  assert.equal(loss.units[2].shields[0], eyes[2]);
  assert.equal(loss.units[3].shields[0], eyes[3] - rules.feedbackLoss);
  // Stratus: a neighbour's Eye returns faster.
  loss.units.forEach((unit) => { unit.fresh = false; });
  loss.units[2].shields[0] = loss.units[3].shields[0] = 0;
  loss.units[3].r = 0;
  passBoth(loss.order);
  assert.equal(loss.units[2].shields[0], loss.units[2].stats.regen + 70);
  // Nimbus: everybody beside it is shocked.
  const shock = scene([['rasp', 5, 4, 0], ['rasp', 6, 3, 0]], [['nimbus', 6, 4, 3]]);
  shock.units[2].weapons.forEach((slot) => { slot.react = false; });
  hitWith(shock.order, shock.units[0], 0, shock.units[2]);
  assert.ok(shock.units[1].structure < shock.units[1].stats.structure);
  // Arcus: two storms. Anvilhead: farther ones.
  const storm = scene([['arcus', 0, 4, 0], ['anvilhead', 0, 5, 0]], [['drover', 13, 4, 3]]);
  storm.units[0].battery = 999;
  for (const q of [8, 11]) assert.ok(storm.order({ type: 'forecast', unit: 'a1', weapon: 0, q, r: 4 }).ok);
  assert.equal(storm.order({ type: 'forecast', unit: 'a1', weapon: 0, q: 5, r: 4 }).ok, false);
  assert.ok(storm.order({ type: 'forecast', unit: 'a2', weapon: 0, q: content.weapons.forecast.range + 1, r: 4 }).ok);
});

test('missions end when their task is done, or when time runs out', () => {
  const calm = (mission, mine = [['drover', 2, 4, 0]], theirs = [['drover', 13, 4, 3]]) => scene(mine, theirs, { mission });
  const wait = ({ battle, order }) => { for (let i = 0; i < 99 && battle.winner === null; i++) order({ type: 'endTurn' }); return battle; };
  assert.equal(wait(calm({ type: 'survive', rounds: 5 })).round, 6);
  // Both sides get as many turns, whoever begins.
  for (const first of [0, 1]) {
    const { battle, order } = scene([['drover', 2, 4, 0]], [['drover', 13, 4, 3]], { mission: { type: 'survive', rounds: 3 }, first });
    const turns = [0, 0];
    while (battle.winner === null) { turns[battle.active] += 1; order({ type: 'endTurn' }); }
    assert.equal(battle.winner, 0);
    assert.ok(turns[0] > 0 && turns[0] === turns[1], String(turns));
  }
  const mineMap = { ...map, ore: [{ q: 2, r: 4 }] };
  const dig = scene([['drover', 2, 4, 0]], [['drover', 13, 4, 3]], { map: mineMap, mission: { type: 'mine', ore: 30 } });
  assert.equal(wait(dig).winner, 0);
  assert.equal(dig.battle.ore, 30);
  // An ore hex runs out, and the enemy hears the digging.
  const poor = scene([['drover', 2, 4, 0]], [['drover', 13, 4, 3]], { map: mineMap, mission: { type: 'mine', ore: 30, perHex: 15 } });
  poor.order({ type: 'endTurn' });
  assert.deepEqual(poor.battle.trails, [{ side: 1, q: 2, r: 4, loud: true }]);
  for (let i = 0; i < 5; i++) poor.order({ type: 'endTurn' });
  assert.deepEqual(poor.battle.trails, []);
  assert.deepEqual([poor.battle.ore, hexAt(poor.battle, { q: 2, r: 4 }).ore, poor.battle.winner], [15, 0, null]);
  // However many dig, the lift carries only so much a turn.
  const crowd = scene([['drover', 2, 4, 0], ['drover', 3, 4, 0]], [['drover', 13, 4, 3]], { map: { ...map, ore: [{ q: 2, r: 4 }, { q: 3, r: 4 }] }, mission: { type: 'mine', ore: 90, perHex: 40, lift: 15 } });
  crowd.order({ type: 'endTurn' });
  assert.deepEqual([crowd.battle.ore, ...[2, 3].map((q) => hexAt(crowd.battle, { q, r: 4 }).ore)], [15, 30, 35]);
  assert.equal(wait(calm({ type: 'mine', ore: 30, maxRounds: 6 })).winner, 1);
  // Ore counts at the end of the very turn a machine stands on it, also in the last round.
  const late = scene([['drover', 2, 4, 0]], [['drover', 13, 4, 3]], { map: mineMap, mission: { type: 'mine', ore: 1, maxRounds: 1 } });
  late.order({ type: 'endTurn' });
  assert.equal(late.battle.winner, 0);
  const look = calm({ type: 'recon', sites: [{ q: 3, r: 4 }] });
  look.order({ type: 'step', unit: 'a1', step: 'forward' });
  assert.equal(look.battle.winner, 0);
  const raid = calm({ type: 'base' }, [['drover', 9, 4, 0]], [[bare('works', { weapons: [] }), 10, 4, 3], ['drover', 13, 4, 3]]);
  raid.units[1].structure = 1;
  raid.units[1].shields.fill(0);
  hitWith(raid.order, raid.units[0], 1, raid.units[1]);
  assert.equal(raid.battle.winner, 0);
  assert.equal(raid.units[0].kills, 1);
});

test('bots play every kind of mission with every machine', () => {
  const all = (faction) => Object.values(content.chassis).filter((type) => type.faction === faction && !type.building).map((type) => type.id);
  const fit = (id) => Object.values(content.loadouts).find((loadout) => loadout.chassis === id).id;
  const missions = [{ type: 'destroy' }, { type: 'survive', rounds: 8 }, { type: 'recon', sites: [{ q: 8, r: 8 }, { q: 4, r: 12 }] }, { type: 'base' }];
  const factions = ['caldian', 'hive', 'imperion'];
  missions.forEach((mission, i) => {
    const [mine, theirs] = [factions[i % 3], factions[(i + 1) % 3]];
    const building = { chassis: Object.values(content.chassis).find((type) => type.building && type.faction === theirs).id, weapons: [] };
    const battle = createBattle(content, { map: 'basin', squads: [all(mine).map(fit), [...all(theirs).map(fit), ...(mission.type === 'base' ? [building] : [])]], seed: i, mission });
    while (battle.winner === null) playTurn(content, battle, HABITS.judge);
    assert.deepEqual(JSON.parse(JSON.stringify(battle)), battle);
  });
});

test('a machine can leave from its own edge, unhurt and for good', () => {
  const { battle, units: [near, far], order } = scene([['drover', 1, 0, 0], ['drover', 6, 0, 0]], [['drover', 13, 4, 3]]);
  assert.equal(order({ type: 'retreat', unit: far.id }).reason, 'not_home');
  assert.ok(order({ type: 'retreat', unit: near.id }).ok);
  assert.deepEqual([near.alive, near.left, battle.winner], [false, true, null]);
  far.q = 0;
  order({ type: 'retreat', unit: far.id });
  assert.equal(battle.winner, 1);
});

test('a Stratus recharges the Eyes near it, but not one that folded', () => {
  const { units: [, still, folded], order } = scene([['stratus', 3, 4, 0], ['virga', 4, 4, 0], ['virga', 4, 3, 0]], [['drover', 14, 4, 3]]);
  assert.ok(order({ type: 'fold', unit: folded.id, q: 3, r: 5, facing: 0 }).ok);
  for (const unit of [still, folded]) unit.shields[0] = 0;
  passBoth(order);
  assert.equal(folded.shields[0], 0);
  assert.ok(still.shields[0] >= content.devices.overcast.set.overcast);
  assert.equal(folded.folded, false);
});
