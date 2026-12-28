// All game content for step 1 of the first slice. Rules are explained in docs/COMBAT.md.

const terrain = {
  plain: { id: 'plain', char: '.', name: 'Open ground', move: 1, cover: 0 },
  rubble: { id: 'rubble', char: ':', name: 'Rubble', move: 1.5, cover: 1 },
};

// accuracy is the hit chance within half range; falloff is lost for each hex beyond that.
const weapons = {
  // Caldian
  laser: { id: 'laser', faction: 'caldian', size: 2, cost: 22, name: 'Arc laser', kind: 'energy', range: 14, accuracy: 90, falloff: 5, shots: 1, energy: 48, shield: 130, armor: 45, penetrating: 0 },
  autocannon: { id: 'autocannon', faction: 'caldian', size: 1, cost: 10, name: 'Autocannon', kind: 'kinetic', range: 10, accuracy: 88, falloff: 6, shots: 2, energy: 6, ammo: 24, shield: 0, armor: 62, penetrating: 8 },
  fluxlance: { id: 'fluxlance', faction: 'caldian', size: 1, cost: 16, name: 'Flux lance', kind: 'penetrating', range: 5, accuracy: 90, falloff: 4, shots: 2, energy: 36, shield: 0, armor: 0, penetrating: 58 },
  mortar: { id: 'mortar', faction: 'caldian', size: 3, cost: 26, name: 'Plasma mortar', kind: 'energy', range: 12, minRange: 3, accuracy: 78, falloff: 4, shots: 1, energy: 42, shield: 85, armor: 50, penetrating: 0, indirect: true, area: true },
  longrifle: { id: 'longrifle', faction: 'caldian', size: 3, cost: 30, name: 'Long rifle', kind: 'kinetic', range: 18, accuracy: 94, falloff: 4, shots: 1, energy: 34, ammo: 12, shield: 45, armor: 150, penetrating: 16 },
  ram: { id: 'ram', faction: 'caldian', size: 3, cost: 24, name: 'Pile ram', kind: 'kinetic', bite: true, only: 'breaker', range: 1, accuracy: 96, falloff: 0, shots: 2, energy: 30, shield: 110, armor: 125, penetrating: 24 },
  // The Hiveswarm
  jaws: { id: 'jaws', faction: 'hive', size: 1, cost: 8, name: 'Jaws', kind: 'kinetic', bite: true, range: 1, accuracy: 95, falloff: 0, shots: 2, energy: 20, shield: 60, armor: 72, penetrating: 10 },
  acid: { id: 'acid', faction: 'hive', size: 1, cost: 14, name: 'Acid', kind: 'energy', range: 7, accuracy: 88, falloff: 5, shots: 2, energy: 28, shield: 95, armor: 42, penetrating: 0 },
  spores: { id: 'spores', faction: 'hive', size: 3, cost: 30, name: 'Spore thrower', kind: 'penetrating', range: 12, minRange: 3, accuracy: 76, falloff: 4, shots: 2, energy: 42, shield: 30, armor: 30, penetrating: 34, indirect: true, area: true },
  quills: { id: 'quills', faction: 'hive', size: 1, cost: 12, name: 'Quills', kind: 'kinetic', range: 9, accuracy: 88, falloff: 5, shots: 2, energy: 22, shield: 0, armor: 62, penetrating: 10 },
  maw: { id: 'maw', faction: 'hive', size: 3, cost: 24, name: 'Shearing maw', kind: 'kinetic', bite: true, range: 1, accuracy: 94, falloff: 0, shots: 2, energy: 34, shield: 95, armor: 120, penetrating: 20 },
  // Imperion
  beam: { id: 'beam', faction: 'imperion', size: 2, cost: 24, name: 'Cold beam', kind: 'energy', range: 15, accuracy: 92, falloff: 4, shots: 1, energy: 45, shield: 110, armor: 66, penetrating: 0, relay: true },
  needle: { id: 'needle', faction: 'imperion', size: 1, cost: 14, name: 'Needle', kind: 'penetrating', range: 11, accuracy: 90, falloff: 5, shots: 2, energy: 31, shield: 0, armor: 0, penetrating: 48, relay: true },
  forecast: { id: 'forecast', faction: 'imperion', size: 3, cost: 34, name: 'Forecast', kind: 'energy', range: 12, shots: 1, energy: 70, shield: 160, armor: 110, penetrating: 0, delayed: true },
  hail: { id: 'hail', faction: 'imperion', size: 1, cost: 14, name: 'Hail', kind: 'kinetic', range: 9, accuracy: 90, falloff: 5, shots: 2, energy: 20, shield: 0, armor: 64, penetrating: 6, relay: true },
  squall: { id: 'squall', faction: 'imperion', size: 2, cost: 24, name: 'Squall', kind: 'energy', range: 4, accuracy: 94, falloff: 3, shots: 2, energy: 40, shield: 120, armor: 82, penetrating: 0 },
};

