// A campaign is plain JSON. `order` is the only way to change it between battles; `embark` and `settle` stand before and after one.
import { chance, createRng } from '../core/rng.js';
import { buyPrice, buyable, changeCost, factionOf, gearProblem, pointsOf, rankOf, repairPrice, sellPrice, stripValue, standard } from './gear.js';
import { seamPoints } from '../sim/battle.js';
import { battleSetup, nextStory, refreshOffers } from './missions.js';
import { SKILLS, age, bury, createPilot, freeLook, learn, namedPilot, train, trainPrice, traitOf, wageOf } from './pilots.js';

const sum = (list) => list.reduce((total, value) => total + value, 0);
const no = (reason) => ({ ok: false, reason });

/** ctx: { content, rules, story }, from src/data/index.js, campaign.js and story.js. */
export function newCampaign(ctx, { faction, seed, difficulty = 'normal' }) {
  const start = ctx.rules.factions[faction];
  const state = {
    version: ctx.rules.saveVersion, faction, difficulty, rng: createRng(seed), month: 1, credits: start.credits, rank: 0, merit: 0, chapter: 0,
    machines: [], pilots: [], recruits: [], fallen: [], claims: [], offers: [], chosen: [], pending: null,
    nextId: 1, status: 'active', reprieves: ctx.rules.reprieves, won: 0, lost: 0, log: [],
  };
  muster(ctx, state, start.start);
  refreshRecruits(ctx, state);
  refreshOffers(ctx, state);
  trimChosen(ctx, state);
  return state;
}

/** Adds machines with new pilots, and picks them for the next mission. */
function muster(ctx, state, loadoutIds) {
  for (const id of loadoutIds) {
    const { chassis, weapons, devices = [] } = ctx.content.loadouts[id];
    const pilot = createPilot(ctx, state);
    const machine = { ...createMachine(ctx, state, chassis), weapons: [...weapons], devices: [...devices], pilot: pilot.id };
    state.pilots.push(pilot);
    state.machines.push(machine);
    state.chosen.push(machine.id);
  }
}

function createMachine(ctx, state, chassis) {
  const { weapons, devices = [] } = standard(ctx, chassis);
  const number = state.nextId++;
  return { id: `m${number}`, number, chassis, weapons: [...weapons], devices: [...devices], structure: 1, pilot: null, growth: ctx.rules.growth.start, missions: 0, kills: 0 };
}

function refreshRecruits(ctx, state) {
  // The longest-waiting candidate moves on, and new ones join the rest.
  state.recruits.shift();
  while (state.recruits.length < ctx.rules.pilots.offers) state.recruits.push(createPilot(ctx, state));
}

/** Machines picked for the next mission. */
export const squadOf = (ctx, state) => state.machines.filter((machine) => state.chosen.includes(machine.id) && machine.pilot);

/** Beasts are small, so a swarm may bring more of them. */
export const unitLimit = (ctx, state) => Math.min(ctx.content.rules.sideLimit, rankOf(ctx, state).units + (factionOf(ctx, state).moreUnits ?? 0));

/** Why the picked squad cannot go, or null. A single machine always can, however heavy. */
export function squadProblem(ctx, state, squad = squadOf(ctx, state)) {
  if (!squad.length) return 'empty_squad';
  if (squad.length > unitLimit(ctx, state)) return 'too_many';
  return squad.length > 1 && sum(squad.map((machine) => pointsOf(ctx, machine))) > rankOf(ctx, state).points ? 'too_heavy' : null;
}

function trimChosen(ctx, state) {
  state.chosen = state.chosen.filter((id) => state.machines.some((machine) => machine.id === id && machine.pilot));
  while (state.chosen.length && squadProblem(ctx, state)) state.chosen.pop();
}

/** The company cannot put anything in the field and cannot pay for it either, whatever it sells. */
export function isStranded(ctx, state) {
  if (state.machines.length && state.pilots.length) return false;
  const pilot = state.pilots.length ? 0 : Math.min(...state.recruits.map((recruit) => recruit.price));
  if (state.machines.length) {
    // Everything but one machine could be sold to pay a pilot, and that one stripped to a single weapon.
    const most = Math.max(...state.machines.map((kept) => stripValue(ctx, state, kept) + sum(state.machines.filter((other) => other !== kept).map((other) => sellPrice(ctx, state, other)))));
    return state.credits + most < pilot;
  }
  return state.credits < pilot + Math.min(...buyable(ctx, state).map((type) => buyPrice(ctx, state, type.id)));
}

