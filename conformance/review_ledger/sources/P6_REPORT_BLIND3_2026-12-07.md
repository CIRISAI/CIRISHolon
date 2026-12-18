<!-- Recovered 2026-12-09 for the review ledger (area UNIFY_PAPERS). VERBATIM below the rule. Blind referee report on paper 6, blind round 3, 2026-12-07 ~02:50Z, reviewer agent "blind-p6" (it read the PDF only). Source: the heredoc in ~/.claude/projects/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/subagents/agent-ablind-p6-18a2a6d599cb33ec.jsonl (file scratchpad/blind3/REPORT_P6.md). The review was never committed; its scratch file is gone. -->

---

# Referee report: "Read order on a two-step walk: an exact mirror law, a step-order excess, and its dependence on the starting state" (E. Moore, 6 December 2026)

Blind report. I read only the PDF (all ten pages, formulas from the page images). I opened no repository, record, Lean file or companion paper. My checks are in `/tmp/claude-1000/-home-emoore-CIRISHolon/4066a70d-c28a-428f-932b-46e9476d96db/scratchpad/blind3/p6_checks/` (`alg.py`, `toy.py`, `fh.py`).

## 1. What the paper claims

A dynamics stepped in frames, each a "travel" and a "read", can be run in two orders. The two orders are conjugate up to one frame, so they give the same conserved count whenever the read is the same in every frame, and on frames whose read widths grow by a fixed ratio q the read-first run equals the travel-first run at read rate q*kappa. The paper then puts leptons on one order and antileptons on the other in a two-flavour leptogenesis toy with no CP phase in the decays. It reports that the resulting excess is first order in 1/(frames per Hubble time), equals the log-slope of the yield in the read rate on geometric frames, reverses sign on fixed-proper-duration frames when the heavy states start empty, and can match the observed excess only with a filled heaviest state at a Planck-scale first frame, in a model that omits Delta L = 2 washout.

## 2. Theorems, proofs and numerical claims

### Exact statements: all correct

I re-derived each by hand and checked the algebra by script.

| Item | Verdict | How I checked |
|---|---|---|
| Lemma 1 (a), (b), (c) | Correct, proof complete | By hand. (c) needs the whole sub-step list (axis and size) to be a palindrome, which a,b,c,b,a with 1,1,2,1,1 is. No commutation between axes is needed. |
| Theorem 1 | Correct, proof complete | By hand: M F M R^-1 M M = F^-1 R^-1. The content is Lemma 1(c); R enters only as a bijection. |
| Proposition 1 (a)-(d) | Correct | sympy: u^T v = 1, semigroup law, Gv = 2u, G R = R^T G, adjoint of R L equals L R, t R = t, all identically zero residual. |
| Remark on the record's printed read | Correct | sympy: 1 + 2f w w^T G equals R only with w = v/2; with third entry gamma it does not. |
| Theorem 2 | Correct, proof complete | By hand (induction) and with random non-invertible maps on a 50-point set, 30 frames. |
| Corollary 1 | Correct | Special case of Theorem 2. The hypothesis R(y0) = y0 is needed, as stated. |
| Corollary 2 (a), (b), (c) | Correct | By hand. In my own build of the toy (n = 32 per e-fold, K = 10, p = 0.5, kappa = 0.1581) read-first at kappa and travel-first at q*kappa agree to the last bit, against a relative excess of 9.9e-3. |
| Proposition 2 | Correct | By hand. F is multi-affine in the e^(-lambda_k), so Taylor with Lagrange remainder applies. The sum over k of the partial derivatives equals dF/d ln kappa, which gives the geometric-ladder statement. |
| u*_k = -1/(n_M z_k^2) + O(n_M^-2) | Correct | By hand (h_k is about 1/(n_M z_k), so h_{k+1}/h_k is about z_k/z_{k+1}) and numerically: n_M z_k^2 u*_k runs from -0.970 to -0.9995 at n_M = 256. |
| Proposition 3 | Correct | By hand: unrolled both recursions; the kernel formula has the right operator strings for each order. |

