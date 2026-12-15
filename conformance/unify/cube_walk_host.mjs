// CUBE-WALK host: the beat as a sum over its 2^15 sign paths, in exact Gaussian integers.
// A sub-step along axis a of n half-cells splits onto +a and -a with P(+-a) = (1 +- sigma_a)/2
// (CubeWalk.substep_two_ways). Every matrix here is 2 P, so a product of m of them is 2^m times the walk's.
// Prints: (1) the amplitude at zero displacement after one beat (home_cancels), (2) the count of sign paths
// whose closed trace t has t^4 = -(1/2)^30 (CubeWalk.odd_eighths, proved in Lean; checked here by count),
// (3) after frame 0, the places holding something and their shares (CubeWalk.frame_shares).
// Run: node conformance/unify/cube_walk_host.mjs

const g = (re, im = 0n) => ({ re: BigInt(re), im: BigInt(im) });
const gadd = (a, b) => g(a.re + b.re, a.im + b.im);
const gmul = (a, b) => g(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
const mmul = (A, B) => [0, 1].map(i => [0, 1].map(j => gadd(gmul(A[i][0], B[0][j]), gmul(A[i][1], B[1][j]))));
const madd = (A, B) => A.map((r, i) => r.map((x, j) => gadd(x, B[i][j])));
const I2 = [[g(1), g(0)], [g(0), g(1)]];
// 2 P(a, s), a = 0, 1, 2 for x, y, z; s = +1 or -1
const P2 = (a, s) => {
  const S = BigInt(s);
  if (a === 0) return [[g(1), g(S)], [g(S), g(1)]];
  if (a === 1) return [[g(1), g(0, -S)], [g(0, S), g(1)]];
  return s > 0 ? [[g(2), g(0)], [g(0), g(0)]] : [[g(0), g(0)], [g(0), g(2)]];
};
// StraightLine.frame: frame r = axes a b c b a of 1, 1, 2, 1, 1 half-cells, axes turned r places.
const frames = [[[0, 1], [1, 1], [2, 2], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 2], [2, 1], [1, 1]],
  [[2, 1], [0, 1], [1, 2], [0, 1], [2, 1]]];
const beat = frames.flat();

function spread(steps) {
  let field = new Map([["0,0,0", I2]]);
  for (const [a, n] of steps) {
    const next = new Map();
    for (const [key, M] of field) {
      const x = key.split(",").map(Number);
      for (const s of [1, -1]) {
        const y = x.slice(); y[a] += s * n;
        const k = y.join(","); const A = mmul(P2(a, s), M);
        next.set(k, next.has(k) ? madd(next.get(k), A) : A);
      }
    }
    field = next;
  }
  return field;
}

// (1) home_cancels
const b = spread(beat);
const home = b.get("0,0,0");
const isZero = M => M.every(r => r.every(x => x.re === 0n && x.im === 0n));
console.log("1. after one beat, places reached:", b.size, "; amplitude at zero displacement is zero:", isZero(home),
  "; entries (times 2^15):", JSON.stringify(home.map(r => r.map(x => [x.re.toString(), x.im.toString()]))));

// (2) odd_eighths by count: T = 2^15 t, so t^4 = -(1/2)^30 is T^4 = -2^30
let ok = 0, closed = 0;
const target = g(-(2n ** 30n));
for (let m = 0; m < (1 << 15); m++) {
  let M = I2, d = [0, 0, 0];
  for (let i = 0; i < 15; i++) { const [a, n] = beat[i]; const s = ((m >> i) & 1) ? 1 : -1; M = mmul(P2(a, s), M); d[a] += s * n; }
  const T = gadd(M[0][0], M[1][1]); const T2 = gmul(T, T); const T4 = gmul(T2, T2);
  if (T4.re === target.re && T4.im === target.im) ok++;
  if (!d[0] && !d[1] && !d[2]) closed++;
}
console.log("2. sign paths with t^4 = -(1/2)^30:", ok, "of", 1 << 15, "; closed paths:", closed);

// (3) after frame 0: places holding something, and their shares (sum of |entries|^2 / 2, over 2^10 for the scale)
const f = spread(frames[0]);
const share = M => { let t = 0n; for (const r of M) for (const x of r) t += x.re * x.re + x.im * x.im; return Number(t) / 2 / 1024; };
const kinds = new Map(); let live = 0;
for (const [key, M] of f) {
  const w = share(M); if (w === 0) continue; live++;
  const odd = key.split(",").map(Number).map(v => Math.abs(v) / 2).join(",");
  kinds.set(odd, (kinds.get(odd) || 0) + w);
}
console.log("3. after frame 0: places holding something:", live, "; shares by |x|,|y|,|z| in cells:",
  [...kinds.entries()].map(([k, w]) => `(${k}) ${w}`).join(", "));
