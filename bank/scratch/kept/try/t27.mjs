// One spring, the two host forms of the exchange: the plain form (no carry) and the carry form (the place carried by
// half the change after the pass, the push kept from the place before the carry). The places' heat over the held heat.
const M = (1n << 64n) - 1n;
const mix = (z) => { let x = z; x = ((x ^ (x >> 30n)) * 0xBF58476D1CE4E5B9n) & M; x = ((x ^ (x >> 27n)) * 0x94D049BB133111EBn) & M; return x ^ (x >> 31n); };
let st = 1n; const three = () => { st = (st + 0x9E3779B97F4A7C15n) & M; const w = Number(mix(st) % 6n); return w === 0 ? -Math.sqrt(3) : (w === 1 ? Math.sqrt(3) : 0); };
for (const [a, c, q] of [[0.3, 0.951, 0], [0.3, 0.951, 0.05], [0.5, 0.951, 0.1], [0.15, 0.975, 0.02], [0.6, 0.951, 0.1]]) {
  const N = 400000, s = Math.sqrt(1 - c * c) * a;
  let x = 1, v = 0, f = -a * a, X = 0, P = 0, Q = 0, k = 0;
  for (let i = 0; i < N; i++) {                       // plain
    const v1 = v + f + (q * three()); x += v1; f = -a * a * x; v = (c * v1) + (s * three());
    if (i > 2000) { X += a * a * x * x; P += v1 * v1; Q += v * v; k++; }
  }
  const plain = [(X / k) / ((P / k) * (1 + c) / 2), (X / k) / (0.5 * (P + Q) / k)];
  x = 1; v = 0; f = -a * a; X = 0; P = 0; Q = 0; k = 0; let Xs = 0;
  for (let i = 0; i < N; i++) {                       // carry
    const v1 = v + f + (q * three()); const xn = x + v1; f = -a * a * xn; v = (c * v1) + (s * three()); x = xn + (0.5 * (v - v1));
    if (i > 2000) { X += a * a * xn * xn; Xs += a * a * x * x; P += v1 * v1; Q += v * v; k++; }
  }
  console.log(`a ${a} keep ${c} noise ${q}: plain places/(moving (1+keep)/2) ${plain[0].toFixed(4)}, plain places/mean(before, after) ${plain[1].toFixed(4)}; carry: the pass's places/mean(before, after) ${((X / k) / (0.5 * (P + Q) / k)).toFixed(4)}, carried places ${((Xs / k) / (0.5 * (P + Q) / k)).toFixed(4)}`);
}
