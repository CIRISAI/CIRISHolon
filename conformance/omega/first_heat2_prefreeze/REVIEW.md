# FIRST-HEAT-2 stake draft: adversarial review

Reviewed: `open2/FIRST_HEAT2_STAKE_DRAFT.md` (campaign 117), read in full, against origin/main at 040aa61c.

## Verdict: freeze after these fixes

The draft is careful and mostly honest, but it should not be frozen as written, for five reasons:

1. FH4 has already been read and is on main. C's first gate is decided.
2. The `r_equiv` and `S_req` figures understate the record's bath by eight orders of magnitude.
3. Vacuum state (ii) can be broken downward.
4. Under E's own one-Dirac-mass assumption, E2's `exp(-75.6)` is the wrong number, and its source is miscited.
5. C has no exactly-one branch rule, and two gates have plants that cannot turn red.

All of these can be fixed in one pass. None needs a run.

## Findings, by severity

### Major

**M1. FH4 is read and on main, and the draft treats it as pending (items 4 and 6).**
`FIRST_HEAT1_AMEND1_RESULTS.md` (commit ac854803, on origin/main) gives these results:

- `K = 2.864`: N2 at `a = 1` (`4.46`, f `0.085`); **N1** at `a = 3.53` (`1.17`, f `0.0076`).
- `K = 11.43`: N2 at `a = 1` (`5.02`, f `0.117`); **N1** at `a = 3.53` (`1.77`, f `0.014`).
- `K = 55.24` and `64.2`: NOT READ.

This reviewer saw those numbers in order to check this item. The draft's C section, the ranking table ("FH4 (being read now)"), the order of work (step 4), and the disclosure ("The drafter has not seen any FH4 number") are all out of date.

Fixes:
- **Ranking row C, "can it run now?":** replace with "FH4 is read (`FIRST_HEAT1_AMEND1_RESULTS.md`): N1 at `a = 3.53` for `K = 2.864, 11.43`; N2 at `a = 1`; NOT READ at `K = 55.24, 64.2`. C1 to C3 arithmetic can run now."
- **Table "FH4 branch → consequence for C":** add one line: "As read: C-OUT at `a = 1`; C1 to C3 priced at `a = 3.53` against `N_req = 1.17` (`K = 2.864`) and `1.77` (`K = 11.43`)."
- **Disclosure "On C":** add "FH4 was read before freeze (`FIRST_HEAT1_AMEND1_RESULTS.md`). Its `N_req` and `f_peak` are the requirements C grades against. They are not bars set by this stake."
- **Order of work, step 4:** delete "FH4's read lands".

**M2. The record's bath is at `100 T*`, not `T*`, so `r_equiv` and `S_req` are understated by about `1e8` (items 5a and 7).**
The record's thermal start is `z0 = 0.01`, which is a bath at `100 M` (`FIRST_HEAT1_STAKE.md`, "The question"). FH1 and FH2 showed that the frame's excess depends on that start. So the bath the record actually needs is at `1.88e18` GeV (`a = 1`) and `6.43e17` GeV (`a = 3.53`).

Recomputed:

| width | `r_equiv` at `100 T*` | `S_req` at `100 T*` |
|---|---|---|
| `a = 1` | `8.5e8` | `4.2e-11` |
| `a = 3.53` | `1.2e7` | `3.1e-9` |

At `a = 1`, `rho^{1/4} = 5.5e18` GeV, which is above `M_red = 2.44e18` GeV. The phrases "3.3 times the bound" and "`S_req` up to `0.97` at `a = 3.71`" make the measured width look nearly allowed. They are true only for a bath at `T = T*`, and that start is not the record's.

