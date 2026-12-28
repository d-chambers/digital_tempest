// Draws the machines of src/art/models to files that the game loads, so players need not wait for it.
//   node tools/bake.js [ids...]        bake these, or every machine whose drawing code has changed
//   node tools/bake.js --check         only say which are out of date; exit code 1 if any
//   --out <folder>                     instead of assets/sprites
// Needs an installed Chrome or Chromium: set CHROME to its path if it is not found.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { models } from '../src/art/models/index.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ART = path.join(ROOT, 'src/art');
const args = process.argv.slice(2), check = args.includes('--check'), outAt = args.indexOf('--out');
const OUT = outAt < 0 ? path.join(ROOT, 'assets/sprites') : path.resolve(args[outAt + 1]);
const asked = args.filter((a, i) => !a.startsWith('--') && (outAt < 0 || i !== outAt + 1));

/** A mark of everything that decides how a machine's file comes out. */
async function hashOf(id) {
  const files = new Set(['sprites.js', 'pack.js', 'bake.js', 'gl.js', 'glsl.js', 'view.js']), queue = [`models/${id}.js`], hash = createHash('sha256');
  while (queue.length) { const file = queue.pop(); if (files.has(file)) continue; files.add(file); for (const [, to] of (await readFile(path.join(ART, file), 'utf8')).matchAll(/from '(\.[^']+)'/g)) queue.push(path.posix.join(path.posix.dirname(file), to)); }
  for (const file of [...files].sort()) hash.update(file).update(await readFile(path.join(ART, file)));
  return hash.digest('hex').slice(0, 16);
}

function browser() {
  const found = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
  if (!found) throw new Error('No Chrome found. Set CHROME to its path.');
  return found;
}

const indexFile = path.join(OUT, 'index.json'), index = existsSync(indexFile) ? JSON.parse(await readFile(indexFile, 'utf8')) : {};
const hashes = Object.fromEntries(await Promise.all(Object.keys(models).map(async (id) => [id, await hashOf(id)])));
const stale = Object.keys(models).filter((id) => index[id]?.hash !== hashes[id] || !existsSync(path.join(OUT, `${id}.bin`)));
if (check) { console.log(stale.length ? `Out of date: ${stale.join(', ')}` : 'All sprites are up to date.'); process.exit(stale.length ? 1 : 0); }
const ids = asked.length ? asked : stale;
for (const id of ids) if (!models[id]) throw new Error(`No model called ${id}`);
if (!ids.length) { console.log('All sprites are up to date.'); process.exit(0); }
await mkdir(OUT, { recursive: true });

const parts = new Map(), started = Date.now();
let finish;
const finished = new Promise((resolve, reject) => { finish = { resolve, reject }; });

async function store(id, name, body) {
  if (!parts.has(id)) parts.set(id, []);
  const chunks = parts.get(id);
  if (name !== 'head') { chunks[Number(name)] = gzipSync(body, { level: 9 }); return; }
  let at = 0;
  const table = chunks.map((c) => { const entry = [at, c.length]; at += c.length; return entry; });
  const head = Buffer.from(JSON.stringify({ ...JSON.parse(body), chunks: table })), size = Buffer.alloc(4);
  size.writeUInt32LE(head.length);
  const file = Buffer.concat([size, head, ...chunks]);
  parts.delete(id);
  await writeFile(path.join(OUT, `${id}.bin`), file);
  index[id] = { bytes: file.length, hash: hashes[id] };
  await writeFile(indexFile, `${JSON.stringify(Object.fromEntries(Object.keys(models).filter((k) => index[k]).map((k) => [k, index[k]])), null, 1)}\n`);
  console.log(`${id.padEnd(12)} ${(file.length / 1e6).toFixed(2)} MB   ${((Date.now() - started) / 1000).toFixed(0)} s`);
}

const server = http.createServer(async (request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  try {
    if (request.method === 'PUT') {
      const body = Buffer.concat(await Array.fromAsync(request)), [, , id, name] = pathname.split('/');
      if (id === 'done') finish.resolve();
      else if (id === 'failed') finish.reject(new Error(body.toString()));
      else if (ids.includes(id)) await store(id, name, body);
      response.end();
    } else if (pathname === '/') response.writeHead(200, { 'Content-Type': 'text/html' }).end('<!doctype html><script>onerror = (message) => fetch("/bake/failed", { method: "PUT", body: message });</script><script type="module" src="/src/art/bake.js"></script>');
    else if (/^\/src\/art\/[\w/]+\.js$/.test(pathname)) response.writeHead(200, { 'Content-Type': 'text/javascript' }).end(await readFile(path.join(ROOT, pathname)));
    else if (pathname === '/assets/sprites/index.json') response.end('{}');
    else response.writeHead(404).end();
  } catch (e) { response.writeHead(500).end(); finish.reject(e); }
});
await new Promise((resolve) => { server.listen(0, '127.0.0.1', resolve); });
const profile = await mkdtemp(path.join(os.tmpdir(), 'bake-'));
const chrome = spawn(browser(), ['--headless=new', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu', '--no-first-run', `--user-data-dir=${profile}`, `http://127.0.0.1:${server.address().port}/?ids=${ids.join(',')}`], { stdio: 'ignore' });
const gone = new Promise((resolve) => { chrome.once('exit', resolve); chrome.once('error', resolve); });
gone.then(() => finish.reject(new Error('The browser closed before it was done.')));
chrome.once('error', finish.reject);
try { await finished; } finally { chrome.kill(); await gone; server.close(); server.closeAllConnections(); await rm(profile, { recursive: true, force: true, maxRetries: 5 }); }
console.log(`${ids.length} baked; all files together ${(Object.values(index).reduce((n, m) => n + m.bytes, 0) / 1e6).toFixed(1)} MB in ${path.relative(process.cwd(), OUT) || OUT}`);
