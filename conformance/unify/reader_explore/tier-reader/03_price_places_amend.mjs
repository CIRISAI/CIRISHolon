// Places amendment (SPEC_READER_AMEND1.md item 3.2, commit baa0639e): copy of 03_price.mjs that imports fdref_places_amend.mjs (bit h + 1 after hop h).
// Item 3: the price of the view. P = R^dagger R (retained), Q = 1 - P (discarded), T = one fine beat.
// (a) a witness pair: two fine states with one coarse reading (a, W, D) that the beat sends to different readings.
// (b) the whole operator R T Q on the smallest box, L = 6 -> 2, by brute force on the kernel; its singular values.
// (c) the sector formula sigma(R T Q) = sqrt(1 - sigma(R T R^dagger)^2), checked on L = 6, used on L = 12 and 18.
import * as R from './fdref_places_amend.mjs';
const K = await R.loadKernel();
const E = (x, n = 6) => x.toExponential(n);
const FREE = { schedule: 1, theta: 0, q: -1 / 3, mix: 0.25 }, KERN = { schedule: 1, theta: Math.PI / 24, q: -1 / 3, mix: 0.25 };
const oneSite = (L, s, spin = 0, copy = 0) => { const f = new Float64Array(12 * L ** 3); f[12 * (s[0] + L * (s[1] + L * s[2])) + 2 * (3 * spin + copy)] = 1; return f; };
const l1 = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += Math.abs(a[i] - b[i]); return s; };

console.log('== (a) witness pairs. State 1: one site, spin up, copy 0. State 2: another site of the same 3x3x3 block. One fine beat on the kernel.');
for (const [L, opt, nm] of [[6, FREE, 'free'], [6, KERN, 'kernel encounter'], [18, FREE, 'free'], [18, KERN, 'kernel encounter']]) {
  for (const [s1, s2] of [[[0, 0, 0], [1, 0, 0]], [[0, 0, 0], [1, 1, 1]], [[0, 0, 0], [2, 2, 2]]]) {
    const p1 = oneSite(L, s1), p2 = oneSite(L, s2), r1 = R.reduce27(p1, L), r2 = R.reduce27(p2, L);
    K.init(L, opt); const u1 = K.beat(p1, 1), u2 = K.beat(p2, 1), v1 = R.reduce27(u1, L), v2 = R.reduce27(u2, L);
    console.log(`L ${L} -> ${L / 3}, ${nm}, sites (${s1}) and (${s2}): before: |a1-a2| = ${E(R.dist(r1.a, r2.a), 3)}, sum|W1-W2| = ${E(l1(r1.W, r2.W), 3)}, discarded ${R.sum(r1.D).toFixed(6)} and ${R.sum(r2.D).toFixed(6)}; ` +
      `after one beat: |a1-a2| = ${R.dist(v1.a, v2.a).toFixed(6)}, sum|W1-W2| = ${l1(v1.W, v2.W).toFixed(6)}, sum|D1-D2| = ${l1(v1.D, v2.D).toFixed(6)}, retained |a1|^2 = ${R.norm2(v1.a).toFixed(6)}, |a2|^2 = ${R.norm2(v2.a).toFixed(6)}; gap^2 / discarded norm of the difference = ${(R.dist(v1.a, v2.a) ** 2 / 2).toFixed(6)}`);
  }
}

