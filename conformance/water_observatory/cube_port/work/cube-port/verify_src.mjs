// scratch: the design's source table, checked the way W-13 will check it (read-only on the worktree).
import { readFileSync } from 'node:fs';
const W = process.argv[2];
const rows = [
  ['conformance/mesh/FLUID0_PREREG.md', ['ν = 1.00e-2 cm²/s', 'η = 1.00', 'ρ = 0.998', 'D = 2.3e-5 cm²/s', 'Sc_water ≈ 430', '293 K', 'Kestin, Sokolov and Wakeham 1978', 'Krynicki, Green and Sawyer 1978; Mills 1973']],
  ['conformance/water_observatory/RESPONSE1_PREREG.md', ['1,497']],
  ['engine/crates/holon-chem/tests/water.rs', ['104.5 degrees and 0.957 angstrom']],
  ['standard/registry/ladder.water.json', ['3.1 Å']],
  ['conformance/omega/FRAME_SUMMARY.txt', ['cell_own = 1.794161e-35 m', 'frame_own = 5.984677e-44 s']],
  ['conformance/water_observatory/RESPONSE1_RESULTS.md', ['4.4 × 10⁻⁴', '0.27 Å⁻¹', '[3.9, 5.0]', '432-molecule']],
  ['docs/holon-draw/draw.js', ['INSTANCE_BYTES = 52', 'ANGLE_instanced_arrays']],
  ['CAMPAIGNS.md', ['- **148.', '- **27.', '- **131.', '- **44.']],
  ['engine/kernel/src_relational_simd/00_memory_simd.wat', ['0.19245008972987526']],
];
let bad = 0;
for (const [f, finds] of rows) { const t = readFileSync(W + '/' + f, 'utf8'); for (const s of finds) { const i = t.indexOf(s); if (i < 0) bad++; console.log(i < 0 ? 'MISSING' : 'found  ', f + ':' + (i < 0 ? '-' : t.slice(0, i).split('\n').length), JSON.stringify(s)); } }
console.log('missing', bad);
const cell = 1.794161e-35, frame = 5.984677e-44;
console.log('bond 0.957 A in cells', (0.957e-10 / cell).toExponential(4), 'log3', (Math.log(0.957e-10 / cell) / Math.log(3)).toFixed(3));
console.log('5844 marks bytes', 5844 * 52, ' 444 marks bytes', 444 * 52, ' frame of 5 hops ms', (5 * 0.211).toFixed(3), ' 60 hops ms', (60 * 0.211).toFixed(2), ' side 54 hop ms', (27 * 0.211).toFixed(2), ' 4 n u (n = 45)', (180 * 2 ** -53).toExponential(2));
