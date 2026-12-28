// The battle rules of docs/COMBAT.md. State is plain JSON. The only way to change it is `issue`.
import { chance, createRng, randomInt } from '../core/rng.js';
import { between, directionTo, distance, key, neighbour } from './hex.js';

const enemyOf = (side) => 1 - side;

export function offsetToAxial(column, row) {
  return { q: column - (row - (row & 1)) / 2, r: row };
}

/** options: { map, squads: [loadoutId[], loadoutId[]], seed, first } */
export function createBattle(content, options) {
  const map = content.maps[options.map];
  const chars = {};
  for (const type of Object.values(content.terrain)) chars[type.char] = type.id;
  const hexes = {};
  const rows = map.heights.length;
  const columns = map.heights[0].length;
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const { q, r } = offsetToAxial(column, row);
      hexes[key(q, r)] = { q, r, height: Number(map.heights[row][column]), terrain: chars[map.terrain[row][column]] };
    }
  }
  const battle = {
    map: options.map, columns, rows, hexes,
    rng: createRng(options.seed ?? 1),
    round: 1, first: options.first ?? 0, active: options.first ?? 0, winner: null, units: [], storms: [], events: [], score: [0, 0], seam: offsetToAxial(columns >> 1, rows >> 1),
  };
  options.squads.forEach((squad, side) => {
    const start = Math.max(0, Math.floor((rows - (squad.length * 2 - 1)) / 2));
    squad.forEach((loadoutId, i) => {
      // One column, then a second one behind it when the first is full.
      const column = start + i * 2 < rows ? 1 : 0;
      const row = column ? start + i * 2 : (start + i * 2) % rows;
      const hex = offsetToAxial(side === 0 ? column : columns - 1 - column, side === 0 ? row : rows - 1 - row);
      battle.units.push(createUnit(content, loadoutId, `${'ab'[side]}${i + 1}`, side, hex, side === 0 ? 0 : 3));
    });
  });
  startTurn(content, battle);
  return battle;
}

function createUnit(content, loadoutId, id, side, hex, facing) {
  const loadout = content.loadouts[loadoutId];
  const type = content.chassis[loadout.chassis];
  return {
    id, side, loadout: loadoutId, chassis: loadout.chassis, q: hex.q, r: hex.r, facing,
    faction: type.faction, crouched: false, alive: true, structure: type.structure, ceiling: type.structure,
    // Crouched means dormant for the Hiveswarm.
    debt: 0, repaying: false, lane: null, hide: null, lunged: false, brooding: false, brood: 0, born: false, hidden: false,
    folded: false, relayed: false, fired: false,
    shields: Array(type.arcs).fill(type.arcs ? type.shield / type.arcs : 0), reactor: type.reactor, battery: type.battery, fresh: true,
    weapons: loadout.weapons.map((weaponId) => {
      const weapon = content.weapons[weaponId];
      return { id: weaponId, shots: weapon.shots, answers: weapon.shots, free: false, ammo: weapon.ammo ?? null, react: true };
    }),
    reactAt: content.rules.reactAt, shotAtMovers: [], returnedTo: [],
  };
}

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
  for (const unit of living(battle, side)) {
    // The first turn starts with full stores and nothing to recover.
    if (!unit.fresh) recover(content, battle, unit);
    unit.fresh = false;
    for (const slot of unit.weapons) Object.assign(slot, { shots: content.weapons[slot.id].shots, answers: content.weapons[slot.id].shots, free: false });
    Object.assign(unit, { shotAtMovers: [], returnedTo: [], lane: null, folded: false, relayed: false, fired: false });
  }
  for (const unit of living(battle, side)) giveBirth(content, battle, unit);
  for (const unit of battle.units) Object.assign(unit, { lunged: false, hidden: false });
  battle.events.push({ type: 'turn', side, round: battle.round });
  if (battle.round >= content.rules.seamRound && holdsSeam(content, battle, side)) {
    battle.score[side] += 1;
    battle.events.push({ type: 'seam', side, score: battle.score[side] });
    if (battle.score[side] >= content.rules.seamWin) return finish(battle, side);
  }
  const due = battle.storms.filter((storm) => storm.side === side);
  battle.storms = battle.storms.filter((storm) => storm.side !== side);
  for (const storm of due) if (battle.winner === null) breakStorm(content, battle, storm);
}

/** True when this side alone has an upright unit on the seam. */
export function holdsSeam(content, battle, side) {
  const near = (unit) => !unit.crouched && distance(unit, battle.seam) <= content.rules.seamRange;
  return living(battle, side).some(near) && !living(battle, enemyOf(side)).some(near);
}

