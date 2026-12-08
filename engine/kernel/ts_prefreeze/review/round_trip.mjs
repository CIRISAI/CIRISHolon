// TS review, scratch: rounding of the (A,B,X) <-> u round trip around one_read::bloch (WIP copy at wt-oneread,
// replicated op for op), against the instrument-order read (readop). OFF-GRID ONLY: synthetic tables (no source(K),
// no edges_tau/edges_geo, no K), p and kappa drawn away from ONE-READ-1 section 7's sets.
const buf = new DataView(new ArrayBuffer(8));
const bits = x => { buf.setFloat64(0, x); return buf.getBigUint64(0); };
const fromBits = b => { buf.setBigUint64(0, b); return buf.getFloat64(0); };
const nudge = (x, d) => fromBits(bits(x) + BigInt(d)); // x>0 only
let seed = 0x5453_2026n;
const rnd = () => { seed = (seed * 6364136223846793005n + 1442695040888963407n) & 0xFFFFFFFFFFFFFFFFn; return Number(seed >> 11n) / 2 ** 53; };
// ---- one_read.rs replica ----
const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
const cconj = a => [a[0], -a[1]];
const zeros = n => ({ n, a: Array.from({ length: n * n }, () => [0, 0]) });
const ident = n => { const m = zeros(n); for (let i = 0; i < n; i++) m.a[i * n + i] = [1, 0]; return m; };
const mul = (s, o) => { const n = s.n, r = zeros(n); for (let i = 0; i < n; i++) for (let k = 0; k < n; k++) { const x = s.a[i * n + k]; if (x[0] == 0 && x[1] == 0) continue; for (let j = 0; j < n; j++) r.a[i * n + j] = cadd(r.a[i * n + j], cmul(x, o.a[k * n + j])); } return r; };
const dag = s => { const n = s.n, r = zeros(n); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) r.a[j * n + i] = cconj(s.a[i * n + j]); return r; };
const add = (s, o) => ({ n: s.n, a: s.a.map((x, i) => cadd(x, o.a[i])) });
const scale = (s, c) => ({ n: s.n, a: s.a.map(x => cmul(x, c)) });
const trace = s => { let t = [0, 0]; for (let i = 0; i < s.n; i++) t = cadd(t, s.a[i * s.n + i]); return t; };
const pauli = n => ({ n: 2, a: [[n[2], 0], [n[0], -n[1]], [n[0], n[1]], [-n[2], 0]] });
const kraus = (a, e) => { const a2 = mul(a, a); const c0 = 1.0 - Math.sqrt((1.0 + e) / 2.0); return [add(ident(a.n), scale(a2, [-c0, 0])), scale(a, [Math.sqrt((1.0 - e) / 2.0), 0])]; };
const apply = (k, rho) => add(mul(mul(k[0], rho), dag(k[0])), mul(mul(k[1], rho), dag(k[1])));
const U = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
const bloch = (n, e) => { const k = kraus(pauli(n), e); const b = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let j = 0; j < 3; j++) { const out = apply(k, pauli(U[j])); for (let i = 0; i < 3; i++) b[i][j] = 0.5 * trace(mul(pauli(U[i]), out))[0]; } return b; };
const readBloch = (b, f) => [0, 1, 2].map(i => b[i][0] * f[0] + b[i][1] * f[1] + b[i][2] * f[2]);
// ---- reads on y = [A, B, X] ----
function mk(p, kappa, kind, form, expf) {
  const s2 = 2.0 * Math.sqrt(p * (1.0 - p)), c2 = 2.0 * p - 1.0, v = [s2, -s2, c2];
  const n = [s2, 0.0, -c2];
  return (y, w) => {
    const e = expf(-kappa * w);
    if (kind === 0) { const c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2]; const f = (e - 1.0) * c; for (let j = 0; j < 3; j++) y[j] += f * v[j]; return; }
    const u = [y[2], 0.0, 0.5 * (y[0] - y[1])];
    const u2 = readBloch(bloch(n, e), u);
    if (form === 'abs') { const cnt = y[0] + y[1]; y[0] = 0.5 * cnt + u2[2]; y[1] = 0.5 * cnt - u2[2]; }
    else { const d = u2[2] - u[2]; y[0] = y[0] + d; y[1] = y[1] - d; }
    y[2] = u2[0];
  };
}
function table(m, Kw) { // synthetic: z geometric 0.2..40, om ~ Kw z^-? bump, sv small source
  const om = [], sv = [], h = []; let z = 0.2; const r = Math.pow(200, 1 / m);
  for (let k = 0; k < m; k++) { const z1 = z * r, dz = z1 - z; h.push(dz * (0.7 + 0.6 * rnd())); om.push(Kw * dz * Math.exp(-0.3 * z) * z); sv.push(0.01 * dz * Math.exp(-0.5 * z)); z = z1; }
  return { om, sv, h };
}
function walk(t, read, order, expf) {
  const eq = 0.5, y = [eq, eq, 0.0];
  for (let k = 0; k < t.h.length; k++) {
    const tr = () => { y[0] = eq + (y[0] - eq) * expf(-t.om[k]) + t.sv[k]; y[2] *= expf(-0.5 * t.om[k]); };
    if (order === 'RE') { read(y, t.h[k]); tr(); } else { tr(); read(y, t.h[k]); }
  }
  return y;
}
function sixteen(t, read, j, b, expf) {
  const eq = 0.5, y = [eq, eq, 0.0], m = t.h.length;
  const width = i => { if (i < m) { let s = -0.0; for (let q = i; q < Math.min(i + 3, m); q++) s += t.h[q]; return s; } return 0.0; };
  let k = 0;
  while (k < m) { const q = Math.min(3, m - k), w = width(k + 3 * b), at = Math.min(j, q);
    for (let i = 0; i < q; i++) { if (i === at) read(y, w); y[0] = eq + (y[0] - eq) * expf(-t.om[k + i]) + t.sv[k + i]; y[2] *= expf(-0.5 * t.om[k + i]); }
    if (at === q) read(y, w); k += q; }
  return y[0] + y[1] - 2.0 * eq;
}
const ex = y => y[0] + y[1] - 2 * 0.5;
// exp_k stand-in: libm bits moved one ulp on a hashed quarter of arguments
const expK = x => { const v = Math.exp(x); const hsh = Number(bits(x) % 7919n); return (v > 0 && v < 1 && hsh % 4 === 0) ? nudge(v, hsh % 8 === 0 ? 1 : -1) : v; };
// ---- 1. single round trip on random states, identity read and general read ----
{ let neqA = 0, maxu = 0, N = 200000; let neqI = 0;
  for (let i = 0; i < N; i++) { const A = 0.5 + (rnd() - 0.5) * 0.02, B = 0.5 + (rnd() - 0.5) * 0.02, X = (rnd() - 0.5) * 0.01;
    const cnt = A + B, uz = 0.5 * (A - B); const A2 = 0.5 * cnt + uz, B2 = 0.5 * cnt - uz;
    if (A2 !== A || B2 !== B) neqI++; const du = Math.max(Math.abs(A2 - A), Math.abs(B2 - B)) / 2 ** -53; if (du > maxu) maxu = du; }
  console.log(`1. map round trip with an exact identity read (B = I), absolute form: ${neqI}/${N} states change A or B; worst ${maxu} x 2^-53`); }
