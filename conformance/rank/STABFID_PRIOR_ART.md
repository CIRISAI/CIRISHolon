# Prior-art screen: exact stabilizer fidelity (STABFID-45)

Reading and web search only. Nothing was built, run, scheduled, submitted or registered. No project details went into any request.
Our values come from `origin/main:conformance/rank/STABFID45_RESULTS.md`, `STABFID45_RUST_RESULTS.md`, `STABFID3_RESULTS.md` and `PRIOR_ART.md` (read via `git show`).

## 0. Result in four lines

1. **The alignment theory is Bravyi et al.'s (BBCCGH), and it already settles our n = 9 and n = 10 values.**
   - Def. 9 / Thm 5 / Lemma 10 / Cor. 3 / **Cor. 4** (Sec. 6.2-6.3 of arXiv:1808.00128, read verbatim from the saved PDF) say:
     - A state is aligned iff F_m <= F_0 for all m.
     - Aligned states are multiplicative.
     - Every state with F_0 >= 1/4 is aligned.
     - Every state on <= 3 qubits is aligned.
   - So CCZ^(x3) = (9/16)^3 follows from Cor. 3 + Thm 5.
   - K_5^(3) (F = 1/2 >= 1/4) is aligned, so K_5 (x) K_5 = 1/4 follows from Cor. 4 + Thm 5.
2. **Fidelity multiplicativity is not open in general. It is false.**
   - Thm 5 / Lemma 10: if phi is not aligned, F(phi (x) phi*) > F(phi) F(phi*).
   - What is open is whether every *Clifford magic state* is aligned (BBCCGH Sec. 5.3 and 6.3).
3. **The largest published exact stabilizer-fidelity or extent computation of a non-trivial target is n = 9 (Haar-random, floating point). Real states reach n = 10, but only as an extent run.**
   - Source: Hamaguchi, Hamada, Marumo, Yoshioka, arXiv:2406.16673.
   - A contemporaneous 2026 paper still says exact algorithms "reach only about nine qubits".
4. **At n = 4 the alignment criterion collapses to one inequality.**
   - A 4-qubit state is aligned iff F_0 >= 1/4. Derivation is in Section 2.
   - So the smallest open question is: does any 4-qubit state have F < 1/4?

## 1. Question 1: table of published exact or certified computations

"Opened" means I read the text myself or a delegated fetch returned it verbatim. Some PDFs came back as raw bytes. I ran `pdftotext` locally on the saved copies, which gave full text for BBCCGH, Erew-Goldstein, Rubboli et al. and Sinha-Lovitz. Hamaguchi 2406.16673 and Heimendahl are only partly verbatim, as noted.

