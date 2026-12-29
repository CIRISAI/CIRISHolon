#!/usr/bin/env node
// Independent second implementation: exact identities of the walk in a field on the links.
// Node.js, no dependencies. Deterministic (mulberry32, one seed, one stream).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const T0 = process.hrtime.bigint();
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const SEED = 0x5EED1234;
const rnd = mulberry32(SEED);
const TAU = 2 * Math.PI;
const BAR = 1e-12, PLANT = 1e-6;
const FRAMES = [
  [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]],
  [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]],
  [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const BEAT = FRAMES.flat();
const out = [];
const say = (s) => { out.push(s); console.log(s); };
const e = (v) => v.toExponential(3);

// ---------- lattice ----------
function lattice(L) {
  const N = L * L * L, str = [1, L, L * L], cache = new Map();
  function shift(a, d) { // table of x + d e_a
    const key = a * 64 + d + 32; let t = cache.get(key); if (t) return t;
    t = new Int32Array(N);
    for (let x = 0; x < N; x++) { const c = Math.floor(x / str[a]) % L; const c2 = (((c + d) % L) + L) % L; t[x] = x + (c2 - c) * str[a]; }
    cache.set(key, t); return t;
  }
  return { L, N, str, shift };
}

// ---------- floating-point walk ----------
function alongF(lat, ua, a, n) { const A = new Float64Array(lat.N); for (let k = 0; k < n; k++) { const t = lat.shift(a, k); for (let y = 0; y < lat.N; y++) A[y] += ua[t[y]]; } return A; }
function prepPhases(lat, u, q) { // per sub-step: forward phase exp(+iq along(x-n e_a)), back phase exp(-iq along(x))
  return BEAT.map(([a, n]) => {
    const N = lat.N, A = alongF(lat, u[a], a, n), xm = lat.shift(a, -n);
    const fr = new Float64Array(N), fi = new Float64Array(N), br = new Float64Array(N), bi = new Float64Array(N);
    for (let x = 0; x < N; x++) { const f = q * A[xm[x]], b = -q * A[x]; fr[x] = Math.cos(f); fi[x] = Math.sin(f); br[x] = Math.cos(b); bi[x] = Math.sin(b); }
    return { fr, fi, br, bi };
  });
}
// P(+,a) v is fixed by one complex number s, P(-,a) v by d:
// a=0: P+v=(s,s), s=(v0+v1)/2;  P-v=(d,-d),  d=(v0-v1)/2
// a=1: P+v=(s,is), s=(v0-iv1)/2; P-v=(d,-id), d=(v0+iv1)/2
// a=2: P+v=(v0,0); P-v=(0,v1)
function stepF(lat, psi, o_, a, n, ph) {
  const N = lat.N, xm = lat.shift(a, -n), xp = lat.shift(a, n), fr = ph.fr, fi = ph.fi, br = ph.br, bi = ph.bi;
  for (let x = 0; x < N; x++) {
    const i = 4 * xm[x], j = 4 * xp[x], o = 4 * x; let sr, si, dr, di;
    if (a === 0) { sr = (psi[i] + psi[i + 2]) * 0.5; si = (psi[i + 1] + psi[i + 3]) * 0.5; dr = (psi[j] - psi[j + 2]) * 0.5; di = (psi[j + 1] - psi[j + 3]) * 0.5; }
    else if (a === 1) { sr = (psi[i] + psi[i + 3]) * 0.5; si = (psi[i + 1] - psi[i + 2]) * 0.5; dr = (psi[j] - psi[j + 3]) * 0.5; di = (psi[j + 1] + psi[j + 2]) * 0.5; }
    else { sr = psi[i]; si = psi[i + 1]; dr = psi[j + 2]; di = psi[j + 3]; }
    const pr = sr * fr[x] - si * fi[x], pi = sr * fi[x] + si * fr[x], mr = dr * br[x] - di * bi[x], mi = dr * bi[x] + di * br[x];
    if (a === 0) { o_[o] = pr + mr; o_[o + 1] = pi + mi; o_[o + 2] = pr - mr; o_[o + 3] = pi - mi; }
    else if (a === 1) { o_[o] = pr + mr; o_[o + 1] = pi + mi; o_[o + 2] = mi - pi; o_[o + 3] = pr - mr; }
    else { o_[o] = pr; o_[o + 1] = pi; o_[o + 2] = mr; o_[o + 3] = mi; }
  }
}
function applyRead(R, psi, N) {
  for (let x = 0; x < N; x++) {
    const r = 8 * x, o = 4 * x, ar = psi[o], ai = psi[o + 1], b_r = psi[o + 2], b_i = psi[o + 3];
    psi[o] = R[r] * ar - R[r + 1] * ai + R[r + 2] * b_r - R[r + 3] * b_i;
    psi[o + 1] = R[r] * ai + R[r + 1] * ar + R[r + 2] * b_i + R[r + 3] * b_r;
    psi[o + 2] = R[r + 4] * ar - R[r + 5] * ai + R[r + 6] * b_r - R[r + 7] * b_i;
    psi[o + 3] = R[r + 4] * ai + R[r + 5] * ar + R[r + 6] * b_i + R[r + 7] * b_r;
  }
}
function randomReads(N) { // 15 site-dependent U(2) fields, Gram-Schmidt of two random complex vectors
  const all = [];
  for (let s = 0; s < 15; s++) {
    const R = new Float64Array(8 * N);
    for (let x = 0; x < N; x++) {
      let v = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1], w = [rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1, rnd() * 2 - 1];
      let nv = Math.hypot(...v); v = v.map(t => t / nv);
      const hr = v[0] * w[0] + v[1] * w[1] + v[2] * w[2] + v[3] * w[3], hi = v[0] * w[1] - v[1] * w[0] + v[2] * w[3] - v[3] * w[2]; // <v,w>
      w = [w[0] - (hr * v[0] - hi * v[1]), w[1] - (hr * v[1] + hi * v[0]), w[2] - (hr * v[2] - hi * v[3]), w[3] - (hr * v[3] + hi * v[2])];
      const nw = Math.hypot(...w); w = w.map(t => t / nw);
      const r = 8 * x; R[r] = v[0]; R[r + 1] = v[1]; R[r + 2] = w[0]; R[r + 3] = w[1]; R[r + 4] = v[2]; R[r + 5] = v[3]; R[r + 6] = w[2]; R[r + 7] = w[3];
    }
    all.push(R);
  }
  return all;
}
function randomPsi(N) { const p = new Float64Array(4 * N); let s = 0; for (let i = 0; i < 4 * N; i++) { p[i] = rnd() * 2 - 1; s += p[i] * p[i]; } s = Math.sqrt(s); for (let i = 0; i < 4 * N; i++) p[i] /= s; return p; }
function rhoF(psi, N) { const r = new Float64Array(N); for (let x = 0; x < N; x++) { const o = 4 * x; r[x] = psi[o] * psi[o] + psi[o + 1] * psi[o + 1] + psi[o + 2] * psi[o + 2] + psi[o + 3] * psi[o + 3]; } return r; }
function currentF(lat, psi, a, n) { // J(x) = sum_k |P+ psi(x-k e_a)|^2 - |P- psi(x+(k+1)e_a)|^2
  const N = lat.N, P = new Float64Array(N), M = new Float64Array(N), J = new Float64Array(N);
  for (let x = 0; x < N; x++) {
    const i = 4 * x; let sr, si, dr, di, w = 2;
    if (a === 0) { sr = (psi[i] + psi[i + 2]) * 0.5; si = (psi[i + 1] + psi[i + 3]) * 0.5; dr = (psi[i] - psi[i + 2]) * 0.5; di = (psi[i + 1] - psi[i + 3]) * 0.5; }
    else if (a === 1) { sr = (psi[i] + psi[i + 3]) * 0.5; si = (psi[i + 1] - psi[i + 2]) * 0.5; dr = (psi[i] - psi[i + 3]) * 0.5; di = (psi[i + 1] + psi[i + 2]) * 0.5; }
    else { sr = psi[i]; si = psi[i + 1]; dr = psi[i + 2]; di = psi[i + 3]; w = 1; }
    P[x] = w * (sr * sr + si * si); M[x] = w * (dr * dr + di * di);
  }
  for (let k = 0; k < n; k++) { const tm = lat.shift(a, -k), tp = lat.shift(a, k + 1); for (let x = 0; x < N; x++) J[x] += P[tm[x]] - M[tp[x]]; }
  return J;
}
function walkTrace(lat, psi0, phs, reads, opt = {}) {
  const N = lat.N; let cur = Float64Array.from(psi0), nxt = new Float64Array(4 * N);
  const tr = { rho0: rhoF(cur, N), J: [], Jafter: [], rho: [], states: [] };
  for (let s = 0; s < 15; s++) {
    const [a, n] = BEAT[s];
    tr.J.push(currentF(lat, cur, a, n));               // from the field BEFORE the sub-step
    stepF(lat, cur, nxt, a, n, phs[s]); if (reads) applyRead(reads[s], nxt, N);
    if (opt.after) tr.Jafter.push(currentF(lat, nxt, a, n)); // plant P4c: from the field after the sub-step (and its read)
    tr.rho.push(rhoF(nxt, N)); if (opt.states) tr.states.push(Float64Array.from(nxt));
    const t = cur; cur = nxt; nxt = t;
  }
  tr.final = cur; return tr;
}
function beatBuf(lat, A, B, phs, reads) { let cur = A, nxt = B; for (let s = 0; s < 15; s++) { stepF(lat, cur, nxt, BEAT[s][0], BEAT[s][1], phs[s]); if (reads) applyRead(reads[s], nxt, lat.N); const t = cur; cur = nxt; nxt = t; } return cur; }
function divF(lat, E) { const N = lat.N, G = new Float64Array(N); for (let b = 0; b < 3; b++) { const t = lat.shift(b, -1); for (let x = 0; x < N; x++) G[x] += E[b][x] - E[b][t[x]]; } return G; }
function lawResid(lat, tr) { // C1
  let m = 0;
  for (let s = 0; s < 15; s++) { const a = BEAT[s][0], t = lat.shift(a, -1), prev = s ? tr.rho[s - 1] : tr.rho0, r = tr.rho[s], J = tr.J[s]; for (let x = 0; x < lat.N; x++) m = Math.max(m, Math.abs(r[x] - prev[x] + J[x] - J[t[x]])); }
  return m;
}
function gaussResid(lat, fields, mode) { // C4: max over sub-steps and sites of |G - G(before the beat)|, E = 0 at the start
  const N = lat.N, E = [new Float64Array(N), new Float64Array(N), new Float64Array(N)];
  const G0 = new Float64Array(N); for (const f of fields) for (let x = 0; x < N; x++) G0[x] -= f.q * f.tr.rho0[x];
  let m = 0;
  for (let s = 0; s < 15; s++) {
    const a = BEAT[s][0];
    for (const f of fields) {
      if (mode === 'skip1' && a === 1) continue;
      const J = mode === 'after' ? f.tr.Jafter[s] : f.tr.J[s], sg = mode === 'plus' ? f.q : -f.q;
      for (let x = 0; x < N; x++) E[a][x] += sg * J[x];
    }
    const G = divF(lat, E);
    for (let x = 0; x < N; x++) { let g = G[x]; for (const f of fields) g -= f.q * f.tr.rho[s][x]; m = Math.max(m, Math.abs(g - G0[x])); }
  }
  return m;
}
function gaugeLinks(lat, u, g, sign) { return u.map((ua, a) => { const t = lat.shift(a, 1), v = new Float64Array(lat.N); for (let x = 0; x < lat.N; x++) v[x] = ua[x] + sign * (g[t[x]] - g[x]); return v; }); }
function phaseMul(psi, ang, N) { const o_ = new Float64Array(4 * N); for (let x = 0; x < N; x++) { const c = Math.cos(ang[x]), s = Math.sin(ang[x]), o = 4 * x; o_[o] = c * psi[o] - s * psi[o + 1]; o_[o + 1] = c * psi[o + 1] + s * psi[o]; o_[o + 2] = c * psi[o + 2] - s * psi[o + 3]; o_[o + 3] = c * psi[o + 3] + s * psi[o + 2]; } return o_; }
function maxDiff(A, B) { let m = 0; for (let i = 0; i < A.length; i += 2) m = Math.max(m, Math.hypot(A[i] - B[i], A[i + 1] - B[i + 1])); return m; }
function maxAbsDiffReal(A, B) { let m = 0; for (let i = 0; i < A.length; i++) m = Math.max(m, Math.abs(A[i] - B[i])); return m; }

