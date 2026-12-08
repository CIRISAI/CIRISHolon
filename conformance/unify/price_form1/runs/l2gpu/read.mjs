// PRICE-FORM-1's read on the GPU lane's levels (amendment 3): the frozen rule of the stake (ii)-(iii) and amendment 2's
// G-MODE, on the axis means I3..I6 from L2. Inputs: the lane's records of P at levels 3, 4 (the gate rows), 5 and 6.
import fs from 'fs';
const [f3, f4, f5, f6] = process.argv.slice(2);
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const r = [J(f3), J(f4), J(f5), J(f6)];
const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const I = r.map((j) => mean(j.pv));
const [I3, I4, I5, I6] = I;
const Istar = -(16 / 9) * Math.PI * Math.log(3);
const toA = (i) => -2 * i / (Math.PI * Math.log(3));
const D_FP = -1.0738e-4, D_dir = 3.5588e-5;
const d34 = I4 - I3, d45 = I5 - I4, d56 = I6 - I5, q = d45 / d34, qp = d56 / d45;
const ait = (a, b, c) => { const dd1 = b - a, dd2 = c - b, qq = dd2 / dd1; return { qq, inf: c + dd2 * qq / (1 - qq) }; };
const A345 = ait(I3, I4, I5), A456 = ait(I4, I5, I6);
const s5 = Math.max(...r[2].pv) - Math.min(...r[2].pv);
const c5 = mean(r[2].core);
const eExt = Math.abs(d45 * q / (1 - q));
const E = eExt + Math.abs(D_FP) + Math.abs(D_dir) + s5 + Math.abs(c5);
const Iinf = A345.inf, delta = Math.abs(Iinf - Istar), delta4 = Math.abs(Iinf - I4);
const audits = r.map((j) => !!(j.audit && j.audit.coverage.ok && j.audit.volume.ok && j.audit.quadrupole.ok) && !j.void);
const gates = {
  'G-COUNT5 (311,904 directions, 140,356,800 points)': r[2].dirs === 311904 && r[2].points === 140356800,
  'level 6 count (418,176 directions, 195,706,368 points)': r[3].dirs === 418176 && r[3].points === 195706368,
  'G-F5 volume to 1e-8': Math.abs(r[2].vol - 4.95968318) < 1e-8,
  'G-F5 quadrupole below 1e-10': r[2].quad.every((x) => Math.abs(x) < 1e-10),
  'G-AX5 axis spread of X below 1e-7': Math.max(...r[2].x) - Math.min(...r[2].x) < 1e-7,
  'G-L2 (iii) audit green on levels 5 and 6': audits[2] && audits[3],
};
const gmode = Math.abs(A456.inf - A345.inf) <= E && qp > 0 && qp < 1;
console.log('I3..I6 (axis means):', I.map((x) => x.toFixed(10)).join(', '));
console.log(`d34 ${d34.toExponential(5)} d45 ${d45.toExponential(5)} d56 ${d56.toExponential(5)}; q = d45/d34 ${q.toFixed(5)}; q' = d56/d45 ${qp.toFixed(5)}`);
console.log(`Aitken (3,4,5): I_inf ${A345.inf.toFixed(10)}, A_inf ${toA(A345.inf).toFixed(7)}; Aitken (4,5,6): I_inf ${A456.inf.toFixed(10)}, A_inf ${toA(A456.inf).toFixed(7)}`);
console.log(`E = ${E.toExponential(4)} (in A ${(0.57948 * E).toExponential(4)}): extrapolation ${eExt.toExponential(3)}, |D_FP| ${Math.abs(D_FP).toExponential(3)}, |D_dir| ${Math.abs(D_dir).toExponential(3)}, s5 ${s5.toExponential(3)}, |c5| ${Math.abs(c5).toExponential(3)}`);
console.log(`I* (32/9) ${Istar.toFixed(10)}; delta = |I_inf - I*| ${delta.toExponential(4)}; delta4 = |I_inf - I4| ${delta4.toExponential(4)}`);
for (const [k, v] of Object.entries(gates)) console.log(`GATE ${k}: ${v ? 'PASS' : 'FAIL'}`);
console.log(`G-MODE: |Aitken(4,5,6) - Aitken(3,4,5)| ${Math.abs(A456.inf - A345.inf).toExponential(3)} against E ${E.toExponential(3)}, q' ${qp.toFixed(4)} in (0,1): ${gmode ? 'PASS' : 'FAIL'}`);
console.log('printed beside, not used: the second instrument\'s quoted values -6.14191, -6.13887, -6.13734 ("quoted in the record, run record not on main")');
let branch;
if (!Object.values(gates).every(Boolean)) branch = 'NOT READ';
else if (!gmode || q <= 0 || q >= 1 || (delta <= E && delta4 <= E)) branch = 'NOT-PINNED';
else if (delta <= E && delta4 > E) branch = 'CONVERGES-TO-32/9';
else branch = 'CONVERGES-ELSEWHERE';
console.log(`BRANCH: ${branch}` + (branch === 'CONVERGES-ELSEWHERE' ? ` (A_inf ${toA(Iinf).toFixed(7)} +- ${(0.57948 * E).toExponential(3)} is the number our cut pays)` : ''));
