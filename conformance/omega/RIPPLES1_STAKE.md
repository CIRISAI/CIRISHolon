# RIPPLES-1 stake: which state at the walk's first frame carries the large-scale scalar spectrum, and with what slope

Campaigns 122 and 58 (with 117 and 55); question 4 of `STEELMAN.md` ("The first heat"). Drafted 2026-12-08 on
branch `stake/ripples1`; reviewed once by a fresh agent, blind, in two parts (the stake, then C6), verdict FREEZE
AFTER FIXES; every item of both parts applied in this one pass on 2026-12-08, with the research lead's six choices
(the Pauli bound as derived, the bosonic clock mode as C7, C6 rewritten around what the spine forces, the
log-ripple as its own line R, the amplitude stated once as owed, Antoniadis, Mazur and Mottola credited on line P).
FROZEN 2026-12-08 by the research lead's session after the one review. Committed alone before any code. No walk has been run for this stake and no value of any staked read has been
computed. Numbers marked **[arithmetic]** are seconds of `python3` in the drafter's scratch space, on closed forms,
on continuum integrals and on numbers the record prints; the instrument recomputes each before any read.

## The question

The record's position after FIRST-HEAT-2 and FIRST-HEAT-3: the walk starts hot at its own first frame, with no
superhorizon epoch (route (iv), branch B-HOT; `FIRST_HEAT2_STAKE.md`, "The cost of route (iv), stated plainly";
`FIRST_HEAT3_STAKE.md`, H0). The walk started at its first frame gives the record's excess, apart by `1.4e-5`
(`a = 1`) and `3.8e-5` (`a = 3.53`) against a bar of `1e-3` (`FIRST_HEAT2_RESULTS_PART2.md`, A2). At that frame the
CMB pivot's wavelength is `1.3e27` Planck lengths against a Hubble length of two (same record). So the curvature
perturbations' amplitude `A_s`, slope `n_s`, phase coherence, adiabaticity and isotropy are carried by the state
at the first frame.

**One question.** Which state that the walk itself defines, read at its first frame, gives the curvature
perturbations' large-scale spectrum, with what slope, and with enough amplitude to carry it?

**What is read.** For a density `O(x)` of a state on the walk: the dimensionless power
`Delta^2_O(k) = k^3 P_O(k) / (2 pi^2)`, with `P_O(k)` the equal-time connected two-point function in momentum
space, over `k` far below the cell scale and far above the box; its log-slope `s = d ln Delta^2 / d ln k`; and the
curvature slope `n_s - 1 = s_zeta`, through the map stated below. **The measured values:** `n_s = 0.9649 +- 0.0042`
and `A_s = 2.099e-9` (Planck 2018 VI, arXiv:1807.06209, `ln(1e10 A_s) = 3.044`, as FIRST-HEAT-2 cites it), so
`s_zeta = -0.0351 +- 0.0042`. **The amplitude settles line F first:** the Pauli bound below caps every Gaussian
fermion state of the walk at `1e-74` of curvature power at the pivot, so on line F only a state outside that class
can carry `A_s`, and the slope is read for the states that can.

## The spine, read first (rule 0)

Each theorem below is named with its hypotheses and with what this stake constructs to meet them. The stake reads
states of the walk; it does not test what the spine proves.

- **Step 1, the light cone.** `step1_one_cell_per_frame`: after `n` frames a site depends only on sites within
  `n` cells on every axis, for every spin rule. Hypotheses: any spin rule `S`, any state. Constructed here: the
  record's spin rule (`holon-closure` `walk3.rs`, `frame_matrix`) on an `L^3` torus. Consequence used: under H0 the
  Hubble radius at frame `n` is `2n` cells (`FIRST_HEAT3_STAKE.md`, H0), and no frame of the walk makes a
  correlation across more than `n` cells by frame `n`. Every correlation at the pivot's scale is the first
  frame's state. This is why the stake reads states, not dynamics.
  witness: step1_one_cell_per_frame
- **The cone over many frames.** `cone_frames`: `n` frames reach `n` cells on every axis, for every spin rule.
  Hypothesis: any spin rule. Constructed: C6's tiers, which run `3^j` frames over blocks `3^j` cells wide, so every
  tier keeps one tier-cell per tier-frame.
  witness: cone_frames
- **Step 7, the frame's phase.** `frameCos` and `wave_frame_zero`: on a wave of fixed momentum the frame turns by a
  phase whose cosine is `cos k1 cos k2 cos k3`. Hypothesis: a wave of fixed momentum. Constructed: every `q` of the
  `L^3` momentum grid is one. The quasi-energy `w(q) = arccos(cos q1 cos q2 cos q3)` is the instrument's band.
  Near the origin `w^2 = k^2 + (k1^4 + k2^4 + k3^4 - k^4)/6 + O(k^6)`: exactly `w = k` along an axis and
  `w = k (1 - k^2/18)` on the body diagonal **[arithmetic]**: at `k = 0.1` the closed form and `arccos` agree to
  `1.2e-7` relative (diagonal), `w/k - 1 = -5.6e-4`.
  witness: frameCos
- **Step 7, the returns.** `step7_returns`: a frame returns after `1, 2, 3, 4, 6, 8, 16` or `32` frames on the named
  waves of the `32` lattice; at a generic momentum no return is exact. Hypothesis: a named wave. Constructed: none;
  C6's read uses the closed view's phase, which every momentum has.
  witness: step7_returns
- **Step 2, the beat.** `step2_three_frames_one_beat`: on the beat every axis gets the same hops; on one frame the
  axes differ. Constructed: every read is taken on the frame (the record's filled band, CELL1) and on the beat
  `P` (`walk3.rs`, `beat_p_s`); the read prints the slope and the spread over the three axes on each.
  witness: step2_three_frames_one_beat
- **The corners.** `Forced.corner_phase`: at a corner of the zone the frame's cosine is `+1` for an even number of
  `pi` momenta and `-1` for an odd number. Hypothesis: a corner. Constructed: the band touches at quasi-energy `0`
  at four corners and at quasi-energy `pi` at the other four; these eight cones are lattice momenta for even `L`,
  and the stake fixes the state there (below).
  witness: corner_phase
- **Step 5, the excess.** `step5_no_change_no_matter`: the two sectors differ by reads one frame apart; with an
  unchanging read the excess is zero. Hypotheses: a read that keeps the count and the empty state. Constructed:
  nothing new; line I uses the record's excess tables, built under this step.
  witness: step5_no_change_no_matter
- **Step 10, the turn.** `step10_speed_limit_is_a_setting`: a beat turned `d` half-cells further along an axis has
  front `6 + d` along it. Hypothesis: a driven beat. Constructed here: none; C4 is owed (below).
  witness: step10_speed_limit_is_a_setting
- **Step 11, the count.** `cell_holds`, `step11_cell_and_two_portions`: a cell `2 sqrt k` wide holds `k` nats; the
  number on the record is the walk's filled band, `0.4343` nat per boundary cell (`conformance/unify/CELL1_RESULTS.md`).
  Hypothesis: `0 <= k`. Constructed: C3 reads the second cumulant of the same object, and gate G-CAP reproduces the
  first.
  witness: cell_holds
- **The closed view.** `nonfactoring_iff_not_closed` (`Object.lean`): a view is closed exactly when no witness pair
  separates what the coarse dynamics would have to carry. Hypothesis: a view and a dynamics. Constructed: C6's tier
  views on the walk's one-particle step, and the planted ladder's nesting.
  witness: nonfactoring_iff_not_closed

## The map from the walk's density to the curvature

The walk carries no metric. The map is a named premise, stated on two lines; each line gets exactly one branch.

- **Line F, the walk's own map (decides).** **Premise P-FLAT:** the walk's slice at the first frame is a flat
  slice of the curvature perturbation: every cell has the same physical size (D-TAU, `FIRST_HEAT2_D0_RULING.md`),
  so the spatial curvature perturbation `psi` is zero on it. On scales outside the horizon the gauge-invariant
  curvature is `zeta = -psi - H delta rho / rho-dot = delta rho / (3 (rho + p))`, which in the radiation era is
  `delta rho / (4 rho) = delta ln T`, with `rho` **the bath's** energy density (H0's bath); and it is conserved
  while the pressure is a function of the density alone (Wands, Malik, Lyth and Liddle, Phys. Rev. D 62, 043527
  (2000); Lyth, Malik and Sasaki, JCAP 0505, 004 (2005)). For C1, a ground state with `rho + p = 0` of its own,
  `delta rho` is read over the bath's `rho`; the slope is unchanged. So **`s_zeta = s_rho`** on line F. Under H0
  every CMB mode is outside the horizon from the first frame (FIRST-HEAT-3, H0); line F is the map of the record's
  history. That the walk's first slice carries the growing adiabatic mode and not a shift of the first frame's time
  is part of P-FLAT; its test needs a metric on the walk, the same missing piece as FIRST-HEAT-3's premise P-TW, and
  is owed with it.
- **Line P, the Poisson map (read, labelled).** A mode generated inside the horizon in local equilibrium and frozen
  as it leaves takes its potential from the Poisson equation, `k^2 Phi = 4 pi G a^2 delta rho`, so
  **`s_zeta = s_rho - 4`**. This is the map of Nayeri, Brandenberger and Vafa and of Magueijo, Smolin and Contaldi
  (below). H0 has no epoch in which a CMB mode is inside the horizon, so line P holds only with C4's turned
  horizon. Its branch is recorded; a hit on line P is a hit under the premise of a sub-horizon generation epoch,
  which C4 owes.

## The Pauli bound (derived)

