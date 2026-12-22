# KEY-BEAT-1, independent read of mend 3 (draft 4), a reader on model family sonnet

Read in full: `KEY_BEAT1_STAKE.md` at `c6d46992c` (1,528 lines: the stake block, sections 1 to 20, the pre-review block, the three mend tables), `KEY_BEAT1_SHEET.md` (573 lines), both mend-2 reads (`READ_OF_MEND_2_A.md`, `READ_OF_MEND_2_B.md`), and the format model in `wt-gw-infer`. Draft 3 (`7d2bdebe0`) was opened only for its ladder text; the diff to draft 3 was taken from the Mend 2 and Mend 3 tables, not from a line diff. Nothing of any model's weights was computed. I ran `Audit/prereg_audit.py` and `Audit/prereview_check.py` on the stake, and checked the numerics with inline Python on synthetic cases (numpy only). The checks that ran are labelled **measured (synthetic)**; the ones that are reading only are labelled **reasoned**. One slip to report: early on I listed the scratchpad directory under `/tmp/claude-0` with `ls`. I opened no file there and read no content. Nothing else outside the worktree was touched. No file was changed except this one.

## (4) The audit

- `prereg_audit.py`: `ADMITTED KEY_BEAT1_STAKE.md` (its note: 78 of 110 misfits carry no contact keyword). `prereview_check.py`: `PASSED`, "its own arithmetic is consistent; this is not a review". Nine numbers with a unit sit outside a numbers block (11.5 %, 25.7 %, 2.43 GB, 9.73 GB, 5.43 GB and others); the tool reports them and refuses nothing.
- The tools do not recount cost. I did, from the sheet's routes (section (3) below). The tools also do not see the stale numbers in the numbers block (hole 2).
- Banned-word grep over stake and sheet: two hits, both inside the quotation of the lead's own words (line 29 "toy model", line 30 "may require"). The sheet has no hit. No "we", "us" or "our" in either.

## (1) Is every hole of both mend-2 reads answered in the text itself

Walked through every row of the Mend 3 table against the text it points at, not the table's own claim.

