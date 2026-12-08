// TS review, scratch: entry D (cs, sn = sqrt((1 +- e)/2)) against the instrument's cos/sin(0.5 acos e); the dilated walk
// (dilated_read.rs replica, no zero-product skipped) against the toy (readop). OFF-GRID: synthetic tables, drawn (p, kappa)
// away from ONE-READ-1 section 7; no source(K), no K. JS Math.acos/cos/sin stand in for the platform libm.
let seed = 0x7a6ba575n;
const rnd = () => { seed = (seed * 6364136223846793005n + 1442695040888963407n) & 0xFFFFFFFFFFFFFFFFn; return Number(seed >> 11n) / 2 ** 53; };
const ulp = x => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); const v = b.getBigUint64(0); b.setBigUint64(0, v + 1n); return b.getFloat64(0) - x; };
// 1. per-entry differences
{ let wc = 0, ws = 0, nc = 0, ns = 0, N = 1e6;
  for (let i = 0; i < N; i++) { const e = i < N / 2 ? Math.exp(-40 * rnd()) : Math.exp(-1e-6 * rnd()); const th = 0.5 * Math.acos(e);
    const c1 = Math.cos(th), s1 = Math.sin(th), c2 = Math.sqrt(0.5 * (1.0 + e)), s2 = Math.sqrt(0.5 * (1.0 - e));
    if (c1 !== c2) nc++; if (s1 !== s2) ns++; wc = Math.max(wc, Math.abs(c1 - c2) / ulp(c2)); if (s2 > 0) ws = Math.max(ws, Math.abs(s1 - s2) / ulp(s2)); }
  console.log(`1. 1e6 widths: cos differs in ${nc}, worst ${wc} ulp; sin differs in ${ns}, worst ${ws} ulp`); }
const C = (re, im) => [re, im], Z = () => [0, 0];
const m = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], ad = (a, b) => [a[0] + b[0], a[1] + b[1]], cj = a => [a[0], -a[1]];
const M4 = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, Z));
const mm = (a, b) => { const r = M4(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i][j] = ad(r[i][j], m(a[i][k], b[k][j])); return r; };
const dag = a => { const r = M4(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r[i][j] = cj(a[j][i]); return r; };
const conj = a => { const r = M4(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) r[i][j] = cj(a[i][j]); return r; };
const maxdiff = (a, b) => { let d = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) d = Math.max(d, Math.abs(a[i][j][0] - b[i][j][0]), Math.abs(a[i][j][1] - b[i][j][1])); return d; };
function U(s2, c2, t, cs, sn) { const nrm = Math.sqrt(1 + t * t), a = s2 / nrm, b = -c2 / nrm, tt = t / nrm;
  const sys = [[C(b, 0), C(a, -tt)], [C(a, tt), C(-b, 0)]]; const u = M4();
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < 2; k++) for (let l = 0; l < 2; l++) {
    const g = k !== l ? sys[i][j] : Z(); const id = (i === j && k === l) ? C(cs, 0) : Z(); u[2 * i + k][2 * j + l] = ad(id, m(C(0, -sn), g)); } return u; }
function apply(u, n) { const rho = M4(); for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) rho[2 * i][2 * j] = n[i][j];
  const r = mm(mm(u, rho), dag(u)); return [[ad(r[0][0], r[1][1]), ad(r[0][2], r[1][3])], [ad(r[2][0], r[3][1]), ad(r[2][2], r[3][3])]]; }
function sector(t, p, kappa, readFirst, todd, anti, trig) { const s2 = 2 * Math.sqrt(p * (1 - p)), c2 = 2 * p - 1, eq = 0.5;
  let n = [[C(eq, 0), Z()], [Z(), C(eq, 0)]]; let worst = 0;
  for (let k = 0; k < t.h.length; k++) { const om = t.om[k], e = Math.exp(-kappa * t.h[k]);
    const [cs, sn] = trig === 'P' ? (th => [Math.cos(th), Math.sin(th)])(0.5 * Math.acos(e)) : [Math.sqrt(0.5 * (1 + e)), Math.sqrt(0.5 * (1 - e))];
    const ul = U(s2, c2, todd, cs, sn); let u = ul; if (anti) { const ua = conj(dag(ul)); worst = Math.max(worst, maxdiff(ua, ul)); u = ua; }
    const ev = () => { n[0][0] = C(eq + (n[0][0][0] - eq) * Math.exp(-om) + t.sv[k], n[0][0][1]); n[0][1] = C(n[0][1][0] * Math.exp(-0.5 * om), n[0][1][1] * Math.exp(-0.5 * om)); n[1][0] = cj(n[0][1]); };
    if (readFirst) { n = apply(u, n); ev(); } else { ev(); n = apply(u, n); } }
  return [n[0][0][0] + n[1][1][0] - 2 * eq, worst]; }
