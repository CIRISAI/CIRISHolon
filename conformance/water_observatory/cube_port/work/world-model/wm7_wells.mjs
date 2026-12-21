// Which momenta are the beat's wells (beat = +1 or -1), found by 2x2 algebra on k-grids; then the same on the proto kernel.
// k is per cell; a step of n half-cells along a is the turn exp(-i (n k_a / 2) sigma_a).
import { load, view, rng } from './wmlib.mjs';
const HOPS = [[0,1],[1,1],[2,2],[1,1],[0,1],[1,1],[2,1],[0,2],[2,1],[1,1],[2,1],[0,1],[1,2],[0,1],[2,1]];
const qmul = (p, q) => [p[0]*q[0]-p[1]*q[1]-p[2]*q[2]-p[3]*q[3], p[0]*q[1]+p[1]*q[0]+p[2]*q[3]-p[3]*q[2], p[0]*q[2]-p[1]*q[3]+p[2]*q[0]+p[3]*q[1], p[0]*q[3]+p[1]*q[2]-p[2]*q[1]+p[3]*q[0]];
function beatQ(k, hops = HOPS) { let u = [1, 0, 0, 0]; for (const [a, n] of hops) { const t = [Math.cos(n * k[a] / 2), 0, 0, 0]; t[a + 1] = Math.sin(n * k[a] / 2); u = qmul(t, u); } return u; }
for (const G of [8, 12, 16, 24, 48]) {
  let plus = 0, minus = 0, fplus = 0, fminus = 0; const list = [];
  for (let a = 0; a < G; a++) for (let b = 0; b < G; b++) for (let c = 0; c < G; c++) {
    const k = [a, b, c].map((t) => 2 * Math.PI * t / G), u = beatQ(k), v = Math.hypot(u[1], u[2], u[3]);
    if (v < 1e-9) { if (u[0] > 0) plus++; else minus++; list.push([a, b, c, u[0] > 0 ? '+' : '-']); }
    const f = beatQ(k, HOPS.slice(0, 5)); if (Math.hypot(f[1], f[2], f[3]) < 1e-9) { if (f[0] > 0) fplus++; else fminus++; }
  }
  console.log(`k-grid 2 pi t / ${G}: beat wells ${plus + minus} (+1 at ${plus}, -1 at ${minus}); frame still points ${fplus + fminus} (+1 at ${fplus}, -1 at ${fminus})`);
  if (G === 12) console.log('  wells on the grid of 12 (t1,t2,t3,sign): ' + list.map((r) => r.join('')).join(' '));
}
// the same on the kernel: site wave number kappa = k / 2 = 2 pi n / L, so the k-grid of 12 is the lattice L = 24
const e = await load(), L = 24, rnd = rng(5);
async function echo(n, hops) { e.fd_init(L, 1, 0, -1 / 3, 0.25); e.rd_phase_reset(); const f = view(e); const chi = [rnd(), rnd(), rnd(), rnd()];
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const ph = 2 * Math.PI * (n[0] * x + n[1] * y + n[2] * z) / L, cs = Math.cos(ph), sn = Math.sin(ph), o = 12 * (x + L * (y + L * z));
    for (let s = 0; s < 2; s++) { f[o + 6 * s] = chi[2 * s] * cs - chi[2 * s + 1] * sn; f[o + 6 * s + 1] = chi[2 * s] * sn + chi[2 * s + 1] * cs; } }
  const start = Float64Array.from(f); e.rd_hop(hops); const g = view(e); let re = 0, im = 0, w = 0;
  for (let i = 0; i < g.length; i += 2) { re += start[i] * g[i] + start[i + 1] * g[i + 1]; im += start[i] * g[i + 1] - start[i + 1] * g[i]; w += start[i] ** 2 + start[i + 1] ** 2; }
  return [re / w, im / w]; }
let out = [];
for (const b of [[0,0,0],[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[0,1,1],[1,1,1]]) { const r = await echo(b.map((v) => 6 * v), 5); out.push(`${b.join('')}:${r[0].toFixed(12)}`); }
console.log('kernel, L=24, one frame, echo Re<start|now> at the eight corners k in {0,pi}^3: ' + out.join(' '));
let kp = 0, km = 0, worst = 0;
for (let a = 0; a < 12; a++) for (let b = 0; b < 12; b++) for (let c = 0; c < 12; c++) {
  const u = beatQ([a, b, c].map((t) => 2 * Math.PI * t / 12)); if (Math.hypot(u[1], u[2], u[3]) > 1e-9) continue;
  const r = await echo([a, b, c], 15); worst = Math.max(worst, Math.abs(Math.abs(r[0]) - 1), Math.abs(r[1])); if (r[0] > 0) kp++; else km++; }
console.log(`kernel, L=24, one beat, the wells of the grid of 12: echo +1 at ${kp}, -1 at ${km}, worst |echo| - 1 or imaginary part ${worst.toExponential(2)}`);
const r = await echo([1, 2, 5], 15); console.log('kernel, a mode that is not a well, n=(1,2,5): echo', r.map((v) => v.toFixed(6)).join(' '));
