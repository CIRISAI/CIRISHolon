// Station IV prototype, Theorem 2.7 as a read of the kernel's two buffers.
// Copy c carries the plane wave of mode sigma^c(n) (sigma turns the axes one place). After each hop the turn the step gave copy c is
//   t_c = (1/2) sum_sites |psi_new - psi_old|^2 / sum_sites |psi|^2     (= 1 - cos(w kappa_a) on a plane wave)
// with psi_old still in the kernel's other buffer. Shares: lone = cum_c(p) / cum_c(15); group = sum_c cum_c(p) / sum_c cum_c(15).
import { load, view, other, rng } from './wmlib.mjs';
for (const [L, n] of [[12, [1, 2, 5]], [12, [1, 0, 0]], [18, [2, 3, 7]], [24, [5, 3, 11]]]) {
  const e = await load(); e.fd_init(L, 1, 0, -1 / 3, 0.25); e.rd_phase_reset();
  const rnd = rng(31 + L), f = view(e);
  const modes = [n, [n[2], n[0], n[1]], [n[1], n[2], n[0]]];   // sigma k = (k3, k1, k2)
  for (let c = 0; c < 3; c++) { const chi = [rnd(), rnd(), rnd(), rnd()], m = modes[c];
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const ph = 2 * Math.PI * (m[0] * x + m[1] * y + m[2] * z) / L, cs = Math.cos(ph), sn = Math.sin(ph), o = 12 * (x + L * (y + L * z));
      for (let s = 0; s < 2; s++) { f[o + 6 * s + 2 * c] = chi[2 * s] * cs - chi[2 * s + 1] * sn; f[o + 6 * s + 2 * c + 1] = chi[2 * s] * sn + chi[2 * s + 1] * cs; } } }
  const cum = [[0], [0], [0]];
  for (let h = 1; h <= 15; h++) {
    e.rd_hop(1); const a = view(e), b = other(e);
    for (let c = 0; c < 3; c++) { let d = 0, w = 0;
      for (let i = 0; i < a.length; i += 12) for (let s = 0; s < 2; s++) for (let q = 0; q < 2; q++) { const j = i + 6 * s + 2 * c + q; d += (a[j] - b[j]) ** 2; w += a[j] ** 2; }
      cum[c].push(cum[c][h - 1] + 0.5 * d / w); }
  }
  const tot = cum.map((v) => v[15]), T = tot[0] + tot[1] + tot[2];
  console.log(`\nL=${L} mode n=(${n}) and its two turns; beat's turn of each copy: ${tot.map((v) => v.toFixed(12)).join(' ')}`);
  for (const p of [3, 5, 7, 10, 15]) console.log(`  after ${String(p).padStart(2)} steps: lone shares ${cum.map((v, c) => (v[p] / tot[c]).toFixed(6)).join(' ')}   group of three ${((cum[0][p] + cum[1][p] + cum[2][p]) / T).toFixed(15)}`);
}
