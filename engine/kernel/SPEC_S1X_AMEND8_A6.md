# SPEC_S1X amendment 8, amendment 4: DL2-WASH-1's kernel fork (lane W2), its builder in frozen crate 4, its gates and its read

Renumbered on landing (2026-12-18): this is amendment 6, `SPEC_S1X_AMEND8_A6.md`; on its branch it was amendment 4, a number FILL-WRITE-1's builder (`SPEC_S1X_AMEND8_A4.md`) also holds.

Committed alone on `omega/dl2-wash1-run` before any code of this file is written, built or run. The run branch is based on
`omega/first-fill1-run` at `24dd1913`, which holds lane W, crate 4 and amendments 2 and 3. Amendment 8 (`cc49ef9e`) and its
amendments 1 to 3 stand in every line this file does not replace. DL2-WASH-1's frozen stake (`conformance/omega/DL2_WASH1_STAKE.md`,
`6ab32110`) and its amendment 1 (`69ce4893`) stand in every line. This file changes no bar, no branch and no forecast of the stake.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT, M-CONTROL-CANNOT-FAIL, M-IDLE-CALIBRATED-TIMEOUT, M-HOMOG, M-COND-PROBE, M-FIRST-VIOLATION-ONLY.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant of section 5 names the gate and the carrier it is read on, and is nonzero in that
  sector: one byte of a kept fragment, the fork's `B` line, the referee's mode, the general path's `perp` factor.
- **M-CONTROL-CANNOT-FAIL.** Each plant changes bits the gate compares, as section 5 shows; the stake's own plants are the stake's.
- **M-PROVENANCE-OVERREACH, M-STALE-INSTRUMENT.** A digest names bytes at a commit, not which build ran; each record names the
  instrument's commit beside it.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, never a sensor.
- **M-HOMOG, M-COND-PROBE.** Contacted only by the scheduler's path (`~/.local/bin`) and by "inside" in its ordinary sense.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.

witness: `step5_no_change_no_matter` (StraightLine.lean: the fork adds a washout to the travel of each sector and keeps the read;
the two sectors keep their orders; nothing the spine proves is tested)

## 0. What was seen

The frozen stake and its amendment 1. Amendments 2 and 3 and their hosts (`gate_w/fh3_a2.mjs`, `gate_w/ff1.mjs`). The fragments
`src/e0_two_sector.wat` (`$ts_travel`, `$ts_read`, `$ts_walk_y`, `$ts_out_y`) and `src/d8_walkw.wat` (lane W's region and exports),
`src/00_memory.wat`, `build.sh`. The referee `holon-kernel-ref/src/two_sector.rs` (`Mode`, `exp`, `travel`, `read_y`, `walk_y`) and
`walkw.rs`. FIRST-FILL-1's results. No value of the stake has been computed.

## 1. The fork, lane W2, on pages of its own

- **The kept fragments.** The fork is built from every fragment of `engine/kernel/src/` at this branch's base, byte for byte,
  except `00_memory.wat`. Those fragments build the certified kernel `2275b5d1`, lane W's certified `488faa8a` with FIRST-HEAT-3's
  TENSOR unit (`f0_tensorx.wat`). Among them are TS's `$ts_read` and lane W's `$a_exp` (`97_atom4.wat`), which the fork's unit
  calls unchanged. `engine/kernel/fork_dl2/DIGESTS` lists each kept fragment's sha256 at the base commit. XD0 checks it.
- **The fork's own fragments,** in `engine/kernel/fork_dl2/`:
  - `00_memory.wat` is the base's with one change: `(memory (export "memory") 2176 2176)` in place of `1784 1784`.
  - `g0_dl2walk.wat` is lane W2's unit.
  - `build.sh` wraps the kept fragments and the fork's two in `(module ...)` in name order, through `wasm-tools`, as `build.sh`
    does, into `fork_dl2/kernel_dl2.wasm`. With `00_memory.wat` unchanged it rebuilds the base `2275b5d1` byte for byte (XD0 (b)).
- **The region**, 392 pages from page 1784 (`$HEADD = 0x6F80000`):
  - header `0x0`: i32 `m` 0, refusals 4; f64 `decays` 8;
  - TS's slot form at `0x100` (`m` @0, `kind = 0` @12, `washout` @16, `read` @20, `p` @32, `kappa` @40, `decays` @56, `s2` @64,
    `c2` @72);
  - `OUT0` (the lepton, ER) at `0x200` and `OUT1` (the antilepton, RE) at `0x280`, in TS's layout;
  - the start states at `0x400` (lepton `A, B, X`, then antilepton `A, B, X`);
  - the tables at `0x10000`: `OM_P` +0, `SV` +`0x600000`, `H` +`0xC00000`, `OM_PERP` +`0x1200000`, each up to `786,432` entries.
    That holds the `691,200` frames of the top rung on `[60, 120]` for G-ODE.
