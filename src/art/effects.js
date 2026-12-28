// What battle looks like: shots, hits, deaths and storms, as short scripts that add lights and
// scene effects each frame. Everything here is decoration: it never decides anything.
import { HEX } from './view.js';

export const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const mix = (a, b, k) => a.map((x, i) => x + (b[i] - x) * k);
const scale = (c, k) => c.map((x) => x * k);
const clamp = (x) => Math.max(0, Math.min(1, x));
const wobble = (seed, i, k) => Math.sin(seed * 7.1 + i * 12.9 * k) * 0.5;

const AMBER = [1, 0.42, 0.1], EMBER = [1, 0.27, 0.05], ICE = [0.4, 0.85, 1], ACID = [1, 0.62, 0.03], SHIELD = [0.1, 0.46, 1], EYE = [0.3, 0.7, 0.95];

// Each style: how long the machine winds up, how long the shot flies, and what is drawn. `s` has
// from() and to() (world positions now), seed, hit. Ages are in seconds from the end of the wind-up.
const beam = (colour, size, hold) => ({
  flight: 0.03, hold,
  draw(s, age, out) {
    if (age > hold) return;
    const p = Math.min(1, age / 0.04) * Math.min(1, (hold - age) / 0.1), from = s.from(), to = s.to();
    out.effects.push({ kind: 'beam', at: from, to, size, colour, age, seed: s.seed, power: 1.6 * p }, { kind: 'glow', at: from, size: 1.9, colour, power: 1.1 * p }, { kind: 'glow', at: to, size: 2.6, colour, power: p });
    for (const k of [0.04, 0.5, 0.98]) out.lights.push({ at: mix(from, to, k), colour: scale(colour, 10 * p), reach: 12 });
  },
});
const tracer = (colour, { count = 1, gap = 0.09, speed = 150, size = 0.3, length = 8, flash = true }) => ({
  flight: 0.12, hold: 0.9, kicks: count, gap,
  draw(s, age, out) {
    const from = s.from(), to = s.to(), d = add(to, from, -1), far = Math.hypot(...d) || 1, dir = scale(d, 1 / far);
    for (let i = 0; i < count; i++) {
      const t = age - i * gap;
      if (t < 0) continue;
      if (flash && t < 0.1) {
        const p = 1 - t / 0.1;
        out.effects.push({ kind: 'flash', at: from, to: add(from, dir, 4.6), size: 2.2, colour: [1, 0.36, 0.05], age: t, seed: s.seed + i, power: 2.4 * p + 1 }, { kind: 'glow', at: add(from, dir, 0.8), size: 5, colour: AMBER, power: 0.4 * p });
        out.lights.push({ at: add(from, dir, 1.3), colour: [30 * p, 12 * p, 3.2 * p], reach: 19 });
      }
      const a = t * Math.max(speed, far / 0.12);
      if (a < far) out.effects.push({ kind: 'bolt', at: add(from, dir, Math.max(0, a - length)), to: add(from, dir, a), size, colour, power: 2.4 });
      if (flash && t > 0.03) for (let k = 0; k < 2; k++) out.effects.push({ kind: 'smoke', at: add(add(from, dir, 0.6 + k * 1.1 + Math.sqrt(t)), [0.3 * t, 0.8 * t, 0]), size: 0.7 + t + k * 0.2, colour: [0.2, 0.18, 0.17], age: t, seed: s.seed + i * 5 + k * 7, power: 0.4 * clamp(1 - t / 0.9) ** 2 });
    }
  },
});
const lob = (colour, lump, { drops = 1, flight = 0.6, high = 5, glow = 1.2 }) => ({
  flight, hold: flight + 0.2,
  draw(s, age, out) {
    const from = s.from(), to = s.to(), rise = high + Math.hypot(...add(to, from, -1)) * 0.12;
    for (let i = 0; i < drops; i++) {
      const f = (age - i * 0.012) / flight;
      if (f < 0 || f > 1) continue;
      const spread = Math.min(1, drops - 1) * f * 1.6, p = add(mix(from, to, f), [wobble(s.seed, i, 1) * spread, Math.sin(f * Math.PI) * rise + wobble(s.seed, i, 2) * f, wobble(s.seed, i, 3) * spread]);
      out.effects.push({ kind: 'smoke', at: p, size: lump * (1 - i / drops * 0.5), colour: scale(colour, 0.55), age, seed: s.seed + i, power: 1, lit: [...colour, 0.25] });
      if (i % 4 === 0) { out.effects.push({ kind: 'glow', at: p, size: lump * 2, colour, power: 0.3 * glow }); if (i === 0) out.lights.push({ at: p, colour: scale(colour, 8 * glow), reach: 10 }); }
    }
  },
});
const lash = (colour) => ({ flight: 0.1, hold: 0.25, close: true, draw(s, age, out) { if (age < 0.12) out.effects.push({ kind: 'glow', at: s.to(), size: 3, colour, power: 0.7 }); } });

