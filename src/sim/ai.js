// A bot that plays through the same commands as a person and uses only what its side can see.
import { distance, directionTo, neighbour } from './hex.js';
import { answerCost, batteryLeft, callable, canFire, canRetreat, forceOf, energyLeft, foldProblem, hexAt, hitChance, issue, linked, offsetToAxial, goalsOf, living, mealAt, rangeOf, reachable, shieldAt, shieldsToward, shotCost, sideFacing, stepsTo, stormStrike, stormsOver, strike, sum, swapProblem, unitById, visibleEnemies } from './battle.js';

/**
 * How a bot treats energy.
 * reserve: reaction shots' worth of energy kept back. minHit: shots less likely than this are not taken.
 * judge: weigh every shot against what the power could do later. expects: how far enemies are thought to come,
 * trust: how likely a reaction is, charge: the worth of one stored power.
 * loan: what a borrowed shot must bring above the reactions it costs. Without it, every loan is taken.
 * zeal: how much more than usual the goal of the mission counts.
 * holdBack: keep one ready shot for reactions. wary: how much danger counts when choosing a position.
 */
export const HABITS = {
  spender: { reserve: 0, minHit: 0, wary: 0.5, hold: 0 },
  keeper: { reserve: 2, minHit: 50, holdBack: true, wary: 0.5, hold: 0 },
  // Like the judge, but takes badly hurt machines home. For whoever has to pay for them.
  careful: { reserve: 0, minHit: 0, wary: 0.6, judge: true, expects: 2, trust: 0.7, charge: 0.3, loan: 45, hold: 6, fleesAt: 0.35 },
  judge: { reserve: 0, minHit: 0, wary: 0.5, judge: true, expects: 2, trust: 0.7, charge: 0.3, loan: 45, hold: 6 },
};

const SHIELD_VALUE = 0.4;
// How far away an attacker that has vanished is still worth looking for.
const SEARCH = 10;

function shotValue(content, unit, target, weaponId, hit, from = unit) {
  const result = strike(content, target, weaponId, sideFacing(target, from));
  let value = result.shield * SHIELD_VALUE + Math.min(result.structure, target.structure);
  if (result.structure >= target.structure) value += content.chassis[target.chassis].cost;
  // Finishing a weakened frame is worth more than starting on a fresh one.
  value *= 1.4 - 0.4 * target.structure / target.stats.structure;
  return value * hit / 100;
}

function reactionCost(content, unit) {
  return Math.min(...unit.weapons.filter((slot) => slot.ammo !== 0).map((slot) => content.weapons[slot.id].energy || 1).filter((cost) => cost > 5), 60);
}

/** The shots the unit could take from a position, best value for power first. */
function attackShots(content, battle, unit, place, enemies, habit) {
  const shots = [];
  unit.weapons.forEach((slot) => {
    if (slot.shots <= 0 || slot.ammo === 0) return;
    let best = 0;
    for (const enemy of enemies) {
      const hit = hitChance(content, battle, slot.id, place, enemy);
      if (hit === null || hit < habit.minHit) continue;
      best = Math.max(best, shotValue(content, unit, enemy, slot.id, hit, place));
    }
    if (best > 0) for (let i = 0; i < slot.shots; i++) shots.push({ value: best, cost: shotCost(content, battle, unit, slot) });
  });
  return shots.sort(byThrift);
}

const byThrift = (a, b) => b.value / (b.cost + 5) - a.value / (a.cost + 5);

/** The reactions a unit left here can expect: an enemy close by will probably move or shoot, and draw one. */
function answerShots(content, battle, unit, place, enemies, habit) {
  if (battle.round + 1 < content.rules.reactionsFrom || unit.quiet) return [];
  const answers = [];
  for (const enemy of enemies) {
    let best = null;
    for (const slot of unit.weapons) {
      const weapon = content.weapons[slot.id];
      if (!slot.react || slot.ammo === 0 || weapon.delayed) continue;
      const range = distance(place, enemy);
      const turn = (directionTo(place, enemy, place.facing) - place.facing + 6) % 6;
      if (range > rangeOf(content, slot.id, unit) + habit.expects || (turn > 1 && turn < 5)) continue;
      const hit = hitChance(content, battle, slot.id, place, enemy, true) ?? 55;
      if (hit < unit.reactAt) continue;
      const value = shotValue(content, unit, enemy, slot.id, hit, place) * habit.trust;
      const cost = answerCost(content, battle, unit, slot);
      if (!best || value > best.value) best = { value, cost };
    }
    if (best) answers.push(best);
  }
  return answers.sort(byThrift);
}

