// The gallery: every machine on one patch of ground, or a battle between bots, through the battle view.
//   sample.html                        try each machine
//   sample.html?battle=caldian_line,hive_brood&seed=3   bots fight
//   sample.html?live                   draw from the models now, not from baked files
//   sample.html?shot=...               a still that always comes out the same, see SHOTS
import { content as real } from '../data/index.js';
import { HABITS, turnOrders } from '../sim/ai.js';
import { createBattle, issue } from '../sim/battle.js';
import { createBattleView } from './battleview.js';
import { models } from './models/index.js';

const params = new URLSearchParams(location.search), shot = params.get('shot'), fight = params.get('battle');
const canvas = document.querySelector('canvas'), $ = (id) => document.getElementById(id);
const NAMES = ['E', 'SE', 'SW', 'W', 'NW', 'NE'], FACTIONS = ['caldian', 'hive', 'imperion'];

// Heights of a small map; ':' after a digit is rubble.
const LAND = ['1.1.1.2.2.3.4.5.5.4.', '1.1.1.1.2.3.5.9.9.6.', '1.1.1.1.1.2.4.7.9.5.', '1.1:1.1.1.1.2.3.4.3.', '0.1.1.1.1.1.1.1.2.2.', '0.0.1.1.1.1:1.1.1.2.', '0.0.0.1.1.1.1.1.1.1.', '0.0.0.0.1.1.1.0.0.0.'].map((line) => line.match(/../g));

const chassis = Object.fromEntries(Object.values(models).map((m) => [m.id, { structure: 100, shield: m.faction === 'hive' ? 0 : 300, arcs: { caldian: 6, hive: 0, imperion: 1 }[m.faction], ...real.chassis[m.id], id: m.id, faction: m.faction }]));
const content = { ...real, chassis: { ...real.chassis, ...chassis }, rules: { ...real.rules, seamRange: -1 } };
const axial = (c, r) => ({ q: c - (r - (r & 1)) / 2, r });
const patch = () => ({ columns: LAND[0].length, rows: LAND.length, seam: null, hexes: Object.fromEntries(LAND.flatMap((row, r) => row.map((cell, c) => { const h = axial(c, r); return [`${h.q},${h.r}`, { ...h, height: Number(cell[0]), terrain: cell[1] === ':' ? 'rubble' : 'plain' }]; }))) });
let made = 0;
function unit(id, c, r, facing, side = 0, more = {}) {
  const t = content.chassis[id];
  return { id: `${id}${made++}`, chassis: id, side, ...axial(c, r), facing, crouched: false, alive: true, structure: t.structure * 0.8, shields: Array(t.arcs).fill(t.arcs === 6 ? t.shield / 4 : t.shield * 0.8), ...more };
}
const WEAPON = { caldian: 'autocannon', hive: 'acid', imperion: 'beam' };
const hit = (from, to, weapon, more = {}) => ({ type: 'shot', unit: from.id, target: to.id, via: null, weapon, hit: true, side: 0, shield: to.shields.length ? 60 : 0, structure: to.shields.length ? 0 : 50, ...more });
/** A faction's machines, or every building for 'building'. */
const kin = (faction) => Object.values(models).filter((m) => (chassis[m.id].building ? 'building' : m.faction) === faction).map((m) => m.id);

const close = params.get('ppu') ? Number(params.get('ppu')) : shot === 'close' ? 560 / 11 : undefined;
const view = createBattleView(canvas, { content: fight ? real : content, paused: Boolean(shot), ppu: close, controls: !shot, bars: true, live: params.has('live') || undefined });
window.sample = { view, models, ready: false };

/** Let `t` seconds of battle pass in small steps, so that scripts can take their turns. */
async function pass(t) { for (let i = 0; i < t * 30; i++) { view.step(1 / 30); for (let k = 0; k < 6; k++) await null; } }

