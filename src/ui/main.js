// A playable test battle with placeholder pieces. It only reads battle state and issues commands.
import { content } from '../data/index.js';
import { HABITS, turnOrders } from '../sim/ai.js';
import {
  batteryLeft, canFire, createBattle, energyLeft, foldProblem, hexAt, hitChance, issue, linked, living, reachable, shieldAt, shotCost,
  sideFacing, stepsTo, strike, sum, unitAt, unitById, visibleEnemies,
} from '../sim/battle.js';
import { directionTo, distance, neighbour, roundHex, toPlane } from '../sim/hex.js';

const $ = (id) => document.getElementById(id);
const canvas = $('field');
const ctx = canvas.getContext('2d');
const ME = 0;
const COLOURS = { caldian: '#e08a3c', hive: '#a8a24a', imperion: '#e6eef2' };
const FACTIONS = { caldian: 'Caldian', hive: 'The Hiveswarm', imperion: 'Imperion' };
const REASONS = { no_energy: 'Not enough power', blocked: 'The way is blocked', crouched: 'Stand up first', cannot_fire: 'That weapon cannot fire now', not_seen: 'Nobody can see it', no_shot: 'Out of reach or out of arc', no_relay: 'Nothing to relay through', cannot: 'Not possible now', battle_over: 'The battle is over' };

let battle = null;
let selected = null; // unit id
let mode = 'move'; // move, fold, forecast, lane, guard, or a weapon index
let relaying = false; // fire through a linked machine even when a direct shot exists
let foldFacing = 0;
let known = new Set(); // enemies the player has seen since the last events were shown
let hover = null;
let places = new Map();
let busy = false;
let flashes = [];
let scale = 40;
let origin = { x: 0, y: 0 };
let game = 0; // counts battles, so that a running animation notices when a new one starts

// ---- Setup

const nameOf = (squad) => {
  const [faction, kind] = squad.split('_');
  return `${FACTIONS[faction]}: ${kind}`;
};
for (const id of ['mine', 'theirs']) $(id).append(...Object.keys(content.squads).map((squad) => new Option(nameOf(squad), squad)));
$('theirs').value = 'hive_brood';
$('setup').showModal();
$('setup').addEventListener('cancel', (event) => { if (!battle) event.preventDefault(); });
$('start').onclick = () => {
  battle = createBattle(content, { map: 'basin', squads: [content.squads[$('mine').value], content.squads[$('theirs').value]], seed: Math.max(1, Number($('seed').value) || 1), first: ME });
  game += 1;
  busy = false;
  $('log').textContent = '';
  $('setup').close();
  drain();
  select(living(battle, ME)[0].id);
};

// ---- Commands

function command(order) {
  for (const unit of visibleEnemies(content, battle, ME)) known.add(unit.id);
  const result = issue(content, battle, order);
  if (!result.ok) say(REASONS[result.reason] ?? result.reason, '#ff8a70');
  drain();
  refresh();
  return result.ok;
}

const pause = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

async function walk(entry) {
  const id = selected;
  const mine = game;
  busy = true;
  const seen = visibleEnemies(content, battle, ME);
  for (const step of stepsTo(entry)) {
    const { q, r, facing } = unitById(battle, id);
    if (!command({ type: 'step', unit: id, step }) || !unitById(battle, id).alive || battle.winner !== null) break;
    const now = unitById(battle, id);
    if (now.q === q && now.r === r && now.facing === facing) break;
    if (visibleEnemies(content, battle, ME).some((unit) => !seen.includes(unit))) { say('Contact! Movement stopped.', '#ffb347'); break; }
    await pause(70);
    if (mine !== game) return;
  }
  busy = false;
  refresh();
}

async function endTurn() {
  if (busy || !battle || battle.winner !== null) return;
  const mine = game;
  busy = true;
  mode = 'move';
  command({ type: 'endTurn' });
  if (battle.winner === null) {
    for (const order of turnOrders(content, battle, HABITS.judge)) {
      command(order);
      if (!['step', 'fold', 'fire', 'forecast'].includes(order.type)) continue;
      const visible = visibleEnemies(content, battle, ME).some((unit) => unit.id === order.unit);
      if (visible || order.type === 'fire') await pause(order.type === 'fire' ? 260 : 45);
      if (mine !== game) return;
    }
    if (battle.winner === null) command({ type: 'endTurn' });
  }
  busy = false;
  const alive = living(battle, ME);
  if (!unitById(battle, selected)?.alive && alive.length) selected = alive[0].id;
  refresh();
}

