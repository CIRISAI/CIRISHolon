// Scratch: every steam and liquid node of the sheet against IAPWS-95 computed here (iapws95.mjs), and the two ends of
// every boiling tie-line against each other.   node t_fluid.mjs <sheet.json>
import { readFileSync } from 'node:fs';
import { state, sound2, CHECK } from './iapws95.mjs';
const S = JSON.parse(readFileSync(process.argv[2] || 'sheet5.json', 'utf8')), N = S.nodes, E = S.els;
for (const [T, rho, p, s] of CHECK) { const q = state(rho, T); if (Math.abs(q.p / 1e6 / p - 1) > 5e-9 || Math.abs(q.s / 1e3 / s - 1) > 5e-9) throw new Error('the check values do not come out'); }
// which nodes are fluid: a one-phase element's nodes carry its phase; a lens's side a-b carries phase a and its side d-c phase b
const ph = new Int8Array(N.length).fill(-1), lineP = new Uint8Array(N.length);
for (const e of E) {
  if (e.k === 0) for (const n of e.n) if (n >= 0) { if (ph[n] >= 0 && ph[n] !== e.a && !(ph[n] <= 1 && e.a <= 1)) throw new Error('a node in two phases'); ph[n] = e.a; }
  if (e.k === 1) { for (const [n, q] of [[e.n[0], e.a], [e.n[1], e.a], [e.n[3], e.b], [e.n[2], e.b]]) { if (ph[n] >= 0 && ph[n] !== q && !(ph[n] <= 1 && q <= 1)) throw new Error('a node in two phases'); ph[n] = q; lineP[n] = 1; } }
  if (e.k === 2) { [e.a, e.b, e.c].forEach((q, j) => { const n = e.n[j]; if (ph[n] >= 0 && ph[n] !== q) throw new Error('a node in two phases'); ph[n] = q; lineP[n] = 1; }); }
}
let nf = 0, wp = 0, wpAt = '', wu = 0, wuAt = '', wpl = 0, wplAt = '', nl = 0, c2neg = 0, c2min = 1e99;
for (let i = 0; i < N.length; i++) {
  if (ph[i] !== 0 && ph[i] !== 1) continue; const [v, u, T, p] = N[i], q = state(1 / v, T); nf++;
  // a node on a line carries the line's pressure (the two phases' own pressures agree there to the solver's width)
  const dp = Math.abs(q.p - p) / q.pScale, du = Math.abs(q.u - u) / (Math.abs(u) + 461.5 * T);
  if (lineP[i]) { nl++; if (dp > wpl) { wpl = dp; wplAt = `node ${i}: T ${T} K, ${1 / v} kg/m3, sheet ${p} Pa, here ${q.p}`; } }
  else if (dp > wp) { wp = dp; wpAt = `node ${i}: T ${T} K, ${1 / v} kg/m3, sheet ${p} Pa, here ${q.p}`; }
  if (du > wu) { wu = du; wuAt = `node ${i}: T ${T} K, ${1 / v} kg/m3, sheet ${u} J/kg, here ${q.u}`; }
  const c2 = sound2(1 / v, T); if (c2 < c2min) c2min = c2; if (!(c2 > 0)) c2neg++;
}
console.log(`${nf} steam and liquid nodes, ${nl} of them on a line`);
console.log(`pressure, as a share of the size of the terms it is summed from: off a line ${wp.toExponential(2)} at most (${wpAt}); on a line ${wpl.toExponential(2)} (${wplAt})`);
console.log(`energy, as a share of |u| + R T: ${wu.toExponential(2)} at most (${wuAt})`);
console.log(`the source's own sound speed squared at the nodes: smallest ${c2min.toExponential(3)} m2/s2, not above zero at ${c2neg}`);
let nb = 0, wg = 0, wgAt = '';
for (const e of E) { if (e.k !== 1 || e.a !== 0 || e.b !== 1) continue; for (const [x, y] of [[e.n[0], e.n[3]], [e.n[1], e.n[2]]]) { const a = N[x], b = N[y], qa = state(1 / a[0], a[2]), qb = state(1 / b[0], b[2]); nb++;
  const dg = Math.abs(qa.g - qb.g) / (461.5 * a[2]); if (dg > wg) { wg = dg; wgAt = `T ${a[2]} K`; } } }
console.log(`${nb} ends of boiling tie-lines: the two phases' Gibbs energies differ by ${wg.toExponential(2)} of R T at most (${wgAt})`);
