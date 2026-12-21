# S5a results: rigid TIP3P water and its fluid element in the kernel, first run

Stake: `engine/SCAFFOLD.md` §15.4 and `SPEC_S5.md` (`a148983e`), with Amendment 1 (`65e35171`), Amendment 2 (written before the first S5 run, 2026-12-21) and Amendment 3 (the research lead's ruling on the plant lists, `a7492a91`). The kernel is `engine/kernel/kernel_s5.wasm`, built from `src_s5/` by `build_s5.sh`: 159,451 bytes, sha256 `6a762bbefb63f5c56c3377c223f5cdf96b540b06dc3626e901abb4ff6163b375`, 0 imports (`s5_runs/build_s5.log`). Referee `holon-kernel-ref` (`src/water5.rs`, `tests/kernel5_ref.rs`, `examples/pin5.rs`); gates `gate5.mjs` and `gate5_m9.sh`; plants `plants5.mjs` (`7cb27251`). None of the S5a kernel, referee or gate files is committed. Every number below is from the logs in `engine/kernel/s5_runs/`, run on 2026-12-21 at git HEAD `baa0639e` of branch `worktree-water-cube-relational-kernel`.

## The finding

Branch (b) fires, and (d)'s condition holds as well; no pin is written and S5a is not certified. M0 (a) is green under release (146 lines regenerated, 0 differ from `data/water_slab.txt`) and M0 (c) is red under debug only: the debug build's `powi` gives `x6` `0x3f9577699dd496bd` and `x12` `0x3f3cccf07412f38e` against CONST5's `…be` and `…390`, and the debug lockstep first differs at quench step 18. M0 (e) is red under both profiles because the record's own code pushes the walls: `WaterMd` is past a wall at 8,044 of 23,503 force passes under release and at 8,673 under debug, so the stake's premise "wall energy 0.0 at every force pass" (`SCAFFOLD.md:514`) is false.

What already stands, read without pins: the kernel regenerates the banked slab file to the digit from the declared start, 19,000 steps with no libm and no import (M3: 146 of 146 lines, `T 301.4336 K`), and the fence's across-the-face counts and ledger rows are the stake's hand count exactly (M6).

The independent check's verdict is **FAILS**, for two contract faults (M0 (e)'s premise, and M4's momentum bar without the walls' impulse) and five fixes owed (below).

## Branches, in the order of `SCAFFOLD.md:566-573`

| branch | condition | read |
|---|---|---|
| (a) | M0 (a) red | not met: M0 (a) green under release, 146 lines, 0 differ |
| (b) | M0 (a) green, M0 (c) red under one profile only | **met, fires** (first match): M0 (c) green under release at every step, red under debug |
| (c) | M0 (a) green, M0 (c) red under both profiles | not met |
| (d) | M0 (b), (d), (e) or (f) red | **met**: M0 (e) red under both profiles. Not the first match; its amendment and re-bank are owed before any pin all the same |
| (e) | M0 green, M1 red | not reached: M0 is red |
| (f) | M0 and M1 green, one of M2 to M11 red | not reached |
| (g) | all green | not reached |

The release profile wrote the record: rustc 1.95.0 `59807616e`, x86-64 Linux, glibc 2.39. CONST5 already holds release's bits, so branch (b)'s amendment changes no byte of CONST5. No `pins5.json` and no `pins5.sha256` were written: both amendments come before any pin.

## Gates

### M0 the record (referee, read first)

`cargo test --release -p holon-kernel-ref --test kernel5_ref` on a private target directory (`s5_runs/m0_kernel5_ref_release_pt.log`): 10 passed, 1 failed (`m0_e`), exit 101, 150 s wall. `cargo test -p holon-kernel-ref --test kernel5_ref` (`s5_runs/m0_kernel5_ref_debug_pt.log`): 8 passed, 2 failed (`m0_c`, `m0_e`), 1 ignored (`m0_a`, read under release only per Amendment 2 item 3), exit 101, 453 s wall.

