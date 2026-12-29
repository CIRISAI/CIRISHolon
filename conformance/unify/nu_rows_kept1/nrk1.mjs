// NU-ROWS-KEPT-1 (conformance/unify/NU_ROWS_KEPT1_STAKE.md, frozen 701450b7d): host and driver, from HOP-READ-1's host
// (hop_read1/hr1.mjs) with the reader's axis as a stage argument, the stake's section 4 bar, the three added third blocks, line S,
// and no print of F, of R or of a difference of takes at a staked point in any gate.
// Line T runs on KEPT-READ-1's fork (kept_read1/kernel/fork.wasm, unchanged), its referee kr1ref; line S on kernel/rows.wasm (that
// fork + kernel/e2_rows.wat on a page of its own), its referee nrk1ref. Every hop block, walk, turn, mixture, fidelity and overlap
// is the kernel's; the host copies the kernel's own words between regions, makes the starts, draws the test numbers, and holds the
// bars and the branch tables.
//
// usage: node nrk1.mjs <stage> <axis: colour | line> <kr1ref> <nrk1ref> <scratch dir> [the read's words]
//   axis: colour (1, 1, 1)/sqrt 3, the stake's; line (1, 0, 1)/sqrt 2, HOP-READ-1's, the stage hreplay's alone
//   gates, line T: tfork hreplay axis turn hop hseries hplace reset hmix hmode hzero
//   gates, line S: rfork rbit rbeat rone rfirst rmode ; both: table
//   the read:      read ... <scratch dir> STAKED-READ [stop-S] [stop-T]     (run_read.sh, on the research lead's word)
import { readFileSync, writeFileSync, unlinkSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const [stage, axisName, REF_T, REF_S, scratch, ...words] = process.argv.slice(2);
const HERE = dirname(fileURLToPath(import.meta.url));
const KT = join(HERE, '..', 'kept_read1', 'kernel'), KS = join(HERE, 'kernel');
const HR = 0x1FC0000, HN = 0x20D0000;
const EPS = 2 ** -52;
const L = 16, NQ = 2 * L, N = 4 * L;
const COLOUR = [1 / Math.sqrt(3), 1 / Math.sqrt(3), 1 / Math.sqrt(3)];
const LINE = [1 / Math.SQRT2, 0, 1 / Math.SQRT2];
const AXES = { colour: COLOUR, line: LINE };
if (!AXES[axisName]) { console.log('the axis is colour or line'); process.exit(2); }
if ((axisName === 'line') !== (stage === 'hreplay')) { console.log(`stage ${stage} is not taken about the axis ${axisName}`); process.exit(2); }
const AXIS = AXES[axisName];
const FRAMES = [
  [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]],
  [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]],
  [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const BEAT = FRAMES.flat();
const PI = Math.PI;

const MODS = {};
const mod = (path) => (MODS[path] ||= new WebAssembly.Module(readFileSync(path)));
const fresh = (path) => new WebAssembly.Instance(mod(path), {}).exports;
const FORK = join(KT, 'fork.wasm'), ROWSK = join(KS, 'rows.wasm');
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const hx = (x) => bitsOf(x).toString(16).padStart(16, '0');
const fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + s), true); return d.getFloat64(0, true); };
const same = (a, b) => a.length === b.length && a.every((x, i) => bitsOf(x) === bitsOf(b[i]));
const dmax = (x, y) => x.reduce((m, v, i) => Math.max(m, Math.abs(v - y[i])), 0);
const e3 = (x) => x.toExponential(3);
const say = (s) => console.log(s);
let red = false;
const judge = (name, green, ...plants) => {
  const p = plants.every((x) => x === true);
  say(`${name} ${green === true ? 'GREEN' : 'RED'}; plant ${p ? 'CONVICTED' : 'NOT CONVICTED'}`); if (green !== true || !p) red = true;
};
function ok(r, K, what) { if (r !== 1 || K.sx_refusals() !== 0) { say(`REFUSED: ${what} returned ${r}, refusals ${K.sx_refusals()}`); process.exit(2); } }

// splitmix64, HOP-READ-1's seed
let SM = 0x118an;
function draw() { SM = (SM + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn; let z = SM; z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn; z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn; return z ^ (z >> 31n); }
const unif = () => Number(draw() >> 11n) / 2 ** 53;

// a referee's answer; its request and answer are removed once read
function referee(bin, req) {
  const fin = join(scratch, 'nrk1_req.txt'), fout = join(scratch, 'nrk1_ans.txt');
  writeFileSync(fin, req);
  try { execFileSync(bin, [fin, fout]); return readFileSync(fout, 'utf8').split(/\s+/).filter((x) => x.length).map(fromHex); }
  finally { for (const f of [fin, fout]) try { unlinkSync(f); } catch { /* not written */ } }
}

// ---- 2 by 2 algebra on stored words, and the bands (hop_read1/hr1.mjs) ----
const m2 = (w) => [[[w[0], w[1]], [w[2], w[3]]], [[w[4], w[5]], [w[6], w[7]]]];
const flat = (B) => B.flat(2);
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mmul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => cadd(cmul(A[i][0], B[0][j]), cmul(A[i][1], B[1][j]))));
const chain = (ms) => ms.reduce((B, M) => mmul(M, B)); // time order, the newest on the left
// the spin along the unit vector nh
function along(nh) {
  if (nh[2] > -0.5) { const a = [1 + nh[2], 0], b = [nh[0], nh[1]]; const nn = Math.hypot(a[0], b[0], b[1]); return [[a[0] / nn, 0], [b[0] / nn, b[1] / nn]]; }
  const a = [nh[0], -nh[1]], b = [1 - nh[2], 0]; const nn = Math.hypot(a[0], a[1], b[0]); return [[a[0] / nn, a[1] / nn], [b[0] / nn, 0]];
}
// the band e^(-i omega) of a stored su2 [[(w, -z), (-y, -x)], [(y, -x), (w, z)]]
function band(w8) {
  const z = -w8[1], y = w8[4], x = -w8[5]; const s = Math.hypot(x, y, z);
  return along([x / s, y / s, z / s]);
}
function eigRes(B, u) {
  const bu = [cadd(cmul(B[0][0], u[0]), cmul(B[0][1], u[1])), cadd(cmul(B[1][0], u[0]), cmul(B[1][1], u[1]))];
  const lam = cadd(cmul(bu[0], [u[0][0], -u[0][1]]), cmul(bu[1], [u[1][0], -u[1][1]]));
  return Math.max(Math.hypot(bu[0][0] - cmul(lam, u[0])[0], bu[0][1] - cmul(lam, u[0])[1]), Math.hypot(bu[1][0] - cmul(lam, u[1])[0], bu[1][1] - cmul(lam, u[1])[1]));
}
function bodies(path) {
  const b = readFileSync(path); let p = 8;
  const leb = () => { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return r; };
  while (p < b.length) { const id = b[p++], size = leb(), end = p + size;
    if (id === 10) { const n = leb(); const out = []; for (let i = 0; i < n; i++) { const sz = leb(); out.push(b.subarray(p, p + sz).toString('hex')); p += sz; } return out; }
    p = end; }
  throw new Error('no code section');
}

