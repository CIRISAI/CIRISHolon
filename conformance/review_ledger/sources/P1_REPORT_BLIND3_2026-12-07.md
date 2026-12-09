<!-- Recovered 2026-12-09 for the review ledger (area UNIFY_PAPERS). VERBATIM below the rule. Blind referee report on paper 1, blind round 3, 2026-12-07 ~02:50Z, reviewer agent "blind-p1" (it read the PDF only). Source: the heredoc in ~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/agent-ablind-p1-2cc639340c50f545.jsonl (file scratchpad/blind3/REPORT_P1.md). The review was never committed; its scratch file is gone. -->

---

# Referee report: "The palindromic split-step quantum walk in three dimensions and its offset family: where the isotropic speed bound holds"

Blind review of `offset_walk.pdf` only (9 pages). Every formula was read from the PDF pages. No repository file, Lean file or run record was opened, so the Lean and exact-arithmetic claims of Section 6 are reported as claimed, not confirmed. My checks are in `p1_checks/` (`mat.py`/`mat2.py`, `num.py`, `ser.py`, `cyl.py`, `hconj.py`); one literature PDF (ref. [14]) was read from the web.

**Headline.** I found no mathematical error: every numbered statement and every quoted number that I could recompute is correct. The problem is credit. The paper's walk (1) is not "a second walk" with the band of Cedzich-Joye-Werner-Werner [14]: it is their walk (5.15), up to a constant change of basis, a relabelling of axes 1<->3 and k -> -k. And the comparison of the two ends of the family (palindrome obeys the spherical bound, one-pass does not) is already Section 5.4 of [14]. What is new is the interior of the family and the sharpened statements, and the paper has to be reframed around that.

## 1. What the paper claims

1. The two-component walk U = ABCBA (half steps in directions 1 and 2 around a full step in direction 3) has dispersion cos w = c1 c2 c3, hence the Euclidean bound |grad w| <= 1 of [14]; the paper adds the equality set (exactly two of the k_j in pi Z) and the limit 1 at the conical points.
2. Splitting the middle direction unequally, 1/2 +- d, gives cos w = c1 c2 c3 - s1 s3 sin(2 d k2), with d = +-1/2 conjugate to the one-pass walk and its reverse.
3. For every d != 0 the bound |v| <= 1 fails (first order in d at small k; by a fixed amount, |v|^2 -> 1 + |sin 2 pi d m2|, near k2 = m2 pi when 2d is not an integer), while each component stays <= 1 for |d| <= 1/2; small-k expansion w = |k| + 2d k1k2k3/|k| - |k|^3 (S/6 + 2 d^2 (n1n2n3)^2) + O(|k|^4).

## 2. Correctness: what I re-derived and how

