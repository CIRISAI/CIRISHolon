// G-D-MARKS (SPEC_WGSL amendment 3; WGSL_MIGRATION.md section 5): S0's init, frame, digest and marks on WebGPU against
// kernel.wasm in V8 and kernel_marks.mjs's pins, EXACT, after every frame, in Node (Dawn) and in headless Chrome.
// Plants: PA-TIE (Node), KM-PLANT (kernel_marks.mjs's --plant on the GPU window), PC-TIE (Chrome). Then the speed,
// measured beside the gate and deciding nothing: wall time per frame on the GPU against kernel.wasm on one V8 thread.
// usage: node gate_marks.mjs <outdir> [--chrome <path>] [--no-speed]     exit 0 GREEN, 1 RED
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync, spawn } from 'node:child_process';
import http from 'node:http';
import { join, resolve } from 'node:path';
import * as H from './host.mjs';
import * as S from './s0.mjs';

const args = process.argv.slice(2);
const outDir = resolve(args[0] && !args[0].startsWith('--') ? args[0] : join(H.here, 'build/marks'));
const CHROME = args.includes('--chrome') ? args[args.indexOf('--chrome') + 1] : '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const work = resolve(process.env.WGSL_WORK || join(H.here, 'build/marks_work')); mkdirSync(outDir, { recursive: true }); mkdirSync(work, { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const kwasmPath = join(S.kdir, 'kernel.wasm'); const kwasm = readFileSync(kwasmPath);
const ROOTS = 'export:init,export:frame,export:digest,export:set_view';
const lib = readFileSync(join(H.here, 'f64e.wgsl'), 'utf8'); const main = readFileSync(join(H.here, 's0_main.wgsl'), 'utf8');
const { dev, info } = await H.device();
const chromeVersion = execFileSync(CHROME, ['--version']).toString().trim();
const rec = { gate: 'G-D-MARKS', contract: 'SPEC_WGSL_AMEND3.md', date: new Date().toISOString(), adapter: info, node: process.version, chrome: chromeVersion,
  wasm_tools: execFileSync('wasm-tools', ['--version']).toString().trim(), kernel_wasm_sha256: H.sha256(kwasm), f64e_sha256: H.sha256(lib), s0_main_sha256: H.sha256(main), node_run: {}, chrome_run: {}, plants: {} };
say(`G-D-MARKS on ${info.device} (${info.description}), Dawn npm ${info.dawn_npm}, Node ${process.version}, ${chromeVersion}`);
say(`kernel.wasm ${rec.kernel_wasm_sha256.slice(0, 16)}; f64e.wgsl ${rec.f64e_sha256.slice(0, 16)}`);
let green = true;

// kernel_marks.mjs on kernel.wasm: its pins hold on this kernel
{
  let ok = true; let out = '';
  try { out = execFileSync('node', [join(S.kdir, '../../docs/holon-draw/checks/kernel_marks.mjs'), kwasmPath]).toString().trim(); } catch (e) { ok = false; out = String(e.stdout); }
  rec.kernel_marks_cpu = { ok, out }; green = green && ok;
  say(`kernel_marks.mjs on kernel.wasm: ${out.split('\n').pop()} -> ${ok ? 'holds' : 'FAILS'}`);
}

// the shader, its source gate, and the PA-TIE copy
const t = S.translate(kwasmPath, work, ROOTS);
const code = lib + '\n' + t.leaves + '\n' + main;
const sg = S.sourceGate(code, t.leaves, main, t.counts);
const tieLib = lib.replace('const PLANT: u32 = 0u;', 'const PLANT: u32 = 1u;'); if (tieLib === lib) throw new Error('plant hook');
const codeTie = tieLib + '\n' + t.leaves + '\n' + main;
rec.build = { shader_sha256: H.sha256(code), leaves_sha256: H.sha256(t.leaves), translate: t.log, source_gate: sg, shader_bytes: code.length, pa_tie_shader_sha256: H.sha256(codeTie) };
writeFileSync(join(outDir, 's0.wgsl'), code);
green = green && sg.gate === 'GREEN';
say(`shader: ${t.log.split('\n')[0]}; ${code.length} bytes, sha256 ${rec.build.shader_sha256.slice(0, 16)}; source gate ${sg.gate}${sg.fail.length ? ' (' + sg.fail.join('; ') + ')' : ''}`);
say(`source gate counts (instructions/calls): ${sg.counts}`);
const pipes = { main: await H.pipeline(dev, code), tie: await H.pipeline(dev, codeTie) };

