# S5r results: the law between coarse elements, and the hand-over's place in the step

Stake: `engine/SCAFFOLD.md` §15.6; contract `SPEC_S5.md` Amendment 18 as Amendments 19 and 20 settle it. The kernel is `engine/kernel/kernel_s5.wasm`, built from `src_s5/` by `build_s5.sh`: 170,118 bytes, sha256 `b1769a4f61f446a0f601a9f836adb4b018b910bbcd2cbf3b99a7988315a84da9`, 0 imports. S5b's module, `a7b1e9759a976bc53f062fe637ea6790d7474e3e8ca31614bbbddeed1e2d45ca` (168,912 bytes), is that file at commit `6aabaedf`; S5a's shipped module is `certified/a6a863fe….wasm`. Referee: `holon-kernel-ref` (`src/water5.rs`, `src/water5r.rs`, `examples/pin5r.rs`, `tests/kernel5r_ref.rs`). Pins: `pins5r.json`, in `pins5.sha256`; its shape is `PINS5R_SHAPE.md`. Logs: `s5r_runs/`.

## The finding

**The framed liquid runs its 512 frames under both forms of the rule, and the frame returns what it borrowed.** The rule: a pair is skipped only while its two molecules move as one object, and the hand-over stands between the drift and the force pass. `rescue5` runs it on the banked slab at two positions of the frame, under rule 1 (each element is an object) and rule 2 (the coarse set is one object). All four runs return from 512 frames, 4,096 steps, 10.24 ps. S5a's law on the same scripts halts in frames 59 and 56 (the plant that stores rule 0, below). With the frame opened at the end and nothing coarse, `|m_work|` reads 3.070e-12 to 1.319e-11 kJ/mol against the derived bound `B` of 2.020e-6 to 6.270e-6. Every pair that left the force pass returned (1,277, 763, 5,030 and 7,772 pairs), and the sum of `|u_in − u_out|` over them is 7.319e-11 to 2.110e-10 kJ/mol. The true energy (every pair evaluated, the walls, the banked velocities put back) changes over the 512 frames by −2.971 and +2.188 kJ/mol under rule 1 and by −11.843 and −7.720 under rule 2; the unframed run's own energy changes by −10.573 over the same steps. In S5a's order the same quantity rose by 198 to 712 kJ/mol (scratch, `s5b_runs/rescue_scratch/`).

**The kernel equals the referee by bits** after 3,350 calls: both fences, the two unframed runs and the four framed runs, after every frame, every single step and the last step. Six gates are green on two runs with every gate line and read line equal; 12 of 12 plants are caught. S5a's eight gates and S5b's six read green on this module with their pins unmoved, and 36 of 36 and 12 of 12 of their plants are caught on the new source.

