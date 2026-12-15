// LIGHT-FAMILIES (campaign 131): the closed form of the five light levels from the six copies' walk phases alone, set beside
// the six-spin form's levels (TURN-SPREAD-1's sixspin_axes.mjs lev files).
// The form is H = (1 - c G) Z, Z = diag(z_J) (SIX_SPIN_FORM.md piece 5). With no turn G = g 1 1^T and the six z_J are one;
// a turn splits the phases, z_J = z exp(i theta_J), and the spin vectors at the next order. Eliminating the heavy vector
// h = 1 / sqrt 6 at second order gives each light level k the probability rate
//     gamma_k = (4 / Gamma_h) |<k|w>|^2,   w = P_L Theta h,   k the unit eigenvectors of P_L Theta P_L,
// and those eigenvectors are k_J ~ h_J / (theta_J - mu_k), mu_k the five roots of sum_J h_J^2 / (theta_J - mu) = 0, with
// <k|Theta h> = 1 before normalising (LightFamilies.lean, compressed_eigvec and overlap_is_one). So
//     gamma_k Gamma_h = 4 / sum_J h_J^2 (theta_J - mu_k)^-2 ,   sum_k gamma_k Gamma_h = 4 Var_h(theta).
//   node lf_closed.mjs <L> <turn: number or JSON [e0,e1,e2]> <file.flev> [tok]
// f rises from -inf to +inf between neighbouring phases, so the bisection keeps the left end where f < 0.
// The walk's beat is sixspin_axes.mjs's (place 0); the modes are the flev file's keys; Gamma_h is the flev file's rate_6.
import { readFileSync } from 'node:fs';
const L = Number(process.argv[2]), EPS = process.argv[3].startsWith('[') ? JSON.parse(process.argv[3]) : Number(process.argv[3]), F = process.argv[4];
const EV = Array.isArray(EPS) ? EPS : [EPS, EPS, EPS];
const dv = new DataView(new ArrayBuffer(8));
const fx = (w) => { dv.setBigUint64(0, BigInt('0x' + w)); return dv.getFloat64(0); };
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const orders = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
const SUBS = orders.flatMap(([a, b, cc]) => [[a, 3], [b, 3], [cc, 6], [b, 3], [a, 3]]);
const qmul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
const rot = (a, t) => { const q = [Math.cos(t), 0, 0, 0]; q[a + 1] = Math.sin(t); return q; };
const beat = (k, ev) => { let acc = [1, 0, 0, 0]; for (const [a, s] of SUBS) acc = qmul(rot(a, k[a] * s * (1 + ev[a]) / 2), acc); return acc; };
const two = 2 * Math.PI, TH3 = L / 3;
const ratio = [], rclosed = [], rform = [], shareRatio = [], perLevel = [[], [], [], [], []];
for (const line of readFileSync(F, 'utf8').split('\n').filter(Boolean)) {
  const w = line.split(' '), key = Number(w[0]), rates = w.slice(1, 7).map(fx), Gh = rates[5];
  const n1 = Math.floor(key / (L * L)), n2 = Math.floor(key / L) % L, n3 = key % L; const kb = [two * n1 / L, two * n2 / L, two * n3 / L].map((x) => x - two);
  const ph = [];
  for (let J = 0; J < 6; J++) { const q = beat(kb.map((x) => x + two * TH3 * J / L), EV), n = Math.hypot(q[1], q[2], q[3]); ph.push(-Math.atan2(n, q[0])); }
  const mean = ph.reduce((s, x) => s + x, 0) / 6, th = ph.map((x) => x - mean);
  const varh = th.reduce((s, x) => s + x * x, 0) / 6;
  // the five roots of f(mu) = sum_J 1 / (theta_J - mu), one between each pair of neighbouring phases (h_J^2 = 1/6 cancels)
  const ts = [...th].sort((a, b) => a - b), f = (mu) => th.reduce((s, x) => s + 1 / (x - mu), 0);
  const g = [];
  for (let i = 0; i < 5; i++) { let a = ts[i], b = ts[i + 1]; const d = (b - a) * 1e-15; a += d; b -= d; for (let it = 0; it < 200; it++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; } const mu = (a + b) / 2;
    g.push(4 / (th.reduce((s, x) => s + 1 / (6 * (x - mu) ** 2), 0))); }
  const gs = [...g].sort((a, b) => a - b), lf = rates.slice(0, 5);
  ratio.push((lf.reduce((s, x) => s + x, 0) * Gh) / (4 * varh));
  rclosed.push(gs[0] / med(gs.slice(1)));
  rform.push(lf[0] / med(lf.slice(1)));
  for (let k = 0; k < 5; k++) perLevel[k].push((gs[k] / Gh) / lf[k]);
  shareRatio.push(gs[0] / gs[4]);
}
const e = (x) => x.toExponential(5);
console.log(`lf_closed L ${L} turn ${JSON.stringify(EV)} file ${F.split('/').slice(-2).join('/')}: ${ratio.length} modes`);
console.log(`  (sum of the form's light rates) x Gamma_h / (4 Var theta): median ${e(med(ratio))}, ${e(Math.min(...ratio))} to ${e(Math.max(...ratio))}`);
console.log(`  closed form's level k over the form's level k (both ascending), medians: ${perLevel.map((a) => e(med(a))).join(' ')}`);
console.log(`  r = rate_1 / median(rate_2..5): closed form median ${e(med(rclosed))} (${e(Math.min(...rclosed))} to ${e(Math.max(...rclosed))}); the form median ${e(med(rform))}`);
console.log(`  closed form's lowest over highest light level: median ${e(med(shareRatio))}`);
