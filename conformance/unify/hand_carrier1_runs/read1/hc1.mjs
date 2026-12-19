// HAND-CARRIER-1 read 1 (conformance/unify/HAND_CARRIER1_STAKE.md, frozen 6845c609, sections 6 and 9): HOP-READ-1's host
// (hop_read1/hr1.mjs, sha256 46f51229...) with the fresh schedule added; the fork unchanged. The fresh schedule is the one
// G-RESET's plant builds: at each hop h of beat t, hop h's block, then a fresh reader: the turn at the hop's place (F) on a copy
// with sign +1 and on the density with sign -1, and the mixture (the average) after every hop. Its turn is
// theta_h = (1/2) arccos(1 - lambda), passed as c = sqrt(1 - lambda/2), s = sqrt(lambda/2). The referee kr1ref gains the same
// schedule (hopseries, plant token fresh). New stages: fseries (G-SERIES-H on the fresh schedule), freset (G-RESET-F),
// replayh1 (G-REPLAY-H1), frange (G-RANGE-F), fzero (G-ZERO at G-RANGE-F's T), fread (line C at one lambda); the last three take
// lambda as a fifth argument, read as the literal f64. Amendment 1 (1fff8951): T = 171, G-RANGE-F reads F_min > 0 with a
// zeroed-start plant, no 0.25 refusal, Delta_L and Delta_1L printed beside. HOP-READ-1's text follows, its stages unchanged.
//
// HOP-READ-1 (conformance/unify/HOP_READ1_STAKE.md, frozen 44a2e349): KEPT-READ-1's host (kept_read1/kr1.mjs) with the hop
// schedule added; the fork unchanged. KEPT-READ-1's text follows.
// KEPT-READ-1 (conformance/unify/KEPT_READ1_STAKE.md, frozen f520bbae; amendment 1 b3a90279): host and driver on the fork
// (kernel/fork.wasm: lane R's certified 53116cda + NU-DOSE-1's e0_blockm.wat + kernel/e1_kept.wat). Every walk, read, turn,
// mixture and fidelity is the kernel's; the host copies the kernel's own words between its regions (BQ of the three frames,
// the branch densities), draws the test inputs, and holds the bars and the branch table. The referee is kr1ref (holon-kernel-ref,
// branch kernel/kept-read1): the same requests, answered in Rust.
//
// usage: node kr1.mjs <stage> <kernel dir> <referee binary> <scratch dir>
//   stages: bit (G-TURN, G-BIT), series (G-SERIES, G-PLACE), fork, beat, kept, mix, fresh, replay, mode, range, zero, read
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

