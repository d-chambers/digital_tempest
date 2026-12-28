import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function browser() {
  const found = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((p) => p && existsSync(p));
  if (!found) throw new Error('No Chrome found. Set CHROME to its path.');
  return found;
}

/**
 * Runs a module script in a hidden Chrome. It may import from /src/art and finds `ids` in its address. It hands back
 * results with PUT /bake/<id>/<name>, which go to `store(id, name, body)`, and ends with PUT /bake/done.
 */
export async function inChrome(script, ids, store) {
  const program = browser();
  let finish, profile, chrome, gone;
  const finished = new Promise((resolve, reject) => { finish = { resolve, reject }; });
  const server = http.createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    try {
      if (request.method === 'PUT') {
        const body = Buffer.concat(await Array.fromAsync(request)), [, , id, name] = pathname.split('/');
        if (id === 'done') finish.resolve();
        else if (id === 'failed') finish.reject(new Error(body.toString()));
        else if (ids.includes(id)) await store(id, name, body);
        response.end();
      } else if (pathname === '/') response.writeHead(200, { 'Content-Type': 'text/html' }).end(`<!doctype html><script>const failed = (message) => fetch("/bake/failed", { method: "PUT", body: message }); onerror = (message, file, line, column, e) => failed(e?.stack ?? message); onunhandledrejection = (e) => failed(String(e.reason?.stack ?? e.reason));</script><script type="module">${script}</script>`);
      else if (/^\/src\/art\/[\w/]+\.js$/.test(pathname)) response.writeHead(200, { 'Content-Type': 'text/javascript' }).end(await readFile(path.join(ROOT, pathname)));
      else if (pathname === '/assets/sprites/index.json') response.end('{}');
      else response.writeHead(404).end();
    } catch (e) { response.writeHead(500).end(); finish.reject(e); }
  });
  finished.catch(() => {});
  try {
    await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
    profile = await mkdtemp(path.join(os.tmpdir(), 'bake-'));
    chrome = spawn(program, ['--headless=new', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--enable-gpu', '--no-first-run', `--user-data-dir=${profile}`, `http://127.0.0.1:${server.address().port}/?ids=${ids.join(',')}`], { stdio: 'ignore' });
    gone = new Promise((resolve) => { chrome.once('exit', resolve); chrome.once('error', resolve); });
    chrome.once('error', finish.reject);
    gone.then(() => finish.reject(new Error('The browser closed before it was done.')));
    await finished;
  } finally {
    chrome?.kill();
    await gone;
    server.close();
    server.closeAllConnections();
    if (profile) await rm(profile, { recursive: true, force: true, maxRetries: 5 });
  }
}
