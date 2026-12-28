import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { ordinary, portraits } from '../../src/art/portraits/index.js';
import { autoplay, chooseOffer, manage, playCampaign } from '../../src/campaign/bot.js';
import { buyPrice, repairPrice, sellPrice, unlockRank } from '../../src/campaign/gear.js';
import { foePoints, guardPoints, wavesOf } from '../../src/campaign/missions.js';
import { embark, idleLimit, idleLoss, isStranded, load, monthlyBill, newCampaign, order, pendingSetup, save, settle, squadOf, squadProblem } from '../../src/campaign/state.js';
import { createRng, random } from '../../src/core/rng.js';
import { content } from '../../src/data/index.js';
import { campaign } from '../../src/data/campaign.js';
import { story } from '../../src/data/story.js';
import { createBattle } from '../../src/sim/battle.js';

const ctx = { content, rules: campaign, story };
const FACTIONS = Object.keys(campaign.factions);

/** A battle that is over at once: `hurt` decides what is left of each unit, from 0 (destroyed) to 1. */
function decide(setup, winner, hurt = () => 1) {
  const battle = createBattle(content, setup);
  battle.winner = winner;
  battle.units.forEach((unit, i) => {
    unit.structure *= hurt(unit, i);
    unit.alive = unit.structure > 0;
  });
  return battle;
}

/** Fast stand-in for fighting: a coin with some wounds and deaths. */
function coin(seed, odds) {
  const rng = createRng(seed);
  return (_, setup) => {
    const won = random(rng) < odds;
    return decide(setup, won ? 0 : 1, (unit) => (random(rng) < (unit.side === 0 ? (won ? 0.12 : 0.6) : (won ? 1 : 0.3)) ? 0 : 0.3 + random(rng) * 0.7));
  };
}

/** Wins the story mission on offer without losses. */
function winStory(state) {
  const { setup } = embark(ctx, state, state.offers.find((offer) => offer.story).id);
  return settle(ctx, state, decide(setup, 0, (unit) => (unit.side ? 0 : 1)));
}

test('a new campaign can go to battle at once, with two or three kinds of machine', () => {
  for (const faction of FACTIONS) {
    const state = newCampaign(ctx, { faction, seed: 3 });
    assert.equal(squadProblem(ctx, state), null);
    assert.equal(squadOf(ctx, state).length, campaign.factions[faction].start.length, faction);
    const kinds = Object.values(content.chassis).filter((type) => type.faction === faction && !type.building);
    assert.equal(kinds.length, 8);
    assert.ok([2, 3].includes(kinds.filter((type) => unlockRank(ctx, type.id) === 0).length));
    assert.ok(kinds.every((type) => unlockRank(ctx, type.id) < campaign.ranks.length));
  }
});

test('the swarm lives on the wrecks it eats, not on bounties', () => {
  const reports = Object.fromEntries(['hive', 'caldian'].map((faction) => {
    const state = newCampaign(ctx, { faction, seed: 3 });
    const { setup } = embark(ctx, state, state.offers.find((offer) => offer.story).id);
    const battle = decide(setup, 0, (unit) => (unit.side ? 0 : 1));
    const [first, ...rest] = battle.units.filter((unit) => unit.side === 1).map((unit) => ({ id: unit.id, cost: content.chassis[unit.chassis].cost }));
    if (faction === 'hive') {
      battle.eaten.push({ unit: first.id, side: 0 });
      // There is nothing to eat on a building.
      battle.units.push({ ...battle.units.find((unit) => unit.id === first.id), id: 'b9', chassis: 'works', building: true });
    }
    return [faction, { first: first.cost, rest: rest.reduce((total, { cost }) => total + cost, 0), before: state.credits, state, report: settle(ctx, state, battle) }];
  }));
  const { eats } = campaign.factions.hive;
  const { hive, caldian } = reports;
  assert.deepEqual([hive.report.bounty, hive.report.eaten, hive.report.scraps], [0, Math.round(hive.first * eats.fresh), Math.round(hive.rest * eats.scraps)]);
  assert.ok(eats.fresh > 2 * eats.scraps);
  assert.deepEqual([caldian.report.bounty, caldian.report.eaten, caldian.report.scraps], [Math.round((caldian.first + caldian.rest) * campaign.contracts.bounty), 0, 0]);
  assert.equal(hive.state.credits, hive.before + hive.report.pay + hive.report.eaten + hive.report.scraps + hive.report.bonus - hive.report.months.costs);
});

