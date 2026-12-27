// Steam's second virial coefficient of light and of heavy water under law 7 (briefs/HEAVY.md, B8): virial5s.mjs's
// sum over two waters at every distance and turn, on one list of pairs for both waters, so that the difference
// heavy less light has the error of the pairs' own differences.
// usage: node heavy_virial.mjs [--pairs n] [--counted n] [--seed n] [--to FILE] [--light FILE] [--heavy FILE]
//   --pairs n     pairs drawn, 1,000,000; --counted n  how many of them carry the count, 60,000
//   --light, --heavy  the two modules, kernel_s5s.wasm and kernel_s5s_heavy.wasm
//   --to FILE     the rows: for each T the classical B of each water, what the count adds to each at first order,
//                 travel and turnings apart, and the differences heavy less light, cm3/mol, each with its error
// A pair's energy is each module's own reading s_two. The classical B of the two differs by the arms' words alone.
// At first order a pair's weight exp(-u/kT) loses hbar^2/(24 (kT)^3) (sum of F^2/M + sum of (torque about an
// axis)^2/I): travel is the first sum, with the two waters' mass, and the turnings the second, with a water's three
// moments. The masses are the walk's own, the count of words: 16 and 1 and 1, and 16 and 2 and 2.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { draws } from './grow5y.mjs';
import * as G from './grow5s.mjs';
import * as S from './scripts5s.mjs';

const here = dirname(fileURLToPath(import.meta.url)), argv = process.argv.slice(2);
const flag = (name, or) => (argv.includes(name) ? argv[argv.indexOf(name) + 1] : or);
const PAIRS = Number(flag('--pairs', 1000000)), COUNTED = Number(flag('--counted', 60000));
const GAS = 0.0083144626, NA = 0.602214076, HBAR = 0.0635077993;
export const TEMPS = [300, 350, 400, 423, 450, 500, 600];
const SHELLS = [[2.2, 2.5, 0.05], [2.5, 3.2, 0.5], [3.2, 4.2, 0.2], [4.2, 6.0, 0.13], [6.0, 8.0, 0.05],
  [8.0, 15.9, 0.07]];
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const cross = (a, b) => [0, 1, 2].map((k) => (a[(k + 1) % 3] * b[(k + 2) % 3]) - (a[(k + 2) % 3] * b[(k + 1) % 3]));

