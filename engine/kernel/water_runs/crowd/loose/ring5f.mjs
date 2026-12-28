// A copy of ring5i.mjs that counts the waters loose of a liquid slab and, with --clean, lays them back at the start.
// The law's module is named by LAW, a whole path.
// ring5i.mjs: S5i, the ring of copies on a law's own pass (briefs/RING.md, B10).
//
//   node ring5i.mjs NAME --copies 8 --kelvin 240 --ps 30 --side 22.0 [--rise 1.05] [--law 7|q --map FILE]
//                        [--liquid] [--count 600] [--seed 1] [--gamma 2] [--inner 8] [--out DIR]
//   node ring5i.mjs NAME --classical --heard FILE --kelvin 240 --ps 30 --side 22.0 [--law 7|q --map FILE] [--liquid]
//   node ring5i.mjs read [--out DIR]   every ring of the rows beside its classical walk, and read whole
//   node ring5i.mjs ice8 --demo        eight copies of 480 molecules of law 7's ice, 0.2 ps, a row on the screen
//
// P copies of one column walk as a ring. kernel_s5i.wasm holds the copies, the springs, the mover, the bath and the
// readings. Each copy's forces come from a pass of an instance of the law's module at that copy's places, and no
// law's module changes. Law 7 is kernel_s5s.wasm's own. Law q is the published water TIP4PQ/2005, the control: its
// maps are read from --map and laid in law 6's seat.
//
// A walk begins from the classical rest that the kernel's own walk makes at this side and temperature. --rise k
// lays every molecule's height off the slab's middle times k: 1 is the classical rest, the dense side of a ring,
// and 1.05 is a slab 5% lighter. The push on the sides is read each 0.125 ps by two more instances at the side times
// 1 + 0.002 and 1 - 0.002, with every copy of a molecule moved by the oxygens' mean place.
//
// --classical walks one copy on from the same rest by the law's own steps of 5 fs in the law's own bath, every look
// whole, and reads it the same way. The count hears it: --heard names a module of the law with the count past it,
// `bash build_s5n.sh build/count5s.wasm "" s5s`. Each 5 ps the heard shares of the heat are weighed by the whole
// count and by the springs' own sum for 4 and for 8 copies, at each frequency as the walk's step shows it put right,
// w = (2/t) sin(W t/2).
//
// A row a ps goes to NAME.txt and the last row of all to rows.jsonl, in --out (s5i_runs/ beside this file): the
// density, the potential, the kinetic energy by the middle and by the springs, the push, each ps of the walk, with
// the seed and the modules' hashes. gate5i.mjs reads the rows of the published ice (I3).
import { readFileSync, appendFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { looseOf, laidBack } from './loose5f.mjs';
import * as G from './grow5s.mjs';
import * as U from './grow5u.mjs';
import * as L from './law5l.mjs';
import { readMaps } from './scripts5u.mjs';
import { R5, F5 } from './scripts5s.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
// S5's molecule type, row 0: the masses of O and H, the arm, the hydrogens' distance, as the step reads them
const TYPE5 = 0x1E8F900, TYPE = { mO: 32, mH: 40, OH: 80, HH: 112 };
export const SPREAD = 0.002, STEP = 0.005, READ = 10, PUSH = 25;
const sha = (file) => createHash('sha256').update(readFileSync(file)).digest('hex');
const mean = (v) => v.reduce((a, x) => a + x, 0.0) / v.length;
// a mean and its error by five blocks
export function blocks(v) {
  const g = Math.max(1, Math.floor(v.length / 5)), z = [];
  for (let i = 0; i + g <= v.length; i += g) z.push(mean(v.slice(i, i + g)));
  const av = mean(z);
  return [av, Math.sqrt(z.reduce((a, x) => a + ((x - av) ** 2), 0.0) / Math.max(1, z.length * (z.length - 1)))];
}

// The ring module on its own: its exports and views of its memory.
export function ringOf(file = join(HERE, 'kernel_s5i.wasm')) {
  const X = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(file)), {}).exports;
  return { X, f64: (at, count) => new Float64Array(X.memory.buffer, at, count) };
}
// The law's numbers of an instance, for i_law: the molecule as the step reads it and the law's units.
export function lawOf(m) {
  const f = (o) => m.d.getFloat64(TYPE5 + o, true), { E, L: len } = L.bankRecord(m.d, m.X.l_now());
  return [f(TYPE.mO), f(TYPE.mH), f(TYPE.OH), f(TYPE.HH), E, len];
}
// A law's instances: make() gives a fresh one with the law laid, and Q holds its column, bath and pass.
export function lawsOf(law, mapFile, wasm = join(HERE, 'kernel_s5s.wasm')) {
  const mod = new WebAssembly.Module(readFileSync(wasm)), map = law === 'q' ? readMaps(mapFile) : null;
  return { make: () => (law === 'q' ? U.start(mod, 6, 0, map) : G.start(mod, 7)), Q: law === 'q' ? U : G, wasm };
}
// A pass of instance m at the places r: the forces go to f, and the potential of the column, kJ/mol, comes back.
export function look(Q, m, r, f) {
  const n9 = r.length;
  new Float64Array(m.u8.buffer, R5, n9).set(r);
  Q.passAt(m);
  if (f) f.set(new Float64Array(m.u8.buffer, F5, n9));
  return m.X.m_e_pot();
}

