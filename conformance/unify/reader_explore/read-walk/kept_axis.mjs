// kept_axis.mjs -- the kept reader's beat is an even mixture of two walks, W+ and W- (the reader's sigma_x = +1, -1):
//   W_eps(k) = prod_s exp(-i eps theta_s A) U_s(k).
// The beat's map on the spin's Bloch vector, T = (R(W+) + R(W-)) / 2, keeps a vector exactly when W+ and W- turn about
// one axis. This program looks for momenta where they do (two conditions on three momenta: a curve is expected).
import { HOPS, R3 } from './rw_lib.mjs';
const mul = (a, b) => [0, 1, 2, 3].map((i) => { const r = i >> 1, c = i & 1; const x = [0, 0]; for (let m = 0; m < 2; m++) { const p = a[2 * r + m], q = b[2 * m + c]; x[0] += p[0] * q[0] - p[1] * q[1]; x[1] += p[0] * q[1] + p[1] * q[0]; } return x; });
const I2 = [[1, 0], [0, 0], [0, 0], [1, 0]];
const Aop = [[R3, 0], [R3, -R3], [R3, R3], [-R3, 0]];
const hopU = (a, phi) => { const c = Math.cos(phi), s = Math.sin(phi); return a === 0 ? [[c, 0], [0, -s], [0, -s], [c, 0]] : a === 1 ? [[c, 0], [-s, 0], [s, 0], [c, 0]] : [[c, -s], [0, 0], [0, 0], [c, s]]; };
const rotA = (ang) => { const c = Math.cos(ang), s = Math.sin(ang); return Aop.map((z, i) => [c * I2[i][0] + s * z[1], -s * z[0] + c * I2[i][1]]); };
const quat = (W) => [(W[0][0] + W[3][0]) / 2, -(W[1][1] + W[2][1]) / 2, -(W[1][0] - W[2][0]) / 2, -(W[0][1] - W[3][1]) / 2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
function branchW(k, eps, thetas) { let W = I2; HOPS.forEach(([a, n], s) => { W = mul(hopU(a, n * k[a] / 2), W); if (thetas[s] !== 0) W = mul(rotA(eps * thetas[s]), W); }); return W; }
const each = (v) => new Array(15).fill(v), frameTh = (v) => each(0).map((_, i) => (i % 5 === 4 ? v : 0));
function mis(k, th) { // sin of the angle between the two branches' axes, and the two turning angles' sines
  const qp = quat(branchW(k, 1, th)), qm = quat(branchW(k, -1, th)); const vp = qp.slice(1), vm = qm.slice(1);
  const c = cross(vp, vm); return { s: Math.hypot(...c) / (Math.hypot(...vp) * Math.hypot(...vm)), ap: Math.hypot(...vp), am: Math.hypot(...vm) };
}
function minimise(k0, th) { // coordinate-free descent on s^2 by a shrinking pattern search
  let k = k0.slice(), f = mis(k, th).s, step = 0.05;
  for (let it = 0; it < 4000 && step > 1e-15; it++) {
    let better = false;
    for (let a = 0; a < 3; a++) for (const sg of [1, -1]) { const q = k.slice(); q[a] += sg * step; const g = mis(q, th).s; if (g < f) { f = g; k = q; better = true; } }
    if (!better) step /= 2;
  }
  return { k, f, ...mis(k, th) };
}
for (const [label, th, starts] of [["engine's reader (kept, pi/60 after every step)", each(Math.PI / 60), [[-1.3744, 1.2161, -0.8077], [-0.8836, 1.8241, -1.6042], [-1.7671, 2.4701, 2.2894]]], ['kept, pi/12 once a frame', frameTh(Math.PI / 12), [[2.9452, -0.8783, -2.5093], [2.8471, 0.8423, 2.5192]]]]) {
  console.log(label);
  for (const k0 of starts) {
    const r = minimise(k0, th);
    console.log(`  from (${k0.map((v) => v.toFixed(4)).join(', ')}): sin(angle between axes) ${mis(k0, th).s.toExponential(2)} -> ${r.f.toExponential(2)} at k = (${r.k.map((v) => v.toFixed(6)).join(', ')}); |sin| of the two half-turns ${r.ap.toFixed(4)}, ${r.am.toFixed(4)}`);
    // follow the zero set: fix k_3 a little away and search again in the other two
    const pts = [];
    for (const dz of [0.02, 0.04]) { let k1 = r.k.slice(); k1[2] += dz; let f = mis(k1, th).s, step = 0.02; for (let it = 0; it < 4000 && step > 1e-15; it++) { let better = false; for (let a = 0; a < 2; a++) for (const sg of [1, -1]) { const q = k1.slice(); q[a] += sg * step; const g = mis(q, th).s; if (g < f) { f = g; k1 = q; better = true; } } if (!better) step /= 2; } pts.push(`k3+${dz}: (${k1.map((v) => v.toFixed(5)).join(', ')}) s=${f.toExponential(1)}`); }
    console.log('    the zero set continues: ' + pts.join(' ; '));
  }
}
