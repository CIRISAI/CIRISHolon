// The gate of the sheet's builder and its sheet (briefs/SHEET.md, B6 to B8 and part 5, V3 and V4).
// usage: node sheetgate5v.mjs [--bin PATH] [--water DIR] [--plants [name ...]]
//   With no word it compiles the builder (examples/sheet5v.rs with src/water5/fluid5v.rs, which stand on the standard
//   library alone), and runs V3, V4 and V5 on it. --bin takes a builder that is built already.
//   --water runs V4 and V5 alone on DIR's sheet5v.bin and sheet5v.json. --plants runs the planted faults, one edit each.
// V3 the builder: readings are made here from a function of B6's form whose numbers are declared below. No water's
//   measured number enters. The builder gives the function's line back, from the exact readings and from 20 sets of
//   readings with their scatter.
//   The loop: a wider form, from readings that stand where a law's whole pass reads, gives the line back, and between
//   steam and the liquid, where nothing is read, it holds no more than a gas's own push at 300 kg/m3.
//   The join: from the runs' numbers of a known water press5v.mjs gives that water's readings back, and once more with
//   an ice that was walked where it meets water.
// V4 the sheet: six waters. The first three differ in their ice: denser than the liquid, lighter, and denser then
//   lighter under pressure. The fourth's liquid has a place at one atmosphere, the fifth is one of twice the T0, the sixth is V5's. The
//   kernels' own p_boot takes each file. The tests are this file's own arithmetic on the file's bytes and on the two
//   functions of sheet5v.json. The bar on a middle, 0.12 K, grows with T0 over 310 K.
// V5 the flow on it: law 3's water, from readings that short walks of it gave on trial. kernel_s5v.wasm takes its sheet
//   and, by f_law, its six numbers. A pool of its liquid freezes from cold faces and boils over a hot floor.
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cube, G0 } from './scripts5f.mjs';
import { shares, layers } from './scenes5f.mjs';
import { readingsOf, PLANT } from './press5v.mjs';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const CRATE = join(here, '../crates/holon-kernel-ref'), PROGRAM = join(CRATE, 'examples/sheet5v.rs');
const MODULE = join(CRATE, 'src/water5/fluid5v.rs');
const after = (flag) => { const i = args.indexOf(flag); return i < 0 ? null : resolve(args[i + 1]); };
const tmp = mkdtempSync(join(tmpdir(), 'sheetgate5v-'));
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
const sci = (x) => x.toExponential(1), pct = (x) => `${(100 * x).toFixed(2)}%`;

// ---- the builder --------------------------------------------------------------------------------------------------
// the two files as one program; `edit` changes a file's text first
function compile(name, edit = (file, s) => s) {
  const dir = join(tmp, name); mkdirSync(dir);
  const use = 'use holon_kernel_ref::water5::fluid5v::*;', main = edit('sheet5v.rs', readFileSync(PROGRAM, 'utf8'));
  if (main.split(use).length !== 2) throw new Error('sheet5v.rs does not name its module once');
  writeFileSync(join(dir, 'fluid5v.rs'), edit('fluid5v.rs', readFileSync(MODULE, 'utf8')));
  writeFileSync(join(dir, 'main.rs'), main.replaceAll('//!', '//').replace(use, 'mod fluid5v;\nuse fluid5v::*;'));
  const r = spawnSync('rustc', ['--edition', '2021', '-O', '-A', 'warnings', join(dir, 'main.rs'), '-o', join(dir, 'sheet5v')], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`rustc: ${r.stderr}`);
  return join(dir, 'sheet5v');
}
let runs = 0;
function build(bin, readings, ...more) {
  const dir = join(tmp, `run${runs++}`); mkdirSync(dir);
  writeFileSync(join(dir, 'readings.json'), JSON.stringify(readings));
  const r = spawnSync(bin, [join(dir, 'readings.json'), ...more], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`the builder: ${(r.stdout + r.stderr).trim().split('\n').at(-1)}`);
  return { dir, out: r.stdout, own: JSON.parse(readFileSync(join(dir, 'sheet5v.json'), 'utf8')) };
}

// ---- the function, in this file's own arithmetic ------------------------------------------------------------------
const GAS = 8.31446261815324, MASS = 18.0;
// the declared numbers n_ij, i from 1 to 5 by rows and j from 0 to 3
const DECLARED = [0.830, 0.365, -2.275, -1.474, -0.356, 0.001, 0.746, 1.041, 0.060, -0.171, -0.217, -0.119, 0.074, 0.036,
  -0.020, -0.035, -0.022, 0.009, 0.008, 0.007];
// a state at rho kg/m3 and T: p, u, g, dp/drho over RT, and the sums of the sizes of p's terms and of u's
function state(F, rho, T) {
  const de = rho / 300, ta = F.T0 / T, RT = F.Rg * T;
  let p = 1, u = 3, a = 0, s = 1, ps = 1, us = 3;
  F.n.forEach((n, k) => {
    // a wider form's terms are named, `[i, j, c]` each: `δ^i τ^j exp(−δ^c)`, with no factor where c is 0
    const [i, j, c] = F.terms ? F.terms[k] : [(k >> 2) + 1, k & 3, 0], dc = c ? de ** c : 0, y = i - (c * dc);
    const x = n * (de ** i) * (ta ** j) * Math.exp(-dc);
    p += y * x; u += j * x; a += x; s += ((y * (y + 1)) - (c * c * dc)) * x; ps += Math.abs(y * x); us += Math.abs(j * x);
  });
  return { p: rho * RT * p, u: RT * u, g: RT * (Math.log(rho) - (3 * Math.log(T)) + a + p), slope: s, ps: rho * RT * ps, us: RT * us };
}
function halve(f, a, b) {
  const up = f(a) > 0;
  for (let k = 0; k < 200; k++) { const m = 0.5 * (a + b); if (m === a || m === b) break; if ((f(m) > 0) === up) a = m; else b = m; }
  return 0.5 * (a + b);
}
// the liquid's density at a pressure, from the dense side
const dense = (F, T, p) => { let r = 1100; while (state(F, r, T).p > p) r -= 0.5; return halve((x) => state(F, x, T).p - p, r, r + 0.5); };
// the line at T: pressure, the two densities, the heat of boiling (J/kg)
function balance(F, T) {
  let s = 0.1; while (state(F, s, T).slope > 0) s += 0.1;
  let l = 1100; while (state(F, l, T).slope > 0) l -= 0.1;
  const hi = state(F, s, T).p, low = state(F, l, T).p;
  const vap = (p) => halve((r) => state(F, r, T).p - p, 1e-6, s), liq = (p) => halve((r) => state(F, r, T).p - p, l, 1200);
  const p = halve((q) => state(F, vap(q), T).g - state(F, liq(q), T).g, Math.max(low * (1 + 1e-9), hi * 1e-5), hi * (1 - 1e-12));
  const v = vap(p), q = liq(p), a = state(F, v, T), b = state(F, q, T);
  return { p, v, l: q, L: a.u + (p / v) - b.u - (p / q) };
}
const ice = (I, p, T) => {
  const w = p - ((p * p) / (2 * I.k)), y = I.v * (1 + (I.b * (T - I.t1))), v = y * (1 - (p / I.k)), l = Math.log(T / I.tm);
  const g = I.e + (I.c * (T - I.tm)) - (T * (I.s + (I.c * l))) + (y * w);
  return { v, g, u: g + (T * (I.s + (I.c * l) - (I.v * I.b * w))) - (p * v) };
};