- **The unit.** `$dl_travel(A, B, X, om_p, sv, om_perp)` is TS's `$ts_travel` for `A` and `X`, with the stake's two lines added:

  ```
  A' = (0.5 + (A - 0.5) exp(-om_p)) + sv           (TS's $ts_travel, its operation order)
  B' = B + (B - 0.5) (exp(-om_perp) - 1)
  X' = (X exp((-0.5) om_p)) exp((-0.5) om_perp)
  ```

  `exp` is `$a_exp`. `$dl_walk(order, out, start)` is `$ts_walk_y` at kind 0, line for line, with `$dl_travel` in place of
  `$ts_travel` and the start state read from `start` in place of `(0.5, 0.5, 0)`. The read is TS's `$ts_read` on the slot at
  `0x100`.
- **The exports.**
  - `dl_init()` sets the start states to `(0.5, 0.5, 0)`.
  - `dl_base(i)` returns the table `i` (0 to 3) or the header (4).
  - `dl_frames(m, decays) -> i32` checks every table entry as `sxw_frames` does, with `om_perp` held to `om_p`'s domain.
  - `dl_start(s, A, B, X)` sets sector `s`'s start (0 the lepton, 1 the antilepton).
  - `dl_net(p, kappa, read) -> f64` runs the lepton at order 2 (ER) into `OUT0` and the antilepton at order 1 (RE) into `OUT1`,
    and returns `(excess0 - excess1) / decays`.
  - `dl_exp(x) -> f64` is `$a_exp(x)`, for G-GEN's `exp(+-0)` row.

## 2. The referee, the builder and the tables

- **The referee** is `holon-kernel-ref/src/walkw_dl2.rs`, the twin of the unit in two modes. In kernel mode `exp` is
  `atom4::exp_k`; in platform mode it is `f64::exp`. Every line is in the unit's order. Its read is `two_sector.rs`'s kind-0 read,
  line for line.
- **The builder** is `engine/crates/holon-baryo/examples/dl2_wash1.rs`, written after this file. It holds:
  - the stake's rates: `Delta W_j = c_j / z^2` with `omega_f`; the on-shell term `(m1 / m_j) W(z_j; K_j)`; `K_j = K m_j / m1`;
    `z_B` from BDP Eq. (59) by bisection; the three lines' switch-ons;
  - `dl_source`, which is `late_on`'s source at `Z0`, thermal, on the record's grid, with `w_p = w + Delta W_1 [z >= z_on,1]`,
    `w_perp` beside it, each cumulated by the record's trapezoid;
  - `dl_ticks`, which is `tick_data` on `(z, g, w_p, wc_p)` for `om_p`, `sv`, `h`, and on `(z, 0, w_perp, wc_perp)` for `om_perp`;
  - the general path, a platform-mode walk on those tables with the stake's EVOLVE and the record's read (G-PLAT, G-FORM);
  - the strength factor `2^k`, and G-ODE's continuation on `[60, 120]`: a grid `geomspace(60, 120, 2000)`, `g = 0`, the tail's
    rates.
- **Crate 4 gains `src/x_dl2.rs`**, those items of the builder verbatim, with `DIGESTS` rows as amendment 3 wrote them.
- **`wframes` gains two modes:**
  - `dlcell <dir> <prefix> <width> <row> <line> <variant> <n,n,...>` writes `<prefix>_t<n>.bin` as `m`, `decays = 1.0`, `OM_P`,
    `SV`, `H`, `OM_PERP`;
  - `dlode <dir> <prefix> <width> <row> <line> <k> <n,n,...>` writes the continuation's tables.
  - The widths are the stake's three, the rows S-O2, S-O3, S-R1, S-1F, and the lines L-zB, L-1, L-3. The variants are the
    primary, `F_susy = 3`, `F_susy = 1`, `108.75`, `z_on,1 = 1`, off, and the plants'.

