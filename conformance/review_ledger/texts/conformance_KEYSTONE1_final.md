<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
=== 2026-12-07T03:03:53.674Z
[SendMessage to team-lead] KEYSTONE-1 review verdict: freeze after these fixes (seven must-fix, six smaller; none needs a run).
Full report: /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/keystone_review/KEYSTONE1_REVIEW.md (checks in checks.py / checks.out beside it). No run output was opened.

Passes: K's points 1, 2, 4 are what CS3, F4, T1, T2 give; the screw moves 0 of 3 classes (draft right, brief wrong); breaking is zero on the exact object; K-OBS enumerated (28 subgroups, 4 rho-invariant of orders 1/3/9/27, 9 order-9 subgroups miss the diagonal, none invariant); every measured and record number matches its source as printed (arXiv:2510.01312v2, NuFit-6.0, PDG 2024 opened).

Must fix:
A1. "With F_d exact every mixing angle is zero in every sector" is false for a Majorana mass and contradicts STAKE_PASS3 ("any F-invariant Majorana matrix pairs l with -l"). Restrict to Dirac masses; add the two lepton cases.
A2. "Family" in K is not THREE-FAMILIES-1's: C-FAMILY unmet, F_d fails F0' on the bare walk (the even sign flips send delta to (2,2,1) etc.), and the heavy/light split is the fine shift broken by the read's place, which the frozen out-of-scope sentence reaches. Soften the title and say so.
A3. State convention vs physical: which class is a label; "one of three" comes from the read's shape (C2, C3), not the walk (a point read gives 1 of 27); "one read only" is an unlisted assumption.
A4. The bar: a generic breaking moves the heavy eigenvalue at first order (-0.069 at eps 0.1), not eps^2; 0.0129 is the record's miss, not a precision; any bar from 3.47e-3 to 0.0298 gives the same verdicts and the measurement's own 1.7e-3 would make leptons Q-LARGE. Make Q and M descriptions, delete "would end K".
A5. Point 3 (one rate for every word) is read by no branch; on a class the occupancy is 3f, so rates differ by up to 1.33 at L = 6.
A6. The neutrino tension is wider than candidate E: 0.601 gives the join's state 104.6 GeV, outside JOIN-INPUTS-1's 172.4 to 243.8. Dependents named in the report; FIRST-HEAT-2's headline survives both sides.
A7. The fair count should not move here (K gives 27 = 9 + 18 with the factor three chosen; the same rule would lift the smooth GUT). The score is the research lead's to rule.

