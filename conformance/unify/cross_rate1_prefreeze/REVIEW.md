# CROSS-RATE-1: the one adversarial review before the freeze

Stake `conformance/unify/CROSS_RATE1_STAKE.md`, branch `unify/cross-rate1`, commit `34d78900`. The reviewer was a fresh agent working read-only. Nothing was built or run. No crossing, `C`, `kappa` or `lambda` was computed at any staked cell. Each number marked (arith) is arithmetic on numbers already in the record: `MIRROR1_RESULTS.md`, `RANK_RATIO1_RESULTS.md`, `RANK_RATIO1_AMEND1.md`, `SIX_SPIN_FORM.md`, the stake's own closed-form `Gamma_b` table, and the paper's Table 2 as quoted in `rank_ratio1_prefreeze/REVIEW.md` M3. The widths below come from the design only: the five `ln Gamma_b`, the three `ln theta`, the three `ln L`, and the leading-order `|q_o - q_e| = 2`. None of them uses a read value.

## Verdict

**Do not freeze as is.** 2 findings block the freeze, 7 must be fixed, 6 should be fixed, and 7 are notes.

The object is the right next one. A crossing rate per unit angle does not depend on which level is lighter, and that removes RANK-RATIO-1's mass-order stop.

The two blocks are these:
- The design holds the spin angle equal across boxes. The record names the turn's level shifts, not the spin angle, as the even law's carrier. So X-BOX and X-ONE are decided by a variable the stake does not control, and X-BOX's stated cause does not follow.
- Under X-ONE, each sector's ask is the leading-order law carried to angles 4 to 70 times past any angle read. The stake guards `Gamma_sec` with "beyond the read", but nothing guards `theta_sec`.

## Blocks the freeze

**B1. "Equal measured angle" controls the odd law's variable, not the even law's. X-BOX's statement does not follow.**
Section 2, "Turns at equal angle". Section 6, X-BOX: "the crossing per unit angle depends on the box: the read's absolute rate (MOVING-READ-1's T5) is owed before it." Section 0: "`r_e = b theta^4 / Gamma`".
- *Evidence.*
  - The odd law runs through the spin vectors' difference: `c |<v| u_j - u_-j>|^2 / (84 <v|A|v>)` (`SIX_SPIN_FORM.md`, "The sizes of the two laws"). Its variable is `theta`.
  - The even law is stated there differently: "the read wears them only as far as the turn's levels move them onto it between reads". That is the turn's level shift, a function of `eps` (and `L`), not of the spin angle. Section 0 writes it as `b theta^4` with no derivation that `theta` is its variable.
  - The record shows the two variables part across boxes. At equal `eps L`, `theta / (eps L)` is `0.649`, `1`, `0.521` on 15, 21, 27 (`RANK_RATIO1_RESULTS.md`, "A finding beside the lines").
  - So at the stake's equal angle, `eps L` on 15 and 27 is `1.54` and `1.92` times box 21's (arith). If the even law tracks `(eps L)^4`, then `b` per box moves by `1.54^4 = 5.6` and `1.92^4 = 13.6`, and `C = (b/a)^(1/2)` by `2.4` and `3.7` (arith). That would fire X-BOX with no role for the read's absolute rate.
  - The ratio is not monotone in `L` (`k_L = 9.73, 21.13, 14.07`), which points to a structural difference between the boxes rather than a scale. The plane's token track is fixed at 0 on 27 and moves on 15 and 21.
  - The form's own normalisation also carries an explicit `1/(4L)` (the `84` above, and `G = U A^-1 V / 2L`). `C`'s box dependence is therefore partly fixed by the form before any read.
  - With three boxes, `ln L` and `ln(eps L / theta)` cannot be told apart by this design.
- *Recurrence.* This is RANK-RATIO-1 review B3 ("compare boxes at equal effective turn") in its other form. Neither `eps L` (RANK-RATIO-1) nor `theta` (here) has been shown to be the variable of both laws.
- *Fix.* State, from a derivation or from the form, which variable each law tracks. The form script (`sixspin_box.mjs form`) can do it at fixed box, because it takes the turn and the spin vectors separately.
  - Option 1: hold the even law's variable equal as well.
  - Option 2: compute the form's `lambda` at the staked turns, take that as the expected value, and let X-BOX fire on the departure from it.
  - In either case, X-BOX states only "C moves with the box at equal spin angle, `lambda = ...`". Its owed item names the candidate sources (the even law's variable, the form's `1/L`, the token track) and does not assign the cause to the read's absolute rate.

