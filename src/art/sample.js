// The page that shows one machine of each faction on one patch of ground, to agree on the look.
import { createGround } from './ground.js';
import { drover } from './models/drover.js';
import { retch } from './models/retch.js';
import { virga } from './models/virga.js';
import { createScene } from './scene.js';
import { TURNS, createSprites, turnAngle } from './sprites.js';
import { CAMERA, HEX, dot, hexCentre, toWorld } from './view.js';

const WIDTH = 1920, HEIGHT = 1080;
const AMBER = [1, 0.5, 0.14], EMBER = [1, 0.27, 0.05], ICE = [0.45, 0.9, 1], ACID = [1, 0.66, 0.04], SHIELD = [0.1, 0.46, 1];
const CHOSEN = [0.95, 1.02, 1.05], PLAIN = [0.42, 0.40, 0.36];
const TEAMS = { drover: [0.72, 0.165, 0.018], retch: [0.3, 0.1, 0.05], virga: [0.16, 0.3, 0.38] };

// [height level 0 to 9, surface]; two cells of border on every side.
const O = (l) => [l, 3], R = (l) => [l, 0], D = (l) => [l, 1], G = (l) => [l, 2];
const CELLS = [
  [R(6), R(6), R(5), R(4), R(4), R(4), R(5), R(5), R(6), R(7), R(8), R(8), R(7), R(7)],
  [R(6), R(5), R(5), R(4), D(3), D(3), R(4), R(5), R(6), R(7), R(8), R(7), R(6), R(6)],
  [R(5), R(5), R(4), D(3), D(3), D(3), G(3), G(3), R(5), R(9), R(8), R(6), R(5), R(5)],
  [R(4), R(5), R(4), D(3), D(2), D(2), D(2), D(2), R(4), R(9), R(9), R(5), R(5), R(5)],
  [R(3), R(4), R(3), D(2), D(2), D(2), G(2), D(2), D(2), R(5), R(6), R(4), R(4), R(5)],
  [R(3), R(3), R(2), D(2), D(2), D(2), G(2), D(2), D(2), D(2), R(3), R(3), R(4), R(4)],
  [R(2), O(1), R(1), G(2), D(2), D(2), D(2), D(2), D(2), D(2), O(2), R(3), R(3), R(4)],
  [R(1), R(1), R(1), R(1), D(2), D(2), D(2), D(2), D(2), G(2), R(2), R(2), R(3), R(3)],
  [R(0), R(0), R(0), R(0), R(1), G(2), D(2), D(2), D(2), R(1), R(1), R(2), R(2), R(3)],
  [R(0), R(0), R(0), R(0), R(0), R(1), R(1), D(2), R(1), R(0), R(0), R(1), R(2), R(2)],
  [R(0), R(0), R(0), R(0), R(0), R(0), R(0), R(1), R(0), R(0), R(0), R(0), R(1), R(2)],
];
const ORE = [[-1, 4], [8, 4], [5, 5]];
// The camera's right-pointing hex side is facing 0; the others follow anticlockwise.
const FACING_TURN = [12, 20, 28, 36, 44, 4];
const FACING_NAMES = ['E', 'NE', 'NW', 'W', 'SW', 'SE'];
const wrap = (d) => ((d + TURNS / 2) % TURNS + TURNS) % TURNS - TURNS / 2;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const scale = (c, k) => c.map((x) => x * k);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const canvas = document.querySelector('canvas');
canvas.width = WIDTH;
canvas.height = HEIGHT;
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
const status = document.querySelector('#status');
if (!gl || !gl.getExtension('EXT_color_buffer_float')) {
  status.textContent = 'This page needs WebGL 2 with floating point pictures.';
  throw new Error('WebGL 2 is not available');
}
/** Wait until the graphics chip has done everything asked of it. */
const finish = () => { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); };