| Statement | Verdict | How checked |
|---|---|---|
| Prop. 1 (trace of U_d) | Correct, proof complete | By hand (the sigma_3 part of B- A^2 B+), and numerically at 2000 random (k, d) in [-7,7]: max error 7e-15 |
| Outer offset U^eta = V U V^-1 | Correct | By hand; numeric max error 8e-15 |
| d = 1/2: U = A^-1 W A; d = -1/2: U = A W^r A^-1; mirror d -> -d | Correct | By hand; numeric max error 4e-16 |
| Upper-left entry of (1) is c1c2c3 - i s3 | Correct | Numeric, 4e-16 |
| Momentum range (period 2 pi b for 2d = a/b) | Correct; "up to sign" is weaker than the truth (see gap G1) | By hand |
| Theorem 1: formula (3), f <= 1, identity 1 - f = (1-x3)(1-x1x2) + x3(1-x1)(1-x2) | Correct, proof complete | Expanded by hand and in sympy |
| Theorem 1: equality set | Correct, proof complete | Followed the case analysis; grid maximum at d = 0 is 1.000000 at m = (0,0,15), a point of the equality set |
| Theorem 1: |v| -> 1 at the degenerate set | Correct | By hand (numerator and denominator both |q|^2 + O(q^4)) |
| Axes: |v| = 1 at every d | Correct | By hand |
| Prop. 2 (|v1|,|v3| <= 1, |v2| <= max(1, 2|d|)) | Correct; proof terse but complete | By hand (sign and the Hellmann-Feynman step); grid maxima of each component = 1.000000 at d = 0, 0.05, 0.2, 0.5; the bound on v2 is attained numerically for |d| > 1/2 (|v| = 1.5 at d = 0.75, 2.0 at d = 1) |
| Counterexample d = 1/2, |v|^2 = 3(1+2u)/(3+2u), sqrt(3/2) at a = pi/4 | Correct | By hand |
| Eq. (4) | Correct | By hand; mpmath at d = 1/5, 1/2, -3/7 along n = (0.6, 0.48, 0.64): (|v|^2 - 1 - 8 d P/|k|^2)/|k|^2 is stable between t = 1e-3 and 1e-4, so the remainder is O(|k|^2) |
| Prop. 3 | Correct | By hand; mpmath at an unrelated point d = 0.37, m = (1,3,2), t = 1e-7: |v|^2 = 1.63742399 = 1 + |kappa| in the stated direction, and equals q^T M^2 q / q^T M q in two other directions |
| Eq. (5) and the d = 0 expansion | Correct | By hand to fourth order; mpmath: (w - prediction)/t^4 is a nonzero constant for d != 0 and tends to 0 for d = 0 |
| Table of computed maxima | Reproduced | 1.000000, 1.203742, 1.396182, 1.224745, at the locations the text names (next to (pi,pi,pi) for d = 0.2; k2 = 31 pi/16 for d = 0.05) |
| Small-k "computed reading" | Reproduced | -0.002937, 0.097055, 0.396919, 0.996149 |
| Planted-fault count 27,900 = 30*31*30 | Correct | Counted |
| Lean theorems; exact cyclotomic run | Not checked (blind) | The polynomial inequality they are said to cover is correct |

Two things my checks found that the paper does not say:

- A random-start maximisation gives sup|v|^2 = 1.5000 at d = 1/2, 2.0000 at d = 1/4 and at d = 0.05 (k2 = 15 pi), 1.95106 = 1 + sin(0.4 pi) at d = 0.2. So for these values Prop. 3's lower bound is the supremum, and at d = 1/2 the body-diagonal value sqrt(3/2) is the supremum. This is evidence from 300 starts per d, not a proof.
- For the one-pass walk, v_i^2 + v_j^2 <= 1 for each pair (2,000,000 random momenta, maxima 1.0000). That is the "intersection of three orthogonal cylinders" of [14], Fig. 5, and gives sup|v| = sqrt(3/2) at d = +-1/2.

## 3. Errors

No error in a formula, a proof step or a quoted number. The errors are of fact about prior work:

**E1. Page 4, "Prior work", third paragraph ("Their matrix and (1) have the same trace and are different matrices ... Theorem 1 below is therefore their inequality, on a second walk with the same band"); repeated in the abstract ("known from a different two-component walk"), in results item 2 ("the palindrome is a second walk that carries it"), and in the last sentence of page 4 ("We have not found ... the statement that the palindromic product (1) carries this band").**
The matrix (5.15) of [14] factorises exactly as a Strang palindrome over the directions 3, 2, 1, 2, 3:

  W_[14](p) = e^{i p3 s3/2} e^{-i p2 s2/2} e^{i p1 s1} e^{-i p2 s2/2} e^{i p3 s3/2},

and with the Hadamard matrix H = (s1 + s3)/sqrt2,

  H W_[14](p1,p2,p3) H = U(-p3, -p2, -p1).

(One line by hand: B'(c1 + i s1 s1)B' = c1 c2 - i c1 s2 s2 + i s1 s1 because s2 anticommutes with s1; checked numerically, max error 7e-16, `hconj.py`.) So the two are the same walk up to a constant basis change, the relabelling 1<->3 and inversion of momentum. They are literally different matrices; they are not different walks.
*Fix:* say that (1) is the walk of [14], eq. 5.15, written as a product of one-direction steps; that [14] gives it as a matrix without the factorisation; and that the observation that it is a Strang palindrome is the contribution. Drop "second walk", "different walk", "inherits".

