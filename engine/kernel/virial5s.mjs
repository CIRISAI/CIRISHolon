// Steam's second virial coefficient under law 7 (briefs/FINE.md, FS6): two waters at every distance and turn, each
// pair's energy the module's own reading s_two, and the mean of exp(-u/kT) - 1 over them. Beside it stand the same
// with what the nuclei's motion adds at first order, and real steam's (iapws95.mjs).
// usage: node virial5s.mjs [kernel_s5s.wasm] [--pairs n] [--counted n] [--seed n] [--to FILE]
//   --pairs n     pairs drawn, 1,000,000; --counted n  how many of them carry the count, 60,000
//   --to FILE     [{ T, B: [cm3/mol, its error], counted: [the same with the nuclei's motion] }]: sheet5v takes B in
//                 a law's readings, and count5v.mjs the other
// A pair under 2.2 angstrom counts as a wall. Past 15.9 angstrom stand the dipoles' and the pull's own means. The
// distance is drawn in six shells, the turns evenly. At first order a pair's weight exp(-u/kT) loses its part
// hbar^2/(24 (kT)^3) (sum of F^2/M + sum of (torque about an axis)^2/I).
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { draws } from './grow5y.mjs';
import { RHOC, TC, phi } from './iapws95.mjs';
import * as G from './grow5s.mjs';
import * as S from './scripts5s.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const PAIRS = Number(flag('--pairs', 1000000)), COUNTED = Number(flag('--counted', 60000));
const m = G.opened(new WebAssembly.Module(readFileSync(argv.find((a) => a.endsWith('.wasm'))
  ?? join(here, 'kernel_s5s.wasm'))));
const { head } = S.lawOf(m), { E, L: A } = G.unitsOf(m), GAS = 0.0083144626, NA = 0.602214076, HBAR = 0.0635077993;
const TEMPS = [300, 350, 400, 450, 500, 550, 600, 650, 700, 750, 800];
const SHELLS = [[2.2, 2.5, 0.05], [2.5, 3.2, 0.5], [3.2, 4.2, 0.2], [4.2, 6.0, 0.13], [6.0, 8.0, 0.05],
  [8.0, 15.9, 0.07]];
const draw = draws(Number(flag('--seed', 5)));

// ---- places -------------------------------------------------------------------------------------------------------
// a water by its oxygen, bohr, and a turn of four: O, H1, H2
const [out, up] = [head.arm * head.sin, head.arm * head.cos];
function water(at, [a, b, c, d]) {
  const x = [1 - (2 * ((c * c) + (d * d))), 2 * ((b * c) + (a * d)), 2 * ((b * d) - (a * c))];
  const z = [2 * ((b * d) + (a * c)), 2 * ((c * d) - (a * b)), 1 - (2 * ((b * b) + (c * c)))];
  return [...at, ...at.map((o, k) => o + (out * x[k]) + (up * z[k])), ...at.map((o, k) => o - (out * x[k])
    + (up * z[k]))];
}
// the energies of a list of pairs, kJ/mol, by as many a time as the forming's room holds
function energies(list) {
  const at = m.X.s_room(), u = new Float64Array(list.length);
  for (let i = 0; i < list.length; i += 2048) {
    const some = list.slice(i, i + 2048);
    m.u8.fill(0, at, at + (256 * some.length));
    some.forEach((c, j) => c.forEach((x, k) => m.d.setFloat64(at + (256 * j) + (8 * k), x, true)));
    some.forEach((_, j) => { u[i + j] = m.X.s_two(j) * E; });
  }
  return u;
}

// ---- the nuclei's motion at first order ---------------------------------------------------------------------------
const MASS = [15.9949146, 1.00782503, 1.00782503], WHOLE = MASS[0] + (2 * MASS[1]);
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const cross = (a, b) => [0, 1, 2].map((k) => (a[(k + 1) % 3] * b[(k + 2) % 3]) - (a[(k + 2) % 3] * b[(k + 1) % 3]));
const body = (c, w) => {
  const at = [0, 1, 2].map((k) => c.slice((9 * w) + (3 * k), (9 * w) + (3 * k) + 3));
  const mid = [0, 1, 2].map((k) => at.reduce((s, x, q) => s + (MASS[q] * x[k]), 0) / WHOLE);
  const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const x = unit(at[1].map((v, k) => v - at[2][k])), z = unit(at[1].map((v, k) => v + at[2][k] - (2 * at[0][k])));
  return { at, mid, axes: [x, cross(z, x), z] };
};
// its three moments, g/mol nm2, about the axes x, y, z of the body
const NM = A / 10, one = body([...water([0, 0, 0], [1, 0, 0, 0]), ...water([9, 0, 0], [1, 0, 0, 0])], 0);
const INERTIA = one.axes.map((e) => one.at.reduce((s, p, q) => {
  const v = p.map((x, k) => (x - one.mid[k]) * NM), on = dot(v, e);
  return s + (MASS[q] * (dot(v, v) - (on * on)));
}, 0));
const STEP = 0.004;
function moved(c, way, by) {
  const to = [...c];
  if (way < 3) { for (let q = 0; q < 3; q++) to[9 + (3 * q) + way] += by; return to; }
  const w = Math.floor((way - 3) / 3), { at, mid, axes } = body(c, w), e = axes[(way - 3) % 3];
  at.forEach((p, q) => {
    const v = p.map((x, k) => x - mid[k]), t = cross(e, v), on = dot(v, e);
    v.forEach((x, k) => { to[(9 * w) + (3 * q) + k] = mid[k] + (x * Math.cos(by)) + (t[k] * Math.sin(by))
      + (e[k] * on * (1 - Math.cos(by))); });
  });
  return to;
}
// what stands behind hbar^2/(24 (kT)^3): kJ^2/mol^2 over g/mol nm^2
function stiffness(list) {
  const s = new Float64Array(list.length);
  for (let way = 0; way < 9; way++) {
    const [hi, lo] = [STEP, -STEP].map((by) => energies(list.map((c) => moved(c, way, by))));
    const per = way < 3 ? 2 / (WHOLE * NM * NM) : 1 / INERTIA[(way - 3) % 3];
    for (let i = 0; i < s.length; i++) s[i] += per * (((hi[i] - lo[i]) / (2 * STEP)) ** 2);
  }
  return s;
}

