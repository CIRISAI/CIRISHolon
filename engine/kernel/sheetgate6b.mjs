// The gate of the pressed sheet's builder and of its sheet (tier S6b).
// usage: node sheetgate6b.mjs [--bin PATH] [--water [DIR]] [--trial DIR] [--plants [name ...]]
//   With no word it compiles the builder (examples/sheet6b.rs with src/water5/fluid5v.rs and fluid6b.rs, which stand
//   on the standard library alone) and runs P1 to P7 on the declared waters. --bin takes a builder that is built
//   already. --water runs P1 to P7 on DIR's sheet6b.bin and sheet6b.json beside the pressed.json that they were built
//   from, and with no DIR on the sheet of this tree: docs/water-cube/sheet6b.bin with the two files in live5h/own.
//   --trial writes the declared waters' pressed.json files into DIR, a folder each, and ends.
//   --plants runs the planted faults, each an edit of the builder's text, on the known water, or with --water on that
//   water's pressed.json. The faults' names stand last.
//   The last line counts the green tests of the seven, and the exit code is 0 where all seven are green.
// Every number is formed by this file's own arithmetic: each phase has its g as a function of the pressure and the
// temperature from the numbers in sheet6b.json, and the sheet is read from the file's bytes. The present water under
// all of them is live5h/own/readings.json's, and the present sheet is live5h/own/sheet5v.bin.
// The sheet begins at its coldest sound row, under the present one's 200 K where the file asks for that. P1, P2, P4,
// P5 and P6 reach those rows. The functions are carried on there, for no walk under pressure stands under 200 K.
// P1 the functions: v, s and u by differences of g are the nodes' and the lines', at 500 places a phase and at 100 of
//   its places on the colder rows.
// P2 the join: volume, entropy, energy and stiffness of the liquid have no step there, at 40 temperatures. The
//   present function's isotherms, which carry the liquid over the join, rise with the density up to 8 GPa.
// P3 the older water stands: at 4,000 places of (v, u) under the join the kernel's reader finds on the new sheet what
//   it finds on the present one, and sheet6b.json holds the present water's own numbers.
// P4 the lines: on each line the two g are equal, and its slope is the ratio of the steps of entropy and volume. Its
//   table runs from one end of the line to the other. Where three phases meet three g are equal, and one triangle
//   stands there. The numbers told by name are these functions' own, and null where the water has no such place.
// P5 the file: the kernels' p_boot takes it. Its rows run over the region that is told. It has one outline, no hole
//   and no fold. The middle of every element is within 0.24 K of the function, and within 0.5% of its pressure or 0.2
//   MPa.
// P6 the phases: at 2,000 places of (T, p), a fifth of them on the colder rows, the reader's phase is the one of the
//   least g, but within a hair of a line.
// P7 the readings: every row lies within 3 of its errors of the function, and every tie within 2. The builder gives a
//   declared water back, from its exact readings and from readings with scatter. P7's own line names every reading
//   that misses. On the water given P7 is red as declared where these are the ones of MISSES and no other.
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), args = process.argv.slice(2), t0 = performance.now();
const CRATE = join(here, '../crates/holon-kernel-ref'), PRESENT = join(here, 'live5h/own');
const OLDER = join(PRESENT, 'sheet5v.bin'), SITE = join(here, '../../docs/water-cube');
const SOURCES = [['sheet6b.rs', 'examples'], ['fluid5v.rs', 'src/water5'], ['fluid6b.rs', 'src/water5']];
const after = (flag) => { const i = args.indexOf(flag); return i < 0 ? null : resolve(args[i + 1]); };
const tmp = mkdtempSync(join(tmpdir(), 'sheetgate6b-'));
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));
const sci = (x) => x.toExponential(1), json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const range = (n) => Array.from({ length: n }, (_, i) => i);
const seconds = () => `${((performance.now() - t0) / 1000).toFixed(0)} s`;

// ---- the bars -----------------------------------------------------------------------------------------------------
const NEAR = 1e-6;                              // P1: v, s and u, of themselves
const STEP = 1e-9, STIFF = 1e-6;                // P2: the steps at the join, of themselves
const HEAT = 0.24;                              // P3, P5, P6: a temperature, K
const push = (p) => Math.max(0.005 * p, 2e5);   // P5: a pressure, Pa
const EVEN = 1e-9, SLOPE = 1e-6;                // P4: two g on a line, in RT, and the line's slope, of itself
const ROWS = 3, TIES = 2;                       // P7: in a reading's own errors
// P7: the misses on the final readings, as they are declared: the reading, its place, and how many of its errors the
// function is off. No bar is moved for them. The liquid's four rows at 300 K lie 2.6 of their errors off in the mean
// square, and the other 42 rows 0.9. Two walks there, 7 MPa apart, part by 3.0 of their joint errors, and the twelve
// such pairs at warmer places by 1.4 at the most: the walks at 300 K tell their errors too small. The fronts of ice
// VI rise by 29.5 K from 1 to 2 GPa, and its line, whose slope the volumes and the heats give, by 53.7
const MISSES = ['liquid rho at 300 K and 0.33 GPa, 3.3 errors', 'liquid rho at 300 K and 0.7234 GPa, -3.7 errors',
  'vi/liquid T at 294 K and 1 GPa, -2.5 errors'];
const BACK = 1e-6;                              // the known water from its exact readings: a number, of itself

// ---- the builder --------------------------------------------------------------------------------------------------
// the three files as one program; `edit` changes a file's text first
function compile(name, edit = (file, s) => s) {
  const dir = join(tmp, name), use = 'use holon_kernel_ref::water5::{fluid5v, fluid6b};';
  mkdirSync(dir);
  for (const [file, at] of SOURCES) {
    let s = edit(file, readFileSync(join(CRATE, at, file), 'utf8'));
    if (file === 'sheet6b.rs') {
      if (s.split(use).length !== 2) throw new Error('sheet6b.rs does not name its modules once');
      s = s.replaceAll('//!', '//').replace(use, 'mod fluid5v;\nmod fluid6b;');
    }
    writeFileSync(join(dir, file), s);
  }
  const out = join(dir, 'sheet6b'), flags = ['--edition', '2021', '-O', '-A', 'warnings'];
  const r = spawnSync('rustc', [...flags, join(dir, 'sheet6b.rs'), '-o', out], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`rustc: ${r.stderr}`);
  return out;
}
let runs = 0;
function build(bin, pressed, draws) {
  const dir = join(tmp, `run${runs++}`), files = [join(PRESENT, 'readings.json'), join(dir, 'pressed.json')];
  mkdirSync(dir);
  writeFileSync(files[1], JSON.stringify(pressed));
  const r = spawnSync(bin, [...files, '--draws', `${draws}`], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`the builder: ${(r.stdout + r.stderr).trim().split('\n').at(-1)}`);
  return dir;
}

// ---- the functions, in this file's own arithmetic -----------------------------------------------------------------
// the phases by the reader's numbers, and by the words of a tie
const NAME = { 0: 'steam', 1: 'the liquid', 2: 'ice Ih', 4: 'ice VI', 5: 'ice VII' };
const CODE = { steam: 0, liquid: 1, ih: 2, vi: 4, vii: 5 };
const names = (xs) => xs.map((x) => NAME[x]).join(' and ');
const P0 = 1e9;
// a slope by four places, and the least step that a temperature is moved by, K
const slope4 = (f, h) => ((8 * (f(h) - f(-h))) - (f(2 * h) - f(-2 * h))) / (12 * h), WARM = 0.2;
// an isotherm of the present function: the sums of its terms by the power of the density, for each of the three cuts
function isotherm(F, T) {
  const three = () => range(3).map(() => new Float64Array(6)), A = three(), B = three(), tau = F.T0 / T;
  F.n.forEach((n, k) => {
    const [i, j, c] = F.terms ? F.terms[k] : [(k >> 2) + 1, k & 3, 0], x = n * (tau ** j);
    A[c][i] += x;
    B[c][i] += j * x;
  });
  return { T, RT: F.Rg * T, rho1: F.rho1, A, B };
}
// p, u, g and dp/drho at a density, kg/m3
function fluid(q, rho) {
  const de = rho / q.rho1;
  let z = 1, u = 3, a = 0, s = 1;
  for (let c = 0; c < 3; c++) {
    const dc = c ? de ** c : 0, A = q.A[c], B = q.B[c];
    let d = c ? Math.exp(-dc) : 1;
    for (let i = 1; i <= 5; i++) {
      d *= de;
      const y = i - (c * dc), x = A[i] * d;
      z += y * x;
      a += x;
      u += B[i] * d;
      s += ((y * (y + 1)) - (c * c * dc)) * x;
    }
  }
  const g = q.RT * (Math.log(rho) - (3 * Math.log(q.T)) + a + z);
  return { p: rho * q.RT * z, u: q.RT * u, g, slope: q.RT * s };
}
// the density at a pressure by Newton's steps from one on its branch, NaN where the branch ends first
function density(q, p, from) {
  let r = from;
  for (let k = 0; k < 100; k++) {
    const f = fluid(q, r);
    if (!(f.slope > 0)) return NaN;
    const d = Math.max(-0.1 * r, Math.min(0.1 * r, (p - f.p) / f.slope));
    r += d;
    if (Math.abs(d) <= 1e-14 * r) break;
  }
  return r;
}
// a water: the present functions, the liquid over the join, and the two ices by the reader's numbers
const waterOf = ({ fluid: F, ice: I, region, join: pj, top, liquid_over: L, ices }) =>
  ({ F, I, L, join: pj, top, pmax: 1e6 * region.pmax, 4: ices.vi, 5: ices.vii });
