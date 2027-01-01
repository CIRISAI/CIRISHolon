// What goes one cell a frame on all three axes: is it moved as if it had met nothing, on every wave? And what does
// lifting one of the 35 cost? One-body data only: no loop, no integral of any carrier. (MeetsNothing.lean)
// usage: node three_axes.mjs [plant]      (plants: axis, held, hand, point, weight, step, last)
import { subsFrom } from '../kept_hand/kept_nodes.mjs';
const PI = Math.PI, plant = process.argv[2] || '', HOPS = subsFrom(0);
let bad = 0; const must = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'MISS'} ${name}: ${got.toPrecision(6)}, want ${want.toPrecision(6)} within ${tol}`); };
let seed = 20270102; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * PI * rnd());
// A state is a list of [re, im]. The marked walker has two halves; whatever it meets has M states.
const M = 4, D = 2 * M, mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cj = (a) => [a[0], -a[1]], zero = (n) => Array.from({ length: n }, () => [0, 0]);
const dot = (a, b) => a.reduce((s, x, i) => { const p = mul(cj(x), b[i]); return [s[0] + p[0], s[1] + p[1]]; }, [0, 0]);
const plus = (a, b, c) => a.map((x, i) => { const p = mul(c, b[i]); return [x[0] + p[0], x[1] + p[1]]; });
const unit = (a) => { const s = 1 / Math.sqrt(dot(a, a)[0]); return a.map((x) => [x[0] * s, x[1] * s]); }, some = (n) => unit(Array.from({ length: n }, () => [gauss(), gauss()]));
const dist2 = (a, b) => a.reduce((s, x, i) => s + (x[0] - b[i][0]) ** 2 + (x[1] - b[i][1]) ** 2, 0);
// The way along axis a on the walker's two halves, M states to each; a hop on a wave is cos - i sin times it.
const way = (a, v) => { const m = v.length / 2, o = zero(v.length); for (let j = 0; j < m; j++) { const u = v[j], d = v[m + j];
  if (a === 0) { o[j] = d; o[m + j] = u; } else if (a === 1) { o[j] = [d[1], -d[0]]; o[m + j] = [-u[1], u[0]]; } else { o[j] = u; o[m + j] = [-d[0], -d[1]]; } } return o; };
const hop = (a, t, v) => { const S = way(a, v), c = Math.cos(t), s = Math.sin(t); return v.map((x, i) => [x[0] * c + S[i][1] * s, x[1] * c - S[i][0] * s]); };
const free = (k, u) => HOPS.reduce((v, [a, w]) => hop(a, w * k[a] / 2, v), u);
// A two-part thing is where it puts the two halves, [J0, J1]. One that goes up whole along a: its up state goes up with
// some state of what is met, its down state goes down with another. `off` tilts it from that by a random amount.
const ends = (a) => { const r = Math.SQRT1_2; return a === 0 ? [[[r, 0], [r, 0]], [[r, 0], [-r, 0]]] : a === 1 ? [[[r, 0], [0, r]], [[r, 0], [0, -r]]] : [[[1, 0], [0, 0]], [[0, 0], [1, 0]]]; };
const pair = (J) => { const a = unit(J[0]), c = dot(a, J[1]); return [a, unit(plus(J[1], a, [-c[0], -c[1]]))]; };
const thing = (a, off = 0) => { const E = ends(a), ph = [some(M), some(M)]; const J = [0, 1].map((h) => { let o = zero(D); [0, 1].forEach((s) => { const c = cj(E[s][h]); for (let p = 0; p < 2; p++) for (let m = 0; m < M; m++) { const q = mul(c, mul(E[s][p], ph[s][m])); o[p * M + m] = [o[p * M + m][0] + q[0], o[p * M + m][1] + q[1]]; } });
    return off ? plus(o, some(D), [off * gauss(), off * gauss()]) : o; }); return off ? pair(J) : J; };
const put = (J, u) => plus(plus(zero(D), J[0], u[0]), J[1], u[1]);
// A meeting that carries one two-part thing to another and does anything to the rest.
const rest = (keep) => { const B = keep.slice(); while (B.length < D) { let v = some(D); for (let t = 0; t < 2; t++) for (const b of B) { const c = dot(b, v); v = plus(v, b, [-c[0], -c[1]]); } B.push(unit(v)); } return B; };
const send = (J, I) => { const A = rest(J), B = rest(I); return (x) => A.reduce((y, a, i) => plus(y, B[i], dot(a, x)), zero(D)); };
// Fifteen hops with their meetings: the thing each hop finds, and how far the thing is from going three cells a beat.
const world = (find) => { const T = HOPS.map(([a], h) => find(a, h)), last = plant === 'held' ? pair([some(D), some(D)]) : T[0], G = T.map((J, h) => send(J, h < 14 ? T[h + 1] : last));
  const lack = [0, 1, 2].map((a) => { const E = ends(a); return Math.max(...[0, 1].map((s) => 3 - HOPS.reduce((v, [b, w], h) => { if (b !== a) return v; const x = put(T[h], E[s]); return v + (s ? -1 : 1) * w / 2 * dot(x, way(a, x))[0]; }, 0))); });
  return { J: T[0], lack, run: (k, x) => HOPS.reduce((v, [a, w], h) => G[h](hop(a, w * k[a] / 2, v)), x) }; };
// The record's 36 points, in the codes of BeatNodes.lean: each is a turn of the free beat to plus or minus one.
const th = Math.asin((Math.sqrt(5) - 1) / 2), V = [-(PI - th), -2 * PI / 3, -PI / 2, -PI / 3, -th, 0, th, PI / 3, PI / 2, 2 * PI / 3, PI - th, PI], points = [];
for (const x of V) for (const y of V) for (const z of V) { const k = [x, y, z], a = free(k, [[1, 0], [0, 0]]), b = free(k, [[0, 0], [1, 0]]); if (a[1][0] ** 2 + a[1][1] ** 2 + b[0][0] ** 2 + b[0][1] ** 2 + a[0][1] ** 2 + b[1][1] ** 2 < 1e-20) points.push({ k, sign: Math.sign(a[0][0]) }); }

console.log('1. The points where the free beat of a two-part thing is plus or minus one (MeetsNothing.free_is_wave, BeatNodes)');
must('   how many', points.length, 36, 0); must('   how many at plus one', points.filter((p) => p.sign > 0).length, 14, 0);

console.log('\n2. Light at one cell a frame on all three axes, through fifteen strong random meetings (MeetsNothing.met_nothing)');
let short = 0, apart = 0, lifted = 0, others = 0; for (let t = 0; t < 40; t++) { const o = world((a) => (plant === 'axis' && a === 2 ? pair([some(D), some(D)]) : thing(a))); short = Math.max(short, ...o.lack.map(Math.abs));
  for (let r = 0; r < 10; r++) { const k = [0, 1, 2].map(() => 2 * PI * rnd()), u = some(2); apart = Math.max(apart, Math.sqrt(dist2(o.run(k, put(o.J, u)), put(o.J, free(plant === 'hand' ? k.map((v) => -v) : k, u)))));
    others += Math.sqrt(dist2(o.run(k, some(D)), zero(D))) / 400; }
  for (const { k, sign } of points) { const u = some(2), x = put(o.J, u), g = plant === 'point' ? k.map((v) => v + 0.01) : k; lifted = Math.max(lifted, Math.sqrt(dist2(o.run(g, x), x.map((c) => [sign * c[0], sign * c[1]])))); } }
must('   short of three cells a beat, on the worst axis', short, 0, 1e-12); must('   apart from the free beat at most, on 400 waves of any length and direction', apart, 0, 1e-12);
must('   moved at most at the 36 points, of 1,440 looks (none_lifted)', lifted, 0, 1e-12); must('   the size of any other state after such a beat', others, 1, 1e-12);

// The wave's weight, and what a thing lacks all told (MeetsNothing.weight, lacks): up and down on each of the three axes.
const weight = (k) => k.reduce((s, x) => s + 16 * Math.sin(x / 2) ** 2 / (plant === 'weight' ? 4 : 1) + 2 * Math.sin(x) ** 2, 0);
const lacks = (T) => [0, 1, 2].reduce((s, a) => s + [0, 1].reduce((q, e) => q + 3 - HOPS.reduce((v, [b, w], h) => { if (b !== a) return v; const x = put(T[h], ends(a)[e]); return v + (e ? -1 : 1) * w / 2 * dot(x, way(a, x))[0]; }, 0), 0), 0);
const E2 = [[[1, 0], [0, 0]], [[0, 0], [1, 0]]], moved = (x, y) => dist2(x[0], y[0]) + dist2(x[1], y[1]);

console.log('\n3. Things that lack a little, on any wave: how far they are moved, in square and over two states, against the wave\'s weight times what they lack (MeetsNothing.wave_costs)');
let most = 0; for (const off of [0.003, 0.03, 0.3]) { let top = 0, lo = Infinity, hi = 0; for (let t = 0; t < 12; t++) { const T = HOPS.map(([a]) => thing(a, off)), G = T.map((J, h) => send(J, T[(h + 1) % 15])), S = lacks(T); lo = Math.min(lo, S); hi = Math.max(hi, S);
    for (let r = 0; r < 30; r++) { const k = [0, 1, 2].map(() => 2 * PI * rnd()), x = E2.map((u) => HOPS.reduce((v, [a, w], h) => G[h](hop(a, w * k[a] / 2, v)), put(T[0], u))); top = Math.max(top, moved(x, E2.map((u) => put(T[0], free(k, u)))) / (weight(k) * S)); } }
  most = Math.max(most, top); console.log(`   lacks ${lo.toExponential(1)} to ${hi.toExponential(1)} cells a beat all told: at most ${top.toFixed(3)} of the bound`); }
must('   over the bound', Math.max(0, most - 1), 0, 1e-12);

console.log('\n4. Nothing smaller will do for one point: small errors that add up in step there, and a last meeting that keeps every state off (MeetsNothing.gap_costs)');
const scale = (a, c) => a.map((x) => mul(x, c)), off = (v, B) => { for (let t = 0; t < 3; t++) for (const b of B) { const c = dot(b, v); v = plus(v, b, [-c[0], -c[1]]); } return unit(v); }, both = (e, m) => { const o = zero(D); o[m] = e[0]; o[M + m] = e[1]; return o; };
const least = (H) => { const n = H.length, A = H.map((r) => r.slice()); for (let s = 0; s < 40; s++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-18) continue; const t = Math.atan2(2 * A[p][q], A[q][q] - A[p][p]) / 2, c = Math.cos(t), z = Math.sin(t);
  for (let i = 0; i < n; i++) { const x = A[i][p], y = A[i][q]; A[i][p] = c * x - z * y; A[i][q] = z * x + c * y; } for (let i = 0; i < n; i++) { const x = A[p][i], y = A[q][i]; A[p][i] = c * x - z * y; A[q][i] = z * x + c * y; } } return Math.min(...A.map((r, i) => r[i])); };
const steer = (K, sign, size) => { const turn = HOPS.map(([a, w]) => Math.sin(w * K[a] / 2)), on = [0, 1, 2].map((a) => HOPS.reduce((s, [b, w], h) => s + (b === a ? turn[h] ** 2 / w : 0), 0));
  const tilt = HOPS.map(([a, w], h) => (on[a] > 1e-20 ? size * Math.abs(turn[h]) / w / Math.sqrt(on[a]) : 0) / 2);      // what each hop's thing is off going up whole
  const T = HOPS.map(([a], h) => { const e = ends(a), c = [Math.cos(tilt[h]), 0], z = [Math.sin(tilt[h]), 0], up = plus(scale(both(e[0], 0), c), both(e[1], 2), z), dn = plus(scale(both(e[1], 1), c), both(e[0], 3), z); return [0, 1].map((q) => plus(scale(up, cj(e[0][q])), dn, cj(e[1][q]))); });
  let u = E2, x = E2.map((e) => put(T[0], e)); const G = HOPS.map(([a, w], h) => { const t = w * K[a] / 2, J = T[h], I = T[(h + 1) % 15], A = J.slice(), B = I.slice(); x = x.map((y) => hop(a, t, y)); u = u.map((y) => hop(a, t, y));
    const err = x.map((y, i) => plus(y, put(J, u[i]), [-1, 0])), n = h + 1; if (moved(err, [zero(D), zero(D)]) > 1e-24) { for (const y of err) A.push(off(y, A));
      if (n < 15 && tilt[n] > 0) { const [b, m] = HOPS[n], r = m * K[b] / 2, f = plant === 'step' && n % 2 ? 1 : -1; for (const y of u) { const d = plus(way(b, put(I, y)), put(I, way(b, y)), [-1, 0]); B.push(off(hop(b, -r, scale(d, [0, f * Math.sin(r)])), B)); } } }
    const FA = rest(A), FB = rest(B), g = (v) => FA.reduce((o, f, i) => plus(o, FB[i], dot(f, v)), zero(D)); x = x.map(g); return g; });
  // The last meeting, on all but the thing: what the thing left behind comes back to it a beat later, and the rest stays far from it.
  const J = T[0], beat = (v) => HOPS.reduce((y, [a, w], h) => G[h](hop(a, w * K[a] / 2, y)), v), P = rest(J).slice(2), part = (v) => plus(plus(v, J[0], scale([dot(J[0], v)], [-1, 0])[0]), J[1], scale([dot(J[1], v)], [-1, 0])[0]);
  const gone = J.map((j) => unit(part(beat(j)))), back = J.map((j) => unit(P.reduce((o, q) => plus(o, q, scale([cj(dot(j, beat(q)))], [-sign, 0])[0]), zero(D)))), far = rest([...J, ...back]).slice(4), A = [...J, ...gone], B = [...J, ...back.map((v) => scale(v, [sign, 0]))];
  for (const f of far) { A.push(off(beat(f), A)); B.push(scale(f, [-sign, 0])); } const last = (v) => (plant === 'last' ? v : A.reduce((o, a, i) => plus(o, B[i], dot(a, v)), zero(D)));
  const C = Array.from({ length: D }, (_, i) => { const e = zero(D); e[i] = [1, 0]; return plus(last(beat(e)), e, [-sign, 0]); }), H = Array.from({ length: 2 * D }, (_, p) => Array.from({ length: 2 * D }, (_, q) => { const g = dot(C[p % D], C[q % D]); return p < D === q < D ? g[0] : p < D ? -g[1] : g[1]; }));
  return { ratio: moved(x, u.map((y) => put(J, y))) / (weight(K) * lacks(T)), held: 2 * least(H) / (weight(K) * lacks(T)), kept: Math.max(...J.map((j) => dist2(last(HOPS.reduce((y, _, h) => G[h](y), j)), j))) }; };
const kinds = [['pi/3 on an axis', [PI / 3, 0, 0]], ['2 pi/3 on an axis', [2 * PI / 3, 0, 0]], ['pi on an axis', [PI, 0, 0]], ['theta', th], ['pi/2 on all three', PI / 2], ['pi - theta', PI - th], ['pi on two axes', [PI, PI, 0]], ['pi on all three', [PI, PI, PI]]];
for (const [name, at] of kinds) { const { k, sign } = points.find((p) => (typeof at === 'number' ? p.k.every((v) => Math.abs(Math.abs(v) - at) < 1e-9) : p.k.every((v, i) => Math.abs(v - at[i]) < 1e-9))), r = steer(k, sign, 0.002), W = weight(k), n = 2 * k.filter((v) => Math.abs(v) > 1e-9).length;
  must(`   ${name}, weight ${W.toFixed(4)}: moved, over the bound`, r.ratio, 1, 1e-4); must(`   ${' '.repeat(name.length)} and no state is held closer, over the bound`, r.held, 1, 5e-3); must(`   ${' '.repeat(name.length)} and the longest waves are left alone`, r.kept, 0, 1e-20);
  console.log(`      so a gap g here costs light at least (1 - cos g) / ${(3 * W * n / 4).toFixed(2)} of its speed on one axis`); }
console.log(bad ? `\n${bad} lines miss` : '\nall as recorded'); process.exit(bad ? 1 : 0);
