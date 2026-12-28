// A bot that plays through the same commands as a person and uses only what its side can see.
import { distance, directionTo, neighbour } from './hex.js';
import { batteryLeft, canFire, energyLeft, foldProblem, hexAt, hitChance, issue, linked, living, reachable, shieldAt, shotCost, sideFacing, stepsTo, strike, sum, unitById, visibleEnemies } from './battle.js';

/**
 * How a bot treats energy.
 * reserve: reaction shots' worth of energy kept back. minHit: shots less likely than this are not taken.
 * holdBack: keep one ready shot for reactions. wary: how much danger counts when choosing a position.
 */
export const HABITS = {
  spender: { reserve: 0, minHit: 0, wary: 0.5 },
  keeper: { reserve: 2, minHit: 50, holdBack: true, wary: 0.5 },
  judge: { reserve: 1, minHit: 40, wary: 0.5, judge: true },
};

const SHIELD_VALUE = 0.4;

function shotValue(content, unit, target, weaponId, hit, from = unit) {
  const result = strike(content, target, weaponId, sideFacing(target, from));
  let value = result.shield * SHIELD_VALUE + Math.min(result.structure, target.structure);
  if (result.structure >= target.structure) value += content.chassis[target.chassis].cost;
  // Finishing a weakened frame is worth more than starting on a fresh one.
  value *= 1.4 - 0.4 * target.structure / content.chassis[target.chassis].structure;
  return value * hit / 100;
}

function reactionCost(content, unit) {
  return Math.min(...unit.weapons.filter((slot) => slot.ammo !== 0).map((slot) => content.weapons[slot.id].energy || 1).filter((cost) => cost > 5), 60);
}

/** Expected value of the shots the unit could take from a position with this much energy. */
function attackValue(content, battle, unit, place, enemies, energy, habit) {
  const shots = [];
  unit.weapons.forEach((slot) => {
    if (slot.shots <= 0 || slot.ammo === 0) return;
    let best = 0;
    for (const enemy of enemies) {
      const hit = hitChance(content, battle, slot.id, place, enemy);
      if (hit === null || hit < habit.minHit) continue;
      best = Math.max(best, shotValue(content, unit, enemy, slot.id, hit, place));
    }
    if (best > 0) for (let i = 0; i < slot.shots; i++) shots.push({ value: best, cost: content.weapons[slot.id].energy });
  });
  shots.sort((a, b) => b.value / (b.cost + 5) - a.value / (a.cost + 5));
  let total = 0;
  for (const shot of shots) {
    if (shot.cost > energy) continue;
    energy -= shot.cost;
    total += shot.value;
  }
  return total;
}

/** Roughly what the enemies seen could do to the unit here, if they turned to face it. */
function danger(content, battle, unit, place, enemies) {
  let total = 0;
  for (const enemy of enemies) {
    const turned = { q: enemy.q, r: enemy.r, crouched: enemy.crouched, facing: directionTo(enemy, place) };
    const side = sideFacing(place, enemy);
    for (const slot of enemy.weapons) {
      const hit = hitChance(content, battle, slot.id, turned, place);
      if (hit === null) continue;
      // Assume shields are turned toward the threat.
      const result = strike(content, { ...unit, facing: place.facing }, slot.id, side, Math.max(shieldAt(unit, side), sum(unit.shields) / 4));
      total += (result.shield * SHIELD_VALUE + result.structure) * hit / 100;
    }
  }
  return total;
}

/** The order that turns shields toward the enemies, if there are any to turn. */
function* faceShields(unit, enemies) {
  if (unit.shields.length < 6) return;
  const weights = Array(6).fill(enemies.length ? 0.12 : 1);
  for (const enemy of enemies) weights[sideFacing(unit, enemy)] += 1 / Math.max(3, distance(unit, enemy));
  if (!enemies.length) weights[0] = weights[1] = weights[5] = 2;
  yield { type: 'shields', unit: unit.id, weights };
}

/** Every place to end up in: on foot, or by folding. */
function* places(content, battle, unit) {
  yield* reachable(content, battle, unit).values();
  const { rules } = content;
  if (unit.faction !== 'imperion' || !rules.fold || unit.folded || unit.fired || batteryLeft(content, battle, unit) < rules.foldCost) return;
  for (let dq = -rules.foldRange; dq <= rules.foldRange; dq++) {
    for (let dr = -rules.foldRange; dr <= rules.foldRange; dr++) {
      const to = { q: unit.q + dq, r: unit.r + dr };
      if (distance(unit, to) < 2 || foldProblem(content, battle, unit, to)) continue;
      for (let facing = 0; facing < 6; facing++) yield { ...to, facing, cost: rules.foldCost, fold: true };
    }
  }
}