// ---- the readings of a declared water -----------------------------------------------------------------------------
// W1's 24 places, R3's five, W2's four, with the errors of the brief's part 6; `noise` draws each within its error
const PLACES = [[0.03, 500, 400, 290], [0.10, 500, 400, 330], [0.22, 500, 400, 330], [0.38, 500, 400, 330], [0.55, 500, 400, 330],
  [0.70, 400, 330, 290], [0.80, 400, 330, 290, 250], [0.88, 330, 250]];
function water(name, { T0 = 310, Tm = 250, iceRho = 0.90, noise = () => 0, Tmin = 200, iceK = 13 } = {}) {
  const F = { n: DECLARED, T0, Rg: (GAS / MASS) * 1e3 }, near = T0 / 310, mole = 1e6 / MASS;
  const drawn = (x, dx) => [x + (dx * noise()), dx];
  const W1 = PLACES.flatMap(([rho, ...Ts]) => Ts.map((t) => {
    const T = t * near, p = state(F, 1e3 * rho, T).p / 1e6;
    return { T, rho: [rho, 0], p: drawn(p, rho >= 0.55 ? 1.7 : rho >= 0.1 ? 0.8 : (0.015 * p) + 0.02) };
  }));
  const R3 = [270, 260, 250, 240, 230].map((t) => {
    const T = t * near, r = dense(F, T, 1e6);
    return { T, rho: drawn(r / 1e3, 0.008 * (r / 1e3)), e: drawn(state(F, r, T).u / mole, 0.08) };
  });
  const W2 = [250, 265, 280, 290].map((t) => { const b = balance(F, t * near); return { T: t * near, p: drawn(b.p / 1e6, 0.1), rhoL: drawn(b.l / 1e3, 0.01) }; });
  const melt = balance(F, Tm), l = state(F, melt.l, Tm).u / mole, cIce = 0.0535, grow = 1.5e-4;
  const line = (T) => l - 6.5 + (cIce * (T - Tm));
  return { F, readings: { law: name, T0, mass: MASS, W1, R3, W2, R1: { T: 60, rho: drawn(iceRho, 0.002), K: drawn(iceK, 0.5) },
    R2: [160, 200].map((T) => ({ T, e: drawn(line(T), 0.02) })),
    W4: { share: 1.9, rows: [100, 160, 220].map((T) => ({ T, rise: drawn(7.9 * (1 + ((1.9 * grow * (T - 60)) / 3)), 0.01) })) },
    R7: drawn(Tm, 0), flow: { kIce: [1.4, 0.2], kLiq: [0.8, 0.1], kVap: [0.04, 0.004], cIce: null, cLiq: null, cVap: null },
    region: { Tmin, Tmax: 500 * near, pmax: 60 } } };
}
function draws(seed) {
  let x = BigInt(seed);
  const one = () => { x = BigInt.asUintN(64, (x * 6364136223846793005n) + 1442695040888963407n); return Number(x >> 11n) * (2 ** -53); };
  return () => { let y = -6; for (let k = 0; k < 12; k++) y += one(); return y; };
}

// ---- V3 -----------------------------------------------------------------------------------------------------------
const LINE = [230, 240, 250, 260, 270, 280, 290], KINDS = [['pressure', 'p', 1e6], ['vapour', 'v', 1e3], ['liquid', 'l', 1e3], ['heat', 'L', 1e6 / MASS]];
function V3(bin, say) {
  const { F, readings } = water('a declared water'), truth = LINE.map((T) => balance(F, T)), red = [];
  const gaps = (own) => KINDS.map(([name, k, unit]) => LINE.map((T, i) => ((own.numbers[`line at ${T} K: ${name}`].value ?? NaN) * unit / truth[i][k]) - 1));
  const exact = build(bin, readings, '--draws', '0', '--no-sheet').own, g = gaps(exact), worst = g.map((v) => v.reduce((m, x) => (Math.abs(x) <= m ? m : Math.abs(x)), 0));
  if (!worst.every((x) => x <= 0.01)) red.push(`from exact readings the line is ${worst.map(pct).join(', ')} off (bar 1%)`);
  // the flow's sixth number, the vapour's heat at constant pressure: the slope of h at one pressure, from differences on
  // the warm side of the line, taken back to the line by their own slope
  const T = 250, b = balance(F, T), h = (t) => { const r = halve((x) => state(F, x, t).p - b.p, 1e-3, b.v * 1.05); return state(F, r, t).u + (b.p / r); };
  const cp = (h(T + 1.0) - h(T + 0.5)) / 0.5, lost = Math.abs((exact.flow[5] / (cp + ((h(T + 0.5) - (2 * h(T + 1)) + h(T + 1.5)) / 0.25 * -0.75))) - 1);
  if (!(lost <= 0.03)) red.push(`the vapour's heat at constant pressure is ${exact.flow[5]} J/kg/K, ${pct(lost)} off this file's own`);
  const own = build(bin, water('a declared water', { noise: draws(5) }).readings, '--draws', '20', '--no-sheet').own;
  const sq = KINDS.map(() => LINE.map(() => 0)), N = 20;
  for (let k = 0; k < N; k++) {
    const q = gaps(build(bin, water('a declared water', { noise: draws(100 + k) }).readings, '--draws', '0', '--no-sheet').own);
    q.forEach((v, a) => v.forEach((x, i) => { sq[a][i] += (x * x) / N; }));
  }
  const rms = sq.map((v) => v.map(Math.sqrt)), most = sq.map((v) => Math.sqrt(v.reduce((a, x) => a + x, 0) / v.length));
  const far = Math.max(...rms.map((v) => v.at(-1)));
  if (!most.every((x) => x <= 0.07)) red.push(`with the readings' scatter the line is ${most.map(pct).join(', ')} rms off (bar 7%)`);
  const error = own.numbers['line at 250 K: pressure'], share = error.error / error.value / rms[0][2];
  if (!(share > 0.5 && share < 2)) red.push(`the builder's error of the boiling pressure at 250 K is ${share.toFixed(2)} of the scatter of ${N} sets`);
  say(`V3 the builder: from the exact readings the pressure, the vapour, the liquid and the heat of the line from 230 to 290 K are within ${worst.map(sci).join(', ')} of the function's (bar 1.0e-2), the vapour's heat at constant pressure within ${sci(lost)}`);
  say(`   from ${N} sets with their scatter within ${most.map(pct).join(', ')} rms over the line (bar 7%), ${pct(far)} at the most at 290 K; the builder's own error of the pressure at 250 K, by its draws, is ${pct(error.error / error.value)}, the sets' ${pct(rms[0][2])}`);
  return red;
}

