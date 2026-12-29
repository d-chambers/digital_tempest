// The battle screen. It only reads battle state and issues commands.
//   const screen = createBattleScreen(element);
//   const battle = await screen.play(setup, { leave, quit, barks, saved, keep });   setup: the options of createBattle. Side 0 is the player.
import { createBattleView } from '../art/battleview.js';
import { content } from '../data/index.js';
import { HABITS, turnOrders } from '../sim/ai.js';
import {
  batteryLeft, callable, canFire, canRetreat, createBattle, drainBatteries, energyLeft, foldProblem, forceOf, hexAt, hitChance, issue, linked, living, mealAt, rangeOf,
  reachable, renew, seamPoints, shieldAt, shieldsAt, shotCost, sideFacing, sideSees, spreadShields, stepsTo, stormStrike, strike, sum, swapProblem, unitAt, unitById, visibleEnemies, wrecksFor,
} from '../sim/battle.js';
import { directionTo, distance, neighbour } from '../sim/hex.js';
import { closeCard, openCard, openHelp } from './help.js';

const $ = (id) => document.getElementById(id);
const ME = 0;
const REASONS = { no_unit: 'That unit is already lost', not_home: 'Retreat from your own edge of the map', no_energy: 'Not enough power', blocked: 'The way is blocked', crouched: 'Stand up or wake up first', cannot_fire: 'That weapon cannot fire now', not_seen: 'Your side can’t see the target', no_shot: 'Out of range, outside the firing arc or blocked by terrain', no_relay: 'No linked machine can relay this shot', no_link: 'It can only swap with a linked machine', nothing_spent: 'No frame nearby has fired yet', cannot: 'Not possible now', battle_over: 'The battle is over' };

let battle = null;
let selected = null; // unit id
let mode = 'move'; // move, fold, forecast, lane, or a weapon index
let relaying = false; // fire through a linked machine even when a direct shot exists
let foldFacing = 0;
let known = new Set(); // enemies the player has seen since the last events were shown
let shown = Promise.resolve(); // settles when everything that happened has been acted out
let leaving = null; // { id, since } of the machine that has been asked whether it should really retreat
let biomass = () => 0; // what the campaign pays for eating an enemy wreck of this type
let picture = null; // what the panel showed before the latest events, kept until they have been acted out
const aims = new Map(); // enemies the machine could hit from the hex under the mouse, and how likely
const FLOATING = 1600; // how long the result of a hit can be read, in milliseconds
const floats = []; // what each hit did, rising from the machine for a moment
const lastSeen = new Map(); // where each enemy now out of sight was last seen
const used = new Set(); // machines that have been given an order this turn
let told = true; // whether it has been, so that a result is not given away early
let hover = null;
let places = new Map();
let busy = false;
let view = null;
let keepBattle = () => {}; // called with the battle after every order, to save it
let mayQuit = false; // whether the player may leave an unfinished battle
let toMenu = () => null; // gives back a way to the title in the middle of a campaign's battle, if the battle is saved
let barksOf = () => null; // unit -> { deploy, kill, hurt, friendLost, death } or null
let finger = false; // whether the last press on the map was a finger, which has no way to hover
let lastMine = null; // the player's own machine that was selected last
const toured = new Set(); // whom Next has already shown this turn
let ending = false; // whether Enter has asked if the turn should end although some machines did nothing
let offered = new Map(); // what has been on offer against this target: weapon -> its name, so that nothing moves under the mouse
let poised = null; // what the button under the mouse would take, as [reactor, battery]
let probing = null; // the weapon whose attack button the mouse is on
let target = null; // id of the enemy whose attacks are on offer beside it
const TWICE = 450; // two presses within this many milliseconds are a double click
let pressed = { id: null, at: 0, x: 0, y: 0 }; // the enemy pressed last, to notice a double click
let previewed = null; // the order a finger has been shown, see pressing()
let folded = false; // whether the floating menu of a phone shows no more than its name
let more = false; // whether the seldom used controls are open
let advice = null; // { task, tip } for the help card
let finished = null; // tells whoever started the battle that it is over
let game = 0; // counts battles, so that a running animation notices when a new one starts

const MARKUP = `
  <div id="stage"><canvas id="field"></canvas><canvas id="labels"></canvas><div id="attacks" hidden></div><p id="bark"></p><p id="wait">Loading battlefield…</p><div id="result" hidden><h1></h1><p></p><button></button></div></div>
  <aside>
    <header><strong id="turn"></strong><span id="score"></span><button id="gear" class="what" aria-label="Options"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.9" stroke-width="3.6" stroke-dasharray="3.495"/><circle cx="12" cy="12" r="5.6" stroke-width="3.4"/></svg></button></header>
    <section id="unit"></section>
    <section id="aim"></section>
    <ol id="log"></ol>
    <footer><button id="next" title="Next machine (Tab)">Next</button><button id="end" title="End turn (Enter)">End turn</button><button id="leave"></button></footer>
  </aside>`;

export function createBattleScreen(root) {
  root.classList.add('battle');
  root.innerHTML = MARKUP;
  view = createBattleView($('field'), { content, me: ME, bars: true });
  view.pace = keptSpeed();
  view.onDark = dark;
  listen();
  // The menu grows and shrinks, and a phone can be turned.
  let shape = '';
  const sizes = new ResizeObserver(() => {
    if (!battle) return;
    view.camera.cover = covered();
    const now = `${$('stage').clientWidth} ${$('stage').clientHeight}`;
    if (shape && shape !== now) view.camera.settle();
    shape = now;
  });
  for (const each of [$('stage'), $('unit'), $('turn').parentNode]) sizes.observe(each);
  drawLabels();
  return { play };
}

let stuck = 0;
/** The browser has taken the graphics away, or given them back. Without help from the browser only loading the page again gets them back. */
function dark(on) {
  clearTimeout(stuck);
  $('wait').textContent = on ? 'The graphics stopped. Starting them again…' : 'Loading battlefield…';
  if (!$('gear').disabled) $('wait').hidden = !on; // while a battle loads, it is shown anyway
  if (on) stuck = setTimeout(() => $('wait').append(document.createElement('br'), Object.assign(document.createElement('button'), { textContent: 'Reload the page', onclick: () => location.reload() })), 4000);
}

/** Plays one battle to its end, and resolves with it once the player leaves. */
async function play(setup, { leave = 'Leave', quit = false, barks = () => null, saved = null, marks = [], keep = () => {}, tip = null, task = null, mealPay = 0, menu = () => null } = {}) {
  mayQuit = quit;
  toMenu = menu;
  biomass = (chassis) => Math.round(content.chassis[chassis].cost * mealPay);
  barksOf = barks;
  battle = saved ? renew(content, saved) : createBattle(content, setup);
  if (!saved) for (const unit of living(battle, ME)) if (unit.shields.length === 6) unit.focus = [0, 0];
  keepBattle = keep;
  game += 1;
  mode = 'move';
  relaying = false;
  leaving = picture = target = null;
  floats.length = 0;
  toured.clear();
  ending = false;
  used.clear();
  lastSeen.clear();
  for (const [id, spot] of marks) lastSeen.set(id, { ...spot, now: false });
  strain.clear();
  hover = null;
  $('bark').classList.remove('on'); // or the last line of the battle before would be spoken again
  known = new Set();
  $('log').textContent = '';
  advice = { task, tip };
  $('gear').classList.toggle('new', Boolean(tip)); // something in the help is new
  $('leave').textContent = leave;
  $('field').closest('.battle').dataset.faction = battle.units.find((unit) => unit.side === ME).faction;
  $('wait').hidden = false;
  $('gear').disabled = busy = true;
  // Give the message a chance to appear before the ground is built.
  await new Promise((resolve) => { setTimeout(resolve, 30); });
  view.setBattle(battle, shownUnits());
  selected = lastMine = living(battle, ME)[0]?.id ?? null;
  view.camera.near($('stage').clientWidth > 900 ? 64 : TOUCHABLE);
  if (selected) view.camera.focus(unitById(battle, selected), { at: true });
  await view.ready();
  $('wait').hidden = true;
  $('gear').disabled = busy = false;
  drain();
  // Not always the same one, and sometimes nobody.
  const speakers = [...living(battle, ME).filter((unit) => barksOf(unit)), ...(tip ? [] : [null])];
  if (!saved) utter(speakers[setup.seed % speakers.length], 'deploy');
  if (battle.winner === null && battle.active !== ME) enemyTurn();
  refresh();
  // Now that it is known what lies over the map: the squad in the middle of what is free, or at least the one that is selected.
  const squad = living(battle, ME), middle = (axis) => { const all = squad.map((unit) => unit[axis]); return Math.round((Math.min(...all) + Math.max(...all)) / 2); };
  if (selected) {
    view.camera.focus({ q: middle('q'), r: middle('r') }, { at: true });
    view.camera.show(unitById(battle, selected));
  }
  return new Promise((resolve) => { finished = resolve; });
}

const SEAM = `From round ${content.rules.seamRound}, you score a point at the start of each of your turns if one of your units stands on the green ground in the middle and no enemy does. Units that crouch or lie dormant do not count.`;
const TOUCHABLE = 38; // a hex is at least this many pixels wide when a battle opens

const MARKS = ['A yellow dot marks a machine that has done nothing yet this turn.', 'Point at a move or an attack, and the lamps of the power it takes blink. Beside an attack stands the same as a number. The arrow ↩ says that the enemy may shoot back.', 'A red question mark shows where you last saw an enemy.'];
const GOOD_TO_KNOW = {
  caldian: ['A crouching frame is harder to hit.', 'Walking uses the reactor. The battery is for weapons only.'],
  hive: ['Half of every wound stays open until the battle is over, unless the beast eats a wreck. To eat, end your turn on the wreck.', 'When a beast dies, the others near it rush at whoever killed it, unless they are dormant or next to another enemy.', 'A moon marks a dormant beast. It turns bright once the beast is ready to ambush.'],
  imperion: ['Dotted lines join linked machines. They share their batteries.', 'When a machine loses its Eye, the shock weakens the Eyes linked to it.', 'A storm strikes when the side that called it starts its next turn. It hits friends too, ' + `and walking out of it takes ${content.rules.stormDrag} times the usual power.`],
};
const REACTING = 'During the enemy’s turn, the weapons switched on here may shoot back, if their chance to hit is at least the one you pick. ' + `Nobody shoots back before round ${content.rules.reactionsFrom}.`;

const SPEEDS = [[1, 'Normal'], [2, 'Fast'], [4, 'Faster'], [12, 'Fastest']], SPEED = 'digital-tempest-speed';
/** The speed that was picked last, in this battle or an earlier one. */
function keptSpeed() {
  try {
    const kept = Number(localStorage.getItem(SPEED));
    return SPEEDS.some(([pace]) => pace === kept) ? kept : 1;
  } catch { return 1; } // a private window may refuse
}

/** What stands behind the gear: how fast everything moves, the help, and the way out where there is one. */
function options() {
  const heading = Object.assign(document.createElement('h3'), { textContent: 'Speed' }), speeds = Object.assign(document.createElement('div'), { className: 'choice' }), rest = Object.assign(document.createElement('div'), { className: 'choice' });
  const choices = SPEEDS.map(([pace, name]) => Object.assign(document.createElement('button'), { textContent: name, onclick: () => { view.pace = pace; mark(); try { localStorage.setItem(SPEED, pace); } catch { /* It holds for this visit. */ } } }));
  const mark = () => choices.forEach((each, i) => { each.className = SPEEDS[i][0] === view.pace ? 'on' : ''; each.setAttribute('aria-pressed', SPEEDS[i][0] === view.pace); });
  mark();
  speeds.append(...choices);
  rest.append(Object.assign(document.createElement('button'), { textContent: 'Help', className: $('gear').classList.contains('new') ? 'on' : '', onclick: () => { $('gear').classList.remove('new'); openHelp('How to play', helpText()); } }));
  if (mayQuit && battle.winner === null) rest.append(Object.assign(document.createElement('button'), { textContent: $('leave').textContent, onclick: () => { closeCard(); $('leave').onclick(); } }));
  const away = toMenu();
  if (away) rest.append(Object.assign(document.createElement('button'), { textContent: 'Main menu', title: 'The battle is saved', onclick: away }));
  openCard('Options', heading, speeds, rest);
}