**B2. Under X-ONE, the sector asks are the leading-order laws carried far outside the regime the gates hold. `theta_sec` has no "beyond the read" guard.**
Section 6: "`theta_sec = ((m_2/m_3) / a)^(1/2)` (the angle the sector's second family asks)". Section 7: "each sector's two light masses ask the read for `Gamma_sec` and the turn for `theta_sec`".
- *Evidence.* Use the stake's own forecast value `a = 2.45e-2` (it counts zero, and is used here only to size the extrapolation). Under reading A, `theta_sec` comes out at:
  - up `0.33`
  - down `0.79`
  - leptons `1.44` rad (arith, from the record-point `m_2/m_3`).

  The angles read run from `2.06e-2` to `8.25e-2`. The stake holds the turns "to the range where the record shows the angle linear in the turn" (G-ANGLE), because `u - v = c delta` holds only at first order. Those three angles are `4`, `10` and `17` times the largest angle read. The lepton value is past `pi/2`, where a first-order angle has no meaning.

  The up sector's `Gamma_sec = C theta_sec (m_2/m_1)^(1/2)` is about `1.45 x 0.33 x 22.5 = 10.7` (arith). The largest `Gamma_b(1, L)` is `0.43` on box 15 (arith). Under reading B the angles are `0.017`, `0.098` and `0.32`, so only the up sector falls inside the read range.
- *Fix.*
  - Print "beyond the read" for `theta_sec` past the largest angle G-ANGLE holds, as `Gamma_sec` already is past `Gamma_b(1, L)`.
  - Word every printed ask as "the leading-order laws' value".
  - Drop "each sector's two light masses ask the read for ..." from section 7 for any sector whose ask falls outside the read's range.

## Must be fixed

**M1. `C` is a finite deterministic computation of the form. Compute it and gate the kernel's read against it.**
Section 0, "What has no closed form is the coefficient ... They are the read."
- *Evidence.* There is no closed form for the roots, which is true. But the form is already run at all 45 cells (section 8), and it takes the strength as an argument. G-FORM's medians agree with the kernel to `0.972` to `1.032` (`RANK_RATIO1_RESULTS.md`). The form's crossing strength, where the pair-1-odd and pair-2-even named levels have equal `|z|`, can be found by bisection in `t` at each mode. That gives `Gamma_x` with no power-law fit and no bracket error, and it gives the box dependence directly (B1). Nothing in the record prints it, so the run still tests something: the kernel against the form.
- *Fix.* Add `C_form` and `Gamma_x,form` per cell, printed before the read. Add a gate (G-CROSS-FORM) holding the kernel's `ln Gamma_x` within its derived width of the form's.

**M2. The crossing is placed by one power law over a factor of about 10.7 in `Gamma_b`. The laws were measured over a factor 3.86, at first order in `c`.**
Section 2, "The crossing at a mode".
- *Evidence.* `Gamma_b(7/8)/Gamma_b(1/8)` is `10.77`, `10.56` and `10.44` on 15, 21 and 27, against `3.86` for `3/4` to `1/4` (arith). At `t = 7/8`, `c = 0.646` (arith). The odd law is first order in `c` (`SIX_SPIN_FORM.md`), and the record's `q_o = 1.093` and `q_e = -0.929` already depart from `±1`. With that curvature, a five-point log-linear fit biases the crossing point. The width `delta_x` has no model-error term.
- *Fix.* Locate the crossing per mode by interpolation between the two adjacent strengths where the order flips, and keep the five-point fit as a printed check. Alternatively take the form's crossing (M1). Then add the departure between the two to `delta_x`.

**M3. The zero cells come from an acceptance criterion, not an error. X-ONE's resolution is about 28 % across the boxes and is not stated.**
Section 2, "Each `ln G` is held to `ln 1.125`". Section 2, "each zero cell is `delta = max_i(delta_x,i) x sum |v_i|`".
- *Evidence.* The one-rate condition bounds the gap between two half-window slopes. It does not bound the fitted rate against the level: the form and the fit differ by up to 9 % at single modes (`SIX_SPIN_FORM.md`). It also ignores the median over 72 to 108 modes, which is much tighter than a single mode.
  - From the design alone, `Sum |w_i| = 1.03` for the five `ln Gamma_b` on 21, so `delta_x >= 2 x 0.11778 / 2 = 0.118` (arith).
  - For `lambda`, `sum |v_i| = 3.54` over `ln 15, ln 21, ln 27`, so `delta_lambda >= 0.42` (arith).
  - For `kappa`, `sum |v_i| = 1.44`, so `delta_kappa >= 0.17` (arith).
  - X-ONE therefore fires with `C` moving by up to `(27/15)^0.42 = 1.28` (arith) across the boxes. X-ONE is the fall-through branch, so a coarse read lands there and states "one number".