- A1 (tau_E): answered in sections 6 and 7 and sheet section 8, and the sheet computes it exactly (formula, evaluation order `(2*(((1+epsC)*(1+epsC))-1)*nM2)/beta_t`, `gD = 192*U/(1-192*U)` equal to 5.3's). The derivation is a tolerance, not the bound it is called (hole 1).
- A2, B2 (the detrend erases a level on 8 or more residues): answered by `L_w <= 2 E^r_w`, the undetrended prints, SYN-OFFSET (8 of 15), SYN-FRAME-ODD (10 of 15), P12-level and S-LEVEL. The split is complementary: at 7 residues or fewer the median detrend keeps the level and V counts it; at 8 or more L_w catches it. The paper landings in item 10 (V 110 to 113; L 2.3e-2 to 2.8e-2 against 2E^r at most 6.6e-8) agree.
- A3, B12 (total and guard): the total is now the cell sum. **Measured (arithmetic):** cells sum to 8.85088e13, margin 11.49 %; the stake prints 8.8509e13 and 11.5 %. The guard 117,145,873 reproduces from a total of 8.850935e13; the cell sum gives 117,147,025. The difference is 1,152 per key, 6e-6 of the total, and in the safe direction. The numbers block still holds draft 3's figures (hole 2).
- A4 (itemisation): the per-part polar-factor table is there and reproduces (below). The fit terms sit inside row figures, not term by term (hole 8).
- A5, A6 (memory, disk): answered; recomputed below. Two items are absent from the disk paragraph (hole 5).
- A7 (G17 scope, writes 1, 6, 12): consistent in section 8 and section 10.
- A8 (inversion counts at 2^41 to 2^43): stated as measured; my own emulation agrees (below).
- B1 (POSITION null): now drawn on the table's principal-component score series; G13 carries the 3-curve and 8-curve tables and plant P13d. Answered.
- B3 (the table-reading sentence): in section 1, lines 111 to 140. The three unmatched outcomes B named are worked through; CHAIN "any" on HM/HN/HV and JOINT "any" on HS/HP/HO/HB are stated.
- B4: JOINT line 4 and HV/HN carry the weak-pairing limit with `beta_t` against `f_w` and the lag-1 `m` printed.
- B5: K5 is narrowed to the four carriers' own form, with ORDER's half-step class and RETURN's printed amplitude.
- B6: G13 is 150 tables, at most 6 listing. **Measured (arithmetic):** P(Bin(150, 0.1) <= 6) = 0.0056; P(Bin(150, 0.0097) <= 6) = 0.9993; P(Bin(20, 0.1) <= 2) = 0.677. The stake's three figures agree.
- B7, B8, B9, B10, B11: answered at the places the table gives. B's missing item (DS gate-failure effect) is in K3.

Every mend-2 hole has an answer in the text. Two answers are weaker than the text says (holes 1 and 8).

## (2) Did a mend weaken a rule, move a bar toward the seen, or open a new hole

- No rule is weaker. `L_w <= 2 E^r_w` adds a conjunct to MIRROR-15, so it only removes PERIOD-15 answers. G13 went from a looser count to 150 tables at most 6. K5 narrowed its scope, which is the honest direction: it now claims only what the carriers read.
- No bar moved toward a seen number. Nothing of v6 is seen. The bars that changed (S-FLOOR at 2, the G13 count, L_w's factor 2) are derived from the synthetic sets and the binomial, and the derivations reproduce.
- New holes the mend opened: the stale numbers block (hole 2), the unlisted disk items (5), the old-ladder floors left in section 12 (6). None changes a rule.
- **The carrier ladder cut to {16, 1}.** Stated as two rungs in section 8 (G12, lines about 838 to 853), section 10 choice (5), the V6D row (4 carriers x 2 rungs = 97,536; isotropic 2 x 2 = 48,768), the memory paragraph, S-FLOOR ("a floor reads 1, 16 or 64; the bar sits at 2") and its table row `d48a1`. Draft 3's text ({16, 4, 1}, "1/4 below the ladder") survives only in the Mend 1 and Mend 2 history rows and in section 12 items 7 and 9 (hole 6). The floor and BLIND still say what the stake claims: BLIND is "floor above 1", K5 claims only floor at most 1, so the answer words do not move. What the cut costs, and the stake says so: a true floor of 2 to 16 prints as 16; the printed `a'_w` of a BLIND write is a coarse upper bound; non-monotone behaviour at rung 4 can no longer be seen. P12-floor (zeroed carrier, must read 64) can fail only if the floor routine returns something else, which is what it should test. **Measured (arithmetic):** the extra polar cost of a third rung is 1.464e13, which gives 1.0315e14, over the 1.0e14 cap, so "passes it at three" is true.

## (3) The question and the sheet

The stake asks the lead's question of 2026-12-21 and puts its reading to the lead in sections 1 and 17. The sheet states no value, no answer word, no bar and no model, period or mirror name (a grep finds one section title with "whole periods"). Bars arrive as command-line parameters. A blind author can compute every G15 quantity from the sheet, with the gaps in holes 3 and 4.

**Cost recount, from the sheet's routes. Measured (arithmetic and synthetic):**

- Inversion 7,078,080; Newton step 7,299,264; first-step extras 4,520,448; final step 7,151,808; checks 11,980,864; Kabsch 3,854,592. P = 93,201,088 reproduces. PHI = 5,972,175 + 2 x 457,446 = 6,887,067; P + PHI = 100,088,155 reproduces.
- I instrumented Householder (section 6.1) on a Haar symmetric 192 x 192: 5,990,890 operations by my count (multiply-add as one plus the separate operations), against the stake's 5,972,175, 0.3 % apart. QL (6.2): 324 passes for 192 eigenvalues, my rough operation count 0.70e6 against 0.457e6 in the stake. My QL count is crude and I did not reconcile it. The gap, 2.4e5 per key, is 1.15e11 over 479,881 keys: 0.13 % of the total.
- Polar-factor counts by part reproduce: V6D = DS = 189,991 (12,192 + 11,520 + 6,732 + 187 + 97,536 + 48,768 + 1,536 + 11,520); S32 = V6Q32Z = 7,798; G12 = 40,510; G13 = 10,472; G15 = 25,189; G17 = 8,029; run 0 and the rest = 103. Total 479,881 reproduces. The 3,366 return-carrier keys of G12 are 2 writes x 3 amplitudes x 561.
- Eleven inversions on every key give 9.2012e13, over the cap, so the guard sentence holds. The guard is 3.28 further steps (the stake says three).
- Forward passes 3.486e13 reproduces. An independent rebuild of V6D's non-polar cost (fits, RETURN, chains, carrier-gate chains, `Y_t`, SYN-TWIST, statistics) gave about 8.4e12 against the row's 8.85e12; G13 about 12.8e12 against 1.2474e13. Both within 5 %.
- Newton emulation (my own implementation of section 5 with numpy inversion and a 30-step power estimate of the norms; not the sheet's code): at geometric spectra of condition 2^0, 2^10, 2^20, 2^30, 2^40, 2^41, 2^42, 2^43 every key converged, at 2, 7, 8, 9, 9, 9, 9, 9 inversions including the final one, orthogonality error about 5e-14. At 2^44, two of three converged at 9 and one was refused with cause kappa. The limit of 10 holds with one spare, which matches item 10. The stake says two of three refused at 2^44; the boundary is a coin flip on the norm estimate, so I do not count the difference.
- Table decomposition (hole 8): the stake's 3.33e7 is one Jacobi sweep. **Measured (synthetic):** one-sided Jacobi on 256 x 192 tables took 11 sweeps on Gaussian, 3-curve and period-15 tables (6 on graded columns, 15 on an exact rank-5 table), about 2.97e8 operations a table. Over about 166 tables that adds 4.4e10, giving 8.855e13 and a margin of 11.45 %. The margin holds.
- A surrogate costs 1.573e7 x 3,100 = 4.876e10 (the exact sum is 4.880e10). Negligible.

**Memory. Measured (arithmetic):** 8,244 matrices x 294,912 B = 2.431 GB a worker, 9.73 GB for four. Reproduces.

**Disk. Measured (arithmetic):** states 9,663,676,416 + plant copy 805,306,368 = 10,468,982,784; free after 44,965,023,744 (total free 55,434,006,528). Step-2 peak 12,079,595,520 + 4.0e9 + 3.0e9 = 19.08e9, 36.35e9 free, above the 30 GB floor. Hole 5 below adds two items; the floor still holds, with a 1.4e9 margin in the worst case.

**tau_E (reasoned, plus one measured check).**

- `e_t` is the mean of three ratios `e^m = alpha_m / beta_m`, each with its own `beta_m`. tau_E divides by the mean `beta_t`. The perturbation of a mean of ratios is `mean((d alpha_m - e^m d beta_m) / beta_m)`; it is not bounded by the same error over `beta_t`. The read gate controls `beta_t` only.
- The derivation uses `e_t <= 1`. `e = alpha/(S + alpha)` exceeds 1 when the symmetric inner product S is negative; nothing in the text rules that out.
- The rounding term for the 14 products is `14 gD sqrt(D)` = 4.1e-12. The worst-case Frobenius bound for the product of two orthogonal matrices is `gD D`, a factor sqrt(D) = 13.9 larger (5.7e-11 for 14). The sqrt(D) form holds for an orthogonal matrix times a matrix of known Frobenius norm. **Measured (synthetic):** on five draws of 15 Haar keys, the left-fold chain error is 2.4e-14, 170 times under the stake's term.
- `e_R` is the error of the polar factor `U_p`. On a `det = -1` key the key is `U_p (I - 2vv^T)`; the Li bound covers neither the sign flip nor a near-degenerate smallest pair. The stake says 518 of 1,016 keys reach `det = -1` at a = 1.
- Size: scaling `e_R` as `kappa gD sqrt(D)` from the section 7 formula, tau_E passes `e_min = sin^2(0.1) = 0.009967` near condition 2^28 to 2^29. Above that the first conjunct binds, the conservative direction (fewer breaks). At ordinary keys tau_E is about 1e-10 and `e_min` binds. No answer word moves either way.

**Kabsch sign (measured, synthetic).** I ran the section 5.4 iteration (100 steps of inverse iteration on the Cholesky factor of H) on 40 noise-only cross-covariances (1,024 x 192 windows) and 40 weak-signal ones. The least singular direction was reached at overlap at least 0.9999999999999994 in all 80; median ratio of the two smallest singular values 3.5; 57.5 % and 42.5 % had `det = -1`. The claim "R is Kabsch's U diag(1,...,-1) V^T" holds there. My first reading, that a gap near 1.03 would stop it converging, does not apply: the gap on these matrices is large. The claim does need a gap of about 1.3 or more (1.3^100 = 2.5e11), and the text does not say so (hole 7).

**Jacobi score-series route (section 10.1): what a blind author can and cannot match.**

- Fixed by the text: sweep order (i ascending, j = i+1 ascending), rotation (`zeta = (b - a)/(2 ab)`, `t = sign(zeta)/(|zeta| + sqrt(1 + zeta^2))`, `c = 1/sqrt(1+t^2)`, `s = t c`; `a_i' = c a_i - s a_j`, `a_j' = s a_i + c a_j`), the skip test (relative 2^-40), the exit (a sweep with no rotation), the column order (as the sweeps leave it, no sort) and sign (as the rotations leave it). I checked algebraically that this root of `t^2 + 2 zeta t - 1 = 0` makes `a_i' . a_j' = 0`. Pw is invariant under the rotation by V, so order and sign do not matter to the null; they matter to the printed numbers, and those are fixed.
- **Measured (synthetic):** Frobenius norm preserved to 1e-9 to 3e-7 over 11 sweeps on 256 x 192 tables; 6 to 15 sweeps; all inside the 30 cap.
- Not fixed: whether the final empty sweep counts in the printed sweep count, and what happens when 30 sweeps pass without convergence (hole 4). G15 compares printed numbers EXACT, so the first is a mismatch waiting to happen. Section 1's list of operations does not name `Math.pow`, which the 2^-40 uses; it is exact, so harmless.

## Holes, in order of weight

### 1. tau_E is called a bound and derived as a tolerance (blocks the freeze; text only)

Where: stake section 6 CHAIN "Read and break" (lines about 584 to 590); section 7 "The chain's tolerance tau_E" (lines about 677 to 685); sheet section 8.
What: four steps of the derivation do not hold as stated: the divisor `beta_t` for a mean of three ratios with their own `beta_m`; the unproved `e_t <= 1`; the per-product rounding term (`gD sqrt(D)`, not `gD D`); `e_R` of `U_p` used for the key on `det = -1` keys. The measured chain error is far under the term, so the instrument is safe in practice. The text says the formula bounds the error. It does not.
Fix: either (a) relabel: tau_E is a stated tolerance of first order, with the four conditions listed, and change no number; or (b) divide by `min_m beta_m`, which changes tau_E and so is a change to a criterion and goes to the lead. (a) is the cheaper fix. Pick one before the freeze; the sheet and the stake must name the same one.

### 2. The numbers block still holds draft 3's figures (blocks the freeze; text only)

Where: stake line 1372, the numbers block.
What: `620,089`, `92,832,448`, `9.52e13` and `100,525,291` sit beside the new `479,881`, `93,201,088`, `100,088,155`, `8.8509e13`, `117,145,873`, each labelled "derived: section 10's count" and no longer matching it. A frozen block that contradicts its own section 10 cannot be read as the registered figure.
Fix: delete the draft-3 values. State the guard's source total (8.850935e13, or restate from the cell sum, 117,147,025).

### 3. The sheet cites "eR of 5.5" (does not block the freeze; fix before the blind author reads it)

Where: sheet section 8, "per-key bounds `eR` of 5.5".
What: there is no 5.5; `e_R` is defined in 5.3.
Fix: write 5.3.

### 4. Jacobi sweep-count convention and non-convergence (does not block)

Where: sheet section 10.1.
What: the printed sweep count does not say whether the final no-rotation sweep counts, and the text is silent on 30 sweeps without convergence.
Fix: say "the count includes the final sweep that rotates nothing" (or excludes it; my emulation counts it, 11 on Gaussian tables) and say what a table that reaches 30 does (refuse with a named cause).

### 5. Disk paragraph omits two items and contradicts itself on G17 (does not block)

Where: stake section 10, memory and disk paragraph.
What: G17 is said both to "turn the states as it reads them" and to keep them "in f64"; the f64 copy is 3 x 1.61 GB = 4.83e9. The `--keys` matrices for G15 and G17 (8,029 x 294,912 B, 2.4 GB a copy) are not listed. Output lines come to about 4.05e9 against "at most 4.0e9". **Measured (arithmetic):** with the f64 copy, both key sets and 4.0e9 of output, the peak is 24.04e9 and 31.4e9 stays free, 1.4e9 over the 30 GB floor.
Fix: list the two items, resolve the G17 sentence, and restate the output bound as 4.1e9.

### 6. Section 12 items 7 and 9 quote floors from draft 3's ladder (does not block)

Where: stake section 12, items 7 and 9 (measured floors "1/4" and "4").
What: those floors were measured on {16, 4, 1}. On {16, 1} a floor of 1/4 reads 1 and a floor of 4 reads 16. Left unlabelled, they read as this ladder's values.
Fix: mark them "measured on draft 3's three-rung ladder; on this one they read 1 and 16."

### 7. The Kabsch claim states no convergence condition (does not block)

Where: stake section 7, line about 660 ("R is Kabsch's U diag(1,...,-1) V^T"); sheet 5.4.
What: true when the ratio of the two smallest singular values is about 1.3 or more. On 80 synthetic keys the ratio was 3.5 and all converged. At the real keys the ratio is not known; if it is below 1.3 the key is still a rotation, but not Kabsch's.
Fix: add the condition, and print the Rayleigh gap after the 100th step so a failure is visible.

### 8. Cost rows are counted by a convention the text does not state in full (does not block)

Where: stake section 10, cost definitions and the part table.
What: the table decomposition costs 3.33e7 (one sweep) where the route takes 6 to 15; the unfused update is 4 operations an entry, not 3; skew is 3 D^2 and H is 2 D^2 against D^2 in the rows; the fit terms are inside row figures. Combined effect on the total: about 0.2 % plus 4.4e10 for the decomposition; the margin goes from 11.49 % to 11.45 %. The cap holds, and no figure the rules read changes.
Fix: one line stating the convention and the sweep budget, and a term-by-term row for RETURN's fits, CHAIN's chains and `Y_t`.

## What is missing

- A term-by-term cost table for the fits, chains and statistics (hole 8).
- The tau_E status line and, if option (b) is taken, the lead's decision (hole 1).
- The Kabsch gap condition and the printed Rayleigh gap (hole 7).
- A sweep-count convention and a non-convergence cause (hole 4).
- A cleaned numbers block (hole 2).

## Verdict

**Fix first.** The registration, the rules, the answer words, the cost (8.8509e13 against 1.0e14, margin 11.5 %, guard reproduces within 6e-6), memory, disk (floor holds), the ladder cut ({16, 1} stated the same way in every live place; BLIND and K5 keep their meaning) and the sheet's Jacobi route all hold. Nothing I found changes any rule's answer word. Two holes block the freeze because the stake would be frozen with a wrong claim in it: tau_E called a bound (hole 1) and a numbers block that contradicts section 10 (hole 2). Both are edits to text, and the cheaper fix to hole 1 changes no number. Six holes do not block. Count: **8 holes, 2 block the freeze**. After holes 1 and 2 are mended, the freeze commit follows.
