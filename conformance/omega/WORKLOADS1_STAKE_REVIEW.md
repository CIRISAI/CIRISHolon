# WORKLOADS-1 Stake Adversarial Review

- **Target:** `conformance/omega/WORKLOADS1_STAKE.md` (`DRAFT 2026-12-09`, commit `ee9ffd51`)
- **Reference corpus checked:** `CLAUDE.md`, `lean/CIRISHolon/Drive.lean`, `conformance/gravity/MISFITS.md`, `Audit/prereg_audit.py`
- **Verdict:** **`FREEZE AFTER FIXES`**

Do **not** freeze as drafted. Form 1 (same-answer batching) and Form 2 (driven-walk / r-RESPA different-answer) are kept cleanly apart throughout, and the six-workload structure is salvageable in one pass of fixes. However, six freeze-blockers (`B1`–`B6`) and ten must-fixes (`M1`–`M10`) prevent `FREEZE` until resolved and until `python3 Audit/prereg_audit.py conformance/omega/WORKLOADS1_STAKE.md` prints `ADMITTED` on a `Frozen YYYY-MM-DD` header.

---

## Axis-by-Axis Assessment

1. **Two forms kept apart (Form 1 vs Form 2):** **Pass with one clarification (`M4`/`m4`).** Section 0 (`lines 24-39`), Section 1 (`lines 43-58`), and `S1`–`S6` keep bit-identical batching (halo expansion, record cadence at final state/sparse checkpoints, launch batching, device-resident vectors) separate from driven-walk subcycling (`S4`) and r-RESPA approximation (`S5` explicitly separates its bit-identical `compute_forces()` timing split from future r-RESPA trajectory/energy-drift staking). In `S4`, fused vs separate launches for fixed `m` (Form 1 launch batching of a Form 2 operator) needs an explicit bit-identity check and unambiguous choice in `c_extra` (`B6`, `m4`).
2. **Lean `witness:` names and hypotheses (`Drive.lean`):** **Needs fixes (`M1`).** All five named Lean identifiers (`front_le_reach`, `mTickEquiv`, `m_tick_slab_perm`, `m_tick_slab_bulk`, `slab_perm`) exist in `Drive.lean`, and `witness: none (...)` matches `Audit/prereg_audit.py`. However, `S1` confuses half-cells with whole planes in `front_le_reach`'s constructed hypothesis, `S4` cites `slab_perm` without constructing `slabFn`, and `S4` omits the hop size `z`, bulk-margin check, reflecting-wall rule at `f = 1.0`, and explicit bijection check (`B6`, `M1`).
3. **Gates, controls, plants, branches:** **Blocked (`B1`, `B4`, `B5`, `B6`, `M2`, `M3`).** `G7` contradicts `P2` (`h - 1` vs `h = 0`) and lacks a plant for `S6c`; `S6a` and `S6b` have no controls, no `G1` entries, and no plants; `G3` and `G4` have pass-through loopholes on noisy or throttled runs; `S4` has no plant; `P1`, `P3`, `P4`, `P5` omit key conditions from their `FAILS` clauses.
4. **Underived tolerances and `CLAUDE.md` "The maximal":** **Needs fixes (`M2`, `M7`).** `0.75..0.87` (`S4`), `1e-13` (`G2`), and `1.05` (`G3`) are asserted without derivation (`CLAUDE.md:103`). Explicit hedge words are largely absent, but `(cited from memory until opened)` (`lines 29, 38, 211`) violates `CLAUDE.md:63` ("no disclosures of what was not read on a page") and `M-SCREEN-SCOPE-UNSTATED`.
5. **Prior art and provenance:** **Needs fixes (`M7`, `M8`).** External references marked "cited from memory until opened" must be opened/verified against `PRIOR_ART.md` before freeze; `gpu_run.fixed.sh` has no path and a truncated sha256 (`be3d0dda...`), and branch citations lack pinned commit hashes (`M-STALE-INSTRUMENT`, `M-PROVENANCE-OVERREACH`).
6. **Subtle measurement flaws:** **Blocked (`B2`, `B3`, `B6`, `M4`, `M5`, `M6`).** CPU timings violate `M-PLACEMENT-LOTTERY` (`MISFITS.md:50`) completely; cross-device bit-identity gates conflict with `M-DEVICE-CLASS` unless FMA/transcendentals/reduction order are strictly matched; `S3` `axpy` sync pattern and `s_launch(L)` are undefined; `S5` `12`-atom `Instant` overhead and `far_eval == 0` risk false `G3`/`G5` failures; `S1` event/sync placement and intra-GPU vs multi-GPU regime must be pinned.

