// The tier clock on the proto kernel: tier 0 on L=18, tier 1 on L=6, tier 2 on L=2, free walk, twisted plane wave.
// Tier j takes one hop of its own beat when the fine hop count n is a multiple of 3^j (the step clock).
// Reads after every fine hop: kept fraction of the view, and the gap |reduce(tier j-1) - tier j| / |reduce(tier j-1)|.
import { load, view, reduce27, norm2, dist2, rng } from './wmlib.mjs';
const dirs = { '(0.36,0.48,0.8)': [0.36, 0.48, 0.8], '(1,0,0)': [1, 0, 0], '(1,1,1)/sqrt3': [1, 1, 1].map((v) => v / Math.sqrt(3)) };
for (const [name, n] of Object.entries(dirs)) for (const r of [0.05, 0.0125]) {
  const f0 = await load(), f1 = await load(), f2 = await load();
  const k = n.map((v) => v * r);
  const sides = [18, 6, 2], tiers = [f0, f1, f2];
  tiers.forEach((e, j) => { e.fd_init(sides[j], 1, 0, -1 / 3, 0.25); e.fd_set_twist(k[0] * 18, k[1] * 18, k[2] * 18); e.rd_phase_reset(); });
  const rnd = rng(4242), chi = Array.from({ length: 12 }, () => rnd());
  { const v = view(f0), L = 18; let s = 0;
    for (let z = 0; z < L; z++) for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
      const ph = k[0] * x + k[1] * y + k[2] * z, c = Math.cos(ph), sn = Math.sin(ph), o = 12 * (x + L * (y + L * z));
      for (let q = 0; q < 6; q++) { v[o + 2 * q] = chi[2 * q] * c - chi[2 * q + 1] * sn; v[o + 2 * q + 1] = chi[2 * q] * sn + chi[2 * q + 1] * c; }
    }
    s = Math.sqrt(norm2(v)); for (let i = 0; i < v.length; i++) v[i] /= s; }
  // seat: each tier starts as the reduce of the tier below
  view(f1).set(reduce27(view(f0), 18).a); view(f2).set(reduce27(view(f1), 6).a);
  const rows = [];
  for (let t = 1; t <= 45; t++) {
    f0.rd_hop(1); if (t % 3 === 0) f1.rd_hop(1); if (t % 9 === 0) f2.rd_hop(1);
    const v1 = reduce27(view(f0), 18).a, kept1 = norm2(v1) / norm2(view(f0));
    const g1 = Math.sqrt(dist2(v1, view(f1)) / norm2(v1));
    const v2 = reduce27(v1, 6).a, g2 = Math.sqrt(dist2(v2, view(f2)) / norm2(v2));
    rows.push([t, kept1, g1, g2, f0.rd_phase(), f1.rd_phase(), f2.rd_phase()]);
  }
  console.log(`\ndirection ${name}  r = ${r} per half-cell site  (kept fraction of the tier-1 view at t=0: ${(norm2(reduce27(view(f0), 18).a)).toFixed(6)} after 45 hops)`);
  console.log(' fine hop | tier phases 0,1,2 | kept (tier 1 view) | gap tier 1 | gap1/r | gap1/r^3 | gap tier 2 (view of the true tier-1 view) | gap2/r^3');
  for (const row of rows) if ([1, 2, 3, 6, 9, 12, 15, 18, 30, 45].includes(row[0]))
    console.log(String(row[0]).padStart(3), '|', row.slice(4).join(','), '|', row[1].toFixed(8), '|', row[2].toExponential(4), '|', (row[2] / r).toFixed(4), '|', (row[2] / r ** 3).toFixed(3), '|', row[3].toExponential(4), '|', (row[3] / r ** 3).toFixed(2));
}