// ---------- C1..C4 ----------
const FL = [6, 8, 12, 16, 24], QS = [1, -2];
const res = {}; // name -> L -> list of values
const put = (name, L, v) => { ((res[name] ??= {})[L] ??= []).push(v); };
for (const L of FL) {
  const lat = lattice(L), N = lat.N;
  for (const q of QS) for (const withReads of [false, true]) {
    const psi = randomPsi(N);
    const u = [0, 1, 2].map(() => Float64Array.from({ length: N }, () => (rnd() * 2 - 1) * Math.PI));
    const g = Float64Array.from({ length: N }, () => (rnd() * 2 - 1) * Math.PI);
    const reads = withReads ? randomReads(N) : null;
    const qg = g.map(v => q * v);
    const phs = prepPhases(lat, u, q);
    const tr = walkTrace(lat, psi, phs, reads, { after: true, states: true });
    put('C1', L, lawResid(lat, tr));
    put('C4', L, gaussResid(lat, [{ q, tr }], 'ok'));
    put('P4a', L, gaussResid(lat, [{ q, tr }], 'skip1'));
    put('P4b', L, gaussResid(lat, [{ q, tr }], 'plus'));
    put('P4c', L, gaussResid(lat, [{ q, tr }], 'after'));
    const psig = phaseMul(psi, qg, N);
    const want = tr.states.map(st => phaseMul(st, qg, N)); // (walk(u) psi)^g after every sub-step
    const cmp = (links) => { const t2 = walkTrace(lat, psig, prepPhases(lat, links, q), reads, { states: true }); let m = 0, mj = 0; for (let s = 0; s < 15; s++) { m = Math.max(m, maxDiff(t2.states[s], want[s])); mj = Math.max(mj, maxAbsDiffReal(t2.J[s], tr.J[s])); } return [m, mj]; };
    const [c2, c3] = cmp(gaugeLinks(lat, u, g, +1));
    put('C2', L, c2); put('C3', L, c3);
    put('P2a', L, cmp(u)[0]);
    put('P2b', L, cmp(gaugeLinks(lat, u, g, -1))[0]);
    if (q === 1) { // two fields of charges +1 and -1 in the same links, one E
      const psiB = randomPsi(N), trB = walkTrace(lat, psiB, prepPhases(lat, u, -1), reads, {});
      put('C4two', L, gaussResid(lat, [{ q: 1, tr }, { q: -1, tr: trB }], 'ok'));
      put('C1neg', L, lawResid(lat, trB));
    }
  }
}
say('== FLOATING POINT. value = largest |residual| over sites and the 15 sub-steps; bar 1e-12 (green at or below); plants convicted at 1e-6 or more ==');
say('== order of the four values in []: q=+1 no reads, q=+1 reads, q=-2 no reads, q=-2 reads (C4two, C1neg: no reads, reads) ==');
for (const name of ['C1', 'C1neg', 'C2', 'C3', 'C4', 'C4two']) for (const L of FL) { const v = res[name][L], m = Math.max(...v); say(`${name} L=${L} measured=${e(m)} bar=1e-12 ${m <= BAR ? 'green' : 'RED'} [${v.map(e).join(', ')}]`); }
for (const name of ['P2a', 'P2b', 'P4a', 'P4b', 'P4c']) for (const L of FL) { const v = res[name][L], m = Math.min(...v); say(`plant ${name} L=${L} measured(min over the four runs)=${e(m)} ${m >= PLANT ? 'convicted' : 'NOT CONVICTED'} [${v.map(e).join(', ')}]`); }

