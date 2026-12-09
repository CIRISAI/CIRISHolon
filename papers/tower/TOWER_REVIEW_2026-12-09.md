# Blind review of the tower, 2026-12-09 (NEW_TOWER task D3)

Reviewer: one blind adversarial referee, with four delegated readers (papers 1 and 2; 3 and 5; 4 and 6; 7 and 8)
whose findings I spot-checked against the files before using them. Everything is at worktree commit `1589a890`.
I read the following in full: `papers/tower/intro.tex`, `NEW_TOWER.md`, `cover.tex`, `pages.tex`, `build.sh` and
`CLAIMS.tsv`; paper 0; the fair table in `STEELMAN.md`; and the records named below. A record citation that is not
backed by a check I or a delegated reader ran is marked as such. This review edits no paper and no root document.

## Verdict

Most of the mathematics is sound: the read's algebra (`Read.lean`), the walk's dispersion and speed bound, the
returning-mode census, the half-trace and the thirds identity, the sixteen-word combinatorics, and the rank-one
algebra all check. Many of the numbers match their run files.

The tower's physical claims do not stand as worded. In at least nine places the summary pages (`intro.tex`,
`STEELMAN.md`, `CLAUDE.md`) call something *derived*, *forced* or *output* that the programme's own records call one
of the following:
- a choice (the reading of the sixteen; the tripling; the turning law; the readout point; the cell width; tan beta);
- a post-hoc fit (the neutrino rule; tan beta `51.9`; the lightest neutrino);
- a miss (RANK-JOIN-1; the dark ratio under the mass-like reading; the bottom and strange masses);
- not read as frozen (KEYSTONE-1; FIRST-HEAT-2's arms).

Many of the papers state these limits honestly in their bodies. The introduction and the fair table drop them.

The fair table does not apply one standard to all three columns. Applied evenly, it gives the frame about 7.5 of 18
(range 7.5 to 9), not 14.5, level with the smooth GUT's 7 rather than twice it. That is also before adding the rows
where the frame is tested against nature and stands worse than the Standard Model.

No page claims that anything computes faster than a classical computer in the physical world. The rule on root
documents applies to two passages:
- `CLAUDE.md:41` claims faster-than-light travel without saying "in the walk's model".
- `STEELMAN.md` presents a GPU simulation as a "physical medium" for the drive.

The walk's own record contradicts the first: local operations leave the front at exactly one cell per frame.

**Counts: 24 MUST FIX, 25 SHOULD FIX.**

---

## MUST FIX

### A. The introduction and the fair table (`papers/tower/intro.tex`, `STEELMAN.md`)

1. **The neutrino masses are post-hoc fits, presented as stated "with no neutrino measurement".**
   - **Where:**
     - `intro.tex:68`: "partly: all three with no neutrino measurement, 2.24, 8.96, 50.17 meV".
     - `intro.tex:98`: "Frozen ahead of its measurement: the ratio of the neutrino mass gaps, 33.361".
     - `intro.tex:100` repeats the first.
     - The same wording is in `STEELMAN.md:566` and `:630` and `CLAUDE.md:58`.
   - **Record (`conformance/omega/NU_GAPS1_STAKE.md:9-24`):**
     - "The rule below was found AFTER looking at the measured mass gaps."
     - 400 rule variants were enumerated: "17 fit the second mass and exactly one ... also fits the third. The effective look-elsewhere factor is about 100 to 400. **Both fits count as zero.**"
     - `m1` uses "the identity value" taken from the measured horizon. "The walk's own value, 1.61 meV ... is NOT used. At 1.61 meV the second prediction ... would give a smaller gap 48 % low, already dead. That the identity value is used is a choice."
     - `STEELMAN.md:91` itself says "The rule was found after the data and its fits count as zero". Line 566 of the same file and the intro still score the row.
     - Arithmetic check: 8.96 and 50.17 meV are `sqrt(m1^2 + Dm^2)` with the measured gaps (`2.24^2 + 75.3e-6 eV^2 -> 8.96`; `+ 2.511e-3 -> 50.17`).
   - **Fix:**
     - Score the row "measured" for the frame, as for the other two columns.
     - Keep `33.361` in the tests table as a prediction for the next 0.5 % measurement, with the note "rule found after the data, fits count as zero".
     - State that `m1 = 2.24` meV is the identity value from the measured horizon, and that the walk's own value is 1.61 meV.

2. **The closure at tan beta `51.9` is a fit, and its "outputs" are inputs.**
   - **Where:** `intro.tex:69`: "the loop closes on the measured horizon at tan beta = 51.9 with K, the lightest neutrino and the sum as outputs". The same wording is at `:100`, `STEELMAN.md:567` and `:636-640`, `CLAUDE.md:23,58`, paper 6's abstract (`papers/6/read_order.tex:31`) and paper 7 §6.
   - **Record (`conformance/unify/TABLE_ROWS2_RESULTS.md:5`):** "Nothing here was staked before it was run".
   - **Record (`:21`):** tan beta is "interpolated between 51.5 and 52.0" to the point where predicted/measured horizon is 1. The measured horizon therefore fixes tan beta.
   - **Engine (`join52.rs`, via `lightest_mass_mev(r*n_meas)`):** the lightest mass is a function of the horizon alone, so it equals 2.2404 meV at r = 1 by construction. Paper 7 says so itself (line 216).
   - **The sum** uses the measured splittings and assumes normal ordering. Inverted ordering gives `101.26` meV (`ARITH1_RESULTS.md`, row 3).
   - **The cost, left off every summary page:** at `51.9` the top pole mass is `178.5` GeV against `172.57`, 3.4 % high (`TABLE_ROWS2:24-26`). Paper 7's own bar is about 1.3 %.
   - **Fix:** say "tan beta = 51.9 is the value at which the loop's horizon equals the measured one". Give K there as the one quantity evaluated at it. Drop "outputs" for the lightest mass and the sum, and state the top at 178.5 GeV beside it.

3. **RANK-JOIN-1's miss is not carried.**
   - **Record (`conformance/unify/RANK_JOIN1_RESULTS.md`, read 2026-12-09):** branch RJ-MISS-HIGH. At rank one's own Dirac coupling (104.574 GeV) the join closes nowhere on K in [0.25, 4.049] at tan beta 50 (`g > 0` at 37 of 37 points). It needs 181.0 GeV, a factor 1.731.
   - **Where it is missing:**
     - `intro.tex` never mentions it, and its row 14 credits the closed loop.
     - `STEELMAN.md:650` still says "Campaign 130 is frozen and reads".
     - `STEELMAN.md:59` gives `205.1` GeV where the results give `181.0`.
     - Paper 7 says "its run is next" (`papers/7/three_copies_one_read.tex:223`) and "not run" (`:245`).
   - **Why it matters:** the loop in item 2 uses a unit Dirac coupling, not the one the frame's rank-one reading gives. When the frame's own coupling is used, the join misses.
   - **Fix:** state RJ-MISS-HIGH and its factor wherever the closed loop is stated.

4. **"Three families, derived ... for every axis and strength of the read, in Lean; staked and read on 1,296 of 1,296 modes" (`intro.tex:62`, `:96`, `:98`; `STEELMAN.md:559`; paper 0 `:106`, `:140`) claims more than three records support.**
   - (a) **The Lean.**
     - `OneClass.one_class_read` (`lean/CIRISHolon/OneClass.lean:83-95`) carries the hypothesis `hψ : ∀ x, cls x ≠ c → ψ x = 0`: the state is assumed zero off its class.
     - With that hypothesis the theorem says only that a site-local map acting as the identity where the state lives leaves it alone.
     - The physical step, that the three copies are states supported on disjoint site classes, is the assumption. `CLAIMS.tsv` already marks it NARROWER (F5: "the copies-are-classes step is owed").
     - `Locks.rate` is defined as an outer product, so `rate_rank_one` checks a definition.
   - (b) **The stake.**
     - `conformance/unify/KEYSTONE1_RULING_2026-12-07.md:7`: "As frozen, without the amendment, the stake reads NOT READ on form. Amendment 1 was written with both runs seen."
     - `CLAUDE.md`'s own rule says such a result is "a hit under the amendment". The intro and paper 0 say "staked and read".
   - (c) **What "three" means.**
     - The tripling factor is chosen (paper 7:72, "n = 3 gives three families; how ... sets this tripling ... is campaign 131's run").
     - Rank one gives one massive family and two massless.
     - THREE-FAMILIES-1's family test returned T: 27 identical cosets, "not families in its sense" (delegated reader; I did not open its READ file).
     - Leptons come with nine identical copies, which paper 7's abstract (`:31`) says "are removed by what breaks rank one". No record shows that removal, and Proposition K-OBS (`:148`) proves that no subgroup identification removes them.
     - LEP's invisible-Z count, `N_nu = 2.984 +- 0.008`, is not mentioned anywhere in the tower.
   - **Fix:** "One read gives one of three copies a rate, on states supported on one class (Lean, under that hypothesis); the tripling is chosen; the light families and the removal of the extra copies are owed; KEYSTONE-1 is a hit under amendment 1."

5. **"The geometry forces the speed of light" / "one top speed, derived" (`intro.tex:56`, `:96`; `STEELMAN.md:553`; `CLAUDE.md:14`) omits what paper 4 itself shows.**
   - **What paper 4 shows:** the interacting walk gives the electron and the photon different speeds, `c_e - c_gamma = -2.45e-3` at `alpha = 1/105` "before the counterterm" (`papers/4/interacting_walk.tex:73`).
   - **What removes it:** a tuned setting. `conformance/unify/LORENTZ3C_ROUTE_R.md:21-22`: "One setting of -0.02051 times the coupling cancels it. The setting and the readout point are put in."
   - **The size of the problem:** paper 4:50 cites Collins, Perez, Sudarsky, Urrutia and Vucetich. Bounds exclude a difference of this size by about twelve orders.
   - **Also, from paper 1:** what step 1 proves is a cube-shaped cone (the support moves one cell per axis, `sqrt 3` along the diagonal; `papers/1/offset_walk.tex:29`). The round bound holds for group velocity only.
   - **Fix:**
     - Say that one cell per frame bounds the support by construction of a nearest-neighbour update.
     - Say that the round bound holds for packet centres.
     - Say that Lorentz invariance of the interacting theory needs a counterterm tuned to `0.0205` per unit coupling.
     - Score the row accordingly (see the rescoring).

6. **"Converged over six resolutions" / "inside the sixth resolution's error" overstates the record.**
   - **Where:** `CLAUDE.md:14`; `STEELMAN.md:590`; `intro.tex:100`; paper 4's abstract `:37-41`.
   - **What the record says (`conformance/unify/PRICE_FORM1_RESULTS.md:27-36`):**
     - "Branch: NOT-PINNED".
     - The step from level 5 to 6 is `q' = 0.76` of the one before: "a slower approach has appeared ... the limit is not yet fixed."
     - The 8.5e-5 error is the extrapolation's from levels (3, 4, 5). Aitken on (4, 5, 6) gives `A_inf = 3.5554932`, still `6.2e-5` below 32/9.
   - **A transcription error, carried into three places:** paper 4 prints the level-3 coefficient as `3.555380` (abstract `:41`, Fig. 1 `:128`, caption `:133`). The record gives `3.5553841`. So "seventy-five times smaller" (`:123`) should be about 80.
   - **PRICE-FORM-2:** the stake that decides it is not on main. `c71748fd` is not an ancestor of HEAD, and there is no `conformance/unify/PRICE_FORM2*`. Paper 4's bibliography and `CAMPAIGNS.md:395` both cite it.
   - **Unfinished work:** paper 4 still carries ten `\pending{...}` marks.
   - **Fix:**
     - Write "computed at six resolutions; the limit is not fixed (NOT-PINNED, q' = 0.76)".
     - Correct 3.555380 to 3.555384.
     - Land the PRICE-FORM-2 stake on main or cite its branch.
   - **The ledger:** `CLAIMS.tsv` row CL02r is itself wrong. A record does exist: `conformance/unify/price_form1/runs/l2gpu/P_L6.json`.

7. **"With no regulator in it" (paper 4 `:37`, `:371`) is contradicted by the record.**
   - The readout point `(3, 1.8, 0.8)` is chosen to make `ln[kappa^2/(xi^2+(3p)^2)] = 0`. `LORENTZ3C_ROUTE_R.md:41` says "the stake's readout ... makes the logarithm zero".
   - At any other readout X moves by `ln(...)/(16 pi^2)`.
   - **Fix:** name the readout point as a choice. Its dependence is part of the "price in a regime".

8. **Dark matter is presented as derived on a squared-charge ratio. The programme's own mass-like reading misses by 11.5 sigma.**
   - **Where:** `intro.tex:71`, `:100`; `STEELMAN.md:569`; `CLAUDE.md:45`; paper 8:84; paper 5:234.
   - **Record (`conformance/unify/WORD_COST_RESULTS.md:8-21`):** "No single observable gives both. The COMPARE outcome is CMP-SPLIT."
     - Upkeep gives `4.6192`, a pull of `-11.46` sigma.
     - Squared charge gives `5.3333`, but the neutron at `0.6667` of the proton.
     - ONE-READ-1's section 8 reproduces `R1 = 4.619215425` at the record's point (`ONE_READ1_RESULTS.md`, campaign 139 line).
   - **The physics:** the sum of squared charges over a generation (16/3) is a standard trace, the QED beta-function coefficient. Using it as a mass ratio rests on three things the record does not motivate:
     - mass proportional to summed squared charge;
     - one sixteen per baryon;
     - "dark because balanced in every charge". A hydrogen atom is also balanced. The sixteen contains coloured, electrically charged states. Why it neither annihilates nor scatters, and why it passes BBN and CMB, is not addressed.
   - **Fix:**
     - Report CMP-SPLIT and the -11.46 sigma beside 5.333 everywhere.
     - Score the row "partly: a candidate", the GUT's word. `STEELMAN.md:569` itself says "the mass reading is a campaign (139)".

9. **Dark energy is "derived" on an identity.**
   - **The identity:** `Lambda x cell area = 3 / N^2` with N the final (de Sitter) horizon in cells is `Lambda = 3/R_dS^2`, the definition of the de Sitter radius. The share `(n/N)^2 = 0.685`, with n the Hubble radius, is `Omega_Lambda = Lambda c^2/(3 H0^2)`, again an identity on measured H0 and Lambda.
   - **The record:** the ledger already says so (`CLAIMS.tsv` CL11c: "dark energy as a count of frames ... ABSENT").
   - **The predictive part:** the joining relation's N. It moves from `1.8899` to `0.6367` times the measured horizon across tan beta 48.9 to 55 (`STEELMAN.md:354-358`). The staked value, r = 1.929, "holds in about half of the draws" (`conformance/ARITH1_RESULTS.md:15`).
   - **Fix:** score "partly: a candidate relation for N, within a factor 2", and state the identity as an identity.

10. **"Top and bottom masses: derived from tau" (`intro.tex:64`; `STEELMAN.md:562`) omits the bottom's miss and the choice of tan beta.**
    - **The record (`conformance/unify/MASSES1_RESULTS.md:10-12`):**
      - `m_b(m_b) = 4.867` GeV against `4.183`: "MISS; THRESHOLD-ALLOWED, Delta_req = +0.197".
      - The top "HIT" is inside a band of `[158.0, 189.9]` GeV over tan beta 45 to 55.
      - `m_s` and `m_d` are MISS at +49 % and +26 %.
    - **Credit:** the relation is the Yukawa unification of Ananthanarayan–Lazarides–Shafi and Hall–Rattazzi–Sarid. It is credited in `MASSES1` and `PRIOR_ART.md` C25, but not in paper 7.
    - **Fix:** state the bottom as a tree-level miss closed by a chosen threshold, tan beta as chosen, and the credit.

11. **"Charge in thirds ... held by the closed group, never the lone word ... at every corner that turns" (`intro.tex:60`, `:96`; `STEELMAN.md:558`; paper 3:35, :238) is false as worded.**
    - `lean/CIRISHolon/Forced.lean:133`, `all_pi_lone_third`: "At the all-π corner ... the lone word is its own group and holds 1/3". That corner turns (`Phi = 24`).
    - `StraightLine.lone_third_iff` puts lone thirds on a whole surface. "Never alone" holds on the 108-point grid (`held_patterns_thirds`).
    - **Fix:** "at the one- and two-π corners and at the 108 held patterns of the grid".

12. **"One generation's hypercharges: forced by the walk: 1 reading of 65,536" (`intro.tex:59`; `STEELMAN.md:557`; `CLAUDE.md:27,57`) is contradicted by paper 5 itself.**
    - **Paper 5's own text:**
      - `papers/5/sixteen.tex:35`: "'Minus one beat' is not a result; it is the choice that makes the charges balance. The walk does not produce this assignment; the assignment is a known labelling of one family, renamed in clock words."
      - `:37`: "Nothing else about the walk is used here".
      - `:205`: "both parities give a generation, of opposite chirality, and the rule selects which is called left-handed."
    - **The Lean:**
      - `Forced.reading_forced` compares against a target that is the forced assignment's own census.
      - `reading_forced_sm` compares against `smGen`, "written by hand from the textbook table".
      - `forced_iff` is `decide` on the parity rule, never joined to `corner_phase` (`CLAIMS.tsv` P5j NARROWER).
    - **The record (`SIXTEEN_FORCED1_RESULTS.md:4-6`):** a blind reviewer "showed by enumeration that its outcome could not fail" (delegated reader's quote).
    - **Fix:** "given the identifications colour = corner bits, w1 = beat, Q = b + |n|/3 - 1, and the Standard Model's table as the target, w2 is unique". The charge formula is SU(5)'s `Q = u - (r+g+b)/3`; credit Hamilton–McMaken and Baez–Huerta as paper 5:112 does.
    - The row should score as the GUT's does, "derived given the sixteen", or "partly".

13. **"Gauge group: derived (selected: 4 of 132)" (`intro.tex:58`; `STEELMAN.md:556`) uses no input from the walk.**
    - GROUP1 is the classical chiral, anomaly-free filter.
    - Its cutoffs are hidden: simple groups only, rank at most 8, dimension at most 32, which is what excludes SO(14)'s 64.
    - Its embedding test assumes SU(3)×SU(2)×U(1) (delegated reader; paper 5's appendix presents it, correctly, as a re-derivation of Georgi–Glashow and Okubo).
    - The same filter would give the smooth GUT the same credit.
    - **Fix:** "assumed (the Standard Model's group as target; the filter re-derives Georgi–Glashow)".

14. **"Strong CP: partly: unobservable at rank one" (`intro.tex:66`; `STEELMAN.md:564`).**
    - At rank one the up and down quarks are massless. A massless up quark is the textbook route by which theta becomes unobservable, and lattice QCD excludes it (`m_u` is nonzero at many sigma).
    - Rank one is already contradicted by the measured light-quark masses, so it cannot earn credit on strong CP.
    - **Fix:** score "open". The breaking of rank one owes it (campaigns 131, 135).

15. **"Matter over antimatter: ... the antimatter order forced by CPT" (`intro.tex:69`) omits that the sign is chosen.**
    - Paper 6 itself:
      - `papers/6/read_order.tex:156`: "The sign of the net is fixed by two free choices ... With leptons on ER a positive net is L>0, which sphalerons turn into B<0."
      - `:235`: "The records call the sign of the thermal-start net ... the 'matter sign'; by the sphaleron remark ... that label fits the opposite assignment."
    - So which order matter takes is not forced, and on the paper's own convention the thermal start gives B < 0.
    - `CLAUDE.md:23`'s "from an empty start ... the wrong sign, and with the heavy states filled ... right" is inverted against paper 6:156.
    - **Fix:** state the sign as a choice of assignment and reconcile `CLAUDE.md:23` with paper 6.

16. **"The thermal start ... is the walk's own first frame, the two agreeing to 1.4e-5" (paper 0 `:152`; STEELMAN's first-heat passage) omits that the branch is BLOCKED and that the test is not independent.**
    - **Record (`conformance/omega/FIRST_HEAT2_RESULTS_PART2.md:10-14`):** "A-BLOCKED (B is B-BLOCKED)" at both widths. RULING2-1 to -3 are still "for the research lead to confirm".
    - **Why A2 is not independent:** it compares a thermal start at `z = 0.010893` with a thermal start at `z = 0.01`. The 1.4e-5 shows the result is insensitive to the start's z. It does not show that the first frame is a thermal bath of heavy states.
    - **Order of events:** FIRST-HEAT-2 was staked at 16:37 on 2026-12-06, after FIRST-HEAT-1's sign flip was read at 13:11 the same day (git log).
    - **Not stated in paper 0:**
      - the CMB arm finds a standard history gives gravitational waves "about a billion times too large" (`STEELMAN.md:84-86`);
      - paper 6's own washout exponents (227, 78) and its omission of Delta L = 2 (delegated reader).
    - **Fix:** carry A-BLOCKED, B-BLOCKED and the dates where the result is stated.

17. **The horizon "staked before the run, and held: 1.929 inside [1/2, 2]" (`intro.tex:98`).**
    - The record adds: "The horizon result holds in about half of the draws. r = 1.929 sits 3.6 % inside the band's edge" (`conformance/ARITH1_RESULTS.md:15`).
    - The band is a factor of 4 wide.
    - The joining relation `rho_Lambda = m^4` is a premise.
    - The prediction uses the identity value of m1, not the walk's 1.61 meV.
    - **Fix:** state all four.

18. **"No free parameter ... assumes nothing" (`intro.tex:93`; `STEELMAN.md:584-599`; `CLAUDE.md:56`) is contradicted by choices named in the records themselves.** Each is chosen, or fitted to a measurement:
    - tan beta: 50 for the reader, 51.9 from the horizon, "near 49 ... fixed by the measured top and bottom masses" (`STEELMAN.md:592`);
    - the cell width, 1 or 3.53 Planck lengths, which give incompatible results in paper 6's abstract;
    - the turning law `g = 1 - cos` (paper 8:37, owed as campaign 100b; `g = sin^2` "leaves the eight corners unturned");
    - the tripling n = 3;
    - the readout point `(3, 1.8, 0.8)`;
    - the counterterm (item 5);
    - the 32-lattice: the eight return periods are a property of L, and L = 30 gives 5, 10, 15, 30 (paper 2);
    - the identity value of m1;
    - the three neutrino patterns;
    - the threshold Delta_b;
    - the partner window and MSSM content (g* = 228.75), shared with the GUT;
    - the joining premise;
    - the wall's position;
    - the read's axis (60 degrees) and widths at every staked point.

    Each is legitimate as a modelling choice. None is consistent with "assumes nothing".
    - **Fix:** list them on the summary pages, and score the table under them.

19. **"It trails on no row" and the row set (`STEELMAN.md:597-600`, `intro.tex:93`).**
    - The 18 rows were "chosen by the session lead" (`STEELMAN.md:576`).
    - Rows where the frame is tested against nature and stands worse than the Standard Model are absent:
      - Lorentz invariance in the interacting theory (item 5);
      - the masses of the two light families (rank one: zero);
      - the strange, down and bottom masses (MISS, item 10);
      - the number of light neutrinos (27 lepton-doublet copies at leading order against LEP's 2.984).
    - **Fix:** add these rows, or drop "trails on no row".

### B. The papers

20. **Paper 0's mark: what ONE-READ-1 shows, and what it does not.**
    - `papers/0/the_read.tex:142` says "Each floor's banked number is reproduced through one shared function for the read, each tier on its own certified kernel: ... 353,508,704 calls on five kernels, none refused and none differing from its referee in any bit."
    - The count is a software-conformance result: the kernel equals the referee bit for bit. It is not evidence about nature, and the paper should say so.
    - "Each tier on its own certified kernel" overstates for TS:
      - `ONE_READ1_RESULTS.md` (record section): "TS's letter is (c), written on a void plant, pending a ruling" (plant TP17 "reaches no returned bit and cannot convict").
      - `NEW_TOWER.md:97-99` (B5) still lists TS's kernel step as building.
    - **Fix:**
      - Say "bit-identical to the referee (software verification)".
      - Disclose TS's open plant ruling and the order of its read: TS was read before amendment 7's binding, then read again in order (`one_read1/TS_REREAD.md`).
      - Reconcile B5.

21. **Paper 0's eight read moments "at thirds of the unit ... read on the walk within 0.02 %" (`:101`, `:142`).**
    - The reads are placed at offsets `o = b + (3 - j)/3` by construction (`FRAME_SIXTEEN1_STAKE.md:9-10`, delegated reader). R1 reads whether the moment equals the offset at which the read was placed.
    - The departure is nearly constant (0.0188 % to 0.0200 % at all 18 points), so it is a second-order term.
    - R1 therefore tests the linearity of the read in its placement. It does not test that the walk places reads at thirds.
    - **Fix:** state what R1 tests.

22. **Paper 7 is stale against three reads of 2026-12-08 and 2026-12-09.**
    - RANK-JOIN-1 is read as RJ-MISS-HIGH (`:223`, `:245` say "next" and "not run").
    - D8 is read: D8-TWO-EQUAL, "rank two with two equal. It cannot make a light second family" (`BREAK_RANK_ONE1_RESULTS_D8.md`). Line 227 lists D8 as remaining, and `intro.tex:45` says "the next line reads the order of two reads".
    - The abstract's claim that the ninefold "is removed" (item 4).
    - **Fix:** update all three.

23. **Paper 8 leaves out the dark-ratio miss and names particles without support.**
    - `papers/8/origin_costs_nothing.tex:84` gives the upkeep 4.6192 "just under 14/3" without the record's verdict: z = -11.46, CMP-SPLIT.
    - Lines 24, 29 and 80 name the origin words "the electron's and the neutrino's".
      - The corner holds the Q = -1, 0 doublet of *a* generation, and nothing picks the electron over the tau, whose class paper 7 makes heavy.
      - The antielectron word pays rent while the electron word does not.
      - Nothing is compared with the electron's 0.511 MeV.
    - The turning law `g = 1 - cos` decides the result and is stated as owed only at `:88`.
    - **Fix:** carry the miss; call them "the two words on the origin corner (the lepton doublet's charges)"; put g in the abstract as an assumed law.

24. **Paper 2 contradicts itself on Lean.**
    - `papers/2/returning_modes.tex:231` says the census is checked in Lean (`periods_32`).
    - `:283` says "that no other period occurs, and the counts, are proved by hand". It also pins `81aa2382`, which has no `Periods.lean`; I checked with `git cat-file`.
    - `:283` cites `vel_axis_sq` for the axis speeds, but it covers only the +1 case (`CLAIMS.tsv` P2h NARROWER).
    - **Fix:** update line 283, and pin a commit that has `Periods.lean` (`be58e5f9` or later).

---

## SHOULD FIX

1. **Paper 0's numbering does not match the tower's.**
   - Paper 0 §4's table numbers floors 1 to 5: thirds 1, sixteen 2, matter 3, families 4, origin 5. The tower numbers them 2/3, 4, 5/6, 7, 9.
   - So `:51` "floor 4's read has keep 2exp(-h)-1" and `:122` "floor 4 on the spin" mean the families floor, which is floor 7 in the tower.
   - `:78` "On floors 2 and 3 the travel is a washout" means the matter floors, 5 and 6.
   - `ONE_READ1_RESULTS.md` uses the same old numbering ("WC (floors 1 and 5)", "TS (floors 2 and 3)", "Lane R (floor 4)").
   - Fix: use one numbering.
2. **Paper 0 abstract:** "Theorem 1's eight parts and Proposition 2". The paper has one proposition, which is numbered Proposition 1.
3. **Paper 0:116, "rows five, six and nine are where they act":** row 7 (the copies) also rests on the read's locality. Fix: say which rows use which parts of Theorem 1.
4. **Paper 0:118, "Three campaigns, staked apart, read one fact":** WORD-COST-1's B3 was "Forced before the run" (stake section 8, delegated reader). The blind reviewer of that stake saw R1 at the staked point, and off-point values "moved the B3 rule" (stake line 56). Fix: disclose this.
5. **`tower.pdf` is stale.** It was last built `1324f01f` (2026-12-08 21:17), before paper 0's mark was filled (2026-12-09 12:06). Fix: rebuild.
6. **`cover.tex` is stale.** It reads "seven papers", 7 December, with blind-review statuses from that date. It is unused by `build.sh`. Fix: delete it or update it.
7. **`intro.tex:13`** is dated 8 December but describes reads of 9 December.
8. **`CLAIMS.tsv` inconsistencies** (delegated readers; spot-checked on P5j and CL02r):
   - CL06b, SM33 and SM318 say PROVED where P5j says NARROWER for the same theorems.
   - P3f marks p:values PROVED where Lean covers only place 2.
   - CL03r cites BEAT_CYCLE1 for values that are in WORD_COST.
   - CL02r says no record exists for 0.0205139, but `price_form1/runs/l2gpu/P_L6.json` has it.
   - The ledger tracks no numeric claim: the neutrino masses, couplings, Higgs, dark ratio and horizon all have no rows. Fix: add rows for them.
9. **Paper 1:27** cites `step1_one_cell_per_frame` for Proposition p:comp (a group-velocity statement, ABSENT in Lean: `CLAIMS.tsv` P1c). Step 1 is a support bound on the d = 0 frame. Paper 1:147 calls the cube "the light cone of the walk".
10. **Paper 1:224** says its numerical checks are "archived with this note". `papers/1/` holds only the `.tex` and `.pdf`. The "200 random momenta" at `:105` is "1,000" in `PRIOR_ART.md` C1.
11. **Paper 1:** the continuum (Weyl) limit, the fermion doublers at the eight corners (Nielsen–Ninomiya) and a cell bound from the d = 0 anisotropy are not discussed. Strauch's discrete-to-relativistic walks are not credited, in the paper or in `PRIOR_ART.md`.
12. **Paper 2:31, :37, :289.**
    - `:31` attaches steps 7 and 8 to the every-L census, which is ABSENT in Lean (P2b to P2e, P2g, P2k).
    - `:37` claims paper 1's novelties as its own.
    - `:289` calls Myerson's table "its cross-check" while `:291` lists Myerson as not opened (`PRIOR_ART.md` C6: "Owed: Myerson read").
13. **Papers 1, 2 and 5: stake-first rests on commit order alone.**
    - OFFSET-1: freeze 20:54:27, instrument 20:55:59.
    - MASS-PERIOD-1: stake 13:58:55, code, run and results together 111 s later.
    - SIXTEEN-FORCED-1's stake was first committed with its results (`6ef66563`).
    - Fix: state the times.
14. **Papers 3 and 5 pin commits that predate the files they cite.**
    - `875d5fc1` (paper 3:53/:244) and `81aa2382` (paper 5:52/:220) predate `Forced.lean`, `HeldPatterns.lean`, `WORD_COST_RESULTS.md` and `SIXTEEN_FORCED1_RESULTS.md`. Paper 5 is dated 6 December and cites 7 December work.
    - I checked `81aa2382` for `Forced.lean` and `Periods.lean` with `git cat-file`. The paper 3 commit is the delegated reader's finding.
15. **Paper 3:240** gives 0.333338 and 0.666683 "on the beat symmetric in the three axes". That is beat C = S1S2S3, where thirds hold by symmetry. On the paper's own beat P the record gives 0.336444 at Phi = 6, 0.93 % off (`BEAT_CYCLE1_RESULTS.md:47-52`). Fix: cite both.
16. **Paper 5:**
    - The colour triplets exist only on the symmetric Cayley step. There every quasi-energy is 0 and the step "is not local" (`BEAT_CYCLE1_RESULTS.md:60-63`; `GENERATIONS1_RESULTS.md:10-14`).
    - On the local walk the nodes "do not group in threes".
    - The paper uses colour from one walk and quasi-energy from another without saying so.
17. **Paper 5's "6 of 96" (`:114`, `:232`) is circular.** The "measured" read-moment charge is placed by construction (see MUST FIX 21). Fix: say so.
18. **Paper 4: what the coefficient depends on.**
    - Only 4 of 128 cuts are priced. `CLAUDE.md:51`'s "highest price among the cuts read from their own start" is campaign 113's to read.
    - The price changes by 10 % across cuts with the same U to 1.6e-15, so it depends on where the coupling's links sit, which is a discretization choice.
    - "Per unit of coupling" is not defined in the paper.
    - `Locks.price_coefficient` proves only `2^5/3^2 = 32/9`; `CLAIMS.tsv` P4d should not list it as support.
19. **Paper 6:**
    - Two K values: 2.864 at tan beta 50 with a unit Dirac coupling in the body; 2.375 with `y_U` in TABLE_ROWS2. Say which.
    - `Locks.antiparticle_frame` takes the CPT conditions as hypotheses (Locks.lean:242). Say "given CPT-invariant steps".
    - "Reproduces every number here to 1.6e-9" was checked at three banked points, none of them the paper's parameter points (`ANTIPARTICLE_FRAME1_RUN.md:15`).
    - Davidson–Ibarra is not cited.
20. **Paper 7:**
    - "Staked and read on 1,296 of 1,296 modes" at `:36` against the paper's own `:178`, `:182`: the 1,296 modes are one point of the algebra, and the stake as frozen reads NOT READ.
    - The bar on the top (about 1.3 %) is applied at tan beta 55 but not at 51.9.
21. **Paper 8:**
    - Rent: `a(1-rho)` at `rho_ss = 0.113705` gives 7.795 %. The recorded 7.873 % is `a(1-rho)/(1-a)`, measured before the pump. Fix the formula or define rho.
    - "Under the shared read of any closed set" (`:84`): only {0, 5, 10} and each word's own place were run.
22. **`STEELMAN.md:694-698` (ARRAY-DRIVE-1):** "The instrument is written and its pilot is next". `CAMPAIGNS.md:638-660` records that the pilot read NOWAVE, followed by amendments 5 to 8. The summary is stale, and see item 23 below.
23. **`NEW_TOWER.md:17-21`, "The ground's reach":**
    - "Two things meeting through the read's reversible form compute BQP: the read at pi/4 is a perfect entangler" needs the record's two qualifications:
      - The certified kernel's read reaches `g <= 0.297` rad, leaving a gap of 0.488 rad to pi/4.
      - No S0 to S4 tier carries a two-spinor register. Universal two-thing computation needs the named extensions {E-SHIFT, E-BATH, E-COUP} (`BARRINGTON_LINE_SUMMARY.md` §1.3).
    - E-BATH keeps the bath coherent. The read as defined in paper 0 discards it, so the BQP construction uses the read's dilation, not the read.
    - "and no more" sits beside the summary's own `<= BQP/poly` for a cut chosen per step.
    - Fix: state the extensions and the gap.
24. **`PRIOR_ART.md` C28b** still says "Staked, not yet read" for the keystone (delegated reader).
25. **The tests table (`intro.tex:110-119`).**
    - "Charge off the thirds ... at one of 27 exact shares" has no record cited. I did not find one.
    - The shared superpartner window starts at 0.8 TeV. State it against current LHC limits on coloured partners.
    - The dark-matter row ("no direct-detection signal at any mass") is a prediction only once the sixteen's mass and interactions are stated (campaign 139).

---

## The fair table, rescored on one standard

The standard: a column gets *derived* only if the theory outputs the row without a choice made to hit the known
answer. A postulate of the theory counts as *assumed*, in every column alike. A value fitted after the data counts as
*measured*.

| row | as scored (frame) | rescored (frame) | why |
|---|---|---|---|
| one top speed | derived | assumed | Both columns postulate a structure (Lorentz symmetry; nearest-neighbour updates) from which a top speed follows. The frame's interacting theory breaks the equality of speeds by `2.45e-3` without a tuned counterterm (MUST 5). Generous reading: partly. |
| three directions alike | derived | assumed | The beat's cyclic renaming of the axes is the construction (paper 3's definition). The SM assumes rotation symmetry. Same word. |
| gauge group | derived | assumed | The SM's group is the target of the GROUP1 filter (MUST 13). |
| hypercharges | derived | partly | Paper 5:35, :205; the SM table is the selector (MUST 12). The charge formula is SU(5)'s, so the GUT's "derived" is the fair ceiling given the sixteen. |
| charge in thirds | derived | derived | Equal to the GUT: the arithmetic of `u - (r+g+b)/3`. "Never alone" narrowed (MUST 11). |
| antiparticles | derived | derived | Unchanged. |
| three families | derived | partly | The tripling is chosen; rank one gives one massive family; hit under amendment; ninefold and N_nu open (MUST 4). |
| gauge couplings | partly | partly | Unchanged. The meeting scale uses the measured horizon and the joining premise. |
| top and bottom | derived | derived | Equal to the GUT, whose relation it is. Bottom tree-level miss and tan beta choice stated (MUST 10). |
| other masses, mixing, Higgs | partly | partly | Unchanged. The Higgs bracket is the MSSM partner window, the GUT's. |
| strong CP | partly | open | Rank one means massless light quarks, excluded (MUST 14). |
| neutrino masses exist | derived | derived | Unchanged (seesaw, as the GUT). |
| neutrino mass values | partly | measured | The rule was fitted after the data, and "both fits count as zero" (MUST 1). |
| matter over antimatter | partly | partly | A mechanism with no CP phase. The sign is chosen, A-BLOCKED, and tan beta fitted (MUST 2, 15, 16). |
| dark energy | derived | partly | `3/N^2` and `0.685` are identities. A candidate relation for N within a factor 2 (MUST 9). |
| dark matter | derived | partly | A candidate. The mass-like reading misses by 11.5 sigma, CMP-SPLIT (MUST 8). |
| proton stability | derived | assumed | The wall and its position are a construction, as R-parity and doublet-triplet splitting are for the GUT's "assumed". Generous reading: partly. |
| early universe | open | open | Unchanged. |

**Frame: 7.5 of 18** (derived 5: thirds, antiparticles, top and bottom, neutrinos exist; partly 7; assumed or
measured 4; open 2). With the generous readings of the top speed and proton rows it is 8.5. With "three directions
alike" also partly, it is 9.

**Smooth GUT: 7 of 18. Standard Model: 2 of 18.** I would leave both as scored. The SM's "charge in thirds: open" is
arguable: anomaly cancellation fixes the hypercharge ratios of one generation, up to the right-handed neutrino. That
would raise the SM to 2.5.

On the same standard the frame stands level with the smooth GUT. This is expected, since the frame's derivations of
couplings, top and bottom, the Higgs bracket, the seesaw and proton decay use the supersymmetric unified theory's
machinery: MSSM running, `g* = 228.75`, the partner window and tan beta.

The four rows of MUST 19 would separate the frame from the SM in the SM's favour. They are Lorentz invariance at
interaction level, the light-family masses, the strange/down/bottom masses, and N_nu.

---

## Physical-world speed and computing: what the pages say

- **The tower pages (`intro.tex`, papers 0 to 8)** make no claim that anything computes faster than a classical
  computer, or carries a signal faster than light, in the physical world. The papers keep "faster" to group velocities
  and step lengths inside the walk (paper 1:29, paper 4:211, :217).
- **`intro.tex:96` lists, under "Forced by the geometry", "the drive's whole-hop fronts at 7/6, 5/3, 2 and 3 cells
  per frame".** It comes directly after "one cell per frame, the speed of light", and `:98` adds that the fronts were
  "read on the walk exactly at the proved values". A reader will take this as three times the speed of light.
  - `lean/CIRISHolon/DriveProgram.lean:9-11`: "every hop on axis `a` is `m_a` times as long". The driven frame is the
    undriven frame at mode `(m1 k1, m2 k2, m3 k3)` (`driven_frame_scaled_mode`). It is a different walk whose hops span
    m cells.
  - The record: "on-site operations leave the front at exactly one cell per frame; whole extra hops move it at exactly
    7/6, 5/3, 2 and 3" (`STEELMAN.md:681-683`).
  - Fix: state on the page that the fronts belong to a walk with longer hops, and that local operations keep one cell
    per frame.
- **`CLAUDE.md:41` (step 10):** "Momentum does not change. Nothing is pushed. **That is travel faster than light's
  ordinary speed, with no momentum spent.**" This is stated without "in the walk's model". The same paragraph concedes
  "the turn is applied by a step that reaches across cells", and DRIFT-2 shows local operations do not exceed one cell
  per frame. As a statement about the physical world it is unsupported. As a statement about the walk it is the
  speed limit of a non-local walk.
- **`STEELMAN.md:687-698`:**
  - "Five bench targets are named, with tabletops: a faster region".
  - "ARRAY-DRIVE-1 reads a GPU as a medium ... A yes is the frame's drive seen in a physical medium; a no counts
    against it."

  A GPU running a simulation of the walk is not a physical medium for the walk. The "front arrives 8 ticks sooner for
  each driven position" (`CAMPAIGNS.md:660`) is the simulated walk doing more hops per tick, and in chip cycles a
  driven tick costs `1.81` plain ticks. Neither outcome can show the drive in nature.
- **`NEW_TOWER.md:17-21` ("The ground's reach")** says only what BARRINGTON shows, apart from the qualifications in
  SHOULD 23. The line summary itself states plainly that it "does not resolve P against NP".
- **`DriveProgram.lean` checks** (`lake env lean`, rc 0, no `sorry`, no `axiom`) and says only algebra about turns
  that add angles. It makes no physical claim.

---

## Claims checked and found sound

**Lean.** Each file was checked with `lake env lean`, rc 0, no `sorry`, no `axiom`.

- `Read.lean`: 22 theorems, and the names and statements match paper 0 §5 one for one. Part (c) is
  `read_never_undone` with keeps in [0, 1]. Part (h) is `rfl`, and paper 0 says "by definition".
- `DriveProgram.lean`: as above.
- `OneClass.lean`: checks, with the hypothesis noted in MUST 4.
- `Forced.lean`: the statements of `corner_thirds`, `corner_alone` and `all_pi_lone_third` match their docstrings.

**Paper 0, Theorem 1 and Proposition 1.** The proofs in the text are correct. The credits to phase damping, Kraus,
Stinespring, collision models, GKS–Lindblad, Zurek, Fujiwara–Algoet, King–Ruskai, Ruskai–Szarek–Werner and Crooks are
appropriate, and the "What this note adds" paragraph is honest about how much is textbook.

**ONE-READ-1** (`conformance/omega/ONE_READ1_RESULTS.md`):
- Paper 0:142's numbers match: 353,508,704 calls; 4,307 sessions; F(5) and F(10); 0.0200 % at 18 of 18 points; 108
  shareable.
- WC's `rho_ss` and `rent/rho_ss` match the record's 7.873 %.
- TS was read again in order (`TS_REREAD.md`).
- The order of the tiers' reads is disclosed.

**Papers 1 and 2** (delegated reader, who reran the grid maxima and a 300-start supremum):
- Every proposition re-derived.
- Every number in OFFSET1_RUN, MASS_PERIOD1_RUN, PERIOD_SPEEDS1_RUN and `papers/2/checks` matches.
- `f_le_one`, `speed_bound`, `Census32` and `phase_period_iff` say what the papers say.

**Paper 3** (delegated): the half-trace closed form to 8e-16; the shift lemma; the 36 nodes; Phi(A) = 16 - 4 sqrt 2;
Theorem thirds; the DIAL2 numbers; HELD_READS1's 54 of 54.

**Paper 4** (delegated):
- Axis agreement 5.0e-9 to 5.7e-9.
- 1.58e-15 (BEAT_SURVEY2).
- d6, d7, d9 = 0.0186185, 0.0184027, 0.0181753.
- 0.0202300.
- The 2,048 count and Table 3.
- The search over 17 forms for 32/9 is disclosed in the paper.

**Paper 5** (delegated):
- The interval lemma and the sixteen, bh, affine, centre, gen and odd propositions.
- `squared_charge` (192, 36, 24).
- The GROUP1 numbers (30, 132, 52, 4).
- The credits to Wilczek–Zee, Baez–Huerta, Harari, Shupe, Furey and Hamilton–McMaken.

**Paper 6** (delegated):
- t:mirror, t:shift and c:noch match `StraightLine.lean:749-830`.
- `antiparticle_frame_channel`.
- eta = 6.1e-10 is compared with Planck's measurement.
- The FH2 sign flip and amendment 1 are disclosed with dates.

**Paper 7** (delegated):
- The keystone numbers match `read-a_L12.txt` and `g0.txt`: 1.555e-18, 4.166667e-2, 1296/1296,
  Gamma_1 = 1.194707e-1, 3.248e-13.
- The stake `eb0beede` precedes the reads.
- HHW, Fritzsch, Koide and Branco are cited.

**Paper 8** (delegated):
- Every NODES-READ-1, RENT-CUT-1 and HELD-READS-1 number matches its run file.
- `Phi_eq`, `origin_no_turn` and `corner_turns` say what the paper says.
- The Zanardi–Rasetti, Lidar–Chuang–Whaley and Wilson credits are present.

**BARRINGTON.** The line summary's class placements are standard and credited (Barrington; Barrington–Thérien;
Brylinski; Aaronson; Childs). Its P-against-NP section is a clean negative.

## What I did not get to

- I did not run Lean beyond three files. Another agent is checking all of them.
- I did not rerun any engine instrument.
- I did not open the cited literature to check equation numbers.
- I did not verify these delegated findings myself, so they rest on the delegated readers:
  - paper 1's 200 against 1,000;
  - paper 3's commit pin;
  - paper 6's washout exponents (227, 78);
  - paper 8's rent formula;
  - THREE-FAMILIES-1's T outcome;
  - the SIXTEEN-FORCED-1 reviewer quote;
  - FRAME-SIXTEEN-1's offset construction.
- I did not read `STEELMAN.md` end to end. I read the fair table, the horizon and dark energy passages, the neutrino
  passages, the drive passages and the closing argument.
- I did not check `PRIOR_ART.md` line by line against every claim. Its entries are cited above where they bear on an
  item.
- I did not check `formal/tla/`, the Internet-Draft or the website pages.
