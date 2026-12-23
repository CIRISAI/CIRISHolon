// One contact pulse exp[-i theta (P_singlet + q A(x)A)] on two spin-1/2 walkers at one site.
// Partner spin mixed. Reads: how much of walker 0's current along axis u stays on walker 0,
// how much is handed to the partner, how much the pair loses. Plain 4x4 complex algebra.
const C = (re, im = 0) => ({ re, im });
const add = (a, b) => C(a.re + b.re, a.im + b.im), mul = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const conj = a => C(a.re, -a.im), sc = (a, s) => C(a.re * s, a.im * s);
const Z0 = C(0), I1 = C(1);
const M = (n) => Array.from({ length: n }, () => Array.from({ length: n }, () => C(0)));
const mm = (A, B) => { const n = A.length, R = M(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { let s = C(0); for (let k = 0; k < n; k++) s = add(s, mul(A[i][k], B[k][j])); R[i][j] = s; } return R; };
const dag = A => A.map((r, i) => r.map((_, j) => conj(A[j][i])));
const madd = (A, B, s = 1) => A.map((r, i) => r.map((x, j) => add(x, sc(B[i][j], s))));
const kron = (A, B) => { const n = A.length, m = B.length, R = M(n * m); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < m; k++) for (let l = 0; l < m; l++) R[i * m + k][j * m + l] = mul(A[i][j], B[k][l]); return R; };
const tr = A => A.reduce((s, r, i) => add(s, r[i]), C(0));
const X = [[C(0), C(1)], [C(1), C(0)]], Y = [[C(0), C(0, -1)], [C(0, 1), C(0)]], Zp = [[C(1), C(0)], [C(0), C(-1)]], E2 = [[C(1), C(0)], [C(0), C(1)]];
const pauli = (u) => madd(madd(X.map(r => r.map(x => sc(x, u[0]))), Y, u[1]), Zp, u[2]);
const s3 = 1 / Math.sqrt(3), A = pauli([s3, s3, s3]);
const E4 = kron(E2, E2);
// P_singlet = (1 - s1.s2)/4
let dot = M(4); for (const P of [X, Y, Zp]) dot = madd(dot, kron(P, P));
const Ps = madd(E4, dot, -1).map(r => r.map(x => sc(x, 0.25)));
function expmi(H, theta) { // exp(-i theta H) by scaling and squaring of the Taylor series
  const n = H.length, s = 12, t = theta / (1 << s);
  let T = M(n); for (let i = 0; i < n; i++) T[i][i] = C(1);
  let term = T.map(r => r.slice()), U = T.map(r => r.slice());
  const G = H.map(r => r.map(x => mul(x, C(0, -t))));
  for (let k = 1; k < 30; k++) { term = mm(term, G).map(r => r.map(x => sc(x, 1 / k))); U = madd(U, term); }
  for (let i = 0; i < s; i++) U = mm(U, U);
  return U;
}
function read(theta, q, u, label) {
  const H = madd(Ps, kron(A, A), q), U = expmi(H, theta), Ud = dag(U);
  const s0 = kron(pauli(u), E2), s1 = kron(E2, pauli(u));
  // state: (1 + s0)/4  (walker 0 polarised along u, partner mixed); reads after the pulse
  const rho = madd(E4, s0).map(r => r.map(x => sc(x, 0.25)));
  const out = mm(mm(U, rho), Ud);
  const self = tr(mm(out, s0)).re, partner = tr(mm(out, s1)).re;
  // commutator norm of the pulse with total spin along u
  const St = madd(s0, s1), comm = madd(mm(U, St), mm(St, U), -1);
  const cn = Math.sqrt(comm.flat().reduce((s, x) => s + x.re * x.re + x.im * x.im, 0));
  console.log(`${label.padEnd(34)} theta=${(theta / Math.PI * 24).toFixed(0)}pi/24 q=${q.toFixed(4).padStart(7)}  stays ${self.toFixed(10)}  handed ${partner.toExponential(4)}  pair loses ${(1 - self - partner).toExponential(4)}  |[U,S_u]|=${cn.toExponential(2)}`);
}
const th = Math.PI / 24, n = [s3, s3, s3];
const perp1 = [1 / Math.sqrt(2), -1 / Math.sqrt(2), 0], perp2 = [1 / Math.sqrt(6), 1 / Math.sqrt(6), -2 / Math.sqrt(6)];
for (const q of [-1 / 3, 0, 2 / 3]) {
  read(th, q, [1, 0, 0], 'current along x');
  read(th, q, n, 'current along colour (1,1,1)');
  read(th, q, perp1, 'current along (1,-1,0)');
  read(th, q, perp2, 'current along (1,1,-2)');
}
