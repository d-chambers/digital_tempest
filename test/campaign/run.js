// Plays whole campaigns with bots and prints how they go. Usage: node test/campaign/run.js [campaigns per faction] [first seed]. FACTION=hive plays only that one, DIFFICULTY=hard at that difficulty.
import { availableParallelism } from 'node:os';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { playCampaign } from '../../src/campaign/bot.js';
import { newCampaign } from '../../src/campaign/state.js';
import { content } from '../../src/data/index.js';
import { campaign } from '../../src/data/campaign.js';
import { story } from '../../src/data/story.js';

const ctx = { content, rules: campaign, story };

function play({ faction, seed }) {
  const types = {};
  const track = [];
  const rounds = [];
  const state = newCampaign(ctx, { faction, seed, difficulty: process.env.DIFFICULTY });
  playCampaign(ctx, state, {
    watch: (report) => {
      const row = types[`${report.offer.story ? 'story ' : ''}${report.offer.type}`] ??= [0, 0, 0];
      row[0] += report.won ? 1 : 0;
      row[1] += 1;
      row[2] += report.rounds;
      rounds.push(report.rounds);
      track.push(state.credits);
    },
  });
  const dead = state.fallen.filter((pilot) => pilot.cause === 'battle');
  return { faction, seed, status: state.status, month: state.month, rank: state.rank, chapter: state.chapter, won: state.won, lost: state.lost, credits: track.filter((_, i) => i % 6 === 5).join('/'), machines: state.machines.length, dead: dead.length, namedDead: dead.filter((pilot) => pilot.named).length, reprieves: state.reprieves, aged: state.fallen.length - dead.length, types, rounds: rounds.reduce((a, b) => a + b, 0) / rounds.length };
}

if (!isMainThread) for (const job of workerData) parentPort.postMessage(play(job));
else {
  const [count = 4, first = 1] = process.argv.slice(2).map(Number);
  const jobs = Object.keys(campaign.factions).filter((faction) => !process.env.FACTION || faction === process.env.FACTION).flatMap((faction) => Array.from({ length: count }, (_, i) => ({ faction, seed: first + i })));
  const threads = Math.min(jobs.length, Math.max(1, availableParallelism() >> 2));
  const results = [];
  await Promise.all(Array.from({ length: threads }, (_, i) => new Promise((resolve, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: jobs.filter((__, j) => j % threads === i) });
    worker.on('message', (result) => results.push(result)).on('error', reject).on('exit', resolve);
  })));
  results.sort((a, b) => (a.faction + a.seed < b.faction + b.seed ? -1 : 1));
  const types = {};
  for (const { types: mine, ...rest } of results) {
    console.log(Object.entries({ ...rest, rounds: rest.rounds.toFixed(1) }).map(([key, value]) => `${key} ${value}`).join('  '));
    for (const [type, counts] of Object.entries(mine)) { const row = (types[rest.faction] ??= {})[type] ??= [0, 0, 0]; counts.forEach((n, i) => { row[i] += n; }); }
  }
  for (const [faction, rows] of Object.entries(types)) console.log(faction, Object.entries(rows).map(([type, [won, all, rounds]]) => `${type} ${won}/${all} in ${Math.round(rounds / all)}`).join(', '));
}