test('difficulty changes how strong enemies are, and an older save plays on as it was', () => {
  const foes = (difficulty) => {
    const state = newCampaign(ctx, { faction: 'caldian', seed: 4, difficulty });
    if (!difficulty) delete state.difficulty;
    return foePoints(ctx, state, state.offers.find((offer) => offer.story));
  };
  assert.ok(foes('easy') < foes('normal') && foes('normal') < foes('hard'));
  assert.equal(foes(), foes('normal'));
});

test('a company with nothing left is set up again, and the report says with how much', () => {
  const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  Object.assign(state, { machines: [], chosen: [], credits: 0 });
  const { months } = order(ctx, state, { type: 'wait' });
  assert.deepEqual([months.reprieve, months.granted, state.credits], [true, campaign.reprieveCredits, campaign.reprieveCredits]);
  assert.ok(state.machines.length);
});

test('at the lowest rank the player always moves first', () => {
  const firsts = (rank) => new Set(Array.from({ length: 12 }, (_, seed) => {
    const state = newCampaign(ctx, { faction: 'hive', seed });
    state.rank = rank;
    return embark(ctx, state, state.offers.find((offer) => offer.story).id).setup.first;
  }));
  assert.deepEqual([...firsts(0)], [0]);
  assert.equal(firsts(1).size, 2);
});

test('trading back and forth never makes money', () => {
  for (const faction of FACTIONS) {
    const state = newCampaign(ctx, { faction, seed: 3 });
    state.credits = 5000;
    state.rank = 7;
    for (const type of Object.values(content.chassis).filter((each) => each.faction === faction && !each.building)) {
      const before = state.credits;
      const { machine: id } = order(ctx, state, { type: 'buy', chassis: type.id });
      const machine = state.machines.find((each) => each.id === id);
      const { weapons, devices } = structuredClone(machine);
      machine.growth = 999;
      machine.structure = 0.5;
      const repair = repairPrice(ctx, state, machine);
      assert.ok(order(ctx, state, { type: 'fit', machine: id, weapons: [weapons[0], ...weapons.slice(1).map(() => null)], devices: [] }).ok);
      assert.equal(repairPrice(ctx, state, machine), repair);
      assert.ok(order(ctx, state, { type: 'fit', machine: id, weapons, devices }).ok);
      machine.structure = 1;
      assert.ok(state.credits <= before - buyPrice(ctx, state, type.id));
      assert.ok(order(ctx, state, { type: 'sell', machine: id }).ok);
      assert.ok(state.credits <= before, `${type.id} ${state.credits - before}`);
      machine.structure = 0.5;
      assert.ok(sellPrice(ctx, state, machine) + repairPrice(ctx, state, machine) <= buyPrice(ctx, state, type.id));
    }
  }
});

test('refused orders change nothing', () => {
  const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  const [machine] = state.machines;
  const before = save(state);
  const reasons = [
    [{ type: 'buy', chassis: 'foreman' }, 'locked'], [{ type: 'buy', chassis: 'rasp' }, 'locked'], [{ type: 'repair', machine: machine.id }, 'nothing_to_do'],
    [{ type: 'fit', machine: machine.id, weapons: ['jaws'] }, 'no_fit'], [{ type: 'fit', machine: machine.id, weapons: [null] }, 'unarmed'],
    [{ type: 'fit', machine: machine.id, devices: ['chorus'] }, 'no_fit'], [{ type: 'fit', machine: machine.id, devices: ['tithe'] }, 'no_fit'],
    [{ type: 'hire', pilot: 'nobody' }, 'no_pilot'], [{ type: 'train', pilot: state.pilots[0].id, skill: 'cooking' }, 'no_skill'],
  ];
  for (const [command, reason] of reasons) assert.equal(order(ctx, state, command).reason, reason, JSON.stringify(command));
  assert.equal(save(state), before);
});

