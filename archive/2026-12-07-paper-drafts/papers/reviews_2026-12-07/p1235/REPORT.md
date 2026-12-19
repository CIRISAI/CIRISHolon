# Blind round 4: papers 1, 2, 3, 5, checked against their blind-3 reports

I read the current and pre-blind3 sources of each paper, the blind-3 reports, and nothing else from the programme. Checks are in this folder:
- `p1.py` and `p1b.py`: paper 1 supremum search and the CJWW identity
- `p2.py`: paper 2 census at L = 12, 20, 24, 36
- `p3.py`: paper 3 held census at L = 32 and the three continuum examples

I also ran web searches on the references.

---

## Paper 1: offset_walk.tex. Verdict: MINOR REVISION (one MUST-FIX)

The credit to [14] (CJWW) has been rebuilt as the report asked. Proposition `p:cjww` (factorisation) and Proposition `p:cyl` (three cylinders, sup = sqrt(3/2)) are new and correct. One new statement is false: the conjecture added in Section 4, which the paper attributes to a referee.

### Earlier findings

| # | Finding | Status | Current text / note |
|---|---|---|---|
| E1 | "Second walk", "inherits" | Resolved | Title, abstract and Prop. `p:cjww`: "the two are the same walk in two conventions". I verified the identity H U(-p3,-p2,-p1) H = W_CJWW numerically (max error 9e-16). |
| E2 | One-pass end is in CJWW; restrict "not determined" | Resolved | "So the comparison of the two ends of our family is theirs". Prop. `p:cyl` proves the cylinder bound. Conclusion: "Open: sup for 0<|d|<1/2 ... and for |d|>1/2". |
| E3 | Cite the journal version; re-check the equation numbers | Partly | The AHP version is cited, still "equation numbers as in arXiv v1", and no DOI is given. My search could not confirm "27, 2843-2870". Add DOI 10.1007/s00023-025-01598-4 and check the numbers against the journal. |
| T1 | Momentum range: "up to sign" | Resolved | "U_d(k+2piN e2)=U_d(k) for all k exactly when 2dN in Z" (checked). |
| T2 | CJWW's "maximum at conical points" is imprecise | Resolved | Section 3, opening paragraph. |
| G1 | M is PSD; the |kappa| = 1 case | Resolved | "eigenvalues 1±kappa and 1 (so M is positive semidefinite)"; the excluded direction is stated. |
| G2 | Prop. 3 in words (sheared cone) | Resolved | "a sheared Weyl cone with speeds sqrt(1±kappa)..." |
| G3 | Closed form over m2, and pose the sup question | Resolved, but see N1-1 | The b even/odd/irrational closed form is correct. The conjecture it led to is false. |
| G4 | "One top speed in every direction" is undefined | Resolved | Phrase removed. The bound is defined in the Introduction. |
| G5 | Eq. (4) needs a direction with all n_j != 0 | Resolved | "fix a direction n ... with every n_j != 0 and d n1n2n3 > 0 ... (how small depends on n and d)". |
| G6 | Define W_s; credit the standard bound | Resolved | Proof rewritten (checked line by line). "compare [CJWW], Lemma 4.1". |
| G7 | Repository public?; Lean scope | Resolved | Appendix A: "The repository is public". Lean scope stated. |
| G8 | Equation numbers of other references | Not addressed (the referee did not check them) | No change. |
| PW1 | CJWW credit | Resolved | See E1, E2. |
| PW2 | Read Dellar-Lapitski-Palpacelli-Succi | Not resolved | "Not read ... reading it is owed before this note is submitted". |
| PW3 | D'Ariano-Perinotti 2014 | Resolved | [DP0], eq. 29. |
| PW4 | Define "isotropic" against D'Ariano et al. usage | Resolved, with a caveat | Defining sentence added, but [DEP] and [BDP2] are listed as "not opened" while a claim is attributed to them. |
| PW5 | Suzuki and Lorin-Bandrauk | Resolved | Suzuki 1990 and Yoshida 1990 cited. FLB cited by equation. |
| PW6 | Re-check [6] (MB2) and the authors of [5] (Ch) | Resolved | PRD 112, 074513 (2025) confirmed. arXiv:1103.2704 has Chandrashekar as sole author, confirmed. |
| AB1 | "Inherits" / "different walk" in the abstract | Resolved | |
| AB2 | Lorentz-invariance opening vs "no claim about any physical system" | Not resolved | First sentence of the abstract is unchanged. |
| R1 | Move "Momentum range" after Prop. 1 | Resolved | |
| R2 | Section 6 to an appendix | Resolved | Appendix A |
| R3 | Plain words for the bound, and group velocity vs light cone | Resolved | Introduction, first paragraph |
| R4 | Diagram of the five moves | Not resolved | Replaced by a prose paragraph, which is acceptable. |