// the declared numbers at twice the T0, read where a law's whole pass reads: thin places by g/cm3 and K, dense ones by K
// and MPa
const THINS = [[0.03, 745, 655, 575], [0.11, 745, 685, 635], [0.23, 745, 695, 665], [0.39, 745, 695, 665], [0.55, 745, 675]];
const DENSE = [[695, 105], [613, 49], [573, 72], [528, 35], [523, 108], [449, 24], [434, 95], [394, 52], [370, 22], [355, 24], [355, 53],
  [355, 121], [355, 180], [320, 7], [320, 24], [320, 82], [320, 122], [310, 27], [300, 64]];
function wider(T0 = 620, Tm = 315) {
  const { F, readings } = water('a wider water', { T0, Tm, iceRho: 0.80 }), mole = 1e6 / MASS;
  const W1 = [...THINS.flatMap(([rho, ...Ts]) => Ts.map((T) => { const p = state(F, 1e3 * rho, T).p / 1e6; return { T, rho: [rho, 0], p: [p, 0.02 * p] }; })),
    ...DENSE.map(([T, p]) => ({ T, rho: [dense(F, T, 1e6 * p) / 1e3, 0], p: [p, 1.5] }))];
  const R3 = [300, 320, 345, 385, 435, 495].map((T) => { const r = dense(F, T, 1e6); return { T, rho: [r / 1e3, 3e-6 * r], e: [state(F, r, T).u / mole, 0.08] }; });
  const W2 = [415, 475, 525, 565].map((T) => { const b = balance(F, T); return { T, p: [b.p / 1e6, 0.1], rhoL: [b.l / 1e3, 0.003] }; });
  const B = [300, 350, 400, 450, 500, 550, 600, 650, 700, 750].map((T) => { const b = [0, 1, 2, 3].reduce((s, j) => s + (DECLARED[j] * ((T0 / T) ** j)), 0) * (MASS * 1e3 / 300); return { T, B: [b, 0.004 * Math.abs(b)] }; });
  return { F, readings: { ...readings, W1, R3, W2, B, region: { Tmin: 290, Tmax: 750, pmax: 100 } } };
}
function loop(bin, say) {
  const { F, readings } = wider(), red = [], own = build(bin, readings, '--draws', '0', '--no-sheet', '--wide').own;
  const T = [325, 350, 400, 450, 500, 550], off = KINDS.map(([name, k, unit]) => Math.max(...T.map((t) => Math.abs(((own.numbers[`line at ${t} K: ${name}`].value ?? NaN) * unit / balance(F, t)[k]) - 1))));
  if (!off.every((x) => x <= 0.02)) red.push(`the wider form's line is ${off.map(pct).join(', ')} off (bar 2%)`);
  // the highest push between steam and the liquid, over a gas's own at 300 kg/m3
  const most = [300, 325, 350, 400].map((t) => { const b = balance(F, t); let y = 0; for (let r = b.v; r < b.l; r++) y = Math.max(y, state(own.fluid, r, t).p); return y / (F.Rg * t * 300); }), y = Math.max(...most);
  if (!(y <= 1)) red.push(`between steam and the liquid the wider form holds ${y.toPrecision(3)} of a gas's push at 300 kg/m3 (bar 1)`);
  say(`V3 the loop: a form of ${own.fluid.n.length} numbers, from places read between 300 and 745 K, gives the line from ${T[0]} to ${T.at(-1)} K within ${off.map(pct).join(', ')} (bar 2%), and holds ${pct(y)} of a gas's push at 300 kg/m3 at the most between steam and the liquid`);
  return red;
}

