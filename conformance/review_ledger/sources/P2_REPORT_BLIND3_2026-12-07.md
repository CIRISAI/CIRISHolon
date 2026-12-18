<!-- Recovered 2026-12-09 for the review ledger (area UNIFY_PAPERS). VERBATIM below the rule. Blind referee report on paper 2, blind round 3, 2026-12-07 ~02:50Z, reviewer agent "blind-p2" (it read the PDF only). Source: the heredoc in ~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/agent-ablind-p2-9d5fc33a19210bd6.jsonl (file scratchpad/blind3/REPORT_P2.md). The review was never committed; its scratch file is gone. -->

---

# Referee report: "Returning modes of the palindromic split-step walk on a dyadic lattice: periods, speeds and rest"

Blind review. I read only the PDF (all ten pages, formulas from the page images), searched the literature, and ran my own checks. Scripts are in
`/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/blind3/p2_checks/` (`exact.py`, `speeds.py`, `pcensus.py`).

**Verdict: minor revision.** Every theorem, count, period and speed I tested is correct. The largest finding is in the author's favour: Conjecture 1, listed as open, follows in three lines from the paper's own equation (7). The largest fault is a credit: the matrix of Cedzich-Joye-Werner-Werner eq. (5.15) is the paper's U(k) up to conventions, not "a different matrix with the same band".

## 1. What the paper claims

For the two-component walk U(k) = ABCBA with cos ω = cos k1 cos k2 cos k3 on the grid kj = 2πnj/L, it determines which momentum modes satisfy U^N = 1 and for which N: the periods are the divisors of L, plus 3 and 6 when 8 | L. For L = 2^e (e ≥ 3) it lists and counts the returning modes (L = 32: periods 1, 2, 3, 4, 6, 8, 16, 32 with 4, 4, 48, 5768, 48, 48, 96, 192 modes; 26,560 never return), using which cosines lie in Q(ζ_L) and the 2-adic valuation of a cosine. It gives the group velocities of the returning modes (1 on axis lines, (2/3)^(1/2) for the off-axis period-3 and period-6 modes, |ca cb| at period 4), the rest modes (12L − 16, all of period 4), and shows the whole box is periodic only for L = 1, 2, 4.

## 2. Statement-by-statement check

Re-derived by hand:

- **Eq. (2), (3).** BCB = c2c3 − i(s2c3σ2 + s3σ3), then A(·)A; the coefficient vector has norm 1. Correct.
- **Eq. (4), Lemma 1.** |v|² = (e2 − 3p)/(1 − p); 1 − e2 + 2p = (1 − x3)(1 − x1x2) + x3(1 − x1)(1 − x2) expands correctly; equality set correct.
- **Lemma 2.** The Galois argument is complete: K ⊆ {±1}, |K| = φ(N)/φ(g), both cases closed correctly.
- **Eq. (5), (6), Lemma 3.** All four parts correct, including the order bookkeeping for η = −e^{2iθ} in (b) and (d).
- **Theorem 1.** (a)-(d) correct, both directions; the case analysis of t1 + t2 + t3 = 2 + t(θ*) is exhaustive.
- **Theorem 2.** Correct. (a) uses that the left side of (7) is an integer; (b) reduces N = 2g to N | L for even L.
- **Theorem 3, Corollary 1.** Counts correct: 8 + [L³ − (L−2)³] + 12(L − 4) + 96 returning, (L−2)³ − 12L − 56 never.
- **Projective remark, Proposition 1, Proposition 2, Theorem 4** and the n̂ paragraph after it: correct. 12L − 16 = 3·2·2·(L−2) + 8.
- **Section 7 recursion.** D_{N+1} = Y D_N − 16 D_{N−1} with D_N = 4^N · 2cos Nω is right, and φ(N) ≤ 2φ(L) does bound the period.

Recomputed by machine, using none of the paper's lemmas:

