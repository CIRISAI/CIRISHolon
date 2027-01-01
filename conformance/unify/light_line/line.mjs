// Light's own line: what the five slow points on each axis cost light where something lifts them, and what the record's
// mass step does on that line. One-body data only: no loop, no integral of any carrier.
// usage: node line.mjs [plant]      (plants: spread, weight, places, level, slow, room, mass, cells)
import { leak, W, subsFrom, PLACE } from '../kept_hand/kept_nodes.mjs';
const PI = Math.PI, plant = process.argv[2] || '';
let bad = 0; const must = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'MISS'} ${name}: ${got.toPrecision(6)}, want ${want.toPrecision(6)} within ${tol}`); };
let seed = 20270101; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * PI * rnd());
// Complex vectors as [re, im] pairs in two arrays; a unitary as its rows.
const vec = (n) => ({ re: new Float64Array(n), im: new Float64Array(n) });
const dot = (a, b) => { let r = 0, i = 0; for (let k = 0; k < a.re.length; k++) { r += a.re[k] * b.re[k] + a.im[k] * b.im[k]; i += a.re[k] * b.im[k] - a.im[k] * b.re[k]; } return [r, i]; };
const add = (a, b, r, i) => { for (let k = 0; k < a.re.length; k++) { a.re[k] += r * b.re[k] - i * b.im[k]; a.im[k] += r * b.im[k] + i * b.re[k]; } return a; };
const size2 = (a) => dot(a, a)[0];
const unit = (a) => { const s = 1 / Math.sqrt(size2(a)); for (let k = 0; k < a.re.length; k++) { a.re[k] *= s; a.im[k] *= s; } return a; };
// A random unitary that leaves each vector of `keep` as it is.
const unitary = (n, keep = []) => { const U = keep.map((v) => ({ in: v, out: v })), A = keep.slice(), B = keep.slice();
  const more = (S) => { for (;;) { const v = vec(n); for (let k = 0; k < n; k++) { v.re[k] = gauss(); v.im[k] = gauss(); } for (let t = 0; t < 2; t++) for (const s of S) { const [r, i] = dot(s, v); add(v, s, -r, -i); } if (size2(v) > 1e-6) { unit(v); S.push(v); return v; } } };
  while (A.length < n) U.push({ in: more(A), out: more(B) });
  return (x) => { const y = vec(n); for (const { in: p, out: q } of U) { const [r, i] = dot(p, x); add(y, q, r, i); } return y; }; };
// A state as its parts by place, 0 to N; `step(parts, K)` adds them up on a wave of momentum K.
const step = (Y, K) => { const s = vec(Y[0].re.length); Y.forEach((y, d) => add(s, y, Math.cos(d * K), -Math.sin(d * K))); return s; };
// Both sides of the sum rule at momentum K, in units of the top place: N (N |x|^2 - far), its spread, and its points.
const sides = (Y, K, N, cut = N) => { const S = step(Y, K), n2 = size2(S); let far = 0; const sp = vec(S.re.length);
  Y.forEach((y, d) => { const p = add(vec(y.re.length), y, Math.cos(d * K), -Math.sin(d * K)); far += d * dot(S, p)[0]; add(sp, p, N - d, 0); });
  const pts = []; for (let j = 1; j < cut; j++) { const t = 2 * PI * j / cut, v = step(Y, K + t); add(v, S, -1, 0); pts.push([size2(v), 2 * (1 - Math.cos(t))]); }
  return { left: N * (N * n2 - far), far, n2, spread: size2(sp), pts, sum: pts.reduce((s, [a, w]) => s + a / w, 0) }; };

console.log('1. The sum rule on 300 random steps of finite reach, at a random momentum, on a random state (LightLine.line_sum)');
let worst = 0; for (let t = 0; t < 300; t++) { const n = 2 + Math.floor(5 * rnd()), steps = 1 + Math.floor(4 * rnd()); let N = 0; const x = vec(n); for (let k = 0; k < n; k++) { x.re[k] = gauss(); x.im[k] = gauss(); } unit(x);
  let Y = [x]; for (let s = 0; s < steps; s++) { const G = unitary(n), w = 1 + Math.floor(2 * rnd()), up = Array.from({ length: n }, () => rnd() < 0.5); Y = Y.map(G); const Z = Array.from({ length: N + w + 1 }, () => vec(n)); Y.forEach((y, d) => { for (let k = 0; k < n; k++) { const e = up[k] ? d + w : d; Z[e].re[k] += y.re[k]; Z[e].im[k] += y.im[k]; } }); Y = Z; N += w; }
  const r = sides(Y, 2 * PI * rnd(), N, plant === 'places' ? N + 1 : N); worst = Math.max(worst, Math.abs(r.left - (plant === 'spread' ? 0 : r.spread) - r.sum)); }
must('   the two sides differ at most by', worst, 0, 1e-11);

console.log('\n2. On the record\'s beat, with a random meeting after every one of the fifteen sub-steps (LightLine.record_sum)');
const M = 3, D = 2 * M; // the marked walker's two halves, and three states of whatever it meets
const half = (a, s) => { const r = Math.SQRT1_2; return a === 0 ? [[r, 0], [s * r, 0]] : a === 1 ? [[r, 0], [0, s * r]] : s > 0 ? [[1, 0], [0, 0]] : [[0, 0], [1, 0]]; };
const lift = (h, m) => { const v = vec(D); for (let c = 0; c < 2; c++) { v.re[c * M + m] = h[c][0]; v.im[c * M + m] = h[c][1]; } return v; };
const proj = (a, s, x) => { const y = vec(D); for (let m = 0; m < M; m++) { const b = lift(half(a, s), m), [r, i] = dot(b, x); add(y, b, r, i); } return y; };
// The beat along axis a from state x: places counted in cells from the lowest, the other two momenta q across.
const beat = (a, x, q, meet) => { let Y = [x], N = 0; subsFrom(0).forEach(([b, w], i) => {
  if (b === a) { const Z = Array.from({ length: N + w + 1 }, () => vec(D)); Y.forEach((y, d) => { add(Z[d], proj(a, -1, y), 1, 0); add(Z[d + w], proj(a, 1, y), 1, 0); }); Y = Z; N += w; }
  else { const t = w * q[b] / 2; Y = Y.map((y) => add(add(vec(D), proj(b, 1, y), Math.cos(t), -Math.sin(t)), proj(b, -1, y), Math.cos(t), Math.sin(t))); }
  Y = Y.map(meet[i]); }); return { Y, N }; };
const WT = plant === 'weight' ? [1, 1 / 2, 1 / 4, 1 / 2, 1] : [1, 1 / 3, 1 / 4, 1 / 3, 1]; const short = (r) => 1 - (r.far / r.n2 - 3) / 3;
worst = 0; let reach = 0; for (let t = 0; t < 30; t++) for (const a of [0, 1, 2]) { const x = vec(D); for (let k = 0; k < D; k++) { x.re[k] = gauss(); x.im[k] = gauss(); } unit(x);
  const { Y, N } = beat(a, x, [0, 1, 2].map(() => 2 * PI * rnd()), Array.from({ length: 15 }, () => unitary(D))); reach = N; const r = sides(Y, 2 * PI * rnd(), 6);
  worst = Math.max(worst, Math.abs(18 * short(r) - r.spread - r.pts.reduce((s, [v], j) => s + v * WT[j], 0))); }
must('   the beat\'s reach on an axis, lowest place to highest, in cells', reach, 6, 0);
must('   the two sides differ at most by, over 90 beats on the three axes', worst, 0, 1e-11);

console.log('\n3. Light at exactly one cell a frame: meetings that leave it alone and do anything to the rest (LightLine.record_line)');
worst = 0; let slow = 0, others = 0; for (let t = 0; t < 30; t++) for (const a of [0, 1, 2]) { const x = lift(half(a, 1), 0), y = lift(half(a, -1), 0);
  const meet = Array.from({ length: 15 }, () => unitary(D, plant === 'level' ? [y] : [x, y])), q = [0, 0, 0];
  for (const [s, v] of [[1, x], [-1, y]]) { const { Y } = beat(a, v, q, meet), r = sides(Y, 0, 6); slow = Math.max(slow, Math.abs(r.far / r.n2 - (s > 0 ? 6 : 0))); worst = Math.max(worst, ...r.pts.map(([u]) => Math.sqrt(u))); }
  const z = lift(half(a, 1), 1), { Y } = beat(a, z, q, meet); others += short(sides(Y, 0, 6)) / 90; }
must('   places short of one cell a frame, up the line and down it', slow, 0, 1e-12);
must('   the most either is moved at the five further points', worst, 0, 1e-12);
console.log(`   the other things in the same beats lack ${others.toFixed(3)} of light's speed on average: the meetings are strong`);