// ---- V4 -----------------------------------------------------------------------------------------------------------
const READERS = ['kernel_s5p.wasm', 'kernel_s5f.wasm'].map((f) => [f, new WebAssembly.Module(readFileSync(join(here, f)))]);
function V4(name, dir, say) {
  const own = JSON.parse(readFileSync(join(dir, 'sheet5v.json'), 'utf8')), bytes = new Uint8Array(readFileSync(join(dir, 'sheet5v.bin')));
  const F = own.fluid, I = own.ice, red = [], bad = (s) => { if (red.length < 6) red.push(`${name}: ${s}`); };
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.length), nn = d.getUint32(8, true), ne = d.getUint32(12, true);
  const V = [], U = [], T = [], P = [], E = [];
  for (let i = 0; i < nn; i++) [V, U, T, P].forEach((A, k) => A.push(d.getFloat64(16 + (32 * i) + (8 * k), true)));
  for (let e = 0; e < ne; e++) {
    const o = 16 + (32 * nn) + (36 * e);
    E.push({ n: [0, 1, 2, 3].map((k) => d.getInt32(o + (4 * k), true)), kind: d.getUint8(o + 16), ph: [17, 18, 19].map((k) => d.getInt8(o + k)), near: [0, 1, 2, 3].map((k) => d.getInt32(o + 20 + (4 * k), true)) });
  }
  // the readers boot it, and answer at every element's middle with that element's phases
  let asked = 0;
  for (const [file, mod] of READERS) {
    const X = new WebAssembly.Instance(mod, {}).exports;
    new Uint8Array(X.memory.buffer).set(bytes, X.p_base());
    const took = X.p_boot(bytes.length);
    if (took !== ne || X.p_why() !== 0) { bad(`${file}: p_boot returns ${took}, its code ${X.p_why()}`); continue; }
    for (let e = 0; e < ne; e++) {
      const c = E[e].n.filter((n) => n >= 0), mid = (A) => c.reduce((s, n) => s + A[n], 0) / c.length;
      asked++;
      if (X.p_vu(mid(V), mid(U), -1) < 0 || [0, 1, 2].some((k) => X.p_phase(k) !== E[e].ph[k])) { bad(`${file}: element ${e}'s middle at ${mid(T)} K is not read as its own phases`); break; }
    }
    const at = [['the liquid boils at', 'ice goes to steam at'], ['ice melts at']];
    for (const [p, w] of [[101325.0, '1 atm'], [3e6, '3 MPa'], [18.5e6, '18.5 MPa']]) at.forEach((names, mode) => {
      const t = names.map((x) => own.numbers[`${x} ${w}`].value).find((x) => x !== null), got = X.p_lens(p, mode) >= 0 ? X.p_out(0) : undefined;
      if ((t === undefined) !== (got === undefined) || Math.abs(t - got) > 0.15) bad(`${file}: at ${w} the sheet's ${names.join(' or ')} ${got} K, the functions' ${t} K`);
    });
  }
  // P3 (b): neighbours, sides, areas
  const sides = new Map(), key = (a, b) => (a < b ? (a * 65536) + b : (b * 65536) + a), one = (a, b) => V[a] === V[b] && U[a] === U[b];
  const ring = (q) => (q.kind === 2 ? q.n.slice(0, 3) : q.n), pairs = (q) => ring(q).map((a, k, r) => [a, r[(k + 1) % r.length]]);
  E.forEach((q, e) => pairs(q).forEach(([a, b]) => { if (!one(a, b)) sides.set(key(a, b), [...(sides.get(key(a, b)) ?? []), e]); }));
  if ([...sides.values()].some((s) => s.length > 2)) bad('a side of more than two elements');
  const lone = [...sides].filter((s) => s[1].length === 1).map(([k]) => [Math.floor(k / 65536), k % 65536]), to = new Map();
  for (const [a, b] of lone) { to.set(a, [...(to.get(a) ?? []), b]); to.set(b, [...(to.get(b) ?? []), a]); }
  let from = -1, now = lone[0][0], round = 0; do { const z = to.get(now), k = z[0] === from ? z[1] : z[0]; from = now; now = k; round++; } while (now !== lone[0][0] && round <= lone.length);
  if (round !== lone.length || [...to.values()].some((z) => z.length !== 2)) bad(`the outline is no single closed line: ${round} of ${lone.length} sides`);
  E.forEach((q, e) => {
    const want = pairs(q).map(([a, b]) => (one(a, b) ? -1 : sides.get(key(a, b)).find((x) => x !== e) ?? -1));
    if ([0, 1, 2, 3].some((k) => q.near[k] !== (want[k] ?? -1))) bad(`element ${e}'s neighbours are not its sides' own`);
    const r = ring(q), [lv, hv, lu, hu] = [Math.min(...r.map((n) => V[n])), Math.max(...r.map((n) => V[n])), Math.min(...r.map((n) => U[n])), Math.max(...r.map((n) => U[n]))];
    const x = r.map((n) => (V[n] - lv) / (hv - lv)), y = r.map((n) => (U[n] - lu) / (hu - lu));
    const area = (i, j, k) => ((x[j] - x[i]) * (y[k] - y[i])) - ((y[j] - y[i]) * (x[k] - x[i]));
    const a = q.kind === 2 || one(q.n[0], q.n[3]) ? [area(0, 1, 2)] : one(q.n[1], q.n[2]) ? [area(0, 1, 3)] : [area(0, 1, 3), area(1, 2, 0), area(2, 3, 1), area(3, 0, 2)];
    if (a.some((z) => !(z !== 0) || (z > 0) !== (a[0] > 0))) bad(`element ${e} at ${T[q.n[0]]} K has no area or is folded`);
  });
  // P3 (c): T and p along a tie, at the triple point and at one place, by bits
  const same = (a, b) => T[a] === T[b] && P[a] === P[b];
  E.forEach((q, e) => { if (q.kind === 1 ? !(same(q.n[0], q.n[3]) && same(q.n[1], q.n[2])) : q.kind === 2 && !(same(q.n[0], q.n[1]) && same(q.n[0], q.n[2]))) bad(`element ${e}'s tie holds two temperatures or two pressures`); });
  const first = new Map(); for (let i = 0; i < nn; i++) { const k = `${V[i]} ${U[i]}`, j = first.get(k); if (j === undefined) first.set(k, i); else if (!same(i, j)) bad(`nodes ${j} and ${i} are one place with two states`); }
  // each node is its phase's function's; the two ends of a tie have one Gibbs energy
  const at = (n, ph) => (ph === 2 ? ice(I, P[n], T[n]) : state(F, 1 / V[n], T[n])), seen = new Map();
  E.forEach((q) => { const [A, B, C] = q.ph; (q.kind === 0 ? [A, A, A, A] : q.kind === 1 ? [A, A, B, B] : [A, B, C]).forEach((ph, k) => seen.set(q.n[k], ph)); });
  let wf = 0, wi = 0, wg = 0, ties = 0, wt = 0, middles = 0, wc = 0;
  for (const [n, ph] of seen) {
    const q = at(n, ph);
    if (ph === 2) wi = Math.max(wi, Math.abs((q.v / V[n]) - 1), Math.abs(q.u - U[n]) / Math.abs(I.e));
    else { const y = Math.max(Math.abs(q.p - P[n]) / q.ps, Math.abs(q.u - U[n]) / q.us); if (!(y <= wf)) wf = y; }
  }
  const tie = (a, b, x, y) => { ties++; const g = Math.abs(at(a, x).g - at(b, y).g) / (F.Rg * T[a]); if (!(g <= wg)) wg = g; };
  E.forEach((q, e) => {
    const [a, b, c, k] = q.n;
    if (q.kind === 2) { tie(a, b, q.ph[0], q.ph[1]); tie(a, c, q.ph[0], q.ph[2]); }
    if (q.kind === 1) {
      tie(a, k, q.ph[0], q.ph[1]); tie(b, c, q.ph[0], q.ph[1]);
      // Clapeyron: the slope between two rows lies between the rows' own, but where the line turns back between them
      const slope = (x, y) => ((U[y] - U[x]) + (P[x] * (V[y] - V[x]))) / (T[x] * (V[y] - V[x])), s = [[a, k], [b, c]].filter(([x, y]) => !one(x, y)).map(([x, y]) => slope(x, y));
      const chord = (P[b] - P[a]) / (T[b] - T[a]);
      if (s.length === 2 && s[0] * s[1] > 0) wc = Math.max(wc, (Math.min(...s) - chord) / Math.abs(chord), (chord - Math.max(...s)) / Math.abs(chord));
    }
    // the middle of an element of the fluid: the sheet's temperature beside the function's at its volume and energy
    if (q.kind === 0 && q.ph[0] !== 2) {
      const mid = (A) => 0.25 * (A[a] + A[b] + A[c] + A[k]), rho = 1 / mid(V), u = mid(U), t = mid(T);
      let x = t; for (let i = 0; i < 6; i++) x -= (state(F, rho, x).u - u) / ((state(F, rho, x + 0.01).u - state(F, rho, x - 0.01).u) / 0.02);
      middles++; const y = Math.abs(x - t); if (!(y <= wt)) wt = y;
    }
  });
  if (!(wf <= 1e-12)) bad(`a fluid's node is ${sci(wf)} of its terms' size off the function (bar 1e-12)`);
  if (!(wi <= 1e-12)) bad(`an ice's node is ${sci(wi)} off the function (bar 1e-12)`);
  if (!(wg <= 1e-9)) bad(`a tie's two Gibbs energies are ${sci(wg)} RT apart (bar 1e-9)`);
  const bar = 0.12 * Math.max(1, F.T0 / 310);
  if (!(wt <= bar)) bad(`an element's middle is ${wt.toFixed(3)} K off (bar ${bar.toFixed(2)} K)`);
  if (!(wc <= 1e-5)) bad(`a line's slope between two rows leaves the rows' own by ${sci(wc)}`);
  if (own.readings.some((q) => q.function === null)) bad('a reading has no value of the function beside it');
  const q = own.sheet, turn = q.melting_turns_at_K_MPa;
  say(`V4 ${name}: ${nn} nodes, ${ne} elements; both readers take it and answer at ${asked} middles; one closed outline of ${lone.length} sides; fluid nodes within ${sci(wf)}, ice's ${sci(wi)}; ${ties} ties within ${sci(wg)} RT; ${middles} middles within ${wt.toFixed(3)} K`);
  say(`   three phases at ${I.tm} K and ${(F.pt / 1e6).toFixed(4)} MPa, critical at ${F.Tc.toFixed(2)} K; the melting line ${q.melting_leaves_by_the_top_at_K === null ? 'stays inside' : `leaves by the top at ${q.melting_leaves_by_the_top_at_K.toFixed(2)} K`}${turn ? ` and turns at ${turn[0].toFixed(2)} K and ${turn[1].toFixed(1)} MPa` : ''}`);
  return red;
}
const WATERS = [['ice denser than the liquid', {}], ['ice lighter than the liquid', { iceRho: 0.70 }], ['ice denser, then lighter under pressure', { iceRho: 0.765 }],
  ['a liquid with a place at one atmosphere', { Tm: 212, Tmin: 180, iceRho: 0.80 }], ['a water of twice the temperature', { T0: 620, Tm: 480, Tmin: 400, iceRho: 0.92 }]];

