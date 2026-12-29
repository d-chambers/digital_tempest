// The battle rules of docs/COMBAT.md. State is plain JSON. The only way to change it is `issue`.
import { chance, createRng, randomInt } from '../core/rng.js';
import { between, directionTo, distance, key, neighbour } from './hex.js';

const enemyOf = (side) => 1 - side;

export function offsetToAxial(column, row) {
  return { q: column - (row - (row & 1)) / 2, r: row };
}

/**
 * options: { map, squads: [entry[], entry[]], seed, first, mission }
 * map: an id from content.maps, or a map object of the same shape.
 * entry: a loadout id, or { chassis, weapons, devices, pilot, structure, tag }.
 * mission: { type }, where side 0 is always the one with the task. `seam` { hold: points to win, if not the usual number } hold the middle, `destroy`, `survive` { rounds }, `mine` { ore, perHex: how much each ore hex holds, lift: the most a turn can bring }, `recon` { sites },
 * `base` destroy every building. Any of them can set `maxRounds`, and `relief` { round, squad }: enemies that walk on from their edge at the start of their turn in that round. Until then killing all the others does not win.
 */
export function createBattle(content, options) {
  const map = typeof options.map === 'string' ? content.maps[options.map] : options.map;
  const chars = {};
  for (const type of Object.values(content.terrain)) chars[type.char] = type.id;
  const hexes = {};
  const rows = map.heights.length;
  const columns = map.heights[0].length;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const { q, r } = offsetToAxial(column, row);
      hexes[key(q, r)] = { q, r, height: Number(map.heights[row][column]), terrain: chars[map.terrain[row][column]] };
      if (map.ore?.some((at) => at.q === q && at.r === r)) hexes[key(q, r)].ore = options.mission?.perHex ?? 999;
    }
  }
  const battle = {
    map: map.id, mission: { type: 'seam', ...options.mission }, ore: 0, visited: [], columns, rows, hexes,
    rng: createRng(options.seed ?? 1),
    round: 1, first: options.first ?? 0, active: options.first ?? 0, winner: null, units: [], storms: [], wrecks: [], eaten: [], trails: [], events: [], score: [0, 0], seam: offsetToAxial(columns >> 1, rows >> 1),
  };
  options.squads.forEach((squad, side) => {
    const start = Math.max(0, Math.floor((rows - (squad.length * 2 - 1)) / 2));
    squad.forEach((entry, i) => {
      // One column, then a second one behind it when the first is full.
      const column = start + i * 2 < rows ? 1 : 0;
      const row = column ? start + i * 2 : (start + i * 2) % rows;
      const hex = offsetToAxial(side === 0 ? column : columns - 1 - column, side === 0 ? row : rows - 1 - row);
      battle.units.push(createUnit(content, entry, `${'ab'[side]}${i + 1}`, side, hex, side === 0 ? 0 : 3));
    });
  });
  startTurn(content, battle);
  return battle;
}

// What devices and pilots can change besides the numbers of a chassis. docs/ROSTER.md explains the last group.
const EXTRAS = {
  aim: 0, evade: 0, reactAim: 0, moveCost: 1, energyCost: 1, reach: 0, extract: 0,
  redlineAgain: false, patch: 0, plumb: false, muster: 0, lamp: 0,
  seenAt: 0, leech: 0, splash: 0, lullaby: 0, hideShare: 0, hides: 1, broodCost: 1,
  foldCost: 1, thread: 0, relayCost: 0, sheltered: false, overcast: 0, static: false, storms: 1,
};

/** The numbers of one unit: its chassis, changed by its devices and by the constant part of its pilot. */
export function statsOf(content, chassisId, devices = [], pilot = null) {
  const { cost, name, prefer, ...type } = content.chassis[chassisId];
  const stats = { ...EXTRAS, ...structuredClone(type) };
  for (const id of devices) {
    const device = content.devices[id];
    for (const [field, by] of Object.entries(device.add ?? {})) stats[field] += by;
    for (const [field, by] of Object.entries(device.times ?? {})) stats[field] = field === 'armor' ? { front: stats.armor.front * by, rear: stats.armor.rear * by } : stats[field] * by;
    Object.assign(stats, device.set);
  }
  if (pilot) {
    const { pilotAim, pilotEvade, pilotMove } = content.rules;
    stats.aim += ((pilot.gunnery ?? 50) - 50) * pilotAim;
    stats.evade += ((pilot.handling ?? 50) - 50) * pilotEvade;
    stats.moveCost *= 1 - ((pilot.handling ?? 50) - 50) * pilotMove;
    stats.reactAim += ((pilot.nerve ?? 50) - 50) * pilotAim;
  }
  stats.structure = Math.round(stats.structure);
  return stats;
}

function createUnit(content, entry, id, side, hex, facing) {
  const fit = typeof entry === 'string' ? content.loadouts[entry] : entry;
  const pilot = fit.pilot ?? null;
  const mods = [pilot?.mods ?? []].flat();
  const stats = statsOf(content, fit.chassis, fit.devices, pilot);
  for (const mod of mods) if (!mod.when && mod.structure) stats.structure = Math.round(stats.structure * (1 + mod.structure));
  const structure = stats.structure * (fit.structure ?? 1);
  return {
    id, side, loadout: typeof entry === 'string' ? entry : null, chassis: fit.chassis, q: hex.q, r: hex.r, facing,
    stats, devices: fit.devices ?? [], pilot: pilot && { id: pilot.id, name: pilot.name, named: pilot.named ?? null, nerve: pilot.nerve ?? 50 }, mods, tag: fit.tag ?? null, kills: 0,
    faction: stats.faction, building: Boolean(stats.building), crouched: false, alive: true, structure, ceiling: structure + (stats.structure - structure) / 2,
    // Crouched means dormant for the Hiveswarm.
    debt: 0, repaying: false, lane: null, hide: null, hideToo: null, lunged: false, quiet: false, guarding: false, focus: null, brooding: false, brood: 0, born: false, hidden: false, struckBy: [],
    folded: false, relayed: false, swapped: false, called: false, fired: false, moved: false, left: false, slept: false, fought: false,
    shields: Array(stats.arcs).fill(stats.arcs ? stats.shield / stats.arcs : 0), reactor: stats.reactor - stats.upkeep, battery: stats.battery, fresh: true,
    weapons: fit.weapons.map((weaponId) => {
      const weapon = content.weapons[weaponId];
      return { id: weaponId, shots: weapon.shots, answers: weapon.shots, free: false, ammo: weapon.ammo ?? null, react: true };
    }),
    reactAt: mods.find((mod) => mod.reactAt)?.reactAt ?? content.rules.reactAt, shotAtMovers: [], returnedTo: [],
  };
}

/** The part of a pilot that depends on the moment. Skills count here as they do in `statsOf`. */
function mood(content, battle, unit, field) {
  if (!unit.mods?.length && !unit.pilot) return 0;
  let total = 0;
  for (const mod of unit.mods) if (mod[field] && moodHolds(content, battle, unit, mod.when)) total += mod[field];
  return total;
}

const isHurt = (unit) => unit.structure < unit.stats.structure / 2;