// ---- symmetric Jacobi eigenvalues
function jacobiEig(A, n) {
  const a = Float64Array.from(A);
  for (let sweep = 0; sweep < 60; sweep++) {
    let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p * n + q] ** 2;
    if (off < 1e-30) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) {
      const apq = a[p * n + q]; if (Math.abs(apq) < 1e-300) continue;
      const th = (a[q * n + q] - a[p * n + p]) / (2 * apq), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const akp = a[k * n + p], akq = a[k * n + q]; a[k * n + p] = c * akp - s * akq; a[k * n + q] = s * akp + c * akq; }
      for (let k = 0; k < n; k++) { const apk = a[p * n + k], aqk = a[q * n + k]; a[p * n + k] = c * apk - s * aqk; a[q * n + k] = s * apk + c * aqk; }
    }
  }
  return Array.from({ length: n }, (_, i) => a[i * n + i]).sort((x, y) => y - x);
}
// singular values of a complex m x N matrix given as rows (Float64Array re/im interleaved, length 2N): eig of M M^dagger
function singularValues(rows) {
  const m = rows.length, n2 = 2 * m, H = new Float64Array(n2 * n2);
  for (let i = 0; i < m; i++) for (let j = i; j < m; j++) {
    let re = 0, im = 0; const a = rows[i], b = rows[j];
    for (let k = 0; k < a.length; k += 2) { re += a[k] * b[k] + a[k + 1] * b[k + 1]; im += a[k + 1] * b[k] - a[k] * b[k + 1]; } // a conj(b)
    H[i * n2 + j] = re; H[j * n2 + i] = re; H[(i + m) * n2 + (j + m)] = re; H[(j + m) * n2 + (i + m)] = re;
    H[i * n2 + (j + m)] = -im; H[(j + m) * n2 + i] = -im; H[(i + m) * n2 + j] = im; H[j * n2 + (i + m)] = im;
  }
  const ev = jacobiEig(H, n2); // each eigenvalue twice
  return ev.filter((_, i) => i % 2 === 0).map((x) => Math.sqrt(Math.max(0, x)));
}

console.log('\n== (b) the operator R T Q on L = 6 -> 2, all 1296 fine components, T = one fine beat on the kernel.');
for (const [opt, nm] of [[FREE, 'free'], [KERN, 'kernel encounter (theta pi/24, q -1/3, mix 0.25, schedule 1)']]) {
  const L = 6, N = 12 * L ** 3 / 2, m = 48; // complex dimensions: fine 1296, coarse 48
  K.init(L, opt);
  const G = Array.from({ length: m }, () => new Float64Array(2 * N)), Rm = Array.from({ length: m }, () => new Float64Array(2 * N));
  for (let j = 0; j < N; j++) {
    const e = new Float64Array(2 * N); e[2 * j] = 1; // real unit vector at complex component j; T is complex linear
    const g = R.reduce27(K.beat(e, 1), L).a, r = R.reduce27(e, L).a;
    for (let i = 0; i < m; i++) { G[i][2 * j] = g[2 * i]; G[i][2 * j + 1] = g[2 * i + 1]; Rm[i][2 * j] = r[2 * i]; Rm[i][2 * j + 1] = r[2 * i + 1]; }
  }
  // C = R T R^dagger = G R^dagger (m x m); M = G - C R
  const C = Array.from({ length: m }, () => new Float64Array(2 * m));
  for (let i = 0; i < m; i++) for (let k = 0; k < m; k++) { let re = 0, im = 0; for (let j = 0; j < N; j++) { const gr = G[i][2 * j], gi = G[i][2 * j + 1], rr = Rm[k][2 * j], ri = Rm[k][2 * j + 1]; re += gr * rr + gi * ri; im += gi * rr - gr * ri; } C[i][2 * k] = re; C[i][2 * k + 1] = im; }
  const M = Array.from({ length: m }, () => new Float64Array(2 * N));
  for (let i = 0; i < m; i++) for (let j = 0; j < N; j++) { let re = G[i][2 * j], im = G[i][2 * j + 1]; for (let k = 0; k < m; k++) { const cr = C[i][2 * k], ci = C[i][2 * k + 1], rr = Rm[k][2 * j], ri = Rm[k][2 * j + 1]; re -= cr * rr - ci * ri; im -= cr * ri + ci * rr; } M[i][2 * j] = re; M[i][2 * j + 1] = im; }
  const sv = singularValues(M), svC = singularValues(C);
  const frob2 = sv.reduce((s, x) => s + x * x, 0);
  const hist = {}; for (const x of sv) { const k = x.toFixed(6); hist[k] = (hist[k] || 0) + 1; }
  console.log(`${nm}: |R T Q| (largest singular value) = ${sv[0].toFixed(9)}; Frobenius^2 = ${frob2.toFixed(6)} of 48; smallest = ${E(sv[sv.length - 1], 3)}`);
  console.log('   singular values of R T Q (value: multiplicity):', JSON.stringify(hist));
  const histC = {}; for (const x of svC) { const k = x.toFixed(6); histC[k] = (histC[k] || 0) + 1; }
  console.log('   singular values of the compression R T R^dagger:', JSON.stringify(histC));
  console.log('   check sigma(RTQ)^2 + sigma(RTR^dagger)^2 = 1, worst:', E(Math.max(...sv.map((x, i) => Math.abs(x * x + svC[svC.length - 1 - i] ** 2 - 1))), 2));
  // the coarse law h = coarse frame c against the compression: |C - F_c| largest singular value
  const Pc = R.makeParams(opt);
  for (const c of [0, 1, 2]) {
    const Dm = Array.from({ length: m }, () => new Float64Array(2 * m));
    for (let k = 0; k < m; k++) { const e = new Float64Array(2 * m); e[2 * k] = 1; const f = R.frame(e, 2, c, Pc); for (let i = 0; i < m; i++) { Dm[i][2 * k] = C[i][2 * k] - f[2 * i]; Dm[i][2 * k + 1] = C[i][2 * k + 1] - f[2 * i + 1]; } }
    console.log(`   |R T R^dagger - F_${c}| largest singular value = ${singularValues(Dm)[0].toFixed(6)}`);
  }
}

