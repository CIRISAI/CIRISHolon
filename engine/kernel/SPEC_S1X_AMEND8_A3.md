# SPEC_S1X amendment 8, amendment 3: FIRST-FILL-1's builder in frozen crate 4, its table modes, and its gates and read on lane W

Committed alone on `omega/first-fill1-run` (based on `omega/first-heat3-run` at `a231b57c`, which holds lane W, crate 4 and
amendment 2's `x_heat2.rs`) before any code of this file is written, built or run. Amendment 8 (`cc49ef9e`), its amendments 1 and 2
(`1ed8278e`) stand in every line this file does not replace; FIRST-FILL-1's frozen stake (`conformance/omega/FIRST_FILL1_STAKE.md`,
frozen at `be5e791f`) stands in every line. It changes no bar, no branch and no forecast of the stake.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT, M-CONTROL-CANNOT-FAIL, M-IDLE-CALIBRATED-TIMEOUT, M-HOMOG, M-COND-PROBE, M-FIRST-VIOLATION-ONLY.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant of section 4 is the stake's, read on the gate and the tables or figures the stake names,
  and nonzero in that carrier; the one plant this file adds (XW-P-F1a) changes one byte of a scratch copy of the new span file.
- **M-CONTROL-CANNOT-FAIL.** Each plant's failing number is the stake's (its section 4), shown there by arithmetic.
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** The builder's file and its crate-4 spans are named at their commits side by side
  (section 1); a digest names bytes at a commit, not which build ran.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path (`~/.local/bin`) and by "inside", the stake's interval test.
- **M-FIRST-VIOLATION-ONLY.** The host prints every red row of every gate.

witness: `step5_no_change_no_matter` (StraightLine.lean: the stake reads the excess the walk's changing read leaves from an
empty heavy state under added rates; the lane carries the two-sector walk unchanged; nothing the spine proves is tested)

## 0. What was seen

The frozen stake in full; amendment 2 and its host `engine/kernel/gate_w/fh3_a2.mjs`; crate 4's `src/lib.rs`, `x_heat.rs`,
`x_heat2.rs`, `DIGESTS`, `Cargo.toml`; `holon-kernel-ref/examples/wframes.rs` and `lanew_ref.rs`; `engine/kernel/lanew_run.mjs`;
`holon-baryo/src/lib.rs` (`bessel_k_scaled`, `n_eq`); `conformance/omega/first_heat3_run/a_cell/cell_row.json` (the cell's row in
bits). No value of the stake has been computed.

## 1. The builder, bound

- **The builder** is `engine/crates/holon-baryo/examples/first_fill1.rs`, written after this file and committed before any gate. It
  holds: `FStart` (`Filled`, `Abundance(N_i)`, `X0(v)`, `TwiceEq`), `Rate` (`dx`, the added rate `D_X`; `z_y`; `d12`, row 12's rate
  in place of `D`, or none; `src`, row S; `force`, the forcing `(1/2) z^2 K1` on or off; `euler`, plant P-INT-EULER), and `fill_on(z,
  k, z0, start, rate) -> (Source, x, i_s, z_s)`: `late_on`'s body line for line with, at each step, `dm = D(zm)` (or `d12` where
  given and `zm <= z_y`), then `dm = dm + dx` only where `dx != 0` and `zm <= z_y`; the source `g[i] = D(z_i) x[i]`, and under row S
  `g[i] = (D(z_i) + dx) x[i]` where `z_i <= z_y`. With `dx = 0`, no `d12`, `force` on and `src` off, `fill_on` is `late_on` in every
  bit (G-ZERO reads it). It also holds the closed forms the referee prints for G-ARITH: `y2(K, M)`, `gamma_y(y2)` (Eq. 29 at the
  unified coupling held flat, over `3 zeta(3) / (2 pi^2)`), `g_of(gamma, a)`, `gamma_12(y2)`.
- **Crate 4 gains `src/x_fill1.rs`** (`pub mod x_fill1;` in its `lib.rs`): those items of `first_fill1.rs`, verbatim, then `pub fn`
  wrappers that only call them. `DIGESTS` gains one row per span (sha256, local path, repository path, the builder's commit, source
  lines, local lines); XW2 (0) checks each against `git show <commit>:engine/crates/holon-baryo/examples/first_fill1.rs`.
- **`wframes` gains three modes** (nothing in its other modes changes):
  - `ffcell <dir> <prefix> <K> <z_ext> <z0> <empty|filled|N_i|twice|x0=v> <dx> <z_y> <d12|-> <P|S|noforce|euler> <n,n,...>
    [step_mult]`: `(g, _) = ext_grid_pub(z_ext, step_mult)`; `fill_on`; table `<prefix>_t<n>` = `ticks_abs_pub(&s, &edges_tau(n, z_s,
    Z1))` in TS's format; each line prints `z_s` and `i_s` as `a2cell` does.
  - `ffx <dir> <name> <same arguments to the start and rate>`: the grid and the `x` table as `f64` files, and `N_N / N_eq` at the
    first grid points at or above the stake's view points, for G-X, G-INT and the occupation view.
  - `ffarith <K> <M> <a> <z_first>`: the closed forms, one `name value` line each to 17 figures.

## 2. The host and the kernel

The host `engine/kernel/gate_w/ff1.mjs` takes the stages `gates` and `read` and writes the stake's records into
`conformance/omega/first_fill1_runs/`. Its walks are lane W's certified kernel through `lanew_run.mjs` `cell`, and the referee's
through `lanew_ref cell` in kernel mode (G-K, every table of the read) and platform mode. Its G-X port of `bessel_k_scaled` and the
integrator is its own JavaScript, operation for operation. Every table is built, walked and deleted cell by cell in scratch; the
records keep each table's sha256 and FNV-1a. The widths: the cell's row from `cell_row.json` (its bits), and `a = 1`, `3.53` from
`A2_CELLS`; `z_first` from `z_first_pub`, `K` from `washout_k` at the cell and `2.864` beside, as amendment 5 read them.

## 3. Gates and read

The stake's sections 4 to 6, unchanged: G-ZERO, G-A2, G-FAST, G-INT, G-X, G-RICH, G-K, G-ARITH, G-REC, each with its plant, then
XW2 (0) on the new `DIGESTS` rows with plant XW-P-F1a (one byte of a scratch copy of `x_fill1.rs` must turn its row red). A red gate
means no read. The read is lines Y and G at the primary width and the rows the stake prints beside, made twice in order into two
scratch directories, the two read files' bytes compared.

## 4. Plants

The stake's nine (P-ZERO-ON, P-A2-FILL, P-FAST-OFF, P-INT-EULER, P-X-DM, P-RICH, P-K, P-LOG, P-REC) and XW-P-F1a.

## 5. The build and the run

1. `first_fill1.rs`, committed; 2. crate 4's `x_fill1.rs`, `lib.rs`, `DIGESTS`, `wframes`' three modes, the host, committed before
any gate; 3. the gates and plants, records committed; 4. the read, twice; 5. `FIRST_FILL1_RESULTS.md`. Every build and run through
`~/.local/bin/grace-sched run --owner holon --kind "FF1 <what>" --peak <GB> --priority low --wait 86400 --timeout <s> -- nice -n 19
<cmd>`, one at a time, at most two threads, `CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-ffr`, `CARGO_BUILD_JOBS=2`.
No card. A job's waiter waits on a DONE or FAILED line the job writes.
