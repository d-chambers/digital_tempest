import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import { HABITS, playTurn } from '../../src/sim/ai.js';
import { concert, forceOf, batteryLeft, createBattle, hitChance, issue, living, reachable, renew, sideSees, stepCost, swapProblem, unitAt, wrecksFor } from '../../src/sim/battle.js';
import { distance } from '../../src/sim/hex.js';

const flat = { ...content, maps: { flat: { id: 'flat', heights: Array(9).fill('1'.repeat(16)), terrain: Array(9).fill('.'.repeat(16)) } } };

/** A battle on open ground with units where the test wants them: [loadout, q, r, facing]. */
function scene(mine, theirs) {
  const battle = createBattle(flat, { map: 'flat', squads: [mine.map((u) => u[0]), theirs.map((u) => u[0])], seed: 5 });
  battle.round = 2;
  [...mine, ...theirs].forEach(([, q, r, facing], i) => Object.assign(battle.units[i], { q, r, facing }));
  battle.events.length = 0;
  return { battle, units: battle.units, order: (command) => issue(flat, battle, command) };
}
const passBoth = (order) => { order({ type: 'endTurn' }); order({ type: 'endTurn' }); };

test('redline is one free shot, paid for with half the next reactor', () => {
  const { units: [a, b], order } = scene([['courier_gun', 2, 4, 0]], [['knell', 6, 4, 3]]);
  const type = content.chassis.courier;
  assert.equal(order({ type: 'redline', unit: a.id, weapon: 0 }).reason, 'cannot_fire');
  assert.ok(order({ type: 'fire', unit: a.id, weapon: 0, target: b.id }).ok);
  const stores = [a.reactor, a.battery];
  assert.ok(order({ type: 'redline', unit: a.id, weapon: 0 }).ok);
  assert.deepEqual([a.reactor, a.battery], stores);
  assert.ok(order({ type: 'fire', unit: a.id, weapon: 0, target: b.id }).ok);
  assert.deepEqual([a.reactor, a.battery], stores);
  assert.equal(order({ type: 'fire', unit: a.id, weapon: 0, target: b.id }).reason, 'cannot_fire');
  assert.equal(order({ type: 'redline', unit: a.id, weapon: 0 }).reason, 'cannot');
  passBoth(order);
  assert.equal(a.reactor, type.reactor - type.upkeep - type.reactor * content.rules.redlineDebt);
  a.weapons[0].shots = 0;
  assert.equal(order({ type: 'redline', unit: a.id, weapon: 0 }).reason, 'cannot');
});

test('a fire lane gives two reactions per enemy in all, at full accuracy, and none elsewhere', () => {
  const { battle, units: [a, b, c], order } = scene([['drover', 2, 4, 0]], [['knell', 8, 4, 3], ['rasp', 2, 8, 3]]);
  const plain = hitChance(flat, battle, 'laser', a, b);
  assert.equal(order({ type: 'lane', unit: a.id, direction: 3 }).reason, 'no_shot');
  assert.ok(order({ type: 'lane', unit: a.id, direction: 0 }).ok);
  assert.equal(hitChance(flat, battle, 'laser', a, b, true), plain);
  order({ type: 'endTurn' });
  a.structure = 9999;
  for (const slot of a.weapons) slot.shots = 9;
  for (const step of ['left', 'right', 'left', 'right']) order({ type: 'step', unit: b.id, step });
  order({ type: 'fire', unit: b.id, weapon: 0, target: a.id });
  const at = (unit) => battle.events.filter((event) => event.reaction && event.target === unit.id).length;
  assert.equal(at(b), 2);
  // In the firing arc and in range, but one side round from the lane.
  assert.notEqual(hitChance(flat, battle, 'laser', { ...a, lane: null }, c), null);
  order({ type: 'step', unit: c.id, step: 'left' });
  assert.equal(at(c), 0);
});

test('the first hit of a turn hardens the hide by 40% against its kind, until a turn opens with another', () => {
  const { units: [a, b], order } = scene([['drover', 2, 4, 0]], [['knell', 4, 4, 3]]);
  const hitWith = (weapon) => {
    for (let i = 0; i < 40; i++) {
      Object.assign(a, { reactor: 99 });
      Object.assign(a.weapons[weapon], { shots: 1, ammo: weapon ? 9 : null });
      const before = b.structure;
      order({ type: 'fire', unit: a.id, weapon, target: b.id });
      if (b.structure < before) return before - b.structure;
    }
    return assert.fail('never hit');
  };
  const [gun, laser] = [hitWith(1), hitWith(0)];
  assert.equal(b.hide, 'kinetic');
  assert.ok(Math.abs(hitWith(1) - gun * 0.6) < 1e-6);
  passBoth(order);
  assert.ok(Math.abs(hitWith(0) - laser) < 1e-6);
  assert.equal(b.hide, 'energy');
  assert.ok(Math.abs(hitWith(1) - gun) < 1e-6);
});

