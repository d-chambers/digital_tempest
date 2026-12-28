// Every number of the campaign. Words are in src/data/story.js; docs/CAMPAIGN.md explains the rules.

// Points are chassis cost points, the same as in single battles.
const ranks = [
  { merit: 0, points: 300, units: 4, tier: 1 },
  { merit: 5, points: 340, units: 5, tier: 1 },
  { merit: 11, points: 390, units: 5, tier: 2 },
  { merit: 18, points: 440, units: 6, tier: 2 },
  { merit: 26, points: 490, units: 6, tier: 3 },
  { merit: 35, points: 550, units: 7, tier: 3 },
  { merit: 45, points: 610, units: 7, tier: 4 },
  { merit: 56, points: 680, units: 8, tier: 4 },
];

// foe: 0 is the faction's first rival, 1 its second. strength: enemy points as a share of the player's limit.
const story = [
  { id: 'first_shift', act: 1, rank: 0, type: 'destroy', foe: 0, strength: 0.55, style: 'broken', size: 'small', months: 1 },
  { id: 'dead_letters', act: 1, rank: 0, type: 'recon', foe: 0, strength: 0.6, style: 'ridge', size: 'medium', months: 1 },
  { id: 'quota', act: 1, rank: 1, type: 'mine', foe: 1, strength: 0.6, style: 'basin', size: 'medium', months: 2 },
  { id: 'night_shift', act: 1, rank: 1, type: 'survive', foe: 0, strength: 0.65, style: 'crater', size: 'small', months: 1 },
  { id: 'silent_station', act: 2, rank: 2, type: 'seam', foe: 1, strength: 0.74, style: 'terraces', size: 'medium', months: 2 },
  { id: 'the_long_vein', act: 2, rank: 3, type: 'mine', foe: 0, strength: 0.74, style: 'ridge', size: 'large', months: 2 },
  { id: 'ossuary', act: 2, rank: 3, type: 'recon', foe: 1, strength: 0.74, style: 'broken', size: 'medium', months: 1 },
  { id: 'the_works', act: 2, rank: 4, type: 'base', foe: 1, strength: 0.69, style: 'terraces', size: 'medium', months: 3 },
  { id: 'the_long_dark', act: 3, rank: 5, type: 'survive', foe: 0, strength: 0.86, style: 'basin', size: 'medium', months: 2 },
  { id: 'bell_pit', act: 3, rank: 5, type: 'seam', foe: 1, strength: 0.81, style: 'crater', size: 'medium', months: 2 },
  { id: 'counting_house', act: 3, rank: 6, type: 'destroy', foe: 1, strength: 0.86, style: 'terraces', size: 'large', months: 2 },
  { id: 'the_heart', act: 3, rank: 7, type: 'base', foe: 0, strength: 0.81, style: 'crater', size: 'large', months: 3 },
];