console.log('\n4. The plainest local rule that lifts them: a thing and its mirror, half a hop, a mix of 2 alpha, half a hop, a mix back');
console.log('   Light then goes at cos(2 alpha) of a cell a frame (Gupta and Short\'s family in one dimension).');
// Half the trace of one frame is 1 - c^2 (1 - cos k), c = cos(2 alpha); a beat is three frames.
for (const al of [0.05, 0.1, 0.2]) { const c = Math.cos(2 * al), phi = (k) => Math.acos(1 - c * c * (1 - Math.cos(k))); const g = [1, 2, 3, 4, 5].map((j) => { const p = 3 * phi(PI * (j > 3 ? 6 - j : j) / 3); return Math.abs(p - PI * (j > 3 ? 6 - j : j)); });
  const lacks = 1 - (plant === 'slow' ? 1 : c), low = g.reduce((s, v, j) => s + 2 * (1 - Math.cos(v)) * [1, 1 / 3, 1 / 4, 1 / 3, 1][j], 0) / 18, h = 1e-4; must(`   alpha ${al}: what light lacks, from its level`, 1 - phi(h) / h, lacks, 1e-7);
  console.log(`   gaps ${g.slice(0, 3).map((v) => v.toFixed(4)).join(', ')}; light lacks ${lacks.toFixed(6)}; the least the gaps allow ${low.toFixed(6)}`); if (low > lacks + 1e-12) { bad++; console.log('MISS    light lacks less than the gaps allow'); } }

