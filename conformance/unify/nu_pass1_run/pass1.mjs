// NU-PASS-1 (conformance/unify/NU_PASS1_STAKE.md, frozen 756602de): the host, on lane R's certified kernel and NU-DOSE-1's fork
// (../nu_dose1_run/kernel/fork.wasm). Every walk and read is the kernel's; the host builds the packets, reads rho back from the
// kernel's RHO area each frame, and computes the observables, the bars and the branches.
//
// usage: node pass1.mjs <stage> <kernel dir>       stages: ref32 mode32 free onepass band trace read
// exit 0: the gate green with its plant convicted, or the read printed; 1: red or the plant not convicted; 2: a refusal
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const HR = 0x1FC0000, EPS = 2 ** -52, TWO_PI = 2 * Math.PI;
const L = 32, NQ = 2 * L, N = 4 * L, F = 1 / (2 * L);
const NREAD = [1 / Math.SQRT2, 0, 1 / Math.SQRT2];
const FRAME = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]];
const MID = [0, 1, 0];
const HSTRONG = Math.LN2, HWEAK = 2 / 512;
const R3 = 1 / Math.sqrt(3);
const MEMBERS = {
  first_with: { k: [0, 0, 0], m: 2, v1: 1, P: 16, x0: 0, T: 512 },
  first_against: { k: [0, 0, 0], m: 62, v1: -1, P: 16, x0: 16 },
  third_with: { k: [Math.PI / 4, 0, 0], m: 4, v1: R3, P: 6, x0: 16 },
  third_against: { k: [Math.PI / 4, 0, 0], m: 60, v1: -R3, P: 6, x0: 16 },
  rest: { k: [Math.PI / 2, 0, Math.PI / 2], m: 2, v1: 0, P: 4, x0: 16 },
};
for (const mb of Object.values(MEMBERS)) if (!mb.T) mb.T = Math.ceil(L / (1 - mb.v1));

const [stage, kdir] = process.argv.slice(2);
const MODS = {};
const mod = (name) => (MODS[name] ||= new WebAssembly.Module(readFileSync(join(kdir, name + '.wasm'))));
const fresh = (name) => new WebAssembly.Instance(mod(name), {}).exports;
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };
const eqBits = (a, b) => a.length === b.length && a.every((x, i) => bitsOf(x) === bitsOf(b[i]));
const e = (x, p = 6) => x.toExponential(p);
const say = (s) => console.log(s);
function refuse(K, what) { if (K.sx_refusals() !== 0) { say(`REFUSED: ${what}, refusals ${K.sx_refusals()}`); process.exit(2); } }
function ok(r, K, what) { if (r !== 1) { say(`REFUSED: ${what} returned ${r}`); process.exit(2); } refuse(K, what); }
const qm = (m, l) => (TWO_PI * m) / l;

function block(kname, l, k, subs, nread, a) {
  const K = fresh(kname);
  const dv = new DataView(K.memory.buffer);
  subs.forEach(([ax, sz], i) => { dv.setFloat64(HR + 0x100 + 16 * i, ax, true); dv.setFloat64(HR + 0x100 + 16 * i + 8, sz, true); });
  ok(K.sxr_subs(subs.length), K, 'sxr_subs');
  if (a) ok(K.sxr_blockm(l, k[0], k[1], k[2], 0, nread[0], nread[1], nread[2], a[0], a[1], a[2]), K, 'sxr_blockm');
  else ok(K.sxr_block(l, k[0], k[1], k[2], 0, nread[0], nread[1], nread[2]), K, 'sxr_block');
  return K;
}
function bq(K, l) {
  const dv = new DataView(K.memory.buffer); const out = [];
  for (let m = 0; m < 2 * l; m++) { const r = []; for (let j = 0; j < 8; j++) r.push(dv.getFloat64(HR + 0x1000 + 64 * m + 8 * j, true)); out.push(r); }
  return out;
}
// complex helpers: [re, im]
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const ca = (a, b) => [a[0] + b[0], a[1] + b[1]];
const cj = (a) => [a[0], -a[1]];
const m2 = (w) => [[[w[0], w[1]], [w[2], w[3]]], [[w[4], w[5]], [w[6], w[7]]]];
const mv = (M, v) => [ca(cm(M[0][0], v[0]), cm(M[0][1], v[1])), ca(cm(M[1][0], v[0]), cm(M[1][1], v[1]))];
const mmul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => ca(cm(A[i][0], B[0][j]), cm(A[i][1], B[1][j]))));
const mpow = (A, p) => { let R = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]]; for (let i = 0; i < p; i++) R = mmul(R, A); return R; };
const offId = (A) => Math.max(Math.abs(A[0][0][0] - 1), Math.abs(A[0][0][1]), Math.abs(A[0][1][0]), Math.abs(A[0][1][1]),
  Math.abs(A[1][0][0]), Math.abs(A[1][0][1]), Math.abs(A[1][1][0] - 1), Math.abs(A[1][1][1]));