// ---- V5 -----------------------------------------------------------------------------------------------------------
// law 3's readings on trial: W1's rows are g/cm3 and pairs of K and MPa, R3's K, g/cm3 and kJ/mol, W2's K, MPa, g/cm3
function law3() {
  const err = (rho, p) => (rho >= 0.55 ? 1.7 : rho >= 0.1 ? 0.8 : (0.015 * p) + 0.02);
  const W1 = [[0.03, 500, 6.7314, 400, 5.0562, 290, 2.6068], [0.10, 500, 21.601, 400, 14.386, 330, 8.3420],
    [0.22, 500, 49.579, 400, 29.885, 330, 14.881], [0.38, 500, 89.596, 400, 49.551, 330, 20.212],
    [0.55, 500, 173.62, 400, 93.061, 330, 39.526], [0.70, 400, 174.86, 330, 81.900, 290, 26.222],
    [0.80, 400, 263.56, 330, 151.52, 290, 82.667, 250, 5.0747], [0.88, 330, 271.82, 250, 126.49]];
  const R3 = [[270, 0.71913, -14.939], [260, 0.76572, -16.789], [250, 0.79523, -18.397], [240, 0.81786, -19.860], [230, 0.83668, -21.140]];
  const W2 = [[250, 0.64626, 0.79480], [265, 1.4947, 0.74728], [280, 2.5962, 0.49461], [295, 7.7765, 0.46023]];
  return { law: 'law 3, its short walks on trial', T0: 310, mass: MASS,
    W1: W1.flatMap(([rho, ...v]) => Array.from({ length: v.length / 2 }, (_, i) => ({ T: v[2 * i], rho: [rho, 0.003 * rho], p: [v[(2 * i) + 1], err(rho, v[(2 * i) + 1])] }))),
    R3: R3.map(([T, rho, e]) => ({ T, rho: [rho, 0.008 * rho], e: [e, 0.08] })),
    W2: W2.map(([T, p, rhoL]) => ({ T, p: [p, 0.05 + (0.04 * p)], rhoL: [rhoL, 0.01] })),
    R1: { T: 60, rho: [0.90502, 0.002], K: [13.582, 0.5] }, R2: [[160, -32.192], [200, -30.042]].map(([T, e]) => ({ T, e: [e, 0.03] })),
    W4: { share: 1.9, rows: [[100, 7.9511], [160, 7.9980], [220, 8.0454]].map(([T, z]) => ({ T, rise: [z, 0.01] })) }, R7: [250, 5],
    flow: { kIce: [0.859, 0.1], kLiq: [1.147, 0.1], kVap: [0.043, 0.004], cIce: null, cLiq: null, cVap: null }, region: { Tmin: 200, Tmax: 500, pmax: 60 } };
}
const FLOWS = join(here, 'kernel_s5v.wasm'), MEDIUM = 3e6, A0 = 0x4120000, STRIDE = 0x28000;   // FLOW.md B1's arrays
// The page's box, 5 composites a side and 2,105 m tall, or one of `size` times its edges, half full of liquid at T. The
// box's `faces` are held at Tf. It runs in records of 50 ticks until `end` holds or `most` seconds are over. At every
// record no read has left the sheet, no guard and no refusal is counted, and the five ledgers are 0
function scene(mod, dir, own, { size, faces, T, Tf, heat, most, end }) {
  const X = new WebAssembly.Instance(mod, {}).exports, buf = X.memory.buffer, bytes = readFileSync(join(dir, 'sheet5v.bin'));
  const took = (r, what) => { if (r < 0) throw new Error(`${what} is refused with code ${X.f_why()}`); };
  new Uint8Array(buf).set(bytes, X.p_base()); X.p_boot(bytes.length);
  const [nx, ny, nz, ...edge] = cube(5), [dx, dy, dz] = edge.map((x) => x * size), n = nx * ny * nz;
  took(X.f_law(...own.flow), 'f_law'); took(X.f_begin(nx, ny, nz, dx, dy, dz, MEDIUM, G0), 'f_begin');
  took(X.f_guard(own.region.Tmax - 20, own.region.Tmin + 8), 'f_guard');
  took(X.f_pool(T, 0.5 * nz * dz), 'f_pool'); took(X.f_settle(300, 1000), 'f_settle'); took(X.f_heat(heat), 'f_heat');
  [...faces].forEach((on, s) => took(X.f_face(s, +on, Tf), 'f_face'));
  const F = (i) => new Float64Array(buf, A0 + (STRIDE * i), n), B = (a) => new Uint8Array(buf, a, n);
  const V = { nx, ny, nz, dx, dz, M: new BigInt64Array(buf, A0, n), T: F(28), PT: F(25), XV: F(36), XI: F(37), ST: B(0x4990000), ICE: B(0x499F000) };   // F(24) is PT with the flow's shock term
  for (let records = 1, was = 0; ; records++) {
    took(X.f_ticks(50), 'f_ticks');
    const counts = [1, 2, 3, 4].map((i) => X.f_count(i)), open = [0, 1, 2, 3, 4].filter((i) => X.f_book(i, 0) !== 0n || X.f_book(i, 1) !== 0n);
    if (counts.some((x) => x !== 0n)) throw new Error(`at ${X.f_time().toFixed(1)} s ${counts[0]} reads are off the sheet, ${counts[1]} guards, ${counts[2]} states not found, ${counts[3]} amounts refused`);
    if (open.length) throw new Error(`at ${X.f_time().toFixed(1)} s ledger ${open[0]} is not 0`);
    const now = { ...shares(V), layers: layers(V), V, records, time: X.f_time(), ticks: X.f_count(0), before: was };
    if (end(now) || now.time > most) return now;
    was = now.ice;
  }
}
function V5(name, dir, say) {
  const own = JSON.parse(readFileSync(join(dir, 'sheet5v.json'), 'utf8')), red = [], bad = (s) => red.push(`${name}: ${s}`);
  const num = (k) => own.numbers[k].value, melts = num('ice melts at 3 MPa'), boils = num('the liquid boils at 3 MPa'), tm = own.ice.tm;
  if (melts === null || boils === null) return [`${name}: no liquid stands under 3 MPa`];
  const mod = new WebAssembly.Module(readFileSync(FLOWS)), cold = tm - 20, hot = Math.round(boils + 12);
  // the composites that hold two phases at the medium's pressure within 2%, and how far the farthest stands from t and
  // `more` K for each Pa over it
  const under = (V, two, t, more = 0) => { const v = [...V.T.keys()].filter((c) => V.ST[c] !== 0 && Math.abs((V.PT[c] / MEDIUM) - 1) < 0.02 && two(c, V)); return [v.length, Math.max(0, ...v.map((c) => Math.abs(V.T[c] - t - (more * (V.PT[c] - MEDIUM)))))]; };
  const rise = 1 / (balance(own.fluid, boils + 0.5).p - balance(own.fluid, boils - 0.5).p);
  let mixed = 0, off = 0, back = 0, nb = 0, xb = 0;
  const f = scene(mod, dir, own, { size: 1, faces: '111110', T: tm + 15, Tf: cold, heat: 2e10, most: 600,
    end: (o) => { const [n, x] = under(o.V, (c, V) => V.XI[c] > 0.01 && V.XI[c] < 0.99, melts); mixed += n; off = Math.max(off, x); back = Math.max(back, o.before - o.ice); return o.ice > 0.9999; } });
  if (!(f.ice > 0.9999)) bad(`after ${f.time.toFixed(0)} s only ${pct(f.ice)} of the pool is ice`);
  if (!mixed || !(off <= 0.2)) bad(`${mixed} composites hold ice and liquid under 3 MPa, the farthest ${off.toFixed(2)} K from the functions' ${melts} K`);
  if (!(back <= 1e-6)) bad(`the ice fell by ${sci(back)} between two records`);
  if (!(f.tLow > cold - 1)) bad(`the ice stands at ${f.tLow} K, its faces at ${cold} K`);
  const steam = (o) => o.steam > 0.01, hotly = { faces: '000010', T: Math.round(boils - 23), Tf: hot, end: steam };
  const b = scene(mod, dir, own, { size: 1, heat: 2e10, most: 2000, ...hotly,
    end: (o) => { const [n, x] = under(o.V, (c, V) => V.XV[c] > 0.01 && V.XV[c] < 1.0, boils, rise); nb += n; xb = Math.max(xb, x); return steam(o); } });
  if (!(b.steam > 0.01) || !nb || !(xb <= 0.2)) bad(`after ${b.time.toFixed(0)} s ${pct(b.steam)} is steam, ${nb} composites of it with liquid under 3 MPa, the farthest ${xb.toFixed(2)} K from the functions' ${boils} K`);
  const s = scene(mod, dir, own, { size: 0.02, heat: 4e8, most: 60, ...hotly }), low = s.layers[0];
  if (!(low.steam > 0.03) || !(low.T < hot)) bad(`in the small box the floor's layer is ${pct(low.steam)} steam at ${low.T} K`);
  if (![f, b, s].every((o) => Math.min(...[...o.V.PT.keys()].filter((c) => o.V.ST[c] !== 0).map((c) => o.V.PT[c])) > 0)) bad('a pressure is not over 0');
  say(`V5 ${name}: the six handed, ${own.flow.map((x) => x.toPrecision(4)).join(', ')}; a pool at ${tm + 15} K under 3 MPa, 5 composites a side`);
  say(`   the cube's box, five faces at ${cold} K: all ice at ${f.time.toFixed(0)} s, ${f.ticks} ticks, from ${f.tLow.toFixed(1)} to ${f.tHigh.toFixed(1)} K; its ice fell between no two records; ice and liquid under 3 MPa stood within ${off.toFixed(2)} K of the functions' ${melts.toFixed(2)} K`);
  say(`   the cube's box, its floor at ${hot} K: ${pct(b.steam)} steam at ${b.time.toFixed(0)} s, at the top, within ${xb.toFixed(2)} K of the functions' line, ${boils.toFixed(2)} K at 3 MPa; the floor's water, ${(b.layers[0].T).toFixed(1)} K, stands under ${(b.V.PT[0] / 1e6).toFixed(1)} MPa, the critical point at ${(own.numbers['critical pressure'].value).toFixed(1)}`);
  say(`   a box a fiftieth as large, its floor at ${hot} K: the floor's layer boils, ${pct(low.steam)} of it steam at ${s.time.toFixed(1)} s and ${low.T.toFixed(1)} K under ${(s.V.PT[0] / 1e6).toFixed(2)} MPa`);
  say(`   in all three no read off the sheet, no guard, no amount refused and five ledgers at 0, at each of ${f.records + b.records + s.records} records of 50 ticks`);
  return red;
}