const STYLES = {
  laser: beam(AMBER, 0.42, 0.32), beam: beam([0.2, 0.75, 1], 0.42, 0.4), fluxlance: beam([1, 0.16, 0.22], 0.62, 0.16),
  autocannon: tracer([1, 0.5, 0.12], { count: 3 }), needle: tracer(ICE, { count: 2, gap: 0.05, size: 0.16, length: 12, flash: false }),
  mortar: lob([1, 0.42, 0.12], 1.3, { flight: 0.75, high: 9, glow: 2.2 }), acid: lob(ACID, 0.62, { drops: 22, flight: 0.5, high: 3.5 }), spores: lob([0.62, 0.5, 0.2], 0.75, { drops: 14, flight: 0.8, high: 9, glow: 0.4 }),
  jaws: lash([1, 0.5, 0.2]),
  ram: { ...lash([1, 0.6, 0.25]), flight: 0.14 },
};
const QUILLS = tracer([0.75, 0.6, 0.35], { count: 5, gap: 0.03, size: 0.14, length: 3, flash: false });
/** The look of a weapon. Unknown ones get one that suits their numbers. */
export function styleOf(weapon, faction) {
  if (STYLES[weapon.id]) return STYLES[weapon.id];
  if (weapon.bite || weapon.range === 1) return STYLES.jaws;
  if (faction === 'hive' && weapon.kind === 'kinetic') return QUILLS;
  if (faction === 'hive') return weapon.indirect ? STYLES.spores : STYLES.acid;
  if (weapon.indirect) return STYLES.mortar;
  if (weapon.kind === 'kinetic') return faction === 'imperion' ? STYLES.needle : STYLES.autocannon;
  if (weapon.kind === 'penetrating') return faction === 'imperion' ? STYLES.needle : STYLES.fluxlance;
  return faction === 'imperion' ? STYLES.beam : STYLES.laser;
}

/** What a machine does with itself while it attacks: state for its model, by faction. `t` counts from the start. */
export const WINDUP = { caldian: 0.12, hive: 0.28, imperion: 0.35 };
export function attackState(faction, t, style) {
  if (faction === 'hive') return t < 0.28 ? { act: 'gulp' } : t < 0.65 ? { act: 'spit' } : {};
  if (faction === 'imperion') { const brace = clamp(t / 0.32) * clamp((1.1 - t) / 0.3); return { brace, glow: 1 + 0.7 * brace }; }
  let kick = 0;
  for (let i = 0; i < (style.kicks ?? 0); i++) { const a = t - WINDUP.caldian - i * style.gap; if (a > 0) kick = Math.max(kick, a < 0.03 ? a / 0.03 : clamp(1 - (a - 0.03) / 0.17)); }
  return { kick };
}

