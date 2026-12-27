// ring5i.mjs: S5i, the ring of copies on a law's own pass (briefs/RING.md, B10).
//
//   node ring5i.mjs NAME --copies 8 --kelvin 240 --ps 30 --side 22.0 [--rise 1.05] [--law 7|q --map FILE]
//                        [--liquid] [--count 600] [--seed 1] [--gamma 2] [--inner 8] [--out DIR]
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
// A row a ps goes to NAME.txt and the last row of all to rows.jsonl, in --out (s5i_runs/ beside this file): the
// density, the potential, the kinetic energy by the middle and by the springs, the push, each ps of the walk, with
// the seed and the modules' hashes. gate5i.mjs reads the rows of the published ice (I3).
import { readFileSync, appendFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

// ---- the rows of the published ice (briefs/RING.md, I3) -----------------------------------------------------------
// Four walks of eight copies at 240 K: two sides, each begun from the classical rest and 5% lighter. A mean is over
// the last two thirds of a walk, a value a ps, and an error is by five blocks. `ice` gives each side's density, push
// and energies, the density where nothing pushes by the straight line through the two sides, and what misses.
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
        miss(Math.abs(a[0] - b[0]) <= 2 * Math.hypot(a[1], b[1]),
          `${name}: ${k} is not level over its last two thirds, ${pm(a)} then ${pm(b)}`);
      }
      return v;
    });
    if (two.includes(null)) continue;
    const s = { walks: two };
    for (const k of ['rho', 'push', 'U', 'K']) {
      const [a, b] = two.map((w) => w[k]);
      if (k === 'rho' || k === 'push') {
        miss(Math.abs(a[0] - b[0]) <= 2 * Math.hypot(a[1], b[1]),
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

async function main() {
  const a = process.argv.slice(2), flag = (n, o) => (a.includes(n) ? a[a.indexOf(n) + 1] : o);
  const num = (n, o) => Number(flag(n, o)), demo = a.includes('--demo'), liquid = a.includes('--liquid');
  const name = a[0], P = num('--copies', 8), T = num('--kelvin', 240), ps = num('--ps', demo ? 0.2 : 30);
  const law = flag('--law', '7'), rise = num('--rise', 1), seed = num('--seed', 1);
  const gamma = num('--gamma', 2), inner = num('--inner', 8), count = num('--count', demo ? 480 : 600);
  const out = flag('--out', join(HERE, 's5i_runs')), nz = Math.round(count / 120);
  const [side, up] = liquid ? G.MELT : [Number(flag('--side', 22.0)), G.rise(Number(flag('--side', 22.0)))];
  if (!name) throw new Error('usage: node ring5i.mjs NAME --copies P --kelvin T --ps PS --side A');
  const { make, Q, wasm } = lawsOf(law, flag('--map', '')), ring = ringOf(), I = ring.X;
  // the classical rest, by the kernel's own walk
  const first = make();
  Q.column(first, nz, side, up);
  if (liquid) { Q.bathed(first, 500.0, 4.0, G.HOT); Q.bathed(first, Math.max(T, 300.0), 1.0, G.HOT); }
  Q.bathed(first, T, liquid ? 1.0 : 2.0, G.HOT);
  const n = first.X.m_n(), n9 = 9 * n, rest = Float64Array.from(new Float64Array(first.u8.buffer, R5, n9));
  const middle = mean(Array.from({ length: n }, (_, i) => rest[(9 * i) + 2]));
  for (let i = 0; i < n; i++) {
    const dz = (rise - 1.0) * (rest[(9 * i) + 2] - middle);
    for (let k = 0; k < 3; k++) rest[(9 * i) + (3 * k) + 2] += dz;
  }
  // the ring
  const numbers = lawOf(first);
  if (I.i_law(...numbers) !== 0) throw new Error(`i_law refuses, code ${I.i_why()}`);
  if (I.i_open(P, n, T, STEP, inner, gamma, seed) !== 0) {
    throw new Error(`i_open refuses, code ${I.i_why()}: a ring has at least three copies`);
  }
  I.i_hold(1);
  const laws = [first, ...Array.from({ length: P - 1 }, () => Q.column(make(), nz, side, up))];
  const wide = [1, -1].map((s) => Q.column(make(), nz, side * (1 + (s * SPREAD)), up));
  const R = laws.map((_, s) => ring.f64(I.i_r(s), n9)), F = laws.map((_, s) => ring.f64(I.i_f(s), n9));
  const E = ring.f64(I.i_e(), P), W = ring.f64(I.i_w(), n9);
  R.forEach((r) => r.set(rest));
  const pass = () => laws.forEach((m, s) => { E[s] = look(Q, m, R[s], F[s]); });
  const dense = () => mean(R.map((r) => (liquid ? G.middle({ side, r }) : G.crystal({ side, r }, nz))));
  const push = (rho) => {
    const e = wide.map((m, w) => mean(laws.map((_, s) => {
      I.i_spread(s, (w === 0 ? 1 : -1) * SPREAD);
      return look(Q, m, W, null) / n;
    })));
    return I.i_push(e[0], e[1], SPREAD, rho);
  };
  if (!demo) mkdirSync(out, { recursive: true });
  const text = join(out, `${name}.txt`), cpu = () => process.cpuUsage().user / 1e6, t0 = cpu();
  const head = `${name}: ${n} molecules, law ${law}, ${P} copies at ${T} K, ${1000 * STEP} fs, ${inner} inner `
    + `steps, bath ${gamma} a ps, side ${side} A, heights times ${rise}, seed ${seed}, hbar ${I.i_const(0)} `
    + 'kJ/mol ps';
  const say = (line) => (demo ? console.log(line) : appendFileSync(text, `${line}\n`));
  if (!demo) writeFileSync(text, '');
  say(head);
  pass();
  const KEYS = ['rho', 'U', 'K', 'Ks', 'push', 'T', 'wH'], lists = () => Object.fromEntries(KEYS.map((k) => [k, []]));
  const per = Math.round(1 / STEP), whole = Math.max(1, Math.round(ps)), series = lists();
  const beats = demo ? 1 : whole, steps = demo ? Math.round(ps / STEP) : per;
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
    for (const k of Object.keys(series)) series[k].push(mean(got[k]));
    const last = (k, d) => series[k][b - 1].toFixed(d);
    say(`${String(b).padStart(4)} ps  ${last('rho', 4)} g/cm3  U ${last('U', 3)}  K ${last('K', 3)} (springs `
      + `${last('Ks', 3)}) kJ/mol  speeds ${last('T', 1)} K  the H's spread ${last('wH', 4)} A  push `
      + `${last('push', 1)} MPa  ${(cpu() - t0).toFixed(0)} s`);
  }
  if (!Number.isFinite(I.i_read(0))) throw new Error('the walk left its bounds');
  const row = {
    name, law, P, T, side, rise, liquid, count: n, ps: beats, dt: STEP, inner, gamma, seed,
    rho: blocks(kept(series.rho)), U: blocks(kept(series.U)), K: blocks(kept(series.K)),
    Ks: blocks(kept(series.Ks)), push: blocks(kept(series.push)), speeds: mean(kept(series.T)),
    wH: mean(kept(series.wH)), series, hbar: I.i_const(0), cs: I.i_const(3), cc: I.i_const(4), cp: I.i_const(13),
    digest: `0x${BigInt.asUintN(64, I.i_digest()).toString(16).padStart(16, '0')}`,
    ring: sha(join(HERE, 'kernel_s5i.wasm')), module: sha(wasm), map: law === 'q' ? sha(flag('--map', '')) : null,
    cpu: cpu(),
  };
  if (demo) {
    console.log(`density ${row.rho[0].toFixed(4)} g/cm3, U ${row.U[0].toFixed(3)}, K ${row.K[0].toFixed(3)} kJ/mol`);
  } else {
    say(`${JSON.stringify(row)}\nended`);
    appendFileSync(join(out, 'rows.jsonl'), `${JSON.stringify(row)}\n`);
  }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