---

## Blockers (`B1`–`B6`)

### B1. `G7` vs `P2` contradiction (`h - 1` vs `h = 0`), and missing `G7` plant for `S6c`
- **Where:** `lines 289-291` (`G7`), `lines 305-310` (`P2`), `lines 251-255` (`S6c`).
- **Defect:** `G7` requires that "in S1 (and S6c), shrinking the halo by 1 cell below the cone bound (`h - 1`) produces nonzero bit differences (`diffs >= 1`)". `P2` instead runs `--plant-no-halo` (`h = 0`), not `h = z - 1 = 1` plane! Testing `h = 0` cannot catch an off-by-one bug where a 1-plane halo accidentally passes (`diffs == 0`) or where the initial state only exercises 1-plane reach. Furthermore, Section 5 contains **no plant** for `S6c` (`holon-mesh`), even though `G7` explicitly covers `S6c`.
- **Required fix:**
  1. Change `P2` to `--plant-halo-depth 1` (`h = z - 1 = 1` plane at `S_2(2)` on `n = 64`, `S = 4`), verifying `diffs >= 1` against `S = 1`.
  2. Add plant `P6` for `S6c` (`holon-mesh`, `n = 2`, `h = n * r - 1 = 1` against `Reference`), naming its carrier, nonzero sector (`diffs >= 1`), and failing outcome (`diffs == 0`).

### B2. CPU measurements and host `t_wall` violate `M-PLACEMENT-LOTTERY`
- **Where:** `line 71` (`M-PLACEMENT-LOTTERY` row), `lines 185-193` (`S4a`), `lines 217-220` (`S5`), `lines 253-254` (`S6c`), `lines 110, 160, 169` (`t_wall`).
- **Defect:** `line 71` claims to discharge `M-PLACEMENT-LOTTERY` using `<= 4` threads, `/proc/loadavg`, and medians. `MISFITS.md:50` (`M-PLACEMENT-LOTTERY`) explicitly establishes that on this heterogeneous `i9-13900HX` box (P-cores `0–15` with SMT vs E-cores `16–31`), **unpinned `Instant` wall-clock medians flip verdicts and are confounded by core heterogeneity, SMT siblings, and frequency scaling**. `MISFITS.md:50` also explicitly cites `holon_md::WorkerPool` failing non-monotonically on this machine under unpinned contention.
- **Required fix:**
  1. Pin every single-thread CPU capture (`S4a`, `S5` 1-thread) via `taskset` / `sched_setaffinity` to a declared **E-core** (and optionally report a P-core check separately, never mixed).
  2. Declare the exact pinned core IDs and core class for multi-thread captures (`S5` 4-thread, `S6c` 4-thread; e.g., 4 E-cores `16–19` or 4 uncontended physical P-cores without SMT siblings) and pin host threads in `S1`/`S3`/`S4b` `t_wall` captures.
  3. Record `/sys/devices/system/cpu/cpuN/cpufreq/scaling_cur_freq` and `/proc/loadavg` at start and end of every capture.
  4. Gate single-thread CPU captures (`S4a`, `S5` 1-thread) on CPU time (`CLOCK_THREAD_CPUTIME_ID` / `/proc/self/stat` 14+15) alongside wall clock, failing or voiding if descheduling inflates wall over CPU time beyond `G3`'s band.

