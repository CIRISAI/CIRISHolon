// NU-PASS-2 (conformance/unify/NU_PASS2_STAKE.md, frozen 2adec247): the host, on lane L (engine/kernel/openl/out/lanel.wasm,
// sha256 df62b7af...). Every walk and read is the kernel's; the host builds the packets, reads the plane's site (and RHO whole
// at the end of each series) back from the kernel, and computes the observables, the bars and the branches.
//
// usage: node pass2.mjs <stage> <dir holding lanel.wasm and fork.wasm>     stages: ring band whole free edgetrace read
// exit 0: the gate green with its plant convicted, or the read printed; 1: red or the plant not convicted; 2: a refusal
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const [stage, kdir] = process.argv.slice(2);
const OL = 0x20D0000, HR = 0x1FC0000, EPS = 2 ** -52, TWO_PI = 2 * Math.PI;
const FRAME = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]];
const NREAD = [1 / Math.SQRT2, 0, 1 / Math.SQRT2];
const LO = 320, NP = 640, N = 1280, S0 = 272, J = 148, SW = Math.PI / 8;
const HL = Math.LN2, HR2 = 2 / 512;
const R3 = 1 / Math.sqrt(3);
const MEMBERS = {
  first_with: { k: [0, 0, 0], ms: 20, X: 136, T: 144, v1: 1 },
  first_against: { k: [0, 0, 0], ms: 620, X: 152, T: 32, v1: -1 },
  third_with: { k: [Math.PI / 4, 0, 0], ms: 40, X: 152, T: 144, v1: R3 },
  third_against: { k: [Math.PI / 4, 0, 0], ms: 600, X: 152, T: 144, v1: -R3 },
  rest: { k: [Math.PI / 2, 0, Math.PI / 2], ms: 20, X: 152, T: 144, v1: 0 },
};
const say = (s) => console.log(s);
const e = (x, p = 6) => x.toExponential(p);
const MODS = {};
const fresh = (name) => new WebAssembly.Instance((MODS[name] ||= new WebAssembly.Module(readFileSync(join(kdir, name + '.wasm')))), {}).exports;
const sha = (b) => createHash('sha256').update(b).digest('hex');
let red = false;
const judge = (name, green, plant) => { say(`${name} ${green ? 'GREEN' : 'RED'}; plant ${plant ? 'CONVICTED' : 'NOT CONVICTED'}`); if (!green || !plant) red = true; };
const twoP = (h) => 1 - Math.exp(-h);

// complex helpers
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const ca = (a, b) => [a[0] + b[0], a[1] + b[1]];
const cj = (a) => [a[0], -a[1]];
const m2 = (w) => [[[w[0], w[1]], [w[2], w[3]]], [[w[4], w[5]], [w[6], w[7]]]];
const mv = (M, v) => [ca(cm(M[0][0], v[0]), cm(M[0][1], v[1])), ca(cm(M[1][0], v[0]), cm(M[1][1], v[1]))];
const dot = (p, q) => ca(cm(cj(p[0]), q[0]), cm(cj(p[1]), q[1]));

