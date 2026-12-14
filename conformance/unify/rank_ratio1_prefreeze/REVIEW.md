# RANK-RATIO-1: the one adversarial review before the freeze

Stake `conformance/unify/RANK_RATIO1_STAKE.md`, branch `unify/rank-ratio1`, commit `debc2514`. Reviewer: a fresh
agent, read-only. No kernel, runner, referee or form script was run. No `R` was computed at any staked cell. Every
number marked (arith) is arithmetic on numbers already printed in the record (`MIRROR1_RESULTS.md`, `OFF_POINT.md`,
`SIX_SPIN_FORM.md`, `KEYSTONE1_STAKE.md` line Q) or in the cited paper (Antusch, Hinze and Saad, arXiv:2510.01312v2,
read on its HTML page).

## Verdict

**Do not freeze as is.** 4 findings block the freeze, 7 must be fixed, 4 should be fixed, and 7 are notes. The
object `R = G_e G_b / G_o^2` is the right one for the turn to cancel at leading order, and the arithmetic of the
measured `R` and its bands is right. The faults are four. The heavy rate `G_b` as defined is not the heavy copy's
rate, and G-ONE is red on the record. R-BAND sweeps the read's strength and the box across a range that holds the
sectors, so a met band carries no information. The box slope compares starts that are not the same object, at turns
whose effective size grows with the box. And G-FORM's script cannot run on two of the three boxes.

## Blocks the freeze

**B1. `G_b` is not the heavy rate, and G-ONE is red on the record.** Section 2, "Rates", "R at a mode" (lines
150, 156) and G-ONE (line 231), with P-ONE (line 266).
- *What is wrong.* `R` takes `G_b` from `rate_fit` over beats 64 to 512 of `b`'s series, and G-ONE requires `b` to
  be one rate in every cell. On the record, `b` is not one rate:
  - Half of the heavy copy's vector lies in sector 3, which no read touches, `0.500000` at every mode
    (`BREAK_RANK_ONE3_RESULTS.md` line 53 and line 68; `SixCopies.unread_half_untouched`, cited by the stake
    itself at line 84). So `F_b(t)` plateaus. At `Gamma_b = 8.18e-2`, `e^(-Gamma_b 64) = 5e-3` (arith), so by
    beat 64 the fit reads the plateau and the leakage, not `Gamma_b`.
  - MIRROR-1's P5 put exactly `b`'s series in place of each light start's and got "0 of 10 starts read at more
    than half of the modes" (`mirror1_run/logs/plant_p5.txt`; host line 82 tests the same one-rate condition this
    stake uses).
- *Consequences.* G-ONE goes red at one or more cells, and every line fires R-NOT-READ. Where it is green, the
  fitted `G_b` is a plateau's slope, not `m_3`. P-ONE (put `b`'s series in place of a light start's, "G-ONE must
  fail") contradicts a G-ONE that requires `b` itself to pass.
- *Serious:* blocks the freeze.
- *A fix must achieve* a stated, derived estimator of the heavy rate that the record shows is one number per mode.
  Examples are the form's heavy level `1 - 6 c g`, or `-ln F(1)` with its relation to the level derived (see S4).
  Drop `b` from G-ONE and from "a mode enters", or replace it with that estimator's own check. Then rebuild P-ONE so
  that it tests a gate that can pass unplanted.

