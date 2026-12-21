import fs from 'node:fs';
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const reps = [
  ["; `E(H2O) ≈ −75` Ha; 441 determinants a point", "; 441 determinants a point"],
  ["; `β = 0.02`; control ceiling 0.05.", "; `β = 0.02`."],
  ["W3, mW: FREEZE-1, N = 1,000, 5 fs, CUDA; quench 300 K → 205 K, `f_ice 0.455 → 0.830`;", "W3, mW: FREEZE-1 (N = 1,000, CUDA) quenched 300 K → 205 K, `f_ice 0.455 → 0.830`;"],
  [" Reader: `holon-lens/examples/rung2.rs --response`.", ""],
  ["`ciris-sim-core/src/material.rs` (solid damping, friction).", "`ciris-sim-core/src/material.rs` (solid damping, friction); `docs/workbench/app.js:2254-2262` shows the lattice live and \"reads no viscosity\"."],
  ["- `docs/workbench/app.js:2254-2262`: \"a browser stepping one lattice reads no viscosity\".\n", ""],
  ["1,454,433 checks green; 53 sectors", "53 sectors"],
  ["the frozen instrument failed G0 at `L = 64` (mean free path ten links against a 28-link wavelength); Amendment 1 moved to `L = 256`.", "at `L = 64` the instrument failed its own gate (mean free path ten links, wavelength 28); Amendment 1 moved to `L = 256`."],
  [" Next carrier named: rest particles (FHP-II/III), two arms a particle.", ""],
  ["- **New kernels:** a recursive grep of `engine/kernel` for `water|h2o|tip3p|viscos` matches only `SPEC_S5.md`, `kbench/KBENCH_NOTES.md` and frozen copies of `holon-closure`. No kernel source carries water.", "- **New kernels:** a recursive grep of `engine/kernel` for `water|h2o|tip3p|viscos` matches only `SPEC_S5.md`, a bench note and frozen copies of `holon-closure`: no kernel source carries water."],
  ["observed atoms' rms deviation `0.0176` bohr, 76.4 % of pairs skipped, `work.acuity = +8.048e-3 Ha` ledgered. S4 holds it to the bit.", "observed atoms deviate `0.0176` bohr rms, 76.4 % of pairs skipped, `work.acuity = +8.048e-3 Ha` ledgered; S4 holds it to the bit."],
  ["Both transport instruments on the record (`rung2 --response`, `shear_viscosity`)", "Both transport instruments on the record (`holon-lens/examples/rung2.rs --response`, `shear_viscosity`)"],
  ["- Paper-side hooks, my inference and not a record's claim: Theorem 2.19 (Relational closure, `one_walk.tex:582`; exact lumpability and Zwanzig–Mori credited at 595) and Theorem 4.5 (a local conservation law with a current on the links, 1081–1108).", "- Paper-side hooks (my inference, not a record's claim): Theorem 2.19, Relational closure (`one_walk.tex:582`; lumpability and Zwanzig–Mori credited at 595); Theorem 4.5, a local conservation law with a current on the links (1081–1108)."],
  ["| water `E_a` of `D` | 18–20 kJ/mol | | T |\n", ""],
  ["| bonds a molecule; O–O peak | 3.5; 2.8 Å | experiment | T |\n", ""],
  ["| handoff | `+0.325 ± 0.099 kT` a water; `14.6×` | 128 waters, 293 K | M |\n", ""],
  ["| liquid structure | O–O `2.778 Å`, height `3.075`; `3.375` bonds; spanning `1.0000` | LIQUID-2 | M |", "| liquid structure | O–O `2.778 Å` (experiment 2.8), height `3.075`; `3.375` bonds (experiment 3.5); spanning `1.0000` | LIQUID-2 | M; T |"],
  ["| model `D`, `E_a` | `6.5 × 10⁻¹⁰ m²/s`; `19.0` kJ/mol | rigid, 128, 312–317 K | M |", "| model `D`, `E_a` | `6.5 × 10⁻¹⁰ m²/s`; `19.0` kJ/mol (water 18–20) | rigid, 128, 312–317 K | M; T |"],
  ["fenced, not measured.\"; not claimed: \"One reading.\"", "fenced, not measured.\""],
  ["- Lattice: semi-detailed balance and the `g(ρ)` defect (LG); rest particles and two arms (FLUID-1);", "- Lattice: semi-detailed balance and the `g(ρ)` defect (LG); rest particles (FHP-II/III) and two arms a particle (FLUID-1);"],
  ["`conformance/replace1/TIER_TREND0_PREREG_DRAFT.md`: present, not read by this reader.", "`conformance/replace1/TIER_TREND0_PREREG_DRAFT.md`: present, unread here."],
];
let miss = 0;
for (const [a, b] of reps) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.log('MISS/AMBIG', n, JSON.stringify(a.slice(0, 60))); miss++; continue; }
  s = s.replace(a, () => b);
}
fs.writeFileSync(f, s);
console.log('replacements', reps.length - miss, 'of', reps.length);