// ---- (c) sector formula, free walk: quaternion algebra per fine mode
const qmul = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] - (a[2] * b[3] - a[3] * b[2]), a[0] * b[2] + a[2] * b[0] - (a[3] * b[1] - a[1] * b[3]), a[0] * b[3] + a[3] * b[0] - (a[1] * b[2] - a[2] * b[1])];
const qbeat = (k) => { let U = [1, 0, 0, 0]; for (const [a, w] of R.HOPS) { const q = [Math.cos(w * k[a]), 0, 0, 0]; q[1 + a] = -Math.sin(w * k[a]); U = qmul(q, U); } return U; };
console.log('\n== (c) sector formula, free walk, untwisted: per coarse mode K the leak is sqrt(1 - |sum_n |g_n|^2 U_beat(kappa_n)|^2).');
for (const L of [6, 12, 18, 24]) {
  const Lc = L / 3, vals = [];
  for (let T2 = 0; T2 < Lc; T2++) for (let T1 = 0; T1 < Lc; T1++) for (let T0 = 0; T0 < Lc; T0++) {
    const Ubar = [0, 0, 0, 0]; let wsum = 0;
    for (let n2 = 0; n2 < 3; n2++) for (let n1 = 0; n1 < 3; n1++) for (let n0 = 0; n0 < 3; n0++) {
      const k = [T0 + Lc * n0, T1 + Lc * n1, T2 + Lc * n2].map((t) => 2 * Math.PI * t / L);
      const w = k.reduce((p, x) => p * ((1 + 2 * Math.cos(x)) / 3) ** 2, 1), q = qbeat(k);
      wsum += w; for (let i = 0; i < 4; i++) Ubar[i] += w * q[i];
    }
    vals.push({ T: [T0, T1, T2], s: Math.sqrt(Math.max(0, 1 - Ubar.reduce((p, x) => p + x * x, 0))), wsum });
  }
  vals.sort((a, b) => b.s - a.s);
  const zero = vals.filter((v) => v.s < 1e-7).length;
  const mean2 = vals.reduce((p, v) => p + v.s * v.s, 0) / vals.length;
  console.log(`L ${L} -> ${Lc}: coarse modes ${vals.length}; largest leak ${vals[0].s.toFixed(9)} at T = (${vals[0].T}); smallest ${E(vals[vals.length - 1].s, 3)}; modes with leak < 1e-7: ${zero}; mean leak^2 = ${mean2.toFixed(6)}; weights sum to ${vals[0].wsum.toFixed(12)}`);
  if (L === 6) console.log('   all 8 sectors:', vals.map((v) => `(${v.T}): ${v.s.toFixed(6)}`).join('  '));
}
