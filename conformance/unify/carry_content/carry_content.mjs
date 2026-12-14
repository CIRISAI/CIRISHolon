// CARRY-CONTENT: the arithmetic of conformance/unify/CARRY_CONTENT_NOTE.md.
// node conformance/unify/carry_content/carry_content.mjs > conformance/unify/carry_content/carry_content.txt
// Supersymmetric SO(10), T(10) = 1, C2(R) = T dimG / dimR, dimG = 45, C2(G) = 8.
const T = { s16: 2, s10: 1, s45: 8 };
const out = [];
const p = (...a) => out.push(a.join(' '));

// 1. The enumeration: F (three 16, the gauge 45) and A1 (one 10) in every content.
let n = 0; const zero = [];
for (let a2 = 0; a2 <= 17; a2++) for (let b = 0; b <= 4; b++) for (let c = 0; c <= 2; c++)
  for (let d = 0; d <= 3; d++) for (let e = 0; e <= 3; e++) {
    n++;
    const sumT = 3 * T.s16 + T.s10 * (1 + a2) + 4 * b + T.s45 * c + 1 * d + 2 * e;
    if (sumT - 24 === 0) zero.push({ a2, b, c, d, e });
  }
p('contents', n, 'b_U = 0:', zero.length,
  'E = 0:', zero.filter(z => z.e === 0).length, 'C = 0:', zero.filter(z => z.c === 0).length,
  'both:', zero.filter(z => z.e === 0 && z.c === 0).length);

// 2. The traced finiteness rows, (1/2) C^{ikl} C_{jkl} = 2 g^2 C2 summed over each representation:
//    sum_tau m_f(tau) z_tau = 12 dimR C2 = 540 T(R) per copy. Singlet rows force every singlet term to zero.
//    Unknowns: Z1 = sum z(16 16 10), Z2 = sum z(16bar 16bar 10), Z3 = sum z(16 16bar 45), Z4 = sum z(10 10 45).
function solve(N16, N16b, N10, N45) {
  // unknowns present only when their fields exist
  const has = [N16 > 0 && N10 > 0, N16b > 0 && N10 > 0, N16 > 0 && N16b > 0 && N45 > 0, N10 >= 2 && N45 > 0];
  const rows = [];
  if (N16 > 0) rows.push([[2, 0, 1, 0], 1080 * N16]);
  if (N16b > 0) rows.push([[0, 2, 1, 0], 1080 * N16b]);
  if (N10 > 0) rows.push([[1, 1, 0, 2], 540 * N10]);
  if (N45 > 0) rows.push([[0, 0, 1, 1], 4320 * N45]);
  const idx = [0, 1, 2, 3].filter(i => has[i]);
  // least squares by normal equations on the present unknowns, then check the residual and the signs
  const A = rows.map(r => idx.map(i => r[0][i])), y = rows.map(r => r[1]);
  const k = idx.length;
  const M = Array.from({ length: k }, (_, i) => Array.from({ length: k + 1 }, (_, j) =>
    j < k ? A.reduce((s, r) => s + r[i] * r[j], 0) : A.reduce((s, r, q) => s + r[i] * y[q], 0)));
  for (let i = 0; i < k; i++) {
    let piv = i; for (let r = i + 1; r < k; r++) if (Math.abs(M[r][i]) > Math.abs(M[piv][i])) piv = r;
    [M[i], M[piv]] = [M[piv], M[i]];
    if (Math.abs(M[i][i]) < 1e-12) return { ok: false, why: 'singular' };
    for (let r = 0; r < k; r++) if (r !== i) { const f = M[r][i] / M[i][i]; for (let c = i; c <= k; c++) M[r][c] -= f * M[i][c]; }
  }
  const x = [0, 0, 0, 0]; idx.forEach((u, i) => { x[u] = M[i][k] / M[i][i]; });
  const res = rows.reduce((s, r) => Math.max(s, Math.abs(r[0].reduce((t, a, i) => t + a * x[i], 0) - r[1])), 0);
  const ok = res < 1e-6 && x.every(v => v >= -1e-9);
  return { ok, x, res };
}
const pass = [];
for (const z of zero) {
  const N16 = 3 + z.b, N16b = z.b + z.e, N10 = 1 + z.a2 + z.d, N45 = z.c;
  const s = solve(N16, N16b, N10, N45);
  if (s.ok) pass.push({ ...z, N16, N16b, N10, N45, net: N16 - N16b, Z: s.x.map(v => Math.round(v * 1e6) / 1e6) });
}
p('traced rows: admit a solution', pass.length, 'of', zero.length, '; none:', zero.length - pass.length);
for (const q of pass) p('  pass (A2,B,C,D,E) =', [q.a2, q.b, q.c, q.d, q.e].join(','), 'N16', q.N16, 'N16bar', q.N16b,
  'N10', q.N10, 'N45', q.N45, 'net families', q.net, 'Z1..Z4', q.Z.join(' '));