/** Applies an order, or changes nothing and says why: { ok, reason }. */
export function order(ctx, state, command) {
  if (state.status !== 'active') return no('over');
  if (state.pending) return no('in_battle');
  const before = structuredClone(state);
  const result = apply(ctx, state, command);
  // Nobody may spend or sell their way out of the campaign. Only time and battles can end it.
  if (!result.ok) return result;
  if (command.type !== 'wait' && isStranded(ctx, state)) {
    Object.assign(state, before);
    return no('would_strand');
  }
  trimChosen(ctx, state);
  return result;
}

/** Checks everything before it changes anything. */
function apply(ctx, state, command) {
  const machine = state.machines.find((each) => each.id === command.machine);
  const pilot = state.pilots.find((each) => each.id === command.pilot);
  const pay = (amount) => {
    if (amount > state.credits) return false;
    state.credits -= amount;
    return true;
  };
  switch (command.type) {
    case 'buy': {
      if (state.machines.length >= ctx.rules.roster.units) return no('no_room');
      if (!buyable(ctx, state).some((type) => type.id === command.chassis)) return no('locked');
      if (!pay(buyPrice(ctx, state, command.chassis))) return no('no_credits');
      const fresh = createMachine(ctx, state, command.chassis);
      const idle = state.pilots.find((each) => !state.machines.some((other) => other.pilot === each.id));
      fresh.pilot = idle?.id ?? null;
      state.machines.push(fresh);
      return { ok: true, machine: fresh.id };
    }
    case 'sell':
      if (!machine) return no('no_machine');
      state.credits += sellPrice(ctx, state, machine);
      state.machines = state.machines.filter((each) => each !== machine);
      return { ok: true };
    case 'repair': {
      if (!machine) return no('no_machine');
      if (machine.structure >= 1) return no('nothing_to_do');
      if (state.credits < 1) return no('no_credits');
      // With too little money, as much as it buys.
      const price = repairPrice(ctx, state, machine);
      const share = Math.min(1, state.credits / price);
      state.credits -= Math.min(price, state.credits);
      machine.structure = share === 1 ? 1 : machine.structure + (1 - machine.structure) * share;
      return { ok: true };
    }
    case 'fit': {
      if (!machine) return no('no_machine');
      const gear = { weapons: command.weapons ?? machine.weapons, devices: command.devices ?? machine.devices };
      const problem = gearProblem(ctx, state, machine, gear);
      if (problem) return no(problem);
      const cost = changeCost(ctx, state, machine, gear);
      if (cost.growth > machine.growth) return no('no_growth');
      if (!pay(cost.credits)) return no('no_credits');
      machine.growth -= cost.growth;
      Object.assign(machine, { weapons: [...gear.weapons], devices: [...gear.devices] });
      return { ok: true };
    }
    case 'hire': {
      const recruit = state.recruits.find((each) => each.id === command.pilot);
      if (!recruit) return no('no_pilot');
      if (state.pilots.length >= ctx.rules.roster.pilots) return no('no_room');
      if (!pay(recruit.price)) return no('no_credits');
      state.recruits = state.recruits.filter((each) => each !== recruit);
      // The next one hired takes over what the last one was owed.
      if (state.claims.length) Object.assign(recruit, state.claims.shift());
      state.pilots.push(recruit);
      const empty = state.machines.find((each) => !each.pilot);
      if (empty) empty.pilot = recruit.id;
      return { ok: true };
    }
    case 'dismiss':
      if (!pilot) return no('no_pilot');
      bury(ctx, state, pilot, 'left');
      return { ok: true };
    case 'train': {
      if (!pilot) return no('no_pilot');
      if (!SKILLS.includes(command.skill)) return no('no_skill');
      const price = trainPrice(ctx, pilot, command.skill);
      if (price === null) return no('nothing_to_do');
      if (!pay(price)) return no('no_credits');
      train(ctx, pilot, command.skill);
      return { ok: true };
    }
    case 'assign': {
      if (!machine) return no('no_machine');
      if (command.pilot !== null && !pilot) return no('no_pilot');
      // The two machines swap pilots when it already had one.
      const other = pilot && state.machines.find((each) => each.pilot === pilot.id);
      if (other) other.pilot = machine.pilot;
      machine.pilot = pilot?.id ?? null;
      return { ok: true };
    }
    case 'choose': {
      if (!machine) return no('no_machine');
      const others = state.chosen.filter((id) => id !== machine.id);
      if (command.on) {
        if (!machine.pilot) return no('no_pilot');
        others.push(machine.id);
        const problem = squadProblem(ctx, state, state.machines.filter((each) => others.includes(each.id)));
        if (problem) return no(problem);
      }
      state.chosen = others;
      return { ok: true };
    }
    case 'wait': {
      const idle = idleLoss(ctx, state);
      state.credits -= idle;
      return { ok: true, months: { ...passMonths(ctx, state, 1), idle } };
    }
    default:
      throw new Error(`Unknown order ${command.type}`);
  }
}

