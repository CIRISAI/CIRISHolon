// A COPY of tmp/ring/ring.mjs for the gap's walk, the published ice alone: --from FRAME starts every copy at a frame of the spread walk laid to this side, --rise k its heights times k;
// --turn k the turnings' moments times k while places are drawn. THE RING OF COPIES ON TRIAL: node ring.mjs NAME P KELVIN PS [--hot ps] [--tau fs] [--inner n] [--gamma 1/ps] [--count n] [--law 7|q] [--every ps] [--ice side] [--seed k]
// P copies of one slab joined in imaginary time by springs between like nuclei; the kernel's own pass gives each copy's push, and this host moves the rigid molecules:
// kick half, [springs' half kick, travel half, bath, travel half, springs' half kick] n times, kick half. P = 1 is the classical walk with the same mover.
import { readFileSync, appendFileSync, writeFileSync } from 'node:fs';
const S0 = (process.env.TRIAL_ROOT ?? '.') + '/', K = `${S0}wt/tip/engine/kernel/`;
const [G, U, S, S5, SU] = await Promise.all(['grow5s.mjs', 'grow5u.mjs', 'scripts5s.mjs', 'scripts5k.mjs', 'scripts5u.mjs'].map((f) => import(K + f)));
const a = process.argv.slice(2), flag = (n, o) => (a.includes(n) ? a[a.indexOf(n) + 1] : o), [name, P_, T_, PS_] = a, P = Number(P_), T = Number(T_), PS = Number(PS_);
const law = flag('--law', 'q'), tau = Number(flag('--tau', 5)) / 1000, inner = Number(flag('--inner', P > 1 ? 4 : 1)), gamma = Number(flag('--gamma', 2)), count = Number(flag('--count', 600)), every = Number(flag('--every', 1)), hot = Number(flag('--hot', 4)), ice = Number(flag('--ice', 0));
let seed = BigInt(flag('--seed', 1)) * 0x9E3779B97F4A7C15n & 0xFFFFFFFFFFFFFFFFn; const mask = 0xFFFFFFFFFFFFFFFFn; let s0 = Number(seed & 0xFFFFFFFFn) >>> 0, s1 = Number(seed >> 32n) >>> 0, s2 = 0x12345678, s3 = 0x9ABCDEF1; void mask;
const next = () => { const t = (s1 << 9) >>> 0; let r = Math.imul(s1, 5) >>> 0; r = Math.imul(((r << 7) | (r >>> 25)) >>> 0, 9) >>> 0; s2 = (s2 ^ s0) >>> 0; s3 = (s3 ^ s1) >>> 0; s1 = (s1 ^ s2) >>> 0; s0 = (s0 ^ s3) >>> 0; s2 = (s2 ^ t) >>> 0; s3 = ((s3 << 11) | (s3 >>> 21)) >>> 0; return r; };
const uni = () => (next() + (next() >>> 11) * 4294967296 + 0.5) / 9007199254740992 / 1; let keep = null; const nor = () => { if (keep !== null) { const k = keep; keep = null; return k; } const u = (next() + 0.5) / 4294967296, v = (next() + 0.5) / 4294967296, r = Math.sqrt(-2 * Math.log(u)); keep = r * Math.sin(2 * Math.PI * v); return r * Math.cos(2 * Math.PI * v); }; void uni;
const mod = new WebAssembly.Module(readFileSync(`${S0}tmp/fine7w/count7.wasm`)), map = law === 'q' ? SU.readMaps(`${S0}tmp/quantum/tip4pq.json`) : null, make = () => (law === 'q' ? U.start(mod, 6, 0, map) : G.start(mod, 7)), m = make(), Q = law === 'q' ? U : G;
const nz = Math.round(count / 120), [side, up] = ice ? [ice, G.rise(ice)] : G.MELT; Q.column(m, nz, side, up); const n = m.X.m_n();
const HB = 0.0635078, KB = 0.0083144626, ACC = 100.0, F5 = 0x1EC4000, len = 72 * n, MO = 15.9994, MH = 1.008, M = MO + 2 * MH;
if (law !== 'q' && law !== '7') throw new Error('law q or 7'); const TH = Number(flag('--turn', 1));
const f64 = (at) => new Float64Array(m.u8.buffer, at, 9 * n);
// a rest made by the kernel's own walk: hot, then the bath's temperature
if (!ice) { Q.bathed(m, 500, hot, G.HOT); Q.bathed(m, Math.max(T, 300), 1.0, G.HOT); } Q.bathed(m, T, ice ? 2.0 : 1.0, G.HOT); m.X.m_set_bath(0, T, 0.05);
// the molecule: O at (0,0,zo), H at (+-x,0,zh) of its centre
const r0 = Float64Array.from(f64(S5.R5)), g = (() => { const d = (i, j) => Math.hypot(...[0, 1, 2].map((k) => r0[3 * i + k] - r0[3 * j + k])); const oh = d(0, 1), hh = d(1, 2), x = hh / 2, z = Math.sqrt(oh * oh - x * x), c = 2 * MH * z / M; return { x, zo: -c, zh: z - c }; })();
const I = [2 * MH * g.zh ** 2 + MO * g.zo ** 2, 2 * MH * (g.zh ** 2 + g.x ** 2) + MO * g.zo ** 2, 2 * MH * g.x ** 2];
const J = I.map((x) => x * TH);
const MU = Number(flag('--mass', P)), TS = P * T, kT = KB * TS / MU, wP = P * KB * T / HB, kO = MO * wP * wP / ACC, kH = MH * wP * wP / ACC;                                    // springs, kJ/mol/A2
const N3 = 3 * n, C = Array.from({ length: P }, () => ({ R: new Float64Array(N3), A: new Float64Array(9 * n), V: new Float64Array(N3), L: new Float64Array(N3), r: new Float64Array(9 * n), f: new Float64Array(9 * n), h: new Float64Array(9 * n), e: 0 }));
const lay = (c) => { const { R, A, r } = c; for (let i = 0; i < n; i++) { const q = 9 * i, p = 3 * i; for (let k = 0; k < 3; k++) { const X = A[q + k], Z = A[q + 6 + k], o = R[p + k]; r[q + k] = o + g.zo * Z; r[q + 3 + k] = o + g.zh * Z + g.x * X; r[q + 6 + k] = o + g.zh * Z - g.x * X; } } };
for (const c of C) { for (let i = 0; i < n; i++) { const q = 9 * i, p = 3 * i, O = [0, 1, 2].map((k) => r0[q + k]), a1 = [0, 1, 2].map((k) => r0[q + 3 + k]), b1 = [0, 1, 2].map((k) => r0[q + 6 + k]), X = a1.map((v, k) => v - b1[k]), Z = a1.map((v, k) => 0.5 * (v + b1[k]) - O[k]), nx = Math.hypot(...X), nzz = Math.hypot(...Z);
  for (let k = 0; k < 3; k++) { c.R[p + k] = (MO * O[k] + a1[k] + b1[k]) / M; c.A[q + k] = X[k] / nx; c.A[q + 6 + k] = Z[k] / nzz; } const [x0, x1, x2] = [0, 1, 2].map((k) => c.A[q + k]), [z0, z1, z2] = [0, 1, 2].map((k) => c.A[q + 6 + k]); c.A[q + 3] = z1 * x2 - z2 * x1; c.A[q + 4] = z2 * x0 - z0 * x2; c.A[q + 5] = z0 * x1 - z1 * x0;
  for (let k = 0; k < 3; k++) { c.V[p + k] = Math.sqrt(kT * ACC / M) * nor(); c.L[p + k] = Math.sqrt(kT * ACC * J[k]) * nor(); } }
  if (flag('--from', '')) { const fr = JSON.parse(readFileSync(flag('--from'), 'utf8')), k = side / fr.side, up5 = Number(flag('--rise', 1)); c.R.set(fr.R.map((v, i) => (i % 3 === 2 ? v * up5 : v * k))); c.A.set(fr.A); } lay(c); }