const SHOTS = {
  /** All of one faction (who=caldian), or one of each faction, front and back, at the size of the game. */
  async line() {
    const who = params.get('who'), list = who ? kin(who) : FACTIONS.map((f) => params.get(f) ?? { caldian: 'drover', hive: 'retch', imperion: 'virga' }[f]);
    const units = list.flatMap((id, i) => [unit(id, i % 4 * 2 + (i > 3 ? 1 : 0), i > 3 ? 6 : 3, i % 2 ? 2 : 1), ...(list.length < 5 ? [unit(id, i * 2 + 1, 6, 4, 1)] : [])]);
    view.setBattle(patch(), units);
    view.camera.level = params.has('level') ? Number(params.get('level')) : view.camera.levels - 1;
    view.camera.focus(axial(3, 4), { at: true });
  },
  /** One machine large: who=drover&face=1&act=walk|fire|hit|crouch|die&t=0.3 */
  async close() {
    const u = unit(params.get('who') ?? 'drover', 3, 4, Number(params.get('face') ?? 1)), foe = unit('drover', 7, 6, 3, 1), act = params.get('act'), t = Number(params.get('t') ?? 0.4);
    if (act === 'crouch') u.crouched = true;
    view.setBattle(patch(), act === 'fire' ? [u, foe] : [u]);
    view.camera.level = view.camera.levels - 1;
    view.camera.focus(u, { at: true });
    const step = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]][u.facing], to = { ...u, q: u.q + step[0], r: u.r + step[1] };
    if (act === 'walk') view.play([{ type: 'step', unit: u.id, q: to.q, r: to.r, facing: u.facing }], [to]);
    if (act === 'fire') view.play([hit(u, foe, params.get('weapon') ?? WEAPON[content.chassis[u.chassis].faction])], [u, foe]);
    if (act === 'hit') view.play([{ ...hit(foe, u, 'laser'), side: 1 }], [u]);
    if (act === 'die') view.play([{ type: 'destroyed', unit: u.id }], []);
    if (act) await pass(t);
  },
  /** The real map with a battle some rounds in: battle=...&rounds=3&level=0 */
  async field() { await bots(Number(params.get('rounds') ?? 3), false); if (params.has('level')) { view.camera.level = Number(params.get('level')); view.camera.focus(window.sample.battle.units.find((u) => u.alive), { at: true }); } },
};

async function bots(rounds = Infinity, show = true) {
  const squads = (params.get('battle') ?? 'caldian_line,hive_brood').split(',').map((s) => real.squads[s]);
  const battle = createBattle(real, { map: 'basin', squads, seed: Number(params.get('seed') ?? 1) }), units = () => battle.units.filter((u) => u.alive);
  window.sample.battle = battle;
  battle.events.length = 0;
  view.setBattle(battle, units());
  const act = async (order) => { issue(real, battle, order); if (show) { const done = view.play(battle.events, units()); view.setMarks({ storms: battle.storms, selected: order.unit ?? null }); await done; } battle.events.length = 0; };
  while (battle.winner === null && battle.round <= rounds) { for (const order of turnOrders(real, battle, HABITS.judge)) await act(order); if (battle.winner === null) await act({ type: 'endTurn' }); }
  if (!show) { view.play([], units()); await pass(1); view.setMarks({ storms: battle.storms, selected: units()[0].id }); }
}

if (shot) {
  document.body.classList.add('still');
  await SHOTS[shot]();
  await view.ready();
  view.draw();
  document.title = 'ready';
} else if (fight) {
  document.body.classList.add('still');
  view.pace = Number(params.get('pace') ?? 1);
  bots().then(() => { document.title = 'over'; });
} else gallery();

function gallery() {
  let list = [], chosen = 0;
  const line = (id, names, action) => names.forEach((name, i) => { const b = document.createElement('button'); b.textContent = name; b.onclick = () => action(i, b); $(id).append(b); });
  const now = () => list[chosen], play = (events) => view.play(events, list);
  const choose = (i) => { chosen = i; view.setMarks({ selected: now().id }); [...$('who').querySelectorAll('button')].forEach((b, k) => b.classList.toggle('on', k === i)); };
  const show = (f) => { list = kin(f).map((id, i) => unit(id, (i % 4) * 2 + 1, i > 3 ? 6 : 4, 1)); view.setBattle(patch(), list); view.camera.level = view.camera.levels - 1; [...$('who').querySelectorAll('button')].forEach((b) => b.remove()); line('who', kin(f), choose); choose(0); };
  line('faction', ['Caldian', 'Hiveswarm', 'Imperion', 'Buildings'], (i) => show(FACTIONS[i] ?? 'building'));
  line('facing', NAMES, (i) => { now().facing = i; play([{ type: 'step', unit: now().id, q: now().q, r: now().r, facing: i }]); });
  line('hit', NAMES, (i) => play([{ ...hit(now(), now(), 'laser'), unit: 'nobody', side: (i - now().facing + 6) % 6 }]));
  $('walk').onclick = () => { const u = now(); for (const f of [u.facing, u.facing + 2, u.facing + 4]) { const [q, r] = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]][f % 6]; const to = { q: u.q + q, r: u.r + r }; Object.assign(u, to, { facing: f % 6 }); play([{ type: 'step', unit: u.id, ...to, facing: u.facing }]); } };
  $('fire').onclick = () => play([hit(now(), list[(chosen + 1) % list.length], WEAPON[content.chassis[now().chassis].faction])]);
  $('sleep').onclick = () => { now().crouched = !now().crouched; play([{ type: 'crouch', unit: now().id, crouched: now().crouched }]); };
  $('die').onclick = () => { const u = now(); view.play([{ type: 'destroyed', unit: u.id }], list.filter((x) => x !== u)); setTimeout(() => play([]), 2500); };
  show('caldian');
}
window.sample.ready = true;