function choosePlace(content, battle, unit, enemies, habit) {
  const goal = battle.seam;
  const type = content.chassis[unit.chassis];
  const reserve = habit.reserve * reactionCost(content, unit);
  const energy = energyLeft(content, battle, unit);
  const wary = habit.wary * (unit.faction === 'hive' ? 0.4 : 1);
  const friends = unit.faction === 'imperion' ? living(battle, unit.side).filter((other) => other !== unit) : [];
  const options = [];
  for (const entry of places(content, battle, unit)) {
    const place = { q: entry.q, r: entry.r, facing: entry.facing, crouched: false, faction: unit.faction };
    const left = energy - entry.cost;
    let score = entry.fold ? -22 : -entry.cost * 0.02;
    const attack = attackValue(content, battle, unit, place, enemies, Math.max(0, left - (habit.judge ? 0 : reserve)), habit);
    score += attack;
    const target = enemies.length ? enemies.reduce((a, b) => (distance(place, a) <= distance(place, b) ? a : b)) : goal;
    if (enemies.length) {
      score -= Math.max(0, distance(place, target) - type.prefer) * 6;
    } else {
      score -= distance(place, target) * 6;
    }
    const off = (directionTo(place, target, place.facing) - place.facing + 6) % 6;
    score -= Math.min(off, 6 - off) * 5;
    // The seam matters more as somebody gets close to winning by it.
    const near = distance(place, battle.seam);
    if (battle.round + 1 >= content.rules.seamRound) score -= Math.max(0, near - content.rules.seamRange) * (2 + Math.max(...battle.score));
    if (friends.length && !friends.some((other) => distance(other, place) <= content.rules.linkRange)) score -= 30;
    if (battle.storms.some((storm) => distance(storm, place) <= 1)) score -= 70;
    // Arriving with nothing left to answer with is a mistake, unless this turn's attack pays for it.
    if (habit.judge) score -= Math.max(0, reserve - left) * (attack > 0 ? 0.3 : 1.5);
    else if (left < reserve) score -= (reserve - left) * 2;
    options.push({ score, place, entry });
  }
  // Danger only lowers a score, so once the best is known the rest need no closer look.
  options.sort((a, b) => b.score - a.score);
  let best = null;
  for (const option of options) {
    if (best && option.score <= best.score) break;
    const score = option.score - (enemies.length ? wary * danger(content, battle, unit, option.place, enemies) : 0);
    if (!best || score > best.score) best = { score, entry: option.entry };
  }
  return best.entry;
}

function* travel(content, battle, unit, entry, seen) {
  if (entry.fold) {
    yield { type: 'fold', unit: unit.id, q: entry.q, r: entry.r, facing: entry.facing };
    return;
  }
  for (const step of stepsTo(entry)) {
    const before = `${unit.q},${unit.r},${unit.facing}`;
    yield { type: 'step', unit: unit.id, step };
    if (!unit.alive || battle.winner !== null || before === `${unit.q},${unit.r},${unit.facing}`) return;
    // Think again when the walk reveals somebody.
    if (visibleEnemies(content, battle, unit.side).some((enemy) => !seen.includes(enemy))) return;
  }
}

function bestShot(content, battle, unit, enemies, habit) {
  const reserve = habit.reserve * reactionCost(content, unit);
  const energy = energyLeft(content, battle, unit);
  const friends = content.rules.relay && !unit.relayed ? linked(content, battle, unit) : [];
  let best = null;
  unit.weapons.forEach((slot, index) => {
    if (slot.shots <= 0 || slot.ammo === 0) return;
    if (habit.holdBack && unit.weapons.reduce((total, other) => total + (other.ammo === 0 ? 0 : other.shots), 0) <= 1) return;
    for (const via of [null, ...(content.weapons[slot.id].relay ? friends : [])]) {
      const cost = shotCost(content, slot, via);
      if (cost > energy || (!habit.judge && cost > 5 && energy - cost < reserve)) continue;
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        const from = via ?? unit;
        const hit = hitChance(content, battle, slot.id, from, enemy);
        if (hit === null || hit < habit.minHit) continue;
        let worth = shotValue(content, unit, enemy, slot.id, hit, from);
        if (content.rules.discharge && enemy.shields.length === 1 && enemy.shields[0] > 0 && distance(from, enemy) === 1) worth -= content.rules.dischargeDamage * 0.7;
        if (worth <= 0) continue;
        const value = worth / (cost + 5);
        if (!best || value > best.value) best = { index, target: enemy.id, via: via?.id, value, worth, cost, hit };
      }
    }
  });
  return best;
}

/** A borrowed extra shot, when it is worth more than half of next turn's reactor. */
function overtime(content, battle, unit, enemies, habit) {
  let best = null;
  unit.weapons.forEach((slot, index) => {
    if (slot.shots > 0 || slot.ammo === 0) return;
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      const hit = hitChance(content, battle, slot.id, unit, enemy);
      if (hit === null) continue;
      const worth = shotValue(content, unit, enemy, slot.id, hit);
      if (!best || worth > best.worth) best = { index, target: enemy.id, worth };
    }
  });
  return best && (!habit.judge || best.worth > 45) ? best : null;
}