// ---- line T: the plane (HOP-READ-1's carrier) ----
const TB = 171, FIT0 = 22;
// the five staked blocks (k0, k2) at base k1 = 0; the first third block is kRow's
const THIRD = [[PI / 4, 0], [-PI / 4, 0], [0, PI / 4], [0, -PI / 4]], FIRST = [0, 0];
const nameK = (x) => { const s = Math.round(x * 8 / PI); return s === 0 ? '0' : `${s < 0 ? '-' : ''}pi/${8 / Math.abs(s)}`; };
const nameB = (b) => `(${b.map(nameK).join(', ')})`;
const member = (b, m) => ({ k: [b[0], 0, b[1]], m });
const MEMBERS = [...THIRD.flatMap((b) => [member(b, 2), member(b, 30)]), member(FIRST, 1), member(FIRST, 31)];
const CH = [0, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 6, 6, 6];
const placeF = (t, h) => (6 * t + CH[h]) % (2 * L);
const placeH = (t, h) => (2 * (3 * t + Math.floor(h / 5))) % (2 * L);
const uniform = (th) => ({ c: Array(15).fill(Math.cos(th)), s: Array(15).fill(Math.sin(th)) });
const EQ = uniform(PI / 60);
const BYSIZE = { c: BEAT.map(([, sz]) => Math.cos(PI * sz / 72)), s: BEAT.map(([, sz]) => Math.sin(PI * sz / 72)) };

// blocks on one instance: lists of sub-steps at base k, the axis the block stores, the plane across the middle axis
function blocks(path, lists, k, axis) {
  const K = fresh(path), dv = new DataView(K.memory.buffer), bq = [], stored = [];
  for (const fr of lists) {
    fr.forEach(([ax, sz], i) => { dv.setFloat64(HR + 0x100 + 16 * i, ax, true); dv.setFloat64(HR + 0x100 + 16 * i + 8, sz, true); });
    ok(K.sxr_subs(fr.length), K, 'sxr_subs');
    ok(K.sxr_blockm(L, k[0], k[1], k[2], 0, axis[0], axis[1], axis[2], 0, 1, 0), K, 'sxr_blockm');
    bq.push(new Float64Array(K.memory.buffer.slice(HR + 0x1000, HR + 0x1000 + NQ * 64)));
    stored.push(axisWords(K));
  }
  return { K, bq, stored };
}
const axisWords = (K) => Array.from(new Float64Array(K.memory.buffer.slice(HR + 40, HR + 64)));
const setup = (k, axis = AXIS) => blocks(FORK, FRAMES, k, axis);
const setupHop = (k, axis = AXIS) => blocks(FORK, BEAT.map((s) => [s]), k, axis);
const at = (S, r, m) => m2(S.bq[r].subarray(8 * m, 8 * m + 8));
const ALL = [...Array(15).keys()];
const hopBeat = (S, m, order = ALL) => chain(order.map((h) => at(S, h, m)));
const setBQ = (S, r) => new Float64Array(S.K.memory.buffer, HR + 0x1000, NQ * 8).set(S.bq[r]);
const rhoView = (S) => new Float64Array(S.K.memory.buffer, HR + 0x10000, 2 * N * N);
const t2View = (S) => new Float64Array(S.K.memory.buffer, HR + 0xD0000, 2 * N * N);
function setRho(S, arr) { rhoView(S).set(arr); ok(S.K.sxr_rho_set(), S.K, 'sxr_rho_set'); }
function startHop(S, mb) {
  const u = band(flat(hopBeat(S, mb.m))); const v = new Float64Array(2 * N); v.set(u.flat(), 4 * mb.m); return v;
}
// the hop series: per beat, each branch sign +1 then -1: hop h's block, then the turn at its place; the mixture; F.
// opts: placement 'F' | 'H'; plant 'none' | 'start' (each frame's turns at its start) | 'reset' (average after every hop) |
// 'keep2' (mixture every second beat); noWalk (hops off), place (a fixed place), log (every place passed to sxr_turn)
function hopSeries(S, psi, sh, T, opts = {}) {
  const plant = opts.plant || 'none', placeOf = opts.placement === 'H' ? placeH : placeF;
  const pl = (t, h) => (opts.place !== undefined ? opts.place : placeOf(t, h));
  const turn = (place, sign, h) => { if (opts.log) opts.log.push(place); ok(S.K.sxr_turn(place, sign, sh.c[h], sh.s[h]), S.K, 'sxr_turn'); };
  const hop = (h) => { if (!opts.noWalk) { setBQ(S, h); ok(S.K.sxr_walk(), S.K, 'sxr_walk'); } };
  setBQ(S, 0); new Float64Array(S.K.memory.buffer, HR + 0x3000, 2 * N).set(psi); ok(S.K.sxr_pure(), S.K, 'sxr_pure');
  const Fs = []; const span = plant === 'keep2' ? 2 : 1;
  for (let t = 0; t < T; t += span) {
    if (plant === 'reset') {
      for (let h = 0; h < 15; h++) {
        hop(h); const r0 = Float64Array.from(rhoView(S));
        turn(pl(t, h), 1, h); t2View(S).set(rhoView(S)); rhoView(S).set(r0);
        turn(pl(t, h), -1, h); ok(S.K.sxr_mixb(), S.K, 'sxr_mixb');
      }
    } else {
      const rho0 = Float64Array.from(rhoView(S));
      for (const sign of [1, -1]) {
        if (sign === -1) { t2View(S).set(rhoView(S)); rhoView(S).set(rho0); }
        for (let u = 0; u < span; u++) {
          if (plant === 'start') {
            for (let f = 0; f < 3; f++) {
              for (let j = 0; j < 5; j++) turn((2 * (3 * (t + u) + f)) % (2 * L), sign, 5 * f + j);
              for (let j = 0; j < 5; j++) hop(5 * f + j);
            }
          } else for (let h = 0; h < 15; h++) { hop(h); turn(pl(t + u, h), sign, h); }
        }
      }
      ok(S.K.sxr_mixb(), S.K, 'sxr_mixb');
    }
    const f = S.K.sxr_fid(); for (let u = 0; u < span; u++) Fs.push(f);
  }
  return Fs;
}
const hex = (a) => Array.from(a, hx).join(' ');
const refHop = (mb, psi, T, sh) => referee(REF_T, `hopseries ${L} ${hex(mb.k)} ${hex(AXIS)} F none ${T} ${hex(sh.c)} ${hex(sh.s)} ${hex(psi)}`);
// G a beat: minus the least-squares slope of ln F over beats 22 .. 171 (HOP-READ-1's own operations)
function Gb(Fs) { let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0; for (let t = FIT0; t <= TB; t++) { const v = Math.log(Fs[t - 1]); sx += t; sy += v; sxx += t * t; sxy += t * v; n++; } return -(n * sxy - sx * sy) / (n * sxx - sx * sx); }
const DELTA = (30 * N + 1) * EPS;
// section 4: a member's bar, beat by beat; G-BAR's count of the beats at which it does not exist
const refusedBeats = (Fs) => Fs.filter((f, i) => !(DELTA * (i + 1) < f)).length;
function zBar(Fs) {
  const n = TB - FIT0 + 1, tbar = (FIT0 + TB) / 2; let S2 = 0, z = 0;
  for (let t = FIT0; t <= TB; t++) S2 += (t - tbar) ** 2;
  for (let t = FIT0; t <= TB; t++) z += (Math.abs(t - tbar) / S2) * -Math.log1p(-DELTA * t / Fs[t - 1]);
  if (n !== 150) throw new Error('fit window');
  return z;
}