| Paper | Quantity | Method | Exact or numerical | Largest n | States | Opened |
|---|---|---|---|---|---|---|
| Hamaguchi, Hamada, Marumo, Yoshioka, "Faster computation of nonstabilizerness" (arXiv:2406.16673, v1 title "Faster Computation of Stabilizer Extent"; PRApplied 23, 014069) | F and extent | Canonical (Q, c, R, t) enumeration of all stabilizer states, recursive in-place overlap evaluation with branch-and-bound pruning (Thm 1-3, verbatim), then column generation with an SOCP solver | Float amplitudes and a numerical solver. Exhaustive over the stabilizer set. No integer certificate. | **F and extent: n = 9, Haar-random** (verbatim abstract; 26 min for F at n = 9). **Real states: n = 10 extent, 4.7 h**, CPU cluster (Table 1) | Haar-random and random real states. No named states seen. | v2 HTML verbatim for roughly the first half (abstract, Table 1, Sec. II, III.1, start of III.2). Real-state theorem (Lemma 1, Thm 4) and Sec. IV-V from a summary only. |
| Hamaguchi, Hamada, Yoshioka, "Handbook for quantifying robustness of magic" (arXiv:2311.01362; Quantum 8, 1461) | RoM, and F (pure and mixed) | Walsh-Hadamard overlaps with all stabilizer states, Gray-code enumeration, column generation | Exact for RoM by column generation | F: n = 8 in 4 h. RoM exact: n <= 8 arbitrary states, copies of single-qubit states to n = 7, |H> copies cited to n = 9 or 10 | Haar mixed states, copies of single-qubit states | Abstract, Table 1, Sec. 1, 2.1, 2.2 and all of 3.1 verbatim. The rest by summary. |
| Heinrich, Gross, "Robustness of magic and symmetries of the stabiliser polytope" (arXiv:1807.10296; Quantum 3, 132) | RoM | Symmetry reduction of the LP by the polytope's automorphisms | Exact | 10 copies | Common magic states (|H>, |T>, ...) | **Search snippet only. Not opened.** |
| Bravyi et al. (arXiv:1808.00128) | F, extent | Analytic: alignment theory. Numerics only for rank. | Analytic | F(CCZ) = 9/16, F(T) = cos^2(pi/8) | T, CCZ and products | Sections 1-5 verbatim and Section 6.2-6.3 verbatim (via `pdftotext`). Sec. 6.4 and the appendix were not read. |
| Heimendahl, Montealegre-Mora, Vallentin, Gross (arXiv:2007.04363; Quantum 5, 400) | Extent | Probabilistic, asymptotic | n/a | no explicit n, no small example | Haar-random | ar5iv verbatim to part of Sec. 4. Summary and outlook not read. |
| Rubboli, Takagi, Tomamichel (arXiv:2307.08258; Quantum 8, 1492) | F, relative entropy of magic | Closed forms | Exact | n <= 3 (depolarized Toffoli, Hoggar, CS). Stated numerics limited to 5 qubits. | 1-qubit products, 2- and 3-qubit | Full text via `pdftotext`. I read the alignment section (Sec. 10) and the intro. |
| Erew, Goldstein (arXiv:2512.19657, v2) | F extremizers | Group-covariance and extremality | Exact, by classification | 2 and 3 qubits | Clifford-stabilizer states | Abstract and intro verbatim. Table 3 sentence verbatim. Sec. 6 and the appendices not read in full. |
| Sierant, "Exact quantification of nonlocal magic" (arXiv:2608.28563) | Statement of the field's reach | n/a | n/a | "exact algorithms currently reach only about nine qubits [50, 51]" (verbatim) | n/a | Abstract, intro and start of Results verbatim. The references [50], [51] were not read. |
| Sinha, Lovitz (arXiv:2610.06819) | Extent and rank bounds | Theory | n/a | none | n/a | Abstract and Sec. 1 verbatim. Rest via `pdftotext`, grepped for multiplicativity only. |
| STABFID-45 (ours) | F | Integer-only exhaustive search with real, half-split and quotient reductions and a Cauchy-Schwarz prune. Independent certified argmax. | Exact, certified | n = 10, K_5 (x) K_5 and n = 9, CCZ^(x3). Samples at n = 10: the quotient and one sector. | named states | n/a |

Largest n found in print: **n = 9 for exact fidelity of a generic state, n = 10 for the real-state extent of random states.** The only n >= 10 object I found "computed exactly" in print is the 10-copy RoM of Heinrich-Gross, and that is a different quantity, not fidelity, and I did not open it.

## 2. Question 2: multiplicativity of fidelity

Exact statements, all read verbatim:

- **Super-multiplicativity.** F(phi (x) psi) >= F(phi) F(psi) always (BBCCGH Sec. 6.2).
- **Def. 9.** F_m(phi) = 2^{-m/2} max over stabilizer projectors of rank 2^m of <phi|Pi|phi>. phi is aligned iff F_m <= F_0 for all m = 0..n.
- **Thm 5.** Aligned (x) aligned is aligned, and F is multiplicative. If phi is not aligned, then F(phi (x) phi*) > F(phi) F(phi*). The text says this gives "necessary and sufficient conditions" for multiplicativity.
- **Lemma 11 / Cor. 3.** F_m <= F_0 holds for m = 1, 2, 3 for every state. So all n <= 3 states are aligned, and so are products of states each on <= 3 qubits.
- **Cor. 4.** F_0 >= 1/4 implies aligned, because F_m <= 2^{-m/2} <= 1/4 for m >= 4.
- **Claim 2.** Haar-random n-qubit states are not aligned for large n.
- **Open (verbatim).** "It is an open question whether or not all Clifford magic states are stabilizer-aligned" (Sec. 6.3). In Sec. 5.3: "whether stabilizer fidelity is always multiplicative for all Clifford magic states".
- **Extent.** Multiplicative for factors of <= 3 qubits (BBCCGH Prop. 1). Not multiplicative in general: Heimendahl et al. Thm 1 says Pr[xi(psi (x) psi*) < xi(psi) xi(psi*)] >= 1 - o(1) for Haar-random psi, asymptotically in n, with no explicit n and no small example. The proof "follows" BBCCGH's non-multiplicativity proof for fidelity (verbatim). So the extent result says nothing new for fidelity, and the fidelity result came first.
- **Single qubits.** F is multiplicative for any number of single-qubit states (Rubboli et al.). Their Sec. 10 leaves open whether all 2- and 3-qubit states are aligned in their mixed-state sense, and whether Lemma 14 extends past two factors. For pure states BBCCGH already proves both.

