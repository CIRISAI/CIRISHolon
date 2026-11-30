# STABFID-6 draft 2: adversarial review (before any freeze)

Reviewer: a reader not anchored on the draft. Reading and pure arithmetic only: no build, no scheduler, no GPU. Every numerical
check below is algebra or at 1, 2, 3 qubits; nothing was computed, estimated or looked up for a 4-qubit state's fidelity. One
BOUND that holds for every 4-qubit state is derived from the paper's own inequalities (section 0 below). It depends on n = 4 only
through F_4 = 1/4. I flag it because it narrows where a violation could sit; it is not a minimisation and not a candidate's value.
If the lead judges it a blinding breach, the lead should say so before arm B is frozen; I think it is not, and it is needed to
review the plant.

## 0. Is the question already settled by a short argument? No. But the window is narrow, and the draft does not know it.

Source: BBCCGH, local text `scratchpad/pdf/webfetch-1796006027751-6wq1p0.txt` (the Quantum / arXiv v2 text) and `...oi11sw.txt` (arXiv v1).

- **Definition 9** (v2 lines 2497-2503, both versions): "For any n-qubit state |phi> define F_m(phi) = 2^{-m/2} max_{Pi in S_{n,m}} <phi|Pi|phi>, m = 0..n"
  where S_{n,m} is the set of stabilizer projectors with Tr[Pi] = 2^m. "Let us say that phi is stabilizer-aligned if F_m(phi) <= F_0(phi)
  for all m." F_0 = F. F here is the SQUARED overlap, 2^{-m/2} is the normalisation, and rank is 2^m (m = n is the identity).
