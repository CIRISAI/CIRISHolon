# SPEC_READER amendment 1: G-RD12's bar derived, the family's pulses at Lean's strata

For the research lead, on the ruling of 2026-12-21, "Derive and amend". Written 2026-12-21, 22:05 UTC.

**Result.** G-RD12's bar is derived as **1.4507**, the geometric middle of two counted ratios: the control's `R_c` = 1.0000154 and the plant's `R_p` = 2.1045. The family now pulses at Lean's strata: schedule 0 after sub-steps 1, 4, 6, 9, 11 and 14 (the edge middles, `pairA`), and schedule 1 after 2, 3, 7, 8, 12 and 13 (the face middles, `pairB`). On those places `fd_beat(1)` equals Lean's composition with 0 of 2,592 doubles differing at side 6 and 0 of 20,736 at side 12. On the amended prototype tier `15ff7152`, gates G-RD1 to G-RD13 read GREEN and the gates catch 23 of 23 plants. The independent check reads **STANDS**.

**State.** The amendment is committed alone: `baa0639e`, parent `c325ec1e`, one file, `engine/kernel/SPEC_READER_AMEND1.md`, 712 lines, sha256 `1a3b730e…eaccd`. The code change in item 2.2 is in the working tree but not committed. That covers two WAT lines, three rebuilt kernels, four hosts and the ladder page's copy. Every rerun below was made on that working tree. Nothing was pushed and nothing was stashed.

## 1. The bar

**Counted operation.** One line is one executed instruction of the printed module (wasm-tools 1.264.0, one instruction to a line), counting callees, in one call. The fixture is G-RD12(a):
- side 24, one tier, encmask 1, schedule 1 (six pulses a beat);
- `fd_init(24, 1, pi/24, -1/3, 0.25)` and `rd_init(24, 1, 1, 1, pi/24, -1/3, 0.25)`, with the random state of seed 5 in both fields.

The count is static: each segment's lines times the number of times it runs. An instrumented copy counts the same in every function of every build (134 functions, 68 loops), and a second call counts the same again.

**Counts on the amended family** (control `15ff7152`, P-RD12 `ac615ea1`):

| call | lines | ratio to `fd_beat(20)` |
|---|---|---|
| `fd_beat(20)` | 2,087,750,951 | 1 |
| `rd_hop(300)`, control | 2,087,783,010 | `R_c` = 1.0000153558 |
| `rd_hop(300)`, P-RD12 | 4,393,693,410 | `R_p` = 2.1045103143 |

On the committed family (`f0658d0d`, `17fd29fa`), every count is 600 lines lower: the two lines of `$fd_hit` on each of 300 calls.

**Per site, at any side:**
- a shift costs 381, 486 or 288 lines on axes 0, 1 and 2;
- a wrapped gather adds 72 lines;
- a pulse costs 278 lines, two layers of 139.

**Per beat at side 24 (V = 13,824):**
- `fd_beat`: 104,387,558 lines;
- `rd_hop(15)`: 1,640 lines more (clock, tier record, bind, unbind);
- P-RD12's `rd_hop(15)`: 115,295,520 lines more (15 forward and 15 inverse pulses, plus 60 lines).

**Formula.**

bar = sqrt(`R_c` x `R_p`) = sqrt(N_rd x N_rdP) / N_fd = **1.4507041844**, pinned as 1.4507.

The bar is at equal distance in the logarithm from both counts: ln(bar / `R_c`) = ln(`R_p` / bar) = 0.3720.

Closed form, at side L with m pulses a beat and the per-call lines left out:

bar = sqrt(1 + 8340 L / ((5775 + 278 m) L + 2592))

- At L = 24 it lies within 1.9e-5 of the counted bar.
- With m = 6 it gives 1.43494, 1.44531, 1.44888, 1.45069 and 1.45373 at L = 6, 12, 18, 24 and 54.
- With m = 15 (schedule 2) it gives 1.35263 at L = 24.

The bar depends on how many pulses a beat takes, not on where they fall. Moving the pulses changes it by 1.1e-7: it is 1.4507042938 on the committed family.

**The premises** (amendment item 1.3):
1. **The line convention.** Two other conventions give other bars:
   - leaving out control instructions: geometric middle 1.45666;
   - counting only v128 and f64 operations: 1.77013. Under this convention the gate would not convict P-RD12.
2. **f > 0.349404.** Here f is the time of a pulse line over a shift line. The amendment cites read 7, which measured f at 0.4753 to 0.5345.

**Protocol (item 1.5).** Each process is a fresh Node process under nice 19:
- two pairs are taken and dropped;
- then nine interleaved pairs are taken, spread over one 4,096-byte stack period;
- the process's read is the median of its nine pairs.

Three processes run one after another, and the gate reads the median of the three process reads. f is printed beside the read.

**G-RD12 reads by the protocol:**

| read | family | control | P-RD12 | machine |
|---|---|---|---|---|
| 5 | committed | 0.984 | 1.643 | load average 0.00 to 0.56 |
| 6 | amended | 1.000 | 1.686 | load average 0.20 to 0.58 |

Under 1.4507, both controls are GREEN and both P-RD12 reads are RED, so the plant is caught.