function select(id) {
  selected = id;
  mode = 'move';
  refresh();
}

function nextUnit() {
  const alive = living(battle, ME);
  if (!alive.length) return;
  const at = alive.findIndex((unit) => unit.id === selected);
  select(alive[(at + 1) % alive.length].id);
}

// ---- What happened

const label = (id) => {
  const unit = unitById(battle, id);
  return `${unit.side === ME ? 'Your' : 'Enemy'} ${content.chassis[unit.chassis].name}`;
};

function say(text, colour = '') {
  const item = document.createElement('li');
  item.textContent = text;
  item.style.color = colour;
  $('log').prepend(item);
  while ($('log').childElementCount > 80) $('log').lastChild.remove();
}

function drain() {
  for (const unit of visibleEnemies(content, battle, ME)) known.add(unit.id);
  const isKnown = (id) => unitById(battle, id).side === ME || known.has(id);
  for (const event of battle.events) {
    if (event.type === 'shot') {
      const weapon = content.weapons[event.weapon].name;
      const effect = event.shield + event.structure > 0 ? `${Math.round(event.shield)} shield, ${Math.round(event.structure)} body` : 'miss';
      const why = event.reaction === 'return' ? ' returns fire' : event.reaction ? ' reacts' : '';
      say(`${isKnown(event.unit) ? label(event.unit) : 'Something'}${why}: ${weapon} at ${label(event.target)}, ${Math.round(event.chance)}%: ${effect}`, unitById(battle, event.unit).side === ME ? '' : '#c9a0a0');
      const from = unitById(battle, event.via ?? event.unit);
      const to = unitById(battle, event.target);
      flashes.push({ from: isKnown(from.id) ? { q: from.q, r: from.r } : null, to: { q: to.q, r: to.r }, kind: content.weapons[event.weapon].kind, hit: event.hit, until: performance.now() + 350 });
    } else if (event.type === 'destroyed' && isKnown(event.unit)) say(`${label(event.unit)} destroyed`, '#ffb347');
    else if (event.type === 'turn') say(`Round ${event.round}: ${event.side === ME ? 'your turn' : 'enemy turn'}`, '#8fb7d9');
    else if (event.type === 'seam') say(`${event.side === ME ? 'You hold' : 'The enemy holds'} the seam: ${event.score}`, '#8fb7d9');
    else if (event.type === 'storm') say('A forecast storm breaks', '#8fb7d9');
    else if (event.type === 'forecast') say('A storm is forecast. It breaks at the start of its owner’s next turn.', '#ffb347');
    else if (event.type === 'feedback' && isKnown(event.unit)) say(`${label(event.unit)} loses its Eye; linked machines falter`);
    else if (event.type === 'bump') say(`${label(event.unit)} runs into something hidden: ${label(event.into)}!`, '#ffb347');
    else if (event.type === 'discharge' && isKnown(event.unit)) say(`${label(event.unit)} is shocked by the Eye it bit`);
    else if (event.type === 'lunge' && isKnown(event.unit)) say(`${label(event.unit)} lunges at the killer`, '#ffb347');
    else if (event.type === 'born' && isKnown(event.unit)) say(`${label(event.unit)} is born`);
    else if (event.type === 'end') say(event.winner === 'draw' ? 'A draw' : event.winner === ME ? 'You win' : 'You lose', '#ffb347');
  }
  battle.events.length = 0;
  known = new Set(visibleEnemies(content, battle, ME).map((unit) => unit.id));
}

// ---- Panel

function button(text, action, { on = false, off = false, title = '' } = {}) {
  const element = document.createElement('button');
  element.textContent = text;
  element.title = title;
  element.className = on ? 'on' : '';
  element.disabled = off || busy || battle.winner !== null;
  element.onclick = action;
  return element;
}

function bar(name, value, max, colour) {
  const box = document.createElement('div');
  box.textContent = `${name} ${Math.round(value)} / ${Math.round(max)}`;
  const line = document.createElement('div');
  line.className = 'bar';
  const fill = document.createElement('i');
  fill.style.cssText = `width:${Math.max(0, Math.min(100, 100 * value / max))}%;background:${colour}`;
  line.append(fill);
  box.append(line);
  return box;
}