const sparks = (at, out3, seed, t, colour, count, out, force = 1) => {
  if (t < 0.6) for (let i = 0; i < count; i++) {
    const v = [(out3[0] * 5 + wobble(seed, i, 1) * 13) * force, (4 + wobble(seed, i, 2) * 9) * force, (out3[2] * 5 + wobble(seed, i, 3) * 13) * force], p = add(add(at, v, t), [0, -9 * t * t, 0]);
    out.effects.push({ kind: 'bolt', at: p, to: add(p, v, 0.055), size: 0.09, colour, power: 3.5 * (1 - t / 0.6) });
  }
};

/** Something struck. h: { faction, middle(), radius, out (direction it came from), shield, body (damage each), seed } */
export function drawHit(h, t, out) {
  const middle = h.middle(), [r] = h.radius;
  if (h.shield > 0) {
    const eye = h.faction === 'imperion', power = clamp(0.45 + h.shield / 160), at = add(add(middle, h.out, r), [0, 0.5, 0]);
    out.effects.push({ kind: 'shield', at: middle, size: Math.max(...h.radius) * 1.35, hit: [h.out[0] * 0.995, 0.1, h.out[2] * 0.995], radius: h.radius, colour: eye ? EYE : SHIELD, age: t, seed: h.seed, power: (eye ? 0.42 : 1.1) * power, lit: [eye ? 1 : 0, 0, 0, 0] });
    out.effects.push({ kind: 'glow', at, size: 3, colour: [0.6, 0.8, 1], power: 1.4 * power * Math.exp(-t * 11) });
    out.lights.push({ at: add(at, h.out, 0.4), colour: scale(eye ? EYE : SHIELD, 22 * power * Math.exp(-t * 4.5)), reach: 14 });
    sparks(at, h.out, h.seed, t, [0.35, 0.65, 1], 10, out);
  }
  if (h.body > 0) {
    const at = add(add(middle, h.out, r * 0.6), [0, 0.3, 0]), flesh = h.faction === 'hive', power = clamp(0.4 + h.body / 90), hot = flesh ? [0.9, 0.32, 0.12] : [1, 0.5, 0.15];
    out.effects.push({ kind: 'glow', at, size: 3.2 * power, colour: hot, power: 1.7 * Math.exp(-t * 11) });
    out.lights.push({ at: add(at, h.out, 0.4), colour: scale(hot, 22 * power * Math.exp(-t * 6)), reach: 13 });
    sparks(at, h.out, h.seed, t, flesh ? [0.55, 0.12, 0.05] : hot, 14, out);
    for (let i = 0; i < 3; i++) out.effects.push({ kind: 'smoke', at: add(at, [0.5 * i - 0.5, 0.5 + t * 1.6, 0]), size: (0.7 + t) * power, colour: flesh ? [0.12, 0.05, 0.03] : [0.07, 0.065, 0.065], age: t, seed: h.seed + i, power: 0.6 * Math.exp(-t * 2.5) });
  }
}

/** Dirt or water thrown up where a shot missed. */
export function drawMiss(at, seed, t, out) {
  for (let i = 0; i < 4; i++) out.effects.push({ kind: 'smoke', at: add(at, [wobble(seed, i, 1) * 2, 0.4 + t * (1.5 + i * 0.4), wobble(seed, i, 2) * 2]), size: 0.6 + t * 1.2, colour: [0.16, 0.1, 0.075], age: t, seed: seed + i, power: 0.6 * clamp(1 - t / 0.9) });
  sparks(at, [0, 0, 0], seed, t, [0.5, 0.25, 0.12], 6, out, 0.7);
}