test('unspent power mends a beast, but half of every wound stays', () => {
  const { units: [a, b], order } = scene([['retch', 2, 4, 0]], [['drover', 7, 4, 3]]);
  const full = content.chassis.retch.structure;
  b.weapons.forEach((slot) => { slot.react = false; });
  let lost = 0;
  for (let i = 0; i < 2; i++) {
    order({ type: 'endTurn' });
    for (const weapon of [0, 1, 1, 2, 2]) {
      const before = a.structure;
      order({ type: 'fire', unit: b.id, weapon, target: a.id });
      lost += before - a.structure;
    }
    order({ type: 'endTurn' });
    for (let rest = 0; rest < 12; rest++) passBoth(order);
  }
  assert.ok(lost > 50);
  assert.ok(Math.abs(a.structure - (full - lost / 2)) < 1e-6);
});

test('a dormant beast is seen only from close by', () => {
  const { battle, units: [a, b], order } = scene([['rasp', 2, 4, 0]], [['drover', 6, 4, 3]]);
  assert.ok(sideSees(flat, battle, 1, a));
  order({ type: 'crouch', unit: a.id });
  assert.equal(sideSees(flat, battle, 1, a), false);
  b.q = 4;
  assert.ok(sideSees(flat, battle, 1, a));
});

test('a fed Knell gives birth, and the newborn waits a turn', () => {
  const { battle, order } = scene([['knell', 4, 4, 0], ['retch', 5, 4, 0]], [['knell', 14, 4, 3]]);
  for (const id of ['a1', 'a2']) order({ type: 'brood', unit: id, on: true });
  passBoth(order);
  const child = battle.units.find((unit) => unit.born);
  assert.equal(child.chassis, 'rasp');
  assert.equal(child.reactor, 0);
  passBoth(order);
  assert.ok(child.reactor > 0);
});

test('beasts near a death rush the killer', () => {
  const { battle, units: [a, victim, friend], order } = scene([['drover', 2, 4, 0]], [['rasp', 7, 4, 3], ['rasp', 9, 4, 3]]);
  victim.structure = 1;
  a.weapons[0].shots = 9;
  while (victim.alive) { a.reactor = 99; assert.ok(order({ type: 'fire', unit: a.id, weapon: 0, target: victim.id }).ok); }
  assert.equal(friend.q, 7);
  assert.ok(battle.events.some((event) => event.type === 'lunge'));
});

test('linked machines share batteries, and only within range', () => {
  const { battle, units: [a, b], order } = scene([['virga', 2, 4, 0], ['virga', 5, 4, 0]], [['knell', 9, 4, 3]]);
  assert.equal(batteryLeft(flat, battle, a), a.battery + b.battery);
  a.reactor = a.battery = 0;
  const before = b.battery;
  assert.ok(order({ type: 'fire', unit: a.id, weapon: 0, target: 'b1' }).ok);
  assert.equal(b.battery, before - content.weapons.beam.energy);
  b.q = 12;
  assert.equal(order({ type: 'fire', unit: a.id, weapon: 1, target: 'b1' }).reason, 'cannot_fire');
});

test('a relayed shot uses the friend’s position and costs more, once a turn', () => {
  const { units: [a, b], order } = scene([['virga', 0, 4, 3], ['cirrus', 3, 4, 0]], [['knell', 9, 4, 3]]);
  assert.equal(order({ type: 'fire', unit: a.id, weapon: 0, target: 'b1' }).reason, 'no_shot');
  const before = a.reactor;
  assert.ok(order({ type: 'fire', unit: a.id, weapon: 0, target: 'b1', via: b.id }).ok);
  assert.ok(Math.abs(before - a.reactor - content.weapons.beam.energy * content.rules.relayCost) < 1e-6);
  assert.equal(order({ type: 'fire', unit: a.id, weapon: 1, target: 'b1', via: b.id }).reason, 'no_relay');
});