### B3. Cross-device bit-identity gates violate `M-DEVICE-CLASS` unless arithmetic parity is constructed
- **Where:** `line 70` (`M-DEVICE-CLASS`), `lines 171-172` (`S3` `vec dot`), `lines 195, 274` (`S4` / `G2` GPU vs CPU referee).
- **Defect:** `line 70` claims "no cross-device bit or timing transfer is claimed", yet `line 171` requires GPU `vec dot` to match a CPU `f64` reference bit-for-bit, and `G2` (`lines 195, 274`) requires the GPU line kernel (`-fmad=false`) to match the CPU Rust line referee bit-for-bit. By `M-DEVICE-CLASS` (`MISFITS.md:45`), GPU block-partial parallel reduction vs sequential CPU `dot`, and x86 Rust FMA/transcendentals (`sin`/`cos`) vs CUDA `-fmad=false` `sm_89`, routinely differ in trailing bits even when mathematically identical to `~1e-15`, causing false `G1`/`G2` reds.
- **Required fix:** Choose one explicitly for each:
  - For `S3` `vec dot`: compare GPU `vec dot` bit-for-bit against a **CPU reference executing the exact same block-partial reduction tree** with FMA disabled (`-C target-feature=-fma`), or check GPU `vec dot` against GPU deterministic tree within-device and verify against CPU sequential `f64` within a derived ULP bound (`<= N * 2^-52`).
  - For `S4` / `G2`: if cross-device bit-identity is kept (`CLAUDE.md:111`), specify that both Rust CPU and CUDA GPU compute with FMA disabled (`-C target-feature=-fma` and `-fmad=false`), identical parenthesized real/imag arithmetic order, and host-precomputed `f64` coin constants (never independent device vs host `sin`/`cos` calls); otherwise restrict `0`-bit diff to within-device (`m = 1` vs free walk; fused vs separate) and gate GPU-vs-CPU agreement by the derived `1e-13` bound.

### B4. Missing controls, missing `G1` coverage, and missing specs in `S3` and `S6`
- **Where:** `lines 159-172` (`S3`), `lines 239-255` (`S6a`, `S6b`, `S6c`), `lines 269-272` (`G1`).
- **Defect:**
  1. `S6a` (`GpuTwoSite`) and `S6b` (`GpuLanes`) define **zero controls**, **zero `FAILS` criteria** (`M-CONTROL-CANNOT-FAIL`), **zero `G1` entries**, **zero `R`/warmup/call counts**, **zero share formulas**, and (for `6a`) **zero concrete `CompactPlan` bond dimensions `D`**.
  2. `S3` items 1 (`fold` across shapes) and 2 (`vec dot` vs CPU) have controls on `line 171` that are **omitted from `G1`** (`lines 269-272`), and `S3` `vec axpy` has **no control at all**.
  3. `S6c` (`holon-mesh`) is in `G1`, but `G1` does not state that bit-identity against `Reference` holds at **all** tested `n in {1, 2, 4}`, and `S6c` defines neither the formula for halo-exchange share nor how multi-thread barrier wait vs copy time is attributed.
- **Required fix:**
  1. Add explicit bit-identity controls (with `FAILS if diffs > 0`), `R = 9`, warmup count, call count, system sizes (`D` values for `6a`), and exact share formulas for `S6a`, `S6b`, and `S6c`.
  2. Add `S3` (`fold`, `vec dot`, `vec axpy`), `S6a`, `S6b`, and `S6c` (`n = 1, 2, 4`) explicitly to `G1`.

### B5. Gate-failure bypass loopholes in `G3` and `G4`, plus `G3` conflict with valid zero sectors
- **Where:** `lines 72, 276-282` (`G3`, `G4`), `line 113` (`S1` `S=1`), `line 229` (`S5` `12`-atom).
- **Defect:**
  1. `G3` (`lines 277-278`): If `IQR / median > 0.15` even after repeating under quiet load, the run is only "marked noisy and flagged" — `IQR / median > 0.15` is **not** in `Fails if ...`. Unboundedly noisy captures still print `G3 GREEN`.
  2. `G4` (`lines 280-282`): `line 72` mentions logging `0xEC` throttle flags and retrying/marking "lower-bound", while `G4`'s `Fails if ...` checks only `peak temperature >= 83 C` and other processes. An RTX 4090 Laptop GPU can power- or clock-throttle (`0xEC != 0`) well below `83 C` and still pass `G4 GREEN`.
  3. `G3` fails `if median <= 0` for "every primary component median". Yet `S1` `S = 1` has `t_halo = 0`, `S1` `t_launch = max(0, ...)` can hit `0` at `n = 256` under event jitter, and `S5` at `12` atoms can legitimately have `far_eval == 0` / `t_other == 0`!
- **Required fix:**
  1. Make `G3` **FAIL** (or mark the row **`VOID`**, never `GREEN` / scored) if `IQR / median > 0.15` after the quiet-load retry.
  2. Make `G4` **FAIL** (requiring retry) if any `0xEC` thermal/power throttle bit is nonzero during the timed capture.
  3. Explicitly list which positive-work components `G3` applies to (excluding control `t_halo = 0` on `S = 1` and inactive sectors explicitly exempted in `S5`).