// ---- line S: the reader at every site ----
const ZR = 3000 * EPS;
const ROWS = {
  fastWith: [0, PI / 8, 0], fastAgainst: [0, -PI / 8, 0], thirdWith: [PI / 4, PI / 4, 0], thirdAgainst: [PI / 4, -PI / 4, 0], rest: [PI / 2, 0, PI / 2] };
// each row's four images, its own momentum first
const pm = (k1) => [[PI / 4, k1, 0], [-PI / 4, k1, 0], [0, k1, PI / 4], [0, k1, -PI / 4]];
const IMAGES = { thirdAgainst: pm(-PI / 4), thirdWith: pm(PI / 4), rest: [[PI / 2, 0, PI / 2], [-PI / 2, 0, PI / 2], [PI / 2, 0, -PI / 2], [-PI / 2, 0, -PI / 2]] };
const MOMENTA = [
  { row: 'fastWith', k: ROWS.fastWith, own: true }, { row: 'fastAgainst', k: ROWS.fastAgainst, own: true },
  ...['thirdWith', 'thirdAgainst', 'rest'].flatMap((row) => IMAGES[row].map((k, i) => ({ row, k, own: i === 0 })))];
// the row's fifteen hops: sxr_blockm's at m = 0 with the row's momentum as the base, in the fragment's kernel
function setupRow(k, path = ROWSK) {
  const S = blocks(path, BEAT.map((s) => [s]), k, AXIS);
  S.hops = S.bq.map((b) => Array.from(b.subarray(0, 8))); return S;
}
const rowBeat = (S, order = ALL) => chain(order.map((h) => m2(S.hops[h])));
const rowStart = (S) => band(flat(rowBeat(S)));
const other = (u) => [[-u[1][0], u[1][1]], [u[0][0], -u[0][1]]]; // the other band
// the fragment's two words: re and im of <W_- psi | W_+ psi>
function overlap(K, hops, c, s, axis, u) {
  new Float64Array(K.memory.buffer, HN + 0x1000, 120).set(hops.flat()); new Float64Array(K.memory.buffer, HN + 0x100, 4).set(u.flat());
  const r = K.nrk_rows(c, s, axis[0], axis[1], axis[2]), ref = new DataView(K.memory.buffer).getInt32(HN + 4, true);
  if (r !== 1 || ref !== 0) { say(`REFUSED: nrk_rows returned ${r}, refusals ${ref}`); process.exit(2); }
  return Array.from(new Float64Array(K.memory.buffer.slice(HN + 0x140, HN + 0x150)));
}
const recordOf = (K, hops, th, u) => -overlap(K, hops, Math.cos(th), Math.sin(th), COLOUR, u)[1];
// turns as (re, i, j, k): the beat's parts and the kept term (CornerRead.keptTerm), the host's own sum
const tmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2],
  p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const conjT = (p) => [p[0], -p[1], -p[2], -p[3]];
const hopT = ([a, n], k) => { const v = [Math.cos(n * k[a] / 2), 0, 0, 0]; v[a + 1] = Math.sin(n * k[a] / 2); return v; };
function kept(k) {
  let P = [1, 0, 0, 0]; const C = [0, 0, 0];
  for (const s of BEAT) { P = tmul(hopT(s, k), P); const x = tmul(conjT(P), tmul([0, 1, 1, 1], P)); for (let b = 0; b < 3; b++) C[b] += x[b + 1]; }
  return { term: C[0] * P[1] + C[1] * P[2] + C[2] * P[3], sin: Math.hypot(P[1], P[2], P[3]) };
}
// Lean's closed forms (NuWeakRead.frame0, frame1, frame2)
function frameT(r, [a, b, c]) {
  const { cos, sin } = Math, re = cos(a) * cos(b) * cos(c);
  return [[re, sin(a) * cos(b) * cos(c), sin(b) * cos(c), sin(c)], [re, sin(a), sin(b) * cos(c) * cos(a), sin(c) * cos(a)], [re, sin(a) * cos(b), sin(b), sin(c) * cos(a) * cos(b)]][r];
}
const su2 = ([w, x, y, z]) => [w, -z, -y, -x, y, -x, w, z];
const RECOUNT = () => Object.fromEntries(JSON.parse(readFileSync(join(HERE, '../../../study/forward/words.read/runs/recount.json'), 'utf8')).rows.map((r) => [r.row, r.kept_term]));
const R1 = (mo, th, table) => { const o = kept(mo.k); return 2 * th * (mo.own ? table[mo.row] : o.term) / (Math.sqrt(3) * o.sin); };

