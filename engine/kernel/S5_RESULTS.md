# S5a results: rigid TIP3P water and its fluid element in the kernel

Stake: `engine/SCAFFOLD.md` §15.4 and `SPEC_S5.md` (`a148983e`) with Amendments 1 to 8. The kernel is `engine/kernel/kernel_s5.wasm`, built from `src_s5/` by `build_s5.sh`: 159,451 bytes, sha256 `6a762bbefb63f5c56c3377c223f5cdf96b540b06dc3626e901abb4ff6163b375`, 0 imports. Referee `holon-kernel-ref` (`src/water5.rs`, `tests/kernel5_ref.rs`, `examples/pin5.rs`); gates `gate5.mjs` and `gate5_m9.sh`; plants `plants5.mjs`; pins `pins5.json` (636,089 bytes, sha256 `b4832ddc609b9d31eee5b2c52ca83795bca7d660344876c7861cc24fe1cdb773`, `pins5.sha256`). Every number below is from the logs in `engine/kernel/s5_runs/` named `*_run2` and `*_run3`, made on 2026-12-21 and 2026-12-22 on x86-64 Linux, glibc 2.39, rustc 1.95.0 (`59807616e`), Node 22.24.0, wasm-tools 1.264.0, at commits `98c717ce` (the gates) and `c5c6eed9` (the plants). The first run (`*_run1` and the unnumbered logs, `54235f50`) read 3 of 8 gates with no pins; its record is the earlier version of this file in git history.

## The finding

**Branch (g): M0 to M4, M6, M7, M9 and M11 are all green, and 35 of 35 plants are caught.** The rigid TIP3P slab, its tables and its fluid element at the fence's scale stand in the kernel. The kernel regenerates the banked slab file from a declared start: 19,000 steps, no libm, no import, 146 of 146 lines equal to `data/water_slab.txt`, `T 301.4336 K`. It equals its referee by bits after every call of all eight scripts. The across-the-face rule is gated: the fence's counts are the stake's hand count, and its ledger rows carry `q1` −1.1417063050265, `−U` −2.4455984369995, `q2` +1.1417063050265, `+U′` +2.4170721277440, closing to 5.57e-14 kJ/mol against a bound of 1.47e-11.

The plant lists that this verdict is read on are Amendment 8's. Amendment 8 applies the research lead's ruled principle (each list gains the gates its own gate rows turn red) to ten plants; the application is the session's and is shown to the research lead.

**The kernel's step is ahead of its referee's by 1.04 to 1.16 times.** After SPEC_S5 Amendment 12 `m_advance` reads 0.506 to 0.538 ms a step on the slab (the best of twelve batches of 300 steps, four runs alternating with Amendment 11's module, which read 0.567 to 0.585 beside it; the gate's own M10 read 0.515 on one run and 0.707 on the other, a loaded machine). `WaterMd` under release, timed the same day on the same machine by M0, reads 0.557 on the quench, 0.569 on NVE and 0.586 on the bath; `Mirror` 0.674 to 0.706. The kernel's slowest reading is under the referee's fastest; the two ranges are 0.019 ms apart. The first binary read 1.19 to 1.25 ms. Every pin is unchanged. A tier ships when it beats its referee on the staked benchmark. **The research lead's ruling (2026-12-22), shown these readings and asked whether the margin ships S5a: "Yes ship it". S5a is shipped on Amendment 12's kernel.**

## Branches, in the order of `SCAFFOLD.md:566-573`

| branch | condition | read |
|---|---|---|
| (a) | M0 (a) red | not met: under release the exporter's statements reprint the record byte for byte, 21,175 bytes, 146 lines |
| (b) | M0 (a) green, M0 (c) red under one profile only | **fired at the first run**; answered by Amendment 6. The release profile wrote the record; CONST5 keeps its bits (`pin5 table` rewrites `9a_table5.wat` unchanged); under debug M0 (c) to (f) are read on the debug build's own `x6` and `x12`, and are green |
| (c) | M0 (c) red under both profiles | not met |
| (d) | M0 (b), (d), (e) or (f) red | its wall clause held at the first run; answered by Amendment 4. M0 (b), (d), (e), (f) are green under both profiles |
| (e) | M0 green, M1 red | not met: M1 green |
| (f) | M0 and M1 green, one of M2 to M11 red | not met |
| (g) | all green | **met** |

## Gates

### M0 the record (referee, read first)

