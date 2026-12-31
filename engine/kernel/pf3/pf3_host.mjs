// PRICE-FORM-3 (conformance/unify/PRICE_FORM3_STAKE.md, frozen 2026-12-31): one cell on the certified WASM kernel, on the
// CPU. The referee wrote the list; every point is the kernel's own l2_point; this host adds: on one thread, in list
// order, with Neumaier's compensation (PRICE-FORM-2's host rule), the plain sums beside them.
// usage: node pf3_host.mjs --wasm <f> --list <list.bin> --fac-k <k> --record <cell.json> [--out <outputs.bin>]
//          [--threads N] [--gates-only] [--plant q4|q4spoof|q5|q15]
//   --gates-only forms the count, the volume and the principal value from the list and evaluates no point
//   q4      the cell is run at the stencil factor above the one it states
//   q4spoof the same, and the header's read-back is replaced by the stated one
//   q5      the kernel's digest is not checked before the points are evaluated
//   q15     one quadrant's directions are left out of the principal value
// A kernel whose digest is not the certified one is recorded and not evaluated (exit 3), unless the plant is q5.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';

const H2 = 0x1F10000, OUT = H2 + 0x100, BLOCK = 4096;
const CERT = 'f48c20f79387a8f1edc15fb8a053f8d79d3e6f7ff939ccc35165be4cd21c74ac';
const FACS = [1, 0.5, 0.25, 0.125];