// the water at a temperature: its isotherm, the liquid's density at the join, and there v·C2 and v·C3
function row(W, T) {
  const q = isotherm(W.F, T), rj = density(q, W.join, 1100), x = (W.F.T0 / T) - W.L.middle;
  const [a, b] = [W.L.C2, W.L.C3].map((c) => c.reduceRight((s, y) => (s * x) + y, 0) / rj);
  return { T, q, rj, a, b };
}
// the integrals of e^y·y^2 and e^y·y^3 from 0 to y
function moments(y) {
  const e = Math.exp(y);
  return [((((y - 2) * y) + 2) * e) - 2, ((((((y - 3) * y) + 6) * y) - 6) * e) + 6];
}
// a phase's g and v at a pressure; of the fluid also the present function's density under them
function gibbs(W, x, R, p) {
  const T = R.T, D = W[x];
  if (x === 2) {
    const I = W.I, w = p - ((p * p) / (2 * I.k)), y = I.v * (1 + (I.b * (T - I.t1)));
    const g = I.e + (I.c * (T - I.tm)) - (T * (I.s + (I.c * Math.log(T / I.tm)))) + (y * w);
    return { g, v: y * (1 - (p / I.k)) };
  }
  if (x > 2) {
    const d = T - D.T, V = D.v0 * (1 + (D.a1 * d) + (D.a2 * d * d)), K = D.k0 + (D.k1 * d), n = D.gain;
    const z = 1 + (n * (p - D.p) / K), s = D.s0 + ((D.c0 - (D.c1 * D.T)) * Math.log(T / D.T)) + (D.c1 * d);
    const vdp = V * K / (n - 1) * ((z ** ((n - 1) / n)) - 1);
    return { g: D.h0 + (D.c0 * d) + (0.5 * D.c1 * d * d) - (T * s) + vdp, v: V * (z ** (-1 / n)) };
  }
  if (x === 0 || p <= W.join) {
    const r = density(R.q, p, x ? R.rj : p / R.q.RT);
    return { g: fluid(R.q, r).g, v: 1 / r, r };
  }
  const X = (p - W.join) / P0, y = Math.log(1 + X), [i2, i3] = moments(y), k = R.rj * fluid(R.q, R.rj).slope;
  const r = density(R.q, p, R.rj * ((1 + (6 * X * P0 / k)) ** (1 / 6)));
  return { g: fluid(R.q, r).g - (P0 * ((R.a * i2) + (R.b * i3))), v: (1 / r) - ((R.a + (R.b * y)) * y * y), r };
}
// a phase's whole state. The present function gives its own entropy, and the rest of it is a slope of g
function state(W, x, R, p) {
  const { g, v, r } = gibbs(W, x, R, p), T = R.T;
  let s;
  if (x > 1) s = -slope4((h) => gibbs(W, x, { T: T + h }, p).g, WARM);
  else {
    const f = fluid(R.q, r);
    s = (f.u + (f.p / r) - f.g) / T;
    if (x === 1 && p > W.join) {
      R.turn ??= ['a', 'b'].map((k) => slope4((h) => row(W, T + h)[k], WARM));
      const [i2, i3] = moments(Math.log(1 + ((p - W.join) / P0)));
      s += P0 * ((R.turn[0] * i2) + (R.turn[1] * i3));
    }
  }
  return { v, g, s, u: g + (T * s) - (p * v) };
}
// a phase's stiffness, -v dp/dv
function stiffness(W, x, R, p) {
  if (x === 0 || (x === 1 && p <= W.join)) {
    const { r } = gibbs(W, x, R, p);
    return r * fluid(R.q, r).slope;
  }
  const h = 1e-4 * (p + 1e8), [a, b, c] = [-h, 0, h].map((d) => gibbs(W, x, R, p + d).v);
  return 2 * h * b / (a - c);
}
// v, s and u by differences of g alone, over a thousandth of the stiffness and over WARM
function slopes(W, x, T, p) {
  const R = row(W, T), v = slope4((d) => gibbs(W, x, R, p + d).g, 1e-3 * stiffness(W, x, R, p));
  const s = -slope4((d) => gibbs(W, x, x > 1 ? { T: T + d } : row(W, T + d), p).g, WARM);
  return { v, s, u: gibbs(W, x, R, p).g + (T * s) - (p * v) };
}
// the pressure where a phase holds a volume
function under(W, x, R, v) {
  const D = W[x], T = R.T;
  if (x === 2) return W.I.k * (1 - (v / (W.I.v * (1 + (W.I.b * (T - W.I.t1))))));
  if (x > 2) {
    const d = T - D.T, V = D.v0 * (1 + (D.a1 * d) + (D.a2 * d * d)), K = D.k0 + (D.k1 * d);
    return D.p + (K / D.gain * (((V / v) ** D.gain) - 1));
  }
  if (x === 0 || 1 / v <= R.rj) return fluid(R.q, 1 / v).p;
  let r = 1 / v, f;
  for (let k = 0; k < 40; k++) {
    f = fluid(R.q, r);
    const X = (f.p - W.join) / P0, y = Math.log(1 + X), off = (1 / r) - ((R.a + (R.b * y)) * y * y) - v;
    const d = off / ((1 / (r * r)) + (((2 * R.a) + (3 * R.b * y)) * y * f.slope / (P0 * (1 + X))));
    r += d;
    if (Math.abs(d) <= 1e-13 * r) break;
  }
  return f.p;
}
// the line of steam and the liquid by halves, between the ends of their two branches: near the critical point both
// ends lie so close to it that a step leaves them
function boils(W, R) {
  const end = (r, by) => { while (fluid(R.q, r).slope > 0) r += by; return fluid(R.q, r - by).p; };
  let [a, b] = [end(R.rj, -0.05), end(1, 0.05)];
  for (let k = 0; k < 60; k++) {
    const p = (a + b) / 2;
    if (gibbs(W, 0, R, p).g < gibbs(W, 1, R, p).g) a = p; else b = p;
  }
  return (a + b) / 2;
}
// the pressure where two phases balance, from one near it. Beside steam no step passes 0
function line(W, [x, y], R, near) {
  if (x === 0 && y === 1 && W.F.Tc - R.T < 10) return R.boils ??= boils(W, R);
  let p = near;
  for (let k = 0; k < 60; k++) {
    const a = gibbs(W, x, R, p), b = gibbs(W, y, R, p), most = (0.3 * Math.abs(p)) + (x === 0 ? 0 : 1e7);
    const d = Math.max(-most, Math.min(most, (b.g - a.g) / (a.v - b.v)));
    p += d;
    if (Math.abs(d) <= 1e-12 * Math.abs(p)) break;
  }
  return p;
}
// the function's own temperature and pressure at a volume and an energy, the phases given: by the energies at that
// volume on three rows that stand evenly
const threeRows = (W, T, h) => [T - h, T, T + h].map((t) => row(W, t));
function place(W, xs, three, v, u, near) {
  const [a, b, c] = three.map((R) => {
    if (xs.length === 1) { const p = under(W, xs[0], R, v); return [state(W, xs[0], R, p).u, p]; }
    const p = line(W, xs, R, near), [A, B] = xs.map((x) => state(W, x, R, p)), share = (v - B.v) / (A.v - B.v);
    return [(share * A.u) + ((1 - share) * B.u), p];
  });
  const s = (k) => (c[k] - a[k]) / 2, w = (k) => (a[k] + c[k] - (2 * b[k])) / 2;
  const at = (k, z) => b[k] + (s(k) * z) + (w(k) * z * z);
  let z = 0;
  for (let k = 0; k < 12; k++) z -= (at(0, z) - u) / (s(0) + (2 * w(0) * z));
  return { T: three[1].T + (z * (three[2].T - three[1].T)), p: at(1, z) };
}
// the greatest pressure of steam's branch: the isotherm's first fall from no density on. A wider form rises again
// past it
function thinnest(W, R) {
  let r = 1;
  while (r < W.F.rhoc && fluid(R.q, r).slope > 0) r *= 1.01;
  return fluid(R.q, r / 1.01).p;
}
// the phase of the least g. Over the critical temperature the fluid is steam under the critical density
function best(W, R, p) {
  let x = -1, least = Infinity;
  const put = (y, g) => { if (g < least) { x = y; least = g; } }, hot = R.T >= W.F.Tc, l = gibbs(W, 1, R, p);
  if (p > W.join || l.r >= W.F.rhoc) put(1, l.g);
  else if (hot) put(0, l.g);
  if (!hot && p < (R.thinnest ??= thinnest(W, R))) put(0, gibbs(W, 0, R, p).g);
  if (p <= W.pmax) put(2, gibbs(W, 2, R, p).g);
  for (const y of [4, 5]) if (W[y]) put(y, gibbs(W, y, R, p).g);
  return x;
}
// where an ice melts at a pressure, K
function melts(W, x, p) {
  let [a, b] = [205, 700];
  for (let k = 0; k < 60; k++) {
    const m = (a + b) / 2, R = row(W, m);
    if (gibbs(W, x, R, p).g < gibbs(W, 1, R, p).g) a = m; else b = m;
  }
  return (a + b) / 2;
}
// numbers that sheet6b.json tells by name, in g/cm3, K and GPa, each null where the water has no such place
function named(W) {
  const at = (T, p) => (p <= W.top ? best(W, row(W, T), p) : -1);
  const rho = (x, T, p) => (at(T, p) === x ? 1e-3 / gibbs(W, x, row(W, T), p).v : null);
  const turns = (x, y, T) => {
    if ([x, y].some((z) => z > 2 && !W[z])) return null;
    const p = line(W, [x, y], row(W, T), 1.5e9), by = 1e-6 * p;
    return at(T, p - by) === x && at(T, p + by) === y ? p / 1e9 : null;
  };
  const p7 = 5.066e9, t = W[5] ? melts(W, 5, p7) : NaN, stands = at(t - 1e-3, p7) === 5 && at(t + 1e-3, p7) === 1;
  return {
    'ice VI at 300 K and 2.0 GPa: density': rho(4, 300, 2e9),
    'ice VII at 300 K and 5.066 GPa: density': rho(5, 300, p7),
    'ice VII melts at 5.066 GPa': stands ? t : null,
    'the liquid turns to ice VI at 305 K: pressure': turns(1, 4, 305),
    'ice VI turns to ice VII at 300 K: pressure': turns(4, 5, 300),
    'liquid at 400 K and 2 GPa: density': rho(1, 400, 2e9),
    'liquid at 620 K and 6 GPa: density': rho(1, 620, 6e9),
  };
}

