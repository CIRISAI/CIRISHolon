// A step of the links' own: each site reads its links, each cell reads its squares, once a step each. Lengths are links.
// Prints RUN.txt. Doubles throughout; the corner table is in whole numbers. `run.sh` runs it.
const AX = [0, 1, 2];
let red = 0;
const line = (ok, s) => { if (!ok) red++; console.log(`${ok ? 'green' : 'RED  '}  ${s}`); };
const e = (x) => x.toExponential(1);
let seed = 20270102;
const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };

// A box of sides L. A field on the links: three arrays, `F[a][i]` on the link from site i one cell along a.
const box = (L) => {
  const V = L[0] * L[1] * L[2], id = (x, y, z) => x + L[0] * (y + L[1] * z);
  const go = AX.map((a) => [1, -1].map((s) => Int32Array.from({ length: V }, (_, i) => {
    const p = [i % L[0], Math.floor(i / L[0]) % L[1], Math.floor(i / (L[0] * L[1]))];
    p[a] = (p[a] + s + L[a]) % L[a];
    return id(...p);
  })));
  return { L, V, id, go };
};
const zero = (B) => AX.map(() => new Float64Array(B.V));
const some = (B) => AX.map(() => Float64Array.from({ length: B.V }, rnd));
const copy = (F) => F.map((f) => f.slice());

// The read of a line along c: 1 - q on the thing itself, q/2 on each of its two neighbours along c.
const along = (B, q, c, f) => f.map((v, i) => (1 - q) * v + (q / 2) * (f[B.go[c][0][i]] + f[B.go[c][1][i]]));
// The angle round each square with sides a, b.
const round = (B, u, a, b) => u[a].map((v, i) => v + u[b][B.go[a][0][i]] - u[a][B.go[b][0][i]] - u[b][i]);
// One step: the squares' read moves the counts, then the links' read moves the angles. qS and qT are the two reads'.
const frame = (B, S, qS, qT = qS, strength = 1) => {
  const E = copy(S.E), u = copy(S.u);
  for (const a of AX) for (const b of AX) if (a !== b) {
    const g = along(B, qS, 3 - a - b, round(B, u, a, b));
    for (let i = 0; i < B.V; i++) E[a][i] -= strength * (g[i] - g[B.go[b][1][i]]);
  }
  for (const a of AX) { const t = along(B, qT, a, E[a]); for (let i = 0; i < B.V; i++) u[a][i] += t[i]; }
  return { u, E };
};
const div = (B, E) => E[0].map((_, i) => AX.reduce((t, a) => t + E[a][i] - E[a][B.go[a][1][i]], 0));
const far = (f, g) => f.reduce((m, v, i) => Math.max(m, Math.abs(v - g[i])), 0);
const farF = (F, G) => Math.max(...AX.map((a) => far(F[a], G[a])));
const size = (F) => Math.max(...F.map((f) => f.reduce((m, v) => Math.max(m, Math.abs(v)), 0)));
// Counts with no charge anywhere: a field that the squares put there.
const quiet = (B) => { const S = frame(B, { u: some(B), E: zero(B) }, 0); return { u: some(B), E: S.E }; };

const law = (q, s) => s[0] + s[1] + s[2] - 4 * q * (s[0] * s[1] + s[0] * s[2] + s[1] * s[2]) + 12 * q * q * s[0] * s[1] * s[2];
const Q = 1 / 4;

