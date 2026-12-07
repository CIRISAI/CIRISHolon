# Blind referee report: "Three copies of every word and one read: the democratic mass matrix on a tripled walk"

## Verdict: MAJOR REVISION

The algebra holds. Proposition (Rank one) is correct line by line: the matrix element, the class phase
l = -sigma = 2 sigma mod 3, the half-integer sign that factors as (-1)^a (-1)^-b, the eigenvalue 3f and the
first-order loss. I rederived 2p f(1 - f cos^2 theta) from the two Kraus operators and get the 3f substitution.
T1, K-T and K-OBS are correct; I checked the 1, 13, 13, 1 subgroup counts and the 4 invariant subgroups with the
paper's script, and the counting argument is sound. "Breaking exactly zero on the exact object" follows from T1 and
T2 at every order, once T2's proof adds the missing step (finding 5).

Every printed number I could recompute matches its record (list at the end). Three things keep this from minor:

1. **The headline count.** The paper calls the result a hit. The frozen stake says in so many words "It is not a
   hit" and lists "That K-RANK-ONE is a hit" among the things it does not claim. The read record also said "not a
   hit". The count was changed four hours later by a ruling of the author. The paper does not say any of this.
2. **The tan beta paragraph.** It presents tan beta = 55 as easing the mass tension. It leaves out that the same
   coupling then puts the top mass at 183.9 GeV.
3. **The 1,296 modes.** The abstract and Table 1 still count 1,296 modes as if they were many tests, against the
   paper's own "one point, repeated" paragraph.

## Findings

**1. Abstract; Section 4, "A hit under amendment 1"; Conclusion; Appendix A. MUST-FIX.**

*Problem.* `KEYSTONE1_STAKE.md` (eb0beede), section "Expected", says: "K-RANK-ONE is then a check of four
statements already argued ... **It is not a hit.**" Its section "What this stake does not claim" says: "That
K-RANK-ONE is a hit. It is a check of premises; the pattern it explains was known." `KEYSTONE1_READ.md` (89b52dec,
03:45) carried the same wording. `KEYSTONE1_RULING_2026-12-07.md` (c4fd0be4, 07:44) then reclassified it as a hit,
"a hit means we were right or converged", by a ruling of the research lead, who is the sole author.

The paper does say the amendment was written after both runs were seen. That disclosure is clear and appears in
three places. But it presents "counted as a hit" as if it followed from the amendment. In fact it rests on a second
post-hoc decision, which reverses the frozen stake's own sentence. "Each is a convergent finding, and each counts
as support" in the abstract has the same problem. The stake's drafter knew the democratic matrix when writing, so
reproducing it is not independent support.

*Fix.* In the abstract and in Section 4, state that:
- the frozen stake said "not a hit";
- the read first recorded "not a hit";
- the count was changed afterwards by the author's ruling.

Better still, drop "hit" and "counts as support" from the abstract. Describe the result as what it is: a computer
check, at one point, of statements proved on paper, which reproduces a known texture.

**2. Abstract; Section 6, "The reader". MUST-FIX.**

*Problem.* The paragraph says that at tan beta = 55 a scaling estimate of about 143 GeV falls inside the join's band
of 138.5 to 195.8 GeV. It omits the inherited third-family relation that Section 5 itself states: the same y_U
fixes m_t. `MASSES1_RESULTS.md` line 24 gives m_t = 163.8, 174.8 and 183.9 GeV at tan beta = 45, 50 and 55.

- At tan beta = 55 the top comes out 6.6% high. That is about five times the paper's own bar of 0.0129.
- At tan beta = 48.93, where the top fits, m_D = 98.7 GeV. That is further from the band, not closer.

So tan beta is not a free route: it trades the mass tension against the top mass. The estimate 0.601 x 0.732/0.535
is also linear in the low-scale y_tau, while y_U at unification is not linear in it. The paper says this is an
estimate; it does not say it is crude.

*Fix.*
- Remove the tan beta = 55 rescue from the abstract, or pair it with m_t = 183.9 GeV.
- In Section 6, state the top-mass cost next to it.
- Say that campaign 130 is staked at tan beta = 50 only.