**For every translation-invariant quasi-free fermion state on the walk, line F is NONE.** The one-particle
correlation satisfies `0 <= C(q) <= 1` at every `q`, so for a quadratic density with vertex `V`,
`P_O(k) = (1/L^3) sum_q Tr[C(q) V (1 - C(q + k)) V^dagger] <= (1/L^3) sum_q ||V||^2 Tr C(q) <= 2 ||V||^2`:
Pauli caps every such state at white noise. On line F,
`Delta^2_zeta(k) = k^3 P_E(k) / (32 pi^2 rho^2) <= k^3 ||V||^2 / (16 pi^2 rho^2)` for the energy density
(`||V|| <= pi`, the quasi-energy's range), and `Delta^2_zeta(k) = k^3 P_n(k) / (18 pi^2 n^2) <= k^3 / (9 pi^2 n^2)`
for the count (`zeta = delta n / (3 n)` in the radiation era). At the pivot, `k* = 4.83e-27` per cell (`a = 1`) and
`1.71e-26` (`a = 3.53`), `(k*)^3 = 1.13e-79` and `4.97e-78` **[arithmetic]**:

| density, normalisation | `a = 1` | `a = 3.53` |
|---|---|---|
| count, over the filled band's `n = 1` per cell | `Delta^2_zeta(k*) <= 1.3e-81` | `<= 5.6e-80` |
| energy, over the walk's own thermal energy at the first frame's `T`, `rho = 1.01e-3` and `1.55e-2` per cell | `<= 6.9e-75` | `<= 1.3e-75` |

The thermal `rho` is the zone integral of `2 w f(w)` over the walk's band at `T = 0.14112` and `0.26514`
**[arithmetic]** (the continuum value for its four quasi-energy-zero cones, `2.30 T^4`, is `9.1e-4` and `1.14e-2`);
it is the smallest `rho` any bath at `T` has, since H0's bath holds the walk's band and more. Every row is at most
`1e-74` against `A_s = 2.1e-9`. Derived by the stake's blind review, 2026-12-08.

**What the bound reaches, and what it does not.** For a mixture `rho = sum_a p_a rho_a` the connected density power
splits exactly: `P_mix(k) = <P_a(k)>_a + (1/V) Var_a(<n_k>_a)`. The first term, each component's quantum
fluctuation, is capped at white noise even without translation invariance:
`(1/V) Tr[C e^(ikx) (1 - C) e^(-ikx)] <= (1/V) Tr C <= 2` per cell. The second, the classical spread of the mean
profile between components, has no Pauli limit. So the bound separates the candidates exactly: **C0 to C3 are
capped (and C5 if it is Gaussian); C6 reaches line F only through the mixture term; C7, a bosonic mode, is not
capped.** Line P has no such bound: the Poisson map's `k^-4` lifts the cap. **C0 to C3's line-F reads confirm this
bound; they are not predictions.** Gate G-PAULI reads the cap on every state the lane computes.

## The candidates, each with its slope derived before any run

`n` is the count density (`c^dagger c`, both components; the record's conserved count). `E` is the quasi-energy
density with vertex `(h(q) + h(q + k))/2`, `h(q) = i log U(q)` on the principal branch, the hermitian density with
no divergence added. `s_F = s_rho`, `s_P = s_rho - 4`. **At the eight cones** (each `q_i` in `{0, pi}`, lattice
momenta for even `L`), where the band projectors are undefined and `cell.rs` `nhat` returns an arbitrary axis, the
stake fixes **`C(q) = 1/2`** (both components half filled) for every state built on the bands; C2 gives this by
itself at the quasi-energy-zero cones (`f(0) = 1/2`) and as the average of its two bands at the `pi` cones
(`f(-pi) + f(pi) = 1`). C0, C1, C2 are candidate states; C3 is a read of C1 and C2, not a state.

### C0, cells occupied independently (the control)

The walk at infinite temperature at filling `p`: one-particle correlation `C(q) = p 1` at every `q`, a product
over cells. Then `P_n(k) = 2 p (1 - p)` at every `k != 0`, exactly, so `Delta^2_n proportional to k^3` and
**`s_rho = +3` exactly** (`s_F = +3`, `s_P = -1`). Credit: **an outside reader, 2026-12-08** (`Delta^2 proportional
to k^3` for any spatially uncorrelated occupation). The classical results are two, and they differ: uncorrelated
(Poisson) occupation gives white noise, `P(k) -> const`, `s = +3`; a local rearrangement that conserves mass and
momentum gives `P proportional to k^4` at small `k`, `s = +7` (the Zel'dovich and Peebles `k^4` tail; Abbott and
Traschen, ApJ 302, 39 (1986), on causal perturbations in flat space). C0 is the first case, and reads +3.

### C1, the walk's filled band (the record's ground state)

The state CELL1 counts: `C(q) = P_-(q) = (1 - n(q) . sigma)/2`, the band of negative quasi-energy
(`holon-unify` `cell.rs`), with `C = 1/2` at the eight cones. For a quadratic density with vertex `V(q, q + k)`,
`P_O(k) = (1/L^3) sum_q Tr[P_-(q) V P_+(q + k) V^dagger]`.

- **Count density, `s_rho = +5`.** With `V = 1`, `P_-(q) P_+(q + k) = P_-(q) (k . grad n . sigma / 2) P_+(q) + O(k^2)`:
  the amplitude is first order in `k` and the whole zone contributes, so `P_n(k) = a_n k^2 + O(|k|^3)` with
  `a_n > 0` set at the cell scale (`a_n = (1/4) <|e . grad n|^2>` over the zone; the cones add the `|k|^3` term).
  `Delta^2_n proportional to k^5`: **`s_F = +5`, `s_P = +1`.** In words: the total count is conserved, so
  `P_n(0) = 0`, and the first allowed power survives because the count's current (the velocity `grad h`) moves pairs
  between the bands.
- **Quasi-energy density, `s_rho = +7`.** `P_-(q) h(q) = -w(q) P_-(q)` and `h(q + k) P_+(q + k) = +w(q + k) P_+(q + k)`
  hold exactly, so the amplitude is `(w(q + k) - w(q))/2` times `<-, q | +, q + k>` at every `q`, corners included.
  Where `w` is smooth this is second order in `k`: the total quasi-energy current `(1/2){h, grad h} = w grad w 1` is
  diagonal in the bands and makes no pairs, and the zone gives `P_E proportional to k^4`, the walk's form of the
  `k^4` tail. At a `pi` corner `w` is `pi` minus a cone; the amplitude is `O(k)` times an `O(1)` overlap over a ball
  of radius `k`, a `k^5` term, subleading; `h` jumps only at the corner point itself (`U = -1`, `corner_phase`).
  **Predicted `s_F = +7`, `s_P = +3`.**

### C2, the walk's thermal state at the first frame's temperature

The Floquet-Gibbs state of the frame (Shirai, Mori and Miyashita, Phys. Rev. E 91, 030101 (2015), arXiv:1410.0464):
`C(q) = f(-w) P_- + f(+w) P_+`, `f` the Fermi function at `T`. The first frame's temperature in units of the
frame is `T = sqrt(a / (2 h))`, `h = 25.1067` (FIRST-HEAT-3, H0: `T(n) = M_Pl / sqrt(2 h a n)` times one frame,
`a t_Pl`) **[arithmetic]**: `T = 0.14112` (`a = 1`) and `0.26514` (`a = 3.53`); correlation length
`xi = 1/(pi T) = 2.256` and `1.201` cells. On the beat the same state is the Floquet-Gibbs state of the beat at
temperature `3T` in the beat's quasi-energy (`w_beat = 3 w` at leading order). A state at finite temperature with
correlations over `xi` has a volume-law heat capacity, `<delta E^2>_R = C_V T^2` with `C_V proportional to R^3`, so
`P_E(k) -> C_V T^2 / V > 0` and `P_n(k) -> T dn/dmu > 0` (`n` counting both components): white noise.
**`s_rho = +3` for `n` and `E`: `s_F = +3`, `s_P = -1`.** **The first correction, computed:** for one continuum Weyl
cone at `T`, the thermal part of the count power is `(T^3/6) [1 - c_T (k/T)^2]`, `c_T = 0.0879` from the limit
`k/T -> 0` (`0.0855` at `k/T = 0.2`, `0.0807` at `0.4`) **[arithmetic: the continuum integral, vacuum part
subtracted, cutoff 60 T]**, that is `1 - 0.868 (k xi)^2`; the walk has four such cones at quasi-energy zero. To it
adds C1's zone term `a_n k^2`, of the other sign, which the read gives. At `a = 1` on the diagonal the thermal term
moves the two-point slope by `-0.035` in `W_R` (`k xi` from `0.096` to `0.19`) and by `-0.150` in `W_S` (`0.19` to
`0.38`) **[arithmetic]**; the read prints the difference as `e_W`.

### C3, the frame's own count, read on C1 and C2

The record counts information per cell of boundary area (step 11; CELL1: `0.4343` nat per boundary cell; the
capacity rule, `OBJECT.md` item 7, "an area `A` holds `A` over four cell areas"). Nayeri, Brandenberger and Vafa
turn an area-law heat capacity into a scale-invariant spectrum on line P: `<(delta M)^2> = T^2 C_V` (their Eq. 8),
`C_V proportional to R^2` near the Hagedorn temperature (Eq. 9), and `P_Phi = 16 pi^2 G^2 k^-4 <(delta M)^2> k^6`
(Eq. 5), so `P_Phi` is flat. Magueijo, Smolin and Contaldi do the same with holographic area scaling at a phase
transition: `sigma_E^2 = b T^2 <A>` (Eq. 7), `sigma_rho^2 = sigma_E^2 / R^6` (Eq. 9), Poisson (Eqs. 10, 11).

**What the record says and does not say.** CELL1's count is the **entanglement entropy** of C1, the filled band,
per boundary cell. The capacity rule is a bound on entropy per area. Neither is the heat capacity of a region's
energy fluctuations: the record makes no such identification (`M-WORD-NAMES-THE-WRONG-QUANTITY`: "capacity" names
nats on the record and a heat capacity in NBV). FIRST-HEAT-3 shows the opposite fact for the thermal state: H0's
first-frame bath holds a volume-law entropy, `0.7519 a^(3/2)` of the capacity inside its Hubble radius (`4.99` at
`a = 3.53`). So the stake reads the object that would make the identification.

**The decisive object.** The **capacity of entanglement** of a region on the walk's filled band (and on C2), the
variance of the region's modular Hamiltonian, `C_E(R) = Var(K_R)`, against `R`: for a Gaussian state,
`C_E = sum nu (1 - nu) ln^2((1 - nu)/nu)` over the eigenvalues `nu` of the correlation matrix restricted to the
region (the CELL1 route, one more cumulant of the same spectrum). Beside it, the variance of `E` and of `n` in the
same region with a sharp window and with a smooth one. The capacity of entanglement is the second cumulant of the
entanglement spectrum, the information analogue of a heat capacity (Yao and Qi, Phys. Rev. Lett. 105, 080501
(2010); de Boer, Jarvela and Keski-Vakkuri, Phys. Rev. D 99, 066012 (2019), who find it tracks the entanglement
entropy's area dependence in conformal theories). For a half-space in the vacuum of a relativistic field the
modular Hamiltonian is the boost generator, an integral of the energy density weighted by distance from the
boundary (Bisognano and Wichmann, J. Math. Phys. 16, 985 (1975)); for a ball it is local only in a conformal theory
(Hislop and Longo, Commun. Math. Phys. 84, 71 (1982); Casini, Huerta and Myers, JHEP 05 (2011) 036). The walk is not
a conformal theory, so the stake computes `C_E` from the restricted spectrum and makes no use of a local modular
Hamiltonian. The vacuum's energy variance in a region scales with its area (Brustein and Yarom, Phys. Rev. D 69,
064013 (2004), hep-th/0311029). Verlinde and Zurek take `<Delta K^2> = <K> = A/4G` as the size of modular
fluctuations (arXiv:1902.08207; JHEP 04 (2020) 209, arXiv:1911.02018).

**The slope, derived, in the geometry the lane reads.** The lane reads **slabs** of thickness `R` and fixed
transverse area `L^2`. The variance of a slab's total for a field with `P(k) proportional to k^beta` is
`V(R) = L^2 integral dk/(2 pi) P(k e_z) |W_R(k)|^2`. Sharp window (`|W_R|^2 = 4 sin^2(kR/2)/k^2`): `V proportional
to R^0` for `beta > 1` (the integral is carried by `k` near the cell scale, through the window's edge), `ln R` at
`beta = 1`, `R^(1 - beta)` for `beta < 1`. Smooth window (a Gaussian of width `R`): `V proportional to R^(1 - beta)`
for every `beta > -1`. A ball's exponent is the slab's plus `2` (the boundary's area against the fixed `L^2`).
Number variance growing as the boundary's area is hyperuniformity, `P(k) -> 0` (Torquato and Stillinger, Phys. Rev.
E 68, 041113 (2003)). **Predicted slab exponents `alpha_s`:** C1, `n` (`beta = 2`) and `E` (`beta = 4`) and `C_E`:
`0`, the area law (ball `2`); C2, `n`, `E`, `C_E`: `1`, the volume law (ball `3`); G-FS's Fermi-pocket state: `ln R`.
Smooth windows follow the Fourier slope (`1 - beta`). Read through NBV's formula with the ball exponent
(`sigma_E^2 proportional to R^alpha` gives `s_P = 2 - alpha`, `s_F = 6 - alpha`), C1's area law gives the
**sharp-window reading `s_P = 0`**, and C1's Fourier slope is `+1` (`n`) and `+3` (`E`) on line P. The area law of
the walk's count is a boundary term of a hyperuniform state, and it puts no power at `k ~ 1/R`.

Kaloper, Kofman, Linde and Mukhanov (JCAP 0610, 006 (2006); hep-th/0608200) read NBV outside the horizon, where
`2 Phi = -delta rho / rho`, and find `n = 5`: a CONVERGENT FINDING with line F's value for an area law,
`s_F = 6 - alpha = +4`.

### C4, the speed limit turned at the first frame

Step 10: a turn raises the walk's top speed along an axis with no momentum spent (DRIFT-2: whole extra hops move
the front at `7/6`, `5/3`, `2`, `3` cells per frame; a smooth turn of strength `lambda` moves the bulk at
`1 + lambda`). A top speed higher at the first frame than now widens the horizon, the varying-speed-of-light route
(Moffat, Int. J. Mod. Phys. D 2, 351 (1993), gr-qc/9211020; Albrecht and Magueijo, Phys. Rev. D 59, 043516 (1999),
astro-ph/9811018). With a turned horizon that reaches the pivot's wavelength at the first frame, `1.3e27` Planck
lengths, line P applies to the candidates above. **The record gives no value of the turn at the first frame**
(searched: `lean/CIRISHolon/StraightLine.lean` step 10, `Drive.lean`, `conformance/omega/DRIFT*`, `OBJECT.md`,
`STEELMAN.md`, `CAMPAIGNS.md` rows 55, 117, 122, 134). C4 is staked as a branch whose read is owed to campaign 117:
the turned history that puts the pivot inside the horizon, stated so the candidates' line-P slopes apply to it.

### C6, the object itself: the ladder of closed views at the first frame

**Where it comes from.** `OBJECT.md`, "One question": a tier is a closed view of the tier below that its consumer
carries; the gap is the value; every constant is a price in a regime. "The frame", item 1: the commuting square has
two axes, scale and time, and the universe takes it one frame at a time. C1 to C3 read one tier, the cell's, and
put their power at the cell scale. C6 reads every tier at once. It is the one candidate class the Pauli bound does
not cap on line F: a classical ensemble over a collective variable, whose power sits in the mixture term.

**What the spine forces: the closure price has a fixed point.** Tier `j` blocks space by `b_j = 3^j` cells and runs
`3^j` frames (`3^(j-1)` beats for `j >= 1`). Its price `eps_j(kappa)` is read R6's (below): the part of the tier's
view that the tier's own step does not carry, at tier-relative momentum `kappa = 3^j |Q|`. At fixed `kappa` the
main aliases `q_m` carry the tier step `U^(3^j)(q_m) -> exp(-i 3^j |q_m| n(q_m) . sigma)`, the continuum Weyl cone:
the frame's phase is `w = k + O(k^3)` (`frameCos`), and the cone is self-similar (`cone_frames`: `3^j` frames over
`3^j` cells is one tier-frame over one tier-cell, at every tier). The far aliases weigh `sum 1/(pi m)^2` under the
sharp block's weight and less under a smooth one, and the lattice's corrections are `O((kappa/3^j)^2)`; together
`O(3^-j)`. So **`eps_j -> eps_infinity + O(3^-j)` for any massless walk**: the ladder of closed views has a fixed
point, and every tier pays the same closure price in the limit. **Equal price per tier is forced.** R6 is therefore
an instrument gate (G-R6-FIX: the instrument must find the fixed point the spine forces), not a read. Derived by the
stake's blind review, 2026-12-08.

**What the spine does not give: the premises, each named.**
- **P-LADDER, the crux.** The first frame's state is an ensemble over configurations in which each tier-`j` block
  carries its own fluctuation `zeta_j`, weighted over the block by a tier window `W`, independent between blocks
  and between tiers, of variance `sigma_j^2`, with each tier's grid offset uniform over the block (so the ensemble
  is homogeneous and its spectrum is the offset average). **The window is part of the premise, and it is smooth and
  isotropic on the scale of `ln 3`:** isotropic so that the ladder carries no cubic pattern (sharp cubes put the top
  tier's power along the axes, below), and broad in `ln k` so that the ripple of period `ln 3` stays under Planck's
  log-oscillation bound. Line R stakes four windows and names which ones meet both (W-ROOT alone, at P-FACTOR `3`). Nothing on the walk makes the fluctuation
  independent per tier block: the walk is deterministic and translation-invariant, and `eps_j` is one number, the
  same in every block. The fine modes a tier traces out are global plane waves, not per block. Independence needs a
  randomness local to each block; **the route to derive it is the per-block read: each tier's read taken as an
  outcome per block.** P-LADDER is an initial-state premise: each tier-`j` block shares `zeta_j`, a correlation
  across `3^j` cells, up to the pivot's tier `55` (`3^55 = 1.7e26` cells). By step 1 nothing is correlated beyond `n`
  cells by frame `n`; a causal tier read is possible only from frame `3^j`, which for the pivot is horizon entry
  (the comoving width in cells grows as `n^(1/2)` at fixed physical cell size, and the cone catches the pivot near
  `n ~ 1.7e54`), and a seed imprinted at horizon entry carries a `k^4` tail outside the horizon (Abbott and Traschen
  1986). So the ladder is in the first frame's state. P-LADDER with equal variance per tier is the
  Harrison-Zel'dovich spectrum written in real space.
- **P-DELTA-N.** What ripples is each region's local number of e-folds: `zeta = delta N` (Starobinsky, JETP Lett.
  42, 152 (1985); Sasaki and Stewart, Prog. Theor. Phys. 95, 71 (1996), astro-ph/9507001; Lyth, Malik and Sasaki,
  JCAP 0505, 004 (2005)), counted from a flat first slice to a surface of uniform temperature. On the walk,
  `zeta_R = (1/3) delta ln N_cells(R)`, the region's count of cells at the uniform temperature; this agrees with
  D-TAU's equal physical cell size (`delta ln N_cells = 3 zeta`). P-DELTA-N is **a rule for creating cells unevenly
  between regions, which the walk does not give: the missing metric.** C6 sits on line F with P-DELTA-N in place of
  P-FLAT; no Poisson map and no turned horizon enter, so C4 is not needed for C6. Its test is owed with P-FLAT and
  FIRST-HEAT-3's P-TW.
