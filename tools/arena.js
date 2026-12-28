// Random squads on random ground: node tools/arena.js [battles] [budget]
// Shows how the factions do, and which machines win more or less than they cost. SEED and tools/tweak.js settings apply.
// FACTION=hive plays only battles between that faction and the others. VERSUS=judge,spender plays each faction against itself,
// with the two sides treating power differently.
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { MAP_STYLES, generateMap } from '../src/campaign/mapgen.js';
import { chance, createRng, randomInt } from '../src/core/rng.js';
import { content } from '../src/data/index.js';
import { campaign } from '../src/data/campaign.js';
import { HABITS, playTurn } from '../src/sim/ai.js';
import { createBattle } from '../src/sim/battle.js';
import './tweak.js';

const FACTIONS = ['caldian', 'hive', 'imperion'];
const VERSUS = process.env.VERSUS?.split(',');
const PAIRS = [[0, 1], [0, 2], [1, 2], [0, 0], [1, 1], [2, 2]]
  .filter(([a, b]) => !VERSUS || a === b)
  .filter(([a, b]) => !process.env.FACTION || (a !== b && [a, b].includes(FACTIONS.indexOf(process.env.FACTION))));
const costOf = (loadout) => content.chassis[content.loadouts[loadout].chassis].cost;
const fits = Object.fromEntries(FACTIONS.map((faction) => [faction, Object.keys(content.loadouts).filter((id) => content.chassis[content.loadouts[id].chassis].faction === faction)]));

/** A squad whose cost is within 4% of the budget. */
function randomSquad(rng, faction, budget) {
  for (;;) {
    const squad = [];
    let left = budget * 1.02;
    // Fewer kinds than units, so that squads differ from one another.
    const kinds = Array.from({ length: randomInt(rng, 2, 5) }, () => fits[faction][randomInt(rng, 0, fits[faction].length - 1)]);
    while (squad.length < content.rules.sideLimit) {
      const open = kinds.filter((id) => costOf(id) <= left);
      if (!open.length) break;
      squad.push(open[randomInt(rng, 0, open.length - 1)]);
      left -= costOf(squad.at(-1));
    }
    if (left < budget * 0.06) return squad;
  }
}

function play(index, budget, base) {
  // Two battles in a row share squads and ground, with the first turn swapped.
  const rng = createRng(base + (index >> 1));
  const pair = PAIRS[(index >> 1) % PAIRS.length].map((i) => FACTIONS[i]);
  if (chance(rng, 50)) pair.reverse();
  const squads = pair.map((faction) => randomSquad(rng, faction, budget));
  const map = generateMap(content, { seed: randomInt(rng, 1, 1e6), ...campaign.sizes.medium, style: MAP_STYLES[randomInt(rng, 0, MAP_STYLES.length - 1)] }, campaign.maps);
  const first = index % 2;
  const battle = createBattle(content, { map, squads, seed: base + index, first });
  let shots = 0;
  let answers = 0;
  while (battle.winner === null) {
    playTurn(content, battle, HABITS[VERSUS ? VERSUS[(battle.active + (index >> 1)) % 2] : 'judge']);
    for (const event of battle.events) if (event.type === 'shot') { shots += 1; answers += event.reaction ? 1 : 0; }
    battle.events.length = 0;
  }
  return { pair, squads, first, swapped: (index >> 1) % 2, winner: battle.winner, round: battle.round, shots, answers, seam: Math.max(...battle.score) >= content.rules.seamWin };
}

/** Solves for the worth of each column by least squares; `ridge` keeps rare machines from extreme answers. */
function regress(rows, results, ridge) {
  const n = rows[0].length;
  const matrix = Array.from({ length: n }, (_, i) => Array.from({ length: 2 * n }, (__, j) => (j < n ? rows.reduce((total, row) => total + row[i] * row[j], i === j ? ridge : 0) : Number(j - n === i))));
  for (let i = 0; i < n; i++) {
    const pivot = matrix[i][i];
    for (let j = 0; j < 2 * n; j++) matrix[i][j] /= pivot;
    for (let k = 0; k < n; k++) {
      const by = matrix[k][i];
      if (k !== i && by) for (let j = 0; j < 2 * n; j++) matrix[k][j] -= by * matrix[i][j];
    }
  }
  const right = rows[0].map((_, i) => rows.reduce((total, row, k) => total + row[i] * results[k], 0));
  return matrix.map((row) => ({ value: right.reduce((total, x, j) => total + x * row[n + j], 0), error: Math.sqrt(row[n + matrix.indexOf(row)]) }));
}