// ---- the declared waters ------------------------------------------------------------------------------------------
const PRESENTED = json(join(PRESENT, 'sheet5v.json')), MOLE = 1e6 / json(join(PRESENT, 'readings.json')).mass;
const declared = (C2, C3, vi, vii) =>
  waterOf({ ...PRESENTED, liquid_over: { middle: 1.2, C2, C3 }, join: 212612418.98, top: 7.5e9, ices: { vi, vii } });
// the known water: a liquid over the whole region, and two ices with every number of their functions
const KNOWN = declared([0.004], [0.002],
  { T: 300, p: 1.5e9, v0: 7.3e-4, a1: 2.0e-4, a2: 0, k0: 19e9, k1: -1.2e7, gain: 4.6,
    h0: -993000, c0: 1900, c1: 2.0, s0: 1626 },
  { T: 440, p: 4.5e9, v0: 6.0e-4, a1: 1.6e-4, a2: 0, k0: 38e9, k1: -1.5e7, gain: 5.4,
    h0: 827000, c0: 1950, c1: 1.5, s0: 1201 });
// a water in round numbers, on trial: ice VII holds 1.69 g/cm3 and −41.1 kJ/mol at 300 K and 5.07 GPa, 1.65 and −37.9
// at 440 K, and melts at 450 K there; ice VI is 0.15 g/cm3 lighter at 2.2 GPa and balances it at 2.1 GPa and 300 K;
// the liquid holds 1.46 g/cm3 at 560 K and 1.44 at 620 K under 5.07 GPa
const ROUND = declared([-0.001], [],
  { T: 300, p: 1.5e9, v0: 7.1e-4, a1: 1.8e-4, a2: 0, k0: 20e9, k1: 0, gain: 5,
    h0: -1129500, c0: 1900, c1: 0, s0: 1251 },
  { T: 440, p: 4.5e9, v0: 6.1171e-4, a1: 1.691e-4, a2: 0, k0: 60e9, k1: 0, gain: 5,
    h0: 645900, c0: 1789.3, c1: 0, s0: 737.2 });
// the places that are read: K, then GPa. The hottest liquid is read at three
const LIQUID = [300, 360, 440, 500, 560, 620, 640]
  .flatMap((T) => [0.3, 0.7, 1.2, 2.2, 3.5, 5.07, 6.2].map((p) => [T, p]));
LIQUID.push([740, 0.7], [740, 2.2], [740, 5.07]);
const SIX = [[250, 1.0], [300, 1.2], [300, 1.5], [300, 2.2], [250, 1.6], [330, 2.0], [340, 1.8], [220, 0.8]];
const SEVEN = [[300, 2.5], [300, 5.07], [440, 5.07], [440, 7.0], [370, 3.5], [250, 4.0], [350, 6.2], [400, 4.5]];
// a water's pressed.json: densities within 0.3 to 1.5% for the liquid and 0.6% for an ice, energies within 0.1
// kJ/mol, four melting temperatures of ice VII within 10 K, and one balance of the two ices within 0.1 kJ/mol.
// `noise` draws each within its error, `round` cuts a number to the digits that a walk's row has, and `cold` is the
// coldest row that the sheet may begin at, K
function readingsOf(W, { noise = () => 0, round = false, top = 7.5, cold } = {}) {
  const cut = (x, d) => (round ? Number(x.toFixed(d)) : x);
  const drawn = (x, dx, d) => [cut(x + (dx * noise()), d), cut(dx, d)];
  const one = (x, share, de) => ([T, p]) => {
    const s = state(W, x, row(W, T), 1e9 * p), rho = 1e-3 / s.v, q = { T, p, rho: drawn(rho, share(p) * rho, 5) };
    return de ? { ...q, e: drawn(s.u / MOLE, de, 4) } : q;
  };
  // the liquid is read where it stands at 2% less heat too
  const wet = ([T, p]) => p < top && best(W, row(W, T / 1.02), 1e9 * p) === 1;
  const melt = (a, p) => ({ a, b: 'liquid', T: drawn(melts(W, CODE[a], 1e9 * p), 10, 1), p });
  const step = (T, p) => gibbs(W, 4, row(W, T), 1e9 * p).g - gibbs(W, 5, row(W, T), 1e9 * p).g;
  const out = { join: W.join, top, cold }, ties = [];
  out.liquid = LIQUID.filter(wet).map(one(1, (p) => 0.003 + (0.012 * p / 6.2), 0));
  if (W[4]) out.vi = SIX.filter((q) => q[1] < top).map(one(4, () => 0.006, 0.1));
  if (W[5]) out.vii = SEVEN.map(one(5, () => 0.006, 0.1));
  if (W[5]) ties.push(...[2.5, 3.5, 5.07, 6.2].map((p) => melt('vii', p)));
  if (W[4] && W[5]) ties.push({ a: 'vi', b: 'vii', T: 300, p: 2, dg: drawn(step(300, 2) / MOLE, 0.1, 3) });
  else if (W[4]) ties.push(...[1, 2].map((p) => melt('vi', p)));
  return { ...out, ties };
}
function draws(seed) {
  let x = BigInt(seed);
  const one = () => {
    x = BigInt.asUintN(64, (x * 6364136223846793005n) + 1442695040888963407n);
    return Number(x >> 11n) * (2 ** -53);
  };
  return { one, normal: () => range(12).reduce((y) => y + one(), -6) };
}
const WATERS = {
  known: () => readingsOf(KNOWN, { cold: 170 }),
  scattered: () => readingsOf(KNOWN, { noise: draws(5).normal, round: true, cold: 170 }),
  round_numbers: () => readingsOf(ROUND, { round: true }),
  no_ice_VI: () => readingsOf({ ...KNOWN, 4: null }),
  // with no ice VII the liquid outweighs this ice VI over 5 GPa and the line turns, so the sheet ends at 3
  no_ice_VII: () => readingsOf({ ...KNOWN, 5: null }, { top: 3 }),
  // an ice VI of less entropy, by 200 J/kg/K and by 350: it stands in a narrow place between the liquid and ice VII,
  // and then nowhere
  narrow_ice_VI: () => readingsOf({ ...KNOWN, 4: { ...KNOWN[4], s0: 1426 } }),
  ice_VI_nowhere: () => readingsOf({ ...KNOWN, 4: { ...KNOWN[4], s0: 1276 } }),
};