- **P-PRICE.** A tier's variance is set by its closure price: `sigma_j^2 = c_P g(eps_j)`, one coefficient `c_P` for
  every tier, in one of two named forms: **P-PRICE-LIN**, `g(eps) = eps`; **P-PRICE-KRAUS**, `g(eps) = 1 - sigma_min^2
  = eps (2 - eps)`, the weight a Kraus completion of the tier's step injects. Both give `s = 0` at the fixed point;
  their tilts at finite `j` differ. The stake reads both and reports both.
- **P-FACTOR.** The block factor is `3`: the smallest factor for which every tier-frame of `3^j` frames is a whole
  number of beats, so every tier above the first runs on the beat, where the three directions are alike (step 2).
  `6^j` and `9^j` frames are whole beats too; a factor `9` gives a ripple at `omega_log = 2 pi / ln 9 = 2.86`
  (line R).

**C6 in one sentence.** C6's slope is forced by the walk's closure prices (the fixed point of `eps_j`); its
randomness, independence and amplitude are the initial-state premise P-LADDER (with P-DELTA-N and the coefficient
`c_P`), which the dynamics cannot build by frame 1 (step 1) and which a causal tier read cannot build before horizon
entry.

**The slope, derived.** The offset-averaged spectrum is `P(k) = sum_j sigma_j^2 b_j^3 |W(k b_j)|^2`; its angle
average over a full period `ln 3` gives the per-tier increment `I_j = sigma_j^2` carried by `k` within one factor of
`3` of `1/b_j`, so `Delta^2_zeta(k_j) = sigma_j^2 / ln 3` (variance per `ln k`). Hence, for the angle and period
average, **`s_F = -log_3(sigma_(j+1)^2 / sigma_j^2)`**, and under P-PRICE `s_F(j) = -log_3(g(eps_(j+1)) / g(eps_j))
= O(3^-j)`. At the pivot's tier, `ln(1/k*) / ln 3 = 55.2` (`a = 1`) and `54.0` (`a = 3.53`) **[arithmetic]**,
**`s_F = 0` to `O(3^-54) = 2e-26`**. The smoothed variance grows by `sigma^2` per tier, the logarithmic growth of a
scale-invariant spectrum; the slope is how the per-tier increment changes. This is the equal-weight-per-octave
mechanism of `1/f` spectra (relaxations with rates uniform in `ln`, Dutta and Horn, Rev. Mod. Phys. 53, 497 (1981)),
CONVERGENT, and the scale-invariant spectrum of Harrison (Phys. Rev. D 1, 2726 (1970)) and Zel'dovich (MNRAS 160, 1P
(1972)). C6's tiers are Kadanoff's blocks by a factor `3` on the walk, and the fixed point of `eps_j` is a fixed
point in Wilson's sense. **The tilt** under P-PRICE is the run of `g(eps_j)` from tier to tier, which the spine
makes fall as `3^-j`; it carries no `1/j` term, so the measured `-0.0351` is not in the price at the pivot. Line T
reads it on the tiers (below) and the tilt is owed with `c_P` to campaign 122: a tier dependence of `c_P` is what it
needs. A place to look, not a result: the record holds a price that runs with resolution, the cut census, `0.0205`,
`0.0186`, `0.0184`, `0.0182` for five, six, seven and nine sub-steps (`CLAUDE.md`, step 12).

**The ripple and the window.** A ladder with one discrete factor is invariant only under scaling by that factor:
`Delta^2_zeta(k) = sum_j sigma^2 G(3^j k)` is log-periodic in `k` with period `ln 3` under P-FACTOR (Poisson
summation in `ln k`; the discrete scale invariance of Sornette, Phys. Rep. 297, 239 (1998), cond-mat/9707012,
CONVERGENT). Its mean is flat; its `n`-th harmonic has relative amplitude `A_n = 2 |M_W(n omega_log)| / M_W(0)`,
`M_W(omega) = integral x^(2 + i omega) |W(x)|^2 dx` the Mellin transform of one tier's contribution
(`x = k b_j`), `omega_log = 2 pi / ln 3 = 5.719`. The window's shape sets the amplitude and the period fixes the
frequency. Line R stakes the windows and their amplitudes against Planck.