/** What stands behind Help: the task, the controls, and every button of the selected machine. */
function helpText() {
  const unit = unitById(battle, selected), { faction } = living(battle, ME)[0] ?? battle.units.find((each) => each.side === ME), mine = unit?.alive && unit.side === ME;
  const touch = finger || matchMedia('(pointer: coarse)').matches;
  const buttons = mine ? [...$('unit').querySelectorAll('button[title]')].filter((each) => each.title.length > 20 && !('react' in each.dataset)).map((each) => [each.textContent, each.title.replace(/([^.])\n/g, '$1. ')]) : [];
  return [
    ['Your task', advice?.task ?? (battle.mission.type === 'seam' ? SEAM : taskText()), battle.mission.relief ? 'You can also win by destroying every enemy, but only once the reinforcements have arrived.' : null],
    ['Tip', advice?.tip],
    ['Controls', ...(touch
      ? ['Tap a hex to see what walking there would do. Tap it again to go.', 'Tap an enemy to see what you can hit it with, then tap an attack. Tap an enemy twice quickly to read about it.', 'Drag to look around. Pinch to zoom.', 'Tap the name of a machine to fold its menu away. Tap the top of the screen to read what has happened.']
      : ['Click a lit hex to walk there.', 'Click an enemy to see what you can hit it with, then click an attack. Double-click an enemy to read about it.', 'Scroll to zoom. Drag with the right mouse button to look around.', 'Tab picks the next machine and Enter ends the turn. Q and E turn the machine. A number picks a weapon, F fires them all, Escape goes back to walking, and O opens the options.'])],
    ['Shields', unit?.alive && mine && unit.shields.length === 6 ? 'Drag the dot in the small shield picture to make that side stronger and the others weaker. In the middle, every side is the same. It costs nothing, and the shield goes back to the shape you chose at the start of each of your turns.' : null],
    ['Good to know', ...MARKS, ...GOOD_TO_KNOW[faction]],
    [unit?.alive ? content.chassis[unit.chassis].name : null, ...buttons, ...(mine && unit.weapons.length ? [['React with', REACTING]] : []), ...(unit?.alive ? unit.devices.map((id) => [content.devices[id].name, content.devices[id].text]) : [])],
  ];
}
// Extra power that each machine has spent so far on getting out of a storm.
const strain = new Map();
const DIRECTIONS = ['right', 'down right', 'down left', 'left', 'up left', 'up right'];

/** Everything the player may see now, and nothing else. */
const shownUnits = () => [...living(battle, ME), ...visibleEnemies(content, battle, ME)];

/** 1.25 as "25%". */
const percent = (factor) => `${Math.round(100 * factor - 100)}%`;

// ---- Commands

function command(order) {
  leaving = null;
  ending = false;
  if (told) picture = { task: taskText(), units: new Map(battle.units.map(({ id, alive, structure, ceiling, shields }) => [id, { alive, structure, ceiling, shields: [...shields] }])) };
  for (const unit of visibleEnemies(content, battle, ME)) known.add(unit.id);
  const result = issue(content, battle, order);
  if (!result.ok) say(REASONS[result.reason] ?? result.reason, '#ff8a70');
  else if (order.type === 'endTurn') { used.clear(); toured.clear(); }
  // Getting up is not yet doing something.
  else if (!['shields', 'guard', 'reactions', 'brood'].includes(order.type) && !(order.type === 'crouch' && !unitById(battle, order.unit).crouched)) used.add(order.unit);
  drain();
  remember();
  // The enemy's turn is saved as a whole: taken up again, it is thought through from its start and comes out the same.
  if (result.ok && (battle.active === ME || order.type === 'endTurn')) keepBattle(battle, [...lastSeen]);
  refresh();
  return result.ok;
}

async function walk(entry) {
  const id = selected;
  const mine = game;
  busy = true;
  const seen = visibleEnemies(content, battle, ME);
  if (unitById(battle, id).crouched) command({ type: 'crouch', unit: id });
  for (const step of stepsTo(entry)) {
    const { q, r, facing } = unitById(battle, id);
    if (!command({ type: 'step', unit: id, step }) || !unitById(battle, id).alive || battle.winner !== null) break;
    const now = unitById(battle, id);
    if (now.q === q && now.r === r && now.facing === facing) break;
    const met = visibleEnemies(content, battle, ME).find((unit) => !seen.includes(unit));
    if (met) { say('Contact! Movement stopped.', '#ffb347'); shown.then(() => mine === game && view.camera.show(met)); break; }
    await shown;
    if (mine !== game) return;
  }
  busy = false;
  refresh();
}

function endTurn() {
  if (busy || !battle || battle.winner !== null) return;
  mode = 'move';
  target = null;
  command({ type: 'endTurn' });
  if (battle.winner === null) enemyTurn();
}

async function enemyTurn() {
  const mine = game;
  busy = true;
  refresh();
  await shown;
  for (const order of turnOrders(content, battle, HABITS.judge)) {
    if (mine !== game) return;
    command(order);
    await shown;
  }
  if (mine !== game) return;
  if (battle.winner === null) command({ type: 'endTurn' });
  await shown;
  busy = false;
  if (!unitById(battle, lastMine)?.alive) lastMine = living(battle, ME)[0]?.id ?? null;
  if (lastMine && !unitById(battle, selected)?.alive) selected = lastMine;
  refresh();
  if (battle.winner === null && selected) view.camera.show(unitById(battle, selected));
}

/** Turns the selected machine, or the way it will face after a fold. */
function turn(step) {
  if (mode === 'fold') { foldFacing = (foldFacing + (step === 'left' ? 5 : 1)) % 6; explain(); } else command({ type: 'step', unit: selected, step });
}

function select(id) {
  selected = id;
  if (unitById(battle, id).side === ME) lastMine = id;
  ending = false;
  leaving = target = null;
  mode = 'move';
  relaying = false;
  view.camera.show(unitById(battle, id));
  refresh();
}

function nextUnit() {
  const alive = living(battle, ME);
  if (!alive.length) return;
  const at = alive.findIndex((unit) => unit.id === lastMine), round = [...alive.slice(at + 1), ...alive.slice(0, at + 1)];
  toured.add(lastMine);
  if (alive.every((unit) => toured.has(unit.id))) { toured.clear(); toured.add(lastMine); }
  const left = round.filter((unit) => !toured.has(unit.id));
  select((left.find(untouched) ?? left[0] ?? round[0]).id);
}

// ---- What happened

/** What to call a unit, at the start of a sentence or inside one. */
const label = (id, inside = false) => {
  const unit = unitById(battle, id);
  const { name } = content.chassis[unit.chassis];
  return unit.side !== ME ? `${inside ? 'enemy' : 'Enemy'} ${name}` : unit.pilot?.name ? `${unit.pilot.name}’s ${name}` : `${inside ? 'your' : 'Your'} ${name}`;
};

/** What a side calls its protection and what is under it. */
const shieldWord = (unit) => (unit.faction === 'imperion' ? 'Eye' : 'shield');
const bodyWord = (unit) => (unit.faction === 'hive' ? 'body' : 'hull');
/** What the loss of an Eye did to the machines linked to it, for the log. */
const hurt = (losses) => (losses.length ? ` The shock weakens the Eyes linked to it: ${losses.map(({ unit, loss }) => `${label(unit, true)} −${Math.round(loss)}`).join(', ')}.` : '');

const reloaded = (frames) => (frames === 1 ? '1 frame reloads' : `${frames} frames reload`);

/** What eating brought home, for the log. */
const brings = ({ unit, wrecks }) => {
  const gain = unitById(battle, unit).side === ME ? sum(wrecks.map((id) => unitById(battle, id)).filter((wreck) => wreck.side !== ME).map((wreck) => biomass(wreck.chassis))) : 0;
  return gain ? `. +${gain} biomass` : '';
};
const damage = (unit, shield, structure) => `${unit.shields.length ? `${Math.round(shield)} ${shieldWord(unit)}, ` : ''}${Math.round(structure)} ${bodyWord(unit)}`;

function write(text, colour = '') {
  const item = document.createElement('li');
  item.textContent = text;
  item.style.color = colour;
  if (/^Round \d/.test(text)) item.className = 'turn';
  $('log').prepend(item);
  while ($('log').childElementCount > 80) $('log').lastChild.remove();
}

const say = write;

/** Shows what has just been done to a machine: over it, or below it if the attacks on offer stand there. */
function float(id, shield, structure) {
  const now = performance.now(), at = view.where(id), top = view.where(id, true), { q, r } = unitById(battle, id), parts = [[shield, '#7cc4ff'], [structure, '#ff9a86']].filter(([loss]) => loss >= 0.5).map(([loss, colour]) => [`−${Math.round(loss)}`, colour]);
  if (!at) return;
  const under = id === target, { scale } = view.camera, ground = view.project({ q, r });
  floats.push({ id, q, r, x: (at.x - ground.x) / scale, y: ((under ? at.y : top.y) - ground.y) / scale + (under ? 3 : 0), below: under ? 58 : 0, parts: parts.length ? parts : [['miss', '#e8e2d4']], born: now, up: floats.filter((each) => each.id === id && now - each.born < 500).length });
}

/** A pilot says one of their lines. */
function utter(unit, moment) {
  const line = unit && unit.side === ME && barksOf(unit)?.[moment];
  if (!line) return;
  write(`${unit.pilot.name}: “${line}”`, '#e8c98a');
  $('bark').textContent = `“${line}”`;
  $('bark').dataset.name = unit.pilot.name;
  $('bark').classList.remove('on');
  void $('bark').offsetWidth; // starts the fade again
  $('bark').classList.add('on');
}

