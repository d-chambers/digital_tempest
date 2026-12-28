// Draws the pilots of src/art/portraits to assets/portraits: a still picture, and the loop in which it moves.
//   node tools/portraits.js [--stills | --loops] [ids...]   draw these, such as `wick` or `caldian-3`, or all of them
// Needs an installed Chrome or Chromium: set CHROME to its path if it is not found. The loops also need ffmpeg.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdir, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ordinary, portraits } from '../src/art/portraits/index.js';
import { ROOT, inChrome } from './chrome.js';

const OUT = path.join(ROOT, 'assets/portraits'), all = { ...portraits, ...ordinary }, args = process.argv.slice(2), asked = args.filter((arg) => !arg.startsWith('--')), ids = asked.length ? asked : Object.keys(all);
const stills = !args.includes('--loops'), loops = !args.includes('--stills'), RATE = 24, FRAMES = 120, WIDTH = 480, HEIGHT = 600;
for (const id of ids) if (!all[id]) throw new Error(`No portrait called ${id}`);
await mkdir(OUT, { recursive: true });

// Drawn at twice the size and scaled down, which smooths the edges.
const script = `
  import { ordinary, portraits, openPortrait } from '/src/art/portraits/index.js';
  const canvas = (width, height) => new OffscreenCanvas(width, height), put = (id, name, body) => fetch('/bake/' + id + '/' + name, { method: 'PUT', body });
  const painter = (width, height, options) => { const large = canvas(width * 2, height * 2), small = canvas(width, height), gl = large.getContext('webgl2', { preserveDrawingBuffer: true }), to = small.getContext('2d', options); to.imageSmoothingQuality = 'high'; return { gl, small, to, take: () => to.drawImage(large, 0, 0, width, height) }; };
  const still = ${stills} && painter(640, 800), film = ${loops} && painter(${WIDTH}, ${HEIGHT}, { willReadFrequently: true });
  for (const id of new URLSearchParams(location.search).get('ids').split(',')) {
    if (still) { const { draw, free } = openPortrait(still.gl, portraits[id] ?? ordinary[id]); draw(); still.take(); free(); await put(id, 'webp', await still.small.convertToBlob({ type: 'image/webp', quality: 0.88 })); }
    if (film) {
      const { draw, free } = openPortrait(film.gl, portraits[id] ?? ordinary[id]);
      for (let i = 0; i < ${FRAMES}; i++) { draw(i / ${FRAMES}); film.take(); await put(id, 'frame', film.to.getImageData(0, 0, ${WIDTH}, ${HEIGHT}).data); }
      free();
      await put(id, 'webm', '');
    }
  }
  await fetch('/bake/done', { method: 'PUT' });`;
let film = null;
await inChrome(script, ids, async (id, name, body) => {
  const file = path.join(OUT, `${id}.${name}`);
  if (name === 'frame') {
    film ??= spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${WIDTH}x${HEIGHT}`, '-r', RATE, '-i', '-', '-an', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libvpx-vp9', '-crf', 27, '-b:v', '600k', '-deadline', 'good', '-cpu-used', 1, '-row-mt', 1, '-threads', 2, '-g', FRAMES, path.join(OUT, `${id}.webm`)].map(String), { stdio: ['pipe', 'inherit', 'inherit'] });
    if (!film.stdin.write(body)) await once(film.stdin, 'drain');
    return;
  }
  if (name === 'webm') {
    film.stdin.end();
    const [code] = await once(film, 'exit');
    film = null;
    if (code) throw new Error(`ffmpeg could not make the loop of ${id}`);
  } else await writeFile(file, body);
  console.log(`${id.padEnd(18)} ${name.padEnd(4)} ${((await stat(file)).size / 1024).toFixed(0)} kB`);
});