**Anisotropy.** For sharp cubes the tier spectrum is `sigma^2 27^j prod_i sinc^2(3^j k_i / 2)`; along an axis, for
`3^j k >> 1`, it falls only as `2 sigma^2 3^j / k^2`, so `Delta^2_j ~ sigma^2 3^j k / pi^2` grows with the block, and
the sum along an axis is `~ sigma^2 3^J k`, set by the top tier `J`. Only the angle average is flat. A window that is
smooth and isotropic gives no anisotropy. Line R reads it.

**Adiabatic, derived under P-DELTA-N.** Every species at the first frame is filled alike in its region's bath and
reads the same cell count, so `n_X / s` is the same in every region and the start is at uniform temperature:
`delta(n_N/s) = 0` and `delta ln z0 = 0`. Line I's formula gives **`S_B = 0` exactly for C6: I-ADIABATIC.**

**The amplitude, owed.** `A_s = 2.099e-9` requires **`sigma^2 = A_s ln 3 = 2.306e-9` per tier**, `sigma = 4.80e-5`
**[arithmetic]**, and under P-PRICE `sigma^2 = c_P g(eps_infinity)`. With `eps_infinity` of order `0.1` to `1`, this
is **`c_P ~ 1e-8` to `1e-9`, owed to campaign 122**: the whole amplitude question, in one coefficient.

**The observable on the walk (read R6, an instrument gate).** Tier `j`, coarse momentum `Q`, `kappa = 3^j |Q|`,
the fine momenta `q_m = Q + 2 pi m / 3^j` with `m` in `{0, ..., 3^j - 1}^3` (`27^j` terms), weighted by the
window's lattice form `|W_j(q)|^2`: sharp, `|B_j(q)|^2 = prod_i sin^2(3^j q_i / 2) / (3^j sin(q_i / 2))^2`; smooth,
`|W(3^j |q~|)|^2` with `q~_i = 2 sin(q_i / 2)`. The tier's step is `X_0 = U_frame(q)` and, for `j >= 1`,
`X_j = U_beat(q)^(3^(j-1))`, computed by repeated cubing in a fixed order: `Y_1 = U_beat`, `Y_(i+1) = (Y_i Y_i) Y_i`,
`X_j = Y_j`. The tier's coarse step is the `2 x 2` matrix `V_j(Q) = sum_m |W_j(q_m)|^2 X_j(q_m) / sum_m |W_j(q_m)|^2`,
unitary exactly when the view is closed (`nonfactoring_iff_not_closed`). **The price** is
`eps_j(kappa) = 1 - sigma_min(V_j(Q))`. Taken at `kappa = pi/9` and `pi/3`, along the three directions, for
`j = 1` to `6`, for every staked window, on the beat. At `j = 6`, `3^18 = 3.9e8` terms per `(kappa, d, W)`.

**Gates and plants for C6.**
- **G-C6, the planted ladder.** The block field of P-LADDER on `L = 3^6 = 729`, tiers `j = 0` to `5`, with
  `sigma_(j+1)^2 / sigma_j^2 = 3^(-s_pl)`, `s_pl` in `{0, +0.5}`, each tier's offset averaged, for each staked
  window. The lane computes the two-point function from the block field by a real-space sum over block positions;
  it equals the closed form `sum_j sigma_j^2 b_j^3 |W_j(k)|^2` at every lattice `k` within `1e-12` relative, and the
  per-tier increments of the block variances equal `sigma_j^2` within `1e-12` relative (rounding of sums of at most
  `729^3` terms in a fixed pairwise order).
- **G-C6-NEST.** Every tier's view is a function of the tier below it (each tier-`j` block is the union of `27`
  tier-`(j-1)` blocks): EXACT, the witness-pair hunt of `nonfactoring_iff_not_closed` finding no pair.
- **G-C6-P, one tier's closure broken.** Carrier: the planted ladder at `s_pl = 0`, sharp window. The plant: the
  tier-`3` blocks shifted by one cell, so the tier-`3` view is no longer a function of the tier-`2` view. Sector it
  acts on: tier `3`, where the ladder's variance `sigma_3^2` is nonzero. Its effect in closed form: the tier-`3`
  block-averaged variance changes by `1 - ((26/27)^2 + (1/27)^2)^3 = 0.199` **[arithmetic]**. G-C6-NEST must find a
  witness pair and G-C6's increment at `j = 3` must leave `sigma_3^2` by more than `1e-12` relative. The plant
  FAILS if either stays green.
- **G-R6, a known answer.** The axis cone `U(q) = exp(-i q sigma_z)` (`w = |q|`, `n = sign(q) e_z`) on lane C's
  task C-6, in one dimension: every alias phase coincides (`3^j q_m = 3^j Q + 2 pi m`), so `V_j` is unitary and
  `eps_j = 0` within `1e-12` (rounding of at most `729` terms) at every `j`, both `kappa`, every window
  **[arithmetic: `<= 7e-16` at `j = 1` to `6`]**.
- **G-R6-P, a dispersion error.** Carrier: the same axis cone. The plant: `w = q (1 - q^2/18)`, the diagonal's
  dispersion put on the axis. Sector: every alias with `q_m != 0`, nonzero in every tier. In closed form, sharp
  window: `eps_j = 8.6e-3, 3.5e-3, 1.7e-3, 8.7e-4, 4.3e-4, 2.1e-4` at `kappa = pi/9`, `j = 1` to `6`, and `7.3e-2`
  down to `1.8e-3` at `pi/3` **[arithmetic]**. The plant FAILS if G-R6 stays green.
- **G-R6-FIX, the fixed point on the walk.** At both `kappa`, every window, on the beat: the price's change from
  tier to tier falls, `|eps_5 - eps_4| < |eps_4 - eps_3|` and `|eps_6 - eps_5| < |eps_5 - eps_4|` (a contraction
  factor above `1`, the edge between a ladder that converges and one that does not; the spine forces about `3`).
  The instrument against the spine: a red G-R6-FIX is a fault of the instrument, and no C6 branch is taken.
- **G-R6-FIX-P, a mass.** Carrier: the axis cone. The plant: `w = sqrt(q^2 + m^2)` with `m = 3^-4`. Sector: tiers
  with `3^j m` near `1`, nonzero. In closed form, sharp window, `kappa = pi/9`: the change grows from `2.4e-3`
  (`j = 3` to `4`) to `1.56e-2` (`j = 4` to `5`) **[arithmetic]**. The plant FAILS if G-R6-FIX stays green.

**The tier the instrument runs on.** Lane C, with two more task families: C-6 (R6 per `(j, kappa, d, W)`: the
folded sum over `m` of `|W_j|^2 X_j(q_m)`, lane M function 9's beat quaternion cubed in the fixed order above, the
`2 x 2` singular values, `eps_j`; the planted ladder's real-space two-point function and block variances; the
nesting check) and C-7 (line R, below). Referee in `holon-unify`; the device bit for bit.

### C7, a bosonic clock mode at the first frame's temperature

Found by the stake's blind review, 2026-12-08, and staked here. A scalar clock mode, one walker per mode as P-TW
builds the tensors (FIRST-HEAT-3), filled thermally at the first frame's `T`: Rayleigh-Jeans occupation `T/omega`
gives the field power `P = T / k^2`, so `Delta^2 = T k / (2 pi^2)` and **`s_F = +1`**. A boson is not capped by the
Pauli bound. This is the blue `+1` of thermal gravitons, CONVERGENT with Gasperini, Giovannini and Veneziano (Phys.
Rev. D 48, R439 (1993)), already credited in FIRST-HEAT-3. Its map to `zeta` needs P-TW's scalar analogue and is
owed with it. On line F, `+1` lies past the `0.50` edge; its amplitude at the pivot carries the factor
`k* = 4.8e-27`. A flat line F from a bosonic mode needs an occupation rising as `k^-2` at fixed `k`, a squeezed
state; step 1's cone forbids the walk building that by frame 1. C7's slope is a closed form; lane C carries the same
lattice scalar in G-AN.

### The predictions in one table

| candidate | density | `s_rho` (= `s_F`) | `s_P` | how |
|---|---|---|---|---|
| C0 (control) | `n` | `+3` exactly | `-1` | product state, `P_n = 2p(1 - p)`; capped by Pauli |
| C1 | `n` | `+5` | `+1` | count conserved, interband current; capped by Pauli |
| C1 | `E` | `+7` | `+3` | the bands' quasi-energy factors make the amplitude second order; capped by Pauli |
| C2 | `n`, `E` | `+3` | `-1` | volume-law heat capacity, white noise; capped by Pauli |
| C3 (a read of C1, C2) | slab exponent `0` on C1, `1` on C2 | as C1, C2 | as C1, C2; sharp-window reading `0` on C1 | hyperuniform area law is a boundary term |
| C4 | owed | owed | owed | campaign 117 |
| C6 | `zeta = delta N` under P-LADDER, P-DELTA-N, P-PRICE, P-FACTOR | `0` at the pivot's tier, to `2e-26`, from the forced fixed point; tilt on line T | not used: C6 sits on line F | ripple of period `ln 3`, amplitude set by the window (line R) |
| C7 | a thermal scalar | `+1` | not used | Rayleigh-Jeans; owed with P-TW's scalar analogue |

## The tilt (line T)

For a candidate that gives `s = 0` at leading order, the departure at the pivot is set by what survives sixty
e-folds of `k` between the read and the pivot. The pivot at the first frame is `k* = 2 pi a / 1.3e27` per cell,
`ln(1/k*) = 60.59` (`a = 1`) and `59.33` (`a = 3.53`) **[arithmetic]**.

- **The lattice's own corrections** are powers of `k`: `(k*)^2 = 2.3e-53` (`a = 1`). They give no tilt at the pivot.
- **The horizon growing one cell per frame.** If the amplitude is set by the bath at horizon crossing, `T(n)`
  with crossing frame `n proportional to 1/k`, then `T proportional to k^(1/2)` in H0's radiation era and an amplitude
  `proportional to T^q` gives `s = +q/2`: **the sign is predicted blue** for a bath cooling as H0's does. A red tilt
  needs an amplitude that grows toward later crossing (NBV: `T` approaching `T_H`; MSC: the transition running from
  outside in; Afshordi and Magueijo: `n_s - 1 = -[(1 + 2 eps)/(4 eps)] (B0 rho / 3)^(-1/2)`, set by one combination
  at crossing).
- **A departure in powers of `ln(1/k)`** survives: a factor `[ln(1/(k ell))]^p` in `Delta^2` gives
  `s = -p / ln(1/(k* ell))`, `-0.0165 p` at `a = 1` **[arithmetic]**, so `p = 2` gives `-0.033`. This is the
  arithmetic of the form; `p` is read, not predicted.

**On a density (lines F and P).** Line T reads the local slope in four windows, `W_R`, `W_S`, `m = L/64` and
`m = L/32` (the last reaches `|k| = 0.68` on the diagonal), against the staked form
**`s(k) = s_0 + p / ln(1/k) + r k^2`**, `r` the lattice's own term so that `p` does not absorb it, and transfers
`s_0 + p / ln(1/k*)` to the pivot. The bar on the form's residual is the read's own measured error, `e_L + e_W`.