**Count (25 rows): 20 resolved, 1 partly (E3), 3 not (PW2, AB2, R4), 1 not applicable (G8).**

### New findings

**N1-1. MUST-FIX. The conjecture is false.** Location: Section 4, after Prop. `p:cone`, the sentence "Conjecture (a referee's): for 0<|d|<1/2 the lower bound above is the supremum". Also the Conclusion: "Open: ... (conjectured, after a referee, to be the value of Proposition `p:cone`)".

A Nelder-Mead multistart search (400 to 600 starts, |k2| <= 20 pi) found interior maxima above the bound. Each was refined and checked in 40-digit mpmath from the proved formula of Prop. `p:trace`:

| d | 2d = a/b | Bound 1 + cos(pi/2b) | Found sup|v|^2 | At |
|---|---|---|---|---|
| 0.3 | 3/5 | 1.951057 | **1.954704** | k/pi ≈ (-0.8506, -20.9725, 1.1494), F = -0.595 |
| 0.4 | 4/5 | 1.951057 | **1.964957** | k/pi ≈ (0.212, -18.046, -0.212), F = 0.238 |

At both points sin omega is far from 0, so these are smooth points of the band and not artefacts of the doubler limit. At d = 0.05, 0.1, 1/6, 0.15, 0.2, 0.25, 0.35 and 0.45 the found maxima equal the bound. The bound is therefore sharp for small |d| and fails as d approaches 1/2. This is consistent with the d = 1/2 end, where the maximum, sqrt(3/2), sits at an interior diagonal point.

*Fix:* delete the conjecture. Either state it with the restriction the numerics support (and find where it breaks), or report the counterexample and leave sup|v| open for 0 < |d| < 1/2.

**N1-2. SHOULD-FIX. Unreproduced referee evidence.** Location: Section 4, "The evidence is the referee's: a random-start maximisation gives ... (computed, 300 starts per d, not a proof)". A paper should not rest a claim on numbers it has not reproduced, and N1-1 shows why. Recompute, or drop the claim. Any credit to a referee belongs in an acknowledgement.

**N1-3. NOTE. The light-cone sentence is too broad.** Location: Section 4, after Prop. `p:comp`: "one frame moves at most one cell in each direction". This holds only for |d| <= 1/2. For |d| > 1/2, direction 2 moves 2|d|.

**N1-4. NOTE. "Conjugating" is the wrong word.** Location: proof of Prop. `p:cjww`, "conjugating by e^{i p3 sigma3/2}". The operation is multiplication on both sides by the same factor (a sandwich), not conjugation. The computation itself is correct.

**Checked correct:**
- Prop. `p:cjww`: the entries and the H-relabelling
- Prop. `p:cyl`: the identity (1-F^2) - (d1F)^2 - (d2F)^2 = (Z s3 - T c3)^2, checked by hand, and the summation to sqrt(3/2)
- The rewritten proof of Prop. `p:comp`
- The momentum-range periodicity
- The maximisation over m2 (b even gives 1; b odd gives cos(pi/2b))
- The new "computed reading" differences -0.0029, -0.0031 and -0.0039, which follow from eq. (5) with P̂ = 0.18432 and S = 0.32477

---

