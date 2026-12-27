// One spring under the leapfrog with a kick's own white noise and an exchange after the move: the places' heat
// against the moving heat times (1 + keep) / 2.
let s = 123456789n; const M = (1n << 64n) - 1n;
const mix = (z) => { z = (z + 0x9E3779B97F4A7C15n) & M; let x = z; x = ((x ^ (x >> 30n)) * 0xBF58476D1CE4E5B9n) & M; x = ((x ^ (x >> 27n)) * 0x94D049BB133111EBn) & M; return x ^ (x >> 31n); };
let st = 1n; const three = () => { st = (st + 0x9E3779B97F4A7C15n) & M; const w = Number(mix(st) % 6n); return w === 0 ? -Math.sqrt(3) : (w === 1 ? Math.sqrt(3) : 0); };
for (const [a, c, q] of [[0.3, 0.95, 0], [0.3, 0.95, 0.05], [0.5, 0.9, 0.1], [0.2, 0.975, 0.02], [0.4, 1.0 - 0.0036, 0.085]]) {
  let x = 1, v = 0, X = 0, P = 0, k = 0; const N = 600000, sb = 1.0;
  for (let i = 0; i < N; i++) {
    const v1 = v - (a * a * x) + (q * three()); x += v1;            // dt = 1, omega = a
    v = (c * v1) + (Math.sqrt(1 - c * c) * sb * a * three());
    if (i > 2000) { X += a * a * x * x; P += v1 * v1; k++; }
  }
  console.log(`a ${a} keep ${c} kick noise ${q}: places ${(X / k).toFixed(5)}, moving ${(P / k).toFixed(5)}, places / (moving (1 + keep) / 2) = ${((X / k) / ((P / k) * (1 + c) / 2)).toFixed(4)}`);
}
