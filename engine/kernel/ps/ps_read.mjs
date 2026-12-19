// Line E's read on tier PS (SPEC_PARTNER_SPEED section 3; stake b7dc0d4c, amendments 1 to 3): Route R on region F of world
// P at a level, F3 at lambda = 1, every direction on the kernel, two worker threads (directions dealt d mod 2). The rate is
// measured first and the wall time printed before the read. The directions' 24 partials are summed in rising direction by
// Neumaier's compensated sum (ps_read.rs's order); delta_f^Y = -[(2 pi)^-3 PV + C_0^Y/(16 pi^2)], C_0^Y = -2/3, on the
// three axes and their mean; amendment 1's beside lines (factors 1, 3, 9 against 27) printed beside, no branch.
// usage: node ps_read.mjs <kernel_ps.wasm> <level> <out.json> [threads]
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const PSPART = 0x1F60200 / 8;
async function kernel(wasm, level) {
  const { instance } = await WebAssembly.instantiate(readFileSync(wasm), {});
  const X = instance.exports;
  if (X.l2_world(0, 0, 0) !== 1 || X.l2_level(level) !== 1) throw new Error('refused');
  X.h5e_init();
  if (X.h5e_form(3) !== 1 || X.ps_set(1.0, 0) !== 1) throw new Error('set refused');
  return X;
}

if (!isMainThread) {
  const { wasm, level, w, nt, buf } = workerData;
  const X = await kernel(wasm, level);
  const out = new Float64Array(buf);
  const nd = X.l2_ndir();
  for (let d = w; d < nd; d += nt) {
    const c = X.ps_dir(d);
    const p = new Float64Array(X.memory.buffer, PSPART * 8, 24);
    out.set(p, d * 25);
    out[d * 25 + 24] = c;
  }
  parentPort.postMessage('done');
} else {
  const [wasm, levelS, outPath, ntS] = process.argv.slice(2);
  const level = Number(levelS), nt = Number(ntS || '2');
  const X = await kernel(wasm, level);
  const nd = X.l2_ndir(), nr = X.l2_nrad();
  let t = performance.now(), cnt = 0;
  for (const d of [0, Math.floor(nd / 3), Math.floor((2 * nd) / 3)]) cnt += X.ps_dir(d);
  const rate = cnt / ((performance.now() - t) / 1000);
  console.log(`rate: ${rate.toFixed(1)} points a second a thread; level ${level}, ${nd} directions, ${nd * nr} points; wall ${(nd * nr / rate / nt / 3600).toFixed(2)} h on ${nt} threads`);
  const buf = new SharedArrayBuffer(nd * 25 * 8);
  const t0 = performance.now();
  await Promise.all(Array.from({ length: nt }, (_, w) => new Promise((res, rej) => {
    const wk = new Worker(new URL(import.meta.url), { workerData: { wasm, level, w, nt, buf } });
    wk.on('message', res); wk.on('error', rej);
  })));
  const secs = (performance.now() - t0) / 1000;
  const all = new Float64Array(buf);
  const s = new Float64Array(24), c = new Float64Array(24);
  let points = 0, bad = 0;
  for (let d = 0; d < nd; d++) {
    const k = all[d * 25 + 24];
    if (k !== nr) bad++;
    points += k;
    for (let i = 0; i < 24; i++) {
      const p = all[d * 25 + i], tt = s[i] + p;
      if (Math.abs(s[i]) >= Math.abs(p)) c[i] += (s[i] - tt) + p; else c[i] += (p - tt) + s[i];
      s[i] = tt;
    }
  }
  const tot = Array.from(s, (v, i) => v + c[i]);
  const hex = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); return b.getBigUint64(0).toString(16).padStart(16, '0'); };
  const tp3 = (2 * Math.PI) ** 3, c0y = -(2 / 3) / (16 * Math.PI * Math.PI);
  const x = [0, 1, 2].map((j) => -(tot[j] / tp3 + c0y));
  const mean = (x[0] + x[1] + x[2]) / 3;
  const rec = {
    tier: 'PS line E', lam: 1.0, form: 3, level, ndir: nd, nrad: nr, points, short_directions: bad, threads: nt, secs, rate,
    kernel: wasm.split('/').pop(), kernel_digest: createHash('sha256').update(readFileSync(wasm)).digest('hex'),
    tot: tot.map(hex), pv: [tot[0], tot[1], tot[2]], volume: tot[3], quad: [tot[4], tot[5], tot[6]], int_a: tot[7],
    x, x_mean: mean, x_mean_hex: hex(mean), beside: { P1: mean / 27, P3: (3 * mean) / 27, P9: (9 * mean) / 27 },
  };
  writeFileSync(outPath, JSON.stringify(rec, null, 1) + '\n');
  console.log(`line E, level ${level}: points ${points} (short directions ${bad}), ${secs.toFixed(1)} s; axes ${x.map((v) => v.toExponential(12)).join(' ')}; mean ${mean.toExponential(12)} (hex ${hex(mean)})`);
  console.log('DONE');
}