**3. Abstract; Table 1 row AS1 (iii); Section 4. MUST-FIX (consistency) / SHOULD-FIX (substance).**

*Problem.* The "One point, repeated" paragraph is correct. Campaign 131's stake shows why: at L = 12 every sub-step
lies in the binary octahedral group, so cos^2 theta = 1/3 at all 1,296 modes and Gamma_1 has zero width. The
record's own range is [1.194707e-1, 1.194707e-1].

But other statements do not follow from it:
- The abstract still says "rates (Gamma, 0, 0) on 1296 of 1296 modes".
- Table 1 still prints "1296 of 1296 modes".
- Section 4 tests Gamma_1 against the envelope [0.109, 0.125]. The sharp prediction is 3f(1 - f) = 0.1197917, and
  the printed value sits 0.27% below it.
- The text says this residual "falls as h^2", but cites no evidence in this paper. The evidence is in
  `BREAK_RANK_ONE1_STAKE.md`: relative residuals of -2.68e-3, -1.85e-4 and -1.19e-5 at h, h/4 and h/16.
- Both boxes used are non-generic. L = 6 has no mode off the cone; L = 12 has a single spin angle. So point 3's
  dependence on theta is untested on U(3k), and the deciding check is really one number.

*Fix.*
- In the abstract and in Table 1, write "one point (cos^2 theta = 1/3), on every mode".
- Compare with 0.1197917 directly, and cite the h-scaling numbers.
- Recommend running a generic box (for example L = 10, 14 or 16) before any claim about the spin dependence.

**4. Section 4, "The branch"; claim point 2. SHOULD-FIX.**

*Problem.* "Points 1, 2 and 4 of the claim stand in the runs' own arithmetic" overstates what was run:
- **Point 4** says the offset sets the class and a one-cell shift moves it. Only one offset was run (class 0, place 0,
  d = +3). Point 4 stands on paper only.
- **"At every order in h"** (point 2): AS1 printed only first-order coefficients. Campaign 131's B3 row says the
  all-orders read "is owed".
- **AS1 (ii)** prints only the *smallest* off-diagonal modulus. "Every entry of the same size" also needs the largest.

*Fix.* Say "points 1 and 2, at first order, at one offset". Leave point 4 and the all-orders statement to the
paper's proofs. Print the max/min ratio of the moduli.

**5. Theorem T2 and its proof. SHOULD-FIX.**

*Problem.* The proof shows that the plane stays in one class. It does not show that the walk keeps a state in its
class, and "never touched" needs both. The step is true on U(3k): each sub-step moves x1 + x2 + x3 by 3 half-cells.
The paper never states it, apart from the remark that the 27 sublattices are "uncoupled".

Also, "On the record's own beat the same offsets give 0, 1, 2, 1, 2" is loose wording. The offsets there are one
third as large (0, 0.5, 1, 2, 2.5 cells).

*Fix.* Add one line to the proof: every sub-step of U(3k) changes the coordinate sum by a multiple of 3 half-cells,
so the class is preserved. Reword the remark about the record's beat.

**6. Premise R-ONE and the box (Table of premises; Proposition). SHOULD-FIX.**

*Problem.* The title says "mass matrix", but what is computed is a dephasing rate matrix. It is a positive
semidefinite loss rate, not a Hermitian term that changes the dispersion relation. Its scale is f = 1/(2L), so it
goes to zero as L goes to infinity: one plane in an infinite lattice gives no bulk mass. The paper says that it
reads no absolute mass, and that R-ONE is not derived. But it does not discuss the infinite-volume limit, or what a
"Dirac mass" proportional to 1/L would mean.

*Fix.* Add a short paragraph:
- the democratic object is a rate matrix;
- rank one survives as L goes to infinity, but the scale does not;
- an extensive read (a family of planes) would be needed for a mass.

Consider "rate matrix" in the title.

**7. "The ninefold". SHOULD-FIX.**

*Problem.* Nine heavy families and eighteen massless ones are called "a cost". With 27 copies of every word, the
light neutrino count is far above the LEP invisible-width value, N_nu = 2.984 +- 0.008. As it stands, the
construction is excluded by data until the ninefold is removed.

