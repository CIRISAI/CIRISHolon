// Item 4: the reader's phase on the tier map, and the tiers the paper names.
import * as R from './fdref.mjs';
const K = await R.loadKernel();
const AX = 'XYZ', odd = (p) => p.filter((x) => ((x % 2) + 2) % 2 === 1).length;
// (i) the mover's path: fine hops inside one tier-1 frame
console.log('== (i) one fine beat = one tier-1 frame. Mover (forward piece) displacement after n fine hops, in fine sites and in coarse sites.');
const P = [[0, 0, 0]]; for (const [a, w] of R.HOPS) { const p = P[P.length - 1].slice(); p[a] += w; P.push(p); }
const PC = [[0, 0, 0]]; for (const [a, w] of R.HOPS.slice(0, 5)) { const p = PC[PC.length - 1].slice(); p[a] += w; PC.push(p); } // coarse frame 0, coarse sites
const wsum = [0]; for (const [, w] of R.HOPS) wsum.push(wsum[wsum.length - 1] + w);
const rows = [];
for (let n = 0; n <= 15; n++) {
  const blk = P[n].map((x) => Math.floor(x / 3));
  rows.push({ 'fine hop n': n, hop: n ? AX[R.HOPS[n - 1][0]] + R.HOPS[n - 1][1] : '', 'p(n) fine': P[n].join(','), 'p(n)/3 coarse': P[n].map((x) => (x / 3).toFixed(2)).join(','), 'block floor(p/3)': blk.join(','), 'odd(block)': odd(blk), 'weight done': wsum[n] + '/18',
    'coarse hop, step clock': n ? Math.ceil(n / 3) + ' (' + AX[R.HOPS[Math.ceil(n / 3) - 1][0]] + R.HOPS[Math.ceil(n / 3) - 1][1] + ')' : '', 'fine frame end': n % 5 === 0 ? 'frame ' + n / 5 : '' });
}
console.table(rows);
console.log('coarse frame 0, hop ends in coarse sites:', PC.map((p) => '(' + p.join(',') + ')').join(' '), ' = fine sites', PC.map((p) => '(' + p.map((x) => 3 * x).join(',') + ')').join(' '));
console.log('fine hop ends that equal a coarse hop end (p(n) = 3 P(m)):', P.flatMap((p, n) => PC.flatMap((q, m) => (p.every((x, i) => x === 3 * q[i]) ? [`n=${n} m=${m}`] : []))).join('; '));
const mism = PC.map((q, m) => { let best = null; P.forEach((p, n) => { const d = Math.hypot(...p.map((x, i) => x - 3 * q[i])); if (!best || d < best.d) best = { n, d }; }); return `m=${m}: nearest fine hop n=${best.n}, mismatch ${best.d.toFixed(3)} fine sites; at the step clock n=${3 * m}: ${Math.hypot(...P[3 * m].map((x, i) => x - 3 * q[i])).toFixed(3)}`; });
console.log('displacement mismatch |p(n) - 3 P(m)|:\n  ' + mism.join('\n  '));

// (ii) on the lattice: reduce of the fine state after n hops against the coarse state after m coarse hops
function planeWave(L, kappa, chi) { const f = new Float64Array(12 * L ** 3);
  for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const ph = kappa[0] * x + kappa[1] * y + kappa[2] * z, c = Math.cos(ph), s = Math.sin(ph), i = x + L * (y + L * z);
    for (let m = 0; m < 6; m++) { f[12 * i + 2 * m] = chi[2 * m] * c - chi[2 * m + 1] * s; f[12 * i + 2 * m + 1] = chi[2 * m] * s + chi[2 * m + 1] * c; } }
  return R.normalize(f); }
const rnd = R.rng(11), chi = []; for (let i = 0; i < 12; i++) chi.push(rnd() - 0.5);
for (const [r, nhat, nm] of [[0.0125, [0.36, 0.48, 0.8], '(0.36,0.48,0.8)'], [0.0125, [1, 1, 1].map((x) => x / Math.sqrt(3)), '(1,1,1)/r3']]) {
  const L = 18, kappa = nhat.map((x) => r * x), twist = kappa.map((x) => x * L), Pp = R.makeParams({ schedule: 1, theta: 0, twist });
  const psi = planeWave(L, kappa, chi);
  const fine = [psi]; for (let h = 0; h < 15; h++) fine.push(R.hop(fine[h], L, h, Pp));
  K.init(L, { schedule: 1, theta: 0, twist }); const kb = K.beat(psi, 1);
  const red = fine.map((f) => R.reduce27(f, L).a), nrm = Math.sqrt(R.norm2(red[0]));
  const coarse = [red[0]]; for (let h = 0; h < 5; h++) coarse.push(R.hop(coarse[h], 6, h, Pp));
  console.log(`\n== (ii) L 18 -> 6, free walk, twisted plane wave r = ${r} along ${nm}. Entry = |reduce(fine after n hops) - coarse after m hops| / |reduce psi| / r.`);
  console.log(`   (hop-level reference; its hop 15 equals the kernel beat to ${R.maxdiff(fine[15], kb).toExponential(1)})`);
  const tab = [];
  for (let n = 0; n <= 15; n++) { const row = { n, 'p(n)': P[n].join(',') }; for (let m = 0; m <= 5; m++) row['m=' + m] = (R.dist(red[n], coarse[m]) / nrm / r).toFixed(4); row['first order, nearest m'] = Math.min(...PC.map((q) => Math.hypot(...P[n].map((x, i) => (x - 3 * q[i]) * nhat[i])))).toFixed(4); tab.push(row); }
  console.table(tab);
  for (let m = 0; m <= 5; m++) { let bn = 0, bv = Infinity; for (let n = 0; n <= 15; n++) { const v = R.dist(red[n], coarse[m]) / nrm; if (v < bv) { bv = v; bn = n; } } console.log(`   coarse hop end m=${m}: nearest fine hop n=${bn}, distance ${bv.toExponential(3)} (${(bv / r).toFixed(4)} r; ${(bv / r ** 3).toFixed(2)} r^3)`); }
}