test('folding is a jump that draws no fire, and not possible after shooting', () => {
  const { battle, units: [a], order } = scene([['virga', 2, 4, 0]], [['drover', 9, 4, 3]]);
  assert.equal(order({ type: 'fold', unit: a.id, q: 9, r: 3, facing: 0 }).reason, 'no_shot');
  assert.ok(order({ type: 'fold', unit: a.id, q: 5, r: 4, facing: 0 }).ok);
  assert.equal(battle.events.filter((event) => event.type === 'shot').length, 0);
  assert.equal(order({ type: 'fold', unit: a.id, q: 3, r: 4, facing: 0 }).ok, false);
  const second = scene([['virga', 2, 4, 0]], [['drover', 9, 4, 3]]);
  second.order({ type: 'fire', unit: 'a1', weapon: 0, target: 'b1' });
  assert.equal(second.order({ type: 'fold', unit: 'a1', q: 5, r: 4, facing: 0 }).reason, 'cannot');
});

test('a forecast storm breaks at its owner’s next turn on whoever is there', () => {
  const { battle, units: [, b], order } = scene([['anvilhead', 2, 4, 0]], [['knell', 9, 4, 3]]);
  assert.ok(order({ type: 'forecast', unit: 'a1', weapon: 0, q: 9, r: 5 }).ok);
  assert.equal(b.structure, content.chassis.knell.structure);
  passBoth(order);
  assert.ok(b.structure < content.chassis.knell.structure);
  assert.equal(battle.storms.length, 0);
});

test('the wind of a storm makes every step out of it dearer, until it has struck', () => {
  const { battle, units: [, b], order } = scene([['anvilhead', 2, 4, 0]], [['knell', 9, 4, 3]]);
  const usual = stepCost(flat, battle, b, b, { q: 8, r: 4 });
  order({ type: 'forecast', unit: 'a1', weapon: 0, q: 9, r: 4 });
  assert.equal(stepCost(flat, battle, b, b, { q: 8, r: 4 }), usual * content.rules.stormDrag);
  assert.equal(stepCost(flat, battle, b, { q: 6, r: 4 }, { q: 7, r: 4 }), usual, 'only leaving a hex under it costs more');
  order({ type: 'endTurn' });
  const { reactor } = b;
  assert.ok(order({ type: 'step', unit: b.id, step: 'forward' }).ok);
  assert.ok(Math.abs(reactor - b.reactor - usual * content.rules.stormDrag) < 1e-9);
  const [step] = battle.events.filter((event) => event.type === 'step');
  assert.ok(Math.abs(step.dragged - usual * (content.rules.stormDrag - 1)) < 1e-9);
  assert.equal(step.free, false, 'the hex beside the middle is still under it');
  order({ type: 'endTurn' });
  assert.equal(stepCost(flat, battle, b, b, { q: 7, r: 4 }), usual);
});

test('a bot that would rather stand still walks out of a storm', () => {
  const walked = (storm) => {
    const { battle, units: [, gun], order } = scene([['anvilhead', 1, 4, 0]], [['steeplejack', 8, 4, 3]]);
    gun.shields.fill(0);
    if (storm) assert.ok(order({ type: 'forecast', unit: 'a1', weapon: 0, q: 8, r: 4 }).ok);
    order({ type: 'endTurn' });
    playTurn(flat, battle, HABITS.judge);
    assert.ok(gun.alive);
    return distance(gun, { q: 8, r: 4 });
  };
  assert.equal(walked(false), 0);
  assert.ok(walked(true) > 1);
});

test('whoever fires on borrowed power cannot react or cover a lane until its next turn', () => {
  const answers = (loan) => {
    const { battle, units: [a, b], order } = scene([['drover', 2, 4, 0]], [['knell', 7, 4, 3]]);
    if (loan) {
      assert.ok(order({ type: 'lane', unit: a.id, direction: 0 }).ok);
      a.weapons[1].shots = 0;
      assert.ok(order({ type: 'redline', unit: a.id, weapon: 1 }).ok);
      assert.equal(a.lane, null);
      assert.equal(order({ type: 'lane', unit: a.id, direction: 0 }).reason, 'cannot');
    }
    order({ type: 'endTurn' });
    for (const step of ['left', 'right']) order({ type: 'step', unit: b.id, step });
    const count = battle.events.filter((event) => event.reaction && event.unit === a.id).length;
    order({ type: 'endTurn' });
    assert.equal(a.quiet, false);
    return count;
  };
  assert.equal(answers(false), 1);
  assert.equal(answers(true), 0);
});