*Fix.* Say this plainly in the abstract's list of what the claim costs.

**8. Introduction "Whose results"; Section 4 "convergent finding". SHOULD-FIX.**

*Problem 1: the democratic form follows from Z3 alone.* The copy basis is related to the class basis by the
three-point discrete Fourier transform. So any Z3-invariant (circulant) matrix with one nonzero eigenvalue on the
trivial class is "democratic" in the copy basis. HHW's content is the S3_L x S3_R symmetry in the weak basis, which
is a stronger statement. For l = 1 and 2 the matrix is the phased form of Branco, Silva-Marcos and Rebelo. That is
already noted, but the abstract's "all-ones" holds only for l = 0. Say plainly that the agreement with HHW is the
rank-one circulant texture, not the S3 x S3 dynamics.

*Problem 2: missing prior art.*
- "The heavy family is where the localized object sits" is close to Dvali and Shifman, "Families as neighbors in
  extra dimensions", Phys. Lett. B 475, 295 (2000), hep-ph/0001072.
- It is also close to rank-one Yukawas from a brane-localized Higgs. Mirabelli and Schmaltz on split fermions are
  worth checking.

*Fix.* Cite these, and state the circulant point.

**9. Section 6, campaign 131; abstract; Appendix A. SHOULD-FIX.**

*Problem.* The regimes listed (three equal for N <= 18, three unequal for 19 to 511, rank one from 512) come from
the frozen `BREAK_RANK_ONE1_STAKE.md`. That stake also says, on paper:
- long-time masses are equal at every drift period;
- the regime boundaries are artifacts of the read window of beats 64 to 512;
- B7 gives no hierarchy.

The paper presents the regimes as if they were physics. Also:
- The abstract says campaign 131 is "owed", while Section 6 says it is frozen and not yet run.
- Appendix A does not list `BREAK_RANK_ONE1_STAKE.md` (13ffec5b).

*Fix.*
- State that the regimes depend on the read window and that the long-time rates are equal.
- Make the abstract and Section 6 agree on campaign 131's status.
- Add the record to Appendix A.

**10. Line N and Section 6, the units of the light masses and of K. SHOULD-FIX.**

*Problem: the light masses compared are not on the same footing.* 0.667 meV (`MASSES1_RESULTS.md` line 36) already
includes the running factor R_kappa = 0.824 and v_u = v sin beta. Unrun at M* = 1.35e16 GeV it is 0.810 meV. The
paper puts 0.667 meV (run) beside 0.582 meV (unrun) in one sentence. It also explains the factors 3.4 and 3.845 "by
M*" alone, when the difference is M* and R_kappa together: 0.5827 x (1.8767/1.35) x 0.824 x 0.9996 = 0.667.

*Problem: K is used under three conventions.*
- 2.864 for the join is m1/m* without sin^2 beta (2.86428).
- 0.74466 for rank one includes sin^2 beta.
- The script uses both 2.86470 and 2.86423.
- 205.05 GeV = sqrt(m1 M1) carries sin beta implicitly; 104.574 = y v does not.

All of these effects are at or below 0.04%, but the conventions should be one.

*Fix.* Label 0.667 meV as "at low energy" and fix the explanation of 3.4 against 3.845. Pick one K convention.

**11. Table 2 (Line Q). NOTE.** The charged ratios use Standard Model running. The rest of the paper works at large
tan beta in the supersymmetric case. The stake itself has a "regime" paragraph saying that ratios at the record's
own point are owed. Carry that sentence into the paper.

**12. Section 7, Verification. NOTE.** "The stake's bar eps <= 0.1134 against sqrt(0.0129) = 0.1136, a rounding in
the stake" has the rounding the wrong way round. (174.79 - 172.57)/172.57 = 0.012864, and its square root is
0.11342, so the stake's 0.1134 is the exact value. The 0.1136 comes from the rounded 0.0129. Reword.

