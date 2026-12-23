// Scale only (Math.sqrt, the file's unprojected sites, no SHAKE): SPEC_S5 section 3's pair energy on data/water_slab.txt
// with the contract's charges and with every site at the O row's -0.834 (the plant "H charge read from the O row").
import fs from 'node:fs';
const t = fs.readFileSync(process.argv[2], 'utf8').trim().split('\n');
const [L, floor, ceil, n] = t[1].trim().split(/\s+/).map(Number);
const r = []; for (let m = 0; m < n; m++) { const v = t[2 + m].trim().split(/\s+/).map(Number); for (let k = 0; k < 3; k++) r.push([v[3*k], v[3*k+1], v[3*k+2]]); }
const OH = 0.9572, RC = 6.0, C = 1389.354576, SIG = 3.15061, EPS = 0.6364, rc2 = RC*RC, RMOL = RC + 2*OH;
const x6 = (SIG/RC)**6, x12 = (SIG/RC)**12, vlj = 4*EPS*(x12 - x6), flj = 24*EPS*(2*x12 - x6)/RC;
const rnd = x => (Math.abs(x - Math.trunc(x)) >= 0.5 ? Math.trunc(x) + Math.sign(x) : Math.trunc(x));
function run(q) {
  let ep = 0, hb = 0; const F = r.map(() => [0, 0, 0]);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    const o = [0, 1, 2].map(d => r[3*i][d] - r[3*j][d]); const sh = [L*rnd(o[0]/L), L*rnd(o[1]/L), 0];
    const oo = [o[0]-sh[0], o[1]-sh[1], o[2]]; if (oo[0]**2 + oo[1]**2 + oo[2]**2 >= RMOL*RMOL) continue;
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const d = [0, 1, 2].map(k => r[3*i+a][k] - r[3*j+b][k] - sh[k]); const r2 = d[0]*d[0] + d[1]*d[1] + d[2]*d[2];
      if (r2 >= rc2) continue; const inv = 1/Math.sqrt(r2), rr = r2*inv, qq = C*q[a]*q[b];
      let e = qq*((inv - 1/RC) + (rr - RC)/rc2), k = qq*inv*(inv*inv - 1/rc2);
      if (a === 0 && b === 0) { const s2 = SIG*SIG/r2, s6 = s2*s2*s2; e += 4*EPS*(s6*s6 - s6) - vlj + (rr - RC)*flj; k += 24*EPS*(2*s6*s6 - s6)/r2 - flj*inv; }
      ep += e; for (let c = 0; c < 3; c++) { F[3*i+a][c] += k*d[c]; F[3*j+b][c] -= k*d[c]; }
    }
  }
  // the largest molecular (centre-of-mass) force
  let fmax = 0; for (let m = 0; m < n; m++) { const f = [0, 1, 2].map(c => F[3*m][c] + F[3*m+1][c] + F[3*m+2][c]); fmax = Math.max(fmax, Math.hypot(...f)); }
  return { ep, fmax };
}
for (const [name, q] of [['contract', [-0.834, 0.417, 0.417]], ['plant', [-0.834, -0.834, -0.834]]]) {
  const { ep, fmax } = run(q); console.log(name, 'epot', ep.toFixed(1), 'kJ/mol; largest molecular force', fmax.toFixed(1), 'kJ/mol/A');
}
console.log('3 k_B T per molecule at 300 K', (3*0.0083144626*300).toFixed(3), 'kJ/mol; n', n);