// ---- the join -------------------------------------------------------------------------------------------------------
// the runs' files made of known readings, R1's column among them by a solid's own law, and the readings that
// press5v.mjs forms from them: every number within 1e-9. `loose` is an ice walked where it meets water: its growth and
// its stiffness are due, whatever the cold crystal's are
function joined(say, loose = null) {
  const { law: _, region, ...due } = law3(), WMK = 16.6054, near = (x) => ({ mean: x[0], err: x[1] }), law = { k: 3 }, side = 22.5, r = due.W4.share - 1, NA = 0.602214076;
  const cells = (120 * MASS) / (side * side * due.R1.rho[0] * NA), M = 1.5 * due.R1.K[0] * (2 - r), conduct = (x) => ({ kappa: x[0] / WMK, rel_err: x[1] / x[0] });
  const press = { t0: due.T0, mass: MASS, law, kernel_sha256: '0'.repeat(64), missing: [],
    places: due.W1.map((q) => ({ t: q.T, rho: q.rho[0], rho_err: q.rho[1], p: q.p[0], p_err: q.p[1] })),
    slabs: due.W2.map((q) => ({ unit: `W2:${q.T}`, t: q.T, p: q.p[0], p_err: q.p[1], middle: q.rhoL[0], middle_err: q.rhoL[1] })),
    conduct: { kappa: due.flow.kVap[0], err: due.flow.kVap[1] }, ice: { rows: due.W4.rows.map((q) => ({ t: q.T, gap: q.rise[0], gap_err: q.rise[1] })) } };
  const row = { el: due.R3.map((q) => ({ t: q.T, ...near(q.e) })), rho: due.R3.map((q) => near(q.rho)), es: due.R2.map((q) => ({ t: q.T, ...near(q.e) })), T_m: near(due.R7),
    alpha_l: conduct(due.flow.kLiq), alpha_s: conduct(due.flow.kIce) };
  const r1 = { law, side_star: side, side_star_err: 0, rise_star: cells, rise_star_err: cells * due.R1.rho[1] / due.R1.rho[0], n: 600, at_star: { t: due.R1.T },
    curve: (M / 1.660539) * 5 * cells, sides: [22, 22.3, 22.6, 22.9].map((s) => ({ side: s, gap: cells * ((s / side) ** -r), gap_err: 0.02 })) };
  const got = readingsOf(press, row, r1, ['265'], loose && { T: loose.T, rho: [due.R1.rho[0] / (1 + (loose.b * (loose.T - due.R1.T))), 0], K: loose.K }), red = [];
  due.W2.forEach((q) => { q.join = q.T === 265; }); due.region = region;
  if (loose) {
    // the line of the three rises, equal in their steps and errors, over its value at R1's temperature
    const [a, m, b] = due.W4.rows, s = (b.rise[0] - a.rise[0]) / (b.T - a.T), y = (a.rise[0] + m.rise[0] + b.rise[0]) / 3;
    due.W4.share = (3 * s) / ((y + (s * (due.R1.T - m.T))) * loose.b); due.soft = [[due.R1.T, due.R1.K[0], got.soft?.[0][2]], [loose.T, ...loose.K]]; due.R1.K = [...loose.K];
  } else due.R1.K[1] = got.R1.K[1];
  const see = (a, b, at) => { if (b !== null && typeof b === 'object') Object.keys(b).forEach((k) => see(a?.[k], b[k], `${at}.${k}`)); else if (typeof b === 'number' ? !(Math.abs(a - b) <= 1e-9 * Math.abs(b)) : a !== b) red.push(`the join: ${at} is ${a}, and ${b} is due`); };
  see(got, due, 'readings');
  if (!(got.R1.K[1] > 0 && got.R1.K[1] < 0.2 * got.R1.K[0])) red.push(`the join: the error of ice's stiffness is ${got.R1.K[1]} GPa`);
  if (!red.length && loose) say(`   and with an ice walked at ${loose.T} K, ${loose.K[0]} GPa stiff and ${loose.b} a kelvin its growth, both come back, and a held side's rise takes ${got.W4.share.toFixed(3)} of a free growth`);
  else if (!red.length) say(`V3 the join: from the runs' numbers of law 3's water press5v.mjs gives its readings back within 1e-9, ice's stiffness ${got.R1.K.map((x) => x.toFixed(2)).join(' ± ')} GPa among them`);
  return red;
}

