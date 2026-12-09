// COSMO-POINT-1 host (conformance/unify/COSMO_POINT1_STAKE.md): the 13 model values at point F, by the same closed forms as the Rust
// referee (engine/crates/holon-unify/examples/cosmo_point1.rs). Usage: node host.mjs <mean file> > host_values.txt
import { readFileSync } from 'node:fs';
const PI = Math.PI;
function gl(n) { // Gauss-Legendre nodes and weights on [-1, 1], as lorentz::gauss_legendre
  const x = new Array(n), w = new Array(n);
  for (let i = 0; i < n; i++) {
    let t = Math.cos(PI * (i + 0.75) / (n + 0.5)), dp = 0;
    for (let it = 0; it < 100; it++) {
      let p0 = 1, p1 = t;
      for (let k = 2; k <= n; k++) { const p2 = ((2 * k - 1) * t * p1 - (k - 1) * p0) / k; p0 = p1; p1 = p2; }
      dp = n * (t * p1 - p0) / (t * t - 1);
      const dt = p1 / dp; t -= dt;
      if (Math.abs(dt) < 1e-15) break;
    }
    x[i] = t; w[i] = 2 / ((1 - t * t) * dp * dp);
  }
  return [x, w];
}
const MPL = 1.220890e28, RHOC = 1.05371e-5 * 1e9 * 1.973269804e-5 ** 3, T0 = 2.7255 * 8.617333262e-5, NH = 1.026028e61, C100 = 2997.92458;
const TNU = Math.cbrt(4 / 11) * T0 * Math.pow(3.044 / 3, 0.25);
const [XN, WN] = gl(200);
function rhoNu(m, T) { // one species: T^4 / pi^2 * int_0^60 x^2 sqrt(x^2 + (m/T)^2) / (e^x + 1) dx
  const r = m / T; let s = 0;
  for (let i = 0; i < 200; i++) { const x = 30 * (XN[i] + 1); s += WN[i] * 30 * x * x * Math.sqrt(x * x + r * r) / (Math.exp(x) + 1); }
  return T ** 4 * s / (PI * PI);
}
const m1 = MPL * Math.pow(3 / (8 * PI), 0.25) / Math.sqrt(NH);
const masses = [m1, 4 * m1, (12 + 6 * Math.sqrt(3)) * m1];
const ob = 0.02232, oc = 16 / 3 * ob, og = (PI * PI / 15) * T0 ** 4 / RHOC, ol = m1 ** 4 / RHOC;
const onu = z => masses.reduce((s, m) => s + rhoNu(m, TNU * (1 + z)), 0) / RHOC;
const h2 = ol + ob + oc + onu(0) + og, h = Math.sqrt(h2);
const E = z => Math.sqrt((ol + (ob + oc) * (1 + z) ** 3 + og * (1 + z) ** 4 + onu(z)) / h2);
const [X, W] = gl(128);
const dm = z => { let s = 0; for (let i = 0; i < 128; i++) { const t = 0.5 * z * (X[i] + 1); s += W[i] * 0.5 * z / E(t); } return C100 / h * s; };
const rd = 147.05 * Math.pow(ob / 0.02236, -0.13) * Math.pow((ob + oc) / 0.1432, -0.23) * Math.pow(3.044 / 3.04, -0.1);
for (const line of readFileSync(process.argv[2], 'utf8').split('\n')) {
  if (!line.trim() || line.startsWith('#')) continue;
  const [zs, , q] = line.trim().split(/\s+/); const z = Number(zs);
  const DM = dm(z), DH = C100 / h / E(z);
  const v = q.startsWith('DM') ? DM : q.startsWith('DH') ? DH : Math.cbrt(z * DM * DM * DH);
  console.log(`${zs} ${q} ${(v / rd).toPrecision(16)}`);
}
