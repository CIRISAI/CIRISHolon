// eight.mjs -- the gap of the beat's map on the spin's Bloch vector, sigma_min(1 - T), at the eight momenta with every
// k_a equal to 0 or pi, for each reader. (pauli, PV, sminSym are copied from gk.mjs.)
// Also: the cumulative share of modes with a gap below g, from the saved offset-grid run out_gk_offset.txt.
import { readFileSync } from 'node:fs';
import { SCHED, beatSuper } from './rw_lib.mjs';
const PV = [[1, 0, 0, 0, 0, 0, 1, 0], [0, 0, 1, 0, 1, 0, 0, 0], [0, 0, 0, -1, 0, 1, 0, 0], [1, 0, 0, 0, 0, 0, -1, 0]];
function pauli(S, M) {
  for (let mu = 0; mu < 4; mu++) for (let nu = 0; nu < 4; nu++) {
    let xr = 0, xi = 0;
    for (let i = 0; i < 4; i++) {
      let yr = 0, yi = 0;
      for (let j = 0; j < 4; j++) { const p = 2 * (4 * i + j); const vr = PV[nu][2 * j], vi = PV[nu][2 * j + 1]; yr += S[p] * vr - S[p + 1] * vi; yi += S[p] * vi + S[p + 1] * vr; }
      const cr = PV[mu][2 * i], ci = -PV[mu][2 * i + 1];
      xr += cr * yr - ci * yi; xi += cr * yi + ci * yr;
    }
    M[2 * (4 * mu + nu)] = xr / 2; M[2 * (4 * mu + nu) + 1] = xi / 2;
  }
}
function sminSym(B) {
  const [a, d, e, , b, f, , , c] = B;
  const p1 = d * d + e * e + f * f, q = (a + b + c) / 3;
  if (p1 < 1e-300) return Math.min(a, b, c);
  const p2 = (a - q) ** 2 + (b - q) ** 2 + (c - q) ** 2 + 2 * p1, p = Math.sqrt(p2 / 6);
  const b11 = (a - q) / p, b22 = (b - q) / p, b33 = (c - q) / p, b12 = d / p, b13 = e / p, b23 = f / p;
  let r = (b11 * (b22 * b33 - b23 * b23) - b12 * (b12 * b33 - b23 * b13) + b13 * (b12 * b23 - b22 * b13)) / 2;
  r = Math.max(-1, Math.min(1, r));
  return q + 2 * p * Math.cos(Math.acos(r) / 3 + 2 * Math.PI / 3);
}
function gap(k, sch) {
  const S0 = new Float64Array(32), M0 = new Float64Array(32);
  beatSuper(k, k, sch, S0); pauli(S0, M0);
  const A = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (r === c ? 1 : 0) - M0[2 * (4 * (r + 1) + (c + 1))]));
  const B = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { let s = 0; for (let m = 0; m < 3; m++) s += A[3 * m + r] * A[3 * m + c]; B[3 * r + c] = s; }
  return Math.sqrt(Math.max(0, sminSym(B)));
}
const names = ['bit', 'fresh60', 'fresh12', 'engine', 'kept12'];
console.log('gap sigma_min(1 - T) of the beat\'s map at the eight momenta with every k_a in {0, pi}, and at one generic momentum');
console.log('k / pi           ' + names.map((n) => n.padStart(11)).join(' '));
const pts = []; for (const a of [0, 1]) for (const b of [0, 1]) for (const c of [0, 1]) pts.push([a, b, c]);
for (const p of pts) console.log(`(${p.join(',')})          ${names.map((n) => gap(p.map((v) => v * Math.PI), SCHED[n]()).toExponential(3).padStart(11)).join(' ')}`);
const g = [0.9, -2.1, 0.4];
console.log(`k = (${g.join(', ')}) ${names.map((n) => gap(g, SCHED[n]()).toExponential(3).padStart(11)).join(' ')}`);
// the frame reader's gap on the colour diagonal next to the origin, and next to (pi, pi, pi)
console.log('\nfresh12 and kept12 on the colour diagonal k = kappa (1,1,1): gap, and gap / kappa^6');
for (const kap of [0.3927, 0.1963, 0.0982, 0.0491]) console.log(`  kappa = ${kap.toFixed(4)}: fresh12 ${gap([kap, kap, kap], SCHED.fresh12()).toExponential(3)} (${(gap([kap, kap, kap], SCHED.fresh12()) / kap ** 6).toFixed(4)}), kept12 ${gap([kap, kap, kap], SCHED.kept12()).toExponential(3)} (${(gap([kap, kap, kap], SCHED.kept12()) / kap ** 6).toFixed(4)}), engine ${gap([kap, kap, kap], SCHED.engine()).toExponential(3)} (/kappa^4: ${(gap([kap, kap, kap], SCHED.engine()) / kap ** 4).toFixed(4)}), fresh60 ${gap([kap, kap, kap], SCHED.fresh60()).toExponential(3)} (/kappa^2: ${(gap([kap, kap, kap], SCHED.fresh60()) / kap ** 2).toFixed(4)}), bit ${gap([kap, kap, kap], SCHED.bit()).toExponential(3)} (/kappa^2: ${(gap([kap, kap, kap], SCHED.bit()) / kap ** 2).toFixed(4)})`);
// cumulative share of modes below a gap, from the saved offset-grid run
console.log('\nshare of modes with gap below g, offset grid (0.5, 0.29, 0.83), from out_gk_offset.txt: share (share / g)');
const txt = readFileSync(new URL('./out_gk_offset.txt', import.meta.url), 'utf8').split('\n'); let N = 0, name = '';
for (const line of txt) {
  const m = line.match(/grid N=(\d+)/); if (m) N = Number(m[1]);
  if (line.startsWith('## ')) name = line.slice(3).split(':')[0];
  const h = line.match(/>=1: (.*)$/);
  if (h && (name === 'engine' || name === 'kept12')) {
    const c = h[1].split(',').map(Number), tot = c.reduce((a, b) => a + b, 0); let cum = 0; const out = [];
    for (const [i, gg] of [[0, 1e-4], [1, 1e-3], [2, 1e-2]]) { cum += c[i]; out.push(`g=${gg}: ${cum} of ${tot} = ${(cum / tot).toExponential(3)} (${(cum / tot / gg).toFixed(2)})`); }
    console.log(`  ${name.padEnd(7)} N=${N}: ${out.join('; ')}`);
  }
}
