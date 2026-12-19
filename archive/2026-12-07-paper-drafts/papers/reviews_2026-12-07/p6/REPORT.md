# Referee report (second round): "Read order on a two-step walk: an exact mirror law, a step-order excess, and its dependence on the starting state"

Blind re-review of `paper6/read_order.tex` (13-page PDF, clean build: no undefined references). I compared it with `read_order_pre_blind3.tex` only to find the new text. I opened the cited later note (`paper7/three_copies_one_read.tex`, the current file only) and three cited records in the repository: `conformance/unify/RANK_JOIN1_STAKE.md` at `1d7329fc`, `conformance/omega/FIRST_HEAT3_STAKE.md` at `9889dcef`, and commit `8717065d` (FIRST-HEAT-2, second part). My arithmetic is in `blind4/p6/arith.py`.

## Verdict: minor revision

The exact part (Section 2) is unchanged and still correct. Lemma 1, Theorems 1 and 2, Corollaries 1 and 2, and Propositions 1 to 3 have complete proofs. The revision deals with almost all of the previous report:
- the eight errors are fixed;
- the three premises are stated as premises, and the CPT status of the third is admitted;
- C2 is described as a consequence of the rescaling;
- the observed excess is called an input;
- A0 + N_i A1 is printed with its crossing near 0.70;
- the joining relation is derived;
- the problems of the start (thermalisation, gravitinos, Delta L = 2, isocurvature, no inflation) are listed as owed campaigns;
- about twenty missing references are added.

Every number I recomputed agrees.

Two new MUST-FIX items remain. Both are in text added since the last round, and both can be fixed by rewriting text; no new run is needed:
- **The paragraph drawing on the later note [Paper7]** attributes to that note arguments it does not make. It also turns what that note calls a "mass tension", with a frozen stake expected to miss, into a "strengthening" of this note's result.
- **The paper now carries two incompatible heavy-neutrino spectra** side by side without saying so: one Dirac mass for all three heavy states, and rank one. Its computed numbers belong to the first; the paragraph says the walk gives the second.

## Status of the previous report's findings