**The 4-qubit consequence (my derivation from the verbatim statements, not found stated in the literature).** The only stabilizer projector of rank 2^4 on 4 qubits is the identity, so F_4(phi) = 2^{-2} = 1/4 for every 4-qubit state. Lemma 11 gives F_1, F_2, F_3 <= F_0. Hence a 4-qubit state is aligned iff F_0 >= 1/4, and F(phi (x) phi*) > F(phi)^2 iff F_0(phi) < 1/4. This is a restatement of Cor. 4 together with its converse at n = 4. I searched for a paper stating it and found none.

**Where the open frontier is.** Whether a 4-qubit state with F < 1/4 exists, and then the same question at n = 5, 6 with the F_4, F_5, F_6 terms. The earlier survey's "complex states of 4 + 4 qubits" is exactly the pair (phi, phi*) of Thm 5 with phi on 4 qubits. For real phi it is (phi, phi).

**Implication for our values.** Everything we have computed has F_0 >= 1/4 per factor, or at most 3 qubits per factor. Every one of those products is forced multiplicative by BBCCGH Thm 5. The same holds for an n = 11 run on CCZ (x) CCZ (x) K_5. So that run cannot show a violation. It would only test the instrument.

## 3. Question 3: are the reductions known?

| Reduction | Status |
|---|---|
| Real stabilizer states for real targets | **Known.** Announced in the Hamaguchi 2406.16673 abstract (verbatim): "we prove that the problem size is reduced by O(2^n)". Their cost O(|S_n|/2^n) comes from a summary, not verbatim. Credit them. |
| Fast Walsh-Hadamard evaluation of overlaps | **Known in general form.** 2311.01362 Thm 1: all overlaps in O(n |S_n|) time via Walsh-Hadamard (verbatim). Not found: the half-split variant applied per affine-support sector, or the register-resident warp-shuffle kernel. Those I did not find, but 2406.16673 Sec. IV and the appendices were not read verbatim. |
| Quotienting by the target's automorphism group | **Concept known for RoM** (Heinrich-Gross 1807.10296, search snippet only, not opened). **Not found as an orbit-representative enumeration for max-overlap search.** A summary of 2406.16673 said it does not use symmetry, but that summary is unverified. |
| Cauchy-Schwarz sector prune | **Not found.** 2406.16673 uses a different branch-and-bound. |
| Integer-only arithmetic with an independent certificate of the argmax | **Not found.** All the reaches in the table are floating point with a numerical solver. |

## 4. Question 4: the specific values

- **9/16 for |CCZ>.** Stated in BBCCGH Sec. 5.3: F(CCZ) = (3/4)^2 = 9/16, with the extent 16/9. Also 9/16 for the Toffoli-type state in Rubboli et al. (from a summary).
- **K_4^(3) = 9/16 (our value).** Not found in print.
- **F(K_5^(3)) = 1/2, 5-qubit complete 3-uniform hypergraph state.** Not found in print. The searches found hypergraph-state papers (arXiv:2602.23687 on stabilizer Renyi entropy, arXiv:2410.21215 on robustness of magic of the CCZ state under noise, arXiv:2610.41808 on fidelity bounds) but none was opened for its tables, so this is "not found after search", not "absent".
- **Products.** F(CCZ^(x t)) = F(CCZ)^t is BBCCGH Cor. 3 (cited in Sec. 5.3, theorem text read in 6.3 via Cor. 3 + Thm 5). 81/256 (n = 6 and 8) and 729/4096 follow from it. F(K_5 (x) K_5) = 1/4 follows from Cor. 4 + Thm 5 once the single-copy value 1/2 is known.

## 5. Question 5: where would it be received

- No repository tracking fidelity or extent values turned up. `unitaryfoundation/stabrank` is rank only. I found no table repository.
- Closest audience: the Hamaguchi-Yoshioka group, whose code is cited in 2406.16673 (repository not opened), the BBCCGH authors, and *Quantum* or *PRX Quantum* for the method plus the n = 10 integer-certified reach.
- The multiplicativity side belongs to whoever tackles "are all Clifford magic states aligned". That is a theory venue.

## 6. Verdicts

Words: CONVERGENT FINDING / NEW / UNDETERMINED.

**(a) The method at n = 10: CONVERGENT FINDING for the reach and for the real reduction.**
- Credit Hamaguchi et al. 2406.16673 (real-state reduction; n = 10 real extent run) and 2311.01362 (Walsh-Hadamard overlaps).
- NEW (not found, with 2406.16673 only half read verbatim, so partly UNDETERMINED): the integer-only arithmetic, the independent argmax certificate, the Cauchy-Schwarz sector prune, the half-split step, the automorphism-orbit quotient and the GPU kernel.
- The Heinrich-Gross symmetry paper was not opened, so the quotient is not cleared.