// ---------- C6 ----------
function uniformLinks(N, theta) { return [new Float64Array(N).fill(theta), new Float64Array(N), new Float64Array(N)]; }
function Wapply(lat, theta, psi, reads) { return Float64Array.from(beatBuf(lat, Float64Array.from(psi), new Float64Array(4 * lat.N), prepPhases(lat, uniformLinks(lat.N, theta), 1), reads)); }
for (const L of FL) {
  const lat = lattice(L), N = lat.N, vals = [], pa = [], pb = [];
  for (const withReads of [false, true]) {
    const psi = randomPsi(N), theta = rnd() * TAU, reads = withReads ? randomReads(N) : null;
    const Dang = (t0) => Float64Array.from({ length: N }, (_, x) => (x % L) * t0);
    const t0 = TAU / L, D = Dang(t0), Wpsi = Wapply(lat, theta, psi, reads);
    vals.push(maxDiff(Wapply(lat, theta + t0, phaseMul(psi, D, N), reads), phaseMul(Wpsi, D, N)));
    // plant, reading A: W shifted by pi/L, D unchanged (2 pi/L)
    pa.push(maxDiff(Wapply(lat, theta + Math.PI / L, phaseMul(psi, D, N), reads), phaseMul(Wpsi, D, N)));
    // plant, reading B: theta0 = pi/L in both W and D (D then not single valued across the seam)
    const Dh = Dang(Math.PI / L);
    pb.push(maxDiff(Wapply(lat, theta + Math.PI / L, phaseMul(psi, Dh, N), reads), phaseMul(Wpsi, Dh, N)));
  }
  const m = Math.max(...vals);
  say(`C6 L=${L} measured=${e(m)} bar=1e-12 ${m <= BAR ? 'green' : 'RED'} [no reads ${e(vals[0])}, reads ${e(vals[1])}]`);
  say(`plant P6 L=${L} reading A (W shifted by pi/L, D with 2pi/L) measured(min)=${e(Math.min(...pa))} ${Math.min(...pa) >= PLANT ? 'convicted' : 'NOT CONVICTED'} [${pa.map(e).join(', ')}]; reading B (pi/L in W and in D) measured(min)=${e(Math.min(...pb))} ${Math.min(...pb) >= PLANT ? 'convicted' : 'NOT CONVICTED'} [${pb.map(e).join(', ')}]`);
}