const began = performance.now();
const ground = createGround(gl, CELLS);
const scene = createScene(gl, WIDTH, HEIGHT);
const hexAt = (c, r) => { const [x, z] = hexCentre(c, r); return [x, ground.level(c, r), z]; };

function machine(model, col, row, facing) {
  const at = hexAt(col, row);
  return { model, at, home: at, facing, turn: FACING_TURN[facing], aimBy: 0, aim: FACING_TURN[facing], walking: false, travelled: null, target: null, leg: 0, out: 0, dormant: false, attacks: [], hits: [] };
}
const machines = [machine(drover, 1, 3, 5), machine(retch, 3, 4, 5), machine(virga, 5, 2, 5)];
let active = machines[0], close = false, time = 0, view = null;
const scorch = [], spriteSets = {};

function spritesFor(model, ppu) {
  const key = `${model.id}|${ppu}`;
  return (spriteSets[key] ??= createSprites(gl, model, { ppu, team: TEAMS[model.id] }));
}
function useView() {
  view?.ground.free();
  const ppu = (close ? 560 : 200) / HEX, look = close ? add(active.at, [0, active.model.body.centre * 0.8, 0]) : add(hexAt(4, 3), [0, 1.5, 0]);
  const eye = [dot(CAMERA.r, look), dot(CAMERA.u, look)];
  view = { ppu, eye, ground: ground.render(WIDTH, HEIGHT, ppu, eye) };
  scene.setView(view);
}

function step(dt) {
  time += dt;
  for (const m of machines) {
    const { model } = m;
    if (m.walking && !m.target && !m.dormant) {
      // Round a small triangle of hexes and back home, starting the way it faces.
      if (m.leg === 0) m.out = m.facing;
      m.facing = (m.out + m.leg * 2) % 6;
      m.leg = (m.leg + 1) % 3;
      m.target = add(m.at, toWorld([0, 0, 1], turnAngle(FACING_TURN[m.facing])), HEX);
    }
    const toward = (from, to, rate) => { const d = wrap(to - from); return Math.abs(d) < rate * dt ? to : (from + Math.sign(d) * rate * dt + TURNS) % TURNS; };
    const want = FACING_TURN[m.facing];
    m.turn = toward(m.turn, want, model.turnRate);
    m.aim = model.aims ? toward(m.aim, (want + m.aimBy + TURNS) % TURNS, model.turnRate * 1.2) : m.turn;
    if (m.target && m.turn === want) {
      const d = [m.target[0] - m.at[0], 0, m.target[2] - m.at[2]], l = Math.hypot(d[0], d[2]), go = Math.min(l, model.speed * dt);
      m.travelled = (m.travelled ?? 0) + go;
      m.at = add(m.at, d, go / (l || 1));
      if (l - go < 0.01) { m.at = m.target; m.target = null; if (!m.walking) m.travelled = null; }
    }
    m.attacks = m.attacks.filter((x) => time - x.time < 3);
    m.hits = m.hits.filter((x) => time - x.time < 1.6);
  }
}

/** Direction, and world position of a mount, for the part of the machine that aims. */
function pose(m, state) {
  const pieces = m.model.assemble(state), top = pieces.find((p) => p.part === 'turret') ?? pieces[0], yaw = turnAngle(top.turn);
  return { dir: toWorld([0, 0, 1], yaw), on: (mount, slide = 0) => add(add(m.at, top.offset), toWorld(add(mount.at, [0, 0, -(mount.slides ?? 0) * slide]), yaw)) };
}