function moodHolds(content, battle, unit, when) {
  const near = (range) => living(battle, unit.side).some((other) => other.id !== unit.id && distance(other, unit) <= range);
  switch (when) {
    case undefined: case null: return true;
    case 'crouched': return unit.crouched;
    case 'hurt': return isHurt(unit);
    case 'alone': return !near(content.rules.aloneRange);
    case 'linked': return near(content.rules.linkRange);
    case 'firstTurn': return battle.round === 1;
    default: throw new Error(`Unknown condition ${when}`);
  }
}

/** Added to the hit chance of a shot by this unit. */
function aimOf(content, battle, unit, reaction) {
  if (!unit.stats) return 0;
  const { rules } = content;
  let aim = unit.stats.aim + mood(content, battle, unit, 'gunnery') * rules.pilotAim;
  // Fear counts once a machine is badly hurt.
  if (unit.pilot && isHurt(unit)) aim -= (100 - Math.min(100, unit.pilot.nerve + mood(content, battle, unit, 'nerve'))) * rules.pilotFear;
  if (reaction) aim += unit.stats.reactAim + mood(content, battle, unit, 'nerve') * rules.pilotAim + Math.max(0, ...helpers(content, battle, unit, 'muster').map((other) => other.stats.muster));
  return aim;
}

const evadeOf = (content, battle, unit) => (unit.stats ? unit.stats.evade + mood(content, battle, unit, 'handling') * content.rules.pilotEvade : 0);

/** Friends close enough to help with something. */
const helpers = (content, battle, unit, field) => living(battle, unit.side).filter((other) => other.stats[field] && other.id !== unit.id && distance(other, unit) <= content.rules.helpRange);

/** How far a weapon reaches when this unit carries it. */
export const rangeOf = (content, weaponId, unit) => content.weapons[weaponId].range + (content.weapons[weaponId].bite ? 0 : unit.stats?.reach ?? 0);

export const unitById = (battle, id) => battle.units.find((unit) => unit.id === id);

// A number for each hex, for the two caches below, which are much faster than string keys. Not part of the state.
// Good for maps up to 128 rows, where the smallest q is at least -64.
const index = (hex) => (hex.q + 64) * 128 + hex.r;

const grids = new WeakMap();
export function hexAt(battle, hex) {
  let grid = grids.get(battle.hexes);
  if (!grid) {
    grid = [];
    for (const each of Object.values(battle.hexes)) grid[index(each)] = each;
    grids.set(battle.hexes, grid);
  }
  return hex.r < 0 || hex.r > 127 ? undefined : grid[index(hex)];
}

export const living = (battle, side) => battle.units.filter((unit) => unit.alive && unit.side === side);
export const unitAt = (battle, hex) => battle.units.find((unit) => unit.alive && unit.q === hex.q && unit.r === hex.r);
export const sum = (list) => list.reduce((total, value) => total + value, 0);

function startTurn(content, battle) {
  const side = battle.active;
  if (side === 1 && battle.mission.relief && battle.round >= battle.mission.relief.round) arrive(content, battle);
  for (const unit of living(battle, side)) {
    // The first turn starts with full stores and nothing to recover.
    if (!unit.fresh) recover(content, battle, unit);
    unit.fresh = false;
    for (const slot of unit.weapons) Object.assign(slot, { shots: content.weapons[slot.id].shots, answers: content.weapons[slot.id].shots, free: false, owed: false });
    for (const slot of unit.weapons) if (content.weapons[slot.id].delayed) slot.shots = unit.stats.storms;
    Object.assign(unit, { slept: unit.crouched, moved: false, shotAtMovers: [], returnedTo: [], lane: null, quiet: false, relayed: false, swapped: false, fired: false });
  }
  for (const unit of living(battle, side)) {
    tend(content, battle, unit);
    unit.folded = false; // only now, for an Eye that has folded cannot be recharged
    giveBirth(content, battle, unit);
  }
  for (const unit of battle.units) Object.assign(unit, { lunged: false, hidden: false, struckBy: [] });
  battle.events.push({ type: 'turn', side, round: battle.round });
  progress(content, battle, side);
  if (battle.winner !== null) return;
  const due = battle.storms.filter((storm) => storm.side === side);
  battle.storms = battle.storms.filter((storm) => storm.side !== side);
  for (const storm of due) if (battle.winner === null) breakStorm(content, battle, storm);
}

/** The rest of the enemy walks on from its own edge: near the middle of it, but not into anybody's arms. */
function arrive(content, battle) {
  const { squad } = battle.mission.relief;
  battle.mission.relief = null;
  const middle = battle.rows >> 1;
  const room = ({ q, r }) => Math.min(5, ...living(battle, 0).map((unit) => distance(unit, { q, r })));
  const edge = Array.from({ length: battle.rows * 2 }, (_, i) => offsetToAxial(battle.columns - 1 - (i % 2), i >> 1)).filter((hex) => !unitAt(battle, hex))
    .sort((a, b) => room(b) - room(a) || Math.abs(a.r - middle) - Math.abs(b.r - middle));
  let number = battle.units.filter((unit) => unit.side === 1).length;
  const units = squad.slice(0, edge.length).map((entry, i) => createUnit(content, entry, `b${++number}`, 1, edge[i], 3));
  battle.units.push(...units);
  battle.events.push({ type: 'relief', units: units.map((unit) => unit.id) });
}

/** Points at the seam that win. */
export const seamPoints = (content, battle) => battle.mission.hold ?? content.rules.seamWin;

/** What a mission counts at the start of a turn. */
function progress(content, battle, side) {
  const { mission } = battle;
  const { rules } = content;
  if (mission.type === 'seam' && battle.round >= rules.seamRound && holdsSeam(content, battle, side)) {
    battle.score[side] += 1;
    battle.events.push({ type: 'seam', side, score: battle.score[side] });
    if (battle.score[side] >= seamPoints(content, battle)) finish(content, battle, side);
  }
}

/** Ore is gathered by whoever ends the turn on it. */
function dig(content, battle) {
  const { mission } = battle;
  const { rules } = content;
  if (mission.type === 'mine') {
    let lift = mission.lift ?? Infinity;
    for (const unit of living(battle, 0)) {
      const hex = hexAt(battle, unit);
      if (unit.crouched || !hex.ore || !lift) continue;
      const ore = Math.min(hex.ore, rules.oreByHand + unit.stats.extract, lift);
      hex.ore -= ore;
      lift -= ore;
      // Drills are heard across the whole field.
      battle.trails.push({ side: 1, q: unit.q, r: unit.r, loud: true });
      battle.ore += ore;
      battle.events.push({ type: 'ore', unit: unit.id, ore, total: battle.ore, gone: !hex.ore, full: !lift });
    }
    if (battle.ore >= mission.ore) finish(content, battle, 0);
  }
}

/**
 * The wrecks a side knows of. One it has never had in sight is not among them, and one that was eaten out of its sight still is.
 * Each wreck is { unit, chassis, q, r, known: [by side 0, by side 1], gone }.
 */
export const wrecksFor = (battle, side) => battle.wrecks.filter((wreck) => wreck.known[side]);