/** The hex where a delayed storm is most likely to catch enemies and no friends, or null. */
function stormPoint(content, battle, unit, index, enemies) {
  const { range } = content.weapons[unit.weapons[index].id];
  let best = null;
  for (const enemy of enemies) {
    for (const hex of [enemy, ...[0, 1, 2, 3, 4, 5].map((i) => neighbour(enemy, i))]) {
      if (!hexAt(battle, hex) || distance(unit, hex) > range) continue;
      if (battle.storms.some((storm) => distance(storm, hex) <= 1) || living(battle, unit.side).some((friend) => distance(friend, hex) <= 1)) continue;
      // Slow targets are less likely to walk out of it.
      const value = sum(enemies.filter((other) => distance(other, hex) <= 1).map((other) => content.chassis[other.chassis].move));
      if (!best || value > best.value) best = { q: hex.q, r: hex.r, value };
    }
  }
  return best;
}

/** Plays one whole unit, yielding commands for the caller to issue. */
export function* unitOrders(content, battle, unit, habit) {
  const { rules } = content;
  const type = content.chassis[unit.chassis];
  let enemies = visibleEnemies(content, battle, unit.side);
  const over = () => !unit.alive || battle.winner !== null;
  yield* faceShields(unit, enemies);
  if (unit.crouched && unit.faction === 'hive') {
    // Stay hidden while something is on its way here, but not for ever.
    const nearest = Math.min(99, ...enemies.map((enemy) => distance(unit, enemy)));
    const strikes = nearest * type.move + 25 < unit.reactor;
    if (habit.judge && enemies.length && !strikes && (battle.round + Number(unit.id.slice(1))) % 3 !== 0) return;
  }
  if (unit.crouched) yield { type: 'crouch', unit: unit.id };
  for (let look = 0; look < 2; look++) {
    const seen = enemies;
    yield* travel(content, battle, unit, choosePlace(content, battle, unit, enemies, habit), seen);
    if (over()) return;
    enemies = visibleEnemies(content, battle, unit.side);
    if (!enemies.some((enemy) => !seen.includes(enemy))) break;
  }
  yield* faceShields(unit, enemies);
  const storm = unit.weapons.findIndex((slot) => content.weapons[slot.id].delayed);
  if (storm >= 0 && canFire(content, battle, unit, storm)) {
    const point = stormPoint(content, battle, unit, storm, enemies);
    if (point) yield { type: 'forecast', unit: unit.id, weapon: storm, q: point.q, r: point.r };
  }
  let fired = false;
  for (let guard = 0; guard < 30; guard++) {
    let shot = bestShot(content, battle, unit, enemies, habit);
    if (!shot && unit.faction === 'caldian' && rules.redline && !unit.debt && !unit.repaying && battle.round < rules.maxRounds && habit.reserve < 2) {
      shot = overtime(content, battle, unit, enemies, habit);
      if (!shot) break;
      yield { type: 'redline', unit: unit.id, weapon: shot.index };
    }
    if (!shot) break;
    fired = true;
    yield { type: 'fire', unit: unit.id, weapon: shot.index, target: shot.target, via: shot.via };
    if (over()) return;
    // A shot can cost a spotter or set beasts running, so look again.
    enemies = visibleEnemies(content, battle, unit.side);
  }
  yield* faceShields(unit, enemies);
  if (!enemies.length) return;
  const nearest = enemies.reduce((a, b) => (distance(unit, a) <= distance(unit, b) ? a : b));
  if (unit.faction === 'hive') {
    const child = rules.brood && unit.structure > type.structure * 0.85
      && living(battle, unit.side).some((other) => content.chassis[other.chassis].broods && distance(other, unit) <= rules.broodRange);
    if (unit.brooding !== child) yield { type: 'brood', unit: unit.id, on: child };
    if (habit.judge && rules.dormant && !fired && distance(unit, nearest) > 2 && unit.reactor >= type.crouch) yield { type: 'crouch', unit: unit.id };
  }
  if (unit.faction === 'caldian' && habit.judge && rules.lane && !fired && unit.reactor >= type.crouch + rules.laneCost + reactionCost(content, unit)) {
    const direction = directionTo(unit, nearest, unit.facing);
    if (![0, 1, 5].includes((direction - unit.facing + 6) % 6)) return;
    yield { type: 'crouch', unit: unit.id };
    yield { type: 'lane', unit: unit.id, direction };
  }
}

export function* turnOrders(content, battle, habit) {
  const side = battle.active;
  const waiting = living(battle, side).map((unit) => unit.id);
  while (waiting.length && battle.winner === null) {
    // Whoever is closest to the enemy goes first, so the rest can follow up.
    const enemies = visibleEnemies(content, battle, side);
    const reach = (id) => {
      const unit = unitById(battle, id);
      return enemies.length ? Math.min(...enemies.map((enemy) => distance(unit, enemy))) : 0;
    };
    waiting.sort((a, b) => reach(b) - reach(a) || (a < b ? 1 : -1));
    const unit = unitById(battle, waiting.pop());
    if (unit.alive) yield* unitOrders(content, battle, unit, habit);
  }
}

export function playTurn(content, battle, habit) {
  for (const command of turnOrders(content, battle, habit)) {
    const result = issue(content, battle, command);
    if (!result.ok) throw new Error(`Bot order refused: ${result.reason} ${JSON.stringify(command)}`);
  }
  if (battle.winner === null) issue(content, battle, { type: 'endTurn' });
}
