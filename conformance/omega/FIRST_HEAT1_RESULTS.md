# FIRST-HEAT-1 results: a late start reverses the sign of the frame's excess

Stake `FIRST_HEAT1_STAKE.md` (frozen alone, reviewed once), rulings `FIRST_HEAT1_RULINGS.md`
(alone, before any build), instrument `engine/crates/holon-baryo/examples/first_heat.rs`
(committed before any build). Run 2026-12-06, single-threaded, binary fingerprint
`75c5c1f17e2ddf7b`. Records: `first_heat1/RUN_gates.txt`, `RUN_tables_1.txt`,
`RUN_tables_2_and_read.txt`, the four tables and `gates_green.txt`.

## The finding

**Started at the hottest bath the gravitational-wave limit allows, with no heavy states present,
the frame's walk leaves an excess of the opposite sign to the one it leaves from a thermal start.**
The staked read FH2 is a read, and both of its rows fire DEPARTS with a sign flip:

| row (`K = 2.864`) | start `z0 = M/T_max` | `A_late` | `A_th` | `R_A = A_late/A_th` | expected from the efficiency, `R_0` | branch |
|---|---|---|---|---|---|---|
| cell of one Planck length, `a = 1` | `3.91` | `-1.899e-5` | `+1.153e-3` | `-0.0165` | `+0.1805` | DEPARTS, sign flip |
| measured cell width, `a = 3.53` | `1.34` | `-1.445e-3` | `+2.784e-3` | `-0.519` | `+0.6534` | DEPARTS, sign flip |

The reviewer's pre-freeze emulation predicted the flip (`first_heat_prefreeze/REVIEW.md`,
finding 2), and the stake carried a branch for it.

The flip does not go away when the start is made earlier. With no heavy states at the very
start of the record's own grid (`z0 = 0.01`), the late start's excess against the thermal one is
`-2.36` at `K = 2.864` and about `-15.6` at `K = 55.24` (tables; the `K = 55` and `64` columns are
NOT READ by G6). The frame's excess, unlike the textbook efficiency, does not forget how it started,
even at strong washout: it depends on the heavy states being in equilibrium at the start.

## Every staked read, as the rules decide it

- **G1 to G6:** green on the first build; every one of the nine planted faults caught.
- **G7:** the plant convicts. At the primary maximum the clean cell fails the 1 % rule, so its
  conviction is vacuous and the cell is NOT READ (ruling 9).
- **FH1, all eight rows: NOT READ.** The matter-sign maximum is at or below `0.0026` of the measured
  excess on every row, and the antimatter-sign maximum is `0.086` to `0.579`. No row reaches the
  measured excess with either sign. But the stake's NOT READ rule (an edge column above 10 % of
  `|Q_max|`, and G6/G7 at the maximum's cell) fires on every row, because a maximum near zero makes
  "10 % of `|Q_max|`" near zero and puts the maximum at the table's edge, where `|A|` is of order
  `1e-10`. B3 ("no matter-sign excess at any mass") is therefore not the staked branch, though every
  number under it says so. This is a fault in the stake's rule for the case the review added; it is
  owed as an amendment before any rerun (below).
- **FH2, both rows: DEPARTS, with a sign flip** (above).
- **FH3, all four rows: NOT READ** (every column fails G6 or the tolerance cap). The unread ratios
  are far from 1 at every column: the strong washout does NOT forget its start in this model.
- **FH4: not read**, as the stake requires on NOT READ rows.

## What the run had to be restarted for

The first read was refused: no gates marker. The session lead had switched branches in the worktree
the run was writing to, which moved the marker and three finished tables aside and lost the fourth.
The marker and the three tables were restored unchanged (their fingerprint is the binary's), the
fourth table was recomputed by the same binary, and the read was run again. Both read attempts are
in the record.

## What it says, and what it does not

It says that in the decays-and-inverse-decays model, with `Delta L = 2` washout and `Delta L = 1`
scatterings omitted, the frame cannot make the measured matter excess from a bath that starts at or
below the reheating bound with no heavy states: what it makes there has the wrong sign. It does not
say what a non-thermal source would do (FH4 was not read), and it does not say anything outside the
model's stated omissions.

## Owed, each staked before it is run

1. An amendment to FH1's NOT READ rule for the case `Q_max <= 0`, written now that the case has
   been seen, and saying so; then FH1 read again from the same tables.
2. FH4: the non-thermal source, with the sign of what it must supply stated, since a source that
   puts heavy states in at equilibrium is what the thermal start already assumes.
3. Why the order difference keeps its start at strong washout: the early inverse-decay phase,
   which the reviewer named, read directly.