/** Both sides look at the ground they can see, and learn what lies there now. */
function notice(content, battle) {
  for (const wreck of battle.wrecks) {
    for (const side of [0, 1]) if (wreck.known[side] === wreck.gone && sideSees(content, battle, side, { q: wreck.q, r: wreck.r, crouched: false })) wreck.known[side] = !wreck.gone;
  }
  if (battle.wrecks.length) battle.wrecks = battle.wrecks.filter((wreck) => !wreck.gone || wreck.known.includes(true));
}

/** What a side expects eating the wrecks on a hex to mend. A wreck is the only thing that closes a permanent wound. */
export const mealAt = (content, battle, hex, side) => sum(wrecksFor(battle, side).filter((wreck) => wreck.q === hex.q && wreck.r === hex.r).map((wreck) => content.chassis[wreck.chassis].cost * content.rules.eatMends));

/** Eats some wrecks: nobody else can, and a company is paid for them. */
function consume(battle, unit, wrecks, mended = 0) {
  for (const wreck of wrecks) {
    wreck.gone = true;
    battle.eaten.push({ unit: wreck.unit, side: unit.side });
  }
  battle.events.push({ type: 'eat', unit: unit.id, wrecks: wrecks.map((wreck) => wreck.unit), mended });
}

/** Beasts eat the wrecks they end their turn on. */
function eat(content, battle, side) {
  if (!content.rules.eat) return;
  for (const unit of living(battle, side)) {
    const meal = unit.faction === 'hive' && !unit.building ? mealAt(content, battle, unit, side) : 0;
    if (!meal) continue;
    const before = unit.structure;
    unit.ceiling = Math.min(unit.stats.structure, unit.ceiling + meal);
    unit.structure = Math.min(unit.ceiling, unit.structure + meal);
    consume(battle, unit, wrecksFor(battle, side).filter((wreck) => wreck.q === unit.q && wreck.r === unit.r), unit.structure - before);
  }
}

/** Places the side should want to be: what the mission asks for, or the seam. */
export function goalsOf(battle, side) {
  const { mission } = battle;
  let goals = [];
  if (mission.type === 'mine') goals = Object.values(battle.hexes).filter((hex) => hex.ore);
  if (mission.type === 'recon') goals = mission.sites.filter((site, i) => !battle.visited.includes(i));
  if (mission.type === 'base') goals = living(battle, 1).filter((unit) => unit.building);
  return goals.length ? goals : [battle.seam];
}

/** Help from the neighbours: hulls patched by a Sexton, Eyes restored by a Stratus. */
function tend(content, battle, unit) {
  const patch = Math.max(0, ...helpers(content, battle, unit, 'patch').map((other) => other.stats.patch));
  if (patch) unit.structure = Math.max(unit.structure, Math.min(unit.ceiling, unit.structure + patch));
  const overcast = Math.max(0, ...helpers(content, battle, unit, 'overcast').map((other) => other.stats.overcast));
  if (overcast && unit.shields.length === 1 && !unit.folded) unit.shields[0] = Math.min(unit.stats.shield, unit.shields[0] + overcast);
}

/** True when this side alone has an upright unit on the seam. */
export function holdsSeam(content, battle, side) {
  const near = (unit) => !unit.crouched && distance(unit, battle.seam) <= content.rules.seamRange;
  return living(battle, side).some(near) && !living(battle, enemyOf(side)).some(near);
}

function recover(content, battle, unit) {
  const { rules } = content;
  const type = unit.stats;
  const spare = unit.reactor;
  if (unit.faction === 'hive') {
    const mother = unit.brooding && rules.brood
      ? living(battle, unit.side).find((other) => other.stats.broods && distance(other, unit) <= rules.broodRange)
      : null;
    if (mother) mother.brood += spare;
    else if (rules.mend) {
      const sleep = unit.crouched ? rules.sleepMends : 1;
      const song = 1 + Math.max(0, ...helpers(content, battle, unit, 'lullaby').map((other) => other.stats.lullaby));
      unit.structure = Math.min(unit.ceiling, unit.structure + Math.min(rules.mendMax, spare * rules.mendRate) * song * sleep);
    }
  }
  unit.battery = Math.min(type.battery, unit.battery + spare);
  unit.reactor = Math.max(0, type.reactor - type.upkeep - unit.debt);
  unit.repaying = unit.debt > 0;
  unit.debt = 0;
  if (!unit.folded) unit.shields = spreadShields(content, unit, unit.focus ? shieldsAt(unit.focus) : unit.shields, Math.min(type.shield, sum(unit.shields) + type.regen + mood(content, battle, unit, 'regen')));
}

function giveBirth(content, battle, mother) {
  const { rules } = content;
  const cost = rules.broodCost * mother.stats.broodCost;
  if (!rules.brood || !mother.stats.broods || mother.brood < cost || living(battle, mother.side).length >= rules.sideLimit) return;
  const place = [0, 1, 2, 3, 4, 5].map((i) => neighbour(mother, mother.facing + i)).find((hex) => hexAt(battle, hex) && !unitAt(battle, hex));
  if (!place) return;
  mother.brood -= cost;
  const child = createUnit(content, rules.broodChild, `${'ab'[mother.side]}${battle.units.filter((unit) => unit.side === mother.side).length + 1}`, mother.side, place, mother.facing);
  // It is whole, so its power goes to the next birth until somebody decides otherwise.
  Object.assign(child, { born: true, reactor: 0, fresh: false, brooding: true });
  battle.units.push(child);
  battle.events.push({ type: 'born', unit: child.id, by: mother.id });
}

const under = (battle, hex) => battle.storms.filter((storm) => distance(storm, hex) <= 1);

/** What the storms gathering over a unit will do to it if it stays: one `strike` for each, with its side. */
export const stormsOver = (content, battle, unit) => under(battle, unit).map((storm) => stormStrike(content, unit, storm));

export function stormStrike(content, unit, storm) {
  const side = sideFacing(unit, distance(unit, storm) ? storm : neighbour(unit, unit.facing));
  return { side, ...strike(content, unit, storm.weapon, side) };
}

function breakStorm(content, battle, storm) {
  battle.events.push({ type: 'storm', q: storm.q, r: storm.r });
  // Everybody under it is struck at once, so nobody is saved by another's death.
  for (const unit of battle.units.filter((each) => each.alive && distance(each, storm) <= 1)) {
    const { side, shield, structure } = stormStrike(content, unit, storm);
    battle.events.push({ type: 'stormed', unit: unit.id, shield, structure });
    harm(content, battle, unit, storm.weapon, side, 1, unitById(battle, storm.unit));
  }
  checkEnd(content, battle);
}

/** How a unit shares out its shields to face these enemies: most toward the near ones, or forward when there are none. */
export function shieldsToward(unit, enemies) {
  if (!enemies.length) return [2, 2, 1, 1, 1, 2];
  const weights = Array(6).fill(0.12);
  for (const enemy of enemies) weights[sideFacing(unit, enemy)] += 1 / Math.max(3, distance(unit, enemy));
  return weights;
}

/**
 * The weights for a point the shield is drawn toward: [0, 0] is the middle, where every side is the same, and
 * a length of 1 is as far as it goes. The first number points out of the front, the second out of its right side.
 */