| Check | Method | Result |
|---|---|---|
| Census, L = 32 | exact, Z[x]/(Φ_L), Chebyshev recursion | 4, 4, 48, 5768, 48, 48, 96, 192; never 26,560; returning 6,208. Matches Corollary 1 |
| Theorem 3 counts, L = 8, 16 | exact | L = 8: 4, 4, 48, 296, 48, 48, never 64. L = 16: 4, 4, 48, 1352, 48, 48, 96, never 2,496. Match |
| Theorem 2 period sets | exact, L = 1-6, 8, 9, 10, 12, 15, 16, 20, 24, 30, 32, 36, 40, 48, 56, 60 | all match; odd L gives 3φ(d) per period and 3L − 2 returning |
| Proposition 1 | exact | every mode returns only at L = 1, 2, 4 among those sizes |
| Conjecture 1 | exact, same sizes | no off-axis mode with period outside {1, 2, 3, 4, 6} |
| Speeds, L = 32 | floating point, eq. (4) | periods 8, 16, 32: 1; periods 3, 6: 0.816497 with max component 0.577350; period 4: 37 distinct speeds, 368 at rest, no rest mode elsewhere |
| Non-returning speed range | floating point | 0.064657 to 0.990253. Matches Table 1 |
| Three-frame product P | 40-digit arithmetic against the Lemma 2 candidates | 8, 8, 72, 720, 72, 96, 192, 384; never 31,216. Matches Section 6 |
| Slowest returning mode of P | central differences | 0.255122 at period 4 (n = (0, 8, 12)); none at rest. Matches |

One caution for anyone reproducing Section 6: a double-precision arccos census of P miscounts periods 1 and 2 (I got 4 and 5 instead of 8 and 8), because arccos loses half its digits at ±1. The extra modes are the eight points with every kj = ±π/2. The paper's exact recount is the right record; the paper should say the floating-point run is not reliable for P at these points, or say how it avoided the problem.

I could not check the Lean file, the run records or the commits cited in Section 7; they are outside the paper.

## 3. Errors, numbered

1. **Conjecture 1 is not open; it is a corollary of (7)** (p. 6; also abstract-adjacent text, Section 7, Conclusion "Open: Conjecture 1"). Proof: let a mode have period N not in {1, 2, 3, 4, 6}. If N = 2^f, f ≥ 3, this is Theorem 1(c). Otherwise N has an odd prime factor, so e^{2iθ*} has an order that is not a power of 2 and t(θ*) = 0 by Lemma 3(c); also s ≠ 0 because the period is not 4. So t1 + t2 + t3 = 2, and the case analysis already written in the proof of Theorem 1(d) applies word for word, since it never uses s = ±1/2 until its last line: no tj equal to 1 gives at most 3/2; exactly one gives the other two equal to 1/2, hence s = ±1/2 and period 3 or 6, excluded; so two tj equal 1, i.e. two momenta in {0, π}. Fix: state it as a theorem. The complete census for every even L then follows: periods 1 and 2 have 4 modes each; period 4 has L³ − (L−2)³ when 4 | L; every other divisor N of L has 12φ(N); periods 3 and 6 gain 48 each when 8 | L. My exact counts agree at every size tested (e.g. L = 24: period 3 has 24 + 48 = 72; L = 36: periods 9, 18, 36 have 72, 72, 144; L = 60: 15, 20, 30, 60 have 96, 96, 96, 192). The title's restriction to dyadic lattices is then unnecessary.

