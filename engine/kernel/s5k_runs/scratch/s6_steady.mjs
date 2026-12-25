// Scratch: steady conduction along x in the liquid film: a hot strip and a cold strip held by the host, the heat each
// takes counted, the temperature read by column.
//   node s6_steady.mjs <Thot> <Tcold> <half width A> <ps to settle> <ps measured> [nbins]
import { open, wrap, KB } from './klib.mjs';
const Th = +process.argv[2], Tc = +process.argv[3], hw = +process.argv[4], pw = +process.argv[5], pm = +process.argv[6], NB = +(process.argv[7] || 16);
const S = open(6), { X, n, L } = S;
X.m_set_bath(1, 0.5 * (Th + Tc), 0.5);
for (let k = 0; k < 2000; k += 200) X.m_advance(200);
X.m_set_bath(0, 300, 0.5);
const heat = [0, 0];
function hold() {
  const zone = [[], []];
  for (let m = 0; m < n; m++) { const x = wrap(S.pos(m, 0, 0), L); const dh = Math.min(x, L - x), dc = Math.abs(x - L / 2); if (dh < hw) zone[0].push(m); else if (dc < hw) zone[1].push(m); }
  for (let z = 0; z < 2; z++) { let ke = 0; for (const m of zone[z]) ke += S.ke(m); const T = 2 * ke / (6 * KB * zone[z].length), lam = Math.sqrt((z === 0 ? Th : Tc) / T); for (const m of zone[z]) S.scale(m, lam); heat[z] += ke * (lam * lam - 1); }
}
const ns = Math.round(pw / 0.0025), nm = Math.round(pm / 0.0025);
for (let k = 0; k < ns; k++) { X.m_advance(1); hold(); }
heat[0] = heat[1] = 0;
const bke = new Float64Array(NB), bn = new Float64Array(NB); let sE = 0;
const half = [[0, 0], [0, 0]];
for (let k = 0; k < nm; k++) {
  X.m_advance(1); hold();
  for (let m = 0; m < n; m++) { const b = Math.min(NB - 1, Math.floor(wrap(S.pos(m, 0, 0), L) / L * NB)); bke[b] += S.ke(m); bn[b]++; }
  if (k === nm / 2 - 1) { half[0] = heat.slice(); }
}
const T = Array.from(bke, (v, b) => 2 * v / (6 * KB * bn[b]));
console.log(`strips ${Th} K at x = 0 and ${Tc} K at x = L/2, half width ${hw} A, L ${L.toFixed(3)}; ${pm} ps measured after ${pw} ps`);
console.log('column temperature (K): ' + T.map((t) => t.toFixed(1)).join(' '));
console.log('column count (molecules): ' + Array.from(bn, (c) => (c / nm).toFixed(1)).join(' '));
const P = [heat[0] / pm, -heat[1] / pm];
console.log(`heat put in at the hot strip ${P[0].toFixed(2)} kJ/mol/ps, taken at the cold strip ${P[1].toFixed(2)}; first half ${(half[0][0] / (pm / 2)).toFixed(2)} and ${(-half[0][1] / (pm / 2)).toFixed(2)}`);
// slope from the columns clear of both strips, both sides folded
const w = L / NB, pts = [];
for (let b = 0; b < NB; b++) { const xc = (b + 0.5) * w, dh = Math.min(xc, L - xc), dc = Math.abs(xc - L / 2); if (dh > hw + w && dc > hw + w) pts.push([dh, T[b]]); }
let sx = 0, sy = 0, sxx = 0, sxy = 0; for (const [x, y] of pts) { sx += x; sy += y; sxx += x * x; sxy += x * y; } const c = pts.length, slope = (c * sxy - sx * sy) / (c * sxx - sx * sx);
const Pm = 0.5 * (P[0] + P[1]);
for (const cl of [0.075, 0.088]) console.log(`slope ${slope.toFixed(3)} K/A over ${c} columns; alpha = P L / (2 N c |slope|) with c ${cl}: ${(Pm * L / (2 * n * cl * Math.abs(slope))).toFixed(2)} A^2/ps`);
process.exit(0);
