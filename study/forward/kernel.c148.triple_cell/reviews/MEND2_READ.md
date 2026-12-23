FREEZE

The text freezes as it stands. One act outside the text is owed first and the draft says so: the research lead's word naming the task, written into `task:` and the Campaign bullet by a commit of its own (line 3); nothing else may change in that commit. See "The one condition".

# TRIPLE-CELL-1 draft 3 (mend 2, 5e10d31d): independent read of the mend

Reader of mend 2, on a different model from the mender and from the reader of mend 1. I did not write the drafts, the reviews or the mend. Text read whole (464 lines), PROCESS.md sections 3 to 5 and 7, R1, R2, R3 of draft 1 and MEND1_READ.md. Counts: 0 must-fix, 0 should-fix, 4 notes (N1 to N4: none changes a criterion, a bar, a plant or a word an answer rests on; none needs a change before the freeze). The freeze commit changes only the title's mark, `status:` and `frozen at:`.

## What I ran (no staked point; no negative angle; no kernel run)

- `python3 -B Audit/prereg_audit.py conformance/unify/TRIPLE_CELL1_STAKE.md`: ADMITTED. `python3 -B Audit/prereview_check.py ...`: PASSED.
- Digests of `engine/kernel/walkers.mjs` and `kernel_walkers_simd.wasm`: the header's two.
- Re-derived by script of my own: CELL's edge `sqrt(2.3542e-3) = 0.0485`; the chord F(+1) = F(2)/2 = -1.4805e-4 (m = -0.534); the MIXED threshold -1.3855e-4 and its distance 9.5e-6 from the chord; the quadratic through t = -1, 0, 2 (F(+1) = -1.9107e-4, m = -0.690); F(-1) = 2.63128894699568e-3 - 2.35421489924192e-3 = 2.7707e-4 (the text's D = 2.771e-4 is the explorer's five digits; the bar's 1.8e-7 = 2 x 1e-11 x 2.5 / 2.771e-4 holds at either); F(-6) = 2.5521e-3, F(-24) = -1.7344e-3, F(+2) = -2.961e-4 from the explorer's 4.9063e-3, 6.1982e-4 and 2.0581e-3; `m = (r-1)/(r+1)` and the r-edges 1/3 and 3, including `r < -1`; the pulse phase `-theta q (M^2 - k)/2` at M^2 = 9, k = 3, q = -1/3, theta = pi/24 is +pi/24 and six pulses give `exp(i pi/4)`; G-TC7 (a)'s plant `sqrt 2 cos^3(beta/2)` = 0.9905 with `cos^2(beta/2) = (1 + 1/sqrt 3)/2`; G-TC3's plant 5.554261e-5 - 3.439304e-5 = 2.1150e-5; G-TC4's plant 2.63128894699568e-3 - 2.26192006896689e-3 = 3.6937e-4; G-TC7 (b)'s 2.3542e-3 - 2.1762e-3 = 1.780e-4, which is 3,560 times its bar 5e-8, so "at least 3,000 times its gate's bar" holds for every plant; `1 - 1/sqrt 3` = 0.422650; the byte counts (46,656 tuples x 8 lanes x 16 bytes = 5,971,968 at N = 3, L = 12).
- The mirror and the silence of the singlet re-derived: `P Theta` fixes every hop and sends `C(theta)` to `C(-theta)`; at a coincidence the spin state is symmetric in the coincident labels (the amplitude is invariant under the joint exchange of position and spin, and the positions coincide), so J = k and `contact_phase`'s first term is zero; the pulse is `exp[-i theta q (M^2 - k)/2]`, a function of theta q with period 2 pi (`A (x) A` has eigenvalues +-1). So `W3(d32; theta, q) = W3(q32; theta, -q)`. The pair keep formula underlying `contact_phase` I also checked from the 4 x 4 algebra (the same check as in the TAGGED-RETURN-1 read: matches the closed form to 4e-16).
- Reserve against points: every gate, plant and line plant point lies outside every reserve block (the held-triple points have travel 0; G-TC3's negative-angle points have M2 = -1, outside TC-mirror's M2 range; the L = 12 and beat-4 points miss every L = 16 block; the staked twin q32 at tq = +1 is inside TC-curve-positive, which excludes only tq = 2).
- Cited records exist: `reader_explore/triple-cell/out_free1_L240.txt` holds 2.3542e-3; `GANTT.md` has no row for this read (G5 to G9 are campaign 148's five; none holds it).

## The two must-fix items of mend 1 and the three should-fix items

- M1 (the task is not named and the freeze cannot be status-only). Mended as far as a mender can, and in the form the reader of mend 1 itself offered. The stake block's `task:` and the Campaign bullet say the task is not named and that the lead's word is written into those two places by a commit of its own, changing nothing else; line 3 states the order as a rule, so it stays true once the task is named; the freeze commit stays status-only. What remains is the lead's act (PROCESS section 7: a new task is the research lead's alone), not a text defect. See "The one condition".
- M2 (the blind author "runs" the gates). Fixed in section 4's preamble, G-TC6, G-TC7 (both parts), section 6's bar paragraph and section 12: the program prints named rows at the points of G-TC2, G-TC4, G-TC5, G-TC7 and G-TC8 and applies no gate; after delivery and commit the harness applies those gates' bars and targets by the same comparison routines, whose plants convict them. The staked order ends with G-TC6. The sheet gives no value, bar, cell, edge, line or expectation and names no gate. Holds.
- S1 (G-TC8, new). (a) the d32 start against its definition (expectation of `sigma . n` -1 on each walker within 1e-13, norm 1 within 1e-11); (b) W3 and the alike pair's coincidence of the staked d32 off run equal to G-TC4's q32 off run within 1e-11. Its plant is the start built along z: (a) lands at 0.422650 on each walker, (b) at 8.34128e-4 on W3 and 6.50744e-4 on the pair (3.18834278732538e-3 - 2.35421489924192e-3 and 3.00773978233337e-2 - 2.94266541798909e-2, both reproduced). The text also records why the reader's plant (the start along +n) does not convict (b): that start is q32's, the two off runs are one run, (b) lands at 0, and (a) lands at 2. That is correct, and the choice of the z plant is sound: it fails by an error in the term it checks. Holds.
- S2 (G-TC6 compares W3 only). It now compares W3, the alike pair's coincidence and the two swaps' expectations, in d32 and q32, on and off, each within 1e-11. Holds.
- S3 (section 15's paragraph on the images). Reworded: the range is the interpolation's on an approximate premise and no bound; the choice is the lead's to revisit; once frozen the stake is a replay of the q32 curve at an unread charge, whose value to the programme is the lead's to weigh. Holds, and the reader's wording is kept.

## The 29 holes

Section 16's last rows say 28 keep their fixes and R2 H3 is M1's hole, open until the lead's word. I checked the three places mend 2 rewrote: R1 H6 (G-TC6's bar stays derived from the margin it protects, `1e-11` per W3, m within 1.8e-7; the forward checks are G-TC7 on both instruments, applied to the second's rows by the harness), R2 H10 (the order stays staked: the second instrument committed before any d32 row; the shared foot named) and R2 H12 (line 3 carries no status word and states the freeze's order as a rule). Each is intact. R2 H3 is the one open hole; it is not one the text can close.