// ---- the sheet's file ---------------------------------------------------------------------------------------------
const READERS = ['kernel_s5p.wasm', 'kernel_s5f.wasm', 'kernel_s6a.wasm']
  .map((f) => [f, new WebAssembly.Module(readFileSync(join(here, f)))]);
// each corner of an element and its phase
function corners({ n, kind, ph: [A, B, C] }) {
  return (kind === 0 ? [A, A, A, A] : kind === 1 ? [A, A, B, B] : [A, B, C]).map((x, k) => [n[k], x]);
}
function parse(bytes) {
  const d = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
  const nn = d.getUint32(8, true), ne = d.getUint32(12, true);
  const four = (at) => range(4).map((k) => d.getInt32(at + (4 * k), true));
  const column = (k) => Float64Array.from(range(nn), (i) => d.getFloat64(16 + (32 * i) + (8 * k), true));
  const [V, U, T, P] = range(4).map(column);
  const E = range(ne).map((e) => {
    const o = 16 + (32 * nn) + (36 * e), ph = [17, 18, 19].map((k) => d.getInt8(o + k));
    return { n: four(o), kind: d.getUint8(o + 16), ph, near: four(o + 20) };
  });
  // the phase that a node is of, by its elements
  const of = new Int8Array(nn).fill(-1);
  E.forEach((q) => corners(q).forEach(([n, x]) => { of[n] = x; }));
  return { nn, ne, V, U, T, P, E, of };
}
function boot(mod, bytes) {
  const X = new WebAssembly.Instance(mod, {}).exports;
  new Uint8Array(X.memory.buffer).set(bytes, X.p_base());
  return { X, took: X.p_boot(bytes.length), why: X.p_why() };
}
// what the reader gives at the place asked last: temperature, pressure, and the phases that hold a share
const answer = (X) => {
  const ph = range(3).filter((i) => X.p_phase(i) >= 0 && (X.p_kind() === 0 || X.p_out(5 + i) > 0));
  return { T: X.p_out(0), p: X.p_out(1), ph: ph.map((i) => X.p_phase(i)) };
};
// so many of a list, evenly spread
const spread = (l, n) => (l.length <= n ? l : range(n).map((i) => l[Math.floor((i + 0.5) * l.length / n)]));