## Paper 2: returning_modes.tex. Verdict: MINOR REVISION (close to accept); no MUST-FIX

The paper now proves Conjecture 1 as Theorem `t:axis`, and extends the census to every L. I checked the proof line by line and it is correct:
- N = 2^f is Thm `t:modes`(c).
- Otherwise N has an odd prime factor, so e^{2i theta*} = e^{4 pi i a/N} has order N/gcd(2,N), which is not a power of 2. Then t(theta*) = 0, and s != 0 because the period is not 4.
- Sum of t_j = 2. With no t_j equal to 1 the sum is at most 3/2. With exactly one, the other two are 1/2, which forces s = ±1/2 and period 3 or 6, excluded. With three, the sum is 3. So two t_j equal 1.

I also checked the counts:
- For axis-line modes the count is 12 phi(N), because L is even, so pi - 2 pi a/N lies on the lattice.
- The closed total uses sum over N | L of phi(N) = L; I re-derived it. The formula 8 + 12(L-2) + [4|L](L^3-(L-2)^3-24) + [8|L] 96 gives 8 at L = 2 and 64 at L = 4. Both are correct.
- The L = 24 and L = 20 examples match my run (`p2.py`). L = 36 gives 4, 4, 24, 7352, 24, 72, 48, 72, 144, also as predicted.

### Earlier findings

| # | Finding | Status | Current text |
|---|---|---|---|
| E1 | Conjecture 1 follows from (7) | Resolved | Theorem `t:axis`, with the full census and the retitle "on a periodic lattice". |
| E2 | CJWW (5.15) is the walk | Resolved | "So the two walks are one walk in two conventions". R = -i(sigma1+sigma3)/sqrt2 is a half-turn about (1,0,1)/sqrt2 (checked). |
| E3 | Sentence on [12] (SKKJ) | Resolved | "full revivals with period two were found for four-state walks in [SKKJ]". |
| E4 | A sigma1 A parenthesis | Resolved | "A·1·A = A² = c1 - i s1 sigma1, while A sigma_{2,3} A = sigma_{2,3}" (correct). |
| E5 | "Period list alone is proved" | Resolved | "only the upper bound on its period list is proved". |
| E6 | References (KST, ChS, Paper1) | Resolved | IIS 23, 1-8; PRA 109, 022231; "in preparation". |
| G-bands | Two bands | Resolved | "v is the velocity of the first band and the second has -v". |
| G-box | 2 pi periodicity; four sublattices | Resolved | |
| G-val | Circular definition of nu | Resolved | "any extension ... (val) does not depend on the choice". |
| G-Niven | g in {1,2} | Resolved | |
| G-1c | Existence needs 2^f | L | Resolved |
| G-2c | Contains 1 when 4 | L | Resolved |
| G-Sec6 | Band choice; 16 non-differentiable points | Resolved | |
| G-Sec7 | "Independent reader"; DOI for the scripts | Partly | The exact recount is described in full, but "DOI to be assigned". |
| G-Sec8 | Unread references | Partly | Myerson, Cohn, Newman and others are still "not opened". |
| PW-CJWW | | Resolved | |
| PW-Myerson/Newman | Place Thm `t:modes`(d) in Myerson's table | Partly | "matching it to Myerson's table entry by entry is owed". The Luk-Cheung correction is not mentioned. |
| PW-KRBD, Strang, DP, ANF, Cohn, KKKS, KKPR | | Resolved (cited) | |
| AB | Abstract too dense | Partly | The L = 32 list is moved to the body. The abstract is still one long paragraph. |
| R(i)-(iii) | nu in words; worked instance; purpose of Lemma 2 | Resolved | |
| R-defs | frame, census, axis line, rest mode | Resolved | |
| R-pic | Picture of the L = 8 cube | Not resolved | |
| Float warning for P | | Resolved | Section 6 |

**Count (23 rows): 18 resolved, 4 partly, 1 not (R-pic).**

### New findings

