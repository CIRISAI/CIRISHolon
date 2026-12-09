# WORKLOADS-1 stake (DRAFT 2026-12-09): where batching the walk's steps pays, measured

DRAFT 2026-12-09, committed alone before any timing harness is built or any staked timing is read.
After one blind adversarial review by a fresh agent and one pass of fixes, this document will be
frozen only after `python3 Audit/prereg_audit.py conformance/omega/WORKLOADS1_STAKE.md` prints
`ADMITTED`.

## 0. Scope, rule, and two forms kept apart

ARRAY-DRIVE-1 amendments 7 and 8 (`conformance/omega/array_drive1/discover/DIAL_FIRST.md` on
`omega/array-drive1-run`) measured on the RTX 4090 Laptop GPU's 38 processor pairs that an extra
step of a driven block costs `0.81` of a plain tick at `C = 16` cells per position and `0.675` at
`C = 64`, constant across `m = 2, 3, 4` steps per outer tick, because an extra step skips both the
outside neighbour exchange and the per-tick weight record. The front arrives in `0.852` of the
undriven chip time at `m = 4`. The ceiling of that gain is `1 - 0.81 = 19 %` at `C = 16` and
`1 - 0.675 = 32.5 %` at `C = 64`. This is batching — subcycling in time (Berger and Oliger 1984,
credited in `PRIOR_ART.md` C50). It is not a claim of computing faster than classical computing.

**The rule tested here:** the ceiling of the gain from batching steps on any workload is the share
of one step's cost spent on (i) neighbour exchange, (ii) writing or downloading a record, or (iii)
a launch's fixed round-trip overhead. This campaign measures that share on six workload classes,
states each ceiling with its measured number, and decides which are worth building.

**Two forms, kept apart on every row:**
1. **Same answer (bit-identical).**
   - A halo `h` cells deep stays exact for `h` hops by the hard cone (`Drive.lean`, `front_le_reach`),
     so a slab can exchange once every `h` sub-steps with zero bits changed. Prior art: ghost-cell
     expansion and communication-avoiding stencils (Ding and He 2001; Demmel, Hoemmen, Mohiyuddin
     and Yelick 2008 — cited from memory until opened; not in `PRIOR_ART.md`).
   - Eliding per-tick record writes when a stake reads only the end state or sparse checkpoints, or
     batching launches / keeping vectors resident on the device without changing reduction order,
     preserves every output bit.
2. **Different answer by design (driven walk or approximation).**
   - A block stepped behind reflecting walls (`Drive.lean`, `mTickEquiv`, `m_tick_slab_perm`)
     computes the driven walk, a different physical evolution by design (Berger and Oliger 1984,
     `PRIOR_ART.md` C50).
   - Sub-stepping fast molecular forces inside slow forces (r-RESPA: Tuckerman, Berne and Martyna
     1992 — cited from memory until opened; not in `PRIOR_ART.md`) is a numerical approximation
     whose ceiling comes with a trajectory and energy-drift error that must be staked separately.

## 1. Spine witnesses and constructed hypotheses

- `witness: front_le_reach` (`lean/CIRISHolon/Drive.lean`): Steps of reach `r_0, ..., r_{n-1}`
  compose to reach at most `r_0 + ... + r_{n-1}` half-cells.
  - **Hypotheses constructed:** each box sub-step on axis 2 in Candidate 1 has reach `r = z`
    (with `z = 1` or `2` half-cells), and each colour sweep in `holon-mesh` (Candidate 6c) has
    reach `r = 1`; the timing harnesses construct a halo of depth `h >= sum r_i` planes/cells
    around each slab and check bit-equality against single-step exchange (`h = r`).
- `witness: mTickEquiv` (`lean/CIRISHolon/Drive.lean`)
- `witness: m_tick_slab_perm` (`lean/CIRISHolon/Drive.lean`)
- `witness: m_tick_slab_bulk` (`lean/CIRISHolon/Drive.lean`)
- `witness: slab_perm` (`lean/CIRISHolon/Drive.lean`): The doubled-hop slab and the `m`-tick slab
  with reflecting walls are bijections of the sites; a site deep inside moves `m z` per outer tick.
  - **Hypotheses constructed:** Candidate 4 constructs `a < b`, `0 <= z <= b - a`, and reflecting
    wall boundaries on `[a, b)` for `m in {1, 2, 3, 4}` on both the CPU line referee and the GPU
    line kernel, verifying norm preservation and bijection before reading timings.