// ---- P1 to P7 -----------------------------------------------------------------------------------------------------
function P1({ W, S, own }, say, bad) {
  const its = [], R = W.F.Rg;
  // near the critical point g bends within a step. A place where the fluid is ten times as soft as a gas is left out
  const firm = (x, T, p, v) => x > 1 || p > W.join || fluid(isotherm(W.F, T), 1 / v).slope > 0.1 * R * T;
  for (const x of [0, 1, 2, 4, 5]) {
    const all = range(S.nn).filter((n) => S.of[n] === x && firm(x, S.T[n], S.P[n], S.V[n]));
    const colder = spread(all.filter((n) => S.T[n] < PRESENTED.region.Tmin), 100);
    const nodes = [...spread(all, 500), ...colder].map((n) => [S.T[n], S.P[n], S.V[n], null, S.U[n]]);
    // the lines' tables hold T, p, and then v, s and u of the one phase and of the other
    const side = (l, k) => l.at.map(([T, p, ...s]) => [T, p, ...s.slice(3 * k, (3 * k) + 3)]);
    const lines = own.line_tables.flatMap((l) => [0, 1].filter((k) => l.phases[k] === x).flatMap((k) => side(l, k)))
      .filter(([T, p, v]) => firm(x, T, p, v));
    const far = [0, 0, 0];
    let where = null;
    for (const [T, p, v, s, u] of [...nodes, ...lines]) {
      // an entropy and an energy pass through 0: they are held to no less than R and RT
      const q = slopes(W, x, T, p), ds = s === null ? 0 : (q.s - s) / Math.max(Math.abs(s), R);
      [(q.v / v) - 1, ds, (q.u - u) / Math.max(Math.abs(u), R * T)].forEach((y, k) => {
        if (!(Math.abs(y) <= far[k])) { far[k] = Math.abs(y); if (!(far[k] <= NEAR)) where = [T, p]; }
      });
    }
    const apart = far.map(sci).join(' ');
    if (where) bad(`P1 ${NAME[x]} at ${where[0]} K and ${where[1]} Pa: v, s and u are ${apart} off the slopes of g`);
    if (nodes.length) its.push(`${NAME[x]} ${nodes.length} and ${lines.length}, ${apart}`);
  }
  say(`P1 nodes and places of lines, and how far v, s and u are off the slopes of g, of themselves (bar ${NEAR}):`);
  for (let i = 0; i < its.length; i += 2) say(`   ${its.slice(i, i + 2).join('; ')}`);
}
function P2({ W, own }, say, bad) {
  const far = [0, 0, 0, 0], t = own.at_the_join;
  if (t.length !== 40) bad(`P2 the table at the join has ${t.length} temperatures`);
  for (const [T, ...x] of t) {
    // the builder's column by the present function and the one by the function over the join, beside this file's own
    const R = row(W, T), f = fluid(R.q, R.rj), s = (f.u + (f.p / R.rj) - f.g) / T;
    [1 / R.rj, s, f.u, R.rj * f.slope].forEach((y, k) => [x[k], x[k + 4]].forEach((z) => {
      const d = Math.abs((z / y) - 1);
      if (!(d <= far[k])) far[k] = d;
    }));
  }
  if (!(Math.max(...far.slice(0, 3)) <= STEP) || !(far[3] <= STIFF)) {
    bad(`P2 at the join v, s, u and the stiffness step by ${far.map(sci).join(', ')} of themselves`);
  }
  let [slope, T, r] = [Infinity];
  const { Tmin, Tmax } = own.region, n = Math.ceil((Tmax - Tmin) / 10);
  for (let k = 0; k <= n; k++) {
    const R = row(W, Tmin + ((Tmax - Tmin) * k / n));
    for (let x = R.rj, f; (f = fluid(R.q, x)).p < 8e9; x += 5) {
      if (!(f.slope >= slope)) [slope, T, r] = [f.slope, R.T, x];
    }
  }
  const { value } = own.liquid_over.least_slope;
  if (!(slope > 0 && Math.abs((slope / value) - 1) <= 1e-6)) {
    bad(`P2 the present isotherms rise by ${slope} at the least over the join, and the builder tells ${value}`);
  }
  const [v, s, u, stiff] = far.map(sci), least = (slope / 1e3).toFixed(0);
  say(`P2 at the join, ${t.length} temperatures: v, s and u step by ${v}, ${s}, ${u} of themselves (bar ${STEP}),`);
  say(`   the stiffness by ${stiff} (bar ${STIFF}); the present isotherms rise from there to 8 GPa, the least by`);
  say(`   ${least} kPa m3/kg, at ${T} K and ${r.toFixed(0)} kg/m3`);
}
function P3({ W, X, own }, say, bad, N = 4000) {
  const bytes = readFileSync(OLDER), Q = parse(bytes), Y = boot(READERS[2][1], bytes).X, { one } = draws(3);
  // the present water's own numbers stand in the new file as they stand in the old one
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), known = Object.keys(PRESENTED.numbers);
  const kept = ({ region: { Tmax, pmax }, law, flow, readings, heat_of_boiling_from_the_slabs: heat, fluid, ice }) =>
    ({ Tmax, pmax, law, flow, readings, heat, fluid, ice });
  const [its, theirs] = [own, PRESENTED].map(kept);
  for (const k of Object.keys(theirs)) if (!same(its[k], theirs[k])) bad(`P3 sheet6b.json's ${k} is another`);
  const bare = own.draws.made === PRESENTED.draws.made ? (x) => x : (x) => [x?.value, x?.unit];
  const other = known.filter((k) => !same(bare(own.numbers[k]), bare(PRESENTED.numbers[k])));
  if (other.length) bad(`P3 ${other.length} of the present water's numbers are others: ${other[0]}`);
  const low = range(Q.ne).filter((e) => Q.E[e].kind < 2 && Q.E[e].n.every((n) => Q.P[n] <= W.join));
  const at = (e, s, t) => [Q.V, Q.U].map((A) => {
    const [a, b, c, d] = Q.E[e].n.map((n) => A[n]);
    return ((1 - s) * (((1 - t) * a) + (t * d))) + (s * (((1 - t) * b) + (t * c)));
  });
  // the most that the present sheet is off its function in the pressure within an element, at five places by five
  const seen = new Map();
  const off = (e) => {
    if (seen.has(e)) return seen.get(e);
    const { n, ph, kind } = Q.E[e], T = n.reduce((s, k) => s + Q.T[k], 0) / 4, xs = ph.slice(0, kind + 1);
    const three = threeRows(W, T, xs[1] === 1 ? Math.min(1, 0.3 * (W.F.Tc - T)) : 1);
    let most = 0;
    for (let i = 0; i < 25; i++) {
      const [v, u] = at(e, ((i % 5) + 0.5) / 5, (Math.floor(i / 5) + 0.5) / 5);
      if (Y.p_vu(v, u, e) !== e) continue;
      const { p } = answer(Y);
      most = Math.max(most, Math.abs(p - place(W, xs, three, v, u, p).p));
    }
    seen.set(e, most);
    return most;
  };
  let bits = 0, wt = 0, wp = 0, hairs = 0;
  for (let k = 0; k < N; k++) {
    const [v, u] = at(low[Math.floor(one() * low.length)], one(), one());
    const o = Y.p_vu(v, u, -1), a = answer(Y), n = X.p_vu(v, u, -1), b = answer(X);
    if (o < 0 || n < 0) { bad(`P3 at ${v} m3/kg and ${u} J/kg a sheet has no state: ${o}, ${n}`); continue; }
    if (same(a, b)) { bits++; continue; }
    const dt = Math.abs(a.T - b.T), dp = Math.abs(a.p - b.p) / ((2 * off(o)) + (1e-9 * a.p) + 1e-3);
    wt = Math.max(wt, dt);
    wp = Math.max(wp, dp);
    const where = `P3 at ${a.T.toFixed(2)} K and ${sci(a.p)} Pa`;
    if (!(dt <= HEAT && dp <= 1)) {
      bad(`${where} the two sheets are ${dt.toFixed(3)} K and ${dp.toFixed(2)} of the pressure's bar apart`);
    }
    if (same(a.ph, b.ph)) continue;
    // where one sheet reads one phase and the other two, the place is a hair from the line of the two
    const [few, many] = a.ph.length < b.ph.length ? [a, b] : [b, a], R = row(W, few.T);
    const p = many.ph.length === 2 ? line(W, many.ph, R, many.p) : NaN;
    const up = (line(W, many.ph, row(W, few.T + 0.1), p) - p) / 0.1;
    hairs++;
    if (!(many.ph.includes(few.ph[0]) && Math.abs(few.p - p) <= push(p) + Math.abs(HEAT * up))) {
      bad(`${where} the present sheet reads ${names(a.ph)}, and the new one ${names(b.ph)}`);
    }
  }
  say(`P3 ${N} places of (v, u) under the join: ${bits} are read by the same bits, the others within`);
  say(`   ${wt.toFixed(3)} K (bar ${HEAT}) and ${wp.toFixed(2)} of the pressure's bar, twice what the present sheet`);
  say(`   is off its function; ${hairs} hold another phase, a hair from its line; ${known.length} numbers of the`);
  say('   present water are as they were');
}
function P4({ W, S, own }, say, bad) {
  const rows = new Map(), at = (T) => rows.get(T) ?? rows.set(T, row(W, T)).get(T), RT = (T) => W.F.Rg * T;
  let wg = 0, ws = 0, w3 = 0, ties = 0;
  // two g on a line, `d` RT apart
  const even = (d, what) => {
    if (!(d <= wg)) wg = d;
    if (!(d <= EVEN)) bad(`P4 ${what()} holds two g that are ${sci(d)} RT apart`);
  };
  // a node's g: under the join the fluid's by its own density, which its line's pressure only holds to
  const g = (n, x) => {
    const R = at(S.T[n]), q = x < 2 && S.P[n] <= W.join ? fluid(R.q, 1 / S.V[n]) : gibbs(W, x, R, S.P[n]);
    return q.g / RT(R.T);
  };
  const tie = ([a, x], [b, y]) => {
    ties++;
    even(Math.abs(g(a, x) - g(b, y)), () => `a tie of ${names([x, y])} at ${S.T[a]} K`);
  };
  const three = S.E.filter((q) => q.kind === 2);
  for (const q of S.E) {
    const c = corners(q);
    if (q.kind === 1) { tie(c[0], c[3]); tie(c[1], c[2]); }
    if (q.kind === 2) { tie(c[0], c[1]); tie(c[0], c[2]); }
  }
  for (const { phases: xs, at: table } of own.line_tables) {
    for (const [T, p, va, sa, , vb, sb] of table) {
      // steam and the liquid grow one at the end of their line, 2 K under the critical point
      if (xs[0] === 0 && xs[1] === 1 && W.F.Tc - T < 2) continue;
      const [a, b] = xs.map((x) => gibbs(W, x, at(T), p).g), what = `the line of ${names(xs)} at ${T} K`;
      even(Math.abs(a - b) / RT(T), () => what);
      const up = slope4((h) => line(W, xs, row(W, T + h), p), 0.1), ds = sa - sb;
      const off = Math.abs((up * (va - vb)) - ds) / Math.max(Math.abs(ds), 0.01 * W.F.Rg);
      if (!(off <= ws)) ws = off;
      if (!(off <= SLOPE)) bad(`P4 ${what} rises by ${up} Pa/K, and ${ds / (va - vb)} is due`);
    }
  }
  // a line's table ends where a third phase joins it, at the top, at the edges of the region or at the critical point
  const { Tmin, Tmax } = own.region, stops = [Tmin, Tmax, ...[...own.lines, ...own.ends].map((l) => l.T.value)];
  for (const { phases: xs, at: table } of own.line_tables) {
    for (const [T] of [table[0], table[table.length - 1]]) {
      // the tables hold twelve digits, and the last row under the critical point stands within a thousandth of it
      const ends = stops.some((t) => Math.abs((T / t) - 1) < 1e-9) || (`${xs}` === '0,1' && T > 0.999 * W.F.Tc);
      if (!ends) bad(`P4 the table of ${names(xs)} ends at ${T} K, where no line ends`);
    }
  }
  for (const { name, phases: xs, T: { value: T }, p: { value: p } } of own.ends) {
    const [a, b] = xs.map((x) => gibbs(W, x, at(T), 1e9 * p).g);
    even(Math.abs(a - b) / RT(T), () => `the end of ${name} at ${T} K`);
  }
  for (const { name, phases: xs, T: { value: T }, p: { value } } of own.lines) {
    const p = 1e9 * value, all = xs.map((x) => gibbs(W, x, at(T), p).g / RT(T));
    const d = Math.max(...all) - Math.min(...all);
    w3 = Math.max(w3, d);
    if (!(d <= EVEN)) bad(`P4 at ${name} three g are ${sci(d)} RT apart`);
    const there = ([n]) => S.T[n] === T && Math.abs((S.P[n] / p) - 1) < 1e-12;
    const its = three.filter((q) => `${q.ph}` === `${xs}` && corners(q).every(there)).length;
    if (its !== 1) bad(`P4 at ${name}, ${T} K, ${its} triangles stand`);
  }
  const many = own.lines.length;
  if (three.length !== many) bad(`P4 ${three.length} triangles stand, and ${many} places of three phases are told`);
  const due = Object.entries(named(W));
  for (const [k, y] of due) {
    const { value: x } = own.numbers[k], held = y === null || x === null ? x === y : Math.abs((x / y) - 1) <= NEAR;
    if (!held) bad(`P4 "${k}" is told ${x}, and ${y} is due`);
  }
  const drawn = own.line_tables.length;
  say(`P4 ${drawn} lines: two g within ${sci(wg)} RT at ${ties} ties and on the tables (bar ${EVEN}), the slope`);
  say(`   within ${sci(ws)} of the steps' ratio (bar ${SLOPE}); ${due.length} numbers told by name are these`);
  say(`   functions' own; ${many} places of three phases, three g within ${sci(w3)} RT:`);
  own.lines.forEach((l) => say(`      ${l.name}: ${l.T.value.toFixed(2)} K, ${l.p.value.toPrecision(4)} GPa`));
}
function P5({ W, S, X, took, own, pressed }, say, bad) {
  const { nn, ne, V, U, T, P, E } = S, { Tmin, Tmax } = own.region, asked = pressed.cold ?? PRESENTED.region.Tmin;
  const ends = [T.reduce((a, b) => Math.min(a, b)), T.reduce((a, b) => Math.max(a, b))];
  if (`${ends}` !== `${[Tmin, Tmax]}`) bad(`P5 the rows run over ${ends} K, and ${[Tmin, Tmax]} are told`);
  if (!(Tmin >= asked && Tmin <= PRESENTED.region.Tmin)) bad(`P5 the rows begin at ${Tmin} K, and ${asked} is asked`);
  took.forEach(({ took: n, why }, i) => {
    if (n !== ne || why !== 0) bad(`P5 ${READERS[i][0]}: p_boot returns ${n}, its code ${why}`);
  });
  // a node is of one phase in all its elements, but where steam and the liquid are one fluid
  const is = new Int8Array(nn).fill(-1), one = (a, b) => V[a] === V[b] && U[a] === U[b];
  E.forEach((q) => corners(q).forEach(([n, x]) => {
    const both = is[n] < 2 && x < 2 && T[n] >= W.F.Tc * (1 - 1e-12);
    if (is[n] >= 0 && is[n] !== x && !both) bad(`P5 the node ${n} at ${T[n]} K is of ${names([is[n], x])}`);
    is[n] = x;
  }));
  // every ice that has rows stands on the sheet, or sheet6b.json tells that it stands nowhere
  const absent = [4, 5].filter((x) => W[x] && !is.includes(x)).map((x) => NAME[x]), told = own.stands_nowhere;
  if (`${absent}` !== `${told}`) bad(`P5 the sheet has no [${absent}], and sheet6b.json tells [${told}]`);
  // the sides: at most two elements at each, one closed outline, and the neighbours that the file names
  const ring = (q) => (q.kind === 2 ? q.n.slice(0, 3) : q.n);
  const pairs = (q) => ring(q).map((a, k, r) => [a, r[(k + 1) % r.length]]);
  const sides = new Map(), key = (a, b) => (a < b ? (a * 65536) + b : (b * 65536) + a);
  E.forEach((q, e) => pairs(q).filter(([a, b]) => !one(a, b)).forEach(([a, b]) => {
    const s = sides.get(key(a, b));
    if (s) s.push(e); else sides.set(key(a, b), [e]);
  }));
  if ([...sides.values()].some((s) => s.length > 2)) bad('P5 a side of more than two elements');
  const lone = [...sides].filter((s) => s[1].length === 1).map(([k]) => [Math.floor(k / 65536), k % 65536]);
  const to = new Map(), link = (a, b) => to.set(a, [...(to.get(a) ?? []), b]);
  lone.forEach(([a, b]) => { link(a, b); link(b, a); });
  let from = -1, now = lone[0][0], round = 0;
  do {
    const z = to.get(now), next = z[0] === from ? z[1] : z[0];
    [from, now] = [now, next];
    round++;
  } while (now !== lone[0][0] && round <= lone.length);
  if (round !== lone.length || [...to.values()].some((z) => z.length !== 2)) {
    bad(`P5 the outline is no single closed line: ${round} of ${lone.length} sides`);
  }
  const unit = (c) => { const a = Math.min(...c), b = Math.max(...c); return c.map((z) => (z - a) / (b - a)); };
  E.forEach((q, e) => {
    const want = pairs(q).map(([a, b]) => (one(a, b) ? -1 : sides.get(key(a, b)).find((x) => x !== e) ?? -1));
    if (range(4).some((k) => q.near[k] !== (want[k] ?? -1))) bad(`P5 element ${e}'s neighbours are not its sides'`);
    // no fold: the areas of the corners' triangles have one sign
    const r = ring(q), x = unit(r.map((n) => V[n])), y = unit(r.map((n) => U[n]));
    const area = (i, j, k) => ((x[j] - x[i]) * (y[k] - y[i])) - ((y[j] - y[i]) * (x[k] - x[i]));
    const whole = () => [area(0, 1, 3), area(1, 2, 0), area(2, 3, 1), area(3, 0, 2)];
    const a = q.kind === 2 || one(q.n[0], q.n[3]) ? [area(0, 1, 2)] : one(q.n[1], q.n[2]) ? [area(0, 1, 3)] : whole();
    if (a.some((z) => !(z !== 0) || (z > 0) !== (a[0] > 0))) {
      bad(`P5 element ${e} of ${names(q.ph.filter((z) => z >= 0))} at ${T[q.n[0]]} K has no area or is folded`);
    }
  });
  // a tie and a triangle hold one temperature and one pressure by bits, and so does a place
  const same = (a, b) => T[a] === T[b] && P[a] === P[b], first = new Map();
  E.forEach(({ kind, n: [a, b, c, d] }, e) => {
    const holds = kind === 0 || (kind === 1 ? same(a, d) && same(b, c) : same(a, b) && same(a, c));
    if (!holds) bad(`P5 element ${e}'s tie holds two temperatures or two pressures`);
  });
  for (let i = 0; i < nn; i++) {
    const k = `${V[i]} ${U[i]}`, j = first.get(k);
    if (j === undefined) first.set(k, i);
    else if (!same(i, j)) bad(`P5 nodes ${j} and ${i} are one place with two states`);
  }
  // the middles: what the reader gives there beside the function's own temperature and pressure at that place
  let wt = 0, wp = 0, middles = 0, three = null, wet = null;
  E.forEach(({ n, kind, ph }, e) => {
    const c = n.filter((k) => k >= 0), mid = (A) => c.reduce((s, k) => s + A[k], 0) / c.length;
    const [v, u] = [mid(V), mid(U)], read = X.p_vu(v, u, -1) >= 0 && range(3).every((k) => X.p_phase(k) === ph[k]);
    if (!read) bad(`P5 element ${e}'s middle at ${mid(T)} K is not read as its own phases`);
    if (!read || kind === 2) return;
    const t = (T[n[0]] + T[n[1]]) / 2, xs = ph.slice(0, kind + 1), a = answer(X), boil = xs[0] === 0 && xs[1] === 1;
    if (three?.[1].T !== t) three = threeRows(W, t, 0.3);
    if (boil && wet?.[1].T !== t) wet = threeRows(W, t, Math.min(0.3, 0.3 * (W.F.Tc - t)));
    const f = place(W, xs, boil ? wet : three, v, u, a.p);
    const dt = Math.abs(a.T - f.T), dp = Math.abs(a.p - f.p) / push(f.p);
    middles++;
    if (!(dt <= wt)) wt = dt;
    if (!(dp <= wp)) wp = dp;
    if (dt <= HEAT && dp <= 1) return;
    const where = `P5 a middle of ${names(xs)} at ${a.T.toFixed(2)} K and ${sci(a.p)} Pa`;
    bad(`${where} is ${dt.toFixed(3)} K and ${dp.toFixed(2)} of the pressure's bar off`);
  });
  say(`P5 ${nn} nodes, ${ne} elements, ${16 + (32 * nn) + (36 * ne)} bytes; ${READERS.length} readers take it;`);
  say(`   one outline of ${lone.length} sides, no hole and no fold; ${middles} middles within ${wt.toFixed(3)} K`);
  say(`   (bar ${HEAT}) and ${wp.toFixed(3)} of the pressure's bar, 0.5% or 0.2 MPa`);
}
function P6({ W, S, X, own }, say, bad, N = 2000) {
  const { one } = draws(6), Tmin = own.region.Tmin + HEAT, Tmax = own.region.Tmax - HEAT, seen = {};
  // p_tp seeks its temperature by steps of a 256th of the sheet's enthalpies, up to `far` kelvin in thin steam. A
  // place nearer than that to the warm edge is off its search, and is read by the function's own volume and energy
  let hairs = 0, edge = 0, lo = Infinity, hi = -Infinity;
  for (let i = 0; i < S.nn; i++) { const h = S.U[i] + (S.P[i] * S.V[i]); lo = Math.min(lo, h); hi = Math.max(hi, h); }
  const far = (hi - lo) / 256 / (4 * W.F.Rg), older = PRESENTED.region.Tmin;
  // the least pressure of ice, on the coldest row beside steam: an isobar under it meets no ice on the sheet, and
  // p_tp looks for one
  const least = 1.01 * S.P.reduce((a, p, n) => (S.of[n] === 2 ? Math.min(a, p) : a), Infinity);
  let colder = 0;
  for (let k = 0; k < N; k++) {
    // half of the places lie evenly in ln p from there, and half evenly in p; a fifth lie on the colder rows
    const cold = k % 5 === 0 && older > Tmin, T = Tmin + (((cold ? older : Tmax) - Tmin) * one());
    const p = k % 2 ? least * ((W.top / least) ** one()) : least + ((W.top - least) * one());
    const x = best(W, row(W, T), p), where = `P6 at ${T} K and ${p} Pa`;
    if (T < older) colder++;
    let found = X.p_tp(T, p) >= 0;
    if (!found && own.region.Tmax - T < far) {
      const { v, u } = state(W, x, row(W, T), p);
      found = X.p_vu(v, u, -1) >= 0;
      edge++;
    }
    if (!found) { bad(`${where} the reader has no state`); continue; }
    const { ph } = answer(X);
    seen[x] = (seen[x] ?? 0) + 1;
    if (ph.length === 1 && ph[0] === x) continue;
    // a hair: the phases stand where the place is moved by P5's bars. Beside steam a pressure moves by its share
    const by = x === 0 || ph.includes(0) ? 0.005 * p : push(p), about = new Set([x]), three = [-1, 0, 1];
    three.forEach((t) => three.forEach((d) => about.add(best(W, row(W, T + (HEAT * t)), p + (by * d)))));
    hairs++;
    if (!ph.every((y) => about.has(y))) bad(`${where} the reader has ${names(ph)}, and ${NAME[x]} has the least g`);
  }
  say(`P6 ${N} places of (T, p), ${colder} of them under ${older} K, from ${sci(least)} Pa on:`);
  say(`   ${Object.entries(seen).map(([x, n]) => `${n} in ${NAME[x]}`).join(', ')};`);
  say(`   the reader's phase has the least g, at ${hairs} of them within a hair of a line; ${edge} within`);
  say(`   ${far.toFixed(0)} K of the warm edge are read by their volume and energy`);
}
// each pressed reading: what it is, K, GPa, the reading, its error, the function's
function beside(W, pressed) {
  const rows = [['liquid', 1], ['vi', 4], ['vii', 5]].flatMap(([k, x]) => (pressed[k] ?? []).flatMap((q) => {
    const s = state(W, x, row(W, q.T), 1e9 * q.p), at = [q.T, q.p];
    return [[`${k} rho`, ...at, ...q.rho, 1e-3 / s.v], ...(q.e ? [[`${k} e`, ...at, ...q.e, s.u / MOLE]] : [])];
  }));
  return [...rows, ...(pressed.ties ?? []).map(({ a, b, T, p, dg }) => {
    const apart = (t) => {
      const [q, r] = [a, b].map((k) => state(W, CODE[k], row(W, t), 1e9 * p));
      return [q.g - r.g, q.s - r.s];
    };
    if (dg) return [`${a}/${b} dg`, T, p, ...dg, apart(T)[0] / MOLE];
    let t = T[0];
    for (let k = 0; k < 40; k++) { const [g, s] = apart(t); t += Math.max(-30, Math.min(30, g / s)); }
    return [`${a}/${b} T`, T[0], p, ...T, t];
  })];
}
function P7({ W, pressed, own, table, declared: due }, say, bad) {
  const all = beside(W, pressed), most = [0, 0], z = all.map(([, , , x, dx, f]) => (f - x) / dx), misses = [];
  all.forEach(([what, T, p, x, dx, f], i) => {
    const k = what.includes('/') ? 1 : 0, tells = own.pressed_readings[i].function, off = `${z[i].toFixed(1)} errors`;
    const where = `${what} at ${Number(T.toPrecision(5))} K and ${p} GPa`;
    most[k] = Math.max(most[k], Math.abs(z[i]));
    if (!(Math.abs(z[i]) <= [ROWS, TIES][k])) {
      const read = `${x.toPrecision(6)} ± ${dx.toPrecision(3)}`;
      misses.push(`${where}, ${off}`);
      bad(`P7 ${where} is read ${read}, and the function has ${f.toPrecision(5)}, ${off} off`);
    }
    if (!(Math.abs(tells - f) <= 1e-6 * Math.abs(f))) {
      misses.push(`${where}, told as ${tells}`);
      bad(`P7 ${where}: the builder tells ${tells}, and ${f} is due`);
    }
  });
  const mean = Math.sqrt(z.reduce((s, y) => s + (y * y), 0) / z.length);
  const [r, t] = most.map((x) => x.toFixed(2));
  say(`P7 ${all.length} readings: the rows within ${r} of their errors (bar ${ROWS}), the ties within ${t}`);
  say(`   (bar ${TIES}), ${mean.toFixed(2)} in the mean square`);
  if (misses.length) say(`P7 red, ${`${misses}` === `${due}` ? 'as' : 'not'} declared: ${misses.join('; ')}`);
  if (!table) return;
  say('   what, K, GPa, the reading, the function, errors apart');
  const cells = all.map(([what, T, p, x, dx, f], i) => {
    const read = `${Number(x.toPrecision(6))} ± ${Number(dx.toPrecision(3))}`;
    return `${what} ${Number(T.toFixed(1))} ${p} ${read} ${f.toPrecision(5)} ${z[i].toFixed(1)}`.padEnd(56);
  });
  for (let i = 0; i < cells.length; i += 2) say(`   ${cells.slice(i, i + 2).join(' ')}`.trimEnd());
}
const TESTS = { P1, P2, P3, P4, P5, P6, P7 };
// all seven on one folder's sheet: a declared water's, or the water given
function sheet(water, dir, say) {
  const own = json(join(dir, 'sheet6b.json')), bytes = readFileSync(join(dir, 'sheet6b.bin')), W = waterOf(own);
  const took = READERS.map(([, mod]) => boot(mod, bytes)), red = [], { Tmin, Tmax } = own.region;
  const name = `the water ${water}`, given = water === 'given', pressed = json(join(dir, 'pressed.json'));
  const more = { table: given || water === 'scattered', declared: given ? MISSES : [] };
  const on = { W, own, pressed, S: parse(bytes), X: took[2].X, took, ...more };
  const [C2, C3] = [W.L.C2, W.L.C3].map((c) => c.map((x) => x.toPrecision(3)).join(', '));
  const { rows, bytes: told } = own.sheet;
  say(`${name}: ${rows} rows from ${Tmin} to ${Tmax} K, to ${W.top / 1e9} GPa; the liquid's C2 [${C2}], C3 [${C3}]`);
  if (told !== bytes.length) red.push(`${name}: P5 the file has ${bytes.length} bytes, not ${told}`);
  for (const [k, test] of Object.entries(TESTS)) {
    const its = [], bad = (s) => { if (its.length < 3) its.push(`${name}: ${s}`); };
    try { test(on, say, bad); } catch (e) { bad(`${k} ends on ${e.message}`); }
    red.push(...its);
  }
  return red;
}
// the tests that the reds are of, and how many are green. Where the builder lays no sheet none of the seven runs
const reds = (red) => [...new Set(red.map((x) => x.match(/: (P\d)\b/)?.[1] ?? 'the builder'))];
const green = (red) => (reds(red).includes('the builder') ? 0 : Object.keys(TESTS).length - reds(red).length);