The sign statements follow from the first-order law. Geometric frames have widths growing in z (u* = +1/n). Fixed-duration frames have widths shrinking in z (u* is about -1/(n_M z^2)). So the two ladders give opposite signs whenever the per-frame responses rho_k share one sign. The paper correctly limits this to kappa <= 0.2812 rather than asserting it generally. The assignment swap flips the net exactly, trivially. The sphaleron remark (L > 0 gives B < 0, so the record's "matter sign" label fits the other assignment) is correct.

The Lean claims (Theorems 1 and 2, Corollary 1) I could not check and did not try to. The paper itself says the Lean project was not rebuilt for this note. The by-hand proofs in the text are complete without it.

### Numerical claims: reproduced where the paper gives enough to rebuild

I wrote the toy from Section 3 alone: the heavy-state equation, D, N_eq, W, the travel and read maps, both ladders, and S_k taken as the source integrated against the washout remaining in its frame. The paper's description is sufficient to reproduce its headline numbers.

| Quantity | Paper | Mine |
|---|---|---|
| c, geometric, K=10, p=0.5, kappa=0.1581 | 0.315481 | 0.315518 (Richardson 128/256); central difference of ln Tr gives 0.315516 |
| Fixed-duration coefficient, same cell | -9.83296e-2 | -9.8343e-2 (Richardson 64/128) |
| FH2 row a=1: A_late, A_th, R_A, R0 | -1.899e-5, +1.153e-3, -0.0165, +0.1805 | -1.908e-5, +1.1527e-3, -0.01656, +0.18106 |
| FH2 row a=3.53: same | -1.445e-3, +2.784e-3, -0.519, +0.6534 | -1.4458e-3, +2.7845e-3, -0.5192, +0.65339 |
| Zero/thermal at z0=0.01, K=2.864, fixed duration | -2.359 | -2.3592 |
| Same, geometric | -0.238 | -0.2383 |
| K=10, kappa=0.5, p=0.3: fixed / geometric | -4.28 / +0.72 | -4.293 (coarse rungs 32/64) / +0.7206 |

Arithmetic I recomputed, all consistent with g* = 228.75 (MSSM), which the paper never states:
- First-frame temperatures 1.72e18 and 9.17e17 GeV; z = 0.0109 and 0.0070.
- M = 1.8765e16 GeV from n* = 1.686e4.
- Tmax = 4.78e15 GeV from r < 0.036 with A_s = 2.1e-9.
- r = 1.928 from the joining relation; 0.226 and 0.126 from the M^2 scaling.
- d = 2 (8/23)(3/4)(43/11)/228.75 = 8.916e-3.
- The implied tau read-rate constant is 5.3e-3 y_tau^2 T, the standard value.
- (T_first/Tmax)^4 = 1.7e10 and 1.4e9, matching "nine to ten orders".

Not checked, because they rest on records I may not open: C1, C3, the C4 closed form and table, the C5 solve for n*, FH1 and its amendment, FH4, FIRST-HEAT-2 arm E1.

### What the numbers do and do not show

- C2 is not independent evidence. Given Corollary 2(b), n*D tending to d ln Tr/d ln kappa is a theorem. Agreement "at 12 of 12 cells" tests the code and the convergence in n, not the mechanism. The paper should say this in the abstract and in C2.
- The thermal-start net is a cancellation. By Proposition 3 the net is A0 + N_i A1. With zero/thermal = -2.36 at K = 2.864, A0 = -2.36 A_th and A1 = +3.36 A_th. The sign changes at N_i of about 0.70 equilibrium numbers. The paper's own numbers imply this, and it is the cleanest statement of the start-dependence, but the paper does not print it.
- C5 uses the observed eta as an input to solve for n*. Nothing in Sections 4 and 5 predicts eta. The only prediction is the horizon ratio r, which is outside the factor-2 band at the cell width the paper prefers (r = 0.226). The paper says this, to its credit.
- FH4 inherits C5's n*, which was solved assuming a thermal start that Section 5 then drops. The paper should say whether n* was re-solved.

## 3. Errors

1. **Section 5, last paragraph; abstract; Section 1; conclusion: the Delta L = 2 exponents 229 and 79 are not mutually consistent.** With the formula and inputs printed (omega = 0.186, mbar^2 = 2.603e-3 eV^2, z_B = 4), I get 227.2 at 1.8767e16 GeV and 77.8 at 6.4268e15 GeV. With z_B(K = 2.864) = 3.916 from the fit in [10], I get 232.0 and 79.5. No single z_B gives both 229 and 79; the mass ratio is 2.920 and the printed ratio is 2.899. Fix: state the z_B used and recompute both. Nothing depends on it.

2. **Section 5 against Section 6: Tmax is 4.8e15 in one and 4.78e15 in the other.** The z0 values 3.910 and 1.339 use 4.8e15. Fix: one value, with the inputs (r bound, A_s, g*) stated.

3. **C5: "the reheating bound" is a bound on temperature, but it is applied to the mass.** "M is 1.339 times the reheating bound" and "a heavy mass at the bound gives r = 0.126" treat M <= Tmax as the requirement. The thermal start actually used is at z0 = 0.01, that is T = 100 M, which would need M <= Tmax/100, about 4.8e13 GeV, giving r of about 1.3e-5. Fix: state which condition is meant. If it is the thermal start of C5, the mismatch is four more orders than quoted.

4. **Section 5: "a bath at 100M is the walk's first frame" is not a thermal bath.** At T of about 1e18 GeV, H = h T^2/M_Pl is about M_Pl/2. Gauge interaction rates of order alpha^2 T fall below H for all T above roughly 1e15 GeV. An "equilibrium" heavy abundance, a thermal read rate and the Boltzmann form of D and W have no support there. The paper frames the first-frame problem only as a CMB debt. It is also an internal inconsistency of the model's own equations. Fix: say so beside the tensor-bound sentence.

5. **C1: "reversed, -4.39e-9 against +3.60e-5" is unintelligible as written.** What is reversed, and which number belongs to which run? Fix: one sentence each.

6. **C4 table: the K = 261 row is marked NOT READ in the text but printed alongside the read rows, and it is the row the argument rests on.** Fix: mark it in the table, or remove it and argue from K = 400 alone.

7. **C3: "ten included cells of twelve".** The two excluded cells and the reason are not given. Fix: name them.

8. **References [13] and [16] lack their journals.** [13] is Nucl. Phys. B 843, 177 (2011). [16] is Nucl. Phys. B 856, 180 (2012). [21] is Acta Numerica 33, 1 (2024). [8] is the English translation; the original is Pis'ma Zh. Eksp. Teor. Fiz. 5, 32 (1967).

I found no error in any theorem, proposition or corollary.

## 4. Gaps and unstated hypotheses

**The frames are physical.** This is stated as a premise, clearly and more than once. What is not stated is that it is three premises:
- (a) Time is stepped.
- (b) Within a step, washout and flavour decoherence act as two sequential maps rather than one joint map. A single joint map per frame gives no order and no excess.
- (c) Leptons take one order and antileptons the other.

Hypothesis (c) carries all the C and CP violation, and it also breaks CPT between the sectors, since they share masses and rates but evolve differently. The paper says Theorem 1 "motivates but does not justify" it. I would go further. Theorem 1 concerns the inverse (time-reversed) frame with the read inverted, R^-1, which for the toy's read is anti-damping. The toy runs both sectors forward with the same damping read. Theorem 1 therefore supplies no motivation for the toy's assignment beyond the word "order". The sign of the result is free (admitted) and its size is set by n*, which is fitted to eta. The mechanism therefore has one sign and one magnitude to explain, and one free sign and one fitted magnitude. The paper's sentence "it is a measurement of the frame" is the honest reading and should be the only one offered.

**The identification with Sakharov's third condition.** Correctly flagged as an identification. The constant-width condition is really a statement about the frame clock against z. The decoherence rate per unit z is constant in the radiation era (I checked: Gamma_tau/(Hz) = c y^2 M_Pl/(hM)), so frames uniform in z give zero and frames uniform in proper time do not. The excess is produced by expansion making z nonlinear in t. That is a cleaner statement than "departure from equilibrium" and the paper should make it.

**The fixed-duration ladder.** The choice is attributed to a ruling made from "the record's text". A reader of this note cannot evaluate that. The sign of the excess depends on the ladder at every cell with kappa <= 0.2812, and the comoving ladder gives zero. So the ladder choice decides between positive, negative and nothing. The note needs a self-contained argument for proper-time frames. It should also state what a proper-time frame means for a bath (whose rest frame?) and whether a fixed proper cell in an expanding universe implies creation of cells, which is its own unpaid debt.

**The Planck-scale first frame.** Beyond error 4 above:
- Friedmann's equation and t = 1/(2H) are used at H of about M_Pl/2, where general relativity is not trusted.
- g* = 228.75 and tan beta = 45 to 55 mean the MSSM. A supersymmetric bath at 1e15 GeV or above overproduces gravitinos by many orders (bounds on the reheating temperature are roughly 1e5 to 1e10 GeV depending on the gravitino mass). The paper never mentions this.
- M of about 6e15 to 2e16 GeV with K = 2.864 needs a neutrino Yukawa of order one or larger: (h^dagger h)_11 is about K m* M/v^2, roughly 0.7 to 2. Perturbativity should be stated.
- Thermal production of heavy relics (monopoles if any unification is assumed) is not discussed.
- The "one-Dirac-mass spectrum" of arm E1 is not defined in this note.

**What the paper owes on primordial gravitational waves and the CMB if the start is taken seriously.** The paper states the debt honestly and names it the open question. What it should add:
1. The tensor bound is cited without a reference (BICEP/Keck 2021). The inequality r >= 0.036 (T/Tmax)^4 is derived under assumptions the paper lists and then says the walk does not satisfy. So the statement is "the standard bound does not apply and nothing replaces it", not "nine to ten orders too large". Either compute the walk's tensor spectrum or say plainly that no bound is currently known to be met or violated.
2. A hot big bang from t = t_Pl with no superhorizon epoch has the horizon and flatness problems in full. The CMB's acoustic-peak phase coherence and the superhorizon TE anticorrelation require correlations outside the causal horizon at recombination. "Supplied from its initial state" means roughly 1e90 correlated initial conditions. This is the standard argument against any no-inflation start and should be cited as such.
3. A thermal graviton background. A bath in contact with gravity at T near M_Pl leaves relic gravitons with Delta N_eff of about 0.01 or less after dilution by g*. This is harmless today, but it is a prediction and should be listed.
4. Isocurvature. The baryon number here is made by the heaviest state at the first frame, with a sign and size that depend on the local N_i. Any spatial variation of the start gives baryon isocurvature, which the CMB limits at the percent level.
5. The injected-source alternative (FH4) is non-thermal leptogenesis. Its source is "unpriced" at the preferred cell width. Until a source is computed, the abstract's "does" is conditional on an unspecified injection.

**Delta L = 2 washout.** Stated prominently and repeatedly, which is right. The factor e^-79 to e^-229 means the toy's numbers have no bearing on nature unless the protected direction B also evades Delta L = 2 washout. Delta L = 2 processes wash all flavour directions, so the expectation is that it does not. The paper should give that expectation and not leave it as "not shown".

**Other.** Delta L = 1 scatterings, thermal corrections, spectator effects and the second flavour's own Yukawa read are omitted. The lighter heavy states' washout of the asymmetry made by the heaviest is not treated; in the flavoured literature this is the central question of [14]-[16].

## 5. Prior work

**Accurate as cited.** Stueckelberg 1941; Feynman 1949; Sakharov 1967; Fukugita-Yanagida 1986; Buchmuller-Di Bari-Plumacher 2005; Giudice et al. 2004; Blanchet-Di Bari-Raffelt 2007; Engelhard-Grossman-Nardi-Nir 2007; Bertuzzo-Di Bari-Marzola 2011; Nardi-Nir-Roulet-Racker 2006; Shindou-Yamashita 2007; Trotter 1959; Strang 1968; Blanes-Casas-Murua 2024. Volumes and pages are right, apart from the missing journals in error 8.

The Section 7 statement of what was read, what was checked by abstract only, and what was not opened is unusually candid and should stay. But six foundational references are cited unopened, including Sakharov and Fukugita-Yanagida. A referee will ask that they be read.

**Convergence is presented as convergence.** The start-dependence through a protected flavour direction is credited to [14], [15], [16], [18] and called "a convergent finding, not a new effect of the ordering". The O(1/n) law is called the standard first-order splitting error. Corollary 1 is called the exact form of the known conjugacy. That is the right register. Corollary 2 is claimed as the only item not found stated; I agree it is elementary, and "probably folklore" is fair. I found no prior paper proposing a matter excess from the ordering of sub-steps in a discrete time evolution, in one search; I cannot exclude one.

**Missing, with citations.**
- Lie is named and not cited: S. Lie and F. Engel, Theorie der Transformationsgruppen (Teubner, Leipzig, 1888-93).
- Suzuki is not mentioned: M. Suzuki, Commun. Math. Phys. 51, 183 (1976); Phys. Lett. A 146, 319 (1990).
- Flavour in leptogenesis, the founding papers: R. Barbieri, P. Creminelli, A. Strumia, N. Tetradis, Nucl. Phys. B 575, 61 (2000); A. Abada, S. Davidson, F.-X. Josse-Michaux, M. Losada, A. Riotto, JCAP 0604, 004 (2006); A. Abada et al., JHEP 0609, 010 (2006); A. De Simone, A. Riotto, JCAP 0702, 005 (2007).
- The CP asymmetry and where it vanishes: L. Covi, E. Roulet, F. Vissani, Phys. Lett. B 384, 169 (1996). The asymmetry is proportional to Im[(h^dagger h)_ij^2]. For a Dirac mass matrix with one mass (h^dagger h proportional to the identity), every unflavoured and flavoured one-loop asymmetry vanishes. The paper uses a "one-Dirac-mass spectrum" and sets epsilon = 0 "by construction". If the spectrum makes epsilon vanish, that is a known consequence of the standard formula and should be stated and credited, not presented as a modelling choice.
- N2-dominated leptogenesis: P. Di Bari, Nucl. Phys. B 727, 318 (2005); O. Vives, Phys. Rev. D 73, 073006 (2006).
- Sphalerons, invoked and not cited: V. Kuzmin, V. Rubakov, M. Shaposhnikov, Phys. Lett. B 155, 36 (1985); J. Harvey, M. Turner, Phys. Rev. D 42, 3344 (1990).
- Non-thermal production of heavy neutrinos (FH4 and FIRST-HEAT-2): G. Lazarides, Q. Shafi, Phys. Lett. B 258, 305 (1991); G. F. Giudice, M. Peloso, A. Riotto, I. Tkachev, JHEP 9908, 014 (1999); T. Asaka, K. Hamaguchi, M. Kawasaki, T. Yanagida, Phys. Lett. B 464, 12 (1999).
- An excess without a CP phase in decays, from a T-odd or CPT-odd background: A. Cohen, D. Kaplan, Phys. Lett. B 199, 251 (1987); O. Bertolami, D. Colladay, V. A. Kostelecky, R. Potting, Phys. Lett. B 395, 178 (1997). This is the nearest prior class to the present mechanism and is not mentioned.
- Discrete time as physics: T. D. Lee, Phys. Lett. B 122, 217 (1983).
- The tensor bound: BICEP/Keck Collaboration, Phys. Rev. Lett. 127, 151301 (2021). The observed eta: Planck Collaboration, Astron. Astrophys. 641, A6 (2020).
- Gravitino bound: M. Khlopov, A. Linde, Phys. Lett. B 138, 265 (1984); M. Kawasaki, K. Kohri, T. Moroi, Phys. Rev. D 71, 083502 (2005).
- The bound M <~ 1e14 to 1e15 GeV from Delta L = 2 washout is in [10] and [11]; the paper should say its masses violate a known bound, in those words.

## 6. Abstract against body

The abstract is long, careful and mostly matches. Four points:
- "Its size is set by the frame duration" is true, but in the body the frame count is solved from the observed excess. The abstract should say the excess is an input.
- "(ii) ... at 12 of 12 cells" reads as a computed discovery. It is a check of a consequence of Corollary 2(b).
- "an injection of about 1.2 to 1.8 equilibrium numbers ... does" claims more than the body. The source is unpriced, the sign is a free assignment, and the numbers hold only without Delta L = 2 washout. The abstract's last sentence partly repairs this.
- The abstract claims less than the body in one place. Proposition 3 and the A0 + N_i A1 decomposition are the paper's most useful structural results on the start-dependence, and the abstract does not mention them.
- The title's "exact mirror law" is Theorem 1, which is not used by anything after Section 2.1. The paper's working results are Theorem 2 and Corollary 2.

## 7. Readability for a non-specialist

The "film" paragraph opening Section 1 is good and should be kept. After it the paper loses a general reader at these points:
- **Abstract.** It is one 330-word paragraph containing a credits list, three numbered results, record names ("CELL1") and an unexplained "12 of 12 cells". Split it. A reader should get the result in the first three sentences.
- **Section 2.1.** "Spin rule", "returning modes" and "five bits of timing" arrive without a sentence saying what the walk is. Since only the hops are used, say so and drop the rest.
- **Proposition 1.** A, B and X are never said in words. A is the amount in the flavour direction the heavy state decays into, B the amount in the perpendicular direction, X their coherence. p is the tau share of the decay direction. The read is the tau Yukawa interaction measuring flavour. One sentence each would make Section 3 legible.
- **"Read", "travel", "count", "cell", "rung", "ladder", "join".** These are house words. A glossary line mapping each to the standard term (decoherence step, washout-and-source step, B-L charge, parameter point, frames per e-fold, frame spacing, self-consistency condition) is needed.
- **Sections 4 and 5.** These read as a lab notebook: "NOT READ", "staked", "banked", "gates G1-G6", "branch B3", "N1/N2", "arm E1", "ruling D-TAU", file paths in running text. A reader outside the programme cannot tell what was decided in advance from what was seen. Move the bookkeeping to an appendix and state each result as a sentence with its settings.
- **C5.** The joining relation N n* = 0.34549 (M_Pl/v)^4/h appears with no derivation or motivation. As printed it looks like numerology. Either derive it in three lines or drop C5 to a remark.
- **Undefined in the text:** K (the decay parameter), z_B, m-bar, "equilibrium numbers", n_M at first use, g* (never stated; I inferred 228.75).

## 8. Verdict: major revision

The mathematics is correct, and it is modest: a clean conjugacy lemma for two-map splittings with a conserved count, with a neat exact rescaling on geometric steps. The numerics are reproducible from the paper's own description; I rebuilt them independently and matched every number I tried. The crediting is honest and the limits are stated more openly than is usual. What keeps it from acceptance is that the physical section rests on a hand-placed C-, CP- and CPT-odd assignment with a free sign and a fitted size, in a model whose omitted process would erase the result by e^-79 or more, started in a bath that cannot be thermal. And the presentation is a record log, not a paper.

The three changes that matter most:

1. **Separate the note in two, or reorder it so the exact part stands alone.** Theorem 2, Corollaries 1 and 2, and Propositions 2 and 3, with the toy as an illustration and the reproduced numbers, is a correct short note on splitting order. The cosmology (C5, Section 5) is a conditional exploration and should be labelled as such in the title and abstract, with the three-part premise (stepped time, sequential sub-steps, opposite order for antileptons) stated as three hypotheses and the CPT status of the third addressed.

2. **Confront the start directly.** State that the Boltzmann equations and the "equilibrium" start are not valid at the first frame (interaction rates far below H; H near M_Pl). State the gravitino and perturbativity problems of the MSSM numbers used. State the horizon, coherence and isocurvature debts with their standard citations. And give the expectation, not just the absence of a run, for Delta L = 2 washout. Print the A0 + N_i A1 decomposition with its crossing near N_i = 0.70.

3. **Rewrite Sections 3 to 5 for a reader who has no access to the records.** Define A, B, X, p, K, kappa and g* in words; give a glossary for the house terms; derive or drop the joining relation; move gates, stakes, amendments and file paths to an appendix; fix the eight items in Section 3 of this report; add the missing references.

Sources consulted online:
- [Leptogenesis for pedestrians, arXiv:hep-ph/0401240](https://arxiv.org/abs/hep-ph/0401240)
- [BICEP/Keck constraints, arXiv:2112.04466](https://ar5iv.arxiv.org/html/2112.04466)
- [Gravitino constraints on supergravity inflation, arXiv:2111.03645](https://ar5iv.labs.arxiv.org/html/2111.03645)
- [Real-time simulation of asymmetry generation in fermion-bubble collisions, arXiv:2412.10365](https://arxiv.org/pdf/2412.10365)