// What one width a molecule leaves out of a ring of copies, to second order, at the spread walk's own places.
//   node water_runs/crowd/props/paths/paths5w.mjs FRAMES.json OUT.jsonl [--copies 32] [--paths 40] [--coins 40]
//     [--part a/b] [--seed 1] [--wasm FILE] [--map FILE] [--turn]
//   node water_runs/crowd/props/paths/paths5w.mjs read OUT.jsonl...
// from engine/kernel. FRAMES.json is frames5w.mjs's: both sides of a draw at every instant kept.
//   The spread walk lays a molecule at its place plus and minus one width a motion. A ring of copies lays a whole
// path about the place. At an instant of the walk the middle of each molecule and its own four widths come from the
// two sides. Each width is a spring's (briefs/COUNT.md, B7). Paths of --copies copies are drawn about the middles
// from those springs, exactly, and the law is asked at every copy. D is the law's mean over a path less the springs'.
//   first order: the springs' own free energy for so many copies and the mean of D, less the same of the coins;
//   second order: −(spread of D over all molecules)²/2kT; the third is told beside it;
//   --turn reads the kinetic part too, half the push along the path, by paths 3% longer and shorter.
// A free energy is told less the walk's own, kJ/mol a molecule. No number of real water enters.
import { appendFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as G from '../../../../grow5s.mjs';
import * as R from '../../../../ring5i.mjs';

const argv = process.argv.slice(2), flag = (n, o) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : o);
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
const sem = (v) => (v.length > 1 ? Math.sqrt(v.reduce((s, x) => s + ((x - mean(v)) ** 2), 0)
  / (v.length * (v.length - 1))) : NaN);
const GAS = 8.314462618e-3;

if (argv[0] === 'read') { tell(argv.slice(1)); process.exit(0); }

const [file, OUT] = argv, P = Number(flag('--copies', 32)), M = Number(flag('--paths', 40));
const NC = Number(flag('--coins', 40)), [part, parts] = flag('--part', '0/1').split('/').map(Number);
const d = JSON.parse(readFileSync(file)), n = d.n, T = d.kelvin, kT = GAS * T;
const map = flag('--map', null), turn = argv.includes('--turn');
const wasm = resolve(flag('--wasm', map ? 'kernel_s5s.wasm' : 'kernel_s5a.wasm'));
const [side, up] = d.ice ? [d.side, G.rise(d.side)] : G.MELT;
const laws = R.lawsOf(map ? 'q' : '7', map && resolve(map), wasm);
const one = laws.Q.column(laws.make(), n / 120, side, up);
const V = (r) => R.look(laws.Q, one, r, null) / n;