- `witness: none (Candidates 2, 3, 5, 6a, 6b measure host/device record, launch, and force-split
  timings; no new physical theorem is claimed beyond the arithmetic identity of batching.)`

## 2. Registered misfits contacted

**misfits:** M-DEVICE-CLASS, M-PLACEMENT-LOTTERY, M-IDLE-CALIBRATED-TIMEOUT, M-PLANT-OBS,
M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-BOUND-HYPOTHESIS-UNMET, M-STALE-INSTRUMENT,
M-PROVENANCE-OVERREACH, M-VOLUME-SCALE, M-SPINE-UNREAD, M-VERDICT-DROPS-A-STAKE,
M-VACUOUS-SUCCESS, M-FOREIGN-DOMAIN-CORROBORATION, M-BARE-CHARGE, M-HOMOG, M-LOOP-BLIND,
M-CHEAPER-THAN-ITS-PRICE, M-BASELINE-STARVED.

| id | how this stake discharges it |
|---|---|
| M-DEVICE-CLASS | Every GPU timing is taken on one device class (this machine's RTX 4090 Laptop GPU, sm_89) with `-fmad=false`; no cross-device bit or timing transfer is claimed. |
| M-PLACEMENT-LOTTERY | CPU timings (Candidates 4a, 5, 6c) use bounded threads (`<= 4`), report `/proc/loadavg` at start and end, and take medians of repeated captures rather than single wall-clock draws. GPU timings separate device kernel time (`cudaEventElapsedTime` / `clock64()`) from host wall clock. |
| M-IDLE-CALIBRATED-TIMEOUT | Every GPU capture runs through `gpu_run.fixed.sh` (sha256 `be3d0dda...`) inside `flock /home/emoore/CIRISHolon/.claude/gpu.lock` via `grace-sched`, starts at or below 70 C with zero other compute processes (`nvidia-smi`), and logs peak temperature and throttle flags (`0xEC` mask). A capture with nonzero thermal/power throttle flags is retried or marked lower-bound per `gpu_run.fixed.sh`. |
| M-PLANT-OBS, M-PLANT-SECTOR | Every timing gate has a planted delay or planted halo fault (section 5) whose carrier is nonzero in the exact sector the gate reads. |
| M-CONTROL-CANNOT-FAIL | Every control and plant in sections 4 and 5 states the exact numeric outcome that counts as FAILING. |
| M-BOUND-HYPOTHESIS-UNMET | Section 1 states the exact hypotheses of `front_le_reach` and `m_tick_slab_perm` constructed by each harness. |
| M-STALE-INSTRUMENT, M-PROVENANCE-OVERREACH | Every result row records the exact git commit hash, binary/kernel path, and file sha256; no certified kernel or pinned file is altered. |
| M-VOLUME-SCALE | Candidates 1, 2, 3, 4, and 5 each measure at least two system sizes to separate fixed overhead from volume-scaling work. |
| M-SPINE-UNREAD | `Drive.lean` (`front_le_reach`, `mTickEquiv`, `m_tick_slab_perm`, `slab_perm`) was read in full before drafting; same-answer halo batching and driven-walk subcycling are never conflated. |
| M-VERDICT-DROPS-A-STAKE | Every stake ID (`G1`..`G7`, `S1`..`S6`) receives an explicit verdict in `WORKLOADS1_RESULTS.md`. |
| M-VACUOUS-SUCCESS | Every timing capture logs its work count (cells stepped, ticks, launches, pairs/triples evaluated) and a checksum/norm verifying non-trivial work was executed. |
| M-FOREIGN-DOMAIN-CORROBORATION, M-BARE-CHARGE | Candidate 5 measures forces within this repository's `holon-render::Sim::compute_forces` (neutral tabulated pair, 3-body, and far-pair sectors; no bare charge in the force law), never transferring textbook charged-water Ewald ratios. |
| M-HOMOG | Candidate 5 measures both the 12-atom box (`waterquench.rs` / `B2_PREREG.md`) and a 192-atom (64 H2O) box rather than assuming homogeneous bulk density scaling. |
| M-LOOP-BLIND | Candidate 1 and Candidate 5 time each sub-component separately (compute, halo, launch, checkpoint; pairs, 3-body, far, neighbour list) so opposing effects cannot cancel in one total. |
| M-CHEAPER-THAN-ITS-PRICE | No cost model or core-hour extrapolation is substituted for measured component timings. |
| M-BASELINE-STARVED | Every single-step baseline (`h = 1`, `m = 1`, unbatched launch, per-tick record) runs the exact same initial state and step count with identical history (zero prior-step lag difference) as its batched counterpart. |

## 3. Candidates, instruments, timing methods, predictions, and branches

For every share measurement `s in [0, 1]`, the three mutually exclusive, exhaustive branches on
table cell edges are:
- **`B-LOW`**: `s < 0.05` (under 5.0 %; ceiling too small to justify implementation complexity)
- **`B-MID`**: `0.05 <= s <= 0.20` (5.0 % to 20.0 %; moderate ceiling; build only where bit-safety
  and engineering cost are low)
- **`B-HIGH`**: `s > 0.20` (above 20.0 %; large ceiling; worth building or drafting a spec amendment)

All medians are taken over `R = 9` independent captures after 2 warmup iterations (so the median is
the 5th sorted value; IQR is reported beside every median).

### S1. Candidate 1 — Lanes' device tier on the box (`SPEC_S1X.md` Appendix A, Lane B)
- **Code status:** `SPEC_S1X.md` Appendix A (lines 866–869) specifies Lane B as slabs of whole
  planes along axis 2 with a halo of `z` planes on each side refreshed before every axis-2 sub-step,
  and gate XG7(v) requires equal plane digests at two slab counts. Lane B is unbuilt on all branches
  (`kernel/ripples-lanes`, `kernel/lane-w`, `omega/ripples-reads` implement lanes M, R, C, D, W,
  D-W). Neither `SPEC_S1X.md` nor any certified kernel is modified.
- **Instrument:** standalone CUDA timing harness `workloads_box_halo` (compiled with `-O3 -arch=sm_89 -fmad=false`) implementing the exact Lane B sub-step `S_a(z)` (4 `f64` = 32 bytes/cell, 5 sub-steps/frame: `S_0(1), S_1(1), S_2(2), S_1(1), S_0(1)`), split into `S = 4` slabs along axis 2, at two box sizes:
  - Small box: `n = 64` (`64^3 = 262,144` cells, 8 MiB/buffer, 16 planes/slab).
  - Large box: `n = 256` (`256^3 = 16,777,216` cells, 512 MiB/buffer, 64 planes/slab).
- **Timing method:** per frame (5 sub-steps), CUDA events (`cudaEventElapsedTime`) around (a) the
  5 sub-step compute kernels (`t_work`), (b) the axis-2 halo refresh copies between slabs (`t_halo`),
  (c) the per-frame plane-norm/digest reduction + D2H copy (`t_ckpt`), and host `clock_gettime`
  around the full frame (`t_wall`), giving launch round-trip `t_launch = max(0, t_wall - (t_work + t_halo + t_ckpt))`.
  Measured over 20 frames per capture, `R = 9` captures.
- **Control:** single-slab run (`S = 1`, `t_halo = 0`, same `n` and 20 frames) verifying bit-equal
  final plane digests against `S = 4` (XG7 check). The control FAILS if any plane digest differs
  by even 1 bit between `S = 1` and `S = 4`, or if `S = 4` halo time is negative or zero.
- **Prediction and derivation:**
  - At `n = 64`, one sub-step reads and writes 8 MiB = 16 MiB traffic; at ~400 GB/s effective
    bandwidth that is `~40 us` per sub-step (`~200 us` compute/frame). A 2-plane halo refresh on 4
    slabs moves `4 * 2 * 2 * 64^2 * 32 B = 2 MiB` (`~10 us` + launch ~20 us), plus 5 sub-step
    launches (~30–50 us) and checkpoint (~25 us). Predicted halo share `s_halo` at `n = 64`: `5 %`
    to `15 %` (`B-MID`), and combined `(t_halo + t_launch + t_ckpt) / t_wall`: `15 %` to `35 %`
    (`B-MID` or `B-HIGH`).
  - At `n = 256`, one frame moves `5 * 1024 MiB = 5.12 GiB` (`~12.8 ms` compute/frame). A 2-plane
    halo on 4 slabs moves `4 * 4 * 256^2 * 32 B = 32 MiB` (`~0.16 ms`), so `s_halo ~ 32 / 5120 = 0.6 %`
    to `2 %` (`B-LOW`), and launch overhead (~50 us) is `< 0.5 %` (`B-LOW`).
- **Action rule:** if `s_halo` at `n = 256` fires `B-MID` or `B-HIGH` (`>= 5.0 %`), write a draft
  amendment to `SPEC_S1X` for deeper halos preserving XG7 with its own plant (`h - 1` halo) and
  stop with `LINE STATUS: BLOCKED` for the lead. If `n = 256` fires `B-LOW`, record that deeper
  halos are unnecessary at production box size (`n = 256` / `512`) and note the `n = 64` ceiling.

### S2. Candidate 2 — Record cadence
- **Inventory of device instruments writing per-tick/per-frame records:**
  1. `array_walk2.cu` (`omega/array-drive1-run:engine/crates/holon-gpu/kernels/array_walk2.cu:155-157`):
     writes `rec[((size_t)t * npos + p) * C + i] = |psi|^2` and `clk` every outer tick `t`.
  2. S1X Lane B (`SPEC_S1X.md` Appendix A): per-frame plane digest + norm D2H (measured in S1).
  3. S1X Lanes M, R, C, D, W (`sxm.cu`, `sxr.cu`, `sxc.cu`, `sxd.cu`, `sxw.cu` on
     `kernel/ripples-lanes` and `kernel/lane-w`) and L2GPU (`unify/price-form2-run`): these write
     results once per batch (no per-tick device record within the kernel; Lane R's `OP_PINRHO` is
     host-requested only at checkpoints).
- **Instrument for `array_walk2.cu`:** standalone CUDA harness `workloads_record_cadence` built
  from `array_walk2.cu`'s exact plain-tick loop (`npos = 38` pairs, `-fmad=false`, `T = 600` ticks,
  `C = 16` and `C = 64` cells/position), with a compile-time or runtime record cadence mode:
  - `EVERY_TICK`: writes `rec[t, p, i]` every tick `t = 0..T-1` (matching `array_walk2.cu`).
  - `END_ONLY`: writes `rec[0, p, i]` only at `t = T - 1` (same final state bit-for-bit).
  - `SPARSE_50`: writes `rec` every 50 ticks (`t % 50 == 0` and `t = T - 1`).