## The fresh read

- One answer per rule. CELL has two regions split at 0.0485; MIRROR three, at -0.5 and +0.5; first-match NOT-READ before each. The edges are the geometric middle of 2.3542e-3 and 1 (CELL) and the arithmetic middles of the cells -1, 0 and +1 (MIRROR), neither taken from an interpolant. The forecast bands (W3 2.1364e-3 to 2.2062e-3; m -0.786 to -0.534) lie inside DISSOLVES and MIRROR, with the MIRROR band's top 0.034 from its edge: the forecast counts zero and the text says so.
- Every gate able to fail, every plant failing by an error: G-TC0 two refusals; G-TC1 4,884,213 of 5,971,968 bytes; G-TC2 1.02e-3 against 1e-13; G-TC3 2.1150e-5 against 1e-13 (and a plant that does not depend on the parity of any shift in the angle); G-TC4 3.6937e-4 against 1e-11; G-TC5 a swap expectation of 5.7e-16 against +1; G-TC6 3.6937e-4; G-TC7 0.9905 and 1.780e-4; G-TC8 as above. Each line plant lands outside the expected region (HOLDS, SAME).
- Every criterion with its derivation. CELL's cells are the record's q32 curve through the identity and the free value (declared repeat); the interpolants are the reviewers' and are printed as the forecast; MIRROR's cells are -1, 0, +1 with the edges above. The bar `1e-11` is the kernel's norm bar and is also derived from the margin it protects.
- Nothing taken from a staked point. Section 8 lists every read and who made it; no d32 run exists anywhere; the staked runs are made once, after the freeze. The reserve holds the identity's twins (q32 at theta q > 0 but +pi/36, the 2 pi images, every negative angle in either sector, the other diagonals, d32 on any other box, beat, angle or charge). The J = 1/2 images are not staked and their reason is stated.
- The second instrument. Rule 2 and rule 3 as in the TAGGED-RETURN-1 read; the sheet is written after the freeze and does not yet exist (N3).
- The words. Both lines are declared repeats and the text says every branch the record expects is credited as a replay and never as a finding about d32; it also says what a branch the record does not expect convicts. No claim of a water molecule, a bound state or a reader's record.

## The one condition

Freezing waits on the research lead's word naming the task. That is the text's own rule (line 3, the stake block and the Campaign bullet), and PROCESS section 7 makes it the lead's. The commit that writes the task changes `task:` and the Campaign bullet and nothing else; whoever makes the freeze commit should confirm by diff that it did. Freezing before the word, with `task: not named`, would contradict line 3 and register a question tied to no GANTT task (PROCESS section 3, step 3). The standing approval of 2026-12-19 does not cover naming a task.

## Notes (none must change before the freeze)

N1. Section 4's preamble says no staked read is taken while a gate is red, and G-TC5, G-TC8 (b) and G-TC6 compare the staked runs' rows. Section 12 gives the order (gates, staked reads, then G-TC6) and section 5's NOT-READ fires on a red gate whenever it turns red, so no line can be read before they are applied. The results document should name the order it followed.

N2. The definition of r in section 5 ("the even-to-odd ratio r of the shift's two lowest orders") carries a sign: with `F(t) = a t + b t^2` and `m = F(+1)/F(-1) = (a + b)/(b - a)`, the formula `m = (r - 1)/(r + 1)` holds for `r = -b/a`. The regions in m, which the lines use, are not affected, and the r-edges 1/3 and 3 are correct for that r.

N3. The sheet is not read before it is sent; the results document should say who checked it against rule 2 before the blind author received it.

N4. MIRROR's MIXED cell is labelled "neither part dominant" and reads m = 0, which is F(+1) = 0; equal and opposite parts give it, as do other shapes. The label is the cell's name and the kills are worded to the region, so nothing reads wrongly.

## Verdict

FREEZE, after the research lead's word naming the task is written in by the commit of its own. Nothing else must change. No run of any staked point and no run at a negative angle was made by this reader.
