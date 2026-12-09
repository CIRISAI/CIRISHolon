<!-- Recovered 2026-12-09 for the review ledger (area UNIFY_PAPERS). VERBATIM below the rule. Blind referee report on paper 3, blind round 3, 2026-12-07 ~02:50Z, reviewer agent "blind-p3" (it read the PDF only). Source: the heredoc in ~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/agent-ablind-p3-336f7cca5af33435.jsonl (file scratchpad/blind3/REPORT_P3.md). The review was never committed; its scratch file is gone. -->

---

# Referee report: "Three frames with the axes cycled: the beat of the palindromic walk, exact thirds, and the turn fraction between steps" (E. Moore, 6 December 2026)

Blind review. I read only the PDF (all ten pages, formulas from the page images). I did not open the repository, the Lean file, the cited records or the companion papers [1, 2]. My checks are in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/blind3/p3_checks/` (`c1.py`, `c2.py`, `c4.py`, `c5.py`, `c6.py`; `c3.py` was a slow first draft that I stopped, superseded by `c4`-`c6`).

**Verdict: minor revision.** Every numbered statement I could test is correct, and the proofs are complete apart from one missing sentence in Theorem 1(a). The revisions concern two headings that claim more than is proved (and are false as general statements), the lattice-versus-continuum status of the "held" set, and material from the wider programme that the reader cannot check.

## 1. What the paper claims

The paper takes a five-factor palindromic SU(2) "frame" in momentum space and studies the "beat", the product of three frames with the axes cyclically permuted. It shows that cycling the axes shifts the fifteen-step word by one frame, so that P(rho k) is conjugate to P(k), gives a closed form for the half-trace with symmetry group of order 24, and lists 36 momenta where P = +-1. It then defines an additive per-step score (the "turn" 1 - cos) and proves that the three cyclic copies of a momentum together hold exactly 1/3 and 2/3 of the total after one and two frames, for any per-step score; it tabulates how single copies deviate on a lattice and gives a +z, +z, -2z law for weighting one axis.

## 2. Statement-by-statement check

| Statement | Correct? | Proof complete? | How I checked |
|---|---|---|---|
| V sigma_a V^dagger = sigma_(a+1) | yes | yes | explicit 2x2 matrices |
| Lemma 1 (shift, three conjugations, W = Lambda_012(rho k)^-1) | yes | yes | list checked by hand and by script; the three matrix identities at 100 random k and all 15 places, max error 1.1e-15; V Lambda_012(k) V^dagger = Lambda_120(rho k) holds and differs from Lambda_012(rho k) (0.81 at a random k) |
| Frame closed form used in Theorem 1 | yes | yes (in-text alternative to [1]) | numerically, same run |
| Theorem 1, eq. (1) and the Gamma form | yes | yes | re-derived by hand: quaternion real-part formula, the 3x3 determinant -(1-gamma)^2, the dot-product identity (sympy: difference expands to 0); numerically against the 15-step product |
| Theorem 1(a) | yes | one sentence missing (see G1) | all 384 maps k -> Dk + pi t at 40 random k: exactly 24 invariant, all with t = 0 and even sign change |
| Theorem 1(b), (c) | yes | yes | by hand; (c) also numerically |
| Proposition 1 (36 nodes; signs) | yes | listed points proved; completeness is labelled computed | all 36 give half-trace +-1 to 2e-16; 14 plus, 22 minus; golden point sin(theta) = cos^2(theta) confirmed; the even-sign golden point gives -0.875, so the parity condition is needed; orbit sizes 1,6,6,3,3,1,4,4,4,4 re-derived by hand; my own multistart search (14^3 starts) finds 36 and no others |
| Eq. (2), (3) | yes | yes | by hand |
| Theorem 2 | yes | yes | by hand; also symbolically for an arbitrary score w(n, k_a), all m and q |
| Proposition 2(a), (b) | yes | yes | by hand |
| Proposition 2(c) (computed) | yes | n/a | my own census at L = 32: 108 held; per place 0,12,20,20,12 repeating; multiplicities 36/60/12; all on (pi/4)Z^3; smallest sine among the not-held 2.195e-3, matching the paper's 2.19e-3. Incidence count 3(12+20+20+12) = 192 = 36 + 2*60 + 3*12 |
| Proposition 3 | yes | yes | by hand and exactly in sympy; A, B, C each held at place 2 only |
| Table 1 | yes | n/a | exact sympy: all 14 values and counts reproduced, none is 1/3; one-place values at places 2, 3, 4 reproduced. Rows sum to 108, and the rows group into 36 orbits each summing to 1 |
| Proposition 4 | yes | yes | by hand; symbolically for each driven axis with 1 - cos k_j and 1 - cos 2k_j as free variables (residuals 0) |
| Single-momentum counterexample after Prop. 4 | yes | | exact: (27 - 37 sqrt2, -29 + 47 sqrt2, 2 - 10 sqrt2)/1568 |
| Section 7 "mean 0.337243" | arithmetic right | | the momentum n = (4, 8, 4) is held at places 2, 4, 8 in my census |

I found no error in any formula.

## 3. Errors

**E1. "No single copy holds a third" is false as stated (Introduction, result 3, heading; Section 5, title).** The abstract's wording, "a single copy need not hold a third", is the correct one. What is proved is: three specific momenta do not (Proposition 3), and none of the 108 held momenta of the lattice L = 32 does (computed). As a general statement the heading fails in two ways.
- Any diagonal momentum k = (t, t, t) has rho k = k, so F_k(5) = 1/3 by Theorem 2 itself.
- Restricting to held momenta does not save it. The held condition is two equations in three unknowns and its solution set in the continuum is one-dimensional; on it F_k(5) passes through 1/3. Example found numerically and refined to 40 digits: k/pi = (0.0237027873280, 1.6852081983090, -0.1745752219205) is held at place 2 (axis of P_2 equals d to 12 digits, vector part 0.309, so P_2 is not +-1) and has F_k(5) - 1/3 = 1e-41. A second example is at place 1, k/pi = (0.678291610959, -0.940793722071, 1.216676348659).

Fix: retitle Section 5 and result 3 "A single copy need not hold a third", and state that the absence of 1/3 is a property of the 108 lattice momenta, not of held momenta in general.

**E2. The held set is treated as if it were a finite set of lattice points (Section 5 after Proposition 2; Conclusion, "Not determined").** "None is held at p = 0, 5, 10" is true on the lattice but not in the continuum: k = (2, -1.83368169330, -1.89551396277) is held at place 0. The open item "a hand proof that the held momenta of every lattice lie on (pi/4)Z^3" should be restated as what it is: a question about which points 2 pi n / L lie on a real curve. For what it is worth, I find the same 108 at L = 16, 24, 48, 64 and none at L = 20. Fix: say that the held locus is a curve, that Proposition 2(c) concerns its lattice points, and report more than one L.

**E3. Reference [7] is incomplete.** It is Astrophys. J. 452, 785 (1995). I confirmed the volume (452, issue 2, October 1995) but did not open the paper, so the quotation "to maintain second-order accuracy" and "Section 2.3" are unverified by me.

**E4. Layout of Table 1.** The caption says "Left" and "Right"; the two tables are stacked. Say "Top" and "Bottom".

These are the only errors I found; none touches a proof.

## 4. Gaps, unclear steps, unstated hypotheses

**G1. Theorem 1(a), "exactly these 24".** The proof shows only that one odd sign change is not a symmetry at one point. Add: every signed permutation outside the 24 is an element of the 24 composed with an odd sign change, and it changes the half-trace by -2 tau (1 - gamma)^2, which is not identically zero. Also say why the group is T_d (all permutations, even sign changes: it contains reflections but not -1).

**G2. Lemma 1, proof.** "P_5 = W_5 P W_5^-1 with W_5 = Lambda_012" is used at momentum rho k; say so, since the stated W is Lambda_012(rho k)^-1.

**G3. Proposition 2(a).** "The number held at p depends only on p modulo 5" needs the set of momenta being counted to be rho-invariant (true for the cubic lattice; state it).

**G4. Proposition 2(c).** "12, 20, 20, 12 are held at p = 1, 2, 3, 4 (mod 5)" means per place, not per residue class; say so.

**G5. Completeness of the 36 nodes.** It is correctly labelled computed, but the evidence that would make it a proof (the primary decomposition: 26 zero-dimensional primes and "one curve with no real point") sits in a repository file. Give the ideal's generators and the curve, with the reason it has no real point, in an appendix; a multistart search is evidence only.

**G6. Why "held"?** Definition 2 comes with no motivation inside the paper: why the axis of P_p should be compared with d, and why it matters that a momentum is held, is never said. Without the programme's reading the section is a census of an unmotivated condition. One paragraph of mathematical motivation is needed (for instance: at a held place the started beat commutes with V).

**G7. "The records" paragraph (Section 6) and "mean 0.337243" (Section 7).** The paragraph reports measurements on "a dissipative carrier" under "a periodically modulated drive", none of which is defined here, with figures (0.2%, 0.4%, 2.0000, 9e-6) that no reader can reproduce from the paper; the paper itself says Proposition 4 does not derive them. The mean 0.337243 is given without saying why a mean over three places is of interest; being near but not equal to 1/3, it invites numerology. Remove both, or move them to a clearly separate note.

**G8. Is the physical reading kept apart from what is proved?** Largely yes, and better than usual: the scope sentence in Section 1 ("No claim is made about any physical system"), the Remark, and the sentence that the thirds "by themselves single out no particular physical quantity" are all accurate, and Theorem 2 is honestly presented as a counting fact. The reading still leaks in four places: (i) the Lean theorem names `colours_make_a_whole` and `step9_charge_between_reads` and the record names HELD_CHARGE1 and COLOUR1; (ii) the vocabulary "wave", "held", "read", which is the reading's vocabulary; (iii) the Remark sits inside Section 6, directly after the unverifiable records paragraph, when it should be its own short section; (iv) Section 8 lists Harari under "Prior work" as though it were prior work for a result, when it is prior work only for the reading that the paper says it does not use.

**G9. Theorem 2 is elementary.** It is a sum over a cyclic orbit of block shifts; the paper says as much ("forced by the block count"). Since the content specific to the walk is Theorem 1, Proposition 1 and the tables, the title and abstract should not lead with the thirds as though they were the main result.

**G10. Dependence on [1], [2].** Both are "DOI to be assigned". The frame's closed form has an in-text alternative, which is right. The remark "Lambda_012 = +-1 only on {0, pi}^3 [2]" needs no citation: gamma = +-1 forces every c_j = +-1. The claims that the frame's band "is the band studied by" [3] and that the palindromic order "is that of" [4] I could not confirm from abstracts; the author should give equation or section numbers.

**G11. Reproducibility.** "Python, archived with this note" gives no location. The cited commit hash is good practice.

## 5. Prior work

Accurate as far as I could check: [3] (arXiv:2408.02108 exists with those authors), [4], [5], [6], [8], [9], [10] are correctly cited. Missing, with full citations:

1. J. K. Asboth and H. Obuse, "Bulk-boundary correspondence for chiral symmetric quantum walks", Phys. Rev. B 88, 121406(R) (2013), arXiv:1303.1199. This is the standard reference for "time frames": the family of cyclically shifted step operators of a split-step walk, which is exactly the paper's "beat started at place p". The paper credits the idea to "splitting theory" without a reference.
2. P. Arrighi, V. Nesme and M. Forets, "The Dirac equation as a quantum walk: higher dimensions, observational convergence", J. Phys. A: Math. Theor. 47, 465302 (2014), arXiv:1307.3524. Operator-split Dirac walks in 3+1 dimensions.
3. G. M. D'Ariano and P. Perinotti, "Derivation of the Dirac equation from principles of information processing", Phys. Rev. A 90, 062106 (2014). The origin of the isotropic Weyl walks for which [8] is cited "e.g.".
4. M. A. Shupe, "A composite model of leptons and quarks", Phys. Lett. B 86, 87 (1979). Published back to back with Harari [9] and independently; if Harari is credited for three orderings as three colours, Shupe must be too.
5. E. Hairer, C. Lubich and G. Wanner, Geometric Numerical Integration, 2nd ed., Springer (2006), for the statement that cyclic rotations of a composition are conjugate, in place of the unreferenced "standard in splitting theory".
6. T. Kitagawa, M. S. Rudner, E. Berg and E. Demler, "Exploring topological phases with quantum walks", Phys. Rev. A 82, 033429 (2010), for the split-step walk itself.

"Of [10] we read only the abstract" is honest, but a paper should not say what a reference contains ("has a braided form in [10]") on that basis: read it or drop the clause. The novelty statement ("in a search that is not exhaustive we did not find...") is suitably modest; I did not find (1) or Proposition 4 elsewhere either.

## 6. Abstract versus body; the Lean statement

The abstract matches the body and is, on the point of E1, more careful than the body. Two small mismatches: it indexes the axes 1, 2, 3 where the body uses 0, 1, 2 (the body notes this), and "none of them has fraction 1/3 after one frame (computed, exact)" is fine as worded.

The Lean statement is specific and narrow: the list shift of Lemma 1 only, Theorem 2 for the turn at q = 0 only, and of Proposition 3 the place-2 values and "none equals 1/3". It says in terms what is proved in the text only. It does not claim Lean for Theorem 1, Propositions 1, 2 or 4, and the count "parts of three statements" agrees with the list. As a blind referee I could not open the Lean file, so I can confirm that the description is internally consistent and does not overclaim relative to the body, not that the Lean theorems say what is described. The paper should quote the three Lean statements verbatim in an appendix so that a reader can compare them with the text.

## 7. Readability for a non-specialist

The cube picture is good and the second paragraph of the Introduction does state the main fact in plain words. The reader is lost at these points:
- The three-phase sentence ("Three wires ... are alike in one respect only") states an analogy and withdraws it in the next sentence; cut it.
- Section 2 never says what the walk is: the sub-step matrices appear with no sentence explaining that they are one-direction shifts in momentum space, why sizes are in "half-cells", or what "momentum" and "zone" mean here.
- "Place", "read", "held", "wave", "copy", "orbit", "share", "fraction", "tally", "turn", "frame", "beat", "node": thirteen coined terms, several for one thing (wave = momentum = copy; share = fraction). A small glossary, and one word per thing, would help most.
- Section 5: no reason is given for caring about the held condition (G6).
- The proof of Theorem 1 assumes quaternions; one line giving the product rule would do.
- "The records" paragraph and the file names in running text read as internal notes.

## 8. Verdict and the three changes that matter most

**Minor revision.**

1. Correct the two "No single copy holds a third" headings to "need not", and state the held set's true status: a curve in the continuum, with held points at place 0 and held points where F_k(5) = 1/3 exactly (examples in E1, E2); Proposition 2(c) and Table 1 are statements about its lattice points.
2. Remove or quarantine what the reader cannot check: the "records" paragraph, the mean 0.337243, and the file names; give the Remark its own section; put in an appendix the data that make the computed claims checkable (the ideal and its decomposition for the 36 nodes, the three Lean statements verbatim, the location of the scripts).
3. Complete the proof of Theorem 1(a) (G1) and the credits: Asboth-Obuse for time frames, Arrighi-Nesme-Forets, D'Ariano-Perinotti, Shupe alongside Harari, and the volume and page of [7].