- *Fix.*
  - Derive the cell widths from the read: the spread over modes of the per-mode `ln Gamma_x`, as a median's interval, plus M2's model term.
  - Print X-ONE's resolution in its statement: "free of the box to within a factor `(27/15)^delta_lambda`".

**M4. `kappa = 1` holds only at leading order. "One number per unit angle" needs a reference angle.**
Section 0, "`Gamma_x = C theta`". G-LAW.
- *Evidence.* At leading order, `kappa = (p_e - p_o)/(q_o - q_e)`. From MIRROR-1's medians this is `(3.837 - 1.998)/(1.093 + 0.929) = 0.909` (arith, box 21, not a staked cell's read). That passes G-LAW only because `delta_kappa >= 0.17` (M3). `C = Gamma_x / theta` then moves as `theta^-0.09`, by `4^-0.09 = 0.88` across `j = 0..2` (arith). The cell-median `C` depends on which turn is weighted.
- *Fix.*
  - Define `C` at a stated angle, `C(theta_0) = exp(A + (kappa - 1) ln theta_0 + ...)` with `theta_0 = 4.1279e-2`.
  - Print `kappa` as read.
  - State `Gamma_x = C theta` as the leading order.

**M5. P-BRACKET cannot convict G-BRACKET.**
Section 5: "fails when the bracket's printed range does not narrow to `Gamma_b(1/4)` to `Gamma_b(3/4)`".
- *Evidence.* This plant checks a printed range. It never makes G-BRACKET red. A host that never turns G-BRACKET red still passes it.
- *Fix.* Plant a fault that moves the crossing out of range, for example the odd starts' rates multiplied by `(Gamma_b(1/8)/Gamma_b(7/8))^2` at every mode. Require G-BRACKET red on both lines. Check before the read that the plant is nonzero in what G-BRACKET reads.

**M6. "One number of the walk" states no regime, and `a` is not defined per line.**
Section 6, X-ONE: "one number `C` of the walk". Section 6: "With `a` the median of `G_o / (Gamma_b theta^2)`".
- *Evidence.* `C` is read on V-C turned along direction 1 by `+eps`, on branch C, channel (a), spin axis `(1,1,1)/sqrt 3`, place 0, with these token tracks, in units of `Gamma_b`. That is a price in a regime (CLAUDE.md). On X2, `G_o` is `o_2`, which is 4 times `o_1` (`MirrorSpin.second_is_four_times_first`). So `a` differs by 4 between the lines, and `theta_sec` by 2. The stake does not say which `G_o` each line takes.
- *Fix.*
  - Word X-ONE as "one number of this carrier and read (the regime of section 8)".
  - Define `a_1` from `o_1` for X1 and `a_2` from `o_2` for X2.
  - Print both. Say that X1 and X2 differ at leading order only through `a` (`C_2 / C_1 = 1/2` at leading order, arith). They are one reading at two offsets, as RANK-RATIO-1 review N1 found for its lines.

**M7. `e_2` is a single point of failure, and the crossing takes in modes where `e_2` does not follow its law.**
Section 4, G-SAME. Section 2, "The crossing at a mode".
- *Evidence.*
  - `e_2`'s fourth-order law held at `72 of 72`, `90 of 108` and `72 of 108` (`RANK_RATIO1_AMEND1.md`), with per-mode `p` from `2.763` to `3.993` and `q` up to `+0.062` (`MIRROR1_RESULTS.md`). At the new turns, the angle on 27 is about twice the record's, and the next order grows.
  - If G-SAME goes red for `e_2` on any box, both lines fire X-NOT-READ. The stake does not say this.
  - At the modes where `e_2` is off its law (18 to 36 per box), the per-mode crossing follows another law, yet it enters the median.
- *Fix.*
  - Take `Gamma_x` only at modes where `e_2` passes the law half (`3.5 < p < 4.5`) and the level nearest it carries the pair-2-even content name at that mode.
  - Print the count.
  - State once that G-SAME red for `e_2` stops both lines.

## Should be fixed

**S1. G-LAW as a gate turns a physical result into "not read".** If `kappa` falls outside the cell, that is a finding: the crossing does not scale as the angle. Under the rule "pursue, don't exclude", make it a branch (X-LAW: "the crossing goes as `theta^kappa`, `kappa = ...`") ahead of X-BOX, not a red gate.

**S2. Gate scope.** Section 4 says "a red gate means no line is read", but G-BRACKET is per line. State that a per-line gate stops only its own line.