### B6. Undefined metrics and ambiguous graded targets (`S3`, `S4`)
- **Where:** `lines 163-168` (`S3`), `lines 184-207` (`S4`).
- **Defect:**
  1. `S3` item 3 (`line 168`) refers to `s_launch(L)` without **ever giving its formula**, and splits `8,192` records across `L in {1, 2, 5, 20}` where `5` and `20` do **not** divide `8,192`. It also leaves unstated whether the `L` launches execute async-pipelined on one stream or individually host-synced.
  2. `S3` item 2 (`vec axpy`, `line 164`) has no per-call D2H sync; averaging 20 async pipelined launches yields ~1–5 us/call gap while per-call `cudaDeviceSynchronize()` yields ~20–60 us/call. Which is measured is unstated, and `vec axpy` has no prediction.
  3. `S4` (`lines 190-191, 204-207`): `c_extra = (T(m) - T(1)) / ((m - 1) * T(1))` at `f = 1.0` does not state:
     - whether `T(m)` is the **fused one-kernel** run or the **separate-launch** run;
     - which `(device, mode, n, m)` row(s) fire `B4-CHEAPER / B4-MATCH / B4-DEARER` (notice `lines 202-203` predict `< 0.81` at small size and `0.81..1.00` at `n = 4096, B = 256`);
     - whether the fused GPU kernel keeps lines in shared memory (`n = 512` = 16 KiB fits in SMEM; `n = 4096` = 128 KiB spills to L2/DRAM!) or global memory;
     - the hop size `z`, coin operator, initial state `psi_0`, `[a, b)`, and whether `f = 1.00` places reflecting walls at `0` and `n` (`mTickEquiv`) vs periodic wrap.
- **Required fix:**
  1. Define `s_launch(L) = (T_wall(L) - T_wall(1)) / T_wall(L)`, use exact divisors `L in {1, 2, 4, 16}` (or state remainder split), specify async-pipelined vs per-call synced for both `PRICE-FORM-2` and `vec axpy`, and state predictions for `vec axpy`.
  2. Fully specify `S4`: `z`, coin, non-trivial `psi_0`, `[a, b)` for each `f` with reflecting walls at `0, n` for `f = 1.0`, SMEM vs DRAM buffer rule, separate `c_extra` formulas for fused vs separate launches, and explicitly state that every `(device, launch_mode, n, m)` row at `f = 1.0` fires one `B4-*` branch independently (or designate the primary graded row).

---

## Must-Fixes (`M1`–`M10`)

### M1. Fix Lean `witness:` hypotheses (`Drive.lean`)
- **Where:** `lines 43-56`, `lines 101, 105, 119, 124`.
- **Issue:**
  - `line 46` states `S1` axis-2 sub-steps have reach `r = z` with `z = 1` or `2` **half-cells**, whereas `S_2(2)` (`lines 101, 105, 119, 124`) uses a **2-plane (whole-cell)** halo (`4 * 2 * 2 * 64^2 * 32 B = 2 MiB`). `Drive.lean` measures reach in half-cells on 1D `ℤ × Bool`. Also `line 47` claims `h >= sum r_i` checked against `h = r` single-step exchange, whereas `S1` only implements `h = z = 2` (single axis-2 step per frame, compared against `S = 1`, not `h = r`) because `S_0, S_1` have reach `0` along axis 2 (`onsite_front_zero`).
  - `line 52` lists `witness: slab_perm` (`Drive.lean:472`, the `slabFn` doubled-hop first construction), which `S4` never constructs (`S4` only constructs `mTickEquiv` on lines `185-186`).
  - `m_tick_slab_bulk` (`Drive.lean:1093-1094`) requires `a + |m| z + 2 z <= y` and `y + |m| z + 2 z < b` (`b - a > 2(|m| + 2)z`), which must be verified for `(n = 512, f = 0.25, m = 4)` once `z` is stated; and `line 55-56` ("verifying norm preservation and bijection") must state how site-bijection is checked (index-map permutation test + `U_(-1) ∘ U_1 = id` in bulk), since norm check only verifies unitarity.
- **Fix:** Correct `half-cells` -> `planes (lattice cells along axis 2)` on `line 46`, cite `onsite_front_zero` for `S_0, S_1` on axis 2, note 1D axis-projection for `S1`/`S6c`, drop `slab_perm` (or add a `slabFn` test), and specify the `z` / bulk-margin / bijection check in `S4`.