**On C6 (in tiers).** Line T reads `s_j = -log_3(g(eps_(j+1)) / g(eps_j))` for `j = 1` to `5`, at both `kappa`,
every window and both P-PRICE forms. The spine's fixed point makes `s_j` fall by about `3` per tier; a `1/j` term
makes `s_5 / s_4 = 4/5`. The cell edge between the forced ratio `1/3` and `4/5` is `1/2` (the geometric midpoint is
`0.52`). The form is staked here, before any read (`M-REFEREE-FIT-FORM`); the sign of the horizon term is predicted,
the size of every term is read.

## The ripple and the anisotropy (line R): C6's sharpest test

**The staked windows.** P-LADDER carries a tier window `W`; `|W(x)|^2` as a function of `x = k b`:

| window | `|W(x)|^2` | in space | `A_1`, P-FACTOR `3` (`omega = 5.719`, `log10 omega = 0.757`) | `A_1`, P-FACTOR `9` (`omega = 2.860`, `log10 omega = 0.456`) |
|---|---|---|---|---|
| W-SHARP | `prod_i sinc^2(x n_i / 2)`, offset- and angle-averaged | the cube of side `b` | `0.281` (`A_2 = 0.116`) | `0.572` |
| W-GAUSS | `exp(-x^2)` | a Gaussian block, isotropic | `0.184` | `0.907` |
| W-POISSON | `exp(-x)` | `(1 + 4 r^2 / b^2)^(-2)`, isotropic | `0.0265` | `0.502` |
| W-ROOT | `exp(-x^(1/2))` | a cusped centre with a power-law tail, isotropic | `5.3e-4` | `0.151` |

`A_1 = 2 |M_W(omega)| / M_W(0)`. For `|W|^2 = exp(-x^beta)`, `M_W(omega) = (1/beta) Gamma((3 + i omega)/beta)`
exactly, so W-GAUSS, W-POISSON and W-ROOT are closed forms in the Gamma function **[arithmetic]**; W-SHARP is a
quadrature over `2e4` directions and `ln x` from `-6` to `10` **[arithmetic]**, and it reproduces the review's
`0.28` and `0.12`. A rescaled window changes the phase only, so `A_1` depends on the window's shape alone.

**The bound.** Planck 2018 X, Eq. 56, `P_R = P_0 [1 + A_log cos(omega_log ln(k/k*) + phi)]`, `k* = 0.05 Mpc^-1`;
Table 11's prior `0 <= log10 omega_log <= 2.1` holds both frequencies. Sect. 7.3: the relative modulation is
constrained to "not exceed roughly 3 %", frequency dependent, as Fig. 28 shows (TT,TE,EE). **Read from Fig. 28's
left panel at 600 dpi**, the top of the 95 % region is `A_log = 0.0034` at `log10 omega = 0.757` and `0.0037` at
`0.456` (99 %: `0.0054` and `0.0057`); one pixel is `6.3e-5` in `A_log`. Table 13's best fit (TT,TE,EE) is
`A_log = 0.014` at `log10 omega = 1.26`, outside both frequencies.

**Predicted at freeze.** P-FACTOR `3`: **W-SHARP EXCLUDED** (`0.281`, `83` times the 95 % top; ten times the 3 %
summary), **W-GAUSS EXCLUDED** (`54` times), **W-POISSON EXCLUDED** (`7.8` times), **W-ROOT ALLOWED** (`6.4` times
under). P-FACTOR `9`: every staked window EXCLUDED (W-ROOT `41` times over). So **C6 survives Planck's
log-oscillation search only with P-FACTOR `3` and a window at least as broad in `ln k` as W-ROOT.** Which window the
per-block read gives is owed with P-LADDER's derivation; line F's HIT for C6 requires R-ALLOWED for that window.

**The anisotropy read.** For each window, over one period in `ln k`, the cubic coefficient
`g_4 = (3/2) (Delta^2_(100) - Delta^2_(111)) / Delta^2_mean`, from `Delta^2(k, khat) = Delta^2_mean [1 + g_4
(sum khat_i^4 - 3/5)]`. Isotropic windows give `g_4 = 0` exactly; the walk's lattice adds `O((k*)^2) = 2.3e-53`.
W-SHARP's `g_4` grows as `3^(J - j*)`, `J` the top tier and `j*` the pivot's; lane C prints it at
`J - j* = 1` to `5`. **The bound, searched:** Planck 2018 X, Sect. 10 (Eqs. 114 to 117, Table 16, Fig. 50) constrains
the quadrupolar modulation only: TT+EE, `q = 0`, best fit `g* = 1.07e-2` with `p = 83 %`. A cubic modulation has no
`L = 2` part, so that test does not reach it. No published `L = 4` bound was found (searched on 2026-12-08: Planck
2018 X Sect. 10; Durakovic et al., arXiv:1711.08441, who name `L = 4` as the next multipole and build for it;
Ramazanov et al., arXiv:1612.02347; Pullen and Kamionkowski, arXiv:0709.1144, estimators at every `L`;
`M-SCREEN-SCOPE-UNSTATED`: this list is the screen). The `L = 4` bound is owed: a read of the Planck maps at `L = 4`
is a campaign on outside data, the research lead's to open.

**On the instrument: task C-7.** Per staked window and factor: the period-averaged tier spectrum along the three
directions from the closed-form tier spectrum, its Mellin quadrature in `ln k` (trapezoid, spacing `0.01`, `ln x`
from `-6` to `10`), `A_1`, `A_2`, `g_4`. The branch fires on the lane's values.

## The isocurvature line (line I)

**The record's law.** At fixed start `z0` and rate `kappa`, the walk is linear in the injected heavy abundance:
`A(N_i) = A_0 + N_i A_1` exactly, `A_0` the bath-only value, `A_1` the response to one equilibrium number
(`FIRST_HEAT1_STAKE.md`, "Linearity in `N_i`", gate G5). The baryon-to-entropy ratio is proportional to `A` (the
absolute net is in units of `N_eq(0)`, which is proportional to the entropy density for relativistic heavy states).
`N_i` is the heavy abundance in units of the relativistic equilibrium number, so `N_i proportional to n_N / s`.

**Derived.** With the start `z0 = M/T` and `kappa` as the record defines them,
`S_B = delta(n_B/s)/(n_B/s) = f_i delta(n_N/s)/(n_N/s) + c_z delta ln z0`, with
`f_i = N_i A_1 / (A_0 + N_i A_1)` and `c_z = d ln A / d ln z0`. The outside reader's form, `S_B = f_i delta_i` with
`delta_i` the heavy density contrast (**an outside reader, 2026-12-08**), is corrected here: the variable is the
heavy abundance against the bath, `delta(n_N/s)/(n_N/s) = delta_i - (3/4) delta_gamma`, which is zero when the heavy
states are in local equilibrium with the same bath. A separate universe has the same history as a function of its
local temperature, so `kappa` at `T = M` is the same in every patch and no `kappa` term enters (Wands et al. 2000;
Weinberg, Phys. Rev. D 67, 123504 (2003), the adiabatic mode). With equilibrium heavy states and a start at uniform
local temperature, `S_B = 0` exactly.

**`f_i` on the record** (it multiplies only a heavy population out of equilibrium with its bath). With no heavy
states at the record's grid start `z0 = 0.01`, the excess is `-2.36` times the thermal one at `K = 2.864` and about
`-15.6` at `K = 55.24` (`FIRST_HEAT1_RESULTS.md`, "The flip does not go away"); with `N_eq(0.01) = 0.99997`,
`f_i = 1 - A_0/A_th = 3.36` (`K = 2.864`) and about `16.6` (`K = 55.24`) **[arithmetic]**. The tables at `z0 = 0.01`
carry no cell width (their inputs are the same for both widths; FH2's two width rows differ only in their late
starts, `z0 = 3.91` and `1.34`), so `3.36` is each width's own value at `K = 2.864`. On comoving frames (FIRST-HEAT-2's
D1, FLAT) the empty start leaves nothing and `f_i = 1`; D0 ruled the frame's ladder D-TAU, where it leaves the
opposite sign. The instrument reads `f_i` at each width from the record's `A_0` and `A_1` tables.

**`c_z` on the record, bounded.** A2 started the walk with equilibrium heavy states at `z_s = 0.010893` and at
`Z0 = 0.01`: `+1.15264e-3` against `+1.15266e-3` (`a = 1`), and from `z_s = 0.007008`, `+2.78459e-3` against
`+2.78448e-3` (`a = 3.53`) (`FIRST_HEAT2_RESULTS_PART2.md`). The separations, `1.7e-5` and `4.0e-5` relative, sit
inside the walk's convergence bar `1e-3`, so the record bounds `c_z` and does not resolve it:
**`|c_z| <= 1e-3 / ln(1.0893) = 1.17e-2` (`a = 1`) and `1e-3 / |ln 0.7008| = 2.81e-3` (`a = 3.53`)** **[arithmetic]**.

**What each candidate gives.** On line F the walk's first frame is a uniform-time slice with `delta ln T = zeta`
(P-FLAT), so `delta ln z0 = -zeta`. **Thermal candidates** (C2, and C7 in the same bath): A2's starts held
equilibrium heavy states, so `c_z` is the total derivative along thermal starts and already holds the term from
`N_eq(z0)`; `S_B / zeta = -c_z`, fully correlated, **`|S_B / zeta| <= 1.17e-2` (`a = 1`) and `2.81e-3`
(`a = 3.53`)**. **C0:** the heavy occupation of each cell is independent of its bath, so `S_B` is uncorrelated white
noise, `Delta^2_S proportional to k^3`, transferred to the pivot with `(k*)^3 = 1.1e-79` (`a = 1`). **C1 is exempt:**
a pure state with no bath and no heavy population, for which `S_B` is not defined. **C6:** `S_B = 0` exactly
(P-DELTA-N).

**The limit and its form** (Planck 2018 X, arXiv:1807.06211, read from the paper's PDF). Planck constrains baryon
isocurvature through cold dark matter isocurvature (Sect. 9.1): "to convert our CDI upper bound on `P_II` to a BDI
bound, we should multiply the constraint by `(Omega_c/Omega_b)^2 = 28.4`". Uncorrelated CDI with `n_II = 1`:
`beta_iso(k_mid = 0.050 Mpc^-1) < 0.038` (95 %, TT,TE,EE+lowE+lensing, Eq. 88, at the close of Sect. 9.3). Fully
correlated: `beta_iso < 0.00095` (Eq. 90); anticorrelated: `< 0.00107` (Eq. 91), both in Sect. 9.4.2 and in Table 14's
right-hand columns. Converted **[arithmetic]**: uncorrelated baryon isocurvature power at `k_mid` below
`1.12 P_RR = 2.35e-9` (with `A_s = 2.099e-9`); `|S_B / zeta| < 0.164` (correlated) and `< 0.174` (anticorrelated).
For blue uncorrelated spectra (free `n_II`) Planck's bounds at `k_high = 0.100 Mpc^-1` run to `0.77` (Table 14,
"axion II"); the stake reads against the `n_II = 1` numbers, the tighter. Sect. 9.2 is the generally correlated case.

## Carrier, kernel tier and instrument (described, not written)