/** Signs a mission and returns the battle to fight. `settle` must follow. */
export function embark(ctx, state, offerId) {
  if (state.status !== 'active') return no('over');
  if (state.pending) return no('in_battle');
  const offer = state.offers.find((each) => each.id === offerId);
  if (!offer) return no('no_offer');
  const problem = squadProblem(ctx, state);
  if (problem) return no(problem);
  state.pending = offer.id;
  return { ok: true, setup: pendingSetup(ctx, state) };
}

/** The battle for the mission already signed, also after loading a game that was saved in the middle of one. */
export const pendingSetup = (ctx, state) => battleSetup(ctx, state, state.offers.find((offer) => offer.id === state.pending), squadOf(ctx, state));

/** Takes a finished battle back into the campaign and returns the report for the debriefing. */
export function settle(ctx, state, battle) {
  const { contracts, ranks } = ctx.rules;
  const offer = state.offers.find((each) => each.id === state.pending);
  if (!offer || battle.winner === null) throw new Error('No finished battle to settle');
  const won = battle.winner === 0;
  const report = { offer: { ...offer }, chapter: state.chapter, won, rounds: battle.round, machines: [], joined: null, promoted: null, ended: null };
  // Why a mission failed.
  if (!won) report.cause = !battle.units.some((unit) => unit.side === 0 && unit.alive) ? 'gone' : battle.score[1] >= seamPoints(ctx.content, battle) ? 'seam' : 'time';
  if (report.cause === 'seam') report.hold = seamPoints(ctx.content, battle);
  const crew = battle.units.filter((unit) => unit.side === 0 && unit.tag).map((unit) => {
    const machine = state.machines.find((each) => each.id === unit.tag);
    return { unit, machine, pilot: state.pilots.find((each) => each.id === machine.pilot) };
  });
  const beaten = battle.units.filter((unit) => unit.side === 1 && !unit.alive && !unit.left && !unit.born);
  const worth = (units) => sum(units.map((unit) => ctx.content.chassis[unit.chassis].cost));
  // A failed mission pays for the harm done, so that running away earns nothing. Enemies that never got there count as unharmed.
  report.pay = Math.round(offer.pay * (won ? 1 : contracts.lostShare * worth(beaten) / worth([...battle.units.filter((unit) => unit.side === 1 && !unit.born), ...(battle.mission.relief?.squad ?? [])])));
  // The swarm is not paid for a kill. It lives on what it eats: in battle, or at leisure from the field it has won.
  const { eats } = ctx.rules.factions[state.faction];
  const food = beaten.filter((unit) => !unit.building);
  const eaten = food.filter((unit) => battle.eaten.some((meal) => meal.unit === unit.id && meal.side === 0));
  report.bounty = eats ? 0 : Math.round(worth(beaten) * contracts.bounty);
  report.eaten = eats ? Math.round(worth(eaten) * eats.fresh) : 0;
  report.scraps = eats && won ? Math.round(worth(food.filter((unit) => !eaten.includes(unit))) * eats.scraps) : 0;
  report.bonus = won ? Math.round(offer.pay * sum(crew.map(({ pilot }) => traitOf(ctx, pilot).pay ?? 0))) : 0;
  for (const each of crew) report.machines.push(comeHome(ctx, state, each, won));
  // Before the pay comes in: nobody loses what they had no chance to spend.
  report.idle = idleLoss(ctx, state);
  state.credits += report.pay + report.bounty + report.eaten + report.scraps + report.bonus - report.idle;
  state[won ? 'won' : 'lost'] += 1;
  if (won) {
    state.merit += offer.merit;
    if (offer.story) {
      state.chapter += 1;
      const pilot = namedPilot(ctx, state, offer.id);
      if (pilot) {
        state.pilots.push(pilot);
        report.joined = pilot.named;
      }
    }
  }
  // A story mission waits for another try, on other ground; a lost contract is gone.
  if (won || !offer.story) state.offers = state.offers.filter((each) => each !== offer);
  else offer.seed += 1;
  state.pending = null;
  while (state.rank + 1 < ranks.length && state.merit >= ranks[state.rank + 1].merit) {
    state.rank += 1;
    report.promoted = state.rank;
  }
  state.log.push({ month: state.month, mission: offer.id, type: offer.type, story: offer.story, won });
  if (won && offer.story && !nextStory(ctx, state)) state.status = 'won';
  else report.months = passMonths(ctx, state, offer.months);
  trimChosen(ctx, state);
  if (state.status !== 'active') report.ended = state.status;
  return report;
}