// ---- the whole from P copies (briefs/RING.md, choice 7) -----------------------------------------------------------
// P copies hold a share of what all copies hold: the count's part for P copies over the count's whole, on the
// classical walk's own spectrum. A ring's move from the classical walk, over its share, is the whole move.
export const whole = (classical, ring, share) => classical + ((ring - classical) / share);
// the same on pairs [mean, error], the share's error with them
export const wholeOf = ([c, dc], [r, dr], [h, dh]) => [whole(c, r, h),
  Math.hypot(dr / h, dc * ((1 / h) - 1), ((r - c) * dh) / (h * h))];

// ---- the rows of the published ice (briefs/RING.md, I3) -----------------------------------------------------------
// Four walks of eight copies at 240 K: two sides, each begun from the classical rest and 5% lighter. A mean is over
// the last two thirds of a walk, a value a ps, and an error is by five blocks. `ice` gives each side's density, push
// and energies, the density where nothing pushes by the straight line through the two sides, and what misses. A
// walk is level and two beginnings agree within LEVEL joint errors: an error by five blocks is itself loose, and
// twelve such readings at 2 errors miss once by chance. The foretold numbers are held at 2 joint errors.
export const LEVEL = 3;
export const FORETOLD = { rho: [0.9268, 0.0010], push: { 22: [60.0, 8.0], 22.3: [-78.0, 8.0] } };
export const WALKS = { 22: ['q8_220_dense', 'q8_220_light'], 22.3: ['q8_223_dense', 'q8_223_light'] };
export const kept = (v) => v.slice(Math.floor(v.length / 3));
// where nothing pushes, by the straight line through two sides' densities and pushes, each [mean, error]
export function rest([ra, ea], [pa, da], [rb, eb], [pb, db]) {
  const slope = (rb - ra) / (pb - pa), span = pb - pa;
  return [ra - (pa * slope), Math.hypot((pb / span) * ea, (pa / span) * eb, ((slope * pb) / span) * da,
    ((pa * slope) / span) * db)];
}
export function ice(rows, ringHash, walks = WALKS, foretold = FORETOLD) {
  const out = { fails: [], sides: {} }, miss = (ok, msg) => { if (!ok) out.fails.push(msg); return ok; };
  const pm = ([x, dx], k = 4) => `${x.toFixed(k)} ± ${dx.toFixed(k)}`;
  for (const [side, names] of Object.entries(walks)) {
    const two = names.map((name) => {
      const r = rows.filter((q) => q.name === name).at(-1);
      if (!miss(Boolean(r), `the walk ${name} is absent`)) return null;
      miss(r.P === 8 && r.T === 240 && r.dt === STEP && r.law === 'q' && r.count === 600 && r.side === Number(side),
        `${name} is another walk: ${r.P} copies, ${r.T} K, side ${r.side}`);
      miss(r.ring === ringHash, `${name} was walked by another ring module`);
      miss(r.ps >= 15, `${name} is ${r.ps} ps long, under 15`);
      const v = { name, U: blocks(kept(r.series.U)), K: blocks(kept(r.series.K)) };
      for (const k of ['rho', 'push']) {
        const last = kept(r.series[k]), half = last.length >> 1;
        const a = blocks(last.slice(0, half)), b = blocks(last.slice(half));
        v[k] = blocks(last);
        miss(Math.abs(a[0] - b[0]) <= LEVEL * Math.hypot(a[1], b[1]),
          `${name}: ${k} is not level over its last two thirds, ${pm(a)} then ${pm(b)}`);
      }
      return v;
    });
    if (two.includes(null)) continue;
    const s = { walks: two };
    for (const k of ['rho', 'push', 'U', 'K']) {
      const [a, b] = two.map((w) => w[k]);
      if (k === 'rho' || k === 'push') {
        miss(Math.abs(a[0] - b[0]) <= LEVEL * Math.hypot(a[1], b[1]),
          `at ${side} A the two beginnings part in ${k}: ${pm(a)} from the rest and ${pm(b)} from the light side`);
      }
      s[k] = [(a[0] + b[0]) / 2, Math.hypot(a[1], b[1]) / 2];
    }
    const [p, dp] = foretold.push[side];
    miss(Math.abs(s.push[0] - p) <= 2 * Math.hypot(s.push[1], dp),
      `at ${side} A the push is ${pm(s.push, 1)} MPa against the foretold ${p} ± ${dp}`);
    out.sides[side] = s;
  }
  const [A, B] = Object.keys(walks).map((k) => out.sides[k]);
  if (A && B) {
    out.rest = rest(A.rho, A.push, B.rho, B.push);
    miss(Math.abs(out.rest[0] - foretold.rho[0]) <= 2 * Math.hypot(out.rest[1], foretold.rho[1]),
      `where nothing pushes the ice stands at ${pm(out.rest)} g/cm3 against the foretold ${pm(foretold.rho)}`);
  }
  return out;
}