**N2-1. SHOULD-FIX. A referee's computation is cited as verification.** Location: Section 7, "a referee's independent exact count at L=1-6, ..., 60 agrees with Theorems ...". The same applies to the Acknowledgement. A referee's private run is not a citable record. Reproduce it in the archived scripts, which already cover L <= 48, or drop the sentence. Crediting the proof idea in the Acknowledgement is fine.

**N2-2. NOTE. The float warning is imprecise.** Location: Section 6, "a floating-point count of P misses modes of periods 1 and 2 at the eight points". The figures quoted (4 and 5 against 8 and 8) mean 7 of the 16 modes were missed, all among those eight points. Say "misses some of".

**N2-3. NOTE. In-paper references to an earlier version.** Location: after Thm `t:axis`, "This theorem was a conjecture in an earlier version of this note". This history belongs in a cover letter or the Acknowledgement, not in the body.

**Checked correct:**
- The new proof in Thm `t:modes`(c) of the converse, including b + 2^{f-1} odd
- Lemma `l:val`(d)
- Prop. `p:box`
- The rest count 12L - 16
- The projective periods at L = 32
- The Chebyshev recursion D_{N+1} = Y D_N - 16 D_{N-1}
- The search bound phi(N) <= 2 phi(L), which is conservative and valid

---

## Paper 3: beat_thirds.tex. Verdict: MINOR REVISION; no MUST-FIX

All four errors of the earlier report are fixed. My run reproduced the new census claims:
- 108 held points
- per-place counts 12, 20, 20, 12
- 60 points held at two places and 12 at three
- one-place points: 8, 2, 2 at places ≡ 2, 3, 4 and none at ≡ 1
- half-traces ±1/2, 54 each
- no F = 1/3 (closest gap 0.0133)

It also reproduced the three continuum examples:
- k_a is held at place 0.
- k_b is held at place 2, with F - 1/3 = 7e-15.
- k_c is held at place 1, with F - 1/3 = 1e-13.

### Earlier findings

| # | Finding | Status | Current text |
|---|---|---|---|
| E1 | "No single copy" is false | Resolved | "A single copy need not hold a third" (abstract, item 3, Section 5 title). Diagonal and continuum counterexamples are given. |
| E2 | The held set is a curve; place 0 off the lattice; other L | Resolved | "The held set is a curve; (c) counts its lattice points". L = 16, 24, 48, 64 have the same 108; L = 20 has none. |
| E3 | [RJF] volume | Resolved | ApJ 452, 785 (1995), Section 2.3, now "Read". |
| E4 | Left/Right → Top/Bottom | Resolved | |
| G1 | Theorem 1(a), "exactly 24" | Resolved | "Every signed permutation outside these 24 is one of the 24 composed with one odd sign change ... at k=(pi/2)^3 it is -2"; T_d explained (checked). |
| G2 | W_5 at rho k | Resolved | |
| G3 | rho-invariant set | Resolved | |
| G4 | Per place, not per residue | Resolved | "at each single place" |
| G5 | Ideal and curve in an appendix | Partly | Appendix A gives the generators and the curve, with a correct no-real-point argument (checked: C1 >= -1 forces C2 >= 0, but C2 = -1/(1+C0) < 0). The decomposition is "not rerun for this note". |
| G6 | Motivation for "held" | Resolved | "a matrix of SU(2) other than ±1 has axis ±d exactly when it commutes with V ... P_{p+5}(rho k) = P_p(k)" (correct). |
| G7 | Records paragraph; mean 0.337243 | Resolved | The records are in Appendix A, labelled "not checkable". The mean is removed. |
| G8 | The physical reading leaks in | Partly; see N3-1 | The Remark is now its own Section 7. Lean names are explained. Harari and Shupe have moved *up* into the abstract and the Introduction as a result that the construction "stands on". |
| G9 | Thirds are elementary; do not lead with them | Partly | The abstract now says the thirds are "forced by the count of three alike frames alone". The title still leads with "exact thirds". |
| G10 | Companion dependence; equation numbers | Resolved | Lambda = ±1 is argued directly. CJWW eqs. 5.15-5.17 and FGML eq. A1 are given. |
| G11 | Script location | Partly | "folder checks/ of the archive, DOI to be assigned" |
| PW1-6 | Asboth-Obuse, ANF, DP, Shupe, Hairer-Lubich-Wanner, KRBD | Resolved | All cited. Most are "not opened". |
| PW-BT | Clause based only on an abstract | Resolved | BT is now listed as "abstract only", with a one-clause attribution. |
| Lean verbatim | | Resolved | Appendix A |
| R1-R5 | Three-phase sentence; what the walk is; glossary; quaternion rule; file names | Resolved | |