**What the old bar of 1.24 would have done.** Every read in reads 1 to 3 and 5 to 7 gets the same verdict under 1.24 and under 1.4507.

**Margins of the derived bar, in the logarithm:**
- 0.0578 below the lowest best-of-5 P-RD12 read (1.537);
- 0.0922 below the lowest P-RD12 process read of read 7 (1.5908);
- 0.3542 above the highest control process read of reads 5 and 6 (1.018).

The one control read above it is the slow best-of-5 read of 1.950 (`fd_beat(20)` took 149.27 ms and `rd_hop(300)` took 291.06 ms, at load average 0.19).

## 2. The code change

Item 2.2 is two lines of WAT text and four hosts. These sit in the working tree, uncommitted; their commit is item 3.7 step 2.

| file | sha256 before → after | change |
|---|---|---|
| `engine/kernel/src_relational_simd/20_encounter_simd.wat` | `a9a15fa3` → `4b7f40b5` | line 1157, in `$fd_hit`: `(local.get $h))` → `(i32.add (local.get $h) (i32.const 1)))` |
| `engine/kernel/src_contact_simd/contact.wat` | `78b22f31` → `0fa565e7` | line 205, in `$pair_run`: `(call $hit (i32.const 1) (local.get $h))` → `(call $hit (i32.const 1) (i32.add (local.get $h) (i32.const 1)))` |
| `engine/kernel/walkers.mjs` | `91c78695` → `d3b29aa5` | line 153: pin `474fa987` → `40908bcd`; line 186: `rs_hit(1,step)` → `rs_hit(1,step+1)` |
| `engine/kernel/collective.mjs` | `7f8d3d96` → `6a0e7674` | line 286: `r===2\|\|r===3` → `r===1\|\|r===2` |
| `engine/kernel/clusters.mjs` | `778370aa` → `bc910995` | lines 120 and 121: causal side `min(L, 12*beats)` → `min(L, 12*beats+2)`, with its comment |
| `engine/kernel/collective_boxes.mjs` | `66327e04` → `a6021439` | line 43: `12*beats` → `12*beats+2` |

**What the change does:**
- `$fd_hit(h)` now reads bit h+1, so the pulse after hop h is the pulse after h+1 sub-steps, in the mask's own count.
- Hop 14 reads bit 15, which is 0 in both masks.
- The inverses mirror the forward walk.
- `rs_hit` and every `rs_*` path are unchanged.
- Schedule 2 is unchanged on bits.

**Why the causal box grows by 2.** The first PAIR_B pulse now comes after X1 Y1, at place (1, 1, 0). After t beats the remaining travel is 6t − 1, 6t − 1 and 6t, so the least even box is 12t + 2.

**Rebuilt kernels.** Built with `build_relational_simd.sh` unchanged, wasm-tools 1.264.0, load average 0.04. Building the committed fragments first reproduced the committed bytes exactly.

| module | committed | amended |
|---|---|---|
| `kernel_relational_simd.wasm` | `9bbe340a`, 10,870 B | `c6195249`, 10,873 B |
| `kernel_contact_simd.wasm` | `a426bb25`, 13,807 B | `26966504`, 13,813 B |
| `kernel_walkers_simd.wasm` | `474fa987`, 15,279 B | `40908bcd`, 15,285 B |
| `kernel_collective_simd.wasm` | `5c09dbb3`, 1,430 B | unchanged (no schedule) |
| reader tier, prototype fragments `772f56fd` and `555f3e6d` | `f0658d0d`, 18,362 B | `15ff7152`, 18,365 B |

