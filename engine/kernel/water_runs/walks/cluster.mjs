// LAW 7'S LEAST ENERGIES OF A FEW LONE WATERS: node cluster.mjs NAME K [--tries n] [--seed s] [--hot K] [--side A]
// K rigid waters alone in the column's box (side 60 A, periodic across, walls above and below), read by the walk's
// own pass: the module's count of molecules is set to K after the column is laid, and the pass then sums over K. Two
// waters by this pass stand within 0.06 kJ/mol of the pair's own reading s_two (walks/REPORT.md, task 6).
// Each try lays the K waters at seeded places and turnings, walks them in a bath that cools from --hot to 0 K, then
// takes their speed off whenever they climb, until no push is over 1e-4 kJ/mol/A. The forms found are told apart by
// their bonds (a hydrogen within 2.45 A of another water's oxygen): how many, each water's count, the rings of
// three, four, five and six. The least of each form is written to TRIAL_ROOT/tmp/gap/critic/NAME.json.
import { readFileSync, writeFileSync, appendFileSync } from 'node:fs';
const S0 = (process.env.TRIAL_ROOT ?? '.') + '/', KD = `${S0}wt/tip/engine/kernel/`, OUT = `${S0}tmp/gap/critic/`;
const [G, S5] = await Promise.all(['grow5s.mjs', 'scripts5k.mjs'].map((f) => import(KD + f)));
const a = process.argv.slice(2), flag = (n, o) => (a.includes(n) ? a[a.indexOf(n) + 1] : o), name = a[0], K = Number(a[1]);
const TRIES = Number(flag('--tries', 100)), HOT = Number(flag('--hot', 150)), SIDE = Number(flag('--side', 60));
let s0 = (Number(flag('--seed', 1)) * 0x9E3779B1) >>> 0, s1 = 0x7F4A7C15, s2 = 0x12345678, s3 = 0x9ABCDEF1;
const next = () => { const t = (s1 << 9) >>> 0; let r = Math.imul(s1, 5) >>> 0; r = Math.imul(((r << 7) | (r >>> 25)) >>> 0, 9) >>> 0; s2 = (s2 ^ s0) >>> 0; s3 = (s3 ^ s1) >>> 0; s1 = (s1 ^ s2) >>> 0; s0 = (s0 ^ s3) >>> 0; s2 = (s2 ^ t) >>> 0; s3 = ((s3 << 11) | (s3 >>> 21)) >>> 0; return r; };
for (let i = 0; i < 50; i++) next();
const uni = () => (next() + 0.5) / 4294967296; let keep = null;
const nor = () => { if (keep !== null) { const k = keep; keep = null; return k; } const r = Math.sqrt(-2 * Math.log(uni())), v = 2 * Math.PI * uni(); keep = r * Math.sin(v); return r * Math.cos(v); };
const mod = new WebAssembly.Module(readFileSync(`${S0}tmp/fine7w/count7.wasm`)), m = G.start(mod, 7), UP = G.rise(SIDE);
G.column(m, 1, SIDE, UP);
const KB = 0.0083144626, ACC = 100.0, F5 = 0x1EC4000, MO = 15.9994, MH = 1.008, M = MO + 2 * MH, MID = [SIDE / 2, SIDE / 2, UP / 2];
const P = new Float64Array(m.u8.buffer, S5.R5, 9 * 120), FF = new Float64Array(m.u8.buffer, F5, 9 * 120), r0 = Float64Array.from(P.subarray(0, 9));
const g = (() => { const d = (i, j) => Math.hypot(...[0, 1, 2].map((k) => r0[3 * i + k] - r0[3 * j + k])); const oh = d(0, 1), hh = d(1, 2), x = hh / 2, z = Math.sqrt(oh * oh - x * x), c = 2 * MH * z / M; return { x, zo: -c, zh: z - c }; })();
const I = [2 * MH * g.zh ** 2 + MO * g.zo ** 2, 2 * MH * (g.zh ** 2 + g.x ** 2) + MO * g.zo ** 2, 2 * MH * g.x ** 2];
const set = (k) => m.d.setInt32(S5.H.n5, k, true);
// the places of k waters from their middles R and their axes A (rows X, Y, Z), laid about the box's middle
const lay = (R, A, k) => { for (let i = 0; i < k; i++) { const q = 9 * i, p = 3 * i; for (let x = 0; x < 3; x++) { const X = A[q + x], Z = A[q + 6 + x], o = MID[x] + R[p + x]; P[q + x] = o + g.zo * Z; P[q + 3 + x] = o + g.zh * Z + g.x * X; P[q + 6 + x] = o + g.zh * Z - g.x * X; } } };
const pass = () => { G.passAt(m); return m.X.m_e_pot(); };
set(1); lay(new Float64Array(3), Float64Array.from([1, 0, 0, 0, 1, 0, 0, 0, 1]), 1); const E1 = pass(); set(K);
const N3 = 3 * K, R = new Float64Array(N3), A = new Float64Array(9 * K), V = new Float64Array(N3), L = new Float64Array(N3), F = new Float64Array(N3), W = new Float64Array(N3);
// the push on each middle and the turning push on the body's own axes; the energy less K lone waters, kJ/mol
const force = () => { lay(R, A, K); let e; try { e = pass() - K * E1; } catch { return NaN; } for (let i = 0; i < K; i++) { const q = 9 * i, p = 3 * i, f = FF;
  const h = [0, 1, 2].map((x) => f[q + 3 + x] + f[q + 6 + x]), d = [0, 1, 2].map((x) => f[q + 3 + x] - f[q + 6 + x]), X = [0, 1, 2].map((x) => A[q + x]), Z = [0, 1, 2].map((x) => A[q + 6 + x]);
  const aa = [0, 1, 2].map((x) => g.zo * f[q + x] + g.zh * h[x]), bb = d.map((x) => g.x * x), t = [0, 1, 2].map((x) => { const y = (x + 1) % 3, z = (x + 2) % 3; return Z[y] * aa[z] - Z[z] * aa[y] + X[y] * bb[z] - X[z] * bb[y]; });
  for (let x = 0; x < 3; x++) { F[p + x] = f[q + x] + h[x]; W[p + x] = A[q + 3 * x] * t[0] + A[q + 3 * x + 1] * t[1] + A[q + 3 * x + 2] * t[2]; } } return e; };