function drain() {
  for (const unit of visibleEnemies(content, battle, ME)) known.add(unit.id);
  const isKnown = (id) => unitById(battle, id).side === ME || known.has(id);
  // What is said about each event waits until the event has been seen.
  const lines = battle.events.map(() => []);
  let line = null;
  const say = (...words) => line.push(() => write(...words));
  const speak = (...words) => line.push(() => utter(...words));
  battle.events.forEach((event, i) => {
    line = lines[i];
    if ((event.type === 'shot' && isKnown(event.target)) || (event.type === 'stormed' && isKnown(event.unit))) line.push(() => float(event.target ?? event.unit, event.shield, event.structure));
    if (event.type === 'shot') {
      const to = unitById(battle, event.target);
      const weapon = content.weapons[event.weapon].name;
      const effect = event.shield + event.structure > 0 ? damage(to, event.shield, event.structure) : 'miss';
      const why = event.reaction === 'return' ? ' returns fire' : event.reaction === 'lunge' ? ' lunges' : event.reaction ? ' reacts' : '';
      say(isKnown(event.unit) ? `${label(event.unit)}${why}: ${weapon} at ${label(event.target, true)}, ${Math.round(event.chance)}%: ${effect}${event.healed >= 1 ? `, and it heals ${Math.round(event.healed)}` : ''}` : `A hidden enemy fires at ${label(event.target, true)}: ${effect}`, unitById(battle, event.unit).side === ME ? '' : '#c9a0a0');
      if (to.alive && event.structure > 0 && to.structure < to.stats.structure / 2 && to.structure + event.structure >= to.stats.structure / 2) speak(to, 'hurt');
    } else if (event.type === 'destroyed' && isKnown(event.unit)) {
      say(`${label(event.unit)} destroyed`, '#ffb347');
      if (battle.mission.relief && !visibleEnemies(content, battle, ME).length) say(`No enemies in sight. Their reinforcements arrive in round ${battle.mission.relief.round}.`, '#ffb347');
      const lost = unitById(battle, event.unit);
      if (lost.side !== ME) speak(unitById(battle, event.by), 'kill');
      else if (barksOf(lost)) speak(lost, 'death');
      else speak(living(battle, ME).find((unit) => barksOf(unit)), 'friendLost');
    } else if (event.type === 'retreat') say(`${label(event.unit)} leaves the field`, '#8fb7d9');
    else if (event.type === 'turn') say(`Round ${event.round}: ${event.side === ME ? 'your turn' : 'enemy turn'}`, '#8fb7d9');
    else if (event.type === 'seam') say(`${event.side === ME ? 'You hold' : 'The enemy holds'} the seam: ${event.score}`, '#8fb7d9');
    else if (event.type === 'lane' && isKnown(event.unit)) say(`${label(event.unit)} covers a fire lane: ${DIRECTIONS[event.direction]}`);
    else if (event.type === 'stormed' && isKnown(event.unit)) say(`The storm hits ${label(event.unit, true)}: ${damage(unitById(battle, event.unit), event.shield, event.structure)}`, '#8fb7d9');
    else if (event.type === 'step' && event.dragged) {
      strain.set(event.unit, (strain.get(event.unit) ?? 0) + event.dragged);
      if (event.free && isKnown(event.unit)) say(`${label(event.unit)} fights its way out of the storm. The wind costs it ${Math.round(strain.get(event.unit))} extra power.`, '#8fb7d9');
      if (event.free) strain.delete(event.unit);
    } else if (event.type === 'relief') say('Enemy reinforcements have arrived at the right edge of the map.', '#ffb347');
    else if (event.type === 'storm') say('The storm strikes', '#8fb7d9');
    else if (event.type === 'forecast') say('A storm is coming.', '#ffb347');
    else if (event.type === 'feedback' && isKnown(event.unit)) say(`${label(event.unit)} loses its Eye.${hurt(event.losses.filter(({ unit }) => isKnown(unit)))}`);
    else if (event.type === 'bump') say(`${label(event.unit)} reveals a hidden unit on contact: ${label(event.into, true)}!`, '#ffb347');
    else if (event.type === 'discharge' && isKnown(event.unit)) say(`${label(event.unit)} is shocked by the Eye it struck`);
    else if (event.type === 'lunge' && isKnown(event.unit)) say(`${label(event.unit)} lunges at the killer`, '#ffb347');
    else if (event.type === 'eat' && isKnown(event.unit)) say(`${label(event.unit)} eats a wreck${event.mended >= 1 ? ` and mends ${Math.round(event.mended)} body` : ''}${brings(event)}`, '#a8c860');
    else if (event.type === 'call' && isKnown(event.unit)) say(`${label(event.unit)} calls in the debt: ${reloaded(event.frames.filter(isKnown).length)}`, '#ffb347');
    else if (event.type === 'swap' && isKnown(event.unit)) say(`${label(event.unit)} and ${label(event.with, true)} swap places`);
    else if (event.type === 'born' && isKnown(event.unit)) say(`${label(event.unit)} is born`);
    else if (event.type === 'ore' && event.total) say(`Ore gathered: ${event.total}${battle.mission.ore ? ` of ${battle.mission.ore}` : ''}${event.gone ? '. That hex is empty now' : ''}${event.full ? '. The lift is full for this turn' : ''}`, '#8fb7d9');
    else if (event.type === 'site') say('Site reached', '#8fb7d9');
    else if (event.type === 'end') say(event.winner === 'draw' ? 'A draw' : event.winner === ME ? 'You win' : 'You lose', '#ffb347');
  });
  if (battle.events.some((event) => event.type === 'turn')) strain.clear();
  told = false;
  const mine = shown = view.play(battle.events, shownUnits(), (i) => lines[i].forEach((tell) => tell()));
  mine.then(() => {
    if (mine !== shown) return;
    told = true;
    picture = null;
    refresh();
  });
  battle.events.length = 0;
  known = new Set(visibleEnemies(content, battle, ME).map((unit) => unit.id));
}

// ---- Panel

function button(text, action, { on = false, off = false, title = '', kind = null, cost = null } = {}) {
  const element = document.createElement('button');
  element.textContent = text;
  element.title = title;
  element.className = on ? 'on' : '';
  if (kind) element.dataset.kind = kind;
  if (cost && !off && cost[0] <= (unitById(battle, selected)?.reactor ?? 0)) { // what cannot be paid is refused, and takes nothing
    element.onpointerenter = ({ pointerType }) => { if (pointerType !== 'touch') light(poised = cost); };
    element.onpointerleave = () => { poised = null; explain(); };
  }
  element.disabled = off || busy || battle.winner !== null;
  element.onclick = action;
  return element;
}