const ATTACKS = {
  drover(m, x, age, state, lights, effects) {
    const kick = age < 0.05 ? age / 0.05 : Math.max(0, 1 - (age - 0.05) / 0.17);
    state.kick = Math.max(state.kick ?? 0, kick);
    const { dir, on } = pose(m, { ...state, kick }), muzzle = on(m.model.mounts.cannon, kick);
    if (age < 0.11) {
      const p = 1 - age / 0.11;
      effects.push({ kind: 'flash', at: muzzle, to: add(muzzle, dir, 5), size: 2.4, colour: [1, 0.36, 0.05], age, seed: x.seed, power: 2.6 * p + 1 });
      effects.push({ kind: 'glow', at: add(muzzle, dir, 0.8), size: 5.5, colour: [1, 0.4, 0.1], power: 0.4 * p });
      lights.push({ at: add(add(muzzle, dir, 1.3), [0, 0.5, 0]), colour: [32 * p, 13 * p, 3.4 * p], reach: 20 });
    }
    // Shots and smoke keep to the line they were fired along, even if the turret turns away.
    const from = (x.from ??= { muzzle, dir });
    if (age < 0.28) { const a = add(from.muzzle, from.dir, 3 + age * 190); effects.push({ kind: 'bolt', at: a, to: add(a, from.dir, 9), size: 0.34, colour: [1, 0.5, 0.12], power: 2.2 }); }
    if (age > 0.03) for (let i = 0; i < 3; i++) effects.push({ kind: 'smoke', at: add(add(from.muzzle, from.dir, 0.6 + i * 1.1 + Math.sqrt(age) * 1.2), [0.3 * age, 0.8 * age, 0]), size: 0.7 + age + i * 0.2, colour: [0.26, 0.24, 0.23], age, seed: x.seed + i * 7, power: 0.42 * Math.max(0, 1 - age / 2.6) ** 2, lit: [1, 0.45, 0.15, Math.max(0, 1 - age / 0.12) * 1.2] });
  },
  retch(m, x, age, state, lights, effects) {
    // Swell, then throw a rope of acid that lands two hexes away.
    state.act = age < 0.32 ? 'gulp' : age < 0.75 ? 'spit' : undefined;
    const t = age - 0.32;
    if (t < 0) return;
    const now = pose(m, state), { from, dir, to } = (x.shot ??= { from: now.on(m.model.mounts.mouth), dir: now.dir, to: add(m.at, now.dir, HEX * 2) });
    if (t < 0.4) lights.push({ at: add(from, dir, 0.6), colour: scale(ACID, 9 * (1 - t / 0.4)), reach: 9 });
    for (let i = 0; i < 26; i++) {
      const f = (t - i * 0.013) / 0.55; // each drop's place along the arc
      if (f < 0 || f > 1) continue;
      const r = (k) => Math.sin(x.seed + i * 5.3 * k) * 0.5, p = add(mix(from, to, f), [r(1) * f * 2.2, Math.sin(f * Math.PI) * 4.2 + r(2) * f, r(3) * f * 2.2]);
      effects.push({ kind: 'smoke', at: p, size: 0.62 - i * 0.013, colour: [0.50, 0.33, 0.02], age: t, seed: x.seed + i, power: 1.05, lit: [1, 0.62, 0.03, 0.22] });
      if (i % 3 === 0) effects.push({ kind: 'glow', at: p, size: 1.2, colour: ACID, power: 0.3 });
    }
    const s = t - 0.5;
    if (s < 0) return;
    const fade = Math.exp(-s * 1.9);
    lights.push({ at: add(to, [0, 1, 0]), colour: scale(ACID, 13 * Math.exp(-s * 3)), reach: 11 });
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + x.seed, rad = 1.7 * Math.sqrt(i / 9) + Math.min(s, 0.3) * 2; effects.push({ kind: 'smoke', at: add(to, [Math.cos(a) * rad, 0.35 + s * (0.6 + 0.12 * i), Math.sin(a) * rad]), size: 0.9 + s * 0.8, colour: [0.42, 0.36, 0.12], age: s, seed: i * 3 + x.seed, power: 0.55 * fade, lit: [1, 0.75, 0.05, 0.3 * fade] }); }
    if (!x.marked) { x.marked = true; scorch.push({ at: to, radius: 3.2 }); }
  },
  virga(m, x, age, state, lights, effects) {
    // The vanes swing round and lock, the strip brightens, then two steady beams.
    state.brace = Math.min(1, age / 0.35) * Math.min(1, Math.max(0, (1.25 - age) / 0.3));
    state.glow = 1 + 0.7 * state.brace;
    if (age < 0.4 || age > 0.85) return;
    const { dir, on } = pose(m, state), p = Math.min(1, (age - 0.4) / 0.05) * Math.min(1, (0.85 - age) / 0.12), aimed = add(dir, [0, -0.09, 0]);
    for (const mount of m.model.mounts.beams) {
      const a = on(mount);
      effects.push({ kind: 'beam', at: a, to: add(a, aimed, 60), size: 0.42, colour: [0.2, 0.75, 1], age, seed: x.seed, power: 1.7 * p });
      effects.push({ kind: 'glow', at: a, size: 1.8, colour: ICE, power: 1.3 * p });
    }
    for (const d of [2, 13, 24]) lights.push({ at: add(on(m.model.mounts.strip), aimed, d), colour: scale(ICE, 9 * p), reach: 12 });
  },
};

