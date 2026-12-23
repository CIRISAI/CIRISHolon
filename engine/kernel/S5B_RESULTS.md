# S5b results: the dense-liquid reading, the allocator and the molecule-type column in the kernel

Stake: `engine/SCAFFOLD.md` §15.5; contract `SPEC_S5.md` §10 as Amendments 13 to 17 settle it. The kernel is `engine/kernel/kernel_s5.wasm` as commit `6aabaedf` holds it, built from `src_s5/` by `build_s5.sh`: 168,912 bytes, sha256 `a7b1e9759a976bc53f062fe637ea6790d7474e3e8ca31614bbbddeed1e2d45ca`, 0 imports. The file has since been S5r's module, on which S5b's six gates and twelve plants read the same (`S5R_RESULTS.md`, R2). S5a's shipped module, `a6a863fe37e5564879cc01ef6253acd90bf8c9a25b1f4e33e93c01419f2051a9` (163,809 bytes), is kept as `certified/a6a863fe….wasm`. Referee: `holon-kernel-ref` (`src/water5.rs`, `src/water5b.rs`, `examples/pin5b.rs`, `tests/kernel5b_ref.rs`). Pins: `pins5b.json`, `pins5b_h.json` and `src_s5/9b_table5b.wat`, each in `pins5.sha256`; their shape is `PINS5B_SHAPE.md`. Logs: `s5b_runs/`.

## The finding

**The fluid element's framed run ends in frame 59, and the staked ratio does not reach 1.0 in the 58 frames before it.** `horizon5` runs S5a's framed slab beside its own unframed run. Over the 18 molecules wholly inside the frame at the start, the ratio of their distance from the unframed run to the unframed run's own displacement reads 0.479750 at 16 frames (0.740862 Å against 1.544268 Å, gate M5), 0.764941 at 32 frames, at most 0.892765 (frame 40), and 0.833505 at frame 58. In frame 59 the kernel traps in `m_close`, in the frame the referee names. Frames 64 and 128, which the stake asks M5b to pin, do not exist. A frame is 8 steps of 2.5 fs, so the framed run lasts 464 steps, 1.16 ps.

**Why it ends.** §5 skips every pair of two coarse molecules, so two coarse elements do not act on one another: they pass through one another, and a hand-over then opens their pairs at separations no fine run reaches. The probe (`pin5b --probe`, `s5b_runs/pin5b_probe.log`; reported, gating nothing) reads the smallest oxygen-oxygen distance between coarse molecules of different elements at 2.623 Å after frame 4, 1.769 Å after frame 16, 0.306 Å after frame 32 and 0.197 Å after frame 52; two fine molecules are never closer than 2.472 Å through frame 42. The pairs a hand-over opens (`In` pairs: both molecules coarse at the force pass before, not both now), by frame:

| frames | pairs opened | smallest O-O (Å) | smallest site-site (Å) | largest pair energy (kJ/mol) | `m_temp` after the frame (K) |
|---|---|---|---|---|---|
| 4 to 42, twelve of which open pairs | 19 to 496 | 2.110 (frame 16) | 1.211 (frame 16) | 205.689 (frame 16) | 129.22 to 260.42 |
| 43 | 49 | 1.770 | 1.209 | 2,515.871 | 1,240.52 (226.54 after frame 42) |
| 54 and 56 | 53 and 35 | 2.469 | 1.809 | 5.143 | 850.98 and 860.24 |
| 59, the halt | 158 | 1.257 | 0.369 | 155,955.5 | none: within the frame's 8 steps a position reaches 7.2e18 Å and a cell's `i32.trunc_f64_s` traps |

**The first heat is frame 43, and the staked ratio does not mark it.** `m_temp` goes from 226.54 K to 1,240.52 K in that one frame and reads 850.98 K to 1,218.00 K from frame 44 to frame 58. The ratio reads 0.879588 at frame 42 and 0.865325 at frame 43, and falls to 0.781622 at frame 54. It is read on the 18 molecules that started inside the frame, and it does not show the heat.

