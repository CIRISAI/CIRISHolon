// hand6_num.mjs -- the HAND-6 driver's own functions (SPEC_HAND6_DRIVE.md section 4): sincos6, exp6, erfc6 and the
// Gauss-Legendre rule, each a fixed sequence of IEEE operations (no Math library function but sqrt, floor and abs), the
// same text in the Rust twin (engine/crates/holon-unify/examples/hand6_drive_ref.rs). The layout of section 2 is built
// here too.
export const PI = Math.PI;
export const TWO_PI = 2.0 * PI;
const PIO2_HI = 1.5707963267341256; // 0x3ff921fb54400000, l1_sincos's
const PIO2_LO = 6.077100506506192e-11; // 0x3dd0b4611a626331
const TWO_OVER_PI = 2.0 / PI;
const LN2_HI = 0.6931471803691238; // 0x3fe62e42fee00000
const LN2_LO = 1.9082149292705877e-10; // 0x3dea39ef35793c76
const INV_LN2 = 1.0 / 0.6931471805599453;

export function sincos6(x) {
  const n = Math.floor(x * TWO_OVER_PI + 0.5);
  const y = (x - n * PIO2_HI) - n * PIO2_LO;
  const y2 = y * y;
  // sin: y (1 - y^2/3! + ... + y^16/17!), cos: 1 - y^2/2! + ... - y^18/18!, Horner in y^2
  let s = 1.0 / 355687428096000.0;
  s = (-1.0 / 1307674368000.0) + y2 * s;
  s = (1.0 / 6227020800.0) + y2 * s;
  s = (-1.0 / 39916800.0) + y2 * s;
  s = (1.0 / 362880.0) + y2 * s;
  s = (-1.0 / 5040.0) + y2 * s;
  s = (1.0 / 120.0) + y2 * s;
  s = (-1.0 / 6.0) + y2 * s;
  s = y + (y * y2) * s;
  let c = -1.0 / 6402373705728000.0;
  c = (1.0 / 20922789888000.0) + y2 * c;
  c = (-1.0 / 87178291200.0) + y2 * c;
  c = (1.0 / 479001600.0) + y2 * c;
  c = (-1.0 / 3628800.0) + y2 * c;
  c = (1.0 / 40320.0) + y2 * c;
  c = (-1.0 / 720.0) + y2 * c;
  c = (1.0 / 24.0) + y2 * c;
  c = (-0.5) + y2 * c;
  c = 1.0 + y2 * c;
  const q = ((n % 4) + 4) % 4;
  if (q === 0) return [s, c];
  if (q === 1) return [c, -s];
  if (q === 2) return [-s, -c];
  return [-c, s];
}

const bb = new BigUint64Array(1);
const ff = new Float64Array(bb.buffer);
function pow2(n) { // 2^n for -1022 <= n <= 1023, by exponent bits
  bb[0] = BigInt(n + 1023) << 52n;
  return ff[0];
}

export function exp6(x) {
  if (x < -700.0) return 0.0;
  const n = Math.floor(x * INV_LN2 + 0.5);
  const y = (x - n * LN2_HI) - n * LN2_LO;
  const c = new Float64Array(21);
  c[0] = 1.0;
  for (let k = 1; k <= 20; k++) c[k] = c[k - 1] / k;
  let p = c[20];
  for (let k = 19; k >= 0; k--) p = c[k] + y * p;
  return p * pow2(n);
}

const SQRT_PI = Math.sqrt(PI);
const TWO_OVER_SQRT_PI = 2.0 / SQRT_PI;

export function erfc6(x) {
  if (x < 0.0) return 2.0 - erfc6(-x);
  if (x < 2.5) {
    let term = x;
    let sum = x;
    const t2 = 2.0 * (x * x);
    for (let n = 1; n < 80; n++) {
      term = (term * t2) / (2 * n + 1);
      sum = sum + term;
    }
    return 1.0 - (TWO_OVER_SQRT_PI * exp6(-(x * x))) * sum;
  }
  let t = x;
  for (let n = 60; n >= 1; n--) t = x + (n * 0.5) / t;
  return exp6(-(x * x)) / (SQRT_PI * t);
}

export function psi(r) {
  return erfc6((r - 0.45) / 0.05) * 0.5;
}

// Gauss-Legendre: nodes ascending on [a, b] and weights
export function gaussLegendre(n, a, b) {
  const xs = [], ws = [];
  for (let i = 0; i < n; i++) {
    let x = sincos6(PI * (i + 0.75) / (n + 0.5))[1];
    let p = 0.0, dp = 0.0;
    for (let it = 0; it < 100; it++) {
      let p0 = 1.0, p1 = x;
      for (let k = 2; k <= n; k++) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k;
        p0 = p1; p1 = pk;
      }
      p = p1;
      dp = (n * (x * p1 - p0)) / (x * x - 1.0);
      const dx = p / dp;
      x = x - dx;
      if (Math.abs(dx) < 1e-15) break;
    }
    {
      let p0 = 1.0, p1 = x;
      for (let k = 2; k <= n; k++) {
        const pk = ((2 * k - 1) * x * p1 - (k - 1) * p0) / k;
        p0 = p1; p1 = pk;
      }
      dp = (n * (x * p1 - p0)) / (x * x - 1.0);
    }
    xs.push(x);
    ws.push(2.0 / ((1.0 - x * x) * (dp * dp)));
  }
  // cos(..) runs from near 1 down: ascending is the reverse order
  const half = (b - a) * 0.5, mid = (a + b) * 0.5;
  const nodes = [], weights = [];
  for (let i = n - 1; i >= 0; i--) { nodes.push(mid + half * xs[i]); weights.push(half * ws[i]); }
  return { nodes, weights };
}

// the ball's layout: radial nodes (two panels), cos theta nodes, phi nodes with cos and sin
export function ballLayout(nr, nc, np) {
  const p0 = gaussLegendre(nr, 0.0, 0.3), p1 = gaussLegendre(nr, 0.3, 0.9);
  const rn = [...p0.nodes, ...p1.nodes], rw = [...p0.weights, ...p1.weights];
  const ct = gaussLegendre(nc, -1.0, 1.0);
  const dphi = TWO_PI / np;
  const cph = [], sph = [];
  for (let u = 0; u < np; u++) { const [s, c] = sincos6(u * dphi); cph.push(c); sph.push(s); }
  return { rn, rw, cn: ct.nodes, cw: ct.weights, dphi, cph, sph };
}
