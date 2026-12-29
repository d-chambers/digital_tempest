// Pilots: where they come from, how they learn, age and are lost.
import { chance, random, randomInt } from '../core/rng.js';

export const SKILLS = ['gunnery', 'handling', 'nerve'];
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const pick = (rng, list) => list[randomInt(rng, 0, list.length - 1)];

export const traitOf = (ctx, pilot) => ctx.rules.traits[pilot.trait] ?? {};
export const wageOf = (ctx, state, pilot) => Math.round(ctx.rules.factions[state.faction].wage * (traitOf(ctx, pilot).wage ?? 1));

/** What a pilot brings to a battle. */
export function inBattle(ctx, pilot) {
  const { id, name, gunnery, handling, nerve } = pilot;
  const mods = ctx.rules.named.find((each) => each.id === pilot.named)?.mods ?? traitOf(ctx, pilot).mods ?? [];
  return { id, name, named: pilot.named ?? null, gunnery, handling, nerve, mods };
}

/** A portrait that nobody else here has, while there are any left. */
export function freeLook(ctx, state) {
  const { looks } = ctx.rules.pilots, worn = new Set([...state.pilots, ...state.recruits].map((other) => other.look));
  const order = Array.from({ length: looks }, (_, i) => (state.nextId + i) % looks);
  return order.find((look) => !worn.has(look)) ?? order[0];
}

/** An ordinary pilot for hire, with its price. */
export function createPilot(ctx, state) {
  const { rng } = state;
  const faction = ctx.rules.factions[state.faction];
  const words = ctx.story.factions[state.faction].recruits;
  const trait = chance(rng, ctx.rules.pilots.traitChance * 100) ? pick(rng, Object.keys(ctx.rules.traits)) : null;
  const gives = ctx.rules.traits[trait] ?? {};
  const pilot = { id: `p${state.nextId++}`, named: null, look: freeLook(ctx, state), trait, missions: 0, kills: 0, cap: {} };
  // Try for a name nobody in the company has had.
  const known = new Set([...state.pilots, ...state.recruits, ...state.fallen].map((other) => other.name));
  for (let tries = 0; tries < 30 && (!pilot.name || known.has(pilot.name)); tries++) {
    pilot.name = words.numbered ? `${pick(rng, words.first)} ${randomInt(rng, 11, 989)}` : `${pick(rng, words.first)} ${pick(rng, words.last)}`;
  }
  pilot.job = pick(rng, words.jobs);
  // Nor two with the same thing to say, while there are others left.
  const said = new Set([...state.pilots, ...state.recruits].map((other) => other.saying));
  const unsaid = words.sayings.filter((line) => !said.has(line));
  pilot.saying = pick(rng, unsaid.length ? unsaid : words.sayings);
  for (const skill of SKILLS) {
    pilot[skill] = clamp(randomInt(rng, ...faction.skill) + (gives[skill] ?? 0), 5, 95);
    pilot.cap[skill] = clamp(randomInt(rng, ...faction.cap) + (gives[skill] ?? 0), pilot[skill], 99);
  }
  pilot.calm = pilot.nerve;
  pilot.span = Math.round(randomInt(rng, ...faction.span) * (gives.span ?? 1));
  pilot.age = Math.round(pilot.span * (gives.aged ?? random(rng) * 0.25));
  const worth = (pilot.gunnery + pilot.handling + pilot.nerve) / 150;
  pilot.price = Math.round(ctx.rules.pilots.hirePrice * faction.hire * (gives.hire ?? 1) * worth * worth);
  return pilot;
}

/** The pilot with a name that the story mission `after` brings to this faction, or null. */
export function namedPilot(ctx, state, after) {
  const found = ctx.rules.named.find((each) => each.faction === state.faction && each.after === after);
  if (!found) return null;
  const { id, skills, cap, span } = found;
  const pilot = { id: `p${state.nextId++}`, named: id, trait: null, name: ctx.story.named[id].name, missions: 0, kills: 0, cap: {}, span, age: 0, price: 0 };
  SKILLS.forEach((skill, i) => Object.assign(pilot, { [skill]: skills[i], cap: { ...pilot.cap, [skill]: cap[i] } }));
  pilot.calm = pilot.nerve;
  return pilot;
}

export function trainPrice(ctx, pilot, skill) {
  const gap = pilot.cap[skill] - pilot[skill];
  return gap < 1 ? null : Math.round(ctx.rules.pilots.trainPrice * (pilot[skill] / 50) ** 2 * (0.6 + gap / 40));
}

/** What a skill becomes by training it once. */
export const trained = (ctx, pilot, skill) => pilot[skill] + (pilot.cap[skill] - pilot[skill]) * ctx.rules.pilots.trainShare;

export function train(ctx, pilot, skill) {
  pilot[skill] = trained(ctx, pilot, skill);
  if (skill === 'nerve') pilot.calm = Math.max(pilot.calm, pilot.nerve);
}

/** What a pilot takes away from a battle it lived through. */
export function learn(ctx, state, pilot, { won, kills, structure }) {
  const { learn: rate, shaken } = ctx.rules.pilots;
  const trait = traitOf(ctx, pilot);
  const points = (rate.survive + kills * rate.kill * (trait.killLearn ?? 1) + (won ? rate.win : 0)) * ctx.rules.factions[state.faction].learn * (trait.learn ?? 1);
  const each = { gunnery: 0.5, handling: 0.3, nerve: 0.2 };
  for (const skill of SKILLS) pilot[skill] = Math.min(Math.max(pilot[skill], pilot.cap[skill]), pilot[skill] + points * each[skill]);
  pilot.calm = Math.max(pilot.calm, pilot.nerve);
  if (structure < shaken.below) pilot.nerve = Math.max(5, pilot.nerve - shaken.nerve);
  pilot.missions += 1;
  pilot.kills += kills;
}

/** One month older. False when it was the last one. */
export function age(ctx, pilot) {
  const { fadeFrom, fade, rest } = ctx.rules.pilots;
  pilot.age += 1;
  if (pilot.nerve < pilot.calm) pilot.nerve = Math.min(pilot.calm, pilot.nerve + rest);
  if (pilot.age > pilot.span * fadeFrom) {
    for (const skill of SKILLS) pilot[skill] = Math.max(5, pilot[skill] - fade);
    pilot.calm = Math.max(5, pilot.calm - fade);
  }
  return pilot.age < pilot.span;
}

/** Takes a pilot off the books for good, and passes on what its faction lets it pass on. */
export function bury(ctx, state, pilot, cause) {
  state.pilots = state.pilots.filter((other) => other !== pilot);
  for (const machine of state.machines) if (machine.pilot === pilot.id) machine.pilot = null;
  const { name, named, look, job, saying, missions, kills } = pilot;
  state.fallen.push({ name, named, look, job, saying, missions, kills, month: state.month, cause });
  if (cause === 'left') return;
  const { inherit } = ctx.rules.factions[state.faction];
  if (inherit) {
    for (const other of state.pilots) for (const skill of SKILLS) other[skill] += Math.max(0, pilot[skill] - other[skill]) * inherit;
  }
  if (ctx.rules.factions[state.faction].claims && !named) state.claims.push({ saying, heirOf: name });
}
