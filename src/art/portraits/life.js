// How the pilots move in their pictures. Each faction moves in its own way, and no two pilots of it in step. A scene can
// set its own numbers in `life`. All times are parts of the loop, 0 to 1, and an event at -1 never happens.
//   PH       where in its rounds it starts                 SWAY     how far the head turns, nods and tilts
//   BREATH   how far the chest or the flesh heaves         LUNGS    how many breaths in a loop
//   BLINK    when the eyes shut, twice                     GLANCE   when they look aside, how long, how far across and up
//   MOUTH    when its corners move, and how far            PEEK     when an eye opens, how long, and which: -1, 1 or 0 for both
//   TWITCH   how far legs, jaws and feelers jerk           SWEEP    light that passes behind the cracks
//   FIRE     flicker of lamps and embers                   KEYFIRE  flicker of the main light
//   FALTER   how far a bad lamp goes out                   AIR      colour of the haze that drifts by
//   MOTES    colour of the dust in the air                 PUFF     where steam rises from, and how much
const chance = (i, k) => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };

const LIFE = {
  // They breathe, blink, look aside, and something tugs at the mouth.
  caldian: (r) => {
    const glance = 0.34 + 0.22 * r(1), side = r(2) < 0.5 ? -1 : 1;
    return { SWAY: [0.030 + 0.025 * r(3), 0.014 + 0.012 * r(4), 0.012 + 0.014 * r(5)], BREATH: 0.013 + 0.007 * r(6), LUNGS: r(7) < 0.3 ? 2 : 1, BLINK: [0.10 + 0.16 * r(8), r(9) < 0.5 ? glance + 0.012 : 0.78 + 0.14 * r(10)],
      GLANCE: [glance, 0.13 + 0.10 * r(11), side * (0.034 + 0.022 * r(12)), 0.02 * (r(13) - 0.6)], MOUTH: [0.62 + 0.14 * r(14), 0.35 * (r(15) - 0.35)], FIRE: 0.16, KEYFIRE: 0.035, AIR: [0.020, 0.014, 0.009], MOTES: [0.16, 0.11, 0.06] };
  },
  // Everything heaves, and nothing keeps still for long.
  hive: (r) => ({ SWAY: [0.02, 0.02, 0.015], BREATH: 0.020 + 0.010 * r(1), LUNGS: r(2) < 0.4 ? 2 : 1, TWITCH: 0.030 + 0.015 * r(3), FIRE: 0.22, KEYFIRE: 0.02, AIR: [0.022, 0.010, 0.006] }),
  // Almost still.
  imperion: (r) => ({ SWAY: [0.045 * (r(1) - 0.5) + 0.03, 0.022, 0.030 * (r(2) - 0.5)], SWEEP: 0.7 + 0.5 * r(3), PEEK: [r(6) < 0.6 ? 0.40 + 0.25 * r(4) : -1, 0.22, r(5) < 0.5 ? -1 : 1], AIR: [0.007, 0.012, 0.016] }),
};
/** Gives each of a faction's pictures its own way to move. `first` keeps two lists of one faction apart. */
export const alive = (faction, pictures, first = 0) => Object.fromEntries(Object.entries(pictures).map(([id, picture], i) => {
  const r = (k) => chance(first + i + 1, k);
  return [id, { ...picture, life: { PH: r(0), ...LIFE[faction](r), ...picture.life } }];
}));
