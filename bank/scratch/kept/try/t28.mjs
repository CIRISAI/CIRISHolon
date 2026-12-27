// One spring by its pace a = omega dt: the places' heat over the bath's, under the plain exchange after the move and
// under the carry form (the place carried by half the change), keep 0.951, no noise in the kick.
const M = (1n << 64n) - 1n;
const mix = (z) => { let x = z; x = ((x ^ (x >> 30n)) * 0xBF58476D1CE4E5B9n) & M; x = ((x ^ (x >> 27n)) * 0x94D049BB133111EBn) & M; return x ^ (x >> 31n); };
let st = 7n; const three = () => { st = (st + 0x9E3779B97F4A7C15n) & M; const w = Number(mix(st) % 6n); return w === 0 ? -Math.sqrt(3) : (w === 1 ? Math.sqrt(3) : 0); };
const c = 0.951, N = 600000;
for (const a of [0.1, 0.2, 0.4, 0.6, 0.75]) {
  const s = Math.sqrt(1 - c * c) * a; let x = 1, v = 0, f = -a * a, X = 0, k = 0;
  for (let i = 0; i < N; i++) { const v1 = v + f; x += v1; f = -a * a * x; v = (c * v1) + (s * three()); if (i > 2000) { X += x * x; k++; } }
  const plain = X / k; x = 1; v = 0; f = -a * a; X = 0; k = 0;
  for (let i = 0; i < N; i++) { const v1 = v + f; const xn = x + v1; f = -a * a * xn; v = (c * v1) + (s * three()); x = xn + (0.5 * (v - v1)); if (i > 2000) { X += xn * xn; k++; } }
  console.log(`a ${a}: plain ${plain.toFixed(4)} (the form ${(0.5 * (1 + c) / (1 - a * a / (2 * (1 + c)))).toFixed(4)}), carry ${(X / k).toFixed(4)}`);
}