| # | Previous finding | Status | Current text / comment |
|---|---|---|---|
| E1 | Delta L=2 exponents 229/79 inconsistent | Addressed | "with ... $z_B=4$, has exponent $227$ at $1.8767\times10^{16}$ GeV and $78$ at $6.4268\times10^{15}$ GeV"; abstract "$e^{-78}$ to $e^{-227}$". I get 227.15 and 77.79. |
| E2 | Tmax 4.8e15 vs 4.78e15 | Addressed | "$T_{\max}=4.78\times10^{15}$ GeV (with $A_s=2.1\times10^{-9}$ and $g^*=228.75$; the runs used the rounded $4.8\times10^{15}$)". |
| E3 | Temperature bound applied to mass | Addressed | "This is a bound on temperature. ... needs a bath at $T=100M$, that is $M\le T_{\max}/100\approx4.8\times10^{13}$ GeV and $r_N\approx1.3\times10^{-5}$". |
| E4 | A bath at 100M is not thermal | Mostly | Owed campaign (1): "gauge rates of order $\alpha^2T$ are below it ... not established there, nor is Friedmann's equation". The tensor-bound sentence and "The thermal start is therefore not a separate assumption" still read as if the first frame were thermal (new finding 7). |
| E5 | C1 unintelligible | Addressed | "With the read widths taken in reverse order and the travels left as they were, the net changes sign: $-4.39\times10^{-9}$, against $+3.60\times10^{-5}$ for the widths in their own order". |
| E6 | K=261 row not read | Addressed | Dagger: "fails its own accuracy check ... shown for information; the conclusion rests on $K=400$". |
| E7 | C3 excluded cells unnamed | Addressed | "$\kappa=5$ at $K=10$ and at $K=46$ ... too small to carry a ratio". |
| E8 | Journals for [13], [16], [21]; Sakharov original | Mostly | BGFH, ADJK and BCM are complete. Sakharov still gives only the translation and its reprint; add Pis'ma Zh. Eksp. Teor. Fiz. 5, 32 (1967). |
| N1 | C2 is not independent evidence | Addressed | "Given Corollary 2(b) this agreement is a theorem in the limit; the computation tests the code and the convergence in $n$, not the mechanism." The abstract also says so. |
| N2 | Print A0 + N_i A1 and the 0.70 crossing | Addressed | A new paragraph, and in the abstract. 2.36/3.36 = 0.702. |
| N3 | eta is an input | Addressed | "The frame count is not predicted; it is solved from the observed excess." Not carried into the conclusion (new finding 6). |
| N4 | Was n* re-solved for FH4? | Addressed | "$n^*$ is not re-solved for the new start." |
| G1 | Three premises; CPT; Theorem 1 does not motivate (c) | Addressed | "(c) is a premise, not a consequence"; "it is CPT-odd as well". |
| G2 | "a measurement of the frame" should be the only reading offered | Partly | The conclusion still opens with "the matter excess is a direct consequence of time moving in frames" (new finding 6). |
| G3 | Constant-width condition is z nonlinear in t | Addressed | "the excess is produced by the expansion making $z$ nonlinear in $t$." |
| G4 | Self-contained case for proper-time frames; rest frame; cell creation | Partly | The text appeals to the programme's definition. The rest frame and cell creation are "not settled here". Acceptable as a stated premise, but it is a fourth premise and should be listed with (a) to (c). |
| G5 | GR at H ~ M_Pl; gravitinos; perturbativity; monopoles; E1 spectrum undefined | Mostly | GR, gravitinos and perturbativity: owed (1) and (2). The spectrum is defined. Monopoles are not mentioned. The first frame's energy density, above the reduced Planck density in the cited stake, is not mentioned (new finding 4). |
| G6 | CMB/GW debts (tensor citation, horizon and flatness, graviton, isocurvature, FH4 conditional) | Mostly | BK is cited, and "no bound is at present known to be met or violated". The graviton Delta N_eff (0.0194) is given. Isocurvature and horizon/flatness are listed in owed campaigns (4) and (5) without standard citations. The abstract now says "would, from a source not yet computed". |
| G7 | Delta L=2 expectation | Addressed | "the standard expectation is that $B$ is not protected from them". |
| G8 | Other omissions | Addressed | Listed under "Omitted". |
| P1 | Lie not cited | Not addressed | "Lie--Trotter" is used, and Lie and Engel are not cited. |
| P2 | Suzuki, flavour founding papers, CRV, N2, sphalerons, non-thermal production, CK/BCKP, Lee, BK, Planck, gravitino, Delta L=2 bound | Addressed | All added. CRV's vanishing for one Dirac mass is credited correctly. |
| P3 | Six foundational references cited unopened | Not addressed (disclosed) | "reading them is owed before submission". |
| A1-A4 | Abstract: eta an input, the C2 check, "does", Proposition 3 | Addressed | |
| A5 | Title's "exact mirror law" is not used later | Not addressed | The title is unchanged, and the cosmology is not marked as conditional in it. |
| R1 | Split the abstract | Partly | Three paragraphs, about 420 words. Better, still long. |
| R2-R4 | The walk in a sentence; A, B, X, p in words; glossary | Addressed | |
| R5 | Move the lab-notebook material to an appendix | Mostly | The appendix carries most of it. "Frozen stake", "staked and frozen", "a hit under that note's amendment 1" and "a bar ... fixed beforehand" are new in the main text (new finding 8). |
| R6 | Derive or drop the joining relation | Addressed | $N=\sqrt{3/8\pi}(M_{\rm Pl}M/v^2)^2$, so $Nn^*=0.34549(M_{\rm Pl}/v)^4/h$. Checked. |
| R7 | Undefined K, z_B, m-bar, equilibrium number, n_M, g* | Mostly | K, equilibrium number, n_M and g* are defined. z_B and $\bar m$ are still undefined. |

**Tally:** of 30 rows, 21 are addressed, 7 partly or mostly, and 2 not addressed (Lie, the title). P3 is disclosed but not done.

## Recomputed numbers (all agree)

| Quantity | Paper | Mine |
|---|---|---|
| Delta L = 2 exponents | 227, 78 | 227.15, 77.79 |
| First-frame T | 1.72e18, 9.2e17 GeV | 1.723e18, 9.17e17 |
| First-frame z | 0.0109, 0.0070 | 0.0109, 0.0070 |
| Capacity, cell areas | 0.752 a^{3/2}; a < 1.21; 4.99 at a = 3.53 | 0.7520; 1.209; 4.987 |
| Graviton bath | 0.70 K; Delta N_eff 0.0194 (0.0182 for g = 240) | 0.702 K; 0.01938; 0.01818 |
| Join | M = 1.8767e16 GeV, r_N = 1.929 | 1.8765e16, 1.928 |
| r_N at M = T_max/100 | 1.3e-5 | 1.25e-5 |
| N_i crossing | 0.70 | 0.702 |
| Injection energy fractions (K = 2.864) | 0.0076, 0.085 | 0.00761, 0.0847 |
| K under rank one | 0.745 | 0.7450 |