/** The power that is left, as two groups of lamps in one row. light() says what an order would take, and those lamps blink. */
let light = () => {};
function lamps(groups) {
  const box = Object.assign(document.createElement('div'), { className: 'lamps' });
  // One lamp stands for a round amount, so large that they fit in one row.
  const each = [10, 20, 40, 80].find((size) => sum(groups.map(({ max }) => Math.ceil(max / size))) <= 28) ?? 160;
  const parts = groups.map(({ name, value, max, kind }) => {
    const part = Object.assign(document.createElement('div'), { className: kind }), label = document.createElement('span'), row = document.createElement('div'), takes = document.createElement('b');
    label.append(`${name} ${Math.round(value)} `, takes);
    const all = Array.from({ length: Math.ceil(max / each) }, () => document.createElement('i'));
    part.style.flexGrow = all.length;
    row.append(...all);
    part.append(label, row);
    box.append(part);
    return { all, value, takes };
  });
  light = (spent = [0, 0]) => parts.forEach(({ all, value, takes }, which) => {
    const cost = Math.min(value, spent[which] ?? 0), share = (power, at) => `${100 * Math.max(0, Math.min(1, power / each - at))}%`;
    takes.textContent = Math.round(cost) ? `−${Math.round(cost)}` : '';
    all.forEach((lamp, at) => { lamp.style.setProperty('--on', share(value, at)); lamp.style.setProperty('--stays', share(value - cost, at)); });
  });
  light();
  return box;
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

/** The strength of each shield, laid out as on the map. On the player's own machines the dot can be dragged, and the shield follows it. */
function shieldMap(unit, shields) {
  const at = (side, far) => { const turn = side * Math.PI / 3; return `${(46 + far * Math.cos(turn)).toFixed(1)} ${(42 + far * Math.sin(turn)).toFixed(1)}`; };
  const text = (side, far) => at(side, far).split(' ');
  const full = unit.stats.shield / 6;
  const box = document.createElement('div');
  box.className = 'shields';
  box.title = 'Shield strength on each side. The arrow marks the front.';
  const front = `<path class="front" d="M${at(unit.facing - 0.25, 19)}L${at(unit.facing, 23)}L${at(unit.facing + 0.25, 19)}"/>`;
  const sides = (values) => values.map((value, side) => {
    const way = (unit.facing + side) % 6, [x, y] = text(way, 37), colour = value < full * 0.25 ? '#ff6a4d' : value < full * 0.7 ? '#e8c14a' : '#4fb4ff';
    return `<path d="M${at(way - 0.5, 27)}L${at(way + 0.5, 27)}" stroke="${colour}"/><text x="${x}" y="${Number(y) + 3.5}" fill="${colour}">${Math.round(value)}</text>`;
  }).join('') + front;
  box.innerHTML = `<svg viewBox="0 0 92 84"><g>${sides(shields)}</g></svg>`;
  if (unit.side !== ME || battle.active !== ME || busy || battle.winner !== null) return box;
  const svg = box.firstChild, dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle'), turn = unit.facing * Math.PI / 3, REACH = 16;
  // While the shield follows the enemy, or in a battle saved before there was a dot, the dot shows where most of it is.
  const lean = [Math.cos, Math.sin].map((of) => sum(shields.map((value, side) => value * of(side * Math.PI / 3))) / Math.max(1, sum(shields)) * 1.5);
  let point = unit.focus ?? lean, held = null; // the finger that has the dot
  const put = () => { const far = Math.max(1, Math.hypot(...point)), [x, y] = point.map((v) => v / far * REACH); dot.setAttribute('cx', 46 + x * Math.cos(turn) - y * Math.sin(turn)); dot.setAttribute('cy', 42 + x * Math.sin(turn) + y * Math.cos(turn)); };
  const show = () => { put(); svg.firstChild.innerHTML = sides(spreadShields(content, unit, shieldsAt(point))); };
  const give = () => command({ type: 'shields', unit: unit.id, focus: point });
  const follow = (event) => {
    const { left, top, width } = svg.getBoundingClientRect(), k = 92 / width, x = ((event.clientX - left) * k - 46) / REACH, y = ((event.clientY - top) * k - 42) / REACH, far = Math.hypot(x, y);
    // Near the middle it falls into place.
    point = far < 0.22 ? [0, 0] : [x * Math.cos(turn) + y * Math.sin(turn), y * Math.cos(turn) - x * Math.sin(turn)].map((v) => v / Math.max(1, far));
    show();
  };
  put();
  dot.setAttribute('r', 6);
  svg.append(dot);
  box.classList.add('live');
  box.title = 'Drag the dot to strengthen the shield on that side. In the middle, every side is the same.';
  svg.onpointerdown = (event) => { if (event.button || held !== null) return; event.preventDefault(); held = event.pointerId; svg.setPointerCapture(held); follow(event); };
  svg.onpointermove = (event) => { if (event.pointerId === held) follow(event); };
  svg.onpointerup = (event) => { if (event.pointerId === held) give(); };
  svg.onpointercancel = (event) => { if (event.pointerId === held) refresh(); };
  return box;
}

/** How near a Knell is to giving birth. */
function broodText(unit) {
  const { rules } = content, cost = Math.round(rules.broodCost * unit.stats.broodCost);
  if (living(battle, ME).length >= rules.sideLimit) return `No room for another beast (${rules.sideLimit})`;
  const fed = sum(living(battle, ME).filter((other) => other.brooding && living(battle, ME).find((each) => each.stats.broods && distance(each, other) <= rules.broodRange) === unit).map((other) => other.reactor));
  return `Next ${content.chassis[rules.broodChild].name}: ${Math.floor(unit.brood)} / ${cost}${fed ? `, up to +${Math.floor(fed)} next turn` : ''}`;
}

/** What the battle cost, for the banner at its end. */
function toll() {
  const all = battle.units.filter((unit) => unit.side === ME), noun = all[0].faction === 'hive' ? 'beast' : 'machine';
  const parts = [['still standing', all.filter((unit) => unit.alive)], ['retreated', all.filter((unit) => unit.left)], ['destroyed', all.filter((unit) => !unit.alive && !unit.left)]].filter(([, units]) => units.length);
  return parts.map(([what, { length }], i) => (i ? `${length} ${what}` : `${length} ${noun}${length === 1 ? '' : 's'} ${what}`)).join(', ') + '.';
}

/** Who stands on the seam, as far as the player can tell. */
function seamText() {
  const [mine, theirs] = [living(battle, ME), visibleEnemies(content, battle, ME)].map((units) => units.some((unit) => !unit.crouched && distance(unit, battle.seam) <= content.rules.seamRange));
  return mine && theirs ? 'Contested' : mine ? 'You hold it' : theirs ? 'The enemy holds it' : 'Nobody on it';
}

/** The task, how far it has got, and what is still to come. */
const taskText = () => `${goalText()}${battle.mission.relief ? `. Enemy reinforcements in round ${battle.mission.relief.round}` : ''}`;

function goalText() {
  const { mission, score, ore, visited, round } = battle;
  const last = mission.maxRounds ?? content.rules.maxRounds;
  const left = last - round + 1, soon = left <= 8 ? ` · ${left} ${left === 1 ? 'round' : 'rounds'} left` : '';
  switch (mission.type) {
    case 'destroy': return `Destroy every enemy${soon}`;
    case 'survive': return `Survive round ${Math.min(round, mission.rounds)} of ${mission.rounds}`;
    case 'mine': return `Ore ${ore} of ${mission.ore}, by round ${last}`;
    case 'recon': return `Sites ${visited.length} of ${mission.sites.length}, by round ${last}`;
    case 'base': return `Buildings left: ${living(battle, 1 - ME).filter((unit) => unit.building).length}. Last round: ${last}`;
    default: return `Seam ${score[ME]}–${score[1 - ME]}, first to ${seamPoints(content, battle)}. ${seamText()}${soon}`;
  }
}

/** Whether a machine has done nothing yet this turn. */
const untouched = (unit) => battle.active === ME && !used.has(unit.id) && !unit.moved && !unit.fired && !(unit.crouched && unit.faction === 'hive') && unit.lane === null && energyLeft(content, battle, unit) > 0;

/** Keeps track of enemies that have slipped out of sight, until somebody looks at the place again. */
function remember() {
  const inSight = visibleEnemies(content, battle, ME);
  for (const { id, chassis, q, r } of inSight) lastSeen.set(id, { chassis, q, r, round: battle.round, now: true });
  for (const [id, spot] of lastSeen) {
    if (inSight.some((unit) => unit.id === id)) continue;
    spot.now = false;
    if (sideSees(content, battle, ME, { q: spot.q, r: spot.r, crouched: false })) lastSeen.delete(id);
  }
}

function refresh() {
  poised = null;
  if (!busy) remember();
  const over = battle.winner !== null && told;
  const outcome = battle.winner === 'draw' ? 'Draw' : battle.winner === ME ? 'Victory' : 'Defeat';
  if (over && $('result').hidden) {
    const [heading, text, button] = $('result').children;
    heading.textContent = outcome;
    const rounds = Math.min(battle.round, battle.mission.rounds ?? Infinity);
    text.textContent = `${rounds} ${rounds === 1 ? 'round' : 'rounds'}. ${toll()}`;
    button.textContent = $('leave').textContent;
    button.onclick = $('leave').onclick;
    closeCard(); // or it would lie over the result
    $('result').hidden = false;
    button.focus();
  } else if (!over) $('result').hidden = true;
  const idle = living(battle, ME).filter(untouched).length;
  $('turn').textContent = over ? outcome : `Round ${battle.round} · ${battle.active === ME ? 'your turn' : 'enemy turn'}`;
  $('end').textContent = ending ? `End turn? ${idle} idle` : 'End turn';
  $('next').textContent = idle ? `Next (${idle})` : 'Next';
  $('score').textContent = picture?.task ?? taskText();
  $('leave').hidden = !over; // before that it is among the options
  $('end').disabled = $('next').disabled = busy || battle.winner !== null;
  // An enemy that slips out of sight can no longer be inspected.
  const chosen = unitById(battle, selected);
  if (chosen && !picture && !(chosen.alive && canSee(chosen))) {
    selected = living(battle, ME)[0]?.id ?? null;
    mode = 'move';
  }
  const unit = unitById(battle, selected);
  const panel = $('unit');
  panel.textContent = '';
  places = new Map();
  const was = picture?.units.get(unit?.id) ?? unit;
  if (was?.alive) {
    const type = { ...content.chassis[unit.chassis], ...unit.stats };
    const { rules } = content;
    const mine = unit.side === ME;
    if (mine && unit.alive && battle.active === ME && battle.winner === null) places = bestPlaces(upright(unit));
    const title = document.createElement('h2');
    title.onclick = () => { if (aiming() || target) { target = null; unpoint(); return refresh(); } folded = !folded; return refresh(); }; // only does anything on a phone, where this menu lies over the map
    title.textContent = `${content.chassis[unit.chassis].name}${unit.pilot?.name ? `, ${unit.pilot.name}` : ''}${unit.side === ME ? '' : ' (enemy)'}`;
    const vitals = Object.assign(document.createElement('div'), { className: 'vitals' }), bars = document.createElement('div');
    vitals.append(bars);
    if (unit.shields.length === 6) vitals.append(shieldMap(unit, was.shields));
    panel.classList.toggle('more', more && mine);
    panel.append(title, vitals);
    bars.append(bar(unit.faction === 'hive' ? 'Body' : 'Hull', was.structure, type.structure, '#c96f4a'));
    if (type.shield) bars.append(bar(type.arcs === 1 ? 'Eye' : 'Shield', sum(was.shields), type.shield, '#4fb4ff'));
    if (unit.faction === 'hive' && was.ceiling < type.structure - 1) panel.append(Object.assign(document.createElement('div'), { textContent: `Can heal to ${Math.round(was.ceiling)}`, className: 'hint' }));
    if (!mine && unit.weapons.length) panel.append(Object.assign(document.createElement('div'), { textContent: `Weapons: ${unit.weapons.map((slot) => `${content.weapons[slot.id].name} (range ${rangeOf(content, slot.id, unit)})`).join(', ')}`, className: 'hint' }));
    if (mine && unit.faction === 'hive' && unit.crouched) panel.append(Object.assign(document.createElement('div'), { textContent: unit.slept ? `Ready to ambush: ${percent(rules.ambush)} more damage` : 'Dormant', className: 'hint' }));
    if (mine && type.broods && rules.brood) panel.append(Object.assign(document.createElement('div'), { textContent: broodText(unit), className: 'hint' }));
    if (mine && unit.quiet) panel.append(Object.assign(document.createElement('div'), { textContent: 'Can’t react until your next turn', className: 'hint' }));
    if (mine && unit.repaying) panel.append(Object.assign(document.createElement('div'), { textContent: 'Weaker reactor this turn', className: 'hint' }));
    if (unit.hide) panel.append(Object.assign(document.createElement('div'), { textContent: `Hide hardened against ${[unit.hide, unit.hideToo].filter(Boolean).join(' and ')} damage`, className: 'hint' }));
    if (!mine && unit.devices.length) panel.append(Object.assign(document.createElement('div'), { textContent: unit.devices.map((id) => content.devices[id].name).join(', '), className: 'hint' }));
    if (mine) {
      // What a machine needs just to run is gone before it can be spent.
      const groups = [{ name: 'Reactor', kind: 'reactor', value: unit.reactor, max: type.reactor - type.upkeep }];
      if (type.battery) groups.push({ name: unit.faction === 'imperion' ? 'Linked batteries' : 'Battery', kind: 'battery', value: batteryLeft(content, battle, unit), max: type.battery + sum(linked(content, battle, unit).map((other) => other.stats.battery)) });
      vitals.after(lamps(groups));
      const weapons = unit.weapons.map((slot, index) => {
        const weapon = content.weapons[slot.id];
        const most = weapon.delayed ? unit.stats.storms : weapon.shots;
        return button(`${index + 1}. ${weapon.name} ${'●'.repeat(slot.shots)}${'○'.repeat(Math.max(0, most - slot.shots))}${slot.ammo === null || slot.ammo > 6 ? '' : ` ${slot.ammo} left`}`, () => { mode = weapon.delayed ? 'forecast' : index; refresh(); }, {
          kind: weapon.kind, on: mode === index || (mode === 'forecast' && weapon.delayed), off: !canFire(content, battle, unit, index), cost: fromBoth(unit, shotCost(content, battle, unit, slot)),
          title: `${slot.ammo === null ? '' : `${slot.ammo} rounds left. `}${Math.round(shotCost(content, battle, unit, slot))} power a shot, range ${rangeOf(content, slot.id, unit)}, ${weapon.kind} damage.\nTakes ${weapon.shield || Math.round(weapon.armor * rules.shieldWear)} from a shield, or ${weapon.armor} from the hull or body behind it, less its armour.${weapon.penetrating ? `\n${weapon.penetrating} more goes straight through a shield.` : ''}`,
        });
      });
      const feeding = []; // orders for the whole pack, under More
      const later = []; // below the weapons, where it cannot push one of them from under the mouse
      const extra = [button('Move', () => { mode = 'move'; refresh(); }, { on: mode === 'move' }), button('⟲', () => turn('left'), { title: 'Turn left (Q)', cost: mode === 'fold' || unit.crouched ? null : [type.turn, 0] }), button('⟳', () => turn('right'), { title: 'Turn right (E)', cost: mode === 'fold' || unit.crouched ? null : [type.turn, 0] })];
      if (unit.faction === 'caldian') {
        extra.push(button(unit.crouched ? 'Stand' : 'Crouch', () => command({ type: 'crouch', unit: unit.id }), { cost: [type.crouch, 0], title: `Costs ${type.crouch} power. A crouching frame is ${rules.crouchTarget}% harder to hit, and low ground can hide it. It can’t walk or turn, sees less over hills, and its own shots are ${rules.crouchShooter}% less likely to hit.` }));
        extra.push(button('Fire lane', () => { mode = 'lane'; refresh(); }, { on: mode === 'lane', off: unit.quiet, title: `${unit.quiet ? 'Not now: a frame that has fired a borrowed shot can’t react this turn.\n' : ''}${battle.round < rules.reactionsFrom ? `It has no use yet: nobody shoots back before round ${rules.reactionsFrom}.\n` : ''}Spend ${rules.laneCost} power to cover one direction until your next turn. React only there, up to twice per enemy, with ${percent(rules.laneForce)} more damage and no aim penalty for reacting or crouching.` }));
        if (type.calls && rules.call && !unit.called) {
          const called = callable(content, battle, unit);
          extra.push(button('Call in the debt', () => command({ type: 'call', unit: unit.id }), { off: !called.length, title: `Once per battle. Every frame within ${rules.callRange} hexes reloads each weapon it has emptied. You then aim those shots yourself. They cost no power and do ${percent(rules.redlineForce)} more damage, but a frame that fires any of them can’t react until your next turn, and then has only half its reactor.${called.length ? ` Ready now: ${called.map(({ frame }) => label(frame.id).replace('Your ', '')).join(', ')}.` : ' Fire first, then call.'}` }));
        }
        unit.weapons.forEach((slot, index) => {
          const tired = unit.repaying && !unit.stats.redlineAgain;
          if (slot.shots === 0 && !unit.debt) later.push(button(`Redline ${index + 1}`, () => { if (command({ type: 'redline', unit: unit.id, weapon: index })) { mode = index; refresh(); } }, { off: tired, title: `${tired ? 'Not now: it is still paying for the last one.\n' : ''}Take one extra shot for no power and deal ${percent(rules.redlineForce)} more damage. In return, this frame can’t react until your next turn, and its reactor then produces half power. You pay this price even if you don’t fire.${unit.lane === null ? '' : '\nIt will also give up its fire lane.'}` }));
        });
      }
      if (unit.faction === 'hive') {
        extra.push(button(unit.crouched ? 'Wake' : 'Lie dormant', () => command({ type: 'crouch', unit: unit.id }), { cost: [type.crouch, 0], title: `A dormant beast usually can’t be seen from more than ${rules.dormantSeen} hexes away, and it heals twice as fast. It strikes ${percent(rules.ambush)} harder if it has been dormant since the turn began, or when it reacts. Attacking wakes it, and so does getting up to walk.` }));
        const awake = living(battle, ME).filter((other) => !other.crouched && other.reactor >= other.stats.crouch);
        if (awake.length > 1) feeding.push(button('All lie dormant', () => awake.forEach((other) => command({ type: 'crouch', unit: other.id })), { title: 'Hides every beast that is still awake and has the power for it. Do this last, before you end your turn.' }));
        // Only worth asking when there is somebody to feed.
        if (unit.brooding || living(battle, ME).some((other) => other.stats.broods)) feeding.push(button(unit.brooding ? 'Feeding the Knell' : 'Mending', () => command({ type: 'brood', unit: unit.id, on: !unit.brooding }), { title: `Click to choose what spare power does next turn: heal this beast, or feed a Knell within ${rules.broodRange} hexes so it can give birth.` }));
        if (unit.stats.broods) {
          const beasts = living(battle, ME).filter((other) => distance(other, unit) <= rules.broodRange), on = !beasts.every((other) => other.brooding);
          feeding.push(button(on ? 'All feed' : 'All mend', () => beasts.forEach((other) => command({ type: 'brood', unit: other.id, on })), { title: `Tells every beast within ${rules.broodRange} hexes to ${on ? 'feed the Knell' : 'heal itself'} with its spare power.` }));
        }
      }
      // Why these cannot be used now, or null.
      const lacks = (cost) => (batteryLeft(content, battle, unit) < cost ? `Not now: it needs ${Math.round(cost)} battery power and ${Math.floor(batteryLeft(content, battle, unit))} is left.` : null);
      const foldStop = unit.folded ? 'Already used this turn.' : unit.fired ? 'Not now: this machine has fired.' : lacks(rules.foldCost * unit.stats.foldCost);
      const swapStop = unit.swapped ? 'Already used this turn.' : !linked(content, battle, unit).length ? 'Not now: no machine is linked to this one.' : lacks(rules.swapCost);
      if (unit.faction === 'imperion') extra.push(button('Fold', () => { mode = 'fold'; foldFacing = unit.facing; refresh(); }, { on: mode === 'fold', off: Boolean(foldStop), title: `${foldStop ? `${foldStop}\n` : ''}Turn left or right first to choose where it will face. Jump up to ${rules.foldRange} hexes for ${Math.round(rules.foldCost * unit.stats.foldCost)} battery power. Fold before firing. Folding prevents reactions and skips the next shield recharge.` }));
      if (unit.faction === 'imperion' && rules.relay && unit.weapons.some((slot) => content.weapons[slot.id].relay)) extra.push(button('Relay', () => { relaying = !relaying; refresh(); }, { on: relaying, off: unit.relayed, title: `Fire through a linked machine once per turn, normally for ${percent(rules.relayCost)} extra power. The enemy’s return fire hits the machine that relays. If there is no direct shot even after turning, this happens by itself. Dotted lines show the links, which reach ${rules.linkRange} hexes.` }));
      if (type.swaps && rules.swap) extra.push(button('Swap', () => { mode = 'swap'; refresh(); }, { on: mode === 'swap', off: Boolean(swapStop), title: `${swapStop ? `${swapStop}\n` : ''}Once per turn, trade places with a linked machine for ${rules.swapCost} battery power. Both can still fire.` }));
      const retreat = button(leaving?.id === unit.id ? 'Really retreat?' : 'Retreat', () => {
        if (leaving?.id !== unit.id) { leaving = { id: unit.id, since: Date.now() }; refresh(); } else if (Date.now() - leaving.since > 350) command({ type: 'retreat', unit: unit.id });
      }, { on: leaving?.id === unit.id, off: !canRetreat(battle, unit), title: 'The machine and its pilot get away safely and take no further part in this battle. The others can still win it. Only possible while standing in the two columns at the left edge of the map.' });
      if (ready(unit).length > 1) weapons.push(button('Fire all', () => { mode = 'all'; refresh(); }, { on: mode === 'all', title: 'Pick an enemy to fire every weapon that can hit it, those that wear shields down first, until power runs out or it is destroyed.' }));
      const holds = unit.weapons.every((slot) => !slot.react);
      const reactions = unit.weapons.flatMap((slot, index) => (content.weapons[slot.id].delayed ? [] : [button(`${index + 1}`, () => command({ type: 'reactions', unit: unit.id, weapon: index, on: !slot.react }), { on: slot.react, title: `${content.weapons[slot.id].name} ${slot.react ? 'is enabled for' : 'is disabled for'} reactions` })]));
      reactions.forEach((each) => { each.dataset.react = ''; });
      const threshold = document.createElement('select');
      threshold.append(...[20, 35, 50, 65, 80].map((at) => new Option(`at ${at}%+`, at, false, at === unit.reactAt)));
      threshold.disabled = busy;
      threshold.onchange = () => command({ type: 'reactions', unit: unit.id, at: Number(threshold.value) });
      extra.push(button('More…', () => { more = !more; refresh(); }, { on: more }));
      extra.at(-1).classList.add('open');
      extra[0].classList.add('move');
      weapons.push(...later);
      const seldom = [...(feeding.length ? [row(...feeding)] : []), row('React with', ...reactions, threshold, button('Hold fire', () => unit.weapons.forEach((slot, weapon) => command({ type: 'reactions', unit: unit.id, weapon, on: holds })), { on: holds, title: 'React with nothing, to save power or stay hidden. Press again to react with everything.' }))];
      if (type.arcs === 6) seldom.push(row('Shields', button(`Follow enemy: ${unit.guarding ? 'on' : 'off'}`, () => command({ type: 'guard', unit: unit.id, on: !unit.guarding }), { on: unit.guarding, title: 'Whenever you end your turn, this machine turns its shields toward the enemies it can see. Dragging the dot switches this off.' })));
      seldom.push(row(retreat));
      for (const each of seldom) each.hidden = !more && !(leaving?.id === unit.id);
      const main = [row(...extra), row(...weapons)];
      for (const each of main) each.classList.add('main'); // on a phone, one line each
      main[1].classList.add('guns');
      panel.append(...main, ...seldom);
    }
  }
  const aside = panel.parentNode;
  aside.classList.toggle('folded', folded);
  aside.classList.toggle('waiting', battle.active !== ME || battle.winner !== null);
  view.camera.cover = covered();
  mark();
  explain();
  offer();
}

/** Whether the controls float over the map, as they do on a phone. */
const floating = () => getComputedStyle($('unit').parentNode).position === 'absolute';
/** How much of the map they hide at the top and at the bottom. */
function covered() {
  if (!floating()) return [0, 0, 0];
  const stage = $('stage').getBoundingClientRect(), column = $('unit').parentNode.getBoundingClientRect();
  if (column.left > stage.left + 1) return [0, 0, stage.right - column.left]; // on a phone held sideways
  const menu = $('unit').getBoundingClientRect();
  return [$('turn').parentNode.getBoundingClientRect().bottom - stage.top, stage.bottom - Math.min(menu.height ? menu.top : Infinity, $('end').getBoundingClientRect().top), 0];
}

/** The enemy whose attacks are on offer. */
const offeredTo = () => (target ? unitById(battle, target) : null);

/** The attacks the selected machine can make on an enemy: weapon -> { index, name, chance, cost, shots }. Without any, what stands in the way, unless every shot has been fired. */
function attacksOn(unit, enemy) {
  const attacks = new Map(), armed = unit.weapons.map((slot, index) => ({ slot, index, weapon: content.weapons[slot.id] })).filter(({ slot, weapon }) => !weapon.delayed && slot.shots > 0 && slot.ammo !== 0);
  let short = false;
  for (const { slot, index, weapon } of armed) {
    const via = relayFor(unit, index, enemy), chance = hitChance(content, battle, slot.id, via ?? unit, enemy);
    if (chance === null) continue;
    if (!canFire(content, battle, unit, index, via)) { short = true; continue; }
    const had = attacks.get(weapon.id), shots = Math.min(slot.shots, slot.ammo ?? Infinity);
    if (had) had.shots += via ? 0 : shots; // only one shot a turn can be relayed
    else attacks.set(weapon.id, { index, name: weapon.name, chance: `${Math.round(chance)}%${via ? ' relayed' : ''}`, cost: Math.round(shotCost(content, battle, unit, slot, via)), shots: via ? 1 : shots });
  }
  if (attacks.size) return { attacks };
  const away = distance(unit, enemy), far = away - Math.max(...armed.map(({ slot }) => rangeOf(content, slot.id, unit)));
  const why = !armed.length ? (unit.weapons.every(({ id }) => content.weapons[id].delayed) ? 'No direct weapon' : null) : short ? 'Not enough power' : far > 0 ? `${far} ${far === 1 ? 'hex' : 'hexes'} too far`
    : armed.every(({ weapon }) => away < (weapon.minRange ?? 0)) ? 'Too close' : armed.some(({ slot }) => turnsToHit(unit, slot.id, enemy)) ? 'Turn to face it' : 'No clear shot';
  return { attacks, why };
}

/** Whether an enemy could answer a shot from this machine, as react() in the rules decides it. */
function answers(unit, enemy) {
  if (battle.round < content.rules.reactionsFrom) return false;
  const counted = enemy.lane === null ? enemy.returnedTo : [...enemy.shotAtMovers, ...enemy.returnedTo];
  if (counted.filter((id) => id === unit.id).length >= (enemy.lane === null ? 1 : 2)) return false;
  return enemy.weapons.some((slot) => slot.ammo !== 0 && !content.weapons[slot.id].delayed && hitChance(content, battle, slot.id, enemy, unit, true) !== null);
}

/** Shows them beside the enemy that was clicked, and nothing more. */
function offer() {
  const box = $('attacks'), unit = unitById(battle, selected), enemy = offeredTo();
  if (!enemy?.alive || !canSee(enemy) || !unit?.alive || unit.side !== ME || mode !== 'move' || busy || battle.active !== ME || battle.winner !== null) target = null;
  box.hidden = !target;
  if (!target) { probing = null; offered = new Map(); return; }
  if (floating()) $('unit').parentNode.classList.add('aiming'); // the menu makes room
  const { attacks, why } = attacksOn(unit, enemy), small = (text, name) => Object.assign(document.createElement('small'), { textContent: text, className: name });
  for (const [id, { name }] of attacks) offered.set(id, name);
  // With every shot fired there is nothing to say: the weapons stand there greyed out.
  if (!attacks.size && !why) for (const { id } of unit.weapons) if (!content.weapons[id].delayed) offered.set(id, content.weapons[id].name);
  // What has been used up stays in its place, or the next click would land on something else.
  const rows = [...offered].map(([id, name]) => {
    const attack = attacks.get(id);
    const row = button(attack ? `${name} ${attack.chance}` : name, (event) => {
      if (performance.now() - pressed.at < TWICE && Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y) < 24) return select(enemy.id); // the second half of a double click, where this has just appeared
      command({ type: 'fire', unit: unit.id, weapon: attack.index, target: enemy.id, via: relayFor(unit, attack.index, enemy)?.id });
      return undefined;
    }, { off: !attack, kind: content.weapons[id].kind });
    if (attack) row.append(small(attack.shots > 1 ? ` ×${attack.shots}` : '', 'shots'), small(`${attack.cost}`, 'cost'));
    row.onpointerenter = (event) => { if (event.pointerType !== 'touch' && attack) { probing = attack.index; explain(); } };
    row.onpointerleave = () => { if (probing !== null) { probing = null; explain(); } };
    return row;
  });
  // The last two rows keep their place too: whether to fire everything, or what stands in the way, and whether the enemy may answer.
  if (![...attacks.values()].some(({ index }) => index === probing)) probing = null;
  const several = sum([...attacks.values()].map(({ shots }) => shots)) > 1;
  if (several) offered.all = true;
  if (why) rows.push(Object.assign(document.createElement('span'), { textContent: why }));
  else if (offered.all) rows.push(button('All', () => salvo(unit, enemy), { off: !several, cost: fromBoth(unit, salvoPlan(unit, enemy).cost), title: 'Fires every weapon that can hit it, those that wear shields down first, until power runs out or it is destroyed' }));
  if (offered.size) {
    const back = small('↩ may shoot back', 'back'), shooters = [...attacks.values()].map(({ index }) => relayFor(unit, index, enemy) ?? unit);
    back.style.visibility = shooters.some((shooter) => answers(shooter, enemy)) ? '' : 'hidden';
    rows.push(back);
  }
  box.replaceChildren(...rows);
}