// ---- the known water ----------------------------------------------------------------------------------------------
// the place where three phases meet, from one near it: by steps of the entropies' and the volumes' differences
function meet(W, xs, T, p) {
  for (let k = 0; k < 40; k++) {
    const R = row(W, T), [a, b, c] = xs.map((x) => state(W, x, R, p));
    const less = (q) => [q.s - a.s, q.v - a.v, q.g - a.g];
    const [s1, v1, g1] = less(b), [s2, v2, g2] = less(c), d = (s2 * v1) - (s1 * v2);
    T += ((g2 * v1) - (g1 * v2)) / d;
    p += ((g2 * s1) - (g1 * s2)) / d;
  }
  return [T, p];
}
// the numbers of sheet6b.json beside the known water's own: name, value, error, the declared one
function numbers(own) {
  const meets = own.lines.flatMap(({ name, phases, T, p }) => {
    const [t, q] = meet(KNOWN, phases, T.value, 1e9 * p.value);
    return [[`${name}, K`, T.value, T.error, t], [`${name}, GPa`, p.value, p.error, q / 1e9]];
  });
  const told = Object.entries(named(KNOWN)).map(([k, y]) => [k, own.numbers[k].value, own.numbers[k].error, y]);
  return [...meets, ...told];
}
const farthest = (l) => l.reduce((a, b) => (b[1] <= a[1] ? a : b));
// from its exact readings the declared water comes back in every number
function exactly(name, own, say) {
  const over = ['C2', 'C3'].map((k) => [k, own.liquid_over[k][0], KNOWN.L[k][0]]);
  const ices = ['vi', 'vii'].flatMap((k) => ['v0', 'a1', 'k0', 'k1', 'gain', 'h0', 'c0', 'c1', 's0']
    .map((n) => [`${k} ${n}`, own.ices[k][n], KNOWN[CODE[k]][n]]));
  const all = [...numbers(own).map(([n, x, , y]) => [n, x, y]), ...over, ...ices];
  const [what, far, x, y] = farthest(all.map(([n, a, b]) => [n, Math.abs((a / b) - 1), a, b]));
  say(`   from its exact readings the water comes back: ${all.length} numbers within ${sci(far)} (bar ${BACK})`);
  return far <= BACK ? [] : [`${name}: P7 ${what} comes back ${x}, and ${y} is declared`];
}
// from readings with scatter it comes back within the errors that the draws give
function scattered(name, own, say) {
  const red = [], all = numbers(own).filter((q) => q[1] !== null && q[2] !== null);
  const off = all.map(([n, x, dx, y]) => [n, Math.max(0, Math.abs(x - y) - (1e-9 * y)) / dx, x, dx, y]);
  const [what, far, x, dx, y] = farthest(off), { made, stood } = own.pressed_draws;
  if (!(far <= ROWS)) red.push(`${name}: P7 ${what} comes back ${x} ± ${dx}, and ${y} is declared`);
  // four melting temperatures within 10 K each give the line within some 5 K
  const { error } = own.numbers['ice VII melts at 5.066 GPa'];
  if (!(error > 2.5 && error < 10)) red.push(`${name}: P7 ice VII melts within ${error} K by four ties of 10 K`);
  if (!(stood >= 0.9 * made)) red.push(`${name}: P7 ${stood} of ${made} draws stood`);
  say(`   from readings with scatter the water comes back: ${off.length} numbers within ${far.toFixed(2)} of their`);
  say(`   errors (bar ${ROWS}); ${stood} of ${made} draws stood:`);
  for (const [n, , a, da, b] of off.filter((q) => !q[0].includes('steam'))) {
    say(`      ${n.padEnd(54)} ${a.toPrecision(5).padStart(8)} ± ${da.toPrecision(2)}, declared ${b.toPrecision(5)}`);
  }
  return red;
}