The injection fractions assume g = 2 for the neutrino plus 2 for its partner.

## New findings

**1. MUST-FIX. Section 5, "Two side results": the sentences drawing on [Paper7] are stronger than their source and attribute arguments it does not make.**

- *What the paper says.* "Two consequences are argued there and not yet run: the two uncoupled copies are neither thermalised nor able to decay until rank one is broken, and the coupled copy washes out at $K=0.745$ where this note's runs used $2.864$, which strengthens the dependence on the start found in Section 5."
- *What [Paper7] actually says.*
  - The current [Paper7] contains no argument about thermalisation or decay of the uncoupled copies. It says nothing about the start, and nothing about "strengthening". I also searched the repository's recent branches for these arguments and found none. The cited stake (`RANK_JOIN1_STAKE.md`) computes only K_1 = 0.74466.
  - [Paper7] presents K = 0.745 against 2.864 as "the open question is a mass tension". It adds that rank one's Dirac mass, 104.6 GeV, lies outside the join's band of 172.4 to 243.8 GeV. The frozen RANK-JOIN-1 stake's "expected outcome, from its drafter's scaling, is RJ-MISS-HIGH with $r_x$ near 3.8 or above, and the stake says that outcome would not be a hit."
  - So in its source the same number threatens this note's join (C5). The note recasts it as support for Section 5.
- *The "hit".* "A hit under that note's amendment 1" omits what [Paper7] states prominently: the amendment was "written with both runs seen", and "as frozen, the stake reads NOT READ on form."
- *Fix.*
  - State Paper7's result as Paper7 states it: a proposition (rank one), confirmed on the computer under a post-hoc amendment.
  - State that rank one puts the join's Dirac mass, and hence n*, M and K, in tension, with the deciding run frozen and not yet run, and its drafter expecting a miss.
  - Drop "argued there", or cite where it is argued.
  - If the thermalisation and start claims are this note's own reasoning, say so, and give the reasoning (see findings 3 and 5).

**2. MUST-FIX. Section 5 (and Section 1 "The setting", the abstract, E1): two incompatible heavy spectra are used without saying they conflict.**

- *The note's numbers.* Every computed number in Sections 4 and 5 uses one Dirac mass for all three heavy states:
  - the join's m_D = 205.1 GeV;
  - K = 2.864;
  - E1's lighter states, which "fall short by factors 580 and 10.8 even when filled";
  - the epsilon = 0 side result.
- *The new paragraph.* It says the programme's walk instead gives a rank-one Dirac matrix, in which two heavy states have no Dirac coupling at all.
- *How [Paper7] treats this.* [Paper7] states the conflict outright: the join's single Dirac mass "was stated in FIRST-HEAT-2 as that stake's own choice, 'nothing on the record requires it'". It adds that "a rank-one Dirac matrix also cannot give three nonzero light masses by a type-I seesaw". Under rank one the excess-maker partners the tau's partner (0.58 meV), not the lightest light neutrino that the join identifies with v^2/M.
- *What follows if rank one holds.* E1 is moot. The join's identification is changed. The computed tables sit at a K the walk's own read does not give.
- *Fix.* Say in one place which spectrum each result belongs to. State that, under rank one, C5 and Section 5 are at a parameter point the walk does not supply, and that n* and the sign table at K = 0.745 are owed. Add this as a sixth owed item, or as a condition on the abstract's sentence "The excess runs from the heaviest state ...".

**3. SHOULD-FIX. Section 5: the uncoupled copies and the first-frame start, a stable-relic problem not stated.**

- The paper runs the first frame "with every mode filled alike". If that rule fills the two uncoupled heavy copies and they "cannot decay until rank one is broken", they are stable states of mass about 1e16 GeV.
- At an equilibrium yield, Y = n/s of about 1.8e-3 for g = 2 and g* = 228.75, this gives M Y of about 3e13 GeV. The bound is about 4e-10 GeV. That is overclosure by about 1e23.
- If instead they are not filled, the first-frame rule needs an exception, and the statement "the thermal start is ... the walk's first frame" no longer covers all heavy states.
- [Paper7]'s ninefold makes this worse: "each family comes nine times over".
- *Fix.* Add the relic abundance, or its avoidance, to the owed campaigns.

**4. SHOULD-FIX. Section 5, "Where the excess runs from": the capacity check is selective and has no record.**