export function shieldsAt([x, y]) {
  const far = Math.min(1, Math.hypot(x, y)), way = Math.atan2(y, x);
  // The squares of the cosines on one half of a circle add up to 1.5, whichever way the point lies.
  // Rounded, or a side that should get nothing gets a trace, and with it whatever the full sides cannot hold.
  return [0, 1, 2, 3, 4, 5].map((side) => Math.round(1e6 * (1 - far + far * 4 * Math.max(0, Math.cos(way - side * Math.PI / 3)) ** 2)) / 1e6);
}

/** Turns the shields of a unit told to keep doing so. */
function keepGuard(content, battle, unit) {
  if (unit.guarding) unit.shields = spreadShields(content, unit, shieldsToward(unit, visibleEnemies(content, battle, unit.side)));
}

/** Shares `total` (by default what the unit has) between the six sides by weight, never above the limit for one side. */
export function spreadShields(content, unit, weights, total = sum(unit.shields)) {
  if (unit.shields.length < 6) return unit.shields.map(() => total);
  const limit = unit.stats.shield * content.rules.sideShare;
  const shields = Array(6).fill(0);
  let left = total;
  let open = [0, 1, 2, 3, 4, 5];
  let share = weights.map((weight) => Math.max(0, weight));
  while (left > 1e-6 && open.length) {
    let weight = sum(open.map((i) => share[i]));
    if (weight <= 0) {
      share = Array(6).fill(1);
      weight = open.length;
    }
    const each = left / weight;
    left = 0;
    for (const i of open) {
      shields[i] += each * share[i];
      if (shields[i] > limit) {
        left += shields[i] - limit;
        shields[i] = limit;
      }
    }
    open = open.filter((i) => shields[i] < limit - 1e-6);
  }
  return shields;
}

// ---- Movement

/** The energy to enter `to`, or null when the step is impossible. */
export function stepCost(content, battle, unit, from, to, backward = false) {
  const start = hexAt(battle, from);
  const end = hexAt(battle, to);
  if (!end) return null;
  const climb = end.height - start.height;
  if (Math.abs(climb) > content.rules.maxStep) return null;
  const type = unit.stats;
  if (unit.building) return null;
  // The wind of a gathering storm holds on to whoever is under it.
  return (under(battle, from).length ? content.rules.stormDrag : 1) * (type.move * content.terrain[end.terrain].move + type.climb * Math.max(0, climb)) * (backward ? content.rules.backward : 1) * (type.moveCost + mood(content, battle, unit, 'moveCost'));
}

/** Every position and facing the unit can reach with its reactor, as far as its side knows. Keys are "q,r,facing". */
export function reachable(content, battle, unit, budget = unit.reactor) {
  const start = { q: unit.q, r: unit.r, facing: unit.facing, cost: 0, step: null, from: null };
  const found = new Map([[`${unit.q},${unit.r},${unit.facing}`, start]]);
  if (unit.crouched) return found;
  const taken = new Set([...living(battle, unit.side), ...visibleEnemies(content, battle, unit.side)].filter((other) => other !== unit).map((other) => key(other.q, other.r)));
  const type = unit.stats;
  const queue = [start];
  const offer = (from, q, r, facing, cost, step) => {
    if (cost > budget + 1e-9) return;
    const id = `${q},${r},${facing}`;
    const old = found.get(id);
    if (old && old.cost <= cost + 1e-9) return;
    const next = { q, r, facing, cost, step, from };
    found.set(id, next);
    let i = queue.length;
    while (i > 0 && queue[i - 1].cost < cost) i--;
    queue.splice(i, 0, next);
  };
  while (queue.length) {
    const at = queue.pop();
    if (found.get(`${at.q},${at.r},${at.facing}`) !== at) continue;
    offer(at, at.q, at.r, (at.facing + 1) % 6, at.cost + type.turn, 'right');
    offer(at, at.q, at.r, (at.facing + 5) % 6, at.cost + type.turn, 'left');
    for (const back of [false, true]) {
      const to = neighbour(at, at.facing + (back ? 3 : 0));
      if (taken.has(key(to.q, to.r))) continue;
      const cost = stepCost(content, battle, unit, at, to, back);
      if (cost !== null) offer(at, to.q, to.r, at.facing, at.cost + cost, back ? 'back' : 'forward');
    }
  }
  return found;
}

/** The steps that lead to an entry of `reachable`. */
export function stepsTo(entry) {
  const steps = [];
  for (let at = entry; at.from; at = at.from) steps.push(at.step);
  return steps.reverse();
}

// ---- Sight

/** 0 out of sight, 1 partly covered, 2 clear. Ignores sensor range. */
export function sight(content, battle, from, to) {
  let cache = sights.get(battle.hexes);
  if (!cache) sights.set(battle.hexes, cache = new Map());
  const id = (index(from) * 65536 + index(to)) * 4 + (from.crouched ? 2 : 0) + (to.crouched ? 1 : 0);
  let view = cache.get(id);
  if (view === undefined) cache.set(id, view = look(content, battle, from, to));
  return view;
}

// Ground never changes during a battle, so each line is worked out once. Not part of the state.
const sights = new WeakMap();

function look(content, battle, from, to) {
  const { rules, terrain } = content;
  const a = hexAt(battle, from);
  const b = hexAt(battle, to);
  const size = to.crouched ? rules.crouchHeight : rules.frameHeight;
  const eye = a.height + (from.crouched ? rules.crouchHeight : rules.frameHeight);
  const line = between(from, to);
  let covered = terrain[b.terrain].cover > 0;
  for (let i = 0; i < line.length; i++) {
    const hex = hexAt(battle, line[i]);
    if (!hex) continue;
    const t = (i + 1) / (line.length + 1);
    const top = hex.height + terrain[hex.terrain].cover;
    if (top > eye + (b.height + size - eye) * t + 1e-9) return 0;
    if (top > eye + (b.height + size / 2 - eye) * t + 1e-9) covered = true;
  }
  return covered ? 1 : 2;
}

/** Buildings stand on everybody's map. Anything else must be in sight of somebody. */
export function sideSees(content, battle, side, target) {
  if (target.building) return true;
  return living(battle, side).some((unit) => distance(unit, target) <= seenFrom(content, battle, unit, target) && sight(content, battle, unit, target) > 0);
}

function seenFrom(content, battle, unit, target) {
  const range = unit.stats.sensor + mood(content, battle, unit, 'sensor');
  const limit = target.crouched && target.faction === 'hive' ? content.rules.dormantSeen : target.stats?.seenAt || range;
  return Math.min(range, Math.max(limit, unit.stats.lamp));
}

export const visibleEnemies = (content, battle, side) => living(battle, enemyOf(side)).filter((unit) => sideSees(content, battle, side, unit));

// ---- Firing

