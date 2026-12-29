// The battle as the player sees it. It is told what to show and never looks at the battle by itself.
//
//   const view = createBattleView(canvas, { content });      throws if the browser has no WebGL 2
//   view.setBattle(battle, units);                           builds the ground from battle.hexes, shows units
//   await view.play(battle.events, units);                   acts out events in order, then settles on units
//   view.setMarks({ hexes, selected, storms });              highlights; replaces the ones before
//   view.pick(x, y)                                          { hex: { q, r } | null, unit: id | null }
//   view.project(hex, up = 0)                                { x, y } over the canvas, for labels and tests
//   view.where(id)                                          { x, y } of the ground under a unit as drawn now,
//                                                            mid-step or mid-lunge; null when it is not shown
//   view.camera.fit() .zoom(1 | -1, x, y) .pan(dx, dy) .focus(hex)
//   view.camera.cover = [top, bottom, right]                 CSS pixels of the canvas that something else lies over
//   view.pace = 2;                                           battle speed; view.skip() finishes everything now
//   await view.ready();                                      every picture on show has loaded; before that,
//                                                            machines fade in as theirs arrive
//   view.free();
//
// units    Every unit the player may see NOW, and no other: pass your own living units and visibleEnemies().
//          An enemy left out is never drawn, and events about it are not shown, or only as far as the
//          player's own machines feel them. Fields read: id, side, chassis, q, r, facing, crouched, shields,
//          structure, lane. They are copied, so the battle may go on changing while play() is running.
// play     Takes the events the simulation pushed (see src/sim/battle.js) and copies them, so the caller can
//          empty the list at once. Calls queue up. The promise resolves when this call's part has been shown.
//          Unknown event types are ignored. Call it with an empty list to update units without a show.
// hexes    [{ q, r, wash: '#rrggbb' or null, edge: '#rrggbb' or null, strength: 0 to 1 }]
// selected a unit id or null.   storms: [{ q, r }], drawn as danger marks over one hex around.
// x, y     CSS pixels from the canvas's top left corner.
// options  me: the player's side (0). controls: wheel or pinch zooms; dragging pans, with a finger or the right or middle button (true).
//          live: draw every sprite from its model now instead of loading baked ones; slow to start.
//          bars: draw a small hull bar over each machine (false).
//          paused: do not start the clock; call view.step(seconds) and view.draw() yourself (tests, stills).
import { DEATH, WINDUP, add, attackState, drawArc, drawBlast, drawDeath, drawDust, drawFlare, drawFold, drawHit, drawMiss, drawStorm, styleOf } from './effects.js';
import { LEVEL, createGround } from './ground.js';
import { createMachines } from './machines.js';
import { createScene } from './scene.js';
import { TURNS, turnAngle } from './sprites.js';
import { CAMERA, HEX, ROW, dot, hexCentre, toWorld } from './view.js';

const OWN = '#E8E2D4', ENEMY = '#FF4A6A', DANGER = '#FF4A6A', MARGIN = 3;
/** Extra rows under the map: high ground is drawn further up, and would show its cut edge. */
const BELOW = 4;
/** Thrown to stop the animations of a battle that is no longer shown. */
const OVER = Symbol('over');
/** Paint for your machines and for the enemy's. */
export const PAINT = { caldian: [0.7, 0.165, 0.018], hive: [0.42, 0.27, 0.05], imperion: [0.12, 0.34, 0.42] };
const ENEMY_PAINT = [0.5, 0.022, 0.05];
const NEIGHBOURS = [[1, 0], [0, 1], [-1, 1], [-1, 0], [0, -1], [1, -1]];

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const linear = (hex) => rgb(hex).map((v) => v * v * 1.05);
const near = (d) => ((d + TURNS / 2) % TURNS + TURNS) % TURNS - TURNS / 2;
const facingTurn = (facing) => (12 - 8 * facing + 2 * TURNS) % TURNS;
/** The turn that looks along a line on the ground. */
const turnTo = (a, b) => ((Math.atan2(b[0] - a[0], b[2] - a[2]) / (2 * Math.PI)) * TURNS + TURNS) % TURNS;
const toward = (from, to, by) => { const d = near(to - from); return Math.abs(d) <= by ? to : (from + Math.sign(d) * by + TURNS) % TURNS; };

const MOST_PIXELS = 3.2e6; // more than this is not worth what it costs a phone

