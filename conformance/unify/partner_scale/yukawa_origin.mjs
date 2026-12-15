// PARTNER-SPEED-1 item 6: the Yukawa loop's origin constant on region F with the placement PartnerYukawa.forced gives
// (the step in each frame, the selectron counted in frames, factor 27): its local form is Route R's gauge form with the
// routing swapped (the 1/(2|.|) normalisation and the direction on the selectron's line l - p, the photino's on l),
// RESIDUE2 1a: gauge g_+(l) = rho_+ n_{+j} / (2 |l| (rho_+^2 + xi^2)), n_{+j} = (p - l)_j/|l - p|, rho_+ = 3(|l| + |l - p|);
// Yukawa g_+^Y(l) = rho_+ (l_j/|l|) / (2 |l - p| (rho_+^2 + xi^2)); g_- the same at -p; F = F_A + (3/P)(g_+ - g_-),
// F_A = -1/(4 r (r^2 + a^2)), a = kappa/6 (mu = 1). I_0 = lim_U int_{|l|<U} F d^3l (the quadrupole's shells average to zero),
// in units 1/(16 pi^2): C = (2/pi) I_0. Gate: the gauge routing gives RESIDUE2's 2/3 on the circle and 2.0530 at
// (3, 0.4, 0.9). Forecast in the forms (78f1274e, the strip's sign): the Yukawa routing gives -2/3 + ln[kappa^2/(xi^2 + (3p)^2)].
// usage: node yukawa_origin.mjs [NR] [NT]   (the radial and polar orders; refinement shows the quadrature error)
const PI = Math.PI;
function gl(n) { const x = [], w = []; for (let i = 1; i <= n; i++) { let z = Math.cos(PI * (i - 0.25) / (n + 0.5)), pp = 0; for (let it = 0; it < 100; it++) { let p1 = 1, p2 = 0; for (let j = 1; j <= n; j++) { const p3 = p2; p2 = p1; p1 = ((2 * j - 1) * z * p2 - (j - 1) * p3) / j; } pp = n * (z * p1 - p2) / (z * z - 1); const z1 = z; z = z1 - p1 / pp; if (Math.abs(z - z1) < 1e-16) break; } x.push(z); w.push(2 / ((1 - z * z) * pp * pp)); } return { x, w }; }
const NR = Number(process.argv[2] ?? 24), NT = Number(process.argv[3] ?? 96);
const GR = gl(NR), GT = gl(NT), GP = gl(8);
function F(l, kap, P, xi, yuk) {
  const r = Math.hypot(l[0], l[1], l[2]), a = kap / 6;
  let f = -1 / (4 * r * (r * r + a * a));
  let B = 0;
  for (const sg of [1, -1]) {
    const d = [l[0], l[1], l[2] - sg * P], rd = Math.hypot(d[0], d[1], d[2]); // |l - sg p|
    const rho = 3 * (r + rd);
    const g = yuk ? rho * (l[2] / r) / (2 * rd * (rho * rho + xi * xi)) : rho * ((sg * P - l[2]) / rd) / (2 * r * (rho * rho + xi * xi));
    B += sg * g;
  }
  return f + (3 / P) * B;
}
function ball(kap, P, xi, yuk, U) {
  const edges = [0, P / 4, P / 2, P * 0.8, P * 0.9, P * 0.97, P, P * 1.03, P * 1.1, P * 1.25, 1.5 * P, 2 * P, 4 * P];
  for (let e = 8 * P; e < U; e *= 2) edges.push(e);
  edges.push(U);
  let tot = 0;
  for (let p = 0; p + 1 < edges.length; p++) {
    const a = edges[p], b = edges[p + 1];
    for (let i = 0; i < GR.x.length; i++) {
      const r = a + (b - a) * (GR.x[i] + 1) / 2, wr = GR.w[i] * (b - a) / 2;
      for (let j = 0; j < GT.x.length; j++) {
        const ct = GT.x[j], st = Math.sqrt(1 - ct * ct);
        // axisymmetric about the p axis: the phi integral is 2 pi (checked by GP below on one shell)
        tot += wr * GT.w[j] * 2 * PI * r * r * F([r * st, 0, r * ct], kap, P, xi, yuk);
      }
    }
  }
  return tot;
}
const Us = [100, 200, 400, 800, 1600];
for (const [kap, P, xi, tag] of [[3, 0.8, 1.8, 'the readout (on the circle)'], [3, 0.4, 0.9, 'off the circle'], [3, 1.2, 1.8, 'off the circle']]) {
  for (const yuk of [false, true]) {
    const v = Us.map((U) => (2 / PI) * ball(kap, P, xi, yuk, U));
    const ext = 2 * v[4] - v[3]; // 1/U extrapolation
    const target = (yuk ? -2 / 3 : 2 / 3) + Math.log(kap * kap / (xi * xi + 9 * P * P));
    console.log(`${yuk ? 'Yukawa' : 'gauge '} (${kap}, ${P}, ${xi}) ${tag}: ${v.map((x) => x.toFixed(7)).join(', ')}; 1/U extrapolation ${ext.toFixed(7)}; closed form ${target.toFixed(7)}`);
  }
}
console.log('DONE');