/** Hit chance ignoring energy, shots and whether the target is known. `from` and `to` need q, r, facing and crouched. Null when it cannot be hit. */
export function hitChance(content, battle, weaponId, from, to, reaction = false) {
  const { rules } = content;
  const weapon = content.weapons[weaponId];
  if (weapon.delayed) return null;
  const ready = reaction && from.lane !== null && from.lane !== undefined;
  const ambush = from.crouched && from.faction === 'hive';
  const range = distance(from, to);
  if (range === 0 || range > rangeOf(content, weaponId, from) || range < (weapon.minRange ?? 0)) return null;
  const turn = (directionTo(from, to, from.facing) - from.facing + 6) % 6;
  if (turn > 1 && turn < 5) return null;
  const view = sight(content, battle, from, to);
  if (!view && !weapon.indirect) return null;
  const steady = from.stats?.plumb && !from.moved;
  let hit = weapon.accuracy - (steady ? 0 : weapon.falloff * Math.max(0, range - weapon.range / 2));
  hit += aimOf(content, battle, from, reaction) - evadeOf(content, battle, to);
  const above = hexAt(battle, from).height - hexAt(battle, to).height;
  hit += Math.min(rules.heightBonusMax, Math.max(0, above * rules.heightBonus));
  if (view === 1 && !weapon.indirect) hit -= rules.coverPenalty;
  if (to.crouched) hit -= rules.crouchTarget;
  if (from.crouched && !ready && !ambush) hit -= rules.crouchShooter;
  if (reaction && !ready && !ambush) hit -= rules.reactionPenalty;
  return Math.max(rules.minHit, Math.min(rules.maxHit, hit));
}

/** The shield side, counted clockwise from the target's front, that faces `from`. */
export function sideFacing(target, from) {
  return (directionTo(target, from, target.facing) - target.facing + 6) % 6;
}

/** Shield strength against an attack on this side. */
export const shieldAt = (unit, side) => (unit.shields.length === 6 ? unit.shields[side] : unit.shields[0] ?? 0);

/** What one hit does, without changing anything. */
export function strike(content, target, weaponId, side, shield = shieldAt(target, side), scale = 1) {
  const { rules } = content;
  const weapon = content.weapons[weaponId];
  const power = (weapon.shield || weapon.armor * rules.shieldWear) * scale;
  const absorbed = Math.min(shield, power);
  const through = power > 0 ? 1 - absorbed / power : 1;
  const { armor } = target.stats;
  const plate = side === 0 || side === 1 || side === 5 ? armor.front : armor.rear;
  const eased = target.shields.length === 1 && shield > 0 ? rules.eyeEases : 1;
  const raw = (weapon.armor * through + weapon.penetrating * eased) * scale;
  const hardened = rules.hide && weapon.kind && [target.hide, target.hideToo].includes(weapon.kind) ? target.stats.hideShare || rules.hideShare : 1;
  return { shield: absorbed, structure: Math.max(raw * rules.armorFloor, raw - plate) * hardened };
}

/** Living friends whose batteries this machine shares. Empty for other factions. */
export function linked(content, battle, unit) {
  if (unit.faction !== 'imperion' || !content.rules.link) return [];
  return living(battle, unit.side).filter((other) => other.id !== unit.id && other.faction === 'imperion' && distance(other, unit) <= content.rules.linkRange + Math.max(unit.stats.thread, other.stats.thread));
}

export const batteryLeft = (content, battle, unit) => unit.battery + sum(linked(content, battle, unit).map((other) => other.battery));
export const energyLeft = (content, battle, unit) => unit.reactor + batteryLeft(content, battle, unit);

export function drainBatteries(content, battle, unit, amount) {
  const own = Math.min(unit.battery, amount);
  unit.battery -= own;
  amount -= own;
  for (const other of linked(content, battle, unit).sort((a, b) => b.battery - a.battery || (a.id < b.id ? -1 : 1))) {
    const share = Math.min(other.battery, amount);
    other.battery -= share;
    amount -= share;
  }
}

function pay(content, battle, unit, amount) {
  const fromReactor = Math.min(unit.reactor, amount);
  unit.reactor -= fromReactor;
  drainBatteries(content, battle, unit, amount - fromReactor);
}

/** What a shot costs. `via` is the machine it is relayed through, if any. */
const thrift = (content, battle, unit) => unit.stats.energyCost + mood(content, battle, unit, 'energyCost');
export const shotCost = (content, battle, unit, slot, via = null) => (slot.free ? 0 : content.weapons[slot.id].energy * thrift(content, battle, unit) * (via ? unit.stats.relayCost || content.rules.relayCost : 1));
export const answerCost = (content, battle, unit, slot) => content.weapons[slot.id].energy * thrift(content, battle, unit) * content.rules.answerCost;

/** Reactions have shots of their own, so what limits them is the power kept back. */
export function canAnswer(content, battle, unit, index) {
  const slot = unit.weapons[index];
  return slot.react && slot.answers > 0 && slot.ammo !== 0 && energyLeft(content, battle, unit) >= answerCost(content, battle, unit, slot);
}

export function canFire(content, battle, unit, index, via = null) {
  const slot = unit.weapons[index];
  return Boolean(slot) && slot.shots > 0 && slot.ammo !== 0 && energyLeft(content, battle, unit) >= shotCost(content, battle, unit, slot, via);
}

/** Half of every wound is permanent: `ceiling` is as far as the unit can mend. */
function wound(unit, amount) {
  unit.structure -= amount;
  unit.ceiling -= amount / 2;
}

function destroyIfDead(content, battle, unit, by, credit = by) {
  if (unit.structure > 0) return;
  unit.structure = 0;
  unit.alive = false;
  if (credit.side !== unit.side) credit.kills += 1;
  battle.events.push({ type: 'destroyed', unit: unit.id, by: by.id });
  if (!unit.building) battle.wrecks.push({ unit: unit.id, chassis: unit.chassis, q: unit.q, r: unit.r, known: [unit.side === 0, unit.side === 1], gone: false });
  if (unit.faction === 'hive' && by.side !== unit.side && by.alive && content.rules.lunge) lunge(content, battle, unit, by);
}

/** Damage to one unit, and everything that follows from it. */
function harm(content, battle, target, weaponId, side, scale, by, credit = by) {
  const { rules } = content;
  const result = strike(content, target, weaponId, side, undefined, scale);
  const arc = target.shields.length === 6 ? side : 0;
  const before = target.shields[arc] ?? 0;
  if (target.shields.length) target.shields[arc] -= result.shield;
  wound(target, result.structure);
  if (target.faction === 'hive' && !target.hidden) {
    const { kind } = content.weapons[weaponId];
    if (target.stats.hides > 1 && target.hide !== kind) target.hideToo = target.hide;
    Object.assign(target, { hide: kind, hidden: true });
  }
  if (target.faction === 'imperion' && rules.feedback && before > 0 && target.shields[0] <= 1e-6) {
    const losses = linked(content, battle, target).filter((each) => !each.stats.sheltered).map((other) => ({ unit: other.id, loss: Math.min(other.shields[0], rules.feedbackLoss) }));
    for (const { unit, loss } of losses) unitById(battle, unit).shields[0] -= loss;
    battle.events.push({ type: 'feedback', unit: target.id, losses });
  }
  destroyIfDead(content, battle, target, by, credit);
  return result;
}