// lane R's certified B at base (k0, q, k2) inside the lane L module: sxr_block(L = 1), B_0
const BK = { K: null };
function Bq(k0, q, k2) {
  if (!BK.K) { BK.K = fresh('lanel'); const dv = new DataView(BK.K.memory.buffer); FRAME.forEach(([a, s], i) => { dv.setFloat64(HR + 0x100 + 16 * i, a, true); dv.setFloat64(HR + 0x108 + 16 * i, s, true); }); if (BK.K.sxr_subs(5) !== 1) { say('REFUSED: sxr_subs'); process.exit(2); } }
  if (BK.K.sxr_block(1, k0, q, k2, 0, NREAD[0], NREAD[1], NREAD[2]) !== 1) { say('REFUSED: sxr_block'); process.exit(2); }
  const dv = new DataView(BK.K.memory.buffer); const w = []; for (let j = 0; j < 8; j++) w.push(dv.getFloat64(HR + 0x1000 + 8 * j, true)); return w;
}
const qOf = (m) => (TWO_PI * m) / LO;
// the band e^(-i omega): +1 vector of nhat . sigma, NU-PASS-1's branch rule
function eigPlus(nh) {
  if (nh[2] > -0.5) { const nn = Math.hypot(1 + nh[2], nh[0], nh[1]); return [[(1 + nh[2]) / nn, 0], [nh[0] / nn, nh[1] / nn]]; }
  const nn = Math.hypot(nh[0], nh[1], 1 - nh[2]); return [[nh[0] / nn, -nh[1] / nn], [(1 - nh[2]) / nn, 0]];
}
const nhatOf = (w8) => { const z = -w8[1], y = w8[4], x = -w8[5]; const s = Math.hypot(x, y, z); return { s, nh: [x / s, y / s, z / s] }; };
const isId = (w8) => { const t0 = (w8[0] + w8[6]) / 2, t1 = (w8[1] + w8[7]) / 2; return Math.max(Math.abs(w8[0] - t0), Math.abs(w8[1] - t1), Math.abs(w8[2]), Math.abs(w8[3]), Math.abs(w8[4]), Math.abs(w8[5]), Math.abs(w8[6] - t0), Math.abs(w8[7] - t1)) <= 16 * EPS; };
function vel1(k) { const c = k.map(Math.cos); const s = c[0] * c[1] * c[2]; return Math.sin(k[1]) * c[0] * c[2] / Math.sqrt(1 - s * s); }

// the packet: momenta m* + j (mod 640), j = -148 .. 148; the band followed outward from the centre
function packet(mb, opts = {}) {
  const X = opts.X ?? mb.X;
  const comps = new Map(); const ov = [];
  const uc = eigPlus(nhatOf(Bq(mb.k[0], qOf(mb.ms), mb.k[2])).nh);
  const follow = (prev, m, plant) => {
    const w8 = Bq(mb.k[0], qOf(m), mb.k[2]); if (isId(w8)) return { u: prev, w8 };
    const { nh } = nhatOf(w8); const up = eigPlus(nh), um = eigPlus([-nh[0], -nh[1], -nh[2]]);
    let pick = Math.hypot(...dot(prev, up)) >= Math.hypot(...dot(prev, um)); if (plant) pick = !pick;
    let u = pick ? up : um; const d = dot(prev, u); const r = Math.hypot(...d); ov.push(r);
    const ph = [d[0] / r, -d[1] / r]; u = [cm(u[0], ph), cm(u[1], ph)]; return { u, w8 };
  };
  const put = (j, u, w8) => { const m = (((mb.ms + j) % NP) + NP) % NP; const dq = (TWO_PI * j) / LO; const c = Math.exp(-(dq * dq) / (2 * SW * SW));
    const r = (((j * X) % LO) + LO) % LO; const th = -(TWO_PI * r) / LO; const a = [c * Math.cos(th), c * Math.sin(th)];
    comps.set(j, { m, c, w8, a: [cm(a, u[0]), cm(a, u[1])], u }); };
  put(0, uc, Bq(mb.k[0], qOf(mb.ms), mb.k[2]));
  for (const dir of [1, -1]) { let prev = uc; for (let jj = 1; jj <= J; jj++) { const j = dir * jj; const m = (((mb.ms + j) % NP) + NP) % NP; const f = follow(prev, m, opts.plantBand && j === 1); prev = f.u; put(j, f.u, f.w8); } }
  // position vector, normalised
  const psiAt = (amps) => { const v = new Float64Array(2 * N); for (let x = 0; x < NP; x++) { let a0 = [0, 0], a1 = [0, 0];
      for (const [j, cp] of comps) { const r = (cp.m * x) % NP; const th = (Math.PI * r) / LO; const ph = [Math.cos(th), Math.sin(th)]; const am = amps.get(j); a0 = ca(a0, cm(ph, am[0])); a1 = ca(a1, cm(ph, am[1])); }
      v[4 * x] = a0[0]; v[4 * x + 1] = a0[1]; v[4 * x + 2] = a1[0]; v[4 * x + 3] = a1[1]; } return v; };
  const amps0 = new Map([...comps].map(([j, cp]) => [j, cp.a]));
  const raw = psiAt(amps0); let nn = 0; for (const z of raw) nn += z * z; const sc = 1 / Math.sqrt(nn);
  const psi0 = raw.map((z) => z * sc);
  // dwell law D (third orbit and rest: paper 2's v1; block (0,0): the band's <sigma_y>, exactly its speed there)
  let dn = 0, dd = 0;
  for (const [j, cp] of comps) { const q = qOf(cp.m); let v = (mb.k[0] === 0 && mb.k[2] === 0) ? 2 * (cp.u[0][0] * cp.u[1][1] - cp.u[0][1] * cp.u[1][0]) : vel1([mb.k[0], q, mb.k[2]]);
    dd += cp.c * cp.c; dn += (cp.c * cp.c) / (1 - v); }
  const D = mb.v1 === 1 ? NaN : (0.5 * dn) / dd;
  return { comps, psi0, sc, ov, D, psiAt, amps0 };
}
// the free reference: each component's amplitude evolved by its own B, written in position
function freeRef(pk, T) {
  const out = []; let amps = new Map(pk.amps0);
  const Ms = new Map([...pk.comps].map(([j, cp]) => [j, m2(cp.w8)]));
  for (let t = 0; t <= T; t++) {
    const v = pk.psiAt(amps).map((z) => z * pk.sc); out.push(v);
    const nx = new Map(); for (const [j, a] of amps) nx.set(j, mv(Ms.get(j), a)); amps = nx;
  }
  return out;
}
const siteW = (v, sg) => v[4 * sg] ** 2 + v[4 * sg + 1] ** 2 + v[4 * sg + 2] ** 2 + v[4 * sg + 3] ** 2;