- **(a), release: green.** 146 lines regenerated, 0 differ from `data/water_slab.txt`.
- **(b): green under both profiles.** `cargo test -p holon-render --test tip3p`: release 2 passed, 0 failed, exit 0, 10 s (`s5_runs/m0b_tip3p_release_pt.log`); debug 2 passed, 0 failed, exit 0, 18 s (`s5_runs/m0b_tip3p_debug_pt.log`). The shared-target runs give the same (`m0b_tip3p_release.log`, `m0b_tip3p_debug.log`).
- **(c), release: green.** Quench 19,000 steps, NVE 2,500 and bath 2,000: `Mirror` equals `WaterMd` by bits in `r`, `v`, `epot`, `ekin` after every step, `f` compared through the next kick; probe equal; `r` and `v` equal after the swap; the lockstep runs took 33.4 s. This profile's `sinh` `0x3fe94e3447de6488`, `cosh` `0x3fe39627438cdd40`, `x6` `0x3f9577699dd496be`, `x12` `0x3f3cccf07412f390` equal CONST5's, and each is the correctly rounded value, 0.218, 0.003, 0.265 and 0.040 ulp from a midpoint. The `powi` chain gives `x6` `…bd` and `x12` `…38e`. Native speed on the quench: `Mirror` 0.681 ms/step, `WaterMd` 0.567 ms/step.
- **(c), debug: red.** This profile's `x6` `0x3f9577699dd496bd` and `x12` `0x3f3cccf07412f38e` differ from CONST5's by 1 and 2 ulp; `sinh` and `cosh` are equal. `Mirror` on CONST5 against debug `WaterMd`: quench first differs at step 18 (`epot` `0x405bf89fbd5b0316` against `0x405bf89fbd5b030e`), 18,297 of 19,000 steps differ; NVE first at step 140 (`r[327][0]` `0x3fa05ea2d0437a51` against `0x3fa05ea2d0437a53`), 2,361 of 2,500; bath first at step 18, 1,923 of 2,000. `Mirror` on debug's own `x6` and `x12` equals debug `WaterMd` at every step of all three runs. Debug `WaterMd`'s record differs from the file at 145 lines (`T 288.1 K`); `Mirror` on CONST5 regenerates 146 of 146.
- **(d): green under both profiles.** SCENE0 against `WaterMd::lattice` and SCENE1 against `from_text` are equal in `r`, `v` and `epot`. `f` is not compared: the `site_forces` accessor of Amendment 2 item 4 does not exist and `tip3p.rs` is unchanged since `d57e4bc1`.
- **(e): red under both profiles.** The neighbour list is complete: 0 pairs missing from `pair_list()` in 23,503 `WaterMd` passes, and `Mirror`'s shadow list is equal at every pass. The walls are not idle. Release: `WaterMd` is past a wall at 8,044 passes. Quench 7,328 of 19,001 (5,417 below the floor, 1,911 above the ceiling; deepest 0.721407 Å; largest wall energy of a pass 10.58911 kJ/mol), the first the pass after step 347, molecule 114's centre of mass at z −10.816224 Å against the floor at −10.815491 Å. NVE 351 of 2,501 (deepest 0.945609 Å, largest 18.13253 kJ/mol), the first after step 838, molecule 68 at z 12.003782 Å against the ceiling at 12.0 Å. Bath 365 of 2,001 (deepest 0.620525 Å), the first after step 1,050, molecule 8 at z 12.013603 Å. `Mirror` pushes at the same 8,044 passes. Debug: 8,673 (quench 7,795, NVE 636, bath 242). On `Mirror`'s other scripts no wall pushes: `rows5` 0 of 65, `framed5` 0 of 258, `fence5` 0 of 57.
- **(f): green under both profiles.** 2,165 printed values, 0 decimal ties on `Mirror`'s record and on `WaterMd`'s.
- NVE momentum, release (amu Å/ps): `WaterMd`'s end less start is x −9.486754e-9, y 1.506706e-10, z −1.815566e3; the walls' impulse (`ACCEL·dt·`the summed push of the 2,500 kicked passes) is −1.815566e3, and z less the impulse is 1.187e-8. Debug: z −1.727146e3, z less the impulse 4.557e-9.
- The referee's region row (M9's): 53 regions of S0 to S5 and `SCR5`, pairwise disjoint, the last ending at `0x1E8F890`. The table regenerates equal: SCENE0, SCENE1, CONST5; fnv0 `0x12273c013bac4157`, fnv1 `0x339195416623ebe1`.

The two release runs on the shared target directory did not compile (`error[E0432]: unresolved import holon_closure::cell_length`, `holon_closure::sincos`; `s5_runs/m0_kernel5_ref_release.log`, `m0_kernel5_ref_release_2.log`); the private-target run above is the reading. The shared-target debug run gives the same 8 passed, 2 failed, 1 ignored (`s5_runs/m0_kernel5_ref_debug.log`).

### The kernel gates (`gate5.mjs`, `s5_runs/gate5_run1.log`; `pins5.json` absent; Node 22; exit 1, 34 s wall; 3 of 8)