// ---- the branch functions (section 5): signs +1, -1, 0 within the bar ----
const sgn = (x, bar) => (x > bar ? 1 : x < -bar ? -1 : 0);
const NR = 'NOT-READ';
const lineS = (w, a, r) => (r === -1 && w === -1 && a === 1 ? 'S-RULE' : r === -1 && w === 1 && a === -1 ? 'S-AGAINST' : 'S-OTHER');
const lineT = (d1, d3) => (d1 !== 1 || d3 === 0 ? 'T-NEITHER' : d3 === 1 ? 'T-AGAINST' : 'T-RULE');
const lineC = (v) => { const t = v.reduce((a, b) => a + b, 0); return t === -4 ? 'WHOLE-ON' : t === 4 ? 'WHOLE-OFF' : 'PARTS'; };
const lineCT = (v) => { const t = v.reduce((a, b) => a + b, 0); return t === 4 ? 'ALL-MINUS' : t === -4 ? 'ALL-PLUS' : 'MIXED'; };
// on: R(thirdWith) < -z_R ; over: D1 > z1
function lineM(CA, CT, on, over) {
  if (CA === NR || CT === NR) return NR;
  if (CA === 'PARTS') return 'ROW-PARTS';
  if (!over) return 'ROW-CONTROL';
  if (CA === 'WHOLE-ON') return CT === 'ALL-MINUS' ? 'ROW-KILL' : 'ROW-SPLIT';
  return CT !== 'ALL-PLUS' ? 'ROW-SPLIT' : on ? 'ROW-TABLE' : 'ROW-OFF';
}
function lineV(S, T) {
  if (S === NR || T === NR) return NR;
  if (S === 'S-OTHER' || T === 'T-NEITHER') return 'NEITHER-TABLE';
  return (S === 'S-RULE') === (T === 'T-RULE') ? (S === 'S-RULE' ? 'RULE-TABLE' : 'AGAINST-TABLE') : 'SPLIT';
}