test('beasts pay for mutations with growth, not with money', () => {
  const state = newCampaign(ctx, { faction: 'hive', seed: 3 });
  const [machine] = state.machines;
  const { credits } = state;
  const extra = Object.values(content.devices).find((device) => device.faction === 'hive' && !device.only && unlockRank(ctx, device.id) === 0);
  machine.growth = 0;
  const command = { type: 'fit', machine: machine.id, devices: [extra.id] };
  machine.devices = [];
  assert.equal(order(ctx, state, command).reason, 'no_growth');
  machine.growth = 20;
  assert.ok(order(ctx, state, command).ok);
  assert.ok(state.machines[0].growth < 20);
  assert.equal(state.credits, credits);
});

test('nobody can sell or dismiss their way into a dead end', () => {
  const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  state.credits = 0;
  for (const machine of [...state.machines]) order(ctx, state, { type: 'sell', machine: machine.id });
  for (const pilot of [...state.pilots]) order(ctx, state, { type: 'dismiss', pilot: pilot.id });
  assert.equal(isStranded(ctx, state), false);
  const poor = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  Object.assign(poor, { credits: 0, machines: poor.machines.slice(2, 3), pilots: poor.pilots.slice(2, 3) });
  // Nothing left on it to sell for another pilot.
  Object.assign(poor.machines[0], { structure: 0.2, weapons: ['autocannon'], devices: [] });
  const before = save(poor);
  assert.equal(order(ctx, poor, { type: 'sell', machine: poor.machines[0].id }).reason, 'would_strand');
  assert.equal(order(ctx, poor, { type: 'dismiss', pilot: poor.pilots[0].id }).reason, 'would_strand');
  assert.equal(save(poor), before);
});

test('wounds, pay, time and named pilots come out of a battle', () => {
  for (const faction of FACTIONS) {
    const state = newCampaign(ctx, { faction, seed: 3 });
    const { setup } = embark(ctx, state, 'first_shift');
    assert.equal(order(ctx, state, { type: 'wait' }).reason, 'in_battle');
    const { credits, month } = state;
    const report = settle(ctx, state, decide(setup, 0, (unit) => (unit.side ? 0 : 0.5)));
    assert.ok(state.credits > credits);
    assert.equal(state.month, month + 1);
    assert.equal(state.chapter, 1);
    assert.ok(state.machines.every((machine) => Math.abs(machine.structure - 0.5 - campaign.factions[faction].heal) < 1e-9));
    const named = campaign.named.find((each) => each.faction === faction && each.after === 'first_shift');
    assert.equal(report.joined, named.id);
    assert.ok(state.pilots.some((pilot) => pilot.named === named.id));
  }
});

test('where killing is not the goal, part of the enemy comes later', () => {
  const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  state.rank = 4;
  const cost = (squad) => squad.reduce((all, { chassis }) => all + content.chassis[chassis].cost, 0);
  for (const type of Object.keys(campaign.contracts.types)) {
    const offer = Object.assign(state.offers.find((each) => !each.story), { type, strength: 0.75, risk: 1, size: 'medium' });
    const { mission, squads: [, foes] } = pendingSetup(ctx, { ...state, pending: offer.id });
    const { now, later, round } = wavesOf(ctx, state, offer);
    if (['destroy', 'base'].includes(type)) {
      assert.deepEqual([mission.relief, later, now], [undefined, 0, Math.round(guardPoints(ctx, state, offer))]);
      continue;
    }
    assert.equal(mission.relief.round, round);
    assert.ok(now < guardPoints(ctx, state, offer) && now + later > guardPoints(ctx, state, offer), type);
    // Whole machines never add up exactly.
    assert.ok(Math.abs(cost(mission.relief.squad) - later) < 40, `${type}: ${cost(mission.relief.squad)} for ${later}`);
    const tags = [...foes, ...mission.relief.squad].map(({ tag }) => tag);
    assert.equal(new Set(tags).size, tags.length);
    // Too few points for a second machine: they all come at once.
    offer.strength = 0.05;
    assert.equal(wavesOf(ctx, state, offer).later, 0);
    assert.equal(pendingSetup(ctx, { ...state, pending: offer.id }).mission.relief, undefined);
  }
});

