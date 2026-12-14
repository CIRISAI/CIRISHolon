**Review of TURN-ONE-1 (draft at 8b4cb49b).** I read the stake end to end, CLAUDE.md, and the cited record:
- Results and stakes: MIRROR-1, RANK-RATIO-1, HAND-5 with addendum 1 and its run outputs, HAND-6 (main and worktree), HAND2_NOTE, KEYSTONE1 line Q, STEELMAN's NODES-READ-1 entry, ONE_READ1_AMEND1.
- Lean: `frame_turn`, `beat_turn`, `kick_proportional_is_turn`, `second_is_four_times_first`, `third_coupling`, and the other witnesses' signatures.
- The instrument at 45cf984f: `br3ref.rs` (the mirror path), `moving_read.rs` (`Carrier::Vc`), `held_reads::SUBS` and `beat_from_n`, `sixspin_axes.mjs` (the `lev` mode), and `lorentz3::beat_list`.

I ran:
- `prereg_audit`: ADMITTED.
- One Node count of the mirror modes at zero turn, with no read, on boxes 15 to 39 (`scratchpad/rev/cnt.mjs`). This is off the staked point.
- Arithmetic on printed record numbers.

I evaluated nothing at the staked point.

**What checks out**
- The HAND-5 claim holds. `beat_list` is in operator order, and its "turned 1 place" equals SUBS's frame order 0, 1, 2. The addendum's g2_(j+1)(l) = g1_j(Tl) to 1.6e-13 puts `X_0` on the read's first direction at every place.
- C1 is not C2, as claimed. The V-C positions are frame 0 `(0,3)(1,3)(2,6)(1,3)(0,3)`, frame 1 `(1,3)(2,3)(0,6)(2,3)(1,3)`, frame 2 `(2,3)(0,3)(1,6)(0,3)(2,3)`. C1 turns positions 0, 4, 7, 11, 13; C2 turns 0, 4, 5, 9, 10, 14. `frame_turn` carries C2 to itself.
- G-PLACE's mapping is right for both carriers. A cyclic relabelling is a rotation about (1,1,1), which leaves the read axis and the plane where they are, so the levels agree to roundoff. G-PLACE therefore tests the instrument's covariance. It does not test the place's physics; that is HAND-5's.
- `t_s = 1 - e^(-2/512) = 3.89863053e-3` (arith).
- `X_0(lambda*) = 0.0217234473369` and the axis mean `0.0216779234103` (arith), both as the stake gives them.
- Line Q's eight ratios reproduce (arith).

---

## Blocking

**B1. The branch table: ORDER swallows every H and N value, ONE-SCALE never fires for them, and P's last two branches say the wrong thing.** (Section 6)

What is wrong, with the evidence (arith):
- The H targets in readings A and B run from `1.063e-5` to `0.1788`. Within a factor 10 of some target, ORDER covers `1.06e-6` to `1.79`.
- The N targets run from `3.918e-6` to `0.2498`. ORDER covers `3.9e-7` to `2.50`.
- H = g5/g6 ≤ 1 and N = g1/g2 ≤ 1 by construction. So every value not HIT and above about 1e-6 fires ORDER, and ONE-SCALE (≥ 0.5) can never be reached.
- The drafter's Seen numbers give H = `0.868` (strength 0.3) and `0.917` (strength 0.01). Those would fire ORDER, "the right size within a decade", against the neutrinos' `0.1788` at a factor of 5.
- For the P lines, any value off FOUR and ≥ 0.5 fires ONE-SCALE: P = 2 or P = 40 is called "the two levels are one scale". Below 0.5, P fires AWAY with "its nearest measured ratio", but the stake states that P has none.
- A P line cannot reach HIT or ORDER, as intended.

The fix:
- For H and N: NOT-READ, CROSSED, BOX, HIT, ONE-SCALE (≥ 0.5), ORDER, AWAY.
- Narrow ORDER so it is not empty of content. One way is to set it against reading A of the same sector only. Another is to print the share of `(1e-6, 0.5)` that the union of ORDER windows covers, and stake a smaller factor.
- For P: FOUR, else P-OFF. P-OFF prints the value and its factor from 4, with edges on cell boundaries.

**B2. P-HIT fails on a correct host.** (Section 5)

What is wrong, with the evidence (arith):
- Setting the H lines to `m_d/m_s = 5.0388e-2` lands within phi of `m_mu/m_tau = 5.887e-2` (factor 0.856). The H line fires HIT naming the charged leptons.
- Down's H target is `m_s/m_b = 2.13e-2`, a factor 2.37 away, so down is never named. The plant's condition "fires other than HIT naming down, reading A" is met on every H line.
- On the N lines the same value also hits the neutrinos in reading B (`0.24977^2 = 0.06239`, factor 1.238).
- CROSSED and BOX are tested before HIT, so on a CROSSED line the plant cannot move it.

The fix:
- Set the H lines to `m_s/m_b` and the N lines to `m_d/m_s`.
- Convict when down, reading A, is among the named sectors.
- Act only on lines that are not CROSSED, or fix the labels for the plant.

## Major

**M1. The record does not support "eps_H = X_0" as a sub-step fraction.** (Section 2, "The hand's size"; section 0)

What is wrong, with the evidence:
- `X_j` is HAND-5's Route R one-loop deficit `delta_f`, on the four-band carrier at strength lambda (HAND5_STAKE, "The electron's read").
- STEELMAN names the owed hand as a kick with "size 0.0205 for each unit of coupling, alike on the three directions".
- The stake fixes the coupling at 1, takes the drive's `m - 1 = +X_0` (sign unstated), and moves the number into V-C, which has no lambda.
- At lambda* the record says d = 0: the two prices already meet there.