// arcs: 6 is a shield with sides, 1 an undivided one, 0 none. prefer is the distance a bot likes to fight at.
const chassis = {
  // Caldian
  lampman: { id: 'lampman', name: 'Lampman', faction: 'caldian', cost: 45, reactor: 105, battery: 80, move: 9, turn: 3, climb: 4, crouch: 5, sensor: 17, structure: 441, shield: 982, regen: 55, upkeep: 6, arcs: 6, armor: { front: 9, rear: 5 }, prefer: 8, mounts: [1], slots: 3 },
  courier: { id: 'courier', name: 'Courier', faction: 'caldian', cost: 55, reactor: 110, battery: 110, move: 11, turn: 4, climb: 5, crouch: 6, sensor: 14, structure: 325, arcs: 6, shield: 804, regen: 40, upkeep: 6, armor: { front: 12, rear: 6 }, prefer: 5, mounts: [2, 1], slots: 2 },
  sexton: { id: 'sexton', name: 'Sexton', faction: 'caldian', cost: 80, reactor: 135, battery: 140, move: 15, turn: 5, climb: 6, crouch: 7, sensor: 12, structure: 430, shield: 934, regen: 47, upkeep: 8, arcs: 6, armor: { front: 14, rear: 8 }, prefer: 7, support: true, mounts: [2, 1], slots: 3 },
  drover: { id: 'drover', name: 'Drover', faction: 'caldian', cost: 85, reactor: 140, battery: 150, move: 17, turn: 6, climb: 7, crouch: 8, sensor: 12, structure: 382, arcs: 6, shield: 875, regen: 43, upkeep: 8, armor: { front: 17, rear: 8 }, prefer: 6, mounts: [2, 1, 1], slots: 2 },
  steeplejack: { id: 'steeplejack', name: 'Steeplejack', faction: 'caldian', cost: 90, reactor: 130, battery: 150, move: 20, turn: 6, climb: 4, crouch: 8, sensor: 14, structure: 545, shield: 1223, regen: 61, upkeep: 8, arcs: 6, armor: { front: 12, rear: 7 }, prefer: 12, mounts: [3, 1], slots: 2 },
  breaker: { id: 'breaker', name: 'Breaker', faction: 'caldian', cost: 95, reactor: 165, battery: 130, move: 16, turn: 5, climb: 8, crouch: 9, sensor: 10, structure: 384, shield: 710, regen: 32, upkeep: 8, arcs: 6, armor: { front: 30, rear: 8 }, prefer: 1, mounts: [3, 1, 1], slots: 2 },
  overburden: { id: 'overburden', name: 'Overburden', faction: 'caldian', cost: 115, reactor: 170, battery: 190, move: 26, turn: 9, climb: 10, crouch: 10, sensor: 11, structure: 485, arcs: 6, shield: 1039, regen: 47, upkeep: 10, armor: { front: 22, rear: 11 }, prefer: 7, mounts: [3, 3, 2, 1], slots: 3 },
  foreman: { id: 'foreman', name: 'Foreman', faction: 'caldian', cost: 170, reactor: 225, battery: 260, move: 34, turn: 12, climb: 13, crouch: 14, sensor: 12, structure: 830, shield: 1601, regen: 69, upkeep: 13, arcs: 6, armor: { front: 28, rear: 16 }, prefer: 7, calls: true, mounts: [3, 3, 2, 2, 1], slots: 4 },
  // Hiveswarm
  tick: { id: 'tick', name: 'Tick', faction: 'hive', cost: 25, reactor: 80, move: 5, turn: 1, climb: 2, crouch: 4, sensor: 15, structure: 309, battery: 0, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 6, rear: 4 }, prefer: 5, mounts: [1], slots: 2 },
  rasp: { id: 'rasp', name: 'Rasp', faction: 'hive', cost: 30, reactor: 88, battery: 0, move: 7, turn: 2, climb: 3, crouch: 5, sensor: 10, structure: 476, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 10, rear: 6 }, prefer: 1, mounts: [1], slots: 1 },
  hiss: { id: 'hiss', name: 'Hiss', faction: 'hive', cost: 50, reactor: 112, move: 12, turn: 3, climb: 5, crouch: 6, sensor: 12, structure: 520, battery: 0, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 11, rear: 7 }, prefer: 8, mounts: [1, 1], slots: 2 },
  retch: { id: 'retch', name: 'Retch', faction: 'hive', cost: 55, reactor: 116, battery: 0, move: 11, turn: 3, climb: 5, crouch: 6, sensor: 11, structure: 688, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 15, rear: 9 }, prefer: 3, mounts: [1, 1], slots: 2 },
  hum: { id: 'hum', name: 'Hum', faction: 'hive', cost: 60, reactor: 110, move: 12, turn: 3, climb: 5, crouch: 6, sensor: 11, structure: 1081, battery: 0, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 12, rear: 10 }, prefer: 5, support: true, mounts: [1], slots: 3 },
  gnash: { id: 'gnash', name: 'Gnash', faction: 'hive', cost: 85, reactor: 140, move: 13, turn: 4, climb: 6, crouch: 8, sensor: 10, structure: 780, battery: 0, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 24, rear: 10 }, prefer: 1, mounts: [3, 1], slots: 2 },
  knell: { id: 'knell', name: 'Knell', faction: 'hive', cost: 110, reactor: 165, battery: 0, move: 24, turn: 6, climb: 10, crouch: 10, sensor: 11, structure: 1475, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 20, rear: 12 }, prefer: 7, broods: true, mounts: [3, 1], slots: 3 },
  dirge: { id: 'dirge', name: 'Dirge', faction: 'hive', cost: 165, reactor: 225, move: 30, turn: 9, climb: 12, crouch: 14, sensor: 11, structure: 1715, battery: 0, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 28, rear: 18 }, prefer: 3, mounts: [3, 3, 1, 1], slots: 4 },
  // Imperion
  scud: { id: 'scud', name: 'Scud', faction: 'imperion', cost: 55, reactor: 100, battery: 75, move: 7, turn: 1, sensor: 18, structure: 357, shield: 538, regen: 102, upkeep: 5, climb: 0, crouch: 0, arcs: 1, armor: { front: 6, rear: 6 }, prefer: 7, mounts: [1], slots: 2 },
  cirrus: { id: 'cirrus', name: 'Cirrus', faction: 'imperion', cost: 70, reactor: 116, battery: 70, move: 9, turn: 2, climb: 0, crouch: 0, sensor: 16, structure: 412, arcs: 1, shield: 564, regen: 97, upkeep: 6, armor: { front: 8, rear: 8 }, prefer: 7, swaps: true, mounts: [2], slots: 2 },
  pileus: { id: 'pileus', name: 'Pileus', faction: 'imperion', cost: 95, reactor: 140, battery: 95, move: 16, turn: 4, sensor: 12, structure: 475, shield: 645, regen: 109, upkeep: 8, climb: 0, crouch: 0, arcs: 1, armor: { front: 9, rear: 9 }, prefer: 12, mounts: [2, 2], slots: 2 },
  virga: { id: 'virga', name: 'Virga', faction: 'imperion', cost: 110, reactor: 162, battery: 93, move: 15, turn: 3, climb: 0, crouch: 0, sensor: 13, structure: 452, arcs: 1, shield: 629, regen: 105, upkeep: 9, armor: { front: 12, rear: 12 }, prefer: 7, mounts: [2, 2, 1], slots: 2 },
  stratus: { id: 'stratus', name: 'Stratus', faction: 'imperion', cost: 95, reactor: 145, battery: 130, move: 15, turn: 4, sensor: 12, structure: 332, shield: 554, regen: 82, upkeep: 9, climb: 0, crouch: 0, arcs: 1, armor: { front: 12, rear: 12 }, prefer: 8, support: true, mounts: [2, 1], slots: 3 },
  nimbus: { id: 'nimbus', name: 'Nimbus', faction: 'imperion', cost: 115, reactor: 170, battery: 85, move: 13, turn: 3, sensor: 11, structure: 438, shield: 691, regen: 98, upkeep: 10, climb: 0, crouch: 0, arcs: 1, armor: { front: 18, rear: 18 }, prefer: 2, mounts: [2, 2], slots: 2 },
  anvilhead: { id: 'anvilhead', name: 'Anvilhead', faction: 'imperion', cost: 145, reactor: 198, battery: 127, move: 22, turn: 5, climb: 0, crouch: 0, sensor: 12, structure: 1015, arcs: 1, shield: 1314, regen: 178, upkeep: 12, armor: { front: 16, rear: 16 }, prefer: 8, mounts: [3, 2, 1, 1], slots: 3 },
  arcus: { id: 'arcus', name: 'Arcus', faction: 'imperion', cost: 190, reactor: 250, battery: 165, move: 26, turn: 6, sensor: 13, structure: 1038, shield: 1365, regen: 177, upkeep: 15, climb: 0, crouch: 0, arcs: 1, armor: { front: 20, rear: 20 }, prefer: 8, mounts: [3, 2, 2, 1, 1], slots: 4 },
  // Buildings, for missions. They never move.
  works: { id: 'works', name: 'Furnace works', faction: 'caldian', cost: 80, reactor: 120, battery: 120, move: 99, turn: 5, climb: 0, crouch: 0, sensor: 12, structure: 660, arcs: 6, shield: 660, regen: 60, upkeep: 0, armor: { front: 24, rear: 24 }, prefer: 9, building: true, mounts: [2, 1], slots: 0 },
  cairn: { id: 'cairn', name: 'Ore cairn', faction: 'hive', cost: 80, reactor: 120, battery: 0, move: 99, turn: 5, climb: 0, crouch: 0, sensor: 12, structure: 1320, arcs: 0, shield: 0, regen: 0, upkeep: 0, armor: { front: 24, rear: 24 }, prefer: 9, building: true, mounts: [2, 1], slots: 0 },
  archive: { id: 'archive', name: 'Archive', faction: 'imperion', cost: 80, reactor: 120, battery: 120, move: 99, turn: 5, climb: 0, crouch: 0, sensor: 12, structure: 660, arcs: 1, shield: 660, regen: 60, upkeep: 0, armor: { front: 24, rear: 24 }, prefer: 9, building: true, mounts: [2, 1], slots: 0 },
};

