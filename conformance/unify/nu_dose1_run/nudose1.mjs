// NU-DOSE-1 (conformance/unify/NU_DOSE1_STAKE.md, frozen e2b30e3e): the host and driver, on lane R's certified kernel and its
// fork (kernel/fork.wasm: certified source 53116cda plus kernel/e0_blockm.wat). Every walk, read and fidelity is the kernel's;
// the host holds what the stake gives the host: the carrier's sub-step lists, the members, the schedule, the fits, the bars and
// the branch table. Each request runs on a fresh instance.
//
// usage: node nudose1.mjs <stage> <kernel dir>      stages: fork replay ref cpt mode zero range read amend4 time5 amend5a amend5b amend7 amend8
// exit 0: the gate green with its plant convicted, or the read printed; 1: red, or the plant not convicted; 2: a refusal
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const HR = 0x1FC0000;
const EPS = 2 ** -52;
const TWO_PI = 2 * Math.PI; // bits 0x401921fb54442d18, the kernel's $SX_TWO_PI
const H = 2 / 512, T = 512;
const L = 16, NQ = 2 * L, N = 4 * L, F = 1 / (2 * L);
const zG = (1.9243 * N * EPS) / 0.5, zR = (5 * zG) / H, zW = N * EPS * T;
const NREAD = [1 / Math.SQRT2, 0, 1 / Math.SQRT2]; // n = (1, 0, 1) / 2^(1/2)
const FRAME = [[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]];
const VC = [0, 1, 2].flatMap((r) => [[r, 3], [(r + 1) % 3, 3], [(r + 2) % 3, 6], [(r + 1) % 3, 3], [r, 3]]);
const MID = [0, 1, 0], ALL = [1, 1, 1];

const [stage, kdir] = process.argv.slice(2);
const MODS = {};
const mod = (name) => (MODS[name] ||= new WebAssembly.Module(readFileSync(join(kdir, name + '.wasm'))));
const fresh = (name) => new WebAssembly.Instance(mod(name), {}).exports;
const bitsOf = (x) => { const d = new DataView(new ArrayBuffer(8)); d.setFloat64(0, x, true); return d.getBigUint64(0, true); };

function refuse(K, what) { if (K.sx_refusals() !== 0) { console.log(`REFUSED: ${what}, refusals ${K.sx_refusals()}`); process.exit(2); } }
function ok(r, K, what) { if (r !== 1) { console.log(`REFUSED: ${what} returned ${r}`); process.exit(2); } refuse(K, what); }

// a block on a fresh instance: cert uses sxr_block, fork and plant_fork use sxr_blockm with a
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
  const dv = new DataView(K.memory.buffer);
  const out = [];
  for (let m = 0; m < 2 * l; m++) { const r = []; for (let j = 0; j < 8; j++) r.push(dv.getFloat64(HR + 0x1000 + 64 * m + 8 * j, true)); out.push(r); }
  return out;
}
const eqBits = (a, b) => a.length === b.length && a.every((x, i) => bitsOf(x) === bitsOf(b[i]));
const qm = (m, l) => (TWO_PI * m) / l; // multiply, then divide: the kernel's order

// 2 by 2 complex from the stored 8 words: [[a, b], [c, d]] with entries [re, im]
const m2 = (w) => [[[w[0], w[1]], [w[2], w[3]]], [[w[4], w[5]], [w[6], w[7]]]];
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const mmul = (A, B) => [0, 1].map((i) => [0, 1].map((j) => cadd(cmul(A[i][0], B[0][j]), cmul(A[i][1], B[1][j]))));
const mpow = (A, p) => { let R = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]]; for (let i = 0; i < p; i++) R = mmul(R, A); return R; };
const offId = (A) => Math.max(Math.abs(A[0][0][0] - 1), Math.abs(A[0][0][1]), Math.abs(A[0][1][0]), Math.abs(A[0][1][1]),
  Math.abs(A[1][0][0]), Math.abs(A[1][0][1]), Math.abs(A[1][1][0] - 1), Math.abs(A[1][1][1]));