const row = (...items) => {
  const element = document.createElement('div');
  element.className = 'row';
  element.append(...items);
  return element;
};

/** Shifts shield strength toward a hex, by degrees. */
function guard(unit, hex) {
  const side = sideFacing(unit, hex);
  const weights = unit.shields.map((value) => value * 0.6);
  const moved = sum(unit.shields) * 0.4;
  weights[side] += moved * 0.6;
  weights[(side + 1) % 6] += moved * 0.2;
  weights[(side + 5) % 6] += moved * 0.2;
  shields(weights);
}

function shields(weights) {
  command({ type: 'shields', unit: selected, weights });
}

function refresh() {
  $('turn').textContent = battle.winner !== null ? (battle.winner === 'draw' ? 'Draw' : battle.winner === ME ? 'Victory' : 'Defeat') : `Round ${battle.round}, ${battle.active === ME ? 'your turn' : 'enemy turn'}`;
  $('score').textContent = `Seam ${battle.score[ME]} : ${battle.score[1 - ME]} of ${content.rules.seamWin}`;
  $('end').disabled = $('next').disabled = busy || battle.winner !== null;
  // An enemy that slips out of sight can no longer be inspected.
  const chosen = unitById(battle, selected);
  if (chosen && !(chosen.alive && canSee(chosen))) selected = living(battle, ME)[0]?.id ?? null;
  const unit = unitById(battle, selected);
  const panel = $('unit');
  panel.textContent = '';
  places = new Map();
  if (unit?.alive) {
    const type = content.chassis[unit.chassis];
    const { rules } = content;
    const mine = unit.side === ME;
    if (mine && battle.active === ME && battle.winner === null) places = bestPlaces(unit);
    const title = document.createElement('h2');
    title.textContent = `${content.loadouts[unit.loadout].name}${unit.side === ME ? '' : ' (enemy)'}`;
    panel.append(title, bar('Body', unit.structure, type.structure, '#c96f4a'));
    if (type.shield) panel.append(bar(type.arcs === 1 ? 'Eye' : 'Shield', sum(unit.shields), type.shield, '#4fb4ff'));
    if (unit.hide) panel.append(`Hide hardened against ${unit.hide} damage`);
    if (mine) {
      panel.append(bar('Reactor', unit.reactor, type.reactor, '#e8c14a'));
      if (type.battery) panel.append(bar(unit.faction === 'imperion' ? 'Linked batteries' : 'Battery', batteryLeft(content, battle, unit), type.battery + sum(linked(content, battle, unit).map((other) => content.chassis[other.chassis].battery)), '#8bc34a'));
      const weapons = unit.weapons.map((slot, index) => {
        const weapon = content.weapons[slot.id];
        return button(`${index + 1}. ${weapon.name} ${slot.shots}/${weapon.shots}${slot.ammo === null ? '' : `, ${slot.ammo} left`}`, () => { mode = weapon.delayed ? 'forecast' : index; refresh(); }, {
          on: mode === index || (mode === 'forecast' && weapon.delayed), off: !canFire(content, battle, unit, index),
          title: `${weapon.kind}, power ${weapon.energy}, range ${weapon.range}; shield ${weapon.shield}, body ${weapon.armor}, penetrating ${weapon.penetrating}`,
        });
      });
      const extra = [button('Move', () => { mode = 'move'; refresh(); }, { on: mode === 'move' }), button('⟲', () => command({ type: 'step', unit: unit.id, step: 'left' }), { title: 'Turn left (Q)' }), button('⟳', () => command({ type: 'step', unit: unit.id, step: 'right' }), { title: 'Turn right (E)' })];
      if (unit.faction === 'caldian') {
        extra.push(button(unit.crouched ? 'Stand' : 'Crouch', () => command({ type: 'crouch', unit: unit.id })));
        if (unit.crouched) extra.push(button('Fire lane', () => { mode = 'lane'; refresh(); }, { on: mode === 'lane', title: `Power ${rules.laneCost}. Two full-accuracy reactions per enemy in one direction.` }));
        unit.weapons.forEach((slot, index) => {
          if (slot.shots === 0 && !unit.debt && !unit.repaying) extra.push(button(`Redline ${index + 1}`, () => { if (command({ type: 'redline', unit: unit.id, weapon: index })) { mode = index; refresh(); } }, { title: 'One more shot now. The reactor gives half as much next turn.' }));
        });
      }
      if (unit.faction === 'hive') {
        extra.push(button(unit.crouched ? 'Wake' : 'Lie dormant', () => command({ type: 'crouch', unit: unit.id }), { title: `Hidden beyond ${rules.dormantSeen} hexes` }));
        extra.push(button(unit.brooding ? 'Feeding the Knell' : 'Mending', () => command({ type: 'brood', unit: unit.id, on: !unit.brooding }), { title: 'What unspent power does at the start of your next turn' }));
      }
      if (unit.faction === 'imperion') extra.push(button('Fold', () => { mode = 'fold'; foldFacing = unit.facing; refresh(); }, { on: mode === 'fold', off: unit.folded || unit.fired || batteryLeft(content, battle, unit) < rules.foldCost, title: `Jump up to ${rules.foldRange} hexes for ${rules.foldCost} battery. Not after firing.` }));
      if (unit.faction === 'imperion' && rules.relay) extra.push(button('Relay', () => { relaying = !relaying; refresh(); }, { on: relaying, off: unit.relayed, title: 'Fire through a linked machine, for half as much power again. Used by itself when there is no direct shot.' }));
      const reactions = unit.weapons.flatMap((slot, index) => (content.weapons[slot.id].delayed ? [] : [button(`${index + 1}`, () => command({ type: 'reactions', unit: unit.id, weapon: index, on: !slot.react }), { on: slot.react, title: `${content.weapons[slot.id].name} ${slot.react ? 'joins' : 'stays out of'} reactions` })]));
      const threshold = document.createElement('select');
      threshold.append(...[20, 35, 50, 65, 80].map((at) => new Option(`from ${at}%`, at, false, at === unit.reactAt)));
      threshold.disabled = busy;
      threshold.onchange = () => command({ type: 'reactions', unit: unit.id, at: Number(threshold.value) });
      panel.append(row(...extra), row(...weapons), row('React with', ...reactions, threshold));
      if (type.arcs === 6) panel.append(row('Shields:', button('Even', () => shields([1, 1, 1, 1, 1, 1])), button('Front', () => shields([4, 2, 0.3, 0.3, 0.3, 2])), button('Toward…', () => { mode = 'guard'; refresh(); }, { on: mode === 'guard', title: 'Then click a direction. Click it again for a tighter focus.' }), button('At nearest', () => {
        const enemies = visibleEnemies(content, battle, ME);
        if (!enemies.length) return say('No enemy in sight');
        return guard(unit, enemies.reduce((a, b) => (distance(unit, a) <= distance(unit, b) ? a : b)));
      })));
    }
  }
  explain();
}

