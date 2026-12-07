# The L2 kernel (WebAssembly): results

2026-12-07. Read under `SPEC_L2.md`, amendment R7, amendment 1 and amendment 2. `kernel.wasm`
`1a79f3223fec90affcb58b007554afff2ab07952b20e08edd3b5f022be78b2a3`.

| gate | read | record (`l2_runs/`) |
|---|---|---|
| L2G1, every pin | PASS on the final kernel, 13,957 calls | `L2W_G1_final_kernel.txt`, `L2G1_first_assembly.txt` |
| L2G2 (a) the referee's two modes | PASS | `L2G2_ad.txt` |
| L2G2 (b) against the instrument | PASS, worst ratio to the scaled bar `0.245` | `L2G2_b.txt` |
| L2G2 (c) against the platform | PASS, worst `9.753e-15` on P at level 1 (stake `2e-11`) | `L2G2_c.txt` |
| L2G2 (d) `asin`, `atan2` | PASS, `2.2e-16`, `4.4e-16` (bar `1e-15`) | `L2G2_ad.txt` |
| L2G3, the kernel's rows, under R7 | PASS: P at levels 2, 3, 4; d6, d7, d9 at level 2 | `L2G3_kernel_read.txt` (as frozen, before R7: `L2G3_kernel_read_as_frozen.txt`) |
| L2G4 | PASS: every earlier pin byte-identical when regenerated, every earlier gate in its recorded state, no import, no `memory.grow`, 499 pages | `L2W_G4_sweep.txt`, `L2W_G4_module.txt`, `L2G4_*.log` |
| L2G5, speed | not run; by amendment 2 it is reported when run and decides nothing | |

| plant | read | record |
|---|---|---|
| LP1 to LP6, LP9 | caught by L2G1 | `plants_kernel.txt` |
| LP7, LP8 | caught by L2G2 (a) | `plants_referee.txt` (TripleRight, WgUlp) |
| LP10 | caught by L2G3 | `L2W_plant_lp10.txt` |
| LP11 | caught by L2G3 at `2e-10`; green at `2e-11`, as staked | `L2W_plant_lp11.txt`, `L2W_plant_lp11green.txt` |
| LP12 (both) | caught by L2G4 | `plants_kernel.txt` |
| LP13, the speed gate's plant | not run; decides nothing under amendment 2 | |
| LP16 | caught by L2G2 (d) and (b) | `plants_referee.txt` (AsinBad) |
| LP17 | reported, as staked (no gate expected red) | `plants_referee.txt` (S1Shift) |
| LP18 | caught by L2G3 | `L2G3_kernel_plant_lp18.txt` |

**Outcome.** Every bit gate is green and every plant other than LP13 is caught: the condition of amendment 2
section 2 (b) holds for the WebAssembly tier. The GPU lane's side is `L2GPU_NATIVE_RESULTS.md`. What the build
learned is in `L2_LESSONS.md`.