`cargo test --release -p holon-kernel-ref --test kernel5_ref -- --nocapture --test-threads=1` (`s5_runs/m0_kernel5_ref_release_run2.log`): 11 passed, 0 failed, exit 0, 62 s. `cargo test -p holon-kernel-ref --test kernel5_ref -- --nocapture --test-threads=1` (`s5_runs/m0_kernel5_ref_debug_run2.log`): 10 passed, 0 failed, 1 ignored (`m0_a`, a release reading), exit 0, 474 s.

- **(a), release: green.** 21,175 bytes regenerated against the record's 21,175, equal byte for byte; 146 lines, 0 differ (Amendment 7 item 5).
- **(b): green under both profiles.** `cargo test -p holon-render --test tip3p`: release 2 passed, exit 0 (`s5_runs/m0b_tip3p_release_run2.log`); debug 2 passed, exit 0 (`s5_runs/m0b_tip3p_debug_run2.log`).
- **(c), release: green.** `Mirror` on CONST5 equals `WaterMd` by bits in `r`, `v`, `epot`, `ekin` and the force array `f` (through `WaterMd::site_forces`, `9a14394d`) after every step of the quench (19,000), the NVE run (2,500) and the bath run (2,000), through one more step on copies, and in `r` and `v` after the swap. `etest` equals the record's measure (`tests/tip3p.rs:20`) at every NVE step. This profile's `sinh` `0x3fe94e3447de6488`, `cosh` `0x3fe39627438cdd40`, `x6` `0x3f9577699dd496be`, `x12` `0x3f3cccf07412f390` are CONST5's, each the correctly rounded value (0.218, 0.003, 0.265 and 0.040 ulp from a midpoint).
- **(c), debug: green** on the debug build's own `x6` `0x3f9577699dd496bd` and `x12` `0x3f3cccf07412f38e` (the `__powidf2` chain; Amendment 6 item 2): `Mirror` equals the debug `WaterMd` by bits in `r`, `v`, `epot`, `ekin` and `f` at every step of all three runs, the probe step and the swap. Printed, gating nothing: `Mirror` on CONST5 against the debug `WaterMd` differs in `f` from the init on (`f[300][0]` `0xc03b59ec8e9f5d4a` against `0xc03b59ec8e9f5d4e` on SCENE0), at 18,956 of 19,000 quench steps, 2,490 of 2,500 NVE steps and 1,990 of 2,000 bath steps. With `f` read, the two profiles part at the first force pass; the first run, which read `r`, `v` and `epot` only, saw the difference at quench step 18.
- **`Mirror` on CONST5 regenerates the record under both profiles**: 146 of 146 lines (Amendment 6 item 4). The debug `WaterMd`'s own record differs from the file at 145 lines (`T 288.1 K`).
- **(d): green under both profiles.** SCENE0 against `WaterMd::lattice` and SCENE1 against `from_text`: `r`, `v`, `epot` and `f` equal.
- **(e): green under both profiles** (Amendment 4 item 1). The neighbour list is complete: 0 pairs missing from `pair_list()` in 23,503 `WaterMd` passes, 0 missing from `Mirror`'s shadow list, and the shadow list equal to `pair_list()` at 23,503 of 23,503 passes. Passes past a wall, release: quench 7,328 of 19,001 (5,417 below the floor, 1,911 above the ceiling; deepest 0.721407 Å), first after step 347; NVE 351 of 2,501 (deepest 0.945609 Å), first after step 838; bath 365 of 2,001 (deepest 0.620525 Å), first after step 1,050: 8,044 in all, and `Mirror` pushes at the same 8,044. Debug: 8,673 (quench 7,795, NVE 636, bath 242), `Mirror` the same. On `Mirror`'s other scripts no wall pushes: `rows5` 0 of 65, `framed5` 0 of 258, `fence5` 0 of 57; `wall5` and `wall5b` 9 of 9.
- **(f): green under both profiles.** 2,165 printed values, 0 decimal ties.
- NVE momentum, release (amu Å/ps): `WaterMd`'s end less start is x −9.486754e-9, y 1.506706e-10, z −1.815566e3; the walls' impulse is −1.815566e3; z less the impulse is 1.187e-8. Debug: z −1.727146e3, z less the impulse 4.557e-9.
- The region row (M9's): 53 regions of S0 to S5 and `SCR5`, pairwise disjoint, the last ending at `0x1E8F890`. The table regenerates equal: SCENE0, SCENE1, CONST5; fnv0 `0x12273c013bac4157`, fnv1 `0x339195416623ebe1`.
- Native speed, release: `Mirror` 0.694, 0.685, 0.711 ms a step on the quench, NVE and bath runs; `WaterMd` 0.574, 0.573, 0.593.

### The pins

`cargo run --release -p holon-kernel-ref --example pin5` (`s5_runs/pin5_run2.log`): `9a_table5.wat` unchanged (116,361 bytes, CONST5 FNV `0x8bf730ad76996a09`); `pins5.json` 636,089 bytes; the eight scripts on `Mirror` in 16.0 s; `quench5` ends at `T 301.4336 K`, state `0x83fe3948c3cbfc1b`; `framed5`'s `ledger_count` 76 and `E` 38. The second writing (`s5_runs/pin5_run3.log`) is equal byte for byte.

### The kernel gates (`gate5.mjs`, `s5_runs/gate5_run2.log`; exit 0; 8 of 8)

| gate | result | numbers |
|---|---|---|
| M1 bits | **PASS** | 8 of 8 scripts equal their pins at every call: `quench5`, `slab5(0)`, `slab5(1)`, `framed5`, `fence5`, `wall5`, `wall5b`, `rows5` |
| M2 the DECLARED inputs | **PASS** | SCENE1's header and 144 of 144 rows equal the record's parse; SCENE0's header and 144 of 144 rows equal the referee's lattice rows (Amendment 7 item 3); `m_init` gives `[[0,1],[0,2],[1,2],[1,2],[1,2],[1,2]]`; the three refused tables `[[0,1],[0,1],[0,1]]`; CONST5's four f64, fnv0, fnv1 and its FNV `0x8bf730ad76996a09` equal the pins |
| M3 the record regenerated | **PASS** | 146 of 146 lines equal `data/water_slab.txt`; 19,000 steps; `T 301.4336 K` |
| M4 conservation | **PASS** | `slab5(0)`: wander 42.48236 kJ/mol against `0.05·ke` 56.90399; drift −0.9013529 against `0.003·ke` 3.414240; largest O-H deviation 2.811085e-13 Å. Momentum change x −9.486754e-9, y 1.506706e-10, z −1.815566e3 amu Å/ps; the walls' impulse in z −1.815566e3 (the walls pressed at 350 of 2,500 kicked passes); residual x −9.486754e-9, y 1.506706e-10, z 1.187300e-8 against `m_mom_bound` 2.316137e-5 (Amendment 4 item 2, Amendment 7 item 4). `slab5(1)`: mean T 299.7370 K; first O-O peak 2.825 Å; hydrogen bonds donated 1.339864. `framed5`: `work` equals the ledger's left-to-right sum at 32 of 32 frames; largest `|(elf − work) − l0|` 22.83943 kJ/mol at frame 12 against its bound 35.39796; `ledger_count` 76 against `2·E` = 76; transitions 282; framed wander 59.87409 |
| M6 closure, the fence, the across-the-face rule | **PASS** | `fence5`: `q1` −1.1417063050265, `−U` −2.4455984369995, `q2` 1.1417063050265, `+U′` 2.4170721277440; `|q1 + q2|` 5.573320e-14 against the closure bound 1.468481e-11. Dir-3 quantities against the pinned ledger by bits: `fence5` 2 of 2, `framed5` 38 of 38 (Amendment 5 item 1, Amendment 7 item 2). Init refusals 1,2,2,2,2,2,2,2,2; refusals 8,8,16,16,24,24; fine 8,24,32,32,40,48; skip 0,0,0,8,8,8; transitions 0,0,0,2,4,4; across 0,1,1,1,1,1; live 0,1,1,1,1,1; ledger rows (t, tier, dir, price) (32,5,1,2), (33,5,3,1), (40,5,2,2), (41,5,3,1) |
| M7 one holon per composite | **PASS** | 38 `m_frame` calls read (`framed5` 32, `fence5` 6); at most 576 mark records |
| M9 regime, in-module half | **PASS** | imports 0; memory 489 pages at all 25 reads; 19 of 19 bases by name equal SPEC_S5 §2 (`SCR5` `0x1E8F800`); validate exits 0; 53 pinned regions disjoint, the last ending at `0x1E8F890` |
| M9 regime, joined-kernel half | **PASS** | `s5_runs/gate5_m9_run2.log`, exit 0: fork base `65e35171` held (15 of 15 files equal, `00_memory.wat`'s first 3,766 bytes equal, the sixteen build to `63b2e2fd…aaae`); on `kernel_s5.wasm`, each in its own process: S0 `gate.mjs` 9/9, S2 `gate2.mjs` 8/8, S1 `gate3.mjs` 9/9, S3 `gate3n.mjs` 7/7, S4 `gate4.mjs` 8/8; `plants.sh` 10 of 10, `plants2.mjs` 9/9, `plants3.mjs` 11/11, `plants3n.mjs` 8/8, `plants4.mjs` 15/15 |
| M11 the table kinds | **PASS** | `wall5` (K 40): `epot0` 6.369507529843 (`0x40197a602e9133f8`), bit-equal from the kernel's centres of mass (z 12.465563, −11.134437) and 0.0 relative from the declared positions; z velocity after 8 steps −2.037400, 1.395776. `wall5b` (K 30): `epot0` 4.777130647382 (`0x40131bc822ece6fa`), bit-equal; −1.533657, 1.050673. `wall5`, `wall5b` and `rows5` equal `Mirror` by bits after every step |

The second gate run (`s5_runs/gate5_run3.log`) is 8 of 8, and every gate line and read line equals the first's.

### M10 cost, reported

Two runs (`gate5_run2.log`, `gate5_run3.log`), Node 22.24.0, `nice -n 19`:

- Bytes: 159,451, of which 54,198 are added over the fork base's 105,253: S5 data segments 38,749, S5 code bodies 10,992, the rest 4,457.
- Speed, scene 1: 1,295.0 and 1,417.8 µs per step unframed, 1,021.7 and 1,136.4 framed (`framed5`'s two halves, 128 steps each, closes and marks included); `slab5(0)`'s `m_advance` alone 1,217.4 and 1,240.6 µs per step.
- Wall time: `quench5` 22,025 and 24,246 ms; `framed5` 302 and 336 ms.
- Native, release, the same machine: `WaterMd` 0.573 ms per NVE step, `Mirror` 0.685. The kernel's step was 2.12 to 2.17 times `WaterMd`'s on the first binary.
- **After Amendments 9 and 10** (`kernel_s5.wasm` 162,502 bytes, 57,249 added: code bodies 13,495): `slab5(0)`'s `m_advance` alone 654.4 and 662.9 µs per step on Amendment 9's binary (`gate5_run4.log`, `gate5_run5.log`), 893.6 and 765.7 on Amendment 10's (`gate5_run6.log`, `gate5_run7.log`, the machine loaded). Alternating the three binaries on the idle machine, best of twelve batches of 300 steps: the first binary 1,186 to 1,253, Amendment 9's 664 to 669, Amendment 10's 653 to 666. The step is 1.14 to 1.16 times `WaterMd`'s.
- By function after Amendment 9 (`node --cpu-prof`, self time, scratch): `$m_forces` 62 %, `$m_travel2` 31 %, `$m_zero` 3 %. What is left is the pass's own divisions and square roots, which the referee also pays.

## Plants

`plants5.mjs` on Amendment 8's lists (`c5c6eed9`), with `pins5.json` and the control 8 of 8 (`s5_runs/plants5_run3.log`): **35 of 35 caught**; each turns its first-named gate red and no gate outside its list; 35 of 35 change a gate line or read line of the control.

The run before Amendment 8 (`s5_runs/plants5_run2.log`, lists of Amendments 3 and 5): 35 of 35 turn their first-named gate red; 25 of 35 turn no gate outside their list. The ten that do, and why:

- **M6, nine plants.** M6 reads every dir-3 quantity of `fence5` and `framed5` against the pinned ledger by bits, so a plant that moves either trajectory turns it red with M1: `:529` (`framed5` traps), `:530`, `:533` (`framed5` posts no row), `:534`, `:535`, `:542`, `:544`, `:546`, `:547`.
- **M4, two plants.** `ledger_count` against the pinned `2·E` = 76: `:535` reads 80 and `:556` reads 112.

Plants `:553` and `:554`, which left M6 green at the first run, turn it red: M6 reads `−U` and `+U′`. Plant `:558` (a ledger row every step) is convicted by M4's `2·E` clause, which the first run did not read.

## Amendments made in this run, each committed alone before the rerun it governs

- Amendment 6 (`a30288a7`): branch (b), the profile that wrote the record.
- The accessor `WaterMd::site_forces` (`9a14394d`).
- Amendment 7 (`47945066`): `E` pinned, M6's dir-3 quantities, SCENE0's rows, the momentum residual less the walls' impulse, M0 (a) by bytes, the force array, M0 (e) as Amendment 4 states it. The code is `98c717ce`.
- Amendment 8 (`e7f696ec`): ten lists gain M6 and M4. `plants5.mjs` carries them (`c5c6eed9`).
- `LANDING_INVENTORY.md`'s page map carries S5a's pages 486 to 488 (`aa202ef0`).

- Amendment 9 (`de8e8dae`): the step by hand, the same arithmetic: `$m_travel2` (two molecules in lockstep, each in its own locals), the force pass holding what it reads, the nearest image without a division. The code is `ae554df5`: gates 8 of 8 on two runs with every line but M10 equal to run 3's, 35 of 35 plants, the joined half green. Plants `:529`, `:530`, `:531` and `:534` are re-pointed to the same fault in the moved text; their lists are unchanged.
- Amendment 10 (`aa886147`): the research lead's two sideways questions. The oxygens' nearest image is the first site pair; `k·d` formed once for its three readers; four products formed once a pass. Exact, and no time moved. Gates 8 of 8 on two runs (`gate5_run6.log`, `gate5_run7.log`, every line but M10 equal to run 4's), 35 of 35 plants (`plants5_run5.log`), the joined half green (`gate5_m9_run4.log`).
- Amendment 11 (`2adbd69d`, item 7 after the first run): the research lead's ruling, fixed-width `v128` lanes. `$m_travel2` on two lanes; the two hydrogens of `j` on two lanes with no branch a lane; a pair's bookkeeping in lanes. M9 validates with fixed-width SIMD on and relaxed SIMD off; a 36th plant, `one_relaxed_madd`, is caught by M9 alone. Gates 8 of 8 on two runs (`gate5_run8.log`, `gate5_run9.log`, every line but M10 equal to run 6's), 36 of 36 plants (`plants5_run6.log`). The joined half read 5 of 10 on its first run (`gate5_m9_run5.log`): the fork base's own build check is SIMD-off and its K7 plant is a `v128` instruction; item 7 puts both staged copies on S5's regime, and the half reads 10 of 10 (`gate5_m9_run6.log`). Plants `:530`, `:531` and `:534` carry their fault into the lanes; their lists are unchanged. M0 under release, run again: 11 of 11.
- Amendment 12 (`3240b9ff`): the research lead's word, "Get a clear margin first, unroll the site loop, use lean to theorize the optimal". The unrolled site loop was written in scratch and read slower (0.591 to 0.601 ms against 0.562 to 0.590), so it is not in the source. Switching parts off found the 10,296 pair tests cost about 0.10 ms a step; the pair test now runs on two lanes, `j` and `j + 1`. Gates 8 of 8 on two runs (`gate5_run10.log`, `gate5_run11.log`, every line but M10 equal to run 8's), 36 of 36 plants (`plants5_run7.log`; `:529` carries its fault into the lanes and is caught on its list), the joined half 10 of 10 (`gate5_m9_run7.log`), M0 under release 11 of 11. `S5_STEP_BOUND.lean` checks under lean 4.14.0 with no import: the counts of lane units, and the model's failure on the site loop stated beside it in the amendment.
- The tooling carries S5a: `engine/ci-gates.sh` (pin5, `pins5.sha256`, `gate5.mjs` where node and wasm-tools are) and `tools/regen_platform_files.sh`. `build.sh` validates a source folder holding `99_water5.wat` on S5's regime. The register holds S5a as the statement `kernel.water` (`standard/registry/kernel.water.json`): its certificates cite this record by digest, the shipped module by digest and the CI gate by its line.

`kernel_s5.wasm` is now `a6a863fe…51a9` (163,809 bytes), recorded in `pins5.sha256`; the first run's binary was `6a762bbe…b375`. `pins5.json` and `src_s5/9a_table5.wat` keep their sha256.

## Owed

1. Amendment 8 stands: the research lead's word, 2026-12-22 ("It is fine").
2. **The speed.** 0.506 to 0.538 ms against `WaterMd`'s 0.557 to 0.586 after Amendment 12. The research lead ruled that this margin ships S5a ("Yes ship it"). What is left by measurement: the pair loop with nothing passing 0.19 to 0.21 ms (the travel and the rest), the molecule test about 0.05 on lanes, the site pairs the remainder. A cell list would remove most of the molecule tests and changes the order of pairs, so it moves every pin: a new stake, not an edit.
3. `SCAFFOLD.md` §15.4's plant table carrying the lists of Amendments 3, 5 and 8, and its M0 (e), M4 and M6 rows as Amendments 4, 5 and 7 read them; `SCAFFOLD.md` §8 and §15.2, `CAMPAIGNS.md:1833` and `GANTT.md`: each shown to the research lead before it is written.
4. S5b (§15.5): the element law's horizon (M5b), the allocator (M8), scene 4 (M12), the molecule-type column (M13). It is staked-run now that branch (g) is met.
5. S5A-SHEAR-1 (`conformance/water_observatory/S5A_SHEAR1_STAKE.md`, draft 1): TIP3P's shear rent at `k1` = 0.337244 Å⁻¹ and `2k1` on this binary; its reviews, mend, audits and freeze come first, and its campaign number is the research lead's to name.
6. The long-wave value `η(k → 0)`: campaign 27's, on 8,000 to 67,000 waters on the observatory's carrier.
