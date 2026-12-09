// SPEC_S1X amendment 4 (XR3 (1)): the runner for the moved host (holon-kernel-ref/examples/mr1x.rs). It reads the host's missing
// requests (`<key> <request>` a line), computes each on a fresh instance of the kernel, and appends `<key> <answer words>` to the
// table. Requests:
//   S <spec> <ch> <h> <beats> <psi: 2n words> <sigma2 x beats>   VEC <- psi, sxr_pure; per period sxr_read, sxr_walk, sxr_fid
//   R <spec> <ch> <sigma2> <h> <rho: 2n^2 words>                 RHO <- rho, sxr_rho_set, sxr_read; RHO read back
//   B, D: campaign 131's requests, as holon-kernel-ref/examples/br1ref.rs states them
//   P <spec> <sigma2> <h>                                         VEC <- e_0, sxr_pure, sxr_read(A); PHI read back (2 nq words)
//   <spec> = L k0 k1 k2 place ax0 ax1 ax2 nsubs (axis size) x nsubs
// Any refused call, or a refusal count above zero at the record's end, stops the runner red: no answer is written for it.
// usage: node mr1_run.mjs <missing> <table> [threads] [kernel.wasm]          exit 0 all answered, 1 a record refused
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const here = dirname(fileURLToPath(import.meta.url));
const HR = 0x1FC0000;

function compute(MOD, line) {
  const sp = line.indexOf(' ');
  const key = line.slice(0, sp);
  const t = line.slice(sp + 1).split(' ');
  const K = new WebAssembly.Instance(MOD, {}).exports;
  const dv = () => new DataView(K.memory.buffer);
  const f64 = (w) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + w), true); return d.getFloat64(0, true); };
  const bits = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true).toString(16); };
  const put = (addr, words) => { const d = dv(); words.forEach((w, i) => d.setBigUint64(addr + 8 * i, BigInt('0x' + w), true)); };
  const get = (addr, count) => { const d = dv(); const o = new Array(count); for (let i = 0; i < count; i++) o[i] = d.getBigUint64(addr + 8 * i, true).toString(16); return o; };
  const ok = (r, what) => { if (r !== 1) throw new Error(`${what} refused`); };
  let i = 0;
  const kind = t[i++];
  const l = +t[i++];
  const k = [f64(t[i++]), f64(t[i++]), f64(t[i++])];
  const place = +t[i++];
  const ax = [f64(t[i++]), f64(t[i++]), f64(t[i++])];
  const ns = +t[i++];
  put(HR + 0x100, t.slice(i, i + 2 * ns)); i += 2 * ns;
  ok(K.sxr_subs(ns), 'sxr_subs');
  ok(K.sxr_block(l, k[0], k[1], k[2], place, ax[0], ax[1], ax[2]), 'sxr_block');
  const n = dv().getInt32(HR + 16, true), nq = dv().getInt32(HR + 12, true);
  let out;
  if (kind === 'S') {
    const ch = +t[i++], h = f64(t[i++]), beats = +t[i++];
    put(HR + 0x3000, t.slice(i, i + 2 * n)); i += 2 * n;
    ok(K.sxr_pure(), 'sxr_pure');
    out = new Array(beats);
    for (let b = 0; b < beats; b++) {
      ok(K.sxr_read(ch, +t[i + b], h), 'sxr_read');
      ok(K.sxr_walk(), 'sxr_walk');
      out[b] = bits(K.sxr_fid());
    }
    i += beats;
  } else if (kind === 'B') {
    // campaign 131's request (holon-kernel-ref/examples/br1ref.rs): every beat each read of the token, then the walk; the
    // series of sum_{i in g} <v_i| rho |v_i>, then <v_j| rho |v_j> after the last beat
    const ch = +t[i++], h = f64(t[i++]), beats = +t[i++];
    const psi = t.slice(i, i + 2 * n); i += 2 * n;
    const m = +t[i++];
    const vs = []; for (let j = 0; j < m; j++) { vs.push(t.slice(i, i + 2 * n)); i += 2 * n; }
    const g = +t[i++]; const gi = t.slice(i, i + g).map(Number); i += g;
    put(HR + 0x3000, psi);
    ok(K.sxr_pure(), 'sxr_pure');
    out = [];
    for (let b = 0; b < beats; b++) {
      for (const s2 of t[i + b].split(',')) ok(K.sxr_read(ch, +s2, h), 'sxr_read');
      ok(K.sxr_walk(), 'sxr_walk');
      let acc = 0;
      for (const j of gi) { put(HR + 0x3000, vs[j]); acc += K.sxr_fid(); }
      out.push(bits(acc));
    }
    i += beats;
    for (const v of vs) { put(HR + 0x3000, v); out.push(bits(K.sxr_fid())); }
  } else if (kind === 'D') {
    const ch = +t[i++], s2 = +t[i++];
    put(HR + 0x3000, t.slice(i, i + 2 * n)); i += 2 * n;
    ok(K.sxr_pure(), 'sxr_pure');
    ok(K.sxr_deriv(ch, s2), 'sxr_deriv');
    out = [bits(K.sxr_fid_out())];
  } else if (kind === 'R') {
    const ch = +t[i++], s2 = +t[i++], h = f64(t[i++]);
    put(HR + 0x10000, t.slice(i, i + 2 * n * n)); i += 2 * n * n;
    ok(K.sxr_rho_set(), 'sxr_rho_set');
    ok(K.sxr_read(ch, s2, h), 'sxr_read');
    out = get(HR + 0x10000, 2 * n * n);
  } else if (kind === 'P') {
    const s2 = +t[i++], h = f64(t[i++]);
    const e0 = new Array(2 * n).fill('0'); e0[0] = '3ff0000000000000';
    put(HR + 0x3000, e0);
    ok(K.sxr_pure(), 'sxr_pure');
    ok(K.sxr_read(0, s2, h), 'sxr_read');
    out = get(HR + 0x2000, 2 * nq);
  } else throw new Error('unknown request ' + kind);
  if (i !== t.length) throw new Error(`request ${kind} has ${t.length - i} words left over`);
  if (K.sx_refusals() !== 0) throw new Error(`refusals ${K.sx_refusals()}`);
  if (K.memory.buffer.byteLength / 65536 !== 1785) throw new Error('memory not 1785 pages');
  return key + ' ' + out.join(' ');
}