function gate(bin, say) {
  const red = [];
  const test = (body) => { try { red.push(...body()); } catch (e) { red.push(e.message); } };
  test(() => joined(say));
  test(() => joined(say, { T: 236, b: 2.1e-4, K: [8.4, 0.3] }));
  test(() => V3(bin, say));
  test(() => loop(bin, say));
  for (const [name, o] of WATERS) test(() => V4(name, build(bin, water(name, o).readings, '--draws', '0').dir, say));
  test(() => {
    const name = 'law 3\'s water', readings = law3(), { dir, own } = build(bin, readings, '--draws', '0');
    const mole = 1e6 / MASS, [a, b] = readings.R2, x = readings.R3, mid = (f) => x.reduce((s, q) => s + f(q), 0) / x.length;
    const T = mid((q) => q.T), slope = mid((q) => (q.T - T) * q.e[0]) / mid((q) => (q.T - T) ** 2);
    // f_law's order: the three conductivities as read, the heats of ice and liquid as this file's own slopes
    const due = [...['kIce', 'kLiq', 'kVap'].map((k) => readings.flow[k][0]), (b.e[0] - a.e[0]) / (b.T - a.T) * mole, slope * mole];
    const i = due.findIndex((y, k) => !(Math.abs((own.flow[k] / y) - 1) <= 1e-9));
    if (i >= 0) return [`${name}: the flow's number ${i + 1} is ${own.flow[i]}, and the readings' ${due[i]}`];
    return [...V4(name, dir, say), ...V5(name, dir, say)];
  });
  return red;
}