/** Buys shots from a list in order. Returns what they are worth and the power left. */
function buy(shots, energy) {
  let value = 0;
  for (const shot of shots) {
    if (shot.cost > energy) continue;
    energy -= shot.cost;
    value += shot.value;
  }
  return { value, energy };
}

/** What power still unspent when the next turn starts is worth: charge for later, or flesh mended. */
function keptValue(content, unit, energy, habit) {
  if (unit.faction === 'hive') return content.rules.mend ? Math.min(unit.ceiling - unit.structure, content.rules.mendMax, energy * content.rules.mendRate) : 0;
  return Math.min(energy, unit.stats.battery) * habit.charge;
}

/** How much power to keep back here, and what the whole turn is then worth. */
function weigh(content, battle, unit, place, enemies, energy, habit) {
  const attacks = attackShots(content, battle, unit, place, enemies, habit);
  if (!habit.judge) {
    const keep = habit.reserve * reactionCost(content, unit);
    return { keep, value: buy(attacks, Math.max(0, energy - keep)).value };
  }
  const answers = answerShots(content, battle, unit, place, enemies, habit);
  let best = null;
  let keep = 0;
  for (let i = 0; i <= answers.length; i++) {
    const now = buy(attacks, Math.max(0, energy - keep));
    const later = buy(answers, now.energy + Math.min(keep, energy));
    const value = now.value + later.value + keptValue(content, unit, later.energy, habit);
    if (!best || value > best.value) best = { keep, value };
    keep += answers[i]?.cost ?? 0;
    if (keep > energy) break;
  }
  return best;
}