// ---- the walks ----------------------------------------------------------------------------------------------------
const KB = 0.0083144626, LIGHT = 0.0299792458, MASS = 18.015 * 1.66053907, MPA = 1660.53906717;
export const SPAN = 5.0, COPIES = [4, 8];                                   // ps of a part heard; the P's weighed
const cpu = () => process.cpuUsage().user / 1e6;
const KEYS = ['rho', 'U', 'K', 'Ks', 'push', 'T', 'wH'], lists = () => Object.fromEntries(KEYS.map((k) => [k, []]));
// The classical rest of a column at its place, by the kernel's own walk, and its heights times `rise`.
function rested({ make, Q }, { liquid, T, nz, side, up, rise }) {
  const first = make();
  Q.column(first, nz, side, up);
  if (liquid) { Q.bathed(first, 500.0, 4.0, G.HOT); Q.bathed(first, Math.max(T, 300.0), 1.0, G.HOT); }
  Q.bathed(first, T, liquid ? 1.0 : 2.0, G.HOT);
  const places = () => new Float64Array(first.u8.buffer, R5, 9 * first.X.m_n());
  const count = () => looseOf(places(), first.X.m_n(), side).loose.length, back = [liquid ? count() : 0];
  if (liquid && process.argv.includes('--clean')) for (let k = 0; k < 8 && back.at(-1); k++) {
    laidBack(places(), first.X.m_n(), side); Q.bathed(first, T, 0.5, G.HOT); back.push(count());
  }
  const n = first.X.m_n(), rest = Float64Array.from(new Float64Array(first.u8.buffer, R5, 9 * n));
  const middle = mean(Array.from({ length: n }, (_, i) => rest[(9 * i) + 2]));
  for (let i = 0; i < n; i++) {
    const dz = (rise - 1.0) * (rest[(9 * i) + 2] - middle);
    for (let k = 0; k < 3; k++) rest[(9 * i) + (3 * k) + 2] += dz;
  }
  return { first, n, rest, back };
}
// A walk's lines: a head, a line a ps, and the row.
function told(o, headLine) {
  const text = join(o.out, `${o.name}.txt`), t0 = cpu();
  const say = (line) => (o.demo ? console.log(line) : appendFileSync(text, `${line}\n`));
  if (!o.demo) { mkdirSync(o.out, { recursive: true }); writeFileSync(text, ''); }
  say(headLine);
  return { say, t0, end: (row) => {
    if (o.demo) {
      const [rho, U, K] = [row.rho, row.U, row.K].map((v) => v[0]);
      console.log(`density ${rho.toFixed(4)} g/cm3, U ${U.toFixed(3)}, K ${K.toFixed(3)} kJ/mol`);
    } else {
      say(`${JSON.stringify(row)}\nended`);
      appendFileSync(join(o.out, 'rows.jsonl'), `${JSON.stringify(row)}\n`);
    }
  } };
}
const lineOf = (b, series, t0, more = '') => {
  const last = (k, d) => series[k][b - 1].toFixed(d);
  return `${String(b).padStart(4)} ps  ${last('rho', 4)} g/cm3  U ${last('U', 3)}  K ${last('K', 3)}${more} kJ/mol  `
    + `speeds ${last('T', 1)} K  push ${last('push', 1)} MPa  ${(cpu() - t0).toFixed(0)} s`;
};
const rowOf = (o, n, beats, series, more) => ({
  name: o.name, law: o.law, P: o.P, T: o.T, side: o.side, rise: o.rise, liquid: o.liquid, count: n, ps: beats,
  dt: STEP, rho: blocks(kept(series.rho)), U: blocks(kept(series.U)), K: blocks(kept(series.K)),
  push: blocks(kept(series.push)), speeds: mean(kept(series.T)), series, ...more,
  map: o.law === 'q' ? sha(o.map) : null, cpu: cpu(),
});