test('enemies still to come keep a battle going, and walk on from their own edge', () => {
  const relief = { round: 4, squad: ['rasp', 'rasp', 'retch'] };
  const start = (type) => {
    const battle = createBattle(flat, { map: 'flat', squads: [['drover'], ['rasp']], seed: 5, mission: { type, rounds: 9, relief } });
    const [mine, foe] = battle.units;
    Object.assign(foe, { q: mine.q + 1, r: mine.r, structure: 1 });
    while (foe.alive) issue(flat, battle, { type: 'fire', unit: mine.id, weapon: mine.weapons.findIndex((slot) => slot.shots), target: foe.id });
    return battle;
  };
  const battle = start('survive');
  assert.equal(battle.winner, null);
  while (battle.round < 4 || battle.active === 0) issue(flat, battle, { type: 'endTurn' });
  assert.equal(battle.mission.relief, null);
  assert.equal(relief.squad.length, 3, 'the order for the battle is left alone');
  const fresh = living(battle, 1);
  assert.deepEqual(fresh.map((unit) => [unit.id, unit.chassis]), [['b2', 'rasp'], ['b3', 'rasp'], ['b4', 'retch']]);
  for (const unit of fresh) {
    assert.ok(unit.q + (unit.r - (unit.r & 1)) / 2 >= battle.columns - 2);
    assert.equal(unitAt(battle, unit), unit, 'nobody shares a hex');
  }
  assert.deepEqual(JSON.parse(JSON.stringify(battle)), battle);
  // Losing everybody loses at once, whoever is still to come.
  const lost = start('survive');
  issue(flat, lost, { type: 'retreat', unit: 'a1' });
  assert.equal(lost.winner, 1);
});

test('a storm strikes everybody at once, so it can end in a draw', () => {
  const { battle, order } = scene([['anvilhead', 5, 4, 0]], [['rasp', 6, 4, 3]]);
  order({ type: 'forecast', unit: 'a1', weapon: 0, q: 5, r: 4 });
  assert.equal(order({ type: 'fold', unit: 'a1', q: 3, r: 4, facing: 0 }).reason, 'cannot');
  for (const unit of battle.units) unit.structure = 1;
  Object.assign(battle.units[0], { shields: [0], folded: true }); // a folded machine's Eye does not regrow
  for (const slot of battle.units[1].weapons) slot.shots = 0;
  passBoth(order);
  assert.equal(battle.winner, 'draw');
});

test('nothing gives away an unseen beast until somebody walks into it', () => {
  const { battle, units: [a, b], order } = scene([['drover', 2, 4, 0]], [['rasp', 5, 4, 3]]);
  b.crouched = true;
  assert.ok([...reachable(flat, battle, a).values()].some((place) => place.q === 5 && place.r === 4));
  // Even two hexes away it is out of sight if the ground hides it, so push the drover against it unseen.
  const blind = { ...flat, rules: { ...flat.rules, dormantSeen: 0 } };
  a.q = 4;
  const result = issue(blind, battle, { type: 'step', unit: a.id, step: 'forward' });
  assert.ok(result.bumped);
  assert.equal(a.q, 4);
  assert.equal(b.crouched, false);
  assert.ok(order);
});

test('biting an open Eye hurts the biter, a broken one does not', () => {
  for (const eye of [800, 0]) {
    const { units: [a, b], order } = scene([['rasp', 5, 4, 0]], [['virga', 6, 4, 3]]);
    b.shields[0] = eye;
    b.weapons.forEach((slot) => { slot.react = false; });
    while (a.weapons[0].shots) order({ type: 'fire', unit: a.id, weapon: 0, target: b.id });
    assert.equal(a.structure < content.chassis.rasp.structure, eye > 0);
    const gun = scene([['drover', 5, 4, 0]], [['virga', 6, 4, 3]]);
    gun.units[1].weapons.forEach((slot) => { slot.react = false; });
    gun.order({ type: 'fire', unit: 'a1', weapon: 0, target: 'b1' });
    assert.equal(gun.units[0].structure, content.chassis.drover.structure);
  }
});