test('running away before the rest of the enemy arrives pays no better than after', () => {
  const pay = (arrived) => {
    const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
    const offer = Object.assign(state.offers.find((each) => !each.story), { type: 'survive', strength: 0.9, risk: 1, size: 'small' });
    const { setup } = embark(ctx, state, offer.id);
    const { squad } = setup.mission.relief;
    if (arrived) setup.squads[1].push(...squad);
    // The first wave is dead, whoever came later is not.
    const battle = decide(setup, 1, (unit, i) => (unit.side === 1 && i < setup.squads[0].length + setup.squads[1].length - (arrived ? squad.length : 0) ? 0 : 1));
    if (arrived) battle.mission.relief = null;
    return settle(ctx, state, battle).pay;
  };
  assert.ok(pay(false) > 0);
  assert.equal(pay(false), pay(true));
});

test('money left lying loses half of what is above the limit, but never the pay just earned', () => {
  const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  const limit = idleLimit(ctx, state);
  assert.equal(idleLoss(ctx, state), 0, 'nobody starts above it');
  state.credits = limit + 600;
  const waits = structuredClone(state);
  const { months } = order(ctx, waits, { type: 'wait' });
  assert.equal(months.idle, 300);
  assert.equal(waits.credits, limit + 300 - months.costs);
  const { setup } = embark(ctx, state, 'first_shift');
  const report = settle(ctx, state, decide(setup, 0, (unit) => (unit.side ? 0 : 1)));
  assert.equal(report.idle, 300);
  assert.equal(state.credits, limit + 300 + report.pay + report.bounty + report.bonus - report.months.costs);
});

test('a lost story mission waits for another try, a lost contract does not', () => {
  const state = newCampaign(ctx, { faction: 'imperion', seed: 3 });
  let battle = decide(embark(ctx, state, 'first_shift').setup, 1);
  settle(ctx, state, battle);
  assert.ok(state.offers.some((offer) => offer.id === 'first_shift'));
  const contract = state.offers.find((offer) => !offer.story);
  battle = decide(embark(ctx, state, contract.id).setup, 1);
  settle(ctx, state, battle);
  assert.ok(!state.offers.some((offer) => offer.id === contract.id));
  assert.equal(state.lost, 2);
});

test('the dead stay dead, and a proxy’s claim passes on', () => {
  const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  for (let i = 0; i < 6 && !state.fallen.length; i++) {
    const { setup } = embark(ctx, state, state.offers.find((offer) => offer.risk === 0).id);
    settle(ctx, state, decide(setup, 1, (unit, at) => (at === 0 ? 0 : 1)));
  }
  const [dead] = state.fallen;
  assert.ok(dead);
  assert.ok(dead.missions >= 1, 'the last mission counts');
  assert.ok(!state.pilots.some((pilot) => pilot.name === dead.name));
  state.credits = 9999;
  const { id } = state.recruits.at(-1);
  assert.ok(order(ctx, state, { type: 'hire', pilot: id }).ok);
  const heir = state.pilots.find((pilot) => pilot.id === id);
  assert.deepEqual([heir.heirOf, heir.saying], [dead.name, dead.saying]);
});