**The four runs** (`rescue5(k, p)`: rule `k`; position 1 is the box on the slab's axis, position 2 the box at a quarter and three quarters of the side; half-width a quarter of the side):

| reading | (1, 1) | (1, 2) | (2, 1) | (2, 2) |
|---|---|---|---|---|
| molecules wholly inside at the start, `\|S\|` | 18 | 20 | 18 | 20 |
| ratio at 16 frames | 0.4499 | 0.4718 | 0.5208 | 0.4550 |
| at 32 | 0.6528 | 0.7864 | 0.7359 | 0.7802 |
| at 64 | 0.8443 | 1.0211 | 0.8001 | 1.0125 |
| at 128 | 0.8835 | 0.9478 | 0.9019 | 1.0181 |
| at 256 | 0.8564 | 0.7972 | 0.9231 | 0.8477 |
| at 512 | 1.0160 | 0.9486 | 1.1183 | 0.9840 |
| first frame at 1.0 | 391 | 56 | 401 | 63 |
| the floor's first frame at 1.0 | 487 | 416 | 487 | 416 |
| skipped share of pair passes | 0.0517 | 0.0417 | 0.2389 | 0.3867 |
| transitions | 818 | 844 | 410 | 653 |
| `m_wander` (kJ/mol; the unframed run's 51.386375) | 34.544539 | 33.174772 | 38.348718 | 41.745778 |
| true energy change at 512 frames (kJ/mol) | −2.971034 | +2.188183 | −11.842621 | −7.719756 |
| its least and most over the frames | −20.656743, +5.831419 | −19.038312, +14.251835 | −24.039371, +1.043451 | −25.613551, +4.672663 |
| after the frame is opened | −6.398567 | +3.988982 | −8.654387 | −5.222216 |
| `\|m_work\|` with everything refined (kJ/mol) | 3.070e-12 | 7.276e-12 | 7.503e-12 | 1.319e-11 |
| `B` (kJ/mol) | 2.308e-6 | 2.020e-6 | 4.068e-6 | 6.270e-6 |
| pairs returned, of those that left | 1,277 of 1,277 | 763 of 763 | 5,030 of 5,030 | 7,772 of 7,772 |
| sum of `\|u_in − u_out\|` (kJ/mol) | 8.013e-11 | 7.319e-11 | 1.667e-10 | 2.110e-10 |
| its largest term | 2.384e-12 | 2.760e-12 | 3.052e-12 | 2.224e-12 |
| largest energy of a returned pair (kJ/mol) | 10.854 | 10.499 | 7.653 | 10.499 |
| smallest O-O: coarse and coarse of different elements (Å) | 2.470 | 2.456 | 2.532 | 2.498 |
| coarse and fine | 2.430 | 2.429 | 2.461 | 2.455 |
| fine and fine | 2.425 | 2.447 | 2.407 | 2.438 |
| fine molecules' temperature, frames 17 to 512 (K) | 291.18 | 291.22 | 291.20 | 278.90 |
| temperature of the true kinetic energy (K) | 305.89 | 300.14 | 296.72 | 297.42 |
| molecules wholly inside the box, mean | 12.3 | 16.7 | 14.4 | 16.9 |
| coarse molecules before the 64 single steps | 88 | 76 | 82 | 91 |

The ratio is M5's: the rms distance of the molecules of `S` from where the unframed run has them, over the unframed run's own rms displacement. The floor is the same ratio for two unframed runs whose starts differ by `1e-10` Å in one coordinate: it reads 0.0000 through frame 64 and 0.2304 and 0.3651 at frame 128. The unframed run's temperature over frames 17 to 512 is 294.39 K, and the floor run's 295.06 K (`s5r_runs/pin5r.log`).

**The fence, by hand and by the kernel.** `fence5r(k)` gives the same rows under both rules: `q1 = −1.1721287511333` and `−U = −2.4162626807303` at `t = 33`, `q2 = +1.1721287511333` and `+U′ = +2.4162626807304` at `t = 41`; refusals 8, 8, 16, 16, 24, 24; fine 48 and skip 8; `|m_work|` 5.329e-14 against `B` 3.298e-11 kJ/mol. The stake counted these before the run.

**Rule 0 is S5a's law, and its heat is the hand-over's place in the step** (§15.6, decided item 1). S5a hands over before the kick, and that kick uses forces in which the pairs about to open were skipped. Two readings of it on this module: the plant that puts the hand-over back before the kick under rules 1 and 2 reads the fence's rows at `t` 32, 33, 40, 41 and `|m_work|` 2.853e-2 kJ/mol from the one pair (S5a's pinned fence holds `−U = −2.4456`, `+U′ = +2.4171`); the plant that stores rule 0 halts in frames 59 and 56 at the two positions. The order alone does not rescue S5a's skip: with the hand-over moved and elements each on their own velocity, the runs halt in frames 94 and 25 (two plants, one law).

**The branch is (f).** Every gate is green under both rules. The law between coarse elements is one object, one motion, with the hand-over between the drift and the force pass; the readings are banked for both forms; the level-2 stake is written on rule 2, the form in which the pairs between closed composites cost nothing, and rule 1 stays as its control.

## Branches, in the order of `SCAFFOLD.md` §15.6

| branch | condition | read |
|---|---|---|
| (a) | R0 red | not met: R0's four tests pass |
| (b) | R0 green and R1, R2 or R9 red | **fired at the first kernel run** on R9, a fault of the gate file's own check and no fault of the kernel (Amendment 20); green on two runs since. No S5a or S5b pin moved |
| (c) | R3 or R4 red on `fence5r` under a rule | not met |
| (d) | the fence green and R3, R4 or R5 red in the liquid under both rules | not met |
| (e) | the liquid green under one rule and red under the other | not met |
| (f) | every gate green under both rules | **met** |

## Gates

### The referee

`cargo test --release -p holon-kernel-ref --test kernel5r_ref -- --nocapture --test-threads=1` (`s5r_runs/r0_kernel5r_ref_release.log`): 4 passed, 0 failed.

- R0 (a): `pins5.json`, `pins5b.json`, `pins5b_h.json` and the two generated tables, written again by the changed referee, are byte-unchanged (794,567 bytes).
- R0 (b): under rule 1 and under rule 2 a frame with `half = +∞` gives the unframed run's `R5` and `V5` by bits over 64 steps, with no molecule coarse and no ledger row.
- R0 (c): in both fences and all four `rescue5`, item 6's counts are zero: no returned pair past its own bar, none with another minimum image than it left with, none with `δ > 2^-31`, no pair entered with no record and no record held at the close, no coarse molecule off its element's one velocity at a force pass. `pins5r.json` holds this `Mirror`'s runs.
- R0 (d): `m_set_rule` under a frame returns −1 and changes nothing; `m_init` and `m_boot` leave rule 0.

S5a's and S5b's referee tests on the changed referee: 11 passed and 6 passed, 0 failed (`m0_kernel5_ref_release.log`, `m0_kernel5b_ref_release.log`).

### The kernel gates (`gate5r.mjs`; `s5r_runs/gate5r_run2.log` and `gate5r_run3.log`, exit 0, 6 of 6 each)

| gate | result | numbers |
|---|---|---|
| R1 bits | **PASS** | the kernel equals `Mirror`'s pins after 3,350 calls: `fence5r(1)` and `fence5r(2)` (9 calls each, the ledger, F5, `m_rule`, `m_work`), `free5` and `floor5` (512 frames each), the four `rescue5` (512 frames, 64 single steps and the last step each: the state digest, the drained rows, `m_work`, `m_wander`, the counters, the marks, `fu`, `uu`, the ratio, and `ratio0` formed from the kernel's own `free5` and `floor5`). The `m_set_rule` refused under a frame leaves header bytes 640 to 936 as they were |
| R2 nothing moved | **PASS** | `gate5b.mjs` 6 of 6 and `gate5.mjs` 8 of 8 on this module inside every `gate5r.mjs` run, against `pins5.sha256`'s unmoved pins. `plants5.mjs` 36 of 36 and `plants5b.mjs` 12 of 12 on the new source (`plants5_run1.log`, `plants5b_run1.log`). S5a's joined-kernel half of M9 (`gate5_m9.sh`, `gate5_m9.log`): the fork base held, 10 of 10 gate and plant runs exit 0 |
| R3 one object, one motion | **PASS** | one `V5` by bits over the sites of every coarse element at 274 readings, 5,432 elements in all (after each of `fence5r`'s 9 calls and after each single step). Over 256 single steps, 191,385 site coordinates of objects coarse before the step are displaced as the object's first site within the bar, the largest at 0.491 of it. Two molecules are coarse after `fence5r`'s call 7 under each rule; the four windows start with 21, 21, 22 and 22 coarse elements (88, 76, 82 and 91 molecules) |
| R4 the frame returns what it borrowed | **PASS** | the fence's counts and rows above under both rules, `\|m_work\|` 5.329e-14 against `B` 3.298e-11. `rescue5`: `m_work` equals the left-to-right sum of every drained row's quantity by bits in all four; `ledger_count` 24, 0, 24 and 62 over the 64 single steps, equal to `2·E` in each; after the frame is opened and one step taken no molecule is coarse and `\|m_work\|` is 3.070e-12, 7.276e-12, 7.503e-12 and 1.319e-11 against `B` 2.308e-6, 2.020e-6, 4.068e-6 and 6.270e-6 kJ/mol. A pair was skipped for at most 4,136 steps |
| R5 the read | **PASS** | each of the four `rescue5` returns from 512 `m_frame(1)`; the readings are the table under the finding |
| R9 regime | **PASS** | imports 0; memory 489 pages at all 16 reads; 21 of 21 bases by name equal the contract's and no global names another address in S5's pages; `wasm-tools validate` passes with relaxed SIMD, bulk memory, threads and reference types off; 55 regions pairwise disjoint, the list S5b pinned, to which S5r adds none; `rule5` is header bytes 928 to 936, below `CELLS` at 4096 |

The gate takes `B` and the referee's readings of R5 (the true energy, the oxygen distances, the temperatures, the returned pairs' terms) from `pins5r.json`: the referee forms them in the run that wrote the pins.