test('the seam scores from round 4, only when held alone by somebody upright', () => {
  const setUp = (change) => {
    const battle = scene([['drover', 0, 0, 0]], [['drover', 13, 4, 3]]).battle;
    Object.assign(battle.units[0], battle.seam);
    change(battle);
    for (let i = 0; i < 40 && battle.winner === null; i++) issue(flat, battle, { type: 'endTurn' });
    return battle;
  };
  const held = setUp(() => {});
  assert.equal(held.winner, 0);
  assert.equal(held.round, content.rules.seamRound + content.rules.seamWin - 1);
  assert.equal(setUp((battle) => { battle.mission.hold = 4; }).round, content.rules.seamRound + 3);
  assert.deepEqual(setUp((battle) => { battle.units[0].crouched = true; }).score, [0, 0]);
  assert.deepEqual(setUp((battle) => { Object.assign(battle.units[1], { q: battle.seam.q + 1, r: battle.seam.r }); }).score, [0, 0]);
});

test('squads cost the same, near enough', () => {
  for (const [name, squad] of Object.entries(content.squads)) {
    const cost = squad.reduce((total, loadout) => total + content.chassis[content.loadouts[loadout].chassis].cost, 0);
    assert.ok(cost >= 390 && cost <= 410, `${name} costs ${cost}`);
    assert.ok(squad.length <= content.rules.sideLimit);
  }
});

test('bots of every faction finish battles without illegal orders', () => {
  for (const squads of [['caldian_line', 'hive_brood'], ['hive_swarm', 'imperion_storm'], ['imperion_heavy', 'caldian_fast']]) {
    const battle = createBattle(content, { map: 'basin', squads: squads.map((squad) => content.squads[squad]), seed: 11 });
    while (battle.winner === null) playTurn(content, battle, HABITS.judge);
    assert.ok(battle.round <= content.rules.maxRounds + 1);
    assert.deepEqual(JSON.parse(JSON.stringify(battle)), battle);
  }
});

test('a machine imagined somewhere else does not count its own battery twice', () => {
  const { battle, units: [a, b] } = scene([['pileus', 2, 4, 0], ['cirrus', 3, 4, 0]], [['drover', 14, 4, 3]]);
  assert.equal(batteryLeft(flat, battle, { ...a, r: 5 }), a.battery + b.battery);
});

test('a bot leaves the seam to look for whoever shot at it and hid again', () => {
  const { battle, units: [beast, seer], order } = scene([['hiss', 0, 4, 0]], [['virga', 6, 4, 3]]);
  Object.assign(battle, { round: 5, score: [0, 3] });
  const gap = () => distance(beast, seer);
  assert.deepEqual([battle.seam.q, battle.seam.r, gap()], [6, 4, 6]);
  assert.ok(order({ type: 'fire', unit: beast.id, weapon: 0, target: seer.id }).ok);
  Object.assign(beast, { crouched: true });
  order({ type: 'endTurn' });
  assert.ok(battle.trails.some((trail) => trail.side === 1));
  playTurn(flat, battle, HABITS.judge);
  assert.ok(gap() < 6);
  assert.ok(!battle.trails.some((trail) => trail.side === 1));
});

test('linked machines hit harder together', () => {
  const { battle, units: [a, b, far, foe], order } = scene([['virga', 2, 4, 0], ['virga', 3, 4, 0], ['virga', 2, 0, 0]], [['knell', 8, 4, 3]]);
  far.q = -20;
  foe.weapons.forEach((slot) => { slot.react = false; });
  while (!foe.struckBy.length) { a.reactor = 999; a.weapons[0].shots = 1; order({ type: 'fire', unit: a.id, weapon: 0, target: foe.id }); }
  assert.equal(concert(flat, battle, b, foe), 1 + content.rules.concert);
  assert.equal(concert(flat, battle, a, foe), 1);
  assert.equal(concert(flat, battle, far, foe), 1);
  passBoth(order);
  assert.equal(concert(flat, battle, b, foe), 1);
});

test('a strike from hiding does more, and a lunge ends in a free bite', () => {
  const damage = [true, false].map((crouched) => {
    const { battle, units: [a, b], order } = scene([['rasp', 5, 4, 0]], [['hum', 6, 4, 3]]);
    b.weapons[0].react = false;
    a.crouched = crouched;
    for (;;) {
      Object.assign(a, { reactor: 99, crouched, slept: crouched });
      a.weapons[0].shots = 1;
      b.hide = null;
      battle.events.length = 0;
      order({ type: 'fire', unit: a.id, weapon: 0, target: b.id });
      if (battle.events[0].hit) return battle.events[0].structure;
    }
  });
  assert.ok(damage[0] > damage[1]);
  const { battle, units: [killer, victim, friend], order } = scene([['drover', 2, 4, 0]], [['rasp', 3, 4, 3], ['rasp', 4, 4, 3]]);
  Object.assign(victim, { structure: 1 });
  friend.reactor = 0;
  while (victim.alive) { killer.reactor = 99; killer.weapons[0].shots = 1; order({ type: 'fire', unit: killer.id, weapon: 0, target: victim.id }); }
  assert.equal(battle.events.filter((event) => event.reaction === 'lunge').length, 1);
  assert.equal(friend.reactor, 0);
});

