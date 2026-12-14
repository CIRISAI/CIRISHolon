# SPEC_S1X amendment 8, amendment 2: FIRST-HEAT-2's A2 builder in frozen crate 4, its table mode, its XW2 (b) row, and FIRST-HEAT-3's A2 read on lane W

FROZEN 2026-12-13, committed alone on `omega/first-heat3-run` before any code of this file is written, built or run. Amendment 8
(`cc49ef9e`) and its amendment 1 stand in every line this file does not replace; FIRST-HEAT-3's stake (`9889dcef`) and its
amendment 1 (section 2, "A2 on lane W": this is the amendment it names as owed) stand in every line. It changes no bar, no branch and
no prediction of either.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT, M-CONTROL-CANNOT-FAIL, M-IDLE-CALIBRATED-TIMEOUT, M-HOMOG, M-COND-PROBE.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant of section 4 names the gate and the tables or printed figures it is read on, and is
  nonzero in that carrier: it changes the start, the grid's step or the rung a table is built at, and nothing else.
- **M-CONTROL-CANNOT-FAIL.** Each plant's effect is on the record already: `N_i = 0` at `Z0` gives `-2.7193110e-3` and
  `-6.4239781e-3` on lane W (`first_heat3_run/GA.txt`); twice the step moves the step ratio to `2`; the ladder built at 256 moves the
  order to `1.5011` (`GA.txt`).
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** The builder's file and the record it printed are named at their commits beside each
  other (section 1); a digest names bytes at a commit, not which build ran.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path (`~/.local/bin`) and by "inside" in its ordinary sense (a number
  inside a bar, a point inside the grid); nothing is placed in space and no probe is conditioned on a region.

witness: `step5_no_change_no_matter` (StraightLine.lean: A2 reads the excess the walk's changing read leaves, started at the walk's
first frame; the run tests nothing the spine proves)

## 0. What was seen