The fix: state the identification as the stake's own regime: unit coupling, sign +, lambda entering only through the size. Cite or rule it, and put it under M-REGIME.

**M2. C1 and C2 are not at the same size on a direction.** (Section 0, the carriers)

What is wrong, with the evidence:
- Under C1, all 18 of axis 0's cells a beat are turned, so axis 0's speed limit is `1 + X_0` (step 10).
- Under C2, each axis has 6 of its 18 cells turned (its outer pair, once), so on the beat C2 is about the three-axis turn at `X_0/3`. TURN-SPREAD-1's Seen arithmetic gives that turn `r = 0.82`.
- Both carriers are labelled "the hand's size".

The fix: say which quantity `X_0` sizes. Either add C2 at `3 X_0` on the outer pairs, or state that the two carriers differ by a factor of 3 per direction.

**M3. phi is not derived at the standing read.** (Section 2, "The width phi"; section 6)

What is wrong, with the evidence:
- G-FORM holds the form to the kernel only at t = 3/4, 1/2, 1/4.
- MIRROR-1's laws (odd pair as `t^1.09`, e_2 and e_3 as `t^-1`) send the two families in opposite directions between t = 1/2 and `t_s` (128 times smaller). The drafter's arithmetic shows the light levels reaching the heavy one at strength 0.01.
- phi is then used as the box bar and the HIT width at a point no gate holds.

The fix: add a gate at `t_s`. Either:
- run the kernel with a window long enough that the light rates resolve (h T much larger than 2), or
- compare the form's predicted two-level beat F(t) (the root phases) with the kernel's fidelity on the 8 printed cells.

Otherwise the lead rules phi as a staked width, not a derived one.

**M4. H and N name the families by rank; P names them by content.** (Section 2, the three ratios)

What is wrong: five light levels stand for two light families. g1/g2 can be the even and odd members of one pair; the drafter's medians `7.517e-3` and `8.204e-3` sit as a pair. Nothing on the record maps rank 5 to the second family or rank 1 to the first.

The fix: cite the map from the record (MirrorFamilies), or read H and N by label, for example pair 1 over the heavy and pair 2 over pair 1.

**M5. P-BOX can fail on a correct host.**

What is wrong:
- With box 33 at median/phi, times phi² it lands at about median × phi, which stays free of the box.
- A line already at BOX cannot change, which the plant rule "fails when its gate or line stays as it was" counts as a failure.

The fix: set box 33 to (the median of the other three) × phi³, and convict on "fires BOX".

**M6. G-TURN has no independent reference.**

What is wrong: "its carrier's" sizes come from the same code that writes the requests, so P-TURN can pass by construction.

The fix: write the two 15-vectors into the stake and check every request against that text.
- C1: (1+e) at positions 0, 4, 7, 11, 13.
- C2: (1+e) at positions 0, 4, 5, 9, 10, 14.

## Minor

- **S1. Box 33's count.** The count is 180: 2 × 3 × 30, with no cone mode at zero turn; the smallest |v| is 0.2817 (run at zero turn). Write 180 into G-COUNT so that EXACT is set against the stake's text and not against the host's own code. The same run gives 72, 108, 144 → 108, matching the record.
- **S2. The standing read's source.** KEYSTONE1 holds no `h = 2/512`. The source is NODES-READ-1 (STEELMAN), MOVING_READ1_STAKE, and ONE_READ1_AMEND1 (`2/512 → 0.00389863`).
- **S3. The name C1 collides.** "C1" is already `Channel::A`'s name ("C1, channel (a)") in `moving_read.rs`, and the stake itself writes "Channel (a), C1 spin axis". Rename the carriers.
- **S4. The median of four.** "Median of four" is undefined, both for the box test and for a line's value. Fix it, for example as the mean of the middle two, or geometric.
- **S5. P-CROSS is underspecified.** P-CROSS's pairing is unstated. For P, say how a labelled level is identified across sigma, for example by its rank at sigma = 1.
- **S6. G-ONE's test.** The "one rate" test is not defined here. Cite RANK-RATIO-1's.
- **S7. G-PLACE's bar.** The bar `16 L x 2^-52` has no derivation. Derive it from amendment 1's convergence bar times the scale s = 1e-3, and the conversion to rates.
- **S8. Citations without a record.**
  - "TURN-SPREAD-1's run so far" sits uncommitted in `/home/emoore/CIRISHolon/.claude/wt-tsrun/conformance/unify/turn_spread1_runs/logs/`. Name the path or a bank ref.
  - G-FORM-PIN's `sixspin.txt` and `kept_branch.txt` are on main, not on `unify/turn-spread1-run`. Name the ref.
  - The worktree's HAND6_RESULTS predates lambda*; `0.946455` is in main's HAND6_RESULTS, line 9. Cite main.
- **S9. The heavy level.** Define the heavy level by content (its overlap with b) and require it to be g6. At sigma = 2 a light level can overtake it.
- **S10. G-BITS.** G-BITS checks C1 only. Add 96 C2 requests, because C2's size pattern is new to the kernel.

## Notes

- **N1.** The neutrino ratio `8.97/50.16 = 0.17883` comes from rounded masses; KEYSTONE gives `0.1787` from the unrounded gaps. Use one value.
- **N2.** On box 27 the token step 54/2 mod 27 = 0, so the plane stands still. On 15, 21 and 33 it moves 4/5, 2/7 and 9/11. BOX's owed text should name this.
- **N3.** The lambda* lines differ from the lambda = 1 lines only by a 1.45 % change in the turn. They are near-duplicates and add to the count of tries: 8 H or N lines × 8 targets.
- **N4.** Wording passes CLAUDE.md: no hedge words, and no "input", "setting", "fitted" or "put in".

**Counts:** B 2, M 6, S 10, N 4.
