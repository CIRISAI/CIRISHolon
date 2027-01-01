// A sea of things that meet. Does a local rule on it give what LightOnSea.lean asks for, and is the part of a field that
// keeps up with light for good the same on every wave? Small rings, every state counted: no loop, no carrier.
// usage: node sea.mjs [plant]      (plants: half, sign, stir, far, wave, speed)
const PI = Math.PI, plant = process.argv[2] || '';
let bad = 0; const must = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'MISS'} ${name}: ${got.toPrecision(6)}, want ${want.toPrecision(6)} within ${tol}`); };
let seed = 20270103; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd())) * Math.cos(2 * PI * rnd());
// A state with `many` things in the `modes` slots of a ring: one complex number for each way to fill them.
const bits = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
const ways = (modes, many) => { const list = [], at = new Int32Array(1 << modes).fill(-1); for (let m = 0; m < 1 << modes; m++) if (bits(m) === many) { at[m] = list.length; list.push(m); } return { list, at }; };
const zero = (W) => ({ re: new Float64Array(W.list.length), im: new Float64Array(W.list.length) });
const dot = (a, b) => { let x = 0, y = 0; for (let i = 0; i < a.re.length; i++) { x += a.re[i] * b.re[i] + a.im[i] * b.im[i]; y += a.re[i] * b.im[i] - a.im[i] * b.re[i]; } return [x, y]; };
const add = (o, v, [c, s]) => { for (let i = 0; i < o.re.length; i++) { o.re[i] += c * v.re[i] - s * v.im[i]; o.im[i] += c * v.im[i] + s * v.re[i]; } return o; };
const unit = (v) => { const s = 1 / Math.sqrt(dot(v, v)[0]); return { re: v.re.map((x) => x * s), im: v.im.map((x) => x * s) }; };
const some = (W) => unit({ re: zero(W).re.map(gauss), im: zero(W).im.map(gauss) });
// Moving every thing to another slot; two things that change their order bring a minus sign.
const mover = (W, to) => { const n = W.list.length, where = new Int32Array(n), sign = new Float64Array(n);
  for (let i = 0; i < n; i++) { const s = []; for (let m = 0; m < to.length; m++) if (W.list[i] >> m & 1) s.push(to[m]); let f = 1, k = 0; for (let x = 0; x < s.length; x++) { k |= 1 << s[x]; for (let y = 0; y < x; y++) if (s[y] > s[x]) f = -f; } where[i] = W.at[k]; sign[i] = f; }
  return (v) => { const o = zero(W); for (let i = 0; i < n; i++) { o.re[where[i]] = sign[i] * v.re[i]; o.im[where[i]] = sign[i] * v.im[i]; } return o; }; };
// A meeting of two slots that stand side by side: one thing there is turned between them, two are turned by an angle.
const meeting = (W, lo, g) => { const A = [], B = [], C = []; W.list.forEach((m, i) => { const s = m >> lo & 3; if (s === 1) { A.push(i); B.push(W.at[m ^ (3 << lo)]); } else if (s === 3) C.push(i); });
  const [c, s, u, w] = [Math.cos(g[0]), Math.sin(g[0]), g[1], g[2]], e = [Math.cos(u), Math.sin(u)], f = [Math.cos(g[3]), Math.sin(g[3])], h = [Math.cos(w), Math.sin(w)];
  return (v) => { for (let j = 0; j < A.length; j++) { const i = A[j], k = B[j], a = v.re[i], b = v.im[i], x = v.re[k], y = v.im[k];      // e^{iw} ((c, -s e^{-iu}), (s e^{iu}, c))
      const p = c * a - s * (x * e[0] + y * e[1]), q = c * b - s * (y * e[0] - x * e[1]), r = s * (a * e[0] - b * e[1]) + c * x, t = s * (b * e[0] + a * e[1]) + c * y;
      v.re[i] = p * h[0] - q * h[1]; v.im[i] = p * h[1] + q * h[0]; v.re[k] = r * h[0] - t * h[1]; v.im[k] = r * h[1] + t * h[0]; }
    for (const i of C) { const a = v.re[i], b = v.im[i]; v.re[i] = a * f[0] - b * f[1]; v.im[i] = a * f[1] + b * f[0]; } return v; }; };
// Putting one thing in a slot, or taking it out.
const put = (W, U, m, v, take) => { const o = zero(U); W.list.forEach((s, i) => { if ((s >> m & 1) !== (take ? 1 : 0)) return; const f = bits(s & ((1 << m) - 1)) % 2 ? -1 : 1, k = U.at[s ^ (1 << m)]; o.re[k] = f * v.re[i]; o.im[k] = f * v.im[i]; }); return o; };
// What of v a step turns by e^{-iE}, by a long smooth mean over its steps.
const pick = (step, v, E, long) => { let o = { re: v.re.map(() => 0), im: v.im.map(() => 0) }, all = 0; for (let n = 0; n <= long; n++) { const x = 2 * n / long - 1, w = Math.exp(-18 * x * x); all += w; add(o, v, [w * Math.cos(E * n), w * Math.sin(E * n)]); v = step(v); } return add({ re: v.re.map(() => 0), im: v.im.map(() => 0) }, o, [1 / all, 0]); };
// A ring of six places with `kinds` slots each. A beat: each kind hops its own way, then the last two kinds meet at each place.
const N = 6, ring = (kinds, hops, g, many) => { const modes = N * kinds, W = ways(modes, many), slot = (x, k) => ((x % N + N) % N) * kinds + k, to = (f) => Array.from({ length: modes }, (_, m) => f(Math.floor(m / kinds), m % kinds));
  const hop = mover(W, to((x, k) => slot(x + hops[k], k))), place = mover(W, to((x, k) => slot(x + 1, k))), meet = Array.from({ length: N }, (_, x) => meeting(W, slot(x, kinds - 2), g));
  const far = plant === 'far' ? Array.from({ length: N - 1 }, (_, x) => meeting(W, slot(x, kinds - 1), [0.4, 0, 0, 0.9])) : [];
  return { W, place, step: (v) => [...meet, ...far].reduce((o, f) => f(o), hop(v)) }; };
const turned = (R, E) => (v) => add(zero(R.W), R.step(v), [Math.cos(E), Math.sin(E)]);
// A sea: a state with `many` things that a beat and a place both leave alone, but for the beat's own phase; `off` is how far a beat moves it.
const sea = (R, means) => { let v = some(R.W), o = zero(R.W); for (let j = 0; j < N; j++) { add(o, v, [1, 0]); v = R.place(v); } o = unit(o); let E = 0, off = 1;
  if (plant !== 'stir') for (const long of means) { o = unit(pick(R.step, o, E, long)); const d = dot(o, R.step(o)); E = -Math.atan2(d[1], d[0]); const r = add(turned(R, E)(o), o, [-1, 0]); off = Math.sqrt(dot(r, r)[0]); if (off < 1e-12) break; } return { o, E, off }; };

console.log('1. Six places, one kind that goes ahead and one that goes back, six things in twelve slots, and they meet at every place (LightOnSea.rule_field)');
const g = [0.7, 0.3, 0.5, 1.9], R = [5, 6, 7].map((m) => ring(2, [1, -1], g, m)), S = sea(R[1], [300, 1500, 6000, 20000, 20000]);
if (plant !== 'stir') must('   a beat leaves the sea alone, but for a phase', S.off, 0, 1e-9);
let p = put(R[1].W, R[2].W, 0, S.o, false), q = put(R[1].W, R[0].W, 0, S.o, true), Vp = p, Vq = q; const up = turned(R[2], S.E), dn = turned(R[0], S.E);
let ahead = 0, alone = 0, front = []; for (let n = 0; n <= 2; n++) { let a = p, b = q; for (let x = 0; x < N; x++) { const u = dot(a, Vp), w = dot(b, Vq), t = plant === 'half' ? [0, 0] : plant === 'sign' ? [-w[0], w[1]] : [w[0], -w[1]], s = Math.hypot(u[0] + t[0], u[1] + t[1]);
    if (x > n && x < N - n) { ahead = Math.max(ahead, s); alone = Math.max(alone, Math.hypot(...u)); } if (x === n) front.push(s); a = R[2].place(a); b = R[0].place(b); } Vp = up(Vp); Vq = dn(Vq); }
must('   ahead of light and behind it, what is added and what is taken together, at most', ahead, 0, plant === 'stir' ? 1e-12 : 8 * S.off + 1e-13);      // two beats, each off by S.off, on both halves and both sides
console.log(`   what is added alone, there: ${alone.toFixed(4)}; both together at light's own place after 0, 1 and 2 beats: ${front.map((x) => x.toFixed(4)).join(', ')}`);