console.log('A. In the box');
{
  const B = box([6, 5, 7]); let S = { u: some(B), E: some(B) }; const d0 = div(B, S.E); let w = 0;
  for (let n = 0; n < 50; n++) { S = frame(B, S, Q); w = Math.max(w, far(div(B, S.E), d0) / Math.max(1, size(S.E))); }
  line(w < 1e-12, `A1 what leaves each site is kept, charges and all, 50 steps: worst ${e(w)}`);
  const g = Float64Array.from({ length: B.V }, rnd), S0 = { u: some(B), E: some(B) };
  const turned = (X) => ({ E: X.E, u: AX.map((a) => X.u[a].map((v, i) => v + g[B.go[a][0][i]] - g[i])) });
  const a = frame(B, turned(S0), Q), b = turned(frame(B, S0, Q));
  const m = Math.max(farF(a.u, b.u), farF(a.E, b.E));
  line(m < 1e-12, `A2 an angle added at each site passes the step: worst ${e(m)}`);
}
for (const a of AX) {
  const L = [4, 4, 4]; L[a] = 24; const B = box(L), b = (a + 1) % 3;
  const at = (i) => [i % L[0], Math.floor(i / L[0]) % L[1], Math.floor(i / (L[0] * L[1]))][a];
  const phi = Array.from({ length: 24 }, (_, m) => (m >= 3 && m < 9 ? rnd() : 0)); phi[9] = -phi.reduce((x, y) => x + y, 0);
  const psi = [0]; for (let m = 0; m < 23; m++) psi.push(psi[m] - phi[m]);
  const pulse = (n) => { const S = { u: zero(B), E: zero(B) };
    for (let i = 0; i < B.V; i++) { const m = ((at(i) - n) % 24 + 24) % 24; S.E[b][i] = phi[m]; S.u[b][i] = psi[m]; } return S; };
  let S = pulse(0), w = 0;
  for (let n = 1; n <= 100; n++) { S = frame(B, S, Q); const P = pulse(n); w = Math.max(w, farF(S.E, P.E), farF(S.u, P.u)); }
  line(w < 1e-11, `A3 a pulse of any shape along axis ${a} goes one link a step and keeps its shape, 100 steps: worst ${e(w)}`);
}
{
  const B = box([15, 15, 15]), c = 7, S = { u: zero(B), E: zero(B) }; S.u[0][B.id(c, c, c)] = 1; let X = S, over = 0, edge = 0;
  for (let n = 1; n <= 5; n++) {
    X = frame(B, X, Q);
    for (const a of AX) for (let i = 0; i < B.V; i++) {
      const p = [i % 15, Math.floor(i / 15) % 15, Math.floor(i / 225)], r = Math.max(...p.map((v) => Math.abs(v - c)));
      if (r > n) over = Math.max(over, Math.abs(X.E[a][i])); if (r === n) edge = Math.max(edge, Math.abs(X.E[a][i]));
    }
  }
  line(over < 1e-15 && edge > 1e-3, `A4 one link turned: after n steps no count has changed beyond n links on any axis, n to 5: most beyond ${e(over)}`);
}
const grows = (q, strength, L, N) => { const B = box([L, L, L]); let S = quiet(B); const s0 = size(S.E); let m = 0;
  for (let n = 0; n < N; n++) { S = frame(B, S, q, q, strength); m = Math.max(m, size(S.E) / s0); if (m > 1e9) return Infinity; } return m; };
{
  const m = grows(Q, 1, 7, 3000);
  line(m < 100, `A5 from counts at random with no charge, side 7, 3,000 steps: the largest count stays under ${m.toFixed(1)} times the start's`);
}
// Counts on a wave with `half[a]` half turns a link on axis a and one turn in five along axis 2, no angle beside them.
const alone = (half, c, N) => {
  const B = box([2, 4, 5]), at = (i) => [i % 2, Math.floor(i / 2) % 4, Math.floor(i / 8)], S0 = { u: zero(B), E: zero(B) };
  for (let i = 0; i < B.V; i++) { const p = at(i), v = (p[0] * half[0] + p[1] * half[1]) % 2 ? -1 : 1;
    for (const a of AX) S0.E[a][i] = c[a] * v * Math.cos(2 * Math.PI * p[2] / 5); }
  let S = S0, w = 0;
  for (let n = 1; n <= N; n++) { S = frame(B, S, Q); const f = (n % 2 ? -1 : 1) * (1 - 2 * n);
    w = Math.max(w, farF(S.E, S0.E.map((e1) => e1.map((v) => f * v))) / n); } return w; };
{
  const w = alone([1, 0], [0, 1, 0], 100);
  line(w < 1e-12, `A6 half a turn a link on one axis and none on another: counts that stand alone are (-1)^n (1 - 2 n) times the start's, 100 steps: worst ${e(w)} a step`);
}

