// Plays many seeded bot battles and prints who wins. Usage: node tools/balance.js [games per pairing] [factions|mirror|habits|rules]
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort } from 'node:worker_threads';
import { content } from '../src/data/index.js';
import { HABITS, playTurn } from '../src/sim/ai.js';
import { createBattle } from '../src/sim/battle.js';

/** One battle. Contestants are { squad, habit }. Returns who won (0, 1 or 'draw') and what happened. */
export function playBattle(contestants, seed, first) {
  const battle = createBattle(content, { map: 'basin', squads: contestants.map((c) => content.squads[c.squad]), seed, first });
  const stats = { shots: 0, reactions: 0 };
  while (battle.winner === null) {
    playTurn(content, battle, HABITS[contestants[battle.active].habit]);
    for (const event of battle.events) {
      if (event.type !== 'shot') continue;
      stats.shots += 1;
      if (event.reaction) stats.reactions += 1;
    }
    battle.events.length = 0;
  }
  return { winner: battle.winner, round: battle.round, ...stats };
}

// SEED=5000 plays other battles, to check that a result was not luck.
const SEED = Number(process.env.SEED ?? 1000);
const SWEEP = JSON.parse(process.env.SWEEP ?? '{}');

/** Faction against faction over all squads, for each toughness in SWEEP, e.g. SWEEP='{"hive":[1.2,1.4]}'. */
function sweep(squads, faction) {
  const list = [];
  for (const [mine, steps] of Object.entries(SWEEP)) {
    for (const by of steps) for (const a of squads) for (const b of squads) {
      if (faction(a) === mine && faction(b) === 'caldian') list.push({ a: { squad: a, habit: 'judge' }, b: { squad: b, habit: 'judge' }, tough: { [mine]: by }, group: `${mine} x${by} against caldian` });
    }
  }
  return list;
}

// kinds: factions (squad against squad across factions), habits (energy habits within a squad), rules (each faction rule switched off).
function pairings(kind) {
  const squads = Object.keys(content.squads);
  const faction = (squad) => squad.split('_')[0];
  const list = [];
  if (kind === 'sweep') return sweep(squads, faction);
  if (kind === 'factions') {
    for (const a of squads) for (const b of squads) if (a < b && faction(a) !== faction(b)) list.push({ a: { squad: a, habit: 'judge' }, b: { squad: b, habit: 'judge' } });
  }
  if (kind === 'mirror') for (const squad of squads) list.push({ a: { squad, habit: 'judge' }, b: { squad, habit: 'judge' } });
  if (kind === 'habits') {
    for (const squad of ['caldian_line', 'hive_brood', 'imperion_storm']) {
      for (const [x, y] of [['judge', 'spender'], ['judge', 'keeper'], ['spender', 'keeper']]) list.push({ a: { squad, habit: x }, b: { squad, habit: y } });
    }
  }
  if (kind === 'rules') {
    const own = { caldian_line: ['redline', 'lane'], hive_brood: ['mend', 'hide', 'dormant', 'lunge', 'brood'], imperion_storm: ['link', 'fold', 'relay', 'feedback', 'discharge'] };
    for (const [squad, rules] of Object.entries(own)) {
      for (const off of [null, ...rules]) for (const other of Object.keys(own)) if (other !== squad) list.push({ a: { squad, habit: 'judge' }, b: { squad: other, habit: 'judge' }, off });
    }
  }
  return list;
}

// RULES='{"reactionPenalty":0}' tries out other rule numbers; EDIT='{"weapons.laser.energy":40}' any other number.
Object.assign(content.rules, JSON.parse(process.env.RULES ?? '{}'));
for (const [path, value] of Object.entries(JSON.parse(process.env.EDIT ?? '{}'))) {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((at, key) => at[key], content)[last] = value;
}

// ENERGY=1.5 makes every weapon cost half as much power again, to try out scarcity.
for (const weapon of Object.values(content.weapons)) weapon.energy = Math.round(weapon.energy * Number(process.env.ENERGY ?? 1));

/** Scales toughness by faction, e.g. { hive: 1.4 }, always from the numbers in src/data. */
const authored = structuredClone(content.chassis);
function scale(tough = {}) {
  for (const type of Object.values(content.chassis)) {
    const by = tough[type.faction] ?? 1;
    for (const field of ['structure', 'shield', 'regen']) type[field] = Math.round(authored[type.id][field] * by);
  }
}