- `FIRST_HEAT2_RESULTS_PART2.md` and `conformance/omega/first_heat2/RUN_a2.txt` in full (FIRST-HEAT-2's A2, read 2026-12-07, the
  frozen instrument's platform arithmetic): at `a = 1`, `A(Z0) = +1.1526611e-3`, `A(z_s) = +1.1526444e-3` at `z_s = 0.01089717`,
  `|A(z_s)/A(Z0) - 1| = 1.4488e-5` against `5.2063e-4 + 5.2274e-4 = 1.0434e-3`; at `a = 3.53`, `A(Z0) = +2.7844839e-3`, `A(z_s) =
  +2.7845896e-3` at `z_s = 0.00701489` (grid index 1, the extended grid), `3.7960e-5` against `5.0979e-4 + 5.0302e-4 = 1.0128e-3`.
  These are the platform numbers this file's XW2 (b) row reprints; **no kernel or kernel-mode referee value of A2 exists.**
- `first_heat3_run/GA.txt` (G-A green on lane W at `d4ca1edc`); `engine/kernel/LANE_W_LOG.md`; `engine/kernel/gate_w/fh3_ga.mjs`;
  `examples/wframes.rs`, `examples/lanew_ref.rs` (`cell`), `engine/kernel/lanew_run.mjs` (`cell`); crate 4's `x_heat.rs`, `lib.rs`,
  `Cargo.toml`, `DIGESTS`; `engine/crates/holon-baryo/examples/first_heat2_a2.rs` in full.
- This session's B3 arm on the same branch (`FIRST_HEAT3_B3_RESULTS.md`, `607533d3`): B-HOT-QUIET at `a = 1`, B-OVERFULL at
  `a = 3.53`.

## 1. The builder, bound

**Source:** `engine/crates/holon-baryo/examples/first_heat2_a2.rs`, sha256 `5fbb19af4afb8713e30c1bf57adffa5ac997ca84e9eef758b72aed401e05c3ca`,
last changed at `d61f627e` (2026-12-07), byte-equal at `13bad2a8`; the binary that printed `first_heat2/RUN_a2.txt` was built from it.

**Crate 4 gains `src/x_heat2.rs`** (`pub mod x_heat2;` in its `lib.rs`): that file's lines 27 to 31 (the `use` lines), 34
(`G_STAR`), 41 to 43 (`A2_CELLS` and its doc lines), 87 to 155 (`record_step`, `ext_grid`, `Late`, `start_index`, `late_on`) and
209 to 213 (`z_first`), verbatim, in that order; then `pub fn` wrappers that only call them and read their fields:
`ext_grid_pub(z_min, step_mult) -> (Vec<f64>, usize)`, `late_on_pub(z, k, z0, n_i) -> (Source, usize, f64)`, `z_first_pub(a, m) ->
(f64, f64)`, `record_step_pub() -> f64`, `a2_cells() -> [(f64, f64, f64, f64, f64); 2]`. `ticks_abs` and `rich_on` are crate 4's
`x_heat` (the same expressions, already bound). `DIGESTS` gains one row per span (sha256, local path, repository path, commit
`d61f627e`, source lines, local lines); XW2 (0) checks each against `git show d61f627e:<path>`.

**`wframes` gains two modes** (`examples/wframes.rs`; nothing in its other modes changes):
- `a2cell <dir> <prefix> <K> <z_ext> <z0> <thermal|N_i> <n,n,...> [step_mult]`: `(g, _) = ext_grid_pub(z_ext, step_mult)`;
  `(s, i_s, z_s) = late_on_pub(g, K, z0, n_i)`; table `<prefix>_t<n>` = `ticks_abs_pub(&s, &edges_tau(n, z_s, Z1))` in TS's format.
  Each line also prints `z_s` and `i_s`.
- `a2grid <z_ext> <step_mult>`: G-A2x's figures on the frozen spans (`ext_grid_pub`, `geomspace`, `record_step_pub`): the number of
  points prepended, the lowest point, whether every record point is kept bit for bit, the worst `|ln(z[i+1]/z[i]) / step - 1|` below
  and across `Z0`, whether the grid reaches below `z_ext`.

**Which builder each width uses** (FIRST-HEAT-2's RULING2-1 and 2-2): both widths use `a2cell` with `z_ext = z0 = z_first(a, M)`
(`z_first_pub`, from `A2_CELLS`' `M`). At `a = 1`, `z_first = 0.010893 >= Z0`: `ext_grid` returns the record's grid and `z_s` is the
first grid point at or above it. At `a = 3.53`, `z_first = 0.007008 < Z0`: the grid is extended below `Z0` at the record's step.

## 2. Gates (lane W, `engine/kernel/gate_w/fh3_a2.mjs`; tables in scratch; records `conformance/omega/first_heat3_run/a2/`)

- **XW2 (0), the spans.** Every new `DIGESTS` row equals `git show d61f627e:engine/crates/holon-baryo/examples/first_heat2_a2.rs`'s
  lines; every earlier row unchanged. *Plant XW-P-A2a:* one byte of a scratch copy of `x_heat2.rs` changed must turn the row red.
- **XW2 (b), the A2 row.** The referee in platform mode (`lanew_ref cell --platform`) on `a2cell` tables reprints `RUN_a2.txt`'s
  A2 figures as the frozen instrument printed them: at each width `A(Z0)` and `A(z_s)` in `{:+.7e}`, `z_s` in `{:.8}`, each `e` in
  `{:.4e}` and `order` in `{:.4}`, `|A(z_s)/A(Z0) - 1|` in `{:.4e}`, and the instrument's own `inst_a` bits equal to the referee's
  platform bits. Every figure equal to the record's text.
- **G-A on the builder (FIRST-HEAT-3 amendment 1, section 2; FIRST-HEAT-2's G-A2).** Rows 1 to 4 of G-A, unchanged in their bars,
  on `a2cell` tables built with `z_ext = z_first(3.53)`, `z0 = Z0`, `thermal`: row 1 the kernel's three nets and `A` equal the
  referee's in kernel mode in every bit; row 2 the platform `A_th` `+1.1526611e-3` and `+2.7844839e-3` with its bits equal to the
  frozen instrument's; row 3 `|A_kernel - A_platform| <= 0.5 (2 x 128 x b2 + 64 x b1)`; row 4 the order in `[0.98, 1.05]`. Beside,
  deciding nothing: whether each `a2cell` table at `Z0` is byte-identical to `wframes cell`'s at `Z0`. *Plants:* `N_i = 0` at `Z0`
  (row 3 against `A_th` must fail); the ladder built at `32, 64, 256` labelled `32, 64, 128` (row 4 must fail).
- **G-A2x.** `a2grid z_first(3.53) 1`: record points kept bit for bit, worst step deviation `<= 1e-8`, the grid reaching below
  `z_first`. *Plant:* `a2grid z_first(3.53) 2` (twice the step) must fail the step bar.

## 3. The read (FIRST-HEAT-3 A2, the stake's bar and branches)

At each width, `K = 2.864`, the width's `kappa` (`0.03582`, `0.1046`), rungs `32, 64, 128`: the kernel's `A(z_s)` on `a2cell` tables
at `z_ext = z0 = z_first`, thermal, and the kernel's `A(Z0)` from G-A's builder tables. `e` and the order are `x_heat::rich_on_pub`
on the kernel's nets (host arithmetic; row 1 makes them the referee's). **The bar is the stake's:** `|A(z_s)/A(Z0) - 1| <= e(A(z_s))
+ e(A(Z0))`; A2 also needs the Richardson rule (order in `[0.98, 1.05]`, `e <= 0.01`) at both starts, else A-NOT-READ. **Branch per
width, exactly one, the stake's order:** A-NOT-READ, A-DIFFERS, A-OVERFULL (B is B-OVERFULL), A-ACCEL (B is B-ACCEL, B-NOT-READ or
B-NO-ROW), A-LOUD (B-HOT-LOUD), A-HOT-OWED (B-HOT-QUIET), with B as read in `FIRST_HEAT3_B3_RESULTS.md`. **The read is made twice in
order** (table build, kernel, referee, then all again into a second scratch directory); the two read files' bytes and the tables'
digests are compared.

## 4. Plants

| # | plant | must turn red | landing |
|---|---|---|---|
| XW-P-A2a | one byte of a scratch copy of `x_heat2.rs` | XW2 (0) | the span's digest |
| G-A-P1 | `N_i = 0` at `Z0` on the builder | G-A row 3 | `-2.7193110e-3`, `-6.4239781e-3` on the record's builder (`GA.txt`) |
| G-A-P2 | built `32, 64, 256`, labelled `32, 64, 128` | G-A row 4 | order `1.5011` (`GA.txt`) |
| G-A2x-P | twice the step | G-A2x | step ratio `2`, deviation `1.0` |

## 5. The build and the run

1. crate 4's `x_heat2.rs`, `lib.rs`, `DIGESTS`; 2. `wframes`' two modes; 3. the host `gate_w/fh3_a2.mjs` (XW2 (0)'s new rows,
XW2 (b), G-A on the builder, G-A2x, the plants, the read); 4. the plants run; 5. the gates read; 6. the read, twice. Every build and run
through `~/.local/bin/grace-sched run --owner holon --kind "FH3 A2 <what>" --peak <GB> --priority low --wait 86400 --timeout <s> --
nice -n 19 <cmd>`, one at a time, at most two threads, `CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-fh3`. No card.