/** An explosion on the ground, for mortars, storms and the like. */
export function drawBlast(at, colour, size, seed, t, out) {
  const p = Math.exp(-t * 5);
  out.lights.push({ at: add(at, [0, 1.5, 0]), colour: scale(colour, 40 * p), reach: 9 + size * 3 });
  out.effects.push({ kind: 'glow', at: add(at, [0, 1, 0]), size: size * 2.2, colour, power: 1.8 * Math.exp(-t * 8) }, { kind: 'wave', at, size: size * 2.4, colour, lit: [t * size * 4.5, 0, 0, 0], power: 0.8 * Math.exp(-t * 7) });
  for (let i = 0; i < 9; i++) { const a = i * 2.4 + seed, r = size * (0.25 + 0.6 * Math.sqrt(i / 9)) * (0.6 + Math.min(1, t * 3)); out.effects.push({ kind: 'smoke', at: add(at, [Math.cos(a) * r, 0.6 + t * (1.2 + 0.25 * i), Math.sin(a) * r]), size: size * (0.32 + t * 0.35), colour: [0.075, 0.065, 0.062], age: t, seed: seed + i * 3, power: 0.75 * clamp(1 - t / 1.8), lit: [...colour, 1.6 * Math.exp(-t * 7)] }); }
  sparks(add(at, [0, 1, 0]), [0, 0, 0], seed, t, colour, 18, out, 1.3);
}

/** How a dying machine looks at `t`: { tint, show, sink, state } for drawing it, plus its effects. Lasts DEATH seconds. */
export const DEATH = 1.7;
export function drawDeath(d, t, out) {
  const { at, faction, size, seed } = d, dark = clamp(1 - t * 2.2);
  if (faction === 'hive') {
    // It bursts at the seams, then settles into the ore it came from.
    for (let i = 0; i < 12; i++) { const a = i * 2.4 + seed, r = size * (0.3 + Math.min(1, t * 2.5) * (0.5 + wobble(seed, i, 1))); out.effects.push({ kind: 'smoke', at: add(at, [Math.cos(a) * r, 0.7 + Math.sin(Math.min(1, t * 1.6) * Math.PI) * (1.5 + wobble(seed, i, 2) * 2), Math.sin(a) * r]), size: 0.5 + t * 1.1, colour: i % 3 ? [0.1, 0.035, 0.025] : [0.34, 0.2, 0.03], age: t, seed: seed + i, power: 0.8 * clamp(1 - t / 1.3), lit: [1, 0.5, 0.05, 0.12 * dark] }); }
    out.lights.push({ at: add(at, [0, 1.5, 0]), colour: scale(ACID, 10 * dark), reach: 11 });
    return { tint: mix([0.35, 0.32, 0.32], [1, 1, 1], dark), show: clamp((DEATH - t) / 0.6), sink: -Math.min(1, t / 1.4) * size * 0.45, state: { act: t > 0.25 ? 'dormant' : 'spit' } };
  }
  if (faction === 'imperion') {
    // The light goes out first. Then it remembers its weight.
    const fall = clamp((t - 0.35) / 0.4) ** 2;
    if (t < 0.35) out.effects.push({ kind: 'glow', at: add(at, [0, size, 0]), size: size * 2 * (1 - t / 0.35), colour: ICE, power: 1.2 });
    if (t > 0.75) { const s = t - 0.75; sparks(add(at, [0, 1, 0]), [0, 0, 0], seed, s, [0.8, 0.9, 1], 22, out, 0.9); for (let i = 0; i < 7; i++) out.effects.push({ kind: 'smoke', at: add(at, [Math.cos(i * 0.9) * size * (0.4 + s), 0.4 + s, Math.sin(i * 0.9) * size * (0.4 + s)]), size: 0.9 + s * 1.3, colour: [0.24, 0.22, 0.21], age: s, seed: seed + i, power: 0.6 * clamp(1 - s) }); }
    return { tint: mix([0.45, 0.45, 0.48], [1, 1, 1], dark), show: clamp((DEATH - t) / 0.55), sink: -fall * size * 0.75, state: { glow: 0 } };
  }
  drawBlast(at, [1, 0.42, 0.1], size * 0.8, seed, t, out);
  if (t > 0.25) drawBlast(add(at, [wobble(seed, 1, 1) * 2, size * 0.7, wobble(seed, 2, 1) * 2]), [1, 0.35, 0.07], size * 0.55, seed + 3, t - 0.25, out);
  if (t > 0.5) for (let i = 0; i < 6; i++) out.effects.push({ kind: 'smoke', at: add(at, [wobble(seed, i, 1), 1 + i * 0.9 + (t - 0.5) * 3, wobble(seed, i, 2)]), size: 1 + i * 0.22, colour: [0.04, 0.036, 0.036], age: t, seed: seed + i * 9, power: 0.8 * clamp((DEATH - t) / 0.8), lit: [1, 0.3, 0.05, 0.25 * dark] });
  return { tint: mix([0.18, 0.16, 0.15], [1, 1, 1], dark), show: clamp((DEATH - t) / 0.5), sink: -clamp((t - 0.3) / 1) * size * 0.35, state: { glow: 0 } };
}

