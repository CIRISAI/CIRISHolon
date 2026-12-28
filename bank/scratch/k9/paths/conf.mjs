import { appendFileSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as G from '../../../../grow5s.mjs';
import * as R from '../../../../ring5i.mjs';
const argv = process.argv.slice(2), flag = (n, o) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : o);
const mean = (v) => v.reduce((s, x) => s + x, 0) / v.length, GAS = 8.314462618e-3;
const [file] = argv, P = 8, NC = Number(flag('--coins', 24)), DT = Number(flag('--tau', 5)) / 1000, [part, parts] = flag('--part', '0/5').split('/').map(Number);
const d = JSON.parse(readFileSync(file)), n = d.n, T = d.kelvin, kT = GAS * T, map = flag('--map', null);
const wasm = resolve(flag('--wasm', map ? 'kernel_s5s.wasm' : 'kernel_s5a.wasm')), [side, up] = d.ice ? [d.side, G.rise(d.side)] : G.MELT;
const laws = R.lawsOf(map ? 'q' : '7', map && resolve(map), wasm), one = laws.Q.column(laws.make(), n / 120, side, up);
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
// the temperature that the places themselves hold: the mean square of the walk's own mean pull over the mean spring, by kind; 4 looks a draw
const COUNT = [3, 1, 1, 1], kindOf = (a) => (a < 3 ? 0 : a - 2), DEL = [0.006, 0.02, 0.02, 0.02], out = flag('--out', null);
const all = [];
for (let j = part; (2 * j) + 1 < d.frames.length; j += parts) {
  const [a, b] = [d.frames[2 * j].r, d.frames[(2 * j) + 1].r], body = shape(a); seed(j);
  const mols = Array.from({ length: n }, (_, i) => { const p = sites(a, i), q = sites(b, i); return frame(p.map((s, k) => s.map((x, c) => (x + q[k][c]) / 2))); });
  const w = [0, 1, 2, 3].map((k) => Math.sqrt(mean(mols.map((q, i) => widths(frame(sites(a, i)), frame(sites(b, i)), q.ax)[k]))));
  // the middles moved by del z: the centre, then the axes turned about themselves
  const moved = (z, by) => mols.map(({ R0, ax }, i) => { const t = z.subarray(6 * i, (6 * i) + 6), v = [0, 1, 2].map((x) => by * DEL[1] * ((t[3] * ax[0][x]) + (t[4] * ax[1][x]) + (t[5] * ax[2][x]))), th = Math.hypot(...v), u = v.map((x) => x / th), c = Math.cos(th), s = Math.sin(th);
    return { R0: R0.map((x, k) => x + (by * DEL[0] * t[k])), ax: ax.map((e) => { const uw = dot(u, e), cr = cross(u, e); return e.map((x, k) => (x * c) + (cr[k] * s) + (u[k] * uw * (1 - c))); }) }; });
  const f = new Float64Array(9 * n), pull = (mo, x, by, F) => { const r = laid(mo, body, x, by); R.look(laws.Q, one, r, f);
    for (let i = 0; i < n; i++) { const p = sites(r, i), g = sites(f, i), ce = [0, 1, 2].map((y) => ((MO * p[0][y]) + (MH * (p[1][y] + p[2][y]))) / MT), tq = [0, 0, 0];
      for (let k = 0; k < 3; k++) { const c = cross(sub(p[k], ce), g[k]); for (let y = 0; y < 3; y++) { tq[y] += c[y]; F[(6 * i) + y] += 0.5 * g[k][y]; } }
      for (let y = 0; y < 3; y++) F[(6 * i) + 3 + y] += 0.5 * dot(tq, mo[i].ax[y]); } };
  const sum = new Float64Array(6 * n), sq = new Float64Array(6 * n), spring = [0, 0, 0, 0];
  for (let q = 0; q < NC; q++) {
    const x = Float64Array.from({ length: 6 * n }, (_, i) => w[kindOf(i % 6)] * (rnd() < 0.5 ? -1 : 1)), z = Float64Array.from({ length: 6 * n }, () => (rnd() < 0.5 ? -1 : 1));
    const [Fp, Fm] = [1, -1].map((by) => { const F = new Float64Array(6 * n), mo = moved(z, by); pull(mo, x, 1, F); pull(mo, x, -1, F); return F; });
    for (let i = 0; i < 6 * n; i++) { const k = kindOf(i % 6), F = 0.5 * (Fp[i] + Fm[i]); sum[i] += F; sq[i] += F * F; spring[k] -= (z[i] * (Fp[i] - Fm[i])) / (2 * DEL[k] * COUNT[k] * n * NC); }
  }
  const force = [0, 0, 0, 0]; for (let i = 0; i < 6 * n; i++) { const k = kindOf(i % 6); force[k] += ((sum[i] ** 2) - sq[i]) / (NC * (NC - 1) * COUNT[k] * n); }
  all.push({ j, ps: d.frames[2 * j].ps, force, spring });
  if (out) appendFileSync(out, `${JSON.stringify({ file: file.split('/').at(-1), kelvin: T, j, force, spring })}\n`);
}
const t = (k) => mean(all.map((q) => q.force[k])) / mean(all.map((q) => q.spring[k])) / GAS;
console.log(`${file.split('/').at(-1)} ${T} K, ${all.length} instants: the places hold, K: travel ${t(0).toFixed(1)}, turns ${[1, 2, 3].map((k) => t(k).toFixed(1)).join(' ')}; mean springs ${[0, 1, 2, 3].map((k) => mean(all.map((q) => q.spring[k])).toFixed(1)).join(' ')}`);