test('named pilots bring their traits to battle', () => {
  const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  winStory(state);
  const { id, named } = state.pilots.find((pilot) => pilot.named);
  assert.ok(order(ctx, state, { type: 'assign', machine: state.machines[0].id, pilot: id }).ok);
  const { setup } = embark(ctx, state, state.offers[0].id);
  assert.deepEqual(setup.squads[0].find((entry) => entry.pilot.id === id).pilot.mods, campaign.named.find((each) => each.id === named).mods);
});

test('a saved game continues exactly, even from the middle of a mission', () => {
  const state = newCampaign(ctx, { faction: 'hive', seed: 8 });
  const { setup } = embark(ctx, state, state.offers[0].id);
  const copy = load(ctx, save(state));
  assert.deepEqual(copy, state);
  assert.deepEqual(pendingSetup(ctx, copy), setup);
  for (const each of [state, copy]) {
    settle(ctx, each, decide(setup, 0, () => 0.7));
    playCampaign(ctx, each, { limit: 6, fight: coin(1, 0.7) });
  }
  assert.deepEqual(copy, state);
  assert.equal(load(ctx, 'not json'), null);
  assert.equal(load(ctx, JSON.stringify({ ...state, version: 99 })), null);
});

test('winning every story mission wins the campaign, and brings all eight named pilots', () => {
  for (const faction of FACTIONS) {
    const state = newCampaign(ctx, { faction, seed: 5 });
    state.merit = 999;
    const joined = [];
    while (state.status === 'active') {
      assert.ok(state.month < 60);
      for (const pilot of state.pilots) Object.assign(pilot, { age: 0 });
      joined.push(winStory(state).joined);
    }
    assert.equal(state.status, 'won');
    assert.equal(state.chapter, campaign.story.length);
    assert.equal(new Set(joined.filter(Boolean)).size, 8);
  }
});

test('no campaign gets stuck, however badly it goes', () => {
  const ends = { won: 0, lost: 0, active: 0 };
  for (const faction of FACTIONS) for (let seed = 1; seed <= 8; seed++) {
    const odds = [0.05, 0.35, 0.6, 0.85][seed % 4];
    const state = newCampaign(ctx, { faction, seed });
    playCampaign(ctx, state, { limit: 60, fight: coin(seed, odds) });
    ends[state.status] += 1;
    assert.ok(state.credits >= 0 && Number.isInteger(state.credits));
    if (state.status !== 'active') continue;
    assert.ok(!isStranded(ctx, state));
    assert.ok(state.offers.some((offer) => offer.risk === 0));
    // Whatever state it was left in, waiting and managing always leads to a squad or to a clear end.
    for (let i = 0; i < 40 && state.status === 'active' && !state.chosen.length; i++) {
      manage(ctx, state);
      if (!state.chosen.length) order(ctx, state, { type: 'wait' });
    }
    assert.ok(state.status !== 'active' || state.chosen.length, `${faction} ${seed} is stuck with ${state.credits}, bill ${monthlyBill(ctx, state)}`);
  }
  assert.ok(ends.won > 0 && ends.lost > 0, JSON.stringify(ends));
});

test('real battles of every kind can be fought and settled', () => {
  for (const [i, type] of Object.keys(campaign.contracts.types).entries()) {
    const state = newCampaign(ctx, { faction: FACTIONS[i % 3], seed: 20 + i });
    manage(ctx, state);
    const offer = chooseOffer(ctx, state);
    Object.assign(state.offers.find((each) => each.id === offer.id), { type, size: 'small' });
    const { setup } = embark(ctx, state, offer.id);
    const report = settle(ctx, state, autoplay(content, setup));
    assert.equal(typeof report.won, 'boolean');
    assert.equal(report.machines.length, setup.squads[0].length);
  }
});