// The ring's walk.
function ringWalk(o) {
  const { P, T, side, up, nz, liquid, demo } = o, laws = lawsOf(o.law, o.map, process.env.LAW || undefined), { make, Q } = laws;
  const ring = ringOf(), I = ring.X, { first, n, rest, back } = rested(laws, o), n9 = 9 * n;
  if (I.i_law(...lawOf(first)) !== 0) throw new Error(`i_law refuses, code ${I.i_why()}`);
  if (I.i_open(P, n, T, STEP, o.inner, o.gamma, o.seed) !== 0) {
    throw new Error(`i_open refuses, code ${I.i_why()}: a ring has at least three copies`);
  }
  I.i_hold(1);
  const copies = [first, ...Array.from({ length: P - 1 }, () => Q.column(make(), nz, side, up))];
  const wide = [1, -1].map((s) => Q.column(make(), nz, side * (1 + (s * SPREAD)), up));
  const R = copies.map((_, s) => ring.f64(I.i_r(s), n9)), F = copies.map((_, s) => ring.f64(I.i_f(s), n9));
  const E = ring.f64(I.i_e(), P), W = ring.f64(I.i_w(), n9);
  R.forEach((r) => r.set(rest));
  const pass = () => copies.forEach((m, s) => { E[s] = look(Q, m, R[s], F[s]); });
  const dense = () => mean(R.map((r) => (liquid ? G.middle({ side, r }) : G.crystal({ side, r }, nz))));
  const push = (rho) => {
    const e = wide.map((m, w) => mean(copies.map((_, s) => {
      I.i_spread(s, (w === 0 ? 1 : -1) * SPREAD);
      return look(Q, m, W, null) / n;
    })));
    return I.i_push(e[0], e[1], SPREAD, rho);
  };
  const { say, t0, end } = told(o, `${o.name}: ${n} molecules, law ${o.law}, ${P} copies at ${T} K, ${1000 * STEP} `
    + `fs, ${o.inner} inner steps, bath ${o.gamma} a ps, side ${side} A, heights times ${o.rise}, seed ${o.seed}, `
    + `hbar ${I.i_const(0)} kJ/mol ps, loose at the start ${back.join(' ')}`);
  pass();
  const per = Math.round(1 / STEP), series = lists();
  const beats = demo ? 1 : Math.max(1, Math.round(o.ps)), steps = demo ? Math.round(o.ps / STEP) : per;
  for (let b = 1; b <= beats; b++) {
    const got = lists();
    for (let q = 1; q <= steps; q++) {
      I.i_move(); pass();
      if (q % READ === 0) {
        got.rho.push(dense()); got.U.push(I.i_read(0)); got.K.push(I.i_read(1)); got.Ks.push(I.i_read(3));
        got.T.push(I.i_read(8)); got.wH.push(Math.sqrt(I.i_read(7)));
      }
      if (q % PUSH === 0) got.push.push(push(got.rho[got.rho.length - 1]));
    }
    for (const k of KEYS) series[k].push(mean(got[k]));
    say(lineOf(b, series, t0, ` (springs ${series.Ks[b - 1].toFixed(3)})`)
      + `  the H's spread ${series.wH[b - 1].toFixed(4)} A  loose ${liquid ? looseOf(R[0], n, side).loose.length : 0}`);
  }
  if (!Number.isFinite(I.i_read(0))) throw new Error('the walk left its bounds');
  end(rowOf(o, n, beats, series, {
    inner: o.inner, gamma: o.gamma, seed: o.seed, Ks: blocks(kept(series.Ks)), wH: mean(kept(series.wH)),
    hbar: I.i_const(0), cs: I.i_const(3), cc: I.i_const(4), cp: I.i_const(13),
    digest: `0x${BigInt.asUintN(64, I.i_digest()).toString(16).padStart(16, '0')}`,
    ring: sha(join(HERE, 'kernel_s5i.wasm')), module: sha(laws.wasm),
  }));
}