function toy(t, p, kappa, order) { const s2 = 2 * Math.sqrt(p * (1 - p)), c2 = 2 * p - 1, v = [s2, -s2, c2], eq = 0.5, y = [eq, eq, 0];
  for (let k = 0; k < t.h.length; k++) { const ev = () => { y[0] = eq + (y[0] - eq) * Math.exp(-t.om[k]) + t.sv[k]; y[2] *= Math.exp(-0.5 * t.om[k]); };
    const rd = () => { const c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2]; const f = (Math.exp(-kappa * t.h[k]) - 1) * c; for (let j = 0; j < 3; j++) y[j] += f * v[j]; };
    if (order === 'RE') { rd(); ev(); } else { ev(); rd(); } } return y[0] + y[1] - 1; }
function table(m, Kw) { const om = [], sv = [], h = []; let z = 0.2; const r = Math.pow(200, 1 / m); let dec = 0;
  for (let k = 0; k < m; k++) { const z1 = z * r, dz = z1 - z; h.push(dz * (0.7 + 0.6 * rnd())); om.push(Kw * dz * Math.exp(-0.3 * z) * z); const s = 0.01 * dz * Math.exp(-0.5 * z); sv.push(s); dec += s; z = z1; } return { om, sv, h, decays: dec }; }
let wPT = 0, wDT = 0, wDP = 0, wExc = 0, wW = 0, rows = 0;
for (let i = 0; i < 40; i++) { const p = 0.07 + 0.86 * rnd(), kappa = 0.05 + 3.5 * rnd(), Kw = 2 + 60 * rnd(), mm_ = 100 + Math.floor(900 * rnd()), todd = i % 4 === 0 ? 0.3 : 0;
  const t = table(mm_, Kw); const ty = (toy(t, p, kappa, 'ER') - toy(t, p, kappa, 'RE')) / t.decays;
  const [lP] = sector(t, p, kappa, false, todd, false, 'P'), [aP, wp] = sector(t, p, kappa, true, todd, true, 'P');
  const [lD] = sector(t, p, kappa, false, todd, false, 'D'), [aD, wd] = sector(t, p, kappa, true, todd, true, 'D');
  const nP = (lP - aP) / t.decays, nD = (lD - aD) / t.decays;
  if (todd === 0) { wPT = Math.max(wPT, Math.abs(nP - ty) / Math.abs(ty)); wDT = Math.max(wDT, Math.abs(nD - ty) / Math.abs(ty)); wW = Math.max(wW, wp, wd); rows++; }
  wDP = Math.max(wDP, Math.abs(nD - nP) / Math.abs(nP)); wExc = Math.max(wExc, Math.abs(lD - lP) / mm_, Math.abs(aD - aP) / mm_); }
console.log(`2. ${rows} t_odd = 0 points (+10 at t_odd = 0.3): dilated(platform trig) vs toy worst rel ${wPT.toExponential(2)}; dilated(entry D) vs toy ${wDT.toExponential(2)}; D vs platform ${wDP.toExponential(2)} rel; |excess_D - excess_P| / m worst ${wExc.toExponential(2)}; worst |UA - U| at t_odd 0: ${wW}`);
// 3. scale of the D-vs-platform net difference against the excess scale (m eps (|l|+|a|)/decays) and against |net|
{ let rows = [];
  for (let i = 0; i < 40; i++) { const p = 0.07 + 0.86 * rnd(), kappa = 0.05 + 3.5 * rnd(), Kw = 2 + 60 * rnd(), M = 100 + Math.floor(900 * rnd());
    const t = table(M, Kw); const [lP] = sector(t, p, kappa, false, 0, false, 'P'), [aP] = sector(t, p, kappa, true, 0, true, 'P');
    const [lD] = sector(t, p, kappa, false, 0, false, 'D'), [aD] = sector(t, p, kappa, true, 0, true, 'D');
    const nP = (lP - aP) / t.decays, nD = (lD - aD) / t.decays, sc = M * 2 ** -52 * (Math.abs(lP) + Math.abs(aP)) / t.decays;
    rows.push({ rel: Math.abs(nD - nP) / Math.abs(nP), scl: Math.abs(nD - nP) / sc, cond: (Math.abs(lP) + Math.abs(aP)) / Math.abs(lP - aP) }); }
  rows.sort((a, b) => b.rel - a.rel);
  console.log(`3. D vs platform, 40 off-grid points: worst rel ${rows[0].rel.toExponential(2)} at cancellation (|l|+|a|)/|l-a| = ${rows[0].cond.toExponential(2)}; rel > 1.6e-8 at ${rows.filter(r => r.rel > 1.6e-8).length}/40; worst ratio to m eps (|l|+|a|)/decays: ${Math.max(...rows.map(r => r.scl)).toExponential(2)}`); }
