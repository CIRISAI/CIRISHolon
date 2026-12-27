// Line three's own words on law 7 (on trial): the law on a few lone waters by the kernel's own pass, the field plain.
// Places are angstrom, energies kJ/mol. Nothing here is written into the tree.
import { readFileSync } from 'node:fs';
export const K = '/tmp/claude-0/s/584917408965/scratchpad/wt/tip/engine/kernel/';
export const [G, S, Y, GZ] = await Promise.all(['grow5s.mjs', 'scripts5s.mjs', 'grow5y.mjs', 'grow5z.mjs']
  .map((f) => import(K + f)));
export const moduleOf = () => new WebAssembly.Module(readFileSync(`${K}kernel_s5s.wasm`));
export const GAS = 0.0083144626, HB = 0.0635077993;   // kJ/mol/K; hbar in kJ/mol ps
export const MO = 15.9949146, MH = 1.00782503, M = MO + (2 * MH);
// an instance under law 7 for lone waters: no waves, clouds so wide that the field is plain (gate5s.mjs, S2); the
// far third stands at the head's strength
export function lone(mod, { c9 = true } = {}) {
  const m = G.lay(G.opened(mod), 7, S.OFF.waves);
  for (const w of ['RC', 'R1']) S.setWord(m, w, 1e6);
  if (!c9) S.setWord(m, 'c9', 0.0);
  const { E, L: A } = G.unitsOf(m), { head } = S.lawOf(m);
  // the body, angstrom, about its centre of mass: O at (0,0,zo), H at (+-x,0,zh)
  const x = head.arm * head.sin * A, up = head.arm * head.cos * A, zo = (-2 * MH * up) / M, zh = up + zo;
  return Object.assign(m, { E, A, body: { x, zo, zh, up } });
}
// n waters laid once; energy(r) reads the pass at the places r, nine coordinates a water, less the sheet's word
export function cluster(m, n) {
  const first = Array.from({ length: n }, (_, i) => [0, 0, 0, 0.76, 0, 0.59, -0.76, 0, 0.59].map((v, k) => v
    + (k % 3 === 0 ? 5 * i : 0)));
  GZ.layWaters(m, first);
  const at = S.R5, view = new Float64Array(m.u8.buffer, at, 9 * n), dt = G.passAt(m) && null;
  void dt;
  const sheet = m.X.j_sheet();
  return (r) => { view.set(r); G.passAt(m); return m.X.m_e_pot() - sheet; };
}
// a rigid water's nine coordinates from its centre c and its axes a (rows x, y, z), into f at o
export function put(body, c, a, f, o = 0) {
  const { x, zo, zh } = body;
  for (let y = 0; y < 3; y++) {
    f[o + y] = c[y] + (zo * a[6 + y]);
    f[o + 3 + y] = c[y] + (zh * a[6 + y]) + (x * a[y]);
    f[o + 6 + y] = c[y] + (zh * a[6 + y]) - (x * a[y]);
  }
  return f;
}
// the centre and the axes of a water of nine coordinates (its shape made the law's own)
export function rigidOf(body, r, o = 0) {
  const O = [r[o], r[o + 1], r[o + 2]], P = [r[o + 3], r[o + 4], r[o + 5]], Q = [r[o + 6], r[o + 7], r[o + 8]];
  const unit = (v) => { const l = Math.hypot(...v); return v.map((t) => t / l); };
  const z0 = unit(P.map((p, k) => (p + Q[k]) - (2 * O[k]))), d = P.map((p, k) => p - Q[k]);
  const on = d[0] * z0[0] + d[1] * z0[1] + d[2] * z0[2], xa = unit(d.map((t, k) => t - (on * z0[k])));
  const ya = [(z0[1] * xa[2]) - (z0[2] * xa[1]), (z0[2] * xa[0]) - (z0[0] * xa[2]), (z0[0] * xa[1]) - (z0[1] * xa[0])];
  const c = O.map((v, k) => (((MO * v) + (MH * (P[k] + Q[k]))) / M));
  return { c, a: [...xa, ...ya, ...z0] };
}
// axes a (rows x, y, z) turned by the vector v about the body's own axes. The axis is made a unit by its own length
// and the turned axes are made square again: a turn that trusts the axes' squareness grows its own rounding by
// (angle)² a turn, and a walk of 10^4 turns then shrinks the body.
export function spun(g, v) {
  const t = Math.hypot(v[0], v[1], v[2]);
  if (t === 0) return g.slice();
  let [a, b, d] = [0, 1, 2].map((k) => (v[0] * g[k]) + (v[1] * g[3 + k]) + (v[2] * g[6 + k]));
  const l = Math.hypot(a, b, d); a /= l; b /= l; d /= l;
  const cs = Math.cos(t), sn = Math.sin(t), o = 1 - cs, q = new Array(9);
  const n = [cs + (a * a * o), (a * b * o) - (d * sn), (a * d * o) + (b * sn), (a * b * o) + (d * sn),
    cs + (b * b * o), (b * d * o) - (a * sn), (a * d * o) - (b * sn), (b * d * o) + (a * sn), cs + (d * d * o)];
  for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) {
    q[(3 * k) + j] = (n[3 * j] * g[3 * k]) + (n[(3 * j) + 1] * g[(3 * k) + 1]) + (n[(3 * j) + 2] * g[(3 * k) + 2]);
  }
  return squared(q);
}
// axes made square: z a unit, x square to it, y their cross
export function squared(q) {
  let l = Math.hypot(q[6], q[7], q[8]); q[6] /= l; q[7] /= l; q[8] /= l;
  const on = (q[0] * q[6]) + (q[1] * q[7]) + (q[2] * q[8]);
  q[0] -= on * q[6]; q[1] -= on * q[7]; q[2] -= on * q[8];
  l = Math.hypot(q[0], q[1], q[2]); q[0] /= l; q[1] /= l; q[2] /= l;
  q[3] = (q[7] * q[2]) - (q[8] * q[1]); q[4] = (q[8] * q[0]) - (q[6] * q[2]); q[5] = (q[6] * q[1]) - (q[7] * q[0]);
  return q;
}
export const cpu = () => { const t = process.cpuUsage(); return (t.user + t.system) / 1e6; };

