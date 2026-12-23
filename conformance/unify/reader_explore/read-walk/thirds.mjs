// thirds.mjs -- Theorem 2.7 (thirds of the beat's turn) and Theorem 2.6 (thirds of the bit on a kept reader),
// from one_walk.tex Definitions 1.7, 1.8, 1.10, 1.11 and the Lean observable StraightLine.gturn / cum / Phi / share.
import { HOPS, R3 } from './rw_lib.mjs';

// ---- A. Theorem 2.7. Observable (StraightLine.lean:492-502, 588): with kappa per half-cell (kappa = k / 2, k per cell),
//   gturn(k, step (a, n)) = 1 - cos(n kappa_a) = 1 - Re(turn quaternion of the step) ;
//   cum(k, p) = sum of gturn over the first p steps ; Phi(k) = cum(k, 15) ; sh(k, p) = cum(k, p) / Phi(k) ;
//   sigma k = (k_3, k_1, k_2) ; group share(k, p) = (cum(k,p) + cum(sigma k,p) + cum(sigma^2 k,p)) / (3 Phi(k)).
const sigma = (k) => [k[2], k[0], k[1]];
const scoreTurn = (n, ka) => 1 - Math.cos(n * ka / 2);
const scoreLeak = (lam) => (n, ka) => -Math.log(1 - lam * (2 / 3) * Math.sin(n * ka / 2) ** 2); // -ln of the step's keep, Thm 2.24
const cum = (k, p, score = scoreTurn) => HOPS.slice(0, p).reduce((s, [a, n]) => s + score(n, k[a]), 0);
const group = (k, p, score) => (cum(k, p, score) + cum(sigma(k), p, score) + cum(sigma(sigma(k)), p, score)) / (3 * cum(k, 15, score));
console.log('A. Theorem 2.7: the share of the beat\'s turn');
const ks = [[2 * Math.PI * 5 / 32, 2 * Math.PI * 3 / 32, 2 * Math.PI * 11 / 32], [Math.PI, 0, 0], [0.9, -2.1, 0.4]];
for (const k of ks) {
  console.log(`  k = (${k.map((v) => v.toFixed(4)).join(', ')}) rad/cell, Phi = ${cum(k, 15).toFixed(6)}`);
  console.log(`    group of three, after 0, 5, 10, 15 steps: ${[0, 5, 10, 15].map((p) => group(k, p).toFixed(15)).join('  ')}`);
  const lone = [k, sigma(k), sigma(sigma(k))].map((q) => cum(q, 5) / cum(q, 15));
  console.log(`    lone shares after 5 steps, k, sigma k, sigma^2 k: ${lone.map((v) => v.toFixed(6)).join('  ')}  sum ${lone.reduce((a, b) => a + b).toFixed(15)}`);
  console.log(`    lone share of k after each step 1..15: ${Array.from({ length: 15 }, (_, i) => (cum(k, i + 1) / cum(k, 15)).toFixed(4)).join(' ')}`);
}
let worst = 0, worstLeak = 0, worstNotThird = 0; let seed = 12345;
const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
for (let i = 0; i < 100000; i++) {
  const k = [rnd() * 4 * Math.PI - 2 * Math.PI, rnd() * 4 * Math.PI - 2 * Math.PI, rnd() * 4 * Math.PI - 2 * Math.PI];
  for (const [p, want] of [[0, 0], [5, 1 / 3], [10, 2 / 3], [15, 1]]) {
    worst = Math.max(worst, Math.abs(group(k, p) - want));
    worstLeak = Math.max(worstLeak, Math.abs(group(k, p, scoreLeak(0.7)) - want));
  }
  worstNotThird = Math.max(worstNotThird, Math.abs(cum(k, 5) / cum(k, 15) - 1 / 3));
}
console.log(`  100000 random k in (-2pi, 2pi)^3: worst |group share - (0, 1/3, 2/3, 1)| = ${worst.toExponential(2)} (score 1 - cos);`);
console.log(`    the same with the score -ln(1 - 0.7 p_s) of Theorem 2.24's keep: ${worstLeak.toExponential(2)}; largest |lone share(5) - 1/3| = ${worstNotThird.toFixed(4)}`);