/** The aiming preview, or a hint about the current mode. */
function explain() {
  const box = $('aim');
  box.textContent = '';
  if (!battle) return;
  const unit = unitById(battle, selected);
  const target = hover && unitAt(battle, hover);
  const here = hover && hexAt(battle, hover);
  const lines = [];
  if (here) lines.push(`Height ${here.height}, ${content.terrain[here.terrain].name.toLowerCase()}`);
  if (unit?.alive && unit.side === ME) {
    if (mode === 'move') {
      const place = hover && places.get(`${hover.q},${hover.r}`);
      if (place && place.cost) lines.push(`Move: ${Math.round(place.cost)} of ${Math.round(unit.reactor)} power`);
      else lines.push('Click a lit hex to move, an enemy to inspect it.');
    } else if (mode === 'fold') lines.push(`Click a hex to fold to. It will face ${['right', 'down right', 'down left', 'left', 'up left', 'up right'][foldFacing]}; Q and E turn it.`);
    else if (mode === 'forecast') lines.push('Click a hex to mark. Everything within one hex is hit at your next turn.');
    else if (mode === 'guard') lines.push('Click in the direction to shield.');
    else if (mode === 'lane') lines.push('Click in the direction to cover.');
    else if (target && target.side !== ME && canSee(target)) {
      const slot = unit.weapons[mode];
      const via = relayFor(unit, mode, target);
      const chance = hitChance(content, battle, slot.id, via ?? unit, target);
      if (chance === null) lines.push('No shot from here.');
      else {
        const side = sideFacing(target, via ?? unit);
        const result = strike(content, target, slot.id, side);
        lines.push(`${Math.round(chance)}% to hit for ${Math.round(shotCost(content, slot, via))} of ${Math.round(energyLeft(content, battle, unit))} power${via ? ', relayed' : ''}`);
        lines.push(`On a hit: ${Math.round(result.shield)} shield, ${Math.round(result.structure)} body. Shield there: ${Math.round(shieldAt(target, side))}`);
      }
    } else lines.push('Click an enemy to fire.');
  }
  for (const line of lines) box.append(Object.assign(document.createElement('div'), { textContent: line, className: 'hint' }));
}