// the band e^(-i omega) of a stored matrix: U = w - i (x sx + y sy + z sz); its vector is the +1 vector of nhat . sigma
function band(w8) {
  const w = w8[0], z = -w8[1], y = w8[4], x = -w8[5];
  const s = Math.hypot(x, y, z);
  const nh = [x / s, y / s, z / s];
  let u;
  if (nh[2] > -0.5) { const a = [1 + nh[2], 0], b = [nh[0], nh[1]]; const nn = Math.hypot(a[0], b[0], b[1]); u = [[a[0] / nn, 0], [b[0] / nn, b[1] / nn]]; }
  else { const a = [nh[0], -nh[1]], b = [1 - nh[2], 0]; const nn = Math.hypot(a[0], a[1], b[0]); u = [[a[0] / nn, a[1] / nn], [b[0] / nn, 0]]; }
  return { u, nh, cosw: w, sinw: s };
}
// paper 2's group velocity of the band e^(-i omega) at momentum k
function vel(k) {
  const c = k.map(Math.cos), sn = k.map(Math.sin);
  const s = c[0] * c[1] * c[2], sw = Math.sqrt(1 - s * s);
  return [sn[0] * c[1] * c[2] / sw, sn[1] * c[0] * c[2] / sw, sn[2] * c[0] * c[1] / sw];
}

// the members (stake table): block (k0, k2), base k1 = 0, index m
const R3 = 1 / Math.sqrt(3);
const MEMBERS = {
  first_with: { k: [0, 0, 0], m: 1, v1: 1, P: 16, g: 0 },
  first_against: { k: [0, 0, 0], m: 31, v1: -1, P: 16, g: 2 },
  third_with: { k: [Math.PI / 4, 0, 0], m: 2, v1: R3, P: 6, g: 1 - R3 },
  third_against: { k: [Math.PI / 4, 0, 0], m: 30, v1: -R3, P: 6, g: 1 + R3 },
  rest: { k: [Math.PI / 2, 0, Math.PI / 2], m: 1, v1: 0, P: 4, g: 1 },
};
const momentum = (mb, m = mb.m) => [mb.k[0], mb.k[1] + qm(m, L), mb.k[2]];

// one fidelity series on the fork, plane across the middle axis: start = the member's band vector at its index
function series(mb, h, frames = T, opts = {}) {
  const kname = opts.kname || 'fork', a = 'a' in opts ? opts.a : MID, nread = opts.nread || NREAD, l = opts.l || L, subs = opts.subs || FRAME;
  const m = opts.m ?? mb.m;
  const K = block(kname, l, mb.k, subs, nread, a);
  const B = bq(K, l);
  const bd = band(B[m]);
  if (opts.scale) bd.u = bd.u.map((z) => [z[0] * opts.scale, z[1] * opts.scale]); // amendment 3: G-RANGE's plant
  const dv = new DataView(K.memory.buffer);
  for (let i = 0; i < 2 * 4 * l; i++) dv.setFloat64(HR + 0x3000 + 8 * i, 0, true);
  dv.setFloat64(HR + 0x3000 + 16 * (2 * m), bd.u[0][0], true); dv.setFloat64(HR + 0x3000 + 16 * (2 * m) + 8, bd.u[0][1], true);
  dv.setFloat64(HR + 0x3000 + 16 * (2 * m + 1), bd.u[1][0], true); dv.setFloat64(HR + 0x3000 + 16 * (2 * m + 1) + 8, bd.u[1][1], true);
  ok(K.sxr_pure(), K, 'sxr_pure');
  const Fs = new Array(frames);
  for (let b = 0; b < frames; b++) {
    let s2 = (2 * b) % (2 * l);
    if (opts.shift0 && b === 0) s2 = (s2 + 2) % (2 * l);
    ok(K.sxr_read(0, s2, h), K, 'sxr_read');
    ok(K.sxr_walk(), K, 'sxr_walk');
    Fs[b] = K.sxr_fid();
  }
  refuse(K, 'series');
  return { Fs, bd };
}
function slope(y) {
  let sx = 0, sy = 0, sxx = 0, sxy = 0, n = 0;
  for (let t = 64; t <= 512; t++) { const v = y(t); sx += t; sy += v; sxx += t * t; sxy += t * v; n += 1; }
  return (n * sxy - sx * sy) / (n * sxx - sx * sx);
}
const G = (Fs) => -slope((t) => Math.log(Fs[t - 1]));
const e = (x, p = 6) => x.toExponential(p);

// splitmix64, seed 0x118, fixed before any run
let SM = 0x118n;
function draw() { SM = (SM + 0x9e3779b97f4a7c15n) & 0xffffffffffffffffn; let z = SM; z = ((z ^ (z >> 30n)) * 0xbf58476d1ce4e5b9n) & 0xffffffffffffffffn; z = ((z ^ (z >> 27n)) * 0x94d049bb133111ebn) & 0xffffffffffffffffn; return z ^ (z >> 31n); }
const drawK = (l) => [0, 1, 2].map(() => (TWO_PI * Number(draw() % BigInt(l))) / l); // amendment 1: the box classes