- **Timing method:** device `clock64()` median cycles per tick across the 38 active SMs, over
  `R = 9` captures. Share `s_rec = (cycles_EVERY - cycles_END) / cycles_EVERY`.
- **Control:** bit-equality of the final `psi` and final `rec` row between `EVERY_TICK`,
  `SPARSE_50`, and `END_ONLY`. The control FAILS if any final `f64` bit differs.
- **Prediction and derivation:** `DIAL_FIRST.md` measured plain tick = `12,347` cycles at `C = 16`
  and `37,565` at `C = 64`, with extra-step cost `0.81` (`C = 16`) and `0.675` (`C = 64`). Because
  an extra step skips both exchange and record, `s_rec` is bounded above by `19 %` (`C = 16`) and
  `32.5 %` (`C = 64`), and grows with `C` because `rec` writes `C` global doubles per tick while
  exchange is `O(1)`. Prediction: `s_rec` in `5 %..20 %` (`B-MID`) at `C = 16` and `> 20 %`
  (`B-HIGH`) at `C = 64`.

### S3. Candidate 3 — Launch batching
- **Instruments:**
  1. `holon-gpu` `fold` (`engine/crates/holon-gpu/src/gpu.rs`, `GpuBatch::fold_timed`): measures
     CUDA event kernel time (`t_kern`) vs host wall clock (`t_wall`, which includes launch + D2H
     block partials + host lane sum) at `n = 16, k = 8` and branch counts `B in {256, 1024, 8192, 65536, 262144}`.
     Round-trip share `s_rt = (t_wall - t_kern) / t_wall`.
  2. `holon-gpu` `vec` (`engine/crates/holon-gpu/src/vecspace.rs`, `kernels/vec.cu`): measures
     `dot` (includes `memcpy_dtoh` of block partials) and `axpy` (pure device launch) with CUDA
     events vs host wall clock at vector sizes `N in {1024, 16384, 262144, 1048576}`.
  3. XG6 / PRICE-FORM-2 launch-split benchmark: splits a fixed batch of `8,192` heavy double-precision
     records (matching L2GPU's saturated batch size from `L2GPU_NATIVE_RESULTS.md`) across `L in {1, 2, 5, 20}`
     launches, measuring `s_launch(L)` against `L = 1` and verifying bit-identical outputs (XG6).
- **Timing method:** `R = 9` captures per size, each averaging 20 calls after warmup, medians of
  `t_kern` and `t_wall`.
- **Control:** bit-equality of `fold` `Cyc` output across shapes, `vec` `dot` against CPU `f64`
  reference, and `L = 1, 2, 5, 20` outputs bit-identical. Control FAILS on any differing bit.
- **Prediction and derivation:** A CUDA launch + small D2H round trip on Linux takes `~20 to 60 us`.
  - For `fold`: at `B = 256..1,024`, kernel time is `< 20 us`, so `s_rt > 50 %` (`B-HIGH`); at
    `B = 262,144`, kernel time is `~0.5..2 ms`, so `s_rt` falls to `B-LOW` or `B-MID`.
  - For `vec` `dot`: at `N = 1,024..16,384`, kernel time is `< 10 us`, so `s_rt > 50 %` (`B-HIGH`);
    at `N = 1,048,576` (8 MiB read), kernel time is `~40 us`, so `s_rt` stays `B-HIGH` (`> 20 %`)
    because of the per-dot `memcpy_dtoh` sync.
  - For PRICE-FORM-2 (`8,192` points, `~13.7 ms` per batch at `600k pts/s`): `50 us / 13.7 ms ~ 0.36 %`
    (`B-LOW`).

### S4. Candidate 4 — The driven walk where it is the thing wanted (`m`-tick slab)
- **Form:** Different answer by design (`Drive.lean::mTickEquiv`, `m_tick_slab_perm`).
- **Instruments:**
  1. **CPU line referee** (Rust example in `holon-closure`, 1 thread): implements `SPEC_S1X` Appendix A
     / DRIFT-2 `m`-tick slab `U_m = W_slab^(m-1) ∘ W_full` on rings of `n = 512` and `n = 4096`
     half-cells, for `m in {1, 2, 3, 4}` and slab fractions `f in {0.25, 0.50, 1.00}`.
  2. **GPU line kernel** (standalone CUDA harness `workloads_mtick_line`, `-fmad=false`): runs
     `B = 256` independent lines of `n = 512` and `n = 4096` in parallel, comparing `m = 1, 2, 3, 4`
     inside one outer-tick kernel against separate launches, measuring cost per extra step
     `c_extra = (T(m) - T(1)) / ((m - 1) * T(1))`.
- **Timing method:** `R = 9` captures of 200 outer ticks each (CPU `Instant`; GPU `cudaEventElapsedTime`
  and wall clock).
- **Control:** `m = 1` matches plain free walk bit-for-bit; `m = 2, 3, 4` preserves total norm
  `|psi|^2` to `1e-13` and matches the CPU referee bit-for-bit on GPU (`-fmad=false`). Control FAILS
  if norm drift exceeds `1e-13` or if any GPU bit differs from CPU.
- **Prediction and derivation:**
  - On the CPU line and GPU line at slab fraction `f < 1`, each extra step touches only `f` of the
    ring (skipping the `1 - f` exterior), so `c_extra ~ f` (`~0.25` at `f = 0.25`, `~0.50` at
    `f = 0.50`), well below the chip instrument's `0.81`.
  - At `f = 1.0` (whole ring), a single fused kernel skips per-tick launch and record overhead;
    on GPU `c_extra` is predicted `< 0.81` when launch/record share exceeds 19 %, and `0.81..1.00`
    when compute dominates (large `n = 4096`, `B = 256`).
- **Branches for S4 (on `c_extra` at `f = 1.0` against the chip's `0.81`):**
  - `B4-CHEAPER`: `c_extra < 0.75` (lanes pay strictly less per extra step than the chip's `0.81`)
  - `B4-MATCH`: `0.75 <= c_extra <= 0.87` (lanes pay the same range as the chip's `0.81`)
  - `B4-DEARER`: `c_extra > 0.87` (lanes pay more per extra step than the chip's `0.81`)

### S5. Candidate 5 — The water and atom runs (`holon-render::Sim::compute_forces`)
- **Form:** Approximation (r-RESPA fast/slow force splitting, Tuckerman, Berne and Martyna 1992 —
  cited from memory until opened; different trajectory with energy-drift error to stake).
- **Instrument:** Rust timing example in `engine/crates/holon-render/examples/workloads_md_split.rs`
  (read only from git in this worktree, never touching main checkout) running two neutral water
  scenes using `holon-render`'s own tabulated pair + 3-body + far-pair sectors:
  - Small box: `12` atoms (`4 O + 8 H`, `34.6 x 20.8` bohr, matching `waterquench.rs` / `B2_PREREG.md`).
  - Medium box: `192` atoms (`64 H2O` molecules in a 3D periodic box at liquid water density).
- **Timing method:** 1 thread (and 4-thread check with `holon-md` `WorkerPool` where applicable),
  `R = 9` captures of 500 force evaluations after warmup, timing each stage of `Sim::compute_forces`
  separately with `std::time::Instant`:
  1. `t_nb`: `rebuild_neighbours()` (cell list)
  2. `t_pair`: `accumulate_pairs()` (short-range pair forces — fast)
  3. `t_3body`: `accumulate_three_body()` (3-body forces — intermediate/slow)
  4. `t_far`: `accumulate_far()` (long-range B2 far-pair forces — slow)
  5. `t_other`: `accumulate_many_body()` + `accumulate_field()` + `accumulate_seam()`
  Slow-force share `s_slow = (t_3body + t_far + t_nb) / t_total` (upper ceiling if fast pairs are
  sub-stepped inside 3-body + far + neighbour rebuild), and also `s_far = t_far / t_total` reported
  separately.
- **Control:** total force vector from the instrumented split matches `Sim::compute_forces()`
  bit-for-bit, and work counts (`pairs_eval > 0`, `triples_eval > 0`, `far_eval > 0` where enabled)
  are logged. Control FAILS if any force component differs by 1 bit or if any active sector does
  zero work.
- **Prediction and derivation:**
  - At 12 atoms (2D box, few pairs, `O(N^3)` triples small), `accumulate_pairs` and `accumulate_three_body`
    are comparable; predicted `s_slow` in `20 %..80 %` (`B-HIGH`).
  - At 192 atoms (3D liquid box, ~10–30 neighbours per atom within cutoff), 3-body triples scale as
    `O(N * z^2)` and far pairs scale as `O(N^2)`, whereas short-range pairs scale as `O(N * z)`.
    Therefore `t_3body + t_far` dominates `t_total`: predicted `s_slow > 50 %` (`B-HIGH`).

### S6. Candidate 6 — Other engine workloads found, and non-candidates
- **Other candidates found by searching `engine/crates/`:**
  - **6a. `holon-gpu::mps_blocks::GpuTwoSite`** (`engine/crates/holon-gpu/src/mps_blocks.rs:115-155`):
    every matvec performs `memcpy_htod(psi)` + 4 separate kernel launches (`q8_stage1..4`) +
    `memcpy_dtoh(H*psi)`. Measure H2D + D2H + 4-launch overhead share vs 4-stage kernel time using
    CUDA events on a representative `CompactPlan` (same answer if kept device-resident).
    Prediction: `> 20 %` (`B-HIGH`) at small bond dimension `D`, falling toward `B-MID` at large `D`.
  - **6b. `holon-gpu::lanes::GpuLanes`** (`engine/crates/holon-gpu/src/lanes.rs:206-211`):
    host-driven `apply` performs `memcpy_htod` + 1 launch + `memcpy_dtoh` per matvec, whereas
    `apply_device` keeps vectors resident on GPU. Measure transfer + launch share vs kernel time
    at dimension `dim = 4,096` and `dim = 65,536` (same answer).
    Prediction: `B-HIGH` (`> 20 %`) at `dim = 4,096`, `B-MID` at `dim = 65,536`.
  - **6c. `holon-mesh::Mesh`** (`engine/crates/holon-mesh/src/mesh.rs:59-103`):
    already implements multi-step halo batching (`colours_per_exchange = n`, halo depth `n * r`,
    same answer bit-for-bit against `Reference`). Measure halo-exchange share at `n = 1` vs `n = 2, 4`
    on a `64 x 64` 2D grid with 4 shards on 4 threads (`R = 9` captures).
    Prediction: `B-MID` (`5 %..20 %`) at `n = 1`, confirming halo expansion pays on CPU shards.
- **Explicit non-candidates (and why):**
  - **`holon::mesh::fold_amplitude`** (`engine/crates/holon/src/mesh.rs`): stabilizer branches are
    independent with zero per-step neighbour exchange; only a single final sum occurs.
  - **Two-thing contact across a shard cut every frame** (`ciris-sim-core/src/impact.rs`,
    `holon-sandbox/src/sim.rs`): two bodies exchanging impulse across the boundary every frame
    cannot skip the boundary exchange without altering the contact dynamics.
  - **S1X per-record kernels (`sxm.cu`, `sxw.cu`, `sxd.cu`)**: each thread evolves an independent
    record with zero inter-thread exchange; only launch batching (S3) applies, not halo expansion.

## 4. Gates

Every gate must print GREEN before staked timing reads are scored in `WORKLOADS1_RESULTS.md`.

- **G1 (bit-identity of same-answer controls):** EXACT (`0` differing bits) between `S = 1` and
  `S = 4` plane digests in S1, between `EVERY_TICK` / `SPARSE_50` / `END_ONLY` final states in S2,
  between `L = 1, 2, 5, 20` launches in S3, between instrumented split and `Sim::compute_forces()`
  in S5, and between `Mesh` and `Reference` in S6c. Fails if any bit differs (`diffs > 0`).
- **G2 (driven-walk unitarity and referee match in S4):** total norm `|1 - sum |psi|^2| <= 1e-13`
  for all `m in {1, 2, 3, 4}`, and EXACT (`0` differing bits) between GPU line kernel (`-fmad=false`)
  and CPU line referee. Fails if norm drift `> 1e-13` or `diffs > 0`.
- **G3 (timing-harness accuracy and stability):** across `R = 9` captures, the relative interquartile
  range `IQR / median <= 0.15` (15 %) for every primary component median (or if `> 0.15`, the run
  is repeated under quiet load; if still `> 0.15`, marked noisy and flagged). Fails if `median <= 0`
  or if `sum(component_medians) > 1.05 * total_median` (double-counting).
- **G4 (thermal and lock compliance on GPU):** every GPU capture runs inside `gpu_run.fixed.sh`
  (sha256 `be3d0dda...`), starts at `<= 70 C` with `0` other compute processes, and records peak
  temperature `< 83 C`. Fails if peak temperature `>= 83 C` or another compute process was present.
- **G5 (non-vacuous work counts):** every capture logs nonzero work count (`cells > 0`, `ticks > 0`,
  `pairs > 0`, etc.) and nonzero output checksum. Fails if any work count equals `0` or checksum is
  all-zero.
- **G6 (timing-plant conviction):** every planted delay in section 5 shifts the measured share in
  the planted sector by at least `50 %` of the planted delay size and is convicted by the timing
  harness. Fails if any plant shifts its sector by less than `50 %` of the planted delay.
- **G7 (halo-depth plant conviction):** in S1 (and S6c), shrinking the halo by 1 cell below the
  cone bound (`h - 1`) produces nonzero bit differences (`diffs >= 1`) against the unsharded
  reference. Fails if `diffs == 0`.

## 5. Plants (`plants:`)

Each plant names its carrier, the sector the plant acts on, and the failing outcome.

- **P1 (S1 halo-delay plant):**
  - *Carrier:* `workloads_box_halo` at `n = 64`, `S = 4`, with an extra 10x repeat of the halo-copy
    kernel (`--plant-halo-delay 10`).
  - *Sector the plant acts on:* nonzero in `t_halo` (halo refresh time), leaving `t_work` unchanged
    (within 5 %) and plane digests bit-identical.
  - *Conviction / failure:* G6 passes if `t_halo_planted >= 5.0 * t_halo_clean` (`>= 50 %` of the
    10x planted delay); FAILS if `t_halo_planted < 5.0 * t_halo_clean` or if `t_work` shifts by
    more than 10 %.
- **P2 (S1 insufficient-halo bit plant):**
  - *Carrier:* `workloads_box_halo` at `n = 64`, `S = 4`, skipping the axis-2 halo refresh (`h = 0`
    instead of `h = z`, `--plant-no-halo`).
  - *Sector the plant acts on:* nonzero in plane-digest bit differences (`diffs >= 1`) against
    `S = 1`.
  - *Conviction / failure:* G7 passes if `diffs >= 1`; FAILS if `diffs == 0`.
- **P3 (S2 record-delay plant):**
  - *Carrier:* `workloads_record_cadence` at `C = 16`, repeating the per-tick `rec` global store
    loop 5x (`--plant-rec-delay 5`).
  - *Sector the plant acts on:* nonzero in `s_rec` (`cycles_EVERY - cycles_END`), while `END_ONLY`
    is unchanged.
  - *Conviction / failure:* G6 passes if `(cycles_EVERY_planted - cycles_END) >= 2.5 * (cycles_EVERY_clean - cycles_END)`;
    FAILS otherwise.
- **P4 (S3 launch-delay plant):**
  - *Carrier:* `holon-gpu` timing harness inserting a fixed `500 us` host sleep within the launch
    wrapper (`--plant-rt-delay-us 500`).
  - *Sector the plant acts on:* nonzero in `t_wall - t_kern` (round-trip time), leaving `t_kern`
    unchanged (within 10 %).
  - *Conviction / failure:* G6 passes if `(t_wall_planted - t_kern_planted) - (t_wall_clean - t_kern_clean) >= 250 us`
    (`>= 50 %` of 500 us); FAILS otherwise.
- **P5 (S5 slow-force delay plant):**
  - *Carrier:* `workloads_md_split` at 12 atoms, evaluating `accumulate_three_body()` 5x per step
    in the timing-only plant mode (`--plant-3body-repeat 5`).
  - *Sector the plant acts on:* nonzero in `t_3body`, leaving `t_pair` unchanged (within 10 %).
  - *Conviction / failure:* G6 passes if `t_3body_planted >= 2.5 * t_3body_clean`; FAILS otherwise.

## 6. Resource and build rules

- Builds use `CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/tgt-array`, `CARGO_BUILD_JOBS=4`,
  `CARGO_INCREMENTAL=0`, `RUSTC_WRAPPER=`, through `~/.local/bin/grace-sched`.
- Disk floor: `df -h /` checked before every build; stop at 31 GB free.
- CPU runs bounded to at most 4 threads.
- GPU runs only through the thermal-guarded runner `gpu_run.fixed.sh` (sha256 `be3d0dda...`, one
  short job at a time, start `<= 70 C`, zero other compute apps). No RIPPLES-1 long staked reads
  are touched.
- No Python scripts committed to the repository; harnesses are Rust examples, CUDA `.cu`, or Node/bash.
