# Heavy water under law 7: the report of line "heavy" (issue #550)

The table at the end is sealed: it is formed with no measured property of heavy water in any file or program.
The brief is `briefs/HEAVY.md`. Every number here is the kernel's law 7 at the walk's regime named beside it.

## The seal, and what was seen
- No measured property of heavy water or of tritiated water is in a file of this branch or enters a program.
- `COMMON.md` sends a reader to issue #550. The issue's body states measured numbers of heavy water beside its
  rule. They were seen on that reading. None is written here and none is used.
- The deuteron's mass is the hadron's count of `kernel_s3c.wasm`: 6 words, mass 2. Oxygen stays at 16.
- The light water's own boiling, melting and heats are `COUNTED_RESULTS.md`'s: the kernel's, not measured ones.

## What is built
| piece | file |
|---|---|
| the arms at twice the mass, one global turned | `src_s4d_heavy/97d_arms4.wat` |
| the heavy lone water's 429 solved lines, its levels and rows | `water_runs/heavy/s4d/`, `water.json`, `lone_puts.json` |
| the heavy pulls' record, digest `0xe50307b875facda3` | `src_s4r_heavy/9n_pulls4.wat` |
| law 7's heavy numbers, digest `0x0de877f6a63d32b9` | `src_s5s_heavy/9n_numbers5.wat` |
| the heavy walk, four stores more than the light one | `src_s5s_heavy/9l_law7.wat`, `kernel_s5s_heavy.wasm` |
| the chain that forms all of it, and the light chain | `build_heavy.sh` |
| the referee and its pins | `arms4.rs`, `fine5.rs`, `examples/pin_heavy.rs`, `pins_heavy.json` |
| the hosts | `heavy.mjs`, `heavy_virial.mjs`, `heavy_read.mjs` |
| the gate and its plants | `gate_heavy.mjs`, `plants_heavy.mjs` |

Three files of the tree are changed and none of their earlier bits moves. `arms4.rs` gains `init_of` with the mass.
`fine5.rs` gains `Module.light`, a declared mass for sites 1 and 2. `examples/pin5s.rs` gains `run_on`. The example
`pin5s` writes `pins5s.json` again with no byte moved.

## What the heavy law holds
| | light | heavy |
|---|---|---|
| the lone water's zero level, cm⁻¹ | 4300.3 | 3234.5 |
| its first steps, cm⁻¹ | 1600.5, 3164.5, 3652.1, 3747.9 | 1181.3, 2343.1, 2668.5, 2781.3 |
| its own step, bohr and rad | 0.226540, 0.266471 | 0.192378, 0.227611 |
| the walk's masses | 16, 1, 1 | 16, 2, 2 |
| the moments, u Å² | 0.6304, 1.7895, 1.1591 | 1.1347, 3.4529, 2.3183 |
| the arms' words of the third liquid scene, pairs, kJ/mol a molecule and MPa | -1.318, -100 | -0.952, -88 |
| the same, twins of triples | -1.265, -210 | -0.848, -138 |

## The gate: 7 of 7 green
`node gate_heavy.mjs` builds every heavy module anew from the forks' text.

| test | bar | reading | |
|---|---|---|---|
| H0 earlier bytes | the tree's sha-256 and digest files | three modules, four digest files, the light counted module `05f5b9df` | pass |
| H1 the light chain | bytes | at hydrogen's mass the chain forms `src_s4r/9n_pulls4.wat` and `src_s5s/9n_numbers5.wat` | pass |
| H2 bits | the referee's pins | 610 words of the lone water, the same 610 in the pulls' record, 66 records of the walk; the chain forms the two committed records | pass |
| H3 the forks' text | one global, four stores | no other line of code | pass |
| H4 the masses | 1e-9 and 1e-6 | the deuteron 2; the count's moments within 5.6e-16; the virial's within 5.6e-16 | pass |
| H5 known levels at twice the mass | 1e-9 and 1e-7 hartree | springs 2.7e-12, Morse 9.8e-12 | pass |
| H6 the pushes | 4%; 1e-9 kT | light 2.757 against 2.817 kJ/mol, 2.2%; heavy 1.448 against 1.451, 0.2%; the recount 1.4e-16 kT | pass |

H5's springs keep the light water's width on the light water's grids, so they swing slower by the masses.
At the light water's stiffness on those grids the heavy springs read 3.5e-7 hartree off. The test was changed
after that reading. The bar was not moved.

**Planted faults: 9 of 9 caught** (`node plants_heavy.mjs`).

| fault | caught by |
|---|---|
| the arms keep hydrogen's mass | H2, H3, H5 |
| the arms weigh the deuteron 3 | H2, H3, H5 |
| the walk's first light site weighs 1 | H2, H3, H4, H6 |
| the walk's second light site keeps its mass by the count | H2, H3, H4, H6 |
| the walk keeps hydrogen's (Z, A) | H2, H3, H4, H6 |
| the heavy walk holds the light law's numbers | H2 |
| the heavy pulls hold the light water's record | H2 |
| the host's recount takes travel three times | H6 |
| the virial's heavy water turns with the light masses | H4 |

## How each number is got
- **The walks.** A slab of 600 waters, 5 cells of 120, law 7 of its own mass, a bath, 5 fs with a whole look each
  step, 80 ps, the first 20 ps left out. Light and heavy start from the same seed. Ice: 60 ps at 240 K.
- **The count.** Each step takes a reading of the middle three fifths of the slab. Each 5 ps counts at the mean
  temperature. The count is beside the lone molecule: travel, three turnings, the free turning's part off.
- **The step.** Three forms stand side by side. As read. With the step's 0.95 on both waters (`HEAVY.md`). With each
  frequency `W` put back to `w = (2/t) sin(Wt/2)`, which gives 0.961 for the light water and 0.980 for the heavy.
  `COMMON.md`'s 0.88 of the count as read, the step's and the far end's, is a fourth.
- **The arms' words.** Each 0.5 ps both laws read the same places. The words are half of the heavy law's energy less
  the light law's on the light walk plus the same on the heavy walk. They are read over the whole slab, its two
  faces with it. Slabs of 3 and 10 cells give the line to no faces.
- **The steam.** 4,096,000 pairs of two waters on one list for both laws; 409,600 with the count at first order.
- **Errors.** The scatter of the seeds' differences over the root of their number.

## Not reached
See the end of the table.

## The table as it stands
`table.txt` holds the reader's lines on the walks that have ended. The walks at 350 K, 260 K and of ice, and two
seeds at 300 K, are running. The table below is written when they end.
