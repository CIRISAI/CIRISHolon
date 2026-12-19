# SPEC_S1X amendment 8, amendment 5: TF3-WALK-1's kernel fork (lane W3), its builder in crate 4, its referee and host

Committed alone on `omega/tf3-walk1` before any code of this file is written, built or run. Amendment 8 and its amendments 1 to 3 and 6
(lane W2, `SPEC_S1X_AMEND8_A6.md`, amendment 4 on its branch) stand in every line this file does not replace. TF3-WALK-1's frozen stake (`conformance/omega/TF3_WALK1_STAKE.md`, `89e0fa49`)
stands in every line. This file changes no bar, no branch and no forecast of the stake.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT, M-CONTROL-CANNOT-FAIL, M-IDLE-CALIBRATED-TIMEOUT, M-FIRST-VIOLATION-ONLY, M-LOOP-BLIND.
- **M-PLANT-OBS, M-PLANT-SECTOR.** The plants are the stake's (section 3), each nonzero in the sector the plant acts on, with XD0's
  one byte of a kept fragment.
- **M-CONTROL-CANNOT-FAIL.** Each plant changes bits or values its gate compares, with the stake's failing number.
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** A digest names bytes at a commit; each record names the instrument's commit beside it.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.
- **M-LOOP-BLIND.** "Loop" is the stake's join iteration; no holonomy is read.

witness: `step5_no_change_no_matter` (the stake's; the unit adds the pair travel and keeps the read's form)

## 1. The fork, lane W3, on pages of its own

- **Kept.** Every fragment of `engine/kernel/src/` at this branch's base, byte for byte, but `00_memory.wat`; and lane W2's unit
  `fork_dl2/g0_dl2walk.wat`, byte for byte. `fork_tf3/DIGESTS` lists their sha256. XD0 (a) checks it; XD0 (b): `fork_tf3/build.sh
  --base` rebuilds the base `2275b5d1` and `--w2` rebuilds lane W2's `48932bc1`, byte for byte.
- **Own.** `fork_tf3/00_memory.wat`: the base's with `(memory (export "memory") 3140 3140)`. `fork_tf3/g0_tf3walk.wat`, the unit.
  `fork_tf3/build.sh` wraps the fragments in `(module ...)` in name order through `wasm-tools`, as lane W2's does, into
  `fork_tf3/kernel_tf3.wasm`.
- **The region**, from page 2176 (`$HEADW3 = 0x8800000`): header `0x0` (i32 `m` 0, refusals 4; f64 `decays` 8, `p` 16, `kappa` 24,
  `t1, t2, t3` 32 to 48); the start states at `0x100` (lepton `n11, n22, n33, n12, n13, n23`, then the antilepton's); `OUT` at `0x200`
  (the lepton's six, the antilepton's six, `Tr n_l`, `Tr n_b`); the tables at `0x10000 + i 0x600000`, `i = 0..9`: `H, W1, W2, W3, Q1,
  Q2, Q3, SV1, SV2, SV3`, each up to `786,432` entries (G-ODE's top rung on `[60, 120]`).
- **The unit.** Per frame `k`: `ER = exp(-kappa H)`, `ea = exp(-0.5 Wa)`, `ga = exp(-0.5 Qa)` (`$a_exp`, seven calls); the read on the
  antilepton; `E` on the pair, element `ab` in the order `11, 22, 33, 12, 13, 23`:

  ```
  e = ea eb; g = ga gb; d = ((nl - nb) 0.5) (e (1 - g))
  nl = ((nl e) + s) - d;  nb = ((nb e) + s) + d;      s = SVa 0.5 on the diagonal, 0 off it
  ```

  then the read on the lepton. The read, with `f = ER - 1`: `u = n t` (`u_a = (n_a1 t1 + n_a2 t2) + n_a3 t3`), `alpha = (t1 u1 + t2
  u2) + t3 u3`, `n_ab += f ((t_a u_b + u_a t_b) - (2 alpha) (t_a t_b))`. No fused multiply-add, no SIMD, no imports.
- **The exports.** `tf_init()` (starts `0`), `tf_base(i)` (table `i`, or the header at `10`), `tf_start(s, six f64)`, `tf_frames(m,
  decays)` (refuses `m` outside `[1, 786432]`, a non-finite or negative `H`, `W`, `Q`, `|SV| > 1e300`), `tf_net(p, phi_c, phi_s, kappa,
  read)` (`t = (sqrt p, sqrt(1 - p) phi_c, sqrt(1 - p) phi_s)`, `cos phi`, `sin phi` passed by the host; returns `(Tr n_l - Tr n_b) /
  decays`), `tf_exp(x)`, `tf_refusals()`.

## 2. The referee, the builder, the example, the host

- **`holon-kernel-ref/src/walkw_tf3.rs`**: the unit in Rust, the same operations in the same order, in kernel mode (`exp_k`) and
  platform mode (`f64::exp`).
- **Crate 4, `kernel/frozen/baryo_walk1/src/x_tf3.rs`**: the sources `g_j` (the record's integrator in `z_j`), `w_j`, `G_s`, `G_t`,
  the thermal `F_s`, `F_t` (Gauss-Legendre on panels in `psi`; around the pole, `x = x0 + (c_N / kappa_N) tan theta`), the series `g_k`
  by series arithmetic, the rates and tables per line (`phi`, the variants of the stake's section 4, G-DL2's two-copy mode), the frame
  tables on `edges_tau` by `tick_data`, the tail's tables, the general path (platform `exp`).
- **`holon-kernel-ref/examples/tf3.rs`**: `tables` (writes a cell's table files: `m` (u64), `decays`, the ten columns), `ref` (the
  referee on them, both modes), `gen` (the general path), `tail` (the referee's tail), `therm` (`F`, the series, G-AMP's and
  G-THERM's numbers), `pair` (G-PAIR).
- **Host `engine/kernel/gate_w/tf3.mjs`**: the stages `gates`, `read`; the kernel runner `fork_tf3/tf3_run.mjs`; the tail in
  JavaScript (G-ARITH); the loop; the branches.

## 3. Order

This file alone; then the fork, the referee, crate 4's module, the example and the host, committed before any gate; then the gates
with their plants; the read twice in order.