**This is S5a's law, read further than S5a read it.** S5a's `framed5` ends at 16 frames. Inside them the hand-overs of frame 16 open 453 pairs, the nearest oxygens 2.110 Å apart and the largest pair energy 205.689 kJ/mol, where two fine molecules stay 2.472 Å apart or more. S5a's shipped module traps in the same frame 59, in `m_close` under `m_frame` at step 472, with the same `m_temp` after frames 16, 42, 43, 57 and 58 (167.81, 226.54, 1,240.52, 866.99 and 908.57 K) and the same largest position at the trap, 7.248e18 Å (`node halt5.mjs` on each module: `s5b_runs/halt5_s5a.log`, `halt5_s5b.log`, the same lines). No kernel text was changed to take this read.

**The branch is the research lead's to rule.** The six gates are green on two runs, and the outcome is neither branch (a)'s letter nor branch (b)'s: no ratio reaches 1.0, and there is no frame 128. SPEC_S5 Amendment 15 item 5 reads it as branch (a) with the horizon banked as 59 frames and the halt named: from frame 59 the framed half has no state to compare. That reading is the session's. With it, the tier's price for an element at this density is 58 frames read and a framed run that ends in the next.

**The rest of S5b is green by bits.** The allocator (M8), the wall, the bath and the element in one scene (M12) and the molecule-type column (M13) equal the referee at every pinned value; M9 holds the regime; S5a's eight gates read 8 of 8 on this module in every run; 12 of 12 S5b plants and 36 of 36 S5a plants are caught.

**The step.** S5b's module takes 0.942 to 0.996 of the time of S5a's shipped module on the same steps with the same bits (the median of 16 paired batches, 13 gate runs, ahead in 13 of 13). Beside `WaterMd`, each alone in its process and one right after the other, the kernel's least batch is 1.05 to 1.17 times ahead in 8 of 8 rounds; by the median batch the two are inside the machine's spread, 4 rounds each way.

## Branches, in the order of `SCAFFOLD.md` §15.5

| branch | condition | read |
|---|---|---|
| (a) | M5, M5b, M8, M12, M13, M9 green and the ratio reaches 1.0 within 128 frames | the six gates are green on two runs; no frame's ratio reaches 1.0 in the 58 frames that exist, and frame 59 has no ratio. Amendment 15 item 5 reads this as (a), the horizon banked as 59 frames with the halt named. **The ruling is the research lead's** |
| (b) | the same gates green and the ratio below 1.0 at 128 frames | not met: there is no frame 128 |
| (c) | any of M5, M8, M12, M13, M9 red with S5a green | **fired at the first kernel read** (`7766bc9e`): M5 and M5b red, the kernel trapping in frame 59, which the referee had read through a saturating conversion. A fault of the script and the referee, answered by Amendment 15; green on two runs since |
| (d) | an S5a pin changed by S5b's code | not met: `pins5.json` and `src_s5/9a_table5.wat` keep their sha256, and `gate5.mjs` reads 8 of 8 on S5b's module |

## Gates

### The referee

`cargo test --release -p holon-kernel-ref --test kernel5_ref -- --nocapture` (`s5b_runs/m0_kernel5_ref_release.log`): 11 passed, 0 failed. `cargo test --release -p holon-kernel-ref --test kernel5b_ref -- --nocapture` (`s5b_runs/m0_kernel5b_ref_release.log`): 6 passed, 0 failed. Both with Amendment 15's assertion in `Mirror`: no script but `horizon5`'s framed half holds a cell conversion outside `i32.trunc_f64_s`'s domain.