// ---------- C5 ----------
function traceF(lat, theta, pmax, reads) { // F_p = Re Tr W(theta)^p, p = 1..pmax, beat applied to each basis vector
  const N = lat.N, phs = prepPhases(lat, uniformLinks(N, theta), 1), A = new Float64Array(4 * N), B = new Float64Array(4 * N), F = new Float64Array(pmax + 1);
  for (let j = 0; j < 2 * N; j++) {
    let cur = A, other = B; cur.fill(0); cur[2 * j] = 1;
    for (let p = 1; p <= pmax; p++) { const r = beatBuf(lat, cur, other, phs, reads); F[p] += r[2 * j]; other = cur; cur = r; }
  }
  return F;
}
for (const L of [6, 8]) for (const withReads of [false, true]) {
  const lat = lattice(L), N = lat.N, reads = withReads ? randomReads(N) : null, tag = `L=${L} ${withReads ? 'reads' : 'no reads'}`, dim = 2 * N;
  const scan = []; for (let j = 0; j < 24; j++) scan.push(traceF(lat, j * (TAU / L) / 24, 4, reads));
  const spread = [0, 0, 0, 0, 0]; for (let p = 1; p <= 4; p++) for (let j = 0; j < 24; j++) spread[p] = Math.max(spread[p], Math.abs(scan[j][p] - scan[0][p]));
  let p = 0; for (let k = 1; k <= 4 && !p; k++) if (spread[k] > 1e-6) p = k;
  say(`C5 ${tag}: spreads max|F_p(theta)-F_p(0)| p=1..4: ${spread.slice(1).map(e).join(', ')}; F_p(0) p=1..4: ${Array.from(scan[0]).slice(1).map(v => v.toFixed(9)).join(', ')}; chosen p=${p || 'NONE'}`);
  if (!p) { say(`C5 ${tag}: no p in 1..4 has a spread over 1e-6; (a),(b),(c),P5 not taken`); continue; }
  const F = (th) => traceF(lat, th, p, reads)[p];
  const bar = 1e-9 * dim, ths = [0, 1, 2, 3, 4].map(() => rnd() * TAU), base = ths.map(F);
  const da = ths.map((t, i) => Math.abs(F(t + TAU / L) - base[i])), db = ths.map((t, i) => Math.abs(F(t + Math.PI / L) - base[i]));
  const ma = Math.max(...da);
  say(`C5a period ${tag} p=${p} measured=${e(ma)} bar=${e(bar)} ${ma <= bar ? 'green' : 'RED'} [${da.map(e).join(', ')}]`);
  say(`plant C5b half period ${tag} p=${p} measured(max over 5 theta)=${e(Math.max(...db))} (min ${e(Math.min(...db))}) ${Math.max(...db) >= PLANT ? 'convicted' : 'NOT CONVICTED'} [${db.map(e).join(', ')}]`);
  const NN = 12;
  const second = (h) => { const f = []; for (let j = -1; j <= NN; j++) f.push(F(j * h)); let sum = 0, big = 0; for (let j = 0; j < NN; j++) { const d = f[j + 2] - 2 * f[j + 1] + f[j]; sum += d; big = Math.max(big, Math.abs(d)); } return [sum, big]; };
  const [sum, big] = second(TAU / (L * NN));
  say(`C5c average ${tag} p=${p} measured=${e(Math.abs(sum))} bar=${e(bar)} ${Math.abs(sum) <= bar ? 'green' : 'RED'}; largest single second difference=${e(big)}`);
  const [sumP, bigP] = second(2.5 * Math.PI / (L * NN));
  say(`plant P5 ${tag} p=${p} measured=${e(Math.abs(sumP))} ${Math.abs(sumP) >= PLANT ? 'convicted' : 'NOT CONVICTED'} (largest single second difference ${e(bigP)})`);
}