export const campaign = {
  saveVersion: 1,
  ranks,
  story,

  // What each kind of player starts with, and how its economy differs. Prices are per chassis cost point.
  // foes: how strong enemies are, to even out how hard the campaigns are.
  factions: {
    caldian: {
      rivals: ['hive', 'imperion'], start: ['drover', 'drover', 'courier_gun', 'courier_lance'], again: ['drover', 'courier_gun', 'courier_lance'], credits: 900,
      foes: 1.05, price: 10, repair: 0.45, heal: 0, scrap: 1,
      // Cheap people who do not last. The claim of a dead one passes to the next hired.
      claims: true, hire: 0.8, wage: 7, span: [22, 34], skill: [38, 58], cap: [62, 84], learn: 1,
    },
    hive: {
      rivals: ['caldian', 'imperion'], moreUnits: 3, start: ['retch', 'retch', 'retch', 'rasp', 'rasp', 'rasp', 'rasp'], again: ['retch', 'retch', 'rasp', 'rasp', 'rasp'], credits: 700,
      foes: 1, price: 8, repair: 0.25,
      // Beasts close part of their wounds by themselves each month, and cannot be sold for what they cost.
      heal: 0.12, scrap: 0.4,
      // Mutations are not bought: a beast pays for them with what it has eaten (see growth).
      mutates: true,
      // Missions pay the swarm little. It lives on enemy wrecks: this much for each point one cost, eaten by a beast in battle or picked over afterwards.
      pay: 0.6, eats: { fresh: 3.5, scraps: 1.5 },
      hire: 0.7, wage: 5, span: [30, 46], skill: [40, 56], cap: [64, 80], learn: 1.1,
    },
    imperion: {
      rivals: ['caldian', 'hive'], start: ['virga', 'virga', 'cirrus'], again: ['virga', 'cirrus'], credits: 900,
      foes: 0.95, price: 10, repair: 0.55, heal: 0, scrap: 0.9,
      // Few, dear and long-lived. When one is lost, the others keep some of what it knew.
      hire: 1.8, wage: 11, span: [60, 90], skill: [48, 62], cap: [74, 94], learn: 0.8, inherit: 0.15,
    },
  },

  // Growth a mutating beast gains, and what a change costs it, by weapon or device price.
  growth: { survive: 2, kill: 3, perCost: 0.12, start: 2 },

  // How often a company that cannot go on is set up again with a small squad, and the money it gets. After that the campaign is lost.
  reprieves: 2, reprieveCredits: 300,

  roster: { units: 14, pilots: 18 },
  // The rank, from 0, that unlocks each machine. Its signature component comes with it.
  unlocks: {
    courier: 0, drover: 0, lampman: 1, breaker: 2, sexton: 3, overburden: 4, steeplejack: 5, foreman: 6,
    rasp: 0, retch: 0, tick: 1, hiss: 2, gnash: 3, knell: 4, hum: 5, dirge: 6,
    cirrus: 0, virga: 0, scud: 1, nimbus: 2, pileus: 3, stratus: 4, anvilhead: 5, arcus: 6,
  },
  // Other weapons and devices unlock by cost: one more tier for each step passed. Ranks give the tier.
  gearTiers: [16, 24, 29],

  pilots: {
    hirePrice: 120, trainPrice: 60, trainShare: 0.3,
    offers: 4, traitChance: 0.6,
    // Portraits there are for the ordinary pilots of each side.
    looks: 12,
    // Skill points shared out after a battle, per side survived, per kill and for winning.
    learn: { survive: 1.5, kill: 2, win: 1 },
    // Being nearly destroyed shakes a pilot; time off settles it back toward its own level.
    shaken: { below: 0.35, nerve: 6 }, rest: 2,
    // From this share of its span a pilot weakens each month.
    fadeFrom: 0.8, fade: 1,
    // Chance that a pilot is pulled out alive when its machine is lost, on a win and on a defeat.
    rescue: { won: 0.5, lost: 0.35 }, namedRescue: 0.15,
    unpaidNerve: 8,
  },

  // Words for these are in story.js under the same id.
  traits: {
    steady: { nerve: 12 },
    sharp: { gunnery: 10, span: 0.85 },
    nimble: { handling: 12 },
    devout: { nerve: 18, learn: 0.8 },
    quick_study: { learn: 1.5 },
    thrifty: { wage: 0.4 },
    haunted: { nerve: -14, gunnery: 12 },
    brittle: { span: 0.7, hire: 0.6 },
    lucky: { rescue: 0.35 },
    grudge: { killLearn: 2.5 },
    old_hand: { gunnery: 8, handling: 8, aged: 0.45 },
    picker: { pay: 0.06 },
    jumpy: { mods: [{ reactAt: 35 }, { gunnery: -4 }] },
    loner: { mods: [{ when: 'alone', gunnery: 10, handling: 10 }] },
    cornered: { mods: [{ when: 'hurt', gunnery: 14 }] },
  },

  // Eight pilots with names for each faction. Each joins when its story mission is won, once, and stays dead when it dies.
  // chassis is the machine it suits; any other of its faction will do. mods are applied in battle.
  named: [
    { id: 'orsolya', faction: 'caldian', after: 'first_shift', chassis: 'courier', skills: [60, 74, 56], cap: [78, 95, 74], span: 44, mods: [{ moveCost: -0.1 }] },
    { id: 'wick', faction: 'caldian', after: 'dead_letters', chassis: 'lampman', skills: [48, 66, 70], cap: [66, 84, 90], span: 58, mods: [{ sensor: 2 }, { when: 'alone', handling: 12 }] },
    { id: 'tolliver', faction: 'caldian', after: 'quota', chassis: 'drover', skills: [68, 58, 62], cap: [88, 78, 82], span: 48, mods: [{ energyCost: -0.08 }] },
    { id: 'mercy', faction: 'caldian', after: 'silent_station', chassis: 'sexton', skills: [54, 60, 80], cap: [70, 80, 96], span: 54, mods: [{ structure: 0.12 }] },
    { id: 'ram', faction: 'caldian', after: 'the_long_vein', chassis: 'breaker', skills: [66, 70, 58], cap: [84, 88, 72], span: 40, mods: [{ when: 'hurt', gunnery: 18 }, { when: 'hurt', moveCost: -0.15 }] },
    { id: 'ansgar', faction: 'caldian', after: 'ossuary', chassis: 'steeplejack', skills: [84, 48, 66], cap: [97, 64, 86], span: 50, mods: [{ when: 'crouched', gunnery: 20 }] },
    { id: 'dorcas', faction: 'caldian', after: 'the_works', chassis: 'overburden', skills: [74, 52, 76], cap: [90, 70, 92], span: 46, mods: [{ regen: 14 }] },
    { id: 'number_one', faction: 'caldian', after: 'bell_pit', chassis: 'foreman', skills: [80, 64, 88], cap: [92, 80, 97], span: 36, mods: [{ nerve: 10 }, { reactAt: 35 }] },

    { id: 'skitter', faction: 'hive', after: 'first_shift', chassis: 'rasp', skills: [58, 74, 50], cap: [78, 94, 72], span: 60, mods: [{ moveCost: -0.12 }] },
    { id: 'hush', faction: 'hive', after: 'dead_letters', chassis: 'tick', skills: [52, 80, 56], cap: [70, 96, 78], span: 70, mods: [{ sensor: 2 }, { when: 'alone', handling: 15 }] },
    { id: 'second_supper', faction: 'hive', after: 'quota', chassis: 'retch', skills: [68, 56, 60], cap: [86, 76, 80], span: 64, mods: [{ structure: 0.12 }] },
    { id: 'long_vowel', faction: 'hive', after: 'silent_station', chassis: 'hiss', skills: [78, 56, 58], cap: [94, 74, 76], span: 66, mods: [{ when: 'firstTurn', gunnery: 20 }, { energyCost: -0.06 }] },
    { id: 'grudge_beat', faction: 'hive', after: 'the_long_vein', chassis: 'gnash', skills: [70, 68, 64], cap: [90, 84, 84], span: 58, mods: [{ when: 'hurt', gunnery: 15 }, { when: 'hurt', moveCost: -0.2 }] },
    { id: 'mother_of_pearl', faction: 'hive', after: 'ossuary', chassis: 'knell', skills: [64, 50, 82], cap: [80, 66, 96], span: 90, mods: [{ energyCost: -0.1 }] },
    { id: 'lull', faction: 'hive', after: 'the_works', chassis: 'hum', skills: [54, 62, 84], cap: [70, 80, 97], span: 84, mods: [{ structure: 0.1 }, { when: 'linked', handling: 10 }] },
    { id: 'the_miners', faction: 'hive', after: 'bell_pit', chassis: 'dirge', skills: [82, 58, 78], cap: [95, 74, 94], span: 72, mods: [{ reactAt: 35 }, { gunnery: 6 }] },

    { id: 'light_airs', faction: 'imperion', after: 'first_shift', chassis: 'cirrus', skills: [66, 76, 60], cap: [84, 95, 80], span: 120, mods: [{ when: 'linked', energyCost: -0.1 }] },
    { id: 'sudden_squall', faction: 'imperion', after: 'dead_letters', chassis: 'scud', skills: [62, 86, 56], cap: [80, 98, 74], span: 110, mods: [{ moveCost: -0.15 }] },
    { id: 'chance_of_rain', faction: 'imperion', after: 'quota', chassis: 'virga', skills: [74, 64, 66], cap: [92, 82, 86], span: 120, mods: [{ energyCost: -0.08 }] },
    { id: 'pressure_drop', faction: 'imperion', after: 'silent_station', chassis: 'nimbus', skills: [72, 74, 70], cap: [88, 90, 88], span: 100, mods: [{ when: 'alone', gunnery: 12 }, { structure: 0.1 }] },
    { id: 'clear_skies', faction: 'imperion', after: 'the_long_vein', chassis: 'pileus', skills: [86, 56, 70], cap: [98, 74, 88], span: 130, mods: [{ sensor: 2 }, { when: 'linked', gunnery: 8 }] },
    { id: 'steady_drizzle', faction: 'imperion', after: 'ossuary', chassis: 'stratus', skills: [60, 62, 90], cap: [78, 80, 98], span: 140, mods: [{ regen: 25 }] },
    { id: 'red_sky', faction: 'imperion', after: 'the_works', chassis: 'anvilhead', skills: [84, 58, 78], cap: [97, 74, 92], span: 120, mods: [{ energyCost: -0.12 }] },
    { id: 'the_first_bulletin', faction: 'imperion', after: 'bell_pit', chassis: 'arcus', skills: [88, 68, 88], cap: [98, 84, 98], span: 160, mods: [{ when: 'linked', gunnery: 10 }, { when: 'linked', handling: 10 }] },
  ],

  // foes: how strong enemies are.
  difficulties: {
    easy: { name: 'Easy', foes: 0.88, text: 'For learning the game.' },
    normal: { name: 'Normal', foes: 1, text: 'A few machines and pilots will not come back.' },
    hard: { name: 'Hard', foes: 1.12, text: 'Expect to lose missions.' },
  },

  upkeep: { perPoint: 0.25 },
  rent: 25,
  // Of money left unspent when a mission is signed or a month waited out, everything above `allowance` per point of the rank's limit loses this share.
  idle: { allowance: 3.2, share: 0.5 },

  contracts: {
    offers: 4,
    // Contracts stay on the list for this many months.
    lasts: [2, 4],
    types: {
      destroy: { weight: 3, pay: 1 }, seam: { weight: 3, pay: 1 }, mine: { weight: 3, pay: 1.15 },
      survive: { weight: 2, pay: 1.1 }, recon: { weight: 2, pay: 0.9 }, base: { weight: 2, pay: 1.3 },
    },
    // One contract of the lowest risk is always on offer.
    risks: [
      { strength: 0.45, pay: 0.75, merit: 1 },
      { strength: 0.67, pay: 1.1, merit: 2 },
      { strength: 0.9, pay: 1.6, merit: 3 },
    ],
    months: [1, 2],
    pay: 2, // per point of the rank's limit
    storyPay: 2.5, storyMerit: 3,
    bounty: 1.2, // per point of enemy destroyed
    lostShare: 0.3, // of the pay when the goal is missed, for destroying every enemy; less for fewer
    // Chance that a destroyed machine is dragged home as a wreck, and what is left of it.
    wrecks: { won: 0.6, lost: 0.5, structure: 0.1 },
    // Low-risk enemies shrink with what the player can field, so that a beaten company can recover.
    mercy: 0.75, leastPoints: 60,
  },
  // Enemy pilots by rank, on every skill.
  foePilots: { from: 42, perRank: 3 },

  maps: { startColumns: 3, detour: 1.6, rubble: 0.12, oreFrom: 0.28, sitesFrom: 0.4 },
  sizes: { small: { columns: 18, rows: 14 }, medium: { columns: 22, rows: 18 }, large: { columns: 26, rows: 20 } },
  goals: {
    // In a base the enemy has `share` of its usual points. Buildings use up `counts` of their cost; the rest is guards, never less than `least`.
    mostFoes: 9,
    survive: { small: 9, medium: 11, large: 12 },
    // The ground holds `spread` times the ore that is asked for, shared out evenly over its hexes.
    // No turn brings up more than a share of it, one in `turns`, however many are digging.
    mine: { orePerPoint: 0.5, spread: 1.8, turns: 5, hexes: { small: 10, medium: 14, large: 18 } },
    recon: { small: 2, medium: 3, large: 4 },
    seam: { small: 4, medium: 5, large: 5 },
    // Where killing is not the goal, part of the enemy comes later: shares of its points at the start and in the round given.
    relief: {
      seam: { first: 0.75, later: 0.35, round: { small: 7, medium: 8, large: 8 } },
      mine: { first: 0.75, later: 0.35, round: { small: 6, medium: 6, large: 6 } },
      recon: { first: 0.75, later: 0.4, round: { small: 5, medium: 6, large: 7 } },
      survive: { first: 0.6, later: 0.55, round: { small: 5, medium: 6, large: 6 } },
    },
    base: { buildings: { small: 1, medium: 2, large: 3 }, share: 0.85, counts: 1, least: 0.2, weapons: { caldian: ['laser', 'autocannon'], hive: ['acid', 'quills'], imperion: ['beam', 'needle'] } },
  },
};
