// node checks/fluid3d_parity.mjs [--plant] [--stats]
//
// Runs fluid3d_parity.html in headless Chrome with WebGPU (CHROME names the binary; the default is
// macOS's Google Chrome) on a throwaway profile, serving docs/ on 127.0.0.1, and prints its bars:
// BAR 1, after reset() every stored number of the two backends is equal; BAR 2, after one step every
// stored number is within 2 f16 ulps at its field's scale and at most 1 in 10,000 differ, in ten
// scenarios (fluid3d_parity.html says why); BAR 3, a step written against the step contract alone
// (cube_step_example.js) plugs in and the cube draws its ice and its cloud. Exit 0 when all hold, 1 when
// one fails. --plant runs the WebGPU step with 23 Jacobi sweeps and the example step without its swap,
// and BAR 2 and BAR 3 must fail. --stats adds the 1,000-step table, the backends beside the one-ulp
// control, and the total water and ice of both.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, readFileSync, rmSync, existsSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const PLANT = process.argv.includes('--plant'), STATS = process.argv.includes('--stats');
const docs = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.json': 'application/json' };
const server = createServer((req, res) => {
  let p = join(docs, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(docs)) { res.writeHead(403); res.end(); return; }
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' });
  res.end(readFileSync(p));
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const url = `http://127.0.0.1:${server.address().port}/holon-draw/checks/fluid3d_parity.html?plant=${PLANT ? 1 : 0}&stats=${STATS ? 1 : 0}`;

const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const profile = mkdtempSync(join(tmpdir(), 'fluid3d-parity-'));
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
  '--no-default-browser-check', '--disable-extensions', '--enable-unsafe-webgpu', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let wsUrl = null, err = '';
chrome.stderr.on('data', (d) => { err += d; const m = err.match(/DevTools listening on (ws:\/\/\S+)/); if (m) wsUrl = m[1]; });
const finish = async (code) => { try { chrome.kill('SIGKILL'); } catch {} server.close(); await sleep(200); rmSync(profile, { recursive: true, force: true }); process.exit(code); };
for (let i = 0; i < 100 && !wsUrl; i++) await sleep(100);
if (!wsUrl) { console.error('Chrome did not start: ' + err.slice(0, 300)); await finish(2); }

const ws = new WebSocket(wsUrl);
await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = bad; });
let id = 0; const waiting = new Map(); const logs = [];
ws.onmessage = (e) => {
  const m = JSON.parse(e.data);
  if (m.id && waiting.has(m.id)) { const [ok, bad] = waiting.get(m.id); waiting.delete(m.id); m.error ? bad(new Error(JSON.stringify(m.error))) : ok(m.result); }
  else if (m.method === 'Runtime.exceptionThrown') logs.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
};
const send = (method, params = {}, sessionId) => new Promise((ok, bad) => { const n = ++id; waiting.set(n, [ok, bad]); ws.send(JSON.stringify({ id: n, method, params, sessionId })); });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Runtime.enable', {}, sessionId);
await send('Page.navigate', { url }, sessionId);

let R = null;
for (let t = 0; t < (STATS ? 1200 : 240) && !R && logs.length === 0; t++) {
  await sleep(500);
  const r = await send('Runtime.evaluate', { expression: 'window.RESULT ? JSON.stringify(window.RESULT) : ""', returnByValue: true }, sessionId);
  if (r.result && r.result.value) R = JSON.parse(r.result.value);
}
if (!R) { console.error('no result' + (logs.length ? ': ' + logs.join(' | ') : '')); await finish(2); }

console.log(`fluid3d-webgpu.js against fluid3d.js${R.plant ? ' (PLANT: 23 Jacobi sweeps)' : ''}, adapter ${JSON.stringify(R.adapter)}`);
console.log('scenario      after reset: numbers differing | after one step: differing (of 3,145,728), largest in f16 ulps at its field\'s scale | BAR 1 | BAR 2');
for (const b of R.bars) {
  console.log(`${b.scenario.padEnd(13)} ${String(b.startDiffer).padStart(28)} | ${String(b.step1Differ).padStart(30)} ${String(b.step1WorstUlps).padStart(9)} ${(b.worstField || '').padEnd(14)} | ${b.bar1 ? 'holds' : 'FAILS'} | ${b.bar2 ? 'holds' : 'FAILS'}`);
}
console.log(`BAR 3, the example step through createStep: the probe's ice ${R.bar3.ice.toFixed(4)}, cloud ${R.bar3.cloud.toFixed(4)} | ${R.bar3.holds ? 'holds' : 'FAILS'}`);
if (R.errors.length) console.log('WebGPU errors: ' + R.errors.join(' | '));
if (R.stats) {
  const f = (v) => v === 0 ? '0' : (Math.abs(v) >= 0.01 && Math.abs(v) < 1000 ? v.toFixed(4) : v.toExponential(2));
  for (const [name, s] of Object.entries(R.stats)) {
    console.log(`\n${name}: mean |difference| and largest |difference|, backends and control (WebGL against WebGL + one water ulp)`);
    for (const k of Object.keys(s.at)) {
      console.log(`  step ${k}`);
      for (const [field, v] of Object.entries(s.at[k])) {
        if (v.backends.range === 0) continue;
        console.log(`    ${field.padEnd(14)} range ${f(v.backends.range).padStart(9)}   backends ${f(v.backends.meanAbs).padStart(9)} ${f(v.backends.maxAbs).padStart(9)}   control ${f(v.control.meanAbs).padStart(9)} ${f(v.control.maxAbs).padStart(9)}`);
      }
    }
    console.log('  water + ice, the sum over the voxels: step, WebGL, WebGPU');
    for (const p of s.series) console.log(`    ${String(p.step).padStart(4)} ${(p.gl.water + p.gl.ice).toFixed(2).padStart(10)} ${(p.gpu.water + p.gpu.ice).toFixed(2).padStart(10)}`);
  }
}
const pass = R.ok;
console.log(pass ? '\nBARS HOLD' : '\nA BAR FAILS');
await finish(pass ? 0 : 1);