const kick = (h) => { const s = h * ACC; for (let i = 0; i < N3; i++) { V[i] += s / M * F[i]; L[i] += s * W[i]; } };
const turn = (k, t) => { const k1 = (k + 1) % 3, k2 = (k + 2) % 3, w = t / I[k]; for (let i = 0; i < K; i++) { const p = 3 * i, q = 9 * i, th = L[p + k] * w, cs = Math.cos(th), sn = Math.sin(th), l1 = L[p + k1], l2 = L[p + k2]; L[p + k1] = cs * l1 + sn * l2; L[p + k2] = cs * l2 - sn * l1;
  for (let x = 0; x < 3; x++) { const u = A[q + 3 * k1 + x], v = A[q + 3 * k2 + x]; A[q + 3 * k1 + x] = cs * u + sn * v; A[q + 3 * k2 + x] = cs * v - sn * u; } } };
const travel = (t) => { for (let i = 0; i < N3; i++) R[i] += V[i] * t; turn(0, t / 2); turn(1, t / 2); turn(2, t); turn(1, t / 2); turn(0, t / 2); };
const bath = (h, T, gm) => { const e = Math.exp(-gm * h), s = Math.sqrt((1 - e * e) * KB * T * ACC); for (let i = 0; i < N3; i++) { V[i] = e * V[i] + s / Math.sqrt(M) * nor(); L[i] = e * L[i] + s * Math.sqrt(I[i % 3]) * nor(); } };
const unit = (k) => { const v = Array.from({ length: k }, nor), n = Math.hypot(...v); return v.map((t) => t / n); };
const mat = ([q0, b, c, d]) => [1 - 2 * (c * c + d * d), 2 * (b * c + q0 * d), 2 * (b * d - q0 * c), 2 * (b * c - q0 * d), 1 - 2 * (b * b + d * d), 2 * (c * d + q0 * b), 2 * (b * d + q0 * c), 2 * (c * d - q0 * b), 1 - 2 * (b * b + c * c)];
// the bonds of the form that stands: donor, acceptor
const bonds = () => { lay(R, A, K); const b = []; for (let i = 0; i < K; i++) for (let j = 0; j < K; j++) if (i !== j) for (const h of [3, 6]) if (Math.hypot(P[9 * i + h] - P[9 * j], P[9 * i + h + 1] - P[9 * j + 1], P[9 * i + h + 2] - P[9 * j + 2]) < 2.45) b.push([i, j]); return b; };
const formOf = (b) => { const adj = Array.from({ length: K }, () => new Set()); for (const [i, j] of b) { adj[i].add(j); adj[j].add(i); } const deg = adj.map((x) => x.size).sort((x, y) => y - x), rings = [0, 0, 0, 0];
  // the rings of 3 to 6 waters with no chord are counted by their sets of waters
  const seen = new Set(), walk = (path) => { const last = path[path.length - 1]; for (const nx of adj[last]) { if (nx === path[0] && path.length >= 3) { const key = [...path].sort().join(','); if (!seen.has(key)) { let chord = false; for (let x = 0; x < path.length; x++) for (let y = x + 2; y < path.length; y++) if (!(x === 0 && y === path.length - 1) && adj[path[x]].has(path[y])) chord = true; if (!chord) { seen.add(key); rings[path.length - 3]++; } } } else if (!path.includes(nx) && path.length < 6) walk([...path, nx]); } };
  for (let i = 0; i < K; i++) walk([i]); const reach = new Set([0]), todo = [0]; while (todo.length) for (const nx of adj[todo.pop()]) if (!reach.has(nx)) { reach.add(nx); todo.push(nx); }
  const twice = b.length - new Set(b.map(([i, j]) => (i < j ? `${i},${j}` : `${j},${i}`))).size;
  return `${reach.size === K ? '' : 'apart, '}${b.length} bonds${twice ? ` (${twice} pairs bound twice)` : ''}, waters' ${deg.join('')}, rings of 3 4 5 6: ${rings.join(' ')}`; };
