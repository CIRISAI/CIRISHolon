// ww_chrome.mjs -- WATER-WALK-1's device check in headless Chrome (WATER_WALK1_PREREG.md section 8): browser/ww.html
// served on 127.0.0.1 with the shader text, a job list, and each job's table and start as bytes; the page runs them on
// the browser's WebGPU and posts each final state's SHA-256. A throwaway profile is made and removed for each run.
import http from 'node:http';
import { spawn, execFileSync } from 'node:child_process';
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import * as H from './host.mjs';

export const CHROME = process.env.WW_CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
export const chromeVersion = () => execFileSync(CHROME, ['--version']).toString().trim();

/** jobs: [{ id, box, nv, np, flags, beats, table: Uint8Array, start: Uint8Array }]; profileDir: a scratch folder. */
export async function runChrome(code, jobs, profileDir, timeoutMs = 1800000) {
  rmSync(profileDir, { recursive: true, force: true }); mkdirSync(profileDir, { recursive: true });
  const page = readFileSync(join(H.here, 'browser/ww.html'));
  const list = jobs.map((j, i) => ({ i, id: j.id, box: j.box, nv: j.nv, np: j.np, flags: j.flags, beats: j.beats }));
  let done;
  const result = new Promise((r) => { done = r; });
  const srv = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x');
    if (u.pathname === '/result') { let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => { s.end(); done(JSON.parse(b)); }); return; }
    if (u.pathname === '/ww.html') { s.setHeader('content-type', 'text/html'); s.end(page); return; }
    if (u.pathname === '/ww.wgsl') { s.setHeader('content-type', 'text/plain'); s.end(code); return; }
    if (u.pathname === '/jobs.json') { s.setHeader('content-type', 'application/json'); s.end(JSON.stringify(list)); return; }
    const m = u.pathname.match(/^\/(table|start)\/(\d+)$/);
    if (m) { s.setHeader('content-type', 'application/octet-stream'); s.end(Buffer.from(jobs[+m[2]][m[1]])); return; }
    s.statusCode = 404; s.end();
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const ch = spawn(CHROME, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--enable-unsafe-webgpu', `--user-data-dir=${profileDir}`,
    `http://127.0.0.1:${srv.address().port}/ww.html`], { stdio: 'ignore' });
  const timer = setTimeout(() => done({ error: `timeout after ${timeoutMs / 1000} s` }), timeoutMs);
  const r = await result; clearTimeout(timer);
  ch.kill(); srv.close(); await new Promise((x) => setTimeout(x, 500)); rmSync(profileDir, { recursive: true, force: true });
  return r;
}
