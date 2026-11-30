# OVERSHOOT-1 — adversarial review of `OVERSHOOT1_PREREG_DRAFT.md` (draft at `dddd87b`), 2026-11-29

Reviewer: an independent agent, not the author. **Blinding kept:** the reference instrument (`holon-baryo`) was not run, and no
converged integration was made, at any fresh point or on a grid bracketing them. Everything below was computed from the walk (which
IS the prediction), from T5's banked curves, or by reading text and code.

## Verdict: FREEZE AFTER NAMED FIXES

The test can do what it is for: it can tell the washout-clock walk from the Hubble tick, from a badly placed clock, and from the
instrument, at points the walk has never seen; and the draft's expected kill (S3 at K = 6.4 and 8.2) is a clean one. It is not
REDESIGN: no scoring rule is wrong in a way that decides the branch, and the alternatives it cannot separate (unit-`z`) are disclosed.
But seven things must change before the freeze, two of them because they hide a failure or bias the selection, and the licence a
PASS gives is narrower than the draft says. The fixes are F1 to F7 at the end; each is a concrete edit.

## Findings, in the order of the brief

**1. A branch order that hides a kill (the question of `partial` swallowing a kill): YES.** The "Kills" paragraph names S4, S6-by-bar
and S7 kills, but the ordered branches are void, count_not_clock, walk_killed (S1, S2, S3 only), pass, partial. An S4 KILL, an S6 KILL
or an S7 KILL with S1, S2, S3, S5 not killed enters `partial` ("report each stake, no claim"). The prereview check accepts it because
`partial` has `when: {}` and so every leftover outcome has exactly one branch; one branch is not the same as the right branch. A
second hiding: `count_not_clock` (S5 KILL) comes before `walk_killed`, so a run in which the walk fails S1 AND the wrong clock is as
good is recorded only as the S5 branch. And the scorer collapses S1/S2/S3 into one id `walk_killed` where the block names three.
(Fix F1.)

**2. The kappa band sits on a cell (0.2 % from it).** The band factor is `exp(2 x 0.1924) = 1.4693`, from the banked curves with
banked overshoot of at least 5 %. The banked curve (K = 10, p = 0.3) has banked overshoot 3.9 % and a walk/banked kappa ratio of
`3.4393/2.3443 = 1.467`; it is excluded by the 5 % rule, and its ratio is 0.002 under the bar. That is the
curve that most resembles the predicted-overshoot points (11.5, 0.44) and (14, 0.36), whose walk overshoots are 3.9 % and 5.4 %, flat
tops on which the position is least determined. So S2 is staked at a tighter band than the walk's own error on the nearest banked
neighbour. A rule that drops its worst case and then lands on it is the failure the house rules are about. (Fix F2: take the
calibration set as every banked curve at `K <= 30` with banked overshoot of at least 1 %, the call threshold; the factor becomes
`exp(2 x 0.3835) = 2.15`.)