if (isMainThread) {
  const [missing, table, thr = '8', wasm = join(here, '..', 'kernel.wasm')] = process.argv.slice(2);
  const lines = readFileSync(missing, 'utf8').split('\n').filter((x) => x.length);
  const nt = Math.max(1, Math.min(+thr, lines.length));
  let done = 0, red = null, live = nt;
  const part = Array.from({ length: nt }, (_, w) => lines.filter((_, j) => j % nt === w));
  for (let w = 0; w < nt; w++) {
    const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm, lines: part[w] } });
    wk.on('message', (m) => {
      if (m.err) { red = red || m.err; return; }
      appendFileSync(table, m.rows.join('\n') + '\n');
      done += m.rows.length;
    });
    wk.on('exit', () => {
      if (--live === 0) {
        console.log(`mr1_run: ${done} of ${lines.length} records answered on ${wasm}${red ? '; RED: ' + red : ''}`);
        process.exit(red ? 1 : 0);
      }
    });
  }
} else {
  const MOD = new WebAssembly.Module(readFileSync(workerData.wasm));
  let rows = [];
  for (const line of workerData.lines) {
    try { rows.push(compute(MOD, line)); } catch (e) { parentPort.postMessage({ err: `${line.slice(0, 60)}: ${e.message}` }); break; }
    if (rows.length >= 16) { parentPort.postMessage({ rows }); rows = []; }
  }
  if (rows.length) parentPort.postMessage({ rows });
}