// The count's sums of the part heard last, over kT: the whole, the whole at the frequencies as heard, and the part
// for each P of COPIES; kind 0 the free energy and 1 the energy. `own` is the count's own sum of its four motions.
function weighed(X, I, hbar, kT) {
  const own = [0, 1].map((k) => [0, 1, 2, 3].reduce((s, m) => s + X.u_read(k, m), 0));
  const out = { all: [0, 0], raw: [0, 0], own };
  for (const P of COPIES) out[P] = [0, 0];
  for (let j = 1; j < 1024; j++) {
    const heardAt = 2 * Math.PI * LIGHT * X.u_wave(j), put = (2 / STEP) * Math.sin(0.5 * heardAt * STEP);
    const x = (hbar * put) / kT, x0 = (hbar * heardAt) / kT, share = X.u_power(j, 4);
    for (const kind of [0, 1]) {
      out.all[kind] += share * I.i_all(x, kind); out.raw[kind] += share * I.i_all(x0, kind);
      for (const P of COPIES) out[P][kind] += share * I.i_part(x, P, kind);
    }
  }
  return out;
}
// The classical walk at the same place, heard by the count.
function classicalWalk(o) {
  const { T, side, up, nz, liquid } = o, laws = lawsOf(o.law, o.map, o.heard), { make, Q } = laws;
  const I = ringOf().X, { first, n, rest } = rested(laws, { ...o, rise: 1 }), n9 = 9 * n, { X } = first;
  if (!X.u_start) throw new Error('--heard names no module with the count: bash build_s5n.sh FILE "" s5s');
  if (I.i_law(...lawOf(first)) !== 0) throw new Error(`i_law refuses, code ${I.i_why()}`);
  const hbar = I.i_const(0), kT = KB * T, r = new Float64Array(first.u8.buffer, R5, n9), W = new Float64Array(n9);
  const wide = [1, -1].map((s) => Q.column(make(), nz, side * (1 + (s * SPREAD)), up));
  const dense = () => (liquid ? G.middle({ side, r }) : G.crystal({ side, r }, nz));
  const push = (rho) => {
    const e = wide.map((m, w) => {
      const k = (w === 0 ? 1 : -1) * SPREAD;
      // every site of a molecule moves in x and y by k times its oxygen's place
      for (let i = 0; i < n9; i += 9) {
        for (let a = 0; a < 9; a++) W[i + a] = r[i + a] + (a % 3 < 2 ? k * r[i + (a % 3)] : 0);
      }
      return look(Q, m, W, null) / n;
    });
    return ((((2 * kT) - ((e[0] - e[1]) / (2 * SPREAD))) / ((2 * MASS) / rho))) * MPA;
  };
  const named = () => {
    const z = Array.from({ length: n }, (_, i) => r[9 * i + 2]).sort((a, b) => a - b);
    const cut = (part) => { const k = Math.round(part * n); return 0.5 * (z[k - 1] + z[k]); };
    const got = X.u_start(1, cut(0.2), cut(0.8));
    if (got < 0) throw new Error(`u_start refuses, code ${X.u_why()}`);
    return got;
  };
  const { say, t0, end } = told(o, `${o.name}: ${n} molecules, law ${o.law}, the classical walk at ${T} K, `
    + `${1000 * STEP} fs, every look whole, the law's bath, side ${side} A, hbar ${hbar} kJ/mol ps`);
  Q.clocked(first, { tau: STEP, m: 1, j: 1 }); X.m_set_bath(1, T, G.TAU); X.k_hold(1);
  const per = Math.round(1 / STEP), span = Math.round(SPAN / STEP), series = lists(), parts = [];
  const beats = Math.max(1, Math.round(o.ps));
  let since = 0, heat = 0.0, names = named();
  for (let b = 1; b <= beats; b++) {
    const got = lists();
    for (let q = 1; q <= per; q++) {
      if (X.k_steps(1) !== 0) throw new Error(`k_steps refuses at ps ${b}`);
      if (X.u_take() !== 0) throw new Error(`u_take refuses, code ${X.u_why()}`);
      heat += X.m_temp();
      if (++since === span) {
        const t = heat / span;
        if (X.u_count(t) !== 0) throw new Error(`u_count refuses, code ${X.u_why()}`);
        parts.push({ ps: b, t, names, ...weighed(X, I, hbar, KB * t) });
        since = 0; heat = 0.0; names = named();
      }
      if (q % READ === 0) {
        const t = X.m_temp();
        got.rho.push(dense()); got.U.push(X.m_e_pot() / n); got.K.push(3 * KB * t); got.Ks.push(0); got.T.push(t);
        got.wH.push(0);
      }
      if (q % PUSH === 0) got.push.push(push(got.rho[got.rho.length - 1]));
    }
    for (const k of KEYS) series[k].push(mean(got[k]));
    const p = parts.at(-1), kj = (x) => (x * kT).toFixed(3);
    const held = (P) => `${P} copies ${(p[P][0] / p.all[0]).toFixed(3)} and ${(p[P][1] / p.all[1]).toFixed(3)}`;
    say(lineOf(b, series, t0) + (p && p.ps === b ? `  heard: ${p.names} molecules, the count adds ${kj(p.all[0])} `
      + `kJ/mol to the free energy and ${kj(p.all[1])} to the energy, of it ${COPIES.map(held).join(', ')}; as heard `
      + `${kj(p.raw[0])}, the count's own ${kj(p.own[0])}` : ''));
  }
  const late = parts.filter((p) => p.ps > beats / 3), of = (f) => blocksOrOne(late.map(f));
  const heardRow = { parts, span: SPAN, a: of((p) => p.all[0] * kT), e: of((p) => p.all[1] * kT) };
  for (const P of COPIES) {
    heardRow[`a${P}`] = of((p) => p[P][0] * kT); heardRow[`e${P}`] = of((p) => p[P][1] * kT);
    heardRow[`lack${P}`] = [0, 1].map((k) => of((p) => (p.all[k] - p[P][k]) * kT));
  }
  const more = { classical: true, heard: heardRow, hbar, module: sha(laws.wasm) };
  end(rowOf({ ...o, P: 1, rise: 1 }, n, beats, series, more));
}
// a mean and its error over a few parts
function blocksOrOne(v) {
  if (!v.length) return [NaN, NaN];
  const m = mean(v);
  return [m, v.length < 2 ? NaN : Math.sqrt(v.reduce((s, x) => s + ((x - m) ** 2), 0) / (v.length * (v.length - 1)))];
}