// a water of a law: its module, its shape, its masses, and what it reads of a list of pairs
export function waterOf(file, light, times = 1.0) {
  const m = G.opened(new WebAssembly.Module(readFileSync(file))), { head } = S.lawOf(m), { E, L: A } = G.unitsOf(m);
  const MASS = [16.0 * times, light * times, light * times], WHOLE = MASS[0] + (2 * MASS[1]), NM = A / 10;
  const [out, up] = [head.arm * head.sin, head.arm * head.cos];
  // a water by its oxygen, bohr, and a turn of four: O, H1, H2
  const water = (at, [a, b, c, d]) => {
    const x = [1 - (2 * ((c * c) + (d * d))), 2 * ((b * c) + (a * d)), 2 * ((b * d) - (a * c))];
    const z = [2 * ((b * d) + (a * c)), 2 * ((c * d) - (a * b)), 1 - (2 * ((b * b) + (c * c)))];
    return [...at, ...at.map((o, k) => o + (out * x[k]) + (up * z[k])), ...at.map((o, k) => o - (out * x[k])
      + (up * z[k]))];
  };
  const energies = (list) => {
    const at = m.X.s_room(), u = new Float64Array(list.length);
    for (let i = 0; i < list.length; i += 2048) {
      const some = list.slice(i, i + 2048);
      m.u8.fill(0, at, at + (256 * some.length));
      some.forEach((c, j) => c.forEach((x, k) => m.d.setFloat64(at + (256 * j) + (8 * k), x, true)));
      some.forEach((_, j) => { u[i + j] = m.X.s_two(j) * E; });
    }
    return u;
  };
  const body = (c, w) => {
    const at = [0, 1, 2].map((k) => c.slice((9 * w) + (3 * k), (9 * w) + (3 * k) + 3));
    const mid = [0, 1, 2].map((k) => at.reduce((s, x, q) => s + (MASS[q] * x[k]), 0) / WHOLE);
    const unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
    const x = unit(at[1].map((v, k) => v - at[2][k])), z = unit(at[1].map((v, k) => v + at[2][k] - (2 * at[0][k])));
    return { at, mid, axes: [x, cross(z, x), z] };
  };
  // its three moments, g/mol nm2, about the axes x, y, z of the body
  const one = body([...water([0, 0, 0], [1, 0, 0, 0]), ...water([9, 0, 0], [1, 0, 0, 0])], 0);
  const INERTIA = one.axes.map((e) => one.at.reduce((s, p, q) => {
    const v = p.map((x, k) => (x - one.mid[k]) * NM), on = dot(v, e);
    return s + (MASS[q] * (dot(v, v) - (on * on)));
  }, 0));
  const STEP = 0.004;
  const moved = (c, way, by) => {
    const to = [...c];
    if (way < 3) { for (let q = 0; q < 3; q++) to[9 + (3 * q) + way] += by; return to; }
    const w = Math.floor((way - 3) / 3), { at, mid, axes } = body(c, w), e = axes[(way - 3) % 3];
    at.forEach((p, q) => {
      const v = p.map((x, k) => x - mid[k]), t = cross(e, v), on = dot(v, e);
      v.forEach((x, k) => { to[(9 * w) + (3 * q) + k] = mid[k] + (x * Math.cos(by)) + (t[k] * Math.sin(by))
        + (e[k] * on * (1 - Math.cos(by))); });
    });
    return to;
  };
  // what stands behind hbar^2/(24 (kT)^3), kJ^2/mol^2 over g/mol nm^2: travel's and the turnings'
  const stiffness = (list) => {
    const s = [new Float64Array(list.length), new Float64Array(list.length)];
    for (let way = 0; way < 9; way++) {
      const [hi, lo] = [STEP, -STEP].map((by) => energies(list.map((c) => moved(c, way, by))));
      const per = way < 3 ? 2 / (WHOLE * NM * NM) : 1 / INERTIA[(way - 3) % 3], to = s[way < 3 ? 0 : 1];
      for (let i = 0; i < list.length; i++) to[i] += per * (((hi[i] - lo[i]) / (2 * STEP)) ** 2);
    }
    return s;
  };
  const mu2 = ((2 * head.q * (up - head.seat)) ** 2) * E * (A ** 3), pull = head.c6 * E * (A ** 6);
  // past the last shell: the dipoles' mean, mu^4/(3 (kT)^2 r^6), and the pull's, C6/(kT r^6)
  const last = (T) => ((((mu2 / (GAS * T)) ** 2) / 3) + (pull / (GAS * T))) / (3 * (SHELLS.at(-1)[1] ** 3));
  return { m, A, NM, MASS, WHOLE, INERTIA, water, energies, stiffness, last, body };
}