**Served copies:**
- `docs/ladder/kernel_relational_simd.wasm` (tracked) already holds `c6195249` in the working tree, uncommitted. Its commit, step 3, waits on your word. `end_smoke` passes 101 checks with 0 failures on it.
- `docs/holon-draw/kernel_reader_simd.wasm` (untracked) holds `15ff7152`.
- `docs/water-cube/cube.mjs` (the cube workflow's file) pins `7d533471`, 18,362 B. Before the amendment it already refused the `f0658d0d` file on disk. It refuses `15ff7152` too.
- With that pin moved in a scratch copy, the cube smoke reads 10 of 14 GREEN on both families. W-03, W-13 and W-14 are RED on both families alike, so the amendment does not cause them.

**The rejected alternative (item 2.8):** moving the pulse before the shift. It would put a pulse at the start of schedule 2's beat and none at its end, so schedule 2 would differ in 2,592 doubles. It would also change 8, 6 and 20 lines of three fragments, against 2, 2 and 0 for the chosen change.

## 3. Every pulse path, places before and after

Frame place i is the place after i of the frame's five hops:

| place | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| kind | corner | edge middle | face middle | face middle | edge middle | far corner |
| oddCount | 0 | 1 | 2 | 2 | 1 | 0 |

| path | before: sub-steps (frame places) | after |
|---|---|---|
| `rs_step` / `rs_beat`, `rs_hit` export | pair 0: 1, 4, 6, 9, 11, 14 (1, 4); pair 1: 2, 3, 7, 8, 12, 13 (2, 3). Lean's | unchanged |
| `$build_geometry` HITS, `rs_scene_marks` mode 2 | Lean's (HITS at `CubeWalk.pos(h)`, 6 of 6) | unchanged |
| `rs_prefix_pulses` / `rs_completed` | Lean's | unchanged |
| ladder scene 14 (`kernel_ladder.wasm` `0bb99e4d`), `holon-draw-ladder` `encounter.rs` | Lean's | unchanged |
| `fd_beat` / `fd_beat_inv`, schedule 0 | 2, 5, 7, 10, 12, 15 (2 face middle, 5 far corner) | 1, 4, 6, 9, 11, 14 (1, 4 edge middles) |
| `fd_beat` / `fd_beat_inv`, schedule 1 | 3, 4, 8, 9, 13, 14 (3 face middle, 4 edge middle) | 2, 3, 7, 8, 12, 13 (2, 3 face middles) |
| `fd_beat` / `fd_beat_inv`, schedule 2 | 1 to 15 | 1 to 15, 0 differing doubles |
| tier `rd_hop` / `rd_hop_inv` (calls `$fd_hit`) | the same as `fd_beat` | the same as `fd_beat`; 15 `rd_hop` = `fd_beat(1)`, 0 differing doubles |
| contact tier `pair_beat` (relative, full), `pair_ports` | PAIR_B 3, 4, 8, 9, 13, 14 | 2, 3, 7, 8, 12, 13 |
| `walkers.mjs` on `kernel_walkers_simd.wasm` | PAIR_B 3, 4, … | 2, 3, 7, 8, 12, 13 |
| `collective.mjs` | frame ranks 2, 3 (places 3, 4) | ranks 1, 2 (places 2, 3) |
| `clusters.mjs`, `collective_boxes.mjs` causal side | `min(L, 12t)` | `min(L, 12t + 2)` |
| `docs/ladder` live page (`fd_*`, buttons labelled "PAIR_A (edge middles)" and "PAIR_B (face middles)") | pulses one sub-step past each label | pulses where the labels say |
| `docs/water-cube` page | encmask 0: no pulse | no pulse |
| banked referees and explorers (`legacy.mjs`, `contact.mjs`, `fdref.mjs`, `tri.mjs`, kinetic `walk.mjs` PULSE) | old places | unchanged as records; `*_places_amend.mjs` copies hold Lean's places |

**Evidence.**
- *Black box at side 6* (`theta = pi/24`, `q = -1/3`, mix 0.25, twist (0.3, -0.7, 1.1), seed 20261221):
  - The committed `fd_beat(1)` equals the late composition exactly. Against Lean's composition it differs in 2,592 of 2,592 doubles: largest 1.274e-1 under schedule 0 and 1.201e-1 under schedule 1.
  - The amended `fd_beat(1)` equals Lean's composition, with 0 doubles differing on schedules 0, 1 and 2.
  - The same holds at side 12 with twist (1.9, 0.4, -2.2): 20,736 of 20,736 doubles differ before, and 0 after.
- *The check's own probe* (`places.mjs`; L 8, 12, 24; hop table checked against `StraightLine.frame`):
  - Schedule 0 pulses after 1, 4, 6, 9, 11, 14, with oddCount 1 at all six.
  - Schedule 1 pulses after 2, 3, 7, 8, 12, 13, with oddCount 2 at all six.
- *Round trips:*
  - On the amended family, one beat at side 6 (unnormalised state, 2-norm 14.6638): largest component 4.441e-16, 5.274e-16 and 6.106e-16 on schedules 0, 1 and 2. The committed family gives 4.163e-16, 3.886e-16 and 6.106e-16.
  - In the check: `fd_beat_inv` and `rd_hop_inv(15)` return within 3.6e-16 to 5.0e-16, and three beats out and back return within 6.7e-16 to 9.4e-16.
  - The contact tier's round trip is 7.772e-16 (relative) and 5.551e-16 (full), against 7.772e-16 and 4.441e-16 before. Regime: side 4 relative and side 2 full, `theta = pi/24`, `q = -1/3`, mulberry32 seed 7.

## 4. Records on the old schedule: before, after, and reruns owed

Every record below stays as the record of the old schedule and is not edited. Each rerun is written beside its record as `*_places_amend*` or `*AMEND1*`. All of these are untracked and none is committed. Under item 3.1, a frozen stake that fixes the places in its own text, or pins a committed kernel, gets its verdict on the new schedule only under an amendment of its own. That amendment is committed alone, before the rerun that decides the verdict.

Unless a row says otherwise, the regime is `theta = pi/24`, `q = -1/3`, mix 0.25, Node v22.23.5, nice 19.

### 4.1 Group 1: the field walk and its referee algebra

**RCA-GAUGE-CONE-1** (`RCA_GAUGE_CONE1_RESULTS.md`, `run_2026-12-15.out`, `census_2026-12-15.out`). Rerun on `c6195249` with the referee at Lean's places (`legacy_places_amend.mjs`), at 21:21Z, load average 4.57 to 5.00:

| quantity | before | after |
|---|---|---|
| G-GC0, kernel against `U(k)`, PAIR_B, L 6 to 24, four plane waves each | 1.414e-14 GREEN | 1.407e-14 GREEN |
| P-GC0, PAIR_A referee plant (bar > 1e-2) | 1.997e-2 CONVICTED | **8.085e-3 NOT CONVICTED** (L 24, n (1,0,0)); the other 15 cases 1.258e-2 to 1.462e-1 |
| G-GC3 (Ly 12, kx 0.3, kz 0.7) | 5.2024210802 vs 5.2024210771, 3.121e-9 | 5.2111800502 vs 5.2111800496, 5.601e-10 |
| P-GC3 | 3.629 | 3.717 |
| gates as a whole | GREEN; stake NOT-READ | **RED: NOT-READ**; volume table not taken (G-GC1a, G-GC1, G-GC1b, G-GC2 `Z_B`, band table) |
| bands, k = 0 | ±0.398093 (x2), ±0.065450 | identical |
| bands, 0.01 along x / along z | 0.427146, 0.376376, 0.088786 / 0.403661, 0.401448 | 0.427151, 0.376382, 0.088787 / 0.403667, 0.401455 |
| bands, k_y 0.01 / 0.05 | 0.344796, 0.005450 / 0.234550, 0.180042 | 0.344798, 0.005450 / 0.234550, 0.180108 |
| `k_y = pi/288` | zero pair 0.000000; outer 0.340065 | zero pair 0.000000; outer 0.340067 |
| 48^3 census: sea sizes; least \|omega\|; least pi − \|omega\| | {3: 110,590, 4: 2}; 1.409e-18 at n (12,12,0); 0 at n (12,0,0) | {3: 110,592}; 2.182e-2 at n (24,36,12); 1.092e-2 at n (0,0,28) |

On Lean's places, a y row is not fully placement-free at mix 0.25: two of its three band pairs move by 2e-6 to 7e-5. The equal-copy branch and the zero at `k_y = pi/288` are free of the hop order.

**Node check** (`RCA_GAUGE_CONE1_NODE_CHECK.md`, `nodes.out`). Rerun as `nodes_places_amend.out`, kernel `c6195249`, L 6 to 24, both spins:

| quantity | before | after |
|---|---|---|
| identity at (0, pi/288, 0) | 4.044e-16 | 3.331e-16 |
| identity at (pi/2, pi/2, 0) | 9.512e-15 | 1.259e-2 on every L and spin |
| identity at (pi/2, 0, 0) | 2.511e-15 | 1.259e-2 on every L and spin |
| plant (mix 0) | 0.11263544993230 | 0.11263544993230 |

On Lean's places the equal-copy state is not an eigenvector at the old nodes (residual 1.26e-2). The equal-copy pair sits at ±(pi − pi/144) at (pi/2, 0, 0) and at ±pi/144 at (pi/2, pi/2, 0), each pi/144 off its cut. The PAIR_B signs read `--++--` and no longer cancel; before they read `--++-+`.

**Obstruction** (`RCA_GAUGE_CONE1_OBSTRUCTION.md`):
- These parts stand: the opening (a zero inside \|k\| < 1/4), the bound for any pulse axes, the winding 3, and the equal-copy zero at `k_y = pi/288`.
- The second paragraph of "Exact identities" ("signs `--++-+` and cancel … on the pi and zero cuts") is the old schedule's record.

**Tier-reader explorer** (`REPORT.md`). Rerun as `REPORT_places_amend.md`, load average 6.4 to 7.1:

| quantity | before | after |
|---|---|---|
| hop reference against kernel, 54 cases | 0 bytes | 0 bytes |
| reference inverse round trip | 6.245e-17 | 6.592e-17 |
| 01b plant "one sub-step off", L 12, schedule 1 | 3.422e-3 | 3.422e-3 (now `oldplaces`, bit h) |
| 01b plant "layers exchanged" | 9.521e-3 | 9.591e-3 |
| 01b plant "twist sign" | 3.242e-2 | 3.175e-2 |
| free-walk tables 02A, 02D, 02E and the free columns | (record) | byte-identical |
| driven frame with kernel encounter, worst | 7.89e-17 | 7.86e-17 |
| 02F uniform, mix 0.25, theta / 3 theta | 2.207e-1 / 1.203e-2 | identical digits |
| 02F uniform, mix 0, tripled | 8.167e-16 | 7.739e-16 |
| 02F `d0 / r`, mix 0, tripled, r 0.0125, along (0.36, 0.48, 0.8) | 1.0906 | 0.0629 |
| 02F `d0 / r`, same, along x | 0.2957 | 0.1301 |
| 02F `d0`, same, along y | 3.648e-16 | 4.195e-16 |
| 03 price: \|RTQ\| | 0.999998691 | 0.999991839 |
| 03 price: Frobenius^2 (of 48) | 22.389269 | 22.220938 |
| 03 price: \|RTR† − F_c\| | 0.999966 | 1.006796 |

### 4.2 Group 2: the contact tier and the walker, collective and cluster hosts

**Contact tier** (`RCA_CONTACT_TIER_RESULTS.md`, `contact.out`). Rerun as `contact_places_amend.out` (pin `26966504`, contact after frame hops 1 and 2), load average 1.40 to 1.80:

| quantity | before | after |
|---|---|---|
| full vs lifted relative, L 6 | 1.44e-17 | 1.44e-17 (same bits) |
| gauge covariance, L 3 | 4.74e-17 | 4.86e-17 |
| spin minor, L 4, one beat | 0.0218073 | **0.0146087** |
| plants: omit contact / omit links / swap momentum | 0.00501 / 0.03932 / 0.00737 | 0.00377 / 0.03968 / 0.00737 |
| 24-port reconstruction | 4.32e-17 | 3.35e-17 |
| sixth-port plant | 7.14e-4 | 2.01e-4 |
| resolvent | 3.37e-16 | 3.43e-16 |
| one-site local check (placement-free) | 4.52e-16 | 4.52e-16 (same bits) |

The old referee, with only the pin moved, fails its first contact gate at 0.00304: the referee sees the move.

**N-walker, clusters, causal, uniform** (`RCA_N_WALKER_RESULTS.md`, `RCA_CLUSTER_RESULTS.md`, `RCA_CAUSAL_RESULTS.md`), from `REPORT_AMEND1.md`:

| quantity | before | after |
|---|---|---|
| linked vs full box, L 4, t = 1 / 2 | 2.84e-14 / 1.14e-13 | 2.84e-14 / 7.11e-15 |
| held-out third, N 3, L 4, t = 1 / 2 | 0.002592 / 0.05107 | 0.002943 / 0.05554 |
| causal reweighting vs direct, L 18 and 24, N 2 and 3, nine components | 2.85e-14 (sides 12, 14) | 2.84e-14 (sides 14, 16); from side 12 it misses by 6.05e-6 to 2.87e-5 |
| reweighting plant | 0.0389 | 0.0387 |
| causal tail at density 1/72, L 18 / 24 | 0.572587 / 0.575047 (side 12) | 0.856313 / 0.854942 (side 14); NOT-READ either way |
| largest causal kernel, L 24 | 48.375 MiB | 100.625 MiB (side 14) |
| aligned survival, L 4 | 0.9994674679 | 0.9994130590 |
| uniform loss, L 12, one / two beats | 0.000235063 / 0.000570154 | 0.000237850 / 0.000609587 |
| parity replay masses 0.56190315, 0.99823529, 0.9999999967 | (record) | same digits |

The banked `causal.mjs` asserts at side 12 and stops at its first row (1.435e-5 against 1e-10). `causal_places_amend.mjs` asserts at sides 14 and 16.

**RCA-COLLECTIVE-1 and RCA-PAIR-RETURN-1** (`REPORT_PLACES_AMEND1.md`):

| quantity | before | after |
|---|---|---|
| collective vs labelled | 3.41e-13 | 3.41e-13 (equal to the bit) |
| tag-exchange plant | 8.338 | 7.840 |
| three labels on L 12, two transfers | 2.27e-14 | 5.68e-14 |
| pair return, full depth vs labelled | 1.14e-13 | 1.42e-13 |
| held-out error, depth 1 / depth 2 | 9.18e-4 / 1.64e-5 | 4.566e-3 / 4.58e-5 |
| population tail, L 18 / 24 | 9.72e-12 / 3.577e-11 | 2.772e-8 / 8.198e-8 (side 14) |
| rank-one bound, L 18 / 24 | 1.236 / 1.268 | 1.786 / 1.833 |
| depth-one bound, L 12 / 18 / 24 | 0.11094 / 0.12121 / 0.123791 | 0.11094 / 0.12018 / 0.122997 |

With the side forced back to 12 at Lean's places, every count row equals the old double. The count rows move because of the window, not because of the places.

**A5** (`A5_OMITTED_BOUND_RESULTS.md`):
- LOOSE and G-HELD read HELD again: 46 informative components, 0 violations, smallest ratio 5869.81 (5088.18 before).
- DSTAR reads 15, 17 and 17, because `a4a_profile.mjs` hard-codes side 12 (line 27).
- At the amended window, side 14, the population tail alone gives 144 x tail = 3.99e-6 at L 18 and 1.181e-5 at L 24, both above the 1e-6 bar. No depth up to 19 meets the bar there. This is arithmetic on the tail, not a DSTAR read.

### 4.3 The explorers

**shear-exact** (`REPORT_AMEND1.md`). gamma_2 at T = 1 for L 8 to 20 is 0.0537 to 0.0561 half-cell^3 a beat (0.0547 to 0.0573 before). L 4 moves the most: 0.0673 → 0.1102. The rate over six independent pulses is 0.84 to 0.88 (0.86 to 0.90 before). Every finding of its `REPORT.md` holds.

**kinetic** (`REPORT_AMEND1.md`):

| quantity | before | after |
|---|---|---|
| pooled one-beat out-rate | 0.05538 ± 0.00017 cells^3 a beat | 0.05480 ± 0.00018 |
| stationary rate | 0.02144 cells^3 a frame | 0.02108 |
| Umklapp share, L 24 | 0.637 | 0.666 |
| `gamma_P / gamma_eta`, stationary | 0.876 | 0.938 |
| one beat over six incoherent pulses | 1.0274 | 1.0110 |
| Navier-Stokes window ratio, stationary | 1.94 | 2.03 (the window is still empty) |

**collective-kubo** (`REPORT_AMEND1.md`). Beat-1 kappa on L 3 to 12 is 0.097 to 0.134 site^3 a beat (0.11 to 0.16 before). L = 2 is unchanged to every digit. The `cluster` and `addition` reproductions move in the fourth to fifth digit. Every finding holds.

**triple-cell** (`REPORT_AMEND1.md`; L 16, beat 1). No typed three-walker sector holds together, as before.

| quantity | before | after |
|---|---|---|
| three-coincidence W3, q32, contact on | 2.6313e-3 | 2.3297e-3 (off: 2.3542e-3, unchanged) |
| W3 on/off ratio, q32 | 1.1177 (the contact raised W3) | 0.9896 (it now lowers W3) |
| alike pair's coincidence | 3.0000e-2 | 2.9181e-2 |
| G-TR4's R(q0) (TAGGED-RETURN-1) | 8.79615370829812e-4 | 8.6583617850843897e-4 (moves 1.378e-5, past its 1e-10) |
| D, the denominator of MIRROR and G-TC6 (TRIPLE-CELL-1) | +2.771e-4 | −2.4502e-5 |
| m, every interpolant | (draft 3 forecast MIRROR) | 2.739 to 4.827, in SAME's region |

These numbers go to the two stakes' owners.

### 4.4 Reruns not made (owed)

1. **The code commit** (item 3.7 step 2): two WAT lines, three kernels, four hosts. Not made.
2. **`docs/ladder/kernel_relational_simd.wasm`** in a commit of its own, on your word (step 3). The working tree holds `c6195249`, uncommitted.
3. **RCA-GAUGE-CONE-1's amendment 3**, committed alone, then `legacy_places_amend.mjs all` and `census` and `nodes_places_amend.mjs` under it. These decide the stake's verdict and the node check's on Lean's places. P-GC0's bar on Lean's places is amendment 3's to state. The volume table (G-GC1a, G-GC1, G-GC1b, G-GC2, the band table) was not taken, because a gate is red.
4. **A5's own amendment**, moving the window to side 14 (S = 7, V = 343) in:
   - `a4a_profile.mjs:27`, `a5_heldout.mjs:21`, `a5_gates.mjs:109, 140, 164`, `profile_second.mjs:2-3` and `plants/count_plant.mjs:12-16`;
   - then DSTAR read on a side-14 profile. That copy was not made.
5. **Group 3 in the repository**: the tier's fragments, the second author's reference, the twin, 23 plants and G-RD12 by the protocol. These were made on the prototype in scratch only (section 5).
6. **The lead's probes** `fd_probe.mjs`, `triple_probe.mjs` and `triple_rel.mjs` (`reader_explore/lead/`), listed in item 3.3: not rerun. No outputs exist.
7. **`collective-kubo/knudsen.mjs`** with the new kappa constants: not rerun. Arithmetic gives a loss of 1.3e-3 to 4.3e-3 a beat and a path of 1.4e3 to 4.4e3 sites.
8. **TAGGED-RETURN-1 and TRIPLE-CELL-1**: their replayed numbers, pins (`40908bcd`, `walkers.mjs` `d3b29aa5`) and place sentences, re-made in their own mends by their owners.
9. **The digests in `study/forward` `SOUNDNESS.tsv`**, re-made after the code commit (`cone.b16a.quantitative`, `found.a9a.local_state`, `found.a9a.local_state_2`).
10. **M1 CONTACT-EQUIV-1's Rust referee**, written against the amended contact tier (`M1_STANDING.md:86-94`).
11. **`A9A_LOCAL_STATE_STAKE.md`** (draft 1), lines 383 and 411, quotes 0.0218073. At Lean's places this is 0.0146087.
12. **The water-cube page's served copy and pin** (step 6), on your word.

Not rerun because they take no pulse:
- `kinetic/k2_free.mjs`, `read-walk`;
- the lead's `axis_cells`, `pulse_keep`, `read_diffusion` and `tier_closure`;
- `shear-exact`'s `kickcheck` and `linkcheck`;
- `tier-reader` 04 to 06.

## 5. The prototype's gates and plants after

The prototype is `t_reader.mjs` `2fda6d70` and `plants_reader_proto.mjs` `442feafb`. It runs on tier `15ff7152`, reference `fdref_amend.mjs` `1e4462e9` and twin `t_twin.mjs` `e7e6077d`. It is outside the repository, at `/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/build/amend1_gates.txt` and `/tmp/claude-0/s/139123152730/scratchpad/work/tier-and-stake/build/amend1_plants.txt`.

**Gates** (21:11:09Z, load average 1.13 to 1.52, 31.0 s): ALL GREEN.

| gate | before (`gates_final.txt`) | after |
|---|---|---|
| G-RD2 (now including (b), the reference at Lean's places) | 0 0 0 0 | 0 0 0 0 |
| G-RD4, largest d; share of its bar | 4.417e-16; 0.0073 | 4.112e-16; 0.0069 |
| G-RD10, 2-norm; largest component | 1.437e-15; 2.342e-17 | 1.436e-15; 2.776e-17 |
| G-RD12 | best of 5: 0.951 under bar 1.24 | process reads 1.046, 0.981, 1.005; read **1.005** under bar **1.4507**; f 0.5335 |

G-RD1, G-RD3, G-RD5 to G-RD9, G-RD11 and G-RD13 print their old values.

**Plants** (21:12:01Z, load average 1.52 to 1.85, 71.6 s): the control is GREEN on every check, and **23 of 23 plants are caught**. Before, 22 of 22 were caught.

| plant | before | after |
|---|---|---|
| P-RD2 (now: one sub-step late, `fd_hit(h-1)`) | early, 10,755,248 / 10,719,429 / 23,665,660 | 10,755,248 / 10,719,161 / 23,665,660 |
| P-RD2c (new: the family's own old `$fd_hit`, build `f0658d0d`) | — | 0 / 0 / 23,665,660: only G-RD2(b) catches it |
| P-RD1 | 181,883 bytes, 5 returns | 181,563 bytes, 5 returns |
| P-RD2b | 0 / 16,392,581 | 0 / 16,391,034 |
| P-RD3 | 6,082,647 | 6,083,484 |
| P-RD10 | 691; 1.416 | 691; 1.415 |
| P-RD12 | best of 5: 1.739 | process reads 1.615, 1.625, 1.798; read **1.625**, RED |

**f, the premise of P-RD12's conviction** (threshold 0.349404):

| source | f |
|---|---|
| read 7 (in the amendment) | 0.4753 to 0.5345 |
| this gate run | 0.5335 |
| plants: control | 0.5081 |
| plants: P-RD12 | **0.3517** (load average 1.81 to 1.85; the classes' prediction there is 1.4533) |
| the check's three runs | 0.5187, 0.6462, 0.4731 |

The full spread is 0.3517 to 0.6462. P-RD12 was caught in every run, with reads of 1.62 to 1.69.

## 6. The check

`/tmp/claude-0/s/139123152730/scratchpad/review/amend1_check.txt` (21:56 to 22:00 UTC). Scratch: `/tmp/claude-0/s/139123152730/scratchpad/work/amend1/check/`. **Verdict: STANDS.**

1. **Commit order.**
   - `baa0639e` holds one file with the stated sha256.
   - The four later commits (`46861f3d`, `e9718a35`, `a7492a91`, `7cb27251`) belong to other workflows and touch none of the family's files.
   - The code change is not committed.
2. **The diff is item 2.2 and nothing else.**
   - All six before and after digests match the amendment.
   - The one other tracked change, `holon-kernel-ref/src/lib.rs`, is the S5a workflow's.
3. **Clean rebuild** in fresh directories, load average 0.06. Every digest equals item 2.3, the files on disk and the two served copies.
4. **Independent places probe.** Schedule 0 lands on oddCount 1 at all six pulses, and schedule 1 on oddCount 2 at all six. The control on the committed family shows fault F7. Fifteen `rd_hop` equal `fd_beat(1)`, 0 differing doubles. Round trips come back within 3.6e-16 to 9.4e-16.
5. **Two headline reruns are byte-identical to the records:**
   - `nodes_places_amend.mjs`: 0.39 s;
   - `01_check_kernel_places_amend.mjs`: 1.91 s, load average 0.06.
6. **Prototype gates and plants** on the check's own rebuilt tier:
   - gates (37.1 s, load average 0.08 to 0.49): G-RD1 to G-RD13 GREEN; G-RD12 process reads 1.039, 1.009 and 1.017;
   - plants (71.6 s, load average 0.41 to 0.86): 23 of 23 caught; P-RD12 reads 1.666, 1.693 and 1.677.
7. **Scope.** No tracked file under `conformance/` and no root document is modified. All rerun outputs are new and untracked. Nothing was pushed or stashed.

**Notes for you:**
- (a) The record of f should carry the spread 0.3517 to 0.6462. The lowest reading sits 0.0023 above the threshold. The derived bar stands.
- (b) The ladder page's copy is changed in the working tree and not committed. Its commit waits on your word.

## 7. Root-document lines whose numbers moved: proposals for your word

Nothing below has been edited. Each proposal takes its number from the rerun named for it. Two kinds of line wait on a stake's own amendment:
- the lines decided by group 1 wait on RCA-GAUGE-CONE-1's amendment 3 (item 3.5);
- the lines carrying A5's depths wait on A5's amendment.

**CLAUDE.md: no line moves.**
- The "Relational closure" paragraph's strata (PAIR_A at hops 1 and 4, PAIR_B at hops 2 and 3) are now what the family runs.
- The 141x lift (ASTRA-SCREEN-1, `kept_nodes.mjs`, already at Lean's places) stands.
- The campaigns line names RCA-GAUGE-CONE-1 by name only.

**STEELMAN.md:** lines 56 (24 amplitudes, a count) and 115 (by name) do not move.

1. **GANTT.md:131.**
   - Current: "At depth one the bounds on L = 12, 18, 24 are 0.111 to 0.124 against `1e-6` (NOT-READ)"
   - Proposed: "At depth one the bounds on L = 12, 18, 24 are 0.111 to 0.123 against `1e-6` (NOT-READ)"
   - Source: `pair_return_places_amend.out`: 0.11094, 0.12018, 0.122997.
2. **GANTT.md:136** (after amendment 3).
   - Current: "The kernel equals `U(k)` to `1.414e-14` on 16 plane waves"
   - Proposed: "The kernel equals `U(k)` to `1.407e-14` on 16 plane waves"
3. **GANTT.md:162** (after amendment 3).
   - Current: "Nodal: derive the occupations and limit order at the zero and π cuts."
   - Proposed: "Nodal: derive the occupations and limit order at the zero at `k_y = π/288`."
   - Reason: on Lean's places the equal-copy pair sits pi/144 off both cuts, and the 48^3 census's least gaps are 2.182e-2 and 1.092e-2.
4. **GANTT.md:167** (after amendment 3).
   - Current: "RCA-GAUGE-CONE-1's staked stiffness gate was missed (`Z_B` negative on y at L = 18, moving 8.6 % with `q`), and a `Z_E`, `Z_B` read before B7b decides nothing. Next: a stake that answers that red gate."
   - Proposed: "RCA-GAUGE-CONE-1 reads no stiffness at Lean's places: its PAIR_A plant lands at `8.085e-3` under its `1e-2` bar, so its gates read red. A `Z_E`, `Z_B` read before B7b decides nothing. Next: RCA-GAUGE-CONE-1's amendment 3, then a stake that answers its gates."
5. **CAMPAIGNS.md:1152** (after amendment 3).
   - Current: "**RCA-GAUGE-CONE-1 (`unify/rca-gauge-cone1`):** `NOT-READ`."
   - Proposed: "**RCA-GAUGE-CONE-1 (`unify/rca-gauge-cone1`):** `NOT-READ`, on the old places and at Lean's places (amendment 3; PAIR_A plant at `8.085e-3` under `1e-2`)."
   - The rest of the line stands.
6. **CAMPAIGNS.md:1153.**
   - Current: "local gauge covariance error `4.74e-17` at `L=3`."
   - Proposed: "local gauge covariance error `4.86e-17` at `L=3`."
   - `1.44e-17` stands, with the same bits.
7. **CAMPAIGNS.md:1155.**
   - Current: "full-box response replay to `1.14e-13`"
   - Proposed: "full-box response replay to `2.84e-14`"
8. **CAMPAIGNS.md:1156.**
   - Current: "one-beat L=24 order three in 48.375 MiB"
   - Proposed: "one-beat L=24 order three in 100.625 MiB"
   - Reason: the causal side is 14.
9. **CAMPAIGNS.md:1157.**
   - Current: "L=24 population tail `3.58e-11`, rank-one excitation bound above budget."
   - Proposed: "L=24 population tail `8.20e-8`, rank-one excitation bound above budget."
10. **CAMPAIGNS.md:1158.**
    - Current: "reduce the L=24 Hessian bound to `0.123791`; three labels on L=12 recover the full response at two transfers to `2.27e-14`."
    - Proposed: "reduce the L=24 Hessian bound to `0.122997`; three labels on L=12 recover the full response at two transfers to `5.68e-14`."
11. **STEELMAN.md:57.**
    - Current: "(`2.85e-14` at two and three labels, `3.41e-13` through six walkers, `2.27e-14` at three labels)"
    - Proposed: "(`2.84e-14` at two and three labels, `3.41e-13` through six walkers, `5.68e-14` at three labels)"
    - The same line's "depths 15, 17 and 17" and "the 216-site window" are A5's to re-read at side 14 (V = 343). No proposed text until A5's amendment and its DSTAR read.
12. **papers/IV.md:44.**
    - Current: "use side $\ell=\min(L,12t)$" and "agree to $2.85\times10^{-14}$"
    - Proposed: "use side $\ell=\min(L,12t+2)$" and "agree to $2.84\times10^{-14}$"
13. **papers/IV.md:46 and papers/CLAIMS.tsv:51** ("at depths 15, 17 and 17", "the 216-site window"): no proposed text until A5's amendment and its DSTAR read.
14. **papers/IV.md:101.**
    - Current: "develops a spin minor of 0.0218073"
    - Proposed: "develops a spin minor of 0.0146087"
15. **papers/IV.md:102.**
    - Current: "agrees through six labels to $1.14\times10^{-13}$. At $L=24$ and 192 target labels, the depth-one bound 0.123791"
    - Proposed: "agrees through six labels to $1.42\times10^{-13}$. At $L=24$ and 192 target labels, the depth-one bound 0.122997"
16. **papers/IV.md:188** (after the code commit).
    - Current: "`engine/kernel/src_contact_simd/contact.wat` (`78b22f31887d`)"
    - Proposed: "`engine/kernel/src_contact_simd/contact.wat` (`0fa565e7b93f`)"
17. **papers/V.md:114** (after amendment 3).
    - Current: "shifts the equal-copy zero to $k_y=\pi/288$ and returns NOT-READ."
    - Proposed: unchanged in words; it returns NOT-READ on both schedules, and amendment 3 decides it.
18. **papers/V.md:117.**
    - Current: "leave $3.577\times10^{-11}$ of probability outside at $L=24$"
    - Proposed: "leave $8.198\times10^{-8}$ of probability outside at $L=24$"
    - The rest of the line stands (3.41e-13; rank one fails, bound 1.833).

**Checked and unchanged** (these lines carry no number that moved): GANTT.md:135 and :142; papers/IV.md:37 and :45; papers/V.md:104, :126, :177, :193 and :206; papers/CLAIMS.tsv lines 43, 44, 46, 49, 54, 83 and 84.

**Window, not places.** CAMPAIGNS 1156 and 1157, GANTT 131, the depth-one half of CAMPAIGNS 1158 and IV 102, and V 117 move because the causal window grows from 12 to 14. At side 12, Lean's places reproduce the old doubles exactly.
