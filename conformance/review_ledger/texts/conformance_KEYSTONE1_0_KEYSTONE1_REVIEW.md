<!-- Banked 2026-12-09 by the review ledger (area UNIFY_PAPERS). Provenance: session transcript of the reviewer agent (the review was not committed). Text unchanged below this line. -->
<!-- 2026-12-07T03:03:41.320Z $D/KEYSTONE1_REVIEW.md -->
# KEYSTONE-1 stake draft: adversarial review (single pass)

Reviewer: fresh agent, 2026-12-06. Read: the draft; on `origin/main` the two frozen stakes, amendment 1,
`STAKE_PASS3.md`, both rulings files, `STEELMAN.md`, `CLAUDE.md` step 12, `NU_GAPS1_STAKE.md`,
`NU_DERIVE1_RESULTS.md`, `nu_derive1/ATTEMPT_2.md` (E6), `FIRST_HEAT2_RESULTS.md`, `FIRST_HEAT2_STAKE.md`
(candidate E), `MASSES1_RESULTS.md`. Not opened: anything under `conformance/unify/three_families1/`,
`conformance/omega/moving_read1/`, or the worktrees wt-fam and wt-mread.
Checks: `open2/keystone_review/checks.py` and `checks.out` (seconds, single-threaded, no campaign point).
Sources opened: arXiv:2510.01312v2 (Eq. 4, Table 2), arXiv:2410.05380 (Table 1, the `|U|` ranges), PDG 2024 CKM
review and quark summary table (PDF text in `open2/keystone_review/pdg/`).

## Verdict

**Freeze after these fixes.** The core reading is sound: K's points 1, 2 and 4 are what CS3, F4, T1 and T2 give,
the branch table reads only frozen quantities, and every measured number is quoted correctly. Seven findings must
be fixed before the freeze (A1 to A7); six more are smaller (B1 to B6). None needs a run.

## What passes

- **T1, T2, CS3, F4 give K's points 1, 2 and 4.** The class projector in the copy basis is `(1/3) w^(l(a-b))`,
  rank one, eigenvalues `(1, 0, 0)`, every entry of size `1/3` (checked for `l = 0, 1, 2`). T2's arithmetic holds:
  `2S = 0, 3, 6, 12, 15` plus multiples of 18.
- **Finding (ii), the screw.** `L` is the axis cycle times one frame back. The cycle fixes `x1 + x2 + x3`; a frame
  of `U(3k)` keeps each of the 27 sublattices. So `L` moves 0 of 3 classes. The draft is right and the brief was
  wrong. (One addition, B5.)
- **Finding (iii), zero breaking on the exact object.** Follows from T2 and from the 27 uncoupled sublattices.
- **Finding (iv), K-OBS.** Enumerated: `Z_3^3` has 28 subgroups (1, 13, 13, 1). Exactly 4 are invariant under
  `rho`, of orders 1, 3, 9, 27. Of the 13 of order 9, 9 miss the diagonal and none of those 9 is invariant. The
  one invariant subgroup of order 9 is `{n1 + n2 + n3 = 0}` and contains the diagonal. `rho` has 3 fixed points
  and 8 triples. N-a is realisable on paper: a hop transverse to the diagonal keeps the class and breaks the
  transverse translations, and the sum over the three such hops is `rho`-invariant.
- **Every measured number** in lines Q, M and N, the nine Yukawa couplings at each scale, the NuFit values, the
  five CKM values with their equation numbers, and the PDG masses: all match their sources as printed. Every
  derived ratio, square, exponent and sum in the draft reproduces.
- **Record numbers**: `174.79`, `4.867`, `0.667` and its band, `0.601`, `205.1`, the three heavy masses, `1.17859`,
  `0.5673`, `X_F`, `26.03`: all as on `origin/main`.
- **The expected overall outcome T** is the ruled one (THREE-FAMILIES-1 rulings, point 13).

## A. Must fix before the freeze

**A1. "With `F_d` exact, every mixing angle is zero, in every sector" is false for a Majorana mass, and
contradicts the frozen stake.** A Dirac bilinear that respects `F_d` commutes with it and is diagonal in the
classes. A Majorana bilinear must satisfy `F M F^T = M`, which pairs class `l` with `-l` (checked: the invariant
matrix has entries at `(0,0)`, `(1,2)`, `(2,1)` and is not diagonal; a class-diagonal Majorana matrix fails by
`1.73`). STAKE_PASS3 says exactly this: "any `F`-invariant Majorana matrix pairs `l` with `-l`", "Mixing occurs
only within the `l = +-1` pair". Two consequences the draft lacks:
- a position-local Majorana term is not `F_d`-covariant at all (T1 is a statement about channels and Dirac
  bilinears);