test('there are words for everything', () => {
  const lines = (list, label) => assert.ok(list?.length && list.every((line) => typeof line === 'string' && line.length), label);
  assert.deepEqual(Object.keys(story.missions), campaign.story.map((mission) => mission.id));
  for (const [id, mission] of Object.entries(story.missions)) for (const faction of FACTIONS) {
    for (const part of ['briefing', 'won', 'lost']) lines(mission[faction][part], `${id} ${faction} ${part}`);
  }
  for (const faction of FACTIONS) {
    lines(story.factions[faction].ending.won, faction);
    lines(story.factions[faction].ending.lost, faction);
    assert.equal(story.factions[faction].ranks.length, campaign.ranks.length);
    for (const type of Object.keys(campaign.contracts.types)) lines(story.contracts[type][faction], `${type} ${faction}`);
    assert.equal(campaign.named.filter((pilot) => pilot.faction === faction).length, 8);
  }
  assert.deepEqual(Object.keys(story.traits), Object.keys(campaign.traits));
  assert.deepEqual(Object.keys(story.named), campaign.named.map((pilot) => pilot.id));
  for (const { id, chassis, faction, after } of campaign.named) {
    assert.equal(content.chassis[chassis].faction, faction);
    assert.ok(campaign.story.some((mission) => mission.id === after));
    lines(['deploy', 'kill', 'hurt', 'friendLost', 'death'].map((bark) => story.named[id].barks[bark]), id);
    lines(story.named[id].later.map((each) => each.line), id);
    const joins = campaign.story.findIndex((mission) => mission.id === after) + 1;
    assert.ok(story.named[id].later.every((each) => each.chapter >= joins && each.chapter < campaign.story.length), `${id} speaks before joining or after the end`);
  }
});

test('running away earns nothing', () => {
  const state = newCampaign(ctx, { faction: 'hive', seed: 3 });
  const { setup } = embark(ctx, state, state.offers.find((offer) => !offer.story).id);
  const growth = state.machines.map((machine) => machine.growth);
  const report = settle(ctx, state, { ...decide(setup, 1, () => 1), units: createBattle(content, setup).units.map((unit) => (unit.side === 0 ? { ...unit, alive: false, left: true } : unit)) });
  assert.equal(report.pay + report.bounty, 0);
  assert.deepEqual(state.machines.map((machine) => machine.growth), growth);
});

test('a machine that could be stripped to pay a pilot is not the end', () => {
  const state = newCampaign(ctx, { faction: 'caldian', seed: 3 });
  Object.assign(state, { credits: 0, pilots: [], machines: state.machines.slice(0, 1) });
  state.machines[0].pilot = null;
  assert.equal(isStranded(ctx, state), false);
  state.machines[0].weapons = ['autocannon', null, null];
  state.machines[0].devices = [];
  assert.equal(isStranded(ctx, state), true);
});

test('every pilot with a name has a portrait, and there are enough for the others', () => {
  const ids = campaign.named.map(({ id }) => id).sort();
  const others = Object.keys(story.factions).flatMap((faction) => Array.from({ length: campaign.pilots.looks }, (_, i) => `${faction}-${i}`));
  assert.deepEqual(Object.keys(portraits).sort(), ids);
  assert.deepEqual(Object.keys(ordinary).sort(), [...others].sort());
  assert.deepEqual(readdirSync(new URL('../../assets/portraits/', import.meta.url)).sort(), [...ids, ...others].flatMap((id) => [`${id}.webm`, `${id}.webp`]).sort());
});

test('nobody in a company looks like somebody else, also in a save from before portraits', () => {
  for (const faction of Object.keys(story.factions)) {
    const state = newCampaign(ctx, { faction, seed: 5 }), looks = ({ pilots, recruits }) => [...pilots, ...recruits].map((pilot) => pilot.look);
    assert.equal(new Set(looks(state)).size, state.pilots.length + state.recruits.length);
    const old = JSON.parse(save(state));
    for (const pilot of [...old.pilots, ...old.recruits]) delete pilot.look;
    assert.equal(new Set(looks(load(ctx, JSON.stringify(old)))).size, looks(state).length);
  }
});

test('every machine that can be bought says what it is for', () => {
  const sold = Object.values(content.chassis).filter((type) => !type.building).map((type) => type.id);
  assert.deepEqual(Object.keys(story.roles).sort(), sold.sort());
});
