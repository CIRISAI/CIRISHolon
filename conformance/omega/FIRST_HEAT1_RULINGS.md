# FIRST-HEAT-1 rulings on the instrument's readings

Committed alone, 2026-12-06, after the instrument was written and before it has been compiled or
run. No number of this campaign has been computed by the walk. The instrument's writer marked
fifteen places where `FIRST_HEAT1_STAKE.md` can be read in more than one way and implemented the
most literal reading of each. Each is ruled here. The stake is not changed. The writer's full
account of every reading, and what the output would be under the other, is
`first_heat_prefreeze/INSTRUMENT_REPORT.md`.

The rule applied to all fifteen: the literal text of the stake where it has one; the record's own
convention where the stake is silent; and where neither decides, the reading that makes a staked
statement harder to pass or a row easier to mark NOT READ. No ruling was chosen for what it does
to an expected outcome.

| # | point | ruling | why |
|---|---|---|---|
| 1 | the values of `K` | the stake's printed values: `2.864`, `11.43`, `55.2422`, `64.2` | literal; the record's `2.8642`, `11.4312`, `64.163` are printed beside them |
| 2 | FH2's cell | the stake's printed roots: `a = 1` at `kappa = 0.03582`, `z0 = 3.910`; `a = 3.53` at `kappa = 0.10460`, `z0 = 1.339` | FH2's "Where" names the numbers; the root solved in this run is printed beside them |
| 3 | the Richardson error `e` | `|R(128) - R(64)| / |R(128)|`, both in one normalisation | the stake calls `e` a relative error; the other reading is twice this and is not one |
| 4 | G4's reference integration | fourth-order Runge-Kutta, uniform in `z`, `1e5` steps and `2e5`; the `2e5` run is the reference and the difference is printed | the stake fixes the count and not the spacing; uniform in `ln z` is unstable at the strong washouts, which would turn the gate red for a numerical reason |
| 5 | `A` outside `kappa` in `[1e-3, 10]` | the record's rule: `A` grows as `kappa` below the table and as `1/kappa` above; every reported point outside the table is flagged | the record's convention (`frame_join.rs`, `cell_width.rs`); the stake is silent |
| 6 | G2's cells | (a) all four `K`, `z0` = `1.339`, `3.910`, `5.94`, three rungs, all 61 `kappa`; (b) `K = 2.864` at `(3.910, 0.03582)` and `(1.339, 0.10460)`, `K = 55.2422` at `(5.94, 0.1)` | the stake names none; these are the cells the reads rest on |
| 7 | G3's cells | all four `K`, three rungs, all 61 `kappa`; the swap checks at the bath-only start `z0 = 3.910` | the checks are exact identities; the stake names no cell |
| 8 | G5's points | every possible FH4 point: the thermal root at all four `K`, at `a = 1` and `3.53` | a gate runs before any read, so it cannot wait for FH1 to name the rows |
| 9 | what turns G6 and G7 red | literal: a clean cell that fails is NOT READ and named; a gate is red only when its plant does not convict. If the reference cell fails clean, the run prints "conviction vacuous" and the cell is NOT READ | literal |
| 10 | "Q at the two edge columns" | the larger of `Q` at the edge column's own `n'` and the largest `|Q|` over scanned `n'` beyond the edge | the stricter of the two readings for the NOT READ rule |
| 11 | the labelled readings | every combination of `y` in `{0.421, 0.465, 0.535, 0.615, 0.732}`, `c` in `{1c, 2c, 3c}`, `d` in `{d/1.15, d, 1.15 d}`, less the nine band corners: 36 | the stake's own proxy table reads "3c, tan beta 55, d x 1.15", which only this set contains. These are labelled readings and enter branch B2c only |
| 12 | where B2 and B2c report | at the most favourable reaching set; where that set has no root of `Q = 1`, at its maximum, and the run says so | the stake says "the largest matter-sign root" without naming the set |
| 13 | which cells can make an FH1 row NOT READ | any cell computed under the row: the nine corners, the 36 readings, `Q_anti` and the reported root | literal ("a gate cell under the row"), and the stricter reading; the branch the numbers would otherwise give is printed beside NOT READ |
| 14 | `z90` | read from the tables at each verdict row's thermal-root `kappa`, with the linear crossing to the next column | `z90` is reported, not staked |
| 15 | FH3 with a NOT READ column | such a column is skipped and named; FAILS at the first failing read column, else NOT READ if any column is NOT READ, else HOLDS | a failure that was read is not hidden by a column that was not |

Choices the writer made without a marker are accepted as written and are listed in the report:
`A_th` is the absolute net, built as `A_0` is; G1(c) solves the fixed point with the instrument's
own table; `gates` writes its marker only when every clean gate is green and every plant turns its
gate red; `tables` and `read` refuse without the marker of the same binary.

One thing is not ruled because it is not a reading: the instrument has never been compiled. Faults
found on the first build are repairs to the code, made so that it does what the stake and these
rulings say; each is listed in the run record.