- the Majorana pairing singles out one class (the self-paired one), so the read's class relative to it is a
  physical two-way choice, not a label (see A3).

*Fix.* In line M replace the bold sentence by: "With `F_d` exact, every Dirac mass matrix is diagonal in the
classes, so the quark mixing matrix is a permutation, and the identity when up and down share one read. For a
Majorana mass the frozen circulant statement holds instead: `l` pairs with `-l`, the pair is degenerate, and
mixing is confined to it." Change "in every sector, at every order" wherever it recurs (line M, the disclosure
list, open question 4). In line N add the two cases: read on the self-paired class (the tau's partner unmixed,
the other two a degenerate maximally mixed pair) and read on a paired class (the tau's partner inside the
degenerate pair). Both are known-before-writing and count zero. Keep "with `m_D` of rank one the light matrix is
rank one whatever `M` is": that is correct.

**A2. "Family" in K is not THREE-FAMILIES-1's family, and the draft does not say so.**
- The frozen text calls outcome T "not yet families" and "no family structure"; C-FAMILY is unmet and
  MOVING-READ-1 says it does not meet it.
- On the bare walk `F_d` fails F0': the even sign flips are exact symmetries (STAKE_PASS3, "What F0' asks") and
  they send `delta = (1,1,1)` to `(2,2,1)`, `(2,1,2)`, `(1,2,2)`, none on the diagonal (checked). They also do not
  respect the classes (225 of the sampled same-class pairs are split). The read removes the flips from the
  symmetry group, so AS2's F0' can hold on walk plus read, but only because the read has broken them.