Fixes:
- **After "at the measured width it is `0.117`, `3.3` times the bound", add:** "These are for a bath at `T = T*`. The record's thermal start is at `z0 = 0.01`, a bath at `100 T*`, and FH1 and FH2 show the excess depends on that start. There `r_equiv = 8.5e8` (`a = 1`) and `1.2e7` (`a = 3.53`), and `S_req = 4.2e-11` and `3.1e-9`. The bath's energy density at `a = 1` exceeds `M_red^4`."
- **B's suppression table:** add a column "at the record's start (`100 T*`)" with these values. In "The lattice correction is not an escape", compare against `2.4e10` as well as `237`.

**M3. Assumption (ii) can be broken downward (item 5a).**
The draft says "not possible for a Gaussian state: the vacuum is the floor". This is wrong. It holds for thermal (mixed) states, whose power is enhanced. For a pure squeezed (Bogoliubov) state, the late-time power is `P_BD |alpha_k + beta_k e^{i phi}|^2`. With `|alpha|^2 - |beta|^2 = 1`, that factor can be well below 1. Ashoorioon, Dimopoulos, Sheikh-Jabbari and Shiu, arXiv:1306.4914, abstract (read): "for M~20H, such initial states always (substantially) suppress the tensor to scalar ratio." The formula is standard. Its equation number in that paper was not read.

Fix, row (ii) of B's table: replace "an initial tensor state below the vacuum (not possible for a Gaussian state: the vacuum is the floor), so (ii) cannot be broken downward | none available" with "an excited (squeezed, non-Bunch-Davies) tensor state whose phase lowers the power below the vacuum's (Ashoorioon et al., arXiv:1306.4914); thermal and other mixed states only raise it | as for (i), and the state's backreaction must be priced". Also add a matching **B-ESCAPE(ii)** route.

**M4. E2: the number, the citation, and whether the walk can pose it (item 5d).**

- **Citation.** `exp(-3 pi K/8)` is not in Di Bari hep-ph/0502082. That paper's text was searched in full (pdftotext), and its Sec. 6 discusses N2 dominance with weak N1 washout, with no such factor. The unflavoured form is Blanchet and Di Bari, arXiv:1211.0512, Eq. (23): `N_B-L^{(2,3),f} = N_B-L^{(2,3)}(T >~ M1) e^{-(3 pi/8) K1}`. The text after it says "The same exponential washout factor also suppresses the residual value of a possible pre-existing asymmetry." The flavoured form is Di Bari and Riotto, arXiv:0809.2285, Eq. (21), with `e^{-(3 pi/8) K_1alpha}` per flavour.
- **The number follows from the record's own washout.** `Int_0^inf (K/4) z^3 K1(z) dz = (K/4)(3 pi/2) = 3 pi K/8` exactly. At `K = 64.2` this is `75.63`, so `exp(-75.6)` is right for the aligned case. The middle state adds `exp(-13.5)`.
- **Under E's own assumption the exponent does not apply.** One Dirac mass for all three states means `m_D^dagger m_D ∝ 1`. The three heavy states then couple to mutually orthogonal lepton directions. At `T >~ 1e12` GeV, where no charged-lepton Yukawa is in equilibrium, an asymmetry orthogonal to the washing state's direction is protected. Engelhard, Grossman, Nardi and Nir, hep-ph/0612187, Eq. (13) and the text after it: "since ℓ0 is orthogonal to ℓ1, y_ℓ0 is protected against N1 washouts". Eq. (16) gives the spectator-corrected survival. So under E's assumption the heaviest state's excess (in the `m1` direction) is not washed by the lightest (in the `m3` direction). The factor is about 1, not `exp(-75.6)`.
- **The same structure gives textbook `epsilon_i = 0`,** since `Im[(m_D^dagger m_D)_ij^2] = 0`. Fix: "In textbook leptogenesis it is the lightest heavy state that sets the final excess" holds for spectra with mixing. For the one-Dirac-mass structure the textbook CP asymmetry is zero, which the frame's order-defect mechanism does not use.
- **Can the walk pose it?** Both limits, aligned (`exp(-3 pi K/8)`) and orthogonal (`1`), are closed-form from the record's `W`. The intermediate case needs the overlap `|<l_heavy|l_light>|^2`, which the record does not fix: JOIN-INPUTS-1 fixes one Dirac mass, not its flavour structure. The toy's `p` is the flavour content of one state's decays, not that overlap. So E2 does not need a two-source walk to be posed; it needs the overlap stated.
- **Side note, flagged and not verified by run.** In the same orthogonal structure, the `Delta L = 2` washout of the `m1`-direction excess scales as `m1^2 / m_bar^2 = 1.9e-3`. That turns the record's `exp(-79)` to `exp(-229)` (BDP Eq. 136, single flavour) into about `exp(-0.15)` to `exp(-0.44)`. Barbieri, Creminelli, Strumia and Tetradis, hep-ph/9911315, Sec. 4, case (a): "the dominant ΔL=2 interactions cannot wash out the leptonic asymmetry in ℓ1". This bears on the controlling caveat of the whole programme, and deserves its own stake.
- **Fix.** Replace the E2 paragraph's formula sentence with: "In the one-flavour (aligned) limit the factor is `exp(-3 pi K/8) = exp(-75.6)` at `K = 64.2`. This is the record's own `W` integrated over `z`, and the form of Blanchet and Di Bari, arXiv:1211.0512, Eq. (23). Under the one-Dirac-mass assumption the lepton directions are orthogonal and the factor is about 1 (Engelhard et al., hep-ph/0612187, Eq. 13). E2 is set by the overlap, which the record does not fix." Change "a two-source instrument is owed before E2 can run" to "a stated Dirac flavour structure is owed before E2 has a number".