// bloch at e = 1 and along-axis entry at p edges
{ const b1 = bloch([0.8, 0, -0.6], 1.0); console.log(`   bloch(n, 1) == I exactly: ${b1.every((r, i) => r.every((x, j) => x === (i === j ? 1 : 0)))}`);
  let off = 0, worst = 0, N = 20000; for (let i = 0; i < N; i++) { const e = rnd(); for (const nz of [1, -1]) { const b = bloch([0, 0, nz], e); if (b[2][2] !== 1) { off++; worst = Math.max(worst, Math.abs(b[2][2] - 1) / 2 ** -53); } } }
  console.log(`   p edges (n = (0,0,+-1)): bloch's B[z][z] != 1 at ${off}/${2 * N} widths; worst |B_zz - 1| = ${worst} x 2^-53`);
  let offy = 0; for (let i = 0; i < 5000; i++) { const p = 0.02 + 0.96 * rnd(), s2 = 2 * Math.sqrt(p * (1 - p)), c2 = 2 * p - 1; const b = bloch([s2, 0, -c2], rnd()); if (b[1][0] !== 0 || b[1][2] !== 0 || b[0][1] !== 0 || b[2][1] !== 0) offy++; }
  console.log(`   y-coupling entries of bloch on n_y = 0 nonzero in ${offy}/5000 draws`); }