- The heavy and light classes are related by the fine shift, an exact symmetry of the walk that the read's place
  breaks. STAKE_PASS3 states that C alone gives R-EQUAL for that reason. The out-of-scope sentence ("approximate,
  node-level or spontaneously broken ... would posit families, not derive them") does reach K: the hierarchy is
  that breaking.

*Fix.* (a) Title: "... read together, give one read class and two unread: a candidate for the families at leading
order". (b) After "A family, in K, is a class of sites" add: "This is K's use of the word. Under
THREE-FAMILIES-1's definition these are not families: C-FAMILY is not met, `F_d` fails F0' on the bare walk
against the even sign flips, and the split between heavy and light is the fine shift broken by the read's place,
which that stake puts out of scope as positing families." (c) Answer open question 2 with the same sentence.

**A3. What is convention and what is physical is not stated; rank one is a property of the read's shape, not of
the walk.** Point 4 says no number chooses the class. The draft should finish the thought:
- *Convention:* which class is heavy. The fine shift relates all three, exactly.
- *From the read's shape (C2, C3), not from the walk:* that it is one of three. A point read gives 1 of 27
  (variant A1'); the record's read with no place gives all 27 alike; a plane across another axis gives 9 of 27 and
  breaks colour; a drifting plane gives three equal (G4's plant). The count "one heavy, two light" is C2 and C3
  on the tripled lattice.
- *Physical:* the spectrum `(Gamma, 0, 0)` given C2 and C3; that every word of the heavy family shares one class
  (one read); and the relative class of any two objects with a place (two reads; a read and the Majorana
  self-paired class).
- *Also assumed and not listed:* one read only. A1 does not exclude a second read on another class, which would
  give a second mass with no mixing.

*Fix.* Add those four bullets under point 4, add "one read" and "C2 and C3 set the count 1 of 3" as rows of
"What K rests on".

**A4. The bar is not derived as stated, and it is placed where no verdict can change.**
- "A breaking of relative size `eps` moves the heavy eigenvalue and its direction by `eps^2`" is false in
  general. For a generic Hermitian breaking the heavy eigenvalue moves at first order (checked: `-0.069` at
  `eps = 0.1`, `-0.0069` at `0.01`); only the overlap deficit is second order (`1.4e-4`, `1.3e-6`). The `eps^2`
  statement holds only if the heavy-heavy entry of the breaking is absorbed into `Gamma`.
- `0.0129` is the record's own miss on the top mass, not a precision. A larger miss would give a looser bar.
- Any bar from `3.47e-3` to `0.0298` gives the same four verdicts. The measurement's own precision,
  `0.29/172.57 = 1.7e-3`, would make the charged leptons Q-LARGE.
- All values were known, so Q-LARGE and M-MISALIGNED could never fire, yet the draft says they "would end K".

*Fix.* State the convention ("`Gamma` is defined to include the breaking's heavy-heavy entry; then the heavy
eigenvalue moves by `eps^2` and its direction by the angle `eps`, an overlap deficit of `eps^2`"). Add: "The bar
was chosen after the values were seen. Every bar from `3.47e-3` to `0.0298` gives the same verdicts; at
`1.7e-3` the charged leptons would be Q-LARGE. Lines Q and M are descriptions, not tests." Delete "A charged
sector at Q-LARGE, or M-MISALIGNED, would end K. Neither holds."

**A5. K's point 3 (one rate for every word) is read by no branch, and at the smallest decisive point it does not
hold to better than a factor `1.33`.** For a state on one class the plane's occupancy is `3f`, so T3' reads
`(1 - e^-h) 3f (1 - 3f cos^2 theta)`. At `L = 6`, `3f = 1/4`: rates of two words can differ by `1/(1 - 3f) = 1.33`.
The split and the rate are both set by the box (T5), so `y_t = y_b = y_tau` holds exactly only where the rate
itself goes to zero.

*Fix.* Point 3: "... share one class, and one rate up to a relative `3f cos^2 theta`: at most `1.33` at `L = 6`
and `1.14` at `L = 12`". Add to the branch text: "K-RANK-ONE checks points 1, 2 and 4. Point 3 is read from
MOVING-READ-1's G1 and test (b), item 1, and is printed beside it as the spread of the rate over words; no branch
of K depends on it." This answers open question 7.

**A6. The tension on the neutrino side is wider than candidate E, and its dependents should be named.** It is a
real contradiction if both are called the read's Dirac matrix.
- *E's side (rank three, coupling `1.179`):* `FIRST_HEAT2_STAKE.md`'s E table and arm E1's E-SHORT;
  `ATTEMPT_2.md` E6 (A). The stake itself calls one Dirac mass "this stake's choice ... nothing on the record
  requires it".
- *K's side (rank one, coupling `0.601`):* top and bottom from tau; `MASSES1_RESULTS.md`'s seesaw row.
- *Not named in the draft:* K's point 3 also contradicts the join's own state. `0.601` gives a Dirac mass of
  `104.6` GeV, outside JOIN-INPUTS-1's band `172.4` to `243.8` GeV (`205.1/174 = 1.179`). That is MASSES1's
  recorded factor `3.4`, and under K it becomes K's own. The fair-count row "lightest derived from the horizon"
  rests on the `1.179` side.
- *What survives on both sides:* FIRST-HEAT-2's conclusion that the heaviest state makes the excess. Under K the
  other two heavy states have no Dirac coupling at all.
- With a rank-one Dirac matrix a type-I seesaw gives one massive light state whatever `M` is, so NU-GAPS-1's
  three masses cannot come from the read's Dirac matrix by that route.

*Fix.* Replace the third bullet of "What that says, plainly" with those five points, and add to the costs: "K's
one rate gives the join's state `104.6` GeV against the band `172.4` to `243.8`". Open question 6: FIRST-HEAT-2
needs one line ("E is defined by a choice K does not share; E1's conclusion holds under K"), by its own
amendment, not here.

**A7. The fair count should not move in this stake.** K does not give the count of three. It gives 27 states, 9
read and 18 not, and the 3 comes from choosing to triple (a lattice `n` times finer gives a diagonal `Z_n`). By
the table's rule a candidate scores one half, but the same rule then gives the smooth GUT one half for democracy
(one imposed symmetry, no ninefold) or for a `Z_3` orbifold. The score is a root-document number and the research
lead's to rule.

*Fix.* Replace the score sentence by: "K-RANK-ONE does not change the score. The row stays open until the
ninefold is removed and the factor three is not put in. If the research lead rules it a candidate (one half), the
smooth GUT's row moves by the same rule." Keep the cost list and add "the factor three is chosen" and "one read".

## B. Smaller, fix in the same pass

**B1. Branch table gaps.**
- NOT READ lists GC1, GC2 and G0 to G5. By ruling 6 of THREE-FAMILIES-1 the `U(3k)` control is part of the GA3
  gate. Add: "or GA3 is red for any reason other than the `U(3k)` control" to NOT READ, so a broken finder does
  not fire K-NO-COPIES.
- "with start shift `j = 0`" may not be printed for a gate control. Add: "if `j` is not printed for the control,
  F4 is read from AS2; if neither exists, NOT READ".
- K-MAP-FAILS covers only F3. With AS2 printed and F0', F1, F2 or F5 failing, K-RANK-ONE would fire. Change to
  "AS2 is printed and any of F0', F1, F2, F3, F5 fails. Named".
- Open question 9: F3 on walk plus read holds on paper, since `K'` is `K` times a shift by `(1,1,1)` cells and
  `3 x 2 pi/3 = 2 pi`; G2 gates `K'`. Say so; K need not wait for AS2.
- CS1 is not a premise of K. Keep it in the reads but drop it from K-NO-ROW's example, or say it is context.

**B2. The breaking table.**
- The B6 row says "the only candidate here that gives mixing"; statement 1 says "(B5, B6)". B5 needs B6 inside
  its loop. Make B5 "B6 at loop level" and keep one sentence.
- State the theorem that bounds every candidate: quark mixing needs a hop that changes `x1 + x2 + x3` by a
  non-multiple of three half-cells. No read with a place, on any set, through any channel diagonal in position,
  gives it (T1), and neither does a wall or a gauge vertex diagonal in position. This is K's sharpest new
  statement; it is currently inside line M.
- Missing candidates: **B8, a second read** on another class (a second mass, no mixing); **B9, channel (b)** or
  any spin-dependent read, the only place a dependence on the word enters (T3'), which the sector spread of 16
  needs.
- B5's `3.06e-3` was written after pattern (b) was seen. Say so in the row.

**B3. Prior art, additions (convergent; credit and carry on).**
- Three families from a `Z_3` orbifold with 27 fixed points, cut to three by Wilson lines: Dixon, Harvey, Vafa
  and Witten (1985); Ibanez, Kim, Nilles and Quevedo, Phys. Lett. B 191, 282 (1987). The same `27 -> 3` problem
  as the ninefold; their remedy is a candidate N-d that K-OBS does not cover (K-OBS covers plain subgroup
  identifications only; say so).
- Flavour symmetry from the geometry of three equivalent places: Kobayashi, Nilles, Ploger, Raby and Ratz, Nucl.
  Phys. B 768, 135 (2007). `F_d` and the fine shift are the clock and shift matrices; with the reversal they
  generate the `Delta(27)` and `Delta(54)` of that literature (Branco, Gerard and Grimus 1984; de Medeiros
  Varzielas, King and Ross 2007). So "no flavour symmetry is imposed" should read "the flavour symmetry is the
  lattice's own".
- The row `(1,1,1)/sqrt 3`: Cabibbo (1978) and Wolfenstein (1978), then Harrison, Perkins and Scott (trimaximal);
  earlier than Fritzsch and Xing.
- Hierarchy as powers of one small breaking (line Q's exponents): Froggatt and Nielsen, Nucl. Phys. B 147, 277
  (1979).
- Rank-one Dirac matrix, one light neutrino: single right-handed neutrino dominance, King (1998).
- Radiative line: Balakrishna (1988); Dobrescu and Fox (2008), tree-level mass for the top only.
- Mass set by where a fermion sits: Arkani-Hamed and Schmaltz (2000).
All from memory; each to be opened before its row goes into `PRIOR_ART.md`.

**B4. Neutrino inputs differ from the record's.** The draft uses NuFit-6.0 (`7.49e-5`, `2.513e-3`); NU-GAPS-1 uses
`7.537e-5` and `2.511e-3` and quotes NuFit 6.1. The ratios move in the fourth digit (`0.1782` against `0.1787`).
Say which is used and why, or use the record's.

**B5. B2's "the map that does permute the classes is the shift".** The reversal `k -> -k` takes `l` to `-l`
(STAKE_PASS3). If it is an exact symmetry it permutes two classes about the origin. Add it to B2's count.

**B6. Wording.** The table header "`(m_2/m_3)^2` at `M_Z`" covers the neutrino rows, which are not at `M_Z`.
`m_b(m_b) = 4.183 +- 0.007` is PDG's 90 % interval; `MASSES1_RESULTS.md` carries `+- 0.004`. Note the
difference.

## Answers to the brief's eight points

1. K's points 1, 2 and 4 follow from CS3, F4, T1, T2. K as a whole needs more than A1 and C1 to C4: the tripled
   lattice, R-ONE, one read, and (for point 3) the box. Rank one is the read's shape on the tripled walk; which
   class is a convention; A3 says what is physical.
2. (i) true for Dirac masses, false for Majorana (A1). (ii) pass, with B5. (iii) pass. (iv) pass, scope note in
   B3. (v) pass, with A1's two cases. (vi) real, and wider than stated (A6).
3. Reads only frozen quantities; exactly one fires; no frozen row relabelled in the table, but the word "family"
   is (A2). "A check of premises, not a hit" is the honest status. Nothing in this stake is a prediction against
   measurement; the predictions are the owed counts (K-OBS: 4; `L`: 0 of 3) and the successor stakes.
4. All numbers correct. The bar is chosen after the fact and its derivation is wrong as worded (A4). "Zero as
   hits" is applied consistently.
5. Blind and none preferred, with the gaps in B2.
6. Credits accurate. "No flavour symmetry is imposed" overstates; additions in B3.
7. Not fair as drafted (A7). The cost list is fair and needs three lines more.
8. Stronger than it is: the title, "family", the bar, the score. Weaker than it should be: the no-mixing theorem
   for every read with a place (B2) deserves its own numbered statement.