const [stage, kdir, ref, scratch, lamArg] = process.argv.slice(2);
const HR = 0x1FC0000;
const EPS = 2 ** -52;
const L = 16, NQ = 2 * L, N = 4 * L;
const NREAD = [1 / Math.SQRT2, 0, 1 / Math.SQRT2];
const FRAMES = [
  [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]],
  [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]],
  [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const TH = Math.PI / 12, C12 = Math.cos(TH), S12 = Math.sin(TH);
const MODS = {};
const mod = (name) => (MODS[name] ||= new WebAssembly.Module(readFileSync(join(kdir, name + '.wasm'))));
const fresh = (name = 'fork') => new WebAssembly.Instance(mod(name), {}).exports;
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const hx = (x) => bitsOf(x).toString(16).padStart(16, '0');
const fromHex = (s) => { const d = new DataView(new ArrayBuffer(8)); d.setBigUint64(0, BigInt('0x' + s), true); return d.getFloat64(0, true); };
const say = (s) => console.log(s);
let red = false;
const judge = (name, green, plant) => { say(`${name} ${green ? 'GREEN' : 'RED'}; plant ${plant ? 'CONVICTED' : 'NOT CONVICTED'}`); if (!green || !plant) red = true; };
function ok(r, K, what) { if (r !== 1 || K.sx_refusals() !== 0) { say(`REFUSED: ${what} returned ${r}, refusals ${K.sx_refusals()}`); process.exit(2); } }

// one instance holding the three frames' blocks at base k (plane across the middle axis, a = (0, 1, 0))
function setup(k, kname = 'fork') {
  const K = fresh(kname);
  const dv = new DataView(K.memory.buffer);
  const bq = [];
  for (const fr of FRAMES) {
    fr.forEach(([ax, sz], i) => { dv.setFloat64(HR + 0x100 + 16 * i, ax, true); dv.setFloat64(HR + 0x100 + 16 * i + 8, sz, true); });
    ok(K.sxr_subs(fr.length), K, 'sxr_subs');
    ok(K.sxr_blockm(L, k[0], k[1], k[2], 0, NREAD[0], NREAD[1], NREAD[2], 0, 1, 0), K, 'sxr_blockm');
    bq.push(new Float64Array(K.memory.buffer.slice(HR + 0x1000, HR + 0x1000 + NQ * 64)));
  }
  return { K, dv, bq };
}
const setBQ = (S, r) => new Float64Array(S.K.memory.buffer, HR + 0x1000, NQ * 8).set(S.bq[r]);
const rhoView = (S) => new Float64Array(S.K.memory.buffer, HR + 0x10000, 2 * N * N);
const t2View = (S) => new Float64Array(S.K.memory.buffer, HR + 0xD0000, 2 * N * N);
function setRho(S, arr) { rhoView(S).set(arr); ok(S.K.sxr_rho_set(), S.K, 'sxr_rho_set'); }
function setVec(S, psi) { new Float64Array(S.K.memory.buffer, HR + 0x3000, 2 * N).set(psi); }

// splitmix64, seed 0x118a, fixed before any run
let SM = 0x118an;
function draw() { SM = (SM + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn; let z = SM; z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn; z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn; return z ^ (z >> 31n); }
const unif = () => Number(draw() >> 11n) / 2 ** 53;

function referee(req) {
  const fin = join(scratch, 'kr1_req.txt'), fout = join(scratch, 'kr1_ans.txt');
  writeFileSync(fin, req);
  execFileSync(ref, [fin, fout]);
  return readFileSync(fout, 'utf8').split(/\s+/).filter((x) => x.length).map(fromHex);
}
const same = (a, b) => a.length === b.length && a.every((x, i) => bitsOf(x) === bitsOf(b[i]));


const TWO_PI = 2 * Math.PI;
const MEMBERS = {
  third_plus: { k: [Math.PI / 4, 0, 0], m: 2 },
  third_minus: { k: [Math.PI / 4, 0, 0], m: 30 },
  first_plus: { k: [0, 0, 0], m: 1 },
  first_minus: { k: [0, 0, 0], m: 31 },
};
const sig = (b) => (2 * b) % (2 * L);
// a stored 2 by 2 (8 words) as [[[re, im], ..], ..]
const m2 = (w) => [[[w[0], w[1]], [w[2], w[3]]], [[w[4], w[5]], [w[6], w[7]]]];
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mmul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => cadd(cmul(A[i][0], B[0][j]), cmul(A[i][1], B[1][j]))));
const frameM = (S, r, m) => m2(S.bq[r].subarray(8 * m, 8 * m + 8));
const frameOf = (S, r, m) => Array.from(S.bq[r].subarray(8 * m, 8 * m + 8));
// the beat matrix at index m: frames applied in the order rs, the newest on the left
function beatOf(S, m, rs) { let B = frameM(S, rs[0], m); for (let i = 1; i < 3; i++) B = mmul(frameM(S, rs[i], m), B); return B; }
// the band e^(-i omega) of a stored su2 [[(w, -z), (-y, -x)], [(y, -x), (w, z)]] (NU-DOSE-1's band)
function band(w8) {
  const w = w8[0], z = -w8[1], y = w8[4], x = -w8[5];
  const s = Math.hypot(x, y, z); const nh = [x / s, y / s, z / s]; let u;
  if (nh[2] > -0.5) { const a = [1 + nh[2], 0], b = [nh[0], nh[1]]; const nn = Math.hypot(a[0], b[0], b[1]); u = [[a[0] / nn, 0], [b[0] / nn, b[1] / nn]]; }
  else { const a = [nh[0], -nh[1]], b = [1 - nh[2], 0]; const nn = Math.hypot(a[0], a[1], b[0]); u = [[a[0] / nn, a[1] / nn], [b[0] / nn, 0]]; }
  return { u, nh, cosw: w };
}
const flat = (B) => [B[0][0][0], B[0][0][1], B[0][1][0], B[0][1][1], B[1][0][0], B[1][0][1], B[1][1][0], B[1][1][1]];
// the member's start: the band of its beat matrix, as a block vector (or the 2-spinor when spinor is asked)
function start(S, mb, spinor = false) {
  const u = band(flat(beatOf(S, mb.m, [0, 1, 2]))).u;
  if (spinor) return u;
  const v = new Float64Array(2 * N); v[4 * mb.m] = u[0][0]; v[4 * mb.m + 1] = u[0][1]; v[4 * mb.m + 2] = u[1][0]; v[4 * mb.m + 3] = u[1][1];
  return v;
}
function eigRes(B, u) {
  const bu = [cadd(cmul(B[0][0], u[0]), cmul(B[0][1], u[1])), cadd(cmul(B[1][0], u[0]), cmul(B[1][1], u[1]))];
  const lam = cadd(cmul(bu[0], [u[0][0], -u[0][1]]), cmul(bu[1], [u[1][0], -u[1][1]]));
  return Math.max(Math.hypot(bu[0][0] - cmul(lam, u[0])[0], bu[0][1] - cmul(lam, u[0])[1]), Math.hypot(bu[1][0] - cmul(lam, u[1])[0], bu[1][1] - cmul(lam, u[1])[1]));
}
// the series: F at each beat's end. mode kept | kept2 | kept1 (one turn a beat, G-KEPT's closed form) | fresh | read
function series(S, psi, mode, sched, c, s, h, T, opts = {}) {
  const fr = (b) => { const r = b % 3; return sched === 'beat' ? r : sched === 'f0' ? 0 : [0, 2, 1][r]; };
  const pl = (b) => (opts.place !== undefined ? opts.place : (sig(b) + (opts.shift || 0)) % (2 * L));
  setBQ(S, 0); setVec(S, psi); ok(S.K.sxr_pure(), S.K, 'sxr_pure');
  const Fs = []; const span = mode === 'kept2' ? 2 : 1;
  for (let t = 0; t < T; t += span) {
    if (mode === 'kept' || mode === 'kept2' || mode === 'kept1') {
      const rho0 = Float64Array.from(rhoView(S));
      for (const sign of [1, -1]) {
        if (sign === -1) { t2View(S).set(rhoView(S)); rhoView(S).set(rho0); }
        for (let u = 0; u < span; u++) for (let r = 0; r < (mode === 'kept1' ? 1 : 3); r++) {
          const b = 3 * (t + u) + r; setBQ(S, fr(b));
          ok(S.K.sxr_turn(pl(b), sign, c, s), S.K, 'sxr_turn');
          if (!opts.noWalk) ok(S.K.sxr_walk(), S.K, 'sxr_walk');
        }
      }
      ok(S.K.sxr_mixb(), S.K, 'sxr_mixb');
    } else if (mode === 'fresh') {
      for (let r = 0; r < 3; r++) {
        const b = 3 * t + r; setBQ(S, fr(b));
        const rho0 = Float64Array.from(rhoView(S));
        ok(S.K.sxr_turn(pl(b), 1, c, s), S.K, 'sxr_turn'); t2View(S).set(rhoView(S)); rhoView(S).set(rho0);
        ok(S.K.sxr_turn(pl(b), -1, c, s), S.K, 'sxr_turn'); ok(S.K.sxr_mixb(), S.K, 'sxr_mixb');
        if (!opts.noWalk) ok(S.K.sxr_walk(), S.K, 'sxr_walk');
      }
    } else if (mode === 'read') {
      for (let r = 0; r < 3; r++) { const b = 3 * t + r; setBQ(S, fr(b)); ok(S.K.sxr_read(0, pl(b), h), S.K, 'sxr_read'); ok(S.K.sxr_walk(), S.K, 'sxr_walk'); }
    } else throw new Error('mode');
    const f = S.K.sxr_fid(); for (let u = 0; u < span; u++) Fs.push(f);
  }
  return Fs;
}
function refSeries(mb, psi, mode, sched, c, s, h, T) {
  return referee(`series ${L} ${hx(mb.k[0])} ${hx(mb.k[1])} ${hx(mb.k[2])} ${hx(NREAD[0])} ${hx(NREAD[1])} ${hx(NREAD[2])} ${mode} ${sched} ${hx(c)} ${hx(s)} ${hx(h)} ${T} ` + Array.from(psi, hx).join(' '));
}
// G per beat: minus the least-squares slope of ln F over beats 22..171
function Gb(Fs) { let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0; for (let t = 22; t <= 171; t++) { const v = Math.log(Fs[t - 1]); sx += t; sy += v; sxx += t * t; sxy += t * v; n++; } return -(n * sxy - sx * sy) / (n * sxx - sx * sx); }
// amendment 8's path: one frame repeated, sxr_read at h once a frame, T = 512 frames, G over frames 64..512; Delta_3 = G(-) - G(+)
function a8delta(h) {
  const g = (mb) => {
    const K = fresh('fork'); const dv = new DataView(K.memory.buffer);
    FRAMES[0].forEach(([ax, sz], i) => { dv.setFloat64(HR + 0x100 + 16 * i, ax, true); dv.setFloat64(HR + 0x100 + 16 * i + 8, sz, true); });
    ok(K.sxr_subs(5), K, 'sxr_subs'); ok(K.sxr_blockm(L, mb.k[0], mb.k[1], mb.k[2], 0, NREAD[0], NREAD[1], NREAD[2], 0, 1, 0), K, 'blockm');
    const w = Array.from(new Float64Array(K.memory.buffer.slice(HR + 0x1000 + 64 * mb.m, HR + 0x1000 + 64 * mb.m + 64)));
    const u = band(w).u; const v = new Float64Array(2 * N); v[4 * mb.m] = u[0][0]; v[4 * mb.m + 1] = u[0][1]; v[4 * mb.m + 2] = u[1][0]; v[4 * mb.m + 3] = u[1][1];
    new Float64Array(K.memory.buffer, HR + 0x3000, 2 * N).set(v); ok(K.sxr_pure(), K, 'pure');
    const Fs = []; for (let b = 0; b < 512; b++) { ok(K.sxr_read(0, (2 * b) % (2 * L), h), K, 'read'); ok(K.sxr_walk(), K, 'walk'); Fs.push(K.sxr_fid()); }
    let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0; for (let t = 64; t <= 512; t++) { const vv = Math.log(Fs[t - 1]); sx += t; sy += vv; sxx += t * t; sxy += t * vv; n++; }
    return -(n * sxy - sx * sy) / (n * sxx - sx * sx);
  };
  return g(MEMBERS.third_minus) - g(MEMBERS.third_plus);
}
function bodies(path) {
  const b = readFileSync(path); let p = 8;
  const leb = () => { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return r; };
  while (p < b.length) { const id = b[p++], size = leb(), end = p + size;
    if (id === 10) { const n = leb(); const out = []; for (let i = 0; i < n; i++) { const sz = leb(); out.push(b.subarray(p, p + sz).toString('hex')); p += sz; } return out; }
    p = end; }
  throw new Error('no code section');
}