// the rows of two waters on one list of pairs
export function rowsOf(waters, { pairs = PAIRS, counted = COUNTED, seed = 5, temps = TEMPS } = {}) {
  const draw = draws(seed), LOT = 20480, k = -2 * Math.PI * NA;
  // of each shell and temperature, the sums of five numbers a pair and of their products: the classical part of each
  // water, [0] and [1]; what the count takes of travel and of the turnings, heavy less light, [2] and [3]; and of
  // each water alone, [4] to [7]
  const N = 8, zero = () => SHELLS.map(() => temps.map(() => ({ s: new Float64Array(N), q: new Float64Array(N),
    x: 0.0 })));
  const sums = zero(), less = zero(), drawn = SHELLS.map(() => 0), heard = SHELLS.map(() => 0);
  for (let done = 0; done < pairs; done += LOT) {
    const list = [], where = [];
    SHELLS.forEach(([from, to, part], s) => {
      for (let i = 0; i < Math.round(LOT * part); i++) {
        const r = from + ((to - from) * draw.u()), dir = draw.unit(3), [a, b] = [draw.unit(4), draw.unit(4)];
        list.push(waters.map((w) => [...w.water([0, 0, 0], a), ...w.water(dir.map((x) => (x * r) / w.A), b)]));
        where.push([s, r * r * (to - from)]);
      }
    });
    const u = waters.map((w, i) => w.energies(list.map((c) => c[i])));
    where.forEach(([s, wt], i) => {
      drawn[s] += 1;
      temps.forEach((T, t) => {
        const y = waters.map((_, q) => (Math.exp(-u[q][i] / (GAS * T)) - 1) * wt), c = sums[s][t];
        c.s[0] += y[0]; c.s[1] += y[1]; c.q[0] += y[0] * y[0]; c.q[1] += y[1] * y[1];
        c.x += (y[1] - y[0]) ** 2;
      });
    });
    const some = [...where.keys()].filter((i) => i % Math.max(1, Math.round(pairs / counted)) === 0);
    const near = some.filter((i) => where[i][0] < 5 && u[0][i] < 60 && u[1][i] < 60);
    const q = waters.map((w, v) => w.stiffness(near.map((i) => list[i][v])));
    some.forEach((i) => { heard[where[i][0]] += 1; });
    near.forEach((i, j) => {
      const [s, wt] = where[i];
      temps.forEach((T, t) => {
        const kT = GAS * T, f = (HBAR * HBAR) / (24 * (kT ** 3)), c = less[s][t];
        const y = waters.flatMap((_, v) => [0, 1].map((part) => Math.exp(-u[v][i] / kT) * wt * f * q[v][part][j]));
        const all = [0, 0, y[2] - y[0], y[3] - y[1], ...y];
        for (let n = 2; n < N; n++) { c.s[n] += all[n]; c.q[n] += all[n] * all[n]; }
      });
    });
  }
  // the sum over the shells of a number's mean, and its variance
  const total = (v, n, t, of, sq) => v.reduce(([a, b], s, sh) => {
    const mean = of(s[t]) / n[sh];
    return [a + mean, b + (((sq(s[t]) / n[sh]) - (mean * mean)) / n[sh])];
  }, [0, 0]);
  return temps.map((T, t) => {
    const wall = (SHELLS[0][0] ** 3) / 3;
    const cl = waters.map((w, v) => { const [a, va] = total(sums, drawn, t, (c) => c.s[v], (c) => c.q[v]);
      return [k * ((a - wall) + w.last(T)), -k * Math.sqrt(va)]; });
    const [da, vda] = total(sums, drawn, t, (c) => c.s[1] - c.s[0], (c) => c.x);
    const arms = [k * (da + (waters[1].last(T) - waters[0].last(T))), -k * Math.sqrt(vda)];
    const part = (n) => { const [a, va] = total(less, heard, t, (c) => c.s[n], (c) => c.q[n]);
      return [-k * a, -k * Math.sqrt(va)]; };
    return { T, light: cl[0], heavy: cl[1], arms, travel: part(2), turnings: part(3),
      count: { light: [part(4), part(5)], heavy: [part(6), part(7)] }, pairs: drawn.reduce((a, b) => a + b),
      heard: heard.reduce((a, b) => a + b) };
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const waters = [waterOf(flag('--light', join(here, 'kernel_s5s.wasm')), 1.0),
    waterOf(flag('--heavy', join(here, 'kernel_s5s_heavy.wasm')), 2.0)];
  const rows = rowsOf(waters, { seed: Number(flag('--seed', 5)) }), pm = ([x, e], k = 1) => `${x.toFixed(k)} ± `
    + `${e.toFixed(k)}`;
  console.log(`steam's second virial coefficient under law 7, light and heavy, cm3/mol; ${rows[0].pairs} pairs, `
    + `${rows[0].heard} of them with the count at first order`);
  console.log(`the moments, g/mol nm2: light ${waters[0].INERTIA.map((x) => x.toFixed(5)).join(', ')}; heavy `
    + `${waters[1].INERTIA.map((x) => x.toFixed(5)).join(', ')}`);
  for (const r of rows) {
    const sum = (a, b) => [a[0] + b[0], Math.hypot(a[1], b[1])];
    const whole = (w) => sum(r[w], sum(...r.count[w]));
    console.log(`  ${r.T} K: classical ${pm(r.light)} and ${pm(r.heavy)}; counted ${pm(whole('light'))} and `
      + `${pm(whole('heavy'))}`);
    console.log(`         heavy less light: the arms' words ${pm(r.arms, 2)}, travel ${pm(r.travel, 2)}, the turnings `
      + `${pm(r.turnings, 2)}, together ${pm(sum(r.arms, sum(r.travel, r.turnings)), 2)}`);
  }
  if (flag('--to')) writeFileSync(flag('--to'), `${JSON.stringify(rows)}\n`);
}
