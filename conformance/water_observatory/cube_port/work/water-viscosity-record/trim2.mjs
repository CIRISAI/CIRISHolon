import fs from 'node:fs';
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const reps = [
  ["| water `η`, `ν` | `1.00` mPa·s, `1.00e-2 cm²/s` | 293 K, FLUID-0 kill | T |\n| water `η`, `ζ` | `0.89`, `≈ 2.4` mPa s | 25 °C, RESPONSE-1 | T |\n", "| water `η`, `ν`, `ζ` | `1.00` mPa·s, `1.00e-2 cm²/s` (293 K); `0.89` and `ζ ≈ 2.4` mPa s (25 °C) | FLUID-0 kill; RESPONSE-1 | T |\n"],
  [" A second seed: `923.9 fs` without the four-body term, `2599.8 fs` with it.", " A second seed holds `923.9 fs` without the four-body term."],
  ["| step 16.82 au against 1.0775; `14.6×` cheaper; ", "| `14.6×` cheaper; "],
  [" Fine-law diffusion: VOID.", ""],
  ["(g) **Not physics:** `docs/play/app.js:71-73`, `VISC = 0.10` (\"No physical content whatever\"); `ciris-sim-core/src/material.rs` (solid damping, friction); `docs/workbench/app.js:2254-2262` shows the lattice live and \"reads no viscosity\".", "(g) **Not physics:** `docs/play/app.js:71-73` (`VISC = 0.10`, \"No physical content whatever\"); `ciris-sim-core/src/material.rs` (solid damping); `docs/workbench/app.js:2254-2262` (the live lattice \"reads no viscosity\")."],
  ["- Crate `engine/crates/holon-lattice`: a Boolean lattice-gas automaton, `TIER = TierId::FLUID_ELEMENT`. Modules `state.rs` (`Model::fhp6/hpp4/fhp7`, `COLLISION_GROUP_ORDER = 4608`), `lattice.rs` (`Lattice::advance`), `chart.rs`, `isotropy.rs`, `transport.rs`, `orientation.rs`, `edge.rs`, `surface.rs`.", "- Crate `engine/crates/holon-lattice`: a Boolean lattice-gas automaton, `TIER = TierId::FLUID_ELEMENT`; `Model::fhp6/hpp4/fhp7`, `COLLISION_GROUP_ORDER = 4608`, `Lattice::advance`."],
];
let miss = 0;
for (const [a, b] of reps) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.log('MISS/AMBIG', n, JSON.stringify(a.slice(0, 60))); miss++; continue; }
  s = s.replace(a, () => b);
}
fs.writeFileSync(f, s);
console.log('replacements', reps.length - miss, 'of', reps.length);