// add and times change a unit's numbers, set replaces them. `only` parts fit a single chassis, their signature.
const devices = {
  // Caldian
  plating: { id: 'plating', name: 'Votive plate', faction: 'caldian', cost: 14, times: { structure: 1.18, armor: 1.15, moveCost: 1.06 }, text: 'Hull +18% and armour +15%, but walking costs 6% more power.' },
  furnace: { id: 'furnace', name: 'Second furnace', faction: 'caldian', cost: 16, times: { reactor: 1.12 }, text: 'Reactor +12%.' },
  capacitor: { id: 'capacitor', name: 'Coffer cells', faction: 'caldian', cost: 10, times: { battery: 1.4 }, text: 'Battery +40%.' },
  shieldcoil: { id: 'shieldcoil', name: 'Shield coil', faction: 'caldian', cost: 14, times: { shield: 1.12, regen: 1.3 }, text: 'Shield +12%, and it recovers 30% faster.' },
  auspice: { id: 'auspice', name: 'Range clerk', faction: 'caldian', cost: 14, add: { aim: 6 }, text: 'Shots are 6% more likely to hit.' },
  censer: { id: 'censer', name: 'Smoke censer', faction: 'caldian', cost: 14, add: { evade: 7 }, text: 'Enemy shots are 7% less likely to hit it.' },
  extractor: { id: 'extractor', name: 'Ore extractor', faction: 'caldian', cost: 8, add: { extract: 15 }, text: 'Gathers 25 ore a turn from an ore hex, not 10.' },
  overrun: { id: 'overrun', name: 'Overrun coil', faction: 'caldian', cost: 10, only: 'courier', times: { moveCost: 0.8 }, text: 'Walking uses 20% less power.' },
  votivelamp: { id: 'votivelamp', name: 'Votive lamp', faction: 'caldian', cost: 10, only: 'lampman', add: { sensor: 2 }, set: { lamp: 7 }, text: 'Sensor range +2. Detects dormant beasts and hidden units up to 7 hexes away.' },
  ledger: { id: 'ledger', name: 'Second ledger', faction: 'caldian', cost: 10, only: 'drover', set: { redlineAgain: true }, text: 'Lets you redline on consecutive turns.' },
  lastrites: { id: 'lastrites', name: 'Last rites', faction: 'caldian', cost: 14, only: 'sexton', set: { patch: 26 }, text: 'Repairs 26 hull each turn for allies within 2 hexes.' },
  buttress: { id: 'buttress', name: 'Buttress', faction: 'caldian', cost: 10, only: 'breaker', add: { evade: 5 }, times: { moveCost: 0.88 }, text: 'Enemy shots are 5% less likely to hit it, and walking uses 12% less power.' },
  plumbline: { id: 'plumbline', name: 'Plumb line', faction: 'caldian', cost: 14, only: 'steeplejack', set: { plumb: true }, text: 'Range doesn’t reduce accuracy unless you’ve walked this turn.' },
  tithe: { id: 'tithe', name: 'Tithe battery', faction: 'caldian', cost: 14, only: 'overburden', times: { battery: 1.7 }, text: 'Battery +70%.' },
  musterbell: { id: 'musterbell', name: 'Muster bell', faction: 'caldian', cost: 16, only: 'foreman', set: { muster: 15 }, text: 'Allies within 2 hexes are 15% more likely to hit when they react.' },
  // Hiveswarm
  crust: { id: 'crust', name: 'Thick crust', faction: 'hive', cost: 14, times: { structure: 1.12, armor: 1.2, moveCost: 1.06 }, text: 'Body +12% and hide +20%, but walking costs 6% more power.' },
  gland: { id: 'gland', name: 'Second heart', faction: 'hive', cost: 16, times: { reactor: 1.12 }, text: 'Power +12% each turn.' },
  tremor: { id: 'tremor', name: 'Tremor sense', faction: 'hive', cost: 10, add: { aim: 6, sensor: 2 }, text: 'Attacks are 6% more likely to hit. Sensor range +2.' },
  slick: { id: 'slick', name: 'Slick hide', faction: 'hive', cost: 14, add: { evade: 7 }, text: 'Enemy shots are 7% less likely to hit it.' },
  tendons: { id: 'tendons', name: 'Long tendons', faction: 'hive', cost: 12, times: { moveCost: 0.88 }, text: 'Walking uses 12% less power.' },
  radula: { id: 'radula', name: 'Radula', faction: 'hive', cost: 8, add: { extract: 15 }, text: 'Gathers 25 ore a turn from an ore hex, not 10.' },
  pallor: { id: 'pallor', name: 'Pallor', faction: 'hive', cost: 10, only: 'tick', add: { evade: 10 }, set: { seenAt: 6 }, text: 'Enemy shots are 10% less likely to hit it. Most enemies can’t detect it beyond 6 hexes.' },
  hunger: { id: 'hunger', name: 'Hunger', faction: 'hive', cost: 8, only: 'rasp', set: { leech: 0.5 }, text: 'Each bite heals the beast for half the body damage it deals.' },
  longthroat: { id: 'longthroat', name: 'Long throat', faction: 'hive', cost: 10, only: 'hiss', set: { reach: 3 }, text: 'Its spit reaches 3 hexes farther.' },
  secondstomach: { id: 'secondstomach', name: 'Second stomach', faction: 'hive', cost: 10, only: 'retch', set: { splash: 0.4 }, text: 'When its spit hits, it also damages one enemy beside the target.' },
  lullaby: { id: 'lullaby', name: 'Lullaby', faction: 'hive', cost: 14, only: 'hum', set: { lullaby: 0.6 }, text: 'Allied beasts within 2 hexes heal 60% more from spare power.' },
  oldscars: { id: 'oldscars', name: 'Old scars', faction: 'hive', cost: 14, only: 'gnash', set: { hideShare: 0.4 }, text: 'Once its hide has hardened, it blocks 60% of that kind of damage instead of 40%.' },
  deepwomb: { id: 'deepwomb', name: 'Deep womb', faction: 'hive', cost: 14, only: 'knell', set: { broodCost: 0.75 }, text: 'Giving birth takes 25% less power.' },
  chorus: { id: 'chorus', name: 'Chorus', faction: 'hive', cost: 16, only: 'dirge', set: { hides: 2 }, text: 'Its hide can resist two types of damage at once.' },
  // Imperion
  glaze: { id: 'glaze', name: 'Grave glaze', faction: 'imperion', cost: 14, times: { structure: 1.2, armor: 1.15 }, text: 'Hull +20% and armour +15%.' },
  dynamo: { id: 'dynamo', name: 'Cold dynamo', faction: 'imperion', cost: 16, times: { reactor: 1.12 }, text: 'Reactor +12%.' },
  reservoir: { id: 'reservoir', name: 'Reservoir', faction: 'imperion', cost: 12, times: { battery: 1.5 }, text: 'Battery +50%, and linked machines can use it too.' },
  iris: { id: 'iris', name: 'Second iris', faction: 'imperion', cost: 14, times: { shield: 1.12, regen: 1.15 }, text: 'Eye +12%, and it recharges 15% faster.' },
  almanack: { id: 'almanack', name: 'Prior record', faction: 'imperion', cost: 14, add: { aim: 6 }, text: 'Shots are 6% more likely to hit.' },
  haze: { id: 'haze', name: 'Haze', faction: 'imperion', cost: 14, add: { evade: 7 }, text: 'Enemy shots are 7% less likely to hit it.' },
  sampler: { id: 'sampler', name: 'Core sampler', faction: 'imperion', cost: 8, add: { extract: 15 }, text: 'Gathers 25 ore a turn from an ore hex, not 10.' },
  slipstream: { id: 'slipstream', name: 'Slipstream', faction: 'imperion', cost: 10, only: 'scud', set: { foldCost: 0.4 }, text: 'Folding uses 60% less battery power.' },
  longthread: { id: 'longthread', name: 'Long thread', faction: 'imperion', cost: 10, only: 'cirrus', set: { thread: 3 }, text: 'Links reach 3 hexes farther.' },
  clearair: { id: 'clearair', name: 'Clear air', faction: 'imperion', cost: 14, only: 'pileus', set: { relayCost: 1 }, text: 'Relayed shots cost no extra power.' },
  rainshadow: { id: 'rainshadow', name: 'Rainshadow', faction: 'imperion', cost: 10, only: 'virga', set: { sheltered: true }, text: 'Keeps its shield strength when a linked machine loses its Eye.' },
  overcast: { id: 'overcast', name: 'Overcast', faction: 'imperion', cost: 14, only: 'stratus', set: { overcast: 70 }, text: 'Gives the Eyes of allies within 2 hexes 70 back each turn, unless they folded.' },
  static: { id: 'static', name: 'Static', faction: 'imperion', cost: 12, only: 'nimbus', set: { static: true }, text: 'When bitten with its Eye up, it shocks every adjacent enemy.' },
  farsight: { id: 'farsight', name: 'Farsight', faction: 'imperion', cost: 14, only: 'anvilhead', set: { reach: 4 }, text: 'Its weapons and storms reach 4 hexes farther.' },
  secondsight: { id: 'secondsight', name: 'Second sight', faction: 'imperion', cost: 16, only: 'arcus', set: { storms: 2 }, text: 'Can forecast two storms per turn.' },
};

