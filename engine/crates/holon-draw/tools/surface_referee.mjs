// The clear surface and sky, held to its Rust reference on both backends.
//
//   node crates/holon-draw/tools/surface_referee.mjs [--plant absorb] [--backends webgl,webgpu] [--out DIR]
//
// web/surface_ref.json (src/shade.rs, `referee_json()`) lists scenes of marks with a declared `surface`, and for
// each sample point the colour the Rust reference says it is. This loads web/test-surface.html (WebGL) and
// web/test-surface-webgpu.html (WebGPU) in one headless Google Chrome (the flags tools/webgpu_parity.py found),
// one browser, closed on exit, and for each backend requires:
//   1. every point's pixel within TOL (2) of 255 of the reference on every channel;
//   2. the DIGEST equal across the backends and to the fixture's: the SHA-256 of one line per point, "id r g b" in
//      8-bit, the reference's own values where the pixel passed and "id FAIL r g b" with the pixel's where it did
//      not, so the digest equals the fixture's exactly when every point passed and is the same on both backends;
//   3. every refusal case (draw() must throw, the message naming the field) did throw;
//   4. the first scene drawn again after the refusals gives the same pixels (a throw changed nothing);
//   5. no GL error, no uncaptured GPU error.
// The two backends' own largest difference on any channel is reported. `--plant absorb` declares every surface
// with its red and blue absorption swapped; the referee must then FAIL (exit 1), and does.
// No dependency: Chrome is driven over its DevTools pipe.
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };
const plant = arg('--plant', null);
const backends = arg('--backends', 'webgl,webgpu').split(',');
const outDir = arg('--out', null);
const TOL = 2;
const CHROME = '/usr/bin/google-chrome';
const FLAGS = ['--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader', '--use-webgpu-adapter=swiftshader', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
const PAGES = { webgl: 'test-surface.html', webgpu: 'test-surface-webgpu.html' };

const fx = JSON.parse(readFileSync(join(WEB, 'surface_ref.json'), 'utf8'));
const sha = (s) => createHash('sha256').update(s).digest('hex');
const expect8 = (e) => e.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255));
const refDigest = sha(fx.scenes.flatMap((sc) => sc.points.map((p) => `${sc.name}/${p.id} ${expect8(p.expect).join(' ')}\n`)).join(''));
let failed = 0;
const say = (ok, s) => { console.log((ok ? 'ok   ' : 'FAIL ') + s); if (!ok) failed++; };

say(refDigest === fx.digest, `fixture digest ${fx.digest.slice(0, 16)}... recomputed from its points ${refDigest.slice(0, 16)}...`);