console.log('\n5. The least is reached: one wave with all five points lifted alike and no spread');
// T(k) = e (1 - F - b sin^2 3k), F the Fejer kernel with zeros at the five points, b = 35/108 taking the curvature at 0 away.
const F = (k) => Math.abs(Math.sin(k / 2)) < 1e-9 ? 1 : (Math.sin(3 * k) / (6 * Math.sin(k / 2))) ** 2, b = 35 / 108, T = (k) => 1 - F(k) - b * Math.sin(3 * k) ** 2;
// T is even, so half the turn holds every value it takes.
let under = 0; for (let i = 1; i <= 10000; i++) if (T(PI * i / 10000) < 0) under++; must('   momenta of 10,000 where it falls below zero', under, 0, 0);
must('   its five points, all at', Math.max(...[1, 2, 3, 4, 5].map((j) => Math.abs(T(PI * j / 3) - 1))), 0, 1e-12);
const hc = 1e-3; must('   its curvature at the start', 2 * T(hc) / hc / hc, 0, 1e-4);
must('   so 18 times what light lacks, over the gap squared (35/12)', [1, 1 / 3, 1 / 4, 1 / 3, 1].reduce((s, w) => s + w, 0), 35 / 12, 1e-12);

console.log('\n6. What clearing the meeting scale costs light at least');
const MEET = 3 * 1.3529e16 / 1.0999e19 * (plant === 'room' ? 3 : 1); must('   35/216 of the scale a beat, squared, in parts of light\'s speed', 35 / 216 * MEET * MEET, 2.2064e-6, 1e-10);

console.log('\n7. The record\'s mass step on the ruled reader: the read\'s loss a beat as a mass between a thing and its mirror');
PLACE.NOW = () => [0, ...Array(15).fill(PI / 60)];
const on = (x, a) => { const k = [0, 0, 0]; k[a] = x; return leak(k, 0, 'NOW'); }; const lowest = [];
for (const a of [0, 1, 2]) { const g = [1, 2, 3, 4, 5].map((j) => on(PI * j / 3, a)), low = g.reduce((s, v, j) => s + 2 * (1 - Math.cos(v)) * [1, 1 / 3, 1 / 4, 1 / 3, 1][j], 0) / 18; lowest.push(low);
  console.log(`   axis ${'xyz'[a]}: gaps a beat ${g.slice(0, 3).map((v) => v.toFixed(5)).join(', ')}; a local rule with these gaps leaves light short by at least ${low.toExponential(3)}`); }
