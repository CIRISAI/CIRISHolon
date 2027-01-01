// What lifting slow points costs light on a sea, whatever share of the field light is. At each wave k nothing of the field
// stands within d(k) of light's line. For every width g the slope at light's own wave then lacks at least the mean over k of
// fall(g, d(k)) / sin^2(k/2). The proof is in LIGHT_LINE_NOTE.md, section 5. No loop, no integral of any carrier's price.
// usage: node least.mjs [plant]      (plants: twice, near, shape)
const PI = Math.PI, plant = process.argv[2] || '';
let bad = 0; const must = (name, got, want, tol) => { const ok = Math.abs(got - want) <= tol; if (!ok) bad++; console.log(`${ok ? 'ok  ' : 'MISS'} ${name}: ${got.toPrecision(6)}, want ${want.toPrecision(6)} within ${tol}`); };
let seed = 20270104; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return (seed + 0.5) / 4294967296; };
const arc = (g, d) => (d < g ? 2 * Math.asinh(Math.sqrt(Math.sin((g + d) / 4) * Math.sin((g - d) / 4) / Math.cos(g / 2))) : 0), fall = (g, d) => arc(g, 0) - arc(g, d), widths = (top) => Array.from({ length: 60 }, (_, j) => top * 1e-3 ** (j / 59));
const M = 4096, KS = Array.from({ length: M }, (_, i) => (i + 0.5) * 2 * PI / M - PI), ker = KS.map((k, i) => (Math.abs(i + 0.5 - M / 2) < 12 ? 0 : plant === 'twice' ? 2 : 1) / Math.sin(k / 2) ** 2 / M);      // light's own wave and a hair about it left out
const least = (clear) => Math.max(...widths(3).map((g) => clear.reduce((a, d, i) => a + ker[i] * fall(g, d + (plant === 'near' ? 0.2 : 0)), 0)));
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], ex = (t) => [Math.cos(t), Math.sin(t)], wrap = (t) => t - 2 * PI * Math.round(t / (2 * PI));
console.log('1. What any branch of a local rule lacks of the top speed, against the least its distance from the top-speed line allows');
let over = 0, close = 0, seen = 0; for (let t = 0; t < 240; t++) { const L = 1 + t % 3, size = [3, 0.3, 0.1][t % 4 % 3], lay = Array.from({ length: L }, () => ({ s: [1, Math.floor(3 * rnd()) - 1], t: size * rnd(), u: 2 * PI * rnd(), w: 2 * PI * rnd() }));
  const U = (k) => lay.reduce((o, l) => { const c = Math.cos(l.t), z = Math.sin(l.t), h = o.map((row, r) => row.map((x) => cm(x, ex(-k * l.s[r])))), e = ex(l.u), b = cm(ex(-l.u), ex(l.w)), d = ex(l.w);
    return [h[0].map((x, j) => { const y = cm(h[1][j], b); return [c * x[0] - z * y[0], c * x[1] - z * y[1]]; }), h[0].map((x, j) => { const a = cm(x, e), y = cm(h[1][j], d); return [z * a[0] + c * y[0], z * a[1] + c * y[1]]; })]; }, [[[1, 0], [0, 0]], [[0, 0], [1, 0]]]);
  const levels = (k) => { const u = U(k), D = cm(u[0][0], u[1][1]), E = cm(u[0][1], u[1][0]), half = Math.atan2(D[1] - E[1], D[0] - E[0]) / 2, tr = cm([u[0][0][0] + u[1][1][0], u[0][0][1] + u[1][1][1]], ex(-half)), a = Math.acos(Math.max(-1, Math.min(1, tr[0] / 2))); return [-(half + a), -(half - a)]; };
  const all = KS.map(levels), h = 1e-4, [z, u, d] = [levels(0), levels(h), levels(-h)]; if (Math.abs(wrap(z[0] - z[1])) < 0.05) continue;
  for (const w of z) { const near = (L2) => L2.map((x) => wrap(x - w)).reduce((x, y) => (Math.abs(x) < Math.abs(y) ? x : y)), lack = L - (near(u) - near(d)) / (2 * h); if (lack < 1e-3) continue;
    const b = least(all.map((x, i) => Math.min(...x.map((y) => Math.abs(wrap(y - w - L * KS[i])))))); over = Math.max(over, b / lack); close += b / lack; seen++; } }
console.log(`   ${seen} branches: the least is ${(close / seen).toFixed(3)} of what is lacked on average, ${over.toFixed(3)} at most`); must('   over what is lacked', Math.max(0, over - 1), 0, 1e-12);
console.log('\n2. The five points of a line lifted by a gap, with a cone\'s own shape about each, three cells a beat: the least on any sea, over the least for one thing alone (LightLine.record_line)');
const alike = (gaps) => Math.max(...widths(Math.max(...gaps)).map((g0) => gaps.reduce((a, g, i) => { const U = Math.asinh(PI / 2 / g), n = 2000; for (let m = 0; m < n; m++) { const u = U * (2 * (m + 0.5) / n - 1), r = g * Math.sinh(u) / (plant === 'shape' ? 2 : 3), d = g * Math.exp(-Math.abs(u));
  a += fall(g0, d) / Math.sin(((i + 1) * PI / 3 + r) / 2) ** 2 * g * Math.cosh(u) / 3 * 2 * U / n / (2 * PI); } return a; }, 0)));
const one = (gaps) => gaps.reduce((s, g, i) => s + (1 - Math.cos(g)) / (12 * Math.sin((i + 1) * PI / 6) ** 2), 0);
const five = (g) => alike(g) / one(g), all = (g) => [g, g, g, g, g];
for (const [g, want] of [[0.3, 0.920], [0.1, 0.961], [0.01, 0.992], [1e-3, 0.998], [1e-4, 1]]) must(`   a gap of ${g} at each`, five(all(g)), want, 1e-3);
const MEET = 3 * 1.3529e16 / 1.0999e19; must('   the meeting scale at each, in parts of light\'s speed', alike(all(MEET)) / 3, 2.197e-6, 1e-9);
// The gaps of the record's mass step on the ruled reader, a beat, as line.mjs prints them; the last two of five are the first two again.
for (const [a, g, want] of [['x', [0.09765, 0.22207, 0.07791], 2.635e-3], ['y', [0.15051, 0.07437, 0.08489], 2.716e-3], ['z', [0.12521, 0.17275, 0.08489], 2.756e-3]]) { const G = [...g, g[1], g[0]]; must(`   the ruled reader's gaps on ${a}, in parts of light's speed (${five(G).toFixed(3)} of one thing alone)`, alike(G) / 3, want, 1e-6); }
console.log(bad ? `\n${bad} lines miss` : '\nall as recorded');