**B2. R-BAND fires by sweep. A met band carries no information, and the forecast's R-BAND is that sweep.** Section
6, R-BAND (line 293), with sections 1 and 7 and M-OPTIMUM-AS-VALUE.
- *What is wrong.*
  1. By the record's own laws `R ∝ (eps^4/Gamma) Gamma / (Gamma eps^2)^2 = Gamma^-2`. MIRROR-1's read orders give
     `q_e - 2 q_o + 1 = -0.999 - 2.188 + 1 = -2.19` (arith; the survey's "about `Gamma^-2.2`").
  2. At one box the three strengths span `Gamma_b(3/4)/Gamma_b(1/4) = 1.423162e-1 / 3.688337e-2 = 3.86`, so `R`
     spans `3.86^2.19 = 19` (arith). The three intervals, each `phi^2 = 2.57` wide, sit at spacings of
     `1.740^2.19 = 3.4` and `2.217^2.19 = 5.7` (arith). They tile about 70 % of the log range at each box.
  3. Across boxes the drafter's own slopes are `-14.5` and `-6.9`, which sweep `R` by factors of about 5000 and
     60 from 15 to 27 (arith: `1.8^14.5`, `1.8^6.9`).
  4. The three sectors lie inside a factor 29 of one another (`2.367 / 0.0806`).
  5. There are 4 lines × 9 pairs × 3 sectors, and two of the four lines are one line (N1).

  A line whose `R` crosses the sectors' range as the strength or the box varies meets a band at one of its pairs by
  construction. The forecast says this outright: E3O2 "carried to 27 by the same slope" lands at `2.4` (line 54),
  and the forecast is R-BAND (down) there. Because R-BAND is taken before R-SCALES, a line that scales steeply is
  reported as a sector met, not as scaling.
- *Overreach.* Section 7's R-BAND says "one turn and one read give sector X's two light families". The read's
  strength and the box are exactly what the stake does not derive (it names them as owed). A band met at one tuned
  `(L, s)` is a value of `Gamma` at which `R` matches, not a reading that the walk gives that sector.
- *Serious:* blocks the freeze.
- *A fix must achieve* a branch that can only fire if the walk, not the sweep, puts `R` on a band. Two routes:
  - Order the lines so that the strength dependence and the box dependence are read first, and let a band be met
    only by a strength- and box-free `R`.
  - Or state the band reading as the value of `Gamma` (and `L`) at which `R` crosses each sector, with that crossing
    point as the read, and the walk's own `Gamma` owed.

  Either way, print the count of trials (lines × pairs × sectors) beside the branch, and state that E3O1 and E3O2
  are one reading.

**B3. The box slope `sigma` compares different objects, at turns that are not the same size.** Section 2, "Starts"
(the even three "labelled by eigenvalue order"), "The box's slope", R-SCALES (line 294), and the forecast.
- *Labels.* On the box of 15, `e_3` is fourth at only 36 of 72 modes with `p = 3.499`, and V-PART there counts
  only 1 of the even three as fourth (`OFF_POINT.md`). On the box of 21, `e_2` and `e_3` are both fourth at 90 of
  108 modes. On the box of 15 at the first turn the order of the rates is `e_3 > e_2` (`1.309e-6` against
  `4.244e-7`, `OFF_POINT.md`). On 21 it is `e_2 > e_3` (`1.398e-7` against `1.529e-8`). The stake says itself
  (line 49) that sameness across boxes "is not read". So `sigma` for an `e_3` line is the slope of a quantity whose
  object changes between boxes. The `-14.5` against `-6.9` split in the forecast is what a label crossing gives.
- *Turn size.* The spin vectors' angle is `2.064e-2` rad at `eps = 1/1024` on the box of 21
  (`MIRROR1_RESULTS.md`, "Beside"). That is `21.1 eps` (arith), so the angle is `eps L` to the printed digits. The
  cancellation of the turn in `R` holds at leading order in that angle, and the next order grows as `(eps L)^2`. At
  fixed `eps`, moving from 15 to 27 moves the angle by `1.8`, so `sigma` at fixed `eps` mixes the box's effect on
  `Gamma` with the turn's next order. R-SCALES's statement, "the read's absolute rate decides it", does not follow
  from a nonzero `sigma` read this way.
- *Serious:* blocks the freeze.
- *A fix must achieve* starts identified as the same object across boxes, by a gate that can fail (overlap with the
  form's level traced in `L`, or the law each start follows, `p` near 4, required at every box). It must also
  compare boxes at equal effective turn (`eps L` held fixed), or show that the next order is below the slope's
  resolution.

**B4. G-FORM cannot be run as pinned on the boxes of 15 and 27.** Section 3, "The form's arithmetic", and G-FORM
(line 233).
- *What is wrong.* `six_spin/sixspin.mjs` line 5 and `six_spin/kept_branch.mjs` line 4 fix `L = 21, NQ = 42`. The
  form's `G` divides by 42 (`SIX_SPIN_FORM.md` piece 5), and piece 3's phase `2 pi (2m/7)` is the box of 21's. On
  15 and 27 the stake needs a changed script, which is a new instrument, unreviewed and with no digest in the stake.
- *Serious:* blocks the freeze. G-FORM is a gate at all 27 cells.
- *A fix must achieve* a form script that takes `L` and the read's token track as arguments, with its digest named
  in the stake. It must reproduce `sixspin.txt` byte for byte at `L = 21`, which is itself a gate.

## Must be fixed

**M1. A rate as a mass is a choice, the record holds a second reading, and the branch depends on which.**
Section 0, "A rate as a mass" (lines 115 to 120).
- *What is wrong.* MOVING-READ-1 adopts it as a choice, not a derivation: "take the read rate as a Dirac mass, as
  both attempts did" (`MOVING_READ1_STAKE.md` line 689). `ThirdShare.third_coupling` reads "A rate is a squared
  coupling" (`ThirdShare.lean` line 103; `THIRD_SHARE.md` line 39). A Yukawa coupling is a mass over `v`, so that
  reading makes the rate go as `m^2`. Under it the measured `R` is met by a rate-`R` of `R_meas^2`, that is
  `0.37`, `5.60` and `6.5e-3` (arith). Every R-BAND and R-LIMIT outcome changes with the reading, and the stake
  prints `R^(1/2)` "deciding no line". So a band met under the other reading is invisible.
- Physically, the rates read here are decay rates of a fidelity under a read, which are widths. Taking a width as a
  Dirac mass is the record's adopted reading (MOVING-READ-1). The stake must say so as an adopted reading, not cite
  it as a relation.
- *A fix must achieve* either a ruling by the research lead on which reading the lines use, recorded before the
  freeze, or two sets of lines, one per reading, each with its own bands.

**M2. The pairings carry hidden rulings, and the mass order fails in staked regions.** Section 1 and section 2,
"Starts".
- *What is wrong.*
  - The stake puts an even start as the first family and an odd start as the second, and calls these "the four
    pairings". The odd-first assignments (`o_1` lighter than `e_1` at every turn of `MIRROR1_RESULTS.md`) and `e_1`
    are dropped with no stated reason. The reason is that only even-first cancels the turn. That is a selection by
    the property the stake wants, and it must be stated as such.
  - The order `G_e < G_o < G_b` that makes the even start the first family fails in the record: at `1/256`,
    strength `1/2`, `e_2` is `2.742e-5` against `o_1`'s `1.368e-5` (`MIRROR1_RESULTS.md`). Since `q_e ≈ -1` and
    `q_o ≈ 1.09`, the inversion grows at strength `1/4`.
  - The stake takes `+eps` only. The sign of the turn is not stated as a ruling (the laws are even in `eps` at
    leading order, but the next order is not).
- *A fix must achieve* the pairing set stated with its selection rule, and a per-mode order condition
  (`G_e < G_o`) as part of "a mode enters". The count of modes failing it is printed.

**M3. The measured side: the source has the high-scale uncertainties, the confidence levels are mixed, and the
scheme moves `R` by more than the bands.** Section 2, "The measured `R`" (lines 166 to 180), and line 399.
- *Uncertainties.* The stake says "the running's own uncertainty to `1e16` GeV is not in the source's table". In
  fact Table 2 of arXiv:2510.01312v2 prints `±` on every Yukawa at `1e16` GeV, with the caption "Running SM
  parameters and 1σ HPD intervals". The printed values are `y_u = 2.87 ± 0.07` (`×1e-6`), `y_c = 1.45 ± 0.03`
  (`×1e-3`), `y_t = 0.4454 ± 0.0048`, `y_d = 0.65 ± 0.01` (`×1e-5`), `y_s = 1.29 ± 0.02` (`×1e-4`),
  `y_b = 0.606 ± 0.006` (`×1e-2`), `y_e = 2.6935 ± 0.0091` (`×1e-6`), `y_mu = 5.6745 ± 0.0192` (`×1e-4`) and
  `y_tau = 0.9639 ± 0.0033` (`×1e-2`). Carried as the stake carries them (independent, `m_2` twice), the 1σ
  relative widths are up `0.049`, down `0.036` and leptons `0.0083` (arith). The stake's are `0.0332`, `0.0227` and
  `5.1e-5`. The charged-lepton band is 160 times too narrow. These errors are correlated through the common
  running, and the paper prints no correlations. The paper says these are parametric only, and that further
  theoretical uncertainties exist for which "we cannot provide estimates" (section 4.6).
- *Confidence levels.* The paper's footnote 1 says PDG's quark-mass errors other than the top pole mass "are
  reported at 90% confidence level" and it rescales them to 1σ. The stake's `m_tau ± 0.09` and `m_t ± 0.29` are
  1σ, so its quadrature mixes 90 % and 68 % widths. The stake's `m_t = 172.57 ± 0.29` (direct) is also not the input
  behind the cited `y_t`: the paper's Eq. (2) uses the pole mass `172.4 ± 0.7`.
- *Scheme.* The record's own point is the MSSM at tan beta near 49 to 51.9. The cited paper has it: Table 6
  ("GUT-scale values (M_GUT=2×10^16 GeV) with M_SUSY=3 TeV using 2024 PDG data", zero SUSY threshold corrections).
  From its tan beta = 50 column, `R` is up `0.7455`, down `3.246` and leptons `0.0937`. At tan beta = 30 it is
  `0.717`, `2.941` and `0.0841` (arith). Against the SM values these are shifts of `+23 %`, `+37 %` and `+16 %`.
  The down shift is a factor `1.37`, against the interval's half-width `phi = 1.60`, so the scheme decides whether
  a cell meets the down band at a large part of its range. The paper advises that "a careful treatment that
  properly includes the threshold corrections already at M_SUSY is strongly advised", and at tan beta near 50 those
  corrections move `y_b` further.
- *A fix must achieve* bands from the source's own high-scale uncertainties at one stated confidence level. The
  record's own point (Table 6, tan beta = 50, `M_SUSY = 3` TeV, at `2e16` GeV) must be read as a band beside the SM
  one, or chosen as the band by a ruling. The threshold corrections must be named as the owed part, with which
  branch each band set gives printed.

**M4. The slope cells are narrower than the stake's own derived read width.** Section 2, "Cells of a slope", R-TURN
and R-SCALES.
- *What is wrong.* The stake holds each cell's `R` to a factor `phi = 1.6018`. `tau` is a 3-point slope over
  `ln 4 = 1.386`, so endpoint errors of `phi` each move it by up to `2 ln phi / 1.386 = 0.68` (arith). `sigma` is a
  3-point slope over `ln(27/15) = 0.588`, so up to `1.60` (arith). Both exceed the half-width `0.5` of the zero
  cell. R-TURN and R-SCALES can therefore fire from the read's own width, with no turn or box dependence in `R`.
  MIRROR-1's cells were for orders read over a factor 4 at a width the fits resolve. That is not this stake's
  `phi`.
- *A fix must achieve* slope thresholds derived from `phi` (or from the scatter over modes), so that a slope outside
  the zero cell exceeds what the read's width can make.

**M5. G-REPLAY is not achievable as stated.** G-REPLAY (line 229).
- *What is wrong.* `mr1_run.mjs` splits the requests over `TH` workers (line 104). Each worker posts batches of 16
  rows (line 124), and the main thread appends them in arrival order (lines 107 to 109). With MIRROR-1's `TH = 3`,
  the byte order of a `.tab` depends on scheduling. `ANSWERS_SHA256.txt` digests the raw tables, and `drive.sh`
  neither sorts nor digests them (only the kernel and runner, line 17). A replay with every number equal can
  therefore fail the digest, and G-REPLAY red stops every line.
- *A fix must achieve* a replay compared on a canonical form (rows sorted by key, or keyed equality of every
  series). The canonical digest of MIRROR-1's tables must be fixed before the run if they are still held. If they
  are not held, say so and drop the byte claim.

**M6. Three line plants can fail with a correct host.** P-TAU, P-SIGMA, P-BAND (section 5).
- *P-TAU* adds 1 to every `tau`. If the unplanted median `tau` lies in `(-1.5, -0.5)`, which is already R-TURN, the
  planted one lies in `(-0.5, 0.5)` and R-TURN does not fire. The record has such a value at the off-point:
  `e_3 / o_2` on the box of 15 gives `ln(8729/26700)/ln 4 = -0.81` (arith, the stake's own table at line 42).
- *P-SIGMA* subtracts 3. An unplanted `sigma` near `+3` lands planted in the zero cell, which is R-LIMIT, against
  the required R-SCALES or R-BAND.
- *P-BAND* can fail only through host arithmetic. That is a check of the host, not of the line. It is right to keep
  it, but it should be named as such.
- *A fix must achieve* plants whose shift is signed away from the zero cell, given the unplanted value, so that each
  plant convicts whenever the host is right.

**M7. R-LIMIT's statement does not follow, and no line reads the strength.** Sections 6 and 7, R-LIMIT.
- *What is wrong.* By the record `R` goes as `Gamma^-2.19` at a fixed box (B2), so `R(L, s)` varies by about 19
  across the three strengths at every box. No line reads that dependence. R-LIMIT, "`R` holds a box-free value away
  from every sector", names a single value where the record shows a family of values set by the strength. Its
  conclusion, "the first family takes its mass from a second source", does not follow: a strength the stake does
  not derive could put `R` anywhere.
- *A fix must achieve* a strength slope read and branched like `tau` and `sigma`, and an R-LIMIT reachable only when
  `R` is free of all three variables, with its statement limited to what that licenses.

## Should be fixed

**S1. G-FORM's bar is borrowed, not derived, and was placed with the deviation in view.** G-FORM (lines 233 to
239). `0.125` is the one-rate tolerance between two half-window fits of one series. It is not a bound on a form
against a kernel rate. The stake prints `0.05899` as lying inside it, so the bar was set with that number seen. On
branch C the same record's largest median deviation is `0.0151`, and single modes reach `0.7671`
(`SIX_SPIN_FORM.md`). *A fix must achieve* a bar derived from the form's stated order (its first-order error in
`c` and in the angle), or from the fit's own resolution of a single rate, stated before the read.

**S2. The bits are checked on one box, and box 27 has never run on this kernel.** G-BITS (line 227). G-BITS reads
only the box of 21. `OFF_POINT.md` ran the box of 15 with G-BITS green. No record runs lane R's kernel at `L = 27`.
On 27 the read's token is `54 b mod 54 = 0` at every beat (`drive.sh` line 19), against `24 b mod 30` and
`12 b mod 42` on 15 and 21. The plane stands at one place on 27, which is a structural difference between the boxes
that the box slope absorbs. *A fix must achieve* a G-BITS on each box, and the token track's difference stated in
the regime with its bearing on `sigma`.

**S3. G-COUNT's rule is not the rule the stake states.** Section 2, "Mirror modes", and G-COUNT. "Exactly one of
`3 n_2 / L`, `3 n_3 / L` a whole number" gives raw counts of 72, 108 and 144 on 15, 21 and 27, and 36 and 90 on 9
and 18 (arith: 3 whole values times `L - 3` others times 2). The expected 108 on 27 and 0 on 9 and 18 depend on the
"off V-C's cone" exclusion, whose count the stake does not give. The 108 on 27 comes from the MIRROR-1 reviewer's
own instrument, which used a different plane track (`x_b = 2 ((27 b) mod L)`, `mirror1_prefreeze/REVIEW.md` line 18).
*A fix must achieve* the full selection rule stated, with the excluded counts per box, so that EXACT means
something.

**S4. `Gamma_b` as `-ln F(1)` is not the heavy level's rate.** G-ZERO (line 220), and the survey's table. With half
of `b` untouched, `F_b(1) = |1/2 + (1/2) z|^2` to first order, so `-ln F(1)` is about half the level's own rate.
`R` is linear in `m_3`, so a factor near 2 moves it by more than `phi`. *A fix must achieve* `m_3` defined as the
heavy level's rate (the form's `1 - 6 c g`, or a derived relation to `-ln F(1)`), the same in the lines and in the
survey numbers the stake prints.