if (!isMainThread) {
  const { kbytes, fk, pts, outs, t, T, npts } = workerData;
  const X = new WebAssembly.Instance(new WebAssembly.Module(kbytes), {}).exports;
  X.l2_init();
  if (X.l2_world(0, 0, 0) !== 1 || X.l2_rule2(12, 6, 0.25, 6, 12, 6, 5, fk) !== 1) throw new Error('refused');
  const L = new Float64Array(pts), O = new Float64Array(outs);
  let done = 0;
  for (let b = t; b * BLOCK < npts; b += T) {
    const p1 = Math.min(npts, (b + 1) * BLOCK);
    for (let p = b * BLOCK; p < p1; p++) {
      X.l2_point(L[4 * p], L[4 * p + 1], L[4 * p + 2]);
      O.set(new Float64Array(X.memory.buffer, OUT, 10), 10 * p);
      done++;
    }
  }
  const v = new DataView(X.memory.buffer);
  parentPort.postMessage({ fac_k: v.getInt32(H2 + 140, true), fac: v.getFloat64(H2 + 112, true), refusals: X.l2_refusals(), points: done });
} else {
  const a = process.argv.slice(2);
  const opt = (k, d) => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : d; };
  const wasm = opt('--wasm'), listF = opt('--list'), fk = Number(opt('--fac-k')), outF = opt('--out', null), recF = opt('--record');
  const T = Number(opt('--threads', '4')), plant = opt('--plant', 'none'), gatesOnly = a.includes('--gates-only');
  if (!['none', 'q4', 'q4spoof', 'q5', 'q15'].includes(plant)) throw new Error('unknown plant');
  if (!(fk >= 0 && fk <= 3)) throw new Error('fac_k');
  const t0 = performance.now();
  const hex = (x) => { const b = Buffer.alloc(8); b.writeDoubleBE(x); return b.toString('hex'); };
  const neu = () => ({ s: 0, c: 0 });
  const add = (q, p) => { const t = q.s + p; if (Math.abs(q.s) >= Math.abs(p)) q.c += (q.s - t) + p; else q.c += (p - t) + q.s; q.s = t; };
  const val = (q) => q.s + q.c;

  // the kernel's bytes are read once: the digest is of the bytes every worker instantiates
  const kbytes = new Uint8Array(readFileSync(wasm));
  const kdig = createHash('sha256').update(kbytes).digest('hex');
  const buf = readFileSync(listF);
  const ldig = createHash('sha256').update(buf).digest('hex');
  if (buf.toString('latin1', 0, 8) !== 'PF3LIST1') throw new Error('not a list');
  const n = buf.readUInt32LE(8), lplant = buf.readUInt32LE(12), ndir = Number(buf.readBigUInt64LE(16)), npts = Number(buf.readBigUInt64LE(24));
  if (buf.length !== 32 + 40 * ndir + 36 * npts) throw new Error('the list\'s length');
  const pOff = 32 + 40 * ndir, per = n * n * n + 6 * n * n;
  if (ndir !== 24 * per) throw new Error('the list\'s directions');

  // the volume: the sum of the weights, in list order
  const vol = neu(); let volPlain = 0;
  for (let p = 0; p < npts; p++) { const W = buf.readDoubleLE(pOff + 32 * p + 24); add(vol, W); volPlain += W; }
  // the quadrupole's principal value over the first box's 24 n^2 directions
  const pv = [neu(), neu(), neu()];
  for (let c = 0; c < 24; c++) {
    if (plant === 'q15' && c === 0) continue; // PLANT Q15
    for (let ld = 0; ld < n * n; ld++) {
      const o = 32 + 40 * (c * per + ld), R = buf.readDoubleLE(o + 24), wpv = buf.readDoubleLE(o + 32);
      for (let j = 0; j < 3; j++) { const nj = buf.readDoubleLE(o + 8 * j); add(pv[j], wpv * (1 - 3 * nj * nj) * Math.log(R) / 4); }
    }
  }
  const rec = [['what', 'PRICE-FORM-3 cell: the certified kernel\'s l2_point at every point of the referee\'s list'],
    ['n', n], ['fac_k', fk], ['plant', plant], ['list_plant', lplant], ['points', npts], ['directions', ndir],
    ['kernel_sha256', kdig], ['list_sha256', ldig],
    ['vol_hex', hex(val(vol))], ['vol', val(vol).toFixed(13)], ['vol_plain_hex', hex(volPlain)],
    ['pv_hex', pv.map((q) => hex(val(q)))], ['pv', pv.map((q) => val(q).toExponential(3))]];
  const write = () => writeFileSync(recF, '{\n' + rec.map(([k, v]) => `"${k}": ${JSON.stringify(v)}`).join(',\n') + '\n}\n');

  const certified = kdig === CERT;
  if (gatesOnly || (!certified && plant !== 'q5')) {
    rec.push(['evaluated', false], ['secs', Number(((performance.now() - t0) / 1000).toFixed(1))]);
    write();
    console.log(`cell n=${n} fac_k=${fk} plant=${plant}: not evaluated (${gatesOnly ? 'gates only' : 'the kernel is not the certified one'}) points=${npts} vol=${val(vol).toFixed(12)}`);
    process.exit(gatesOnly ? 0 : 3);
  }

  const pts = new SharedArrayBuffer(32 * npts);
  new Uint8Array(pts).set(buf.subarray(pOff, pOff + 32 * npts));
  const outs = new SharedArrayBuffer(80 * npts);
  const runK = plant === 'q4' || plant === 'q4spoof' ? fk - 1 : fk; // PLANT Q4
  const res = await Promise.all(Array.from({ length: T }, (_, t) => new Promise((ok, bad) => {
    const wk = new Worker(fileURLToPath(import.meta.url), { workerData: { kbytes, fk: runK, pts, outs, t, T, npts } });
    wk.on('message', ok); wk.on('error', bad);
  })));
  if (plant === 'q4spoof') for (const r of res) { r.fac_k = fk; r.fac = FACS[fk]; }

  const L = new Float64Array(pts), O = new Float64Array(outs);
  let nonfinite = 0;
  for (let i = 0; i < O.length; i++) if (!Number.isFinite(O[i])) nonfinite++;
  const S = [neu(), neu(), neu()], SP = [0, 0, 0];
  for (let p = 0; p < npts; p++) {
    const W = L[4 * p + 3];
    for (let j = 0; j < 3; j++) { const term = W * (O[10 * p + j] - O[10 * p + 4 + j]); add(S[j], term); SP[j] += term; }
  }
  const ob = Buffer.from(new Uint8Array(outs));
  const odig = createHash('sha256').update(ob).digest('hex');
  if (outF) writeFileSync(outF, ob);
  const I = [0, 1, 2].map((j) => val(S[j]) + val(pv[j]));
  rec.push(['evaluated', true], ['outputs_sha256', odig], ['nonfinite', nonfinite],
    ['sum_hex', S.map((q) => hex(val(q)))], ['sum_plain_hex', SP.map(hex)],
    ['I_hex', I.map(hex)], ['I', I.map((v) => v.toFixed(13))], ['I_mean', ((I[0] + I[1] + I[2]) / 3).toFixed(13)],
    ['worker_fac_k', res.map((r) => r.fac_k)], ['worker_fac_hex', res.map((r) => hex(r.fac))],
    ['worker_refusals', res.map((r) => r.refusals)], ['worker_points', res.map((r) => r.points)],
    ['threads', T], ['secs', Number(((performance.now() - t0) / 1000).toFixed(1))]);
  write();
  console.log(`cell n=${n} fac=1/${1 << fk} plant=${plant} points=${npts} secs=${((performance.now() - t0) / 1000).toFixed(0)} vol=${val(vol).toFixed(12)} I=${I.map((v) => v.toFixed(11)).join(' ')} mean=${((I[0] + I[1] + I[2]) / 3).toFixed(11)}`);
}