/** One machine and its pilot after a battle: wounds, experience, or a grave. */
function comeHome(ctx, state, { unit, machine, pilot }, won) {
  const { growth, contracts, pilots } = ctx.rules;
  const { kills } = unit;
  const line = { machine: machine.id, number: machine.number, chassis: machine.chassis, pilot: pilot.name, look: pilot.look, named: pilot.named, job: pilot.job, saying: pilot.saying, left: unit.left, before: machine.structure, after: 0, kills, wreck: false, fate: 'home' };
  if (unit.alive || unit.left) {
    // Nothing is mended in the field for good.
    machine.structure = Math.min(machine.structure, Math.max(0.01, unit.structure / unit.stats.structure));
    // A scratch is not worth a bill.
    if (machine.structure > 0.99) machine.structure = 1;
    line.after = machine.structure;
    // Nobody learns from a battle they left without doing anything.
    if (unit.left && !unit.fought) return line;
    machine.growth += growth.survive + kills * growth.kill;
    machine.missions += 1;
    machine.kills += kills;
    learn(ctx, state, pilot, { won, kills, structure: machine.structure });
    return line;
  }
  const outcome = won ? 'won' : 'lost';
  line.wreck = chance(state.rng, contracts.wrecks[outcome] * 100);
  if (line.wreck) {
    machine.structure = line.after = Math.min(machine.structure, contracts.wrecks.structure);
    machine.missions += 1;
    machine.kills += kills;
  } else state.machines = state.machines.filter((each) => each !== machine);
  if (chance(state.rng, (pilots.rescue[outcome] + (traitOf(ctx, pilot).rescue ?? 0) + (pilot.named ? pilots.namedRescue : 0)) * 100)) {
    line.fate = 'rescued';
    learn(ctx, state, pilot, { won, kills, structure: 0 });
  } else {
    line.fate = 'dead';
    pilot.missions += 1;
    pilot.kills += kills;
    bury(ctx, state, pilot, 'battle');
  }
  return line;
}

/** What one month costs in rent, wages and upkeep. */
export function monthlyBill(ctx, state) {
  const { rent, upkeep } = ctx.rules;
  return Math.round(rent + sum(state.pilots.map((pilot) => wageOf(ctx, state, pilot))) + sum(state.machines.map((machine) => pointsOf(ctx, machine))) * upkeep.perPoint);
}

/** What is lost of money that lies idle while the company is away. */
export function idleLoss(ctx, state) {
  const { allowance, share } = ctx.rules.idle;
  return Math.round(Math.max(0, state.credits - idleLimit(ctx, state)) * share);
}
export const idleLimit = (ctx, state) => Math.round(ctx.rules.idle.allowance * rankOf(ctx, state).points);

/** Months of bills, healing and age. */
function passMonths(ctx, state, months) {
  const report = { count: months, costs: 0, unpaid: false, retired: [], reprieve: false, granted: 0 };
  for (let i = 0; i < months; i++) {
    state.month += 1;
    const bill = monthlyBill(ctx, state);
    report.costs += Math.min(bill, state.credits);
    if (bill > state.credits) {
      report.unpaid = true;
      for (const pilot of state.pilots) pilot.nerve = Math.max(5, pilot.nerve - ctx.rules.pilots.unpaidNerve);
    }
    state.credits = Math.max(0, state.credits - bill);
    for (const machine of state.machines) machine.structure = Math.min(1, machine.structure + factionOf(ctx, state).heal);
    for (const pilot of [...state.pilots]) {
      if (age(ctx, pilot)) continue;
      report.retired.push(pilot.name);
      bury(ctx, state, pilot, 'age');
    }
    refreshRecruits(ctx, state);
  }
  refreshOffers(ctx, state);
  if (isStranded(ctx, state)) {
    report.reprieve = state.reprieves > 0;
    if (!report.reprieve) state.status = 'lost';
    else {
      state.reprieves -= 1;
      state.credits += report.granted = ctx.rules.reprieveCredits;
      muster(ctx, state, factionOf(ctx, state).again);
    }
  }
  return report;
}

export const save = (state) => JSON.stringify(state);

/** A saved campaign, or null when the text is not one this version can continue. */
export function load(ctx, text) {
  let state = null;
  try {
    state = JSON.parse(text);
  } catch {
    return null;
  }
  if (state?.version !== ctx.rules.saveVersion || !ctx.rules.factions[state.faction]) return null;
  // Saves from before every pilot had a portrait.
  for (const pilot of [...state.pilots, ...state.recruits]) if (!pilot.named) pilot.look ??= freeLook(ctx, state);
  return state;
}