// ---- the whole ----------------------------------------------------------------------------------------------------
function gate(bin, say, waters = Object.keys(WATERS)) {
  return waters.flatMap((k) => {
    const name = `the water ${k}`, drawn = k === 'scattered', red = [];
    try {
      const at = build(bin, WATERS[k](), drawn ? 20 : 0), own = json(join(at, 'sheet6b.json'));
      red.push(...sheet(k, at, say));
      const none = `${own.stands_nowhere}`, due = k === 'given' ? none : k === 'ice_VI_nowhere' ? 'ice VI' : '';
      if (none !== due) red.push(`${name}: P5 [${none}] stands nowhere`);
      if (k === 'known') red.push(...exactly(name, own, say));
      if (drawn) red.push(...scattered(name, own, say));
    } catch (e) { red.push(`${name}: ${e.message}`); }
    return red;
  });
}

// ---- the planted faults: a name, its words, the file, the text and the text in its place --------------------------
const Fl = 'fluid6b.rs', Pr = 'sheet6b.rs';
const PLANTS = [
  ['slope_left_out', 'the join\'s slope left out of the liquid over it', Fl, 'dense(&self.iso, p, e.rho, from)?',
    'dense(&self.iso, self.w.join, e.rho, e.rho)?'],
  ['slope_broken', 'a term in y where y² stands', Fl, 'let v = q.v - (e.a[0] + e.a[1] * y) * y * y;',
    'let v = q.v - (e.a[0] + e.a[1] * y) * y;'],
  ['join_left_out_of_y', 'the join\'s pressure left out of y', Fl, 'let y = ln(1.0 + x / P0);',
    'let y = ln(1.0 + p / P0);'],
  ['volume_left_out', 'C2 y² without the volume at the join', Fl, 'v * sum(&self.over.c[i])', 'sum(&self.over.c[i])'],
  ['push_without_P0', 'the integral of v dp without its P0', Fl, 'q.g - P0 * (e.a[0]', 'q.g - (e.a[0]'],
  ['wrong_side_of_a_tie', 'an ice\'s entropy from the wrong side of its tie', Fl, '[-t * side, side]',
    '[t * side, side]'],
  ['ices_exchanged', 'two ices exchanged', Pr, '[rows("vi"), rows("vii")]', '[rows("vii"), rows("vi")]'],
  ['corners_exchanged', 'a triangle\'s corners exchanged', Fl, 'find(j, y)[0], find(j, z)[0], -1]',
    'find(j, z)[0], find(j, y)[0], -1]'],
  ['event_no_row', 'one meeting of three phases not made a row', Fl, 'events.iter().map(|e| e.t)).collect();',
    'events.iter().skip(1).map(|e| e.t)).collect();'],
  ['warmth_turned', 'an ice\'s warmth with its sign turned', Fl, 'let (d, x) = (t - self.t,',
    'let (d, x) = (self.t - t,'],
  ['seven_as_six', 'ice VII written as ice VI', Fl, 'Phase::Vii => 5,', 'Phase::Vii => 4,'],
  ['no_row_for_a_middle', 'no row laid for a middle over its bar', Fl, 'const ROUNDS: usize = 3;',
    'const ROUNDS: usize = 0;'],
  ['table_ends_early', 'a line\'s table that ends before the third phase joins it', Pr, 'beside.chain(meet)',
    'beside.chain(meet.take(0))'],
];