// ---- 2. stake rows on synthetic tables ----
const pts = []; for (let i = 0; i < 6; i++) pts.push({ p: 0.07 + 0.86 * rnd(), kappa: 0.02 + 2.5 * rnd(), Kw: 3 + 40 * rnd(), m: [300, 1200, 3000][i % 3] });
console.log(`2. off-grid points: ${pts.map(q => `(p ${q.p.toFixed(4)}, kappa ${q.kappa.toFixed(4)}, Kw ${q.Kw.toFixed(2)}, m ${q.m})`).join(' ')}`);
for (const q of pts) {
  const t = table(q.m, q.Kw);
  const g2 = (kind, form, ef) => { const r = mk(q.p, q.kappa, kind, form, ef); return sixteen(t, r, 0, 0, ef) - sixteen(t, r, 3, 1, ef); };
  const g7 = (pp, kind, form, ef) => { const r = mk(pp, q.kappa, kind, form, ef); return ex(walk(t, r, 'ER', ef)) - ex(walk(t, r, 'RE', ef)); };
  const tf = { om: t.om, sv: t.sv, h: Array(q.m).fill(t.h.reduce((a, b) => a + b, -0.0) / q.m) };
  const a4 = (kind, form, ef) => { const r = mk(0.5, q.kappa, kind, form, ef); return ex(walk(tf, r, 'ER', ef)) - ex(walk(tf, r, 'RE', ef)); };
  const net = ex(walk(t, mk(q.p, q.kappa, 0, 'abs', Math.exp), 'ER', Math.exp)) - ex(walk(t, mk(q.p, q.kappa, 0, 'abs', Math.exp), 'RE', Math.exp));
  const row = (lab, f) => `${lab}: k0 ${f(0, 'abs', Math.exp).toExponential(2)} | k0/expK ${f(0, 'abs', expK).toExponential(2)} | k1 abs ${f(1, 'abs', Math.exp).toExponential(2)} | k1 diff ${f(1, 'diff', Math.exp).toExponential(2)}`;
  console.log(`  m ${q.m}: ER-RE net ${net.toExponential(3)}`);
  console.log(`    G2 offset-1 (0,0)-(3,1)  ${row('', (k, f, e) => g2(k, f, e))}`);
  console.log(`    G7 p=0 ${row('', (k, f, e) => g7(0, k, f, e))}`);
  console.log(`    G7 p=1 ${row('', (k, f, e) => g7(1, k, f, e))}`);
  console.log(`    A4 flat ${row('', (k, f, e) => a4(k, f, e))}`);
}
// ---- 3. rates over 60 off-grid points; final states ----
{ let c = { g2a: 0, g2d: 0, g7a: 0, g7d: 0, a4k0: 0, a4k0K: 0, a4a: 0, a4d: 0, rtEnd: 0 }; const N = 60; let ends = [];
  for (let i = 0; i < N; i++) {
    const q = { p: 0.07 + 0.86 * rnd(), kappa: 0.02 + 3.5 * rnd(), Kw: 2 + 60 * rnd(), m: 200 + Math.floor(2000 * rnd()) };
    const t = table(q.m, q.Kw);
    const g2 = (kind, form) => { const r = mk(q.p, q.kappa, kind, form, Math.exp); return sixteen(t, r, 0, 0, Math.exp) - sixteen(t, r, 3, 1, Math.exp); };
    const g7 = (pp, kind, form) => { const r = mk(pp, q.kappa, kind, form, Math.exp); return ex(walk(t, r, 'ER', Math.exp)) - ex(walk(t, r, 'RE', Math.exp)); };
    const tf = { om: t.om, sv: t.sv, h: Array(q.m).fill(t.h.reduce((a, b) => a + b, -0.0) / q.m) };
    const a4 = (kind, form, ef) => { const r = mk(0.5, q.kappa, kind, form, ef); return ex(walk(tf, r, 'ER', ef)) - ex(walk(tf, r, 'RE', ef)); };
    if (g2(1, 'abs') !== 0) c.g2a++; if (g2(1, 'diff') !== 0) c.g2d++;
    if (g7(0, 1, 'abs') !== 0 || g7(1, 1, 'abs') !== 0) c.g7a++; if (g7(0, 1, 'diff') !== 0 || g7(1, 1, 'diff') !== 0) c.g7d++;
    if (a4(0, 'abs', Math.exp) !== 0) c.a4k0++; if (a4(0, 'abs', expK) !== 0) c.a4k0K++; if (a4(1, 'abs', Math.exp) !== 0) c.a4a++; if (a4(1, 'diff', Math.exp) !== 0) c.a4d++;
    const y = walk(t, mk(q.p, q.kappa, 0, 'abs', Math.exp), 'ER', Math.exp); ends.push(y[0] - y[1]);
    const cnt = y[0] + y[1], uz = 0.5 * (y[0] - y[1]); if (0.5 * cnt + uz !== y[0] || 0.5 * cnt - uz !== y[1]) c.rtEnd++;
  }
  console.log(`3. over ${N} off-grid points (nonzero counts): ${JSON.stringify(c)}; |A-B| at the end from ${Math.min(...ends.map(Math.abs)).toExponential(2)} to ${Math.max(...ends.map(Math.abs)).toExponential(2)}`); }
// ---- 4. the last read's trace change, A4's mechanism, on states with a live last read ----
{ let n0 = 0, n1a = 0, n1d = 0, N = 100000;
  for (let i = 0; i < N; i++) { const A = 0.5 + (rnd() - 0.5) * 0.02, B = 0.5 + (rnd() - 0.5) * 0.02, e = rnd();
    const y0 = [A, B, 0], y1 = [A, B, 0], y2 = [A, B, 0]; const ef = () => e;
    mk(0.5, 1, 0, 'abs', ef)(y0, 1); mk(0.5, 1, 1, 'abs', ef)(y1, 1); mk(0.5, 1, 1, 'diff', ef)(y2, 1);
    const tr = A + B; if (y0[0] + y0[1] !== tr) n0++; if (y1[0] + y1[1] !== tr) n1a++; if (y2[0] + y2[1] !== tr) n1d++; }
  console.log(`4. one read at p = 0.5 on random |A-B| <= 1e-2, trace changed: kind 0 ${n0}/${N}, kind 1 abs ${n1a}/${N}, kind 1 diff ${n1d}/${N}`); }