// the band e^(-i omega): +1 vector of nhat . sigma; branch A (nhat_z > -1/2): first component real and positive; branch B: second
function band(w8, forceB = false) {
  const w = w8[0], z = -w8[1], y = w8[4], x = -w8[5];
  const s = Math.hypot(x, y, z); const nh = [x / s, y / s, z / s];
  const A = !forceB && nh[2] > -0.5;
  let u;
  if (A) { const nn = Math.hypot(1 + nh[2], nh[0], nh[1]); u = [[(1 + nh[2]) / nn, 0], [nh[0] / nn, nh[1] / nn]]; }
  else { const nn = Math.hypot(nh[0], nh[1], 1 - nh[2]); u = [[nh[0] / nn, -nh[1] / nn], [(1 - nh[2]) / nn, 0]]; }
  return { u, nh, branchA: A };
}
function vel1(k) { const c = k.map(Math.cos); const s = c[0] * c[1] * c[2]; return Math.sin(k[1]) * c[0] * c[2] / Math.sqrt(1 - s * s); }

// the packet: 13 momenta m* + j, c_j = exp(-j^2/8) e^(-i q_j x0); amendment 1: u_m follows the centre's band continuously
function eigPlus(nh) { // +1 eigenvector of nhat . sigma
  if (nh[2] > -0.5) { const nn = Math.hypot(1 + nh[2], nh[0], nh[1]); return [[(1 + nh[2]) / nn, 0], [nh[0] / nn, nh[1] / nn]]; }
  const nn = Math.hypot(nh[0], nh[1], 1 - nh[2]); return [[nh[0] / nn, -nh[1] / nn], [(1 - nh[2]) / nn, 0]];
}
function packet(B, mb, opts = {}) {
  const uc = band(B[mb.m]).u;
  const ms = [], cs = [], us = [], ov = [], sg = [];
  let norm = 0;
  for (let j = -6; j <= 6; j++) {
    const m = (((mb.m + j) % NQ) + NQ) % NQ;
    const w8 = B[m]; const w = w8[0], z = -w8[1], y = w8[4], x = -w8[5]; const s = Math.hypot(x, y, z);
    let u, sign = 1;
    if (s < 1e-12) u = uc;
    else {
      const nh = [x / s, y / s, z / s];
      const up = eigPlus(nh), um = eigPlus([-nh[0], -nh[1], -nh[2]]);
      const dot = (p, q) => ca(cm(cj(p[0]), q[0]), cm(cj(p[1]), q[1]));
      const op = Math.hypot(...dot(uc, up)), om = Math.hypot(...dot(uc, um));
      let pickPlus = op >= om; if (opts.plantBand && j === 1) pickPlus = !pickPlus;
      u = pickPlus ? up : um; sign = pickPlus ? 1 : -1;
      const d = dot(uc, u); const r = Math.hypot(...d); const ph = [d[0] / r, -d[1] / r]; // multiply u by conj(d)/|d|
      u = [cm(u[0], ph), cm(u[1], ph)];
    }
    const d2 = ca(cm(cj(uc[0]), u[0]), cm(cj(uc[1]), u[1]));
    const amp = Math.exp(-j * j / 8), phs = -qm(j, L) * mb.x0;
    ms.push(m); cs.push([amp * Math.cos(phs), amp * Math.sin(phs)]); us.push(u); ov.push(Math.hypot(...d2)); sg.push(sign); norm += amp * amp;
  }
  const sc = 1 / Math.sqrt(norm);
  const psi = Array.from({ length: N }, () => [0, 0]);
  ms.forEach((m, i) => { psi[2 * m] = cm([cs[i][0] * sc, cs[i][1] * sc], us[i][0]); psi[2 * m + 1] = cm([cs[i][0] * sc, cs[i][1] * sc], us[i][1]); });
  const vk = (m) => { const k = [mb.k[0], mb.k[1] + qm(m, L), mb.k[2]]; const c = k.map(Math.cos); const s = c[0] * c[1] * c[2]; return Math.abs(s) >= 1 ? 1 : vel1(k); };
  const vbar = ms.reduce((acc, m, i) => acc + (cs[i][0] ** 2 + cs[i][1] ** 2) * sc * sc * sg[i] * vk(m), 0);
  return { psi, ov, vbar };
}
// phi at sigma2, the kernel's phase reduced in integers
function phi(s2) {
  const sf = Math.sqrt(F); const o = [];
  for (let m = 0; m < NQ; m++) { const r = (((m * s2) % (2 * L)) + 2 * L) % (2 * L); const x = -((TWO_PI * r) / (2 * L)); o.push([Math.cos(x) * sf, Math.sin(x) * sf]); }
  return o;
}
function rhoBack(K) {
  const dv = new DataView(K.memory.buffer); const r = new Float64Array(2 * N * N);
  for (let i = 0; i < 2 * N * N; i++) r[i] = dv.getFloat64(HR + 0x10000 + 8 * i, true);
  return r;
}
// Tr(P_on rho) = sum_s sum_ij conj(phi_i) rho[(2i+s),(2j+s)] phi_j
function planeWeight(r, ph) {
  let acc = 0;
  for (let s = 0; s < 2; s++) for (let i = 0; i < NQ; i++) {
    let tr = 0, ti = 0;
    for (let j = 0; j < NQ; j++) { const o = 2 * ((2 * i + s) * N + (2 * j + s)); const re = r[o], im = r[o + 1]; tr += re * ph[j][0] - im * ph[j][1]; ti += re * ph[j][1] + im * ph[j][0]; }
    acc += ph[i][0] * tr + ph[i][1] * ti;
  }
  return acc;
}
const traceOf = (r, plant = false) => {
  let t = 0, big = -1, bi = 0;
  for (let i = 0; i < N; i++) { const d = r[2 * (i * N + i)]; t += d; if (d > big) { big = d; bi = i; } }
  return plant ? t + big * 1e-6 : t;
};
const pw = (psi) => { let a = 0; for (const z of psi) a += z[0] * z[0] + z[1] * z[1]; return a; };
const vecW = (r, v) => { // <v| rho |v>
  let acc = 0;
  for (let i = 0; i < N; i++) { let tr = 0, ti = 0; for (let j = 0; j < N; j++) { const o = 2 * (i * N + j); tr += r[o] * v[j][0] - r[o + 1] * v[j][1]; ti += r[o] * v[j][1] + r[o + 1] * v[j][0]; } acc += v[i][0] * tr + v[i][1] * ti; }
  return acc;
};
// the free packet after t frames, host arithmetic from the kernel's B_m
function freePsi(B, psi0, t) {
  const out = Array.from({ length: N }, () => [0, 0]);
  for (let m = 0; m < NQ; m++) { const P = mpow(m2(B[m]), t); const v = mv(P, [psi0[2 * m], psi0[2 * m + 1]]); out[2 * m] = v[0]; out[2 * m + 1] = v[1]; }
  return out;
}
const freeW = (psi, ph) => { // Tr(P_on |psi><psi|) = sum_s |sum_j conj(phi_j) psi_(2j+s)|^2
  let acc = 0; for (let s = 0; s < 2; s++) { let re = 0, im = 0; for (let j = 0; j < NQ; j++) { const z = cm(cj(ph[j]), psi[2 * j + s]); re += z[0]; im += z[1]; } acc += re * re + im * im; } return acc;
};
// position-space circular centroid (cells) of a state, from rho
function centroid(r) {
  let cr = 0, ci = 0;
  for (let xs = 0; xs < 2 * L; xs++) {
    const x = xs / 2; let d = 0;
    for (let s = 0; s < 2; s++) { let ar = 0, ai = 0; // rho_xx = (1/NQ) sum_mm' e^{i(q_m - q_m') x} rho[m s, m' s]
      for (let m = 0; m < NQ; m++) for (let mp = 0; mp < NQ; mp++) { const o = 2 * ((2 * m + s) * N + (2 * mp + s)); const th = (qm(m, L) - qm(mp, L)) * x; ar += r[o] * Math.cos(th) - r[o + 1] * Math.sin(th); ai += r[o] * Math.sin(th) + r[o + 1] * Math.cos(th); }
      d += ar / NQ; }
    cr += d * Math.cos(TWO_PI * x / L); ci += d * Math.sin(TWO_PI * x / L);
  }
  return Math.atan2(ci, cr) * L / TWO_PI;
}