// the water that --water names, or this tree's own with its three files laid side by side
function water() {
  const i = args.indexOf('--water'), named = args[i + 1];
  if (i < 0) return null;
  if (named && !named.startsWith('--')) return resolve(named);
  const dir = join(tmp, 'tree');
  mkdirSync(dir);
  copyFileSync(join(SITE, 'sheet6b.bin'), join(dir, 'sheet6b.bin'));
  for (const f of ['sheet6b.json', 'pressed.json']) copyFileSync(join(PRESENT, f), join(dir, f));
  return dir;
}

const trial = after('--trial'), dir = water(), plantAt = args.indexOf('--plants'), log = console.log;
if (trial) {
  for (const [k, of] of Object.entries(WATERS)) {
    mkdirSync(join(trial, k), { recursive: true });
    writeFileSync(join(trial, k, 'pressed.json'), `${JSON.stringify(of(), null, 1)}\n`);
  }
  log(`${Object.keys(WATERS).length} waters in ${trial}`);
  process.exit(0);
}
if (plantAt >= 0) {
  const asked = args.slice(plantAt + 1), other = asked.filter((x) => !PLANTS.some((p) => p[0] === x));
  if (other.length) { log(`no planted fault is named ${other.join(' or ')}`); process.exit(1); }
  if (dir) WATERS.given = () => json(join(dir, 'pressed.json'));
  // a fault is caught where the reds are not exactly the declared ones, and none is declared on the known water. It
  // is told with the tests that are red and with the first red of another test than P7, or with P7's own line
  const run = (bin) => {
    const said = [], red = gate(bin, (s) => said.push(s), [dir ? 'given' : 'known']), its = reds(red);
    const line = said.find((s) => s.startsWith('P7 red')), held = `${its}` === 'P7' && /^P7 red, as /.test(line);
    const first = red.find((x) => !x.includes(': P7 ')) ?? line ?? red[0] ?? 'no declared miss is left';
    return { as: dir ? held : !red.length, told: `${its.join(' ')}: ${first}` };
  };
  const none = run(compile('none'));
  log(`no fault: ${!none.as ? `RED ${none.told}` : dir ? 'red as declared' : 'green'}`);
  if (!none.as) process.exit(1);
  let missed = 0;
  for (const [name, words, file, ...edits] of PLANTS.filter((p) => !asked.length || asked.includes(p[0]))) {
    let left = edits.length / 2, is = null;
    const plant = (f, s) => {
      for (let k = 0; f === file && k < edits.length; k += 2) {
        if (s.split(edits[k]).length === 2) { s = s.replace(edits[k], () => edits[k + 1]); left--; }
      }
      return s;
    };
    try { const bin = compile(name, plant); if (!left) is = run(bin); } catch (e) { log(e.message); }
    if (!is || is.as) missed++;
    log(`${name} (${words}): ${!is ? 'NO EDIT' : is.as ? 'NOT CAUGHT' : `caught by ${is.told}`}`);
  }
  log(missed ? `${missed} planted faults are not caught` : `every planted fault is caught, ${seconds()}`);
  process.exit(missed ? 1 : 0);
}
const red = dir ? sheet('given', dir, log) : gate(after('--bin') ?? compile('builder'), log);
red.forEach((x) => log(`RED ${x}`));
log(`P1 to P7 in ${seconds()}`);
log(`S6b sheet gate: ${green(red)}/${Object.keys(TESTS).length}`);
process.exit(red.length ? 1 : 0);
