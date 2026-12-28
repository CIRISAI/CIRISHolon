// Whether the pull of a neighbour's quiver is counted whole or by its half (briefs/SHARED.md, B5).
// usage: node s4s_runs/two_arms.mjs
// Two equal arms of one stretch each, a spring k, a pull p outward and the water's own mass m, hold W = K x y + c
// (x^2 y + x y^2) between them. Each is a state on 121 places from -1 to 1 bohr, answers the other's mean and mean
// square, and the two are solved in turns to their end: the joint answer is half of the pair's energy less a lone
// arm's. The brief's lines then stand on the lone arm alone, as the tier stands on its solves. kJ/mol an arm.
const n = 121, L = 1.0, dx = (2 * L) / (n - 1), X = Array.from({ length: n }, (_, i) => -L + (i * dx));
const k = 0.5, p = 0.012, m = 1615.0, KJ = 2625.499639479163;   // hartree and bohr
const sum = (f) => X.reduce((s, x, i) => s + f(x, i), 0.0);
// the lowest state of a potential, by steps of the inverse: its level, its mean and its mean square
function lowest(V) {
  const a = 1 / (m * dx * dx), o = -0.5 * a, low = Math.min(...V) - 1e-4;
  let u = X.map((x) => Math.exp(-14 * x * x));
  for (let turn = 0; turn < 60; turn++) {
    const c = [], r = [...u];
    for (let i = 0; i < n; i++) {
      const q = ((V[i] + a) - low) - (i ? o * c[i - 1] : 0.0);
      c[i] = o / q;
      r[i] = (r[i] - (i ? o * r[i - 1] : 0.0)) / q;
    }
    for (let i = n - 2; i >= 0; i--) r[i] -= c[i] * r[i + 1];
    const size = Math.sqrt(sum((_, i) => r[i] * r[i]));
    u = r.map((x) => x / size);
  }
  const E = sum((_, i) => u[i] * (((V[i] + a) * u[i]) + (o * ((u[i - 1] ?? 0.0) + (u[i + 1] ?? 0.0)))));
  return { E, d: sum((x, i) => x * u[i] * u[i]), q: sum((x, i) => x * x * u[i] * u[i]) };
}
const V0 = X.map((x) => (0.5 * k * x * x) - (p * x)), alone = lowest(V0);
const answer = (g, curve) => lowest(X.map((x, i) => V0[i] + (g * x) + (0.5 * curve * x * x)));
for (const [K, c] of [[-0.02, -0.02], [-0.04, -0.05], [-0.005, -0.05]]) {
  let y = alone;
  for (let turn = 0; turn < 60; turn++) y = answer((K * y.d) + (c * y.q), 2.0 * c * y.d);
  const joint = y.E - (0.5 * ((K * y.d * y.d) + (2.0 * c * y.q * y.d))) - alone.E;
  // D of an arm that stands at the lone one's mean, and B of its square about it
  const d = alone.d, Dg = (K * d) + (c * d * d), Dc = 2.0 * c * d, B = c * (alone.q - (d * d));
  const read = (b, half) => {
    const u = answer(b, 0.0), g = u.d / d, z = answer(b + (g * Dg), g * Dc);
    const one = (z.E - u.E) - (0.5 * g * ((Dg * z.d) + (0.5 * Dc * z.q)));
    return (u.E - alone.E) - (half * b * u.d) + (one / (1.0 - ((z.d / u.d) - 1.0)));
  };
  const say = (x) => (KJ * x).toFixed(4);
  console.log(`K ${K}, c ${c}: joint ${say(joint)}; the spread halved ${say(read(B, 0.5))}, whole `
    + `${say(read(B, 0.0))}, none ${say(read(0.0, 0.0))}`);
}