### The first run, and what it took to read it

1. Amendment 19 (`7026300b`), before any kernel gate run. The stake's plant table named lists short of every gate a fault turns red, named R3 first for a plant whose runs halt before R3's window, and gave R9 no plant. The amendment says how R3 reads a run that halts and gives twelve lists with their derivations.
2. The first run (`s5r_runs/gate5r_run1_red.log`): R1 to R5 PASS and R9 FAIL, "rule5 at 928 to 936 is outside HEAD0 [0, 928)". The gate file asked that the header's new bytes lie inside the pinned list's `HEAD0`, which ends at 928, S5b's pin. The stake's R9 does not ask that. Amendment 20 (`6e2a38c1`) reads the bytes against the first region above `HEAD0`. The read lines of that run were not read.
3. Runs 2 and 3 are green, 6 of 6, and equal line for line outside R10's timings.

### R10 cost, reported

- **Bytes.** 170,118: 1,206 over S5b's 168,912 and 6,309 over S5a's 163,809 (S5 code bodies 18,881 against S5b's 17,955; S5 data segments 39,430, unchanged). The stake estimated 1,500 to 3,000.
- **Against S5a's shipped module, unframed**, the two alternating in one process (16 batches of 200 steps of `m_advance` each after 400 steps, scene 1; the two state digests equal). This module's median batch over S5a's: 0.985, 0.984, 0.985 in the three gate runs (least batch 480.2 to 486.2 µs a step against 487.3 to 493.5).
- **Against `WaterMd`**, each alone in its process (`node step_time5.mjs`, then at once `cargo run --release -p holon-kernel-ref --example step_time5`; eight rounds, `s5r_runs/r10_step_time5.log`). The least batch, µs a step: the kernel 486.6, 489.7, 485.0, 484.9, 475.3, 482.5, 504.4, 484.2; `WaterMd` 549.7, 550.1, 557.4, 549.6, 546.8, 556.3, 551.3, 546.0. The kernel is ahead in 8 of 8 by the least batch, 1.09 to 1.15 times, and in 8 of 8 by the median batch, 1.09 to 1.14 times. S5a's module alone in its process reads a least batch of 477.7 to 496.9 in the same rounds.
- **A framed step**, the first position, frames 17 to 48 (32 frames of 8 steps, a frame a batch; three gate runs). Least batch, µs a step: rule 0 434.5 to 436.2 at a skipped share of 0.267; rule 1 479.4 to 481.3 at 0.054; rule 2 425.1 to 431.6 at 0.247. Under rule 2 a framed step is 0.87 to 0.89 of the same run's unframed step.
- **The machine** was quieter than in S5b's rounds: S5a's shipped module read 680 to 743 µs there and 478 to 497 here.

## Plants

`plants5r.mjs` (`s5r_runs/plants5r_run1.log`, exit 0): **12 of 12 caught**; each turns its first-named gate red and no gate outside its list (Amendment 19 item 2); 12 of 12 change a gate line or read line of the control.

| plant | list | red | first reading that moves |
|---|---|---|---|
| the hand-over put back before the kick | R4; R1, R5 | R1, R4 | the fence's rows at `t` 32, 33, 40, 41; `\|m_work\|` 2.853e-2 kJ/mol over `B` 3.298e-11; no run halts |
| the hand-over's kinetic change not carried into `kb` | R1 | R1 | `rescue5.frames.wander[3]`; `m_wander` reads 70.07 and 118.06 where the pins hold 34.54 to 41.75 |
| the refresh row stamped before the counter | R4; R1 | R1, R4 | the fence's rows at `t` 32, 33, 40, 41 |
| the refine's `v + RELV` dropped | R4; R1, R5 | R1, R4 | the fence ends with `\|m_work\|` 1.172 kJ/mol, `q1` unreturned; `rescue5(1, 1)` 896.2 and `rescue5(1, 2)` 1,101 kJ/mol |
| rule 1's pair test without the element | R4; R1, R5 | R1, R4, R5 | `rescue5(1, 1)` traps in frame 94 and `rescue5(1, 2)` in frame 25 |
| rule 1's coarse sites through SHAKE and the rewrite | R3; R1, R4, R5 | R1, R3 | after `fence5r(1)`'s call 7 site 1 holds `0x3d95e00000000000` where its element's first site holds `0xbd79000000000000`; a single step's displacements apart by 2.665e-15 against a bar of 2.488e-15 |
| rule 2's elements each on its own velocity | R4; R1, R3, R5 | R1, R4, R5 | `rescue5(2, 1)` traps in frame 94 and `rescue5(2, 2)` in frame 25 |
| rule 2's `dv` from the first coarse molecule's force | R1; R4, R5 | R1 | `rescue5(2, 1).frames.state[3]`; `m_wander` 3,271.6 kJ/mol at the first position |
| rule 2's `V` the plain mean | R1 | R1 | `rescue5(2, 1).frames.state[4]` |
| `m_set_rule(2)` stores 1 | R1; R3 | R1, R3 | `fence5r(2).recs[3].rule` reads 1; a molecule moves 4.156e-3 Å apart from its object's first site in a step, against a bar of 3.268e-15 |
| `m_set_rule` stores 0 | R5; R1, R4, R3 | R1, R3, R4, R5 | the four runs trap in frames 59, 56, 59 and 56; the fence's rows at `t` 32, 33, 40, 41 |
| one math import (Amendment 19) | R9 | R9 | the module does not instantiate on an empty import object; every other gate is not run |

`plants5.mjs` on S5r's source: **36 of 36 caught**. `plants5b.mjs`: **12 of 12 caught**. Every edit of both files matches the new source exactly once, unchanged.

## Amendments made in this run, each committed alone before the run it governs

- Amendment 18 (`e6ab5ebf`, with `SCAFFOLD.md` §15.6), before any S5r line of the referee, the pins or the kernel: the stake's contract.
- Amendment 19 (`7026300b`), after the referee's R0 and its pins and before any kernel gate run: the plants' lists, R3 on a run that halts, R9's plant.
- Amendment 20 (`6e2a38c1`), after the first kernel run: R9's own reading of the header.

## What the session added, for the research lead's eye

The stake itself is the session's, written on the research lead's word of 2026-12-22, "go autonomous from here", and reviewed once by the session. Beyond it:

- Amendment 19: the lists, the twelfth plant, and the reading of R3 on a run that halts.
- Amendment 20: R9's reading of the header's new bytes.
- In the gate: R1 also reads that the refused `m_set_rule` leaves the header as it was; R3 reads rule 2's object by the script's `k`, so a module that stores another rule is red on R3; `ratio0` is formed from the kernel's own two unframed runs.
- In the referee: `pin5r` prints the unframed runs' temperature over frames 17 to 512 (not pinned).
- In the tree: the committed `kernel_s5.wasm` is S5r's module, and `pins5.sha256` and `ci-gates.sh` hold it with `pins5r.json`. Whether S5r ships is the research lead's ruling. `tools/regen_platform_files.sh` runs `pin5r` and `gate5r.mjs`. The register holds S5r as the statement `kernel.water_rule` and its stake, scored at branch (f), as `kernel.stake_s5r` (`standard/registry/`); the stake and Amendments 18 to 20 are frozen files in `stakes/`, each its freeze commit's text (`stakes/check.sh`).

## Limits named

- **The frame does not move in any script.** A frame that moves, or grows over molecules that were never fine, is not read.
- **`B` is far above the reading.** `|m_work|` is 3e-12 to 1e-11 kJ/mol and `B` 2e-6 to 6e-6: the bound's largest term is the returned pairs' translation term (`b_ret`, 1.754e-6 to 5.726e-6), which grows with the steps a pair was skipped (up to 4,136). The stake's estimate before the run was "of order 1e-3" for the liquid and "of order 1e-10" for the fence (3.298e-11).
- **Under rule 2 `ekin` counts each coarse element on its own velocity** (the stake's arithmetic), so `m_temp` reads that sum.
- **The kernel traps where a cell conversion leaves its domain**, as S5b names it. No S5r script under rule 1 or 2 reaches it; rule 0 on `rescue5`'s script does, in frames 59 and 56.
- **The referee's readings in the gate's R5 lines are the pins'.** Under a plant those lines still quote the unplanted referee.

## Not claimed

As the stake. That the fine region of a framed run samples the unframed liquid: its temperature reads 278.90 to 291.22 K against the unframed run's 294.39 K, with no derived bar, and whether the hand-over selects is campaign 151's locality test. Any horizon beyond 512 frames. That a rigid object is the right coarse state of a liquid at any size. A frame that moves, more than 144 molecules, or a composite carried without its members. That the staked ratio is a measure of the framed run's health.

## Owed

1. The research lead's ruling on whether S5r ships, beside the ruling S5b still waits on.
2. The level-2 stake on rule 2 (branch (f)), with rule 1 its control.
3. `SCAFFOLD.md` §15.6 stands as staked; Amendments 19 and 20 govern its plant table and R9's header reading. Carrying them into §15.6's text is the research lead's word.
4. A second reader for the stake: its one review was the session's own.

## Replay

From `engine/`, with `wasm-tools` and Node on the path:

```
cargo run --release -p holon-kernel-ref --example pin5r
cargo run --release -p holon-kernel-ref --example pin5r -- --print
cargo test --release -p holon-kernel-ref --test kernel5r_ref -- --nocapture --test-threads=1
cd kernel
sha256sum -c pins5.sha256
bash build_s5.sh
node gate5r.mjs
node plants5r.mjs
node plants5.mjs
node plants5b.mjs
bash gate5_m9.sh
node step_time5.mjs && cargo run --release -p holon-kernel-ref --example step_time5
```

`plants5.mjs`, `plants5b.mjs`, `plants5r.mjs`, `gate5_m9.sh` and `build_s5.sh` share one build directory and are run one at a time.