const best = new Map(), out = `${OUT}${name}.txt`, DT = 0.004, t0 = process.cpuUsage().user;
writeFileSync(out, `${K} waters of law 7 alone in a box of side ${SIDE} A, ${TRIES} tries cooled from ${HOT} K; one water alone reads ${E1.toFixed(5)} kJ/mol\n`);
for (let t = 0; t < TRIES; t++) {
  // the start: each water at a seeded place no nearer than 2.7 A and no farther than 3.3 A from one laid before it
  for (let i = 0; i < K; i++) { for (;;) { const from = i ? Math.floor(uni() * i) : 0, d = unit(3), rr = 2.7 + 0.6 * uni(), c = i ? [0, 1, 2].map((x) => R[3 * from + x] + rr * d[x]) : [0, 0, 0]; let ok = true; for (let j = 0; j < i; j++) if (Math.hypot(c[0] - R[3 * j], c[1] - R[3 * j + 1], c[2] - R[3 * j + 2]) < 2.7) ok = false; if (ok) { R.set(c, 3 * i); break; } } A.set(mat(unit(4)), 9 * i); }
  { const c = [0, 1, 2].map((x) => { let v = 0; for (let i = 0; i < K; i++) v += R[3 * i + x] / K; return v; }); for (let i = 0; i < N3; i++) R[i] -= c[i % 3]; }
  V.fill(0); L.fill(0); let e = force(), bad = !Number.isFinite(e); const NA = 6000;
  for (let q = 0; q < NA && !bad; q++) { kick(DT / 2); travel(DT / 2); bath(DT, HOT * (1 - q / NA), 4); travel(DT / 2); e = force(); bad = !Number.isFinite(e); kick(DT / 2); }
  let q = 0, big = 1; for (; q < 60000 && !bad; q++) { kick(DT / 2); let pw = 0; for (let i = 0; i < N3; i++) pw += F[i] * V[i] + W[i] * L[i] / I[i % 3]; if (pw < 0) { V.fill(0); L.fill(0); } travel(DT); e = force(); bad = !Number.isFinite(e); kick(DT / 2); big = 0; for (let i = 0; i < N3; i++) big = Math.max(big, Math.abs(F[i]), Math.abs(W[i])); if (big < 1e-4) break; }
  if (bad) { appendFileSync(out, `try ${t}: the pass refused a place\n`); continue; }
  const b = bonds(), form = formOf(b); appendFileSync(out, `try ${t}: ${e.toFixed(4)} kJ/mol, ${form}, largest push ${big.toExponential(1)} after ${q} steps\n`);
  if (!best.has(form) || e < best.get(form).e) best.set(form, { form, e, many: (best.get(form)?.many ?? 0), R: Array.from(R), A: Array.from(A), bonds: b }); best.get(form).many++;
}
const list = [...best.values()].sort((x, y) => x.e - y.e), cpu = (process.cpuUsage().user - t0) / 1e6;
appendFileSync(out, `the forms, least first (${cpu.toFixed(0)} s):\n${list.map((x) => `  ${x.e.toFixed(4)} kJ/mol, met ${x.many} times: ${x.form}`).join('\n')}\n`);
writeFileSync(`${OUT}${name}.json`, JSON.stringify({ name, K, side: SIDE, one: E1, g, I, forms: list }));
console.log(list.slice(0, 8).map((x) => `${x.e.toFixed(4)} kJ/mol, met ${x.many} times: ${x.form}`).join('\n'));