console.log('\n2. Five things in eighteen slots: a third kind goes three places a beat and meets nothing, and the field is part that kind, part one that meets (LightOnSea.one_weight, every_wave)');
const share = 0.6, Q = [4, 5, 6].map((m) => ring(3, [3, 1, -2], g, m)), O = sea(Q[1], [300, 1500, 6000, 20000]), c = Math.sqrt(share), s = Math.sqrt(1 - share), v = plant === 'speed' ? 2 : 3;
const both = (U, take) => add(add(zero(U.W), put(Q[1].W, U.W, 0, O.o, take), [c, 0]), put(Q[1].W, U.W, 1, O.o, take), [s, 0]);
const keep = (U, take) => { const step = turned(U, O.E), back = (x) => { for (let j = 0; j < N - v; j++) x = U.place(x); return x; }; return pick((x) => back(step(x)), both(U, take), 0, 10000); };
const P = keep(Q[2], false), K = keep(Q[0], true), at = (U, x, k) => { let o = zero(U.W); for (let j = 0; j < N; j++) { add(o, x, [Math.cos(k * j) / Math.sqrt(N), Math.sin(k * j) / Math.sqrt(N)]); x = U.place(x); } return dot(o, o)[0]; };
let worst = 0, rows = []; for (let j = 0; j < N; j++) { const k = j * PI / 3, a = at(Q[2], P, k), b = plant === 'half' ? 0 : at(Q[0], K, plant === 'wave' ? k : -k); worst = Math.max(worst, Math.abs(a + b - share)); rows.push(`${a.toFixed(4)} + ${b.toFixed(4)}`); }
if (plant !== 'stir') must('   a beat leaves the sea alone, but for a phase', O.off, 0, 1e-9);
console.log(`   of each wave j pi/3, what is added and keeps up, and what is taken and keeps up: ${rows.join(', ')}`);
must('   the two together, apart from light\'s share 0.6 at most, on light\'s wave and the five', worst, 0, 1e-9);
console.log(bad ? `\n${bad} lines miss` : '\nall as recorded'); process.exit(bad ? 1 : 0);