- *One counting reported, two in the record.* "Allowing entropy of one quarter of the horizon area in cell areas ... fills $0.752a^{3/2}$ ... overfills by a factor 4.99 at the measured $a=3.53$." The cited stake (`FIRST_HEAT3_STAKE.md`, `9889dcef`) gives both countings. Per Planck area, the Bekenstein-Hawking counting, the ratio is 0.752/sqrt(a) = 0.400 at a = 3.53, and the bath fits for every a > 0.565. The stake also credits Fischler-Susskind and Bousso.
- *First-frame density.* The stake records that the first frame's density is 18.85 and 1.51 times the reduced Planck density (a = 1 and 3.53), so Friedmann's equation is applied above the Planck density. The paper omits this.
- *Inconsistent naming.* "The measured a = 3.53" contradicts the paper's own name for it in C5, "the programme's second estimate of the cell".
- *Fix.* Give both countings and say the overfill depends on the programme's cell-area rule. Cite [Fischler-Susskind, hep-th/9806039; Bousso, hep-th/9905177]. Add the first-frame density to owed campaign (1). List FIRST-HEAT-3 in Appendix A; it is the "fifth ... staked and frozen" campaign and is not there. Use one name for a = 3.53.

**5. SHOULD-FIX. The "strengthens the dependence on the start" claim, and credit.**

- At K = 0.745 the decay is in weak washout. There the standard unflavoured efficiency already depends strongly on the initial heavy abundance [BDP, Sec. 2.3].
- That is a known result and should be credited.
- It also undercuts the distinction the note draws in "What the runs say": that at K >> 1 the efficiency forgets the start and the order difference does not. At K < 1 both remember it.
- *Fix.* Credit BDP, and qualify the distinction as holding at strong washout.

**6. SHOULD-FIX. Conclusion and side results: claims stronger than the evidence.**

- *The conclusion's opening.* "Under the three premises the matter excess is a direct consequence of time moving in frames": the excess also needs the fixed-proper-time ladder, a free sign choice, a filled first-frame start, and the absence of Delta L = 2 washout.
- *"Reproduces it".* "The walk started at that frame reproduces it" is circular, because n* is solved from eta_obs (C5). Say "gives the same net as the thermal start".
- *"The only source".* "In the programme's walk the step order is the only source of the excess" holds for the one-loop decay asymmetry with one coupled state. [Paper7]'s nine identical copies of the heavy family, and any breaking of rank one, are not addressed. Say "at one loop, if rank one holds".

**7. SHOULD-FIX. "The thermal start is therefore not a separate assumption of the toy; it is the walk's first frame."**

- The run shows that a start at z = 0.0109 or 0.0070, "with every mode filled alike", gives the same net as z_0 = 0.01. That the first frame is so filled, that is thermal, is itself an assumption.
- Owed campaign (1) says it is not established.
- *Fix.* Say "the thermal start at $z_0=0.01$ is equivalent to a filled start at the first frame; whether the first frame is filled is owed campaign (1)."

**8. SHOULD-FIX. Clarity.**

- Programme bookkeeping has re-entered the main text: "a hit under that note's amendment 1", "staked and frozen", "arithmetic stated in a frozen stake", "a bar of $10^{-3}$ fixed beforehand". Move these to Appendix A.
- $z_B$ and $\bar m$ in owed campaign (3) are undefined. Define $z_B$ as the value of $z$ at which the asymmetry is effectively produced, and $\bar m$ as $\sqrt{\sum m_i^2}$ of the light neutrinos.

**9. NOTE. Items left open from the last round.**

- The title is unchanged, and the cosmology is not marked as conditional in it.
- Lie is not cited (Lie and Engel, *Theorie der Transformationsgruppen*, 1888-93).
- The Sakharov original is missing.
- Horizon and flatness, and isocurvature, have no standard citations; isocurvature needs the Planck 2018 inflation paper, A&A 641, A10.
- Monopoles are not mentioned.
- The proper-time ladder should be listed as a fourth premise beside (a) to (c), since the sign depends on it.

**10. NOTE. Small numerical points.**

- "A mass equal to $T_{\max}$ would give $r_N=0.126$" uses 4.8e15. With the stated 4.78e15 it is 0.125.
- The K = 11.43 injection rows (1.77 at 0.014; 5.02 at 0.117) imply z_0 of about 1.6 and 4.8, so masses other than those quoted for K = 2.864. State the masses.
- The abstract's crossing "near $N_i=0.70$" holds at K = 2.864 and z_0 = 0.01 only. Say so in the abstract.

## What I did not check

- The Lean claims.
- The records behind C1 to C5, FH1, FH4 and E1, beyond the commit messages and stakes named above.
- [Paper7]'s own results. I checked only that this note represents them faithfully.