**S3. P-LAW and P-BOX are host checks, and the shift they use moves with the plant.**
- Both act on `Gamma_x` after the read. Name them as host checks, as P-SECTOR is named.
- Multiplying `Gamma_x` changes `|x - x0|`, and so `delta_x` and `delta`. Fix the shift from the unplanted `delta`.
- `sgn(lambda~)` is undefined. Define `lambda~` as the unplanted `lambda` with `sgn(0) = +1`.
- Add one plant on the carrier for X-BOX: box 27 read at RANK-RATIO-1's turn, where its angle is `0.521` of 21's. With `kappa` near 1, that moves `lambda` by a stated amount.

**S4. `m_3 = Gamma_b` and the heavy level.** The form's heavy level is `1.216`, `1.202` and `1.166` times `Gamma_b` (`RANK_RATIO1_RESULTS.md`). That moves `theta_sec` by `1.10`, `1.10` and `1.08` (arith), and differently on each box. RANK-RATIO-1 settled S4 by printing the heavy level beside it. Do the same here for `theta_sec`.

**S5. X-ONE's band on `C`, "from the cells' widths", is not defined.** State the rule: the fit's intercept width at `theta_0`, from the derived widths of M3.

**S6. G-ANGLE at `j = 2` runs past the record's range on 15 and 27.**
- The record's largest angles are `5.32e-2` (15) and `4.28e-2` (27). The stake's `j = 2` is `8.25e-2`.
- The curvature on 15 (`1.22e-3` at `5.3e-2`) scales as `theta^2`, to `2.9e-3` at `8.25e-2` (arith). That is inside the `4e-3` bar, with a margin of 1.4.
- The bar is disclosed as a ruling, which is allowed. Add a line: G-ANGLE red at `j = 2` stops the read and is not the angle's law.

## Notes

**N1. Recurrence check against RANK-RATIO-1's 22 findings.**
- These are not repeated: B1 (no `b` in G-ONE), B2 (no band sweep; the counts are printed), B4 (the form takes `L`), M1 (two readings), M3 (1 sigma, Table 6 primary), M5 (canonical digests), N1 in part (see M6).
- These recur: B3 (see B1), M4 in its reverse form (the cells are now wide, see M3), S4 (see S4).
- `canon1_L21.txt` exists on `unify/rank-ratio1-run` with the 9 cell tables `C0, C1, C2, C14, C34, C0x14, C0x34, C2x14, C2x34`. G-REPLAY is achievable.

**N2. The witnesses.**
- Every Lean name the stake cites exists: `step6_sixteen` (StraightLine 1214), `secular_det` (SixSpin 52), `cluster_form` (72), `worn_of_copy` (MirrorSpin 101), `odd_is_class_difference` (MirrorFamilies 60), `W_levels` (CarrierSpectrum 284).
- `worn_of_copy` is the copy-index square (`c^2`, with `c` the copy number). It says nothing about the read's rate. The first-order-in-the-read part is `SIX_SPIN_FORM.md`'s. Cite it there.
- In section 0, `c` is both the copy number and `1 - sqrt(1 - t)`. Rename one.

**N3. Arithmetic checked.**
- Turns: `2.0637e-2 / 9.73093 = 2.12077e-3` and `/ 14.07283 = 1.46645e-3`. The `k_L` follow from the record's angles and RANK-RATIO-1's `eps`.
- `Gamma_b`: spot-checked at (21, 1/2) `8.1787e-2`, (15, 7/8) `2.6162e-1` and (27, 1/8) `1.3883e-2`.
- `h` against `t`.
- The Standard Model ratios and widths (`3.2555e-3`, `1.9793e-3`, `2.1287e-2`, `5.0388e-2`, `5.887e-2`, `4.7467e-3`; `0.0233`, `0.0320`, `0.0184`, `0.0218`, `0.00481`, `0.00478`) follow from Table 2's values as RANK-RATIO-1's review quoted them.
- The Table 6 rows were not checked against the paper.

**N4. The drafter's arithmetic** follows from its printed inputs. It was not recomputed at the staked cell.

**N5. Cost.** 15 cells per box at 432, 648 and 648 requests come to `25,920` requests a read, `51,840` for the two reads, not `77,760` (arith). That is about `2,400` s a read at the printed costs (arith).

**N6. Wording.**
- None of the hedge words appear. "Input", "setting", "fitted" and "put in" are not used of the frame.
- "The even-first pairing's mass order holds by construction" is an identity of the formulas and decides no branch. Say "is built into `Gamma_sec`", so it does not read as a finding.

**N7. Instrument.** The instrument is named: lane R's kernel and runner by digest, the referee binaries, the form, and a host written after the freeze. The grace-sched line is given, and there is no Python. The new host's digest is owed at the freeze of the run branch.