// (iii) the tiers the paper names
console.log('\n== (iii) tiers the paper names. j = log_3(cells) or log_3(frames).');
const lP = 1.616255e-35;                         // Planck length in metres: CODATA 2018, NOT in the paper
const cellLP = 4 * Math.sqrt(Math.log(2)) / 3;  // Prediction 5.23: 4 sqrt(ln 2)/3 Planck lengths
const cellM = cellLP * lP, frameS = cellM / 299792458;
console.log(`cell = 4 sqrt(ln 2)/3 = ${cellLP.toFixed(6)} Planck lengths (paper, Prediction 5.23) = ${cellM.toExponential(4)} m with l_P = ${lP} m (not in the paper); one cell a frame at c: frame = ${frameS.toExponential(4)} s (not in the paper)`);
const j = (cells) => Math.log(cells) / Math.log(3);
const T = [
  ['half-cell, the grid unit (Def 1.1)', 0.5, 'L127'],
  ['the cell (Def 1.1; Prediction 5.23: 1.110 Planck lengths)', 1, 'L127, L1493'],
  ['a cell two Planck lengths wide: one nat (Lemma 2.18)', 2 / cellLP, 'L570-571, L2229'],
  ['the step of three cells: one word of sixteen, ln 16 nats, 2 sqrt(ln 16) Planck lengths (Lemma 2.4, Ruling 2.35 c)', 3, 'L349, L814'],
  ['the first frame holder: horizon of radius two cells, four cells across (Ruling 2.37 e)', 4, 'L884'],
  ['nine cells: named as not fitting the first frame (Ruling 2.37 e)', 9, 'L885'],
  ['the frame repeats every 32 cells: period 32 of the turns (Lemma 2.4)', 32, 'L349, L2211'],
  ['l_* = 5.2e7 Planck lengths: the cell the registered bounds reach (Prediction 5.12)', 5.2e7 / cellLP, 'L1405'],
  ['the horizon N in cells (Prediction 5.24 names it; the value 9.243e60 is from OBJECT.md:73, not printed in the paper)', 9.243e60, 'L1502; OBJECT.md:73'],
  ['frames counted today n = N sqrt(0.685) (Prediction 5.24: (n/N)^2 = 0.685)', 9.243e60 * Math.sqrt(0.685), 'L1501'],
];
console.table(T.map(([name, cells, src]) => ({ scale: name, cells: cells < 1e4 ? +cells.toFixed(4) : cells.toExponential(4), 'j = log3(cells)': j(cells).toFixed(3), 'Planck lengths': (cells * cellLP).toExponential(4), metres: (cells * cellM).toExponential(4), 'metres at BRIEF cell 1.794e-35': (cells * 1.794e-35).toExponential(4), source: src })));
const F = [
  ['a frame: five steps (Def 1.5)', 1, 'L159'],
  ['a beat: three frames; tier 0 beat (Def 1.7; Ruling 2.37 d)', 3, 'L881'],
  ['frame 9: tier one beat ends, the first fill is whole (Ruling 2.37)', 9, 'L892-894'],
  ['return periods of the frame up to 32 frames (Prop 1.6)', 32, 'L174'],
  ['frame 2.140e4: the last move of the read place (after Lemma 2.23)', 2.140e4, 'L643'],
  ['frame 21,330: the derived window t > 21,330 (Lemma 2.23)', 21330, 'L643'],
];
console.table(F.map(([name, fr, src]) => ({ 'time scale': name, frames: fr, 'j = log3(frames)': j(fr).toFixed(3), seconds: (fr * frameS).toExponential(4), source: src })));
console.log(`3^127 = ${(3 ** 127).toExponential(4)}, 3^128 = ${(3 ** 128).toExponential(4)}; N = 9.243e60 sits at j = ${j(9.243e60).toFixed(4)}; whole tiers from the cell with 3^j <= N: j = 0..${Math.floor(j(9.243e60))} (${Math.floor(j(9.243e60)) + 1} tiers)`);
console.log(`arithmetic from Lemma 2.18, not stated in the paper: one bit (ln 2 nats) is a width 2 sqrt(ln 2) = ${(2 * Math.sqrt(Math.log(2))).toFixed(6)} Planck lengths = ${(2 * Math.sqrt(Math.log(2)) / cellLP).toFixed(6)} cells = ${(4 * Math.sqrt(Math.log(2)) / cellLP).toFixed(6)} half-cells`);