// one series on lane L
function series(mb, h, opts = {}) {
  const T = opts.T ?? mb.T; const pk = opts.pk || packet(mb, opts);
  const K = fresh('lanel'); const dv = new DataView(K.memory.buffer);
  FRAME.forEach(([a, s], i) => { dv.setFloat64(OL + 0x100 + 16 * i, a, true); dv.setFloat64(OL + 0x108 + 16 * i, s, true); });
  if (K.ol_line(5, NP, 0, 1, mb.k[0], mb.k[1], mb.k[2], NREAD[0], NREAD[1], NREAD[2]) !== 1) { say('REFUSED: ol_line'); process.exit(2); }
  pk.psi0.forEach((z, i) => dv.setFloat64(OL + 0x4000 + 8 * i, z, true));
  if (K.ol_pure() !== 1) { say('REFUSED: ol_pure'); process.exit(2); }
  const rho = (r, c) => OL + 0x10000 + 16 * (r * N + c);
  const g = (r, c) => dv.getFloat64(rho(r, c), true);
  const ws = new Float64Array(T), wp = new Float64Array(T), wm = new Float64Array(T), trs = [], edL = [], edR = [], bigs = [];
  const diag = () => { let tr = 0, l = 0, r = 0, bg = -1; for (let i = 0; i < N; i++) { const d = g(i, i); tr += d; if (d > bg) bg = d; if (i < 32) l += d; if (i >= N - 32) r += d; } trs.push(tr); edL.push(l); edR.push(r); bigs.push(bg); };
  for (let t = 0; t < T; t++) {
    const sg = S0 + 2 * t, a = 2 * sg, b = a + 1;
    ws[t] = g(a, a) + g(b, b);
    // P+- = (1 +- sigma_y)/2: Re Tr(P+ M) = (M00 + M11)/2 + (Im M01... ): Tr(sigma_y M) = i M01 - i M10 -> Re = -Im M01 + Im M10
    const sy = -dv.getFloat64(rho(a, b) + 8, true) + dv.getFloat64(rho(b, a) + 8, true);
    wp[t] = (ws[t] + sy) / 2; wm[t] = (ws[t] - sy) / 2;
    if (opts.diag !== false) diag();
    if (K.ol_read(sg, h) !== 1) { say('REFUSED: ol_read'); process.exit(2); }
    if (K.ol_walk() !== 1) { say('REFUSED: ol_walk'); process.exit(2); }
  }
  if (opts.diag !== false) diag();
  if (K.ol_refusals() !== 0) { say('REFUSED: refusals'); process.exit(2); }
  const rEnd = opts.keep ? new Float64Array(K.memory.buffer.slice(OL + 0x10000, OL + 0x10000 + 16 * N * N)) : null;
  return { ws, wp, wm, trs, edL, edR, bigs, rEnd, pk, T };
}

