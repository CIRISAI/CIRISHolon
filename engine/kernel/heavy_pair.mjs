// The lone pair's depth with all its motion, light and heavy, under law 7 (briefs/HEAVY.md, the pair's row):
// `node heavy_pair.mjs NAME [--heavy] [--times k] [--walkers n] [--ps t] [--step t] [--seed n] [--well]`.
// Two rigid waters walk in imaginary time: each step a water's middle moves by a draw of variance hbar t/M an axis
// and it turns about each of its own axes by a draw of variance hbar t/I, then each copy lives or doubles by
// exp(-(u - E) t/hbar). The mean of the pair's energy over the copies is the lowest state's energy, and the depth is
// that energy turned, the energy to pull the pair apart. The energy is the module's own s_two.
//   --times k   every mass times k: the known answer of the gate. The well and its twelve springs are found here
//               too: the depth then stands near the well less the springs' half quanta
//   --well      the well and its springs alone
// HEAVY_PLANT=still leaves the turnings out, for the plants alone.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { draws } from './grow5y.mjs';
import { waterOf } from './heavy_virial.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const HBAR = 0.0635077993, CM = 83.593472;   // kJ/mol ps; cm-1 in a kJ/mol
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const cross = (a, b) => [0, 1, 2].map((k) => (a[(k + 1) % 3] * b[(k + 2) % 3]) - (a[(k + 2) % 3] * b[(k + 1) % 3]));

// a pair moved along twelve ways: for each water its middle along x, y, z, bohr times one over NM, and a turn about
// each of its own axes, rad
export function movedBy(w, c, by) {
  const to = new Array(18);
  for (let v = 0; v < 2; v++) {
    const { at, mid, axes } = w.body(c, v), shift = [0, 1, 2].map((k) => by[(6 * v) + k] / w.NM);
    let arms = at.map((p) => p.map((x, k) => x - mid[k]));
    for (let a = 0; a < 3; a++) {
      const t = by[(6 * v) + 3 + a], e = axes[a], co = Math.cos(t), si = Math.sin(t);
      if (t === 0) continue;
      arms = arms.map((p) => { const x = cross(e, p), on = dot(p, e);
        return p.map((y, k) => (y * co) + (x[k] * si) + (e[k] * on * (1 - co))); });
    }
    arms.forEach((p, q) => p.forEach((y, k) => { to[(9 * v) + (3 * q) + k] = mid[k] + shift[k] + y; }));
  }
  return to;
}
const massesOf = (w) => [0, 1].flatMap(() => [w.WHOLE, w.WHOLE, w.WHOLE, ...w.INERTIA]);

// the well: the lowest of many draws, then down the slope until the slope is gone; and its springs
export function wellOf(w, seed = 3) {
  const draw = draws(seed), M = massesOf(w), H = 2e-4;
  const tries = Array.from({ length: 40000 }, () => { const r = 2.7 + (0.5 * draw.u()), dir = draw.unit(3);
    return [...w.water([0, 0, 0], draw.unit(4)), ...w.water(dir.map((x) => (x * r) / w.A), draw.unit(4))]; });
  const u0 = w.energies(tries);
  let at = tries[u0.indexOf(Math.min(...u0))], u = Math.min(...u0), rate = 2e-5, slope = 0;
  const unitWay = (i, h) => { const by = new Array(12).fill(0); by[i] = h; return by; };
  for (let it = 0; it < 4000; it++) {
    const e = w.energies(M.flatMap((_, i) => [movedBy(w, at, unitWay(i, H)), movedBy(w, at, unitWay(i, -H))]));
    const g = M.map((_, i) => (e[2 * i] - e[(2 * i) + 1]) / (2 * H));
    slope = Math.sqrt(g.reduce((a, x, i) => a + ((x * x) / M[i]), 0));
    if (slope < 1e-4) break;
    for (;;) {
      const next = movedBy(w, at, g.map((x, i) => (-rate * x) / M[i])), un = w.energies([next])[0];
      if (un < u) { at = next; u = un; rate *= 1.3; break; }
      rate *= 0.5;
      if (rate < 1e-12) { it = 1e9; break; }
    }
  }
  // the springs: the second slopes over the roots of the masses, and what they swing with
  const h = 2e-3, list = [], idx = [];
  for (let i = 0; i < 12; i++) for (let j = i; j < 12; j++) {
    for (const [a, b] of [[h, h], [h, -h], [-h, h], [-h, -h]]) {
      const by = new Array(12).fill(0); by[i] += a; by[j] += (i === j ? 0 : b);
      if (i === j) by[i] = a + b;
      list.push(movedBy(w, at, by));
    }
    idx.push([i, j]);
  }
  const e = w.energies(list), K = Array.from({ length: 12 }, () => new Array(12).fill(0));
  idx.forEach(([i, j], n) => { const k = (e[4 * n] - e[(4 * n) + 1] - e[(4 * n) + 2] + e[(4 * n) + 3]) / (4 * h * h);
    K[i][j] = k / Math.sqrt(M[i] * M[j]); K[j][i] = K[i][j]; });
  const ev = jacobi(K).sort((a, b) => b - a), swings = ev.slice(0, 6).map((x) => Math.sqrt(Math.max(0, x)));
  const half = swings.reduce((a, x) => a + (0.5 * HBAR * x), 0);
  return { at, well: -u, slope, swings: swings.map((x) => x * HBAR * CM), rest: ev.slice(6).map((x) => Math.sign(x)
    * Math.sqrt(Math.abs(x)) * HBAR * CM), half };
}
// a symmetric matrix's own values, by turns of pairs
function jacobi(A) {
  const n = A.length, a = A.map((r) => [...r]);
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2;
    if (off < 1e-22) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      if (Math.abs(a[p][q]) < 1e-300) continue;
      const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.hypot(th, 1));
      const c = 1 / Math.hypot(t, 1), s = t * c;
      for (let k = 0; k < n; k++) {
        const x = a[k][p], y = a[k][q]; a[k][p] = (c * x) - (s * y); a[k][q] = (s * x) + (c * y);
      }
      for (let k = 0; k < n; k++) {
        const x = a[p][k], y = a[q][k]; a[p][k] = (c * x) - (s * y); a[q][k] = (s * x) + (c * y);
      }
    }
  }
  return a.map((r, i) => r[i]);
}