function playPairing({ a, b, games, off, tough }) {
  scale(tough);
  if (off) content.rules[off] = false;
  const total = { a: 0, b: 0, draw: 0, first: 0, rounds: 0, shots: 0, reactions: 0 };
  for (let i = 0; i < games; i++) {
    // Every seed is played four ways: each contestant on each edge, and each going first.
    const swap = i % 2 === 1;
    const first = (i >> 1) % 2;
    const result = playBattle(swap ? [b, a] : [a, b], SEED + (i >> 2), first);
    if (result.winner === 'draw') total.draw += 1;
    else {
      total[(result.winner === 0) !== swap ? 'a' : 'b'] += 1;
      if (result.winner === first) total.first += 1;
    }
    total.rounds += result.round;
    total.shots += result.shots;
    total.reactions += result.reactions;
  }
  if (off) content.rules[off] = true;
  return total;
}

/** Win rates by faction pairing and by squad, and for whoever goes first. */
function summarise(jobs, results, games) {
  const pairs = {};
  const squads = {};
  let first = 0;
  let decided = 0;
  const add = (table, id, won, all) => { const row = table[id] ??= [0, 0]; row[0] += won; row[1] += all; };
  jobs.forEach(({ a, b }, i) => {
    const t = results[i];
    const all = games - t.draw;
    add(pairs, `${a.squad.split('_')[0]} v ${b.squad.split('_')[0]}`, t.a, all);
    add(squads, a.squad, t.a, all);
    add(squads, b.squad, t.b, all);
    first += t.first;
    decided += all;
  });
  const show = (table) => Object.entries(table).map(([id, [won, all]]) => `${id} ${Math.round(100 * won / (all || 1))}%`).join(', ');
  console.log(`\nFactions: ${show(pairs)}\nSquads: ${show(squads)}\nWhoever goes first: ${Math.round(100 * first / (decided || 1))}%`);
}

if (!isMainThread) {
  parentPort.on('message', (job) => parentPort.postMessage({ index: job.index, total: playPairing(job) }));
} else if (process.argv[1] === new URL(import.meta.url).pathname) {
  const games = Number(process.argv[2] ?? 80);
  const only = new RegExp(process.env.ONLY ?? '');
  const jobs = pairings(process.argv[3] ?? 'factions').filter((job) => only.test(`${job.a.squad}:${job.b.squad}`)).map((pair, index) => ({ ...pair, index, games }));
  const results = [];
  const started = Date.now();
  await Promise.all(Array.from({ length: Math.min(jobs.length, Math.max(1, availableParallelism() >> 1)) }, () => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url));
    const feed = () => {
      const job = jobs.find((candidate) => !candidate.taken);
      if (!job) return worker.terminate().then(resolve);
      job.taken = true;
      return worker.postMessage(job);
    };
    worker.on('message', ({ index, total }) => { results[index] = total; feed(); });
    worker.on('error', reject);
    feed();
  })));
  const groups = {};
  jobs.forEach((job, i) => {
    if (!job.group) return;
    const g = groups[job.group] ??= { won: 0, all: 0, by: {} };
    g.won += results[i].a;
    g.all += games - results[i].draw;
    (g.by[job.a.squad] ??= []).push(Math.round(100 * results[i].a / games));
  });
  for (const [group, g] of Object.entries(groups)) console.log(group.padEnd(28), `${Math.round(100 * g.won / g.all)}%`.padStart(5), JSON.stringify(g.by));
  const name = (c) => `${c.squad}/${c.habit}`;
  if (process.argv[3] !== 'sweep') jobs.forEach((job, i) => {
    const t = results[i];
    const decided = games - t.draw || 1;
    console.log(`${name(job.a).padEnd(22)} ${(100 * t.a / decided).toFixed(0).padStart(3)}% : ${(100 * t.b / decided).toFixed(0).padStart(3)}%  ${name(job.b).padEnd(22)}${job.off ? ` without ${job.off} ` : ''} draws ${t.draw}  first wins ${(100 * t.first / decided).toFixed(0)}%  rounds ${(t.rounds / games).toFixed(1)}  shots ${(t.shots / games).toFixed(0)}  reactions ${(100 * t.reactions / t.shots).toFixed(0)}%`);
  });
  if (process.argv[3] === 'factions' || process.argv[3] === undefined || process.argv[3] === 'mirror') summarise(jobs, results, games);
  console.log(`${games} games each, ${((Date.now() - started) / 1000).toFixed(1)} s`);
}