const canSee = (unit) => unit.side === ME || visibleEnemies(content, battle, ME).includes(unit);

/** A linked machine to fire through when there is no shot from the unit itself. */
function relayFor(unit, index, target) {
  const slot = unit.weapons[index];
  if (!content.weapons[slot.id].relay || unit.relayed || !content.rules.relay || (!relaying && hitChance(content, battle, slot.id, unit, target) !== null)) return null;
  return linked(content, battle, unit).filter((other) => hitChance(content, battle, slot.id, other, target) !== null)
    .sort((a, b) => hitChance(content, battle, slot.id, b, target) - hitChance(content, battle, slot.id, a, target))[0] ?? null;
}

/** The cheapest way into each hex. */
function bestPlaces(unit) {
  const best = new Map();
  for (const entry of reachable(content, battle, unit).values()) {
    const id = `${entry.q},${entry.r}`;
    if (!best.has(id) || best.get(id).cost > entry.cost) best.set(id, entry);
  }
  return best;
}

// ---- Input

const hexFrom = (event) => {
  const box = canvas.getBoundingClientRect();
  const x = (event.clientX - box.left - origin.x) / scale;
  // Height lifts a hex on screen, so try the nearest hexes from the front.
  const y = (event.clientY - box.top - origin.y) / scale;
  let found = null;
  for (let lift = 9; lift >= 0; lift--) {
    const r = (y + lift * LIFT) / FLAT / (Math.sqrt(3) / 2);
    const hex = roundHex(x - r / 2, r);
    const ground = hexAt(battle, hex);
    if (ground && ground.height === lift) { found = hex; break; }
  }
  return found;
};

canvas.onmousemove = (event) => {
  if (!battle) return;
  hover = hexFrom(event);
  explain();
};
canvas.onclick = (event) => {
  if (!battle || busy || battle.winner !== null || battle.active !== ME) return;
  const hex = hexFrom(event);
  if (!hex) return;
  const there = unitAt(battle, hex);
  const unit = unitById(battle, selected);
  const mine = unit?.alive && unit.side === ME;
  if (mine && mode === 'fold') { if (command({ type: 'fold', unit: unit.id, ...hex, facing: foldFacing })) { mode = 'move'; refresh(); } return; }
  if (mine && mode === 'forecast') { if (command({ type: 'forecast', unit: unit.id, weapon: unit.weapons.findIndex((slot) => content.weapons[slot.id].delayed), ...hex })) { mode = 'move'; refresh(); } return; }
  if (mine && mode === 'guard') { if (distance(unit, hex)) guard(unit, hex); return; }
  if (mine && mode === 'lane') { if (command({ type: 'lane', unit: unit.id, direction: directionTo(unit, hex, unit.facing) })) { mode = 'move'; refresh(); } return; }
  if (there && canSee(there)) {
    if (mine && there.side !== ME && typeof mode === 'number') {
      const via = relayFor(unit, mode, there);
      command({ type: 'fire', unit: unit.id, weapon: mode, target: there.id, via: via?.id });
      if (unit.alive && !canFire(content, battle, unit, mode)) { mode = 'move'; refresh(); }
    } else select(there.id);
    return;
  }
  const place = mine && mode === 'move' && places.get(`${hex.q},${hex.r}`);
  if (place) walk(place);
};
$('end').onclick = endTurn;
$('next').onclick = nextUnit;
$('again').onclick = () => $('setup').showModal();
addEventListener('keydown', (event) => {
  if (!battle || busy || $('setup').open || battle.winner !== null) return;
  const unit = unitById(battle, selected);
  if (event.key === 'Tab') { event.preventDefault(); nextUnit(); }
  else if (event.key === 'Enter') { event.preventDefault(); endTurn(); }
  else if (event.key === 'Escape') { mode = 'move'; refresh(); }
  else if (mode === 'fold' && 'qe'.includes(event.key)) { foldFacing = (foldFacing + (event.key === 'q' ? 5 : 1)) % 6; explain(); }
  else if (unit?.side === ME && 'qe'.includes(event.key)) command({ type: 'step', unit: unit.id, step: event.key === 'q' ? 'left' : 'right' });
  else if (unit?.side === ME && unit.weapons[Number(event.key) - 1]) { const index = Number(event.key) - 1; mode = content.weapons[unit.weapons[index].id].delayed ? 'forecast' : index; refresh(); }
});