- `Mirror`'s `m_alloc` equals `holon_draw::alloc::Ring` and `Bits` on the same candidates: composites 144 then 80; `Ring` 16, 26, 35, 45, 58, 80; `Bits` 24, 48, 67, 73, 77, 80; mode 2 hands up 72 molecules.
- S5a's pins are this `Mirror`'s with the type column in place: `quench5` 19 chunks, `slab5` 50 and 40 digests, `rows5` 64, `framed5` 32 frames, `wall5` and `wall5b` 8 steps each, `fence5` 9 records.
- `scene4`: `q1 + q2` −1.723e-13. `types5`: past the floor at the start, molecule 49 (type 2) by 0.3094 Å and molecule 115 (type 1) by 0.4951 Å; SHAKE at most 53 sweeps.
- `pin5` and `pin5b` write `pins5.json`, `src_s5/9a_table5.wat`, `pins5b.json` and `src_s5/9b_table5b.wat` byte-unchanged (`s5b_runs/pin5.log`, `pin5b.log`; `sha256sum -c pins5.sha256`).
- `pin5b --horizon` (`s5b_runs/pin5b_horizon.log`): `pins5b_h.json`, 8,567 bytes, sha256 `8d4b66e86457a7270701b17979d18bae83d15585310d7213ad83570c61bfd0c9`: 58 frames read, `|S|` 18, `horizon` −1, `halt` 59, 114 rows drained (at most 14 in a frame), `m_work` 3,833.606595 kJ/mol equal to the drained rows' sum.

### The kernel gates (`gate5b.mjs`; `s5b_runs/gate5b_run3.log` and `gate5b_run4.log`, exit 0, 6 of 6 each, with `gate5.mjs` 8 of 8 inside)