- **Carrier.** The walk on a periodic lattice of `L^3` cells, `L` in `{512, 1024, 2048}` for the two-point reads.
  Every density candidate is a translation-invariant Gaussian state, fixed by its `2 x 2` correlation matrix `C(q)`
  at each of the `L^3` momenta, with `C = 1/2` at the eight cones. The read is exact on the torus:
  `P_O(k) = (1/L^3) sum_q Tr[C(q) V (1 - C(q + k)) V^dagger]`, summed in a fixed pairwise order.
- **Momenta and windows.** `k = (2 pi / L) m d` with `d` in `{(1,0,0), (1,1,0), (1,1,1)}`. Two-point slopes,
  `s_d = log2(Delta^2(2 m d) / Delta^2(m d))`, with no binning and no form assumed. Read window `W_R`: `m = L/256`
  (`|k|` from `pi/128 |d|` to `pi/64 |d|`, that is `0.0245` to `0.085`). Stability window `W_S`: `m = L/128`. Two
  more windows for line T: `m = L/64` and `L/32`. `s = ` the mean over `d`; the spread over `d` is reported.
- **Box and window, measured.** For every read, `e_L = |s(L = 2048) - s(L = 1024)|` and `e_W = |s(W_S) - s(W_R)|` in
  `W_R` are printed with the slope. They enter the hit band and the NOT READ rule (Bars). The beat against the frame
  is printed with every read of C1 and C2: the slope on each, and the spread over the three axes on each.