// ---- HOP-READ-1: the fifteen hop blocks, the hop schedule (frozen 44a2e349) ----
const BEAT = [...FRAMES[0], ...FRAMES[1], ...FRAMES[2]];
const CH = [0, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 4, 6, 6, 6];
function setupHop(k, kname = 'fork') {
  const K = fresh(kname); const dv = new DataView(K.memory.buffer); const hq = [];
  for (const [ax, sz] of BEAT) {
    dv.setFloat64(HR + 0x100, ax, true); dv.setFloat64(HR + 0x108, sz, true);
    ok(K.sxr_subs(1), K, 'sxr_subs');
    ok(K.sxr_blockm(L, k[0], k[1], k[2], 0, NREAD[0], NREAD[1], NREAD[2], 0, 1, 0), K, 'sxr_blockm');
    hq.push(new Float64Array(K.memory.buffer.slice(HR + 0x1000, HR + 0x1000 + NQ * 64)));
  }
  return { K, dv, bq: hq };
}
const hopM = (S, h, m) => m2(S.bq[h].subarray(8 * m, 8 * m + 8));
function hopBeat(S, m, order = [...Array(15).keys()]) { let B = hopM(S, order[0], m); for (let i = 1; i < order.length; i++) B = mmul(hopM(S, order[i], m), B); return B; }
function startHop(S, mb, spinor = false) {
  const u = band(flat(hopBeat(S, mb.m))).u;
  if (spinor) return u;
  const v = new Float64Array(2 * N); v[4 * mb.m] = u[0][0]; v[4 * mb.m + 1] = u[0][1]; v[4 * mb.m + 2] = u[1][0]; v[4 * mb.m + 3] = u[1][1];
  return v;
}
const placeF = (t, h) => (6 * t + CH[h]) % (2 * L);
const placeH = (t, h) => (2 * (3 * t + Math.floor(h / 5))) % (2 * L);
const EQ = { c: Array(15).fill(Math.cos(Math.PI / 60)), s: Array(15).fill(Math.sin(Math.PI / 60)) };
const BYSIZE = { c: BEAT.map(([, sz]) => Math.cos(Math.PI * sz / 72)), s: BEAT.map(([, sz]) => Math.sin(Math.PI * sz / 72)) };
const uniform = (th) => ({ c: Array(15).fill(Math.cos(th)), s: Array(15).fill(Math.sin(th)) });
// the hop series: per beat, each branch sign +1 then -1: hop h's block, then the turn at its place; the mixture; F.
// opts: placement 'F' | 'H'; plant 'none' | 'start' | 'reset' (average after every hop) | 'keep2' (mixture every second beat);
// noWalk (hops off), place (fixed place)
function hopSeries(S, psi, sh, T, opts = {}) {
  const placement = opts.placement || 'F', plant = opts.plant || 'none';
  const pl = (t, h) => (opts.place !== undefined ? opts.place : placement === 'F' ? placeF(t, h) : placeH(t, h));
  const hop = (h) => { if (!opts.noWalk) { new Float64Array(S.K.memory.buffer, HR + 0x1000, NQ * 8).set(S.bq[h]); ok(S.K.sxr_walk(), S.K, 'sxr_walk'); } };
  new Float64Array(S.K.memory.buffer, HR + 0x1000, NQ * 8).set(S.bq[0]); setVec(S, psi); ok(S.K.sxr_pure(), S.K, 'sxr_pure');
  const Fs = []; const span = plant === 'keep2' ? 2 : 1;
  for (let t = 0; t < T; t += span) {
    if (plant === 'reset' || plant === 'fresh') {
      // HAND-CARRIER-1: 'fresh' is the staked schedule of the F carriers, the same code as G-RESET's plant
      for (let h = 0; h < 15; h++) {
        hop(h); const r0 = Float64Array.from(rhoView(S));
        ok(S.K.sxr_turn(pl(t, h), 1, sh.c[h], sh.s[h]), S.K, 'turn'); t2View(S).set(rhoView(S)); rhoView(S).set(r0);
        ok(S.K.sxr_turn(pl(t, h), -1, sh.c[h], sh.s[h]), S.K, 'turn'); ok(S.K.sxr_mixb(), S.K, 'mixb');
      }
    } else if (plant === 'freshstart') {
      // HAND-CARRIER-1, G-SERIES-H's plant on the fresh schedule: each frame's five fresh reads at the frame's start, at its
      // first place 2b, before its first hop; then its five hops
      for (let f = 0; f < 3; f++) {
        const p0 = (2 * (3 * t + f)) % (2 * L);
        for (let j = 0; j < 5; j++) {
          const h = 5 * f + j; const r0 = Float64Array.from(rhoView(S));
          ok(S.K.sxr_turn(p0, 1, sh.c[h], sh.s[h]), S.K, 'turn'); t2View(S).set(rhoView(S)); rhoView(S).set(r0);
          ok(S.K.sxr_turn(p0, -1, sh.c[h], sh.s[h]), S.K, 'turn'); ok(S.K.sxr_mixb(), S.K, 'mixb');
        }
        for (let j = 0; j < 5; j++) hop(5 * f + j);
      }
    } else {
      const rho0 = Float64Array.from(rhoView(S));
      for (const sign of [1, -1]) {
        if (sign === -1) { t2View(S).set(rhoView(S)); rhoView(S).set(rho0); }
        for (let u = 0; u < span; u++) {
          if (plant === 'start') {
            for (let f = 0; f < 3; f++) {
              for (let j = 0; j < 5; j++) { const h = 5 * f + j; ok(S.K.sxr_turn((2 * (3 * (t + u) + f)) % (2 * L), sign, sh.c[h], sh.s[h]), S.K, 'turn'); }
              for (let j = 0; j < 5; j++) hop(5 * f + j);
            }
          } else for (let h = 0; h < 15; h++) { hop(h); ok(S.K.sxr_turn(pl(t + u, h), sign, sh.c[h], sh.s[h]), S.K, 'turn'); }
        }
      }
      ok(S.K.sxr_mixb(), S.K, 'mixb');
    }
    const f = S.K.sxr_fid(); for (let u = 0; u < span; u++) Fs.push(f);
  }
  return Fs;
}
function refHop(mb, psi, placement, plant, T, sh) {
  return referee(`hopseries ${L} ${hx(mb.k[0])} ${hx(mb.k[1])} ${hx(mb.k[2])} ${hx(NREAD[0])} ${hx(NREAD[1])} ${hx(NREAD[2])} ${placement} ${plant} ${T} `
    + sh.c.map(hx).join(' ') + ' ' + sh.s.map(hx).join(' ') + ' ' + Array.from(psi, hx).join(' '));
}

// ---- HAND-CARRIER-1 read 1: the fresh schedule (HAND_CARRIER1_STAKE.md sections 6 and 9, frozen 6845c609) ----
const LSTAR = 0.946455; // lambda_3, the literal
// the turn after every hop at the strength within the read: c = sqrt(1 - lambda/2), s = sqrt(lambda/2)
const freshSh = (lam) => ({ c: Array(15).fill(Math.sqrt(1 - lam / 2)), s: Array(15).fill(Math.sqrt(lam / 2)) });
const thetaH = (lam) => 0.5 * Math.acos(1 - lam);
function lamOf() {
  if (lamArg === undefined || !/^[0-9]+(\.[0-9]+)?$/.test(lamArg)) { say(`REFUSED: lambda '${lamArg}'`); process.exit(2); }
  const x = Number(lamArg);
  if (!(x > 0 && x <= 1)) { say(`REFUSED: lambda ${lamArg} outside (0, 1]`); process.exit(2); }
  return x;
}
// G over beats a..b: minus the least-squares slope of ln F (HOP-READ-1's Gb at a = 22, b = 171)
function Gw(Fs, a, b) { let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0; for (let t = a; t <= b; t++) { const v = Math.log(Fs[t - 1]); sx += t; sy += v; sxx += t * t; sxy += t * v; n++; } return -(n * sxy - sx * sy) / (n * sxx - sx * sx); }
// c_T over beats a..b: sum |t - t_m| t / sum (t - t_m)^2, t_m the window's mean beat (1.930086 over 22..171)
function cTw(a, b) { const tm = (a + b) / 2; let num = 0, den = 0; for (let t = a; t <= b; t++) { num += Math.abs(t - tm) * t; den += (t - tm) * (t - tm); } return num / den; }
// one member's series on the fresh schedule at lambda, placement (F), over T beats
function freshSeries(mb, lam, T, plant = 'fresh') { const S = setupHop(mb.k); return hopSeries(S, startHop(S, mb), freshSh(lam), T, { plant }); }
// Amendment 1 (HAND_CARRIER1_AMEND1.md, 1fff8951, section 2): T fixed at 171 at every stage, the window 22..171,
// c_T = 1.930086 (HOP-READ-1's); the 0.25 of T's rule and of the refusal dropped.
const TA1 = 171;
const least = (Fs, t) => Math.min(...Fs.slice(0, t));
// the closed form of k fresh reads at one place with the hops off. A fresh reader is K0 rho K0^dag + K1 rho K1^dag,
// K0 = P_off + c P_on, K1 = s P_on s_n (KEPT_READ1_STAKE.md, "Its exact form on the kernel"). So: the off-plane block kept;
// the coherence between the plane and the rest times c^k = (1 - lambda/2)^(k/2); on the plane, in s_n's eigenbasis, the
// diagonal kept and the coherence times (1 - lambda)^k, that is P rho P -> (1 + b)/2 P rho P + (1 - b)/2 s_n P rho P s_n,
// b = (1 - lambda)^k. P_on = |phi><phi| (x) 1, phi_j = (1/(2L))^(1/2) e^(-i 2 pi r / 2L), r = (j sigma2) mod 2L (walkr's phi).
function closedFresh(psi, sigma2, lam, k) {
  const n = N, sf = Math.sqrt(1 / (2 * L));
  const ph = Array.from({ length: NQ }, (_, j) => { const r = (((j * sigma2) % (2 * L)) + 2 * L) % (2 * L); const x = -((TWO_PI * r) / (2 * L)); return [Math.cos(x) * sf, Math.sin(x) * sf]; });
  const sn = [[[NREAD[2], 0], [NREAD[0], -NREAD[1]]], [[NREAD[0], NREAD[1]], [-NREAD[2], 0]]];
  const z = () => ({ re: new Float64Array(n * n), im: new Float64Array(n * n) });
  const mul = (A, B) => { const C = z(); for (let i = 0; i < n; i++) for (let l = 0; l < n; l++) { const ar = A.re[i * n + l], ai = A.im[i * n + l]; if (ar === 0 && ai === 0) continue; for (let j = 0; j < n; j++) { const br = B.re[l * n + j], bi = B.im[l * n + j]; C.re[i * n + j] += ar * br - ai * bi; C.im[i * n + j] += ar * bi + ai * br; } } return C; };
  const rho = z(), P = z(), Sm = z();
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = [psi[2 * i], psi[2 * i + 1]], b = [psi[2 * j], -psi[2 * j + 1]]; rho.re[i * n + j] = a[0] * b[0] - a[1] * b[1]; rho.im[i * n + j] = a[0] * b[1] + a[1] * b[0]; }
  for (let i = 0; i < NQ; i++) for (let j = 0; j < NQ; j++) for (let s = 0; s < 2; s++) { const pr = ph[i][0] * ph[j][0] + ph[i][1] * ph[j][1], pi = ph[i][1] * ph[j][0] - ph[i][0] * ph[j][1]; P.re[(2 * i + s) * n + 2 * j + s] = pr; P.im[(2 * i + s) * n + 2 * j + s] = pi; }
  for (let i = 0; i < NQ; i++) for (let s = 0; s < 2; s++) for (let t = 0; t < 2; t++) { Sm.re[(2 * i + s) * n + 2 * i + t] = sn[s][t][0]; Sm.im[(2 * i + s) * n + 2 * i + t] = sn[s][t][1]; }
  const Pr = mul(P, rho), rP = mul(rho, P), PrP = mul(Pr, P), SPS = mul(mul(Sm, PrP), Sm);
  const al = Math.pow(1 - lam / 2, k / 2), b = Math.pow(1 - lam, k);
  const out = new Float64Array(2 * n * n);
  for (let e = 0; e < n * n; e++) for (const [part, o] of [['re', 0], ['im', 1]]) {
    const x = rho[part][e], y = Pr[part][e], w = rP[part][e], v = PrP[part][e], u = SPS[part][e];
    out[2 * e + o] = (x - y - w + v) + al * ((y - v) + (w - v)) + ((1 + b) / 2) * v + ((1 - b) / 2) * u;
  }
  return out;
}

