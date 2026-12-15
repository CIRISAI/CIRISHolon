// PARTNER-SPEED-1 item 5: the continuum cone's origin constants (forms: PARTNER_SPEED1_DERIVATIONS.md item 5, ef6ba3b1).
// Ball integrals (2 pi)^-3 int_{|u|<U} Phi d^3u in spherical coordinates with the polar axis along the field's q, radial
// panels broken at |u| = 1 (where u +- e meets the axis's singular points), Gauss-Legendre in r, cos(theta) and phi.
// Gate: HAND-6's word forms give C_O = Z_E - Z_B -> -1/(40 pi^2) = -0.0025330296 (the survey: -0.00253250, -0.00253290,
// -0.00253300, -0.00253302 at U = 20, 40, 80, 160). Plant: the word's magnetic subtraction (1 - u_a^2)/|u| dropped.
// Read: C_O^sel = Z_E^sel - Z_B^sel and C_long^sel at U = 20, 40, 80, 160, extrapolated in U^-2.
// usage: node origin_constants.mjs
const PI = Math.PI;
function gl(n) { // Gauss-Legendre nodes and weights on [-1, 1] by Newton
  const x = [], w = [];
  for (let i = 1; i <= n; i++) {
    let z = Math.cos(PI * (i - 0.25) / (n + 0.5)), pp = 0;
    for (let it = 0; it < 100; it++) {
      let p1 = 1, p2 = 0;
      for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; }
      pp = n * (z * p1 - p2) / (z * z - 1);
      const z1 = z; z = z1 - p1 / pp; if (Math.abs(z - z1) < 1e-16) break;
    }
    x.push(z); w.push(2 / ((1 - z * z) * pp * pp));
  }
  return { x, w };
}
const GR = gl(32), GT = gl(64), GP = gl(48);
const norm = (v) => Math.hypot(v[0], v[1], v[2]);
// the forms; u in a frame whose z axis is the field's q direction; the polarisation a is x where it is transverse
const word = {
  E: (u) => { let s = 0; const nu = norm(u); for (const sg of [1, -1]) { const w = [u[0], u[1], u[2] + sg], nw = norm(w); const c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (nu * nw); s += (1 - c) / (2 * (nu + nw)); } return s; },
  B: (u, plant) => { let s = 0; const nu = norm(u); for (const sg of [1, -1]) { const w = [u[0], u[1], u[2] + sg], nw = norm(w); const ua = u[0] / nu, wa = w[0] / nw, c = (u[0] * w[0] + u[1] * w[1] + u[2] * w[2]) / (nu * nw); s += ((1 - 2 * ua * wa + c) / 2) / (nu + nw); } return -(s - (plant ? 0 : (1 - (u[0] / nu) ** 2) / nu)); },
};
const sel = {
  E: (u) => { const nu = norm(u); let s = 1 / nu; for (const sg of [1, -1]) { const nw = norm([u[0], u[1], u[2] + sg]); s -= 1 / (nu + nw); } return s; },
  B: (u) => { const nu = norm(u); let s = (u[0] / nu) ** 2 / nu; for (const sg of [1, -1]) { const nw = norm([u[0], u[1], u[2] + sg]); s -= u[0] * u[0] / (nu * nw * (nu + nw)); } return s; },
  L: (u) => { const nu = norm(u); let s = (u[2] / nu) ** 2 / nu; for (const sg of [1, -1]) { const nw = norm([u[0], u[1], u[2] + sg]); s -= (u[2] + sg / 2) ** 2 / (nu * nw * (nu + nw)); } return s; },
};
function ball(f, U) {
  const edges = [0, 0.5, 0.9, 1, 1.1, 1.5, 2, 3, 4];
  for (let e = 8; e <= U; e *= 2) edges.push(e);
  if (edges[edges.length - 1] < U) edges.push(U);
  let tot = 0;
  for (let p = 0; p + 1 < edges.length && edges[p] < U; p++) {
    const a = edges[p], b = Math.min(edges[p + 1], U);
    for (let i = 0; i < GR.x.length; i++) {
      const r = a + (b - a) * (GR.x[i] + 1) / 2, wr = GR.w[i] * (b - a) / 2;
      for (let j = 0; j < GT.x.length; j++) {
        const ct = GT.x[j], st = Math.sqrt(1 - ct * ct);
        for (let k = 0; k < GP.x.length; k++) {
          const ph = PI * (GP.x[k] + 1), wp = GP.w[k] * PI;
          tot += wr * GT.w[j] * wp * r * r * f([r * st * Math.cos(ph), r * st * Math.sin(ph), r * ct]);
        }
      }
    }
  }
  return tot / (8 * PI * PI * PI);
}
const Us = [20, 40, 80, 160];
const rich = (v) => (4 * v[3] - v[2]) / 3;
console.log('origin_constants: ball integrals (2 pi)^-3 int_{|u|<U}');
const cw = Us.map((U) => ball(word.E, U) - ball(word.B, U));
console.log(`gate, the word's C_O: ${cw.map((x) => x.toFixed(10)).join(', ')}; U^-2 extrapolation ${rich(cw).toFixed(10)} against -1/(40 pi^2) = ${(-1 / (40 * PI * PI)).toFixed(10)}`);
const cp = Us.map((U) => ball(word.E, U) - ball((u) => word.B(u, true), U));
console.log(`plant (the magnetic subtraction dropped): ${cp.map((x) => x.toExponential(5)).join(', ')}`);
const cs = Us.map((U) => ball(sel.E, U) - ball(sel.B, U));
console.log(`C_O^sel: ${cs.map((x) => x.toFixed(10)).join(', ')}; U^-2 extrapolation ${rich(cs).toFixed(10)}; times 40 pi^2: ${(rich(cs) * 40 * PI * PI).toFixed(8)}`);
const cl = Us.map((U) => ball(sel.L, U));
console.log(`C_long^sel: ${cl.map((x) => x.toFixed(10)).join(', ')}; extrapolation ${rich(cl).toFixed(10)}; times 30 pi^2: ${(rich(cl) * 30 * PI * PI).toFixed(8)}`);
const ze = Us.map((U) => ball(sel.E, U)), zw = Us.map((U) => ball(word.E, U));
console.log(`the electric logs: selectrons ${ze.map((x) => x.toFixed(8)).join(', ')}; word ${zw.map((x) => x.toFixed(8)).join(', ')}; per doubling of U the selectrons gain ${(ze[3] - ze[2]).toFixed(8)} against the word's ${(zw[3] - zw[2]).toFixed(8)} (ln 2 / (24 pi^2) = ${(Math.LN2 / (24 * PI * PI)).toFixed(8)}, ln 2 / (12 pi^2) = ${(Math.LN2 / (12 * PI * PI)).toFixed(8)})`);
console.log('DONE');
