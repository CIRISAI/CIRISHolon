// The L2 host (SPEC_L2.md section 3): one world's band integral at one level on the kernel, N instances in worker threads.
// Every direction's 24 partials and its count are returned; the main thread sums them in rising d by Neumaier's
// compensated sum, then applies the instrument's formulas. Prints one JSON record.
// usage: node l2run.mjs <kind> <mask> <offset> <level> [--threads N] [--wasm path] [--dirs a:b] [--partials file]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const here = dirname(fileURLToPath(import.meta.url));
const H2 = 0x1F10000, PART = H2 + 0x200;

if (!isMainThread) {
  const { wasm, kind, mask, off, level, d0, d1 } = workerData;
  const inst = await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(wasm)), {});
  const X = inst.exports;
  X.l2_init();
  if (X.l2_world(kind, mask, off) !== 1 || X.l2_level(level) !== 1) throw new Error('refused');
  const out = new Float64Array((d1 - d0) * 25);
  for (let d = d0; d < d1; d++) {
    const c = X.l2_dir(d);
    const p = new Float64Array(X.memory.buffer, PART, 24);
    const o = (d - d0) * 25;
    out.set(p, o);
    out[o + 24] = c;
  }
  parentPort.postMessage(out, [out.buffer]);
} else {
  const a = process.argv.slice(2);
  const opt = (k, dflt) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : dflt; };
  const [kind, mask, off, level] = a.slice(0, 4).map(Number);
  const threads = Number(opt('--threads', '4'));
  const wasm = opt('--wasm', join(here, 'kernel.wasm'));
  const inst = await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(wasm)), {});
  const X = inst.exports;
  X.l2_init();
  if (X.l2_world(kind, mask, off) !== 1 || X.l2_level(level) !== 1) throw new Error('refused');
  const ndir = X.l2_ndir(), nrad = X.l2_nrad();
  const [D0, D1] = opt('--dirs', `0:${ndir}`).split(':').map(Number);
  const t0 = performance.now();
  // chunks of directions handed out round-robin to `threads` workers, each worker one contiguous block per job
  const chunk = Math.max(1, Math.ceil((D1 - D0) / (threads * 8)));
  const jobs = [];
  for (let d = D0; d < D1; d += chunk) jobs.push([d, Math.min(D1, d + chunk)]);
  const results = new Array(jobs.length);
  let next = 0;
  await Promise.all(Array.from({ length: threads }, async () => {
    while (next < jobs.length) {
      const j = next++;
      const [d0, d1] = jobs[j];
      results[j] = await new Promise((res, rej) => {
        const w = new Worker(fileURLToPath(import.meta.url), { workerData: { wasm, kind, mask, off, level, d0, d1 } });
        w.once('message', res); w.once('error', rej);
      });
    }
  }));
  const s = new Float64Array(24), c = new Float64Array(24);
  let count = 0, dirs = 0, badCount = 0;
  const vols = new Float64Array(D1 - D0);
  for (let j = 0; j < jobs.length; j++) {
    const r = results[j];
    const n = jobs[j][1] - jobs[j][0];
    for (let k = 0; k < n; k++) {
      const o = k * 25;
      const cnt = r[o + 24];
      dirs++;
      if (cnt !== nrad) badCount++;
      count += cnt;
      vols[jobs[j][0] - D0 + k] = r[o + 3];
      for (let i = 0; i < 24; i++) {
        const p = r[o + i];
        const t = s[i] + p;
        if (Math.abs(s[i]) >= Math.abs(p)) c[i] += (s[i] - t) + p; else c[i] += (p - t) + s[i];
        s[i] = t;
      }
    }
  }
  const tot = Array.from(s, (x, i) => x + c[i]);
  const bb = new BigUint64Array(1), ff = new Float64Array(bb.buffer);
  const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };
  const tp3 = (2 * Math.PI) ** 3, c0 = 1 / (24 * Math.PI * Math.PI);
  const X_ = (pv) => -(pv / tp3 + c0);
  const rec = {
    kind, mask, off, level, ndir, nrad, dirs, points: count, dirs_with_wrong_count: badCount,
    secs: (performance.now() - t0) / 1000, threads,
    tot: tot.map(hex),
    pv: [tot[0], tot[1], tot[2]], x: [X_(tot[0]), X_(tot[1]), X_(tot[2])],
    pv_in: [tot[0] - tot[16], tot[1] - tot[17], tot[2] - tot[18]], pv_out: [tot[16], tot[17], tot[18]],
    vol: tot[3], quad: [tot[4], tot[5], tot[6]], core: [tot[8] / 6.39, tot[9] / 6.39, tot[10] / 6.39],
  };
  const pf = opt('--partials', null);
  if (pf) writeFileSync(pf, Buffer.from(vols.buffer));
  console.log(JSON.stringify(rec));
}