// ---- numbers and small sums ---------------------------------------------------------------------------------------
const H = 0.0635077993, MO = 15.9994, MH = 1.00794, MT = MO + (2 * MH), EPS = 0.03; // kJ/mol ps; unified masses
let s0 = 0;
const seed = (j) => { s0 = ((Number(flag('--seed', 1)) * 7919) + (j * 104729) + (P * 31)) >>> 0; };
const rnd = () => {
  s0 = (s0 + 0x6D2B79F5) >>> 0;
  let t = Math.imul(s0 ^ (s0 >>> 15), s0 | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => (a[0] * b[0]) + (a[1] * b[1]) + (a[2] * b[2]);
const cross = (a, b) => [(a[1] * b[2]) - (a[2] * b[1]), (a[2] * b[0]) - (a[0] * b[2]),
  (a[0] * b[1]) - (a[1] * b[0])];
const unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };

// ---- a molecule's middle, its axes and its own widths -------------------------------------------------------------
function frame(p) {
  const z = unit(sub([0, 1, 2].map((x) => (p[1][x] + p[2][x]) / 2), p[0]));
  let x = sub(p[1], p[2]);
  const q = dot(x, z);
  x = unit(x.map((v, k) => v - (q * z[k])));
  return { ax: [x, cross(z, x), z], R0: [0, 1, 2].map((k) => ((MO * p[0][k]) + (MH * (p[1][k] + p[2][k]))) / MT) };
}
const sites = (r, i) => [0, 3, 6].map((k) => [0, 1, 2].map((x) => r[(9 * i) + k + x]));
function shape(r) {
  const p = sites(r, 0), arm = Math.hypot(...sub(p[1], p[0])), hh = Math.hypot(...sub(p[1], p[2]));
  const z = Math.sqrt((arm * arm) - ((hh * hh) / 4)), zO = (-2 * MH * z) / MT;
  return [[0, 0, zO], [hh / 2, 0, zO + z], [-hh / 2, 0, zO + z]];
}
// the turn from side b to side a is twice the width's: its parts on the middle's axes
function widths(A, B, ax) {
  const t2 = [0, 1, 2].reduce((s, x) => s + (((A.R0[x] - B.R0[x]) / 2) ** 2), 0) / 3;
  const Q = [0, 1, 2].map((r) => [0, 1, 2].map((c) => A.ax.reduce((s, e, k) => s + (e[r] * B.ax[k][c]), 0)));
  const th = Math.acos(Math.max(-1, Math.min(1, (Q[0][0] + Q[1][1] + Q[2][2] - 1) / 2))), sn = Math.sin(th);
  const turned = [Q[2][1] - Q[1][2], Q[0][2] - Q[2][0], Q[1][0] - Q[0][1]];
  const v = turned.map((x) => (sn > 1e-9 ? (x * th) / (4 * sn) : 0));
  return [t2, ...ax.map((e) => dot(e, v) ** 2)];
}
// a spring's own spread over the classical one, and the spring that a width stands for, rad/ps
const wide = (om, m) => {
  const f = (H * om) / (2 * kT);
  return f < 1e-6 ? (H * H) / (12 * m * kT) : (kT / (m * om * om)) * ((f / Math.tanh(f)) - 1);
};
function springOf(w2, m) {
  if (w2 >= wide(0, m) * (1 - 1e-7)) return 0;
  let lo = 0, hi = 400;
  for (let q = 0; q < 60; q++) { const x = (lo + hi) / 2; if (wide(x, m) > w2) lo = x; else hi = x; }
  return (lo + hi) / 2;
}

// ---- places: the middles moved by xi, six numbers a molecule: travel, then turnings about its own axes ------------
function laid(mols, body, xi, by = 1) {
  const out = new Float64Array(9 * n);
  for (let i = 0; i < n; i++) {
    const { R0, ax } = mols[i], t = xi.subarray(6 * i, (6 * i) + 6);
    const v = [0, 1, 2].map((x) => by * ((t[3] * ax[0][x]) + (t[4] * ax[1][x]) + (t[5] * ax[2][x])));
    const th = Math.hypot(...v);
    const u = th > 1e-12 ? v.map((x) => x / th) : [0, 0, 1], c = Math.cos(th), s = Math.sin(th);
    for (let k = 0; k < 3; k++) {
      const b = body[k], w = [0, 1, 2].map((x) => (b[0] * ax[0][x]) + (b[1] * ax[1][x]) + (b[2] * ax[2][x]));
      const uw = dot(u, w), cr = cross(u, w);
      for (let x = 0; x < 3; x++) {
        out[(9 * i) + (3 * k) + x] = R0[x] + (by * t[x]) + (w[x] * c) + (cr[x] * s) + (u[x] * uw * (1 - c));
      }
    }
  }
  return out;
}
// the modes of a closed path of P copies, the middle's first
const mode = (k, s) => {
  if (k === 0) return 1 / Math.sqrt(P);
  if (2 * k === P) return (s % 2 ? -1 : 1) / Math.sqrt(P);
  return Math.sqrt(2 / P) * (2 * k < P ? Math.cos((2 * Math.PI * k * s) / P) : Math.sin((2 * Math.PI * k * s) / P));
};
const U = Array.from({ length: P }, (_, k) => Array.from({ length: P }, (_, s) => mode(k, s)));
const COUNT = [3, 1, 1, 1], kindOf = (a) => (a < 3 ? 0 : a - 2);

for (let j = part; (2 * j) + 1 < d.frames.length; j += parts) {
  const t0 = Date.now(), [a, b] = [d.frames[2 * j].r, d.frames[(2 * j) + 1].r], body = shape(a);
  seed(j);
  const mols = Array.from({ length: n }, (_, i) => {
    const p = sites(a, i), q = sites(b, i), mid = frame(p.map((s, k) => s.map((x, c) => (x + q[k][c]) / 2)));
    return { ...mid, w2: widths(frame(p), frame(q), mid.ax) };
  });
  const zO = body[0][2], [x1, , z1] = body[1];
  const about = (MO * zO * zO) + (2 * MH * z1 * z1), across = 2 * MH * x1 * x1;
  const m = [MT, about, about + across, across].map((x) => x * 0.01); // kJ/mol ps², a square ångström or radian
  const om = mols.map(({ w2 }) => w2.map((x, k) => springOf(x, m[k])));
  const kap = om.map((o) => o.map((x, k) => m[k] * x * x));
  const v0 = V(laid(mols, body, new Float64Array(6 * n)));
  let coin = 0;
  for (let q = 0; q < NC; q++) {
    const x = new Float64Array(6 * n);
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 6; k++) x[(6 * i) + k] = Math.sqrt(mols[i].w2[kindOf(k)]) * (rnd() < 0.5 ? -1 : 1);
    }
    coin += (((V(laid(mols, body, x)) + V(laid(mols, body, x, -1))) / 2) - v0) / NC;
  }
  // the springs' own numbers: the raise by the widths, the free energy whole and for P copies
  let harm = 0, whole = 0, few = 0;
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < 4; k++) {
      const f = (H * om[i][k]) / (2 * kT);
      harm += (COUNT[k] * 0.5 * kap[i][k] * mols[i].w2[k]) / n;
      whole += f < 1e-9 ? 0 : (COUNT[k] * kT * Math.log(Math.sinh(f) / f)) / n;
      for (let q = 1; q < P; q++) {
        const link = m[k] * ((P * kT) ** 2) * 4 * (Math.sin((Math.PI * q) / P) ** 2);
        few += (COUNT[k] * 0.5 * kT * Math.log(1 + ((kap[i][k] * H * H) / link))) / n;
      }
    }
  }
  const sd = kap.map((kp) => U.map((_, q) => m.map((mk, k) => (q === 0 ? 0
    : 1 / Math.sqrt((((mk * P * kT) / (H * H)) * 4 * (Math.sin((Math.PI * q) / P) ** 2)) + (kp[k] / (P * kT)))))));
  const rows = [];
  for (let q = 0; q < M; q++) {
    const X = U.map(() => new Float64Array(6 * n));
    let springs = 0, A = 0, more = 0, less = 0;
    for (let i = 0; i < n; i++) {
      for (let k = 0; k < 6; k++) {
        const kd = kindOf(k);
        for (let l = 1; l < P; l++) {
          const c = sd[i][l][kd] * gauss();
          springs += (0.5 * kap[i][kd] * c * c) / (P * n);
          for (let s = 0; s < P; s++) X[s][(6 * i) + k] += c * U[l][s];
        }
      }
    }
    for (const x of X) {
      A += (V(laid(mols, body, x)) - v0) / P;
      if (turn) {
        more += V(laid(mols, body, x, 1 + EPS)) / P;
        less += V(laid(mols, body, x, 1 - EPS)) / P;
      }
    }
    rows.push([A, springs, ...(turn ? [(more - less) / (4 * EPS)] : [])].map((x) => Number(x.toFixed(6))));
  }
  const own = m.map((_, k) => mean(mols.map(({ w2 }) => Math.sqrt(w2[k]))));
  const out = { file: file.split('/').pop(), j, ps: d.frames[2 * j].ps, ice: d.ice, kelvin: T, side: d.side,
    map: Boolean(map), n, copies: P, coins: NC, widths: own, v0, coin, harm, whole, few, rows };
  appendFileSync(OUT, JSON.stringify(out) + '\n');
  console.log(`${line([out])}  ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}

// ---- the reading --------------------------------------------------------------------------------------------------
// one instant's five numbers, kJ/mol a molecule
function reading(o) {
  const kt = GAS * o.kelvin, D = o.rows.map((r) => r[0] - r[1]), mD = mean(D), c = D.length / (D.length - 1);
  const cov = (v) => { const v0 = mean(v); return o.n * c * mean(v.map((x, i) => (x - v0) * (D[i] - mD))); };
  const A = o.rows.map((r) => r[0]), K = o.rows.map((r) => r[2]);
  const told = { first: (o.few + mD) - (o.whole + o.coin - o.harm), second: -cov(D) / (2 * kt),
    third: (o.n * o.n * mean(D.map((x) => (x - mD) ** 3))) / (6 * kt * kt), copies: o.few - o.whole };
  told.free = told.first + told.second;
  if (K[0] !== undefined) {
    told.U = mean(A) - o.coin - (cov(A) / kt);
    told.K = mean(K) - o.coin - (cov(K) / kt);
    told.whole = told.U + told.K;
  }
  return told;
}
function line(set) {
  const all = set.map(reading), say = (k) => {
    const v = all.map((x) => x[k]);
    return `${mean(v).toFixed(4)}${v.length > 1 ? ` ± ${sem(v).toFixed(4)}` : ''}`;
  };
  const o = set[0], name = `${o.map ? 'published ' : ''}${o.ice ? `ice, side ${o.side}` : 'liquid'}`;
  const same = `; at the same middles potential ${say('U')}, kinetic ${say('K')}, whole ${say('whole')}`;
  return `${name} ${o.kelvin} K, ${o.copies} copies, ${set.length} instants of ${o.rows.length} paths: free energy `
    + `less the walk's, first ${say('first')} (of it the copies' number ${say('copies')}), second ${say('second')}, `
    + `third ${say('third')}, first and second ${say('free')}${all[0].U === undefined ? '' : same} kJ/mol`;
}
function tell(files) {
  const rows = files.flatMap((f) => readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l)));
  const key = (o) => [o.map, o.ice, o.side, o.kelvin, o.copies].join('|');
  for (const k of [...new Set(rows.map(key))].sort()) console.log(line(rows.filter((o) => key(o) === k)));
}