**E2. Page 4, "Prior work", first paragraph, and Section 4 / Conclusion ("Not determined: sup|v| for d != 0").**
[14] is cited only for the band c1c2c3. But its eq. 5.12 is the one-pass product e^{ip1 s1} e^{ip2 s2} e^{ip3 s3} (credited there to Bialynicki-Birula), eq. 5.13 is its dispersion c1c2c3 - s1s2s3, the text states that "in this model faster propagation speeds can arise from points at a finite distance from the singularities", Fig. 5 gives its propagation region as the intersection of three orthogonal cylinders, and 5.15 is introduced "to get a spherical propagation region". So the contrast between the two ends of the family, the failure of the spherical bound at d = +-1/2, and sup|v| = sqrt(3/2) there, are all in [14].
*Fix:* credit [14], eqs. 5.12-5.14 and Fig. 5, for the one-pass end; state sup|v| = sqrt(3/2) at d = +-1/2 with that credit (and prove the cylinder bound if no proof is in [14]); restrict "not determined" to 0 < |d| < 1/2 and |d| > 1/2.

**E3. Reference [14].** The paper is published: Ann. Henri Poincare (2025), DOI 10.1007/s00023-025-01598-4. Cite the journal version and re-check the equation numbers against it (5.15-5.17 are those of arXiv v1).

Not errors, but to tighten:
- Page 3, "Momentum range": U_0 is exactly 2 pi-periodic (the two sign changes of A, or of B, cancel), and U_d(k + 2 pi N e2) = +U_d(k) exactly when 2dN is an integer. "Up to sign" can go.
- Page 4: [14] says "The maximum is reached at the conical points". The paper's Theorem 1 shows this is imprecise (the value 1 is attained on the axis-parallel lines and only approached at the conical points). Say so in one sentence; it is the paper's cleanest addition to [14].

## 4. Gaps, unclear steps, unstated hypotheses