| gate | result | numbers |
|---|---|---|
| M1 bits | FAIL: `pins5.json` absent | not read. `quench5`, `slab5(0)`, `slab5(1)`, `framed5`, `fence5` and `wall5` run without a trap; `wall5b` and `rows5` need `pins5.json`'s table bytes and were not run |
| M2 the DECLARED inputs | FAIL: `pins5.json` absent (CONST5's four f64, fnv0, fnv1, the table's FNV and M2's three refused tables not read) | every pin-free read green. SCENE1's header and 144 of 144 rows equal the record's parse. `m_init` gives `[[0,1],[0,2],[1,2],[1,2],[1,2],[1,2]]`, the contract's. CONST5 `sinh` `0x3fe94e3447de6488`, `cosh` `0x3fe39627438cdd40`, `x6` `0x3f9577699dd496be`, `x12` `0x3f3cccf07412f390`. SCENE0 hashes to `0x12273c013bac4157` and SCENE1 to `0x339195416623ebe1`, the fnv0 and fnv1 CONST5 carries. CONST5's FNV `0x8bf730ad76996a09` |
| M3 the record regenerated | **PASS** | 146 of 146 lines equal `data/water_slab.txt`; 19,000 steps (`m_run` called 6, 5 and 8 times, 1,000 steps each); `T 301.4336 K` |
| M4 conservation | FAIL: the momentum bar, and `ledger_count ≤ 2·E` not read | `slab5(0)`, 2,500 NVE steps: wander 42.48236 kJ/mol against `0.05·ke` 56.90399; drift −0.9013529 against `0.003·ke` 3.414240; largest O-H deviation 2.811085e-13 Å (edge 1e-6). `m_mom_peak` 1.815566e3 against `m_mom_bound` 2.316137e-5 amu Å/ps: the walls' impulse (M0 (e)). `slab5(1)`, 2,000 bath steps: mean T 299.7370 K; first O-O peak 2.825 Å; hydrogen bonds donated 1.339864. `framed5`: `work` equals the ledger's left-to-right sum at 32 of 32 frames; largest `|(elf − work) − l0|` 22.83943 kJ/mol at frame 12 against its bound 35.39796 (`W_u` 35.39796, `ke_u` 1,092.602, `Σ|q|` 6,704.441); framed wander 59.87409; `ledger_count` 76; transitions 282. `gate5.mjs:595` fails the `2·E` clause unconditionally, because `E` needs the pinned transition counter per step and `pins5.json` carries it per 8-step frame (12 of 16 framed frames changed it) |
| M6 closure, the fence, the across-the-face rule | **PASS** | `fence5`: `q1` −1.1417063050265, `−U` −2.4455984369995, `q2` 1.1417063050265, `+U′` 2.4170721277440. `|q1 + q2|` 5.573320e-14 against the closure bound 1.468481e-11 (`Σ m|v|₁` 82.33265, `x_max` 12.550933). Init refusals 1,2,2,2,2,2,2,2,2; refusals 8,8,16,16,24,24; fine 8,24,32,32,40,48; skip 0,0,0,8,8,8; transitions 0,0,0,2,4,4; across 0,1,1,1,1,1; live 0,1,1,1,1,1. Ledger rows (t, tier, dir, price): (32,5,1,2), (33,5,3,1), (40,5,2,2), (41,5,3,1). `m_frame` returns 8,7,7,1,7,7. The gate does not read `−U` and `+U′` (fix 5 below) |
| M7 one holon per composite | **PASS** | 38 `m_frame` calls read (`framed5` 32, `fence5` 6); at most 576 mark records |
| M9 regime, in-module half | FAIL: `pins5.json` absent (the region list of S0 to S5 not read) | imports 0; memory 489 pages at all 15 reads (before and after every script); 19 of 19 bases by name equal SPEC_S5 §2 (`SCR5` `0x1E8F800`); `wasm-tools` 1.264.0 validate exits 0. The referee's region row (M0) is disjoint and inside `0x1E90000` |
| M9 regime, joined-kernel half | **PASS** | `s5_runs/gate5_m9.log`, exit 0, 33 s wall: fork base `65e35171` held (15 of 15 files equal, `00_memory.wat`'s first 3,766 bytes equal, the sixteen build to `63b2e2fd…aaae`); on `kernel_s5.wasm`, each in its own process: S0 `gate.mjs` 9/9, S2 `gate2.mjs` 8/8, S1 `gate3.mjs` 9/9, S3 `gate3n.mjs` 7/7, S4 `gate4.mjs` 8/8; `plants.sh` 10 of 10 red as named, `plants2.mjs` 9/9, `plants3.mjs` 11/11, `plants3n.mjs` 8/8, `plants4.mjs` 15/15. 10 of 10 runs exit 0 |
| M11 the table kinds | FAIL: `pins5.json` absent (`wall5b` and `rows5` not run; nothing against `Mirror` by bits) | `wall5` (K 40, bath off): `epot0` 6.369507529843 (`0x40197a602e9133f8`), bit-equal from the kernel's centres of mass (z 12.465563, −11.134437) and 0.0 relative from the declared positions; floor −10.815491, ceiling 12; z velocity after 8 steps −2.037400 and 1.395776, the signs staked. `Mirror`'s `wall5b` (K 30): `epot0` 4.777130647382, z velocity after 8 steps −1.533657, 1.050673 (release log) |

### M10 cost, reported

`s5_runs/gate5_run1.log`, Node 22, `nice -n 19`, this machine:

- Bytes: 159,451, of which 54,198 are added over the fork base's 105,253: S5 data segments 38,749, S5 code bodies 10,992, the rest 4,457. The stake estimated 150,000 to 154,000 bytes (tables 34,672, code 13,000 to 16,000).
- Speed, scene 1: 1,641.1 µs per step unframed, 1,333.7 framed (`framed5`'s two halves, 128 steps each, closes and marks included); `slab5(0)`'s `m_advance` 1,659.5 µs per step. The stake estimated 0.5 ms per step from S4's 58 ns pair evaluation.
- Wall time: `quench5` 25,550 ms against the stake's estimate of about 10 s and its scratch JavaScript upper anchor of 24.0 s; `framed5` 388 ms.
- Native, release (`m0_kernel5_ref_release_pt.log`): `Mirror` 0.681 ms per quench step, `WaterMd` 0.567. The joined S4 gate's `acuity4` run on `kernel_s5.wasm`: 348 ms (`gate5_m9.log`).

## Plants

`plants5.mjs` ran once (`s5_runs/plants5_run1.log`, exit 1, 1,234 s wall) before the research lead's ruling, on `SCAFFOLD.md` §15.4's lists as staked, with `pins5.json` absent and the control red on M1, M2, M4, M9 and M11. It reads 1 of 35 caught (`one_math_import`, M9 only); 30 of 35 change a gate line or read line of the control, and 4 leave every line equal to the control's. This is not a verdict: plant verdicts are read with `pins5.json` and the control green (Amendment 3). `plants5.mjs` was then committed on Amendment 3's lists (`7cb27251`) and has not been run on them.

What the run shows against Amendment 3's lists, with the pin-caused reds (M1, M2, M9, M11 on the control) set aside:

- Five plants turn a gate red outside their Amendment 3 list, and no pin removes those reds: `:529` (`$m_round` as `f64.trunc`) M7 (`framed5` traps: "float unrepresentable in integer range"); `:530` (SHAKE stop `1e-9`) M4 (`slab5(0)` wander 51.70854 against `0.05·ke` 51.00721); `:531` (second correction over `MASS[a]`) M6 (`fence5` live 0) and M7 (trap); `:536` (wall spring reversed) M3 (1 of 146 lines, `T NaN K`) and M4 (NaN); `:538` (H charge from the O row) M7 (trap).
- Plants `:553` (Out pair not in `pe_out`) and `:554` (`pe_in`, `pe_out` swapped) name M6 first and leave it PASS: under `:553` `−U` reads 0.0000000000000; under `:554` `−U` reads +2.4455984369995 and `+U′` −2.4170721277440. M4 convicts both (`:553`: 4.043407e2 against 4.589199e1 at frame 20).
- Plant `:558` (a ledger row every step) reaches `ledger_count` 166 against `2·E` = 76 (scratch comparison, `s5_runs/plants5_framed5_cmp.log`: 38 refresh rows and 38 dir-3 rows at 38 distinct steps on the control, 128 dir-3 rows under the plant), but M4's `2·E` clause is not read (fix 4).
- `s5_runs/plants5_framed5_cmp.log`: `framed5` under the `SIGMA`, `EPSILON`, `T0` and `K_WALL` literal plants equals the control's in all 32 frames; under `GMIN5 = 1` 17 of 32 frames are equal.

## The independent check: FAILS

1. **Contract fault.** M0 (e) is red under both profiles because the record's own code pushes the walls (the counts above). The check's own script on the kernel's runs, using no referee code, gives the same 7,328, 351 and 365. The record did not change (`tip3p.rs` unchanged since `d57e4bc1`; M0 (a) reprints it). What fails is the stake's premise, "wall energy 0.0 at every force pass" (`SCAFFOLD.md:514`) and "the slab never presses a wall" (`SPEC_S5.md:267`). Branch (d): the stake is amended and re-banked before any pin.
2. **Contract fault.** M4's momentum bar leaves out the walls' impulse. `mom_bound5` (`SCAFFOLD.md:508`) sums rounding terms only; `slab5(0)`'s `m_mom_peak` is 1.815566e3 against 2.316137e-5 amu Å/ps on the kernel and on `Mirror`. With the impulse subtracted the residuals (z 1.187e-8 release, 4.557e-9 debug; x −9.49e-9, y 1.51e-10) are inside the bound. Subtracting the impulse is the research lead's ruling to make.
3. Branch (b) fires first; the numbers are those of M0 (c) above. The amendments for (b) and (d) are owed before any pin. With no `pins5.json`, M1, M2, M9 and M11 have no pinned half read, the plants' control is red, and no plant verdict is read.
4. **Fix.** M4's `ledger_count ≤ 2·E` is never read (`gate5.mjs:595`). From the kernel's own ledger: 76 rows; 38 dir-3 rows at 38 distinct steps; 38 refresh rows (dir 1: 17, dir 2: 11, dir 4: 10), each one step before its dir-3 row; so `E` = 38 and `2·E` = 76 = `ledger_count`. Fix: `pin5.rs` pins `E`, an amendment to SPEC_S5 §9 adds that pin, and `gate5.mjs` reads it.
5. **Fix.** M6 does not read the dir-3 quantities `−U` and `+U′` its stake row names (`SCAFFOLD.md:519`); `gate5.mjs:612-619` checks only (t, tier, dir, price), `q1 < 0` and `|q1 + q2|`. Fix: M6 reads them, against the pinned ledger by bits or against the stake's −2.4456 and +2.4171 at their printed precision. Naming M4 first for `:553` and `:554` instead is a ruling.
6. **Fix, owed to the research lead under Amendment 3's own principle.** The five plants that turn a gate red outside their lists (above).
7. **Fix.** Amendment 2 item 4 is not done: the `site_forces` accessor does not exist, `tip3p.rs` is unchanged, and M0 (d) compares `r`, `v` and `epot` without `f`.

## Fixes made during the run

None. No kernel, referee or gate line was changed after the gates ran. Branches (e) and (f), which record a fix as an amendment after the run, were not reached; each fix above is owed as an amendment committed alone before the rerun, saying what was already seen.

## Next

1. Branch (b)'s amendment: the release profile (rustc 1.95.0 `59807616e`, x86-64 Linux, glibc 2.39) wrote the record; CONST5 keeps its bits; the amendment states how M0 (c) is read under debug.
2. Branch (d)'s amendment and re-bank: M0 (e)'s wall clause and `SPEC_S5.md:267` restated on the record's measured pushes; the research lead's ruling on M4's momentum bar (check item 2).
3. Fixes 4, 5 and 7 as amendments; the research lead's ruling on fix 6's five lists; `SCAFFOLD.md` §15.4's table carrying Amendment 3's lists (owed by Amendment 3); S5's pages 486 to 488 written into `LANDING_INVENTORY.md`'s page map (Amendment 2 item 1).
4. Then `pins5.json` written by `pin5.rs --release`, M0 to M11 rerun, and `plants5.mjs` run on its lists with the control green. Only branch (g) certifies S5a and names its binary.
5. S5b (§15.5): the element law's horizon (M5b, `framed5` to 32, 64 and 128 frames), the allocator (M8), scene 4 with wall and bath under a frame (M12), the molecule-type column (M13). It is staked-run only after S5a's branch (g).
6. The viscosity read on S5's recorded walks: S5A-SHEAR-1 (`conformance/water_observatory/S5A_SHEAR1_STAKE.md`, draft 1, `d7727bf5`, not frozen, not reviewed), TIP3P's shear rent at `k1` = 0.337244 Å⁻¹ and `2k1`. It runs on the binary S5a certifies at branch (g), which this run does not produce. It names no campaign; campaign 27 holds the water observatory's readouts.
7. The long-wave value `η(k → 0)`: campaign 27's, on 8,000 to 67,000 waters (`conformance/water_observatory/SEAM_NS0_REVIEW.md:84-85`) on the observatory's carrier. S5a's 144 molecules do not reach it.