Smaller: branch-table gaps (GA3 gate, AS2's other F's, F3 on paper via K' shift), B5/B6 inconsistency and two missing breaking candidates, prior-art additions (Z_3 orbifold 27 to 3 by Wilson lines, Delta(27)/Delta(54), Cabibbo and Wolfenstein 1978, Froggatt-Nielsen, King, Dobrescu-Fox), NuFit version against the record's, the reversal also permuting classes, wording.

=== 2026-12-07T03:04:21.551Z
# KEYSTONE-1 stake draft: adversarial review

**Verdict: freeze after these fixes.** Seven findings must be fixed before the freeze (A1 to A7) and six are smaller (B1 to B6); none needs a run. No output of THREE-FAMILIES-1 or MOVING-READ-1 was opened.

## What passes

- **K's points 1, 2 and 4** are what CS3, F4, T1 and T2 give. The class projector in the copy basis is `(1/3) w^(l(a-b))`: rank one, every entry of size `1/3`, checked for all three classes.
- **(ii) The screw.** `L` moves 0 of 3 classes. The draft is right and the brief was wrong.
- **(iii) Zero breaking on the exact object.** Follows from T2 and the 27 uncoupled sublattices.
- **(iv) K-OBS.** Enumerated: `Z_3^3` has 28 subgroups, and exactly 4 are `rho`-invariant (orders 1, 3, 9, 27). Nine subgroups of order 9 miss the diagonal and none of them is invariant. N-a is realisable on paper.
- **Every measured number** matches its source as printed: arXiv:2510.01312v2 (Eq. 4, Table 2), NuFit-6.0, PDG 2024 CKM review and quark table. Every derived ratio and the record's own numbers reproduce.
- **Expected overall outcome T** is the ruled one.

## A. Must fix

**A1. "With `F_d` exact, every mixing angle is zero in every sector" is false for a Majorana mass.**
- A Majorana matrix obeys `F M F^T = M`, which pairs class `l` with `-l` and is not class-diagonal (checked).
- `STAKE_PASS3.md` says the same: "any `F`-invariant Majorana matrix pairs `l` with `-l`".
- Fix: restrict the sentence to Dirac masses (the quark matrix is a permutation, the identity under one read). Add the two lepton cases (read on the self-paired class; read on a paired class), each counting zero.
- Keep "rank-one `m_D` gives a rank-one light matrix whatever `M` is"; that is correct.

**A2. "Family" in K is not THREE-FAMILIES-1's, and the draft does not say so.**
- C-FAMILY is unmet, and the frozen text calls T "not yet families".
- `F_d` fails F0' on the bare walk: the even sign flips send `delta` to `(2,2,1)`, `(2,1,2)`, `(1,2,2)`, off the diagonal (checked).
- The heavy/light split is the fine shift broken by the read's place. The frozen out-of-scope sentence ("spontaneously broken ... would posit families") reaches that.
- Fix: retitle to "a candidate for the families at leading order", and add those three facts after "A family, in K, is a class of sites". The same sentence answers open question 2.

**A3. Convention against physical is not stated.**
- Which class is heavy is a label; the fine shift relates all three exactly.
- "One of three" comes from the read's shape (C2, C3), not the walk. A point read gives 1 of 27, a read with no place gives all alike, and a drifting plane gives three equal.
- Physical: the spectrum `(Gamma, 0, 0)` given C2 and C3, all words of the heavy family sharing one class, and the relative class of any two placed objects.
- "One read only" is an unlisted assumption; a second read on another class gives a second mass.
- Fix: add these under point 4 and as rows of "What K rests on".

**A4. The bar is not derived as stated, and sits where no verdict can change.**
- A generic breaking moves the heavy eigenvalue at first order: `-0.069` at `eps = 0.1` (checked). Only the overlap deficit is `eps^2`.
- `0.0129` is the record's own miss on the top mass, not a precision.
- Any bar from `3.47e-3` to `0.0298` gives the same verdicts. The measurement's own `1.7e-3` would make the charged leptons Q-LARGE.
- Fix: state the convention (`Gamma` absorbs the heavy-heavy entry), state the window, call lines Q and M descriptions, and delete "would end K".

**A5. Point 3 (one rate for every word) is read by no branch.**
- On one class the plane's occupancy is `3f`, so rates of two words can differ by `1/(1 - 3f)`: `1.33` at `L = 6`, `1.14` at `L = 12`.
- Fix: put that factor in point 3, and say K-RANK-ONE checks points 1, 2 and 4 only. Print the spread over words from G1 and test (b) beside it. This answers open question 7.

**A6. The neutrino tension is real and wider than candidate E.**
- E's side (rank three, coupling `1.179`): FIRST-HEAT-2's E table and E-SHORT, and `ATTEMPT_2.md` E6 (A). That stake calls one Dirac mass its own choice.
- K's side (rank one, `0.601`): top and bottom from tau, and MASSES1's seesaw row.
- Not in the draft: `0.601` gives the join's state `104.6` GeV, outside JOIN-INPUTS-1's band `172.4` to `243.8`. The fair-count row "lightest derived from the horizon" rests on the `1.179` side.
- FIRST-HEAT-2's headline (the heaviest state makes the excess) survives on both sides.
- Fix: replace the tension bullet with these points and add the `104.6` GeV line to the costs. FIRST-HEAT-2 needs one line by its own amendment (open question 6).

**A7. The fair count should not move in this stake.**
- K gives 27 states, 9 read and 18 not, and the factor three is chosen by tripling.
- By the same "candidate" rule the smooth GUT would gain one half for democracy or a `Z_3` orbifold.
- Fix: "K-RANK-ONE does not change the score", with the research lead to rule; add "the factor three is chosen" and "one read" to the costs.

## B. Smaller, same pass

- **B1. Branch table.**
  - Add "GA3 red for any reason other than the `U(3k)` control" to NOT READ.
  - Add a fallback if `j = 0` is not printed for the control.
  - K-MAP-FAILS should cover F0', F1, F2 and F5 as well as F3.
  - F3 on walk plus read holds on paper (`K'` shifts by `(1,1,1)` cells, a phase of `2 pi`), so K need not wait for AS2 (open question 9).
- **B2. Breaking table.**
  - The B6 row and statement 1 disagree about B5; make B5 "B6 at loop level".
  - Promote the no-mixing statement to its own numbered theorem: no read with a place, on any set, gives quark mixing; only a hop that changes the class does.
  - Add B8 (a second read) and B9 (channel (b), the only place a word dependence enters).
  - Note that B5's `3.06e-3` was written after pattern (b) was seen.
- **B3. Prior art to add** (from memory; open each before its `PRIOR_ART.md` row):
  - the `Z_3` orbifold's 27 fixed points cut to three by Wilson lines (Ibanez, Kim, Nilles, Quevedo 1987), a candidate N-d that K-OBS does not cover;
  - `Delta(27)` and `Delta(54)` from three equivalent places (Kobayashi et al. 2007), so "no flavour symmetry is imposed" should read "the flavour symmetry is the lattice's own";
  - Cabibbo and Wolfenstein (1978) for the `(1,1,1)/sqrt 3` row;
  - Froggatt and Nielsen; King (1998); Balakrishna; Dobrescu and Fox; Arkani-Hamed and Schmaltz.
- **B4.** The draft uses NuFit-6.0; NU-GAPS-1 uses `7.537e-5`, `2.511e-3` and quotes 6.1. Say which and why.
- **B5.** The reversal `k -> -k` takes `l` to `-l`; add it to B2's count if it is exact.
- **B6.** The "at `M_Z`" header covers the neutrino rows. `m_b` is `+- 0.007` at PDG's 90 % against `+- 0.004` in MASSES1.

## The brief's eight points

1. Points 1, 2 and 4 follow from the frozen theorems. K as a whole also needs the tripled lattice, R-ONE, one read and the box. Rank one is the read's shape; which class is heavy is a convention (A3).
2. (i) holds for Dirac masses only (A1). (ii), (iii), (iv) pass. (v) passes with A1's two cases. (vi) is real and wider than stated (A6).
3. The table reads only frozen quantities and exactly one branch fires. "A check of premises, not a hit" is the honest status. Nothing here is a prediction against measurement; the predictions are the owed counts and the successor stakes.
4. All numbers are correct. The bar was chosen after the fact (A4). "Zero as hits" is applied consistently.
5. The seven candidates are blind and none is preferred, with B2's gaps.
6. Credits are accurate; additions in B3.
7. Not fair as drafted (A7).
8. Reads stronger than it is: the title, "family", the bar, the score. Reads weaker than it should: the no-mixing theorem.

Files are in /tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/open2/keystone_review:
- KEYSTONE1_REVIEW.md
- checks.py
- checks.out
- pdg/