// ---- Drawing

const FLAT = 0.62; // how much the camera angle flattens the ground
const LIFT = 0.13; // screen height of one level

function centre(hex) {
  const plane = toPlane(hex);
  return { x: origin.x + plane.x * scale, y: origin.y + (plane.y * FLAT - hexAt(battle, hex).height * LIFT) * scale };
}

function outline(at, size = 1) {
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const angle = Math.PI / 6 + i * Math.PI / 3;
    ctx.lineTo(at.x + Math.cos(angle) * scale * size / Math.sqrt(3), at.y + Math.sin(angle) * scale * FLAT * size / Math.sqrt(3));
  }
  ctx.closePath();
}

function drawHex(hex) {
  const at = centre(hex);
  const seam = distance(hex, battle.seam) <= content.rules.seamRange;
  const light = 15 + hex.height * 4.5;
  const drop = hex.height * LIFT * scale;
  if (drop) {
    ctx.fillStyle = `hsl(22 25% ${light * 0.45}%)`;
    const half = scale / 2;
    const side = scale * FLAT / Math.sqrt(3) / 2;
    ctx.beginPath();
    ctx.moveTo(at.x - half, at.y + side);
    ctx.lineTo(at.x, at.y + side * 2);
    ctx.lineTo(at.x + half, at.y + side);
    ctx.lineTo(at.x + half, at.y + side + drop);
    ctx.lineTo(at.x, at.y + side * 2 + drop);
    ctx.lineTo(at.x - half, at.y + side + drop);
    ctx.fill();
  }
  outline(at);
  ctx.fillStyle = seam ? `hsl(130 25% ${light}%)` : `hsl(${22 + hex.height * 2} 22% ${light}%)`;
  ctx.fill();
  ctx.strokeStyle = '#0006';
  ctx.lineWidth = 1;
  ctx.stroke();
  if (hex.terrain === 'rubble') {
    ctx.fillStyle = `hsl(22 8% ${light + 14}%)`;
    for (const [dx, dy] of [[-0.2, -0.05], [0.12, 0.1], [0.05, -0.15], [-0.08, 0.14]]) ctx.fillRect(at.x + dx * scale, at.y + dy * scale, scale * 0.1, scale * 0.07);
  }
  const lit = (mode === 'move' && places.get(`${hex.q},${hex.r}`)?.cost > 0 && !busy) || (mode === 'fold' && selected && !foldProblem(content, battle, unitById(battle, selected), hex));
  if (lit) { ctx.fillStyle = '#ffffff1c'; ctx.fill(); outline(at, 0.92); ctx.strokeStyle = '#ffffff50'; ctx.stroke(); }
  if (battle.storms.some((storm) => distance(storm, hex) <= 1)) { outline(at, 0.86); ctx.strokeStyle = '#ff4a6a'; ctx.lineWidth = 2; ctx.stroke(); }
  if (hover && hover.q === hex.q && hover.r === hex.r) { outline(at); ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
}

function drawUnit(unit) {
  const at = centre(unit);
  const type = content.chassis[unit.chassis];
  const size = scale * (0.2 + type.cost / 1100);
  const ring = unit.side === ME ? '#e8e2d4' : '#ff4a6a';
  outline(at, 0.8);
  ctx.strokeStyle = ring;
  ctx.lineWidth = unit.id === selected ? 4 : 2;
  ctx.stroke();
  const ahead = toPlane(neighbour({ q: 0, r: 0 }, unit.facing));
  const point = (forward, across) => [at.x + (ahead.x * forward - ahead.y * across) * scale, at.y + (ahead.y * forward + ahead.x * across) * FLAT * scale];
  // Shield sides as ground arcs, brighter when stronger.
  if (type.arcs) {
    for (let side = 0; side < 6; side++) {
      const turn = toPlane(neighbour({ q: 0, r: 0 }, unit.facing + side));
      const share = type.arcs === 1 ? unit.shields[0] / type.shield : unit.shields[side] / (type.shield / 3);
      ctx.beginPath();
      for (const [f, a] of [[0.4, -0.2], [0.4, 0.2]]) ctx.lineTo(at.x + (turn.x * f - turn.y * a) * scale, at.y + (turn.y * f + turn.x * a) * FLAT * scale);
      ctx.strokeStyle = share > 0.01 ? `rgb(79 180 255 / ${0.25 + share * 0.75})` : '#ff4a6a90';
      ctx.lineWidth = share > 0.01 ? 2 + share * 4 : 1;
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.moveTo(...point(0.5, 0));
  ctx.lineTo(...point(0.3, -0.14));
  ctx.lineTo(...point(0.3, 0.14));
  ctx.fillStyle = ring;
  ctx.fill();
  const tall = unit.crouched ? 0.35 : unit.faction === 'hive' ? 0.55 : unit.faction === 'imperion' ? 1.7 : 1.2;
  ctx.fillStyle = COLOURS[unit.faction];
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  if (unit.faction === 'hive') ctx.ellipse(at.x, at.y - size * 0.35, size * 1.15, size * tall, 0, 0, Math.PI * 2);
  else if (unit.faction === 'imperion') { ctx.rect(at.x - size * 0.15, at.y - size * tall, size * 0.3, size * tall * 0.85); ctx.rect(at.x - size, at.y - size * tall, size * 2, size * 0.35); } else ctx.rect(at.x - size * 0.75, at.y - size * tall, size * 1.5, size * tall);
  ctx.fill();
  ctx.stroke();
  const wide = scale * 0.7;
  ctx.fillStyle = '#000a';
  ctx.fillRect(at.x - wide / 2, at.y - size * tall - 9, wide, 5);
  ctx.fillStyle = '#e0633f';
  ctx.fillRect(at.x - wide / 2, at.y - size * tall - 9, wide * unit.structure / type.structure, 5);
}

const SHOT = { energy: '#ffd27a', kinetic: '#ffffff', penetrating: '#c08cff' };

function draw() {
  requestAnimationFrame(draw);
  const ratio = devicePixelRatio;
  const { clientWidth: width, clientHeight: height } = canvas;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (!battle) return;
  scale = Math.min(width / (battle.columns + 1.5), height / (battle.rows * FLAT * Math.sqrt(3) / 2 + 2.5));
  origin = { x: (width - (battle.columns - 0.5) * scale) / 2, y: (height - (battle.rows - 1) * FLAT * scale * Math.sqrt(3) / 2) / 2 + scale * 0.5 };
  const seen = visibleEnemies(content, battle, ME);
  const byRow = Object.values(battle.hexes).sort((a, b) => a.r - b.r);
  for (const hex of byRow) {
    drawHex(hex);
    const unit = unitAt(battle, hex);
    if (unit && (unit.side === ME || seen.includes(unit))) drawUnit(unit);
  }
  const now = performance.now();
  flashes = flashes.filter((flash) => flash.until > now);
  for (const flash of flashes) {
    const to = centre(flash.to);
    ctx.globalAlpha = (flash.until - now) / 350;
    ctx.strokeStyle = SHOT[flash.kind];
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (flash.from) { const from = centre(flash.from); ctx.moveTo(from.x, from.y - scale * 0.3); ctx.lineTo(to.x + (flash.hit ? 0 : scale * 0.4), to.y - scale * 0.3); }
    if (flash.hit) { ctx.moveTo(to.x + scale * 0.25, to.y - scale * 0.3); ctx.arc(to.x, to.y - scale * 0.3, scale * 0.25, 0, Math.PI * 2); }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}
draw();

// For browser tests.
window.game = { get battle() { return battle; }, get busy() { return busy; }, centre, endTurn, select };