**M5. C's branches are not exactly one (item 2), and C1 to C3 lack bars (item 1).**

- If FH4 is N2 and every source is CLOSED, both **C-NONE** and **C-OUT** fire.
- An FH4 NOT READ row (`K = 55.24`, `64.2`, which is the actual outcome) has no branch.
- C2 ("must be read before C2 is stated as closed") and C3 ("no expected closure") have no OPEN/CLOSED rule. So C-OPEN against C-NONE is undefined on any N1 row, and N1 is the actual outcome at `a = 3.53`.

Fixes:
- Make the branches ordered, first that applies: **C-NOT-READ** (FH4 NOT READ on the row) → **C-NONE** (N3) → **C-OUT** (N2) → **C-OPEN(source)** → **C-CLOSED** (N1, and every source CLOSED) → **C-UNPRICED** (N1, no source OPEN, and at least one source without a computed yield, named).
- C2: either state a bar (production at `M/H_inf >= 137` with the suppression law read from the body of hep-ph/9802238) or mark it UNPRICED.
- C3: state the bar as "a coupling `g <= 1` (or the stated perturbative limit) gives `f_peak` and `N_req` with the sign FH4 requires; the sign and spectrum are owed". Otherwise C3 is UNPRICED by rule.

**M6. E's bath-filled start is an injection at equilibrium, not a consequence of the bath (items 5c and 7).**
In the record's own equation, the relaxation from an empty start is `Int D dz`, with `D ≈ K z^2/2` at small `z`. At `K = 64.2` starting from `z = 0.175`, it reaches 1 only at `z ≈ 0.46`. So a bath at `T_max` does not by itself put the lightest state at `N_eq(0.175)`. The dynamics give the empty start. The bath-filled start is the assumption the record already names, in `FIRST_HEAT1_RESULTS.md` owed item 2: "a source that puts heavy states in at equilibrium is what the thermal start already assumes".

Fix: replace "the lead's reading: 'a bath at the reheating ceiling fills it'" with "an injection at the equilibrium number at `T_max` (FH4's arm at `N_i = N_eq(z_s)`). The record's own Boltzmann equation fills the state only by `z ≈ 0.46`. The empty start is the dynamical one." Also stake the empty start rather than only reporting it, or say plainly why it is unstaked: FH1 already contains it.