**Count (19 rows; PW1-6 and R1-R5 counted as one row each): 15 resolved, 4 partly (G5, G8, G9, G11), 0 not.**

### New findings

**N3-1. SHOULD-FIX. The reading is presented as a foundation.** Location: the abstract, "The construction stands on four independent results ... three orderings as three colours is Harari's and Shupe's". Also Introduction (4): "Theorem `t:thirds` is their counting in this setting".

Section 7 says "no statement of Sections 2-6 uses the reading". Harari and Shupe are prior work for the reading, not for any proved statement. Listing them among the results the construction stands on contradicts Section 7, and it is the leak G8 asked to remove. Move (4) and its sentence into Section 7.

**N3-2. NOTE. Shupe credited for Harari's notation.** Location: Section 7, the TTV/TVT/VTT notation is credited to Harari and Shupe jointly. The notation is Harari's, and Shupe is "not opened". Credit the notation to Harari only, or read Shupe.

**N3-3. NOTE. Abstract axis labels.** The abstract uses k_1, k_2, k_3, while the body uses 0, 1, 2. This is footnoted in Section 2, which is acceptable.

**Checked correct:**
- Lemma 1's new third identity and its solved form
- Theorem 1(c)
- Prop. `p:values`: Phi(A) = 16 - 4 sqrt2, F_A(5) = (18 + sqrt2)/56, and the B and C values
- The Table 1 totals (108)
- Prop. `p:dial`, including z, the second form -2 eps sum c(1-c), and the denominator (3 + eps) Phi
- The node-curve argument

---

## Paper 5: sixteen.tex. Verdict: MINOR REVISION (close to accept); no MUST-FIX