// the walk in imaginary time
export function depthOf(w, { walkers = 1000, ps = 10, step = 0.0005, seed = 5, from, still = false, lead = 2 }) {
  const draw = draws(seed), M = massesOf(w), sig = M.map((m, i) => (still && i % 6 >= 3 ? 0 : Math.sqrt((HBAR * step)
    / m)));
  const normal = () => { let s = 0; for (let i = 0; i < 12; i++) s += draw.u(); return s - 6; };
  let pop = Array.from({ length: walkers }, () => from), E = w.energies([from])[0];
  const blocks = [], per = Math.max(1, Math.round(0.1 / step));   // blocks of 0.1 ps
  let sum = 0, cnt = 0, far = 0;
  const steps = Math.round((ps + lead) / step);
  for (let n = 1; n <= steps; n++) {
    const moved = pop.map((c) => movedBy(w, c, sig.map((s) => (s === 0 ? 0 : s * normal()))));
    const u = w.energies(moved), next = [];
    let mean = 0;
    for (let i = 0; i < moved.length; i++) {
      const c = moved[i], d = Math.hypot(c[9] - c[0], c[10] - c[1], c[11] - c[2]) * w.A;
      if (d > 12 || d < 2.0 || !(u[i] > -200)) { far += d > 12 ? 1 : 0; continue; }
      const copies = Math.min(3, Math.floor(Math.exp((-(u[i] - E) * step) / HBAR) + draw.u()));
      for (let k = 0; k < copies; k++) next.push(c);
      mean += copies * u[i];
    }
    if (!next.length) throw new Error('every copy is gone');
    pop = next; mean /= pop.length;
    E = mean - ((HBAR / (step * 50)) * Math.log(pop.length / walkers));
    if (n * step > lead) { sum += mean; cnt++; if (cnt === per) { blocks.push(sum / cnt); sum = 0; cnt = 0; } }
  }
  // the error from blocks of 0.1 ps gathered until it stands
  let v = blocks, best = 0;
  const m = v.reduce((a, x) => a + x, 0) / v.length;
  while (v.length >= 8) {
    const mm = v.reduce((a, x) => a + x, 0) / v.length;
    best = Math.max(best, Math.sqrt(v.reduce((a, x) => a + ((x - mm) ** 2), 0) / (v.length * (v.length - 1))));
    v = Array.from({ length: Math.floor(v.length / 2) }, (_, i) => 0.5 * (v[2 * i] + v[(2 * i) + 1]));
  }
  return { depth: -m * CM, err: best * CM, copies: pop.length, far, blocks: blocks.length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const heavy = argv.includes('--heavy'), times = Number(flag('--times', 1)), name = argv[0];
  const w = waterOf(join(here, heavy ? 'kernel_s5s_heavy.wasm' : 'kernel_s5s.wasm'), heavy ? 2.0 : 1.0, times);
  const well = wellOf(w), c = well.at;
  const bond = Math.hypot(c[9] - c[0], c[10] - c[1], c[11] - c[2]) * w.A;   // oxygen to oxygen, angstrom
  const out = { name, heavy, times, well: { ...well, at: undefined, bond } };
  console.log(`${name}: ${heavy ? 'heavy' : 'light'} water, masses times ${times}: the well ${(well.well * CM)
    .toFixed(1)} cm-1 (${well.well.toFixed(3)} kJ/mol), slope ${well.slope.toExponential(1)}; it swings with `
    + `${well.swings.map((x) => x.toFixed(1)).join(', ')} cm-1, the other six ${well.rest.map((x) => x.toFixed(1))
      .join(', ')}; the well less the half quanta ${((well.well - well.half) * CM).toFixed(1)} cm-1`);
  if (!argv.includes('--well')) {
    const run = { walkers: Number(flag('--walkers', 1000)), ps: Number(flag('--ps', 10)), step: Number(flag('--step',
      0.0005)), seed: Number(flag('--seed', 5)), from: well.at, still: process.env.HEAVY_PLANT === 'still' };
    const d = depthOf(w, run);
    Object.assign(out, { run: { ...run, from: undefined }, ...d });
    console.log(`${name}: the depth with all its motion ${d.depth.toFixed(1)} ± ${d.err.toFixed(1)} cm-1; `
      + `${run.walkers} copies, ${run.ps} ps of imaginary time at ${run.step} ps a step, `
      + `${d.copies} copies at the end, `
      + `${d.far} left past 12 A`);
  }
  const dir = join(here, 'water_runs', 'heavy', 'pair');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, `${name}.json`), `${JSON.stringify(out)}\n`);
}