## 3. The tail, the host and the runner

- **The tail** is the stake's first-order equation, `n' = (L_E + L_R) n` and `D' = (L_E + L_R) D + (1/z) [L_R, L_E] n`. It is
  integrated by classical fourth-order Runge-Kutta in `z` from `60` to `Z_T = 1,966,080`, at steps `1/2`, `1/4` and `1/8`. It is
  carried twice: by the host in JavaScript and by the referee's example `holon-kernel-ref/examples/dl2_ref.rs` in Rust. G-ARITH
  compares the two. `L_E` is `r_p = Delta W_1` and `r_perp = (m1/m_j) W(z_j; K_j) + Delta W_j` past their switch-ons; the record's
  `W` and the source are dropped there. `L_R = -kappa v w^T`.
- **The runner** is `fork_dl2/dl2_run.mjs`. It loads `dlcell` tables into the fork's tables and runs `dl_net`, returning the
  kernel's bits and the end states.
- **The host** is `gate_w/dl2.mjs`, with the stages `gates` and `read`. It holds the stake's gates and plants, the three lines'
  branches, the rows beside and the views. Each cell's tables are built, walked and deleted in scratch.

## 4. Certifying the fork before any read

- **XD0 (a), the kept fragments.** Every kept fragment's sha256 equals `DIGESTS`'s row.
- **XD0 (b), the base rebuild.** `fork_dl2/build.sh` with the base's own `00_memory.wat` rebuilds `2275b5d1` byte for byte. The
  fork's module differs from it only by the memory line and the new unit.
- **XD1, the stake's G-K.** On every table of every gate and of the read, `dl_net`'s return and both `OUT` records equal the
  referee's in kernel mode in every bit.
- **XD2, the stake's G-PLAT.** The referee in platform mode equals the builder's general path in every bit on every table.
- **XD3, the stake's G-GEN.**
  - At `om_perp = 0`, the fork's `dl_net` equals lane W's `sxw_net` in every bit, on the same `OM_P`, `SV`, `H`. Lane W is run
    twice: in the fork's module and in the certified `488faa8a`.
  - `dl_exp(-0.0)` and `dl_exp(0.0)` are `0x3ff0000000000000`, as is the referee's `exp_k` of each.

## 5. Plants

| plant | fault | gate | failing number |
|---|---|---|---|
| XD-P0 | one byte of a scratch copy of a kept fragment | XD0 (a) | its row's digest differs |
| XD-P1 | the fork's `B` line as `0.5 + (B - 0.5) exp(-om_perp)` in a scratch build | XD1 | from the first frame where `B != 0.5` and `om_perp > 0`, the two forms round differently on some frame of the read's tables. The plant is read as convicting when any `OUT` word differs, and the count of differing frames is printed |
| XD-P2 | the referee in platform mode where XD1 asks for kernel mode | XD1 | `f64::exp` and `exp_k` differ in the last bit on some argument of every table; `dl_net` differs |
| XD-P3 | the general path's `perp` factor omitted | XD2 | `B` differs from the first frame where `om_perp > 0` and `B != 0.5` |
| XD-P4 | `om_perp` set to `om_p` at XD3 | XD3 | the stake's P-PROJ |

The stake's plants of its section 4 are read as the stake states them.

## 6. The build and the run

The tasks, in order:
1. The builder, committed.
2. Crate 4's `x_dl2.rs`, `DIGESTS` and `wframes`' two modes; the fork's fragments, `DIGESTS` and `build.sh`; the referee, its
   example and the runner; the host. All committed before any gate.
3. The fork's build and XD0 to XD3 with their plants; the stake's gates and plants; the records committed.
4. One cell's measured cost to the lead.
5. The read, twice in order into two scratch directories, with the bytes compared.
6. `DL2_WASH1_RESULTS.md`.

Every build and run goes through `~/.local/bin/grace-sched run --owner holon --kind "DL2 <what>" --peak <GB> --priority low --wait
86400 --timeout <s> -- nice -n 19 <cmd>`, one job at a time, at most two threads. The build uses
`CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/target-ffr` and `CARGO_BUILD_JOBS=2`. No card. A job's waiter waits on a DONE or
FAILED line.