// one series: returns per-frame w_t, trace, and the final rho
function run(mb, h, frames, opts = {}) {
  const K = block('fork', L, mb.k, FRAME, NREAD, MID);
  const B = bq(K, L);
  const pk = packet(B, mb, opts);
  const dv = new DataView(K.memory.buffer);
  pk.psi.forEach((z, i) => { dv.setFloat64(HR + 0x3000 + 16 * i, z[0], true); dv.setFloat64(HR + 0x3000 + 16 * i + 8, z[1], true); });
  ok(K.sxr_pure(), K, 'sxr_pure');
  const ws = [], trs = [], cents = [];
  let r;
  for (let t = 0; t < frames; t++) {
    r = rhoBack(K);
    const s2 = (2 * t) % (2 * L);
    ws.push(planeWeight(r, phi(s2))); trs.push(traceOf(r)); if (opts.cent && t <= 8) cents.push(centroid(r));
    if (opts.plantTrace && t === frames - 1) trs[t] = traceOf(r, true);
    ok(K.sxr_read(0, s2, h), K, 'sxr_read');
    ok(K.sxr_walk(), K, 'sxr_walk');
  }
  const rEnd = rhoBack(K);
  refuse(K, 'run');
  return { ws, trs, rEnd, B, pk, cents };
}
const twoP = (h) => 1 - Math.exp(-h);