const loadouts = {
  courier_gun: { id: 'courier_gun', name: 'Courier (gun)', chassis: 'courier', weapons: ['laser', 'autocannon'], devices: ['overrun'] },
  courier_lance: { id: 'courier_lance', name: 'Courier (lance)', chassis: 'courier', weapons: ['laser', 'fluxlance'], devices: ['overrun'] },
  drover: { id: 'drover', name: 'Drover', chassis: 'drover', weapons: ['laser', 'autocannon', 'autocannon'], devices: ['ledger'] },
  overburden_line: { id: 'overburden_line', name: 'Overburden (line)', chassis: 'overburden', weapons: ['laser', 'laser', 'autocannon', 'autocannon'], devices: ['tithe'] },
  overburden_siege: { id: 'overburden_siege', name: 'Overburden (siege)', chassis: 'overburden', weapons: ['mortar', 'mortar', 'laser', 'autocannon'], devices: ['tithe'] },
  rasp: { id: 'rasp', name: 'Rasp', chassis: 'rasp', weapons: ['jaws'], devices: ['hunger'] },
  retch: { id: 'retch', name: 'Retch', chassis: 'retch', weapons: ['acid', 'jaws'], devices: ['secondstomach'] },
  knell: { id: 'knell', name: 'Knell', chassis: 'knell', weapons: ['spores', 'jaws'], devices: ['deepwomb'] },
  cirrus: { id: 'cirrus', name: 'Cirrus', chassis: 'cirrus', weapons: ['beam'], devices: ['longthread'] },
  virga: { id: 'virga', name: 'Virga', chassis: 'virga', weapons: ['beam', 'beam', 'needle'], devices: ['rainshadow'] },
  anvilhead: { id: 'anvilhead', name: 'Anvilhead', chassis: 'anvilhead', weapons: ['forecast', 'beam', 'needle', 'needle'], devices: ['farsight'] },
  lampman: { id: 'lampman', name: 'Lampman', chassis: 'lampman', weapons: ['autocannon'], devices: ['votivelamp'] },
  sexton: { id: 'sexton', name: 'Sexton', chassis: 'sexton', weapons: ['laser', 'autocannon'], devices: ['lastrites'] },
  steeplejack: { id: 'steeplejack', name: 'Steeplejack', chassis: 'steeplejack', weapons: ['longrifle', 'autocannon'], devices: ['plumbline'] },
  breaker: { id: 'breaker', name: 'Breaker', chassis: 'breaker', weapons: ['ram', 'fluxlance', 'autocannon'], devices: ['buttress'] },
  foreman: { id: 'foreman', name: 'Foreman', chassis: 'foreman', weapons: ['mortar', 'laser', 'laser', 'autocannon', 'autocannon'], devices: ['musterbell'] },
  tick: { id: 'tick', name: 'Tick', chassis: 'tick', weapons: ['quills'], devices: ['pallor'] },
  hiss: { id: 'hiss', name: 'Hiss', chassis: 'hiss', weapons: ['quills', 'acid'], devices: ['longthroat'] },
  hum: { id: 'hum', name: 'Hum', chassis: 'hum', weapons: ['acid'], devices: ['lullaby'] },
  gnash: { id: 'gnash', name: 'Gnash', chassis: 'gnash', weapons: ['maw', 'quills'], devices: ['oldscars'] },
  dirge: { id: 'dirge', name: 'Dirge', chassis: 'dirge', weapons: ['maw', 'spores', 'acid', 'quills'], devices: ['chorus'] },
  scud: { id: 'scud', name: 'Scud', chassis: 'scud', weapons: ['needle'], devices: ['slipstream'] },
  pileus: { id: 'pileus', name: 'Pileus', chassis: 'pileus', weapons: ['beam', 'beam'], devices: ['clearair'] },
  stratus: { id: 'stratus', name: 'Stratus', chassis: 'stratus', weapons: ['beam', 'hail'], devices: ['overcast'] },
  nimbus: { id: 'nimbus', name: 'Nimbus', chassis: 'nimbus', weapons: ['squall', 'squall'], devices: ['static'] },
  arcus: { id: 'arcus', name: 'Arcus', chassis: 'arcus', weapons: ['forecast', 'beam', 'squall', 'needle', 'hail'], devices: ['secondsight'] },
};