// ---------------------------------------------------------------- G-RING: NU-DOSE-1 on lane L (ring np = 32)
function bandU(w8) { return eigPlus(nhatOf(w8).nh); }
function ringSeries(m, h, useFork) {
  const l = 16, np = 32, n = 64;
  if (useFork) {
    const K = fresh('fork'); const dv = new DataView(K.memory.buffer);
    FRAME.forEach(([a, s], i) => { dv.setFloat64(HR + 0x100 + 16 * i, a, true); dv.setFloat64(HR + 0x108 + 16 * i, s, true); });
    K.sxr_subs(5); if (K.sxr_blockm(l, Math.PI / 4, 0, 0, 0, NREAD[0], NREAD[1], NREAD[2], 0, 1, 0) !== 1) { say('REFUSED: blockm'); process.exit(2); }
    const w8 = []; for (let j = 0; j < 8; j++) w8.push(dv.getFloat64(HR + 0x1000 + 64 * m + 8 * j, true)); const u = bandU(w8);
    for (let i = 0; i < 2 * 4 * l; i++) dv.setFloat64(HR + 0x3000 + 8 * i, 0, true);
    dv.setFloat64(HR + 0x3000 + 16 * (2 * m), u[0][0], true); dv.setFloat64(HR + 0x3000 + 16 * (2 * m) + 8, u[0][1], true);
    dv.setFloat64(HR + 0x3000 + 16 * (2 * m + 1), u[1][0], true); dv.setFloat64(HR + 0x3000 + 16 * (2 * m + 1) + 8, u[1][1], true);
    K.sxr_pure(); const F = [];
    for (let b = 0; b < 512; b++) { K.sxr_read(0, (2 * b) % (2 * l), h); K.sxr_walk(); F.push(K.sxr_fid()); }
    if (K.sx_refusals() !== 0) { say('REFUSED: fork series'); process.exit(2); }
    return { F, u };
  }
  const Kf = fresh('fork'); const dvf = new DataView(Kf.memory.buffer);
  FRAME.forEach(([a, s], i) => { dvf.setFloat64(HR + 0x100 + 16 * i, a, true); dvf.setFloat64(HR + 0x108 + 16 * i, s, true); });
  Kf.sxr_subs(5); Kf.sxr_blockm(l, Math.PI / 4, 0, 0, 0, NREAD[0], NREAD[1], NREAD[2], 0, 1, 0);
  const w8 = []; for (let j = 0; j < 8; j++) w8.push(dvf.getFloat64(HR + 0x1000 + 64 * m + 8 * j, true)); const u = bandU(w8);
  const sf = Math.sqrt(1 / np); const v = new Float64Array(2 * n);
  for (let x = 0; x < np; x++) { const th = (Math.PI * ((m * x) % np)) / l; const c = Math.cos(th) * sf, s = Math.sin(th) * sf;
    for (let t = 0; t < 2; t++) { v[2 * (2 * x + t)] = c * u[t][0] - s * u[t][1]; v[2 * (2 * x + t) + 1] = c * u[t][1] + s * u[t][0]; } }
  const K = fresh('lanel'); const dv = new DataView(K.memory.buffer);
  FRAME.forEach(([a, s], i) => { dv.setFloat64(OL + 0x100 + 16 * i, a, true); dv.setFloat64(OL + 0x108 + 16 * i, s, true); });
  K.ol_line(5, np, 1, 1, Math.PI / 4, 0, 0, NREAD[0], NREAD[1], NREAD[2]); v.forEach((z, i) => dv.setFloat64(OL + 0x4000 + 8 * i, z, true)); K.ol_pure();
  const F = [];
  for (let b = 0; b < 512; b++) {
    K.ol_read(2 * b, h); K.ol_walk();
    let acc = 0; for (let i = 0; i < n; i++) { let tr = 0, ti = 0; for (let j = 0; j < n; j++) { const o = OL + 0x10000 + 16 * (i * n + j); const re = dv.getFloat64(o, true), im = dv.getFloat64(o + 8, true); tr += re * v[2 * j] - im * v[2 * j + 1]; ti += re * v[2 * j + 1] + im * v[2 * j]; } acc += v[2 * i] * tr + v[2 * i + 1] * ti; }
    F.push(acc);
  }
  if (K.ol_refusals() !== 0) { say('REFUSED: lane L ring series'); process.exit(2); }
  return { F, u };
}
function slope(y) { let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0; for (let t = 64; t <= 512; t++) { const v = y(t); sx += t; sy += v; sxx += t * t; sxy += t * v; n += 1; } return (n * sxy - sx * sy) / (n * sxx - sx * sx); }
const Gof = (F) => -slope((t) => Math.log(F[t - 1]));

