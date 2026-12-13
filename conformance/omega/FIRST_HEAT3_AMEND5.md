# FIRST-HEAT-3 amendment 5: both arms read at one more width, the cell's own length a = 4 sqrt(ln 2) / 3

FROZEN 2026-12-13, committed alone on `omega/first-heat3-run` (after `958eb3d8`) before any code or run of this file. The frozen
stake (`9889dcef`), its two widths `a = 1` and `a = 3.53`, its bars and its branches stand unchanged; amendments 1 to 4 and
`engine/kernel/SPEC_S1X_AMEND8_A2.md` stand in every line this file does not settle. This file adds one width to both arms and
changes no bar, no band and no branch.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT, M-IDLE-CALIBRATED-TIMEOUT, M-HOMOG, M-COND-PROBE.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Every plant of section 4 is read on its gate's own lines at the new width and is nonzero in that
  carrier: it changes the start, the scale, the time law, the radius or a table's rung, and nothing else.
- **M-CONTROL-CANNOT-FAIL.** Each plant was checked on paper to move its gate's number past the bar (section 4's last column).
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** The cell's length is cited at its commit on `origin/main`; the record each reprint
  reproduces is named with its commit.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path (`~/.local/bin`) and by "inside" in its ordinary sense (a number
  inside a bar, a point inside the grid); nothing is placed in space and no probe is conditioned on a region.

witness: `step5_no_change_no_matter` (StraightLine.lean: A2 reads the excess the walk's changing read leaves, started at the walk's
first frame) and `step8_speeds` (the tensor walker at light's speed); neither arm tests what the spine proves

## 0. Seen when this was written

- **The cell's length**, the research lead's ruling of 2026-12-13: a step of three cells holds one word, four bits, counted whole,
  so the cell is `a = 4 sqrt(ln 2) / 3 = 1.1100728...` Planck lengths (`lean/CIRISHolon/ClosedGroup.lean`, `cell_of_sixteen`;
  `conformance/unify/CLOSED_GROUP.md`, "Ruled, 2026-12-13"; on `origin/main` at `bcf8b04c`). The record's measured step over three
  is `1.08333` to `1.23667`.
- **B3 at the staked widths** (`FIRST_HEAT3_B3_RESULTS.md`, `607533d3`): B-HOT-QUIET at `a = 1`, B-OVERFULL at `a = 3.53`;
  `Q(k*) = 7.1009e-82`, `1.327e-71` of `Q_bar = 5.3502e-11`; the band's largest `5.681e-81` at `0.1 Mpc^-1`; `r_equiv = 4.78e-73`;
  `n_crit = 1.4255e97`; `T_g,0 = 0.70202` K; `Delta N_eff = 0.01938`; per cell area `0.7519` and `4.987`. Q does not depend on the
  width (the stake).
- **A2 at the staked widths** (`FIRST_HEAT3_A2_RESULTS.md`, `958eb3d8`): A2 holds, `1.4488e-5` against `1.0434e-3` (`a = 1`) and
  `3.7960e-5` against `1.0128e-3` (`a = 3.53`); A-HOT-OWED and A-OVERFULL; `A(Z0) = +1.1526611e-3`, `+2.7844839e-3` at `kappa =
  0.03582`, `0.1046`.
- **Arithmetic at the new width, by the stake's own formulas** (node, double precision, while drafting): `a = (4 sqrt(LN_2)) / 3`
  with `LN_2` the platform constant `0x3FE62E42FEFA39EF`, `a = 1.1100728148769303` (bits `0x3FF1C2DBB6413385`); `T_1 = M_Pl /
  sqrt(2 h a) = 1.6353e18` GeV; per cell area `0.7519 a^(3/2) = 0.87936` (`<= 1`: the bath fits, as the stake's rule `a < 1.209`
  says); per Planck area `0.7519 / sqrt a = 0.71361`. `z_first = sqrt(2a/n')` waits on the width's `n'`, which no record holds: it
  is the first number this file computes (section 1). **No walk, no fixed point, no table and no kernel or referee value at the new
  width has been computed.**
- **Forecast, counting zero:** B-HOT-QUIET and A-HOT-OWED.

## 1. The width's row (the stake's "T* = M, n', kappa per width: CELL_WIDTH1_RESULTS.md")

The record's procedure (`engine/crates/holon-baryo/examples/cell_width.rs`, CELL-WIDTH-1) at `a`: `n' = a (d / eta) |A_phys(kappa(n'))|`,
the largest root of `fixed_points(rhs, 1, 1e10, 1400)` on the grid `geomspace(1e-8, 2, 150)` at `K = washout_k(2.24, 228.75, 0.9996,
2, 174)`, rungs `32, 64, 128`, `p = 0.5`, tan beta 50 (`c = 4.83e-3`, `y = 0.535`, `h = 1.66 sqrt(228.75)`, `d = 8.92e-3`, `eta =
6.1e-10`); `kappa = kappa_of_n(c, y, h, n')`; `M = T* = M_Pl / sqrt(h n')`. **It is computed on lane W** (`sxw_grid`, `sxw_solve`
with `scale = a`, `sxw_direct`; `lanew_run.mjs root` with the scan `(1, 1e10, 1400)`), its tables `wframes ladder` at that `K`.

**G-CELL.** (i) the kernel's roots at `a = 1.1100728148769303` equal the referee's in kernel mode in every bit (`lanew_ref root`,
which takes the scan as arguments, section 3); (ii) the referee in platform mode on the same procedure at `a = 1` and `a = 3.53`
reprints CELL-WIDTH-1's rows (`CELL_WIDTH1_RESULTS.md`, tan beta 50): `n' = 1.68561e4`, `1.43741e5` and `kappa = 0.03582`,
`0.10460`, at the printed figures; (iii) the direct check at the new width's root within `1e-5` relative (the record's residual
column). *Plant G-CELL-P:* `scale = 1` at `a = 3.53` must miss (ii) (it gives the `a = 1` root).