/** Keeps them beside it while the camera moves, and inside the screen. */
function placeOffer() {
  const box = $('attacks'), at = !box.hidden && view.where(target, true), [above, below, beside] = at ? covered() : [];
  const stage = $('stage'), right = stage.clientWidth - beside, seen = at && at.x > 0 && at.x < right && at.y < stage.clientHeight - below && view.where(target).y > above;
  box.style.visibility = seen ? '' : 'hidden'; // never beside something else
  if (!seen) return;
  const wide = box.offsetWidth, tall = box.offsetHeight, room = stage.clientHeight - below - tall - 6, under = view.where(target), aside = 3.6 * view.camera.scale + 10;
  // Over the enemy, or under it, or else beside it, but never on it: it can be clicked again.
  const [x, y] = at.y - tall - 14 > above ? [at.x - wide / 2, at.y - tall - 14] : under.y + 26 < room ? [at.x - wide / 2, under.y + 26] : [under.x + aside + wide < right ? under.x + aside : under.x - aside - wide, under.y - tall / 2];
  box.style.transform = `translate(${Math.round(Math.max(6, Math.min(right - wide - 6, x)))}px, ${Math.round(Math.max(above, Math.min(room, y)))}px)`;
}

/** What one shot at an enemy would cost and do. */
function shotText(unit, index, target) {
  const lines = [];
  const slot = unit.weapons[index];
  const via = relayFor(unit, index, target);
  const chance = hitChance(content, battle, slot.id, via ?? unit, target);
  if (chance === null) lines.push(whyNoShot(unit, slot.id, target));
  else if (!canFire(content, battle, unit, index, via)) lines.push(`Not enough power. This shot needs ${Math.ceil(shotCost(content, battle, unit, slot, via))} and ${Math.floor(energyLeft(content, battle, unit))} is left.`);
  else {
    const side = sideFacing(target, via ?? unit);
    const force = forceOf(content, battle, unit, slot, target);
    const result = strike(content, target, slot.id, side, undefined, force);
    lines.push(`${Math.round(chance)}% to hit for ${Math.round(shotCost(content, battle, unit, slot, via))} of ${Math.round(energyLeft(content, battle, unit))} power${via ? ', relayed' : ''}`);
    const { front, rear } = target.stats.armor;
    if (rear < front && ![0, 1, 5].includes(side)) lines.push(`From behind: its armour is ${rear} here, not ${front}.`);
    if (content.rules.discharge && content.weapons[slot.id].bite && target.faction === 'imperion' && target.shields[0] > 0) lines.push(`Its Eye is open: the shock costs this ${unit.faction === 'hive' ? 'beast' : 'machine'} ${content.rules.dischargeDamage} ${bodyWord(unit)}.`);
    if ([target.hide, target.hideToo].includes(content.weapons[slot.id].kind)) lines.push(`Its hide has hardened against ${content.weapons[slot.id].kind} damage. Another kind would hurt it more.`);
    if (force > 1) lines.push(`${{ hive: 'From hiding', caldian: 'Redlined', imperion: 'Linked allies hit this target' }[unit.faction]}: ${Math.round(100 * force - 100)}% more damage`);
    lines.push(`On a hit, after armour: ${damage(target, result.shield, result.structure)}.${target.shields.length ? ` ${target.shields.length === 1 ? 'Eye' : 'Shield on that side'}: ${Math.round(shieldAt(target, side))}` : ''}`);
  }
  return lines;
}