// a static server for web/ (modules do not load from file:)
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = createServer((req, res) => {
  const p = join(WEB, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!p.startsWith(WEB) || !existsSync(p)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': MIME[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;

// Chrome over --remote-debugging-pipe: NUL-terminated JSON on fd 3 (to it) and fd 4 (from it)
const chrome = spawn(CHROME, ['--headless=new', '--no-sandbox', '--remote-debugging-pipe', '--window-size=400,400', '--user-data-dir=' + join(process.env.TMPDIR || '/tmp', 'surface-referee-' + process.pid), ...FLAGS, 'about:blank'], { stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'] });
let nextId = 1, buf = '';
const waiting = new Map();
chrome.stdio[4].on('data', (d) => {
  buf += d.toString('utf8');
  let i;
  while ((i = buf.indexOf('\0')) >= 0) {
    const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
    if (m.id && waiting.has(m.id)) { const [ok, bad] = waiting.get(m.id); waiting.delete(m.id); m.error ? bad(new Error(JSON.stringify(m.error))) : ok(m.result); }
  }
});
const send = (method, params = {}, sessionId) => new Promise((ok, bad) => {
  const id = nextId++; waiting.set(id, [ok, bad]);
  chrome.stdio[3].write(JSON.stringify({ id, method, params, sessionId }) + '\0');
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function shutdown() { try { await send('Browser.close'); } catch {} chrome.kill('SIGKILL'); server.close(); }

async function runPage(name) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  await send('Page.enable', {}, sessionId);
  await send('Page.navigate', { url: base + PAGES[name] + (plant ? '?plant=' + plant : '') }, sessionId);
  let state = null;
  for (let k = 0; k < 300 && !(state && state.ready); k++) {
    await sleep(200);
    const r = await send('Runtime.evaluate', { expression: 'JSON.stringify({ready: document.body && document.body.dataset.ready, error: document.body && document.body.dataset.error, surface: document.body && document.body.dataset.surface})', returnByValue: true }, sessionId);
    state = JSON.parse(r.result.value);
  }
  await send('Target.closeTarget', { targetId });
  return state;
}

const results = {};
try {
  for (const name of backends) {
    const st = await runPage(name);
    if (!st || !st.ready || st.error || !st.surface) { say(false, `${name}: page did not report (${st && st.error || 'timeout'})`); continue; }
    const r = JSON.parse(st.surface);
    results[name] = r;
    const lines = [];
    let worst = 0, n = 0, bad = 0, worstId = '';
    for (const sc of fx.scenes) {
      const got = r.scenes.find((s) => s.name === sc.name);
      for (const p of sc.points) {
        const e = expect8(p.expect), a = got.pixels[p.id];
        const d = Math.max(...e.map((v, k) => Math.abs(v - a[k])));
        n++; if (d > worst) { worst = d; worstId = `${sc.name}/${p.id} want ${e} got ${a}`; }
        if (d > TOL) { bad++; lines.push(`${sc.name}/${p.id} FAIL ${a.join(' ')}\n`); } else lines.push(`${sc.name}/${p.id} ${e.join(' ')}\n`);
      }
    }
    r.digest = sha(lines.join(''));
    say(bad === 0, `${name}: ${n - bad}/${n} points within ${TOL} of 255 of the Rust reference; largest difference ${worst} (${worstId})`);
    say(r.digest === fx.digest, `${name}: digest ${r.digest.slice(0, 16)}... ${r.digest === fx.digest ? '==' : '!='} the fixture's ${fx.digest.slice(0, 16)}...`);
    const refused = r.refusals.filter((c) => c.threw && c.message.includes(c.expect)), missed = r.refusals.filter((c) => !(c.threw && c.message.includes(c.expect)));
    say(missed.length === 0, `${name}: ${refused.length}/${r.refusals.length} refusals threw naming their field` + missed.map((c) => `; ${c.name}: ${c.threw ? 'threw "' + c.message + '"' : 'did not throw'}`).join(''));
    say(r.unchanged, `${name}: the first scene drawn again after the refusals is pixel-for-pixel the same`);
    say(!r.glError && !(r.errors && r.errors.length), `${name}: gl error ${r.glError || 0}, gpu errors ${r.errors ? r.errors.length : 0}${r.errors && r.errors.length ? ': ' + r.errors[0] : ''}`);
  }
  if (results.webgl && results.webgpu) {
    let worst = 0, at = '';
    for (const sc of fx.scenes) for (const p of sc.points) {
      const a = results.webgl.scenes.find((s) => s.name === sc.name).pixels[p.id], b = results.webgpu.scenes.find((s) => s.name === sc.name).pixels[p.id];
      const d = Math.max(...a.map((v, k) => Math.abs(v - b[k]))); if (d > worst) { worst = d; at = `${sc.name}/${p.id}`; }
    }
    say(results.webgl.digest === results.webgpu.digest, `the two backends' digests are ${results.webgl.digest === results.webgpu.digest ? 'equal' : 'DIFFERENT'}; their largest difference on any point and channel is ${worst} (${at})`);
  }
  if (outDir) { mkdirSync(outDir, { recursive: true }); writeFileSync(join(outDir, 'surface_referee.json'), JSON.stringify(results, null, 1)); }
} finally {
  await shutdown();
}
console.log(failed ? `surface referee: FAILED (${failed})${plant ? ' with --plant ' + plant : ''}` : 'surface referee: PASS');
process.exit(failed ? 1 : 0);