// The law on `count` waters, the first one moving as a rigid body, the others fixed: ev(c, a, g) lays the moving water
// at centre c with axes a, reads the pass and, where g is given, its six slopes: three of its place (kJ/mol/A) and
// three of its turning about its own axes (kJ/mol/rad). set(ws) lays the fixed waters anew.
export function among(mod, count, fixed) {
  const m = lone(mod), e = cluster(m, count), r = new Float64Array(9 * count), F = new Float64Array(m.u8.buffer, S.F5, 9 * count);
  let passes = 0;
  const set = (ws) => ws.forEach((w, j) => r.set(w, 9 * (j + 1)));
  set(fixed);
  const ev = (c, a, g) => {
    put(m.body, c, a, r, 0); const v = e(r); passes++;
    if (g) {
      let tx = 0, ty = 0, tz = 0; g[0] = g[1] = g[2] = 0;
      for (let q = 0; q < 3; q++) {
        const fx = F[3 * q], fy = F[(3 * q) + 1], fz = F[(3 * q) + 2];
        const x = r[3 * q] - c[0], y = r[(3 * q) + 1] - c[1], z = r[(3 * q) + 2] - c[2];
        g[0] -= fx; g[1] -= fy; g[2] -= fz; tx += (y * fz) - (z * fy); ty += (z * fx) - (x * fz); tz += (x * fy) - (y * fx);
      }
      for (let k = 0; k < 3; k++) g[3 + k] = -((tx * a[3 * k]) + (ty * a[(3 * k) + 1]) + (tz * a[(3 * k) + 2]));
    }
    return v;
  };
  return { ev, set, m, r, passes: () => passes };
}