test('borrowed shots and covered lanes hit harder', () => {
  const { battle, units: [a, b] } = scene([['drover', 2, 4, 0]], [['knell', 6, 4, 3]]);
  const [slot] = a.weapons;
  assert.equal(forceOf(flat, battle, a, slot, b), 1);
  assert.equal(forceOf(flat, battle, a, { ...slot, free: true }, b), content.rules.redlineForce);
  a.lane = 0;
  assert.equal(forceOf(flat, battle, a, slot, b, 'return'), content.rules.laneForce);
  assert.equal(forceOf(flat, battle, a, slot, b), 1);
});

test('an ambush needs a night asleep, and each sleep is good for one', () => {
  const { battle, units: [a, b], order } = scene([['rasp', 5, 4, 0]], [['hum', 6, 4, 3]]);
  const [slot] = a.weapons;
  const force = () => forceOf(content, battle, a, slot, b);
  for (const each of b.weapons) each.react = false;
  assert.ok(order({ type: 'crouch', unit: a.id }).ok);
  assert.equal(force(), 1);
  order({ type: 'endTurn' });
  order({ type: 'endTurn' });
  assert.ok(a.alive && a.crouched);
  assert.equal(force(), content.rules.ambush);
  assert.ok(order({ type: 'fire', unit: a.id, weapon: 0, target: b.id }).ok);
  a.reactor = 99;
  assert.ok(order({ type: 'crouch', unit: a.id }).ok);
  assert.equal(force(), 1);
});

/** Kills a unit where it stands, by a real shot. */
function shootDead(order, shooter, target) {
  target.structure = 0.01;
  target.shields.fill(0);
  shooter.stats.aim = 900;
  assert.ok(order({ type: 'fire', unit: shooter.id, weapon: 0, target: target.id }).ok);
  assert.equal(target.alive, false);
}

test('a beast that ends its turn on a wreck eats it, which closes even permanent wounds', () => {
  const { battle, units: [beast, prey, other], order } = scene([['retch', 4, 4, 0]], [['courier_gun', 5, 4, 3], ['drover', 9, 4, 3]]);
  battle.round = 1; // too early for reactions
  shootDead(order, beast, prey);
  assert.deepEqual(battle.wrecks.map(({ unit, q, r }) => [unit, q, r]), [[prey.id, 5, 4]]);
  Object.assign(beast, { structure: 100, ceiling: 120, reactor: 99, crouched: false });
  assert.ok(order({ type: 'step', unit: beast.id, step: 'forward' }).ok);
  assert.deepEqual([beast.q, beast.r], [5, 4]);
  assert.equal(battle.wrecks.length, 1);
  order({ type: 'endTurn' });
  const meal = content.chassis.courier.cost * content.rules.eatMends;
  assert.deepEqual([beast.structure, beast.ceiling], [Math.min(120 + meal, 100 + meal), 120 + meal]);
  assert.deepEqual([battle.wrecks, battle.eaten], [[], [{ unit: prey.id, side: 0 }]]);
  assert.ok(other.alive);
});

test('nobody else eats, and a building leaves nothing to eat', () => {
  const { battle, units: [frame, prey], order } = scene([['drover', 4, 4, 0]], [['retch', 5, 4, 3], ['rasp', 12, 4, 3]]);
  shootDead(order, frame, prey);
  Object.assign(frame, { q: 5, r: 4 });
  order({ type: 'endTurn' });
  assert.equal(battle.wrecks.length, 1);
  assert.deepEqual(battle.eaten, []);
  const raid = scene([['drover', 4, 4, 0]], [[{ chassis: 'cairn', weapons: [] }, 5, 4, 3], ['rasp', 12, 4, 3]]);
  shootDead(raid.order, raid.units[0], raid.units[1]);
  assert.deepEqual(raid.battle.wrecks, []);
});