let red = false;
const judge = (name, green, plant) => { say(`${name} ${green ? 'GREEN' : 'RED'}; plant ${plant ? 'CONVICTED' : 'NOT CONVICTED'}`); if (!green || !plant) red = true; };

if (stage === 'ref32') {
  let green = true, plant = false;
  for (const kb of [[0, 0, 0], [Math.PI / 4, 0, 0], [Math.PI / 2, 0, Math.PI / 2]]) {
    const f = bq(block('fork', L, kb, FRAME, NREAD, MID), L), p = bq(block('fork', L, kb, FRAME, NREAD, [1, 1, 0]), L);
    let bad = 0, pbad = 0;
    for (let m = 0; m < NQ; m++) { const ref = bq(block('certified', L, [kb[0], kb[1] + qm(m, L), kb[2]], FRAME, NREAD), L)[0]; if (!eqBits(f[m], ref)) bad++; if (!eqBits(p[m], ref)) pbad++; }
    say(`  block (${kb[0].toFixed(4)}, ${kb[2].toFixed(4)}) L 32: ${NQ - bad} of ${NQ} bit-equal; plant differs at ${pbad}`);
    green = green && bad === 0; plant = plant || pbad > 0;
  }
  judge('G-REF (L = 32)', green, plant);
} else if (stage === 'mode32') {
  let green = true; let Bt;
  for (const [name, mb] of Object.entries(MEMBERS)) {
    const B = bq(block('fork', L, mb.k, FRAME, NREAD, MID), L); if (name === 'third_with') Bt = B;
    const U = m2(B[mb.m]); const k1 = Math.abs(mb.k[1] + qm(mb.m, L));
    const ulp = 2 ** (Math.floor(Math.log2(k1 || 1)) - 52); const bar = (d) => d * (ulp + 40 * EPS);
    const dev = offId(mpow(U, mb.P)); const divs = []; for (let d = 1; d < mb.P; d++) if (mb.P % d === 0) divs.push(d);
    const early = divs.filter((d) => offId(mpow(U, d)) <= bar(d));
    const v = vel1([mb.k[0], mb.k[1] + qm(mb.m, L), mb.k[2]]);
    say(`  ${name}: returns at ${mb.P}: ${dev <= bar(mb.P)} (deviation ${e(dev, 3)}, bar ${e(bar(mb.P), 3)}); earlier [${early}]; v1 ${v.toFixed(12)}; window ${mb.T}`);
    green = green && dev <= bar(mb.P) && early.length === 0 && Math.abs(v - mb.v1) <= 1e-12;
  }
  const pdev = offId(mpow(m2(Bt[5]), 6));
  say(`  plant (third with at m* + 1): deviation at 6 ${e(pdev, 3)}`);
  judge('G-MODE (L = 32)', green, pdev > 6 * (2 ** -50 + 40 * EPS));
} else if (stage === 'free') {
  let green = true, plantC = false, worst = 0;
  for (const [name, mb] of Object.entries(MEMBERS)) {
    const T = mb.T;
    const s = run(mb, 0, T);
    let maxd = 0, pmax = 0;
    let fp = s.pk.psi;
    for (let t = 0; t < T; t++) {
      if (t > 0) fp = freePsi(s.B, fp, 1);
      const wf = freeW(fp, phi((2 * t) % (2 * L))), wp = freeW(fp, phi((2 * t + 2) % (2 * L)));
      const bar = N * N * EPS * Math.max(t, 1);
      maxd = Math.max(maxd, Math.abs(s.ws[t] - wf) / bar); pmax = Math.max(pmax, Math.abs(s.ws[t] - wp) / bar);
    }
    say(`  ${name}: ${T} frames, max |w_kernel - w_free| / (n^2 eps t) = ${maxd.toFixed(4)}; plant (plane one cell on) ${e(pmax, 3)}`);
    green = green && maxd <= 1; plantC = plantC || pmax > 1;
  }
  judge('G-FREE', green, plantC);
} else if (stage === 'onepass') {
  const count = (ws) => { const pk = Math.max(...ws); let c = 0; for (let t = 1; t < ws.length - 1; t++) if (ws[t - 1] < ws[t] && ws[t] >= ws[t + 1] && ws[t] > pk / 10) c++; return c; };
  let green = true;
  for (const [name, mb] of Object.entries(MEMBERS)) {
    if (name === 'first_with') continue;
    const B = bq(block('fork', L, mb.k, FRAME, NREAD, MID), L); const pk = packet(B, mb);
    const ws = []; let fp = pk.psi; for (let t = 0; t < mb.T; t++) { if (t > 0) fp = freePsi(B, fp, 1); ws.push(freeW(fp, phi((2 * t) % (2 * L)))); }
    const c = count(ws); const tp = ws.indexOf(Math.max(...ws));
    say(`  ${name}: window ${mb.T}, maxima above a tenth of the peak: ${c}; peak ${e(ws[tp], 4)} at t = ${tp}; ends ${e(ws[0], 3)}, ${e(ws[mb.T - 1], 3)}`);
    green = green && c === 1;
  }
  const mb = MEMBERS.third_with; const B = bq(block('fork', L, mb.k, FRAME, NREAD, MID), L); const pk = packet(B, mb);
  const Tp = Math.ceil(1.75 * mb.T); const ws = []; let fp = pk.psi; for (let t = 0; t < Tp; t++) { if (t > 0) fp = freePsi(B, fp, 1); ws.push(freeW(fp, phi((2 * t) % (2 * L)))); }
  const cp = count(ws);
  say(`  plant (third with over ${Tp} frames): maxima above a tenth: ${cp}`);
  judge('G-ONE-PASS', green, cp >= 2);
} else if (stage === 'band') {
  let green = true;
  for (const [name, mb] of Object.entries(MEMBERS)) { const B = bq(block('fork', L, mb.k, FRAME, NREAD, MID), L); const pk = packet(B, mb); const mn = Math.min(...pk.ov); say(`  ${name}: least overlap with the centre's band vector ${mn.toFixed(6)} (bar ${Math.SQRT1_2.toFixed(6)}); mean band speed ${pk.vbar.toFixed(6)} (v1 ${mb.v1.toFixed(6)})`); green = green && mn >= Math.SQRT1_2; }
  const mb = MEMBERS.third_with; const B = bq(block('fork', L, mb.k, FRAME, NREAD, MID), L); const pk = packet(B, mb, { plantBand: true });
  const lo = Math.min(...pk.ov) < Math.SQRT1_2;
  say(`  plant (j = +1 from the other band): least overlap ${Math.min(...pk.ov).toFixed(6)}`);
  judge('G-BAND', green, lo);
} else if (stage === 'trace') {
  let green = true, plant = false;
  for (const [name, mb] of Object.entries(MEMBERS)) {
    const T = mb.T;
    for (const h of [HSTRONG, HWEAK]) {
      const s = run(mb, h, T);
      const worst = Math.max(...s.trs.map((x, t) => Math.abs(x - 1) / (N * N * EPS * Math.max(t, 1))));
      if (h === HSTRONG) say(`  ${name}: max |Tr rho - 1| / (n^2 eps t) over ${T} frames: ${worst.toFixed(4)}`);
      green = green && worst <= 1;
    }
  }
  const mb = MEMBERS.third_with; const s = run(mb, HSTRONG, mb.T, { plantTrace: true });
  const t = mb.T - 1; const dp = Math.abs(s.trs[t] - 1) / (N * N * EPS * t);
  say(`  plant (largest diagonal entry scaled by 1 + 1e-6): ${e(dp, 3)} bars`);
  judge('G-TRACE', green, dp > 1);
} else if (stage === 'read') {
  const res = {};
  for (const [name, mb] of Object.entries(MEMBERS)) for (const [tag, h] of [['strong', HSTRONG], ['weak', HWEAK]]) {
    const s = run(mb, h, mb.T, { cent: tag === 'strong' });
    const Q = twoP(h) * s.ws.reduce((a, b) => a + b, 0);
    const pf = freePsi(s.B, s.pk.psi, mb.T);
    const W = 1 - vecW(s.rEnd, pf);
    const g = 1 - mb.v1;
    res[`${name}_${tag}`] = { Q, W, Nn: Q * g };
    let cs = '';
    if (s.cents.length) { let d = s.cents[8] - s.cents[0]; if (d > L / 2) d -= L; if (d < -L / 2) d += L; cs = `; x0 from rho_0 ${s.cents[0].toFixed(4)}; centroid speed over 8 frames ${(d / 8).toFixed(5)}; mean band speed ${s.pk.vbar.toFixed(5)}`; }
    say(`  ${name} ${tag} (h ${e(h, 6)}, ${mb.T} frames): Q ${e(Q, 9)}  W ${e(W, 9)}  N = Q g ${e(Q * g, 9)}${cs}`);
  }
  const d = (k, tag) => res[`third_with_${tag}`][k] - res[`third_against_${tag}`][k];
  const P3 = d('Q', 'strong'), P3W = d('W', 'strong'), P3N = d('Nn', 'strong');
  say(`P3: Q_with - Q_against ${e(P3, 6)} (bar 2.101e-8) BRANCH: ${P3 > 2.101e-8 ? 'DOSE-WITH' : P3 < -2.101e-8 ? 'DOSE-AGAINST' : 'TIE'}`);
  say(`P3W: W_with - W_against ${e(P3W, 6)} (bar 5.53e-10) BRANCH: ${P3W > 5.53e-10 ? 'WITH' : P3W < -5.53e-10 ? 'AGAINST' : 'TIE'}`);
  say(`P3N: N_with - N_against ${e(P3N, 6)} (bar 3.32e-8) BRANCH: ${P3N > 3.32e-8 ? 'WITH' : P3N < -3.32e-8 ? 'AGAINST' : 'TIE'}`);
  const ratio = res.third_with_weak.Nn / res.third_against_weak.Nn;
  say(`PD: N_with / N_against at h = 2/512 ${ratio.toFixed(6)} (Q ratio ${(res.third_with_weak.Q / res.third_against_weak.Q).toFixed(6)}, beside 2 + 3^(1/2) = ${(2 + Math.sqrt(3)).toFixed(6)}) BRANCH: ${Math.abs(ratio - 1) <= 0.02 ? 'G-LAW' : 'NOT-G-LAW'}`);
  const c1 = res.first_with_strong.Q - res.first_against_strong.Q;
  say(`C1: Q_with (512 frames, x0 = 0) - Q_against ${e(c1, 6)}: ${c1 > 0 ? 'holds' : 'C1 FAILS'}`);
  say(`beside, weak: P3 ${e(d('Q', 'weak'), 6)}  P3W ${e(d('W', 'weak'), 6)}  P3N ${e(d('Nn', 'weak'), 6)}`);
} else { say('unknown stage'); process.exit(2); }
process.exit(red ? 1 : 0);
