// hand9_rays.mjs -- the electron's price on a layout of rays (SPEC_HAND9_RAYS.md; HAND9_AMEND3.md). The kernel's own point
// h5e_point (kernel_h9e.wasm) on worker threads; the host forms every place, every weight and every sum, in the binding order.
// usage: node hand9_rays.mjs <form> <lam> <plants> <threads> --layout path --order n [--inner i] [--polar a] [--panels p]
//        [--points] [--checkpoint path] [--wasm path]
import { readFileSync, existsSync, appendFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { PI, TWO_PI, sincos6, gaussLegendre } from './hand6_num.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const OUT = 0x1F50100;
const R1 = 0.5;
const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
const hex = (x) => { ff[0] = x; return '0x' + bb[0].toString(16).padStart(16, '0'); };
const unhex = (s) => { bb[0] = BigInt(s); return ff[0]; };

// section 2: the beat's scalar part s(k), the fifteen hops in P's order
const HOPS = [[2, 0, 1], [1, 2, 0], [0, 1, 2]].flatMap(([a, b, c]) => [[a, 0.5], [b, 0.5], [c, 1.0], [b, 0.5], [a, 0.5]]);
export function beatS(k0, k1, k2) {
  const k = [k0, k1, k2];
  let s = 1.0, a = 0.0, b = 0.0, c = 0.0;
  for (const [ax, al] of HOPS) {
    const [si, co] = sincos6(al * k[ax]);
    if (ax === 0) { const t = s * co - a * si; a = s * si + a * co; s = t; const u = b * co + c * si; c = c * co - b * si; b = u; }
    else if (ax === 1) { const t = s * co - b * si; b = s * si + b * co; s = t; const u = a * co - c * si; c = c * co + a * si; a = u; }
    else { const t = s * co - c * si; c = s * si + c * co; s = t; const u = a * co + b * si; b = b * co - a * si; a = u; }
  }
  return s;
}
// section 2: the fold along a unit vector
export function foldOf(n0, n1, n2) {
  const s = (r) => beatS((0.5 * r) * n0, (0.5 * r) * n1, (0.5 * r) * n2);
  let lo = 1.0, hi = 1.0, found = false;
  for (let i = 0; i < 60; i++) { hi = lo + 0.01; if (s(hi) <= 0.0) { found = true; break; } lo = hi; }
  if (!found) throw new Error('no fold');
  for (let i = 0; i < 80; i++) { const m = 0.5 * (lo + hi); if (s(m) > 0.0) lo = m; else hi = m; if (hi - lo < 1e-14) break; }
  return 0.5 * (lo + hi);
}
// section 1: the layout's cells in the file's order: the face, the side, the corner, the count of halvings toward the fold
export function readRays(text) {
  const L = text.split('\n').filter((l) => l !== '' && l[0] !== '#');
  if (L[0] !== 'rays' || L.length !== 97) throw new Error('not a layout of rays');
  const out = [];
  for (let b = 0; b < 96; b++) {
    const t = L[1 + b];
    let p = 0;
    const go = (l, i, j) => {
      if (p >= t.length) throw new Error(`the cell ${b} ends badly`);
      const ch = t[p++];
      if (ch === '+') { go(l + 1, 2 * i, 2 * j); go(l + 1, 2 * i, 2 * j + 1); go(l + 1, 2 * i + 1, 2 * j); go(l + 1, 2 * i + 1, 2 * j + 1); return; }
      const k = ch.charCodeAt(0) - 97;
      if (!(k >= 0 && k < 26)) throw new Error(`the cell ${b} ends badly`);
      const h = 1.0 / 2 ** (l + 1);
      out.push([b >> 4, h, -1.0 + h * i, -1.0 + h * j, k]);
    };
    go(0, (b >> 2) & 3, b & 3);
    if (p !== t.length) throw new Error(`the cell ${b} has text left over`);
  }
  return out;
}
// section 3: a unit's points, four numbers each (the place, the weight): a polar node of the inner ball (u < polar) or a cell
function unitPoints(u, c) {
  const out = [];
  if (u < c.polar) {
    const z = c.gp.nodes[u], s = Math.sqrt(1.0 - z * z), np = 2 * c.polar, wa = c.gp.weights[u] * (TWO_PI / np);
    for (let j = 0; j < np; j++) {
      const [sp, cp] = sincos6((TWO_PI * (j + 0.5)) / np);
      const n0 = s * cp, n1 = s * sp;
      for (let t = c.panels - 1; t >= 0; t--) {
        const hi = R1 / 2 ** t, half = 0.25 * hi, mid = 0.75 * hi;
        for (let q = 0; q < c.inner; q++) {
          const r = mid + half * c.gi.nodes[q];
          out.push(r * n0, r * n1, r * z, (wa * (half * c.gi.weights[q])) * (r * r));
        }
      }
    }
    return out;
  }
  const [f, h, u0, v0, k] = c.cells[u - c.polar], ax = f >> 1, e = [0.0, 0.0, 0.0], hh = 0.5 * h, { nodes: x, weights: w } = c.gn;
  for (let i = 0; i < c.order; i++) for (let j = 0; j < c.order; j++) {
    const a = u0 + hh * (x[i] + 1.0), b = v0 + hh * (x[j] + 1.0), q2 = (1.0 + a * a) + b * b, nn = Math.sqrt(q2);
    e[ax] = (f & 1 ? 1.0 : -1.0) / nn; e[(ax + 1) % 3] = a / nn; e[(ax + 2) % 3] = b / nn;
    const wa = ((hh * w[i]) * (hh * w[j])) / (q2 * nn), rf = foldOf(e[0], e[1], e[2]), len = rf - R1;
    for (let t = 0; t <= k; t++) {
      const lo = t === 0 ? 0.0 : len / 2 ** (k - t + 1), hi = len / 2 ** (k - t), half = 0.5 * (hi - lo);
      for (let q = 0; q < c.order; q++) {
        const r = rf - (lo + half * (x[q] + 1.0));
        out.push(r * e[0], r * e[1], r * e[2], (wa * (half * w[q])) * (r * r));
      }
    }
  }
  return out;
}
const rules = (c) => ({ ...c, gp: gaussLegendre(c.polar, -1.0, 1.0), gi: gaussLegendre(c.inner, -1.0, 1.0), gn: gaussLegendre(c.order, -1.0, 1.0) });

if (!isMainThread) {
  const c = rules(workerData.c), { form, lam, plants, wasm, next } = workerData, ctr = new Int32Array(next), todo = workerData.todo;
  const X = (await WebAssembly.instantiate(new WebAssembly.Module(readFileSync(wasm)), {})).exports;
  X.l2_init();
  if (X.l2_world(0, 0, 0) !== 1) throw new Error('the kernel refused P');
  X.h5e_init();
  if (X.h5e_form(form) !== 1 || X.h5e_set(lam, plants) !== 1) throw new Error('the kernel refused the form, the strength or the plants');
  const v = new Float64Array(X.memory.buffer, OUT, 3);
  for (;;) {
    const i = Atomics.add(ctr, 0, 1);
    if (i >= todo.length) break;
    const P = unitPoints(todo[i], c), S = [0.0, 0.0, 0.0, 0.0];
    for (let p = 0; p < P.length; p += 4) {
      if (X.h5e_point(P[p], P[p + 1], P[p + 2]) !== 1) throw new Error('the kernel refused a point');
      const w = P[p + 3];
      S[0] = S[0] + w * v[0]; S[1] = S[1] + w * v[1]; S[2] = S[2] + w * v[2]; S[3] = S[3] + w;
    }
    parentPort.postMessage([todo[i], P.length / 4, ...S.map(hex)]);
  }
  process.exit(0);
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const o = { inner: 8, polar: 16, panels: 12, wasm: join(here, 'kernel_h9e.wasm') }, pos = [], A = process.argv.slice(2);
  for (let i = 0; i < A.length; i++) {
    const a = A[i];
    if (['--order', '--inner', '--polar', '--panels'].includes(a)) o[a.slice(2)] = Number(A[++i]);
    else if (['--layout', '--checkpoint', '--wasm'].includes(a)) o[a.slice(2)] = A[++i];
    else if (a === '--points') o.points = true;
    else if (a.startsWith('--')) { console.error(`unknown option ${a}`); process.exit(2); }
    else pos.push(a);
  }
  const ok = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi;
  if (pos.length !== 4 || !o.layout || !ok(o.order, 1, 16) || !ok(o.inner, 1, 16) || !ok(o.polar, 1, 64) || !ok(o.panels, 1, 24)) { console.error('usage: node hand9_rays.mjs <form> <lam> <plants> <threads> --layout path --order n [--inner i] [--polar a] [--panels p] [--points] [--checkpoint path] [--wasm path]'); process.exit(2); }
  const [form, lam, plants, threads] = pos.map(Number);
  const body = readFileSync(o.layout, 'utf8').split('\n').filter((l) => l !== '' && l[0] !== '#').join('\n') + '\n';
  const c0 = { cells: readRays(body), order: o.order, inner: o.inner, polar: o.polar, panels: o.panels }, units = c0.polar + c0.cells.length;
  const tag = `form=${form} lam=${pos[1]} plants=${plants} layout=${createHash('sha256').update(body).digest('hex').slice(0, 16)} cells=${c0.cells.length} order=${o.order} inner=${o.inner} polar=${o.polar} panels=${o.panels}`;
  if (o.points) {
    const c = rules(c0), H = createHash('sha256');
    let n = 0, vol = 0.0;
    for (let u = 0; u < units; u++) { const P = Float64Array.from(unitPoints(u, c)); let s = 0.0; for (let p = 3; p < P.length; p += 4) s = s + P[p]; vol = vol + s; n += P.length / 4; H.update(new Uint8Array(P.buffer)); }
    console.log(`POINTS ${tag} points=${n} weight_bits=${hex(vol)} weight=${vol} sha256=${H.digest('hex')}`);
    process.exit(0);
  }
  const t0 = process.hrtime.bigint(), sums = new Array(units), cnt = new Array(units).fill(0), key = `key ${tag}`;
  if (o.checkpoint) {
    if (existsSync(o.checkpoint)) {
      const L = readFileSync(o.checkpoint, 'utf8').split('\n');
      if (L[0] !== key) throw new Error('the checkpoint is another run\'s');
      for (const l of L.slice(1)) { const t = l.split(' '); if (t.length === 7 && t[6] === '.') { sums[Number(t[0])] = t.slice(2, 6).map(unhex); cnt[Number(t[0])] = Number(t[1]); } }
    } else writeFileSync(o.checkpoint, key + '\n');
  }
  const todo = Array.from({ length: units }, (_, u) => u).filter((u) => !sums[u]), resumed = units - todo.length, next = new SharedArrayBuffer(4);
  if (todo.length) await Promise.all(Array.from({ length: Math.min(threads, todo.length) }, () => new Promise((res, rej) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { c: c0, form, lam, plants, wasm: o.wasm, next, todo } });
    w.on('message', ([u, n, ...s]) => { sums[u] = s.map(unhex); cnt[u] = n; if (o.checkpoint) appendFileSync(o.checkpoint, `${u} ${n} ${s.join(' ')} .\n`); });
    w.on('error', rej);
    w.on('exit', (x) => (x === 0 ? res() : rej(new Error(`a worker stopped with ${x}`))));
  })));
  const S = [0.0, 0.0, 0.0, 0.0], I = [0.0, 0.0, 0.0, 0.0];
  for (let u = 0; u < units; u++) { if (!sums[u]) throw new Error(`the unit ${u} is missing`); for (let q = 0; q < 4; q++) { S[q] = S[q] + sums[u][q]; if (u < c0.polar) I[q] = I[q] + sums[u][q]; } }
  const P3 = (TWO_PI * TWO_PI) * TWO_PI, C = 1.0 / ((24.0 * PI) * PI), X = [0, 1, 2].map((j) => -(S[j] / P3 + C)), d = ((X[0] + X[1]) + X[2]) / 3.0;
  console.log(`OK ${tag} points=${cnt.reduce((s, x) => s + x, 0)} ` + X.map((x, j) => `X${j}_bits=${hex(x)}`).join(' ') + ` D_bits=${hex(d)} ` + S.map((x, q) => `S${q}_bits=${hex(x)}`).join(' ') + ' ' + I.map((x, q) => `I${q}_bits=${hex(x)}`).join(' ') +
    ` X=${X.join(',')} delta_f=${d} weight=${S[3]} resumed=${resumed} threads=${threads} secs=${(Number(process.hrtime.bigint() - t0) / 1e9).toFixed(1)}`);
}