console.log('B. On waves');
const K = (v) => [[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]];
const mul = (A, B2) => A.map((r) => AX.map((j) => r.reduce((t, x, k) => t + x * B2[k][j], 0)));
const tr = (A) => AX.map((i) => AX.map((j) => A[j][i]));
const adj = (T) => AX.map((i) => AX.map((j) => { const r = AX.filter((k) => k !== j), c = AX.filter((k) => k !== i);
  return ((i + j) % 2 ? -1 : 1) * (T[r[0]][c[0]] * T[r[1]][c[1]] - T[r[0]][c[1]] * T[r[1]][c[0]]); }));
// What the two reads do to a wave: Kt S K T against (y - adj(T) s st).
const missed = (sg, S, T, y) => { const M = mul(mul(mul(tr(K(sg)), S), K(sg)), T), v = adj(T).map((r) => r.reduce((t, x, k) => t + x * sg[k], 0));
  let w = 0; for (const i of AX) for (const j of AX) w = Math.max(w, Math.abs(M[i][j] - (i === j ? y : 0) + v[i] * sg[j])); return w; };
const diag = (q, s) => AX.map((i) => AX.map((j) => (i === j ? 1 - 2 * q * s[i] : 0)));
{
  let w = 0, hi = 0, lo = 9, off = 0;
  for (let n = 0; n < 200000; n++) {
    const sg = AX.map(() => Math.sin(rnd() * Math.PI / 2)), s = sg.map((x) => x * x), y = law(Q, s);
    if (n < 20000) w = Math.max(w, missed(sg, diag(Q, s), diag(Q, s), y));
    hi = Math.max(hi, y); lo = Math.min(lo, y / (s[0] + s[1] + s[2]));
    off = Math.max(off, Math.abs(1 - (1 - s[0]) * (1 - s[1]) * (1 - s[2]) - y - s[0] * s[1] * s[2] / 4));
  }
  line(w < 1e-13, `B1 both ways of light turn by w a step, sin^2(w/2) = S1 - S2 + (3/4) S3, 20,000 waves: worst ${e(w)}`);
  line(hi <= 1 && lo >= 0.25, `B2 200,000 waves: sin^2(w/2) at most ${hi.toFixed(6)}, and at least ${lo.toFixed(6)} of S1, so nothing but the still wave stands`);
  line(off < 1e-15, `B3 the light the record writes in, sin^2(w/2) = S1 - S2 + S3, on links a cell long is this plus s1 s2 s3 / 4, one on every plane: worst ${e(off)}`);
}
{
  let w = 0, beat = 0, n1 = 0;
  for (let n = 0; n < 20000; n++) {
    const sg = AX.map(() => Math.sin(rnd() * Math.PI / 2)), s = sg.map((x) => x * x), b = AX.map(() => AX.map(rnd));
    const T = AX.map((i) => AX.map((j) => (i === j ? 1 : 0) + sg[i] * sg[j] * (b[i][j] + b[j][i]) / 2));
    const D = (i, j) => b[i][i] + b[j][j] - b[i][j] - b[j][i], x = D(0, 1), y = D(0, 2), z = D(1, 2);
    const v = s[0] + s[1] + s[2] + x * s[0] * s[1] + y * s[0] * s[2] + z * s[1] * s[2]
      + (2 * (x * y + x * z + y * z) - x * x - y * y - z * z) / 4 * s[0] * s[1] * s[2];
    w = Math.max(w, missed(sg, T, T, v));
  }
  for (let n = 0; n < 200000; n++) {
    const s = AX.map(() => (rnd() + 1) / 2), [x, y, z] = AX.map(() => -1 - (rnd() + 1) / 2);
    const v = s[0] + s[1] + s[2] + x * s[0] * s[1] + y * s[0] * s[2] + z * s[1] * s[2]
      + (2 * (x * y + x * z + y * z) - x * x - y * y - z * z) / 4 * s[0] * s[1] * s[2];
    beat = Math.max(beat, v - law(Q, s)); n1++;
  }
  line(w < 1e-12, `B4 a site that reads its six links in any steady way, 20,000 draws: three numbers fix the law: worst ${e(w)}`);
  line(beat <= 1e-15, `B5 of ${n1} laws steady on the three planes none is above the step's at any wave: most above ${e(Math.max(0, beat))}`);
}
{
  let w = 0;
  for (let n = 0; n < 2000; n++) { // cells and frames: links half a cell long, two steps a frame
    const l = AX.map(() => rnd() * 0.05), s = l.map((x) => Math.sin(x / 4) ** 2), W = 4 * Math.asin(Math.sqrt(law(Q, s)));
    const l2 = l.reduce((t, x) => t + x * x, 0), p = l[0] ** 2 * l[1] ** 2 + l[0] ** 2 * l[2] ** 2 + l[1] ** 2 * l[2] ** 2;
    w = Math.max(w, Math.abs(W * W - l2 + p / 48) / l2 ** 2);
  }
  line(w < 1e-4, `B6 on links half a cell long with two steps a frame, W^2 = l^2 - (l1^2 l2^2 + l1^2 l3^2 + l2^2 l3^2) / 48 at long waves: worst miss ${e(w)} of l^4`);
}
{
  let w = 0;
  for (let n = 0; n < 200000; n++) { // the length of (dw/dl_1, dw/dl_2, dw/dl_3)
    const l = AX.map(() => rnd() * Math.PI), s = l.map((x) => Math.sin(x / 2) ** 2), y = law(Q, s), sw = 2 * Math.sqrt(y * (1 - y));
    const d = AX.map((a) => { const [x, z] = AX.filter((b) => b !== a).map((b) => s[b]); return (1 - x - z + 0.75 * x * z) * Math.sin(l[a]); });
    w = Math.max(w, Math.hypot(...d) / sw);
  }
  line(w <= 1 + 1e-12, `B7 the speed of light's waves in every direction, 200,000 waves: at most ${w.toFixed(6)} of a link a step`);
}
console.log('   sin^2(w/2) at the corners (1,0,0) (1,1,0) (1,1,1), times 4:');
for (const q4 of [0, 1, 2]) console.log(`     q = ${q4}/4: ${[[1, 0, 0], [1, 1, 0], [1, 1, 1]].map((c) => 4 * law(q4 / 4, c)).join(' ')}`);