/** Biting an open Eye hurts the biter. The shock ignores hide, plate and shields. */
function discharge(content, battle, biter, by) {
  wound(biter, content.rules.dischargeDamage);
  battle.events.push({ type: 'discharge', unit: biter.id, by: by.id });
  destroyIfDead(content, battle, biter, by);
}

/** Whoever fires on borrowed power cannot react until its next turn. */
const hush = (unit) => Object.assign(unit, { quiet: true, lane: null });

/** Beasts near a death rush the killer. */
function lunge(content, battle, dead, killer) {
  const { rules } = content;
  for (const beast of living(battle, dead.side)) {
    if (beast.crouched || beast.lunged || distance(beast, dead) > rules.lungeRange) continue;
    // A beast with its teeth in somebody else does not let go.
    if (distance(beast, killer) > 1 && living(battle, killer.side).some((enemy) => distance(enemy, beast) === 1)) continue;
    beast.lunged = true;
    for (let i = 0; i < rules.lungeSteps && distance(beast, killer) > 1; i++) {
      const ahead = directionTo(beast, killer, beast.facing);
      const to = [ahead, ahead + 1, ahead + 5].map((d) => neighbour(beast, d))
        .find((hex) => distance(hex, killer) < distance(beast, killer) && !unitAt(battle, hex) && stepCost(content, battle, beast, beast, hex) !== null);
      if (!to) break;
      beast.q = to.q;
      beast.r = to.r;
    }
    beast.facing = directionTo(beast, killer, beast.facing);
    battle.events.push({ type: 'lunge', unit: beast.id, q: beast.q, r: beast.r, facing: beast.facing });
    const jaws = beast.weapons.findIndex((slot) => content.weapons[slot.id].bite && slot.answers > 0);
    if (rules.lungeBites && jaws >= 0 && killer.alive && battle.winner === null && hitChance(content, battle, beast.weapons[jaws].id, beast, killer, true) !== null) shoot(content, battle, beast, jaws, killer, 'lunge');
  }
}

/** Linked machines strike together: each other one that has already hit this target since the turn began adds force. */
export function concert(content, battle, unit, target) {
  const { rules } = content;
  if (!rules.concert || !target.struckBy.length) return 1;
  return 1 + rules.concert * Math.min(rules.concertMax, linked(content, battle, unit).filter((other) => target.struckBy.includes(other.id)).length);
}

/** How much harder than usual a hit is: from hiding, on borrowed power, down a covered lane, or in concert. */
export function forceOf(content, battle, unit, slot, target, reaction = null) {
  const { rules } = content;
  let force = concert(content, battle, unit, target);
  if (unit.faction === 'hive' && unit.crouched && (unit.slept || reaction !== null)) force *= rules.ambush;
  if (slot.free && reaction === null) force *= rules.redlineForce;
  if (unit.lane !== null && reaction !== null) force *= rules.laneForce;
  return force;
}

function shoot(content, battle, unit, index, target, reaction, via = null) {
  const slot = unit.weapons[index];
  const from = via ?? unit;
  const hit = hitChance(content, battle, slot.id, from, target, reaction !== null);
  // A lunge's bite is pure rage and costs nothing.
  if (reaction !== 'lunge') pay(content, battle, unit, reaction === null ? shotCost(content, battle, unit, slot, via) : answerCost(content, battle, unit, slot));
  const force = forceOf(content, battle, unit, slot, target, reaction);
  if (unit.faction === 'hive') Object.assign(unit, { crouched: false, slept: false });
  unit.fought = true;
  // Whoever is shot at remembers where from, until the end of its next turn.
  battle.trails.push({ side: target.side, q: from.q, r: from.r });
  if (reaction === null) {
    unit.fired = true;
    slot.shots -= 1;
    if (!slot.shots) slot.free = false;
    // Only a frame that uses what the Foreman called in pays for it, and only once.
    if (slot.owed) {
      unit.debt += unit.stats.reactor * content.rules.redlineDebt;
      for (const each of unit.weapons) each.owed = false;
      hush(unit);
    }
  } else {
    slot.answers -= 1;
  }
  if (slot.ammo !== null) slot.ammo -= 1;
  const isHit = chance(battle.rng, hit);
  const event = { type: 'shot', unit: unit.id, via: via?.id ?? null, weapon: slot.id, target: target.id, chance: hit, hit: isHit, reaction, side: null, shield: 0, structure: 0 };
  battle.events.push(event);
  if (isHit && unit.faction === 'imperion' && !target.struckBy.includes(unit.id)) target.struckBy.push(unit.id);
  if (isHit || content.weapons[slot.id].area) {
    event.side = isHit ? sideFacing(target, from) : randomInt(battle.rng, 0, 5);
    const eyeUp = target.shields.length === 1 && target.shields[0] > 0;
    Object.assign(event, harm(content, battle, target, slot.id, event.side, force * (isHit ? 1 : content.rules.nearMiss), from, unit));
    if (isHit && unit.stats.leech && content.weapons[slot.id].bite) {
      event.healed = Math.max(0, Math.min(unit.ceiling - unit.structure, event.structure * unit.stats.leech));
      unit.structure += event.healed;
    }
    if (isHit && unit.stats.splash && !content.weapons[slot.id].bite) {
      const beside = living(battle, target.side).find((other) => other !== target && distance(other, target) === 1);
      if (beside) harm(content, battle, beside, slot.id, sideFacing(beside, target), unit.stats.splash, from, unit);
    }
    if (eyeUp && content.rules.discharge && content.weapons[slot.id].bite) {
      const shocked = target.stats.static ? living(battle, from.side).filter((other) => distance(other, target) === 1) : [from];
      for (const biter of shocked) discharge(content, battle, biter, target);
    }
    checkEnd(content, battle);
  }
}

/** The best shot `unit` could make at `target` in reaction, or null. */
function reactionShot(content, battle, unit, target) {
  if (unit.folded || unit.quiet || (unit.lane !== null && directionTo(unit, target, unit.lane) !== unit.lane)) return null;
  let best = null;
  unit.weapons.forEach((slot, index) => {
    if (!canAnswer(content, battle, unit, index)) return;
    const hit = hitChance(content, battle, slot.id, unit, target, true);
    if (hit === null || hit < unit.reactAt) return;
    const result = strike(content, target, slot.id, sideFacing(target, unit));
    const value = hit * (result.shield * 0.4 + result.structure);
    if (!best || value > best.value) best = { index, value };
  });
  return best;
}

function react(content, battle, unit, target, kind) {
  const used = kind === 'opportunity' ? unit.shotAtMovers : unit.returnedTo;
  const counted = unit.lane === null ? used : [...unit.shotAtMovers, ...unit.returnedTo];
  const spent = counted.filter((id) => id === target.id).length;
  if (battle.winner !== null || battle.round < content.rules.reactionsFrom || !unit.alive || !target.alive || spent >= (unit.lane === null ? 1 : 2)) return;
  if (!sideSees(content, battle, unit.side, target)) return;
  const best = reactionShot(content, battle, unit, target);
  if (!best) return;
  used.push(target.id);
  shoot(content, battle, unit, best.index, target, kind);
}

// ---- Commands