if (stage === 'bit') {
  // G-TURN: sxr_turn and sxr_mixb against the referee on 32 drawn densities, places and signs
  let green = true, plantSign = false, plantMix = false;
  for (let d = 0; d < 32; d++) {
    const k = [unif() * Math.PI, 0, unif() * Math.PI];
    const sigma2 = Number(draw() % 64n) - 32;
    const sign = draw() % 2n === 0n ? 1 : -1;
    const rho = Float64Array.from({ length: 2 * N * N }, () => unif() - 0.5);
    const S = setup(k); setBQ(S, 0); setRho(S, rho);
    ok(S.K.sxr_turn(sigma2, sign, C12, S12), S.K, 'sxr_turn');
    const kern = Array.from(rhoView(S));
    const head = `turn ${L} ${hx(k[0])} ${hx(k[1])} ${hx(k[2])} ${hx(NREAD[0])} ${hx(NREAD[1])} ${hx(NREAD[2])} ${sigma2}`;
    const body = ` ${hx(C12)} ${hx(S12)} ` + Array.from(rho, hx).join(' ');
    const r1 = referee(`${head} ${sign}${body}`);
    green = green && same(kern, r1);
    if (d < 4) plantSign = plantSign || !same(kern, referee(`${head} ${-sign}${body}`));
    // sxr_mixb: rho <- 0.5 (rho + T2)
    const t2 = Float64Array.from({ length: 2 * N * N }, () => unif() - 0.5);
    setRho(S, rho); t2View(S).set(t2);
    ok(S.K.sxr_mixb(), S.K, 'sxr_mixb');
    const km = Array.from(rhoView(S));
    const rm = referee(`mixb ${L} ` + Array.from(rho, hx).join(' ') + ' ' + Array.from(t2, hx).join(' '));
    green = green && same(km, rm);
    if (d < 4) plantMix = plantMix || !same(km, Array.from(rho)); // the plant: weights 1 and 0
  }
  say(`G-TURN: 32 drawn densities, sxr_turn and sxr_mixb against kr1ref: ${green ? 'bit-equal on every word' : 'DIFFER'}`);
  judge('G-TURN', green, plantSign && plantMix);
} else if (stage === 'series') {
  // G-SERIES: 6 beats of the kept reader on the third pair's k1 = +pi/4 member, kernel against referee, every F bit-equal;
  // plant: frames 1 and 2 swapped in the kernel's schedule. G-PLACE: the plane's place 2b mod 2L at frame b = 3t + r; plant:
  // shifted one cell.
  const mb = MEMBERS.third_plus;
  const S = setup(mb.k); const psi = start(S, mb);
  const kern = series(S, psi, 'kept', 'beat', C12, S12, 0, 6);
  const rf = refSeries(mb, psi, 'kept', 'beat', C12, S12, 0, 6);
  const g1 = same(kern, rf);
  const S2 = setup(mb.k); const kp = series(S2, psi, 'kept', 'swap', C12, S12, 0, 6);
  say(`G-SERIES: 6 beats, F kernel ${kern.map((x) => x.toFixed(15)).join(' ')}; referee ${g1 ? 'bit-equal' : 'DIFFERS'}`);
  judge('G-SERIES', g1, !same(kp, rf));
  const places = []; for (let b = 0; b < 18; b++) places.push(sig(b));
  const want = Array.from({ length: 18 }, (_, b) => (2 * b) % (2 * L));
  const g2 = places.every((x, i) => x === want[i]);
  const S3 = setup(mb.k); const ks = series(S3, psi, 'kept', 'beat', C12, S12, 0, 6, { shift: 2 });
  say(`G-PLACE: places at frames 0..17: ${places.join(' ')}`);
  judge('G-PLACE', g2 && g1, !same(ks, rf));
} else if (stage === 'fork') {
  const bc = bodies(join(kdir, 'nudose1_fork.wasm')), bf = bodies(join(kdir, 'fork.wasm')), bp = bodies(join(kdir, 'plant_read.wasm'));
  const eq = bc.every((x, i) => x === bf[i]);
  const plant = !bc.every((x, i) => x === bp[i]);
  say(`G-FORK: NU-DOSE-1's fork ${bc.length} bodies, this fork ${bf.length}; the first ${bc.length} ${eq ? 'byte-equal' : 'DIFFER'}; new ${bf.length - bc.length}`);
  judge('G-FORK', eq && bf.length > bc.length, plant);
} else if (stage === 'beat') {
  // G-BEAT: each frame's B_m at a = (0,1,0) bit-equal to the certified sxr_block's B_0 at (k0, k1 + q_m, k2) with frame r's
  // sub-steps; the beat matrix's cosine at the third pair within 40 eps of -(1 + 2 sqrt 2)/4. Plant: frame 0 at all places.
  let green = true;
  for (const kb of [MEMBERS.third_plus.k, MEMBERS.first_plus.k]) {
    const S = setup(kb);
    for (let r = 0; r < 3; r++) for (let m = 0; m < NQ; m++) {
      const q = (TWO_PI * m) / L;
      const C = fresh('certified'); const dv = new DataView(C.memory.buffer);
      FRAMES[r].forEach(([ax, sz], i) => { dv.setFloat64(HR + 0x100 + 16 * i, ax, true); dv.setFloat64(HR + 0x100 + 16 * i + 8, sz, true); });
      ok(C.sxr_subs(5), C, 'sxr_subs'); ok(C.sxr_block(L, kb[0], kb[1] + q, kb[2], 0, NREAD[0], NREAD[1], NREAD[2]), C, 'sxr_block');
      const b0 = new Float64Array(C.memory.buffer.slice(HR + 0x1000, HR + 0x1000 + 64));
      const bm = S.bq[r].subarray(8 * m, 8 * m + 8);
      green = green && same(Array.from(b0), Array.from(bm));
    }
  }
  const S = setup(MEMBERS.third_plus.k);
  const cb = beatOf(S, 2, [0, 1, 2])[0][0][0], cp = beatOf(S, 2, [0, 0, 0])[0][0][0];
  const want = -(1 + 2 * Math.SQRT2) / 4;
  say(`G-BEAT: B^r_m against certified sxr_block ${green ? 'bit-equal (2 blocks x 3 frames x 32 modes)' : 'DIFFER'}; beat cosine ${cb.toFixed(15)} against ${want.toFixed(15)}; plant (frame 0 thrice) ${cp.toFixed(15)}`);
  judge('G-BEAT', green && Math.abs(cb - want) <= 40 * EPS, Math.abs(cp - want) > 40 * EPS);
} else if (stage === 'kept' || stage === 'mix') {
  // G-KEPT: frames off, plane held at one place: one beat of three turns and the mixture equals one turn of 3 theta and the
  // mixture (ReadStack.turn_step), within 10 n eps a word. Plant: the average every frame.
  // G-MIX: the same over two beats, the mixture each beat; plant: the reader kept across both (mixture every second beat).
  const mb = MEMBERS.third_plus; const tol = 10 * N * EPS;
  const beats = stage === 'kept' ? 1 : 2;
  const S = setup(mb.k); const psi = start(S, mb);
  const run = (mode) => { const X = setup(mb.k); series(X, psi, mode, 'beat', C12, S12, 0, beats, { noWalk: true, place: 6 }); return Array.from(rhoView(X)); };
  const closed = () => { const X = setup(mb.k); series(X, psi, 'kept1', 'beat', Math.cos(3 * TH), Math.sin(3 * TH), 0, beats, { noWalk: true, place: 6 }); return Array.from(rhoView(X)); };
  const a = run('kept'), b = closed(), p = run(stage === 'kept' ? 'fresh' : 'kept2');
  const dmax = (x, y) => x.reduce((m, v, i) => Math.max(m, Math.abs(v - y[i])), 0);
  say(`G-${stage.toUpperCase()}: max word difference ${dmax(a, b).toExponential(3)} against ${tol.toExponential(3)}; plant ${dmax(p, b).toExponential(3)}`);
  judge(`G-${stage.toUpperCase()}`, dmax(a, b) <= tol, dmax(p, b) > tol);
} else if (stage === 'fresh') {
  // G-FRESH: one step on the third pair's pure start: the two-sign average of sxr_turn against sxr_read at h = -ln cos^2 theta
  const mb = MEMBERS.third_plus; const tol = 10 * N * EPS; const h = -Math.log(C12 * C12);
  const one = (c, s) => { const X = setup(mb.k); setBQ(X, 0); const psi = start(X, mb); setVec(X, psi); ok(X.K.sxr_pure(), X.K, 'pure');
    const r0 = Float64Array.from(rhoView(X)); ok(X.K.sxr_turn(0, 1, c, s), X.K, 'turn'); t2View(X).set(rhoView(X));
    rhoView(X).set(r0); ok(X.K.sxr_turn(0, -1, c, s), X.K, 'turn'); ok(X.K.sxr_mixb(), X.K, 'mixb'); return Array.from(rhoView(X)); };
  const X = setup(mb.k); setBQ(X, 0); const psi = start(X, mb); setVec(X, psi); ok(X.K.sxr_pure(), X.K, 'pure');
  ok(X.K.sxr_read(0, 0, h), X.K, 'read'); const rd = Array.from(rhoView(X));
  const dmax = (x, y) => x.reduce((m, v, i) => Math.max(m, Math.abs(v - y[i])), 0);
  const d = dmax(one(C12, S12), rd), dp = dmax(one(Math.cos(Math.PI / 6), Math.sin(Math.PI / 6)), rd);
  say(`G-FRESH: max word difference ${d.toExponential(3)} against ${tol.toExponential(3)}; plant (theta = pi/6, turn side) ${dp.toExponential(3)}`);
  judge('G-FRESH', d <= tol, dp > tol);
} else if (stage === 'replay') {
  // G-REPLAY-A8: amendment 8's Delta_3 at h_T on one frame repeated through sxr_read (T = 512, fit 64..512), bit for bit
  const hT = -Math.log(0.5 + Math.sqrt(3) / 4);
  const d = a8delta(hT), dp = a8delta(2 * hT);
  say(`G-REPLAY-A8: Delta_3 ${d.toExponential(9)} [${hx(d)}] against -1.553700760e-6 [beba11180d57c800]; plant (2 h_T) ${dp.toExponential(9)}`);
  judge('G-REPLAY-A8', hx(d) === 'beba11180d57c800', hx(dp) !== 'beba11180d57c800');
} else if (stage === 'mode') {
  // G-MODE: each member's start is an eigenvector of its beat matrix within 64 eps; plant: the frame's band at the third pair
  let worst = 0;
  for (const mb of Object.values(MEMBERS)) { const S = setup(mb.k); const u = start(S, mb, true); worst = Math.max(worst, eigRes(beatOf(S, mb.m, [0, 1, 2]), u)); }
  const S = setup(MEMBERS.third_plus.k);
  const fu = band(frameOf(S, 0, MEMBERS.third_plus.m)).u;
  const rp = eigRes(beatOf(S, MEMBERS.third_plus.m, [0, 1, 2]), fu);
  say(`G-MODE: largest eigen residual ${worst.toExponential(3)} against ${(64 * EPS).toExponential(3)}; plant ${rp.toExponential(3)}`);
  judge('G-MODE', worst <= 64 * EPS, rp > 64 * EPS);
} else if (stage === 'range' || stage === 'zero') {
  const T = 171;
  if (stage === 'range') {
    let fmin = 1;
    for (const mb of Object.values(MEMBERS)) { const S = setup(mb.k); const psi = start(S, mb); const Fs = series(S, psi, 'kept', 'beat', C12, S12, 0, T); fmin = Math.min(fmin, ...Fs); }
    const S = setup(MEMBERS.third_plus.k); const psi = start(S, MEMBERS.third_plus);
    const Fp = series(S, psi, 'kept', 'beat', Math.cos(Math.PI / 4), Math.sin(Math.PI / 4), 0, T);
    const pmin = Math.min(...Fp);
    say(`G-RANGE: least F over beats 1..171, four members ${fmin.toFixed(6)}; plant (theta = pi/4) ${pmin.toFixed(6)}`);
    judge('G-RANGE', fmin >= 0.25, pmin < 0.25);
  } else {
    let worst = 0;
    for (const mb of Object.values(MEMBERS)) { const S = setup(mb.k); const psi = start(S, mb); const Fs = series(S, psi, 'kept', 'beat', 1, 0, 0, T); worst = Math.max(worst, ...Fs.map((f) => Math.abs(f - 1))); }
    const S = setup(MEMBERS.third_plus.k); const psi = start(S, MEMBERS.third_plus);
    const Fp = series(S, psi, 'kept', 'beat', C12, S12, 0, T); const pw = Math.max(...Fp.map((f) => Math.abs(f - 1)));
    const tol = (6 * N + 1) * EPS * T;
    say(`G-ZERO: largest |F - 1| at theta = 0 ${worst.toExponential(3)} against ${tol.toExponential(3)}; plant ${pw.toExponential(3)}`);
    judge('G-ZERO', worst <= tol, pw > tol);
  }
} else if (stage === 'read') {
  const T = 171, zg = (f) => (1.930086 * (6 * N + 1) * EPS) / f;
  const pair = (a, b, mode, sched, c, s, h) => {
    const run = (mb) => { const S = setup(mb.k); const psi = start(S, mb); const Fs = series(S, psi, mode, sched, c, s, h, T); return { g: Gb(Fs), f: Math.min(...Fs) }; };
    const x = run(a), y = run(b); const fmin = Math.min(x.f, y.f);
    return { d: y.g - x.g, gp: x.g, gm: y.g, fmin, bar: 2 * zg(fmin) };
  };
  const cls = (p) => (p.fmin < 0.25 ? 'REFUSED' : p.d < -p.bar ? 'PLUS' : p.d > p.bar ? 'MINUS' : 'TIE');
  const show = (tag, p) => say(`  ${tag}: G(+) ${p.gp.toExponential(9)} G(-) ${p.gm.toExponential(9)} Delta ${p.d.toExponential(9)} [${hx(p.d)}] bar ${p.bar.toExponential(4)} F_min ${p.fmin.toFixed(6)} ${cls(p)}`);
  const m3 = pair(MEMBERS.third_plus, MEMBERS.third_minus, 'kept', 'beat', C12, S12, 0);
  const c1 = pair(MEMBERS.first_plus, MEMBERS.first_minus, 'kept', 'beat', C12, S12, 0);
  show('M3K, third pair, beat, kept reader (by k1: + is k1 = +pi/4)', m3);
  say(`    by the direction on the beat: the k1 = +pi/4 member moves at -0.119136 (against the read), so ${cls(m3) === 'PLUS' ? 'the member moving against the read is taken more' : cls(m3) === 'MINUS' ? 'the member moving with the read is taken more' : 'no member taken more beyond the bar'}`);
  show('C1K, first pair, beat, kept reader (+ is k1 = +pi/8, g = 0)', c1);
  say(`  C1K: ${c1.d > c1.bar ? 'holds (the k1 = -pi/8 member taken more)' : 'FAILS'}`);
  const hT = -Math.log(C12 * C12);
  show('beside (i), third pair, beat, fresh reader each frame (sxr_read at h_T)', pair(MEMBERS.third_plus, MEMBERS.third_minus, 'read', 'beat', C12, S12, hT));
  show('beside (ii), third pair, frame 0 repeated, kept reader', pair(MEMBERS.third_plus, MEMBERS.third_minus, 'kept', 'f0', C12, S12, 0));
  const S = setup(MEMBERS.third_plus.k), Sm = setup(MEMBERS.third_minus.kneg || [Math.PI / 4, 0, 0]);
  const bp = beatOf(S, MEMBERS.third_plus.m, [0, 1, 2]), bn = beatOf(S, MEMBERS.third_minus.m, [0, 1, 2]);
  const cpt = mmul(mmul(frameM(S, 0, MEMBERS.third_plus.m), frameM(S, 1, MEMBERS.third_plus.m)), frameM(S, 2, MEMBERS.third_plus.m));
  const tr = [[cpt[0][0], cpt[1][0]], [cpt[0][1], cpt[1][1]]];
  let dist = 0; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) dist = Math.max(dist, Math.hypot(bn[i][j][0] - tr[i][j][0], bn[i][j][1] - tr[i][j][1]));
  say(`  beside (iv), the CPT distance: max |B(-k1) - (B0 B1 B2)^T (+k1)| = ${dist.toExponential(6)}`);
  say(`BRANCH: ${cls(m3) === 'REFUSED' ? 'NOT-READ (F_min < 0.25)' : cls(m3)}`);
} else if (stage === 'hfork') {
  const want = '3b92a91706097a91c65cc8f420a1e41bc9292c12060e24dea2ccbc50b6bfdcdd';
  const sha = (f) => execFileSync('sha256sum', [join(kdir, f)]).toString().split(' ')[0];
  const got = sha('fork.wasm'), plant = sha('plant_read.wasm');
  say(`G-FORK: fork.wasm ${got}; KEPT-READ-1's ${want}; plant_read.wasm ${plant}`);
  judge('G-FORK', got === want, plant !== want);
} else if (stage === 'hop') {
  let worst = 0;
  for (const mb of [MEMBERS.third_plus, MEMBERS.first_plus]) {
    const Sh = setupHop(mb.k), Sf = setup(mb.k);
    for (let r = 0; r < 3; r++) for (let m = 0; m < NQ; m++) {
      const P = hopBeat(Sh, m, [5 * r, 5 * r + 1, 5 * r + 2, 5 * r + 3, 5 * r + 4]); const Fm = frameM(Sf, r, m);
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) worst = Math.max(worst, Math.abs(P[i][j][0] - Fm[i][j][0]), Math.abs(P[i][j][1] - Fm[i][j][1]));
    }
  }
  const Sh = setupHop(MEMBERS.third_plus.k), Sf = setup(MEMBERS.third_plus.k);
  const Pp = hopBeat(Sh, 2, [1, 0, 2, 3, 4]), Fm = frameM(Sf, 0, 2);
  let pd = 0; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) pd = Math.max(pd, Math.abs(Pp[i][j][0] - Fm[i][j][0]), Math.abs(Pp[i][j][1] - Fm[i][j][1]));
  say(`G-HOP: largest word difference, five hops' product against the frame block (2 blocks x 3 frames x 32 modes) ${worst.toExponential(3)} against ${(40 * EPS).toExponential(3)}; plant (hops 0 and 1 swapped, third pair, m = 2) ${pd.toExponential(3)}`);
  judge('G-HOP', worst <= 40 * EPS, pd > 40 * EPS);
} else if (stage === 'hseries') {
  const mb = MEMBERS.third_plus; const S = setupHop(mb.k); const psi = startHop(S, mb);
  const kern = hopSeries(S, psi, EQ, 2), rf = refHop(mb, psi, 'F', 'none', 2, EQ);
  const kp = hopSeries(setupHop(mb.k), psi, EQ, 2, { plant: 'start' });
  say(`G-SERIES-H: 2 beats, F kernel ${kern.map((x) => x.toFixed(15)).join(' ')}; referee ${same(kern, rf) ? 'bit-equal' : 'DIFFERS'}; plant (turns at the frame's start) ${kp.map((x) => x.toFixed(15)).join(' ')}`);
  judge('G-SERIES-H', same(kern, rf), !same(kp, rf));
} else if (stage === 'hplace') {
  const fl = [], hl = [];
  for (let t = 0; t < 2; t++) for (let h = 0; h < 15; h++) { fl.push(placeF(t, h)); hl.push(placeH(t, h)); }
  const wantF = [], wantH = [];
  for (let t = 0; t < 2; t++) for (let h = 0; h < 15; h++) { wantF.push((6 * t + CH[h]) % 32); wantH.push(2 * (3 * t + Math.floor(h / 5)) % 32); }
  const g = fl.every((x, i) => x === wantF[i]) && hl.every((x, i) => x === wantH[i]);
  say(`G-PLACE-H: (F) ${fl.join(' ')}; (H) ${hl.join(' ')}`);
  judge('G-PLACE-H', g, !hl.every((x, i) => x === wantF[i]));
} else if (stage === 'reset' || stage === 'hmix') {
  const mb = MEMBERS.third_plus; const tol = 10 * N * EPS; const beats = stage === 'reset' ? 1 : 2;
  const S0 = setupHop(mb.k); const psi = startHop(S0, mb);
  const run = (sh, plant) => { const X = setupHop(mb.k); hopSeries(X, psi, sh, beats, { noWalk: true, place: 6, plant }); return Array.from(rhoView(X)); };
  const closed = () => { const X = setupHop(mb.k); const one = { c: [Math.cos(Math.PI / 4), ...Array(14).fill(1)], s: [Math.sin(Math.PI / 4), ...Array(14).fill(0)] };
    hopSeries(X, psi, one, beats, { noWalk: true, place: 6 }); return Array.from(rhoView(X)); };
  const a = run(EQ, 'none'), b = closed(), p = run(EQ, stage === 'reset' ? 'reset' : 'keep2');
  const dmax = (x, y) => x.reduce((m, v, i) => Math.max(m, Math.abs(v - y[i])), 0);
  const name = stage === 'reset' ? 'G-RESET' : 'G-MIX';
  say(`${name}: max word difference ${dmax(a, b).toExponential(3)} against ${tol.toExponential(3)}; plant ${dmax(p, b).toExponential(3)}`);
  judge(name, dmax(a, b) <= tol, dmax(p, b) > tol);
} else if (stage === 'replayk1') {
  const T = 171;
  const g = (mb, c, s) => { const S = setup(mb.k); const psi = start(S, mb); return Gb(series(S, psi, 'kept', 'beat', c, s, 0, T)); };
  const d = g(MEMBERS.third_minus, C12, S12) - g(MEMBERS.third_plus, C12, S12);
  const c6 = Math.cos(Math.PI / 6), s6 = Math.sin(Math.PI / 6);
  const dp = g(MEMBERS.third_minus, c6, s6) - g(MEMBERS.third_plus, c6, s6);
  say(`G-REPLAY-K1: Delta ${d.toExponential(9)} [${hx(d)}] against +1.594597168e-4 [3f24e6948982e840]; plant (theta = pi/6) ${dp.toExponential(9)}`);
  judge('G-REPLAY-K1', hx(d) === '3f24e6948982e840', hx(dp) !== '3f24e6948982e840');
} else if (stage === 'hmode') {
  let worst = 0;
  for (const mb of Object.values(MEMBERS)) { const S = setupHop(mb.k); const u = startHop(S, mb, true); worst = Math.max(worst, eigRes(hopBeat(S, mb.m), u)); }
  const Sf = setup(MEMBERS.third_plus.k), Sh = setupHop(MEMBERS.third_plus.k);
  const rp = eigRes(hopBeat(Sh, MEMBERS.third_plus.m), band(frameOf(Sf, 0, MEMBERS.third_plus.m)).u);
  say(`G-MODE: largest eigen residual ${worst.toExponential(3)} against ${(64 * EPS).toExponential(3)}; plant ${rp.toExponential(3)}`);
  judge('G-MODE', worst <= 64 * EPS, rp > 64 * EPS);
} else if (stage === 'hrange' || stage === 'hzero') {
  const T = 171;
  if (stage === 'hrange') {
    let fmin = 1;
    for (const mb of Object.values(MEMBERS)) { const S = setupHop(mb.k); const psi = startHop(S, mb); fmin = Math.min(fmin, ...hopSeries(S, psi, EQ, T)); }
    const S = setupHop(MEMBERS.third_plus.k); const psi = startHop(S, MEMBERS.third_plus);
    const pmin = Math.min(...hopSeries(S, psi, uniform(Math.PI / 20), T));
    say(`G-RANGE: least F over beats 1..171, four members ${fmin.toFixed(6)}; plant (theta_h = pi/20, pre-check) ${pmin.toFixed(6)}`);
    judge('G-RANGE', fmin >= 0.25, pmin < 0.25);
  } else {
    let worst = 0;
    for (const mb of Object.values(MEMBERS)) { const S = setupHop(mb.k); const psi = startHop(S, mb); worst = Math.max(worst, ...hopSeries(S, psi, uniform(0), T).map((f) => Math.abs(f - 1))); }
    const S = setupHop(MEMBERS.third_plus.k); const psi = startHop(S, MEMBERS.third_plus);
    const pw = Math.max(...hopSeries(S, psi, uniform(Math.PI / 120), T).map((f) => Math.abs(f - 1)));
    const tol = (30 * N + 1) * EPS * T;
    say(`G-ZERO: largest |F - 1| at theta_h = 0 ${worst.toExponential(3)} against ${tol.toExponential(3)}; plant (pi/120) ${pw.toExponential(3)}`);
    judge('G-ZERO', worst <= tol, pw > tol);
  }
} else if (stage === 'hread') {
  const T = 171, zg = (f) => (1.930086 * (30 * N + 1) * EPS) / f;
  const pair = (a, b, sh, opts) => {
    const run = (mb) => { const S = setupHop(mb.k); const psi = startHop(S, mb); const Fs = hopSeries(S, psi, sh, T, opts); return { g: Gb(Fs), f: Math.min(...Fs) }; };
    const x = run(a), y = run(b); const fmin = Math.min(x.f, y.f);
    return { d: y.g - x.g, gp: x.g, gm: y.g, fmin, bar: 2 * zg(fmin) };
  };
  const cls = (p) => (p.fmin < 0.25 ? 'REFUSED' : p.d < -p.bar ? 'PLUS' : p.d > p.bar ? 'MINUS' : 'TIE');
  const show = (tag, p) => say(`  ${tag}: G(+) ${p.gp.toExponential(9)} G(-) ${p.gm.toExponential(9)} Delta ${p.d.toExponential(9)} [${hx(p.d)}] bar ${p.bar.toExponential(4)} F_min ${p.fmin.toFixed(6)} ${cls(p)}`);
  const m3 = pair(MEMBERS.third_plus, MEMBERS.third_minus, EQ, { placement: 'F' });
  const c1 = pair(MEMBERS.first_plus, MEMBERS.first_minus, EQ, { placement: 'F' });
  show('M3H, third pair, the reader turned at every hop, placement (F) (by k1: + is k1 = +pi/4)', m3);
  say(`    by the direction on the beat: the k1 = +pi/4 member moves at -0.119136 (against the read), so ${cls(m3) === 'PLUS' ? 'the member moving against the read is taken more' : cls(m3) === 'MINUS' ? 'the member moving with the read is taken more' : 'no member taken more beyond the bar'}`);
  show('C1H, first pair (+ is k1 = +pi/8, g = 0)', c1);
  say(`  C1H: ${c1.d > c1.bar ? 'holds (the k1 = -pi/8 member taken more)' : 'FAILS'}`);
  show('beside (i), placement (H), the plane held for the frame', pair(MEMBERS.third_plus, MEMBERS.third_minus, EQ, { placement: 'H' }));
  show('beside (ii), shares by hop size, pi size / 72', pair(MEMBERS.third_plus, MEMBERS.third_minus, BYSIZE, { placement: 'F' }));
  const S = setupHop(MEMBERS.third_plus.k);
  const bn = hopBeat(S, MEMBERS.third_minus.m);
  let rev = hopM(S, 0, MEMBERS.third_plus.m); for (let h = 1; h < 15; h++) rev = mmul(rev, hopM(S, h, MEMBERS.third_plus.m));
  const tr = [[rev[0][0], rev[1][0]], [rev[0][1], rev[1][1]]];
  let dist = 0; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) dist = Math.max(dist, Math.hypot(bn[i][j][0] - tr[i][j][0], bn[i][j][1] - tr[i][j][1]));
  say(`  beside (v), the CPT distance from the hop blocks: ${dist.toExponential(6)}`);
  say(`BRANCH: ${cls(m3) === 'REFUSED' ? 'NOT-READ (F_min < 0.25)' : cls(m3)}`);
} else if (stage === 'fseries') {
  // HAND-CARRIER-1 G-SERIES-H on the fresh schedule (EXACT): two beats of the staked schedule at lambda* on the third pair's
  // k1 = +pi/4 member, fork against referee, every F bit-equal. Plant: the five fresh reads of each frame placed at the frame's
  // start, before its first hop, at its first place: convicted.
  const sh = freshSh(LSTAR), mb = MEMBERS.third_plus; const S = setupHop(mb.k); const psi = startHop(S, mb);
  const kern = hopSeries(S, psi, sh, 2, { plant: 'fresh' }), rf = refHop(mb, psi, 'F', 'fresh', 2, sh);
  const kp = hopSeries(setupHop(mb.k), psi, sh, 2, { plant: 'freshstart' });
  say(`G-SERIES-H, fresh schedule at lambda* ${LSTAR} (theta_h ${thetaH(LSTAR).toFixed(6)}, c [${hx(sh.c[0])}], s [${hx(sh.s[0])}]): 2 beats, F kernel ${kern.map((x) => x.toFixed(15)).join(' ')}; referee ${same(kern, rf) ? 'bit-equal' : 'DIFFERS'}; plant (each frame's five reads at its start) ${kp.map((x) => x.toFixed(15)).join(' ')}`);
  judge('G-SERIES-H', same(kern, rf), !same(kp, rf));
} else if (stage === 'freset') {
  // HAND-CARRIER-1 G-RESET-F (within (30 n + 30) eps): the hops off and the plane held at one place, two beats of thirty fresh
  // reads at theta_h(lambda*) against the closed form of thirty fresh reads. Plant: the reader kept across the beat (HOP-READ-1's
  // schedule at the same theta_h): convicted.
  const lam = LSTAR, sh = freshSh(lam), mb = MEMBERS.third_plus, tol = (30 * N + 30) * EPS, place = 6;
  const S0 = setupHop(mb.k); const psi = startHop(S0, mb);
  const run = (plant) => { const X = setupHop(mb.k); hopSeries(X, psi, sh, 2, { noWalk: true, place, plant }); return Array.from(rhoView(X)); };
  const a = run('fresh'), p = run('none'), b = closedFresh(psi, place, lam, 30);
  const dmax = (x, y) => x.reduce((m, v, i) => Math.max(m, Math.abs(v - y[i])), 0);
  say(`G-RESET-F at lambda* ${LSTAR}, place ${place}: 30 fresh reads against the closed form (off-plane block kept, plane-off coherence times (1 - lambda/2)^15 = ${Math.pow(1 - lam / 2, 15).toExponential(6)}, the plane's s_n coherence times (1 - lambda)^30 = ${Math.pow(1 - lam, 30).toExponential(6)}): max word difference ${dmax(a, b).toExponential(3)} against ${tol.toExponential(3)}; plant (the reader kept across the beat) ${dmax(p, b).toExponential(3)}`);
  judge('G-RESET-F', dmax(a, b) <= tol, dmax(p, b) > tol);
} else if (stage === 'replayh1') {
  // HAND-CARRIER-1 G-REPLAY-H1 (EXACT): HOP-READ-1's M3H replayed bit for bit on this host. Plant: theta_h = pi/30.
  const m3 = (sh) => { const g = (mb) => { const S = setupHop(mb.k); const psi = startHop(S, mb); return Gb(hopSeries(S, psi, sh, 171, { placement: 'F' })); }; const x = g(MEMBERS.third_plus), y = g(MEMBERS.third_minus); return y - x; };
  const d = m3(EQ), dp = m3(uniform(Math.PI / 30));
  say(`G-REPLAY-H1: M3H Delta ${d.toExponential(9)} [${hx(d)}] against +1.124973672e-3 [3f526e7b485532ea]; plant (theta_h = pi/30) ${dp.toExponential(9)} [${hx(dp)}]`);
  judge('G-REPLAY-H1', hx(d) === '3f526e7b485532ea', hx(dp) !== '3f526e7b485532ea');
} else if (stage === 'frange') {
  // HAND-CARRIER-1 G-RANGE-F under amendment 1 (1fff8951, section 3): F_min > 0 on every staked pair (C1's two members, the
  // third pair's two) over beats 1..171, read before any slope, bar or ln F is taken. Plant: the third pair's k1 = +pi/4
  // member with its start set to zero, F = 0 at every beat, so its pair's F_min = 0: pre-checked to fire.
  const lam = lamOf(); const T = TA1;
  const ser = {}; for (const [name, mb] of Object.entries(MEMBERS)) ser[name] = freshSeries(mb, lam, T);
  const pmin = (a, b) => Math.min(least(ser[a], T), least(ser[b], T));
  const third = pmin('third_plus', 'third_minus'), first = pmin('first_plus', 'first_minus');
  const green = third > 0 && first > 0 && Object.values(ser).every((Fs) => Fs.length === T && Fs.every((f) => Number.isFinite(f)));
  const mb = MEMBERS.third_plus; const S = setupHop(mb.k);
  const zp = hopSeries(S, new Float64Array(2 * N), freshSh(lam), T, { plant: 'fresh' });
  const fires = Math.min(least(zp, T), least(ser.third_minus, T)) <= 0 && zp.every((f) => f === 0);
  say(`G-RANGE-F (amendment 1) at lambda ${lamArg} (theta_h ${thetaH(lam).toFixed(6)}): T ${T}; F_min over beats 1..${T}: third pair ${third.toExponential(6)} (k1 = +pi/4 ${least(ser.third_plus, T).toFixed(6)}, k1 = -pi/4 ${least(ser.third_minus, T).toFixed(6)}), C1 ${first.toExponential(6)} (k1 = +pi/8 ${least(ser.first_plus, T).toFixed(6)}, k1 = -pi/8 ${least(ser.first_minus, T).toFixed(6)}); against F_min > 0`);
  say(`  plant (the k1 = +pi/4 member's start set to zero, pre-check): its F over beats 1..${T} ${zp.every((f) => f === 0) ? 'zero at every beat' : 'NOT ZERO'}, the pair's F_min ${Math.min(least(zp, T), least(ser.third_minus, T))}; ${fires ? 'fires' : 'DOES NOT FIRE'}`);
  judge('G-RANGE-F', green, fires);
} else if (stage === 'fzero') {
  // HAND-CARRIER-1 G-ZERO on the fresh schedule: at theta_h = 0 every member's F(t) = 1 within (30 n + 15) eps T over beats
  // 1..T, T = 171 (amendment 1). Plant: theta_h = pi/120 (off the staked point): convicted.
  lamOf(); const T = TA1;
  const tol = (30 * N + 15) * EPS * T; let worst = 0;
  for (const mb of Object.values(MEMBERS)) { const S = setupHop(mb.k); const psi = startHop(S, mb); worst = Math.max(worst, ...hopSeries(S, psi, uniform(0), T, { plant: 'fresh' }).map((f) => Math.abs(f - 1))); }
  const S = setupHop(MEMBERS.third_plus.k); const psi = startHop(S, MEMBERS.third_plus);
  const pw = Math.max(...hopSeries(S, psi, uniform(Math.PI / 120), T, { plant: 'fresh' }).map((f) => Math.abs(f - 1)));
  say(`G-ZERO, fresh schedule, T ${T} (amendment 1): largest |F - 1| at theta_h = 0 ${worst.toExponential(3)} against (30 n + 15) eps T = ${tol.toExponential(3)}; plant (theta_h = pi/120) ${pw.toExponential(3)}`);
  judge('G-ZERO', worst <= tol, pw > tol);
} else if (stage === 'fread') {
  // HAND-CARRIER-1 line C at lambda on the F carriers' reader, under amendment 1: a fresh reader at every hop, its average
  // after every hop, theta_h = (1/2) arccos(1 - lambda); T = 171, G minus the least-squares slope of ln F over beats 22..171,
  // c_T over that window, z_G = c_T (30 n + 15) eps / F_min, F_min over beats 1..171, refused only at F_min <= 0. Beside,
  // deciding nothing: Delta_L = L(T; -) - L(T; +), L = -ln F, with 2 z_L, z_L = (30 n + 15) eps T / F_min.
  const lam = lamOf(); const sh = freshSh(lam); const T = TA1, a = 22, cT = cTw(a, T);
  say(`  line C at lambda ${lamArg} on the F carriers' reader: a fresh reader at every hop, the average after every hop, theta_h ${thetaH(lam).toFixed(6)} (c [${hx(sh.c[0])}], s [${hx(sh.s[0])}]), placement (F), L ${L}, n ${N}`);
  say(`  T ${T} (amendment 1), window beats ${a} to ${T}, c_T ${cT.toFixed(6)}, bar 2 z_G = 2 c_T (30 n + 15) eps / F_min`);
  const zg = (f) => (cT * (30 * N + 15) * EPS) / f, zl = (f) => ((30 * N + 15) * EPS * T) / f;
  const pair = (x, y) => {
    const run = (mb) => { const Fs = freshSeries(mb, lam, T); const f = Math.min(...Fs); return { Fs, f }; };
    const p = run(x), q = run(y); const fmin = Math.min(p.f, q.f);
    if (!(fmin > 0)) return { fmin, refused: true };
    const gp = Gw(p.Fs, a, T), gm = Gw(q.Fs, a, T);
    const lp = -Math.log(p.Fs[T - 1]), lm = -Math.log(q.Fs[T - 1]);
    return { d: gm - gp, gp, gm, fmin, bar: 2 * zg(fmin), dl: lm - lp, lp, lm, barL: 2 * zl(fmin) };
  };
  const cls = (p) => (p.refused ? 'REFUSED' : p.d < -p.bar ? 'PLUS' : p.d > p.bar ? 'MINUS' : 'TIE');
  const show = (tag, p) => { if (p.refused) { say(`  ${tag}: F_min ${p.fmin} REFUSED`); return; }
    say(`  ${tag}: G(+) ${p.gp.toExponential(9)} G(-) ${p.gm.toExponential(9)} Delta ${p.d.toExponential(9)} [${hx(p.d)}] bar ${p.bar.toExponential(4)} F_min ${p.fmin.toFixed(6)} ${cls(p)}`);
    say(`    beside, deciding nothing: L(T; +) ${p.lp.toExponential(9)} L(T; -) ${p.lm.toExponential(9)} Delta_L ${p.dl.toExponential(9)} [${hx(p.dl)}] 2 z_L ${p.barL.toExponential(4)}`); };
  const m3 = pair(MEMBERS.third_plus, MEMBERS.third_minus), c1 = pair(MEMBERS.first_plus, MEMBERS.first_minus);
  show('third pair, the fresh reader at every hop, placement (F) (by k1: + is k1 = +pi/4)', m3);
  say(`    by the direction on the beat: the k1 = +pi/4 member moves at -0.119136 (against the read), so ${cls(m3) === 'PLUS' ? 'the member moving against the read is taken more' : cls(m3) === 'MINUS' ? 'the member moving with the read is taken more' : 'no member taken more beyond the bar'}`);
  show('C1H, first pair (+ is k1 = +pi/8, g = 0); Delta_1L beside', c1);
  say(`  C1H: ${!c1.refused && c1.d > c1.bar ? 'holds (the k1 = -pi/8 member taken more)' : 'FAILS'}`);
  say(`BRANCH: ${cls(m3) === 'REFUSED' ? 'NOT-READ (F_min = 0)' : cls(m3)}`);
} else {
  say('unknown stage'); process.exit(2);
}
process.exit(red ? 1 : 0);