2. **"For a different matrix with the same band"** (p. 4, after Lemma 1; repeated in Section 8). As transcribed from the arXiv HTML of [2], eq. (5.15) is W(p) = [[cos p1 cos p2 e^{ip3}, −cos p1 sin p2 + i sin p1], [cos p1 sin p2 + i sin p1, cos p1 cos p2 e^{−ip3}]] = c1c2c3 + i(s1σ1 − c1s2σ2 + c1c2s3σ3). Relabel axes 1 ↔ 3, send p → −p, and apply the fixed spin rotation σ1 ↔ σ3, σ2 → −σ2: this is exactly eq. (2). So the walk itself, not only its band, is in [2] (introduced there as a modification of Bialynicki-Birula's Weyl walk "to get a spherical propagation region"). Fix: say so, and credit to [1] and this note only what [2] lacks (the palindromic factorisation, if [2] does not give it, and the equality set: [2] says only that the maximum is reached at the conical points, which is weaker than Lemma 1). The author should confirm against the PDF of [2].

3. **"Full revivals of four-state walks occur with period two and no longer [12]"** (Section 8). The abstract of [12] reports a period-two revival for the 2-D Grover walk; I found no impossibility statement there, and [10], cited in the same sentence, reports a four-step full revival in a four-state walk. Fix: "full revivals with period two were found in [12]".

4. **Parenthesis after (2)** (p. 3): "Aσ1A = A²σ1 while Aσ2,3A = σ2,3". True but not the identity used: BCB has no σ1 term. What is needed is A·1·A = A² = c1 − i s1σ1. Replace.

5. **Conclusion: "the three-frame product, whose period list alone is proved"** (p. 10). Only the inclusion of the periods of P in {1, 2, 3, 4, 6, 8, 16, 32} is proved; that all eight occur is computed. Say "the upper bound on its period list".

6. **References.** [6] is published: Interdiscip. Inform. Sci. 23 (2017) 1-8. [14] is published: Phys. Rev. A 109, 022231 (2024). [1] has no DOI; a proved note should not rest on an unpublished companion, and here it need not (Lemma 1 and (2) are self-contained), so say "[1], in preparation".

No error in any theorem, count, period or speed.

## 4. Gaps, unclear steps, unstated hypotheses

- **Two bands.** U(k) has eigenvalues e^{∓iω}; v = ∇ω belongs to one band and the other has −v. A packet with both spin components splits into two that move oppositely. "The speed of a mode" survives, but "v = ±e_a" and the sign statements need the sentence.
- **The box.** "Each class is carried by four plane waves" needs one line: U(k + 2πe_j) = U(k) because A and B each appear twice. It would also help to say that the half-cell lattice splits into sublattices that the walk never mixes, which is where the factor 4 comes from.
- **The valuation.** "Fix M divisible by 8L and by every 2N used below" is circular as written. Say: ν is any extension of the 2-adic valuation to the field of all roots of unity; (5) does not depend on the choice.
- **Lemma 2 remark.** "The case g ∈ {1, 2} is Niven's theorem" is right because Q(s) ⊆ Q(ζ_g) = Q; say that.
- **Theorem 1(c)** holds for every L, but its modes exist only when 2^f | L; say so at the statement.
- **Proposition 2(c)**, "contains 1": needs a period-4 mode with the other two momenta in {0, π}, which exists whenever 4 | L; state it.
- **Section 6.** "Speed taken as the gradient of the phase of P divided by three" needs the band chosen and the non-differentiable points named (now 16 of them, not 8).
- **Section 7.** "An independent reader" is not evidence a referee can weigh: name the method or drop it (with error 1 fixed the sentence is unnecessary). Commit hashes, run files and Lean names cannot be checked from the paper; the scripts need their DOI before acceptance.
- **Section 8.** "We have not read [15]-[19]" and "[11]-[14] only at the level of their abstracts" is honest and not acceptable in a final version. [15] in particular must be read (see 5).

## 5. Prior work

Credit that is accurate: Dukes; Konno-Shimizu-Takei (N = 2, 4, 8); Higuchi et al.; Jayakody-Nanayakkara; Fillion-Gourdeau et al.; Bialynicki-Birula; Lehmer; Niven; Conway-Jones; Chamizo-Santillán. Arai-Ho-Ide-Konno is Yokohama Math. J. 62 (2016) as cited. I did not find the mode-by-mode census of this walk anywhere; the novelty claim, modestly worded as it is, looks sound.

To correct or add:

- **[2] contains the walk itself** (error 2).
- **Myerson [15] and Newman.** Theorem 1(d) says cos k1 cos k2 cos k3 = ±1/2 has only two families of solutions; this is a rational product of three sines of rational angles, the exact subject of [15] (abstract: all rational products of three and of four sines), which builds on M. Newman, "Some results on roots of unity, with an application to a diophantine problem", Aequationes Math. 2 (1969) 163-166 (citation to be confirmed). Read [15], state which of its entries Theorem 1(d) reproduces, and note the published correction to its table (Luk-Cheung, as cited in later literature).
- **Origin of "split-step".** T. Kitagawa, M. S. Rudner, E. Berg, E. Demler, "Exploring topological phases with quantum walks", Phys. Rev. A 82, 033429 (2010).
- **The palindromic order is symmetric (Strang) splitting.** G. Strang, "On the construction and comparison of difference schemes", SIAM J. Numer. Anal. 5, 506-517 (1968).
- **Three-dimensional Weyl and Dirac walks.** G. M. D'Ariano, P. Perinotti, "Derivation of the Dirac equation from principles of information processing", Phys. Rev. A 90, 062106 (2014); P. Arrighi, V. Nesme, M. Forets, "The Dirac equation as a quantum walk: higher dimensions, observational convergence", J. Phys. A 47, 465302 (2014).
- **The 2-adic method for products of cosines.** H. Cohn, "2-adic behavior of numbers of domino tilings", Electron. J. Combin. 6 (1999) R14, uses the same valuation on cyclotomic extensions; cite as precedent for Lemma 3.
- **Periodicity on cycles, further.** T. Kajiwara, N. Konno, S. Koyama, K. Saito, "Periodicity for the 3-state quantum walk on cycles", arXiv:1907.01725 (2019).
- **Modern form of Conway-Jones.** K. S. Kedlaya, A. Kolpakov, B. Poonen, M. Rubinstein, "Space vectors forming rational angles", arXiv:2011.14232 (2020).

## 6. Abstract against body

The abstract claims slightly less than the paper can prove (with error 1 fixed it can give the census for every L, not only the period set) and nothing more than it does prove. "Every statement is proved" is true of the numbered statements. "Parts checked in Lean 4" cannot be judged from the paper. The count "12L − 16 modes when 4 | L, 368 at L = 32" is correct. The abstract is too dense: nine numerical claims in one paragraph; move the L = 32 list to the body.

## 7. Readability for a non-specialist

"The picture" paragraph works and is accurate. Section 2 is readable with first-year quantum mechanics. The paper loses the reader at Section 3: Galois groups, "a valuation above the prime 2" and associates arrive with no preparation. Three repairs: (i) one sentence on what ν measures ("how many factors of 2 a number contains, extended to roots; ν(√2) = 1/2"); (ii) a worked instance of (7) before the theorems, e.g. L = 8, k = (π/4, π/4, π/4): s = 2^(−3/2), each tj = 1/2, the sum 3/2 is below 2, so the mode never returns; (iii) a two-line statement of what Lemma 2 is for ("it lists the candidate periods; Lemma 3 decides which modes have them"). The words "frame", "census", "axis line" and "rest mode" should be defined once in Section 2. A picture of the returning modes in the L = 8 cube (448 of 512) would carry Theorem 3 better than the table.

## 8. Verdict

**Minor revision.** The mathematics is correct and complete; the result is elementary but clean, and the 2-adic bookkeeping in (7) is a good idea that the paper under-uses.

The three changes that matter most:

1. Promote Conjecture 1 to a theorem with the three-line proof above, and state the full census for every L (12φ(N) modes for each divisor N outside {1, 2, 4}, plus 48 each at periods 3 and 6 when 8 | L); retitle accordingly.
2. Correct the credit: the walk is eq. (5.15) of Cedzich-Joye-Werner-Werner up to conventions; read and place Myerson [15] (and Newman) against Theorem 1(d); fix the sentence on [12]; read every cited work.
3. Make the evidence checkable from the paper: archive the scripts with a DOI, state the two-band convention for v, say that only the upper bound on the period list of P is proved, and warn that floating-point arccos miscounts P at its period-1 and period-2 points.