/** The aiming preview, or a hint about the current mode. */
function explain() {
  aims.clear();
  const box = $('aim');
  box.textContent = '';
  if (!battle) return;
  const unit = unitById(battle, selected);
  const target = hover && unitAt(battle, hover);
  const lines = [];
  const probed = probing !== null && offeredTo()?.alive && canAim(unit, probing, offeredTo()) ? offeredTo() : null;
  if (probed) lines.push(...shotText(unit, probing, probed));
  const here = !probed && hover && hexAt(battle, hover);
  if (here && !(finger && mode === 'move')) lines.push(`Height ${here.height}, ${content.terrain[here.terrain].name.toLowerCase()}${here.ore ? `, ore${here.ore < 999 ? ` (${here.ore} left)` : ''}` : ''}`);
  const lost = here && [...lastSeen.values()].find((spot) => !spot.now && same(spot, here));
  if (lost) lines.push(`Last seen here: ${content.chassis[lost.chassis].name}, round ${lost.round}`);
  const wrecks = here ? wrecksFor(battle, ME).filter((wreck) => wreck.q === here.q && wreck.r === here.r) : [];
  if (wrecks.length) {
    lines.push(`Wreck: ${wrecks.map((wreck) => content.chassis[wreck.chassis].name).join(', ')}`);
    if (unit?.alive && unit.side === ME && unit.faction === 'hive') lines.push(`Eating it mends up to ${Math.round(mealAt(content, battle, here, ME))} body`, ...(sum(wrecks.filter((wreck) => unitById(battle, wreck.unit).side !== ME).map((wreck) => biomass(wreck.chassis))) ? [`and brings ${sum(wrecks.filter((wreck) => unitById(battle, wreck.unit).side !== ME).map((wreck) => biomass(wreck.chassis)))} biomass`] : []));
  }
  if (here && battle.storms.some((storm) => distance(storm, here) <= 1)) lines.push(`A storm will strike here when ${battle.storms.find((storm) => distance(storm, here) <= 1).side === ME ? 'your' : 'the enemy’s'} next turn starts. Walking out costs ${content.rules.stormDrag} times the power.`, ...(target?.alive && canSee(target) ? battle.storms.filter((storm) => distance(storm, here) <= 1).slice(0, 1).map((storm) => `If it stays: ${stormText(target, storm)}.`) : []));
  if (!probed && unit?.alive && unit.side === ME) {
    if (mode === 'move') {
      const place = hover && places.get(`${hover.q},${hover.r}`);
      if (place && place.cost) {
        if (!finger) lines.push(`Move: ${Math.round(place.cost + unit.reactor - upright(unit).reactor)} of ${Math.round(unit.reactor)} power${unit.crouched ? `, including ${unit.faction === 'hive' ? 'waking' : 'standing'} up` : ''}${finger ? '' : `, ending up facing ${DIRECTIONS[place.facing]}`}`);
        const links = linked(content, battle, unit).length, there = linked(content, battle, { ...unit, q: place.q, r: place.r }).length;
        if (links !== there) lines.push(there ? `Links there: ${there}, now ${links}` : 'No links there');
        lines.push(...shotsFrom(unit, place));
      }
      else if (![...places.values()].some(({ cost }) => cost > 0) && battle.active === ME) lines.push('No power left for walking');
    } else if (mode === 'fold') lines.push(...(hover && !foldProblem(content, battle, unit, hover) ? [`Fold: ${Math.round(content.rules.foldCost * unit.stats.foldCost)} of ${Math.round(batteryLeft(content, battle, unit))} battery power, facing ${DIRECTIONS[foldFacing]}`, `Linked there to ${linked(content, battle, { ...unit, q: hover.q, r: hover.r }).length} machines`] : []), ...(hover && !foldProblem(content, battle, unit, hover) ? shotsFrom(unit, { ...hover, facing: foldFacing, fold: true }) : []), ...(hover && !foldProblem(content, battle, unit, hover) ? [] : ['Pick a lit hex.']));
    else if (mode === 'forecast') {
      const slot = unit.weapons.find(({ id }) => content.weapons[id].delayed);
      const far = hover && distance(unit, hover) > rangeOf(content, slot.id, unit);
      lines.push(far ? `Too far. A storm reaches ${rangeOf(content, slot.id, unit)} hexes.` : 'Pick a hex for the storm.');
      if (!far && hover) for (const each of shownUnits().filter((other) => other.alive && distance(other, hover) <= 1)) lines.push(`${label(each.id)}, if it stays: ${stormText(each, { ...hover, weapon: slot.id })}.`);
    }
    else if (mode === 'swap') lines.push(target && target !== unit && !swapProblem(content, battle, unit, target) ? `Trade places with ${content.chassis[target.chassis].name} for ${content.rules.swapCost} battery power` : 'Pick a marked machine.');
    else if (mode === 'lane') lines.push(hover && distance(unit, hover) && ![0, 1, 5].includes((directionTo(unit, hover, unit.facing) - unit.facing + 6) % 6) ? 'That is behind the machine. Turn it first.' : 'Pick a hex to cover that direction.');
    else if (mode === 'all') lines.push(...(target && target.side !== ME && canSee(target) ? salvoPlan(unit, target).text : ['Pick an enemy.']));
    else if (target && target.side !== ME && canSee(target)) {
      lines.push(...shotText(unit, mode, target));
    } else lines.push('Pick an enemy.');
  }
  if (!poised) light(planned(unit, target, probed));
  if (aiming()) lines.push('Tap again');
  for (const line of lines) box.append(Object.assign(document.createElement('div'), { textContent: line, className: 'hint' }));
  // On a phone it takes the place of the menu's buttons, so that together they hide no more of the map than before.
  const aside = box.parentNode, menu = $('unit');
  aside.classList.remove('aiming');
  box.classList.remove('away');
  box.style.maxHeight = '';
  if (!finger || !hover || !floating()) return;
  const before = menu.offsetHeight;
  aside.classList.toggle('aiming', aiming() && mode !== 'fold'); // folding still needs the buttons that turn
  const room = before - menu.offsetHeight - 6;
  if (room > 60) box.style.maxHeight = `${room}px`;
  // With the menu folded there is no such place, and the box may have to make way for the hex that is to be tapped again.
  const at = view.project(hover), stage = $('stage').getBoundingClientRect(), { left, right, top, bottom } = box.getBoundingClientRect(), [x, y] = [at.x + stage.left, at.y + stage.top];
  box.classList.toggle('away', x > left - 24 && x < right + 24 && y > top - 24 && y < bottom + 24);
}

/** Shots take from the reactor first, then from the battery. */
const fromBoth = (unit, cost) => [Math.min(unit.reactor, cost), Math.max(0, cost - unit.reactor)];

/** What the order now being looked at would take, as [reactor, battery]. `probed` is the enemy of the attack button under the mouse. */
function planned(unit, target, probed) {
  const shot = (index, enemy) => fromBoth(unit, shotCost(content, battle, unit, unit.weapons[index], enemy && relayFor(unit, index, enemy)));
  if (probed) return shot(probing, probed);
  if (!acts(unit, hover)) return [0, 0];
  switch (mode) {
    case 'move': return [places.get(`${hover.q},${hover.r}`).cost + unit.reactor - upright(unit).reactor, 0];
    case 'fold': return [0, content.rules.foldCost * unit.stats.foldCost];
    case 'swap': return [0, content.rules.swapCost];
    case 'forecast': return shot(unit.weapons.findIndex(({ id }) => content.weapons[id].delayed), null);
    case 'all': return fromBoth(unit, salvoPlan(unit, target).cost);
    case 'lane': return [0, 1, 5].includes((directionTo(unit, hover, unit.facing) - unit.facing + 6) % 6) && unit.reactor >= content.rules.laneCost ? [content.rules.laneCost, 0] : [0, 0];
    default: return shot(mode, target);
  }
}

/** Whether a finger has been shown an order that a second tap would give. */
const aiming = () => finger && previewed !== null && previewed === pressing(hover) && acts(unitById(battle, selected), hover);
/** Forgets what a finger pointed at. */
function unpoint() {
  hover = previewed = null;
  mark();
  explain();
}

/** What pressing this hex stands for right now. Another machine, weapon or turn makes it something else, to be shown again. */
const pressing = (hex) => hex && [game, battle.round, selected, mode, foldFacing, relaying, hex.q, hex.r].join();

/** Whether pressing this hex would give an order, and not only look at something. */
function acts(unit, hex) {
  if (!hex || !unit?.alive || unit.side !== ME || busy || battle.active !== ME || battle.winner !== null) return false;
  const there = unitAt(battle, hex), foe = there && there.side !== ME && canSee(there);
  switch (mode) {
    case 'move': return !(there && canSee(there)) && places.get(`${hex.q},${hex.r}`)?.cost > 0;
    case 'fold': return !foldProblem(content, battle, unit, hex);
    case 'forecast': return distance(unit, hex) <= rangeOf(content, unit.weapons.find(({ id }) => content.weapons[id].delayed).id, unit);
    case 'swap': return Boolean(there) && there !== unit && !swapProblem(content, battle, unit, there);
    case 'lane': return distance(unit, hex) > 0;
    case 'all': return Boolean(foe) && attacksOn(unit, there).attacks.size > 0;
    default: return Boolean(foe) && canAim(unit, mode, there);
  }
}

/** Whether a weapon could be fired at an enemy now. */
function canAim(unit, index, enemy) {
  const via = relayFor(unit, index, enemy);
  return canFire(content, battle, unit, index, via) && hitChance(content, battle, unit.weapons[index].id, via ?? unit, enemy) !== null;
}

/** Every position a walk passes through, the last one first. Without the start. */
function way(place) {
  const steps = [];
  for (let at = place; at.from; at = at.from) steps.push(at);
  return steps;
}

/** What a storm would do to a machine under it. */
function stormText(unit, storm) {
  const { shield, structure } = stormStrike(content, unit, storm);
  return damage(unit, shield, structure);
}