Every attribution and wording fix asked for has been made. The new mathematical text is correct:
- colour = p - 1 (the OFF frame) for m = 2; anticolour = p for m = 1
- the u(5) parametrisation: the eigenvalue a(3-m) + beta' n - (3a + 2beta')/2 gives gamma = (3a - 2beta')/2, with L = 0
- B - L = 2m/3 - 1 lies in the plane (alpha, beta, gamma) = (2/3, 0, -1), with L = 0
- the non-affine counterexample (it fails affinity at (3,0))
- the identity 2(c+1)(8(c+1)^2 + 5) = 2(c+1)(8c^2 + 16c + 13)
- the sum of Q^2 = 16/3

### Earlier findings

| # | Finding | Status | Current text |
|---|---|---|---|
| E1 | Charge formula attributed to Baez and Huerta | Resolved | "follows from their table ... written explicitly ... by Hamilton and McMaken". The factor of two in hypercharge is noted. |
| E2 | "Colour is the start phase" | Resolved | "colour is the one frame after the read, which is p-1; ... anticolour ... is p" (checked against the gauge action). |
| E3 | Lean coverage | Partly | The body says "Parts of two of them ... reported as proved". The abstract still says "are proved in Lean 4". |
| E4a | Baez and Huerta 2009 → 2010 | Resolved | |
| E4b | [HM] volume | Resolved | Phys. Scr. 98, 085306 (DOI 10.1088/1402-4896/acdaff; journal acceptance confirmed). |
| E4c | Georgi and Glashow's 5* + 10 | Resolved | |
| E4d | Furey quote | Resolved | |
| E5 | Classical anomaly-free groups; number of embeddings | Resolved | GG72, Okubo, GRS cited; 80 and 720 embeddings. |
| E6 | Opening picture; t does not determine the word | Resolved | "frames of that beat already done"; "nu^c and nu share t=1". |
| G-HS | State the Harari-Shupe identity outright | Resolved, but see N5-1 | |
| G-Lemma | Lemma 1 carries no constraint | Resolved | |
| G-SU3 | SU(3) mixes start phases continuously | Resolved | |
| G-canon | The reading is not canonical | Resolved | Appendix, "How the record counts" |
| G-LH | "Left-handed" is a label | Resolved | |
| G-B-L | B-L direction remains free; cite | Resolved | [MRW, FJLV, BaMo] |
| G-dep | Sections 5 and 6 to an appendix | Resolved | Appendix A |
| PW | Missing credits (Mohapatra-Sakita, Pati-Salam, and others) | Resolved as citations; partly as reading | All added. Almost all are "not opened ... reading them is owed before submission". |
| R | Lambda C^5, 3*, Weyl, anomaly, walk description | Resolved | |

**Count (18 rows): 16 resolved, 2 partly (E3, PW), 0 not.**

### New findings

**N5-1. SHOULD-FIX. The b = 0 half of the Harari-Shupe identity is misstated.** Location: Introduction, "The identity": "With ON = T and OFF = V, the four rows ... with b=1 are the Harari-Shupe table ...; the rows with b=0 are the same table for the antiparticles; and the frame count m is Furey's N with Q=N/3".

Under the same map (ON = T, OFF = V), the b = 0 row 000;01 would be VVV = nu, but it is e. The b = 0 rows match the antiparticle table only with the bits complemented (OFF = T̄, ON = V̄):
- 000 = T̄T̄T̄ = e
- one ON = T̄T̄V̄ = ū
- two ON = T̄V̄V̄ = d
- 111 = nu-bar

Likewise Q = N/3 holds only for b = 1; for b = 0 it is Q = N/3 - 1. State the complement for b = 0, and restrict "Q = N/3" to b = 1. The abstract's "our frame count is Furey's operator" needs the same qualifier.

**N5-2. SHOULD-FIX. A referee's computation is cited as verification.** Location: Section 6, "A referee's independent enumeration reproduced Table 1, every sum, and the counts 30, 132, 52 and 4". As in paper 2, this is not a citable check. The counts belong to the appendix records that "were not reproduced for this note". Reproduce them, or drop the sentence.

**N5-3. NOTE. References attributed second-hand.** Location: Section 7, "what is attributed to each is its standard content as a referee and the secondary literature state it". About 30 references are attributed this way. This is honest, but the reading is owed before submission, as the paper itself says.

**N5-4. NOTE. Lean wording in the abstract.** "proved in Lean 4" in the abstract should match the body's "reported as proved in the file at that commit", or the project should be rebuilt.

---

## Summary

| Paper | Verdict | Earlier findings resolved | MUST-FIX |
|---|---|---|---|
| 1 | Minor | 20 of 25 (1 partly, 3 not, 1 not applicable) | N1-1: the referee's conjecture adopted in Section 4 and the Conclusion is false (counterexamples at d = 0.3 and d = 0.4) |
| 2 | Minor (near accept) | 18 of 23 (4 partly, 1 not) | none. The proof of the old Conjecture 1 (Thm `t:axis`) is correct. |
| 3 | Minor | 15 of 19 (4 partly) | none |
| 5 | Minor (near accept) | 16 of 18 (2 partly) | none |

The common SHOULD-FIX across papers 1, 2 and 5: an anonymous referee's private computation is cited as evidence or verification inside the paper. Reproduce it, or move the credit to an Acknowledgement.

Sources for the reference checks:
- [Mlodinow and Brun, PRD 112, 074513](https://journals.aps.org/prd/abstract/10.1103/5w6s-jr1d)
- [Chandrashekar, arXiv:1103.2704](https://arxiv.org/pdf/1103.2704)
- [Hamilton and McMaken, arXiv:2307.01243](https://arxiv.org/abs/2307.01243v1)
- [CJWW, arXiv:2408.02108](https://www.arxiv.org/abs/2408.02108)