function report(games, budget) {
  const percent = (won, all) => `${Math.round(100 * won / (all || 1))}%`;
  const decided = games.filter((game) => game.winner !== 'draw');
  const pairs = {};
  for (const { pair, winner } of decided) {
    if (pair[0] === pair[1]) continue;
    const [a, b] = [...pair].sort();
    const row = pairs[`${a} v ${b}`] ??= [0, 0];
    row[0] += pair[winner] === a ? 1 : 0;
    row[1] += 1;
  }
  console.log('Factions:', Object.entries(pairs).map(([name, [won, all]]) => `${name} ${percent(won, all)}`).join(', '));
  if (VERSUS) {
    for (const faction of FACTIONS) {
      const own = decided.filter(({ pair }) => pair[0] === faction);
      console.log(`${faction}: ${VERSUS[0]} beats ${VERSUS[1]} ${percent(own.filter(({ winner, swapped }) => winner === swapped).length, own.length)} of ${own.length}`);
    }
    return;
  }
  if (process.env.FACTION) {
    const own = decided.filter(({ pair, winner }) => pair[winner] === process.env.FACTION).length;
    console.log(`${process.env.FACTION} wins ${percent(own, decided.length)} of ${decided.length}`);
    return;
  }
  const mirrors = decided.filter(({ pair }) => pair[0] === pair[1]);
  const firsts = (list) => percent(list.filter((game) => game.winner === game.first).length, list.length);
  const mean = (field) => games.reduce((total, game) => total + game[field], 0) / games.length;
  console.log(`Going first wins ${firsts(decided)} (mirrors ${firsts(mirrors)}), draws ${games.length - decided.length}, rounds ${mean('round').toFixed(1)}, won by the seam ${percent(decided.filter((game) => game.seam).length, decided.length)}, reactions ${percent(mean('answers'), mean('shots'))}`);
  const kinds = [...new Set(Object.values(fits).flat().map((id) => content.loadouts[id].chassis))];
  const share = (squad, kind) => squad.reduce((total, id) => total + (content.loadouts[id].chassis === kind ? costOf(id) : 0), 0) / budget;
  const rows = decided.map(({ squads }) => kinds.map((kind) => share(squads[0], kind) - share(squads[1], kind)));
  const worth = regress(rows, decided.map(({ winner }) => (winner === 0 ? 0.5 : -0.5)), 2);
  for (const faction of FACTIONS) {
    const mine = kinds.map((kind, i) => ({ kind, ...worth[i] })).filter(({ kind }) => content.chassis[kind].faction === faction);
    const middle = mine.reduce((total, { value }) => total + value, 0) / mine.length;
    // The change in win rate when a quarter of the budget moves from an average machine to this one.
    console.log(faction.padEnd(9), mine.map(({ kind, value, error }) => `${kind} ${value - middle >= 0 ? '+' : ''}${Math.round(25 * (value - middle))}±${Math.round(12.5 * error)}`).join('  '));
  }
}

if (!isMainThread) {
  parentPort.on('message', ({ index, budget, base }) => parentPort.postMessage(play(index, budget, base)));
} else {
  const battles = Number(process.argv[2] ?? 300);
  const budget = Number(process.argv[3] ?? 400);
  if (budget < 200) throw new Error('A budget below 200 leaves some factions without a squad');
  const base = Number(process.env.SEED ?? 1000);
  const started = Date.now();
  const games = [];
  let next = 0;
  await Promise.all(Array.from({ length: Math.max(1, availableParallelism() >> 1) }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url));
    const feed = () => (next < battles ? worker.postMessage({ index: next++, budget, base }) : worker.terminate().then(resolve));
    worker.on('message', (game) => { games.push(game); feed(); });
    worker.on('error', reject);
    feed();
  })));
  report(games, budget);
  console.log(`${battles} battles, ${((Date.now() - started) / 1000).toFixed(0)} s`);
}
