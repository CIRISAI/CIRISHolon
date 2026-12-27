// THE LOWEST STATE OF K LONE WATERS OF LAW 7, all the rigid waters' quantum motion kept, by diffusion of many walkers
// as trial/dimer3.mjs walks a pair: node lowest.mjs NAME K FROM [step a.u., 10] [steps, 4000] [walkers, 3000] [seed]
// The energy of a walker is the walk's own pass on its K waters alone in the column's box, as cluster.mjs reads it
// (dimer3.mjs reads the pair's own row, s_two). FROM is a file that cluster.mjs left; every walker starts at its
// least form. A step moves each water's middle by a normal draw of width sqrt(step / mass) and turns it about its
// own axes by draws of width sqrt(step / moment), then weighs the walker by exp(-(mean of the two energies - the
// level) step) and copies or drops it. The reading is the mean energy of the walkers over 20 blocks, less K lone
// waters. Masses are the isotopes' (15.9949146 and 1.00782503), as in dimer3.mjs.
import { readFileSync, appendFileSync } from 'node:fs';
const S0 = (process.env.TRIAL_ROOT ?? '.') + '/', KD = `${S0}wt/tip/engine/kernel/`, OUT = `${S0}tmp/gap/critic/`;
const [G, S, S5] = await Promise.all(['grow5s.mjs', 'scripts5s.mjs', 'scripts5k.mjs'].map((f) => import(KD + f)));
const [name, K_, FROM, DT_, N_, W_, SEED_] = process.argv.slice(2), K = Number(K_), DT = Number(DT_ || 10), N = Number(N_ || 4000), W0 = Number(W_ || 3000), SEED = Number(SEED_ || 1);
const mod = new WebAssembly.Module(readFileSync(`${S0}tmp/fine7w/count7.wasm`)), m = G.start(mod, 7), SIDE = 60, UP = G.rise(SIDE);
G.column(m, 1, SIDE, UP);
const { head } = S.lawOf(m), { E, L: AU } = G.unitsOf(m), AMU = 1822.888486, MO = 15.9949146, MH = 1.00782503, M = MO + 2 * MH, CM = 219474.6313;
// the molecule in bohr about its middle, by the isotopes' masses
const x = head.arm * head.sin, up = head.arm * head.cos, zo = -2 * MH * up / M, zh = up + zo, I = [2 * MH * zh * zh + MO * zo * zo, 2 * MH * (zh * zh + x * x) + MO * zo * zo, 2 * MH * x * x].map((v) => v * AMU);
let s0 = (SEED * 0x9E3779B1) >>> 0, s1 = 0x7F4A7C15, s2 = 0x12345678, s3 = 0x9ABCDEF1; const next = () => { const t = (s1 << 9) >>> 0; let r = Math.imul(s1, 5) >>> 0; r = Math.imul(((r << 7) | (r >>> 25)) >>> 0, 9) >>> 0; s2 = (s2 ^ s0) >>> 0; s3 = (s3 ^ s1) >>> 0; s1 = (s1 ^ s2) >>> 0; s0 = (s0 ^ s3) >>> 0; s2 = (s2 ^ t) >>> 0; s3 = ((s3 << 11) | (s3 >>> 21)) >>> 0; return r; }; for (let i = 0; i < 50; i++) next();
const uni = () => (next() + 0.5) / 4294967296; let keep = null; const nor = () => { if (keep !== null) { const k = keep; keep = null; return k; } const r = Math.sqrt(-2 * Math.log(uni())), v = 2 * Math.PI * uni(); keep = r * Math.sin(v); return r * Math.cos(v); };
const P5 = new Float64Array(m.u8.buffer, S5.R5, 9 * 120), MID = [SIDE / 2, SIDE / 2, UP / 2], set = (k) => m.d.setInt32(S5.H.n5, k, true);
// a walker: K times (middle 3, axes 9: rows X, Y, Z), bohr
const q = 12 * K, CAP = 2 * W0; let P = new Float64Array(CAP * q), P2 = new Float64Array(CAP * q), V = new Float64Array(CAP), V2 = new Float64Array(CAP), V3 = new Float64Array(CAP);
const lay = (W, o, k) => { for (let i = 0; i < k; i++) { const p = o + 12 * i, c = 9 * i; for (let y = 0; y < 3; y++) { const X = W[p + 3 + y], Z = W[p + 9 + y], R = MID[y] + W[p + y] * AU; P5[c + y] = R + zo * AU * Z; P5[c + 3 + y] = R + (zh * Z + x * X) * AU; P5[c + 6 + y] = R + (zh * Z - x * X) * AU; } } };
let refused = 0; const pass = () => { try { G.passAt(m); const e = m.X.m_e_pot(); return Number.isFinite(e) ? e : NaN; } catch { return NaN; } };
set(1); lay(Float64Array.from([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), 0, 1); const E1 = pass(); set(K);
// a walker's energy less K lone waters, hartree; a refused place and one over 0.2 hartree read 0.2
const energy = (W, o) => { lay(W, o, K); const e = pass(); if (!Number.isFinite(e)) { refused++; return 0.2; } return Math.min((e - K * E1) / E, 0.2); };
const spin = (W, o, sg) => { let u0 = sg[0] * nor(), u1 = sg[1] * nor(), u2 = sg[2] * nor(); const th = Math.sqrt(u0 * u0 + u1 * u1 + u2 * u2), c = Math.cos(th), s = Math.sin(th), v = 1 - c; u0 /= th; u1 /= th; u2 /= th;
  const r00 = c + u0 * u0 * v, r01 = u2 * s + u1 * u0 * v, r02 = -u1 * s + u2 * u0 * v, r10 = -u2 * s + u0 * u1 * v, r11 = c + u1 * u1 * v, r12 = u0 * s + u2 * u1 * v, r20 = u1 * s + u0 * u2 * v, r21 = -u0 * s + u1 * u2 * v, r22 = c + u2 * u2 * v;
  for (let k = 0; k < 3; k++) { const a = W[o + k], b = W[o + 3 + k], d = W[o + 6 + k]; W[o + k] = r00 * a + r01 * b + r02 * d; W[o + 3 + k] = r10 * a + r11 * b + r12 * d; W[o + 6 + k] = r20 * a + r21 * b + r22 * d; } };
// the start: the least form that cluster.mjs left, for every walker
const from = JSON.parse(readFileSync(FROM, 'utf8')).forms[0]; if (from.R.length !== 3 * K) throw new Error('the form is of another count of waters');
for (let i = 0; i < K; i++) { for (let y = 0; y < 3; y++) P[12 * i + y] = from.R[3 * i + y] / AU; for (let y = 0; y < 9; y++) P[12 * i + 3 + y] = from.A[9 * i + y]; }
// the rest shape of cluster.mjs is by the walk's masses and this one by the isotopes': the middles differ by 1e-5 A
const e0 = energy(P, 0); let n = W0; for (let w = 0; w < W0; w++) { P.copyWithin(w * q, 0, q); V[w] = e0; }
const sR = Math.sqrt(DT / (M * AMU)), sg = I.map((v) => Math.sqrt(DT / v)), heat = Math.round(12000 / DT), t0 = process.cpuUsage().user; let ET = e0, sumE = [], blk = 0, bn = 0, low = e0;
for (let t = 0; t < heat + N; t++) { P2.set(P.subarray(0, n * q)); for (let i = 0; i < n; i++) { const p = i * q; for (let w = 0; w < K; w++) { for (let k = 0; k < 3; k++) P2[p + 12 * w + k] += sR * nor(); spin(P2, p + 12 * w + 3, sg); } V2[i] = energy(P2, p); }
  let c = 0, ev = 0; for (let i = 0; i < n; i++) { const w = Math.exp(-(0.5 * (V[i] + V2[i]) - ET) * DT); if (V2[i] < low) low = V2[i]; let k = Math.floor(Math.min(w, 3) + uni()); while (k-- > 0 && c < CAP) { P.set(P2.subarray(i * q, (i + 1) * q), c * q); V3[c] = V2[i]; ev += V2[i]; c++; } }
  n = c; { const t3 = V; V = V3; V3 = t3; } ev /= n; ET = ev - Math.log(n / W0) / (20 * DT); if (t >= heat) { blk += ev; if (++bn === Math.round(N / 20)) { sumE.push(blk / bn); blk = 0; bn = 0; } }
  if (t % 200 === 0) appendFileSync(`${OUT}${name}.txt`, `step ${t} of ${heat + N}: ${n} walkers, the level ${(ET * E).toFixed(3)} kJ/mol, ${((process.cpuUsage().user - t0) / 1e6).toFixed(0)} s\n`); }
const av = sumE.reduce((a, b) => a + b, 0) / sumE.length, er = Math.sqrt(sumE.reduce((a, b) => a + (b - av) ** 2, 0) / (sumE.length * (sumE.length - 1)));
const line = `${name}: ${K} waters of law 7 by the pass, step ${DT} a.u., ${N} steps after ${heat}, ${W0} walkers, seed ${SEED}: they stand at ${(-av * CM).toFixed(1)} +- ${(er * CM).toFixed(1)} cm-1 = ${(-av * E).toFixed(3)} +- ${(er * E).toFixed(3)} kJ/mol under ${K} lone waters; the start ${(e0 * E).toFixed(3)}, the lowest place met ${(low * E).toFixed(3)} kJ/mol; ${refused} places refused; ${((process.cpuUsage().user - t0) / 1e6).toFixed(0)} s`;
console.log(line); appendFileSync(`${OUT}lowest.txt`, line + '\n');
