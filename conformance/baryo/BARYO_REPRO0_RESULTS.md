# BARYO-REPRO-0 — RESULTS of run 1 (2026-11-29)

**T5's own verdict stands, and this campaign does not change it: the framework does not solve
the matter/antimatter asymmetry and adds nothing to its size.** Nothing below proves, derives or
reproduces baryogenesis. This is a referee's second integration of T5's arithmetic.

**Outcome, by the frozen rules (`BARYO_REPRO0_PREREG.md`, §"Branches"): (U) UNDETERMINED.**
Not (V): every gate with a known answer and every plant landed. But verdict-determining numbers
are VOID (A1's `S1` at `K = 100`, and the predictions built on `S1` at `K = 100` and `300`), so
under the frozen order the run licenses nothing about T5, and what follows is to fix the
instrument by an AMENDMENT committed alone and rerun. It is not (a), and it is not a finding
that T5 is wrong. No amendment has been written yet; none was made after seeing this run.

Run: `conformance/baryo/repro0/run1.log`, commit `d923c04` (the freeze; code `bed180a`),
`2026-11-29T19:45:13Z` to `19:45:32Z`, 19 seconds in an optimised build. The command was the
lead's with one addition, `--no-fail-fast`, so that a failing test binary does not hide the
binaries after it (the prereg's rule against stopping at the first mismatch). The run was made
once.

## What the run found

| block | numbers | mismatches | VOID | reading |
|---|---|---|---|---|
| EQ0(c), BDP Eq. 63 at `K = 10, 30, 100` | 3 | 0 | 0 | ours/BDP `0.826`, `0.866`, `0.899`, inside the 30 % bar; see below |
| staked plants (P-E01, P-WUP, P-COARSE) | 63 + 3 | 0 | 0 | baseline 0 of 63 mismatched; P-E01 63 of 63; P-WUP 30 of 63; P-COARSE estimate `1.07×10⁻⁶` (VOID, and 1 of 63 mismatched) |
| gauges G1, G2, G4, G6, G7 | 21 | 0 | 0 | REPRODUCED |
| fifteen curves, A2, A2s, A3, A4, overshoot table | 1,138 | 0 | 0 | REPRODUCED: A3 killed by `p = 0.15`, `K = 10` (ratio `1.967`, `κ90 = 2.1258` against edge/3 `1.8710`); A4 killed, only `p = 0.15`, `K = 10` passes the check |
| four phantom curves | 268 | 0 | 0 | REPRODUCED |
| T5's W-scaled and K-scaled plants | 8 | 0 | 0 | REPRODUCED (both fire the arm they guard) |
| bessel edges, kappa grid, monotone checker, P-PNP shift, tangent slope | quick staked | 0 | 0 | pass |
| **A1, twelve rows** | 36 | **8** | **4** | the measured slopes (tangent) agree at all twelve rows; `S1` does not (below) |
| **predictions, fifteen rows, three slopes** | 123 | **27** | **6** | all in `S1` and what is built on it (below) |

The 1,138-number block compared both traces and all 61 values of `f` on each of the fifteen
curves, their crossovers, their checks and the overshoot table against T5's, and found no
number outside its tolerance.

## The two blocks that failed: `S1`, and only `S1`

Every mismatch and every VOID traces to the first-order slope `S1`. The measured slope of A1
(by the tangent equations) agrees with T5's at all twelve rows. `S1` is our twelve-entry
linear system (the state, the state times `v = exp(-∫W)`, two integrals):

- `K = 10`: agrees with T5's (A1's rows at `K = 10`: no mismatch, no VOID).
- `K = 100`: our own estimate is `1.5×10⁻⁶` (`3.4×10⁻⁶` at `p = 0.15`, `Δε = 0.3`) against
  `T-OURS = 10⁻⁹`: VOID at four A1 rows and at three prediction rows.
- `K = 300`: VOID at three prediction rows (estimate `2.6×10⁻³`) and a `4.0×10⁻⁵` relative
  difference from T5's `S1` (bar `5×10⁻⁷`).
- `K = 1000`: no estimate flagged, and `S1` is `0.87` (and `1.64` at `p = 0.15`, `Δε = 0.3`)
  relative from T5's, ours about `1.87` times theirs; so `κ0`, `κ½,pred`, `κ90,pred` are `0.46`
  relative off, and all three predicted slopes are `0.1096` off.

So by the rules the verdict A1 is UNDETERMINED, and the A1 ratio clause "within `[0.995,
1.005]`" fails at the four `K = 1000` rows on our `S1`.

**What the cause appears to be (a diagnosis made after the run; not a stake; the diagnostic
program was not kept).** The system carries `v(Z0) = exp(-∫_{Z0}^{Z1} W dz)`, and `∫W dz` is
about `1.18 K`, so `v(Z0)` is `7×10⁻⁵²` at `K = 100`, `3×10⁻¹⁵⁴` at `K = 300` and
`exp(-1178) = 0` in double precision at `K = 1000`: the system's `v`-block starts at zero, or at
numbers whose growth by `e^{350}` or more over the run the stage solves cannot hold. The
instrument test of this system (`s1_gauss_system_closes_and_agrees_with_the_midpoint_trapezoid`)
was run at `K = 10` only, where `v(Z0) = 10⁻⁵`. The midpoint rule's quadrature of the `κ = 0`
trajectory (the first draft's method, which has no `v` carried) on grids of 64,000 and 128,000
steps gave `S1 = 3.2814×10⁻²`, `3.2816×10⁻²` at `K = 100` (T5: `3.2816×10⁻²`),
`1.2504×10⁻²`, `1.2508×10⁻²` at `K = 300` (T5: `1.2509×10⁻²`) and `4.245×10⁻³`, `4.257×10⁻³`
at `K = 1000` (T5: `4.261×10⁻³`), still converging at second order and not within the bar,
but on T5's side of the question and not ours. This is a diagnosis of OUR instrument, offered
so the amendment can be written; it is not a statement that T5's `S1` is verified, and it is
not a licence to read the run as a reproduction.

The frozen protocol for a disagreement (§"The disagreement protocol") is for branches (b) and
(c); this run is (U), whose rule is fix and rerun. Applying the protocol's own test anyway as
information: ours is not stationary (VOID at `K = 100`, `300`), so ours is the side not
believed at those numbers; at `K = 1000` ours is wrong in a way its own estimate did not flag
(an underflow, which is not an error of the sort an estimate across grids sees).

## The plants and gates, where they landed

- P-E01: 63 of 63 compared numbers differ from T5's on the planted `E₀₁ = 0` (landed).
- P-WUP (washout times `1 + 10⁻⁵`): 30 of 63 differ (landed; the comparison sees a
  `10⁻⁵` slip).
- P-COARSE (finest grid 100 steps): the estimate is `1.07×10⁻⁶`, above `T-OURS`, so VOID and
  not a pass (landed).
- The baseline at that curve: 0 of 63 mismatched, estimate `4×10⁻¹⁴`.
- T5's W-scaled and K-scaled plants fire A2 and A2s as T5 read.
- G1, G2, G4, G6, G7 (21 numbers): all within their tolerances. P1 (the prediction
  `slope/S1 = 1` to `5×10⁻⁸`) FAILED, by a largest `|slope/S1 - 1| = 0.62`; P1 was not a stake and,
  with `S1` defective at `K ≥ 100`, it says nothing yet.

## EQ0(c), and what it does not show

Our unflavoured efficiency against BDP Eq. (63) with Eq. (62): `3.1612×10⁻²` against
`3.8273×10⁻²` (ratio `0.826`) at `K = 10`; `8.2214×10⁻³` against `9.4990×10⁻³` (`0.866`) at
`K = 30`; `2.0403×10⁻³` against `2.2698×10⁻³` (`0.899`) at `K = 100`. All pass the 30 % bar
and every estimate is under `10⁻¹⁶`. The ratios are 10 to 17 % below the paper's formula and
approach 1 as `K` grows. This is the reading the bar was too wide to resolve; it could be the
fit's own error (the paper states 30 % at `K ∼ 1` and nothing for `K` = 10 to 100) or a
difference in the equations, and the run cannot tell which. A number from the paper's Fig. 6 or
a table, to 1-2 %, is still owed (§"Stakes", EQ0).

## Stale text in the frozen record, not edited

The title of the frozen prereg still says "different in kind"; its body says the staked rule is
of the same family as T5's. The code's header comments still cite
`BARYO_REPRO0_PREREG_DRAFT.md`, the path before the freeze. The instrument is frozen, so
neither is edited here.

## What follows

An amendment, committed alone before any rerun: the `S1` system must not carry a quantity that
underflows or grows by more than a hundred orders of magnitude (a backward adjoint, or the
logarithm of `v`, or `S1` read from the `κ = 0` trajectory by a quadrature that converges
faster than the trapezoid on the Gauss grid); an instrument test of it at `K = 100, 300,
1000` at points that are NOT T5's, with its bar before its run; and then every stake rerun,
with this run left on the record. That amendment is not written here.

---

## Run 2 (under Amendment 1)

T5's own verdict is unchanged by this campaign whatever the outcome: the framework does not
solve the matter/antimatter asymmetry and adds nothing to its size. Run 2 reproduces T5's
arithmetic with a second instrument; it proves, derives and reproduces no baryogenesis.

**Outcome, by the frozen rules: (V) REPRODUCED.** Every staked block reproduces with 0
mismatches and 0 VOID; every plant fires; nothing disagrees, so the disagreement protocol is
not entered. Run 1 stays on the record above as (U).

Run: `repro0/run2.log`, `2026-11-29T19:51:33Z` to `19:51:51Z`, commit `ea6c920` (Amendment 1;
fix `694f264`, test `c598fc5`), the command of run 1 (`cargo test --release -p holon-baryo
--no-fail-fast -- --ignored --nocapture --test-threads=1`), made once. Amendment 1:
`BARYO_REPRO0_AMENDMENT_1.md` (S1 carried as the washed population's tangent equation, no
`exp(-∫W)` factor; no tolerance, stake, plant or outcome rule changed).

| block | numbers | mismatches | VOID | run 1 |
|---|---|---|---|---|
| A1, twelve rows | 36 | 0 | 0 | 8 / 4 |
| predictions, fifteen rows, three slopes | 123 | 0 | 0 | 27 / 6 |
| fifteen curves, A2, A2s, A3, A4, overshoot | 1,138 | 0 | 0 | 0 / 0 |
| four phantom curves | 268 | 0 | 0 | 0 / 0 |
| gauges G1, G2, G4, G6, G7 | 21 | 0 | 0 | 0 / 0 |
| T5's W-scaled and K-scaled plants | 8 | 0 | 0 | 0 / 0 |
| comparison plants | baseline 0 of 63; P-E01 63 of 63; P-WUP 30 of 63; P-COARSE estimate `1.07×10⁻⁶` (VOID) | as run 1 | | |

Unchanged from run 1 (they do not use the changed code): A3 killed by `p = 0.15`, `K = 10`
(ratio `1.967`); A4 killed; EQ0(c) ratios `0.826`, `0.866`, `0.899` against BDP Eq. (63)
(the still-open 1-2 % number from the paper's figure is owed). The prediction P1 (`slope/S1 = 1`;
not a stake) now HELD: largest `|slope/S1 − 1| = 3.2×10⁻¹⁴` against `5×10⁻⁸` (run 1: 0.62).

### The rows that failed or were VOID in run 1, and the margins

The staked tests print counts, not margins, so the margins were read afterwards by
`engine/crates/holon-baryo/examples/run2_margins.rs` (a reading, not a stake; it changes no bar;
full output `repro0/run2_margins.txt`).

A1, `S1` (tolerance `5×10⁻⁷` relative; T5's number, ours, relative difference), every row:

| K, p, Δε | T5 | ours | difference |
|---|---|---|---|
| 100, 0.5, 0 and 0.3 | `3.2816315150×10⁻²` | `3.2816314437×10⁻²` | `2.2×10⁻⁸` |
| 100, 0.15, 0 | `1.6736320726×10⁻²` | `1.6736320363×10⁻²` | `2.2×10⁻⁸` |
| 100, 0.15, 0.3 | `−2.2273783912×10⁻³` | `−2.2273783129×10⁻³` | `3.5×10⁻⁸` |
| 1000, 0.5, 0 and 0.3 | `4.2613338148×10⁻³` | `4.2613337257×10⁻³` | `2.1×10⁻⁸` |
| 1000, 0.15, 0 | `2.1732802455×10⁻³` | `2.1732802001×10⁻³` | `2.1×10⁻⁸` |
| 1000, 0.15, 0.3 | `−2.9895198613×10⁻⁴` | `−2.9895197721×10⁻⁴` | `3.0×10⁻⁸` |

(The four `K = 10` rows: `2.4×10⁻⁸` to `6.0×10⁻⁸`.) Largest `S1` difference over the twelve rows
`6.0×10⁻⁸`, `12×` under its tolerance; our own estimates for `S1` are `3×10⁻¹⁵` to `1.1×10⁻¹¹`
(bar `10⁻⁹`). The measured slopes (tangent) differ from T5's by `3×10⁻⁸` to `2.9×10⁻⁷` against
row tolerances that include T5's own difference-quotient error (unchanged by the amendment,
agreed in run 1 too).

Predictions, fifteen rows: `S1`, `κ₀`, `κ½,pred`, `κ90,pred` all differ from T5's by `2.1×10⁻⁸` to
`2.4×10⁻⁸` (the three move together, as they should: they are `S1` rescaled), against `5×10⁻⁷`
(`S1`) and `6×10⁻⁷` (the others): at least `20×` inside. The three predicted slopes: T5
`−0.3428595863`, `−0.3552699439`, `−0.3631200316`; ours `−0.3428595870`, `−0.3552699446`,
`−0.3631200323`; difference `7.0×10⁻¹⁰` each against `4×10⁻⁷`.

### What the difference pattern says, and does not

Our `S1` is a steady `2×10⁻⁸` below T5's at every `K`, shrinking slowly with `K`, the same sign
at all rows: a small systematic offset, inside the tolerance by a factor of 12 to 24, not a
scatter. T5's `S1` is a trapezoid on 40,001 points of a dense-output trajectory; ours has its
own estimate at `10⁻¹⁵` to `10⁻¹¹`; and at `K = 100` and `300` T5's is above the finest
midpoint-trapezoid readings in run 1's diagnosis too. That the offset is T5's trapezoid error
is a reading I have not tested (no run was made with T5's 40,001-point rule on our trajectory),
and it is not needed for the branch: the staked difference is within its frozen tolerance. If a
later amendment tightens T-S1, this offset is the first thing it would meet.

### Not checked

The single instrument does not certify T5 by agreeing with it: the integrator is a Gauss
collocation rule of the same family as T5's Radau (see the caveat in Amendment 1). Independence
of the code and the transcription of the equations stands; independence of the method is weaker
than the frozen title says.