/** A column of cold light where a machine folds away or arrives. */
export function drawFold(at, size, t, out) {
  const p = Math.sin(clamp(t / 0.45) * Math.PI);
  out.effects.push({ kind: 'beam', at: add(at, [0, -0.5, 0]), to: add(at, [0, size * 3.2, 0]), size: 0.5 + size * 0.5 * p, colour: [0.16, 0.6, 0.9], age: t, seed: 3, power: 0.9 * p }, { kind: 'wave', at, size: size * 2, colour: ICE, lit: [size * (0.3 + t * 2), 0, 0, 0], power: 0.7 * p });
  out.lights.push({ at: add(at, [0, size * 0.8, 0]), colour: scale(ICE, 16 * p), reach: 14 });
}

/** A forecast coming true: strokes on the marked hex and around it. */
export function drawStorm(at, seed, t, out) {
  for (let i = 0; i < 7; i++) {
    const s = t - i * 0.09;
    if (s < 0 || s > 0.3) continue;
    const a = (i - 1) * Math.PI / 3, foot = i ? add(at, [Math.cos(a) * HEX * 0.85, 0, Math.sin(a) * HEX * 0.75]) : at, p = (1 - s / 0.3) * (0.6 + 0.4 * Math.sin(s * 90));
    out.effects.push({ kind: 'lightning', at: add(foot, [wobble(seed, i, 1) * 6, 30, 0]), to: foot, size: 2.4, colour: [0.25, 0.65, 1], age: t, seed: seed + i, power: 1.5 * p }, { kind: 'glow', at: foot, size: 5, colour: ICE, power: p });
    out.lights.push({ at: add(foot, [0, 1.5, 0]), colour: scale(ICE, 34 * p), reach: 16 });
  }
  if (t > 0.05) drawBlast(at, [0.3, 0.7, 1], 3.4, seed, t - 0.05, out);
}

export const drawDust = (at, seed, t, out) => { for (let i = 0; i < 3; i++) out.effects.push({ kind: 'smoke', at: add(at, [wobble(seed, i, 1) * 2.4, 0.25 + t * 0.7, wobble(seed, i, 2) * 2.4]), size: 0.5 + t * 1.3, colour: [0.15, 0.095, 0.075], age: t, seed: seed + i, power: 0.38 * clamp(1 - t / 0.8) }); };
export const drawArc = (a, b, seed, t, out) => { const p = clamp(1 - t / 0.35); out.effects.push({ kind: 'lightning', at: a, to: b, size: 1.6, colour: [0.25, 0.65, 1], age: t, seed, power: 1.6 * p }); out.lights.push({ at: b, colour: scale(ICE, 18 * p), reach: 11 }); };
export const drawFlare = (at, colour, size, t, out) => { const p = Math.exp(-t * 4); out.effects.push({ kind: 'glow', at, size: size * (1 + t), colour, power: p }); out.lights.push({ at, colour: scale(colour, 18 * p), reach: 12 }); };
