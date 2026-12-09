# FIRST-HEAT-3 amendment 1: lane W bound for A2's cell and gate G-A

DRAFT 2026-12-09, committed alone, after `engine/kernel/SPEC_S1X_AMEND8.md` (lane W) was frozen and before gate G-A is run. The
frozen stake (`conformance/omega/FIRST_HEAT3_STAKE.md`, `9889dcef`) stands in every line this file does not settle. This file is
the order of work's item 3, second half ("amendment binding lane W ... committed alone before its build"); the amendment binding
TENSOR to lane M is the first half and is not this file's. It changes no bar, no branch and no prediction of the stake.

misfits: M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT, M-CONTROL-CANNOT-FAIL, M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-COND-PROBE, M-IDLE-CALIBRATED-TIMEOUT.
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** The record G-A reproduces (`conformance/omega/first_heat2/RUN.txt` lines 32, 33,
  commit `c46fe0b1`) and the code that printed it (`first_heat2.rs`, sha256 `d958ec3f...`, bound in lane W's frozen crate 4) are
  named beside each other.
- **M-CONTROL-CANNOT-FAIL.** Both of G-A's plants were checked on paper to move their reads: `N_i = 0` is the record's empty
  start, whose number is the record's `A_late` (`-1.8988103e-5` against `A_th = +1.1526611e-3` at `a = 1`); a top rung built at `n = 256` and labelled
  `128` halves the top rung's net to first order, which moves the least-squares order off `1`.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant is read on its gate's own carrier (the cells or rows that gate prints) and is nonzero in that carrier: it changes the table, the reader or the constant that carrier reads, and nothing else.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path (`~/.local/bin`) and by "inside" in its ordinary sense (a crossing inside the band, a state inside the grid); nothing is placed in space and no probe is conditioned on a region.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.

witness: `step5_no_change_no_matter` (StraightLine.lean: the cell reads the excess the walk's changing read leaves; A2 reads the
object step 5 names at the walk's first frame, and tests nothing the spine proves)

## 0. What was seen before this was written

- Lane W's contract and its gates (`SPEC_S1X_AMEND8.md`; the letter in `engine/kernel/S1X_RESULTS.md`). XW2 (b) reprinted, in
  platform mode, the `A_late` and `A_th` fields of `first_heat2/RUN.txt` lines 32 and 33 byte for byte (`+1.1526611e-3` and
  `+2.7844839e-3` among them): the record's own numbers, in the instrument's arithmetic.
- No kernel-mode or kernel value of G-A's cell, and no value of A2 at `z_first`, was computed before this file.

## 1. G-A on lane W, restated as lane W's contract requires

`SPEC_S1X_AMEND8.md` section 0: the kernel equals the referee in kernel mode bit for bit; the referee in platform mode equals the
instrument and its records bit for bit; the kernel stands against the records within XW3's bar, because its `exp` is S4's and the
records were made with the host's libm. G-A's "reproduces the record's `A_th` bit for bit" is read on lane W as three rows, all
required:

1. **The kernel against the referee, bit for bit.** At `a = 1` (`kappa = 0.03582`) and `a = 3.53` (`kappa = 0.1046`), `K = 2.864`,
   `z_s = Z0` thermal (`late_source(2.864, Z0, Thermal)`, which is `walk::source(2.864)` bit for bit), the tables
   `ticks_abs(.., edges_tau(n, Z0, Z1))` for `n = 32, 64, 128` with labels `32, 64, 128` and `decays = 1.0` (`wframes cell`), the
   kernel's three nets (`sxw_net(t, 0.5, kappa)`) and `A` (`sxw_aphys(0.5, kappa)`) equal `holon-kernel-ref`'s `walkw` in kernel
   mode (`lanew_ref cell`) in every bit.
2. **The referee in platform mode against the record, bit for bit:** the same cell in platform mode prints `A_th` as
   `+1.1526611e-3` and `+2.7844839e-3` and its bits equal the frozen instrument's (lane W's XW2 (a) and (b) on the same
   arithmetic; this gate reruns the cell itself).
3. **The kernel against the record within XW3's bar:** `|A_kernel - A_platform| <= 0.5 (2 x 128 x b2 + 64 x b1)`,
   `b_t = 2e-15 m_t / decays_t` (`decays = 1.0`; `m` the rung's frame count), and the kernel's `A` printed with the record's
   format (`{:+.7e}`) beside the record's.

**Plants (the stake's):** `N_i = 0`, the record's empty start (`late_source(2.864, z0, Abundance(0.0))` at the record's late `z0 =
3.910` and `1.339`, the cell whose number the stake says it gives, the record's `A_late`; `wframes cell .. 0`), must not reproduce
`A_th` (row 2's bits and row 3's bar both fail); the ladder labelled `32, 64, 128` but built at `32, 64, 256` must fail the Richardson order range
`[0.98, 1.05]`. The order is `rich_on`'s least-squares `order` (`first_heat2.rs`, crate 4's `x_heat::rich_on_pub`) on the kernel's
three nets, host arithmetic, printed for the true cell and for the plant.

G-A is green when rows 1 to 3 hold at both widths and both plants convict. It is also the second half of RANK-JOIN-1's G-PIN
("FIRST-HEAT-3's G-A cell bit for bit against the referee"): row 1.

## 2. A2 on lane W

A2's cell is the same walk on tables from FIRST-HEAT-2's A2 builder (`engine/crates/holon-baryo/examples/first_heat2_a2.rs`:
`late_on` on the grid extended below `Z0`, `ext_grid`, because `z_first = 0.007008` at `a = 3.53` lies below the record's `Z0`).
That builder is not in lane W's frozen crate 4. **Owed before A2's read:** an amendment to `SPEC_S1X_AMEND8.md`, committed alone,
adding `first_heat2_a2.rs`'s builder spans to crate 4 and a `wframes` mode for them, with XW2 (b)'s reprint of `RUN_a2.txt`'s A2
lines as its gate. A2 is read only after every gate of this stake is green (G-H1, G-H2, G-T1 to G-T3 on lane M's TENSOR binding,
and G-A); its bar and branches are the stake's, unchanged.

## 3. The run

Every build and run through the scheduler:
`~/.local/bin/grace-sched run --owner holon --kind "FIRST-HEAT-3 G-A" --peak <GB> --priority low --timeout <s> --wait 86400 --
<cmd>`. The gate's script is `engine/kernel/gate_w/fh3_ga.sh`; its log is committed with `conformance/omega/first_heat3_run/`
`GA.txt`.