### M2. Derive all tolerances (`0.75..0.87`, `1e-13`, `1.05`) and fix `G2` baseline norm check
- **Where:** `lines 205-207` (`S4` branches), `line 273` (`G2`), `line 279` (`G3`).
- **Issue:** Per `CLAUDE.md:103`, "Tolerances are derived, never widened by hand."
  - `0.75..0.87` (`0.81 +/- 0.06`) in `S4` is an underived band around `C = 16`'s `0.81` (ignoring `C = 64`'s `0.675`, even though `S4` has no `C = 16` cell vector).
  - `1e-13` in `G2` is un-derived, and checking `|1 - sum |psi|^2|` assumes initial norm `1.0` to `~1e-16`.
  - `1.05` in `G3` is un-derived (especially tight at `n = 64` or `12` atoms where timer/sync overhead is `O(1–5%)`).
- **Fix:** Derive `1e-13` explicitly from worst-case/RMS IEEE-754 `f64` rounding over `200 * 4` steps + `n = 4096` reduction and check `|sum |psi_T|^2 - sum |psi_0|^2|` with verified initial normalization; derive `G3`'s sum ratio from measured timer/sync cost; derive or justify `B4-MATCH` bounds from `G3`'s `15%` stability band or drop the un-derived `0.75..0.87` band in favor of one-sided comparison against `0.81` and `0.675` with `G3` error bars.

### M3. Complete `P1`–`P5` failure clauses, fix `G6` wording, and add missing `S4` plant
- **Where:** `lines 286-288` (`G6`), `lines 297-329` (`P1`–`P5`).
- **Issue:**
  - `P1` (`lines 301 vs 304`): states `t_work` unchanged `within 5 %`, then `FAILS if t_work shifts by more than 10 %` — inconsistent!
  - `P3` (`lines 311-317`): (a) does not verify `cycles_EVERY_clean - cycles_END > 0` before multiplying by `2.5` (a negative/zero clean difference would make `P3` pass vacuously, `M-CONTROL-CANNOT-FAIL`); (b) omits `END_ONLY` invariance (`<= 10 %`) from `FAILS`; (c) repeating the exact same store `rec[idx] = val` 5x in CUDA `-O3` invites dead-store elimination or write-combining compression below `2.5x`.
  - `P4` (`lines 318-324`): omits `t_kern` invariance (`<= 10 %`) from `FAILS`, does not specify which `S3` instrument and size (`B` or `N`) runs `P4`, and does not state that the `500 us` sleep is **per call** (not once per 20-call batch).
  - `P5` (`lines 325-329`): omits `t_pair` invariance (`<= 10 %`) from `FAILS`.
  - `G6` (`lines 286-288`): says "shifts the measured **share** ... by at least `50 %` of the planted **delay size**" (mixing dimensionless share with seconds/multipliers), whereas `P1, P3, P4, P5` check the **sector time/cycles/delta**.
  - `S4` has no plant (neither a wall spin-flip removal plant for `G2` nor an inner-step delay plant for `c_extra`).
- **Fix:** Align `P1` to `5 %` (or `10 %`), add all invariance/positivity conditions to `FAILS`, prevent dead-store elimination in `P3` cleanly (e.g., strided/volatile store verified in PTX or distinct offset without altering clean `EVERY_TICK`), specify `P4`'s target instrument/size and per-call placement, fix `G6` to refer to sector timing/cycles, and add a `G2`/`S4` plant (`P7`).

### M4. Clarify `S1` sync/event placement, boundary conditions, initial state, and single-GPU vs multi-GPU scope
- **Where:** `lines 105-129` (`S1`).
- **Issue:**
  - `S1` does not state whether `t_ckpt`'s D2H copy is synchronous or async-followed-by-`cudaStreamSynchronize`, nor confirm that `cudaEventElapsedTime` is called *after* `t_wall` ends (calling it inside the frame loop contaminates `t_wall`).
  - `lines 119, 124` (`4 * 2 * 2 = 16` planes total across 4 slabs) assume **periodic** axis-2 boundaries, which is never stated.
  - `S1` does not specify a non-uniform initial state with nonzero axis-2 gradients across slab cuts (required so `G1`/`P2` cannot pass trivially on uniform states).
  - `lines 128-129` conclude "deeper halos are unnecessary at production box size (`n = 256` / `512`)" from **intra-GPU** slab D2D copies (`~400 GB/s`), which is an `M-IDLE-CALIBRATED-TIMEOUT` regime hazard if applied to multi-GPU PCIe/NVLink (`~25 GB/s`, where 32 MiB takes `~1.3 ms`, ~10% of frame time).