// ---- the planted faults: a name, the brief's words, the file, the text and the text in its place; press5v.mjs plants
// its own by the name ----
const Fl = 'fluid5v.rs', Pr = 'sheet5v.rs';
const PLANTS = [
  ['node_off', 'a node 1% off in pressure', Fl, 'self.nodes.push([v, u, t, p]);', 'let p = if self.nodes.len() == 5000 { 1.01 * p } else { p };\n            self.nodes.push([v, u, t, p]);'],
  ['gibbs_apart', 'a line\'s two Gibbs energies apart', Fl, '(iso.g(self.steam(p, t)?) - g(p)?) / iso.rt', '(iso.g(self.steam(p, t)?) - g(p)?) / iso.rt - 1e-8'],
  ['ice_not_tied', 'ice tied at another temperature', Fl, 'w.pt = w.boil(tm)?;', 'w.pt = w.boil(tm + 1.0)?;'],
  ['two_motions_short', 'four of a rigid molecule\'s six motions', Pr, 'u: mole * x.e[0]', 'u: mole * x.e[0] - GAS / r.mass * 1e3 * x.t'],
  ['energies_left_out', 'R3\'s energies left out', Pr, 'q.push(Reading::Energy { rho, t: x.t, u: mole * x.e[0], du: (mole * x.e[1]).max(1.0) });', ''],
  ['density_as_a_pressure', 'a density\'s error not turned into the pressure it moves', Fl, 'let by = drho / rho * if stiff > k { stiff } else { k };', 'let by = 0.0 * (drho + stiff);'],
  ['draws_not_drawn', 'the readings not drawn again', Pr, 'x[0] += x[1] * d.normal()', 'x[0] += 0.0 * x[1] * d.normal()'],
  ['side_open', 'a side left open', Fl, 's.elements[f].near[l] = e as i32;', ''],
  ['line_without_its_node', 'a slot\'s end not on its line', Fl, '} else if i + 1 == n || r >= b * (1.0 - NEAR) {', '} else if i + 1 == n && false {'],
  ['coarse_rows', 'the rows four times as far apart', Fl, 'steps: [2.5, 1.25, 5.0]', 'steps: [10.0, 5.0, 20.0]'],
  ['ice_stiffness', 'ice\'s energy without its push', Fl, 'self.e + self.c * (t - self.tm) + vg - t', 'self.e + self.c * (t - self.tm) + 0.0 * vg - t'],
  ['six_in_another_order', '`kIce` for `kLiq` in the handing', Pr, 'const FLOW: [&str; 6] = ["kIce", "kLiq",', 'const FLOW: [&str; 6] = ["kLiq", "kIce",'],
  ['loop_let_go', 'the loop between steam and the liquid held by nothing', Fl, 'smooth(&terms, &cold, LOOP)', 'smooth(&terms, &cold[..0], LOOP)'],
  ['cold_growth', 'warm ice\'s growth and stiffness by the cold crystal\'s', 'press5v.mjs'],
  ['heat_at_constant_volume', 'the vapour\'s heat at constant volume handed to the flow', Pr, 'Some(v.cp)];', 'Some(v.cv)];'],
];
const plantAt = args.indexOf('--plants');
if (plantAt >= 0) {
  const named = args.slice(plantAt + 1), quiet = () => {}; let missed = 0;
  const told = gate(compile('none'), quiet);
  console.log(`no fault: ${told.length ? `RED: ${told[0]}` : 'green'}`);
  if (told.length) process.exit(1);
  for (const [name, words, file, ...edits] of PLANTS.filter((p) => !named.length || named.includes(p[0]))) {
    let red;
    try {
      let left = edits.length / 2;
      PLANT.name = file === 'press5v.mjs' ? name : null;
      const bin = compile(name, (f, s) => {
        if (f !== file) return s;
        for (let k = 0; k < edits.length; k += 2) if (s.split(edits[k]).length === 2) { s = s.replace(edits[k], () => edits[k + 1]); left--; }
        return s;
      });
      red = left ? null : gate(bin, quiet);
    } catch (e) { red = null; console.log(e.message); }
    if (!red?.length) missed++;
    console.log(`${name} (${words}): ${red === null ? 'NO EDIT' : red.length ? `caught: ${red[0]}` : 'NOT CAUGHT'}`);
  }
  console.log(missed ? `${missed} planted faults are not caught` : `every planted fault is caught, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  process.exit(missed ? 1 : 0);
}
const dir = after('--water'), red = dir ? [V4, V5].flatMap((v) => v('the water given', dir, console.log)) : gate(after('--bin') ?? compile('builder'), console.log);
red.forEach((x) => console.log(`RED ${x}`));
console.log(`${red.length ? 'RED' : 'green'}: ${dir ? 'V4 and V5' : 'V3, V4 and V5'}, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
process.exit(red.length ? 1 : 0);
