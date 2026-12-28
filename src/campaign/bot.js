// Plays the campaign by the same orders as a person, to measure the economy and to look for dead ends.
import { HABITS, playTurn } from '../sim/ai.js';
import { createBattle } from '../sim/battle.js';
import { buyPrice, buyable, changeCost, devicesFor, pointsOf, rankOf, repairPrice, stripValue, strippedGear, unlockRank } from './gear.js';
import { SKILLS, trainPrice } from './pilots.js';
import { embark, idleLoss, monthlyBill, order, settle, unitLimit } from './state.js';

/** Fights a battle with bots on both sides. */
export function autoplay(content, setup) {
  const battle = createBattle(content, setup);
  while (battle.winner === null) playTurn(content, battle, HABITS[battle.active === 0 ? 'careful' : 'judge']);
  return battle;
}

const skill = (pilot) => SKILLS.reduce((total, each) => total + pilot[each], 0);

/** Repairs, hires, buys and trains with what is left after next month's bills, then picks a squad. */
export function manage(ctx, state) {
  const does = (command) => order(ctx, state, command).ok;
  const spare = () => state.credits - monthlyBill(ctx, state) * 1.5;
  for (const machine of [...state.machines].sort((a, b) => a.structure - b.structure)) {
    if (machine.structure < 0.97 && (spare() > repairPrice(ctx, state, machine) || machine.structure < 0.5)) does({ type: 'repair', machine: machine.id });
  }
  const rank = rankOf(ctx, state);
  const wanted = Math.min(ctx.rules.roster.units, unitLimit(ctx, state) + 1);
  const points = () => state.machines.reduce((total, machine) => total + pointsOf(ctx, machine), 0);
  for (let guard = 0; guard < 12; guard++) {
    if (state.machines.length < wanted && points() < rank.points * 1.15) {
      const types = buyable(ctx, state).filter((type) => buyPrice(ctx, state, type.id) < spare());
      // Heavy when there is room for it, and not always the same.
      types.sort((a, b) => b.cost - a.cost);
      const pick = types[(state.machines.length + state.month) % Math.min(3, types.length)];
      if (pick && does({ type: 'buy', chassis: pick.id })) continue;
    }
    if (state.pilots.length < state.machines.length) {
      const recruit = [...state.recruits].sort((a, b) => skill(b) / b.price - skill(a) / a.price).find((each) => each.price <= state.credits);
      if (recruit && does({ type: 'hire', pilot: recruit.id })) continue;
      // No pilots at all and no money for one: a machine has to go.
      const worst = [...state.machines].sort((a, b) => pointsOf(ctx, a) * a.structure - pointsOf(ctx, b) * b.structure)[0];
      if (!state.pilots.length && does({ type: 'sell', machine: worst.id })) continue;
      // The last one can still give up its gear.
      if (!state.pilots.length && stripValue(ctx, state, worst) > 0 && does({ type: 'fit', machine: worst.id, ...strippedGear(ctx, state, worst) })) continue;
    }
    break;
  }
  // The best pilots take the most expensive machines, except that named ones prefer their own.
  const free = [...state.pilots].sort((a, b) => skill(b) - skill(a));
  for (const machine of [...state.machines].sort((a, b) => pointsOf(ctx, b) - pointsOf(ctx, a))) {
    const own = free.findIndex((pilot) => ctx.rules.named.find((each) => each.id === pilot.named)?.chassis === machine.chassis);
    const [pilot] = free.splice(Math.max(0, own), 1);
    if (pilot && machine.pilot !== pilot.id) does({ type: 'assign', machine: machine.id, pilot: pilot.id });
  }
  for (const machine of state.machines) {
    const room = ctx.content.chassis[machine.chassis].slots - machine.devices.length;
    const device = room > 0 && devicesFor(ctx, state, machine.chassis).find((each) => !machine.devices.includes(each.id) && unlockRank(ctx, each.id) <= state.rank);
    if (!device) continue;
    const cost = changeCost(ctx, state, machine, { weapons: machine.weapons, devices: [...machine.devices, device.id] });
    if (cost.credits < spare() * 0.4 && cost.growth <= machine.growth) does({ type: 'fit', machine: machine.id, devices: [...machine.devices, device.id] });
  }
  for (const pilot of free.concat(state.pilots)) {
    const price = trainPrice(ctx, pilot, 'gunnery');
    if (price !== null && price < spare() * 0.15 && pilot.age < pilot.span * 0.6) does({ type: 'train', pilot: pilot.id, skill: 'gunnery' });
  }
  // What would be lost lying idle is better spent on lessons.
  for (const pilot of [...state.pilots].sort((a, b) => a.age / a.span - b.age / b.span)) {
    for (const lesson of SKILLS) if (idleLoss(ctx, state) > 0) does({ type: 'train', pilot: pilot.id, skill: lesson });
  }
  for (const id of [...state.chosen]) does({ type: 'choose', machine: id, on: false });
  for (const machine of [...state.machines].sort((a, b) => pointsOf(ctx, b) * b.structure - pointsOf(ctx, a) * a.structure)) {
    if (machine.pilot && machine.structure > 0.3) does({ type: 'choose', machine: machine.id, on: true });
  }
  for (const machine of state.machines) if (!state.chosen.length && machine.pilot) does({ type: 'choose', machine: machine.id, on: true });
}

/** The mission a careful player would take: the story when in good shape, otherwise what the squad can bear. */
export function chooseOffer(ctx, state) {
  const strength = state.machines.filter((machine) => state.chosen.includes(machine.id)).reduce((total, machine) => total + pointsOf(ctx, machine) * machine.structure, 0) / rankOf(ctx, state).points;
  const story = state.offers.find((offer) => offer.story);
  if (story && strength > Math.min(0.85, story.strength * 1.1)) return story;
  const risk = strength > 0.9 ? 1 : 0;
  const open = state.offers.filter((offer) => !offer.story && offer.risk <= risk);
  // Bases are where squads die, so they have to pay for it.
  const appeal = (offer) => (offer.pay / offer.months) * (offer.type === 'base' ? 0.4 : 1);
  return open.reduce((a, b) => (appeal(a) >= appeal(b) ? a : b));
}

/** Plays until the campaign ends or `limit` missions are over. `watch` is called with every report. */
export function playCampaign(ctx, state, { limit = 80, watch = () => {}, fight = autoplay } = {}) {
  for (let i = 0; i < limit && state.status === 'active'; i++) {
    manage(ctx, state);
    if (!state.chosen.length) {
      order(ctx, state, { type: 'wait' });
      continue;
    }
    const { setup } = embark(ctx, state, chooseOffer(ctx, state).id);
    const battle = fight(ctx.content, setup);
    watch(settle(ctx, state, battle), battle);
  }
  return state;
}