**3. The replaced points: the replacement biased the test toward the draft's own claims. JUDGED: restore.** The draft says it replaced
`(12.5, 0.45)` and `(17, 0.11)` "to get predicted-overshoot points with fewer ticks". I recomputed the walk at both
(`overshoot1/replaced_points.py`, `.log`, matching the draft's printed values: 2.811, 5.2 %, 15 ticks; 2.958, monotone, 21 ticks).
The first replacement `(12.5, 0.45) -> (11.5, 0.44)` is neutral (same call, same alternatives to within 1 point). The second is not:
at `(17, 0.11)` the unit-`z` walk is 9.3 % below the clock walk (2.649 against 2.958), the Hubble tick 18 % below, the clock's
plateau is 1.3 % from the exact flavoured limit (2.920, so a clean ratio point where the instrument's value cannot be below 2.920), and
the equal-count `ln z` plant is 0.8 % from the clock (the plant would NOT miss). It was the one primary point where the unit-`z`
alternative is separated from the clock, and the one where the wrong clock was as good. Its replacement `(14, 0.36)` is a point where
unit-`z` is 2 % from the clock and the wrong clock misses by 15.7 %. So the swap moved the list toward more S5 misses (S5 MET more
likely) and toward fewer unit-`z` pairs (S4 less able to fail on the one alternative the draft cannot separate). The stated reason
(fewer ticks) is real, and the swap was made before any instrument number existed, so it is not a peek at the answer; but its effect is
in the direction of a pass. Fix F3: restore `(17, 0.11)` as a ninth primary point, keep `(14, 0.36)`.

**4. S1 cannot separate the walk from a table lookup.** T5's banked peaks, interpolated in `ln K` and `p`, give 2.747, 2.769, 2.820,
2.954 at the four S1 points; the walk gives 2.807, 2.826, 2.860, 2.989: the walk is within 2.2 % of the lookup at every one, and a
constant 2.85 is within 4 % of the lookup everywhere. The S1 band is 6.4 %. So S1 is met by any predictor that knows the banked
numbers exist; it separates the clock from the Hubble tick (which is 10 to 31 % from the lookup; corrected from `8 to 31` after the fixes were applied) and nothing finer. The same
holds for S6's vacuous side: any instrument spread up to 15.1 % passes with the walk at 7.2 %. A PASS of S1 therefore licenses "not
absurd at these points", not "the walk predicts the ratio". The draft already says the banked `K = 10, 30` agreement is two errors
cancelling; it does not say that a PASS here is a pass of the same kind (the walk's plateau is 13 to 21 % above the exact flavoured
limit at the four overshoot points and its overshoot above its own plateau is 4 to 14 % against a lookup's banked 4 to 23 %). Fix F5
(text), plus the interpolation row in S1's table as a hypothesis not separated.

**5. Is the "count, not clock" plant strong enough? NO, in two ways.** (a) The plant, equal count uniform in `ln z`, is already
refuted on T5's banked curves: it misses by 15 % at `K = 10, p = 0.5` (3.157 against 2.734) and 15 % at `K = 30, p = 0.15`. Three of
its eight misses on the fresh list are guaranteed by arithmetic (at K = 3.3 and 4.6 the instrument cannot be below the exact
flavoured limit, 1.871 and 1.693, and the plant is 1.09 and 1.30; at 11.5 and 14 it is at 3.22 and 3.27 against banked values
near 2.75), so S5 MET (3 or more of 8) is close to certain before any run and S5 KILL cannot occur unless the instrument surprises
well beyond T5's range. (b) Equal-count clocks whose edges follow a density near `W` are not separated from the washout clock: the
same count with edges at equal integral of `sqrt(W)` differs from the clock walk by at most 2.8 % at every primary point
(computed here; not committed as a plant). So a PASS does not say that unit `W` is the clock; it says that a dozen to forty
ticks placed where the washout is will do. A plant that could fail the claim must keep the count and move the edges by an amount
the band can see: the equal-count clock at equal integral of the source `g = D (N_N - N_eq)` differs from the clock walk by 2.8 to 9.6 %
at the primary points (5.6 to 9.6 % at six of eight), a clock the draft's own three candidates left out. Fix F4: add it as a
second plant of S5 (named `gclock`), the branch `count_not_clock` entered if either plant is as good. It will be marginal at two
points (5.6 and 6.1 % against a 6.4 % band), and that is said.

**6. What a PASS licenses, and does the draft say (given its own admission of cancelling errors)? Partly.** The last section says a
pass "would show ... one read per unit of integrated washout reproduces the overshoot and its position where the tick count is a dozen
or two, better than the Hubble tick and better than the same number of ticks spread uniformly in `ln z`". With findings 4 and 5 that
sentence is too strong: S1 does not separate from a lookup, S5's plant is a strawman, unit-`z` (4 % apart at only two primary points,
and the one point that separated it was removed, finding 3) and the `sqrt(W)` clock are not separated. What a pass supports is
narrower and is S2 and S3: that the walk puts an interior peak at the right place and calls the monotone/overshoot boundary right at
fresh points with 14 to 45 ticks, better than the Hubble tick. Fix F5 rewrites the paragraph.

**7. The scoring script against the text, line by line.**
- Peak refinement `peak()`: parabola through the grid maximum and its two neighbours in `ln kappa`; `|off| <= 1/2` always (the maximum is
  not below either neighbour), so the refined position cannot leave its cell; at 20 per decade the refinement of the ratio is at most
  0.07 % by scaling (T5's 7.6 per decade moved it up to 0.4 %). OK.
- Overshoot definition differs between walk and scorer: the walk's `overshoot` is `refined peak / R[-1] - 1`, the scorer's `os` for the
  instrument is `R.max() / R[-1] - 1` (grid maximum). The difference is at most 0.07 %, far from the 1 % threshold, but the text says
  "for walk and instrument alike". Fix F6: the scorer uses the refined peak.
- S1, S2, S3, S4, S5, S7 match the text (the bars: S1 `> 6.4 %`; S2 factor `1.47` (to be changed, F2); S3 any disagreement; S4 the
  `+ 0.02` rule and the 4 % pair rule; S5 MET `>= 3`, KILL `<= 1`; S7 `> 2.9 %`).
- S6: the text says KILL "above" 15.75; the scorer kills at `>=`. Measure-zero, but F6 aligns it.
- S7 is a walk-only property with no instrument reading; on paper (`tables.json`: `shift_pts_over_band` = 0) it is MET before the
  run and counts toward `pass`. It is a gate on the walk's own frame-phase dependence, not a stake the instrument can fail. F5 says so.
- Gate (a) applies to every trace including the two non-discriminating check points (K = 190, 2300). A trace that does not converge
  to 1e-9 at K = 2300 (stiff, 2,710 ticks, a trace near 1e-4) would VOID the primary stakes for the sake of two points that carry no
  verdict. F7: the check points are held to T-OURS for their own reporting only.
- The runner: the 121-point grid and `{:e}` formatting round-trip; `density(k, p, kappa)` with `Model` copy is as in the tests;
  no gate point reproducing a BANKED peak is in the runner or the scorer. The draft's gate G has the read-off and washout-off identities
  but not a check that the runner reproduces T5's peaks, so the runner could be wrong in its grid, its normalisation or its peak
  rule and G would still pass. F7 adds the two banked curves, tolerances typed here (banked refinement moved the ratio by at most
  0.4 % and `ln kappa` by at most 0.15, T5 grid 7.6 per decade): ratio within 1.0 %, kappa within a factor 1.25, `Tr(0)` within `1e-8`
  (T-TRACE) of the banked value.
- The monotone call's tolerance: the 1 % threshold lies in a gap of the banked data (banked overshoots 0, 3.9, 8.7 % at K = 10) and the
  instrument at K = 6.4, 8.2 may sit within a point of it; the call is a defined rule, applied alike, and the scorer prints the
  instrument's actual overshoot, which the results must report beside the call. The author's own expected failure (two wrong calls) stands as the
  likeliest result and is a clean kill.

**8. Each plant can fail and names its failing outcome? Yes, except as above.** P1 and P5 are the equal-count `ln z` plant (P5's wording
"lands 0, must reach KILL" is right); P2, P3, P4, P6, P7 are the Hubble walk, whose misses on paper are 4, 4, 16 of 16, 34.8 points,
6 points over the band (all verified against `tables.json`). P4's "16 of 16" counts pairs against the swapped roles and S4 counts 10;
the draft's table reads both, F5 labels the denominators. The one-branch-per-outcome claim holds only with F1 (finding 1).

## Named fixes

- **F1 (branches).** Order: void; walk_killed_S1, walk_killed_S2, walk_killed_S3 (any KILL of S1, S2, S3, listed in that order);
  count_not_clock (S5 KILL); clock_not_nearest (S4 KILL); spread_killed (S6 KILL); phase_fragile (S7 KILL); pass (all MET); partial.
  The scorer prints every KILL it sees beside the branch (an "also" list) and names the branch by the block's ids. `prereview` block
  and `score.py` edited together.
- **F2 (kappa band).** Calibration set: every banked curve at `K <= 30` with banked overshoot at least 1 %; band factor from the
  worst `|ln|` there (0.3835), twice it, `2.15`. `bands_and_tables.py` edited, `tables.json` rewritten, text and table updated.
- **F3 (the replaced point).** Add `(17, 0.11)` as a ninth primary point (the walk's values from `replaced_points.log`; the walk's
  plateau is 1.3 % from the exact flavoured limit, so it is staked on the call, the ratio pairs of S4, S5 and S7, not S1/S2 as it
  predicts no overshoot); `(14, 0.36)` kept. All counts out of 8 become out of 9; predictions and tables regenerated by the committed
  scripts (the walk only), the runner's list extended. The replaced points' predictions are committed
  (`overshoot1/replaced_points.log`).
- **F4 (S5).** A second plant, `gclock` (equal count, edges at equal integral of the source `g`), predictions added to the table;
  S5 is scored for each plant, KILL (MET at 3 or more of the nine misses; KILL at 1 or fewer) entering `count_not_clock` if either
  plant is as good. The `sqrt(W)` equal-count clock's near-identity is written in the draft as a not-separated alternative.
- **F5 (text).** The licence rewritten as in finding 6; the lookup row in S1's table (hypothesis not separated); S7 named a paper
  check, MET on paper; the denominators of S4 and P4 stated; the spread stake's weakness stated as a number (any instrument spread to 15.1 %
  passes).
- **F6 (scorer).** Refined peak for the instrument's overshoot; S6 KILL at `>`; the "also KILL" list and the block's branch ids (with F1).
- **F7 (gates).** Gate (a) not applied to the two check points, which are reported with their own estimates; gate (d) added: the runner
  reproduces T5's banked `Tr_peak/Tr0` at `(10, 0.5)` (2.7336) and `(30, 0.3)` (2.8477) to 1.0 %, kappa to a factor 1.25, and `Tr(0)`
  to `1e-8`; failing it VOIDs the run.

## What this review did not do

It did not run the instrument; it does not say what the instrument will show. It did not check `predict_v2.py`'s walk against
the equations beyond the retrodiction already on the record (its frame finding is the draft's own). The `sqrt(W)` and `g` clock
numbers above were computed in a scratch session and are re-derived by the committed script once F4 is applied. Whether a clock
found after the fact among three should be believed at all remains what the draft says it is: a finding in need of exactly this
test.