function strike(m, h, lights, effects) {
  const age = time - h.time, a = turnAngle(FACING_TURN[h.side]), out = [Math.sin(a), 0, Math.cos(a)], { centre, radius } = m.model.body;
  const middle = add(m.at, [0, centre, 0]), shielded = m.model.id !== 'retch', point = add(add(middle, out, radius[0] * (shielded ? 1 : 0.7)), [0, 0.5, 0]), path = [out[0], 0.14, out[2]];
  if (age < 0) return;
  if (age < 0.12) effects.push({ kind: 'bolt', at: add(point, path, 26 * (1 - age / 0.12) + 7), to: add(point, path, 26 * (1 - age / 0.12)), size: 0.45, colour: [1, 0.12, 0.05], power: 3 });
  const t = age - 0.12;
  if (t < 0) return;
  const p = Math.exp(-t * 4.5), hue = shielded ? SHIELD : [1, 0.3, 0.05];
  // Imperion's shield is one faint whole bubble; Caldian's is a wall on the side that was struck.
  if (shielded) effects.push({ kind: 'shield', at: middle, size: Math.max(...radius) * 1.35, hit: [out[0] * 0.995, 0.1, out[2] * 0.995], radius, colour: m.model.id === 'virga' ? [0.3, 0.7, 0.95] : SHIELD, age: t, seed: h.seed, power: m.model.id === 'virga' ? 0.42 : 1.15, lit: [m.model.id === 'virga' ? 1 : 0, 0, 0, 0] });
  effects.push({ kind: 'glow', at: point, size: 3.4, colour: shielded ? [0.6, 0.8, 1] : [1, 0.5, 0.15], power: 1.7 * Math.exp(-t * 11) });
  for (let i = 0; i < 16; i++) {
    const r = (k) => Math.sin(h.seed * 7.1 + i * 12.9 * k) * 0.5, v = [out[0] * 5 + r(1) * 13, 4 + r(2) * 9, out[2] * 5 + r(3) * 13], at = add(add(point, v, t), [0, -9 * t * t, 0]);
    if (t < 0.6) effects.push({ kind: 'bolt', at, to: add(at, v, 0.055), size: 0.09, colour: shielded ? [0.35, 0.65, 1] : [1, 0.5, 0.15], power: 3.5 * (1 - t / 0.6) });
  }
  if (!shielded) for (let i = 0; i < 4; i++) effects.push({ kind: 'smoke', at: add(point, [0.4 * i - 0.6, 0.5 + t * 1.6, 0]), size: 0.7 + t, colour: [0.13, 0.08, 0.06], age: t, seed: h.seed + i, power: 0.6 * Math.exp(-t * 2.5) });
  lights.push({ at: add(point, out, 0.4), colour: scale(hue, 26 * p), reach: 15 });
}