- **Fix:** Pin the sync/event placement, state periodic axis-2 BC and non-uniform `psi_0`, and scope `line 128-129` explicitly to **single-GPU** Lane B slab copies.

### M5. Fix `S2` `clock64()` aggregation, warmup, `compile-time vs runtime`, and `G1` exclusion of `clk`
- **Where:** `lines 140-155` (`S2`).
- **Issue:**
  - `line 146` says "across the 38 active SMs" (conflating 38 thread blocks / TPCs with SMs on a 76-SM RTX 4090 Laptop GPU) and does not state whether each block reads `(clock64_end - clock64_start) / T` around the whole loop (mandatory, to avoid per-tick timer inflation and cross-SM clock mismatch) or whether capture time takes the `max` (wall bottleneck) vs `median` across the 38 blocks.
  - `line 142` leaves "compile-time or runtime" undecided (changing inner-loop branch instructions).
  - Warmups (`line 96`) must run *within each GPU process* before `clock64()` capture to avoid P-state clock ramp and cold cache bias.
  - `array_walk2.cu` writes `clk` alongside `|psi|^2` (`line 134`); `G1` (`line 148-149`) must compare `psi` and `|psi|^2` in `rec`, excluding `clk`, and define the final slot index for `SPARSE_50` (`T = 600` -> `t = 599`, not divisible by 50).
- **Fix:** State per-block end-to-end `clock64()` delta, specify `max` (and report `median`) across the 38 blocks, choose compile-time mode, specify 2 warmup launches per capture process, exclude `clk` from `G1`, and specify `SPARSE_50` slot layout.

### M6. Resolve `S5` (`workloads_md_split`) 12-atom `far_eval == 0` / timer overhead / `t_other` / trajectory ambiguities
- **Where:** `lines 212-231` (`S5`).
- **Issue:**
  - `far_eval > 0 where enabled` (`line 229`) conflicts with `G5` (`Fails if any work count equals 0`) if all 12 atoms in `waterquench.rs` sit within the short-range/3-body cutoff.
  - At 12 atoms, bracketing 5 stages per step with `Instant::now()` executes 6–10 syscalls per microsecond-scale step, risking timer inflation `> 5 %` (`G3` failure) or `median <= 0` on empty sectors.
  - `s_slow = (t_3body + t_far + t_nb) / t_total` puts `t_other` (`many_body + field + seam`) in `t_total` without justifying why `t_other` is classified as fast.
  - `rebuild_neighbours()` (`t_nb`) cadence is unstated (static geometry skipping rebuild -> `t_nb ~ 0`, vs forced rebuild every step -> overstates amortized Verlet-skin rebuild cost), the 192-atom (`64 H2O`) initial geometry is unspecified, and `examples/workloads_md_split.rs` assumes `rebuild_neighbours()` / `accumulate_*()` are `pub` (if private in `holon-render`, specify how timing hooks are exposed without editing certified code).
- **Fix:** Explicitly check/exempt `far_eval` and `t_other` at 12 atoms if inactive; specify static-vs-NVE `rebuild_neighbours()` rule and deterministic 192-atom geometry; justify `t_other` classification; and state whether stage timing uses per-stage loops or in-step accumulators with calibrated timer floor.

### M7. Resolve unread prior-art notes (`CLAUDE.md:63, 119`, `M-SCREEN-SCOPE-UNSTATED`)
- **Where:** `lines 28-29, 37-38, 210-211`.
- **Issue:** Writing `cited from memory until opened; not in PRIOR_ART.md` violates `CLAUDE.md:63` ("no disclosures of what was not read on a page") and `CLAUDE.md:119` (search `PRIOR_ART.md` before finalizing), and `not in PRIOR_ART.md` without search scope contacts `M-SCREEN-SCOPE-UNSTATED` (`MISFITS.md:69`).
- **Fix:** Before freezing, open/verify Ding & He (2001), Demmel et al. (2008), and Tuckerman, Berne & Martyna (1992), check `PRIOR_ART.md` (and `CIRISOntology` if applicable) and state the exact scope searched, and remove the `"cited from memory until opened"` disclosures.