// the kernel's side: per coin, every frame of straight then zoom: frame's result, digest(), and (for Node) the window
const COINS = ['1.0', '0.9'];
const SCRIPTS = [['straight', S.straightScript()], ['zoom', S.zoomScript()]];
const hx = (b) => '0x' + BigInt.asUintN(64, b).toString(16).padStart(16, '0');
const w2b = (lo, hi) => (BigInt(hi >>> 0) << 32n) | BigInt(lo >>> 0);

// one full run on the device, compared with the kernel frame by frame. plant: '' | 'KM'
async function nodeRun(pipe, plant, stopAtFirst) {
  const K = COINS.map(() => new WebAssembly.Instance(new WebAssembly.Module(kwasm), {}).exports);
  const win = new S.S0Windows(dev, pipe, 2, K.map((k) => new Uint8Array(k.memory.buffer, 0, S.W).slice()));
  const out = { frames: 0, windows_compared: 0, marks_bytes: 0, diffs: 0, first: null, pinned: {} };
  const note = (w) => { out.diffs++; if (!out.first) out.first = w; };
  for (const [sname, script] of SCRIPTS) {
    for (let i = 0; i < 2; i++) { K[i].init(Number(COINS[i])); await win.call(S.S0_FN.init, S.f64Words(Number(COINS[i])), i, 1); }
    for (let s = 0; s < script.length; s++) {
      const st = script[s];
      if (st.view) { for (const k of K) k.set_view(st.view[0], st.view[1]); await win.call(S.S0_FN.set_view, [...S.f64Words(st.view[0]), st.view[1]]); }
      const kres = K.map((k) => k.frame(st.n) >>> 0);
      await win.call(S.S0_FN.frame, [st.n, 0, 0]); const fr = await win.results();
      if (plant === 'KM' && sname === 'straight' && s === 299) {
        const at = 1 * S.W + S.MARKS + 48; const wd = (await win.range(at, 4)).slice(); wd[0] ^= 0x80; win.write(1, S.MARKS + 48, wd);
      }
      await win.call(S.S0_FN.digest); const dg = await win.results();
      const w = await win.windows(); out.frames += 2; out.windows_compared += 2;
      for (let i = 0; i < 2; i++) {
        const where = `${sname} a=${COINS[i]} step ${s + 1}`;
        const kd = BigInt.asUintN(64, K[i].digest());
        if (fr[4 * i + 2] || dg[4 * i + 2]) note({ where, device: 'trap flag' });
        if (fr[4 * i] !== kres[i]) note({ where, what: 'frame result', kernel: kres[i], device: fr[4 * i] });
        const dd = w2b(dg[4 * i], dg[4 * i + 1]);
        if (dd !== kd) note({ where, what: '(a) digest()', kernel: hx(kd), device: hx(dd) });
        if (s === script.length - 1) { const pin = S.PINNED[COINS[i]][sname]; out.pinned[`${sname} a=${COINS[i]}`] = { pinned: hx(pin), device: hx(dd), equal: dd === pin }; if (dd !== pin) note({ where, what: '(a) pinned digest', pinned: hx(pin), device: hx(dd) }); }
        const d = w.subarray(i * S.W, (i + 1) * S.W); const dvw = new DataView(d.buffer, d.byteOffset, d.byteLength);
        const mc = dvw.getInt32(56, true), lc = dvw.getInt32(60, true);
        const marks = d.subarray(S.MARKS, S.MARKS + mc * S.RECORD); out.marks_bytes += marks.length;
        const h = S.fnv(S.fnv(0xcbf29ce484222325n, marks), d.subarray(S.LEDGER, S.LEDGER + lc * S.LEDGER_ROW));
        if (h !== dd) note({ where, what: '(b) FNV-1a over the device marks and ledger', fnv: hx(h), device_digest: hx(dd) });
        const c = new Uint8Array(K[i].memory.buffer, 0, S.W);
        if (Buffer.compare(Buffer.from(c), Buffer.from(d)) !== 0) { let b = 0; while (c[b] === d[b]) b++; note({ where, what: '(c) window', first_byte: '0x' + b.toString(16), kernel: c[b], device: d[b] }); }
      }
      if (stopAtFirst && out.diffs) { win.destroy(); return out; }
    }
  }
  win.destroy();
  return out;
}

