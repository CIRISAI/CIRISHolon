# SPEC_S1X amendment 8, amendment 4: FILL-WRITE-1's builder in frozen crate 4, its table modes, and its host on lane W

Committed alone on `omega/fill-write1` (off `omega/first-fill1-run` at `24dd1913`, which holds lane W, crate 4 and amendment 3's
`x_fill1.rs`) before any code of this file is written, built or run. Amendment 8 and its amendments 1 to 3 stand in every line this
file does not replace; FILL-WRITE-1's frozen stake (`conformance/omega/FILL_WRITE1_STAKE.md`, frozen at `ef0d5dbf`) stands in every
line. It changes no bar, no branch and no forecast of the stake.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT, M-CONTROL-CANNOT-FAIL, M-IDLE-CALIBRATED-TIMEOUT, M-HOMOG, M-COND-PROBE, M-FIRST-VIOLATION-ONLY.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant is the stake's, nonzero in the sector the plant acts on; XW-P changes one byte of a
  scratch copy of the new span file.
- **M-CONTROL-CANNOT-FAIL.** Each plant's failing number is the stake's (its section 2).
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** The builder's file and its crate-4 span are named at their commits; a digest names
  bytes at a commit, not which build ran.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path and by "inside", the stake's interval test.
- **M-FIRST-VIOLATION-ONLY.** The host prints every red row of every gate.

witness: `step3_thirds` (StraightLine.lean: the write's thirds; the lane carries the two-sector walk unchanged)

## 1. The builder, bound

- **The builder** is `engine/crates/holon-baryo/examples/first_write1.rs`. Its span holds `WProf` (the profiles `W9`, `W9s`, `W9l`,
  `W3`, `A2W`, `W9Xref`, the whole-at-start `Start`, and the plants `PStep`, `PReduce`) and `write_on(z, k, z0, z_first, prof) ->
  (Source, x, i_s, z_s, i_W)`: `n_i = (z_i / z_first) * (z_i / z_first)`; for `i_s <= i < i_W`, `x_i = -d(n_i) n_eq(z_i)` with the
  profile's deficit `d`; at `i_W` the handover value (`0`; `W9Xref`: the filled run's own `x` there; `PReduce`: `+n_eq(z_s)`); from
  `i_W` the record's integrator of `fill_on` at `Rate::record()`, line for line; `g = D x`, `w`, `wc` as `fill_on` forms them.
  `Start` has `i_W = i_s` and handover `0`, so it is `fill_on` filled in every bit (G-REDUCE).
- **Crate 4 gains `src/x_write1.rs`** (`pub mod x_write1;`): the span verbatim, then `pub fn` wrappers. `DIGESTS` gains its rows;
  XW2 (0) checks each against `git show <commit>:engine/crates/holon-baryo/examples/first_write1.rs`.
- **`wframes` gains** `fwcell <dir> <prefix> <K> <z_ext> <z0> <z_first> <prof> <n,n,...>` (the tables, as `ffcell`) and `fwx <dir>
  <name> <K> <z_ext> <z0> <z_first> <prof>` (the `x`, `g`, `w`, `wc` tables, `i_s`, `i_W`, `i_3`, `i_6`, `min |n_i - 3k|`, for
  G-WRITE and G-REDUCE). `ffcell` and `ffx` are unchanged.

## 2. The kernel, the referee, the host

- The kernel is lane W's certified `488faa8a` (`git show 95270a45:engine/kernel/kernel.wasm`), unchanged; the referee
  `lanew_ref`, unchanged. G-K as FIRST-FILL-1.
- The host is `engine/kernel/gate_w/fw1.mjs` (`gates`, `read`), built on `ff1.mjs`'s walk and its port of `bessel_k_scaled`; it
  forms `tol_R`, `tol_A`, the views and the branches.
- Builds into a target directory of this branch's own, `/home/emoore/CIRISHolon/.claude/tgt-fw1` (lane W's `tgt-lane-w` is in use by
  another campaign's fork); data under `conformance/omega/fill_write1_runs/` and a scratch root of its own. Every build and run
  through the scheduler, one job at a time, processor only.