### M8. Pin provenance of `gpu_run.fixed.sh` and branch citations (`M-STALE-INSTRUMENT`, `M-PROVENANCE-OVERREACH`)
- **Where:** `lines 10-11, 72, 103-104, 133, 136-137, 281, 337`.
- **Issue:** `gpu_run.fixed.sh (sha256 be3d0dda...)` lacks a repository/filesystem path and gives a truncated hash, and `omega/array-drive1-run`, `kernel/ripples-lanes`, `kernel/lane-w`, `omega/ripples-reads`, `unify/price-form2-run` are cited by mutable branch names without commit hashes.
- **Fix:** Give the full path and full 64-hex sha256 for `gpu_run.fixed.sh`, and pin the exact git commit SHAs beside referenced branches.

### M9. Address `M-VOLUME-SCALE` gap on `S6a` and `S6c`
- **Where:** `line 77`, `lines 241-255`.
- **Issue:** `line 77` restricts `M-VOLUME-SCALE` to Candidates `1–5`, yet `S6a` explicitly predicts dependence on bond dimension `D` (`small D` vs `large D`) without listing two `D` sizes, and `S6c` tests only one grid size (`64 x 64`).
- **Fix:** Specify at least two `D` sizes for `S6a` and two grid sizes (e.g., `64 x 64` and `256 x 256`) for `S6c`, and include `S6` in `line 77`.

### M10. `Audit/prereg_audit.py` freeze transition and `*_STAKE.md` / `S*` tracking gap
- **Where:** `lines 1-6`, `lines 79, 99, 131, 157, 182, 209, 239` (`Audit/prereg_audit.py:63-66, 223, 284-285, 318`).
- **Issue:**
  1. `Audit/prereg_audit.py` runs `text_checks()` (`M-CONTROL-CANNOT-FAIL`, `M-BASELINE-STARVED`, `M-BOUND-HYPOTHESIS-UNMET`) **only** when `freeze_date()` matches `Frozen YYYY-MM-DD`. Changing `DRAFT 2026-12-09` to `Frozen YYYY-MM-DD` before running the final audit is mandatory.
  2. `Audit/prereg_audit.py:318` maps `*_RESULTS.md` to `*_PREREG.md` (missing `*_STAKE.md`), and `STAKE_ROW` (`line 223`) only matches `- **G/R/B/S<n>...**` list items, not `### S1.` headings. Thus `M-VERDICT-DROPS-A-STAKE` will not automatically check `S1`–`S6c` in `WORKLOADS1_RESULTS.md`.
- **Fix:** Change `DRAFT` to `Frozen YYYY-MM-DD` at freeze time before running `prereg_audit.py`, and add a `- **S1**`..`- **S6c**` bulleted stake summary (or verify `--survey` / explicit grading of every `S1`–`S6c` sub-row in `WORKLOADS1_RESULTS.md`).

---

## Should-Fixes / Minor (`m1`–`m5`)

- **m1 (`S1` byte-traffic ratio, `line 124`):** `32 / 5120 = 0.6 %` divides one-way halo bytes (`32 MiB`) by read+write compute bytes (`5120 MiB`). Read+write halo traffic is `64 MiB` (`64 / 5120 = 1.25 %`), still inside the `0.6 % to 2 %` band; state both consistently.
- **m2 (Negative share edge case, `lines 89-95, 147, 162`):** Noise or slight overhead can yield `s_rec < 0` (`cycles_END > cycles_EVERY`) or `t_wall < t_kern`. State whether negative values are reported raw and flagged/classified under `B-LOW` (when within `G3` noise) rather than silently breaking `s in [0, 1]`.
- **m3 (Per-row branch assignment rule, `lines 89-95`):** State explicitly that each `(candidate, sub-instrument, system size)` row receives its own `B-LOW`/`B-MID`/`B-HIGH` (or `B4-*`) verdict in `WORKLOADS1_RESULTS.md`.
- **m4 (`S4` Form 1 bit-identity check):** Add an explicit check in `S4` / `G2` that for fixed `m in {2, 3, 4}`, the fused one-kernel `U_m` and `m`-launch separate `U_m` agree bit-for-bit on GPU.
- **m5 (Uniform warmup wording):** `lines 169, 192, 218, 254` mention "after warmup" without repeating the count from `line 96` (`2` warmup iterations); clarify `2` warmup runs **per capture process** consistently across `S1`–`S6`.