/** Roughly what the enemies seen could do to the unit here, if they turned to face it. */
function danger(content, battle, unit, place, enemies) {
  let total = 0;
  for (const enemy of enemies) {
    const turned = { ...enemy, facing: directionTo(enemy, place) };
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

// Ground never changes during a battle, so the walk to each goal is measured once. Not part of the state.
const walks = new WeakMap();

/** Steps on foot from every hex to `goal`, as a map from "q,r". Hexes cut off from it are missing. */
function walkTo(content, battle, goal) {
  let known = walks.get(battle.hexes);
  if (!known) walks.set(battle.hexes, known = new Map());
  const id = `${goal.q},${goal.r}`;
  if (known.has(id)) return known.get(id);
  const steps = new Map([[id, 0]]);
  const queue = [hexAt(battle, goal)];
  for (const at of queue) {
    for (let i = 0; i < 6; i++) {
      const next = hexAt(battle, neighbour(at, i));
      if (!next || steps.has(`${next.q},${next.r}`) || Math.abs(next.height - at.height) > content.rules.maxStep) continue;
      steps.set(`${next.q},${next.r}`, steps.get(`${at.q},${at.r}`) + 1);
      queue.push(next);
    }
  }
  known.set(id, steps);
  return steps;
}

/** How far it is on foot. A place that cannot be walked to counts as somewhat farther than it looks. */
const onFoot = (content, battle, from, goal) => walkTo(content, battle, goal).get(`${from.q},${from.r}`) ?? distance(from, goal) + 8;

/** The nearest place to leave the field from. */
const homeOf = (battle, unit) => offsetToAxial(unit.side === 0 ? 1 : battle.columns - 2, unit.r);

/** With nobody in sight and nothing to hold, search the enemy's end of the map, a different stretch each. */
function huntingGround(battle, unit) {
  const row = (Number(unit.id.slice(1)) * 5 + battle.round) % battle.rows;
  return offsetToAxial(unit.side === 0 ? battle.columns - 3 : 2, row);
}

/** The order that turns shields toward the enemies, if there are any to turn. */
function* faceShields(unit, enemies) {
  if (unit.shields.length < 6) return;
  yield { type: 'shields', unit: unit.id, weights: shieldsToward(unit, enemies) };
}

/** Every place to end up in: on foot, or by folding. */
function* places(content, battle, unit) {
  yield* reachable(content, battle, unit).values();
  const { rules } = content;
  if (unit.faction !== 'imperion' || !rules.fold || unit.folded || unit.fired || batteryLeft(content, battle, unit) < rules.foldCost * unit.stats.foldCost) return;
  for (let dq = -rules.foldRange; dq <= rules.foldRange; dq++) {
    for (let dr = -rules.foldRange; dr <= rules.foldRange; dr++) {
      const to = { q: unit.q + dq, r: unit.r + dr };
      if (distance(unit, to) < 2 || foldProblem(content, battle, unit, to)) continue;
      for (let facing = 0; facing < 6; facing++) yield { ...to, facing, cost: rules.foldCost * unit.stats.foldCost, fold: true };
    }
  }
}

/** How bad it is for a unit to be hit like this. Losing a machine costs its price as well. */
const painOf = (content, unit, { shield, structure }) => shield * SHIELD_VALUE + Math.min(structure, unit.structure) + (structure >= unit.structure ? content.chassis[unit.chassis].cost * 2 : 0);

/** Whether somebody else of its side already holds the seam. One is enough, both to score and to keep the enemy from it. */
const heldByOthers = (content, battle, unit) => living(battle, unit.side).some((other) => other !== unit && !other.crouched && distance(other, battle.seam) <= content.rules.seamRange);

/** Whether the seam counts for points by the time the other side has had its turn. */
const scoring = (content, battle) => battle.mission.type === 'seam' && battle.round + 1 >= content.rules.seamRound;

function choosePlace(content, battle, unit, enemies, habit) {
  const flees = unit.structure < unit.stats.structure * (habit.fleesAt ?? 0) && !unit.building;
  const { type: task } = battle.mission;
  const hunts = !enemies.some((enemy) => !enemy.building) && ((battle.round >= 4 && (task === 'destroy' || (unit.side === 1 && ['recon', 'mine'].includes(task)))) || (unit.side === 1 && task === 'survive'));
  // With nobody in sight, go and look where the last shots came from.
  const trail = enemies.length || unit.building ? [] : battle.trails.filter((each) => each.side === unit.side && (each.loud || distance(each, unit) <= SEARCH));
  const goals = flees ? [homeOf(battle, unit)] : trail.length ? trail : hunts ? [huntingGround(battle, unit)] : goalsOf(battle, unit.side);
  const nearestOf = (place, list) => list.reduce((a, b) => (distance(place, a) <= distance(place, b) ? a : b));
  const helps = unit.stats.support ? living(battle, unit.side).filter((other) => other !== unit) : [];
  const type = { ...unit.stats, prefer: content.chassis[unit.chassis].prefer };
  const reserve = habit.reserve * reactionCost(content, unit);
  const energy = energyLeft(content, battle, unit);
  const wary = habit.wary * (unit.faction === 'hive' ? 0.4 : 1);
  const friends = unit.faction === 'imperion' ? living(battle, unit.side).filter((other) => other !== unit) : [];
  const held = heldByOthers(content, battle, unit);
  const zeal = unit.side === 0 ? habit.zeal ?? 1 : 1;
  const options = [];
  for (const entry of places(content, battle, unit)) {
    const place = { ...unit, q: entry.q, r: entry.r, facing: entry.facing, crouched: false, lane: null, moved: unit.moved || entry.q !== unit.q || entry.r !== unit.r };
    const goal = nearestOf(place, goals);
    const left = energy - entry.cost;
    let score = entry.fold ? -10 : -entry.cost * 0.02;
    const attack = weigh(content, battle, unit, place, enemies, left, habit).value;
    score += attack;
    const target = enemies.length ? enemies.reduce((a, b) => (distance(place, a) <= distance(place, b) ? a : b)) : goal;
    if (enemies.length) {
      score -= Math.max(0, (attack > 0 ? distance(place, target) : onFoot(content, battle, place, target)) - type.prefer) * 6;
    } else {
      score -= onFoot(content, battle, place, target) * 6;
    }
    const off = (directionTo(place, target, place.facing) - place.facing + 6) % 6;
    score -= Math.min(off, 6 - off) * 5;
    // The seam matters more as somebody gets close to winning by it.
    const near = onFoot(content, battle, place, goal);
    if (flees) score -= near * 25;
    else if (battle.mission.type === 'seam') {
      if (scoring(content, battle)) {
        score -= Math.max(0, near - content.rules.seamRange) * (2 + Math.max(...battle.score)) * zeal;
        if (!held && distance(place, battle.seam) > content.rules.seamRange) score -= habit.hold * (1 + Math.max(...battle.score));
      }
    } else if (unit.side === 0 && battle.mission.type !== 'destroy') score -= near * 7 * zeal;
    if (helps.length) score -= Math.max(0, distance(place, nearestOf(place, helps)) - 1) * 12;
    if (friends.length && !friends.some((other) => distance(other, place) <= content.rules.linkRange)) score -= 30;
    score -= sum(stormsOver(content, battle, place).map((blow) => painOf(content, unit, blow)));
    // A wreck is worth the flesh it mends, and to a company its price as well.
    if (unit.faction === 'hive' && content.rules.eat && battle.wrecks.length) {
      const meal = mealAt(content, battle, place, unit.side);
      if (meal) score += Math.min(meal, unit.stats.structure - unit.structure) * 0.5 + (habit.fleesAt ? meal * 0.15 : 0);
    }
    if (left < reserve) score -= (reserve - left) * 2;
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
    // A beast may have lunged into the way since the walk was planned.
    const ahead = step === 'forward' ? neighbour(unit, unit.facing) : step === 'back' ? neighbour(unit, unit.facing + 3) : null;
    if (ahead && [...living(battle, unit.side), ...visibleEnemies(content, battle, unit.side)].some((other) => other.q === ahead.q && other.r === ahead.r)) return;
    const before = `${unit.q},${unit.r},${unit.facing}`;
    yield { type: 'step', unit: unit.id, step };
    if (!unit.alive || battle.winner !== null || before === `${unit.q},${unit.r},${unit.facing}`) return;
    // Think again when the walk reveals somebody.
    if (visibleEnemies(content, battle, unit.side).some((enemy) => !seen.includes(enemy))) return;
  }
}

function bestShot(content, battle, unit, enemies, habit) {
  const energy = energyLeft(content, battle, unit);
  const reserve = weigh(content, battle, unit, unit, enemies, energy, habit).keep;
  const friends = content.rules.relay && !unit.relayed ? linked(content, battle, unit) : [];
  let best = null;
  unit.weapons.forEach((slot, index) => {
    if (slot.shots <= 0 || slot.ammo === 0) return;
    if (habit.holdBack && unit.weapons.reduce((total, other) => total + (other.ammo === 0 ? 0 : other.shots), 0) <= 1) return;
    for (const via of [null, ...(content.weapons[slot.id].relay ? friends : [])]) {
      const cost = shotCost(content, battle, unit, slot, via);
      if (cost > energy || (cost > 5 && energy - cost < reserve)) continue;
      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        const from = via ?? unit;
        const hit = hitChance(content, battle, slot.id, from, enemy);
        if (hit === null || hit < habit.minHit) continue;
        let worth = shotValue(content, unit, enemy, slot.id, hit, from) * forceOf(content, battle, unit, slot, enemy);
        // Biting an open Eye hurts, but standing beside one and doing nothing is worse.
        if (content.rules.discharge && content.weapons[slot.id].bite && enemy.shields.length === 1 && enemy.shields[0] > 0) worth -= content.rules.dischargeDamage * 0.3;
        if (worth <= 0) continue;
        const value = worth / (cost + 5);
        if (!best || value > best.value) best = { index, target: enemy.id, via: via?.id, value, worth, cost, hit };
      }
    }
  });
  return best;
}

/** A borrowed extra shot, when it is worth more than half of next turn's reactor and the reactions it gives up. */
function overtime(content, battle, unit, enemies, habit) {
  let best = null;
  unit.weapons.forEach((slot, index) => {
    if (slot.shots > 0 || slot.ammo === 0) return;
    for (const enemy of enemies) {
      if (!enemy.alive) continue;
      const hit = hitChance(content, battle, slot.id, unit, enemy);
      if (hit === null) continue;
      const worth = shotValue(content, unit, enemy, slot.id, hit) * content.rules.redlineForce;
      if (!best || worth > best.worth) best = { index, target: enemy.id, worth };
    }
  });
  if (!best || habit.loan === undefined) return best;
  const answers = buy(answerShots(content, battle, unit, unit, enemies, habit), energyLeft(content, battle, unit)).value;
  return best.worth > habit.loan + answers ? best : null;
}

/** The hex where a storm costs the enemies seen most, whether they stay or walk out of it, and no friend anything. Null when none is worth its power. */
function stormPoint(content, battle, unit, index, enemies) {
  const range = rangeOf(content, unit.weapons[index].id, unit);
  let best = null;
  for (const enemy of enemies) {
    for (const hex of [enemy, ...[0, 1, 2, 3, 4, 5].map((i) => neighbour(enemy, i))]) {
      if (!hexAt(battle, hex) || distance(unit, hex) > range) continue;
      if (battle.storms.some((storm) => distance(storm, hex) <= 1) || living(battle, unit.side).some((friend) => distance(friend, hex) <= 1)) continue;
      const storm = { q: hex.q, r: hex.r, weapon: unit.weapons[index].id };
      const value = sum(enemies.filter((other) => distance(other, hex) <= 1).map((other) => {
        const stays = painOf(content, other, stormStrike(content, other, storm));
        const leaves = (2 - distance(other, hex)) * other.stats.move * other.stats.moveCost * content.rules.stormDrag;
        return other.building || other.crouched ? stays : Math.min(stays, leaves);
      }));
      if (value > (best?.value ?? 30)) best = { q: hex.q, r: hex.r, value };
    }
  }
  return best;
}

/** Fires everything worth firing. Says whether anything was. */
function* volley(content, battle, unit, habit) {
  const { rules } = content;
  let enemies = visibleEnemies(content, battle, unit.side);
  let fired = false;
  for (let guard = 0; guard < 30; guard++) {
    let shot = bestShot(content, battle, unit, enemies, habit);
    if (!shot && unit.faction === 'caldian' && rules.redline && !unit.debt && (!unit.repaying || unit.stats.redlineAgain) && battle.round < rules.maxRounds && habit.reserve < 2) {
      shot = overtime(content, battle, unit, enemies, habit);
      if (!shot) break;
      yield { type: 'redline', unit: unit.id, weapon: shot.index };
    }
    if (!shot) break;
    fired = true;
    yield { type: 'fire', unit: unit.id, weapon: shot.index, target: shot.target, via: shot.via };
    if (!unit.alive || battle.winner !== null) break;
    // A shot can cost a spotter or set beasts running, so look again.
    enemies = visibleEnemies(content, battle, unit.side);
  }
  return fired;
}

/** Plays one whole unit, yielding commands for the caller to issue. */
export function* unitOrders(content, battle, unit, habit) {
  const { rules } = content;
  const type = unit.stats;
  let enemies = visibleEnemies(content, battle, unit.side);
  const over = () => !unit.alive || battle.winner !== null;
  // The last one stays: leaving would lose the battle.
  if (unit.structure < type.structure * (habit.fleesAt ?? 0) && living(battle, unit.side).length > 1 && canRetreat(battle, unit)) {
    yield { type: 'retreat', unit: unit.id };
    return;
  }
  yield* faceShields(unit, enemies);
  if (unit.crouched && unit.faction === 'hive') {
    // Stay hidden while something is on its way here, but not for ever.
    const nearest = Math.min(99, ...enemies.map((enemy) => distance(unit, enemy)));
    const strikes = nearest * type.move + 25 < unit.reactor;
    if (habit.judge && enemies.length && !strikes && !stormsOver(content, battle, unit).length && (battle.round + Number(unit.id.slice(1))) % 3 !== 0) return;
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
  while (storm >= 0 && canFire(content, battle, unit, storm)) {
    const point = stormPoint(content, battle, unit, storm, enemies);
    if (!point) break;
    yield { type: 'forecast', unit: unit.id, weapon: storm, q: point.q, r: point.r };
  }
  const fired = yield* volley(content, battle, unit, habit);
  if (over()) return;
  enemies = visibleEnemies(content, battle, unit.side);
  yield* faceShields(unit, enemies);
  if (!enemies.length) return;
  const nearest = enemies.reduce((a, b) => (distance(unit, a) <= distance(unit, b) ? a : b));
  if (unit.faction === 'hive') {
    const child = rules.brood && unit.structure > type.structure * 0.85
      && living(battle, unit.side).some((other) => other.stats.broods && distance(other, unit) <= rules.broodRange);
    if (unit.brooding !== child) yield { type: 'brood', unit: unit.id, on: child };
    const spent = !fired || unit.structure < Math.min(unit.ceiling, type.structure * 0.6);
    const needed = scoring(content, battle) && distance(unit, battle.seam) <= rules.seamRange && !heldByOthers(content, battle, unit);
    if (habit.judge && rules.dormant && spent && !needed && distance(unit, nearest) > 2 && unit.reactor >= type.crouch) yield { type: 'crouch', unit: unit.id };
  }
  // Cover one direction when most of what is in sight lies that way and there is power for more than one answer.
  if (unit.faction === 'caldian' && !unit.building && !unit.quiet && habit.judge && rules.lane && unit.reactor >= rules.laneCost && energyLeft(content, battle, unit) >= rules.laneCost + 2 * reactionCost(content, unit)) {
    const direction = directionTo(unit, nearest, unit.facing);
    const inLane = enemies.filter((enemy) => directionTo(unit, enemy, direction) === direction).length;
    if ([0, 1, 5].includes((direction - unit.facing + 6) % 6) && inLane * 2 >= enemies.length) yield { type: 'lane', unit: unit.id, direction };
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
  for (const unit of living(battle, side)) {
    if (battle.winner !== null) return;
    if (!unit.alive) continue;
    if (unit.stats.calls && content.rules.call) yield* callDebts(content, battle, unit, habit);
    if (unit.stats.swaps && content.rules.swap) yield* changePlaces(content, battle, unit);
  }
}

/** A Foreman's call, once enough of what has been fired would hit again. */
function* callDebts(content, battle, foreman, habit) {
  const enemies = visibleEnemies(content, battle, foreman.side);
  const frames = callable(content, battle, foreman);
  const again = (frame, slot) => Math.max(0, ...enemies.map((enemy) => {
    const hit = hitChance(content, battle, slot.id, frame, enemy);
    return hit === null ? 0 : shotValue(content, frame, enemy, slot.id, hit) * content.rules.redlineForce;
  }));
  const worth = sum(frames.map(({ frame, slots }) => sum(slots.map((slot) => again(frame, slot) * content.weapons[slot.id].shots)) - 45));
  if (frames.length < 2 || worth < 60 * frames.length) return;
  yield { type: 'call', unit: foreman.id };
  for (const { frame } of frames) if (frame.alive && battle.winner === null) yield* volley(content, battle, frame, habit);
}

/** Trades places with a linked machine when that saves more than it risks. */
function* changePlaces(content, battle, unit) {
  const enemies = visibleEnemies(content, battle, unit.side);
  if (!enemies.length) return;
  const { rules } = content;
  // Losing a machine costs its price as well.
  const risk = (machine, { q, r }) => {
    const harm = danger(content, battle, machine, { ...machine, q, r }, enemies);
    const left = machine.structure + sum(machine.shields) * SHIELD_VALUE;
    const dear = content.chassis[machine.chassis].cost;
    return harm < left ? harm * dear / 100 : left + dear * 3;
  };
  let best = null;
  for (const other of linked(content, battle, unit)) {
    if (swapProblem(content, battle, unit, other)) continue;
    const saves = risk(other, other) + risk(unit, unit) - risk(other, unit) - risk(unit, other);
    if (!best || saves > best.saves) best = { with: other.id, saves };
  }
  if (best && best.saves > rules.swapCost * 2) yield { type: 'swap', unit: unit.id, with: best.with };
}

export function playTurn(content, battle, habit) {
  for (const command of turnOrders(content, battle, habit)) {
    const result = issue(content, battle, command);
    if (!result.ok) throw new Error(`Bot order refused: ${result.reason} ${JSON.stringify(command)}`);
  }
  if (battle.winner === null) issue(content, battle, { type: 'endTurn' });
}