must('   the least of the three', Math.min(...lowest), 2.817e-3, 1e-6);
console.log('   On this step light goes exactly one cell a frame and the five are lifted, so the step is no local rule.');
// Its level on an axis is cos Phi = cos 3k cos m(k): the fastest wave there, in cells a frame.
const level = (x, a) => Math.acos(Math.cos(3 * x) * Math.cos(plant === 'mass' ? 0 : on(x, a))); let fast = 0;
for (const a of [0, 1, 2]) { let best = 0, at = 0; for (let i = 1; i < 2000; i++) { const x = PI * i / 2000, h = 1e-5, v = Math.abs(level(x + h, a) - level(x - h, a)) / (6 * h); if (v > best) { best = v; at = x; } } fast = Math.max(fast, best); console.log(`   axis ${'xyz'[a]}: the fastest wave goes ${best.toFixed(4)} cells a frame, at k = ${(at / PI).toFixed(3)} pi`); }
must('   the fastest of the three axes, in cells a frame (LightLine.mass_outruns)', fast, 1.08456, 2e-5);
// The first-order carrier's mass is G / 3, G = 4 (1 - cos k) + (1 - cos 2k) on an axis.
const first = (x) => Math.acos(Math.cos(3 * x) * Math.cos(plant === 'mass' ? 0 : (4 * (1 - Math.cos(x)) + 1 - Math.cos(2 * x)) / 3)); let f0 = 0;
for (let i = 1; i < 4000; i++) { const x = PI * i / 4000, h = 1e-5; f0 = Math.max(f0, Math.abs(first(x + h) - first(x - h)) / (6 * h)); }
must('   the fastest on the first-order carrier, in cells a frame', f0, 1.0127, 1e-4);
// In (thing, mirror) the step is cos(m) w + i v.sigma on the thing and -i sin(m) w across: w and v of the free beat, m the loss.
const n = 24, two = (f) => { let A = f; for (let ax = 0; ax < 3; ax++) { const B = { re: new Float64Array(n ** 3), im: new Float64Array(n ** 3) }, st = n ** ax; const C = Array.from({ length: n }, (_, d) => Array.from({ length: n }, (_, i) => [Math.cos(2 * PI * i * d / n), Math.sin(2 * PI * i * d / n)]));
    for (let p = 0; p < n ** 3; p++) { const i = Math.floor(p / st) % n, base = p - i * st; if (i) continue; for (let d = 0; d < n; d++) { let re = 0, im = 0; for (let u = 0; u < n; u++) { const [c, s] = C[d][u], q = base + u * st; re += A.re[q] * c - A.im[q] * s; im += A.re[q] * s + A.im[q] * c; } B.re[base + d * st] = re / n; B.im[base + d * st] = im / n; } } A = B; } return A; };
const fields = Array.from({ length: 5 }, () => ({ re: new Float64Array(n ** 3), im: new Float64Array(n ** 3) })); const wrap = (i) => (i >= n / 2 ? i - n : i);
for (let p = 0; p < n ** 3; p++) { const k = [p % n, Math.floor(p / n) % n, Math.floor(p / n / n)].map((i) => 2 * PI * wrap(i) / n), q = W(k, 1, 0, 'END', 0), m = plant === 'cells' ? 0 : leak(k, 0, 'NOW'); fields[0].re[p] = Math.cos(m) * q[0]; fields[1].re[p] = Math.sin(m) * q[0]; for (let c = 0; c < 3; c++) fields[2 + c].re[p] = q[1 + c]; }
let all = 0, out = 0; const far = {}; for (const f of fields.map(two)) for (let p = 0; p < n ** 3; p++) { const r = Math.max(...[p % n, Math.floor(p / n) % n, Math.floor(p / n / n)].map((i) => Math.abs(wrap(i)))), s = f.re[p] ** 2 + f.im[p] ** 2; all += s; if (r > 3) { out += s; far[r] = (far[r] || 0) + s; } }
must('   the whole of a thing that starts in one cell', all, 1, 1e-12); must('   the part of it found beyond three cells after one beat', out, 4.4575e-3, 1e-6);
console.log(`   by how far, in cells: ${Object.entries(far).slice(0, 8).map(([r, s]) => `${r}: ${s.toExponential(2)}`).join('  ')}`);
console.log(bad ? `\n${bad} lines miss` : '\nall as recorded'); process.exit(bad ? 1 : 0);