**(b) The n = 9 and n = 10 values: CONVERGENT FINDING.**
- Both values follow from BBCCGH (Cor. 3 or Cor. 4, plus Thm 5).
- The exhaustive search is an independent confirmation.
- The single-copy F(K_5^(3)) = 1/2 is NEW, not found in print. The hypergraph papers were not opened for tables.

**(c) The alignment extension: CONVERGENT FINDING for the criterion.**
- Def. 9, Thm 5, Cor. 4 and the converse are BBCCGH's, read in full. Any state with F_0 >= 1/4 is already aligned there.
- The criterion at n = 4 collapses to F_0 >= 1/4. So a 4-qubit "extension" is only new if it reports F < 1/4, or lists which Boolean-function classes have F >= 1/4.
- Our class-by-class enumerations (real 4-qubit Boolean-function states, cubic states to 6 qubits): NEW as computations (not found in any paper opened), but they are checks of BBCCGH's definition, not a new criterion.

Unread and decisive for some claims: BBCCGH Sec. 6.4 and the appendix, 2406.16673 Sec. IV and the appendices verbatim, Heinrich-Gross, the Sierant refs [50], [51], and 2602.23687 tables.

## 7. Candidates for the next campaign (no value of any pair computed or quoted)

**An n = 11 run on CCZ (x) CCZ (x) K_5 (81/512).** Theorem-forced, not blind. It tests the instrument at n = 11 and nothing else. If run, it should be stated as a reach record.

**Where a violation can live.** By Thm 5 only at non-aligned factors. A real factor phi gives the pair (phi, phi). A complex factor gives (phi, phi*).
- n = 4: a state with F_0 < 1/4. The pair is the factor with its conjugate (8 qubits total).
- n = 5, 6: states with F_4, F_5 or F_6 above F_0.
- No paper gives an explicit small non-aligned state. Heimendahl et al. and BBCCGH Claim 2 are probabilistic and asymptotic.

**Where the literature points as a place to look (my inference, not a stated candidate).**
1. The 4-qubit Clifford-orbit states. BBCCGH call "are all Clifford magic states aligned" the open question. Erew-Goldstein classify extremal states for 2 and 3 qubits only, so 4 qubits is untouched there.
2. States tied to the 16-dimensional Barnes-Wall lattice, because the real Clifford group on 4 qubits acts on it (arXiv:2503.04101, "Stabilizer ranks, Barnes Wall lattices and magic monotones"). **Not opened. Pointer only.**
3. The lowest-F states a numerical minimiser finds over 4-qubit complex states (min over psi of max over stabilizer states). Existence of any F < 1/4 is the decisive first question and costs far less than n = 8.
4. A fidelity statement for the pair itself: I found none in any paper opened.

**Suggested prereg shape (my recommendation).** Stake the single yes/no: "min over 4-qubit pure states of F_0 is below 1/4", with the 36,720-state enumeration as the instrument. Add the criterion as a plant: the Thm 5 inequality F(phi (x) phi*) > F(phi)^2 iff F_0 < 1/4 at n = 4, so a state with F_0 < 1/4 predicts a violation at 8 qubits, checked on the existing GPU path.

## 8. Searches run (all via web search unless noted)

1. exact stabilizer fidelity computation many-qubit magic state exhaustive search
2. stabilizer extent multiplicativity counterexample Heimendahl Montealegre-Mora Vallentin Gross arXiv 2007.04363
3. arXiv 2512.19657 stabilizer
4. arXiv 2307.08258 stabilizer fidelity
5. Hamaguchi Hamada Yoshioka faster computation of stabilizer extent arXiv
6. "stabilizer-aligned" states stabilizer fidelity multiplicativity real states Boolean function
7. hypergraph states stabilizer fidelity exact value complete hypergraph CCZ 9/16 stabilizer extent
8. stabilizer fidelity not multiplicative explicit example non-aligned state tensor product larger than product
9. Heinrich Gross robustness of magic and symmetries of the stabiliser polytope; stabilizer extent exact 10 qubits symmetric
10. stabilizer nullity GPU exact stabilizer extent branch and bound 2025 2026 n=10 qubits real states
11. stabilizer fidelity multiplicative 4-qubit states OR "Clifford magic states" open question after Bravyi et al. alignment criterion extension
12. unitaryfoundation stabrank OR "magic state" benchmark database stabilizer extent values repository

Also fetched in full or part: arXiv 2406.16673, 2311.01362, 2007.04363, 1808.00128, 2512.19657, 2307.08258, 2608.28563, 2610.06819. Local `pdftotext` runs on the saved PDFs of 1808.00128, 2512.19657, 2307.08258 and 2610.06819.