| gate | result | numbers |
|---|---|---|
| M5 fine meets coarse at 16 frames | **PASS** | `\|S\|` 18; `fu(16)` 0.740862 Å against `uu(16)` 1.544268 Å, ratio 0.479750 (the stake's scratch read 0.741 against 1.544); `S`, `fu(16)` and `uu(16)` equal the pins by bits; 32 of 32 state digests of the first 16 frames of the two halves equal `pins5.json`'s `framed5` |
| M5b the horizon | **PASS** | 58 frames read, the referee's 58; no frame's ratio reaches 1.0; the kernel's framed half traps in the `m_frame` of frame 59 (`float unrepresentable in integer range`), the referee's halt 59; ratio 0.764941 at frame 32, 0.810895 at 57, 0.833505 at 58, the largest 0.892765 at frame 40; ratio equal to the pin by bits after 58 of 58 frames; `fu`, `uu`, both halves' state digests and the drained rows (count and digest) equal at all 58; 114 rows drained; the framed half's `m_work` 3,833.606594962 kJ/mol equal by bits to the left-to-right sum of the drained rows' quantities |
| M8 `Ring` against `Bits` | **PASS** | `alloc5`: the kernel equals `Mirror` and `holon_draw` (return, `afine`, CAND5, ORDER5) at all 24 calls and the mode 2 call; composites 144 then 80 (elements alive 0 then 16). Before the third close `Ring` and `Bits` both take 24, 48, 72, 96, 120, 144, the same set at 6 of 6 budgets; after it `Ring` 16, 26, 35, 45, 58, 80 and `Bits` 24, 48, 67, 73, 77, 80. Mode 2: `m_alloc(1, 216)` takes 67; `framed5` 1, `mode5` 2, `bath_on5` 0; after `m_frame(1)` 22 elements live, 72 transitions, 0 refusals, 2 ledger rows; the 72 coarse molecules are the 72 handed up at the call |
| M12 the kinds together | **PASS** | `scene4`: every pinned value equals `Mirror`'s at the fifteen calls and the end. The first molecule's centre of mass is at 0.665563 against a ceiling of 0.3; both molecules are coarse at 8 of 8 coarse steps, where `m_e_pot` reads 1.129654, 1.075698, 1.021607, 0.967531, 0.913621, 0.860025, 0.806892, 0.754371 kJ/mol, bit-equal to `0.5·K·δ²` from the kernel's own sites at 8 of 8. `q1` −4.3515926066674, `−U` 0.9176524423280, `q2` 4.3515926066672, `+U′` −1.3289377447525; `\|q1 + q2\|` 1.723066e-13 against the bound 2.632585e-11. Over the eight coarse steps the momentum changes by x −3.104788e-12, y 0, z −1.780733e1 amu Å/ps and the wall's impulse in z is −1.780733e1: the residual in z is −7.425172e-13 against `m_mom_bound` 3.838391e-9. `bath_on5` reads 1 after `m_init_b` and 0 after each of the thirteen calls that follow; ledger dirs 1, 3, 2, 3 and no bath row; `m_work` equals the rows' sum |
| M13 the molecule-type column | **PASS** | `types5`: every pinned value equals `Mirror`'s (the init, 64 steps, `m_rigid` of molecules 0, 2 and 4, six frames, the ledger); MOLTYPE5 as shipped equals the pinned rows; 58, 58 and 28 molecules of types 0, 1 and 2; `T` 545.50 K after step 1 and 811.79 K after step 64. Past the floor at the start: molecule 49 (type 2) by 0.3094 Å, molecule 115 (type 1) by 0.4951 Å. The largest constraint deviation is 2.862155e-13 Å after the steps and 2.789990e-13 Å after the frames. Marks at the six frames: 374+144, 374+144, 374+72, 278+75, 256+74, 204+72 (site marks and composites), at most 518 records. 58 of 58 slots at or above `nsites` read +0.0 in R5, V5 and F5. `types5b` (row 0 with `mass[2] = 1.5`): the eight state digests equal `Mirror`'s, so the lanes are taken only on water's row. `ext5` is 1.2 in scene 5 and 0.9572 after `m_init(1, fnv1)`. The refused rows read `[[0,1],[0,1],[1,0]]`. Reading (viii): `gate5.mjs` on this module, 8 of 8 |
| M9 regime | **PASS** | imports 0; memory 489 pages at all 14 reads before `horizon5` and at its four; 21 of 21 bases by name equal the contract's (`MTYPE5` `0x1E8F400`, `MOLTYPE5` `0x1E8F900`); validate exits 0; 55 regions disjoint, the last ending at `0x1E8FBA0`; 42 of 42 exports. The joined-kernel half (`gate5_m9.sh`, `s5b_runs/gate5_m9.log`): the fork base held, 10 of 10 gate and plant runs exit 0 |
| S5a's eight gates, re-run unchanged | **PASS** | `gate5.mjs` on S5b's module inside every `gate5b.mjs` run: M1, M2, M3, M4, M6, M7, M9, M11, 8 of 8 against `pins5.json` |

Every gate line and read line of run 4 equals run 3's; M10's timings differ. Before the horizon was run, `gate5b.mjs` read M8, M12, M13 and M9 green twice with `gate5.mjs` 8 of 8 inside (`gate5b_run1.log`, `gate5b_run2.log`, commit `f0691024`), as Amendment 13 item 8 requires.

The gate reads two things beyond the pins' call values. MOLTYPE5 as the module ships it is compared with the pinned rows, so a wrong default row is red before any script. M13's reading (viii) is taken by running `gate5.mjs` on the same module inside `gate5b.mjs` and relaying its lines, so one command reads both gate files.

### The first read, and what it took to read it

1. `pin5b --horizon` under Amendment 13 wrote nothing: the referee stopped at its own assertion, a NaN at a `max`, in the framed half's frame 77. The framed half is not finite for 128 frames. Amendment 14 (`da71a911`) ended the script at its horizon.
2. Under Amendment 14 the referee read frame 59 with ratio 5.510229 and pinned it; the kernel trapped in that frame (`7766bc9e`, `s5b_runs/gate5b_run3_red.log`, `pin5b_horizon_a14.log`): M5 and M5b red, branch (c). §5 item 1 writes the cell's conversion as `i32.trunc_f64_s`, which traps where Rust's `as i32` saturates: the referee had read a state the contract does not define. Amendment 15 (`aa6d5f4b`) makes the referee hold the conversion's domain on every script and ends `horizon5` at a crossing or a halt. No kernel text changed.
3. Amendment 15's probe reading placed a hand-over at a frame's close and counted no pair at the frames before the heat or the halt. A hand-over is `$m_refresh`'s, once per framed step. Amendment 16 (`72bcc54f`) reads the pairs at the step that opens them; the table under the finding is that reading.
4. Amendment 17 (`b8e66065`) adds the plant that M5b's halt clause lacked.

### M10 cost, reported

- **Bytes.** 168,912, which is 5,103 over S5a's 163,809: S5 data segments 39,430 against 38,749, S5 code bodies 17,955 against 14,780, the rest 111,527 against 110,280.
- **Against S5a's shipped module**, the two alternating in one process (16 batches of 200 steps of `m_advance` each after 400 steps, scene 1, bath off; state digests equal after 3,600 steps). The median of the 16 paired ratios, S5b's batch over S5a's beside it: 0.973, 0.984, 0.982, 0.989 (`gate5b_run1.log` to `gate5b_run4.log`); 0.996, 0.992, 0.976 (`m10_alternation.log`); 0.968, 0.942, 0.981, 0.981, 0.974, 0.964 (`m10_beside_watermd.log`). S5b's module is ahead in 13 of 13.
- **Against `WaterMd`**, each alone in its process, in the same form (400 steps, then 16 batches of 200; `node step_time5.mjs`, then at once `cargo run --release -p holon-kernel-ref --example step_time5`; eight rounds, `s5b_runs/m10_step_time5.log`). The least batch, µs a step: the kernel 704.9, 782.4, 708.7, 693.1, 704.1, 708.4, 729.3, 694.6; `WaterMd` 773.6, 918.1, 793.8, 759.6, 785.0, 790.5, 765.5, 763.4. The kernel is ahead in 8 of 8, by 1.05 to 1.17 times. The median batch: the kernel 758.9, 992.5, 849.7, 783.6, 986.6, 907.9, 802.2, 760.9; `WaterMd` 887.5, 941.2, 843.8, 784.2, 926.5, 911.7, 781.5, 776.2: ahead in rounds 1, 4, 6 and 8 and behind in the other four, 0.94 to 1.17 times.
- **The machine.** S5a's shipped module read a least batch of 0.506 to 0.538 ms a step when it was certified and 0.680 to 0.743 ms in these rounds (the third reading of each round in `m10_step_time5.log`), and inside one run the median batch read up to 1.49 times the least (`m10_beside_watermd.log`). The least batch is the statistic that holds still. A run mean beside a least batch is not like for like: the lockstep's `WaterMd` means on its NVE script read 0.901, 0.926 and 0.990 ms a step in the same hour (`m10_alternation.log`), and `step_time5` was written to read both sides the same way.
- **What the speed work found**, in scratch, on scene 1 with interleaved batches in one process and equal state digests in every run. A `call` anywhere in the pair loop of `$m_forces`, taken or not, costs step time on this engine (Node 22.24.0 does not inline calls between wasm functions by default). S5b's first build, which read a molecule's row by a call for each pair, stepped 2.1 to 5.6 % slower than S5a's module. With the accumulation loops unrolled: 1.5 % and 1.8 % slower, then 0.6 % faster, on three runs. With a type's row held while the type does not change: 1.001 to 1.010 of S5a's time. With water's constants as the loop bounds and the calls kept: 0.997 to 1.003. With the per-pair row call removed: 0.971 to 0.976. With the four rows' site counts packed in one word a pass: 0.975 to 0.988. Against that build, `$m_mol` written out at its two uses in the loop: 0.983 to 1.003; with the scalar path's two `$m_round` calls written out as well: 0.982 to 0.990. The source as committed: 0.968 to 0.980 of S5a's time. Its pair loop holds no call, and the accessors of Amendment 13 item 3 are read outside it.

## Plants

`plants5b.mjs` (`s5b_runs/plants5b_run2.log`, exit 0): **12 of 12 caught**; each turns its first-named gate red and no gate outside its list; 12 of 12 change a gate line or read line of the control.

| plant | list | red | first reading that moves |
|---|---|---|---|
| the wall force left out of the element's kick sum | M12; M1, M13 | M12, M13 | `scene4.recs[5].f5`; momentum residual z 1.546441e1 against 3.838400e-9; `types5.frames[5].state` |
| the bath left on under a frame | M12; M13, M1, M6, M4 | M1, M6, M12, M13 | `scene4.recs[2].bath_on` reads 1; `types5.frames[0].state`; `gate5.mjs` 6 of 8 (M1 and M6 red) |
| a type's mass read from the water row | M13; M1 | M13 | `types5.f5_init` |
| `nsites` read as 3 | M13; M1 | M13 | `types5.init_ret` reads 0, pinned 1 |
| `ncons` read as 3 | M13; M1 | M13 | `types5` traps (`float unrepresentable in integer range`) |
| the constraint `d` read from the first row | M13; M1 | M13 | `types5.f5_init`; `ext5` 1.5139; deviation 6.428e-1 Å |
| `Bits` compared with `<` | M8 | M8 | `alloc5.calls[18].ret` reads 3, pinned 24 |
| `Ring` passing over a composite that does not fit | M8 | M8 | `alloc5.calls[12].ret` reads 20, pinned 16 |
| mode 2 reading the frame's box in place of `afine` (added) | M8 | M8 | the mode 2 `m_frame` returns 240, pinned 266; 80 coarse against 72 handed up |
| the refusal of a type left out (added) | M13 | M13 | the refused rows read `[[1,0],[1,0],[1,0]]` |
| the lanes taken whatever row 0 holds (added) | M13 | M13 | `types5b.states[0]` |
| the cell conversions written as saturating (Amendment 17) | M5b | M5b | the planted module does not trap: it reads 59 frames against 58 and frame 59 at ratio 5.510229, `fu` 18.749427 Å, the values the referee read there while it saturated |

`plants5.mjs` on S5b's source (`s5b_runs/plants5_run1.log`): **36 of 36 caught**, each on its own list; 36 of 36 change a gate line or read line of the control. Three matched texts moved with S5b's code and are re-pointed at the same operation (Amendment 13 item 11): `m_round_as_trunc` also takes the two rounds now written out in the pair loop's scalar path; `group_kick_over_first_mass` replaces the sum with the type row's total (`$m_mtot`); `refusal_not_counted` matches the straddle test on the composite's own site total.

M5 and M5b are read on no other planted module. A plant that moves `framed5` turns M1 red in `gate5.mjs`, and `gate5b.mjs` takes no staked read under a red gate.

## Amendments made in this run, each committed alone before the run it governs

- Amendment 13 (`e4ae63ba`), before any S5b code: what §10 left unsettled. The referee is `9905d2eb`, the kernel `974c29ef`, the runs before the horizon `f0691024`.
- Amendment 14 (`da71a911`), after the first `pin5b --horizon` wrote nothing: `horizon5` ends at its horizon. Its one run is `7766bc9e`, red.
- Amendment 15 (`aa6d5f4b`): `horizon5` ends where the kernel's cell conversion traps; the referee holds the conversion's domain; M5b pins the halt.
- Amendment 16 (`72bcc54f`): the probe reads opened pairs at the step. The green reads are `0937c1bc`.
- Amendment 17 (`b8e66065`): the plant for M5b's halt. Its run is `32172929`.

## What the session added, for the research lead's eye

Each is the session's, written into an amendment before its run:

- Amendment 13: a third type row (three sites of unequal masses and bonds); the temperature's degrees of freedom by type; `m_drain`; `horizon5`'s measure on site 0 and its pins after the other gates; `types5b`; the mode 2 run; three plants beyond the stake's eight; every plant's list derived from its own gate rows.
- Amendments 14 and 15: where `horizon5` ends, and Amendment 15 item 5's reading of a halt as branch (a).
- Amendment 16: the probe, which gates nothing; and `halt5.mjs`, which reads on any S5 module where the framed half ends, and gates nothing.
- Amendment 17: the twelfth plant.
- In the gate: MOLTYPE5's shipped rows against the pins; reading (viii) by running `gate5.mjs` inside `gate5b.mjs`.
- In the tree: S5a's module kept in `certified/` with its manifest row; the committed `kernel_s5.wasm` was S5b's module through `6aabaedf` (Amendment 13 item 12) and is S5r's since; whether S5b ships is the research lead's ruling.

## Limits named

- **The kernel traps when a molecule leaves the cell conversion's domain.** §5 item 1's three `i32.trunc_f64_s` trap on a NaN, at or below −2147483649.0 and at or above 2147483648.0. `horizon5`'s framed half reaches that in frame 59; no other script does (the referee asserts it). A host that runs S5a's framed slab past 58 frames gets the trap from `m_frame`, from S5a's shipped module as from S5b's (`halt5.mjs`).
- **A row whose constraint names a site at or above `nsites` is not refused** by Amendment 13 item 4, and its motion is not specified. No script holds one. Under the `nsites`-as-3 plant `m_init_b(5)` returns 0, and under the `ncons`-as-3 plant `types5` traps.
- **`read = 1`.** The allocator prices every composite's read at one; the stake does not claim that price.

## Not claimed

As the stake: any accuracy beyond the horizon it reports; that `read = 1` is the right price; the diatomic as a physical molecule (it is a table row with no banked record). And from this read: that the staked ratio is a measure of the framed run's health (it stays under 1.0 while `m_temp` goes from 226.54 K to 1,240.52 K in one frame); any property of a law in which coarse elements act on one another, which no run here has.

## Owed

1. The research lead's ruling on the branch (Amendment 15 item 5 reads (a), 59 frames) and on whether S5b ships.
2. **A law between two coarse elements.** It is a new stake and the research lead's to order. Three forms it could take, none staked and none run: a coarse pair term between elements; a hand-over refused while a pair it would open is inside a stated distance; elements held to their cells. `horizon5` and the probe read any of them as they stand.
3. `CAMPAIGNS.md`: S5b's state, campaign 151's level-1 read and the need of item 2 under campaign 150, shown to the research lead before it is written.
4. `SCAFFOLD.md` §15.5 carrying M5b's row and the plant lists as Amendments 13 to 17 read them, shown first.
5. From S5a's record, shown first: `S5_RESULTS.md` Owed item 2's sentence that a cell list moves every pin, and the level-2 stake draft's reliance on a cell walk.
6. The refusal of a constraint that names a site at or above `nsites`.

## Replay

From `engine/`, with `wasm-tools` and Node on the path:

```
cargo run --release -p holon-kernel-ref --example pin5
cargo run --release -p holon-kernel-ref --example pin5b
cargo run --release -p holon-kernel-ref --example pin5b -- --horizon
cargo run --release -p holon-kernel-ref --example pin5b -- --probe
cargo test --release -p holon-kernel-ref --test kernel5_ref -- --nocapture
cargo test --release -p holon-kernel-ref --test kernel5b_ref -- --nocapture
cd kernel
sha256sum -c pins5.sha256
bash build_s5.sh
node gate5b.mjs
node plants5b.mjs
node plants5.mjs
bash gate5_m9.sh
node step_time5.mjs && cargo run --release -p holon-kernel-ref --example step_time5
node halt5.mjs && node halt5.mjs certified/a6a863fe37e5564879cc01ef6253acd90bf8c9a25b1f4e33e93c01419f2051a9.wasm
```

`plants5.mjs`, `plants5b.mjs`, `gate5_m9.sh` and `build_s5.sh` share one build directory and are run one at a time.