**13. Disclosure. NOTE.**
- `KEYSTONE1_AMEND1.md` records that THREE-FAMILIES-1 had a print-only change ("matched as ... j = 0") made after the
  first run, followed by a full rerun of gates and read (a00e0fe2). The Disclosure should mention this.
- At L = 6 the instrument printed AS1 (i) and (ii) as "true" with zero modes, and the off-diagonal as "inf". That is
  vacuous truth. Say that the empty point was not merely empty but passed vacuously, and that the instrument
  should refuse to report on an empty set.

**14. Table 1, AS1 (iii) margin. NOTE.** By T2 the two zero classes are exactly zero. They print at 92% of the zero
bar, which is about 92 times the floor phi. That is presumably round-off amplified by the division by h and by the
Richardson step. Explain it, or print the unscaled loss; otherwise readers will read the 8% margin as a near-failure
of a theorem.

**15. Clarity. NOTE.** The programme's vocabulary is used without enough gloss for a journal reader: "hit", "NOT READ
on form", "the record", "plant", "word", "place", "beat", "join", "reader". Also, Section 1 says a "family" is used
in one sense, while the abstract says "one massive family and two massless", which reads as physical generations.
Add a one-paragraph glossary of the scoring terms, and keep "family" consistently qualified.

**16. Credit and bibliography. NOTE.**
- The prior-art list is generous, and its reading depth is disclosed honestly.
- The citations I spot-checked (HHW, Fritzsch, Koide 1983, Kaus-Meshkov, Tanimoto, BSR, Fritzsch-Plankl,
  Fritzsch-Xing, Cabibbo, Wolfenstein, HPS, DHVW, IKNQ, KNPRR, BGG, dMKR, FN, GST, King, Arkani-Hamed-Schmaltz,
  Weinberg, Barr-Zee, Balakrishna, Dobrescu-Fox, BDH, BCPT, Golterman, PDG 2024, NuFit 6.0) have plausible volume
  and page data.
- I did not verify arXiv:2510.01312.

## Verified

**Script.** `check_keystone.py` runs and every check passes.

**Algebra and counts.**
- The rank and spectrum (Gamma, 0, 0) for l = 0, 1, 2.
- K-OBS: 1, 13, 13, 1 subgroups; invariant orders 1, 3, 9, 27; 9 of order 9 miss the diagonal, none invariant.
- The phase rule for integer and half-integer sigma.

**Numbers I recomputed.**
- 3f(1 - f) = 0.1197917; the envelope [0.109375, 0.125]; 1/(1 - 3f) = 1.333 and 1.143.
- Neutrino column of Table 2: m2 = 8.966 meV, m3 = 50.160 meV; ratios 0.1787 and 0.0447; squared ratio 0.0320;
  log ratio 1.80.
- Log ratios 2.11, 1.75 and 2.89; the spread of 16.0.
- |Vcb|^2 + |Vub|^2 = 1.70e-3.
- 104.574 GeV; 1.961; K 0.74466 and 0.7450; 3.845; 3.359.
- Band ratios equal to sqrt 2 at tan beta = 45, 50 and 55; 143.1 GeV.

**Records.** Every quoted value matches its source:
- `read-a_L12.txt`, `read-a.txt`, `g0.txt` (phi);
- `three_families1/READ.txt` (T, C-TRIVIAL-TASTE, 324, 27, 972, 13/13);
- `first_heat2/RUN.txt` G-E3 (205.050206 GeV);
- `JOIN_INPUTS1_RESULTS.md` (172.4 to 243.8 GeV);
- `FRAME_JOIN1_STAKE.md` (m* = 0.7825 sin^2 beta);
- `RANK_JOIN1_STAKE.md` R7 and R8 (138.45 to 195.79, 212.5 to 300.5, 0.822, 98.71, 0.582 and 0.480 meV);
- `MASSES1_RESULTS.md`.

**Commit order.** The timeline matches Appendix A and the Disclosure: the stake at 12-06 21:09; MOVING-READ-1
amendments 1 and 2 at 01:41 and 01:44; the L = 12 record at 01:44:53; KEYSTONE amendment 1 and the read at 03:45;
the ruling at 07:44.
