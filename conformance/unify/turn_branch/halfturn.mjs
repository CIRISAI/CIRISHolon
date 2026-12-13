// The walk's half-turns of space and the branch of a turned step. Arithmetic on the beat alone, every mode of a box.
//   node halfturn.mjs <L> <eps>
// The beat is the product of 15 quaternion turns rot(a, k_a size / 2). A half-turn of space about axis b sends
// k_a to -k_a for the 2 axes a != b, and acts on the spin by conjugation with the unit quaternion e_b.
// Read: (1) the unturned beat keeps each half-turn at every mode; (2) with direction 0 turned by eps and the six
// copies c = -2 .. 2 counted from the middle, the beat of copy c at k is the beat of copy -c at the half-turned k,
// conjugated; (3) the edge copy, c = 3 against c = -3; (4) on the window c = 0 .. 5, copy 4 against copy 2.
const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
const SUBS = orders.flatMap(([a, b, c]) => [[a, 1], [b, 1], [c, 2], [b, 1], [a, 1]]);
const mul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
const beat = (k, eps) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = mul(rot(a, k[a] * 3 * s * (a === 0 ? 1 + eps : 1) / 2), acc); return acc; };
const conj = (q, b) => q.map((x, i) => (i === 0 || i === b + 1 ? x : -x));
const turnk = (k, b) => k.map((x, a) => (a === b ? x : -x));
const dist = (p, q) => Math.min(Math.hypot(...p.map((x, i) => x - q[i])), Math.hypot(...p.map((x, i) => x + q[i])));
const L = Number(process.argv[2]), eps = Number(process.argv[3]), d = 2 * Math.PI / 3;
const copy = (k, c) => k.map((x) => x + c * d);
let modes = 0; const w = { plain: 0, pairs: 0, edge: [], hand: [] };
for (let n0 = 0; n0 < L; n0++) for (let n1 = 0; n1 < L; n1++) for (let n2 = 0; n2 < L; n2++) {
  const k = [n0, n1, n2].map((x) => 2 * Math.PI * x / L); modes++;
  for (const b of [1, 2]) {
    const hk = turnk(k, b);
    w.plain = Math.max(w.plain, dist(conj(beat(k, 0), b), beat(hk, 0)));
    for (const c of [-2, -1, 0, 1, 2]) w.pairs = Math.max(w.pairs, dist(conj(beat(copy(k, c), eps), b), beat(copy(hk, -c), eps)));
    w.edge.push(dist(conj(beat(copy(k, 3), eps), b), beat(copy(hk, 3), eps)));
    w.hand.push(dist(conj(beat(copy(k, 2), eps), b), beat(copy(hk, 4), eps)));
  }
}
const med = (v) => { const s = [...v].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
console.log(`box ${L}, ${modes} modes, 2 half-turns each, turn ${eps} along direction 0`);
console.log(`(1) unturned beat against its half-turned image: largest difference ${w.plain.toExponential(2)}`);
console.log(`(2) centred copies c = -2 .. 2: copy c against copy -c of the half-turned mode: largest difference ${w.pairs.toExponential(2)}`);
console.log(`(3) the edge copy, +3 against +3 of the half-turned mode (its own mirror place): median difference ${med(w.edge).toExponential(3)}, largest ${Math.max(...w.edge).toExponential(3)}`);
console.log(`(4) window 0 .. 5: copy 2 against copy 4 of the half-turned mode: median difference ${med(w.hand).toExponential(3)}, largest ${Math.max(...w.hand).toExponential(3)}`);