// ---------- exact whole numbers ----------
const mod4 = (m) => ((m % 4) + 4) % 4;
function alongI(lat, ka, a, n) { const A = new Int32Array(lat.N); for (let k = 0; k < n; k++) { const t = lat.shift(a, k); for (let y = 0; y < lat.N; y++) A[y] += ka[t[y]]; } return A; }
function prepZ(lat, k, q, list, backPlant) { return list.map(([a, n]) => { const N = lat.N, A = alongI(lat, k[a], a, n), xm = lat.shift(a, -n), Kf = new Uint8Array(N), Kb = new Uint8Array(N); for (let x = 0; x < N; x++) { Kf[x] = mod4(q * A[xm[x]]); Kb[x] = mod4((backPlant ? q : -q) * A[x]); } return { Kf, Kb }; }); }
// T(+) = (1+sigma_a) X fixed by s, T(-) by d (no halving) for a = 0, 1; a = 2: upper and lower component
function stepZ(lat, X, o_, a, n, ph) {
  const N = lat.N, xm = lat.shift(a, -n), xp = lat.shift(a, n), Kf = ph.Kf, Kb = ph.Kb;
  for (let x = 0; x < N; x++) {
    const i = 4 * xm[x], j = 4 * xp[x], o = 4 * x; let sr, si, dr, di;
    if (a === 0) { sr = X[i] + X[i + 2]; si = X[i + 1] + X[i + 3]; dr = X[j] - X[j + 2]; di = X[j + 1] - X[j + 3]; }
    else if (a === 1) { sr = X[i] + X[i + 3]; si = X[i + 1] - X[i + 2]; dr = X[j] - X[j + 3]; di = X[j + 1] + X[j + 2]; }
    else { sr = X[i]; si = X[i + 1]; dr = X[j + 2]; di = X[j + 3]; }
    let pr, pi, mr, mi;
    switch (Kf[x]) { case 0: pr = sr; pi = si; break; case 1: pr = -si; pi = sr; break; case 2: pr = -sr; pi = -si; break; default: pr = si; pi = -sr; }
    switch (Kb[x]) { case 0: mr = dr; mi = di; break; case 1: mr = -di; mi = dr; break; case 2: mr = -dr; mi = -di; break; default: mr = di; mi = -dr; }
    if (a === 0) { o_[o] = pr + mr; o_[o + 1] = pi + mi; o_[o + 2] = pr - mr; o_[o + 3] = pi - mi; }
    else if (a === 1) { o_[o] = pr + mr; o_[o + 1] = pi + mi; o_[o + 2] = mi - pi; o_[o + 3] = pr - mr; }
    else { o_[o] = pr; o_[o + 1] = pi; o_[o + 2] = mr; o_[o + 3] = mi; }
  }
}
function currentZ(lat, X, a, n) {
  const N = lat.N, P = new Array(N), M = new Array(N), J = new Array(N).fill(0n), w = a < 2 ? 2n : 1n;
  for (let x = 0; x < N; x++) {
    const i = 4 * x; let sr, si, dr, di;
    if (a === 0) { sr = X[i] + X[i + 2]; si = X[i + 1] + X[i + 3]; dr = X[i] - X[i + 2]; di = X[i + 1] - X[i + 3]; }
    else if (a === 1) { sr = X[i] + X[i + 3]; si = X[i + 1] - X[i + 2]; dr = X[i] - X[i + 3]; di = X[i + 1] + X[i + 2]; }
    else { sr = X[i]; si = X[i + 1]; dr = X[i + 2]; di = X[i + 3]; }
    P[x] = w * (sr * sr + si * si); M[x] = w * (dr * dr + di * di);
  }
  for (let k = 0; k < n; k++) { const tm = lat.shift(a, -k), tp = lat.shift(a, k + 1); for (let x = 0; x < N; x++) J[x] += P[tm[x]] - M[tp[x]]; }
  return J;
}
function densZ(X, N) { const D = new Array(N); for (let x = 0; x < N; x++) { const o = 4 * x; D[x] = X[o] * X[o] + X[o + 1] * X[o + 1] + X[o + 2] * X[o + 2] + X[o + 3] * X[o + 3]; } return D; }
function divZ(lat, E) { const N = lat.N, G = new Array(N).fill(0n); for (let b = 0; b < 3; b++) { const t = lat.shift(b, -1); for (let x = 0; x < N; x++) G[x] += E[b][x] - E[b][t[x]]; } return G; }
const zeros = (n) => new Array(n).fill(0n);
const absZ = (v) => v < 0n ? -v : v;
const BEAT3 = [...BEAT, ...BEAT, ...BEAT];
const randK = (N) => [0, 1, 2].map(() => Int32Array.from({ length: N }, () => Math.floor(rnd() * 4)));
const randX = (N) => Array.from({ length: 4 * N }, () => BigInt(Math.floor(rnd() * 7) - 3));
function ledger(E, a, q, J, N, opt = {}) { // E_a <- 4 E_a - q J, E_b <- 4 E_b (axes 0, 1); E_2 <- E_2 - q J (axis 2)
  if (a < 2 && !opt.noFactor) for (let b = 0; b < 3; b++) { const Eb = E[b]; for (let x = 0; x < N; x++) Eb[x] *= 4n; }
  if (a === 2 && opt.noAxis2) return;
  const Ea = E[a], Q = BigInt(q); for (let x = 0; x < N; x++) Ea[x] -= Q * J[x];
}
say('== EXACT WHOLE NUMBERS (BigInt), three beats = 45 sub-steps, zero tolerance: value = number of nonzero residuals (largest |residual|) ==');
const XL = [8, 12, 16];
for (const L of XL) {
  const lat = lattice(L), N = lat.N;
  // X1: the law (and G' = 4 G or G' = G with E = 0 at the start), random X and links, q = 1 and q = -2
  let bad1 = 0, max1 = 0n, bad1g = 0, max1g = 0n, growth = 0;
  for (const q of QS) {
    const k = randK(N), phs = prepZ(lat, k, q, BEAT3); let X = randX(N), Y = zeros(4 * N); const E = [zeros(N), zeros(N), zeros(N)], Q = BigInt(q);
    let D = densZ(X, N), G = divZ(lat, E).map((v, x) => v - Q * D[x]);
    for (let s = 0; s < 45; s++) {
      const [a, n] = BEAT3[s], f = a < 2 ? 4n : 1n, J = currentZ(lat, X, a, n), tm = lat.shift(a, -1);
      stepZ(lat, X, Y, a, n, phs[s]); const D1 = densZ(Y, N);
      for (let x = 0; x < N; x++) { const r = D1[x] - f * D[x] + J[x] - J[tm[x]]; if (r !== 0n) { bad1++; if (absZ(r) > max1) max1 = absZ(r); } }
      ledger(E, a, q, J, N); const dv = divZ(lat, E);
      for (let x = 0; x < N; x++) { const g1 = dv[x] - Q * D1[x], r = g1 - f * G[x]; if (r !== 0n) { bad1g++; if (absZ(r) > max1g) max1g = absZ(r); } G[x] = g1; }
      D = D1; const t = X; X = Y; Y = t;
    }
    for (const v of D) growth = Math.max(growth, v.toString(2).length);
  }
  say(`X1 law L=${L} measured=${bad1} (${max1}) bar=0 ${bad1 === 0 ? 'green' : 'RED'} [q=+1 and q=-2 together, ${2 * 45 * N} residuals; largest density at the end ${growth} bits]`);
  say(`X1 ledger G'=4G or G L=${L} measured=${bad1g} (${max1g}) bar=0 ${bad1g === 0 ? 'green' : 'RED'}`);

  // X2: Gauss from the two-charge start
  for (const backPlant of [false, true]) {
    const k = backPlant ? X2k : randK(N); if (!backPlant) var X2k = k;
    const idx = (x, y, z) => x + L * (y + L * z), A = idx(1, 1, 1), B = idx(4, 1, 1);
    const fields = [{ q: 1, X: zeros(4 * N), ph: prepZ(lat, k, 1, BEAT3, backPlant) }, { q: -1, X: zeros(4 * N), ph: prepZ(lat, k, -1, BEAT3, backPlant) }];
    fields[0].X[4 * A] = 1n; fields[1].X[4 * B] = 1n;
    const mkE = () => { const E = [zeros(N), zeros(N), zeros(N)]; for (const x of [1, 2, 3]) E[0][idx(x, 1, 1)] = 1n; return E; };
    const E = mkE(), Ea = mkE(), Eb = mkE();
    const resid = (E_) => { const dv = divZ(lat, E_); let c = 0, m = 0n; for (let x = 0; x < N; x++) { let r = dv[x]; for (const f of fields) r -= BigInt(f.q) * f.D[x]; if (r !== 0n) { c++; if (absZ(r) > m) m = absZ(r); } } return [c, m]; };
    for (const f of fields) f.D = densZ(f.X, N);
    if (!backPlant) {
      const [c0] = resid(E); let cOther = 0; { const dv = divZ(lat, E); for (let x = 0; x < N; x++) { let r = dv[x]; for (const f of fields) r += BigInt(f.q) * f.D[x]; if (r !== 0n) cOther++; } }
      say(`X2 start L=${L}: nonzero starting residuals div E - sum q D = ${c0} (sign as specified ${c0 === 0 ? 'holds' : 'FAILS'}); with the other sign, div E + sum q D, nonzero at ${cOther} sites`);
    }
    const tot = { ok: [0, 0n], a: [0, 0n], b: [0, 0n] }; const acc = (t, [c, m]) => { t[0] += c; if (m > t[1]) t[1] = m; };
    let Y = zeros(4 * N);
    for (let s = 0; s < 45; s++) {
      const [a, n] = BEAT3[s];
      for (const f of fields) { f.J = currentZ(lat, f.X, a, n); stepZ(lat, f.X, Y, a, n, f.ph[s]); const t = f.X; f.X = Y; Y = t; f.D = densZ(f.X, N); }
      // one ledger takes both deposits: the factor 4 once, then each deposit
      const dep = (E_, opt) => { if (a < 2 && !opt.noFactor) for (let b = 0; b < 3; b++) for (let x = 0; x < N; x++) E_[b][x] *= 4n; if (a === 2 && opt.noAxis2) return; for (const f of fields) { const Q = BigInt(f.q); for (let x = 0; x < N; x++) E_[a][x] -= Q * f.J[x]; } };
      dep(E, {}); acc(tot.ok, resid(E));
      if (!backPlant) { dep(Ea, { noFactor: true }); acc(tot.a, resid(Ea)); dep(Eb, { noAxis2: true }); acc(tot.b, resid(Eb)); }
    }
    if (!backPlant) {
      say(`X2 Gauss L=${L} measured=${tot.ok[0]} (${tot.ok[1]}) bar=0 ${tot.ok[0] === 0 ? 'green' : 'RED'} [${45 * N} residuals]`);
      say(`plant PX2a L=${L} (factor 4 left off the ledger) nonzero residuals=${tot.a[0]} ${tot.a[0] > 0 ? 'convicted' : 'NOT CONVICTED'}`);
      say(`plant PX2b L=${L} (no deposit on axis 2) nonzero residuals=${tot.b[0]} ${tot.b[0] > 0 ? 'convicted' : 'NOT CONVICTED'}`);
    } else say(`plant PX2c L=${L} (back quarter turn with the forward sign) nonzero Gauss residuals=${tot.ok[0]} ${tot.ok[0] > 0 ? 'convicted by X2' : 'not convicted by X2 (residual stays 0, as the specification allowed)'}`);
  }

  // X3: covariance, and PX2c by X3
  for (const backPlant of [false, true]) {
    let bad = 0, total = 0;
    for (const q of QS) {
      const k = randK(N), g = Int32Array.from({ length: N }, () => Math.floor(rnd() * 13) - 6);
      const kg = k.map((ka, a) => { const t = lat.shift(a, 1); return Int32Array.from({ length: N }, (_, x) => ka[x] + g[t[x]] - g[x]); });
      const tw = (X) => { const o_ = new Array(4 * N); for (let x = 0; x < N; x++) for (const c of [0, 2]) { const r = X[4 * x + c], i = X[4 * x + c + 1]; let pr, pi; switch (mod4(q * g[x])) { case 0: pr = r; pi = i; break; case 1: pr = -i; pi = r; break; case 2: pr = -r; pi = -i; break; default: pr = i; pi = -r; } o_[4 * x + c] = pr; o_[4 * x + c + 1] = pi; } return o_; };
      const run = (X, kk) => { const ph = prepZ(lat, kk, q, BEAT3, backPlant); let Y = zeros(4 * N); for (let s = 0; s < 45; s++) { stepZ(lat, X, Y, BEAT3[s][0], BEAT3[s][1], ph[s]); const t = X; X = Y; Y = t; } return X; };
      const X0 = randX(N), lhs = run(tw(X0), kg), rhs = tw(run(X0.slice(), k));
      for (let i = 0; i < 4 * N; i++) { total++; if (lhs[i] !== rhs[i]) bad++; }
    }
    if (!backPlant) say(`X3 covariance L=${L} measured=${bad} bar=0 ${bad === 0 ? 'green' : 'RED'} [q=+1 and q=-2 together, ${total} components after three beats]`);
    else say(`plant PX2c by X3 L=${L} unequal components=${bad} of ${total} ${bad > 0 ? 'convicted' : 'NOT CONVICTED'}`);
  }
}