// the code section's function bodies, for G-FORK's byte check
function bodies(path) {
  const b = readFileSync(path); let p = 8;
  const leb = () => { let r = 0, s = 0, x; do { x = b[p++]; r += (x & 0x7f) * 2 ** s; s += 7; } while (x & 0x80); return r; };
  while (p < b.length) {
    const id = b[p++], size = leb(), end = p + size;
    if (id === 10) { const n = leb(); const out = []; for (let i = 0; i < n; i++) { const sz = leb(); out.push(b.subarray(p, p + sz).toString('hex')); p += sz; } return out; }
    p = end;
  }
  throw new Error('no code section');
}

let red = false;
const say = (s) => console.log(s);
const judge = (name, green, plantConvicted) => {
  say(`${name} ${green ? 'GREEN' : 'RED'}; plant ${plantConvicted ? 'CONVICTED' : 'NOT CONVICTED'}`);
  if (!green || !plantConvicted) red = true;
};

if (stage === 'fork') {
  const blocks = [];
  for (let i = 0; i < 3; i++) blocks.push([12, drawK(12), VC]);
  for (let i = 0; i < 3; i++) blocks.push([16, drawK(16), FRAME]);
  let green = true, plant = false;
  for (const [l, k, subs] of blocks) {
    const c = bq(block('certified', l, k, subs, [R3, R3, R3]), l).flat();
    const f = bq(block('fork', l, k, subs, [R3, R3, R3], ALL), l).flat();
    const p = bq(block('plant_fork', l, k, subs, [R3, R3, R3], ALL), l).flat();
    const same = eqBits(c, f), pdiff = !eqBits(c, p);
    say(`  L ${l} k ${k.map((x) => x.toFixed(6)).join(' ')}: fork ${same ? 'bit-equal' : 'DIFFERS'}; plant ${pdiff ? 'differs' : 'equal'}`);
    green = green && same; plant = plant || pdiff;
  }
  const bc = bodies(join(kdir, 'certified.wasm')), bf = bodies(join(kdir, 'fork.wasm'));
  const bodiesSame = bc.every((x, i) => x === bf[i]);
  say(`  function bodies: certified ${bc.length}, fork ${bf.length}; the first ${bc.length} ${bodiesSame ? 'byte-equal' : 'DIFFER'}`);
  judge('G-FORK', green && bodiesSame && bf.length > bc.length, plant);
} else if (stage === 'replay') {
  let green = true, plant = false;
  for (const [l, subs] of [[12, VC], [16, FRAME]]) {
    const k = drawK(l);
    const mb = { k, m: 0 };
    const c = series(mb, H, 64, { kname: 'certified', a: null, nread: [R3, R3, R3], l, subs }).Fs;
    const f = series(mb, H, 64, { kname: 'fork', a: ALL, nread: [R3, R3, R3], l, subs }).Fs;
    const p = series(mb, H, 64, { kname: 'fork', a: ALL, nread: [R3, R3, R3], l, subs, shift0: true }).Fs;
    const same = eqBits(c, f), pdiff = !eqBits(c, p);
    say(`  L ${l}: 64 frames ${same ? 'byte-equal' : 'DIFFER'} (F(64) ${e(c[63], 12)}); plant ${pdiff ? 'differs' : 'equal'}`);
    green = green && same; plant = plant || pdiff;
  }
  judge('G-REPLAY', green, plant);
} else if (stage === 'ref') {
  let green = true, plant = false;
  for (const kb of [[0, 0, 0], [Math.PI / 4, 0, 0], [Math.PI / 2, 0, Math.PI / 2]]) {
    const f = bq(block('fork', L, kb, FRAME, NREAD, MID), L);
    const p = bq(block('fork', L, kb, FRAME, NREAD, [1, 1, 0]), L);
    let bad = 0, pbad = 0;
    for (let m = 0; m < NQ; m++) {
      const ref = bq(block('certified', L, [kb[0], kb[1] + qm(m, L), kb[2]], FRAME, NREAD), L)[0];
      if (!eqBits(f[m], ref)) bad++;
      if (!eqBits(p[m], ref)) pbad++;
    }
    say(`  block (${kb[0].toFixed(4)}, ${kb[2].toFixed(4)}): ${NQ - bad} of ${NQ} bit-equal; plant differs at ${pbad}`);
    green = green && bad === 0; plant = plant || pbad > 0;
  }
  judge('G-REF', green, plant);
} else if (stage === 'cpt') {
  let green = true, plant = false, worst = 0;
  for (const [name, mb] of Object.entries(MEMBERS)) {
    const k = momentum(mb);
    const A = m2(bq(block('certified', L, k, FRAME, NREAD), L)[0]);
    const Bn = m2(bq(block('certified', L, [k[0], -k[1], k[2]], FRAME, NREAD), L)[0]);
    let d = 0, dp = 0;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let c = 0; c < 2; c++) {
      d = Math.max(d, Math.abs(Bn[i][j][c] - A[j][i][c])); dp = Math.max(dp, Math.abs(Bn[i][j][c] - A[i][j][c]));
    }
    say(`  ${name}: |B(-k1) - B(k1)^T| = ${e(d, 3)} (bar ${e(80 * EPS, 3)}); without the transpose ${e(dp, 3)}`);
    worst = Math.max(worst, d); green = green && d <= 80 * EPS; plant = plant || dp > 80 * EPS;
  }
  judge('G-CPT', green, plant);
} else if (stage === 'mode') {
  let green = true;
  const B = {};
  for (const [name, mb] of Object.entries(MEMBERS)) {
    const Bm = bq(block('fork', L, mb.k, FRAME, NREAD, MID), L);
    const U = m2(Bm[mb.m]);
    const P = mb.P;
    // amendment 2: the bar at d frames is d (ulp(k1 + q_m) + 40 eps)
    const k1 = Math.abs(momentum(mb)[1]);
    const ulp = 2 ** (Math.floor(Math.log2(k1 || 1)) - 52);
    const bar = (d) => d * (ulp + 40 * EPS);
    const dev = offId(mpow(U, P));
    const ret = dev <= bar(P);
    const divs = []; for (let d = 1; d < P; d++) if (P % d === 0) divs.push(d);
    const early = divs.filter((d) => offId(mpow(U, d)) <= bar(d));
    const v = vel(momentum(mb));
    const vok = Math.abs(v[1] - mb.v1) <= 1e-12;
    const bd = band(Bm[mb.m]);
    say(`  ${name}: k (${momentum(mb).map((x) => x.toFixed(6)).join(', ')}) returns at ${P}: ${ret} (deviation ${e(dev, 3)}, bar ${e(bar(P), 3)}); earlier at [${early}]; v1 ${v[1].toFixed(12)} (table ${mb.v1.toFixed(12)}); cos omega ${bd.cosw.toFixed(12)}`);
    green = green && ret && early.length === 0 && vok;
    B[name] = Bm;
  }
  // the plant: the third orbit's with member at m = 3
  const Up = m2(B.third_with[3]);
  const plant = offId(mpow(Up, 6)) > 6 * (2 ** (Math.floor(Math.log2(Math.abs(momentum(MEMBERS.third_with, 3)[1]))) - 52) + 40 * EPS);
  say(`  plant (third with at m = 3): returns at 6: ${!plant}`);
  judge('G-MODE', green, plant);
} else if (stage === 'zero') {
  let green = true;
  for (const [name, mb] of Object.entries(MEMBERS)) {
    const Fs = series(mb, 0).Fs;
    const d = Math.max(...Fs.map((x) => Math.abs(x - 1)));
    say(`  ${name}: max |F - 1| at h = 0: ${e(d, 3)} (bar ${e(zW, 3)})`);
    green = green && d <= zW;
  }
  const Fp = series(MEMBERS.third_with, H).Fs;
  const dp = Math.max(...Fp.map((x) => Math.abs(x - 1)));
  say(`  plant (h = 2/512): max |F - 1| ${e(dp, 3)}`);
  judge('G-ZERO', green, dp > zW);
} else if (stage === 'range') {
  let green = true;
  for (const [name, mb] of Object.entries(MEMBERS)) for (const h of [H, H / 2, H / 4]) {
    const Fs = series(mb, h).Fs;
    green = green && Fs[T - 1] >= 0.5;
    if (h === H) say(`  ${name}: F(512) at h = 2/512: ${Fs[T - 1].toFixed(9)}`);
  }
  const Fp = series(MEMBERS.third_with, H, T, { scale: Math.SQRT1_2 }).Fs;
  say(`  plant (start scaled by 2^(-1/2)): F(512) ${Fp[T - 1].toFixed(9)}`);
  judge('G-RANGE', green, Fp[T - 1] < 0.5);
} else if (stage === 'read') {
  const r = {};
  for (const [name, mb] of Object.entries(MEMBERS)) {
    r[name] = {};
    for (const [tag, h] of [['h', H], ['h2', H / 2], ['h4', H / 4]]) { const s = series(mb, h); r[name][tag] = G(s.Fs); r[name].bd = s.bd; if (tag === 'h') r[name].Fs = s.Fs; }
    const x = r[name];
    x.a1 = (4 * x.h2 - x.h) / H; x.a2 = (4 * x.h4 - x.h2) / (H / 2); x.A = (4 * x.a2 - x.a1) / 3; x.res = Math.abs(x.a1 - x.A);
    const c = NREAD[0] * x.bd.nh[0] + NREAD[1] * x.bd.nh[1] + NREAD[2] * x.bd.nh[2];
    x.c = c; x.D = F * (1 - F * c * c);
    say(`  ${name}: G(h) ${e(x.h, 9)}  G(h/2) ${e(x.h2, 9)}  G(h/4) ${e(x.h4, 9)}  A ${e(x.A, 9)}  r ${e(x.res, 3)}  D ${e(x.D, 9)}  c ${c.toFixed(9)}`);
    const P = mb.P, pts = [];
    for (let t = P; t <= T; t += P) if (t === P || t === 2 * P || t % 128 === 0 || t + P > T) pts.push(`${t}:${x.Fs[t - 1].toFixed(9)}`);
    say(`    F at multiples of ${P}: ${pts.join(' ')}`);
  }
  const d3 = (tag) => r.third_against[tag] - r.third_with[tag];
  const D3 = d3('h'), D3h2 = d3('h2'), D3h4 = d3('h4');
  const p1 = Math.log2(D3 / D3h2), p2 = Math.log2(D3h2 / D3h4);
  say(`M3: Delta_3 = G_against - G_with at h ${e(D3, 6)}, h/2 ${e(D3h2, 6)}, h/4 ${e(D3h4, 6)}; order p ${p1.toFixed(4)}, p' ${p2.toFixed(4)}; bar 2 z_G ${e(2 * zG, 4)}`);
  const m3 = D3 < -2 * zG ? 'DOSE-WITH' : D3 > 2 * zG ? 'DOSE-AGAINST' : 'TIE';
  say(`M3 BRANCH: ${m3}`);
  const D1 = r.first_against.h - r.first_with.h;
  say(`C1: Delta_1 = ${e(D1, 6)}; forecast WITH-STANDS; ${D1 > 2 * zG ? 'WITH-STANDS (control holds)' : 'C1 FAILS'}`);
  const flat = ['third_with', 'third_against'].every((nm) => Math.abs(r[nm].A - r[nm].D) <= r[nm].res + 3 * zR);
  for (const nm of ['third_with', 'third_against']) say(`D: ${nm} |A - D| ${e(Math.abs(r[nm].A - r[nm].D), 3)} against r + 3 z_R ${e(r[nm].res + 3 * zR, 3)}`);
  say(`D: A_with / A_against ${(r.third_with.A / r.third_against.A).toFixed(9)} beside 2 + 3^(1/2) = ${(2 + Math.sqrt(3)).toFixed(9)}; ${flat ? 'FLAT (control holds)' : 'D FAILS (a fault of the extrapolation)'}`);
} else if (stage === 'amend4') {
  // amendment 4: M3-ONE at h1 = ln 2 (the width-zero read, lambda = 1); beside: the crossover on h (2/512) 2^(-j/8), j = 0..8, and lambda*
  const Gs = (mb, h) => { const s = series(mb, h); let fmin = 1; for (let t = 64; t <= 512; t++) fmin = Math.min(fmin, s.Fs[t - 1]); return { g: G(s.Fs), fmin }; };
  const pair = (h) => {
    const tw = Gs(MEMBERS.third_with, h), ta = Gs(MEMBERS.third_against, h), fw = Gs(MEMBERS.first_with, h), fa = Gs(MEMBERS.first_against, h);
    return { h, d3: ta.g - tw.g, d1: fa.g - fw.g, gw: tw.g, ga: ta.g, fmin: Math.min(tw.fmin, ta.fmin) };
  };
  const rows = [];
  for (let j = 0; j <= 8; j++) rows.push(pair(H * 2 ** (-j / 8)));
  // the replay gate: j = 0 and j = 8 equal the results' h and h/2 (NU_DOSE1_RESULTS.md)
  const want0 = -8.442279e-11, want8 = 1.770637e-11;
  const rep = Math.abs(rows[0].d3 - want0) <= 5e-17 && Math.abs(rows[8].d3 - want8) <= 5e-17;
  say(`replay: Delta_3 at h ${e(rows[0].d3, 6)} (results -8.442279e-11), at h/2 ${e(rows[8].d3, 6)} (results 1.770637e-11): ${rep ? 'EQUAL' : 'DIFFERS'}`);
  if (!rep) { say('STOP: the replay differs'); process.exit(1); }
  for (const r of rows) say(`  h ${e(r.h, 6)} (lambda ${(2 * (1 - Math.exp(-r.h))).toFixed(7)}): Delta_3 ${e(r.d3, 6)}  Delta_1 ${e(r.d1, 6)}`);
  let cross = null;
  for (let j = 0; j < 8; j++) if (Math.sign(rows[j].d3) !== Math.sign(rows[j + 1].d3)) {
    const a = rows[j], b = rows[j + 1]; cross = b.h + (a.h - b.h) * (0 - b.d3) / (a.d3 - b.d3);
  }
  say(cross ? `crossover of Delta_3 at h ${e(cross, 6)} (lambda ${(2 * (1 - Math.exp(-cross))).toFixed(7)}); margin h / h_cross = ${(H / cross).toFixed(4)}` : 'no crossover of Delta_3 on the grid');
  say(`Delta_1 on the grid: ${rows.every((r) => r.d1 > 0) ? 'positive at every h (no crossover)' : 'changes sign'}`);
  const ls = pair(-Math.log(1 - 0.946455 / 2));
  say(`lambda* = 0.946455 (h ${e(ls.h, 6)}): Delta_3 ${e(ls.d3, 6)}  Delta_1 ${e(ls.d1, 6)}  F_min ${ls.fmin.toFixed(6)}`);
  const one = pair(Math.LN2);
  const zg1 = (1.9243 * N * EPS) / one.fmin;
  say(`M3-ONE: h1 = ln 2: G_with ${e(one.gw, 9)}  G_against ${e(one.ga, 9)}  Delta_3 ${e(one.d3, 6)}  F_min ${one.fmin.toFixed(6)}  bar 2 z_G ${e(2 * zg1, 4)}`);
  if (one.fmin < 0.25) { say('M3-ONE REFUSED: F_min < 0.25'); process.exit(1); }
  const b = one.d3 < -2 * zg1 ? 'DOSE-WITH' : one.d3 > 2 * zg1 ? 'DOSE-AGAINST' : 'TIE';
  say(`M3-ONE BRANCH: ${b}`);
  say(`C1 at h1: Delta_1 ${e(one.d1, 6)} (${one.d1 > 2 * zg1 ? 'WITH-STANDS' : 'not WITH-STANDS'})`);
} else if (stage === 'time5' || stage === 'amend5a' || stage === 'amend5b') {
  // amendment 5 (NU_DOSE1_AMEND5.md, frozen 82aaf723): the window's upper edge. F_min over frames 1..512; C1 its own bar.
  const pt = (h) => {
    const one = (mb) => { const s = series(mb, h); let f = 1; for (let t = 1; t <= T; t++) f = Math.min(f, s.Fs[t - 1]); return { g: G(s.Fs), f }; };
    const tw = one(MEMBERS.third_with), ta = one(MEMBERS.third_against), fw = one(MEMBERS.first_with), fa = one(MEMBERS.first_against);
    const fmin = Math.min(tw.f, ta.f), fmin1 = Math.min(fw.f, fa.f);
    const zg = (1.9243 * N * EPS) / fmin, zg1 = (1.9243 * N * EPS) / fmin1;
    const d3 = ta.g - tw.g, d1 = fa.g - fw.g;
    const cls = fmin < 0.25 ? 'REFUSED' : d3 < -2 * zg ? 'WITH' : d3 > 2 * zg ? 'AGAINST' : 'TIE';
    return { h, d3, d1, fmin, fmin1, zg, zg1, cls };
  };
  const lam = (h) => (2 * (1 - Math.exp(-h))).toFixed(7);
  const line = (tag, r) => say(`  ${tag} h ${e(r.h, 9)} lambda ${lam(r.h)}: Delta_3 ${e(r.d3, 9)} [${bitsOf(r.d3).toString(16)}] bar ${e(2 * r.zg, 4)} F_min ${r.fmin.toFixed(6)} ${r.cls}; Delta_1 ${e(r.d1, 9)} bar ${e(2 * r.zg1, 4)} F_min1 ${r.fmin1.toFixed(6)}`);
  if (stage === 'time5') { const r = pt(H); line('time', r); process.exit(0); }
  // the replay gate (amendment 4's): Delta_3 at h and h/2 within 5e-17 of the results'
  const r0 = pt(H), r2 = pt(H / 2);
  const rep = Math.abs(r0.d3 - -8.442279e-11) <= 5e-17 && Math.abs(r2.d3 - 1.770637e-11) <= 5e-17;
  say(`replay: Delta_3 at h ${e(r0.d3, 6)} (results -8.442279e-11), at h/2 ${e(r2.d3, 6)} (results 1.770637e-11): ${rep ? 'EQUAL' : 'DIFFERS'}`);
  if (!rep) { say('BRANCH: NOT-READ (the replay differs)'); process.exit(1); }
  // stage one, the ladder h_k = (2/512) * 2^k, k = 0..7, every rung read
  const rungs = [];
  for (let k = 0; k <= 7; k++) { const r = pt(H * 2 ** k); rungs.push(r); line(`rung ${k}`, r); }
  if (rungs.some((r) => r.cls === 'REFUSED')) { say('BRANCH: NOT-READ (a rung refused, F_min < 0.25)'); process.exit(1); }
  let ks = null;
  for (let k = 1; k <= 7; k++) if (rungs[k].cls === 'AGAINST') { ks = k; break; }
  if (ks === null) {
    say(`k*: none; rungs 1..7: ${rungs.slice(1).map((r) => r.cls).join(' ')}`);
    say('BRANCH: NO-EDGE-BELOW-HALF');
    process.exit(0);
  }
  say(`k* = ${ks}: octave [${e(rungs[ks - 1].h, 9)}, ${e(rungs[ks].h, 9)}]`);
  if (stage === 'amend5a') { say('stage one done; stage two owed'); process.exit(0); }
  // stage two, the octave h_(k*-1) * 2^(j/8), j = 0..8
  const oct = [];
  for (let j = 0; j <= 8; j++) { const r = pt(H * 2 ** (ks - 1) * 2 ** (j / 8)); oct.push(r); line(`oct ${j}`, r); }
  const same = (a, b) => a.h === b.h && bitsOf(a.d3) === bitsOf(b.d3);
  if (!same(oct[0], rungs[ks - 1]) || !same(oct[8], rungs[ks])) { say('BRANCH: NOT-READ (the octave endpoints differ from the ladder)'); process.exit(1); }
  if (oct.some((r) => r.cls === 'REFUSED')) { say('BRANCH: NOT-READ (an octave point refused, F_min < 0.25)'); process.exit(1); }
  for (let j = 0; j <= 8; j++) if (oct[j].cls === 'TIE') say(`  TIE at j = ${j}`);
  for (let j = 1; j <= 8; j++) if (Math.sign(oct[j].d3) !== Math.sign(oct[j - 1].d3)) say(`  sign change of Delta_3 between j = ${j - 1} and ${j}`);
  let jA = null;
  for (let j = 1; j <= 8; j++) if (oct[j].cls === 'AGAINST') { jA = j; break; }
  const a = oct[jA - 1], b = oct[jA];
  say(`bracket: j = ${jA - 1} (${a.cls}, Delta_3 ${e(a.d3, 6)}) and j = ${jA} (${b.cls}, Delta_3 ${e(b.d3, 6)})`);
  if (a.d3 <= 0) {
    const hc = a.h + ((b.h - a.h) * (0 - a.d3)) / (b.d3 - a.d3);
    say(`edge: h ${e(hc, 6)} (lambda ${lam(hc)}), linear in h between the bracketing points`);
  } else say(`edge: at or below h ${e(a.h, 6)} (lambda ${lam(a.h)}), carried by a TIE; no interpolation`);
  say('BRANCH: EDGE');
} else if (stage === 'amend7') {
  // amendment 7 (NU_DOSE1_AMEND7.md, frozen): M3 with C1 beside at lambda = 3/16, 1/3, 1/2; amendment 5's point bar
  const pt = (h) => {
    const one = (mb) => { const s = series(mb, h); let f = 1; for (let t = 1; t <= T; t++) f = Math.min(f, s.Fs[t - 1]); return { g: G(s.Fs), f }; };
    const tw = one(MEMBERS.third_with), ta = one(MEMBERS.third_against), fw = one(MEMBERS.first_with), fa = one(MEMBERS.first_against);
    const fmin = Math.min(tw.f, ta.f), fmin1 = Math.min(fw.f, fa.f);
    const zg = (1.9243 * N * EPS) / fmin, zg1 = (1.9243 * N * EPS) / fmin1;
    const d3 = ta.g - tw.g, d1 = fa.g - fw.g;
    const cls = fmin < 0.25 ? 'REFUSED' : d3 < -2 * zg ? 'WITH' : d3 > 2 * zg ? 'AGAINST' : 'TIE';
    return { h, d3, d1, fmin, fmin1, zg, zg1, cls };
  };
  const r0 = pt(H), r2 = pt(H / 2);
  const rep = Math.abs(r0.d3 - -8.442279e-11) <= 5e-17 && Math.abs(r2.d3 - 1.770637e-11) <= 5e-17;
  say(`replay: Delta_3 at h ${e(r0.d3, 6)}, at h/2 ${e(r2.d3, 6)}: ${rep ? 'EQUAL' : 'DIFFERS'}`);
  if (!rep) { say('BRANCH: NOT-READ (the replay differs)'); process.exit(1); }
  const pts = [['S1 light 3/16', Math.log(32 / 29)], ['S2 family 1/3', Math.log(6 / 5)], ['S3 force 1/2', Math.log(4 / 3)]].map(([tag, h]) => {
    const r = pt(h);
    say(`  ${tag}: h ${e(h, 9)} lambda ${(2 * (1 - Math.exp(-h))).toFixed(7)}: Delta_3 ${e(r.d3, 9)} bar ${e(2 * r.zg, 4)} F_min ${r.fmin.toFixed(6)} ${r.cls}; Delta_1 ${e(r.d1, 9)} bar ${e(2 * r.zg1, 4)} F_min1 ${r.fmin1.toFixed(6)}`);
    return r;
  });
  if (pts.some((r) => r.cls === 'REFUSED')) { say('BRANCH: NOT-READ (a point refused)'); process.exit(1); }
  say(`BRANCH: ${pts.every((r) => r.cls === 'WITH') ? 'ALL-WITH' : 'NOT-ALL-WITH (' + pts.map((r) => r.cls).join(' ') + ')'}`);
} else if (stage === 'amend8') {
  // amendment 8 (NU_DOSE1_AMEND8.md, frozen 2b5cc8f0): M3-THIRD at h_T (turn) and h_W (overlap), C1 beside; 3/16, 1/2 beside
  const pt = (h) => {
    const one = (mb) => { const s = series(mb, h); let f = 1; for (let t = 1; t <= T; t++) f = Math.min(f, s.Fs[t - 1]); return { g: G(s.Fs), f }; };
    const tw = one(MEMBERS.third_with), ta = one(MEMBERS.third_against), fw = one(MEMBERS.first_with), fa = one(MEMBERS.first_against);
    const fmin = Math.min(tw.f, ta.f), fmin1 = Math.min(fw.f, fa.f);
    const zg = (1.9243 * N * EPS) / fmin, zg1 = (1.9243 * N * EPS) / fmin1;
    const d3 = ta.g - tw.g, d1 = fa.g - fw.g;
    const cls = fmin < 0.25 ? 'REFUSED' : d3 < -2 * zg ? 'WITH' : d3 > 2 * zg ? 'AGAINST' : 'TIE';
    return { h, d3, d1, fmin, fmin1, zg, zg1, cls };
  };
  const line = (tag, r) => say(`  ${tag}: h ${e(r.h, 9)} lambda ${(2 * (1 - Math.exp(-r.h))).toFixed(7)}: Delta_3 ${e(r.d3, 9)} [${bitsOf(r.d3).toString(16)}] bar ${e(2 * r.zg, 4)} F_min ${r.fmin.toFixed(6)} ${r.cls}; Delta_1 ${e(r.d1, 9)} [${bitsOf(r.d1).toString(16)}] bar ${e(2 * r.zg1, 4)} F_min1 ${r.fmin1.toFixed(6)}`);
  const r0 = pt(H), r2 = pt(H / 2);
  const rep = Math.abs(r0.d3 - -8.442279e-11) <= 5e-17 && Math.abs(r2.d3 - 1.770637e-11) <= 5e-17;
  say(`replay: Delta_3 at h ${e(r0.d3, 6)}, at h/2 ${e(r2.d3, 6)}: ${rep ? 'EQUAL' : 'DIFFERS'}`);
  const rT = pt(-Math.log(0.5 + Math.sqrt(3) / 4)), rW = pt(Math.log(6 / 5));
  line('T turn 1 - sqrt3/2', rT); line('W overlap 1/3', rW);
  const repW = e(rW.d3, 9) === '-5.579014276e-6';
  say(`replay at h_W against amendment 7 (-5.579014276e-6): ${repW ? 'EQUAL' : 'DIFFERS'}`);
  for (const [tag, h] of [['beside 3/16', Math.log(32 / 29)], ['beside 1/2', Math.log(4 / 3)]]) { const r = pt(h); if (r.cls === 'REFUSED') r.cls = 'REFUSED-beside'; line(tag, r); }
  if (!rep || !repW) { say('BRANCH: NOT-READ (a replay differs)'); process.exit(1); }
  if (rT.cls === 'REFUSED' || rW.cls === 'REFUSED') { say('BRANCH: NOT-READ (F_min < 0.25)'); process.exit(1); }
  say(`BRANCH: ${rT.cls === 'WITH' && rW.cls === 'WITH' ? 'WITH' : rT.cls === 'AGAINST' && rW.cls === 'AGAINST' ? 'AGAINST' : 'SPLIT (' + rT.cls + ', ' + rW.cls + ')'}`);
} else {
  console.log('unknown stage'); process.exit(2);
}
process.exit(red ? 1 : 0);