function draw() {
  const lights = [], effects = [], rings = [], units = [];
  for (const m of machines) {
    const { model } = m, state = { turn: m.turn, aim: m.aim, travelled: m.travelled, time, act: m.act ?? (m.dormant ? 'dormant' : undefined) };
    for (const x of m.attacks) if (time >= x.time) ATTACKS[model.id](m, x, time - x.time, state, lights, effects);
    m.hits.forEach((h) => strike(m, h, lights, effects));
    const { on } = pose(m, state), { mounts } = model;
    if (model.id === 'drover') {
      lights.push({ at: on(mounts.cockpit), colour: scale(AMBER, 0.8), reach: 4 });
      lights.push({ at: on(mounts.vents), colour: scale(EMBER, 1.2 + 0.15 * Math.sin(time * 5)), reach: 5 });
      for (const s of mounts.stacks) effects.push({ kind: 'smoke', at: on(s), size: 0.85, colour: [0.1, 0.1, 0.11], age: time * 1.2, seed: s.at[0] * 5, power: 0.3 });
    } else if (model.id === 'virga') {
      lights.push({ at: on(mounts.strip), colour: scale(ICE, 2.4 * (state.glow ?? 1)), reach: 8 });
      effects.push({ kind: 'glow', at: on(mounts.strip), size: 2.2, colour: ICE, power: 0.16 * (state.glow ?? 1) });
    }
    if (m.travelled === null && !m.dormant) rings.push({ kind: 'ring', at: m.at, size: HEX * 0.6, hit: [turnAngle(m.turn), 0, 0], colour: m === active ? CHOSEN : PLAIN, power: m === active ? 0.9 : 0.6, lit: [m === active ? 1 : 0, 0, 0, 0] });
    units.push({ sprites: spritesFor(model, view.ppu), at: m.at, state });
  }
  const beast = spritesFor(retch, view.ppu);
  ORE.forEach((cell, i) => units.push({ sprites: beast, at: hexAt(...cell), state: { turn: FACING_TURN[(i * 2 + 1) % 6], travelled: null, act: 'dormant' } }));
  scene.render({ units, lights, effects: [...rings, ...effects], scorch });
}

function attack(m) {
  const n = m.model === drover ? 3 : 1;
  m.dormant = false;
  for (let i = 0; i < n; i++) m.attacks.push({ time: time + i * 0.24, seed: Math.random() * 90 });
}

// Stills that always come out the same.
const [D0, R0, V0] = machines;
const face = (m, f, aimBy = 0) => { m.facing = f; m.turn = FACING_TURN[f]; m.aimBy = aimBy; m.aim = (FACING_TURN[f] + aimBy + TURNS) % TURNS; };
const place = (m, c, r) => { m.at = hexAt(c, r); };
const only = (m, near = true) => { machines.splice(0, 3, m); active = m; close = near; };
const at = (m, t) => { time = t; m.attacks = [{ time: 0, seed: 12 }]; };
const struck = (m, t = 0.26, side = 4) => { time = t; m.hits = [{ time: 0, side, seed: 4 }]; };
const PEOPLE = { drover: D0, retch: R0, virga: V0 };
const SHOTS = {
  /** All three at game size, front and back. */
  factions() {
    time = 0.65;
    machines.push(machine(drover, 2, 1, 1), machine(retch, 4, 1, 1), machine(virga, 6, 3, 2));
    place(D0, 1, 4); place(R0, 3, 4); place(V0, 5, 5); ORE.splice(2, 1, [5, 3]);
    [D0, R0, V0].forEach((m) => face(m, 5));
  },
  facings() {
    const m = PEOPLE[params.get('who') ?? 'drover'];
    time = 0.65;
    machines.splice(0, 3, ...[[1, 2, 0], [3, 2, 1], [5, 2, 2], [2, 5, 3], [4, 4, 4], [6, 5, 5]].map((x) => machine(m.model, ...x)));
    ORE.splice(2, 1);
    [active] = machines;
  },
  /** One machine from near by: ?shot=close&who=retch&face=1&act=walk|fire|hit|dormant&t=0.4 */
  close() {
    const m = PEOPLE[params.get('who') ?? 'drover'], act = params.get('act'), t = Number(params.get('t') ?? 0.65);
    only(m);
    time = t;
    face(m, Number(params.get('face') ?? 5), Number(params.get('aim') ?? 0));
    if (act === 'walk') m.travelled = t * 4;
    if (act === 'fire') at(m, t);
    if (act === 'hit') struck(m, t);
    if (act === 'dormant') m.dormant = true;
  },
  /** One of these four lumps is a sleeping Retch. */
  dormant() { R0.dormant = true; place(R0, 3, 3); ORE.push([4, 5], [2, 5], [4, 2]); place(D0, 1, 3); },
  fight() { time = 0.62; face(D0, 0); place(D0, 1, 4); face(V0, 3); at(V0, 0.62); D0.attacks = [{ time: 0.59, seed: 12 }]; V0.hits = [{ time: 0.35, side: 3, seed: 4 }]; R0.attacks = [{ time: 0.02, seed: 12 }]; face(R0, 1); },
};