// L is the body's angular momentum, amu A2/ps
const FREE = a.includes('--free');
const look = (c) => { if (FREE) { c.f.fill(0); return; } f64(S5.R5).set(c.r); Q.passAt(m); c.f.set(f64(F5)); c.e = m.X.m_e_pot(); };
const kick = (c, F, dt) => { const { V, L, A } = c, s = dt * ACC / MU; for (let i = 0; i < n; i++) { const q = 9 * i, p = 3 * i, f0 = F[q], f1 = F[q + 1], f2 = F[q + 2], h0 = F[q + 3], h1 = F[q + 4], h2 = F[q + 5], g0 = F[q + 6], g1 = F[q + 7], g2 = F[q + 8];
  V[p] += s / M * (f0 + h0 + g0); V[p + 1] += s / M * (f1 + h1 + g1); V[p + 2] += s / M * (f2 + h2 + g2);
  // the push in the body's frame: X, Y, Z rows of A
  const X = (u0, u1, u2) => A[q] * u0 + A[q + 1] * u1 + A[q + 2] * u2, Y = (u0, u1, u2) => A[q + 3] * u0 + A[q + 4] * u1 + A[q + 5] * u2, Z = (u0, u1, u2) => A[q + 6] * u0 + A[q + 7] * u1 + A[q + 8] * u2;
  const fy = Y(f0, f1, f2), fx = X(f0, f1, f2), hx = X(h0, h1, h2), hy = Y(h0, h1, h2), hz = Z(h0, h1, h2), gx = X(g0, g1, g2), gy = Y(g0, g1, g2), gz = Z(g0, g1, g2);
  // torque = d x f: O at (0,0,zo): (-zo fy, zo fx, 0); H at (+-x,0,zh): (-zh hy, zh hx - x hz, x hy)
  L[p] += s * (-g.zo * fy - g.zh * (hy + gy)); L[p + 1] += s * (g.zo * fx + g.zh * (hx + gx) - g.x * (hz - gz)); L[p + 2] += s * g.x * (hy - gy); } };