function recover(content, battle, unit) {
  const { rules } = content;
  const type = content.chassis[unit.chassis];
  const spare = unit.reactor;
  if (unit.faction === 'hive') {
    const mother = unit.brooding && rules.brood
      ? living(battle, unit.side).find((other) => content.chassis[other.chassis].broods && distance(other, unit) <= rules.broodRange)
      : null;
    if (mother) mother.brood += spare;
    else if (rules.mend) unit.structure = Math.min(unit.ceiling, unit.structure + Math.min(rules.mendMax, spare * rules.mendRate));
  }
  unit.battery = Math.min(type.battery, unit.battery + spare);
  unit.reactor = type.reactor - type.upkeep - unit.debt;
  unit.repaying = unit.debt > 0;
  unit.debt = 0;
  if (!unit.folded) unit.shields = spreadShields(content, unit, unit.shields, Math.min(type.shield, sum(unit.shields) + type.regen));
}

function giveBirth(content, battle, mother) {
  const { rules } = content;
  if (!rules.brood || mother.brood < rules.broodCost || living(battle, mother.side).length >= rules.sideLimit) return;
  const place = [0, 1, 2, 3, 4, 5].map((i) => neighbour(mother, mother.facing + i)).find((hex) => hexAt(battle, hex) && !unitAt(battle, hex));
  if (!place) return;
  mother.brood -= rules.broodCost;
  const child = createUnit(content, rules.broodChild, `${'ab'[mother.side]}${battle.units.filter((unit) => unit.side === mother.side).length + 1}`, mother.side, place, mother.facing);
  Object.assign(child, { born: true, reactor: 0, fresh: false });
  battle.units.push(child);
  battle.events.push({ type: 'born', unit: child.id, by: mother.id });
}

function breakStorm(content, battle, storm) {
  battle.events.push({ type: 'storm', q: storm.q, r: storm.r });
  // Everybody under it is struck at once, so nobody is saved by another's death.
  for (const unit of battle.units.filter((each) => each.alive && distance(each, storm) <= 1)) {
    const from = distance(unit, storm) ? storm : neighbour(unit, unit.facing);
    harm(content, battle, unit, storm.weapon, sideFacing(unit, from), 1, unitById(battle, storm.unit));
  }
  checkEnd(battle);
}

/** Shares `total` (by default what the unit has) between the six sides by weight, never above the limit for one side. */
export function spreadShields(content, unit, weights, total = sum(unit.shields)) {
  if (unit.shields.length < 6) return unit.shields.map(() => total);
  const limit = content.chassis[unit.chassis].shield * content.rules.sideShare;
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
  const type = content.chassis[unit.chassis];
  return (type.move * content.terrain[end.terrain].move + type.climb * Math.max(0, climb)) * (backward ? content.rules.backward : 1);
}

