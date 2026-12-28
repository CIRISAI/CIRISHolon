// WHAT ONE FIXED SPREAD A MOLECULE LEAVES OUT OF THE RING, at the same middle places: Gaussian paths of P copies about each molecule's middle place, drawn from the walk's own mean springs; the mean of the law over them, and the second cumulant of (law less springs)
//   node cum.mjs FRAMES.json KELVIN OUT.jsonl SEED SAMPLES instants... [--map FILE] [--wasm FILE] [--p 8] [--cells n --ice]
import { readFileSync, appendFileSync } from 'node:fs';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/k9/engine/kernel/', G = await import(K + 'grow5s.mjs'), R = await import(K + 'ring5w.mjs');
const argv = process.argv.slice(2), flag = (n, o) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : o), [file, Ts, OUT, SEED, MS] = argv, T = Number(Ts), M = Number(MS), which = argv.slice(5).filter((x, i, a) => /^\d+$/.test(x) && !(i > 0 && a[i - 1].startsWith('--'))).map(Number), P = Number(flag('--p', 8));
const d = JSON.parse(readFileSync(file)), n = d.n, ice = d.ice, map = flag('--map', null), wasm = flag('--wasm', K + (map ? 'kernel_s5s.wasm' : 'kernel_s5a.wasm'));
const [side, up] = ice ? [d.side, G.rise(d.side)] : G.MELT, laws = R.lawsOf(map ? 'q' : '7', map, wasm), one = laws.Q.column(laws.make(), n / 120, side, up);
const kT = 8.314462618e-3 * T, H = 0.0635077993, W = flag('--widths', '').split(',').map(Number), MO = 15.9994, MHy = 1.00794;
let s0 = (Number(SEED) * 7919) >>> 0; const rnd = () => { s0 = (s0 + 0x6D2B79F5) >>> 0; let t = s0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }, gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a); return a.map((x) => x / l); };
const V = (r) => R.look(laws.Q, one, r, null) / n;
// the frames of one instant are both sides of a draw: the middle place is their mean, laid on the rigid shape again
function middle(a, b) {
  const mols = [], MT = MO + 2 * MHy;
  const g0 = [0, 1, 2].map((k) => [a[3 * k], a[3 * k + 1], a[3 * k + 2]]), arm = Math.hypot(...sub(g0[1], g0[0])), hh = Math.hypot(...sub(g0[1], g0[2])), zz = Math.sqrt(arm * arm - hh * hh / 4), zO = -2 * MHy * zz / MT, body = [[0, 0, zO], [hh / 2, 0, zO + zz], [-hh / 2, 0, zO + zz]];
  for (let i = 0; i < n; i++) { const p = [0, 1, 2].map((k) => [0, 1, 2].map((x) => (a[9 * i + 3 * k + x] + b[9 * i + 3 * k + x]) / 2)); const R0 = [0, 1, 2].map((x) => (MO * p[0][x] + MHy * (p[1][x] + p[2][x])) / MT), z = unit(sub([0, 1, 2].map((x) => (p[1][x] + p[2][x]) / 2), p[0])); let x = sub(p[1], p[2]); const q = dot(x, z); x = unit(x.map((v, k) => v - q * z[k])); mols.push({ R0, ax: [x, cross(z, x), z] }); }
  return { mols, body };
}
const I = (body) => [MO * body[0][2] ** 2 + 2 * MHy * body[1][2] ** 2, MO * body[0][2] ** 2 + 2 * MHy * (body[1][2] ** 2 + body[1][0] ** 2), 2 * MHy * body[1][0] ** 2];
function laid({ mols, body }, xi) { // xi: 6 numbers a molecule, travel along the axes of space, turnings about the molecule's own axes
  const out = new Float64Array(9 * n);
  for (let i = 0; i < n; i++) { const { R0, ax } = mols[i], t = xi.subarray(6 * i, 6 * i + 6), v = [0, 1, 2].map((x) => t[3] * ax[0][x] + t[4] * ax[1][x] + t[5] * ax[2][x]), th = Math.hypot(...v), u = th > 1e-12 ? v.map((x) => x / th) : [0, 0, 1], c = Math.cos(th), s = Math.sin(th);
    for (let k = 0; k < 3; k++) { const b = body[k], w = [0, 1, 2].map((x) => b[0] * ax[0][x] + b[1] * ax[1][x] + b[2] * ax[2][x]), uw = dot(u, w), cr = cross(u, w); for (let x = 0; x < 3; x++) out[9 * i + 3 * k + x] = R0[x] + t[x] + w[x] * c + cr[x] * s + u[x] * uw * (1 - c); } }
  return out;
}
const U = Array.from({ length: P }, (_, k) => Array.from({ length: P }, (_, s) => (k === 0 ? 1 / Math.sqrt(P) : k < P / 2 ? Math.sqrt(2 / P) * Math.cos(2 * Math.PI * k * s / P) : k === P / 2 ? (s % 2 ? -1 : 1) / Math.sqrt(P) : Math.sqrt(2 / P) * Math.sin(2 * Math.PI * k * s / P))));
const inst = []; for (let j = 0; j < d.frames.length; j += 2) inst.push([d.frames[j], d.frames[j + 1]]);
const axesOf = (r, i) => { const p = [0, 1, 2].map((k) => [r[9 * i + 3 * k], r[9 * i + 3 * k + 1], r[9 * i + 3 * k + 2]]), z = unit(sub([0, 1, 2].map((x) => (p[1][x] + p[2][x]) / 2), p[0])); let x = sub(p[1], p[2]); const q = dot(x, z); x = unit(x.map((v, k) => v - q * z[k])); return { ax: [x, cross(z, x), z], R0: [0, 1, 2].map((x) => (MO * p[0][x] + MHy * (p[1][x] + p[2][x])) / (MO + 2 * MHy)) }; };
// a molecule's own four widths squared
function own(a, b, mid) {
  return mid.mols.map(({ ax }, i) => { const A = axesOf(a, i), B = axesOf(b, i), t2 = [0, 1, 2].reduce((s, x) => s + ((A.R0[x] - B.R0[x]) / 2) ** 2, 0) / 3;
    // turn from b to a, R = sum over axes A_k B_k^T; its vector over two
    const R3 = [0, 1, 2].map((r) => [0, 1, 2].map((c) => A.ax[0][r] * B.ax[0][c] + A.ax[1][r] * B.ax[1][c] + A.ax[2][r] * B.ax[2][c])), tr = R3[0][0] + R3[1][1] + R3[2][2], th = Math.acos(Math.max(-1, Math.min(1, (tr - 1) / 2))), sn = Math.sin(th), v = sn > 1e-9 ? [R3[2][1] - R3[1][2], R3[0][2] - R3[2][0], R3[1][0] - R3[0][1]].map((x) => (x * th) / (2 * sn) / 2) : [0, 0, 0];
    return [t2, ...ax.map((e) => dot(e, v) ** 2)]; });
}
const wide = (om, m) => { const f = H * om / (2 * kT); return f < 1e-6 ? H * H / (12 * m * kT) : (kT / (m * om * om)) * (f / Math.tanh(f) - 1); };
const springOf = (w2, m) => { if (w2 >= wide(0, m) * (1 - 1e-7)) return 0; let lo = 0, hi = 400; for (let q = 0; q < 60; q++) { const x = (lo + hi) / 2; if (wide(x, m) > w2) lo = x; else hi = x; } return (lo + hi) / 2; };
for (const j of which) {
  if (!inst[j]) continue;
  const mid = middle(inst[j][0].r, inst[j][1].r), Im = I(mid.body), mass = [MO + 2 * MHy, ...Im].map((x) => x * 0.01), W2 = own(inst[j][0].r, inst[j][1].r, mid), om = W2.map((w) => w.map((x, a) => springOf(x, mass[a]))), kap = om.map((o) => o.map((x, a) => mass[a] * x * x));
  const v0 = V(laid(mid, new Float64Array(6 * n))), sides = [0, 1].map((k) => V(Float64Array.from(inst[j][k].r)));
  let coin = 0; const NC = Number(flag('--coins', 24)), wd = (i, a) => Math.sqrt(W2[i][a < 3 ? 0 : a - 2]);
  for (let q = 0; q < NC; q++) { const x = new Float64Array(6 * n); for (let i = 0; i < n; i++) for (let a = 0; a < 6; a++) x[6 * i + a] = wd(i, a) * (rnd() < 0.5 ? -1 : 1); coin += ((V(laid(mid, x)) + V(laid(mid, x.map((v) => -v)))) / 2 - v0) / NC; }
  const cnt = [3, 1, 1, 1], harm = kap.reduce((t, k, i) => t + k.reduce((s, x, a) => s + 0.5 * x * W2[i][a] * cnt[a], 0), 0) / n;
  const refInf = om.reduce((t, o) => t + o.reduce((s, x, a) => { const f = H * x / (2 * kT); return s + (f < 1e-9 ? 0 : kT * cnt[a] * Math.log(Math.sinh(f) / f)); }, 0), 0) / n;
  const refP = kap.reduce((t, k) => t + k.reduce((s, x, a) => { let l = 0; for (let q = 1; q < P; q++) l += 0.5 * kT * Math.log(1 + (x * H * H) / (mass[a] * P * P * kT * kT * 4 * Math.sin(Math.PI * q / P) ** 2)); return s + cnt[a] * l; }, 0), 0) / n;
  const sd = kap.map((kp) => Array.from({ length: P }, (_, k) => [0, 1, 2, 3].map((a) => (k === 0 ? 0 : Math.sqrt(1 / (((mass[a] * P * kT) / (H * H)) * 4 * Math.sin(Math.PI * k / P) ** 2 + kp[a] / (P * kT)))))));
  const rows = [], EPS = 0.03, scaled = !argv.includes('--free');
  for (let q = 0; q < M; q++) {
    const X = Array.from({ length: P }, () => new Float64Array(6 * n)); let tr = 0;
    for (let i = 0; i < n; i++) for (let a = 0; a < 6; a++) { const kd = a < 3 ? 0 : a - 2; for (let k = 1; k < P; k++) { const c = sd[i][k][kd] * gauss(); tr += 0.5 * kap[i][kd] * c * c / P; for (let s = 0; s < P; s++) X[s][6 * i + a] += c * U[k][s]; } }
    let A = 0, Ap = 0, Am = 0; for (let s = 0; s < P; s++) { A += (V(laid(mid, X[s])) - v0) / P; if (scaled) { Ap += V(laid(mid, X[s].map((v) => v * (1 + EPS)))) / P; Am += V(laid(mid, X[s].map((v) => v * (1 - EPS)))) / P; } }
    rows.push([A, tr / n, (Ap - Am) / (4 * EPS)]);
  }
  const mean = (f) => rows.reduce((t, r) => t + f(r), 0) / rows.length, mA = mean((r) => r[0]), mT = mean((r) => r[1]), mK = mean((r) => r[2]), mD = mA - mT, cv = (f, m0) => n * mean((r) => (f(r) - m0) * (r[0] - r[1] - mD)) * M / (M - 1), vD = cv((r) => r[0] - r[1], mD), cAD = cv((r) => r[0], mA), cKD = cv((r) => r[2], mK), c3 = n * n * mean((r) => (r[0] - r[1] - mD) ** 3);
  const F1 = (refP + mA - mT) - (refInf + coin - harm), F2 = -vD / (2 * kT), row = { file: file.split('/').pop(), j, ps: inst[j][0].ps, T, P, M, map: Boolean(map), v0, sides, coin, harm, refInf, refP, mA, mT, mK, vD, cAD, cKD, c3, F1, F2, dU: mA - coin - cAD / kT, dK: mK - coin - cKD / kT, rows }; appendFileSync(OUT, JSON.stringify(row) + '\n');
  console.log(`${row.file} ${row.ps} ps, ${P} copies: V ${v0.toFixed(3)}; raise by coins ${coin.toFixed(3)} (springs ${harm.toFixed(3)}), by the paths ${mA.toFixed(3)} (springs ${mT.toFixed(3)}, turned push ${mK.toFixed(3)}); FREE ENERGY less the walk's: first order ${F1.toFixed(3)}, second ${F2.toFixed(3)}, third ${(c3 / (6 * kT * kT)).toFixed(3)}; at the same middle potential ${row.dU.toFixed(3)}, kinetic ${row.dK.toFixed(3)}, whole ${(row.dU + row.dK).toFixed(3)} kJ/mol`);
}