// ---- the means ----------------------------------------------------------------------------------------------------
// of each shell and temperature: the sum of what a pair adds and of its square, classical; and what the count takes
const sums = SHELLS.map(() => TEMPS.map(() => [0, 0])), less = SHELLS.map(() => TEMPS.map(() => [0, 0]));
const drawn = SHELLS.map(() => 0), counted = SHELLS.map(() => 0), LOT = 20480;
for (let done = 0; done < PAIRS; done += LOT) {
  const list = [], where = [];
  SHELLS.forEach(([from, to, part], s) => {
    for (let i = 0; i < Math.round(LOT * part); i++) {
      const r = from + ((to - from) * draw.u()), dir = draw.unit(3);
      list.push([...water([0, 0, 0], draw.unit(4)), ...water(dir.map((x) => (x * r) / A), draw.unit(4))]);
      where.push([s, r * r * (to - from)]);
    }
  });
  const u = energies(list);
  where.forEach(([s, w], i) => {
    drawn[s] += 1;
    TEMPS.forEach((T, t) => { const y = (Math.exp(-u[i] / (GAS * T)) - 1) * w; sums[s][t][0] += y;
      sums[s][t][1] += y * y; });
  });
  // the count, on the first of each lot
  const some = [...where.keys()].filter((i) => i % Math.max(1, Math.round(PAIRS / COUNTED)) === 0);
  const near = some.filter((i) => where[i][0] < 5 && u[i] < 60), q = stiffness(near.map((i) => list[i]));
  some.forEach((i) => { counted[where[i][0]] += 1; });
  near.forEach((i, j) => {
    const [s, w] = where[i];
    TEMPS.forEach((T, t) => { const kT = GAS * T, y = Math.exp(-u[i] / kT) * w * ((HBAR * HBAR) / (24 * (kT ** 3)))
      * q[j]; less[s][t][0] += y; less[s][t][1] += y * y; });
  });
}
const total = (v, n, t) => v.reduce(([a, b], s, k) => {
  const mean = s[t][0] / n[k];
  return [a + mean, b + (((s[t][1] / n[k]) - (mean * mean)) / n[k])];
}, [0, 0]);
// past the last shell: the dipoles' mean, mu^4/(3 (kT)^2 r^6), and the pull's, C6/(kT r^6)
const mu2 = ((2 * head.q * (up - head.seat)) ** 2) * E * (A ** 3), pull = head.c6 * E * (A ** 6);
const last = (T) => ((((mu2 / (GAS * T)) ** 2) / 3) + (pull / (GAS * T))) / (3 * (SHELLS.at(-1)[1] ** 3));
const real = (T) => (phi(1e-9, TC / T).frd / RHOC) * 18015.268;
const rows = TEMPS.map((T, t) => {
  const [a, va] = total(sums, drawn, t), [q, vq] = total(less, counted, t), k = -2 * Math.PI * NA;
  const B = k * (a - ((SHELLS[0][0] ** 3) / 3) + last(T));
  return { T, B, err: -k * Math.sqrt(va), with: B - (k * q), errWith: -k * Math.sqrt(va + vq), real: real(T) };
});
console.log(`steam's second virial coefficient under law 7, cm3/mol; ${drawn.reduce((a, b) => a + b)} pairs, `
  + `${counted.reduce((a, b) => a + b)} of them with the count`);
console.log('    T, K    classical          with the nuclei\'s motion   real steam   the difference');
for (const r of rows) console.log(`  ${String(r.T).padStart(5)}  ${r.B.toFixed(1).padStart(9)} ± ${r.err.toFixed(1)
  .padEnd(5)} ${r.with.toFixed(1).padStart(12)} ± ${r.errWith.toFixed(1).padEnd(5)} ${r.real.toFixed(1)
  .padStart(14)}   ${(100 * ((r.with / r.real) - 1)).toFixed(1).padStart(8)}%`);
if (flag('--to')) writeFileSync(flag('--to'), `${JSON.stringify(rows.map((r) => ({ T: r.T, B: [r.B, r.err],
  counted: [r.with, r.errWith] })))}\n`);
