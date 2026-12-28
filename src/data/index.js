// All game content for step 1 of the first slice. Rules are explained in docs/COMBAT.md.

const terrain = {
  plain: { id: 'plain', char: '.', name: 'Open ground', move: 1, cover: 0 },
  rubble: { id: 'rubble', char: ':', name: 'Rubble', move: 1.5, cover: 1 },
};

// accuracy is the hit chance within half range; falloff is lost for each hex beyond that.
const weapons = {
  // Caldian
  laser: { id: 'laser', name: 'Arc laser', kind: 'energy', range: 14, accuracy: 90, falloff: 5, shots: 1, energy: 48, shield: 130, armor: 45, penetrating: 0 },
  autocannon: { id: 'autocannon', name: 'Autocannon', kind: 'kinetic', range: 10, accuracy: 88, falloff: 6, shots: 2, energy: 6, ammo: 24, shield: 0, armor: 62, penetrating: 8 },
  fluxlance: { id: 'fluxlance', name: 'Flux lance', kind: 'penetrating', range: 5, accuracy: 90, falloff: 4, shots: 2, energy: 36, shield: 0, armor: 0, penetrating: 58 },
  mortar: { id: 'mortar', name: 'Plasma mortar', kind: 'energy', range: 12, minRange: 3, accuracy: 78, falloff: 4, shots: 1, energy: 42, shield: 85, armor: 50, penetrating: 0, indirect: true, area: true },
  // The Hiveswarm
  jaws: { id: 'jaws', name: 'Jaws', kind: 'kinetic', bite: true, range: 1, accuracy: 95, falloff: 0, shots: 2, energy: 20, shield: 60, armor: 72, penetrating: 10 },
  acid: { id: 'acid', name: 'Acid', kind: 'energy', range: 7, accuracy: 88, falloff: 5, shots: 2, energy: 28, shield: 95, armor: 42, penetrating: 0 },
  spores: { id: 'spores', name: 'Spore thrower', kind: 'penetrating', range: 12, minRange: 3, accuracy: 76, falloff: 4, shots: 2, energy: 42, shield: 30, armor: 30, penetrating: 34, indirect: true, area: true },
  // Imperion
  beam: { id: 'beam', name: 'Cold beam', kind: 'energy', range: 15, accuracy: 92, falloff: 4, shots: 1, energy: 45, shield: 110, armor: 66, penetrating: 0, relay: true },
  needle: { id: 'needle', name: 'Needle', kind: 'penetrating', range: 11, accuracy: 90, falloff: 5, shots: 2, energy: 31, shield: 0, armor: 0, penetrating: 48, relay: true },
  forecast: { id: 'forecast', name: 'Forecast', kind: 'energy', range: 12, shots: 1, energy: 70, shield: 100, armor: 70, penetrating: 0, delayed: true },
};

// arcs: 6 is a shield with sides, 1 an undivided one, 0 none. prefer is the distance a bot likes to fight at.
const chassis = {
  courier: { id: 'courier', name: 'Courier', faction: 'caldian', cost: 55, reactor: 110, battery: 110, move: 11, turn: 4, climb: 5, crouch: 6, sensor: 14, structure: 300, arcs: 6, shield: 720, regen: 36, upkeep: 6, armor: { front: 12, rear: 6 }, prefer: 5 },
  drover: { id: 'drover', name: 'Drover', faction: 'caldian', cost: 85, reactor: 140, battery: 150, move: 17, turn: 6, climb: 7, crouch: 8, sensor: 12, structure: 371, arcs: 6, shield: 840, regen: 40, upkeep: 8, armor: { front: 17, rear: 8 }, prefer: 6 },
  overburden: { id: 'overburden', name: 'Overburden', faction: 'caldian', cost: 115, reactor: 170, battery: 190, move: 26, turn: 9, climb: 10, crouch: 10, sensor: 11, structure: 463, arcs: 6, shield: 990, regen: 45, upkeep: 10, armor: { front: 22, rear: 11 }, prefer: 7 },
  rasp: { id: 'rasp', name: 'Rasp', faction: 'hive', cost: 30, reactor: 88, battery: 0, move: 7, turn: 2, climb: 3, crouch: 5, sensor: 10, structure: 363, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 10, rear: 6 }, prefer: 1 },
  retch: { id: 'retch', name: 'Retch', faction: 'hive', cost: 55, reactor: 116, battery: 0, move: 11, turn: 3, climb: 5, crouch: 6, sensor: 11, structure: 730, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 15, rear: 9 }, prefer: 3 },
  knell: { id: 'knell', name: 'Knell', faction: 'hive', cost: 110, reactor: 165, battery: 0, move: 24, turn: 6, climb: 10, crouch: 10, sensor: 11, structure: 1600, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 20, rear: 12 }, prefer: 7, broods: true },
  cirrus: { id: 'cirrus', name: 'Cirrus', faction: 'imperion', cost: 70, reactor: 116, battery: 70, move: 9, turn: 2, climb: 0, crouch: 0, sensor: 16, structure: 380, arcs: 1, shield: 520, regen: 90, upkeep: 6, armor: { front: 8, rear: 8 }, prefer: 7 },
  virga: { id: 'virga', name: 'Virga', faction: 'imperion', cost: 110, reactor: 162, battery: 93, move: 15, turn: 3, climb: 0, crouch: 0, sensor: 13, structure: 539, arcs: 1, shield: 751, regen: 125, upkeep: 9, armor: { front: 12, rear: 12 }, prefer: 7 },
  anvilhead: { id: 'anvilhead', name: 'Anvilhead', faction: 'imperion', cost: 145, reactor: 198, battery: 127, move: 22, turn: 5, climb: 0, crouch: 0, sensor: 12, structure: 865, arcs: 1, shield: 1120, regen: 150, upkeep: 12, armor: { front: 16, rear: 16 }, prefer: 8 },
};