test('a side knows only of wrecks it has had in sight, and forgets an eaten one only when it looks', () => {
  const { battle, units: [frame, beast, far, prey], order } = scene([['drover', 0, 4, 0], ['hiss', 9, 4, 0]], [['retch', 13, 4, 3], ['rasp', 10, 4, 3]]);
  battle.round = 1;
  const known = (side) => wrecksFor(battle, side).map(({ unit }) => unit);
  frame.stats.sensor = 3;
  far.stats.sensor = 9;
  shootDead(order, beast, prey);
  assert.deepEqual([known(0), known(1)], [[prey.id], [prey.id]]);
  // The witness is gone, and a beast of the other side eats the wreck.
  Object.assign(beast, { alive: false });
  Object.assign(far, { q: 10, r: 4 });
  order({ type: 'endTurn' });
  order({ type: 'endTurn' });
  assert.deepEqual(battle.eaten, [{ unit: prey.id, side: 1 }]);
  assert.deepEqual([known(0), known(1)], [[prey.id], []]);
  Object.assign(frame, { q: 8, r: 4 });
  assert.ok(order({ type: 'step', unit: frame.id, step: 'left' }).ok);
  assert.deepEqual(known(0), []);
});

test('a machine that dies out of sight leaves a wreck the enemy has to find', () => {
  const { battle, units: [frame, prey], order } = scene([['drover', 0, 4, 0]], [['rasp', 13, 4, 3], ['rasp', 12, 4, 3]]);
  battle.round = 1;
  frame.stats.sensor = 3;
  battle.storms.push({ q: 13, r: 4, side: 1, weapon: 'forecast', unit: battle.units[2].id });
  Object.assign(prey, { structure: 1, ceiling: 1 });
  Object.assign(battle.units[2], { q: 10, r: 1 });
  order({ type: 'endTurn' });
  assert.equal(prey.alive, false);
  assert.deepEqual([wrecksFor(battle, 0).length, wrecksFor(battle, 1).length], [0, 1]);
  order({ type: 'endTurn' });
  Object.assign(frame, { q: 11, r: 4 });
  assert.ok(order({ type: 'step', unit: frame.id, step: 'left' }).ok);
  assert.equal(wrecksFor(battle, 0).length, 1);
});

test('the last beast on the seam does not lie down while points are scored', () => {
  const { battle, units: [beast] } = scene([['rasp', 6, 4, 0]], [['drover', 12, 4, 3]]);
  Object.assign(battle, { round: 6, score: [7, 0] });
  playTurn(flat, battle, HABITS.judge);
  assert.ok(!beast.crouched && distance(beast, battle.seam) <= flat.rules.seamRange);
});

test('a battle saved by an earlier build gets everything added since', () => {
  const { battle, units: [cirrus, friend] } = scene([['cirrus', 2, 4, 0], ['virga', 5, 4, 2]], [['knell', 12, 7, 3]]);
  for (const list of ['wrecks', 'eaten', 'trails']) delete battle[list];
  delete cirrus.stats.swaps;
  Object.values(battle.hexes)[0].ore = true;
  cirrus.stats.sensor = 3; // what gear and pilots changed stays changed
  renew(flat, battle);
  assert.equal(swapProblem(flat, battle, cirrus, friend), null);
  assert.deepEqual([battle.wrecks, battle.eaten, battle.trails, cirrus.stats.sensor, Object.values(battle.hexes)[0].ore], [[], [], [], 3, 999]);
});

test('a Foreman calls in the debt once: every spent weapon near it is reloaded, and whoever fires one pays next turn', () => {
  const { units: [foreman, near, idle, far, enemy], order } = scene([['foreman', 2, 4, 0], ['drover', 3, 3, 0], ['drover', 1, 5, 0], ['drover', 9, 1, 0]], [['knell', 6, 4, 3]]);
  assert.equal(order({ type: 'call', unit: foreman.id }).reason, 'nothing_spent');
  for (const unit of [near, far]) for (const slot of unit.weapons) slot.shots = 0;
  near.weapons[1].ammo = 0;
  assert.equal(order({ type: 'call', unit: near.id }).reason, 'cannot');
  assert.ok(order({ type: 'call', unit: foreman.id }).ok);
  assert.deepEqual(near.weapons.map(({ shots, free }) => [shots, free]), [[1, true], [0, false], [2, true]]);
  assert.deepEqual([near, idle, foreman, far].map((unit) => unit.debt), [0, 0, 0, 0]);
  assert.ok(far.weapons.every((slot) => slot.shots === 0));
  const { reactor } = near;
  assert.ok(order({ type: 'fire', unit: near.id, weapon: 0, target: enemy.id }).ok);
  assert.equal(near.reactor, reactor);
  assert.equal(order({ type: 'redline', unit: near.id, weapon: 0 }).reason, 'cannot');
  passBoth(order);
  const type = content.chassis.drover;
  assert.equal(near.reactor, type.reactor - type.upkeep - type.reactor * content.rules.redlineDebt);
  for (const slot of near.weapons) slot.shots = 0;
  assert.equal(order({ type: 'call', unit: foreman.id }).reason, 'cannot');
});