// ================================ the stages ================================
if (stage === 'tfork') {
  const want = '3b92a91706097a91c65cc8f420a1e41bc9292c12060e24dea2ccbc50b6bfdcdd';
  const sha = (f) => createHash('sha256').update(readFileSync(join(KT, f))).digest('hex');
  const got = sha('fork.wasm'), plant = sha('plant_read.wasm');
  say(`G-FORK: fork.wasm ${got}; KEPT-READ-1's ${want}; plant_read.wasm ${plant}`);
  judge('G-FORK', got === want, plant !== want);
} else if (stage === 'hreplay') {
  // HOP-READ-1's own axis and two pairs: words already on record
  const g = (b, m, sh) => { const mb = member(b, m), S = setupHop(mb.k); return Gb(hopSeries(S, startHop(S, mb), sh, TB)); };
  const d = (b, m, sh) => hx(g(b, 32 - m, sh) - g(b, m, sh));
  const D3 = '3f526e7b485532ea', D1 = '3f7f8a21bd0f5041', half = uniform(PI / 120);
  const a = d(THIRD[0], 2, EQ), c = d(FIRST, 1, EQ), pa = d(THIRD[0], 2, half), pc = d(FIRST, 1, half);
  say(`G-REPLAY-H: axis (1, 0, 1)/sqrt 2: D3 [${a}] against [${D3}], D1 [${c}] against [${D1}]; plant (theta_h = pi/120): D3 ${pa === D3 ? 'the same' : 'differs'}, D1 ${pc === D1 ? 'the same' : 'differs'}`);
  judge('G-REPLAY-H', a === D3 && c === D1, pa !== D3, pc !== D1);
} else if (stage === 'axis') {
  // the block's three axis words after each of the fifteen sxr_blockm of every staked series; no beat is run. The read stage reads
  // them back again at each series' end.
  const count = (axis) => { let n = 0; for (const mb of MEMBERS) n += setupHop(mb.k, axis).stored.filter((w) => same(w, COLOUR)).length; return n; };
  const g = count(AXIS), p = count(LINE), all = 15 * MEMBERS.length;
  say(`G-AXIS: ${MEMBERS.length} staked series, 15 blocks each: ${g} of ${all} hold 1 / Math.sqrt(3) [${hx(1 / Math.sqrt(3))}] on each of the three words; plant (the axis (1, 0, 1)/sqrt 2) ${p} of ${all}`);
  judge('G-AXIS', g === all, p < all);
} else if (stage === 'turn') {
  let eq = true, big = 0, places = 0, plantSign = true, plantMix = true; const c = Math.cos(PI / 60), s = Math.sin(PI / 60);
  for (let d = 0; d < 32; d++) {
    const k = [unif() * PI, 0, unif() * PI], sign = d % 2 ? -1 : 1, odd = (d >> 1) % 2;
    const sigma2 = 2 * (Number(draw() % 32n) - 16) + odd; places += odd;
    const rho = Float64Array.from({ length: 2 * N * N }, () => unif() - 0.5), t2 = Float64Array.from({ length: 2 * N * N }, () => unif() - 0.5);
    const S = setup(k); setBQ(S, 0); setRho(S, rho);
    ok(S.K.sxr_turn(sigma2, sign, c, s), S.K, 'sxr_turn'); const kern = Array.from(rhoView(S));
    const ask = (sg) => referee(REF_T, `turn ${L} ${hex(k)} ${hex(AXIS)} ${sigma2} ${sg} ${hx(c)} ${hx(s)} ${hex(rho)}`);
    const r = ask(sign); eq = eq && same(kern, r); big = Math.max(big, dmax(kern, r));
    if (d < 4) plantSign = plantSign && !same(kern, ask(-sign));
    setRho(S, rho); t2View(S).set(t2); ok(S.K.sxr_mixb(), S.K, 'sxr_mixb'); const km = Array.from(rhoView(S));
    const rm = referee(REF_T, `mixb ${L} ${hex(rho)} ${hex(t2)}`); eq = eq && same(km, rm); big = Math.max(big, dmax(km, rm));
    if (d < 4) plantMix = plantMix && !same(km, Array.from(rho));
  }
  say(`G-TURN: 32 drawn densities (${places} odd places, 16 of each sign), sxr_turn about colour's axis and sxr_mixb against kr1ref: ${eq ? 'bit-equal on every word' : 'DIFFER'}, largest difference ${e3(big)}; plants: the sign turned ${plantSign ? 'differs' : 'EQUAL'}, the weights 1 and 0 ${plantMix ? 'differ' : 'EQUAL'}`);
  judge('G-TURN', eq, plantSign, plantMix);
} else if (stage === 'hop') {
  let worst = 0; const tol = 40 * EPS, diff = (A, B) => dmax(flat(A), flat(B)); const five = (r) => [0, 1, 2, 3, 4].map((j) => 5 * r + j);
  for (const b of [...THIRD, FIRST]) { const k = [b[0], 0, b[1]], Sh = setupHop(k), Sf = setup(k);
    for (let r = 0; r < 3; r++) for (let m = 0; m < NQ; m++) worst = Math.max(worst, diff(hopBeat(Sh, m, five(r)), at(Sf, r, m))); }
  const plant = (b, order) => { const k = [b[0], 0, b[1]]; return diff(hopBeat(setupHop(k), 2, order), at(setup(k), 0, 2)); };
  const p1 = plant(THIRD[0], [1, 0, 2, 3, 4]), p2 = plant(THIRD[2], [0, 2, 1, 3, 4]);
  say(`G-HOP: largest word difference, five hops' product against the frame block (5 blocks x 3 frames x 32 modes) ${e3(worst)} against ${e3(tol)}; plants at m = 2: hops 0 and 1 swapped on ${nameB(THIRD[0])} ${e3(p1)}, hops 1 and 2 swapped on ${nameB(THIRD[2])} ${e3(p2)}`);
  judge('G-HOP', worst <= tol, p1 > tol, p2 > tol);
} else if (stage === 'hseries') {
  let eq = true, big = 0, plant = true;
  for (const b of [THIRD[0], THIRD[2]]) {
    const mb = member(b, 2), S = setupHop(mb.k), psi = startHop(S, mb);
    const kern = hopSeries(S, psi, EQ, 2), rf = refHop(mb, psi, 2, EQ);
    eq = eq && same(kern, rf); big = Math.max(big, dmax(kern, rf));
    plant = plant && !same(hopSeries(setupHop(mb.k), psi, EQ, 2, { plant: 'start' }), rf);
  }
  say(`G-SERIES: 2 beats at m = 2 of the blocks ${nameB(THIRD[0])} and ${nameB(THIRD[2])}, F of the kernel against kr1ref: ${eq ? 'bit-equal' : 'DIFFER'}, largest difference ${e3(big)}; plant (each frame's five turns at its start) ${plant ? 'differs on both' : 'EQUAL on one'}`);
  judge('G-SERIES', eq, plant);
} else if (stage === 'hplace') {
  // recorded with the turn at zero: the places do not depend on it
  const mb = member(THIRD[0], 2), C = [0, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 6, 6, 6];
  const rec = (placement) => { const S = setupHop(mb.k), log = []; hopSeries(S, startHop(S, mb), uniform(0), 2, { placement, log }); return log; };
  const want = [0, 1].flatMap((t) => [0, 1].flatMap(() => C.map((c) => (6 * t + c) % 32)));
  const eq = (x) => x.length === want.length && x.every((v, i) => v === want[i]); const a = rec('F'), p = rec('H');
  say(`G-PLACE: ${a.length} places recorded at sxr_turn over two beats, both branches; the first branch's: ${[...a.slice(0, 15), ...a.slice(30, 45)].join(' ')}; plant (the plane held for the frame) ${eq(p) ? 'EQUAL' : 'differs'}`);
  judge('G-PLACE', eq(a), !eq(p));
} else if (stage === 'reset' || stage === 'hmix') {
  const mb = member(THIRD[0], 2), tol = 10 * N * EPS, beats = stage === 'reset' ? 1 : 2, psi = startHop(setupHop(mb.k), mb);
  const run = (sh, plant) => { const X = setupHop(mb.k); hopSeries(X, psi, sh, beats, { noWalk: true, place: 6, plant }); return Array.from(rhoView(X)); };
  const one = { c: [Math.cos(PI / 4), ...Array(14).fill(1)], s: [Math.sin(PI / 4), ...Array(14).fill(0)] };
  const a = run(EQ), b = run(one), p = run(EQ, stage === 'reset' ? 'reset' : 'keep2'), name = stage === 'reset' ? 'G-RESET' : 'G-MIX';
  say(`${name}: hops off, plane held, ${beats} beat${beats > 1 ? 's' : ''}: largest word difference ${e3(dmax(a, b))} against ${e3(tol)}; plant (${stage === 'reset' ? 'the average after every hop' : 'the reader kept across both'}) ${e3(dmax(p, b))}`);
  judge(name, dmax(a, b) <= tol, dmax(p, b) > tol);
} else if (stage === 'hmode') {
  let worst = 0; const tol = 64 * EPS;
  for (const mb of MEMBERS) { const S = setupHop(mb.k); worst = Math.max(worst, eigRes(hopBeat(S, mb.m), band(flat(hopBeat(S, mb.m))))); }
  const k = member(THIRD[0], 2).k, p = eigRes(hopBeat(setupHop(k), 2), band(flat(at(setup(k), 0, 2))));
  say(`G-MODE-T: ${MEMBERS.length} starts, largest eigen residual ${e3(worst)} against ${e3(tol)}; plant (the frame's band at m = 2) ${e3(p)}`);
  judge('G-MODE-T', worst <= tol, p > tol);
} else if (stage === 'hzero') {
  const off = (mb, th, axis) => { const S = setupHop(mb.k, axis); return Math.max(...hopSeries(S, startHop(S, mb), uniform(th), TB).map((f) => Math.abs(f - 1))); };
  const worst = Math.max(...MEMBERS.map((mb) => off(mb, 0, AXIS))), p = off(member(THIRD[0], 2), PI / 120, LINE), tol = DELTA * TB;
  say(`G-ZERO: ${MEMBERS.length} members, ${TB} beats, largest |F - 1| at theta_h = 0 ${e3(worst)} against ${e3(tol)}; plant (pi/120 about (1, 0, 1)/sqrt 2) ${e3(p)}`);
  judge('G-ZERO', worst <= tol, p > tol);
} else if (stage === 'rfork') {
  const bf = bodies(FORK), br = bodies(ROWSK), bp = bodies(join(KS, 'plant_rowread.wasm'));
  const n = (x) => bf.filter((b, i) => b === x[i]).length;
  say(`G-ROW-FORK: fork.wasm ${bf.length} function bodies, ${n(br)} of them byte for byte in rows.wasm, which has ${br.length}; plant (plant_read.wasm's body) ${n(bp)}`);
  judge('G-ROW-FORK', n(br) === bf.length && br.length > bf.length, n(bp) < bf.length);
} else if (stage === 'rbit') {
  // 32 drawn sets: the hops of 16 are sxr_blockm's at a drawn momentum, of 16 drawn words; axis, angle and start drawn
  const K = fresh(ROWSK), P = fresh(join(KS, 'plant_minus.wasm')); let eq = true, big = 0, plant = 0;
  for (let d = 0; d < 32; d++) {
    const v = [0, 1, 2].map(() => unif() - 0.5), vn = Math.hypot(...v), axis = v.map((x) => x / vn), th = unif() * PI;
    const q = [0, 1, 2, 3].map(() => unif() - 0.5), qn = Math.hypot(...q), u = [[q[0] / qn, q[1] / qn], [q[2] / qn, q[3] / qn]];
    const hops = d % 2 ? Array.from({ length: 15 }, () => Array.from({ length: 8 }, () => 2 * unif() - 1)) : setupRow([0, 1, 2].map(() => (2 * unif() - 1) * PI)).hops;
    const c = Math.cos(th), s = Math.sin(th), a = overlap(K, hops, c, s, axis, u);
    const r = referee(REF_S, `rows ${hx(c)} ${hx(s)} ${hex(axis)} ${hex(u.flat())} ${hex(hops.flat())}`);
    eq = eq && same(a, r); big = Math.max(big, dmax(a, r)); if (!same(overlap(P, hops, c, s, axis, u), r)) plant++;
  }
  say(`G-ROW-BIT: 32 drawn sets, both words of the fragment against nrk1ref: ${eq ? 'bit-equal' : 'DIFFER'}, largest difference ${e3(big)}; plant (the - branch's sign turned) differs at ${plant} of 32`);
  judge('G-ROW-BIT', eq, plant === 32);
} else if (stage === 'rbeat') {
  const tol = 405 * EPS; let bad = 0, worst = 0; const p = { d4fast: [], d4third: [], d1rest: [], f0third: [] };
  for (const mo of MOMENTA) {
    const S = setupRow(mo.k), want = su2(tmul(frameT(2, mo.k), tmul(frameT(1, mo.k), frameT(0, mo.k))));
    const off = (order) => dmax(flat(rowBeat(S, order)), want), d = off(ALL); worst = Math.max(worst, d); if (!(d <= tol)) bad++;
    const drop = (h) => off(ALL.filter((x) => x !== h)), f0 = [0, 1, 2, 3, 4];
    if (mo.row.startsWith('fast')) p.d4fast.push(drop(3)); else if (mo.row === 'rest') p.d1rest.push(drop(0));
    else { p.d4third.push(drop(3)); p.f0third.push(off([...f0, ...f0, ...f0])); }
  }
  const lo = (a) => Math.min(...a);
  say(`G-ROW-BEAT: ${MOMENTA.length} momenta, ${bad} red; largest word difference, fifteen hops against Lean's three frames ${e3(worst)} against ${e3(tol)}; plants, the least over their momenta: fourth hop dropped, fast rows ${lo(p.d4fast).toFixed(3)}, third rows and images ${lo(p.d4third).toFixed(3)}; first hop dropped, rest row and images ${lo(p.d1rest).toFixed(3)}; frame 0 at all three places, third rows and images ${lo(p.f0third).toFixed(3)}`);
  judge('G-ROW-BEAT', bad === 0, ...Object.values(p).map((a) => a.length > 0 && lo(a) > tol));
} else if (stage === 'rone') {
  const id = Array(15).fill([1, 0, 0, 0, 0, 0, 1, 0]), u = along(COLOUR);
  const r = (f, th) => recordOf(fresh(join(KS, f)), id, th, u);
  const d = Math.max(Math.abs(r('rows.wasm', PI / 60) - 1), Math.abs(r('rows.wasm', PI / 180) - 0.5)), p = Math.abs(r('plant_fourteen.wasm', PI / 60) - 1);
  say(`G-ROW-ONE: hops off, A's eigenspinor at +1: largest distance from 1 at pi/60 and from 1/2 at pi/180 ${e3(d)} against ${e3(ZR)}; plant (fourteen turns, pi/60) ${e3(p)}`);
  judge('G-ROW-ONE', d <= ZR, p > ZR);
} else if (stage === 'rfirst') {
  // green or red and nothing else (section 8)
  const th = PI / 6000, x = 30 * th, tol = (Math.sinh(x) - x) + ZR, table = RECOUNT();
  const off = (mo, f, ang) => { const S = setupRow(mo.k, join(KS, f)); return Math.abs(recordOf(S.K, S.hops, ang, rowStart(S)) - R1(mo, th, table)); };
  const own = MOMENTA.find((mo) => mo.row === 'thirdAgainst' && mo.own);
  judge('G-ROW-FIRST', MOMENTA.every((mo) => off(mo, 'rows.wasm', th) <= tol), off(own, 'plant_frame.wasm', 5 * th) > tol);
} else if (stage === 'rmode') {
  const tol = 64 * EPS; let worst = 0;
  for (const mo of MOMENTA) { const S = setupRow(mo.k); worst = Math.max(worst, eigRes(rowBeat(S), rowStart(S))); }
  const S = setupRow(ROWS.thirdWith), p = eigRes(rowBeat(S), band(flat(rowBeat(S, [0, 1, 2, 3, 4]))));
  say(`G-MODE-S: ${MOMENTA.length} starts, largest eigen residual ${e3(worst)} against ${e3(tol)}; plant (the frame's band at thirdWith) ${e3(p)}`);
  judge('G-MODE-S', worst <= tol, p > tol);
} else if (stage === 'table') {
  // section 5's tables written a second time, one predicate a branch: exactly one holds in each case, and it is the host's branch
  const sg = [1, -1, 0], cross = (...ls) => ls.reduce((a, l) => a.flatMap((x) => l.map((y) => [...x, y])), [[]]), four = cross(sg, sg, sg, sg);
  const every = (v, x) => v.every((y) => y === x);
  const TS = { 'S-RULE': (w, a, r) => w < 0 && a > 0 && r < 0, 'S-AGAINST': (w, a, r) => w > 0 && a < 0 && r < 0 };
  TS['S-OTHER'] = (...v) => !TS['S-RULE'](...v) && !TS['S-AGAINST'](...v);
  const TT = { 'T-AGAINST': (d1, d3) => d1 > 0 && d3 > 0, 'T-RULE': (d1, d3) => d1 > 0 && d3 < 0 };
  TT['T-NEITHER'] = (...v) => !TT['T-AGAINST'](...v) && !TT['T-RULE'](...v);
  const TC = { 'WHOLE-ON': (...v) => every(v, -1), 'WHOLE-OFF': (...v) => every(v, 1), PARTS: (...v) => !every(v, -1) && !every(v, 1) };
  const TCT = { 'ALL-MINUS': (...v) => every(v, 1), 'ALL-PLUS': (...v) => every(v, -1), MIXED: (...v) => !every(v, 1) && !every(v, -1) };
  const read = (a, t) => a !== NR && t !== NR, whole = (a) => a === 'WHOLE-ON' || a === 'WHOLE-OFF';
  const TM = {
    [NR]: (a, t) => !read(a, t), 'ROW-PARTS': (a, t) => read(a, t) && a === 'PARTS', 'ROW-CONTROL': (a, t, on, over) => read(a, t) && whole(a) && !over,
    'ROW-KILL': (a, t, on, over) => over && a === 'WHOLE-ON' && t === 'ALL-MINUS', 'ROW-TABLE': (a, t, on, over) => over && a === 'WHOLE-OFF' && t === 'ALL-PLUS' && on,
    'ROW-OFF': (a, t, on, over) => over && a === 'WHOLE-OFF' && t === 'ALL-PLUS' && !on,
    'ROW-SPLIT': (a, t, on, over) => read(a, t) && over && ((a === 'WHOLE-ON' && t !== 'ALL-MINUS') || (a === 'WHOLE-OFF' && t !== 'ALL-PLUS')) };
  const pair = (l, x, y) => l.some(([p, q]) => p === x && q === y);
  const TV = {
    [NR]: (s, t) => !read(s, t), 'RULE-TABLE': (s, t) => pair([['S-RULE', 'T-RULE']], s, t), 'AGAINST-TABLE': (s, t) => pair([['S-AGAINST', 'T-AGAINST']], s, t),
    SPLIT: (s, t) => pair([['S-RULE', 'T-AGAINST'], ['S-AGAINST', 'T-RULE']], s, t), 'NEITHER-TABLE': (s, t) => read(s, t) && (s === 'S-OTHER' || t === 'T-NEITHER') };
  const bad = (cases, f, T) => cases.filter((v) => { const hit = Object.keys(T).filter((b) => T[b](...v)); return hit.length !== 1 || hit[0] !== f(...v); }).length;
  const c = (f) => (...v) => f(v), B = [true, false], CAs = [NR, 'WHOLE-ON', 'WHOLE-OFF', 'PARTS'], CTs = [NR, 'ALL-MINUS', 'ALL-PLUS', 'MIXED'];
  const Sc = cross(sg, sg, sg), Tc = cross(sg, sg), Mc = cross(CAs, CTs, B, B), Vc = cross([NR, 'S-RULE', 'S-AGAINST', 'S-OTHER'], [NR, 'T-RULE', 'T-AGAINST', 'T-NEITHER']);
  const runs = [['S', Sc, lineS, TS], ['T', Tc, lineT, TT], ['CA', four, c(lineC), TC], ['CW', four, c(lineC), TC], ['CR', four, c(lineC), TC], ['CT', four, c(lineCT), TCT], ['M', Mc, lineM, TM], ['V', Vc, lineV, TV]];
  const got = runs.map(([n, cs, f, T]) => [n, cs.length, bad(cs, f, T)]);
  // the plants: the function under the fault goes red on the table, and lands where the stake says
  const flip1 = (f) => (a, b, x, d) => f([-a, b, x, d]);
  const p = [
    bad(Sc, (w, a, r) => lineS(a, w, r), TS) > 0 && lineS(1, -1, -1) === 'S-AGAINST' && lineS(-1, 1, -1) === 'S-RULE',
    bad(Tc, (d1, d3) => lineT(d1, -d3), TT) > 0 && lineT(1, 1) === 'T-AGAINST' && lineT(1, -1) === 'T-RULE',
    ...[lineC, lineCT].map((f, i) => bad(four, flip1(f), i ? TCT : TC) > 0 && f([1, -1, -1, -1]) === (i ? 'MIXED' : 'PARTS') && f([-1, 1, 1, 1]) === (i ? 'MIXED' : 'PARTS')),
    bad(Mc, (a, t, on) => lineM(a, t, on, true), TM) > 0 && lineM('WHOLE-ON', 'ALL-MINUS', true, true) === 'ROW-KILL' && lineM('WHOLE-ON', 'ALL-MINUS', true, false) === 'ROW-CONTROL'];
  say(`G-TABLE: ${got.map(([n, m, b]) => `${n} ${m - b} of ${m}`).join(', ')}; plants: the third pair's members exchanged (S ${p[0]}, T ${p[1]}), one sign turned under a WHOLE row (CA, CW, CR ${p[2]}; CT ${p[3]}), D1 within its bar under ROW-KILL gives ROW-CONTROL (${p[4]})`);
  judge('G-TABLE', got.every(([, , b]) => b === 0) && got.map(([, m]) => m).join() === '27,9,81,81,81,81,64,16', ...p);
} else if (stage === 'read') {
  if (words[0] !== 'STAKED-READ') { say('REFUSED: the read is taken on the research lead\'s word, through run_read.sh'); process.exit(2); }
  const stopS = words.includes('stop-S'), stopT = words.includes('stop-T'), out = [];
  let S = NR, T = NR, CA = NR, CW = NR, CR = NR, CT = NR, on = false, over = false;
  if (stopS) out.push('LINE S: NOT-READ (a gate of its own is red)');
  else {
    const K = fresh(ROWSK), table = RECOUNT(), recs = MOMENTA.map((mo) => { const Q = setupRow(mo.k), u = rowStart(Q); return { ...mo, hops: Q.hops, u, R: recordOf(K, Q.hops, PI / 60, u) }; });
    const own = (row) => recs.find((r) => r.row === row && r.own), fw = own('fastWith'), fa = own('fastAgainst');
    const swap = (r) => recordOf(K, r.hops, PI / 60, other(r.u)), fast = (a, b) => a > ZR && b < -ZR;
    say(`G-FAST: R(fastWith) ${fw.R.toFixed(12)}, R(fastAgainst) ${fa.R.toFixed(12)}, against z_R ${e3(ZR)}`);
    const g = fast(fw.R, fa.R), p = !fast(swap(fw), swap(fa)); judge('G-FAST', g, p);
    if (!g || !p) out.push('LINE S: NOT-READ (G-FAST)');
    else {
      const s = (r) => sgn(r.R, ZR), rowS = (row) => recs.filter((r) => r.row === row).map(s);
      for (const r of recs) {
        const a = s(r), even = !r.row.startsWith('third'), bit = (v) => (a === 0 ? 'within the bar' : v ? 'on' : 'off');
        out.push(`  R ${r.row.padEnd(12)} (${r.k.map(nameK).join(', ')})${r.own ? ' own' : ''}: ${r.R.toFixed(15)} [${hx(r.R)}] sign ${a}; weak bit ${bit(a < 0)}; beside: R_1 ${R1(r, PI / 60, table).toFixed(6)}, the bit with the beat's sign ${bit(even === (a < 0))}`);
      }
      S = lineS(s(own('thirdWith')), s(own('thirdAgainst')), s(own('rest'))); on = s(own('thirdWith')) === -1;
      CA = lineC(rowS('thirdAgainst')); CW = lineC(rowS('thirdWith')); CR = lineC(rowS('rest'));
    }
  }
  if (stopT) out.push('LINE T: NOT-READ (a gate of its own is red)');
  else {
    let refused = 0, axisRed = 0;
    const run = (mb, sh = EQ, placement = 'F') => { const Q = setupHop(mb.k), Fs = hopSeries(Q, startHop(Q, mb), sh, TB, { placement }); if (!same(axisWords(Q.K), COLOUR)) axisRed++; return Fs; };
    const main = MEMBERS.map((mb) => ({ ...mb, Fs: run(mb) })); for (const m of main) refused += refusedBeats(m.Fs);
    const Z = setupHop(MEMBERS[0].k), zero = refusedBeats(hopSeries(Z, new Float64Array(2 * N), EQ, 1));
    say(`G-AXIS at the read: ${main.length - axisRed} of ${main.length} series end with colour's axis stored`); if (axisRed) red = true;
    say(`G-BAR: ${refused} beats refused of ${main.length * TB}; plant (a zero start) ${zero} of 1`);
    judge('G-BAR', refused === 0, zero === 1);
    if (refused || zero !== 1 || axisRed) out.push('LINE T: NOT-READ (G-BAR or G-AXIS)');
    else {
      const diff = (p, m) => ({ d: Gb(m) - Gb(p), z: zBar(p) + zBar(m) });
      const show = (tag, x) => out.push(`  ${tag}: ${x.d.toExponential(9)} [${hx(x.d)}] bar ${x.z.toExponential(4)} sign ${sgn(x.d, x.z)}`);
      const by = (x, pl, mi) => out.push(`    ${sgn(x.d, x.z) === 1 ? `more from ${mi}` : sgn(x.d, x.z) === -1 ? `more from ${pl}` : 'no member beyond the bar'}`);
      const signs = [];
      THIRD.forEach((b, i) => { const x = diff(main[2 * i].Fs, main[2 * i + 1].Fs); signs.push(sgn(x.d, x.z)); show(`D3 on the block ${nameB(b)}`, x);
        by(x, 'k1 = +pi/4, on the beat the member moving against the read', 'k1 = -pi/4, on the beat the member moving with the read'); });
      const d1 = diff(main[8].Fs, main[9].Fs); show('D1', d1); by(d1, 'fastWith, k1 = +pi/8', 'fastAgainst, k1 = -pi/8');
      T = lineT(sgn(d1.d, d1.z), signs[0]); CT = lineCT(signs); over = sgn(d1.d, d1.z) === 1;
      for (const m of main) out.push(`  beside, F at beats 1, 22, 171: ${nameB([m.k[0], m.k[2]])} m = ${m.m}: ${[1, 22, 171].map((t) => m.Fs[t - 1].toFixed(12)).join(' ')}`);
      for (let i = 0; i < main.length; i += 2) { const x = Math.log(main[i].Fs[TB - 1]) - Math.log(main[i + 1].Fs[TB - 1]); out.push(`  beside, the pair's difference of -ln F(171), - less +: ${nameB([main[i].k[0], main[i].k[2]])}: ${x.toExponential(9)} [${hx(x)}]`); }
      for (const [tag, sh, pl] of [['the plane held for the frame', EQ, 'H'], ['shares by hop size, pi size / 72', BYSIZE, 'F']]) {
        const a = run(member(THIRD[0], 2), sh, pl), b = run(member(THIRD[0], 30), sh, pl);
        if (refusedBeats(a) + refusedBeats(b)) out.push(`  beside, D3 on ${nameB(THIRD[0])}, ${tag}: refused`); else show(`beside, D3 on ${nameB(THIRD[0])}, ${tag}`, diff(a, b));
      }
    }
  }
  out.forEach(say);
  for (const [n, v] of Object.entries({ S, T, CA, CW, CR, CT, M: lineM(CA, CT, on, over), V: lineV(S, T) })) say(`BRANCH ${n}: ${v}`);
} else { say('unknown stage'); process.exit(2); }
process.exit(red ? 1 : 0);