/** Every position and facing the unit can reach with its reactor, as far as its side knows. Keys are "q,r,facing". */
export function reachable(content, battle, unit, budget = unit.reactor) {
  const start = { q: unit.q, r: unit.r, facing: unit.facing, cost: 0, step: null, from: null };
  const found = new Map([[`${unit.q},${unit.r},${unit.facing}`, start]]);
  if (unit.crouched) return found;
  const taken = new Set([...living(battle, unit.side), ...visibleEnemies(content, battle, unit.side)].filter((other) => other !== unit).map((other) => key(other.q, other.r)));
  const type = content.chassis[unit.chassis];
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

export function sideSees(content, battle, side, target) {
  return living(battle, side).some((unit) => distance(unit, target) <= seenFrom(content, unit, target) && sight(content, battle, unit, target) > 0);
}

function seenFrom(content, unit, target) {
  const range = content.chassis[unit.chassis].sensor;
  return target.crouched && target.faction === 'hive' ? Math.min(range, content.rules.dormantSeen) : range;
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
  if (range === 0 || range > weapon.range || range < (weapon.minRange ?? 0)) return null;
  const turn = (directionTo(from, to, from.facing) - from.facing + 6) % 6;
  if (turn > 1 && turn < 5) return null;
  const view = sight(content, battle, from, to);
  if (!view && !weapon.indirect) return null;
  let hit = weapon.accuracy - weapon.falloff * Math.max(0, range - weapon.range / 2);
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
  const armor = content.chassis[target.chassis].armor;
  const plate = side === 0 || side === 1 || side === 5 ? armor.front : armor.rear;
  const eased = target.shields.length === 1 && shield > 0 ? rules.eyeEases : 1;
  const raw = (weapon.armor * through + weapon.penetrating * eased) * scale;
  const hardened = rules.hide && target.hide === weapon.kind ? rules.hideShare : 1;
  return { shield: absorbed, structure: Math.max(raw * rules.armorFloor, raw - plate) * hardened };
}

/** Living friends whose batteries this machine shares. Empty for other factions. */
export function linked(content, battle, unit) {
  if (unit.faction !== 'imperion' || !content.rules.link) return [];
  return living(battle, unit.side).filter((other) => other !== unit && other.faction === 'imperion' && distance(other, unit) <= content.rules.linkRange);
}

export const batteryLeft = (content, battle, unit) => unit.battery + sum(linked(content, battle, unit).map((other) => other.battery));
export const energyLeft = (content, battle, unit) => unit.reactor + batteryLeft(content, battle, unit);

function drainBatteries(content, battle, unit, amount) {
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

export const shotCost = (content, slot, via) => (slot.free ? 0 : content.weapons[slot.id].energy * (via ? content.rules.relayCost : 1));
export const answerCost = (content, slot) => content.weapons[slot.id].energy * content.rules.answerCost;

/** Reactions have shots of their own, so what limits them is the power kept back. */
export function canAnswer(content, battle, unit, index) {
  const slot = unit.weapons[index];
  return slot.react && slot.answers > 0 && slot.ammo !== 0 && energyLeft(content, battle, unit) >= answerCost(content, slot);
}

export function canFire(content, battle, unit, index, via = null) {
  const slot = unit.weapons[index];
  return Boolean(slot) && slot.shots > 0 && slot.ammo !== 0 && energyLeft(content, battle, unit) >= shotCost(content, slot, via);
}

/** Half of every wound is permanent: `ceiling` is as far as the unit can mend. */
function wound(unit, amount) {
  unit.structure -= amount;
  unit.ceiling -= amount / 2;
}

function destroyIfDead(content, battle, unit, by) {
  if (unit.structure > 0) return;
  unit.structure = 0;
  unit.alive = false;
  battle.events.push({ type: 'destroyed', unit: unit.id, by: by.id });
  if (unit.faction === 'hive' && by.side !== unit.side && by.alive && content.rules.lunge) lunge(content, battle, unit, by);
}

/** Damage to one unit, and everything that follows from it. */
function harm(content, battle, target, weaponId, side, scale, by) {
  const { rules } = content;
  const result = strike(content, target, weaponId, side, undefined, scale);
  const arc = target.shields.length === 6 ? side : 0;
  const before = target.shields[arc] ?? 0;
  if (target.shields.length) target.shields[arc] -= result.shield;
  wound(target, result.structure);
  if (target.faction === 'hive' && !target.hidden) Object.assign(target, { hide: content.weapons[weaponId].kind, hidden: true });
  if (target.faction === 'imperion' && rules.feedback && before > 0 && target.shields[0] <= 1e-6) {
    for (const other of linked(content, battle, target)) other.shields[0] = Math.max(0, other.shields[0] - rules.feedbackLoss);
    battle.events.push({ type: 'feedback', unit: target.id });
  }
  destroyIfDead(content, battle, target, by);
  return result;
}

/** Biting an open Eye hurts the biter. The shock ignores hide, plate and shields. */
function discharge(content, battle, biter, by) {
  wound(biter, content.rules.dischargeDamage);
  battle.events.push({ type: 'discharge', unit: biter.id, by: by.id });
  destroyIfDead(content, battle, biter, by);
}

/** Beasts near a death rush the killer. */
function lunge(content, battle, dead, killer) {
  const { rules } = content;
  for (const beast of living(battle, dead.side)) {
    if (beast.crouched || beast.lunged || distance(beast, dead) > rules.lungeRange) continue;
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
  }
}

function shoot(content, battle, unit, index, target, reaction, via = null) {
  const slot = unit.weapons[index];
  const from = via ?? unit;
  const hit = hitChance(content, battle, slot.id, from, target, reaction !== null);
  pay(content, battle, unit, reaction === null ? shotCost(content, slot, via) : answerCost(content, slot));
  if (unit.faction === 'hive') unit.crouched = false;
  if (reaction === null) {
    unit.fired = true;
    slot.shots -= 1;
    slot.free = false;
  } else {
    slot.answers -= 1;
  }
  if (slot.ammo !== null) slot.ammo -= 1;
  const isHit = chance(battle.rng, hit);
  const event = { type: 'shot', unit: unit.id, via: via?.id ?? null, weapon: slot.id, target: target.id, chance: hit, hit: isHit, reaction, side: null, shield: 0, structure: 0 };
  battle.events.push(event);
  if (isHit || content.weapons[slot.id].area) {
    event.side = isHit ? sideFacing(target, from) : randomInt(battle.rng, 0, 5);
    const eyeUp = target.shields.length === 1 && target.shields[0] > 0;
    Object.assign(event, harm(content, battle, target, slot.id, event.side, isHit ? 1 : content.rules.nearMiss, from));
    if (eyeUp && content.rules.discharge && content.weapons[slot.id].bite) discharge(content, battle, from, target);
    checkEnd(battle);
  }
}

/** The best shot `unit` could make at `target` in reaction, or null. */
function reactionShot(content, battle, unit, target) {
  if (unit.folded || (unit.lane !== null && directionTo(unit, target, unit.lane) !== unit.lane)) return null;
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
  if (battle.winner !== null) return no('battle_over');
  if (command.type === 'endTurn') {
    endTurn(content, battle);
    return { ok: true };
  }
  const unit = unitById(battle, command.unit);
  if (!unit || !unit.alive) return no('no_unit');
  if (unit.side !== battle.active) return no('not_your_turn');
  const type = content.chassis[unit.chassis];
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
      if (to) {
        unit.q = to.q;
        unit.r = to.r;
      } else {
        unit.facing = (unit.facing + (command.step === 'left' ? 5 : 1)) % 6;
      }
      battle.events.push({ type: 'step', unit: unit.id, step: command.step, q: unit.q, r: unit.r, facing: unit.facing });
      for (const enemy of living(battle, enemyOf(unit.side))) react(content, battle, enemy, unit, 'opportunity');
      return { ok: true };
    }
    case 'crouch':
      if (unit.faction === 'imperion' || (unit.faction === 'hive' && !content.rules.dormant)) return no('cannot');
      if (unit.reactor < type.crouch) return no('no_energy');
      unit.reactor -= type.crouch;
      unit.crouched = !unit.crouched;
      unit.lane = null;
      battle.events.push({ type: 'crouch', unit: unit.id, crouched: unit.crouched });
      return { ok: true };
    case 'shields':
      unit.shields = spreadShields(content, unit, command.weights);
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
      if (unit.faction !== 'caldian' || !content.rules.redline || unit.debt || unit.repaying || battle.round >= content.rules.maxRounds) return no('cannot');
      if (!slot || slot.shots > 0 || slot.ammo === 0) return no('cannot_fire');
      Object.assign(slot, { shots: 1, free: true });
      unit.debt = type.reactor * content.rules.redlineDebt;
      battle.events.push({ type: 'redline', unit: unit.id });
      return { ok: true };
    }
    case 'lane':
      if (unit.faction !== 'caldian' || !content.rules.lane || !unit.crouched) return no('cannot');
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
      drainBatteries(content, battle, unit, content.rules.foldCost);
      Object.assign(unit, { q: command.q, r: command.r, facing: command.facing, folded: true });
      battle.events.push({ type: 'fold', unit: unit.id, q: unit.q, r: unit.r, facing: unit.facing });
      return { ok: true };
    }
    case 'forecast': {
      const slot = unit.weapons[command.weapon];
      if (!slot || !content.weapons[slot.id].delayed || !canFire(content, battle, unit, command.weapon)) return no('cannot_fire');
      if (!hexAt(battle, command) || distance(unit, command) > content.weapons[slot.id].range) return no('no_shot');
      pay(content, battle, unit, content.weapons[slot.id].energy);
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
  if (unit.faction !== 'imperion' || !rules.fold || unit.folded || unit.fired) return 'cannot';
  if (batteryLeft(content, battle, unit) < rules.foldCost) return 'no_energy';
  const there = unitAt(battle, to);
  if (!hexAt(battle, to) || (there && knows(content, battle, unit.side, there))) return 'blocked';
  if (distance(unit, to) > rules.foldRange) return 'no_shot';
  const place = { q: to.q, r: to.r, crouched: false };
  return sideSees(content, battle, unit.side, place) ? null : 'not_seen';
}

const no = (reason) => ({ ok: false, reason });

function endTurn(content, battle) {
  battle.active = enemyOf(battle.active);
  if (battle.active === battle.first) battle.round += 1;
  if (battle.round > content.rules.maxRounds) {
    const [a, b] = [0, 1].map((side) => worth(content, battle, side));
    finish(battle, Math.abs(a - b) <= content.rules.drawMargin * Math.max(a, b) ? 'draw' : a > b ? 0 : 1);
    return;
  }
  startTurn(content, battle);
}

/** The surviving value of a side: cost scaled by structure left. */
export function worth(content, battle, side) {
  return sum(living(battle, side).filter((unit) => !unit.born).map((unit) => content.chassis[unit.chassis].cost * unit.structure / content.chassis[unit.chassis].structure));
}

function checkEnd(battle) {
  const [a, b] = [0, 1].map((side) => living(battle, side).length);
  if (battle.winner === null && !(a && b)) finish(battle, a ? 0 : b ? 1 : 'draw');
}

function finish(battle, winner) {
  battle.winner = winner;
  battle.events.push({ type: 'end', winner });
}