// a free turning, split about the body's axes: 1 2 3 2 1; about axis k the frame turns by L_k t/I_k and L with it
const turn = (c, k, t) => { const { A, L } = c, k1 = (k + 1) % 3, k2 = (k + 2) % 3, w = t / J[k]; for (let i = 0; i < n; i++) { const p = 3 * i, q = 9 * i, th = L[p + k] * w, cs = Math.cos(th), sn = Math.sin(th), l1 = L[p + k1], l2 = L[p + k2]; L[p + k1] = cs * l1 + sn * l2; L[p + k2] = cs * l2 - sn * l1;
  for (let x = 0; x < 3; x++) { const u = A[q + 3 * k1 + x], v = A[q + 3 * k2 + x]; A[q + 3 * k1 + x] = cs * u + sn * v; A[q + 3 * k2 + x] = cs * v - sn * u; } } };
const travel = (c, t) => { const { R, V } = c; for (let i = 0; i < N3; i++) R[i] += V[i] * t; turn(c, 0, t / 2); turn(c, 1, t / 2); turn(c, 2, t); turn(c, 1, t / 2); turn(c, 0, t / 2); };
const bath = (c, t) => { const e = Math.exp(-gamma * t), s = Math.sqrt((1 - e * e) * kT * ACC), v = s / Math.sqrt(M), l = J.map((x) => s * Math.sqrt(x)), { V, L } = c; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const p = 3 * i + k; V[p] = e * V[p] + v * nor(); L[p] = e * L[p] + l[k] * nor(); } };
const springs = () => { for (let s = 0; s < P; s++) { const h = C[s].h, r = C[s].r, u = C[(s + 1) % P].r, d = C[(s + P - 1) % P].r; for (let i = 0; i < 9 * n; i++) h[i] = (i % 9 < 3 ? kO : kH) * (u[i] + d[i] - 2 * r[i]); } };
const wall = [m.d.getFloat64(S5.H.floor5, true), m.d.getFloat64(S5.H.ceil5, true)];
const dt = tau, di = tau / inner, t0 = process.cpuUsage().user, out = `${S0}tmp/gap/walk/${name}.txt`;
for (const c of C) look(c); if (P > 1) springs();
const step = () => {
  for (const c of C) kick(c, c.f, dt / 2);
  for (let q = 0; q < inner; q++) { if (P > 1) for (const c of C) kick(c, c.h, di / 2); for (const c of C) { travel(c, di / 2); bath(c, di); travel(c, di / 2); lay(c); } if (P > 1) { springs(); for (const c of C) kick(c, c.h, di / 2); } }
  // the drift of the whole is taken off, as the kernel's hold takes it
  for (let k = 0; k < 3; k++) { let v = 0; for (const c of C) for (let i = 0; i < n; i++) v += c.V[3 * i + k]; v /= n * P; for (const c of C) for (let i = 0; i < n; i++) c.V[3 * i + k] -= v; }
  for (const c of C) { look(c); kick(c, c.f, dt / 2); } };
const SPREAD = 0.002, MPA = 1660.53906717, MASS = 18.015 * 1.66053907, wider = new Map(), settle = Number(flag('--settle', 0)), rows = [];
const pushOf = (rho) => { const e = [-SPREAD, SPREAD].map((s) => { if (!wider.has(s)) { const t = make(); Q.column(t, nz, side * (1 + s), up); wider.set(s, t); } const t = wider.get(s), F = new Float64Array(t.u8.buffer, S5.R5, 9 * n); let q = 0;
  for (const c of C) { for (let i = 0; i < n; i++) for (let x = 0; x < 3; x++) { let mid = 0; if (x < 2) for (const d of C) mid += d.r[9 * i + x] / P; for (let j = 0; j < 3; j++) F[9 * i + 3 * j + x] = c.r[9 * i + 3 * j + x] + s * mid; } Q.passAt(t); q += t.X.m_e_pot() / (P * n); } return q; });
  return ((2 * KB * T - (e[1] - e[0]) / (2 * SPREAD)) / (2 * (MASS / rho))) * MPA; };