## Notes

**N1.** E3O1 and E3O2 are one reading, and so are E2O1 and E2O2. `G_o2 = 4 G_o1`
(`MirrorSpin.second_is_four_times_first`; `4.003` to `4.034` read), so `R(e, o_1) = 16.0` to `16.3` times
`R(e, o_2)`. The survey shows `1703 / 106.3 = 16.02` and `15570 / 972 = 16.02` (arith). The four lines are two
readings at two offsets, and the second line of each pair adds trials to R-BAND, not information.

**N2.** The survey's and the forecast's `R` are medians of rates combined. The stake's is the median over modes of a
per-mode `R`. The two estimators differ, and the forecast is built on the one the lines do not use.

**N3.** The forecast leans on the box of 27. It has never been run and is the box at which the extrapolated `2.4`
lands. The stake discloses this. B2's fix removes the dependence.

**N4.** Every Lean name the stake cites exists with the statement it gives: `step6_sixteen` (StraightLine.lean
1214), `rate_rank_one` (Locks.lean 106, `Gamma ≠ 0`), `rate_class_vector` (122), `six_is_three_and_two`
(SixCopies.lean 65), `unread_half_untouched` (163), `odd_is_class_difference` (MirrorFamilies.lean 60),
`even_is_class_sum` (85), `second_is_four_times_first` (MirrorSpin.lean 106), `reach_splits` (MirrorKeeps.lean 121),
`cluster_form` (SixSpin.lean 72) and `third_coupling` (ThirdShare.lean 106). `MirrorFamilies` speaks of sector
vectors: each odd start holds both light classes, so the stake's "family" is a mass level, not a class. The stake
should say that in one line.

**N5.** The measured arithmetic is right. `y_u y_t / y_c^2 = 0.60799`, `y_d y_b / y_s^2 = 2.3670` and
`y_e y_tau / y_mu^2 = 0.080630`. The stake's widths `0.03324`, `0.02275` and `5.06e-5` follow from its inputs. The
bands' nearest edges stand `2.3132 / 0.6282 = 3.68` and `0.58778 / 0.080634 = 7.29` apart, both over `phi^2`.

**N6.** The survey's "15 % over a factor 4" agrees with `4^(3.906 - 3.996) = 0.88` (arith). Section 8's cost is
from the record (`lanes.txt`, 68 to 70 s per 648 requests at `L = 21`). The regime paragraph states boxes, turns,
strengths and beats. The per-box `Gamma_b` is printed under G-ZERO.

**N7.** "A mode enters" (one rate in all three turns) and R-NOT-READ (fewer than half enter) leave exactly half
entering as read. That is consistent with G-ONE's "more than half", but it should be said once.