// ---- every ring beside its classical walk (briefs/RING.md, choice 7) ----------------------------------------------
// The rows are grouped by law, temperature, P and ice or liquid. At each side the ring's walks are pooled and the
// classical walk of that place stands beside them. The copies' share is the count's energy for P copies over the
// count's whole: a spring's push is its energy times how its frequency moves with the volume, so the share carries
// the density and the push too where the frequencies move alike. `sharePush` is the check of that where two sides
// stand: the same ratio of the free energy's move from one side to the other. `rest` is where nothing pushes.
const pm = ([x, dx], k = 4) => `${x.toFixed(k)} ± ${Number.isFinite(dx) ? dx.toFixed(k) : 'none'}`;
const less = ([a, da], [b, db]) => [a - b, Math.hypot(da, db)];
const shareOf = ([lack, dl], [all, da]) => [1 - (lack / all), Math.hypot(dl / all, (lack * da) / (all * all))];
export function beside(rows) {
  const last = new Map();
  for (const r of rows) last.set(r.name, r);
  const every = [...last.values()], rings = every.filter((r) => !r.classical);
  const key = (r) => `${r.law} ${r.T} ${r.P} ${r.liquid ? 'liquid' : 'ice'}`;
  return [...new Set(rings.map(key))].map((k) => {
    const group = rings.filter((r) => key(r) === k), { law, T, P, liquid } = group[0], kT = KB * T;
    const sides = [...new Set(group.map((r) => r.side))].sort((a, b) => a - b).map((side) => {
      const walks = group.filter((r) => r.side === side);
      const pool = (f) => [mean(walks.map((r) => f(r)[0])), Math.hypot(...walks.map((r) => f(r)[1])) / walks.length];
      const s = { side, walks: walks.map((r) => r.name), rho: pool((r) => r.rho), push: pool((r) => r.push),
        U: pool((r) => r.U), E: pool((r) => [r.U[0] + r.K[0], Math.hypot(r.U[1], r.K[1])]) };
      const c = every.find((q) => q.classical && key({ ...q, P }) === k && q.side === side);
      if (!c || !c.heard[`lack${P}`]) return s;
      s.classical = { name: c.name, rho: c.rho, push: c.push, E: [c.U[0] + (3 * kT), c.U[1]], a: c.heard.a,
        e: c.heard.e, lack: c.heard[`lack${P}`] };
      s.share = shareOf(s.classical.lack[1], c.heard.e);
      s.wholeE = wholeOf(s.classical.E, s.E, s.share);
      s.wholeU = wholeOf(c.U, s.U, s.share);            // a spring's potential is half its energy: the same share
      s.wholeRho = wholeOf(c.rho, s.rho, s.share);
      s.wholePush = wholeOf(c.push, s.push, s.share);
      return s;
    });
    const g = { law, T, P, liquid, sides }, [A, B] = sides;
    if (sides.length === 2 && !liquid) {
      g.rest = rest(A.rho, A.push, B.rho, B.push);
      if (A.classical && B.classical) {
        const [ca, cb] = [A.classical, B.classical];
        g.classicalRest = rest(ca.rho, ca.push, cb.rho, cb.push);
        g.share = [(A.share[0] + B.share[0]) / 2, Math.hypot(A.share[1], B.share[1]) / 2];
        g.sharePush = shareOf(less(cb.lack[0], ca.lack[0]), less(cb.a, ca.a));
        g.wholeRest = wholeOf(g.classicalRest, g.rest, g.share);
        // the same by the other order: each side read whole, and the line through the two after
        g.wholeSides = rest(A.wholeRho, A.wholePush, B.wholeRho, B.wholePush);
      }
    }
    return g;
  });
}
function readAll(out) {
  const lines = readFileSync(join(out, 'rows.jsonl'), 'utf8').trim().split('\n').filter(Boolean);
  const rows = lines.map((l) => JSON.parse(l));
  for (const g of beside(rows)) {
    console.log(`law ${g.law}, ${g.liquid ? 'the liquid' : 'ice'} at ${g.T} K, ${g.P} copies`);
    for (const s of g.sides) {
      console.log(`  ${g.liquid ? 'the slab' : `side ${s.side} A`} (${s.walks.join(', ')}): ${pm(s.rho)} g/cm3, push `
        + `${pm(s.push, 1)} MPa, energy ${pm(s.E, 3)} kJ/mol`);
      if (!s.classical) { console.log('    no classical walk stands beside it'); continue; }
      const c = s.classical;
      console.log(`    classical (${c.name}): ${pm(c.rho)} g/cm3, push ${pm(c.push, 1)} MPa, energy ${pm(c.E, 3)} `
        + 'kJ/mol');
      console.log(`    the copies hold ${pm(s.share, 3)} of the count's energy, ${pm(c.e, 3)} kJ/mol; read whole: `
        + `energy ${pm(s.wholeE, 3)} kJ/mol, ${pm(less(s.wholeE, c.E), 3)} over the classical walk; density `
        + `${pm(s.wholeRho)} g/cm3, ${(100 * ((s.wholeRho[0] / c.rho[0]) - 1)).toFixed(2)}% from the classical walk; `
        + `push ${pm(s.wholePush, 1)} MPa; potential ${pm(s.wholeU, 3)} kJ/mol, as walked ${pm(s.U, 3)}`);
    }
    if (g.rest) console.log(`  where nothing pushes: ${pm(g.rest)} g/cm3`);
    if (g.wholeRest) {
      const move = (100 * ((g.wholeRest[0] / g.classicalRest[0]) - 1)).toFixed(2);
      console.log(`  classical, where nothing pushes: ${pm(g.classicalRest)} g/cm3; read whole ${pm(g.wholeRest)} `
        + `g/cm3, ${move}% from the classical; the check of the share by the free energy's move from side to side: `
        + `${pm(g.sharePush, 3)} against ${pm(g.share, 3)}; with each side read whole first `
        + `${pm(g.wholeSides)} g/cm3`);
    }
  }
}

