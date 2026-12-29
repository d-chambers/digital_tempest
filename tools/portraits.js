// Draws the pilots to assets/portraits: a still picture, and the loop in which they move.
//   node tools/portraits.js [--stills | --loops] [--missing] [ids...]   draw these, such as `wick` or `caldian-3`, or all of them
// --missing leaves out what is already there. Needs Blender 5 with the MPFB add-on, see docs/ART.md; the loops also need ffmpeg.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdir, rename, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { campaign } from '../src/data/campaign.js';
import { story } from '../src/data/story.js';
import { drawLoop, drawPortrait, portraitFile } from './blender.js';
import { ROOT } from './chrome.js';

const OUT = path.join(ROOT, 'assets/portraits'), RATE = 24, args = process.argv.slice(2), options = args.filter((arg) => arg.startsWith('--')), known = ['--stills', '--loops', '--missing'];
const all = [...campaign.named.map(({ id }) => id), ...Object.keys(story.factions).flatMap((faction) => Array.from({ length: campaign.pilots.looks }, (_, i) => `${faction}-${i}`))], asked = args.filter((arg) => !arg.startsWith('--')), ids = asked.length ? asked : all;
for (const option of options) if (!known.includes(option)) throw new Error(`No option ${option}; there are ${known.join(', ')}`);
if (options.includes('--stills') && options.includes('--loops')) throw new Error('--stills and --loops: leave both out to draw both');
for (const id of ids) if (!all.includes(id) || !portraitFile(id)) throw new Error(`No portrait called ${id}`);
await mkdir(OUT, { recursive: true });

const encode = (folder, out) => new Promise((resolve, reject) => spawn('ffmpeg', ['-v', 'error', '-y', '-framerate', RATE, '-i', path.join(folder, '%03d.png'), '-an', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libvpx-vp9', '-crf', 30, '-b:v', '520k', '-deadline', 'good', '-cpu-used', 1, '-row-mt', 1, '-threads', 2, '-g', 240, out].map(String), { stdio: ['ignore', 'inherit', 'inherit'] }).on('error', reject).on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg could not make ${out}`)))));
/** Draws into a file beside it first, so that a drawing that fails leaves the old one alone. */
async function replace(id, kind, draw) {
  const out = path.join(OUT, `${id}.${kind}`), draft = path.join(OUT, `${id}.draft.${kind}`), from = Date.now();
  if (options.includes('--missing') && existsSync(out)) return;
  try { await draw(draft); await rename(draft, out); } finally { await rm(draft, { force: true }); }
  console.log(`${id.padEnd(18)} ${kind.padEnd(4)} ${((await stat(out)).size / 1024).toFixed(0)} kB, ${Math.round((Date.now() - from) / 1000)} s`);
}
for (const id of ids) {
  if (!options.includes('--loops')) await replace(id, 'webp', (draft) => drawPortrait(id, draft));
  if (!options.includes('--stills')) await replace(id, 'webm', (draft) => drawLoop(id, (folder) => encode(folder, draft)));
}