if (stage === 'ring') {
  const zL = 1.9243 * 64 * 64 * EPS / 0.5, zR = 1.9243 * 64 * EPS / 0.5, bar = zL + zR, dbar = 2 * bar;
  const G = {};
  for (const [nm, m] of [['with', 2], ['against', 30]]) {
    G[nm] = { L: Gof(ringSeries(m, HR2, false).F), R: Gof(ringSeries(m, HR2, true).F), P: Gof(ringSeries(m, HR2 * (1 + 1e-6), false).F) };
    say(`  third ${nm} (m = ${m}): G lane L ${e(G[nm].L, 9)}, fork ${e(G[nm].R, 9)}, |difference| ${e(Math.abs(G[nm].L - G[nm].R), 3)} (bar ${e(bar, 3)}); plant ${e(Math.abs(G[nm].P - G[nm].R), 3)}`);
  }
  const dL = G.against.L - G.with.L, dR = G.against.R - G.with.R, dP = G.against.P - G.with.P;
  say(`  Delta_3: lane L ${e(dL, 6)}, fork ${e(dR, 6)}, NU-DOSE-1 A4 printed -8.442279e-11; |L - fork| ${e(Math.abs(dL - dR), 3)}, |L - printed| ${e(Math.abs(dL + 8.442279e-11), 3)} (bar ${e(dbar, 3)})`);
  say(`  beside: NU-DOSE-1 printed G_with 1.149279335e-4, G_against 1.149278490e-4`);
  const green = Math.abs(G.with.L - G.with.R) <= bar && Math.abs(G.against.L - G.against.R) <= bar && Math.abs(dL - dR) <= dbar && Math.abs(dL + 8.442279e-11) <= dbar;
  const plant = Math.abs(G.with.P - G.with.R) > bar || Math.abs(G.against.P - G.against.R) > bar;
  judge('G-RING', green, plant);
} else if (stage === 'band') {
  let green = true;
  for (const [nm, mb] of Object.entries(MEMBERS)) { const pk = packet(mb); const mn = Math.min(...pk.ov); say(`  ${nm}: ${pk.comps.size} momenta, least neighbour overlap ${mn.toFixed(9)} (bar ${Math.SQRT1_2.toFixed(6)}), D ${Number.isNaN(pk.D) ? 'undefined (v = 1)' : pk.D.toFixed(9)}`); green = green && mn >= Math.SQRT1_2; }
  const pp = packet(MEMBERS.third_with, { plantBand: true }); const pmn = Math.min(...pp.ov);
  say(`  plant (third with, u_1 from the other eigenvector): least overlap ${pmn.toFixed(6)}`);
  judge('G-BAND', green, pmn < Math.SQRT1_2);
} else if (stage === 'whole') {
  let green = true;
  const unread = (mb, T) => { const pk = packet(mb); const fr = freeRef(pk, T); const s0 = S0, sT = S0 + 2 * T; let beh = 0, ah = 0;
    for (let x = 0; x < s0; x++) beh += siteW(fr[0], x); for (let x = sT + 1; x < NP; x++) ah += siteW(fr[T], x); return { beh, ah }; };
  for (const [nm, mb] of Object.entries(MEMBERS)) { if (nm === 'first_with') continue; const u = unread(mb, mb.T);
    say(`  ${nm}: behind at t = 0 ${e(u.beh, 3)}, ahead at T = ${mb.T} ${e(u.ah, 3)}, sum ${e(u.beh + u.ah, 3)} (bar 1e-12)`); green = green && u.beh + u.ah <= 1e-12; }
  const p = unread(MEMBERS.third_with, 72);
  say(`  plant (third with at T = 72): ${e(p.beh + p.ah, 3)}`);
  judge('G-WHOLE', green, p.beh + p.ah > 1e-12);
} else if (stage === 'free') {
  let green = true, plant = false;
  for (const [nm, mb] of Object.entries(MEMBERS)) {
    const pk = packet(mb); const s = series(mb, 0, { pk, diag: false }); const fr = freeRef(pk, mb.T);
    let worst = 0, pw = 0;
    for (let t = 0; t < mb.T; t++) { const bar = N * N * EPS * Math.max(t, 1); const sg = S0 + 2 * t;
      worst = Math.max(worst, Math.abs(s.ws[t] - siteW(fr[t], sg)) / bar); pw = Math.max(pw, Math.abs(s.ws[t] - siteW(fr[t], sg + 2)) / bar); }
    say(`  ${nm}: ${mb.T} frames, max |w_kernel - w_free| / (n^2 eps t) = ${worst.toFixed(6)}; plant (plane one cell on) ${e(pw, 3)}; kernel sum w ${s.ws.reduce((a, b) => a + b, 0).toFixed(9)}, D ${Number.isNaN(pk.D) ? '-' : pk.D.toFixed(9)}`);
    green = green && worst <= 1; plant = plant || pw > 1;
  }
  judge('G-FREE', green, plant);
} else if (stage === 'edgetrace') {
  let gE = true, gT = true;
  for (const [nm, mb] of Object.entries(MEMBERS)) for (const h of [0, HR2, HL]) {
    const s = series(mb, h);
    const eR = Math.max(...s.edR), eL = Math.max(...s.edL);
    const tw = Math.max(...s.trs.map((x, t) => Math.abs(x - 1) / (N * N * EPS * Math.max(t, 1))));
    const exemptL = nm === 'first_with', exemptT = nm === 'first_with' && h > 0;
    say(`  ${nm} h ${e(h, 4)}: edge right ${e(eR, 3)}, left ${e(eL, 3)}${exemptL ? ' (exempt)' : ''}; max |Tr - 1| / (n^2 eps t) ${tw.toFixed(6)}${exemptT ? ' (exempt)' : ''}`);
    gE = gE && eR <= 1e-24 && (exemptL || eL <= 1e-24); gT = gT && (exemptT || tw <= 1);
  }
  const p = series(MEMBERS.third_with, HL, { X: 304, T: 8 }); const pe = Math.max(...p.edR, ...p.edL);
  say(`  G-EDGE plant (third with centred at cell 304, 8 frames): ${e(pe, 3)}`);
  judge('G-EDGE', gE, pe > 1e-24);
  const s = series(MEMBERS.third_with, HL, { T: 8 });
  const pt = Math.abs(s.trs[8] + 1e-6 * s.bigs[8] - 1) / (N * N * EPS * 8);
  say(`  G-TRACE plant (third with at ln 2, frame 8, the largest diagonal entry ${e(s.bigs[8], 3)} scaled by 1 + 1e-6): ${e(pt, 3)} bars`);
  judge('G-TRACE', gT, pt > 1);
} else if (stage === 'read') {
  const res = {}; const digests = [];
  for (const [nm, mb] of Object.entries(MEMBERS)) {
    const pk = packet(mb);
    const s0 = series(mb, 0, { pk, keep: true, diag: false });
    for (const [tag, h] of [['W', HL], ['R', HR2]]) {
      const s = series(mb, h, { pk, keep: true, diag: false });
      const tp = twoP(h); const Q = tp * s.ws.reduce((a, b) => a + b, 0);
      let ov = 0; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const o = 2 * (i * N + j), oT = 2 * (j * N + i); ov += s.rEnd[o] * s0.rEnd[oT] - s.rEnd[o + 1] * s0.rEnd[oT + 1]; }
      const W = 1 - ov; const Nn = Q / pk.D;
      const pkI = s.ws.indexOf(Math.max(...s.ws));
      res[`${nm}_${tag}`] = { Q, W, Nn, D: pk.D, T: s.T };
      digests.push(`${nm}_${tag} w ${sha(Buffer.from(s.ws.buffer)).slice(0, 16)} rho ${sha(Buffer.from(s.rEnd.buffer)).slice(0, 16)}`);
      say(`  ${nm} ${tag} (h ${e(h, 6)}, ${s.T} frames): Q ${e(Q, 9)}  W ${e(W, 9)}  N = Q/D ${Number.isNaN(Nn) ? '-' : e(Nn, 9)}  N/2p ${Number.isNaN(Nn) ? '-' : (Nn / tp).toFixed(6)}  -ln(1-W)/D ${Number.isNaN(pk.D) ? '-' : e(-Math.log(1 - W) / pk.D, 6)}  peak w ${e(s.ws[pkI], 4)} at t = ${pkI}  sum w+ ${e(s.wp.reduce((a, b) => a + b, 0), 6)}  sum w- ${e(s.wm.reduce((a, b) => a + b, 0), 6)}`);
    }
  }
  const zQ = (tp) => tp * N * EPS * 144 * 143;
  const br = (d, bar, a, b, c) => (d > bar ? a : d < -bar ? b : c);
  for (const [tag, h] of [['W', HL], ['R', HR2]]) {
    const tp = twoP(h), z = zQ(tp);
    const d = (k) => res[`third_with_${tag}`][k] - res[`third_against_${tag}`][k];
    say(`P3-${tag}: Q_with - Q_against ${e(d('Q'), 6)} (bar ${e(2 * z, 4)}) BRANCH: ${br(d('Q'), 2 * z, 'DOSE-WITH', 'DOSE-AGAINST', 'TIE')}`);
    say(`P3W-${tag}: W_with - W_against ${e(d('W'), 6)} (bar 2.103e-7) BRANCH: ${br(d('W'), 2.103e-7, 'WITH', 'AGAINST', 'TIE')}`);
    say(`P3N-${tag}: N_with - N_against ${e(d('Nn'), 6)} (bar ${e(3.9248 * z, 4)}) BRANCH: ${br(d('Nn'), 3.9248 * z, 'WITH', 'AGAINST', 'TIE')}`);
    const d1 = res[`first_with_${tag}`].Q - res[`first_against_${tag}`].Q;
    say(`P1-${tag}: Q_with (144 frames) - Q_against (32 frames) ${e(d1, 6)} (bar ${e(2 * z, 4)}) BRANCH: ${br(d1, 2 * z, 'WITH', 'AGAINST', 'TIE')}`);
  }
  const tpR = twoP(HR2); const dev = ['third_with', 'third_against', 'rest'].map((k) => res[`${k}_R`].Nn / tpR - 1);
  say(`DL: N/2p - 1 at h = 2/512: third with ${dev[0].toFixed(6)}, third against ${dev[1].toFixed(6)}, rest ${dev[2].toFixed(6)} (bar 0.01833) BRANCH: ${dev.every((x) => Math.abs(x) <= 0.01833) ? 'G-LAW' : 'NOT-G-LAW'}`);
  say(`  beside: Q_with / Q_against at 2/512 ${(res.third_with_R.Q / res.third_against_R.Q).toFixed(6)}, packet D_with / D_against ${(res.third_with_R.D / res.third_against_R.D).toFixed(6)}, plane-wave limit ${(2 + Math.sqrt(3)).toFixed(6)}; at ln 2 ${(res.third_with_W.Q / res.third_against_W.Q).toFixed(6)}`);
  say('digests: ' + digests.join('; '));
} else { say('unknown stage'); process.exit(2); }
process.exit(red ? 1 : 0);