const dense = (c) => { const f = { side, r: c.r }; return ice ? G.crystal(f, nz) : G.middle(f); };
// the kinetic energy: the nuclei's own by the springs (the thermodynamic form), kJ/mol a molecule: 3 P kT_real for six freedoms a copy, less the springs' energy a molecule
const kin = () => { let e = 0; if (P > 1) for (let s = 0; s < P; s++) { const r = C[s].r, u = C[(s + 1) % P].r; for (let i = 0; i < 9 * n; i++) { const d = r[i] - u[i]; e += 0.5 * (i % 9 < 3 ? kO : kH) * d * d; } } return 3 * P * KB * T - e / (P * n); };
const whole = () => { let e = 0; for (const c of C) { e += c.e; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const p = 3 * i + k; e += MU * (0.5 * M * c.V[p] ** 2 + 0.5 * c.L[p] ** 2 / I[k]) / ACC; } } if (P > 1) for (let s = 0; s < P; s++) { const r = C[s].r, u = C[(s + 1) % P].r; for (let i = 0; i < 9 * n; i++) { const d = r[i] - u[i]; e += 0.5 * (i % 9 < 3 ? kO : kH) * d * d; } } return e / (P * n); };
const speeds = () => { let e = 0; for (const c of C) for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const p = 3 * i + k; e += (0.5 * M * c.V[p] ** 2 + 0.5 * c.L[p] ** 2 / J[k]) / ACC; } return MU * e / (3 * n * P * KB * P); };
writeFileSync(out, `${n} waters, law ${law}, ${P} copies at ${T} K, ${1000 * tau} fs, ${inner} inner, each copy ${MU} times its own mass, bath ${gamma} a ps, side ${side}; walls ${wall.map((x) => x.toFixed(1)).join(' to ')}; moments ${I.map((x) => x.toFixed(4)).join(' ')}\n`);
for (let b = 1; b <= Math.round(PS / every); b++) { let k = 0, r = 0, e = 0, kn = 0, ts = 0, w = 0, wo = 0, pu = 0, np = 0; const N = Math.round(every / tau);
  for (let q = 1; q <= N; q++) { step(); if (b * every > settle && q % Math.round(0.25 / tau) === 0) { let d = 0; for (const c of C) d += dense(c) / P; pu += pushOf(d); np++; } if (q % Math.round(0.05 / tau) === 0) { k++; for (const c of C) { r += dense(c) / P; e += c.e / (P * n); } kn += kin(); ts += speeds(); if (P > 1) { let s = 0; for (let i = 0; i < n; i++) for (let x = 0; x < 3; x++) { let mu = 0; for (const c of C) mu += c.r[9 * i + 3 + x] / P; for (const c of C) s += (c.r[9 * i + 3 + x] - mu) ** 2; } w += s / (3 * n * P); let o = 0; for (let i = 0; i < 3 * n; i++) { let mu = 0; for (const c of C) mu += c.R[i] / P; for (const c of C) o += (c.R[i] - mu) ** 2; } wo += o / (3 * n * P); } } }
  appendFileSync(out, `${(b * every).toFixed(1).padStart(6)} ps  ${(r / k).toFixed(4)} g/cm3  U ${(e / k).toFixed(3)}  K ${(kn / k).toFixed(3)} kJ/mol  speeds ${(ts / k).toFixed(1)} K  the H's spread ${Math.sqrt(w / k).toFixed(4)} A, the centre's ${Math.sqrt(wo / k).toFixed(5)}${gamma ? '' : `  whole ${whole().toFixed(5)}`}  push ${np ? (pu / np).toFixed(1) : '-'} MPa  ${((process.cpuUsage().user - t0) / 1e6).toFixed(0)} s\n`); if (b * every > settle) rows.push([r / k, e / k, kn / k, np ? pu / np : NaN]); }
const err = (v) => { const g = Math.max(1, Math.floor(v.length / 5)), z = Array.from({ length: Math.floor(v.length / g) }, (_, i) => v.slice(i * g, (i + 1) * g).reduce((a, x) => a + x, 0) / g), av = z.reduce((a, x) => a + x, 0) / z.length; return [av, Math.sqrt(z.reduce((a, x) => a + (x - av) ** 2, 0) / Math.max(1, z.length * (z.length - 1)))]; };
if (rows.length > 1) { const line = { name, law, P, T, side, count: n, ps: PS, settle, rho: err(rows.map((x) => x[0])), U: err(rows.map((x) => x[1])), K: err(rows.map((x) => x[2])), push: err(rows.map((x) => x[3])), cpu: process.cpuUsage().user / 1e6 }; appendFileSync(out, `${JSON.stringify(line)}\n`); appendFileSync(`${S0}tmp/gap/walk/ringrows.jsonl`, `${JSON.stringify(line)}\n`); }
appendFileSync(out, 'ended\n');