async function main() {
  const a = process.argv.slice(2), flag = (n, o) => (a.includes(n) ? a[a.indexOf(n) + 1] : o);
  const num = (n, o) => Number(flag(n, o)), demo = a.includes('--demo'), liquid = a.includes('--liquid');
  const out = flag('--out', join(HERE, 's5i_runs'));
  if (a[0] === 'read') { readAll(out); return; }
  const count = num('--count', demo ? 480 : 600), sideOf = Number(flag('--side', 22.0));
  const [side, up] = liquid ? G.MELT : [sideOf, G.rise(sideOf)];
  const o = {
    name: a[0], P: num('--copies', 8), T: num('--kelvin', 240), ps: num('--ps', demo ? 0.2 : 30), demo, liquid, out,
    law: flag('--law', '7'), map: flag('--map', ''), rise: num('--rise', 1), seed: num('--seed', 1),
    gamma: num('--gamma', 2), inner: num('--inner', 8), nz: Math.round(count / 120), side, up,
    heard: flag('--heard', join(HERE, 'build', 'count5s.wasm')),
  };
  if (!o.name || o.name.startsWith('--')) {
    throw new Error('usage: node ring5i.mjs NAME --copies P --kelvin T --ps PS --side A');
  }
  if (a.includes('--classical')) classicalWalk(o); else ringWalk(o);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