{
  const t0 = performance.now(); const r = await nodeRun(pipes.main, '', false); r.ms = Math.round(performance.now() - t0);
  rec.node_run = r; const ok = r.diffs === 0; green = green && ok;
  say(`Node (Dawn): ${r.frames} frames (two windows, a = 1.0 and 0.9, 502 frames each: straight 300, zoom 202), ${r.windows_compared} windows of ${S.W} bytes and ${r.marks_bytes} mark bytes compared; ${r.diffs} differ -> ${ok ? 'EXACT' : 'RED first ' + JSON.stringify(r.first)} (${r.ms} ms)`);
  for (const [k, v] of Object.entries(r.pinned)) say(`  pinned end digest ${k}: ${v.device} ${v.equal ? '= pin' : '!= pin ' + v.pinned}`);
}
for (const [p, pipe, km] of [['PA-TIE', pipes.tie, ''], ['KM-PLANT', pipes.main, 'KM']]) {
  const r = await nodeRun(pipe, km, true); const caught = r.diffs > 0; green = green && caught;
  rec.plants[p] = { caught, first: r.first, frames_until_caught: r.frames };
  say(`plant ${p}: ${caught ? 'CAUGHT' : 'MISSED'} at ${JSON.stringify(r.first)}`);
}

// the kernel's per-frame values for the Chrome comparison: [frame result, digest lo, hi] per coin, in script order
const want = [];
{
  const K = COINS.map(() => new WebAssembly.Instance(new WebAssembly.Module(kwasm), {}).exports);
  for (const [, script] of SCRIPTS) {
    K.forEach((k, i) => k.init(Number(COINS[i])));
    for (const st of script) {
      if (st.view) K.forEach((k) => k.set_view(st.view[0], st.view[1]));
      for (const k of K) { const r = k.frame(st.n) >>> 0; const [lo, hi] = S.i64Words(k.digest()); want.push(r, lo, hi); }
    }
  }
}
async function chrome(shaderText, tag) {
  const prof = join(work, 'chrome-' + tag); rmSync(prof, { recursive: true, force: true }); mkdirSync(prof, { recursive: true });
  const page = readFileSync(join(H.here, 'browser/s0.html'));
  let ch; let done;
  const result = new Promise((r) => { done = r; });
  const srv = http.createServer((q, s) => {
    const u = new URL(q.url, 'http://x');
    if (u.pathname === '/result') { let b = ''; q.on('data', (d) => { b += d; }); q.on('end', () => { s.end(); done(JSON.parse(b)); }); return; }
    if (u.pathname === '/s0.html') { s.setHeader('content-type', 'text/html'); s.end(page); return; }
    if (u.pathname === '/s0.wgsl') { s.setHeader('content-type', 'text/plain'); s.end(shaderText); return; }
    s.statusCode = 404; s.end();
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  ch = spawn(CHROME, ['--headless=new', '--no-first-run', '--no-default-browser-check', '--enable-unsafe-webgpu', `--user-data-dir=${prof}`, `http://127.0.0.1:${srv.address().port}/s0.html`], { stdio: 'ignore' });
  const timer = setTimeout(() => done({ error: 'timeout after 900 s' }), 900000);
  const r = await result; clearTimeout(timer);
  ch.kill(); srv.close(); await new Promise((x) => setTimeout(x, 500)); rmSync(prof, { recursive: true, force: true });
  return r;
}
function compareChrome(r) {
  if (r.error) return { diffs: -1, first: r.error };
  let diffs = 0; let first = null; let n = 0;
  for (let j = 0; j < want.length / 3; j++) {
    const [fr, lo, hi, flo, fhi, trap] = r.vals.slice(6 * j, 6 * j + 6); n++;
    const bad = trap !== 0 || fr !== want[3 * j] || lo !== want[3 * j + 1] || hi !== want[3 * j + 2] || flo !== want[3 * j + 1] || fhi !== want[3 * j + 2];
    if (bad) { diffs++; if (!first) first = { index: j, kernel: [want[3 * j], S.hex64(want[3 * j + 1], want[3 * j + 2])], chrome: [fr, S.hex64(lo, hi), 'fnv ' + S.hex64(flo, fhi), 'trap ' + trap] }; }
  }
  return { diffs, first, frames: n };
}
{
  const cr = await chrome(code, 'main'); const c = compareChrome(cr);
  const shaOk = cr.shader_sha256 === rec.build.shader_sha256;
  rec.chrome_run = { adapter: cr.adapter, ua: cr.ua, shader_sha256_in_page: cr.shader_sha256, shader_equal: shaOk, frames: c.frames, diffs: c.diffs, first: c.first, ms: cr.ms };
  const ok = c.diffs === 0 && shaOk; green = green && ok;
  say(`Chrome: adapter ${JSON.stringify(cr.adapter)}; shader in page ${String(cr.shader_sha256).slice(0, 16)} ${shaOk ? "= Node's" : 'DIFFERS'}; ${c.frames} frames, frame result, digest() and FNV-1a of the read-back marks and ledger against the kernel: ${c.diffs} differ -> ${ok ? 'EXACT' : 'RED ' + JSON.stringify(c.first)}`);
  const cp = compareChrome(await chrome(codeTie, 'pc-tie')); const caught = cp.diffs > 0; green = green && caught;
  rec.plants['PC-TIE'] = { caught, diffs: cp.diffs, first: cp.first };
  say(`plant PC-TIE (Chrome given the PA-TIE shader): ${caught ? 'CAUGHT' : 'MISSED'}, ${cp.diffs} frames differ, first ${JSON.stringify(cp.first)}`);
}
rec.verdict = green ? 'GREEN' : 'RED';
say('G-D-MARKS ' + rec.verdict);

// ---- speed, measured beside the gate, deciding nothing
if (!args.includes('--no-speed')) {
  const sp = {};
  // WebAssembly, V8, one thread: straight a = 0.9, 300 x frame(1); with and without copying the mark bytes out
  const wasmTimes = (copy) => {
    const k = new WebAssembly.Instance(new WebAssembly.Module(kwasm), {}).exports; k.init(0.9);
    const t0 = performance.now(); let sink = 0;
    for (let f = 0; f < 300; f++) { const n = k.frame(1); if (copy) { const b = new Uint8Array(k.memory.buffer, S.MARKS, n * S.RECORD).slice(); sink += b[0]; } }
    return (performance.now() - t0) / 300;
  };
  for (let i = 0; i < 3; i++) { wasmTimes(false); wasmTimes(true); } // warm
  sp.wasm_ms_per_frame = Math.min(...[0, 1, 2, 3, 4].map(() => wasmTimes(false)));
  sp.wasm_ms_per_frame_with_marks_copy = Math.min(...[0, 1, 2, 3, 4].map(() => wasmTimes(true)));
  // GPU, one window: submit to completion per frame(1); and with the readback of the count and the mark bytes
  const gpuTimes = async (n, readback) => {
    const init = Array.from({ length: n }, () => new Uint8Array(S.W));
    const win = new S.S0Windows(dev, pipes.main, n, init);
    await win.call(S.S0_FN.init, S.f64Words(0.9), 0, n);
    await win.call(S.S0_FN.frame, [1, 0, 0]); // the first frame, not timed (pipeline warm)
    const t0 = performance.now();
    for (let f = 1; f < 300; f++) {
      await win.call(S.S0_FN.frame, [1, 0, 0]);
      if (readback) { const r = await win.results(); await win.range(S.MARKS, r[0] * S.RECORD); }
    }
    const ms = (performance.now() - t0) / 299; win.destroy(); return ms;
  };
  sp.gpu_ms_per_frame_1_window = await gpuTimes(1, false);
  sp.gpu_ms_per_frame_1_window_with_readback = await gpuTimes(1, true);
  sp.gpu_many = {};
  for (const n of [64, 256, 1024, 4096]) { const ms = await gpuTimes(n, false); sp.gpu_many[n] = { ms_per_dispatch: +ms.toFixed(3), frames_per_s: Math.round(n / (ms / 1000)) }; }
  sp.wasm_frames_per_s_1_thread = Math.round(1000 / sp.wasm_ms_per_frame);
  rec.speed = sp;
  say(`speed (straight a=0.9, frame(1), mean of 299 frames): WASM 1 thread ${sp.wasm_ms_per_frame.toFixed(4)} ms/frame (${sp.wasm_ms_per_frame_with_marks_copy.toFixed(4)} with the marks copied); GPU 1 window ${sp.gpu_ms_per_frame_1_window.toFixed(3)} ms/frame (${sp.gpu_ms_per_frame_1_window_with_readback.toFixed(3)} with the readback of count and marks)`);
  say(`  GPU / WASM time per frame: ${(sp.gpu_ms_per_frame_1_window / sp.wasm_ms_per_frame).toFixed(1)}x without readback, ${(sp.gpu_ms_per_frame_1_window_with_readback / sp.wasm_ms_per_frame_with_marks_copy).toFixed(1)}x with`);
  for (const [n, v] of Object.entries(sp.gpu_many)) say(`  GPU ${n} windows a dispatch: ${v.ms_per_dispatch} ms, ${v.frames_per_s} frames/s over all windows (WASM 1 thread ${sp.wasm_frames_per_s_1_thread} frames/s)`);
}
writeFileSync(join(outDir, 'marks_record.json'), JSON.stringify(rec, null, 1));
writeFileSync(join(outDir, 'marks_record.txt'), log.join('\n') + '\n');
process.exit(green ? 0 : 1);