function* everything() { for (const m of machines) { const s = spritesFor(m.model, view.ppu); for (const key of m.model.prepare()) yield [s, key]; } }
window.sample = {
  machines, step, draw, finish, get active() { return active; },
  prepare() { const out = {}; for (const m of machines) { const t = performance.now(), s = spritesFor(m.model, view.ppu); finish(); const built = performance.now(); for (const key of m.model.prepare()) s.get(...key); finish(); out[m.model.id] = { shaderMs: Math.round(built - t), spritesMs: Math.round(performance.now() - built), ...s.stats }; } return out; },
};

if (shot) {
  document.body.classList.add('still');
  SHOTS[shot]?.();
  useView();
  draw();
  finish();
  document.title = 'ready';
} else {
  useView();
  machines.forEach((m) => spritesFor(m.model, view.ppu));
  const button = (id, action) => document.getElementById(id).addEventListener('click', action);
  const row = (id, names, action) => names.forEach((name, i) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.addEventListener('click', () => action(i));
    document.getElementById(id).append(b);
  });
  const who = () => [...document.querySelectorAll('#who button')].forEach((b, i) => b.classList.toggle('on', machines[i] === active));
  const labels = () => { who(); document.getElementById('walk').classList.toggle('on', active.walking); document.getElementById('sleep').disabled = active.model !== retch; document.getElementById('sleep').classList.toggle('on', active.dormant); for (const id of ['left', 'right']) document.getElementById(id).disabled = !active.model.aims; };
  row('who', ['Drover', 'Retch', 'Virga'], (i) => { active = machines[i]; if (close) useView(); labels(); });
  row('facing', FACING_NAMES, (i) => { if (!active.target) active.facing = i; });
  row('hit', FACING_NAMES, (i) => active.hits.push({ time, side: i, seed: Math.random() * 90 }));
  button('walk', () => { active.walking = !active.walking; active.dormant = false; labels(); });
  button('left', () => { active.aimBy += 4; });
  button('right', () => { active.aimBy -= 4; });
  button('sleep', () => { if (!active.target) active.dormant = !active.dormant; labels(); });
  button('fire', () => { attack(active); labels(); });
  let queue = everything(), last = performance.now();
  button('close', (e) => { close = !close; e.target.classList.toggle('on', close); useView(); queue = close ? null : queue; });
  labels();
  window.sample.readyMs = (draw(), finish(), performance.now() - began);
  const loop = (now) => {
    // Prepare a few sprites per frame until the set is complete.
    const until = performance.now() + 5;
    while (queue && performance.now() < until) { const n = queue.next(); if (n.done) queue = null; else n.value[0].get(...n.value[1]); }
    status.textContent = queue ? 'Preparing sprites' : '';
    step(Math.min(0.05, (now - last) / 1000));
    last = now;
    draw();
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