console.log('C. Planted faults, each of them caught');
const caught = (ok, s) => line(ok, `caught: ${s}`);
caught(grows(0, 1, 7, 3000) === Infinity, 'each link and each square read alone at full strength: the counts run away');
caught(grows(0.2, 1, 7, 3000) === Infinity, 'the neighbours read at 1/5 and not 1/4: the counts run away');
{
  const sg = [0.8, 0.6, 0], s = sg.map((x) => x * x);
  caught(missed(sg, diag(0, s), diag(Q, s), law(Q, s)) > 0.01, 'links read with their neighbours and squares without: the two ways of light part');
  caught(missed(sg, diag(Q, s), diag(Q, s), s[0] + s[1] + s[2] - s[0] * s[1] + 0.05) > 0.01, 'a law that is off by a twentieth');
  const B = box([6, 5, 7]), S = { u: some(B), E: some(B) }, d = div(B, S.E); S.E[0][3] += 0.01;
  caught(far(div(B, S.E), d) > 1e-3, 'a count moved on one link alone: what leaves its sites changes');
  const B2 = box([24, 4, 4]); let P = { u: zero(B2), E: zero(B2) };
  for (let i = 0; i < B2.V; i++) { const m = i % 24; P.E[1][i] = m === 5 ? 1 : m === 6 ? -1 : 0; P.u[1][i] = m === 6 ? -1 : 0; }
  const X = frame(B2, P, Q, Q, 0.9);
  caught(Math.abs(X.E[1][7] + 1) > 0.05, 'the same pulse at nine tenths of the strength: it does not go a whole link');
}
caught(alone([1, 1], [1, -1, 0], 100) > 0.5, 'even growth said of a wave with half a turn a link on two axes and some on the third: its counts do not grow so');
console.log(red ? `${red} RED` : 'all green');
process.exit(red ? 1 : 0);