// ---- B. Theorem 2.6 on the joint state (spin (x) reader), the read exp(-i theta A (x) sigma_x), A = (sx+sy+sz)/sqrt 3.
// state psi[4] complex, index 2 * spin + reader, as [re, im] pairs.
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const ca = (a, b) => [a[0] + b[0], a[1] + b[1]];
const A = [[[R3, 0], [R3, -R3]], [[R3, R3], [-R3, 0]]];
function hop(psi, a, phi) {
  const c = Math.cos(phi), s = Math.sin(phi);
  const u = a === 0 ? [[[c, 0], [0, -s]], [[0, -s], [c, 0]]] : a === 1 ? [[[c, 0], [-s, 0]], [[s, 0], [c, 0]]] : [[[c, -s], [0, 0]], [[0, 0], [c, s]]];
  const out = psi.map((z) => z.slice());
  for (let r = 0; r < 2; r++) for (let sp = 0; sp < 2; sp++) out[2 * sp + r] = ca(cm(u[sp][0], psi[r]), cm(u[sp][1], psi[2 + r]));
  return out;
}
function read(psi, th) {
  const c = Math.cos(th), s = Math.sin(th), out = [];
  for (let sp = 0; sp < 2; sp++) for (let r = 0; r < 2; r++) {
    const x = ca(cm(A[sp][0], psi[1 - r]), cm(A[sp][1], psi[2 + 1 - r])); // (A (x) sx) psi
    out[2 * sp + r] = [c * psi[2 * sp + r][0] + s * x[1], c * psi[2 * sp + r][1] - s * x[0]];
  }
  return out;
}
// eigenvectors of A: |+n> and |-n>
const nrm = (v) => { const m = Math.sqrt(v.reduce((s, z) => s + z[0] * z[0] + z[1] * z[1], 0)); return v.map((z) => [z[0] / m, z[1] / m]); };
const up = nrm([[1 + R3, 0], [R3, R3]]), dn = nrm([[-R3, R3], [1 + R3, 0]]); // (1 + A) e_0 and (1 - A) e_1 up to scale
const withReader = (sp) => [sp[0], [0, 0], sp[1], [0, 0]];
const readerRho = (psi) => { // 2x2 reduced state of the reader as Bloch vector (x, y, z)
  let r00 = 0, r11 = 0, r01 = [0, 0];
  for (let sp = 0; sp < 2; sp++) { const a = psi[2 * sp], b = psi[2 * sp + 1]; r00 += a[0] * a[0] + a[1] * a[1]; r11 += b[0] * b[0] + b[1] * b[1]; r01 = ca(r01, cm(a, [b[0], -b[1]])); }
  return [2 * r01[0], -2 * r01[1], r00 - r11];
};
function run(k, sp, theta, every, steps) { // kept reader: read of angle theta after each step s with (s+1) % every == 0
  let psi = withReader(sp); const rec = [readerRho(psi)];
  for (let s = 0; s < steps; s++) { const [a, n] = HOPS[s]; psi = hop(psi, a, n * k[a] / 2); if ((s + 1) % every === 0) psi = read(psi, theta); rec.push(readerRho(psi)); }
  return rec;
}
console.log('\nB. Theorem 2.6: what the kept reader holds after p steps (the two branches A = +1, A = -1 of the spin)');
for (const [label, theta, every] of [["engine's reader, pi/60 after every step", Math.PI / 60, 1], ['pi/12 once a frame', Math.PI / 12, 5]]) {
  for (const k of [[0, 0, 0], [0.3, 0.2, -0.1], [2 * Math.PI * 5 / 32, 2 * Math.PI * 3 / 32, 2 * Math.PI * 11 / 32]]) {
    const rp = run(k, up, theta, every, 15), rm = run(k, dn, theta, every, 15);
    const row = [0, 5, 10, 15].map((p) => {
      const bp = rp[p], bm = rm[p];
      const turn = Math.atan2(Math.hypot(bp[0], bp[1]), bp[2]) / 2; // the record's angle: Bloch polar angle / 2
      const dist = Math.hypot(bp[0] - bm[0], bp[1] - bm[1], bp[2] - bm[2]) / 2; // trace distance of the two records
      const len = Math.hypot(...bp);
      return `p=${p}: turn/(pi/4) ${(turn / (Math.PI / 4)).toFixed(6)}, told apart ${dist.toFixed(6)}, record purity ${len.toFixed(6)}`;
    });
    console.log(`  ${label}; k = (${k.map((v) => v.toFixed(4)).join(', ')})`);
    for (const r of row) console.log('    ' + r);
  }
}
console.log('\n  at k = 0 the kept record is r_a(p theta): turn share p/15, overlap of the two records cos(2 p theta):');
console.log('    kept, pi/60 a step, p = 0, 5, 10, 15: overlap ' + [0, 5, 10, 15].map((p) => Math.cos(2 * p * Math.PI / 60).toFixed(6)).join('  '));
console.log('    fresh reader each step, pi/60: joint overlap cos^p(pi/30) ' + [0, 5, 10, 15].map((p) => (Math.cos(Math.PI / 30) ** p).toFixed(6)).join('  ') + '; no single reader is turned past pi/60 (share 1/15 = ' + (1 / 15).toFixed(6) + ')');
console.log('    kept, pi/12 a frame, after 0, 1, 2, 3 frames: overlap ' + [0, 1, 2, 3].map((m) => Math.cos(2 * m * Math.PI / 12).toFixed(6)).join('  '));
console.log('    fresh reader each frame, pi/12: joint overlap cos^m(pi/6) ' + [0, 1, 2, 3].map((m) => (Math.cos(Math.PI / 6) ** m).toFixed(6)).join('  ') + '; unwritten weight (2/3)^3 = ' + ((2 / 3) ** 3).toFixed(6));
