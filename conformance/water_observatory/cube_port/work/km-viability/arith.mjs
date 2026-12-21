// Sense (c) arithmetic. Inputs quoted from the record (path:line given), plus water's
// literature values that the record itself quotes. Reader's arithmetic only.
const L5 = 18.630983e-10;          // m, S5a box edge (SPEC_S5.md:27 header; SCAFFOLD.md:498)
const N5 = 144;                    // molecules (SCAFFOLD.md:498)
const n_liq = 33.4e27;             // /m^3, "33.4 molecules per nm^3" (ladder.water.json:5)
const cell = 1.794161e-35, frame = 5.984677e-44; // FRAME_SUMMARY.txt:27-28
const KM = 1000;
const ln3 = Math.log(3);
const l3 = x => Math.log(x) / ln3, l10 = Math.log10;
const out = (k, v) => console.log(k.padEnd(52), typeof v === 'number' ? v.toPrecision(5) : v);

// 1. molecule counts
const Nkm3 = n_liq * KM ** 3;
out('molecules in 1 km^3 (number density)', Nkm3);
out('molecules in 1 km^3 (mass route 1e12 kg/0.018015*NA)', 1e12 / 0.018015 * 6.02214076e23);
out('FSD-W1 ~3e31 low by', Nkm3 / 3e31);
out('side of cube holding 3e31 molecules (m)', Math.cbrt(3e31 / n_liq));
const Npage = n_liq * KM * KM * 500;        // km_world.rs:47, 500 m deep
out('molecules in page body 1x1x0.5 km', Npage);
out('page body mass (kg) at 1000 kg/m^3', 1000 * KM * KM * 500);
out('1 km^3 / S5a molecules', Nkm3 / N5);

// 2. linear ratios
const r = KM / L5;
out('1 km / S5a edge', r); out('  decades', l10(r));
out('  decades past one arena (9.63)', l10(r) - 9.63);
out('  decades past dense 3D arena (6.42)', l10(r) - 6.42);
const E5 = L5 / 3;
out('S5a element edge L/3 (A)', E5 * 1e10);
out('molecules per element cell at bulk density', n_liq * E5 ** 3);
out('S5a elements in 1 km^3', KM ** 3 / E5 ** 3);
out('S5a elements in page body', KM * KM * 500 / E5 ** 3);
out('1 km / element edge, decades', l10(KM / E5));

// 3. 1 km x 1 km face tiled by S5a footprints
out('S5a footprints on 1 km x 1 km', r * r);
out('  molecules at 144 each', r * r * N5);
out('S5a film, equivalent liquid thickness (nm)', N5 / (n_liq * L5 * L5) * 1e9);

// 4. cost of 1 s of 1 km^3 at S5a's cost
const dt = 2.5e-15, cost = 0.5e-3; // SCAFFOLD.md:498, :508
const steps = 1 / dt;
out('steps per simulated second', steps);
out('wall s for 1 km^3, 1 s, linear in N', Nkm3 / N5 * steps * cost);
out('  in years', Nkm3 / N5 * steps * cost / 3.15576e7);

// 5. boxes for eta(k->0): 8,000 to 67,000 waters (SEAM_NS0_REVIEW.md:84-85)
for (const N of [8000, 35000, 67000]) {
  const Lb = Math.cbrt(N / n_liq);
  out(`box of ${N}: edge nm, kmin nm^-1, x144`, `${(Lb*1e9).toFixed(3)}  ${(2*Math.PI/Lb*1e-9).toFixed(4)}  ${(N/N5).toFixed(1)}`);
}

// 6. wave numbers
const k1 = 2 * Math.PI / (L5 * 1e10);
out('S5a k1 (1/A)', k1);
out('1 km wave k (1/A)', 2 * Math.PI / (KM * 1e10));
out('k1 / k(1 km)', k1 / (2 * Math.PI / (KM * 1e10)));
out('record reads k=0.27, 0.40 1/A in nm^-1', '2.7, 4.0 (crossover Q = 1-4 nm^-1)');

// 7. viscosity ratios
out('water 1.002e-3 / model 4.4e-4', 1.002e-3 / 4.4e-4);
out('water 0.89e-3 (25 C) / model 4.4e-4', 0.89e-3 / 4.4e-4);
out('model nu = eta/rho (m^2/s)', 4.4e-4 / 1e3);

// 8. a 1 km flow (regime: U named by this reader)
const nu = 1.003e-6; // kinetic/REPORT.md:109
for (const U of [0.01, 1]) {
  const Re = U * KM / nu, lk = KM * Re ** -0.75;
  out(`U=${U} m/s: Re, Kolmogorov m, in S5a edges`, `${Re.toPrecision(3)}  ${lk.toPrecision(3)}  ${(lk / L5).toPrecision(3)}`);
}
out('viscous time L^2/nu (s)', KM * KM / nu);
out('  in years', KM * KM / nu / 3.15576e7);
out('shallow-water wave speed sqrt(g*500) m/s', Math.sqrt(9.81 * 500));
out('sound crossing 1 km at 1482 m/s (s)', KM / 1482);
out('hydrostatic pressure at 500 m (Pa)', 1000 * 9.81 * 500);

// 9. walk units
out('1 km in cells', KM / cell); out('  log3', l3(KM / cell));
out('S5a edge in cells', L5 / cell); out('  log3', l3(L5 / cell));
out('1 km over S5a edge, log3', l3(r));
out('2.5 fs in frames', dt / frame); out('  log3', l3(dt / frame));
out('1 s in frames, log3', l3(1 / frame));
out('frame of the 1 km paper tier (s) = 3^j frames', (KM / cell) * frame);
out('S5a steps per simulated second in frames per step', dt / frame);

// 10. the fluid element's measured scale: 8 cells across the 432-water box, L = 44.39 bohr
//     (RESPONSE1_PREREG.md:27; RESPONSE1_RESULTS.md:12; TIERS.md:75 "one molecular diameter")
const bohr = 0.529177210903e-10;
const Lfe = 44.39 * bohr, cfe = Lfe / 8;
out('432-water box edge (A)', Lfe * 1e10);
out('fluid element cell = L/8 (A)', cfe * 1e10);
out('1 km / fluid-element cell', KM / cfe); out('  decades', l10(KM / cfe)); out('  paper tiers (log3)', l3(KM / cfe));
out('1 km / S5a element edge, paper tiers (log3)', l3(KM / E5));
out('432-water box k_min (1/A)', 2 * Math.PI / (Lfe * 1e10));
out('432 waters at 33.4/nm^3 -> edge (nm)', Math.cbrt(432 / n_liq) * 1e9);