const loadouts = {
  courier_gun: { id: 'courier_gun', name: 'Courier (gun)', chassis: 'courier', weapons: ['laser', 'autocannon'] },
  courier_lance: { id: 'courier_lance', name: 'Courier (lance)', chassis: 'courier', weapons: ['laser', 'fluxlance'] },
  drover: { id: 'drover', name: 'Drover', chassis: 'drover', weapons: ['laser', 'autocannon', 'autocannon'] },
  overburden_line: { id: 'overburden_line', name: 'Overburden (line)', chassis: 'overburden', weapons: ['laser', 'laser', 'autocannon', 'autocannon'] },
  overburden_siege: { id: 'overburden_siege', name: 'Overburden (siege)', chassis: 'overburden', weapons: ['mortar', 'mortar', 'laser', 'autocannon'] },
  rasp: { id: 'rasp', name: 'Rasp', chassis: 'rasp', weapons: ['jaws'] },
  retch: { id: 'retch', name: 'Retch', chassis: 'retch', weapons: ['acid', 'jaws'] },
  knell: { id: 'knell', name: 'Knell', chassis: 'knell', weapons: ['spores', 'jaws'] },
  cirrus: { id: 'cirrus', name: 'Cirrus', chassis: 'cirrus', weapons: ['beam'] },
  virga: { id: 'virga', name: 'Virga', chassis: 'virga', weapons: ['beam', 'beam', 'needle'] },
  anvilhead: { id: 'anvilhead', name: 'Anvilhead', chassis: 'anvilhead', weapons: ['forecast', 'beam', 'needle', 'needle'] },
};

// Each squad costs 390 to 400.
const squads = {
  caldian_line: ['overburden_line', 'overburden_siege', 'drover', 'drover'],
  caldian_heavy: ['overburden_line', 'overburden_line', 'overburden_siege', 'courier_gun'],
  caldian_fast: ['drover', 'drover', 'courier_gun', 'courier_gun', 'courier_lance', 'courier_lance'],
  hive_swarm: ['retch', 'retch', 'retch', 'retch', 'rasp', 'rasp', 'rasp', 'rasp', 'rasp', 'rasp'],
  hive_brood: ['knell', 'retch', 'retch', 'retch', 'rasp', 'rasp', 'rasp', 'rasp'],
  hive_spores: ['knell', 'knell', 'retch', 'retch', 'rasp', 'rasp'],
  imperion_chain: ['virga', 'virga', 'virga', 'cirrus'],
  imperion_storm: ['anvilhead', 'virga', 'cirrus', 'cirrus'],
  imperion_heavy: ['anvilhead', 'anvilhead', 'virga'],
};

// Rows are offset: odd rows sit half a hex to the right. Each cell is a height digit; the second grid gives the terrain.
// Only the top half is written down. The bottom half is the same ground turned half a circle, so both sides get equal terms.
const turned = (half) => [...half, ...half.map((row) => [...row].reverse().join('')).reverse()];

const basin = {
  id: 'basin',
  name: 'Basin crossing',
  heights: turned([
    '1111112345654321111111',
    '1111123467986432111111',
    '1112234578987543211111',
    '1122333456776543212211',
    '1122222344554321123321',
    '1111112233332111123421',
    '1111111122211111112321',
    '1111122111110011111211',
    '1111122100000000001111',
  ]),
  terrain: turned([
    '......................',
    '...:..............:...',
    '..::.............::...',
    '.................:....',
    '....:.....:...........',
    '....::...........:....',
    '..........::..........',
    '.....:.........:......',
    '........::....::......',
  ]),
};

export const content = {
  terrain, weapons, chassis, loadouts, squads,
  maps: { basin },
  rules: {
    maxRounds: 30, drawMargin: 0.05, maxStep: 2,
    frameHeight: 2, crouchHeight: 1,
    sideShare: 1 / 3, backward: 1.5,
    heightBonus: 2, heightBonusMax: 10, coverPenalty: 20, crouchTarget: 15, crouchShooter: 20, reactionPenalty: 10, answerCost: 1,
    minHit: 5, maxHit: 95, armorFloor: 0.25, shieldWear: 0.25, nearMiss: 0.5, reactAt: 50, reactionsFrom: 2,
    // The seam in the middle of the map: hold it alone at the start of your turn for a point.
    seamRound: 4, seamRange: 2, seamWin: 8,
    // Caldian
    redline: true, redlineDebt: 0.5, lane: true, laneCost: 10,
    // The Hiveswarm
    mend: true, mendRate: 0.5, mendMax: 40, hide: true, hideShare: 0.6, dormant: true, dormantSeen: 2, lunge: true, lungeRange: 3, lungeSteps: 2,
    brood: true, broodCost: 150, broodRange: 4, broodChild: 'rasp', sideLimit: 10,
    // Imperion
    link: true, linkRange: 4, fold: true, foldRange: 5, foldCost: 60, relay: true, relayCost: 1.5, feedback: true, feedbackLoss: 60, eyeEases: 0.5, discharge: true, dischargeDamage: 34,
  },
};
