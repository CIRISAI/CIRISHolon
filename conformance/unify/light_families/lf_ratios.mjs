// LIGHT-FAMILIES (campaign 131, 135): the ratios of the six-spin form's six levels, read from TURN-SPREAD-1's own level
// files (sixspin_axes.mjs lev output: rows `<key> rate_1 .. rate_6 (ascending, hex) <converged>`), set beside the measured
// Yukawa ratios at the join (arXiv:2510.01312v2 Table 6, tan beta = 50, as RANK_RATIO1_STAKE.md quotes it).
//   node lf_ratios.mjs <label>=<file.flev>[,<file.flev>..] ...
// Per file: medians over modes of rate_k / rate_6 (k = 1..5), of r = rate_1 / median(rate_2..rate_5), of rate_1 / rate_5,
// and of the light sum over rate_6. A label with several files pools their modes.
import { readFileSync } from 'node:fs';
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const e = (x) => x.toExponential(4);
// measured Yukawas at M_GUT = 2e16 GeV, M_SUSY = 3 TeV, tan beta = 50 (Table 6), units folded in
const Y = { u: 2.79e-6, c: 1.41e-3, t: 0.5312, d: 0.59e-5, s: 1.18e-4, b: 0.766e-2, e: 2.4248e-6, mu: 5.1104e-4, tau: 1.0089e-2 };
const MEAS = [['c/t', Y.c / Y.t], ['s/b', Y.s / Y.b], ['mu/tau', Y.mu / Y.tau], ['u/c', Y.u / Y.c], ['d/s', Y.d / Y.s], ['e/mu', Y.e / Y.mu]];
const rows = {};
for (const arg of process.argv.slice(2)) {
  const [label, files] = arg.split('=');
  const R = [];
  for (const f of files.split(',')) for (const line of readFileSync(f, 'utf8').split('\n').filter(Boolean)) {
    const w = line.split(' '); if (w[7] !== '1') throw new Error(`${f}: mode ${w[0]} not converged`);
    R.push(w.slice(1, 7).map(fx));
  }
  const rho = [0, 1, 2, 3, 4].map((k) => med(R.map((x) => x[k] / x[5])));
  const rr = R.map((x) => x[0] / med(x.slice(1, 5)));
  const r15 = R.map((x) => x[0] / x[4]);
  const sum = R.map((x) => (x[0] + x[1] + x[2] + x[3] + x[4]) / x[5]);
  rows[label] = { rho, r: med(rr), rmin: Math.min(...rr), rmax: Math.max(...rr), r15: med(r15), r15min: Math.min(...r15), sum: med(sum), heavy: med(R.map((x) => x[5])), n: R.length };
  console.log(`${label}: ${R.length} modes; heavy rate median ${e(rows[label].heavy)}; rate_k/rate_6 medians ${rho.map(e).join(' ')}; r = rate_1/median(rate_2..5) median ${e(med(rr))} (${e(Math.min(...rr))} to ${e(Math.max(...rr))}); rate_1/rate_5 median ${e(med(r15))} least ${e(Math.min(...r15))}; light sum / heavy median ${e(med(sum))}`);
}
console.log('measured at the join (Table 6, tan beta 50): ' + MEAS.map(([n, v]) => `${n} ${e(v)} (squared ${e(v * v)})`).join('; '));