/** Applies a command, or changes nothing and says why: { ok, reason }. */
export function issue(content, battle, command) {
  const result = carryOut(content, battle, command);
  if (result.ok) notice(content, battle);
  return result;
}

function carryOut(content, battle, command) {
  if (battle.winner !== null) return no('battle_over');
  if (command.type === 'endTurn') {
    endTurn(content, battle);
    return { ok: true };
  }
  const unit = unitById(battle, command.unit);
  if (!unit || !unit.alive) return no('no_unit');
  if (unit.side !== battle.active) return no('not_your_turn');
  const type = unit.stats;
  switch (command.type) {
    case 'step': {
      if (unit.crouched) return no('crouched');
      const turning = command.step === 'left' || command.step === 'right';
      let cost = type.turn;
      let to = null;
      if (!turning) {
        const back = command.step === 'back';
        if (!back && command.step !== 'forward') throw new Error(`Unknown step ${command.step}`);
        to = neighbour(unit, unit.facing + (back ? 3 : 0));
        cost = stepCost(content, battle, unit, unit, to, back);
        const there = unitAt(battle, to);
        if (cost === null || (there && knows(content, battle, unit.side, there))) return no('blocked');
        if (there && cost <= unit.reactor + 1e-9) return bump(content, battle, unit, there, cost);
      }
      if (cost > unit.reactor + 1e-9) return no('no_energy');
      unit.reactor = Math.max(0, unit.reactor - cost);
      // What a storm made this step cost on top of the usual.
      const dragged = to && under(battle, unit).length ? cost * (1 - 1 / content.rules.stormDrag) : 0;
      if (to) {
        unit.q = to.q;
        unit.r = to.r;
        unit.moved = true;
        visit(content, battle, unit);
        if (battle.winner !== null) return { ok: true };
      } else {
        unit.facing = (unit.facing + (command.step === 'left' ? 5 : 1)) % 6;
      }
      battle.events.push({ type: 'step', unit: unit.id, step: command.step, q: unit.q, r: unit.r, facing: unit.facing, dragged, free: dragged > 0 && !under(battle, unit).length });
      for (const enemy of living(battle, enemyOf(unit.side))) react(content, battle, enemy, unit, 'opportunity');
      return { ok: true };
    }
    case 'crouch':
      if (unit.faction === 'imperion' || (unit.faction === 'hive' && !content.rules.dormant)) return no('cannot');
      if (unit.reactor < type.crouch) return no('no_energy');
      unit.reactor -= type.crouch;
      unit.crouched = !unit.crouched;
      unit.slept = false;
      unit.lane = null;
      battle.events.push({ type: 'crouch', unit: unit.id, crouched: unit.crouched });
      return { ok: true };
    case 'shields':
      // With a point instead of weights, the shield goes back to that shape at the start of every turn.
      unit.focus = command.focus ? [...command.focus] : null;
      unit.guarding = false;
      unit.shields = spreadShields(content, unit, command.focus ? shieldsAt(command.focus) : command.weights);
      battle.events.push({ type: 'shields', unit: unit.id });
      return { ok: true };
    case 'guard': // keep the shields toward the enemy at the end of every turn
      unit.guarding = command.on;
      unit.focus = null;
      keepGuard(content, battle, unit);
      battle.events.push({ type: 'shields', unit: unit.id });
      return { ok: true };
    case 'reactions':
      if (command.at !== undefined) unit.reactAt = command.at;
      if (command.weapon !== undefined) unit.weapons[command.weapon].react = command.on;
      return { ok: true };
    case 'fire': {
      const target = unitById(battle, command.target);
      if (!target || !target.alive || target.side === unit.side) return no('no_target');
      let via = null;
      if (command.via) {
        via = linked(content, battle, unit).find((other) => other.id === command.via);
        if (!via || !content.rules.relay || unit.relayed || !content.weapons[unit.weapons[command.weapon].id].relay) return no('no_relay');
      }
      if (!canFire(content, battle, unit, command.weapon, via)) return no('cannot_fire');
      if (!sideSees(content, battle, unit.side, target)) return no('not_seen');
      if (hitChance(content, battle, unit.weapons[command.weapon].id, via ?? unit, target) === null) return no('no_shot');
      if (via) unit.relayed = true;
      shoot(content, battle, unit, command.weapon, target, null, via);
      react(content, battle, target, via ?? unit, 'return');
      return { ok: true };
    }
    case 'redline': {
      const slot = unit.weapons[command.weapon];
      if (unit.faction !== 'caldian' || !content.rules.redline || unit.debt || (unit.repaying && !unit.stats.redlineAgain) || battle.round >= content.rules.maxRounds) return no('cannot');
      if (!slot || slot.shots > 0 || slot.ammo === 0) return no('cannot_fire');
      Object.assign(slot, { shots: 1, free: true });
      unit.debt = type.reactor * content.rules.redlineDebt;
      hush(unit);
      battle.events.push({ type: 'redline', unit: unit.id });
      return { ok: true };
    }
    case 'call': {
      const called = callable(content, battle, unit);
      if (!called.length) return no(unit.stats.calls && !unit.called ? 'nothing_spent' : 'cannot');
      unit.called = true;
      for (const { frame, slots } of called) {
        for (const slot of slots) Object.assign(slot, { shots: Math.min(content.weapons[slot.id].shots, slot.ammo ?? Infinity), free: true, owed: true });
      }
      battle.events.push({ type: 'call', unit: unit.id, frames: called.map(({ frame }) => frame.id) });
      return { ok: true };
    }
    case 'swap': {
      const other = unitById(battle, command.with);
      const reason = swapProblem(content, battle, unit, other);
      if (reason) return no(reason);
      drainBatteries(content, battle, unit, content.rules.swapCost);
      const [here, there] = [unit, other].map(({ q, r }) => ({ q, r }));
      Object.assign(unit, there, { swapped: true, moved: true });
      Object.assign(other, here, { moved: true });
      battle.events.push({ type: 'swap', unit: unit.id, with: other.id, from: here, to: there });
      visit(content, battle, unit);
      if (battle.winner === null) visit(content, battle, other);
      return { ok: true };
    }
    case 'lane':
      if (unit.faction !== 'caldian' || !content.rules.lane || unit.building || unit.quiet) return no('cannot');
      if (![0, 1, 5].includes((command.direction - unit.facing + 6) % 6)) return no('no_shot');
      if (unit.reactor < content.rules.laneCost) return no('no_energy');
      unit.reactor -= content.rules.laneCost;
      unit.lane = command.direction;
      battle.events.push({ type: 'lane', unit: unit.id, direction: unit.lane });
      return { ok: true };
    case 'brood':
      if (unit.faction !== 'hive') return no('cannot');
      unit.brooding = command.on;
      return { ok: true };
    case 'fold': {
      const reason = foldProblem(content, battle, unit, command);
      if (reason) return no(reason);
      const there = unitAt(battle, command);
      if (there) return bump(content, battle, unit, there, 0);
      drainBatteries(content, battle, unit, content.rules.foldCost * unit.stats.foldCost);
      Object.assign(unit, { q: command.q, r: command.r, facing: command.facing, folded: true, moved: true });
      battle.events.push({ type: 'fold', unit: unit.id, q: unit.q, r: unit.r, facing: unit.facing });
      visit(content, battle, unit);
      return { ok: true };
    }
    case 'retreat':
      if (!canRetreat(battle, unit)) return no('not_home');
      // Gone from the field but not lost: `left` tells the campaign so.
      Object.assign(unit, { alive: false, left: true });
      battle.events.push({ type: 'retreat', unit: unit.id });
      checkEnd(content, battle);
      return { ok: true };
    case 'forecast': {
      const slot = unit.weapons[command.weapon];
      if (!slot || !content.weapons[slot.id].delayed || !canFire(content, battle, unit, command.weapon)) return no('cannot_fire');
      if (!hexAt(battle, command) || distance(unit, command) > rangeOf(content, slot.id, unit)) return no('no_shot');
      pay(content, battle, unit, shotCost(content, battle, unit, slot));
      slot.shots -= 1;
      unit.fired = true;
      battle.storms.push({ side: unit.side, unit: unit.id, weapon: slot.id, q: command.q, r: command.r });
      battle.events.push({ type: 'forecast', unit: unit.id, q: command.q, r: command.r });
      return { ok: true };
    }
    default:
      throw new Error(`Unknown command ${command.type}`);
  }
}