- **Theorem 5** (v2 2508-2514; v1 2322): both halves as the draft uses them, converse strict: "Conversely, suppose phi is not stabilizer-aligned ... Then F(phi (x) phi*) > F(phi)F(phi*)." Its proof (Lemma 10) uses F(phi (x) phi*) >= F_m(phi)^2 > F_0(phi)^2; at n = 4, m = 4 the witness is the maximally entangled pair, giving F(phi (x) phi*) >= 1/16, strict exactly when F_0 < 1/4. Correct as the draft uses it.
- **Lemma 11** (v2 2689, proof 2698-2745): "For any quantum state psi we have F_m(psi) <= F_0(psi) for m = 1, 2, 3." Stated for every n. **Corollary 3**: n <= 3 aligned. **Corollary 4**: F_0 >= 1/4 implies aligned.
- **Numbering.** Theorem 5 is the alignment theorem in BOTH arXiv v1 and v2. **Theorem 3 is the rank lower bound for |H>^{(x)n}** (Eq. 109, v2 line 2196). The repository's "Theorem 3" (`conformance/rank/STAB_ALIGN_PREREG.md:54`, `STABFID45_PREREG.md:43`, `STABFID45_RESULTS.md:109`) is a mis-citation. It needs a dated CORRECTION note, not a quiet fix. The draft's Section 6 "Theorem 5" is right. The paper has no appendix (v2 ends at Section 7, Acknowledgements; Section 6.4 is extent multiplicativity for factors of at most 3 qubits and says nothing on 4 qubits).
- **Direction of the n = 4 criterion is correct.** F_4 = 2^{-2} <phi|I|phi> = 1/4 (the only rank-16 stabilizer projector on 4 qubits is I). Lemma 11 gives F_1, F_2, F_3 <= F_0 directly. So aligned iff F_0 >= 1/4. The draft's own derivation (draft section 0.3 (iii)) has the right sign (F_0 >= p F(psi_P) >= p 2^{-m/2} = F_m) but is unnecessary: Lemma 11 states it for all n. Cite Lemma 11, drop the code-space argument.
- **Off-point check, n = 1.** Eq. (154) gives F_0 >= 2^{-1/2}(1 + 1/sqrt3) F_1 = 0.78868 with F_1 = 2^{-1/2}. The true one-qubit minimum, at the face state, is (3 + sqrt3)/6 = 0.788675 (the paper's own figure 7 and the extent 2/(1 + 1/sqrt3) at Eq. after 161). They agree to 6 digits, so the normalisation (2^{-m/2}, squared overlap) and the direction of the inequality are right, and the m = 1 step is TIGHT. Counts at n = 3: 63*2 + 315*4 + 135*8 = 2,466 projectors of rank < 8, matching the record; at n = 4: 510 + 21,420 + 91,800 + 36,720 = 150,450 (rank < 16), matching `STAB_ALIGN_PREREG.md:42`. (That file also says "150,400" at line 54: a typo to correct.)

**The bounds that hold for every 4-qubit state (pure algebra, from the paper's Eq. 151 and the 3-design property):**

1. *Paper chain.* Eq. (151): F_{m-1} >= c_m F_m, c_m = 2^{-1/2}(1 + 1/sqrt(2^m + 1)). c_1..c_4 = 1.1154, 1.0233, 0.9428, 0.8786. Product of the first three = 1.0761 (the paper's 1.076, Eq. 156). Including m = 4 (n = 4, F_4 = 1/4, Pi = I): **F_0 >= 0.9455 * (1/4) = 0.2364 for every 4-qubit state.** The paper's technique stops at m = 3 because the fourth factor takes the product below 1, by 5.5 percent.
2. *3-design.* The 36,720 stabilizer states are a projective 3-design in d = 16: sum_s p_s = 2,295, sum_s p_s^2 = 36,720 * 2/(16*17) = 270, sum_s p_s^3 = 36,720 * 6/(16*17*18) = 45, for every state. Hence max_s p_s >= 45/270 = 1/6. Weaker than (1). It does NOT reach 1/4 and is consistent with every p_s < 1/4, as the draft says in 4.5.
3. *A necessary condition for a violator (from Lemma 11 at m = 3).* F_3 = 2^{-5/2}(1 + max_P |<P>|) <= F_0 < 1/4 forces max over the 255 non-identity Paulis of |<P>| < sqrt2 - 1 = 0.4142, while sum_P <P>^2 = 15 forces it to be >= 1/sqrt17 = 0.2425. A violator is nearly Pauli-flat. Likewise F_2 < 1/4 forces, for every commuting independent pair, 1 + <P1> + <P2> + <P1P2> < 2 for every sign choice.

So: not settled by a two-line argument (the known bounds give F in [0.2364, 1/4) for a violator, not an empty set), arm B is not empty, and the draft's priors and plant were written without this window. Both consequences are in findings B1 and M4.

---

## BLOCKING

### B1. The planted hole is deeper than any real hole can be, so B14's "shown able to find a planted hole of comparable kind" is unsupported (draft sections 5 PB1, 3 G14, 6 branches B14/B15, 7). M-PLANT-OBS.

- PB1/G14 remove every stabilizer state with p >= 0.2 against a seeded phi0, so the reduced set has F_red(phi0) < 0.2. By section 0 bound 1, **no 4-qubit state has F < 0.2364 against the FULL set**. The plant's depth (below 0.2, margin >= 0.05 under the threshold) is outside anything the real question can contain, whose depth is at most 1/4 - 0.2364 = 0.0136 in F, i.e. at most 0.5 - sqrt(0.2364) = 0.0139 in amplitude.
- Width: phi0's guaranteed ball (amplitude is 1-Lipschitz in the state's norm) has radius >= 0.5 - sqrt(0.2) = 0.0528 for the plant, at most 0.0139 for a real violator. In 30 real dimensions that is a volume ratio of order (0.0139/0.0528)^30 = 4e-18. The Lipschitz ball is only the guaranteed core, and descent funnels are wider, but the plant is easier by an unquantified and possibly huge factor. A minimiser that finds it says nothing about a hole of depth 0.001.
- **The smoothing bias is larger than the window.** The final sharpness is beta = 500, and (1/beta) log sum exp(beta p) overshoots max p by up to ln(M)/beta for M near-active states: ln(300)/500 = 0.011, ln(36,720)/500 = 0.021. The window to resolve is 0.0136 wide. Everything then rests on "a polish on the active set", whose algorithm, tolerance and stopping rule are not written (draft 4.3, one clause). A plant with a 0.05 margin cannot reveal that this stage is too coarse.
- **The hit criterion is one start in 4,096** (G14: `Pw = yes` iff at least one Haar start certifies). One hit in 4,096 estimates a per-start success rate near 2.4e-4 with a huge interval, and the staked search then has about a 63 percent chance (1 - e^{-1}) of finding a hole of the same funnel size. Calling that "evidence" in B14 is not licensed.
- One phi0 is a placement lottery (M-PLACEMENT-LOTTERY): the funnel depends on which states were removed.
- Even a depth-matched funnel plant only calibrates funnel-shaped holes. A real violator could be a needle. B14 must say so.

**Required changes.**
(a) Replace the single plant by a depth ladder, thresholds t in {0.20, 0.23, 0.24, 0.245, 0.2475} (remove states with p >= t; F_red(phi0) < t by construction), several independent phi0 per rung (at least 8, seeds disjoint from 1..4096 and from the R-B2 seeds), each rung's removed count stated (about 36,720 (1 - t)^15, giving roughly 1,290 at 0.2, 540 at 0.245, 510 at 0.248). Rungs t below 0.2364 are labelled "deeper than any real hole" and may not be used for the B14 wording.
(b) Define power before the run as a hit RATE per rung (hits / starts) and state in advance the rate the B14 wording requires. The number must come from arithmetic, not from the read: e.g. B14 requires that at the shallowest rung t >= 0.2364 + (a stated margin) at least a stated fraction h* of starts hit, with h* chosen so that 1 - (1 - h*)^{N_starts} >= 0.95, i.e. h*·N_starts >= 3. Otherwise the outcome is B15.
(c) Write the polish: algorithm, tolerance, iteration cap, and the final resolution it must reach (at least 1e-4 in F); state that the objective's own bias at beta = 500 is up to 0.02 and is removed by the polish, and test the polish by its landing on the rung t = 0.2475 plant.
(d) Add the sentence to B14 and 4.4: "calibrated on funnel-shaped holes of depth d; a needle-shaped hole would not be found by this evidence."
(e) What happens if Pw is no at the ladder is fixed now: the staked search is still run (as B15 if silent), and any retuning of the minimiser is a dated amendment committed before the staked run, with the ladder re-fired. Without this, the G14-before-staked ordering invites tuning against the plant.

### B2. Arm A's branches are inconsistent with its gates: B5 and B6 are unreachable, B2 is dead, and B4 (the budget branch) is unreachable as written (draft sections 3 G1(b), G6, G8; 6 branches; 8.2 last sentence).

Enumerate the 24 outcomes X x W x V x C.
- **G1(b)** says the instrument's argmax overlap "equals the claim EXACT", with "Kill: any of (a) to (c) fails". G1 is inside X. So V = greater or V = less already sets X = fail, hence B1 (NOT ESTABLISHED, nothing banked), never B5/B6. B5 is defined as the finding that CONTRADICTS a theorem: the single most informative outcome of arm A is swallowed by a gate failure and loses its name. Likewise W = "G1b verified" is implied by X = pass, so B2 can never fire.
- **B4** (SAMPLED: budget spent, some k = 10 flats not run) requires X = pass, but **G6** demands device-executed coverage equal to the closed form for k = 11, 10 AND 9, and G8's tau bar is per sector. A run that stops on budget fails G6 by definition, so X = fail, so B1. The defined overrun branch is not reachable.
- If the witness's flat (a k = 10 sector flat, 3 + 3 + 4 support) is among the unrun flats, the instrument's argmax is below 81/512 legitimately, and that outcome is exactly V = less, "impossible, an instrument bug" (B6). The run order in 8.2 ("then the 118 flats of k = 10 in a seeded order") makes this likely.

**Required changes.** (a) Remove "equals the claim" from G1(b): G1(b) checks only that the instrument's argmax is certified a stabilizer state with the exact overlap the instrument reports. Move equality to V. (b) Define V over the sectors completed, as "completed-maximum vs 81/512": equal / greater / less-with-witness-sector-unrun (a new value, which is the B4 case) / less-with-witness-sector-complete (instrument bug, B6). (c) Run the witness's orbit (known from G1a: arm A is not blind) FIRST, before anything else in k = 10. (d) Rewrite G6 and G8 as per-sector gates for sectors RUN TO COMPLETION plus an accounting line (executed + listed-unrun = closed form EXACT) for the rest. (e) B5 must read X-pass-with-V-greater and be reachable. Rerun `prereview_check.py`'s enumeration on the corrected table.

---

## MAJOR

### M1. The cost-law bar kills a correct run (draft G8, SA-T, section 8.1).
G8 puts tau in [0.5, 2.5] inside X, so tau outside is B1 "nothing banked", though tau says nothing about whether 81/512 is right. The draft's OWN uncertainty already reaches the bar: R_10 in [2.4e11, 3.6e11] against the 3.2e11 used, times rho in [0.5, 1], gives tau up to (3.2/2.4)/0.5 = 2.67, which lies in the stake's uncovered gap (2.5, 2.7). The table row "spill: tau in [3.0, 4.0], rate falls to a third of K = 10's or less" needs rho about 0.25 to 0.33, outside the draft's own stated range rho in [0.5, 1] (rho = 0.5 gives tau = 2.0, inside LAW_HOLDS). And PT's held-out 0.82 and 1.35 test the K = 8, 9 rates, not the K = 11 extrapolation, which is the quantity at risk. Fix: tau is a REPORTED outcome with its own stake (LAW_HOLDS / LAW_BROKEN and a middle region for 2.5 to 2.7 so no outcome is unassigned); remove it from X; the hard limits that stay in X are the launch cap, host memory and idleness. Rewrite the spill row's reads to the range the draft's rho supports, or widen rho to the range the row needs.

### M2. A candidate that passes G12 on the instrument's set but fails the full-set verifier has no branch (draft G16, section 6 arm B).
G16 labels it an ARTEFACT, but V = "certified iff at least one candidate passes G16, else none" makes it V = none with X unspecified, i.e. possibly B14 "no candidate certified, evidence". An artefact can only arise from a faulty enumeration or certifier; G11 and G12 exist to make that impossible, so its occurrence is an instrument failure and must be X = fail, B11. State it in G16 and in the branch text. Also G11's "two sets of amplitude vectors agree as sets" must say "modulo global phase, after normalising the first nonzero amplitude to a power of i or its canonical form"; as written equality of sets is false for any pair of independent enumerators.

### M3. Arm A: justification, separability, the budget slot (draft sections 8.2, 11, 12).
- 1.5e5 GPU-seconds (central; 1.2e5 to 2.2e5, and up to about 3.7e5 at tau = 2.5) is spent on a value the draft itself says is theorem-forced and "claims nothing new in mathematics" (section 10). The draft's reason is "reach record". That is a legitimate stake, but it is the lead's call, and the draft says nothing in its own words about why the k = 10 sector (four fifths of the cost) is worth running exhaustively when the witness-flat orbit, T11c at k = 11 and the plants already test the instrument at the new size. State the choice: exhaustive reach (B3) versus witness-plus-sampled (B4), and who decides.
- `B_A` is a SLOT. The branch B3 versus B4 depends on a number not yet fixed: that is a freeze-blocker, not a detail.
- "The cost model closes against the record" (8.2) is not an independent check: it re-uses the same measured rate that fitted the law (n = 10: 1.34e10 tasks in 85.4 s). Say so.
- **Separability.** B needs no GPU, is blind, cheap and not affected by A. The draft ties them in one freeze, one `stabfid6_verify.rs`, one X-like structure, one CAMPAIGNS paragraph (the paragraph's "Alongside it" line couples them). A K = 11 kernel at its first run will very probably need an amendment; that would touch a file in which B's blind stake is already frozen. **Split into STABFID6A (arm A) and STABFID6B (arm B)**, freeze and run B first. They share only the Rust alignment/enumeration code: put that in the engine crates before either freeze and cite its commit.

### M4. The window [0.2364, 1/4) is not in the draft, so its priors and its reading of results are miscast (draft 4.4, 4.5, 7, 10, 11). M-OPTIMUM-AS-VALUE, M-WORD-NAMES-THE-WRONG-QUANTITY.
- Section 7's argument ("typical value about 0.50, the threshold is half of it, needs depression far beyond random") is about random states, which section 0 bounds shows is the wrong comparison: the real constraint is that a violator needs F within 5.5 percent of a universal floor. Write the proved window into 4.4, 4.5 and 10.
- The reported "lowest F found" is an upper bound on the true minimum; the report must carry BOTH ends: "the true minimum lies in [0.2364, lowest found]" (the proved lower end is a paper-derived bound, not an estimate). Without the lower end B14 reads as "the minimum could be anywhere under the found value".
- Section 4.5 (feasibility of a proof) quotes the Lipschitz covering count (about 4e39 cells at margin 0.1) as the reason a covering is infeasible; at margin 0.0136 it is far worse, which is the right sentence to add. It also says "the moment identities (a 3-design) ... do not prove it": say what they do prove (F >= 1/6) and the chain bound (F >= 0.2364).
- Use bound 3 (max|<P>| < sqrt2 - 1 for a violator) as a cheap pre-filter and as a structural description for the slot's candidates (Pauli-flat states).

### M5. The derivation and the numbering (draft 0.1, 0.3, G10, section 12). Resolved by reading; the draft must be corrected.
- Replace the derivation in 0.3 by "Lemma 11 gives F_1, F_2, F_3 <= F_0 for every state; F_4 = 1/4; hence aligned iff F_0 >= 1/4." Its kill rule in G10 ("the derivation of 0.3 is wrong") is a test of a published lemma; keep G10 as a test of `stabalign.rs`, not of the criterion, and say a failure means a bug in the implementation or the paper's Lemma 11, whichever the reader decides first.
- "Theorem 3" in three repo files is wrong in v1 and v2; record a dated CORRECTION beside each (STAB_ALIGN_PREREG.md:54, STABFID45_PREREG.md:43, STABFID45_RESULTS.md:109), appended at the end of each cited file (the "append, do not insert" rule).
- The draft claims the n = 4 reduction is "ours, not found in print": it is Definition 9 plus Lemma 11 plus F_n = 2^{-n/2}; say "a restatement of Corollary 4 and its converse at n = 4" (the draft's own section 10 already refuses novelty, make 0.3 consistent).

---

## MINOR

- **m1 (R-B3, draft 4.2c and section 6 intro).** "A state on <= 3 qubits tensored with one qubit has F >= 1/4, 2 + 2 has F >= 1/4; they sit exactly ON the threshold in the worst case" is false. By the paper's chain, a one-qubit F >= 0.7887, two-qubit F >= 0.5705 (Eq. 155), three-qubit F >= 0.380 (Eq. 156 times 2^{-3/2}). So 3 + 1 >= 0.30 and 2 + 2 >= 0.325, strictly above 1/4. The strict bar is still right; delete the "on the threshold" sentence (it makes the threshold look reached by simple products).
- **m2 (G14 seeds, section 5 PB1).** phi0's seed must not coincide with any start seed (a start equal to phi0 finds it trivially). "At least 1 state at p >= 1/4 against the full set" is stated as if guaranteed; it is an expectation of about 491. Add a gate: the exact certifier reads phi0 NOT below 1/4 against the full set (if it ever did, the plant is a genuine finding and goes to B12).
- **m3 (budget arithmetic, 4.3).** The families sum to 4,096 + 4,096 + 9 + 9 x 64 = 8,777 starts, plus the slot, against "at most 8,200 starts". Correct the budget line or the families.
- **m4 (P1 on T11, draft 5).** The earlier three firings were in sectors containing the witness (n = 6, 9, 10: 36 to 38, 216 to 218, 400 to 402). For T11 the k = 11 sector does not contain the witness (k = 10); the "rises by exactly 2" needs a maximiser whose y = 0 term opposes the sum, which is not derived on paper for T11, only for T11c. State P1's fail rule as "faulty maximum equals clean" on T11c only and report T11's reading, or derive it on paper for T11 (M-PLANT-OBS). The stake text should also say "differs", not "rises", since a drop is also detection.
- **m5 (P and branches B13, B16).** `P` (a written proof checked by a reader) is not an outcome the instrument produces (the draft's own 4.5 says so). It makes the outcome space depend on an external event. Take B13/B16 out of the campaign branches and put them in a separate "if a proof is supplied" note, or keep and say the campaign's verdict is read with P = no.
- **m6 (`new_files` block).** The block lists bare names (`STABFID_PRIOR_ART.md`, `holon-gpu/src/stabfid6.rs`, `stabalign.rs`, `stabfid6_raw.jsonl`, `stabfid6_verify.rs`, `stabfid_orbit.rs`, `stabfid_min.rs`) beside the full paths. They satisfy check (d) for the prose's bare mentions by declaring non-files; give the prose full paths and declare only real paths. `STABFID_PRIOR_ART.md` is declared as a new file at root; its intended place is `conformance/rank/`. I ran `prereview_check.py` on the draft in a scratch directory: checks (a) to (c) raise nothing; every refusal is check (d), because the cited files are not in the scratch tree. It must be re-run from `conformance/rank/` in the repository, which I did not do.
- **m7 (symbol).** Section 4.5 uses m for both a margin and the projector rank (F_m); rename the margin.
- **m8 (slot, 4.2).** The candidate slot may only be filled BEFORE the first minimiser run and by a reader who records which papers they opened; entries added after any minimiser result make the lowest-found state a selected one (M-FIRST-HIT-TAKEN). Papers 2503.04101, 2602.23687, 2410.21215, 2610.41808 are unopened by the screen; the rule in 0.4 (stop and report) must also name who reads them.
- **m9 (CAMPAIGNS paragraph, section 11).** Place it after the freeze, not before (M-REVIEW-AFTER-THE-MERGE in spirit: it states the campaign's win condition in the voice of a result).

---

## Checks that came out right (so they need not be rechecked)

- Counts: |S_4| = 36,720 = 16 * 2,295 = 2,295 Lagrangian subspaces x 16 signs; 150,450 projectors of rank < 16; 2,466 at n = 3; |G| = (6^2 * 2) * 120 = 8,640; k = 10 sector has 4,094 flats and **118** orbits (4 weights x 4 weights unordered = 10, x 6 = 60, minus the zero vector = 59, x 2 values of t = 118); [11,9]_2 * 4 = 2,792,108, 2,792,108 / 8,640 = 323.2; the k = 11 sector's 2 x 4 x 34 = 272 graph classes, sum of orbits 2 * 8 * 1024 = 16,384, 31 inter-block bits, 16,384 * 2^31 * 2^21 = 2^66; R_11 = 351,507,016,513,635,840,000, enumerated 319,527,438,074,681,229,312 and pruned 31,979,578,438,954,610,688 add up exactly, and sum_k [11,k] 2^{11-k} 2^{k(k+3)/2} = |S_11| = 360,118,938,418,219,918,080,000 (all recomputed by me with integer arithmetic).
- Cauchy-Schwarz: for a +-2^{-n/2} target, F_k <= 2^{k-n}; k <= 8 gives <= 1/8 < 81/512, so only k = 9, 10, 11 are searched. 576^2 / 2^21 = 81/512; 574^2 and 578^2 as stated.
- The law's two held-out readings: 0.82 (n = 9, k = 9: 1.414 s against 2.684e8 * 2048 / 3.2e11 = 1.72 s) and 1.35 (n = 10, k = 8: 8.745 s against 6.48 s) are reproduced.
- Gaussian-rational claim: F = max_s p_s is continuous, scale-invariant, so {F < 1/4} is open in projective space and contains a vector of Q(i)^16 iff it is non-empty; stabilizer amplitudes are 2^{-k/2} times units of Z[i] up to a global phase, so `4|z|^2 < 2^k ||v||^2` is the exact test with no square roots; |v_x| <= 2^20 keeps every value under 2^50 (u128 is ample).
- Branch tables: arm B's 16 outcomes land in exactly one of B11 to B16 (8 pass-combinations: B12 two, B16 two, B13 two, B14 one, B15 one); arm A's 24 outcomes also land in exactly one branch. The flaws are semantic (B2), not combinatorial.
- Arm A's honesty: only the instrument is staked; B3 licenses no new mathematics. M-OPTIMUM-AS-VALUE is respected in 4.4 and 10 (the lowest F found is an upper bound; "minimum" is withheld); "multiplicative" is withheld from B14.
- Rust-only: every verdict path (certifier, enumerations A and B, G10, plant constructors, minimiser) is in `stabfid.rs`, `stabalign.rs`, `stabfid_min.rs`, `stabfid6_verify.rs`. Python appears only in `Audit/prereview_check.py` and `Audit/prereg_audit.py` (the house gates, not on a verdict path) and in the ported-from method B of G2, which the draft says is ported. The one open item is the CUDA C device code, which the draft already names as the lead's ruling (section 12).
- The seven misfits of 2026-11-29: M-OPTIMUM-AS-VALUE (see M4: exposed until the lower end is reported); M-INSTRUMENT-NOT-THE-STATEMENT (not exposed: arm B's instrument is the complex 36,720-state set that the statement names, and arm A's real-state reduction is valid for a real target); M-SOLVED-THEN-PREDICTED (not exposed: arm A's value is not predicted, the draft says it is forced; but G1(b) turning "equals the claim" into a gate is the same structure in miniature, B2); M-WORD-NAMES-THE-WRONG-QUANTITY (F is the squared overlap throughout and PB1's "overlap >= 0.2" is p, so it is right, except the m symbol clash m7); M-ABSENCE-CLAIMED-OF-A-STRUCTURE (hedged as "I found no", scope stated, m8 asks who opens the unopened papers); M-NORMALISATION-OPEN (closed by the n = 1 check above); M-REVIEW-AFTER-THE-MERGE (not exposed by the draft; m9 asks to keep it so).

---

## Recommendation

**Do not freeze as one document. Freeze arm B after B1, M2, M4, M5, m1 to m3, m5, m6, m8; freeze arm A separately after B2, M1, M3 (including the budget `B_A`), m4, m6.** The question arm B asks is not settled by any short argument I can derive (the known bounds leave a violator in [0.2364, 1/4)), but the draft's plant is calibrated on a hole that cannot exist, which would let B14 be reported as evidence it is not.

---

# Second pass, 2026-11-29: `STABFID6B_PREREG_DRAFT.md` (draft 3), read as a stranger

## A. Status of each first-pass finding

| finding | status | where | note |
|---|---|---|---|
| B1(a) depth ladder, centres, disjoint seeds, counts | FIXED | G7, PB1 | counts recomputed: 36,720(1-t)^15 = 1,291.97 / 728.2 / 598.6 / 542.1 / 515.8 at t = 0.20 / 0.23 / 0.24 / 0.245 / 0.2475, so 1,292 / 728 / 599 / 542 / 516 is right. Coherent with a rung: it is the expected number of states with p >= t against a Haar centre (exact tail), recorded exactly per centre. F_red(phi0) lands just under t (the next-lower state sits about 1e-4 below). |
| B1(b) power as a hit rate with a floor | FIXED WRONGLY | G7, SB-P | arithmetic h* N = 3 is right (1 - e^{-3} = 0.9503) but the inference is not; see C1. |
| B1(c) polish written and tested | FIXED IN PART | 4.3(ii), G5 | written, but under-specified (C3) and the test is weak or a tautology (C4). |
| B1(d) B14 wording "funnel-shaped, depth named" | FIXED | B3, section 9 | 0.20 and 0.23 are barred from the wording: G7 says so, `Pw` ranges over {0.2475, 0.245, 0.24, none}, B4 says "no rung of depth within the window". I found no place where they leak into the evidence wording. |
| B1(e) what if power fails | FIXED, with one comment | G7 last sentences, B4 | defined and honest (C7). |
| B2 (arm A) | out of scope | | |
| M1 (tau) | out of scope | | |
| M2 artefact -> X = fail; sets modulo phase | FIXED | G10, G2, outcome-space paragraph | |
| M3 | out of scope (split done) | | |
| M4 window in 1.2/1.3/7, interval reported | FIXED | 0.2, 0.3, 1.2, 1.3, 7, B3 | |
| M5 Lemma 11 cited, G1 as a test of `stabalign.rs`, restatement, CORRECTION noted | FIXED | 0.1, G1, 9, 11 | the CORRECTIONS are said to be done "separately": the freeze must wait for them, or the note must be cited by commit. |
| m1 product bounds | FIXED | section 3 | 3 + 1: c1c2c3 2^{-3/2} * 0.788675 = 0.30006 (>= 0.300 true); 2 + 2: (c1c2/2)^2 = 0.32569 (>= 0.3256 true). |
| m2 seeds, centre not a violation | FIXED | G7, G8 | |
| m3 start count | FIXED | 4.2: 4,096 + 4,096 + 2,048 + 585 = 10,825; evaluations 6.4e3 x 10,825 = 6.9e7, x 587,520 = 4.1e13; ladder 40,960 x 6.4e3 = 2.6e8, 1.5e14. |
| m5 proof branches | FIXED | note after B4 | |
| m6 new_files | FIXED (full paths) | | re-run check (d) in the repository. |
| m7 symbol | FIXED (g) | 1.3 | |
| m8 slot closed first, reader recorded | FIXED | G6, 0.4 | but G6 is not in X (C8). |
| m9 CAMPAIGNS after freeze | FIXED | section 10 | |
| m4 (P1 on T11), m5 (B13/B16) | n/a / FIXED | | |

## B. Arithmetic you asked me to recompute

- c_1..c_4 = 1.115355, 1.023335, 0.942809, 0.878605; product 0.945471; /4 = **0.2363678**. The draft's 0.94547 and 0.23637 are right to the digits shown, **but 0.23637 is ROUNDED UP** from 0.2363678. G1's kill ("F_0 below the chain, checked against 0.94547/4 *rounded down*") then names a number larger than the bound it claims to be (a state with F_0 = 0.236369, legitimately above the proof, would trip it). Use 0.23636 (or the exact rational floor 0.9454713/4 rounded down) in G1, 0.2, 1.1, B2, B3 and section 10. Minor but literal.
- Amplitude margin 0.5 - sqrt(0.23637) = 0.01382 (draft says 0.01379, from 0.2364); immaterial.
- **max |<P>| >= 1/sqrt17 = 0.24254**: derived. For a pure 4-qubit state sum over all 256 Paulis of <P>^2 = 16, so over the 255 non-identity ones it is 15 and the maximum of the squares is at least 15/255 = 1/17. **It holds for EVERY state, not only violators**; only the upper bound sqrt2 - 1 is a condition on violators (from F_3 <= F_0 < 1/4). The draft's "while sum <P>^2 = 15 forces it >= 1/sqrt17" is correct as a bound; "A violator is nearly Pauli-flat" is overstated: the condition is max|<P>| / rms|<P>| < 0.41421/0.24254 = 1.708, against about 3.5 for a Haar state. Say "much flatter than Haar", not "nearly flat". The m = 2 condition (1 + <P1> + <P2> + <P1P2> < 2 for every sign choice) is correctly derived (F_2 = <Pi>/2, Pi = (1+s1P1)(1+s2P2)/4). The Haar estimate 0.911^255 = 4.8e-11 is arithmetic on an independence assumption that the constraint sum <P>^2 = 15 contradicts; it is labelled "if independent", keep that label wherever it is repeated.

## C. New faults

**C1 (MAJOR). The power floor does not deliver the 0.95 the text attaches to it (G7, SB-P).**
- "h*·N = 3, so 1 - (1 - h*)^N = 0.95" holds if the TRUE per-start rate equals h*. A rung passes on a POINT ESTIMATE of 6 hits in 8,192. Six Poisson hits have a one-sided 95 percent lower bound of lambda = 2.62 over 8,192 starts, i.e. a true rate of 0.44 h*, for which the staked search of N = 4,096 finds a hole of that funnel with probability only 1 - e^{-1.31} = 0.73. A rung at its pass edge therefore licenses "power about 0.7 with 95 percent confidence", not "0.95".
- Either state the claim as the point estimate and call it that, or require enough hits for the lower bound: 11 hits give a lower bound of 6.17 >= 6 (rate 2.2 h*), 12 give 6.93. State which, with the arithmetic, before the run. Keep the 3-centre rule (it guards clustering, which the Poisson bound ignores; a clustered pass is overdispersed, so also report per-centre hits).
- The hole a real violator would be is one hole, not an average over centres. Pooled rate is the right estimator only if centres are exchangeable draws of the kind of hole; say so.

**C2 (MINOR). SB-P has an unassigned band.** Regions NO_POWER hi 0.5, POWER lo 1.0; the ratio takes the values hits/6 = 0, 0.17, ..., 0.83, 1.0; 3, 4, 5 hits (0.5, 0.67, 0.83) are in no region. The rule (hits >= 6) fails them. Set NO_POWER hi 0.99 (or lo 1.0 for POWER and hi 0.99 for NO_POWER) so every cell is assigned. Also the ratio r-hat / h* for the plant is `1/h* = 1,365.3`; "1365" fine.

**C3 (MAJOR). The polish is not specified well enough for two implementers (4.3(ii)).** They would differ on: the initial mu (not given), the stopping rule for mu halving (infinite retry if no decrease at a local minimum; do the 400 "steps" count rejects?), the QP solver's tolerance, tie-breaking of the active set, whether grad p_s is of p_s = |<s|phi>|^2/||phi||^2 on the 32-real vector projected to the 30-dim tangent space, and how an accept that decreases the maximum by < 1e-7 is counted. A prereg needs not bit-identical output but a frozen instrument commit; say that G5 and G7 are run at a named commit and state mu0, the mu floor (stop at mu < 1e-12 and record "stalled"), and what "step" means.
- **The cap of 128 largest overlaps is arbitrary and the structured candidates are where it can bind.** A generic minimax vertex in 30 variables has at least 31 active constraints; a state with a large Clifford stabiliser (the slot's Clifford-orbit and Barnes-Wall candidates, and the `Flat` family) has orbits of active stabilizer states of hundreds to thousands. With more than 128 active the model cannot see the others rise; accept/reject on the true maximum protects correctness but the polish stalls and G9's "converged" label (decrease < 1e-7 over 5 accepts) is then reported for a non-stationary point. Make the set adaptive (all states within a stated eps of the current maximum, with a cap of at least 2,048) and report, per start, the count of states within 1e-3 of the maximum at exit.

**C4 (MAJOR). G5 tests the easiest cases and one half of it is a tautology.**
- n = 1 has six stabilizer states and a 2-dimensional problem; the cap of 128 and the QP are never exercised. It does catch gross error (the known answer (3 + sqrt3)/6 is a true minimum), keep it.
- "On the 0.2475 rung the reported value equals the exact max over the reduced set of its own rounded vector to 1e-4": the reported value is DEFINED (4.3(ii)) as the true maximum of the final vector, so this can fail only by a rounding bug; it does not test resolution. (M-CONTROL-CANNOT-FAIL.)
- Replace by tests that have known answers and can fail: (a) on every planted rung, a start at phi0 perturbed by a random tangent step of norm 0.02 must polish to F_red <= F_red(phi0) + 1e-4 (a known upper bound on the local minimum, so the polish's resolution is tested against a number that exists before the run); (b) idempotence: re-running the polish from its own output with a different mu0 must not lower the maximum by more than 1e-4; (c) one plant with MANY exactly-active states: take phi0 a Clifford-orbit state with a large stabiliser subgroup, remove the states with p >= t against it, so the reduced set has more than 128 states within 1e-3 of the maximum at the hole, and require (a) there with the adaptive set of C3. A polish passing only on a generic centre has not been shown to work where the structured families live.

**C5 (MINOR/MAJOR). The `Flat` family is not specified (4.2(b)).** "First minimising the smooth surrogate sum_P <P>^4 ... to its local minimum": algorithm, iteration cap, tolerance and the start (Haar seeds 8,192..12,287) are not given, so two implementers produce different starts. The count (4,096) is fixed and the seeds are fixed; the rest is not. On the substance: the surrogate is a sound target (a violator needs max|<P>| < 0.414, and a low sum <P>^4 lowers every large <P>; sum_P <P>^4 is also the linear functional that fixes sum_s p_s^4, so minimising it pushes the p_s distribution's fourth moment down, which is the right direction for lowering the maximum), but (i) the surrogate's minima set is probably small up to Clifford equivalence, so 4,096 starts may collapse onto a handful of orbits; report the number of distinct orbits by a Clifford-invariant fingerprint (the sorted multiset of |<P>|, rounded), and (ii) the ladder measures Haar starts only (G7 says so), so `Flat`'s power is unmeasured and B3's wording must not borrow it. Both are said or half-said; add (i).

**C6 (MINOR). The window the ladder reaches.** The rung 0.24 covers F < 0.24, which is 0.0036 of the window's 0.0136 width (26 percent); rung 0.2475 covers 85 percent. B3 is labelled EVIDENCE for any passed rung. The wording names the rung, which is honest; add the covered fraction of the window, (Pw - 0.23636)/0.01364, to the verdict so the reader sees it. And note that "shallowest passing rung" can be non-monotone (0.2475 fails, 0.24 passes): report the pass/fail of all rungs, not only `Pw`.

**C7. "If power fails the staked search is run anyway and read as B4": defined and honest, with the following understanding.** A certificate is exact whatever the minimiser's power, so running anyway cannot create a false positive; B2 stays reachable and B3 is unreachable by construction. It is not a way to run past a failed gate, because B4's text says nothing is banked about 4-qubit states and the retune rule (amendment before the staked run, ladder re-fired, count reported, none after) bounds the tuning. One caution on priors rather than a fault: a plant funnel exists only where the deleted states are the maximisers, i.e. in a small neighbourhood of phi0; Haar starts descend in a landscape that removing about 1.4 percent of the states barely changes far from phi0, so the Haar hit rate may well be below 1/8,192 at every rung and the verdict B4 is a live outcome, probably more than the 0.11 in section 7. Revise section 7 or say the prior is unmeasured; do not rely on `P(B3) = 0.78`.

**C8 (MINOR). X omits gates.** X lists G1 to G5, G8, G9 and the plants. G6 (slot closed before the first run), G7's accounting (counts recorded) and G11 (record) are missing, so a campaign that filled the slot after a result is not an X failure (M-VERDICT-DROPS-A-STAKE). Add G6 and G11; G7's rung pass/fail stays outside X (it feeds `Pw`).

**C9 (MINOR). Ladder start seeds are not specified**, only "disjoint from every start seed of 4.3". Give the range (e.g. 200,001..240,960) and say whether the same 1,024 start seeds are reused across centres and rungs (reusing them makes the rungs' hit counts correlated; fine, but say it).

**C10 (MINOR). PB1-power is a plumbing check.** "A start AT phi0 hits with probability 1" can only fail if the polish or the certifier breaks a point already below 1/4; it is the positive control of C4(a) in weaker form. Keep, but do not describe it as a test of minimiser power; the stake's cells (0 and 1,365) are the plumbing and the ladder rule is the power.

## D. The other questions

- **Can a rung pass on hits a real hole of depth 0.0136 would not have?** A hit is "certifies F_red < 1/4 anywhere in the reduced set". The sub-1/4 region of rung t contains the Lipschitz ball of amplitude radius 0.5 - sqrt(t): 0.0101 at 0.24, 0.0051 at 0.245, 0.0025 at 0.2475; a real hole at the floor has 0.0138. So the shallow rungs are HARDER than a real hole of depth 0.0136 in the guaranteed ball; and the rung's hit rate is for a funnel formed by deletion, which may be wider or narrower than a funnel formed by a real structured minimum (many near-active orbit-related states, C3). That is the stated limit (funnel-shaped, Haar starts); with the 0.20 and 0.23 rungs excluded I find no way a rung passes on depth no real hole could have.
- **Branch table.** Outcomes X (2) x V (2) x Pw (4) = 16: B1 = 8 (X fail), B2 = 4 (pass, certified, any Pw), B3 = 3 (pass, none, three rungs), B4 = 1 (pass, none, none). Sum 16, exactly one each. B2 reads "bank the state and its certificate EXACT", B3 forbids "multiplicative", "aligned" and "minimum", B4 banks nothing. Nothing in 9 or 10 says "no violator exists". One wording check: section 10 "the depth of the funnel holes the search is shown to find" fine.
- **Numbers that exist only after the read.** None found: h*, the rungs, the 6/3 rule, the interval's lower end are arithmetic; "lowest found" is a report, not a bar; Pw is defined from the ladder, which is run before the staked search and on a different object. The only quasi-exception is the retune rule, which lets a ladder result change the minimiser; it is bounded by the amendment rule and by the reported count, and the ladder is not the question's data.
- **Blinding.** The new text computes nothing about any specific 4-qubit state's F; the Flat surrogate is the Pauli fourth moment, not F.

## E. Required changes before the freeze (6B)

1. G7: change the pass rule to the lower-confidence form (>= 11 hits in 8,192 at >= 3 centres) or restate the claim as a point estimate (C1).
2. SB-P: close the gap in the regions (C2).
3. 4.3(ii): specify mu0, the mu floor and "stalled", the step accounting, the QP tolerance, and replace the fixed 128 by an adaptive set with a cap of at least 2,048 (C3).
4. G5: replace the tautology by the perturbed-start test, the idempotence test and the many-active plant (C4).
5. 4.2(b): specify the surrogate's minimiser (algorithm, cap, tolerance) and report the distinct-orbit count (C5).
6. G1 and elsewhere: 0.23636 (rounded down), not 0.23637 (B).
7. Section 7: say the prior of B3 is unmeasured; do not use 0.78 (C7). Report all rung results and the covered fraction (C6).
8. X: add G6 and G11 (C8); ladder start seeds (C9). Wording "nearly Pauli-flat" to "much flatter than Haar" (B). Cite the commit of the "Theorem 3" CORRECTION notes.

No blocking item remains: the instrument can return a clean verdict as written, and the plant is no longer deeper than a real hole can be.

**FREEZE 6B AFTER (items 1 to 8 above; 1, 3 and 4 are the substantive ones)**
