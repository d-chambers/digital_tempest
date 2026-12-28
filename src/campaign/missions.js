// What is on offer, and the battle each mission turns into.
import { createRng, random, randomInt } from '../core/rng.js';
import { chassisFor, pointsOf, rankOf, unlockRank } from './gear.js';
import { MAP_STYLES, generateMap } from './mapgen.js';
import { inBattle } from './pilots.js';

const pick = (rng, list) => list[randomInt(rng, 0, list.length - 1)];
const sum = (list) => list.reduce((total, value) => total + value, 0);

/** The authored mission that comes next, or undefined after the last. */
export const nextStory = (ctx, state) => ctx.rules.story[state.chapter];

/** Fills the list of contracts and puts the next authored mission on it once the rank allows. */
export function refreshOffers(ctx, state) {
  const { contracts, ranks } = ctx.rules;
  state.offers = state.offers.filter((offer) => offer.story || offer.until > state.month);
  const next = nextStory(ctx, state);
  if (next && state.rank >= next.rank && !state.offers.some((offer) => offer.id === next.id)) {
    const { months, type, foe, strength, style, size, id } = next;
    state.offers.unshift({
      id, story: true, type, months, strength, style, size, risk: null, foe: ctx.rules.factions[state.faction].rivals[foe],
      pay: Math.round(ranks[next.rank].points * contracts.storyPay * (ctx.rules.factions[state.faction].pay ?? 1)), merit: contracts.storyMerit, seed: randomInt(state.rng, 1, 1e9),
    });
  }
  const open = () => state.offers.filter((offer) => !offer.story);
  while (open().length < contracts.offers) {
    const risk = open().some((offer) => offer.risk === 0) ? randomInt(state.rng, 0, contracts.risks.length - 1) : 0;
    state.offers.push(createContract(ctx, state, risk));
  }
}

function createContract(ctx, state, risk) {
  const { rng } = state;
  const { contracts } = ctx.rules;
  const { strength, pay, merit } = contracts.risks[risk];
  // Prefer kinds that are not on the list yet.
  const taken = state.offers.map((offer) => offer.type);
  const fresh = Object.keys(contracts.types).filter((type) => !taken.includes(type));
  const type = pick(rng, (fresh.length ? fresh : Object.keys(contracts.types)).flatMap((each) => Array(contracts.types[each].weight).fill(each)));
  return {
    id: `c${state.nextId++}`, story: false, type, risk, strength, merit, months: randomInt(rng, ...contracts.months),
    foe: pick(rng, ctx.rules.factions[state.faction].rivals), style: pick(rng, MAP_STYLES), size: pick(rng, state.rank < 2 ? ['small', 'medium'] : ['small', 'medium', 'large']),
    words: randomInt(rng, 0, 999), seed: randomInt(rng, 1, 1e9), until: state.month + randomInt(rng, ...contracts.lasts),
    pay: Math.round(rankOf(ctx, state).points * contracts.pay * pay * (ctx.rules.factions[state.faction].pay ?? 1) * contracts.types[type].pay * (0.9 + random(rng) * 0.2) / 10) * 10,
  };
}

/** Enemy strength in points. Easy contracts shrink with a weakened company, so that it can recover. */
export function foePoints(ctx, state, offer) {
  const { mercy, leastPoints } = ctx.rules.contracts;
  const rank = rankOf(ctx, state);
  const full = offer.strength * rank.points * ctx.rules.factions[state.faction].foes * (ctx.rules.difficulties[state.difficulty]?.foes ?? 1);
  if (offer.risk !== 0) return Math.round(full);
  const able = state.machines.map((machine) => pointsOf(ctx, machine) * machine.structure).sort((a, b) => b - a).slice(0, Math.min(rank.units, state.pilots.length));
  return Math.round(Math.max(leastPoints, Math.min(full, sum(able) * mercy)));
}

/** Random standard machines of a faction worth about `points`, at least one and at most `most`. Heavier types appear as the player's rank rises. */
export function foeSquad(ctx, { faction, points, rank, most }, rng) {
  const { content } = ctx;
  const types = new Set(chassisFor(ctx, faction).filter((type) => unlockRank(ctx, type.id) <= rank).map((type) => type.id));
  const loadouts = Object.values(content.loadouts).filter((loadout) => types.has(loadout.chassis));
  const cost = (loadout) => content.chassis[loadout.chassis].cost;
  const least = Math.min(...loadouts.map(cost));
  const squad = [];
  let left = points;
  while (squad.length < most) {
    const fits = loadouts.filter((loadout) => cost(loadout) <= left + least * 0.4);
    if (!fits.length) break;
    // With few places left, only machines big enough to use up the points.
    const need = left / (most - squad.length) * 0.8;
    const big = fits.filter((loadout) => cost(loadout) >= need);
    const chosen = pick(rng, big.length ? big : fits);
    squad.push(chosen);
    left -= cost(chosen);
  }
  return squad.length ? squad : [loadouts.find((loadout) => cost(loadout) === least)];
}

/** Everything createBattle needs. The same offer and squad always give the same battle. */
export function battleSetup(ctx, state, offer, machines) {
  const { goals, sizes, foePilots, maps } = ctx.rules;
  const { content } = ctx;
  const rng = createRng(offer.seed);
  const rank = rankOf(ctx, state);
  const mission = { type: offer.type };
  let points = foePoints(ctx, state, offer);
  if (offer.type === 'survive') mission.rounds = goals.survive[offer.size];
  if (offer.type === 'mine') mission.ore = Math.round(goals.mine.orePerPoint * rank.points);
  if (offer.type === 'mine') mission.perHex = Math.ceil(mission.ore * goals.mine.spread / goals.mine.hexes[offer.size]);
  const buildings = [];
  if (offer.type === 'base') {
    const types = Object.values(content.chassis).filter((type) => type.building && type.faction === offer.foe);
    for (let i = 0; i < goals.base.buildings[offer.size]; i++) buildings.push(types[i % types.length]);
    points = Math.max(points * goals.base.least, points * goals.base.share - sum(buildings.map((type) => type.cost)) * goals.base.counts);
  }
  const map = generateMap(content, {
    ...sizes[offer.size], seed: offer.seed, style: offer.style,
    ore: offer.type === 'mine' ? goals.mine.hexes[offer.size] : 0,
    sites: offer.type === 'recon' ? goals.recon[offer.size] : 0,
  }, maps);
  if (offer.type === 'recon') mission.sites = map.sites;
  const skill = foePilots.from + foePilots.perRank * state.rank;
  const foes = foeSquad(ctx, { faction: offer.foe, points, rank: state.rank, most: goals.mostFoes }, rng).map((loadout, i) => ({
    chassis: loadout.chassis, weapons: loadout.weapons, devices: loadout.devices ?? [], structure: 1, tag: `foe${i}`,
    pilot: { id: `foe${i}`, name: null, gunnery: skill, handling: skill, nerve: skill },
  }));
  buildings.forEach(({ id }, i) => foes.push({ chassis: id, weapons: goals.base.weapons[offer.foe], devices: [], structure: 1, tag: `building${i}` }));
  const mine = machines.map((machine) => ({
    chassis: machine.chassis, weapons: machine.weapons.filter(Boolean), devices: machine.devices, structure: machine.structure, tag: machine.id,
    pilot: inBattle(ctx, state.pilots.find((pilot) => pilot.id === machine.pilot)),
  }));
  // Nobody is shot at in their first battles before they have had a turn.
  return { map, squads: [mine, foes], seed: offer.seed, first: state.rank === 0 ? 0 : offer.seed & 1, mission };
}