The new width's `kappa` and `M` are the kernel's doubles, carried as bits; `z_first` is crate 4's `z_first_pub(a, M)` (amendment 8
amendment 2), which recomputes `n'` from `M` by `frames_per_hubble_time_at`.

## 2. The arms at the new width

**B3.** G-H1 at the new width: `T_1` reproduces section 0's `1.6353e18` at five figures, and `z_first` from `n'` and from
`z_first_pub` agree at the printed figures; TP-H1 at the new width moves `z_first` by `sqrt 2`. G-H2 adds the width to its four:
`0.87936` and `0.71361` at four figures (`8.794e-1`, `7.136e-1`); TP-H2 halves them. G-T1, G-T2, G-T3 and Q do not depend on the
width and are read once, as staked. **The B branch at the new width**, exactly one, in the stake's order (B-NOT-READ, B-OVERFULL,
B-ACCEL, B-HOT-LOUD, B-HOT-QUIET, B-NO-ROW), with the history's conditions read at this `a` (`a''/a` at frames `10^j` to the
pivot's re-entry; `p_1*` inside the zone). The host and the referee take the width and its `n'` as an argument (`--cell a,n'`);
G-AGREE compares their files byte for byte.

**A2.** At the new width's `kappa`: G-A's rows 1, 3 and 4 on the builder's tables at `Z0` (row 2's record reprint has no record at
this width; in its place the referee's platform bits equal the frozen instrument's on the same tables); both plants (`N_i = 0` at
`Z0`, the ladder built at 256). G-A2x at the new `z_first` when it lies below `Z0`; when it lies at or above `Z0` the builder uses
the record's grid unextended and G-A2x is printed as not applicable. The read: `A(z_s)` against `A(Z0)` at the new width, the
stake's bar `|A(z_s)/A(Z0) - 1| <= e(A(z_s)) + e(A(Z0))` and its Richardson rule. **The A branch**, exactly one, in the stake's
order, with B at the new width.

Every gate at the staked widths is rerun with it (amendments 2 to 4, `SPEC_S1X_AMEND8_A2.md`), every plant run before any gate is
read.

## 3. The instrument changes (committed before the gates)

- `wframes` (`holon-kernel-ref/examples/wframes.rs`) gains `kwash` (prints `washout_k(2.24, 228.75, 0.9996, 2, 174)` as a round-trip
  decimal) and `zfirst <a> <M>` (prints `z_first_pub(a, M)`); its other modes unchanged. The width itself is an argument of the
  existing `a2cell` mode: no table mode changes.
- `lanew_ref root` takes optional `nlo nhi npts` after its six reader arguments (default `1 1e9 1200`, unchanged for every earlier
  call) and an optional `--grid lo hi ng`.
- `gate_w/fh3_a2.mjs` gains `cell` (G-CELL and its plant) and runs its gates and read at the three widths; `gate_s1x/fh3t.mjs` and
  `fh3t_ref.rs` gain `--cell a,n'`.

## 4. Plants added at the new width

| # | plant | must turn red | landing (on paper) |
|---|---|---|---|
| G-CELL-P | `scale = 1` at `a = 3.53` | G-CELL (ii) | `n' = 1.68561e4` against `1.43741e5` |
| TP-H1 (new width) | `t = 1/H` | G-H1 | `z_first` moved by `1/sqrt 2`, `T_1` by `sqrt 2` |
| TP-H2 (new width) | `R = a` | G-H2 | `0.43968` against `0.87936` |
| G-A-P1 (new width) | `N_i = 0` at `Z0` | G-A row 3 | the empty start's negative `A`, as at the staked widths |
| G-A-P2 (new width) | built at 256, labelled 128 | G-A row 4 | order near `1.5` |

## 5. Records and the run

Records under `conformance/omega/first_heat3_run/a_cell/`; results `conformance/omega/FIRST_HEAT3_CELL_RESULTS.md`. The read is
made twice in order and the bytes compared. Every build and run through `~/.local/bin/grace-sched run --owner holon --kind "FH3 cell
<what>" --peak <GB> --priority low --wait 86400 --timeout <s> -- nice -n 19 <cmd>`, one at a time, at most two threads,
`CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-fh3`. No card. The work stops under 31 GB free.