### Moderate

**m1. E1's staked number already exists, unread, on main (items 4 and 6).**
By G5 (linearity), the bath-filled value is `A_0 + N_eq(z_s) A_1`. Both tables are in `first_heat1/table_m3.txt`, which holds 43 `z0` columns × 61 `kappa` (structure checked with every number masked). The relevant columns are `z0 = 0.1` and `0.25`, near `kappa = 0.802`. Those cells failed G6 at rungs 32 to 128, so the value is not a read, but it is visible. `RUN_tables_2_and_read.txt` also prints FH3's `K = 64.2` `R_A` and FH1's maximum cells, which the session lead who proposed E has read. The bar (`0.578`, from `n'` and the record root) does not depend on any `K = 64.2` walk value, so that part is clean.

Fixes:
- Disclosure: add "E1's bath-filled value equals `A_0 + N_eq(z_s) A_1` from `table_m3.txt`, interpolated between columns `0.1` and `0.25` (G6-failed, unread by the drafter). The proposer of E had read `RUN_tables_2_and_read.txt`, which prints the `K = 64.2` FH1 maxima and FH3 ratios. The bar does not use them."
- Add a gate: **G-E4**, the direct bath-filled cell equals `A_0 + N_eq(z_s) A_1` from two direct runs at the same rungs within `b` (G5's bound). *Plant:* `N_eq(z0)` taken at `Z0 = 0.01` in place of `z_s` must miss.

**m2. G-D1's plant probably cannot turn red (item 3).**
S2 itself says the truncated last frame sits "where washout has frozen out". At `Z1 = 60` and `K = 64`, `W ≈ 5e-21`, far below one ulp of `0.5`, so a full frame past `Z1` leaves the net at `0.0` exactly. Fix: change the plant to "`edges_tau` passed where `edges_lin` is asked must give `D != 0` at every S2 cell", or "one interior `edges_lin` frame (at `z ≈ 1`) widened by `1/n_L` must give `D != 0`".

**m3. D1's FLAT bar `1e-3` is set by hand (item 1).**
Fix: "**FLAT** if `|coef_lin| <= e(A_tau) |A_tau|` at the same cell and start, where `e` is G6's measured Richardson error. Otherwise NOT FLAT, with its number."

**m4. E's branch rule has no precedence or scope (item 2).**
It is unclear whether NOT READ is for one cell or for all of E, and what happens when a corner fails G-E2 while the primary passes. Fix: add "Exactly one, the first that applies. NOT READ if the primary cell fails G-E2. A corner or reading that fails G-E2 is excluded from E-BAND, E-LABELLED and E-SHORT, and is named."

**m5. G-E1 rungs (item 3).**
FH2's printed digits come from rungs 32/64/128, but E runs at 64/128/256. Fix: "G-E1 is run at the record's rungs `32, 64, 128`."

**m6. G-E3's plant is trivial and mislabelled (item 3).**
`33.36` is NU-GAPS-1's R1 value (`33.3610`) for a ratio of squared gaps. It is not "the measured" one (NuFIT 6.1: `33.32`), and any substitution moves `M3`. The error worth guarding is the pairing. Fix: "*Plant:* the heavy states paired directly (`M_i ∝ m_i`, so `M3 = 22.39 M1`) must fail." Also: NU-GAPS-1's rule gives `m2/m1 = 4` exactly (`Dm2_21 = 15 m1^2`), while `4.002` is the measured-gap value. Write "`1 : 4 : 22.3923` (rule; `4.002` from the measured smaller gap)".

**m7. B and A are decidable today, and A-STANDS under B-HOT reads too strongly (items 6 and 7).**

- B-BLOCKED holds on the record now: no early history and no tensor sector. Then A-STANDS cannot fire.
- B-HOT lets A-STANDS ("the thermal start is the walk's own first frame") fire while `A_s`, `n_s`, the TE anticorrelation and isocurvature are wholly unaccounted for.
- B is read per width but A is not, so A has a gap when B differs between widths.

Fixes:
- Rename A-STANDS under B-HOT to **A-HOT-OWED** ("the start is the first frame; the CMB scalars are owed by the initial state, campaign 58").
- Add "B is decided per width; A takes the B branch of the same width."
- State "B-BLOCKED today" as the recorded branch at freeze.

**m8. C1's `m_phi <= V^{1/4}` bar is not derived (item 1).**
Slow roll needs the inflaton light against `H_inf = 4.70e13` GeV during inflation. That is about `270` (`a = 3.53`) to `800` (`a = 1`) times below `2M`. A field other than the inflaton (a modulus) is bound by neither. Fix: state the bar as "a named field, its mass, its energy density at most `V` and its decay width; for the inflaton, `m_phi` against `H_inf`". Evaluate at `T_RH = T_max`, the only start at which FH4 has `N_req`.

### Minor

- **T_max mixing.** `3.91`, `z0` and `0.977` use `4.8e15`; `237`, `8.54` and `S_req` use `4.78e15`. Fix: "`T*/T_max = 3.925` (`3.910` at the record's rounded `4.8e15`)". Use one value throughout, or label each.
- **Band wording.** "a `0.35 %` band" should read "`+-0.35 %`". With `r < 0.032` (Tristram et al., arXiv:2112.07961, Eq. 7, pivot `0.05 Mpc^-1`), `T_max = 4.64e15`. Carry it as a labelled reading.
- **`A_s` citation.** `ln(1e10 A_s) = 3.044 +- 0.014` is in Planck 2018 VI, arXiv:1807.06209, Tables 1 and 2, TT,TE,EE+lowE+lensing (with BAO: `3.047`). Fix the citation from 1807.06211.
- **G-B1 plant.** `M_Pl` for `M_red` changes `P_t` by `8 pi` at fixed `H`, but `T_max` by `(8 pi)^{1/2} = 5.01`. Say which is checked.
- **Graviton decoupling.** `Gamma/H ~ (T/M_Pl)^3` should be quoted at the first frame (`2.8e-3`), not at `T*`. Gravitons never thermalise dynamically, so their thermal start is an initial condition. Write that.
- **Ranking text contradicts the table.** The text says "C is second"; the table puts it third. "with a margin of about two orders of magnitude expected either way" should be "expected short by about two orders".
- **E's cost.** It is 15 distinct `kappa` cells × 2 starts × 3 rungs, not "one direct cell".
- **"the only candidate that puts a heavy state below `T_max` with the record's own inputs".** The one-Dirac-mass assumption is not a record input, as the draft itself says. Change to "with one added assumption, stated below".
- **The middle state.** It is also below `T_max` (`z0 = 0.98`) and needs `A = 1.85e-2`, about 5× the `K = 10` maximum rather than 100×. It is the nearer miss and should be a staked row, not a labelled one.
- **D-TAU's consequence.** "FIRST-HEAT-1's reversal is then the frame's own finding" should be "...on the frame's ladder, under the record's sector assignment (which `review_paper6` major 2 names a convention)". D-LIN and D-OPEN overlap when record statements conflict; add "first that applies: D-OPEN before D-LIN".
- **Outside this stake (item 7).** `FIRST_HEAT1_AMEND1_RESULTS.md` on main already cites this unfrozen draft as finding "the decay of a field heavier than the CMB allows". At `a = 3.53`, the one row where FH4 is N1, the draft's own criterion does not close C1 (`2M = 1.29e16 < V^{1/4} = 1.41e16`). That sentence on main should cite the frozen stake once it exists, and should not state a closure the draft does not make.

## Item-by-item

1. **Bars from inputs, on cell edges.** E (`0.9977`, `0.5767`), A (measured errors) and B (`7.56e-11`, `r` at 95 %) PASS. D1 (m3) and C1/C2/C3 (M5, m8) fail.
2. **Exactly one branch.** C fails (M5). E (m4), A (m7) and D (minor) need precedence. B PASS.
3. **Gates with plants that can turn red.** G-E2, G-D2, G-A1, G-A2, G-C1 and G-B2 PASS. G-D1 is dead (m2), G-E3 is trivial (m6), G-E1's rungs are unstated (m5), and G-E4 is missing (m1).
4. **Nothing smuggled.** E's bar is independent of every `K = 64.2` value: PASS. The disclosure is incomplete on E1's value existing in `table_m3.txt` and on the proposer's exposure (m1), and on FH4 (M1).
5. **The physics:**
   - (a) The form `r >= 0.036 (T/T_max)^4` is right: `r ∝ V_exit ≥ 3 M_red^2 H_bath^2 ∝ T^4` under (i) to (iv). A fifth assumption should be named: (v) GR's Friedmann equation in both epochs. Recomputed `8.54` and `0.1175` for a bath at `T*`; at the record's start the figures are `8.5e8` and `1.2e7` (M2). (ii) is breakable (M3).
   - (b) `T_first = M_Pl / sqrt(2 h a)`: `1.723e18` and `9.17e17` GeV, so `z = 0.01089` and `0.00701`. Confirmed. It is an identity, `z_first = sqrt(2a/n')`, and the record's `n' = 1.686e4` means its start `z0 = 0.01` falls within the first frame (`0.84` frames after `t = 0` at `a = 1`; `7.2` at `a = 3.53`). It implies the record's thermal start is a Planck-time initial condition. It does **not** imply equilibrium. Nothing equilibrates there: gauge `Gamma/H` reaches 1 only below about `8e14` GeV for `alpha = 1/25`; gravitational `Gamma/H` is `2.8e-3` at the first frame; the heavy states' own `W ≈ K z^2/4 = 7e-5` at `z = 0.01`, `K = 2.864`. The radiation law and `n(z) = n_M z^2` have no footing at `rho > M_red^4`.
   - (c) `22.3923^2 = 501.4`, and `1.153e-3 × 501.4 = 0.578` (bar `0.5768`). Also confirmed: `kappa = 0.802`, `n' = 8.452e6`, `m_D = 205.05` GeV, `K3 = 64.13`. The expected E-SHORT is about `0.578 / 1.6e-3 ≈ 360` against the strong-washout `edges_tau` maximum. This is consistent with "about two orders" (rather more).
   - (d) See M4.
   - (e) See below.
6. **Ranking.** Decidable today from main:
   - C's FH4 gate (M1);
   - B-BLOCKED, and with it A cannot stand (m7);
   - D0 (a ruling from the record's text, no compute);
   - E2's two limits (M4);
   - a preview of E1 in `table_m3.txt`, which cannot decide because G6 failed there.

   The smallest decisive first is therefore D0 (zero compute), then C's source arithmetic against FH4's read numbers, then E1 (15 `kappa` cells × 2 starts × 3 rungs, including rung 256, which `CONST_TAU_WALK.md` did not fit under ten minutes).
7. **Read as stronger than it is.** M2 (the `T*` against `100 T*` understatement), m7 (A-STANDS on B-HOT), the D-TAU wording, the "record's own inputs" claim for E, and the AMEND1-results sentence on main.

### 5e, stated plainly: is a hot start with no fast-growth epoch compatible with the CMB?

Only if the initial state at the first frame already contains the perturbations.

- The CMB requires adiabatic, Gaussian, nearly scale-invariant curvature perturbations (`n_s = 0.9649 +- 0.0042`, about 8 sigma red of 1; Planck 2018 VI, Eq. 19). They must be coherent on scales that were super-horizon at decoupling.
- The WMAP large-angle TE anticorrelation "is the signature of adiabatic superhorizon fluctuations at the time of decoupling" (Peiris et al., astro-ph/0302225, abstract). "models in which fluctuations are causally produced on sub-horizon scales cannot generate correlations on scales larger than" about 2 degrees (Spergel and Zaldarriaga, astro-ph/9705182, abstract). Causal seeds "can be cleanly distinguished from inflation" (Hu, Spergel and White, astro-ph/9605193, abstract).
- In a decelerating history from the first frame, the pivot mode is never inside the horizon before decoupling. At the first frame it spans of order `1e27` Planck lengths, against a horizon of one. So no process after the first frame can make it.

A hot start is therefore not excluded by the data as such. It moves the whole of `A_s`, `n_s`, the phase coherence and the adiabaticity into the initial state, along with the isotropy of the horizon problem itself. That is campaign 58's debt, and B-HOT must say it is the entire scalar sector, not a footnote. The draft's route-(iv) paragraph says most of this, but its branch then lets A stand (m7).

## Sources read

**Record (origin/main 040aa61c):**
- `FIRST_HEAT1_STAKE.md`, `_RESULTS.md`, `_AMEND1.md`, `_AMEND1_RESULTS.md`;
- `first_heat1/table_m3.txt` and `RUN_tables_*.txt`, structure only, numbers masked;
- `CONST_TAU_WALK.md` (S2, "What I could not verify", the excess table);
- `CAMPAIGNS.md` items 55, 58, 74, 80, 117 and 118;
- `NU_GAPS1_STAKE.md` (R1, R2).

**External:**
- Di Bari, hep-ph/0502082 (full text searched);
- Blanchet and Di Bari, arXiv:1211.0512, Eq. (23);
- Di Bari and Riotto, arXiv:0809.2285, Eqs. (19) and (21);
- Engelhard, Grossman, Nardi and Nir, hep-ph/0612187, Eqs. (13) to (16);
- Barbieri, Creminelli, Strumia and Tetradis, hep-ph/9911315, Sec. 3.1, Sec. 4 and Eq. (3.8);
- Vives, hep-ph/0512160, Eq. (18);
- Planck 2018 VI, arXiv:1807.06209, Tables 1 and 2 and Eq. (19);
- Tristram et al., arXiv:2112.07961, Eqs. (3), (5) and (7);
- Ashoorioon et al., arXiv:1306.4914 (abstract);
- Spergel and Zaldarriaga, astro-ph/9705182 (abstract);
- Peiris et al., astro-ph/0302225 (abstract);
- Hu, Spergel and White, astro-ph/9605193 (abstract).

The non-arXiv-HTML texts were fetched by a web-fetch subagent. The Di Bari PDF was searched directly. Planck 2018 X's body was not verified.

**Not opened:**
- `FRAME_JOIN1_STAKE.md`, `CELL_WIDTH1_STAKE.md`, `first_heat_prefreeze/REVIEW.md`, `SOURCES1.md`, `_RULINGS.md` and `review_paper6/REVIEW.md`. The draft's quotations of these were taken as given.
- Chung, Kolb and Riotto (hep-ph/9802238).

## Off-point values used by the checks

- `g* = 106.75`: `T_max = 5.79e15` GeV; `Delta N_eff = 0.0535`; `T_grav = 0.905` K; first-frame `T = 1.47e18` GeV at `a = 2`.
- `a = 2` (`n' = 5.69518e4`): `z_first = 0.00838`.
- `r = 0.032`: `T_max = 4.643e15`.
- `ln(1e10 A_s) = 3.030` / `3.058`: `T_max = 4.765e15` / `4.799e15`.
- The identity `Int_0^inf z^3 K1 dz = 3 pi/2`, checked by the Gamma-function formula.

The on-point values above (`r_equiv`, `z_first`, the E table, `3 pi K/8`) re-derive the draft's own stated arithmetic, which item 5 asks for. No walk was run.

Script: `open2/review2/arith.py` (`python3 -P`, seconds).