/** What a unit could shoot at if it went there: { q, r, facing } and the cost of walking, or fold. */
function shotsFrom(unit, place) {
  const { q, r, facing, cost = 0, fold = false } = place;
  const inSight = visibleEnemies(content, battle, ME).map(({ id }) => id);
  if (!inSight.length) return [];
  const after = { ...battle, units: battle.units.map((each) => ({ ...each })) };
  const ghost = unitById(after, unit.id);
  if (fold) drainBatteries(content, after, ghost, content.rules.foldCost * unit.stats.foldCost);
  Object.assign(ghost, { q, r, facing, crouched: false, reactor: upright(unit).reactor - cost, moved: true, folded: fold });
  // Only enemies seen now, so that hovering never scouts.
  const enemies = visibleEnemies(content, after, ME).filter(({ id }) => inSight.includes(id));
  const alike = new Map(); // equal weapons with equal chances share a line
  ghost.weapons.forEach((slot, index) => {
    if (content.weapons[slot.id].delayed || !slot.shots || slot.ammo === 0) return;
    const best = enemies.map((enemy) => { const via = relayFor(ghost, index, enemy, after); return { enemy, via, chance: hitChance(content, after, slot.id, via ?? ghost, enemy) }; }).filter(({ chance }) => chance !== null).sort((a, b) => b.chance - a.chance)[0];
    if (!best) return;
    if (canFire(content, after, ghost, index, best.via)) aims.set(best.enemy.id, Math.max(best.chance, aims.get(best.enemy.id) ?? 0));
    const text = `${content.weapons[slot.id].name}: ${Math.round(best.chance)}% at ${content.chassis[best.enemy.chassis].name}${best.enemy.shields.length > 1 ? ` (shield ${Math.round(shieldAt(best.enemy, sideFacing(best.enemy, best.via ?? ghost)))} on that side)` : ''}${best.via ? ', relayed' : ''}${canFire(content, after, ghost, index, best.via) ? '' : ', but not enough power left'}`;
    alike.set(text, [...(alike.get(text) ?? []), index + 1]);
  });
  // They may shoot at every step of the way, not only at the end of it.
  const steps = way(place).map((at) => ({ ...ghost, q: at.q, r: at.r, facing: at.facing }));
  const threats = after.units.filter((enemy) => inSight.includes(enemy.id)).filter((enemy) => enemy.weapons.some((slot) => slot.ammo !== 0 && [ghost, ...steps].some((at) => hitChance(content, after, slot.id, enemy, at, true) !== null))).length;
  if (finger) return threats ? ['Can be shot at on the way'] : []; // the chances stand on the map
  const warning = threats ? [`${threats === 1 ? '1 enemy has' : `${threats} enemies have`} you in reach on the way and may shoot.`] : [];
  return [...(alike.size ? ['From there:', ...[...alike].map(([text, numbers]) => `${numbers.join(', ')}. ${text}`)] : ['No shot from there.']), ...warning];
}

/** The weapons that could fire now, those that wear shields down first. */
const ready = (unit) => unit.weapons.map((slot, index) => ({ slot, index, weapon: content.weapons[slot.id] })).filter(({ index, weapon }) => !weapon.delayed && canFire(content, battle, unit, index)).sort((a, b) => b.weapon.shield - a.weapon.shield);

/** Everything a machine could fire at an enemy with the power it has, in that order. */
function salvoPlan(unit, target) {
  const all = energyLeft(content, battle, unit), lines = [], after = { ...unit };
  let left = all;
  for (const { slot, index, weapon } of ready(unit)) {
    let most = Math.min(slot.shots, slot.ammo ?? Infinity);
    while (most > 0) {
      // Only one shot a turn can be relayed. The rest go straight, if they can.
      const via = relayFor(after, index, target), chance = hitChance(content, battle, slot.id, via ?? unit, target);
      if (chance === null) break;
      const cost = shotCost(content, battle, unit, slot, via);
      const shots = Math.min(via ? 1 : most, cost ? Math.floor(left / cost + 1e-9) : most);
      if (!shots) break;
      left -= shots * cost;
      most -= shots;
      after.relayed ||= Boolean(via);
      lines.push(`${index + 1}. ${weapon.name}: ${shots} × ${Math.round(chance)}%${via ? ', relayed' : ''}`);
    }
  }
  return { cost: all - left, text: lines.length ? [`Fire everything: up to ${Math.round(all - left)} of ${Math.round(all)} power`, ...lines] : ['No weapon can hit it from here.'] };
}

function salvo(unit, target) {
  for (const { slot, index } of ready(unit)) {
    while (battle.winner === null && unit.alive && target.alive && canSee(target)) {
      const via = relayFor(unit, index, target);
      if (!canFire(content, battle, unit, index, via) || hitChance(content, battle, slot.id, via ?? unit, target) === null) break;
      if (!command({ type: 'fire', unit: unit.id, weapon: index, target: target.id, via: via?.id })) return;
    }
  }
}

function whyNoShot(unit, weaponId, target) {
  const far = distance(unit, target), reach = rangeOf(content, weaponId, unit), { minRange = 0 } = content.weapons[weaponId];
  if (far > reach) return `Too far. It is ${far} hexes away and this weapon reaches ${reach}.`;
  if (far < minRange) return `Too close. This weapon needs at least ${minRange} hexes.`;
  if (!turnsToHit(unit, weaponId, target)) return 'The ground is in the way.';
  return `It is behind this machine. Turn it first${content.weapons[weaponId].relay && !unit.relayed && linked(content, battle, unit).length ? ', or choose Relay to fire through a linked machine' : ''}.`;
}

const canSee = (unit) => unit.side === ME || visibleEnemies(content, battle, ME).includes(unit);

/** Whether the unit could hit the target itself, if need be by turning first. */
const turnsToHit = (unit, weaponId, target, on = battle) => [0, 1, 2, 3, 4, 5].some((facing) => hitChance(content, on, weaponId, { ...unit, facing }, target) !== null);

/** A linked machine to fire through when the unit cannot hit the target itself. */
function relayFor(unit, index, target, on = battle) {
  const slot = unit.weapons[index];
  if (!content.weapons[slot.id].relay || unit.relayed || !content.rules.relay || (!relaying && turnsToHit(unit, slot.id, target, on))) return null;
  return linked(content, on, unit).filter((other) => hitChance(content, on, slot.id, other, target) !== null)
    .sort((a, b) => hitChance(content, on, slot.id, b, target) - hitChance(content, on, slot.id, a, target))[0] ?? null;
}

/** The unit as it would be after getting up, for planning a walk. */
const upright = (unit) => (unit.crouched ? { ...unit, crouched: false, reactor: unit.reactor - unit.stats.crouch } : unit);

/** The way into each hex: the cheapest that ends up facing the nearest enemy, or else the way it went, if that costs no more than two turns extra. */
function bestPlaces(unit) {
  const best = new Map();
  const enemies = visibleEnemies(content, battle, ME);
  for (const entry of reachable(content, battle, unit).values()) {
    const id = `${entry.q},${entry.r}`;
    const nearest = enemies.reduce((a, b) => (a && distance(entry, a) <= distance(entry, b) ? a : b), null);
    const way = nearest ? directionTo(entry, nearest, entry.facing) : distance(unit, entry) ? directionTo(unit, entry, entry.facing) : entry.facing;
    const cost = entry.cost + ([0, 1, 5].includes((way - entry.facing + 6) % 6) ? 0 : 2 * unit.stats.turn + 1e-6);
    if (!best.has(id) || best.get(id).score > cost) best.set(id, { score: cost, entry });
  }
  // Staying put is never a move.
  best.set(`${unit.q},${unit.r}`, { entry: { ...unit, cost: 0 } });
  return new Map([...best].map(([id, { entry }]) => [id, entry]));
}

// ---- Input

/** The hex the pointer means: that of the machine drawn under it, or else the ground. The selected machine never hides the ground behind it. */
const hexFrom = (event) => {
  const box = $('field').getBoundingClientRect();
  const { hex, unit: id } = view.pick(event.clientX - box.left, event.clientY - box.top);
  const unit = id && id !== selected && mode !== 'fold' ? unitById(battle, id) : null;
  // One that has just gone out of sight must not give away where to.
  return unit?.alive && canSee(unit) ? { q: unit.q, r: unit.r } : hex;
};

function listen() {
$('field').addEventListener('pointerdown', (event) => { finger = event.pointerType === 'touch'; });
// Beside the map the mouse points at nothing on it.
$('field').onpointerleave = ({ pointerType }) => { if (pointerType !== 'touch' && battle && hover) unpoint(); };
$('field').onpointermove = (event) => {
  if (event.pointerType === 'touch') return;
  finger = false;
  if (!battle || !$('wait').hidden) return;
  const hex = hexFrom(event);
  if (hex?.q === hover?.q && hex?.r === hover?.r) return;
  hover = hex;
  mark();
  explain();
};
$('field').onclick = (event) => {
  if (!battle || busy || battle.winner !== null || battle.active !== ME) return;
  const hex = hexFrom(event);
  if (!hex) return;
  const there = unitAt(battle, hex);
  const unit = unitById(battle, selected);
  const mine = unit?.alive && unit.side === ME;
  // A finger cannot hover, so its first tap shows what the second one would do.
  if (finger && previewed !== pressing(hex)) {
    hover = hex;
    previewed = pressing(hex);
    target = null;
    offer();
    mark();
    explain();
    if (acts(unit, hex)) return;
  }
  if (finger) unpoint(); // done with it: the next order is shown afresh
  if (mine && mode === 'fold') { if (command({ type: 'fold', unit: unit.id, ...hex, facing: foldFacing })) { mode = 'move'; refresh(); } return; }
  if (mine && mode === 'forecast') { if (command({ type: 'forecast', unit: unit.id, weapon: unit.weapons.findIndex((slot) => content.weapons[slot.id].delayed), ...hex })) { mode = 'move'; refresh(); } return; }
  if (mine && mode === 'swap') { if (there?.side === ME && there !== unit && command({ type: 'swap', unit: unit.id, with: there.id })) { mode = 'move'; refresh(); } return; }
  if (mine && mode === 'lane') { if (distance(unit, hex) && command({ type: 'lane', unit: unit.id, direction: directionTo(unit, hex, unit.facing) })) { mode = 'move'; refresh(); } return; }
  const before = target;
  target = null;
  if (there && canSee(there)) {
    const twice = pressed.id === there.id && performance.now() - pressed.at < TWICE;
    pressed = { id: there.id, at: performance.now(), x: event.clientX, y: event.clientY };
    if (mine && there.side !== ME && mode === 'all') {
      salvo(unit, there);
      mode = 'move';
      refresh();
    } else if (mine && there.side !== ME && typeof mode === 'number') {
      if (twice && !finger) return; // a double click is not two shots
      const via = relayFor(unit, mode, there);
      command({ type: 'fire', unit: unit.id, weapon: mode, target: there.id, via: via?.id });
      if (unit.alive && !canFire(content, battle, unit, mode)) { mode = 'move'; refresh(); }
    } else if (mine && there.side !== ME && mode === 'move' && !twice) {
      if (before !== there.id) offered = new Map();
      target = there.id;
      refresh();
    } else select(there.id);
    return;
  }
  offer();
  const place = mine && mode === 'move' && places.get(`${hex.q},${hex.r}`);
  if (place) walk(place);
};
$('aim').onclick = () => { if (finger) unpoint(); }; // it lies over the map on a phone
for (const each of [$('log'), document.querySelector('.battle header')]) each.onclick = (event) => event.target.closest('button') || $('log').classList.toggle('open');
$('end').onclick = endTurn;
$('next').onclick = nextUnit;
$('gear').onclick = options;
$('leave').onclick = () => {
  game += 1;
  finished?.(battle);
};
addEventListener('keydown', (event) => {
  if (!battle || $('field').offsetParent === null || battle.winner !== null || document.querySelector('dialog[open]')) return undefined;
  if (['Tab', 'Enter'].includes(event.key)) event.preventDefault(); // never presses whatever button has the focus
  if (event.target.closest?.('select')) event.target.blur();
  if (busy || (event.repeat && !'qe'.includes(event.key.toLowerCase()))) return undefined;
  const unit = unitById(battle, selected);
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (key === 'Tab') nextUnit();
  else if (key === 'Enter') {
    if (ending || !living(battle, ME).some(untouched)) endTurn();
    else { ending = true; refresh(); }
  }
  else if (key === 'o') options();
  else if (key === 'f' && unit?.side === ME && ready(unit).length) { mode = 'all'; refresh(); }
  else if (key === 'Escape') { if (unit?.side !== ME && unitById(battle, lastMine)?.alive) return select(lastMine); mode = 'move'; ending = false; leaving = target = null; refresh(); }
  else if (unit?.side === ME && 'qe'.includes(key)) turn(key === 'q' ? 'left' : 'right');
  else if (unit?.side === ME && unit.weapons[Number(key) - 1] && canFire(content, battle, unit, Number(key) - 1)) { const index = Number(key) - 1; mode = content.weapons[unit.weapons[index].id].delayed ? 'forecast' : index; refresh(); }
  return undefined;
});
}