// ---------- X4: doubles with quarter-turn links stay exact ----------
function stepQ(lat, psi, o_, a, n, ph) { // halving, phases by swap and negate, no trigonometric function
  const N = lat.N, xm = lat.shift(a, -n), xp = lat.shift(a, n), Kf = ph.Kf, Kb = ph.Kb;
  for (let x = 0; x < N; x++) {
    const i = 4 * xm[x], j = 4 * xp[x], o = 4 * x; let sr, si, dr, di;
    if (a === 0) { sr = (psi[i] + psi[i + 2]) * 0.5; si = (psi[i + 1] + psi[i + 3]) * 0.5; dr = (psi[j] - psi[j + 2]) * 0.5; di = (psi[j + 1] - psi[j + 3]) * 0.5; }
    else if (a === 1) { sr = (psi[i] + psi[i + 3]) * 0.5; si = (psi[i + 1] - psi[i + 2]) * 0.5; dr = (psi[j] - psi[j + 3]) * 0.5; di = (psi[j + 1] + psi[j + 2]) * 0.5; }
    else { sr = psi[i]; si = psi[i + 1]; dr = psi[j + 2]; di = psi[j + 3]; }
    let pr, pi, mr, mi;
    switch (Kf[x]) { case 0: pr = sr; pi = si; break; case 1: pr = -si; pi = sr; break; case 2: pr = -sr; pi = -si; break; default: pr = si; pi = -sr; }
    switch (Kb[x]) { case 0: mr = dr; mi = di; break; case 1: mr = -di; mi = dr; break; case 2: mr = -dr; mi = -di; break; default: mr = di; mi = -dr; }
    if (a === 0) { o_[o] = pr + mr; o_[o + 1] = pi + mi; o_[o + 2] = pr - mr; o_[o + 3] = pi - mi; }
    else if (a === 1) { o_[o] = pr + mr; o_[o + 1] = pi + mi; o_[o + 2] = mi - pi; o_[o + 3] = pr - mr; }
    else { o_[o] = pr; o_[o + 1] = pi; o_[o + 2] = mr; o_[o + 3] = mi; }
  }
}
{
  const L = 64, lat = lattice(L), N = lat.N, k = randK(N), ph = prepZ(lat, k, 1, FRAMES[0]);
  const site = 3 + L * (60 + L * 31);
  let X = zeros(4 * N), Y = zeros(4 * N), f = new Float64Array(4 * N), f2 = new Float64Array(4 * N);
  X[4 * site] = 1n; f[4 * site] = 1;
  let badTotal = 0; const per = [];
  for (let t = 1; t <= 13; t++) {
    for (let s = 0; s < 5; s++) { const [a, n] = FRAMES[0][s]; stepZ(lat, X, Y, a, n, ph[s]); let tz = X; X = Y; Y = tz; stepQ(lat, f, f2, a, n, ph[s]); const tf = f; f = f2; f2 = tf; }
    const scale = Math.pow(2, 4 * t); let bad = 0, nz = 0, bits = 0;
    for (let i = 0; i < 4 * N; i++) { const v = f[i] * scale; if (!Number.isInteger(v) || BigInt(v) !== X[i]) bad++; if (X[i] !== 0n) { nz++; const b = absZ(X[i]).toString(2).length; if (b > bits) bits = b; } }
    badTotal += bad; per.push(`t=${t}: ${bad} unequal, ${nz} nonzero, ${bits} bits`);
  }
  say(`X4 doubles exact L=${L} q=1 start site (3,60,31) measured=${badTotal} unequal components over t=1..13 bar=0 ${badTotal === 0 ? 'green' : 'RED'} [${per.join('; ')}]`);
}

const wall = Number(process.hrtime.bigint() - T0) / 1e9;
say(`seed=0x${SEED.toString(16)} node=${process.version} wall time=${wall.toFixed(1)} s`);
say(`sha256(script)=${createHash('sha256').update(readFileSync(fileURLToPath(import.meta.url))).digest('hex')}`);
