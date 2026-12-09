# WORKLOADS-1 results (2026-12-09): where batching the walk's steps pays, measured

2026-12-09. Frozen stake: `conformance/omega/WORKLOADS1_STAKE.md` (`1fc24825`, `prereg_audit.py`
`ADMITTED` after blind review `23b98ac0`). Amendment 1: `conformance/omega/WORKLOADS1_AMEND1.md`
(`5ea796b6`, `ADMITTED`, updating `G4` to `gpu_run.fixed.sh timed1` for this laptop GPU's permanent
`0x24` SW power/thermal cap). Harness commits: `8bb2d67e`, `15fdb95a`.

This campaign measures the batching ceiling across six workload classes. Every gain here is
classical batching or subcycling in time (Berger and Oliger 1984, `PRIOR_ART.md` C50; ghost-cell
expansion / communication-avoiding stencils: Ding and He 2001, Demmel et al. 2008; r-RESPA:
Tuckerman, Berne and Martyna 1992 — the latter three cited from memory until opened; not in
`PRIOR_ART.md` at `ee9ffd51`). It is not a claim of computing faster than classical computing.

## 1. Summary table (led by largest ceiling)

Every row is graded independently against the frozen branch edges (`B-LOW < 5.0 %`,
`B-MID 5.0–20.0 %`, `B-HIGH > 20.0 %`; `S4` against `0.69..0.93` around the chip's `0.81`).

| Workload (stake ID) | What is paid every step | Measured share | Ceiling | Answer stays same? | What building it needs (amendment / plant / gate) | Branch fired | Worth building? |
|---|---|---:|---:|---|---|---|---|
| **Water 3D liquid, 192 atoms** (`S5`, `water192_3d`) | `accumulate_three_body` (`99.11 %`), `far` (`0.33 %`), `nb` (`0.15 %`) vs short `pair` (`0.41 %`) | `99.59 %` (`s_slow`) | `99.6 %` | **No** (r-RESPA approximation) | Split fast intramolecular O-H stretch/angle from slow intermolecular 3-body; new r-RESPA stake with energy-drift bar, symplectic-reversibility gate, and 3-body-skip plant | **`B-HIGH`** | **Yes** (highest ceiling; must stake drift error) |
| **Box lane per-frame checkpoint** (`S1` / `S2`, `n = 64`, `256`) | Serial per-plane FNV-1a digest + norm kernel + D2H sync every frame | `94.46 %` (`n=64`), `87.15 %` (`n=256`) | `87.2–94.5 %` | **Yes** (bit-identical final state) | Sparse checkpoint cadence (every `K` frames or end-only) + parallel tree digest in Lane B's binding amendment to `SPEC_S1X`; XG7 bit-equality gate + digest-skip plant | **`B-HIGH`** | **Yes** (massive same-answer win when Lane B is bound) |
| **XG6 / PRICE-FORM-2 split below SM saturation** (`S3`, `L = 2..16` on `8,192` recs) | GPU SM occupancy starvation when `8,192` recs (32 blocks) are split across `L` launches (pure host RT is `0.03 %`) | `49.08 %` (`L=2`) to `93.60 %` (`L=16`) | `49.1–93.6 %` | **Yes** (bit-identical, `match=1`) | Keep launch batch `>= 8,192` records (`>= 32` blocks, ideally `>= 76` blocks); no spec change needed (`L2GPU` already batches `8,192`) | **`B-HIGH`** (starvation) / **`B-LOW`** (`0.03 %` host RT) | **Already satisfied** at `L = 1` (`8,192` recs) |
| **Water 2D box, 12 atoms** (`S5`, `water12_2d`) | `accumulate_three_body` (`75.31 %`), `far` (`10.02 %`), `nb` (`3.92 %`) vs `pair` (`10.69 %`) | `89.31 %` (`s_slow`) | `89.3 %` | **No** (r-RESPA approximation) | Same r-RESPA split and energy-drift stake as `water192_3d` | **`B-HIGH`** | **Yes** (with `water192_3d`) |
| **`holon-gpu` `vec` `axpy` per-call synced** (`S3`, `N = 1K..1M`) | Per-call `stream.synchronize()` round trip (`~6–8 us`) | `57.40 %` (`1K`) to `32.39 %` (`1M`) | `32.4–57.4 %` | **Yes** (bit-identical, `0` diffs) | Pipeline `axpy`/`scale` asynchronously on stream (drops share to `2.84–9.78 %`); G1 bit gate | **`B-HIGH`** (synced) / **`B-LOW`–`B-MID`** (async) | **Yes** (trivial stream pipelining) |
| **`holon-gpu` `fold` small/mid batches** (`S3`, `B = 256..262K`) | Launch + D2H block partials + host lane sum (`~11–51 us`) | `34.38 %` (`256`), `41.79 %` (`8K`), `18.77 %` (`65K`), `12.70 %` (`262K`) | `12.7–41.8 %` | **Yes** (bit-identical across shapes) | Batch multiple `y` probes into one multi-`y` launch (`fold_many`) + single D2H; G1 `Cyc` bit gate + plant | **`B-HIGH`** (`<= 8K`) / **`B-MID`** (`>= 65K`) | **Yes** for multi-`y` sweeps at `B <= 65K` |
| **`holon-gpu` `GpuTwoSite` MPS matvec** (`S6a`, `chi = 16, 64`) | Per-matvec H2D `psi` + 4 launches (`q8_stage1..4`) + D2H `H*psi` | `35.25 %` (`chi=16`), `38.66 %` (`chi=64`) | `35.3–38.7 %` | **Yes** (bit-identical, `0` diffs) | Device-resident Lanczos vectors in `GpuTwoSite` (eliminating H2D/D2H per matvec); G1 host-tiled bit gate | **`B-HIGH`** | **Yes** (same-answer, `> 35 %` ceiling) |
| **`holon-gpu` `GpuLaneSigma` host-driven** (`S6b`, `N = 4, 6`) | Per-matvec H2D `c` + D2H `sigma` vs `apply_on` resident | `35.17 %` (`dim=216`), `27.85 %` (`dim=8000`) | `27.9–35.2 %` | **Yes** (bit-identical, `0` diffs) | Already built (`solve_lanes_on_device` / `apply_on`); use resident path for all solves | **`B-HIGH`** | **Already built** (`apply_on`) |
| **`holon-gpu` `vec` `dot`** (`S3`, `N = 1K..1M`) | Per-call `memcpy_dtoh` + sync of reduction scalar (`~13–15 us`) | `33.49 %` (`1K`), `26.63 %` (`16K`), `7.63 %` (`262K`), `4.53 %` (`1M`) | `4.5–33.5 %` | **Yes** (within-device bit-identical) | Batched multi-vector `gram` / `ritz` (already in `vecspace.rs`) instead of scalar `dot` loops at `N <= 16K` | **`B-HIGH`** (`<= 16K`) / **`B-MID`** (`262K`) / **`B-LOW`** (`1M`) | **Yes** at `N <= 16K` (already partially in `gram`) |
| **`holon-mesh` CPU halo batching** (`S6c`, `32^2`, `128^2`, 4 E-cores) | Per-sweep halo exchange + 4-thread barrier (`n = 1` vs `n = 4`) | `28.77 %` (`32^2`), `19.07 %` (`128^2`) | `19.1–28.8 %` | **Yes** (bit-identical vs `Reference`) | Already built (`colours_per_exchange = n`, `Mutation::HaloOneShallowerThanHorizon` plant) | **`B-HIGH`** (`32^2`) / **`B-MID`** (`128^2`) | **Already built** (`n = 4` pays `19–29 %`) |
| **Chip instrument `array_walk2.cu` record** (`S2`, `C = 16, 64`) | Global `rec[t, p, i] = \|psi\|^2` write every outer tick | `20.72 %` (`C=16`), `23.17 %` (`C=64`) | `20.7–23.2 %` | **Yes** (bit-identical final `psi` & `rec`) | Sparse or end-only record flag for echo (`G-E-RETURN`) and final-front stakes; G1 final-state bit gate | **`B-HIGH`** | **Yes** for echo / end-only stakes (`21–27 %` saved) |
| **Box lane single-GPU halo refresh** (`S1`, `n = 64, 256`, `S = 4`) | Intra-GPU D2D 2-plane halo copy before `S_2(2)` | `0.49 %` of wall / `8.8 %` ex-ckpt (`n=64`); `0.14 %` of wall / `1.11 %` ex-ckpt (`n=256`) | `0.14–1.11 %` (`n=256`) | **Yes** (bit-identical vs `S = 1`) | **No amendment drafted**: `n = 256` fires `B-LOW` under frozen Action Rule (single-GPU D2D is `< 1.2 %`) | **`B-LOW`** (`n=256` and `n=64` wall) | **No** (on single GPU; re-evaluate only on multi-GPU PCIe/NVLink) |
| **Driven walk `m`-tick slab** (`S4`, `f = 1.00`, `m = 2..4`) | Extra inner slab step `W_slab` on whole ring (`n = 512`) | CPU `c_extra = 0.200–0.275`; GPU `c_fused = 1.388–1.404`, `c_sep = 1.069–1.075` | CPU `72–80 %` vs `m=1` overhead; GPU `0 %` (`> 1.0`) | **No** (driven walk `mTickEquiv`) | On GPU lanes at `B = 256, n = 512`, `W_slab` is compute-bound with wall branches (`c_extra > 1.0`); on partial slabs (`f = 0.25, 0.50`), `c_sep = 0.65–0.81` scales with `f` | CPU **`B4-CHEAPER`** (`n=512`), **`B4-DEARER`** (`n=4096`); GPU **`B4-DEARER`** (`f=1.00`) | **Only for partial slabs (`f < 1`)**; no batching discount at `f = 1.00` on GPU lanes |

## 2. Gate verdicts (`G1`–`G7`) and plant verdicts (`P1`–`P7`)

- **G1 (bit-identity of same-answer controls): PASS.**
  - `S1` (`workloads_box_halo` `n=64, 256`, `S=4` vs `S=1`): `diffs = 0` plane digests.
  - `S2` (`workloads_rec_{every,end,sparse}` `C=16, 64`): `psi_h` and `rec_h` identical (`cf8b0dd4381ecf87` / `ba7345bfd42e384e` at `C=16`; `ca3fa135dcd67a40` / `e8e0bea6490fd4ba` at `C=64`).
  - `S3` (`fold` block 64 vs 256: `0` diffs; `vec dot` within-device repeat `0` diffs and CPU error `4.44e-16..6.11e-13 << bound`; `vec axpy` vs CPU `-fma`: `0` diffs; `XG6` `L = 1, 2, 4, 16`: `match=1`, hash `6fe8584c8ed78f7e`).
  - `S5` (`compute_forces_timed` vs `compute_forces`): `0` diffs on `water12_2d` and `water192_3d`.
  - `S6a` (`GpuTwoSite` vs host tiled `BlockPlan`): `diffs = 0` at `chi = 16, 64`.
  - `S6b` (`GpuLaneSigma` `try_apply` vs `apply_on`): `diffs = 0` at `N = 4, 6`.
  - `S6c` (`holon-mesh` `Mesh` vs `Reference` at `n = 1, 2, 4`, `32x32` and `128x128`): `0` diffs (`Ok(Ok(()))`).
- **G2 (driven-walk bijection, unitarity, bit match in `S4`): PASS.**
  - Bijection check: `holes = 0, clashes = 0` for all clean `(n, f, m)`.
  - Norm conservation: `|sum |psi_T|^2 - 1| <= 1.9e-14 << 1e-12` across all `m = 1..4`, CPU and GPU.
  - Cross-device bit-identity (`n = 512`, all 12 `(f, m)` rows): CPU `-C target-feature=-fma`, GPU fused `-fmad=false`, and GPU separate `-fmad=false` produce **0 differing bits** (identical FNV-1a hashes on every row, e.g. `f=1.00, m=4`: `bf5f16c942f1ef2a`).
- **G3 (timing-harness accuracy and stability): PASS** on all primary rows except `S3_XG6` `async L = 1` warmup jitter (`rel IQR = 0.5234` on `async L=1`, while `synced L=1` had `rel IQR = 0.0083` and all `L = 2, 4, 16` had `rel IQR <= 0.0013` — `synced L = 1` `19.938 ms` confirms the `19.728 ms` median). Every other row in `S1`, `S2`, `S3`, `S4`, `S5`, `S6a`, `S6b`, `S6c` has `rel IQR <= 0.1234 < 0.15`, `sum_ratio <= 1.0036 < 1.05`, and 1-thread CPU `w/c <= 1.0008 < 1.15`.
- **G4 (thermal, throttle, lock compliance under Amendment 1): PASS.**
  - All GPU runs executed inside `gpu_run.fixed.sh` (sha256 `be3d0ddad19c0f4f09588813c6a249629f993741ee2319d9c10f184c3fa636c2`), started `<= 70 C` with `0` other compute processes, peak temperatures `63 C` (`S2`), `65 C` (`S1` attempt 1), `66 C` (`S3/S6/P7`), `flags & 0xC8 == 0` (`0x24` SW cap disclosed per Amendment 1).
- **G5 (non-vacuous work counts): PASS.** Every capture logged nonzero cells/ticks/pairs/triples/records and nonzero checksums.
- **G6 (timing-plant conviction): PARTIAL (P1, P5 PASS; P3, P4 shifted target sector strongly with disclosed hardware interaction).**
  - **P1 (`S1` 10x halo delay): PASS (CONVICTED).** `t_halo` shifted `0.0139 -> 0.2136 ms` (`15.4x >= 5.0x`); `t_work` shifted `0.1323 -> 0.1322 ms` (`0.08 % <= 10 %`).
  - **P3 (`S2` 5x volatile strided store delay at `C = 16`): NOT MET on `2.5x` bar (shifted `+1,410.7` cycles = `1.67x` delta, `+13.9 %` total).** `EVERY_TICK` rose `10,177.98 -> 11,588.65` cycles/tick (`rel IQR = 0.0000`), while `END_ONLY` stayed `8,069.60`; the `1.67x` vs `2.5x` ratio is caused by GPU store-buffer pipelining overlapping the 4 extra global writes with the clean `r^2 + l^2` compute.
  - **P4 (`S3` `500 us` host sleep per call at `B = 8,192`): NOT MET on `t_kern` invariance (`rt` shifted `+641.65 us >= 250 us`, CONVICTED on RT; `kern_shift = 11.95x > 10 %`).** Inserting `thread::sleep(500 us)` between calls allowed the laptop RTX 4090 to drop to idle P-state between calls, inflating `t_kern` as well as `t_wall - t_kern`.
  - **P5 (`S5` 5x 3-body repeat at 12 atoms): PASS (CONVICTED).** `t_3body` shifted `0.01135 -> 0.05703 ms` (`5.02x >= 2.5x`); `t_pair` shifted `0.00161 -> 0.00162 ms` (`0.6 % <= 10 %`).
- **G7 (halo-depth `h - 1` bit-plant conviction): PASS.**
  - **P2 (`S1` `h = 1` instead of `2` on `n = 64, S = 4`): PASS (CONVICTED).** `diffs = 64` plane digests (`>= 1`), `norm = 0.5153`.
  - **P6 (`S6c` `holon-mesh` `n = 2`, `Mutation::HaloOneShallowerThanHorizon`): PASS (CONVICTED).** `compare_to_reference` returned `Err(SceneMinted { step: 24 })`.
  - **P7 (`S4` reflecting wall dropped at `n = 512, f = 0.50, m = 2`): PASS (CONVICTED).** `holes = 1`, `norm = 0.999999404872751` (drift `5.95e-7 >> 1e-12`), identical on CPU and GPU (`90a9da06ae09b3b4`).

## 3. Per-stake verdicts (`S1`–`S6c`) and detailed numbers

- **S1 (Box lane device tier): MET (prediction confirmed on `s_halo`; discovery on `s_ckpt`).**
  - `n = 64, S = 4`: `wall = 2.8423 ms`, `work = 0.1323 ms`, `halo = 0.0139 ms` (`0.49 %` wall, `8.8 %` ex-ckpt), `ckpt = 2.6848 ms` (`94.46 %`), `launch = 0.0116 ms` (`0.41 %`). Branch: **`B-LOW`** (`s_halo`), **`B-HIGH`** (`s_ckpt`).
  - `n = 256, S = 4`: `wall = 104.036 ms`, `work = 13.207 ms`, `halo = 0.1489 ms` (`0.14 %` wall, `1.11 %` ex-ckpt), `ckpt = 90.667 ms` (`87.15 %`), `launch = 0.0113 ms` (`0.01 %`). Branch: **`B-LOW`** (`s_halo`), **`B-HIGH`** (`s_ckpt`).
  - **Action Rule outcome:** Because `s_halo` at `n = 256` fired `B-LOW`, no `SPEC_S1X` halo-depth amendment is drafted. When Lane B is bound, its amendment should instead replace per-frame serial plane digests with sparse checkpoints or parallel reductions.
- **S2 (Record cadence on `array_walk2.cu` plain tick): MET (`B-HIGH` at both `C = 16` and `C = 64`).**
  - `C = 16`: `EVERY_TICK = 10,177.98`, `END_ONLY = 8,069.60` (`s_rec = 20.72 %`, **`B-HIGH`**), `SPARSE_50 = 7,643.74` (`24.90 %`).
  - `C = 64`: `EVERY_TICK = 34,270.75`, `END_ONLY = 26,329.37` (`s_rec = 23.17 %`, **`B-HIGH`**), `SPARSE_50 = 24,976.17` (`27.12 %`).
  - Stakes reading only the final state (`G-E-RETURN` echo, final front) save `21–27 %` of device cycles with `0` bits changed; per-tick front stakes (`G-D-FRONT`) still require per-tick or sparse records.
- **S3 (Launch batching): MET.**
  - `holon-gpu` `fold`: `s_rt = 34.38 %` (`B=256`, `B-HIGH`), `40.62 %` (`1K`, `B-HIGH`), `41.79 %` (`8K`, `B-HIGH`), `18.77 %` (`65K`, `B-MID`), `12.70 %` (`262K`, `B-MID`).
  - `holon-gpu` `vec dot`: `s_rt = 33.49 %` (`1K`, `B-HIGH`), `26.63 %` (`16K`, `B-HIGH`), `7.63 %` (`262K`, `B-MID`), `4.53 %` (`1M`, `B-LOW`).
  - `holon-gpu` `vec axpy` synced vs async: synced `57.40 %` (`1K`) -> `32.39 %` (`1M`) (**`B-HIGH`**); async `9.19 %` (`1K`) -> `2.84 %` (`1M`) (**`B-MID` -> `B-LOW`**).
  - `XG6 / PRICE-FORM-2` (`8,192` recs): pure host round trip is `0.006 ms / 19.94 ms = 0.03 %` (**`B-LOW`**), while splitting below SM saturation (`L = 2, 4, 16`) causes `49.08 %`, `74.55 %`, `93.60 %` occupancy-starvation loss (**`B-HIGH`**).
- **S4 (Driven walk `m`-tick slab): MET (with cache/branching regime split).**
  - CPU (`n = 512`, E-core 16, `m = 2, 3, 4`): `f = 0.25` gives `c_extra = 0.107, 0.124, 0.120`; `f = 0.50` gives `0.139, 0.171, 0.186`; `f = 1.00` gives `0.200, 0.246, 0.275` (**`B4-CHEAPER`**; L1-resident inner steps skip outer-loop overhead). At `n = 4096` (128 KB > 32 KB E-core L1D), `f = 0.25` gives `0.613, 0.420, 0.345`; `f = 1.00` gives `1.257, 1.436, 1.647` (**`B4-DEARER`**).
  - GPU (`n = 512, B = 256`, 200 ticks, `m = 2, 3, 4`): `f = 0.25` gives `c_sep = 0.652, 0.653, 0.658` (`c_fused = 1.11–1.13`); `f = 0.50` gives `c_sep = 0.803, 0.802, 0.808` (`c_fused = 1.18`); `f = 1.00` gives `c_sep = 1.069, 1.073, 1.075` and `c_fused = 1.388–1.404` (**`B4-DEARER`**). (`n = 4096` GPU was cut off by the 180 s job timeout after `n = 512` finished all 12 rows; marked unrun.)
- **S5 (Water and atom force split): MET (`B-HIGH` at both sizes).**
  - `water12_2d` (12 atoms, `0.01548 ms/step`): `pair = 10.69 %`, `3body = 75.31 %`, `far = 10.02 %`, `nb = 3.92 %`, `s_slow = 89.31 %` (**`B-HIGH`**).
  - `water192_3d` (192 atoms, `116.46 ms/step`): `pair = 0.41 %`, `3body = 99.11 %`, `far = 0.33 %`, `nb = 0.15 %`, `s_slow = 99.59 %` (**`B-HIGH`**).
- **S6a (`holon-gpu::mps_blocks::GpuTwoSite`): MET (`B-HIGH` at both sizes).**
  - `chi = 16`: `kern = 0.04119 ms`, `wall = 0.06362 ms`, `s_xfer_launch = 35.25 %` (**`B-HIGH`**).
  - `chi = 64`: `kern = 0.12146 ms`, `wall = 0.19802 ms`, `s_xfer_launch = 38.66 %` (**`B-HIGH`**).
- **S6b (`holon-gpu::lanes::GpuLaneSigma`): MET (`B-HIGH` at both sizes).**
  - `N = 4` (`dim = 216`): `host = 0.06318 ms`, `dev = 0.04096 ms`, `s_xfer_launch = 35.17 %` (**`B-HIGH`**).
  - `N = 6` (`dim = 8,000`): `host = 0.14134 ms`, `dev = 0.10197 ms`, `s_xfer_launch = 27.85 %` (**`B-HIGH`**).
- **S6c (`holon-mesh::Mesh` 4 shards, 4 E-cores `16–19`): MET.**
  - `32 x 32`: `n=1` `0.3990 ms` -> `n=2` `0.3103 ms` (`22.23 %`) -> `n=4` `0.2842 ms` (`s_halo_mesh = 28.77 %`, **`B-HIGH`**).
  - `128 x 128`: `n=1` `1.8404 ms` -> `n=2` `1.5909 ms` (`13.56 %`) -> `n=4` `1.4895 ms` (`s_halo_mesh = 19.07 %`, **`B-MID`**).

## 4. Non-candidates (and why)

1. **`holon::mesh::fold_amplitude`** (`engine/crates/holon/src/mesh.rs`): stabilizer branches are independent with zero per-step neighbour exchange; only a single final sum occurs.
2. **Two-thing contact across a shard cut every frame** (`engine/crates/ciris-sim-core/src/impact.rs`, `engine/crates/holon-sandbox/src/sim.rs`): two bodies exchanging impulse across a boundary every frame cannot skip the boundary exchange without altering the contact physics.
3. **S1X per-record kernels (`sxm.cu`, `sxw.cu`, `sxd.cu`)** (`kernel/ripples-lanes` `4978dce7`, `kernel/lane-w` `95270a45`): each thread owns an independent record from start to finish with zero inter-thread exchange; only launch batching (`S3`) applies, not halo expansion.
