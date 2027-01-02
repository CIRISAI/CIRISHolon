// The neutrino rule's middle row and its tie, by the forms of FORMS.md. Turns are quaternions [re, i, j, k] with the signs of
// StraightLine.lean: a hop of n half cells on the wave k is [cos(n k/2), sin(n k/2) along its axis], the newest on the left.
// usage: node rest.mjs [half|order|ball|theta|axis|count|pair]
const plant = process.argv[2] || ''; let bad = 0;
const ok = (t, good, v) => { if (!good) bad++; console.log(`${good ? 'ok  ' : 'MISS'} ${t}${v === undefined ? '' : ': ' + v}`); };
const PI = Math.PI, S3 = Math.sqrt(3);
const FR = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]], [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
if (plant === 'order') FR[0] = [[0, 2], [1, 2], [2, 2], [1, 0], [0, 0]];
const BEAT = FR.flat();
const mul = (p, q) => [p[0]*q[0] - p[1]*q[1] - p[2]*q[2] - p[3]*q[3], p[0]*q[1] + p[1]*q[0] + p[2]*q[3] - p[3]*q[2],
  p[0]*q[2] - p[1]*q[3] + p[2]*q[0] + p[3]*q[1], p[0]*q[3] + p[1]*q[2] - p[2]*q[1] + p[3]*q[0]];
const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[1 + a] = Math.sin(t); return q; };
const ax = plant === 'axis' ? [0, 1, 0] : [1 / S3, 1 / S3, 1 / S3], TH = plant === 'theta' ? 0 : PI / 60;
const turn = (sg, th) => [Math.cos(th), ...ax.map((x) => sg * Math.sin(th) * x)];
const walk = (k, hops, sg = 0, th = TH) => hops.reduce((w, [a, n]) => { const e = mul(rot(a, n * k[a] / 2), w); return sg ? mul(turn(sg, th), e) : e; }, [1, 0, 0, 0]);
const half = (a, q) => plant === 'half' ? q : q.map((x, i) => i === 0 || i === a + 1 ? x : -x);
const far = (p, q) => Math.max(...p.map((x, i) => Math.abs(x - q[i]))), neg = (q) => q.map((x) => -x);
const IM = [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([a, b]) => [a * PI / 2, 0, b * PI / 2]);
const f = (x) => (x < 0 ? '' : '+') + x.toFixed(6);

console.log('1. One thing alone: a half-turn of the walk about one of its axes takes each turn of the row to its negative');
for (const k of IM) {
  const d = [...FR, BEAT].map((h) => { const w = walk(k, h); return Math.min(...[0, 1, 2].map((a) => far(half(a, w), neg(w)))); });
  ok(`   (${k.map((x) => (x / PI).toFixed(1)).join(', ')}) pi: three frames and the beat, off by at most`, Math.max(...d) < 1e-15, Math.max(...d).toExponential(1));
}

console.log('\n2. The neighbours: the sign of the frame\'s cosine on a ball round the row');
{ let p = 0, m = 0; const N = 24, r = 0.1;
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) for (let l = 0; l < N; l++) { const d = [i, j, l].map((x) => r * (2 * (x + 0.5) / N - (plant === 'ball' ? 0.5 : 1))); if (Math.hypot(...d) > r) continue;
    const c = walk([PI / 2 + d[0], d[1], PI / 2 + d[2]], FR[0])[0]; if (c > 0) p++; else m++; }
  ok('   even and odd points', p === m && p > 0, `${p} and ${m}`); }

console.log(`\n3. The thing and its reader, at ${(TH * 60 / PI).toFixed(0)} x pi/60 a hop: half the trace on the branches + and -, and their mean`);
const word = [];
for (const k of IM) {
  const row = [...FR, BEAT].map((h) => [1, -1].map((g) => { const c = walk(k, h, g)[0]; return Math.abs(c) < 1e-12 ? 0 : c; }));
  const fr = row.slice(0, 3), agree = fr.every(([a, b]) => a * b > 0) && (fr.every(([a]) => a > 0) || fr.every(([a]) => a < 0)), split = fr.every(([a, b]) => a * b < 0);
  word.push(agree ? 'AGREE' : split ? 'SPLIT' : 'MIXED');
  console.log(`     (${k.map((x) => (x / PI).toFixed(1)).join(', ')}) pi: frames ${fr.map(([a, b]) => `${f(a)} ${f(b)} (mean ${f((a + b) / 2)})`).join(' | ')}; beat ${f(row[3][0])} ${f(row[3][1])}: ${word.at(-1)}`);
}
ok('   in all', word.every((w) => w === 'SPLIT'), word.join(' '));
const first = IM.map((k) => FR.map((h) => { const e = 1e-5; return (walk(k, h, 1, e)[0] - walk(k, h, -1, e)[0]) / (2 * e) * S3; }));
console.log('     first order, over theta / sqrt 3:', first.map((r) => r.map((x) => x.toFixed(4)).join(' ')).join(' | '));

const kept = (k) => { const w = walk(k, BEAT); let t = 0; for (let j = 1; j <= 15; j++) { const p = walk(k, BEAT.slice(0, j)), c = mul([p[0], -p[1], -p[2], -p[3]], mul([0, 1, 1, 1], p)); t += c[1] * w[1] + c[2] * w[2] + c[3] * w[3]; } return t; };
const on = (k, even) => { const c = walk(k, FR[0])[0]; return (Math.abs(c) < 1e-12 ? even : c > 0) !== (kept(k) > 0); };
console.log('\n4. The count: the rule\'s light rows the weak force reads, by the side of the tie');
{ const rows = [['1', [0, -PI / 8, 0]], ['4', [PI / 2, 0, PI / 2]], ['12 - 6 sqrt 3', [PI / 4, -PI / 4, 0]], ['12 + 6 sqrt 3', [PI / 4, PI / 4, 0]]];
  for (const even of [true, false]) { const r = rows.filter(([, k]) => on(k, even)).map(([n]) => n);
    ok(`   at the rows' own momenta, the tie ${even ? 'even' : 'odd'}: ${r.length} light rows`, r.length === (even || plant === 'count' ? 3 : 2), r.join(', ')); }
  console.log('     the kept term at the middle row\'s four images:', IM.map((k) => kept(k).toFixed(6)).join(' '));
  for (const even of [true, false]) { const r = IM.filter((k) => on(k, even)); const back = r.every((k) => r.some((l) => far(l, neg(k)) < 1e-12));
    ok(`   the tie ${even ? 'even' : 'odd'}: the row is read at ${r.length} of its four images, a momentum and its opposite: ${back}`, r.length === (plant === 'pair' ? 4 : 2) && back, r.map((k) => `(${k.map((x) => (x / PI).toFixed(1)).join(', ')}) pi`).join(' ')); }
  const im = (a, b) => [[a, b, 0], [-a, b, 0], [0, b, a], [0, b, -a]];
  console.log('     beside, no tie: 12 + 6 sqrt 3 is read at', im(PI / 4, PI / 4).filter((k) => on(k, true)).length, 'of 4 images, 12 - 6 sqrt 3 at', im(PI / 4, -PI / 4).filter((k) => on(k, true)).length); }
console.log(bad ? `\n${bad} lines miss` : '\nevery line holds');