/** A machine can leave the field for good from the two columns on its own edge. */
export function canRetreat(battle, unit) {
  const column = unit.q + (unit.r - (unit.r & 1)) / 2;
  return !unit.building && !unit.crouched && (unit.side === 0 ? column : battle.columns - 1 - column) < 2;
}

/** Scouting: a site counts as soon as somebody sets foot on it. */
function visit(content, battle, unit) {
  if (battle.mission.type !== 'recon' || unit.side !== 0) return;
  battle.mission.sites.forEach((site, i) => {
    if (battle.visited.includes(i) || distance(site, unit) > 0) return;
    battle.visited.push(i);
    battle.events.push({ type: 'site', unit: unit.id, site: i });
  });
  if (battle.visited.length === battle.mission.sites.length) finish(content, battle, 0);
}

const knows = (content, battle, side, unit) => unit.side === side || sideSees(content, battle, side, unit);

/** Walking or folding into something unseen: it is found out, and the unit stays where it was. */
function bump(content, battle, unit, there, cost) {
  unit.reactor = Math.max(0, unit.reactor - cost);
  there.crouched = false;
  battle.events.push({ type: 'bump', unit: unit.id, into: there.id });
  react(content, battle, there, unit, 'opportunity');
  return { ok: true, bumped: true };
}

/** Why a machine cannot fold to a hex, or null when it can. */
export function foldProblem(content, battle, unit, to) {
  const { rules } = content;
  if (unit.faction !== 'imperion' || unit.building || !rules.fold || unit.folded || unit.fired) return 'cannot';
  if (batteryLeft(content, battle, unit) < rules.foldCost * unit.stats.foldCost) return 'no_energy';
  const there = unitAt(battle, to);
  if (!hexAt(battle, to) || (there && knows(content, battle, unit.side, there))) return 'blocked';
  if (distance(unit, to) > rules.foldRange) return 'no_shot';
  const place = { q: to.q, r: to.r, crouched: false };
  return sideSees(content, battle, unit.side, place) ? null : 'not_seen';
}

/** The frames a Foreman's call would reach, each with the weapons it has spent. Empty when it cannot call. */
export function callable(content, battle, unit) {
  const { rules } = content;
  if (!rules.call || !unit.stats.calls || unit.called || battle.round >= rules.maxRounds) return [];
  return living(battle, unit.side).filter((frame) => !frame.building && distance(frame, unit) <= rules.callRange)
    .map((frame) => ({ frame, slots: frame.weapons.filter((slot) => slot.shots === 0 && slot.ammo !== 0) })).filter(({ slots }) => slots.length);
}

/** Why a machine cannot change places with another, or null when it can. */
export function swapProblem(content, battle, unit, other) {
  if (!content.rules.swap || !unit.stats.swaps || unit.swapped) return 'cannot';
  if (!other || other.building || !linked(content, battle, unit).includes(other)) return 'no_link';
  return batteryLeft(content, battle, unit) < content.rules.swapCost ? 'no_energy' : null;
}

const no = (reason) => ({ ok: false, reason });

function endTurn(content, battle) {
  eat(content, battle, battle.active);
  if (battle.active === 0) dig(content, battle);
  if (battle.winner !== null) return undefined;
  for (const unit of living(battle, battle.active)) keepGuard(content, battle, unit);
  battle.trails = battle.trails.filter((trail) => trail.side !== battle.active);
  battle.active = enemyOf(battle.active);
  if (battle.active === battle.first) battle.round += 1;
  if (battle.mission.type === 'survive' && battle.round > battle.mission.rounds) return finish(content, battle, 0);
  if (battle.round > (battle.mission.maxRounds ?? content.rules.maxRounds)) {
    // Whoever has a task and has not done it in time has failed.
    if (['mine', 'recon', 'base'].includes(battle.mission.type)) return finish(content, battle, 1);
    if (battle.mission.type === 'survive') return finish(content, battle, 0);
    const [a, b] = [0, 1].map((side) => worth(content, battle, side));
    finish(content, battle, Math.abs(a - b) <= content.rules.drawMargin * Math.max(a, b) ? 'draw' : a > b ? 0 : 1);
    return undefined;
  }
  return startTurn(content, battle);
}

/** Gives a battle that an earlier build saved everything that has been added since. */
export function renew(content, battle) {
  for (const list of ['wrecks', 'eaten', 'trails']) battle[list] ??= [];
  for (const unit of battle.units) unit.stats = { ...content.chassis[unit.chassis], ...unit.stats };
  for (const hex of Object.values(battle.hexes)) if (hex.ore === true) hex.ore = 999; // ore did not run out then
  return battle;
}

/** The surviving value of a side: cost scaled by structure left. */
export function worth(content, battle, side) {
  return sum(living(battle, side).filter((unit) => !unit.born).map((unit) => content.chassis[unit.chassis].cost * unit.structure / unit.stats.structure));
}

function checkEnd(content, battle) {
  const a = living(battle, 0).length;
  const b = living(battle, 1).length + (battle.mission.relief?.squad.length ?? 0);
  if (battle.winner !== null) return;
  if (!(a && b)) finish(content, battle, a ? 0 : b ? 1 : 'draw');
  else if (battle.mission.type === 'base' && !living(battle, 1).some((unit) => unit.building)) finish(content, battle, 0);
}

/** The swarm feeds on the field it has won: every enemy wreck beside a beast. */
function feast(content, battle, side) {
  if (!content.rules.eat) return;
  for (const unit of living(battle, side).filter((each) => each.faction === 'hive' && !each.building)) {
    const food = battle.wrecks.filter((wreck) => !wreck.gone && distance(wreck, unit) <= 1 && unitById(battle, wreck.unit).side !== side);
    if (food.length) consume(battle, unit, food);
  }
}

function finish(content, battle, winner) {
  battle.winner = winner;
  if (winner !== 'draw') feast(content, battle, winner);
  battle.events.push({ type: 'end', winner });
}