- **The kernel tier.** No tier computes a two-point function of a state on the walk today: S1X lane M
  (`engine/kernel/SPEC_S1X.md` on `kernel/spec-s1x`, frozen part M) carries one momentum per record; lanes L, B,
  R are appendix A. **This stake names a new tier, S1X lane C, the correlator lane,** bound by an amendment to
  SPEC_S1X committed alone before its first build step: hand-written WebAssembly, the same lane on the GPU bit for
  bit, a Rust referee in `holon-unify` (extending `cell.rs`, whose `nhat` and filled band are the record's).
  Its tasks:
  - C-1: per momentum `q`, the frame's and the beat's band projectors and quasi-energy (lane M functions 1 and 9,
    reused, no new arithmetic), with `C = 1/2` at the eight cones;
  - C-2: per `(k, d)`, the summand `Tr[C(q) V (1 - C(q + k)) V^dagger]` for `V = 1` and for the symmetrised `h`, for
    the state families (`C = p 1` and `C = p(q) 1`; the filled band; Floquet-Gibbs at `T`; the band filled to `mu`;
    the summand known answer of G-AN-SUM), and the fixed-order pairwise sum;
  - C-3: the slab variances, `sum_m F_R(k_m) P(k_m e_z) / L` with `F_R` the lattice window (sharp: Fejer kernel;
    smooth: a Gaussian of width `R`), for `R = 4, 8, 16, 32, 64`, at `L = 256` and `512` (at `L = 512`, `512 x 1.3e8
    = 6.9e10` summands);
  - C-4: the capacity of entanglement of a slab: per transverse momentum (`L^2` of them), the `R`-site restricted
    correlation matrix and its eigenvalues by cyclic Jacobi sweeps in a fixed order (`cell.rs` `eig_herm` is the
    referee), then `sum nu (1 - nu) ln^2((1 - nu)/nu)` and the entropy, at `L = 256` and `512`, `R <= 64`;
  - C-5: the device lane, the referee, the pins, and the scheduler form the record uses:
    `grace-sched run ... cargo run --release -p holon-unify --example <name> -- <arg>`, the device through the same
    scheduler;
  - C-6 and C-7: C6's read R6 and line R (above).
- **Host.** Slopes, means over `d`, line T's forms, bars and branches, in Rust, fed the lane's outputs as bits.
- **Line I's numbers** (`f_i` per width from the `A_0`, `A_1` tables; the bound on `c_z`; the conversions) are host
  arithmetic on the record and on lane W (FIRST-HEAT-3's baryo lane) where the tables are recomputed.

## Gates (run before any read; a red gate means no staked read is taken)

- **G-C0, the control.** C0 at `p = 0.3` through lane C: `s_d = 3` in `W_R` and `W_S` on every `d` and every `L`,
  within `1e-12` (pairwise summation of `L^3 <= 8.6e9` equal terms: error under `40` units of `1.1e-16`). EXACT
  `P_n = 2p(1 - p) = 0.42` at every `k` within `1e-12` relative.
- **G-PAULI, the cap.** Every `P_O(k)` the lane computes for a fermion state lies in `[0, 2 ||V||^2]` within `1e-12`
  relative (`||V||^2 = 1` for `n`, `pi^2` for `E`).
- **G-SUM, the sum rule.** For the filled band, `(1/L^3) sum_k P_n(k) = Tr C_00 - Tr C_00^2`, with
  `C_00 = (1/L^3) sum_q P_-(q)`; both sides within `1e-12`, at `L = 64` (the full `k` sum, `2.6e5` momenta).
- **G-AN, a known spectrum.** The massless lattice scalar's vacuum field, `P_phi = 1/(2 omega)`,
  `omega^2 = sum 4 sin^2(k_i/2)`: `s_d` equals `3 + log2(omega(m d) / omega(2 m d))`, the log of the exact
  closed-form ratio, within `1e-12` (the continuum value is `+2`).
- **G-AN-SUM, a known sum.** `C(q) = (1/2)(1 + r cos(q_1) sigma_z)`, `r = 0.8`: through C-2's sum,
  `P_n(k) = 1/2 - (r^2/4) cos k_1` exactly for `L >= 3`, within `1e-12` relative at every read `k` and every `L`.
- **G-FS, the Fermi surface.** The band filled to `mu = pi/4` (four small Fermi surfaces at the quasi-energy-zero
  corners, `k_F ~ 0.785`): the lane's `P_n(k)` equals the referee's evaluation of the same state by an independent
  route (the correlation in real space by a fixed-order FFT, `P(k)` as its transform) within `1e-10` relative at
  every read `k`. The physics is printed beside it, not gated: the pockets' linear term `k_F^2 k / (2 pi^2) = 0.031 k`
  plus the filled lower band's `a_n k^2`.
- **G-SLAB, the slab's known answer.** C-3 on C0 at `p = 0.3`: the sharp slab variance of `n` equals
  `2 p (1 - p) R L^2` within `1e-12` relative, at every `R` and both `L`.
- **G-CAP, the capacity's known answers.** C-4 on C0 at `p = 0.3`: `C_E = 2 R L^2 p (1 - p) ln^2((1 - p)/p)` within
  `1e-12` relative. On C1 on the frame, with `cell.rs`'s own band at the cones as CELL1 computed it: the entropy of
  the slab over its two boundaries, `S / (2 L^2)` at `R = 64`, mean over the three axis cuts, equals CELL1's
  `0.4343` within CELL1's precision, `4e-5` relative.
- **G-BIT, the device.** Lane C on the GPU equals the referee in every bit on the pins (the first `2^10` summands
  of each family, every state, both vertices, and the first `2^10` alias terms of C-6), EXACT.
- **G-I, line I's arithmetic.** `f_i` reproduces `3.36` from the record's `-2.36` at `K = 2.864`; the bound on `c_z`
  reproduces `1.17e-2` and `2.81e-3`; the conversions reproduce `1.12`, `0.164`, `0.174`, all to the figures printed.
- **G-R, line R's arithmetic.** C-7's `A_1` for W-GAUSS, W-POISSON and W-ROOT equals the Gamma-function closed forms
  within `1e-10` relative at both factors (the trapezoid in `ln x` on these analytic integrands converges faster than
  any power of the spacing; the bar is rounding); W-SHARP's `A_1` at `2e4` and `8e4` directions is printed with the
  difference of the two.
- **G-C6, G-C6-NEST, G-R6, G-R6-FIX:** in C6's section, with their plants.

## plants

Each plant names its carrier and the sector it acts on, and the carrier is nonzero in that sector; each says the
outcome that counts as the plant FAILING to convict.

- **G0-P1, C0 correlated over a fixed length.** Carrier: lane C on the C0 family. The plant: occupation
  `p(q) = p0 + p1 cos(ell q_1)`, `p0 = 0.5`, `p1 = 0.4`, `ell = 32`: cells `32` apart along the first axis
  correlated, `P_n(k) = 2 p0 (1 - p0) - p1^2 cos(ell k_1) = 0.5 - 0.16 cos(32 k_1)` exactly. Sector: `ell k_1` from
  `pi/4` to `pi` in `W_R` and `W_S` (every `d` has `k_1 = 2 pi m / L`), nonzero there. In closed form
  `|s - 3| = 0.370` in `W_R` and `0.401` in `W_S` at every `L` **[arithmetic]**, against G-C0's bar of `1e-12`:
  G-C0, run on the planted state, must go red. The plant FAILS if G-C0 stays green.
- **G0-P3, the window's edge.** Carrier: lane C's slab variance (C-3) on C1. The plant: the sharp window replaced by
  the smooth one. Sector: `k` near the cell scale, where the sharp window's tail carries the area law; C1's `P_n` is
  nonzero there. The sharp window must read `alpha_s = 0` and the smooth one `alpha_s = 1 - beta = -1` (`beta = 2`),
  a derived gap of `1`; the plant FAILS if the two agree within `0.5`, half that gap.
- **G-PAULI-P, a state that is not one.** Carrier: lane C on the C0 family. The plant: `C = 1.5 x 1`, an eigenvalue
  past `1`. Sector: every `k`, where it gives `P_n = -1.5`, nonzero. The plant FAILS if G-PAULI stays green.
- **G-AN-P, a mass.** Carrier: the lattice scalar. The plant: `omega^2 + m^2`, `m = pi/64`. Sector: `k ~ m`, in
  `W_R`. It moves `s_d` from the massless closed form by `0.66` at `W_R`'s lower edge **[arithmetic]**; the plant
  FAILS if G-AN stays green.
- **G-AN-SUM-P, a dropped summand.** Carrier: G-AN-SUM's state. The plant: the `q = 0` term omitted. Sector: the
  zone's centre, where `Tr[C(0)(1 - C(k))]` is nonzero. The plant FAILS if G-AN-SUM stays green.
- **G-FS-P, a moved surface.** Carrier: G-FS's state on the lane. The plant: `mu = pi/4 + 2 pi / L` on the lane and
  not on the referee, one shell more. Sector: the Fermi surfaces, nonzero. The plant FAILS if G-FS stays green.
- **G-SLAB-P, a slab one cell too wide.** Carrier: C-3 on C0. The plant: width `R + 1` on the lane against `R` in
  the closed form, a change of `1/R >= 1/64` relative. Sector: every slab, nonzero. The plant FAILS if G-SLAB
  stays green.
- **G-CAP-P, a site omitted.** Carrier: C-4 on C0. The plant: one site dropped from the restricted region, a change
  of `1 / (R L^2)` relative, at least `2.4e-7`. Sector: the region, nonzero. The plant FAILS if G-CAP stays green.
- **G-SUM-P, a dropped momentum.** Carrier: lane C's sum rule on the filled band. The plant: the `q = 0` term
  omitted. Sector: the zone's centre, where the filled band's `C(0)` is nonzero. The plant FAILS if G-SUM stays green.
- **G-BIT-P, one operation reordered** in the device's pairwise sum (pair 1 of the first `2^10` summands). Carrier:
  the device lane. Sector: the pins, nonzero. The plant FAILS if G-BIT stays green.
- **G-I-P, the comoving ladder.** Carrier: host line-I arithmetic. The plant: `f_i` computed from D1's FLAT value
  (`A_0 = 0`) gives `1.00`, not `3.36`. Sector: the `z0 = 0.01` column, nonzero on D-TAU. The plant FAILS if G-I
  stays green.
- **G-R-P, the cube of `k` dropped.** Carrier: C-7. The plant: a tier's contribution taken as `x^2 |W|^2`; for
  W-POISSON `A_1` becomes `2 |Gamma(2 + i omega)| / Gamma(2) = 0.0087` against `0.0265` **[arithmetic]**. Sector:
  every `k`, nonzero. The plant FAILS if G-R stays green.
- **G-C6-P, G-R6-P, G-R6-FIX-P:** in C6's section.

## Bars (derived, written before any run)

- Every gate bar above is derived where it stands: rounding of a fixed pairwise sum (`1e-12`), an independent route
  or an analytic quadrature (`1e-10`), CELL1's own precision (`4e-5`), and the derived gaps of the plants.
- **The hit band**, line F or P: `|s_zeta - (-0.0351)| <= w`, `w = 0.0084 + e_L + e_W` (Planck's two sigma plus the
  read's measured errors), and **a HIT requires `e_L + e_W <= 0.0084`**, so `w <= 0.0168`. For C6, `e_L + e_W` is
  replaced by `|s_5|`, which bounds what the geometric transfer from tier 5 to the pivot carries under T-GEOMETRIC.
- **The branch edge `|s_zeta| = 0.50`:** the cell edge midway between `0` and the nearest predicted value on either
  line, `+-1` (C0 and C2 on line P, C1's count on line P, C7 on line F). No other edge splits the band.
- **NOT READ:** a candidate's read whose `e_L + e_W` reaches the distance from its slope to the nearest edge (`0.50`
  or the hit band's) decides no branch.

## Branches

Per line, exactly one, the first that applies. C0 is the control and is never a candidate for a branch.

### Line F (the walk's own map; decides) and line P (labelled; its premise is owed by C4)

On line F, C0 to C3 are capped by the Pauli bound: they never fire HIT, HIT-EXCLUDED or ZERO there, and their slopes
are printed as confirming the bound. The candidates on line F are C6 (its slope transferred to the pivot's tier by
line T) and C7 (`+1`, a closed form). On line P the candidates are C1, C2 and C3's Fourier slopes.

| branch | condition |
|---|---|
| **RED** | a gate is red: nothing is read on this line |
| **HIT(candidate)** | a candidate the bound does not cap on this line, its slope transferred to the pivot by line T (C6: to tier `55.2` at `a = 1`, `54.0` at `a = 3.53`), gives `|s_zeta + 0.0351| <= w` with `e_L + e_W <= 0.0084`, line I is ADIABATIC for it, and for C6 line R is ALLOWED for its window |
| **HIT-EXCLUDED(candidate)** | as HIT, with line I EXCLUDED for it or, for C6, line R EXCLUDED for every staked window: reported with its numbers |
| **ZERO(candidate)** | a candidate the bound does not cap gives a transferred `|s_zeta| <= 0.50`: its tilt is owed to line T, read there |
| **UNREAD** | every candidate the bound does not cap on this line is NOT READ |
| **NONE** | no candidate gives `|s_zeta| <= 0.50` |

The sharp-window reading of C3 decides no branch; it is reported beside line P, because the spectrum is the Fourier
slope. The reads on two lines are seven (C1 and C2 on two densities on line P, C3 as theirs, C6 and C7 on line F);
a hit on any one is reported with that count.

### Line I

| branch | condition |
|---|---|
| **I-RED** | G-I or a lane gate is red |
| **I-ADIABATIC** | every read candidate (C1 exempt) gives `|S_B / zeta| <= 0.164` (correlated) and an uncorrelated baryon isocurvature power at `k_mid`, transferred by its read slope, at most `2.35e-9` |
| **I-EXCLUDED(candidate)** | a candidate exceeds either bound |

### Line T (on every slope that line F or line P transfers to the pivot)

| branch | condition |
|---|---|
| **T-READ** | a density: the form `s_0 + p / ln(1/k) + r k^2` fits the four windows with residual at most `e_L + e_W`; `s_0`, `p`, `r`, the horizon term's sign and the transferred slope at `k*` are printed |
| **T-UNREAD** | a density: the residual exceeds `e_L + e_W`; the tilt is owed to a staked form by amendment |
| **T-GEOMETRIC** | C6: `|s_5| <= |s_4| / 2` at both `kappa`, every window and both P-PRICE forms; the transferred slope is `0` to `O(3^-54)`, and the tilt is owed to `c_P`'s run (campaign 122) |
| **T-HARMONIC** | C6: `|s_5| > |s_4| / 2` somewhere; a `1/j` term, transferred as `5 s_5 / 55.2` (`a = 1`) and `5 s_5 / 54.0` (`a = 3.53`), printed, and it enters line F's HIT |

### Line R

| branch | condition |
|---|---|
| **R-RED** | G-R or a C6 gate is red |
| **R-ALLOWED(window, factor)** | C-7's `A_1` is at most the 95 % top of Fig. 28 at its frequency: `0.0034` at `log10 omega = 0.757`, `0.0037` at `0.456` |
| **R-EXCLUDED(window, factor)** | C-7's `A_1` exceeds it |
| **A-ISOTROPIC(window)** | `|g_4| <= 1e-12` |
| **A-CUBIC(window)** | `|g_4| > 1e-12`: printed at `J - j* = 1` to `5`; its `L = 4` bound is owed |

### C4

| branch | condition |
|---|---|
| **C4-OWED** | the record gives no turn at the first frame (the recorded branch at freeze): line P's premise is owed to campaign 117 |
| **C4-STATED** | a turned first-frame history is on the record, stated so the pivot's crossing frame is computed: line P is read against it |

## Prediction, written before any run

- **Line F: ZERO(C6), under P-LADDER, P-DELTA-N, P-PRICE (both forms) and P-FACTOR = 3.** The spine forces the fixed
  point of the closure price, so the transferred slope at the pivot's tier is `0` to `2e-26`: the scale-invariant
  spectrum, a hit under those premises on its flatness. The measured tilt `-0.0351` is owed to line T and to
  campaign 122 (`c_P`'s run with tier). C0 to C3: NONE by the Pauli bound (`Delta^2_zeta(k*) <= 1e-74`), and their
  reads confirm it. C7: `+1`, past the edge.
- **Line P: NONE.** C1 reads `+1` (count) and `+3` (quasi-energy), C2 reads `-1`; C3's sharp-window reading on C1 is
  `0`, as NBV and MSC's formula gives for an area law, and the Fourier slope is not. G-FS's Fermi-surface state reads
  `s_P = 0` at leading order through its pockets' linear term: a density whose correlations fall as `r^-4`, the
  dimension `Delta = 2` of Antoniadis, Mazur and Mottola's `n = 2 Delta - 3`, a CONVERGENT FINDING credited to them on
  line P; it is not a state of the walk's first frame.
- **Line I: I-ADIABATIC.** Thermal candidates `|S_B / zeta| <= 1.17e-2` (`a = 1`) and `2.81e-3` (`a = 3.53`), `14`
  and `58` times under the correlated bound; C6 `S_B = 0` exactly; C1 exempt.
- **Line T: T-GEOMETRIC** for C6 on every window, both `kappa` and both P-PRICE forms.
- **Line R:** P-FACTOR `3`: **R-EXCLUDED(W-SHARP)** (`0.281`, `83` times the 95 % top), **R-EXCLUDED(W-GAUSS)**,
  **R-EXCLUDED(W-POISSON)**, **R-ALLOWED(W-ROOT)** (`5.3e-4`). P-FACTOR `9`: R-EXCLUDED for every staked window.
  **A-ISOTROPIC** for W-GAUSS, W-POISSON and W-ROOT; **A-CUBIC(W-SHARP)**, its `L = 4` bound owed.
- **C4: C4-OWED.**
- **The reason, in one line:** Pauli caps every Gaussian fermion state of the walk at white noise, `1e-74` of
  curvature power at the pivot; a flat line F needs the classical mixture term, which C6's ladder supplies, and the
  walk's closure prices make it flat by their forced fixed point; the window sets the ripple, and only a window
  broad in `ln k` survives Planck.

**The next candidate, named (C5).** The first frame at capacity saturation inside a turned horizon: a state whose
energy variance per region grows as area at scales up to the turned horizon, because the region's entropy is
held at the record's capacity (FIRST-HEAT-3: the bath fits the capacity exactly at `a = 1.21`), with C4's turn
putting the pivot inside that horizon at the first frame. On line P it gives `s = 0` with the tilt set by how the
saturation runs with crossing time (MSC's critical exponent `gamma`; Afshordi and Magueijo's `B0 rho`). If it is
Gaussian, the Pauli bound caps it on line F. Owed to campaigns 117 and 122, staked before it is run.

## Prior art, credited, with how each was verified

Every citation below was checked on 2026-12-08 by a web search on its title and authors (no private detail sent);
the bodies opened are said. The stake's blind review (2026-12-08) re-read Planck 2018 X in its PDF and reproduced
`28.4`, `0.038`, `0.00095`, `0.00107` and the conversions.

- Nayeri, Brandenberger and Vafa, Phys. Rev. Lett. 97, 021302 (2006), hep-th/0511140. Body read (ar5iv): Eqs. 3,
  5, 7 to 10; a slightly red spectrum from `T` at crossing; point particles give `C_V proportional to R^3`.
  CONVERGENT FINDING on line P's sharp-window arithmetic.
- Kaloper, Kofman, Linde and Mukhanov, JCAP 0610, 006 (2006), hep-th/0608200 (the search's fourth author is
  Mukhanov, not Sloth). Abstract and Sects. I to III.2 read: outside the horizon `2 Phi = -delta rho / rho`, `n = 5`.
  CONVERGENT FINDING with line F (`s_F = +4` for an area law).
- Magueijo, Smolin and Contaldi, Class. Quantum Grav. 24, 3691 (2007), astro-ph/0611695. Body read: Eqs. 3, 6 to
  13, 15 to 19; the tilt `n - 1 = -((zeta + 1)/gamma)(alpha k/k*)^(1/gamma)`.
- Afshordi and Magueijo, Phys. Rev. D 94, 101301 (2016), arXiv:1603.03312. Main text read through Eq. 19; the tilt
  formula and `B0 rho = 583.03`; `n_S = 0.96478(64)` from the abstract.
- Moffat, Int. J. Mod. Phys. D 2, 351 (1993), gr-qc/9211020 (abstract). Albrecht and Magueijo, Phys. Rev. D 59,
  043516 (1999), astro-ph/9811018 (abstract).
- Brustein and Yarom, Phys. Rev. D 69, 064013 (2004), hep-th/0311029 (abstract): the heat capacity of Rindler space
  scales with the horizon's area, from the area scaling of vacuum energy fluctuations.
- Yao and Qi, Phys. Rev. Lett. 105, 080501 (2010), arXiv:1001.1165 (abstract): the capacity of entanglement.
- de Boer, Jarvela and Keski-Vakkuri, Phys. Rev. D 99, 066012 (2019), arXiv:1807.07357 (abstract): the second
  cumulant of the entanglement spectrum; its area dependence tracks the entropy's in conformal theories.
- Verlinde and Zurek, Phys. Lett. B 822, 136663 (2021), arXiv:1902.08207 (abstract); JHEP 04 (2020) 209,
  arXiv:1911.02018 (abstract and a citing summary): `<Delta K^2> = <K> = A/4G`.
- Bisognano and Wichmann, J. Math. Phys. 16, 985 (1975) (record checked). Hislop and Longo, "Modular structure of
  the local algebras associated with the free massless scalar field theory", Commun. Math. Phys. 84, 71 (1982)
  (record and abstract): the modular flow of a double cone is geometric for the massless, conformal field. Casini,
  Huerta and Myers, JHEP 05 (2011) 036, arXiv:1102.0440 (abstract).
- Torquato and Stillinger, Phys. Rev. E 68, 041113 (2003), cond-mat/0311532 (abstract).
- Abbott and Traschen, ApJ 302, 39 (1986): the reference confirmed through citing papers; body not opened. The `k^4`
  tail of Zel'dovich (1965) and Peebles (1974, 1980 Sect. 28) confirmed through citing papers only.
- Wands, Malik, Lyth and Liddle, Phys. Rev. D 62, 043527 (2000), astro-ph/0003278 (abstract); Lyth, Malik and
  Sasaki, JCAP 0505, 004 (2005), astro-ph/0411220 (abstract); Weinberg, Phys. Rev. D 67, 123504 (2003),
  astro-ph/0302326 (abstract).
- Planck 2018 X, A&A 641, A10 (2020), arXiv:1807.06211, read in the PDF: Sect. 9.1 (the conversion), Eq. 88 (close
  of Sect. 9.3), Eqs. 90 and 91 (Sect. 9.4.2), Table 14; Eq. 56, Table 11, Sect. 7.3, Fig. 28 (its left panel read at
  600 dpi), Table 13; Sect. 10, Eqs. 114 to 117, Table 16, Fig. 50.
- Shirai, Mori and Miyashita, Phys. Rev. E 91, 030101 (2015), arXiv:1410.0464 (abstract): the Floquet-Gibbs state.
- Klich and Levitov, Phys. Rev. Lett. 102, 100502 (2009), arXiv:0804.1377 (abstract): for free fermions the
  counting statistics carry the whole entanglement entropy; with Gioev and Klich (already credited), the reason C1's
  count variance and its entanglement entropy are both area laws.
- Spergel and Zaldarriaga, Hu, Spergel and White, Peiris et al.: as in FIRST-HEAT-2.
- On line P. Antoniadis, Mazur and Mottola, Phys. Rev. Lett. 79, 14 (1997), astro-ph/9611208 (abstract; the review
  re-verified the reference): `n = 2 Delta - 3` for a conformal density of dimension `Delta`, Harrison-Zel'dovich at
  `Delta = 2`, correlations as `r^-4`; the tilt from the trace anomaly, blue. CONVERGENT FINDING with line P's
  Fermi-surface reading.
- For C6. Harrison, Phys. Rev. D 1, 2726 (1970), and Zel'dovich, MNRAS 160, 1P (1972) (records and abstracts): the
  scale-invariant spectrum. Starobinsky, JETP Lett. 42, 152 (1985) (confirmed through Sasaki and Stewart's reference
  list only); Sasaki and Stewart, Prog. Theor. Phys. 95, 71 (1996), astro-ph/9507001 (abstract; the review
  re-verified it): the `delta N` form. Dutta and Horn, Rev. Mod. Phys. 53, 497 (1981) (the review re-verified it),
  and the log-uniform superposition of relaxations behind `1/f` spectra (Schottky, Bernamont, McWhorter, van der
  Ziel): confirmed through citing papers only; CONVERGENT FINDING with C6's equal weight per factor of `k`. Kadanoff,
  Physics 2, 263 (1966), the block spins, and Wilson and Kogut, Phys. Rep. 12, 75 (1974), the renormalization group
  (records). Sornette, Phys. Rep. 297, 239 (1998), cond-mat/9707012 (abstract; the review re-verified it): discrete
  scale invariance and log-periodic corrections, CONVERGENT with C6's ripple.
- For line R's anisotropy (titles and abstract lines from the search only): Durakovic et al., "Reconstruction of a
  direction-dependent primordial power spectrum from Planck CMB data", arXiv:1711.08441; Ramazanov et al., "General
  quadrupolar statistical anisotropy: Planck limits", arXiv:1612.02347; Pullen and Kamionkowski, "Cosmic Microwave
  Background Statistics for a Direction-Dependent Primordial Power Spectrum", arXiv:0709.1144.
- For C7. Gasperini, Giovannini and Veneziano, Phys. Rev. D 48, R439 (1993): as credited in FIRST-HEAT-3.
- Derivations credited to the stake's blind review, 2026-12-08: the Pauli bound and its mixture split; C7; the
  fixed point `eps_j -> eps_infinity + O(3^-j)`; the sharp-cube ripple `0.28` and `0.12`; the sharp-cube anisotropy;
  the bound on `c_z`; the one-cell-shift closed form `0.199`.

**What `PRIOR_ART.md` lacks** (searched for each name on 2026-12-08; nothing added by this draft): every entry above
except Spergel and Zaldarriaga, Hu, Spergel and White, Peiris et al., Gioev and Klich and Bousso. Also absent:
Brandenberger, Nayeri, Patil and Vafa, hep-th/0604126, which FIRST-HEAT-3 cites from memory. Two points were not
found in the papers read: that a hyperuniform state's area law is a boundary term and puts no power at `k ~ 1/R`,
set against the area-law route to scale invariance; and the Pauli cap on a Gaussian fermion state's curvature power
at the pivot. The screen is these papers only (`M-SCREEN-SCOPE-UNSTATED`).

## What was already seen (disclosure)

`CLAUDE.md`; `StraightLine.lean` header and steps 1, 5, 7 (opening), 10, 11, and `cone_frames`; `Forced.lean`,
`Locks.lean`, `Read.lean` headers; `Object.lean`'s `nonfactoring_iff_not_closed`; `FIRST_HEAT2_STAKE.md` (question,
candidates, A and B in full), `FIRST_HEAT2_RESULTS.md`, the PART2 record at `8717065d`; `FIRST_HEAT3_STAKE.md` from
`origin/frame/first-heat2-instrument` (H0, S-TH, P-TW, carrier, gates, disclosure, prior art);
`FIRST_HEAT1_STAKE.md` (FH4 and the linearity section), `FIRST_HEAT1_RESULTS.md` and the inputs line of its
`RUN_tables_1.txt`, `FIRST_HEAT1_AMEND1_RESULTS.md`; `CELL1_RESULTS.md`; `CELL_WIDTH1_RESULTS.md`; the head of
`COSMOS_CMB_CHANNEL.md`; `CAMPAIGNS.md` rows 55, 58, 74, 117 to 122, 134; `PRIOR_ART.md` (cosmology and methods);
`SPEC_S1X.md` part M sections 0 and 2; `walk3.rs` and `cell.rs` signatures; the blind review of this stake, both
parts. The drafter's arithmetic: the dispersion's closed form against `arccos` at `k = 0.1, 0.2` (a property of step
7, not a staked read); `T`, `xi`, `k*`, `ln(1/k*)`; the Pauli bound's numbers, with the walk's thermal energy
density (a zone integral of the bath, not a two-point function); C2's continuum Weyl-cone coefficient `c_T` (the
continuum, not the walk); line R's Mellin amplitudes (closed forms and the sharp-cube quadrature, on staked window
shapes, not on the walk); Fig. 28's 95 % and 99 % tops by pixel; G0-P1's, G-AN-P's and G-R-P's plant values; G-R6's
known answer and its two plants on the one-dimensional axis cone (not the walk); `f_i` and the bound on `c_z`; the
Planck conversions. No two-point function of any candidate state on the walk and no price `eps_j` of the walk was
computed.

misfits: M-SPINE-UNREAD (the spine is read first; the stake reads states, never a lone word), M-PLANT-OBS (every
plant fires on lane C or on the host arithmetic it convicts), M-PLANT-SECTOR (each plant's sector named, nonzero
there), M-CONTROL-CANNOT-FAIL (each plant states its failing outcome), M-HOMOG (the density states are
translation-invariant and C6's ensemble is made homogeneous by averaging each tier's offset; locality is step 1's
cone, not a structural inhomogeneity), M-VOLUME-SCALE (the lattice size scales with the read window: `m = L/256` at
three `L`; C6's planted ladder is `3^6` with tiers `0` to `5`), M-NAMED-POINT-SHIFTED (the walk's band touching at
quasi-energy `0` and `pi` is the discretised walk's own point, `corner_phase`, with `C = 1/2` staked there; the
scalar gate's massless lattice point is `omega(0) = 0` exactly), M-DEVICE-CLASS (the GPU lane must equal the referee
in bits, G-BIT), M-REFEREE-FIT-FORM (line T's forms, in `k` and in tiers, are staked before any read and named as
forms), M-BIN-OVER-TOLERANCE (slopes are ratios at exact lattice momenta, no bins), M-WORD-NAMES-THE-WRONG-QUANTITY
("capacity": nats on the record, heat capacity in NBV, kept apart), M-INSTRUMENT-NOT-THE-STATEMENT (the walk's
density is mapped to `zeta` only through P-FLAT, the Poisson map or P-DELTA-N, each named), M-RETRODICTION-AS-PREDICTION
(`n_s` and Planck's bounds were measured before this draft; the predictions are written before any walk value),
M-SCREEN-SCOPE-UNSTATED (each absence is scoped to what was searched), M-OPTIMUM-AS-VALUE (several candidates on two
lines and four windows: a hit is reported with the count of reads), M-COND-PROBE (contacted by the words "inside
the horizon"; no operator acts after the step: every candidate is a state read at the first frame, and the walk
itself is not run).

## Order of work (tasks)

1. Commit this file alone (the review is done and applied).
2. The amendment binding S1X lane C (tasks C-1 to C-7), committed alone before its first build step.
3. The referee in `holon-unify`, then the kernel fragments, then the device lane; G-BIT.
4. Gates G-C0, G-PAULI, G-SUM, G-AN, G-AN-SUM, G-FS, G-SLAB, G-CAP, G-I, G-R, G-C6, G-C6-NEST, G-R6 with every plant;
   a red gate stops the read.
5. G-R6-FIX on the walk with its plant; then the reads: C1 and C2 at both widths on both densities, C3's capacity and
   windows, C6's tier slopes for line T, line R's amplitudes and `g_4`, line I, and line T where it applies; every
   branch that fires recorded in `RIPPLES1_RESULTS.md`, met or not, and `CAMPAIGNS.md` rows 58 and 122 changed in the
   same batch.