- **G1.** Prop. 3 uses, without saying it, that M is positive semidefinite (|kappa| <= 1), which is what makes the Rayleigh bound valid. When |kappa| = 1, M is singular and the excluded direction q ∝ (1, 0, -sgn kappa) has 1 - F^2 = O(t^3); say what happens there or exclude it explicitly.
- **G2.** Prop. 3 has a plain meaning the paper never states: at the conical point pi m the cone is w^2 ≈ dk^T M dk, i.e. a sheared Weyl cone with speeds sqrt(1 +- kappa) along (1, 0, +-1) and 1 along direction 2. For d != 0 the cone at the origin is round to leading order but the other cones (the doublers) are not. One sentence of this would carry the whole of Section 4.
- **G3.** Prop. 3 gives a closed form that is not drawn: for 2d = a/b in lowest terms the best m2 gives 1 + 1 (b even) or 1 + cos(pi/2b) (b odd); for irrational d the lower bound is sqrt2. State it, and state as an open question (my numerics support it) whether this is the supremum for 0 < |d| < 1/2.
- **G4.** "One top speed in every direction" (abstract) is not defined. At d = 0 the supremum of the speed is 1 in every direction but is attained only along the axes. Define it as sup|v| = 1 with all directions approached.
- **G5.** Eq. (4): "choose the signs of k_j so that dP > 0" needs all k_j != 0 and a fixed direction; the radius below which |v| > 1 depends on n and d. Say so.
- **G6.** Prop. 2's proof does not define W_s (the product of the factors after position s) and compresses the eigenvalue-derivative step; two more lines. It is the standard bound of the group velocity by the jump lengths (compare the "trivial bound" of [14], Lemma 4.1) and should be credited as standard.
- **G7.** Section 6 cites file paths, commits and an archive. A reader of the note cannot tell whether these are public; the Lean check covers only the polynomial inequality f <= 1 (correctly disclosed on page 8, but the abstract's wording invites more).
- **G8.** Equation numbers quoted from [4], [5], [7], [8], [9], [10], [13], [15] were not checked by me.

## 5. Prior work

Accurate as far as it goes for [3], [9], [7], [8], [13], [15] (not all re-read by me). Incomplete or wrong in these places:

1. **[14] itself** — see E1, E2. The main d = 0 result (band and bound) is in it for the same walk; the d = +-1/2 failure is in it. The interior of the family (Prop. 1 for general d, Prop. 3, eq. (4), eq. (5)) and the equality set I did not find there or elsewhere.
2. **P. J. Dellar, D. Lapitski, S. Palpacelli, S. Succi, "Isotropy of three-dimensional quantum lattice Boltzmann schemes", Phys. Rev. E 83, 046706 (2011).** The paper says it was not read. Its abstract is about exactly this subject: anisotropy of a three-dimensional Dirac scheme built by operator splitting into one-direction steps, and its cure. It cannot be left unread in a paper whose title is about where isotropy holds. I could not read the full text either, so I cannot say whether it contains the dispersion or the bound.
3. **G. M. D'Ariano, P. Perinotti, "Derivation of the Dirac equation from principles of information processing", Phys. Rev. A 90, 062106 (2014), arXiv:1306.1934.** The original source of the Weyl walk on the body-centred cubic lattice with dispersion c_x c_y c_z -+ s_x s_y s_z; [7] and [8] are later.
4. **G. M. D'Ariano, M. Erba, P. Perinotti, "Isotropic quantum walks on lattices and the Weyl equation", Phys. Rev. A 96, 062101 (2017), arXiv:1708.00826**, and **A. Bisio, G. M. D'Ariano, P. Perinotti, "Quantum walks, Weyl equation and the Lorentz group", Found. Phys. 47, 1065 (2017), arXiv:1707.08455.** In this literature "isotropic" means invariance under a lattice symmetry group, and the one-pass Weyl walk is isotropic in that sense while failing the Euclidean bound. The paper's "isotropic speed bound" collides with that usage and needs one defining sentence.
5. The unread "Suzuki (1993)" and "Lorin and Bandrauk (2011)" should be read or dropped; for symmetric compositions the standard sources are M. Suzuki, Phys. Lett. A 146, 319 (1990) and H. Yoshida, Phys. Lett. A 150, 262 (1990).
6. Reference [6]: my search confirmed the title, authors, arXiv number and an APS DOI (10.1103/5w6s-jr1d) but not "112, 074513"; re-check. Reference [5]: check the author list of arXiv:1103.2704.

My search was a handful of queries, not exhaustive.

## 6. Abstract against body

- Claims more: "known from a different two-component walk" and "the palindrome therefore inherits that bound" (E1). The opening sentences on tests of Lorentz invariance promise physical relevance that page 2 disclaims ("no claim is made about any physical system").
- Claims the same: the dispersion of the family, the failure for d != 0, the component bound, the axes, the equality set, and the split between hand proof, Lean and grid arithmetic all match the body.
- Claims less: it does not say that the two ends of the family are already compared in [14].

## 7. Readability for a non-specialist

- Lost first at "half-steps", "eigencomponents" and "frame" on pages 1-3: the picture (each step slides the two spin components opposite ways along one axis; a frame is one full round) comes only in passing. A small diagram of the five moves would do more than Figure 1.
- "Isotropic speed bound" is never put in plain words: the speed, measured as ordinary straight-line length, is at most one cell per round whichever way the packet travels.
- Group velocity versus light cone (page 3, page 5) is the key distinction and gets one clause; a non-specialist will read |v| > 1 as "faster than the walk can move", which Prop. 2 shows it is not (the hard limit is sqrt3 along the diagonal).
- "Momentum range" (page 3) is the hardest paragraph and arrives before any result; move it after Prop. 1.
- Section 6 is written in project vocabulary ("frame builder", "claims written down first", "planted faults", file paths and commit hashes). Move to an appendix and say in one sentence what was checked.
- Prop. 3 is stated with M, kappa, E13 and no words (see G2).

## 8. Verdict: major revision

The mathematics is correct and the revision is one of framing and credit, not of proof; but it touches the title claim, abstract, introduction, prior-work section, Theorem 1's framing and the conclusion. The three changes that matter most:

1. **State that walk (1) is the walk of [14], eq. 5.15, in factorised form** (H W(p) H = U(-p3,-p2,-p1)), and that [14] already has the one-pass walk, its dispersion, its faster-than-one propagation and its propagation region. Remove "second walk" everywhere.
2. **Rebuild the paper around what is new:** the factorisation of [14]'s model as a Strang palindrome; the family U_d and Prop. 1; the sheared cones at the other degenerate points (Prop. 3, said in words, with the closed form for rational d); the first-order term 2d k1k2k3/|k|; the exact equality set, as a correction to the sentence in [14].
3. **Read Dellar, Lapitski, Palpacelli and Succi (2011) and D'Ariano-Perinotti (2014) before resubmitting**, define "isotropic" against the existing usage, and settle or clearly pose sup|v| for 0 < |d| < 1/2 (numerically it equals Prop. 3's value).