const nets = [...new Set(pass.map(q => q.net))].sort();
p('net families among the solutions:', nets.join(', '), '; three-family contents with a solution:', pass.filter(q => q.net === 3).length,
  '; three-family contents at b_U = 0:', zero.filter(z => z.e === 0).length);

// 3. KMZ model A, family-diagonal, with the same rule (SU(5): 12 dimR C2 = 288 T; dimG = 24).
const z2 = 288 * 0.5, z1 = (288 * 1.5 - z2) / 2;
p('KMZ model A: z(10 10 H) =', z1, 'z(10 5bar Hbar) =', z2, '; g_t^2/g^2 =', z1 / 90, '(8/5 =', 8 / 5, ') g_b^2/g^2 =', z2 / 120, '(6/5 =', 6 / 5, ')');
// KMZ's Eq. (3) as printed, C C = 2 g^2 C2, traced: 6 dimR C2 = 270 T for SO(10); the form used here is (1/2) C C = 2 g^2 C2: 540 T.
p('SO(10) row coefficient: (1/2) C C = 2 g^2 C2 gives 540 T; C C = 2 g^2 C2 as printed in KMZ Eq. (3) gives 270 T');
p('one 16 16 10 at |C|^2 = 240 y^2: gamma_10 =', 240 / 60, 'y^2, gamma_16 =', 240 / 48, 'y^2');

// 4. The record's wall picture (TRIPLET_C1_RUN.txt lines 7 to 11; TRIPLET_C1_STAKE.md line 100).
const eightPi = 8 * Math.PI;
for (const [name, x, inv] of [['median', 1.2765, 26.774], ['lowest T_SUSY', 1.7553, 27.027], ['shortest tau', 3.5128, 28.162]])
  p('wall:', name, 'x', x, '1/alpha(M_s)', inv, 'minus 8 pi', (inv - eightPi).toFixed(3), '; if g5^2 M_s = 1/2: 1/alpha_4 = 4 pi^2 x =', (4 * Math.PI ** 2 * x).toFixed(2));
p('wall: x -> 1 (the T5 row of TRIPLET1)', 26.34, 'minus 8 pi', (26.34 - eightPi).toFixed(3), '; 8 pi =', eightPi.toFixed(4));

// 5. The record's Yukawa at the meeting in units of g_U.
const yU = [0.56187, 0.56735, 0.57334, 0.57697, 0.5816];
for (const g2 of [0.5, 4 * Math.PI / 25.2511])
  p('band at g_U^2 =', g2.toFixed(5), ': (y_U/g_U)^2 from', (yU[0] ** 2 / g2).toFixed(4), 'to', (yU[4] ** 2 / g2).toFixed(4));
p('HALF-1 y = 0.59970:', (0.5997 ** 2 / 0.5).toFixed(4), '; the loop closed on the horizon y = 0.6687:', (0.6687 ** 2 / 0.5).toFixed(4), '; Whole.shares 2/3');
console.log(out.join('\n'));