// ---- Marks and labels

const same = (a, b) => a && b && a.q === b.q && a.r === b.r;

function mark() {
  const unit = unitById(battle, selected);
  const hexes = [];
  const partners = mode === 'swap' && unit?.alive ? linked(content, battle, unit).filter((other) => !swapProblem(content, battle, unit, other)) : [];
  const food = unit?.alive && unit.side === ME && unit.faction === 'hive' ? wrecksFor(battle, ME) : [];
  // The lane a frame covers, or the one it would cover.
  const aimed = mode === 'lane' && unit && hover && distance(unit, hover) ? directionTo(unit, hover, unit.facing) : null;
  const lane = !unit || unit.side !== ME ? null : aimed !== null && [0, 1, 5].includes((aimed - unit.facing + 6) % 6) ? aimed : unit.lane;
  const reach = lane === null ? 0 : Math.max(...unit.weapons.map((slot) => rangeOf(content, slot.id, unit)));
  for (const hex of Object.values(battle.hexes)) {
    const lit = !busy && ((mode === 'move' && places.get(`${hex.q},${hex.r}`)?.cost > 0) || (mode === 'fold' && unit && !foldProblem(content, battle, unit, hex)));
    const partner = partners.some((other) => same(other, hex));
    const site = battle.mission.type === 'recon' && battle.mission.sites.some((at, i) => same(at, hex) && !battle.visited.includes(i));
    const seam = battle.mission.type === 'seam' && distance(hex, battle.seam) <= content.rules.seamRange;
    const meal = food.some((wreck) => same(wreck, hex));
    // What the mission is about stays in sight under the marks for walking.
    const goal = hex.ore ? '#ffd23a' : site || seam ? '#3ddc84' : null;
    const special = partner ? '#6fe3ff' : meal ? '#c58bff' : null;
    const stormy = mode === 'forecast' && hover && unit && distance(hex, hover) <= 1 && distance(unit, hover) <= rangeOf(content, unit.weapons.find(({ id }) => content.weapons[id].delayed).id, unit);
    const covered = lane !== null && !same(unit, hex) && distance(unit, hex) <= reach && directionTo(unit, hex, lane) === lane;
    const wash = (stormy ? '#7fb8ff' : null) ?? special ?? goal ?? (covered ? '#ff8a1f' : lit ? '#ffffff' : null);
    const edge = same(hover, hex) ? '#ffffff' : stormy ? '#7fb8ff' : special ?? (covered ? '#ff8a1f' : lit ? '#c8d4dc' : hex.ore || site ? goal : null);
    if (wash || edge) hexes.push({ q: hex.q, r: hex.r, wash, edge, strength: stormy || special || hex.ore || site ? 0.9 : seam || covered ? 0.45 : 0.2 });
  }
  view.setMarks({ hexes, selected, storms: battle.storms.map(({ q, r }) => ({ q, r })) });
}

/** The links of the selected machine, a pointer above it, and the height of the ground under the mouse. */
function drawLabels() {
  requestAnimationFrame(drawLabels);
  const canvas = $('labels');
  if (canvas.offsetParent === null) return;
  const ctx = canvas.getContext('2d');
  const { clientWidth: width, clientHeight: height } = canvas;
  if (canvas.width !== Math.round(width * devicePixelRatio) || canvas.height !== Math.round(height * devicePixelRatio)) {
    canvas.width = Math.round(width * devicePixelRatio);
    canvas.height = Math.round(height * devicePixelRatio);
  }
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  if (!battle || !$('wait').hidden) return;
  placeOffer();
  const unit = unitById(battle, selected);
  const at = unit?.alive && view.where(unit.id);
  if (at && unit.side === ME) {
    ctx.lineWidth = 3;
    ctx.setLineDash([4, 5]);
    ctx.strokeStyle = '#8fdcff';
    for (const other of linked(content, battle, unit)) {
      const to = view.where(other.id);
      if (!to) continue;
      ctx.beginPath();
      ctx.moveTo(at.x, at.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // The way it would walk.
    const goal = mode === 'move' && hover && !busy ? places.get(`${hover.q},${hover.r}`) : null;
    if (goal?.from) {
      ctx.beginPath();
      for (const step of [...way(goal), unit]) {
        const spot = view.project(step);
        ctx.lineTo(spot.x, spot.y);
      }
      ctx.lineWidth = 6;
      ctx.strokeStyle = '#0009';
      ctx.stroke();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#ffffffd0';
      ctx.stroke();
    }
    // Whom the shots named in the panel would hit, and how likely.
    const stand = aims.size && hover ? view.project(hover) : null;
    ctx.font = 'bold 14px sans-serif';
    ctx.textAlign = 'center';
    for (const [id, chance] of stand ? aims : []) {
      const to = view.where(id);
      if (!to) continue;
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ff8a9cc0';
      ctx.beginPath();
      ctx.moveTo(stand.x, stand.y);
      ctx.lineTo(to.x, to.y);
      ctx.stroke();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000c';
      ctx.strokeText(`${Math.round(chance)}%`, to.x, to.y + 26);
      ctx.fillStyle = '#ffb3bf';
      ctx.fillText(`${Math.round(chance)}%`, to.x, to.y + 26);
    }
    ctx.lineWidth = 3;
    // The way a relayed shot would go.
    const target = typeof mode === 'number' && hover && unitAt(battle, hover);
    const via = target && target.side !== ME && canSee(target) ? relayFor(unit, mode, target) : null;
    if (via) {
      const [through, to] = [view.where(via.id), view.where(target.id)];
      if (through && to) {
        ctx.strokeStyle = '#ffd24a';
        ctx.beginPath();
        ctx.moveTo(at.x, at.y);
        ctx.lineTo(through.x, through.y);
        ctx.lineTo(to.x, to.y);
        ctx.stroke();
      }
    }
  }
  // A question mark where an enemy was last seen.
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  for (const spot of busy ? [] : [...lastSeen.values()].filter(({ now }) => !now)) {
    const { x, y } = view.project(spot);
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#000c';
    ctx.strokeText('?', x, y + 8);
    ctx.fillStyle = '#ff8a9c';
    ctx.fillText('?', x, y + 8);
  }
  // A moon over every dormant beast, bright once it is ready to ambush.
  for (const other of living(battle, ME).filter((each) => each.crouched && each.faction === 'hive')) {
    const top = view.where(other.id, true);
    if (!top) continue;
    ctx.beginPath();
    const x = top.x + Math.max(9, 1.43 * view.camera.scale) + 9, y = top.y + 0.4 * view.camera.scale; // beside the hull bar
    ctx.arc(x, y, 6, 0.6, 5.2);
    ctx.quadraticCurveTo(x - 3, y, x + 6 * Math.cos(0.6), y + 6 * Math.sin(0.6));
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000c';
    ctx.stroke();
    ctx.fillStyle = other.slept ? '#ffe27a' : '#9aa0a8';
    ctx.fill();
  }
  // The way every fire lane points.
  for (const other of shownUnits().filter((each) => each.lane !== null)) {
    const from = view.where(other.id), next = neighbour(neighbour(other, other.lane), other.lane);
    if (!from || !hexAt(battle, next)) continue;
    const to = view.project(next), turn = Math.atan2(to.y - from.y, to.x - from.x);
    ctx.lineWidth = 3;
    ctx.strokeStyle = other.side === ME ? '#ff9d4a' : '#ff5a6e';
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    for (const side of [-0.5, 0.5]) { ctx.moveTo(to.x, to.y); ctx.lineTo(to.x - 11 * Math.cos(turn + side), to.y - 11 * Math.sin(turn + side)); }
    ctx.stroke();
  }
  // A dot over every machine that has done nothing yet.
  if (!busy && battle.winner === null) for (const other of living(battle, ME).filter((each) => each.id !== selected && untouched(each))) {
    const top = view.where(other.id, true);
    if (!top) continue;
    ctx.beginPath();
    const bar = Math.max(9, 1.43 * view.camera.scale); // half of the hull bar it stands beside
    ctx.arc(top.x - bar - 7, top.y + 0.4 * view.camera.scale, 3.5, 0, 7);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000c';
    ctx.stroke();
    ctx.fillStyle = '#ffd23a';
    ctx.fill();
  }
  if (at) {
    const top = view.where(unit.id, true), y = top.y - 7 + Math.sin(performance.now() / 260) * 2;
    ctx.beginPath();
    ctx.moveTo(top.x - 8, y - 11);
    ctx.lineTo(top.x + 8, y - 11);
    ctx.lineTo(top.x, y);
    ctx.closePath();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000c';
    ctx.stroke();
    ctx.fillStyle = unit.side === ME ? '#fff2c8' : '#ff8a9c';
    ctx.fill();
  }
  // Whom the attacks on offer are meant for.
  const aimed = target && view.where(target);
  if (aimed) {
    const wide = Math.max(12, 3.4 * view.camera.scale), high = wide * 0.62;
    ctx.beginPath();
    for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      ctx.moveTo(aimed.x + dx * wide, aimed.y + dy * high * 0.45);
      ctx.lineTo(aimed.x + dx * wide, aimed.y + dy * high);
      ctx.lineTo(aimed.x + dx * wide * 0.55, aimed.y + dy * high);
    }
    for (const [size, colour] of [[5, '#000c'], [2.5, '#ff8a9c']]) { ctx.lineWidth = size; ctx.strokeStyle = colour; ctx.stroke(); }
  }
  // What the latest hits did: to the shield in blue, to the hull in red.
  const now = performance.now();
  while (floats.length && now - floats[0].born > FLOATING) floats.shift();
  ctx.font = '700 19px system-ui';
  ctx.textAlign = 'left';
  for (const { q, r, parts, born, up, below, ...off } of floats) {
    const ground = view.project({ q, r }), x = ground.x + off.x * view.camera.scale, y = ground.y + off.y * view.camera.scale + below;
    const age = (now - born) / FLOATING, wide = sum(parts.map(([text]) => ctx.measureText(text).width + 7)) - 7, high = Math.max(22, y - 14 - 22 * age - 21 * up);
    let from = Math.max(4, Math.min(width - wide - 4, x - wide / 2));
    ctx.globalAlpha = Math.min(1, 3 * (1 - age));
    for (const [text, colour] of parts) {
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#000d';
      ctx.strokeText(text, from, high);
      ctx.fillStyle = colour;
      ctx.fillText(text, from, high);
      from += ctx.measureText(text).width + 7;
    }
  }
  ctx.globalAlpha = 1;
  if (hover) {
    const at = view.project(hover);
    ctx.font = '600 13px system-ui';
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#000c';
    ctx.fillStyle = '#fff';
    ctx.strokeText(hexAt(battle, hover).height, at.x, at.y + 4);
    ctx.fillText(hexAt(battle, hover).height, at.x, at.y + 4);
  }
}

// For browser tests.
window.game = { get battle() { return battle; }, get busy() { return busy; }, get view() { return view; }, centre: (hex) => view.project(hex), endTurn, select };