export function createBattleView(canvas, { content, me = 0, controls = true, paused = false, bars: showBars = false, ppu: spritePpu, live } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: paused });
  // Some phones have only the second, which is enough for the pictures used here.
  if (!gl || !(gl.getExtension('EXT_color_buffer_float') ?? gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('This view needs WebGL 2 with floating point pictures');
  let machines = createMachines(gl, { ppu: spritePpu, live });
  let plot = null, lost = false, mending = false, losses = 0, revival = null, revive = null; // what the ground is made of; whether the browser has taken the graphics away, or they are back but the pictures are not
  let acting = null; // the kind of event being acted out
  const actors = new Map(), wrecks = new Map(), running = new Set(); // machines on screen, and effects being played
  let scene = null, ground = null, battle = null, shift = [0, 0], marks = { hexes: [], selected: null, storms: [] };
  let now = 0, waiters = [], queue = Promise.resolve(), skipping = false, frame = 0, freed = false, game = 0;
  let levels = [10], level = 0, eye = [0, 0], goal = null; // levels: CSS pixels per unit
  let wide = 64, high = 64, dense = 1, cover = [0, 0, 0]; // the canvas in CSS pixels, and how many of the screen's own pixels make one of those

  // ---- Places

  const column = ({ q, r }) => q + (r - (r & 1)) / 2;
  const heightOf = (hex) => battle.hexes[`${hex.q},${hex.r}`]?.height ?? 0;
  /** The height of the middle of a hex, known also while there is no ground to see. */
  const levelAt = (col, row) => { const [cells, { first }] = plot; return cells[row - first[1]][col - first[0]][0] * LEVEL; };
  function place(hex) {
    const c = column(hex) + shift[0], r = hex.r + shift[1], [x, z] = hexCentre(c, r);
    return [x, levelAt(c, r), z];
  }
  const plane = (p) => [dot(CAMERA.r, p), dot(CAMERA.u, p)];

  // ---- Clock

  /** Resolves after that much battle time. Rejects with OVER when another battle has begun since, so that nothing goes on into it. */
  function wait(seconds) {
    const mine = game;
    if (skipping || freed) return Promise.resolve();
    return new Promise((resolve, reject) => { waiters.push({ at: now + seconds, resolve: () => (mine === game ? resolve() : reject(OVER)) }); });
  }
  const later = (seconds, action) => { wait(seconds).then(action, () => {}); };
  const run = (seconds, draw) => { const e = { start: now, seconds, draw }; running.add(e); return e; };

  function step(dt) {
    now += dt;
    for (const a of actors.values()) advance(a, dt);
    for (const e of running) if (now - e.start > e.seconds) running.delete(e);
    if (goal) { const k = 1 - Math.exp(-dt * 9), d = [goal[0] - eye[0], goal[1] - eye[1]]; eye = [eye[0] + d[0] * k, eye[1] + d[1] * k]; if (Math.hypot(...d) < 0.05) goal = null; }
    const due = waiters.filter((w) => skipping || w.at <= now);
    waiters = waiters.filter((w) => !due.includes(w));
    due.forEach((w) => w.resolve());
  }

  // ---- Machines on screen

  function enter(unit, at = place(unit), facing = unit.facing) {
    const sprites = machines.of(unit.chassis), { faction } = content.chassis[unit.chassis], turn = facingTurn(facing);
    const a = { id: unit.id, unit, sprites, model: sprites.model, faction, at, turn, face: turn, aim: turn, look: null, goal: null, walked: 0, still: 1, show: 0, fade: 1, tint: [1, 1, 1], lift: 0, lean: null, attack: null, dead: null, footfall: 0 };
    actors.set(unit.id, a);
    return a;
  }
  const leave = (a) => { a.fade = -1; };

  function advance(a, dt) {
    const { model } = a;
    a.show = Math.max(0, Math.min(1, a.show + a.fade * dt * 4));
    if (a.fade < 0 && a.show === 0) { actors.delete(a.id); return; }
    a.turn = toward(a.turn, a.face, model.turnRate * 1.3 * dt);
    a.aim = model.aims ? toward(a.aim, a.look && now < a.look.until ? a.look.turn : a.turn, model.turnRate * 1.8 * dt) : a.turn;
    if (a.goal && near(a.goal.turn - a.turn) === 0) {
      const d = add(a.goal.at, a.at, -1), far = Math.hypot(d[0], d[2]), go = Math.min(far, a.goal.speed * dt);
      a.walked += go; a.footfall += go; a.still = 0;
      a.at = go >= far ? a.goal.at : add(a.at, d, go / far);
      if (a.faction !== 'imperion' && a.footfall > 2.75) { a.footfall = 0; const at = a.at, seed = now * 9; run(0.8, (t, out) => drawDust(at, seed, t, out)); }
      if (go >= far) a.goal = null;
    } else a.still += dt;
  }

  /** The numbers a model needs to show this machine now. */
  function stateOf(a) {
    // Keep walking through the gap between two orders, so a long march does not stutter.
    const state = { turn: a.turn, aim: a.aim, travelled: a.still < 0.12 && a.walked > 0 ? a.walked : null, time: now + a.at[0], crouched: a.unit.crouched };
    if (a.unit.crouched && a.faction === 'hive') state.act = 'dormant';
    if (a.attack) Object.assign(state, attackState(a.faction, now - a.attack.start, a.attack.style));
    return a.dead ? Object.assign(state, a.dead.look.state) : state;
  }
  const standing = (a) => { const at = a.dead ? add(a.at, [0, a.dead.look.sink, 0]) : a.at; return a.lean ? add(at, a.lean.dir, Math.sin(Math.min(1, (now - a.lean.start) / 0.35) * Math.PI) * a.lean.far) : at; };
  const sizeOf = (a) => a.model.body.radius[0];

  /** World position of one of a machine's fittings. */
  function fitting(a, mount, state = stateOf(a)) {
    const pieces = a.model.assemble(state), piece = pieces.find((p) => p.part === (mount.part ?? 'turret')) ?? pieces[0];
    return add(add(standing(a), piece.offset), toWorld(add(mount.at, [0, 0, -(mount.slides ?? 0) * (state.kick ?? 0)]), turnAngle(piece.turn)));
  }
  function muzzle(a, weapon, n = 0) {
    const { mounts } = a.model, list = mounts[weapon.id] ?? mounts[weapon.kind] ?? mounts.guns;
    return fitting(a, list[n % list.length]);
  }
  const middle = (a) => add(standing(a), [0, a.model.body.centre * (a.unit.crouched && a.faction === 'hive' ? 0.6 : 1), 0]);

  // ---- Acting out events. `seen` is what will be visible afterwards, `dying` who dies in this batch.

  const visible = (id, seen) => { const a = actors.get(id); if (a) return a; const unit = seen.get(id); return unit ? enter(unit) : null; };
  const ACTS = {
    async step(e, seen, dying) {
      const a = actors.get(e.unit), unit = seen.get(e.unit);
      if (!unit && !dying.has(e.unit)) { if (a) leave(a); return; } // it walked out of sight
      if (!a) { if (unit) enter(unit, place(e), e.facing); return; } // it walked into sight
      const to = place(e), moved = Math.hypot(to[0] - a.at[0], to[2] - a.at[2]) > 0.1, turned = Math.abs(near(facingTurn(e.facing) - a.face));
      a.face = facingTurn(e.facing);
      if (moved) a.goal = { at: to, turn: a.face, speed: a.model.speed * 3 };
      await wait(turned / (a.model.turnRate * 1.3) + (moved ? HEX / a.goal.speed : 0));
      if (moved) { a.goal = null; a.at = to; }
    },
    async lunge(e, seen, dying) {
      const a = actors.get(e.unit);
      if (a) { drawAt(0.5, (t, out) => drawFlare(middle(a), [0.9, 0.3, 0.08], 4, t, out)); }
      await ACTS.step(e, seen, dying);
    },
    async crouch(e) { const a = actors.get(e.unit); if (a) { a.unit = { ...a.unit, crouched: e.crouched }; await wait(0.25); } },
    async fold(e, seen) {
      const a = actors.get(e.unit), unit = seen.get(e.unit);
      if (a) { const at = a.at, size = sizeOf(a); run(0.45, (t, out) => drawFold(at, size, t, out)); a.fade = -1; await wait(0.3); actors.delete(e.unit); }
      if (unit) { const b = enter(unit, place(e), e.facing), size = sizeOf(b); run(0.45, (t, out) => drawFold(b.at, size, t, out)); await wait(0.45); }
    },
    async born(e, seen) {
      const unit = seen.get(e.unit), mother = actors.get(e.by);
      if (!unit) return;
      const a = enter(unit), seed = now, from = mother ? middle(mother) : a.at;
      run(1.1, (t, out) => { drawFlare(add(a.at, [0, 1, 0]), [0.9, 0.4, 0.05], 3.5, t, out); if (t < 0.4) out.effects.push({ kind: 'smoke', at: add(from, add(a.at, from, -1), t / 0.4), size: 1.2, colour: [0.3, 0.14, 0.08], age: t, seed, power: 1 }); drawDust(a.at, seed, t, out); });
      await wait(0.5);
    },
    async forecast(e, seen) {
      const a = visible(e.unit, seen), at = place(e);
      if (a) a.attack = { start: now, style: {} };
      run(0.8, (t, out) => { if (a) out.effects.push({ kind: 'beam', at: middle(a), to: add(at, [0, 0.5, 0]), size: 0.25, colour: [0.2, 0.7, 1], age: t, seed: 1, power: Math.max(0, 0.7 - t) }); out.effects.push({ kind: 'wave', at, size: HEX * 2, colour: [0.25, 0.65, 1], lit: [HEX * 1.5 * Math.max(0, 1 - t / 0.7), 0, 0, 0], power: 0.8 }); });
      await wait(0.7);
      if (a) a.attack = null;
    },
    async storm(e) { const at = place(e), seed = now; run(1.9, (t, out) => drawStorm(at, seed, t, out)); await wait(0.35); scorch(at, HEX * 0.7, 0.8); await wait(0.5); },
    async shot(e, seen) {
      const target = visible(e.target, seen), shooter = visible(e.unit, seen), via = e.via ? visible(e.via, seen) : null;
      const weapon = { id: e.weapon, ...content.weapons[e.weapon] }, source = via ?? shooter;
      if (!target && !source) return;
      const chassis = content.chassis[(source ?? target).unit.chassis], faction = source ? chassis.faction : null, style = styleOf(weapon, faction), seed = (now * 13.7) % 90;
      const back = e.side === null || !target ? null : toWorld([0, 0, 1], turnAngle(facingTurn((target.unit.facing + e.side) % 6)));
      const far = target ? target.at : null;
      // A miss lands beside the target, never through it.
      const miss = far && !e.hit ? add(far, [Math.sin(seed) * 5.2, 0.3, 3 + Math.cos(seed) * 1.5]) : null;
      if (source && target) {
        const turn = turnTo(source.at, target.at), aimed = () => (miss ?? add(middle(target), [0, 0.2, 0]));
        source.look = { turn, until: now + 1.6 };
        if (source.model.aims) await wait(Math.min(0.5, Math.abs(near(turn - source.aim)) / (source.model.turnRate * 1.8)));
        if (via && shooter) run(WINDUP[faction] + 0.4, (t, out) => out.effects.push({ kind: 'beam', at: middle(shooter), to: middle(via), size: 0.3, colour: [0.2, 0.75, 1], age: t, seed, power: Math.min(1, t * 8, (WINDUP[faction] + 0.4 - t) * 4) }));
        source.attack = { start: now, style };
        if (style.close) source.lean = { start: now + WINDUP[faction] - 0.1, dir: toWorld([0, 0, 1], turnAngle(turn)), far: 3.5 };
        await wait(WINDUP[faction]);
        const n = source.shots = (source.shots ?? 0) + 1;
        run(style.hold, (t, out) => style.draw({ from: () => muzzle(source, weapon, n), to: aimed, seed, hit: e.hit }, t, out));
        await wait(style.flight);
      }
      if (target) {
        const struck = (e.shield ?? 0) + (e.structure ?? 0) > 0;
        if (struck) {
          const out3 = back ?? [0, 0, 1], hit = { faction: target.faction, middle: () => middle(target), radius: target.model.body.radius, out: out3, shield: e.shield, body: e.structure, seed };
          run(1.6, (t, out) => drawHit(hit, t, out));
        }
        const splash = weapon.area ? (miss ?? add(target.at, [0, 0.2, 0])) : null;
        if (splash) { const colour = faction === 'hive' ? [0.9, 0.55, 0.1] : [1, 0.42, 0.12]; run(1.8, (t, out) => drawBlast(splash, colour, 2.6, seed, t, out)); scorch(splash, 5, 0.55); } else if (miss) run(0.9, (t, out) => drawMiss(miss, seed, t, out));
        await wait(struck ? 0.32 : 0.22);
      }
      if (source) { const { attack } = source; later(0.6, () => { if (source.attack === attack) source.attack = null; source.lean = null; }); }
    },
    async destroyed(e) {
      const a = actors.get(e.unit);
      if (!a) return;
      const seed = now * 3.1 % 50, size = sizeOf(a);
      a.dead = { start: now, look: { tint: [1, 1, 1], show: 1, sink: 0, state: {} } };
      run(DEATH, (t, out) => { a.dead.look = drawDeath({ at: a.at, faction: a.faction, size, seed }, t, out); });
      scorch(a.at, size * 1.3, a.faction === 'imperion' ? 0.5 : 0.95);
      later(DEATH, () => {
        if (actors.get(a.id) !== a) return;
        actors.delete(a.id);
        litter();
      });
      await wait(0.75);
    },
    async eat(e) {
      const a = actors.get(e.unit);
      // One eaten out of sight stays on the map until somebody looks.
      const eaten = e.wrecks.filter((id) => !lying().has(id)).map((id) => wrecks.get(id)).filter(Boolean);
      for (const wreck of eaten) wreck.eaten = now;
      if (!a) return;
      const seed = now;
      run(1, (t, out) => { drawDust(a.at, seed, t, out); drawFlare(middle(a), [0.45, 0.9, 0.12], 3.5, t, out); });
      await wait(0.6);
    },
    async call(e) {
      const by = actors.get(e.unit), frames = e.frames.map((id) => actors.get(id)).filter(Boolean);
      if (by) run(1.1, (t, out) => out.effects.push({ kind: 'wave', at: by.at, size: 32, colour: [1, 0.45, 0.08], lit: [t * 34, 0, 0, 0], power: 0.9 * Math.max(0, 1 - t) }));
      await wait(0.35);
      for (const a of frames) run(1, (t, out) => drawFlare(middle(a), [1, 0.25, 0.03], 5, t, out));
      await wait(0.5);
    },
    async swap(e, seen) {
      const pair = [e.unit, e.with].map((id) => actors.get(id)).filter(Boolean);
      for (const a of pair) { const { at } = a, size = sizeOf(a); run(0.45, (t, out) => drawFold(at, size, t, out)); a.fade = -1; }
      await wait(0.3);
      for (const [id, hex] of [[e.unit, e.to], [e.with, e.from]]) {
        actors.delete(id);
        const unit = seen.get(id);
        if (!unit) continue;
        const b = enter(unit, place(hex)), size = sizeOf(b);
        run(0.45, (t, out) => drawFold(b.at, size, t, out));
      }
      await wait(0.45);
    },
    async feedback(e) { const a = actors.get(e.unit); if (!a) return; run(0.9, (t, out) => { drawFlare(middle(a), [0.35, 0.7, 1], sizeOf(a) * 2.2, t, out); out.effects.push({ kind: 'wave', at: a.at, size: 26, colour: [0.2, 0.55, 0.9], lit: [t * 34, 0, 0, 0], power: 0.8 * Math.max(0, 1 - t / 0.8) }); }); await wait(0.35); },
    async discharge(e) { const a = actors.get(e.unit), by = actors.get(e.by); if (!a) return; run(0.35, (t, out) => drawArc(by ? middle(by) : add(middle(a), [0, 6, 0]), middle(a), 5, t, out)); await wait(0.2); },
    async bump(e, seen) { const a = actors.get(e.unit), b = visible(e.into, seen); if (a) a.lean = { start: now, dir: toWorld([0, 0, 1], turnAngle(b ? turnTo(a.at, b.at) : a.face)), far: 2 }; if (b) run(0.8, (t, out) => drawDust(b.at, 2, t * 0.8, out)); await wait(0.4); if (a) a.lean = null; },
    async redline(e) { const a = actors.get(e.unit); if (!a) return; run(1, (t, out) => drawFlare(middle(a), [1, 0.2, 0.03], 5, t, out)); await wait(0.3); },
  };
  const drawAt = run;

  /** The wrecks the player knows of. */
  const lying = () => new Map((battle.wrecks ?? []).filter((wreck) => wreck.known[me]).map((wreck) => [wreck.unit, wreck]));

  /** Leaves a burnt shell wherever the player knows of a wreck and nothing is dying there any more, and clears away the eaten ones. */
  function litter() {
    const here = lying();
    for (const id of wrecks.keys()) if (!here.has(id) && !wrecks.get(id).eaten) wrecks.delete(id);
    for (const [id, wreck] of here) {
      if (wrecks.has(id) || actors.get(id)) continue;
      const sprites = machines.of(wreck.chassis), { faction } = content.chassis[wreck.chassis], { radius } = sprites.model.body, unit = battle.units.find((each) => each.id === id);
      const { tint, state } = drawDeath({ at: [0, 0, 0], faction, size: radius[0], seed: 1 }, DEATH, { lights: [], effects: [] });
      const turn = facingTurn(unit?.facing ?? 0);
      wrecks.set(id, { chassis: wreck.chassis, sprites, at: add(place(wreck), [0, -radius[1] * (faction === 'hive' ? 0.45 : 1), 0]), tint: tint.map((v) => v * 0.55), faction, own: unit?.side === me, state: { turn, aim: turn + 0.7, travelled: null, time: 0, crouched: false, ...state }, eaten: null });
    }
  }

  function settle(seen) {
    for (const a of [...actors.values()]) {
      const unit = seen.get(a.id);
      if (a.dead) continue;
      if (!unit) { leave(a); continue; }
      const to = place(unit);
      if (a.fade < 0) a.fade = 1;
      if (Math.hypot(to[0] - a.at[0], to[2] - a.at[2]) > 0.1) { actors.delete(a.id); enter(unit); continue; }
      Object.assign(a, { unit, face: facingTurn(unit.facing) });
    }
    for (const unit of seen.values()) if (!actors.has(unit.id)) enter(unit);
    litter();
  }

  /** Acts out what happened. `told(i)` is called as soon as the event with that number has been seen. */
  function play(events, units, told = () => {}) {
    const list = events.map((e) => ({ ...e })), seen = new Map(units.filter((u) => u.alive !== false).map((u) => [u.id, { ...u, shields: [...(u.shields ?? [])] }])), mine = game;
    const dying = new Set(list.filter((e) => e.type === 'destroyed').map((e) => e.unit));
    queue = queue.then(async () => {
      for (const [i, e] of list.entries()) {
        if (mine !== game) return;
        if (Object.hasOwn(ACTS, e.type)) {
          // Never let something the player can see happen off the screen.
          const about = actors.get(e.target ?? e.unit) ?? actors.get(e.unit);
          if (about && camera.show(about.unit, about.at)) await wait(0.3);
          acting = e.type;
          await ACTS[e.type](e, seen, dying);
          acting = null;
        }
        told(i);
      }
      if (mine === game) settle(seen);
    }).catch((error) => { if (error !== OVER) console.error('Battle view:', error); });
    return queue;
  }

  // ---- Ground and marks

  function setBattle(next, units = []) {
    battle = next;
    game += 1;
    acting = null;
    actors.clear(); running.clear(); wrecks.clear();
    waiters.splice(0).forEach((w) => w.resolve());
    shift = [-(battle.columns >> 1), -((battle.rows >> 1) & ~1)];
    const { rules } = content, cells = [], apart = (a, b) => (Math.abs(a.q - b.q) + Math.abs(a.r - b.r) + Math.abs(a.q + a.r - b.q - b.r)) / 2;
    for (let r = -MARGIN - (MARGIN & 1); r < battle.rows + MARGIN + BELOW; r++) {
      const line = [];
      for (let c = -MARGIN; c < battle.columns + MARGIN; c++) {
        // The land goes on a little past the map, in the dark.
        const row = Math.max(0, Math.min(battle.rows - 1, r)), col = Math.max(0, Math.min(battle.columns - 1, c)), hex = battle.hexes[`${col - (row - (row & 1)) / 2},${row}`], outside = row !== r || col !== c;
        const seam = battle.seam && apart(hex, battle.seam) <= rules.seamRange;
        line.push([hex.height, hex.terrain === 'rubble' ? 2 : seam ? 3 : hex.height > 3 || (col * 7 + row * 13) % 11 < 2 ? 0 : 1, outside ? 1 : 0]);
      }
      cells.push(line);
    }
    plot = [cells, { first: [shift[0] - MARGIN, shift[1] - MARGIN - (MARGIN & 1)] }];
    resize(true);
    unlessLost(build);
    camera.fit();
    const kinds = new Set([...(battle.units ?? []), ...units].map((u) => u.chassis));
    machines.keep(kinds);
    for (const chassis of kinds) machines.of(chassis); // start loading
    settle(new Map(units.map((u) => [u.id, { ...u }])));
    for (const a of actors.values()) a.show = 1;
    setMarks({});
  }

  // ---- The browser may take the graphics away at any time, and give them back empty

  const isLost = () => lost || gl.isContextLost();
  /** Runs something that draws. It may fail when the graphics go in the middle of it, and is then done again later. */
  function unlessLost(action) { if (isLost()) return; try { action(); } catch (error) { if (!gl.isContextLost()) throw error; } }
  function build() {
    ground?.free();
    ground = createGround(gl, ...plot);
    scene.setGround(ground);
  }
  function goDark(event) {
    event.preventDefault(); // or they would never come back
    if (lost) return;
    lost = true;
    losses += 1;
    revival = new Promise((resolve) => { revive = resolve; });
    view.onDark(true);
  }
  function comeBack() {
    for (const name of ['EXT_color_buffer_float', 'EXT_color_buffer_half_float']) gl.getExtension(name);
    try { machines.free(); } catch { /* What it held is gone already. */ }
    machines = createMachines(gl, { ppu: spritePpu, live });
    scene = ground = null;
    lost = false;
    for (const a of actors.values()) a.sprites = machines.of(a.unit.chassis);
    for (const wreck of wrecks.values()) wreck.sprites = machines.of(wreck.chassis);
    if (plot) { resize(true); unlessLost(() => { build(); setMarks(marks); }); }
    revive();
    revival = null;
    mend(losses);
  }
  /** Nothing goes on until the machines can be seen again. */
  async function mend(loss) {
    mending = true;
    for (let i = 0; i < 3 && loss === losses; i++) { unlessLost(draw); await machines.ready(); }
    if (loss !== losses) return;
    mending = false;
    view.onDark(false);
  }
  const scorch = (...where) => unlessLost(() => scene.scorch(...where));

  function setMarks({ hexes = [], selected = null, storms = [] }) {
    marks = { hexes, selected, storms };
    if (!ground || isLost()) return;
    const cells = new Map(), put = (hex, wash, edge) => {
      if (!battle.hexes[`${hex.q},${hex.r}`]) return;
      const id = `${hex.q},${hex.r}`, cell = cells.get(id) ?? { col: column(hex) + shift[0], row: hex.r + shift[1] };
      if (wash) cell.wash = wash;
      if (edge) cell.edge = edge;
      cells.set(id, cell);
    };
    for (const h of hexes) put(h, h.wash && [...rgb(h.wash), 0.4 * (h.strength ?? 1)], h.edge && [...rgb(h.edge), 0.9 * (h.strength ?? 1)]);
    for (const s of storms) for (const [dq, dr] of [[0, 0], ...NEIGHBOURS]) put({ q: s.q + dq, r: s.r + dr }, [...rgb(DANGER), dq || dr ? 0.36 : 0.5], [...rgb(DANGER), 0.9]);
    scene.setMarks([...cells.values()]);
  }

  // ---- Camera

  function resize(force = false) {
    const w = Math.max(64, canvas.clientWidth || canvas.width / dense), h = Math.max(64, canvas.clientHeight || canvas.height / dense);
    const d = Math.max(1, Math.min(devicePixelRatio || 1, 2, Math.sqrt(MOST_PIXELS / (w * h)))), dots = [Math.round(w * d), Math.round(h * d)];
    const same = scene && canvas.width === dots[0] && canvas.height === dots[1] && d === dense;
    if (!force && same && w === wide && h === high) return;
    [wide, high, dense] = [w, h, d];
    if (!same) {
      [canvas.width, canvas.height] = dots;
      unlessLost(() => {
        scene?.free();
        scene = null;
        scene = createScene(gl, ...dots, dense);
        if (!force && ground) { scene.setGround(ground); setMarks(marks); }
      });
    }
    // Steps from the whole map up to sprites at their own size.
    const across = (battle.columns + 1.2) * HEX, tall = (battle.rows + 0.6) * ROW * -CAMERA.f[1] + 13, top = machines.ppu, low = Math.min(top, w / across, h / tall), n = Math.max(1, Math.ceil(Math.log(top / low) / Math.log(1.42)));
    levels = Array.from({ length: n + 1 }, (_, i) => low * (top / low) ** (i / n));
    level = Math.min(level, n);
    if (!force) eye = hold(eye); // the window was resized or a phone turned
  }
  function hold([x, y], ppu = levels[level]) {
    // Keep the picture over the map; centre it when the map is smaller.
    const a = plane([(shift[0] - 0.6) * HEX, 0, (shift[1] + battle.rows - 0.3) * ROW]), b = plane([(shift[0] + battle.columns + 0.1) * HEX, 13.5, (shift[1] - 0.7) * ROW]);
    return [x, y].map((v, i) => { const half = (i ? high : wide) / 2 / ppu, lo = a[i] + half - (i ? cover[1] / ppu : 0), hi = b[i] - half + cover[i ? 0 : 2] / ppu; return lo > hi ? (lo + hi) / 2 : Math.max(lo, Math.min(hi, v)); });
  }
  /** Where to look to see a place in the middle of what is not covered. */
  const clear = (at) => { const [x, y] = plane(at); return [x + cover[2] / 2 / levels[level], y + (cover[0] - cover[1]) / 2 / levels[level]]; };
  const camera = {
    get cover() { return cover; },
    set cover(v) { cover = v; }, // moves nothing, or a second tap would land beside the first
    /** Keeps to the map again after the screen has changed its shape. */
    settle() { [eye, goal] = [hold(eye), goal && hold(goal)]; },
    fit() { level = 0; goal = null; eye = hold([0, 0]); },
    /** The closest step at which a hex is no narrower than this many CSS pixels, or the whole map if it is that large already. */
    near(size) { this.level = Math.max(0, levels.findIndex((ppu) => ppu * HEX >= size)); },
    zoom(by, x = wide / 2, y = high / 2) {
      const old = levels[level], dx = x - wide / 2, dy = high / 2 - y;
      level = Math.max(0, Math.min(levels.length - 1, level + Math.sign(by)));
      const now2 = levels[level];
      goal = null;
      eye = hold([eye[0] + dx / old - dx / now2, eye[1] + dy / old - dy / now2]);
    },
    pan(dx, dy) { goal = null; eye = hold([eye[0] - dx / levels[level], eye[1] + dy / levels[level]]); },
    focus(hex, { at = false } = {}) { goal = hold(clear(add(place(hex), [0, 3, 0]))); if (at) { eye = goal; goal = null; } },
    /** Moves to a hex if it is off the screen or close to the edge. Says whether it had to. */
    show(hex, at = hex && place(hex)) {
      if (!at || (level === 0 && !cover[1] && !cover[2])) return false; // the whole map is in sight, unless something lies over it
      const p = onCanvas(at), edge = Math.min(wide, high) * 0.1;
      if (p.x > edge && p.y > cover[0] + edge * 1.5 && p.x < wide - cover[2] - edge && p.y < high - cover[1] - edge) return false;
      const before = goal ?? eye;
      goal = hold(clear(add(at, [0, 3, 0])));
      return Math.hypot(goal[0] - before[0], goal[1] - before[1]) > 1;
    },
    /** CSS pixels per unit. */
    get scale() { return levels[level]; },
    get levels() { return levels.length; },
    get level() { return level; },
    set level(v) { level = Math.max(0, Math.min(levels.length - 1, v)); eye = hold(eye); },
  };

  const onCanvas = (p) => { const s = plane(p); return { x: (s[0] - eye[0]) * levels[level] + wide / 2, y: high / 2 - (s[1] - eye[1]) * levels[level] }; };
  const project = (hex, up = 0) => onCanvas(add(place(hex), [0, up, 0]));
  /** Where a machine stands on the canvas, or the top of it. */
  const where = (id, top = false) => { const a = actors.get(id); return a && !a.dead && a.fade > 0 && a.show > 0 ? onCanvas(add(standing(a), [0, top ? a.model.body.centre * 2 + 1.6 : 0, 0])) : null; };

  function pick(x, y) {
    const ppu = levels[level], sx = (x - wide / 2) / ppu + eye[0], sy = (high / 2 - y) / ppu + eye[1];
    let hex = null;
    // Follow the line of sight down through the levels; the first hex at least that tall is in front.
    const o = [0, 1, 2].map((i) => CAMERA.r[i] * sx + CAMERA.u[i] * sy);
    for (let h = 9; h >= 0 && !hex; h -= 0.5) {
      const t = (h * 1.5 - o[1]) / CAMERA.f[1], px = o[0] + CAMERA.f[0] * t, pz = o[2] + CAMERA.f[2] * t;
      let best = null, near2 = Infinity;
      for (const r of [Math.floor(pz / ROW), Math.floor(pz / ROW) + 1]) { const c = Math.round(px / HEX - (r & 1) * 0.5), [cx, cz] = hexCentre(c, r), d = Math.hypot(px - cx, pz - cz); if (d < near2) { near2 = d; best = [c - shift[0], r - shift[1]]; } }
      const [c, r] = best;
      if (c < 0 || r < 0 || c >= battle.columns || r >= battle.rows) continue;
      const at = { q: c - (r - (r & 1)) / 2, r };
      if (heightOf(at) >= h) hex = at;
    }
    // The machine drawn under the pointer, nearest the viewer first.
    let unit = null, front = -Infinity;
    for (const a of actors.values()) {
      if (a.dead || a.fade < 0) continue;
      const s = plane(middle(a)), { radius } = a.model.body, u = (sx - s[0]) / (radius[0] * 0.8), v = (sy - s[1]) / (radius[1] * 0.85);
      if (u * u + v * v < 1 && a.at[2] > front) { front = a.at[2]; unit = a.id; }
    }
    return { hex, unit };
  }

  // ---- Drawing

  function draw() {
    if (!battle) return;
    resize();
    const view = { ppu: levels[level] * dense };
    view.eye = scene.snap(eye, view.ppu);
    scene.setView(view);
    const out = { lights: [], effects: [] }, rings = [], bars = [], units = [];
    for (const e of running) if (now >= e.start) e.draw(now - e.start, out);
    for (const [id, wreck] of wrecks) {
      const gone = wreck.eaten === null ? 0 : Math.min(1, (now - wreck.eaten) / 0.8);
      if (gone === 1) { wrecks.delete(id); continue; }
      units.push({ sprites: wreck.sprites, at: add(wreck.at, [0, -2 * gone, 0]), state: wreck.state, team: wreck.own ? PAINT[wreck.faction] : ENEMY_PAINT, tint: wreck.tint, show: 1 - gone });
    }
    for (const a of actors.values()) {
      const { unit, model } = a, own = unit.side === me, type = content.chassis[unit.chassis], state = stateOf(a), at = standing(a), { mounts } = model;
      units.push({ sprites: a.sprites, at, state, team: own ? PAINT[a.faction] : ENEMY_PAINT, tint: a.dead?.look.tint ?? a.tint, show: a.show * (a.dead?.look.show ?? 1) });
      if (a.dead || a.show < 0.5) continue;
      const full = (unit.stats ?? type).shield, share = full && unit.shields?.length ? (type.arcs === 1 ? Array(6).fill(unit.shields[0] / full) : unit.shields.map((v) => v / (full / 3))) : [0, 0, 0, 0, 0, 0];
      const chosen = unit.id === marks.selected;
      rings.push({ kind: 'ring', at: a.at, size: HEX * 0.6, hit: [turnAngle(a.turn), 0, 0], colour: linear(own ? OWN : ENEMY), power: 0.95, arcs: share, lit: [chosen ? 1 : 0, own ? 0 : 1, type.shield ? type.arcs : 0, 0] });
      if (showBars) bars.push({ kind: 'bar', at: add(at, [0, model.body.centre * 2 + 1.2, 0]), size: 1, colour: own ? [0.75, 0.68, 0.52] : [0.95, 0.07, 0.13], power: Math.max(0, unit.structure / (unit.stats ?? type).structure) });
      if (unit.crouched && a.faction === 'hive') continue;
      for (const lamp of mounts.lamps ?? []) { const p = fitting(a, lamp, state), k = (lamp.flicker ? 1 + 0.15 * Math.sin(now * 5 + a.at[0]) : 1) * (state.glow ?? 1); out.lights.push({ at: p, colour: lamp.colour.map((v) => v * k), reach: lamp.reach }); if (lamp.halo) out.effects.push({ kind: 'glow', at: p, size: lamp.halo, colour: lamp.colour.map((v) => v / Math.max(...lamp.colour)), power: 0.16 * k }); }
      for (const s of mounts.stacks ?? []) out.effects.push({ kind: 'smoke', at: fitting(a, s, state), size: s.size ?? 0.85, colour: [0.07, 0.068, 0.07], age: now * 1.2, seed: s.at[0] * 5 + a.at[0], power: 0.34 });
    }
    scene.render({ units, lights: out.lights, effects: [...rings, ...out.effects, ...bars] });
  }

  let last = 0;
  const view = {
    setBattle, setMarks, pick, project, where, camera, step, draw, play,
    pace: 1,
    skip() { skipping = true; step(0); return queue.finally(() => { skipping = false; }); },
    /** Nothing left to act out. */
    get idle() { return waiters.length === 0 && running.size === 0; },
    stats: () => ({ machines: machines.stats(), actors: actors.size }),
    /** Drawing asks for pictures, and a machine's file must be open before it can say which it lacks. */
    async ready() {
      for (let i = 0; i < 4; i++) {
        while (isLost()) { i = 0; await (revival ?? new Promise((resolve) => { setTimeout(resolve, 50); })); }
        unlessLost(draw);
        await machines.ready();
      }
    },
    /** Called with true when the browser takes the graphics away, and with false when they are back. */
    onDark() {},
    get machines() { return machines; },
    gl,
    free() { freed = true; game += 1; waiters.splice(0).forEach((w) => w.resolve()); cancelAnimationFrame(frame); listeners.abort(); ground?.free(); scene?.free(); machines.free(); },
  };
  const listeners = new AbortController();
  canvas.addEventListener('webglcontextlost', goDark, { signal: listeners.signal });
  canvas.addEventListener('webglcontextrestored', comeBack, { signal: listeners.signal });
  if (controls) {
    const { signal } = listeners;
    const down = new Map(); // fingers, or the mouse with its right or middle button, and where they are
    const SLIP = 8; // a finger that moves less than this is still tapping
    let start = null, moved = false; // where the first finger came down, and whether this has become a drag or a pinch
    let apart = 0; // two fingers, when the zoom last changed
    const between = () => { const [a, b] = [...down.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]); };
    const inside = (x, y) => { const box = canvas.getBoundingClientRect(); return [x - box.left, y - box.top]; };
    canvas.addEventListener('wheel', (e) => { if (!battle) return; e.preventDefault(); camera.zoom(e.deltaY < 0 ? 1 : -1, ...inside(e.clientX, e.clientY)); }, { signal, passive: false });
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && !e.button) [start, moved] = [null, false]; // a press of its own, whatever was dragged before
      if (!battle || (e.pointerType === 'mouse' && !e.button)) return;
      if (!down.size) [start, moved] = [[e.clientX, e.clientY], e.pointerType === 'mouse'];
      down.set(e.pointerId, [e.clientX, e.clientY]);
      if (down.size === 2) [apart, moved] = [between(), true];
      if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId); // a finger is captured anyway
    }, { signal });
    canvas.addEventListener('pointermove', (e) => {
      const from = down.get(e.pointerId);
      if (!from) return;
      moved ||= Math.hypot(e.clientX - start[0], e.clientY - start[1]) > SLIP;
      if (!moved) return;
      camera.pan((e.clientX - from[0]) / down.size, (e.clientY - from[1]) / down.size);
      down.set(e.pointerId, [e.clientX, e.clientY]);
      if (down.size !== 2) return;
      const now2 = between(), [a, b] = [...down.values()], middle2 = inside((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      if (now2 > apart * 1.25 || now2 < apart / 1.25) { camera.zoom(now2 - apart, ...middle2); apart = now2; }
    }, { signal });
    for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, (e) => { down.delete(e.pointerId); }, { signal });
    // The end of a drag or a pinch is not a tap. Whoever made this view listens later, and never hears of it.
    canvas.addEventListener('click', (e) => { if (moved && start) e.stopImmediatePropagation(); [start, moved] = [null, false]; }, { signal });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault(), { signal });
  }
  if (!paused) {
    const loop = (time) => {
      if (freed) return;
      const dt = Math.min(0.05, (time - last) / 1000);
      last = time;
      // Nothing to do while another screen covers the battle.
      if (battle && canvas.offsetParent !== null && !isLost()) {
        // Walking goes as fast as was asked, but a flash has to last for a picture or two.
        if (!mending) step(dt * (acting && acting !== 'step' ? Math.min(view.pace, 4) : view.pace));
        unlessLost(draw);
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
  }
  return view;
}