test('the swarm feeds on the enemy wrecks beside it when it wins, and on no others', () => {
  const { battle, units: [beast, , foe], order } = scene([['retch', 4, 4, 0], ['rasp', 1, 1, 0]], [['courier_gun', 5, 4, 3]]);
  battle.wrecks.push({ unit: 'a2', chassis: 'rasp', q: 3, r: 4, known: [true, true], gone: false });
  Object.assign(foe, { structure: 1, shields: foe.shields.map(() => 0) });
  while (foe.alive && beast.weapons.some((slot) => slot.shots)) order({ type: 'fire', unit: beast.id, weapon: beast.weapons.findIndex((slot) => slot.shots), target: foe.id });
  assert.equal(battle.winner, 0);
  assert.deepEqual(battle.eaten, [{ unit: foe.id, side: 0 }]);
  assert.deepEqual(battle.wrecks.filter(({ gone }) => !gone).map(({ unit }) => unit), ['a2']);
});

test('a frame that redlined before the call owes for both and never less than nothing', () => {
  const { units: [foreman, frame, enemy], order } = scene([['foreman', 2, 4, 0], ['drover', 3, 3, 0]], [['knell', 9, 4, 3]]);
  for (const slot of frame.weapons) slot.shots = 0;
  assert.ok(order({ type: 'redline', unit: frame.id, weapon: 0 }).ok);
  assert.ok(order({ type: 'call', unit: foreman.id }).ok);
  // Two borrowed shots cost no more than one.
  const half = frame.stats.reactor * content.rules.redlineDebt;
  assert.equal(frame.debt, half);
  for (let i = 0; i < 2; i++) {
    assert.ok(order({ type: 'fire', unit: frame.id, weapon: 1, target: enemy.id }).ok);
    assert.equal(frame.debt, 2 * half);
  }
  passBoth(order);
  assert.equal(frame.reactor, 0);
});

test('a Cirrus trades places with a linked machine once a turn, for battery power', () => {
  const { battle, units: [cirrus, friend, far], order } = scene([['cirrus', 2, 4, 0], ['virga', 5, 4, 2], ['virga', 14, 1, 0]], [['knell', 12, 7, 3]]);
  const power = batteryLeft(flat, battle, cirrus);
  assert.equal(order({ type: 'swap', unit: friend.id, with: cirrus.id }).reason, 'cannot');
  assert.equal(order({ type: 'swap', unit: cirrus.id, with: far.id }).reason, 'no_link');
  assert.equal(order({ type: 'swap', unit: cirrus.id, with: cirrus.id }).reason, 'no_link');
  const base = scene([['cirrus', 2, 4, 0], [{ chassis: 'archive', weapons: [] }, 4, 4, 0]], [['knell', 12, 7, 3]]);
  assert.equal(base.order({ type: 'swap', unit: base.units[0].id, with: base.units[1].id }).reason, 'no_link');
  assert.ok(order({ type: 'swap', unit: cirrus.id, with: friend.id }).ok);
  assert.deepEqual([cirrus.q, cirrus.r, cirrus.facing, friend.q, friend.r, friend.facing], [5, 4, 0, 2, 4, 2]);
  assert.ok(Math.abs(batteryLeft(flat, battle, cirrus) - (power - content.rules.swapCost)) < 1e-9);
  assert.equal(order({ type: 'swap', unit: cirrus.id, with: friend.id }).reason, 'cannot');
  passBoth(order);
  assert.ok(order({ type: 'swap', unit: cirrus.id, with: friend.id }).ok);
  for (const unit of [cirrus, friend]) unit.battery = 0;
  passBoth(order);
  for (const unit of [cirrus, friend]) unit.battery = 0;
  assert.equal(order({ type: 'swap', unit: cirrus.id, with: friend.id }).reason, 'no_energy');
});