// Each squad costs 390 to 410.
const squads = {
  caldian_line: ['overburden_line', 'overburden_siege', 'drover', 'drover'],
  caldian_heavy: ['overburden_line', 'overburden_line', 'overburden_siege', 'courier_gun'],
  caldian_fast: ['drover', 'drover', 'courier_gun', 'courier_gun', 'courier_lance', 'courier_lance'],
  caldian_siege: ['foreman', 'steeplejack', 'sexton', 'courier_gun'],
  caldian_assault: ['breaker', 'breaker', 'sexton', 'drover', 'lampman'],
  hive_swarm: ['retch', 'retch', 'retch', 'retch', 'rasp', 'rasp', 'rasp', 'rasp', 'rasp', 'rasp'],
  hive_brood: ['knell', 'retch', 'retch', 'retch', 'rasp', 'rasp', 'rasp', 'rasp'],
  hive_spores: ['knell', 'knell', 'retch', 'retch', 'rasp', 'rasp'],
  hive_choir: ['dirge', 'gnash', 'hum', 'hiss', 'rasp'],
  hive_ambush: ['gnash', 'gnash', 'hiss', 'hiss', 'hiss', 'rasp', 'rasp', 'tick'],
  imperion_chain: ['virga', 'virga', 'virga', 'cirrus'],
  imperion_storm: ['anvilhead', 'virga', 'cirrus', 'cirrus'],
  imperion_heavy: ['anvilhead', 'anvilhead', 'virga'],
  imperion_front: ['arcus', 'nimbus', 'pileus'],
  imperion_shroud: ['nimbus', 'nimbus', 'stratus', 'cirrus'],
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
  terrain, weapons, chassis, devices, loadouts, squads,
  maps: { basin },
  rules: {
    maxRounds: 30, drawMargin: 0.05, maxStep: 2,
    frameHeight: 2, crouchHeight: 1,
    sideShare: 1 / 3, backward: 1.5,
    heightBonus: 2, heightBonusMax: 10, coverPenalty: 20, crouchTarget: 15, crouchShooter: 20, reactionPenalty: 10, answerCost: 1,
    minHit: 5, maxHit: 95, armorFloor: 0.25, shieldWear: 0.25, nearMiss: 0.5, reactAt: 50, reactionsFrom: 2,
    helpRange: 2, aloneRange: 3, oreByHand: 10,
    // What one point of a pilot's skill above 50 is worth.
    pilotAim: 0.2, pilotEvade: 0.12, pilotMove: 0.003, pilotFear: 0.15,
    // The seam in the middle of the map: hold it alone at the start of your turn for a point.
    seamRound: 4, seamRange: 2, seamWin: 8,
    // Caldian
    redline: true, redlineDebt: 0.5, redlineForce: 1.35, lane: true, laneCost: 10, laneForce: 1.35, call: true, callRange: 3,
    // The Hiveswarm
    mend: true, mendRate: 0.5, mendMax: 40, hide: true, hideShare: 0.6, dormant: true, dormantSeen: 2, ambush: 1.5, sleepMends: 2, lungeBites: true, lunge: true, lungeRange: 3, lungeSteps: 2,
    brood: true, broodCost: 150, broodRange: 4, broodChild: 'rasp', sideLimit: 10,
    // What a wreck mends, for each point the machine cost.
    eat: true, eatMends: 1,
    // Imperion
    link: true, linkRange: 4, fold: true, foldRange: 5, foldCost: 45, relay: true, relayCost: 1.25, swap: true, swapCost: 30, feedback: true, feedbackLoss: 40, stormDrag: 3, concert: 0.15, concertMax: 3, eyeEases: 0.5, discharge: true, dischargeDamage: 80,
  },
};
