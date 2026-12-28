// a ring of copies begun at a kept instant of the spread walk; its lines, its centre's own heat, and its copies' places kept: node ringkeep.mjs FRAMES.json j NAME PS KEEPFROM EVERY SEED [--map FILE] [--copies 8] [--gamma 1]
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
import * as G from './grow5s.mjs';
import * as R from './ring5i.mjs';
const argv = process.argv.slice(2), flag = (n, o) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : o), [file, js, name, PS, FROM, EVERY, SEED] = argv;
const d = JSON.parse(readFileSync(file)), n = d.n, T = d.kelvin, P = Number(flag('--copies', 8)), map = flag('--map', null), DT = 0.005, GAS = 8.314462618e-3;
const laws = R.lawsOf(map ? 'q' : '7', map, map ? 'kernel_s5s.wasm' : 'kernel_s5a.wasm'), [side, up] = d.ice ? [d.side, G.rise(d.side)] : G.MELT, nz = n / 120;
const MO = 15.9994, MH = 1.00794, MT = MO + 2 * MH, a = d.frames[2 * js].r, b = d.frames[2 * js + 1].r;
// the middle of the two sides, made rigid again: the arms of side a laid on the middle's own axes
const sub = (p, q) => p.map((x, i) => x - q[i]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], cross = (p, q) => [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]], unit = (p) => { const l = Math.hypot(...p); return p.map((x) => x / l); };
const sites = (r, i) => [0, 3, 6].map((k) => [0, 1, 2].map((x) => r[9 * i + k + x])), arm = Math.hypot(...sub(sites(a, 0)[1], sites(a, 0)[0])), hh = Math.hypot(...sub(sites(a, 0)[1], sites(a, 0)[2])), zz = Math.sqrt(arm * arm - hh * hh / 4), zO = -2 * MH * zz / MT, body = [[0, 0, zO], [hh / 2, 0, zO + zz], [-hh / 2, 0, zO + zz]];
const rest = new Float64Array(9 * n);
for (let i = 0; i < n; i++) { const p = sites(a, i).map((s, k) => s.map((x, c) => (x + sites(b, i)[k][c]) / 2)), z = unit(sub([0, 1, 2].map((x) => (p[1][x] + p[2][x]) / 2), p[0])); let x = sub(p[1], p[2]); const q = dot(x, z); x = unit(x.map((v, k) => v - q * z[k])); const y = cross(z, x), c = [0, 1, 2].map((k) => (MO * p[0][k] + MH * (p[1][k] + p[2][k])) / MT); body.forEach((s, k) => { for (let e = 0; e < 3; e++) rest[9 * i + 3 * k + e] = c[e] + s[0] * x[e] + s[1] * y[e] + s[2] * z[e]; }); }
const copies = Array.from({ length: P }, () => laws.Q.column(laws.make(), nz, side, up)), ring = R.ringOf(), I = ring.X;
if (I.i_law(...R.lawOf(copies[0])) !== 0 || I.i_open(P, n, T, DT, 8, Number(flag('--gamma', 1)), Number(SEED)) !== 0) throw new Error(`refused ${I.i_why()}`);
I.i_hold(1);
const places = copies.map((_, s) => ring.f64(I.i_r(s), 9 * n)), pulls = copies.map((_, s) => ring.f64(I.i_f(s), 9 * n)), E = ring.f64(I.i_e(), P);
places.forEach((r) => r.set(rest)); const pass = () => copies.forEach((m, s) => { E[s] = R.look(laws.Q, m, places[s], pulls[s]); }); pass();
const mid = () => { const c = new Float64Array(3 * n); places.forEach((r) => { for (let i = 0; i < n; i++) for (let e = 0; e < 3; e++) c[3 * i + e] += (MO * r[9 * i + e] + MH * (r[9 * i + 3 + e] + r[9 * i + 6 + e])) / (MT * P); }); return c; };
const text = `${name}.txt`, keep = []; writeFileSync(text, `${file} ${js} ${P} copies ${T} K law ${map ?? 'final'}\n`);
const per = Math.round(0.5 / DT), t0 = Date.now(); let was = mid();
for (let h = 1; h <= PS * 2; h++) {
  let U = 0, K = 0, Ks = 0, sp = 0, cen = 0, c = 0, V = 0;
  for (let q = 1; q <= per; q++) {
    I.i_move(); pass();
    const now = mid(); let v = 0; for (let k = 0; k < 3 * n; k++) v += ((now[k] - was[k]) / DT) ** 2; was = now; cen += (v / (3 * n)) * P * MT * 0.01 / GAS / per;
    if (q % 10 === 0) { c++; U += I.i_read(0); K += I.i_read(1); Ks += I.i_read(3); sp += I.i_read(8); }
  }
  appendFileSync(text, `${(h / 2).toFixed(1)} ps ${(places.reduce((s, r) => s + G.middle({ side, r }), 0) / P).toFixed(4)} g/cm3 U ${(U / c).toFixed(3)} K ${(K / c).toFixed(3)} springs ${(Ks / c).toFixed(3)} speeds ${(sp / c).toFixed(1)} the centre's ${cen.toFixed(1)} K ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
  if (h / 2 >= FROM && (h / 2 - FROM) % EVERY < 1e-9) { keep.push({ ps: h / 2, U: Array.from(E, (x) => x / n), r: places.map((r) => Array.from(r, (x) => Number(x.toFixed(6)))) }); writeFileSync(`${name}.json`, JSON.stringify({ n, kelvin: T, side, ice: d.ice, P, frames: keep })); }
}
appendFileSync(text, 'ended\n');
