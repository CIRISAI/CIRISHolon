# FIRST-HEAT-3 stake (FROZEN 2026-12-07): the walk's earliest epoch, its gravitational waves, and the first frame as the start

Campaign 117 (with 55 arm b and 58); question 4 of `STEELMAN.md`. Drafted 2026-12-07, after
`FIRST_HEAT2_RESULTS.md` (D1, C, E1 read; B recorded B-BLOCKED at freeze, A therefore at most
A-BLOCKED). **Frozen 2026-12-07 after one adversarial review, every finding applied; committed alone.** No walk has been run for this
stake. Numbers marked
**[arithmetic]** were done by the drafter in `awk` while drafting; the instrument recomputes each.

The research lead's instruction: "nothing is blocked, just do the campaigns". FIRST-HEAT-2 recorded B as
blocked because the record gives "no expansion history before the radiation era and no tensor sector on the
walk". This stake writes both down from what the record already holds, and stakes the run that reads them.
Candidate A (the walk's own first frame as the start) takes B's branch, as FIRST-HEAT-2 says.

## The question

1. **The history.** What is the walk's own expansion history from its first frame, on the frame's own
   ladder (D0: D-TAU, frames fixed in proper time)?
2. **The tensor sector.** What carries gravitational waves on the walk?
3. **The number.** What tensor power does that history and that sector leave at the CMB pivot, and how does
   it compare with the BICEP/Keck bound FIRST-HEAT-2 uses?
4. **The start.** Does the record's thermal start, moved to the first frame, leave the same excess (A2), and
   which branch does A take?

## The answers this stake writes down (constructions, stated before any run)

### H0, the history

The record holds exactly two expansion laws: the radiation era the walk assumes (`n(z) = n_M z^2`, used by
every FIRST-HEAT cell) and `n/N = tanh(3t/2N)` for the late universe (`OBJECT.md` item 3). It holds no
accelerating epoch anywhere. **H0 is those two laws joined, with the radiation era running from the first
frame:**

- frame `n` (counted from `t = 0`) ends at `t = n a t_Pl`; the first frame is `n = 1`;
- radiation era from `n = 1`, `g* = g*s = 228.75` above the partners, the Standard Model's below, `h = 25.1067`;
- in frames: `H t_frame = 1/(2n)`; `T(n) = M_Pl / sqrt(2 h a n)`; `z(n) = M/T = sqrt(2 a n / n')`;
- **the Hubble radius is `2n` cells.** At the first frame it is two cells;
- matter and Lambda by `tanh(3t/2N)` once they dominate.

H0 is decelerating at every frame (`a(t) ~ t^(1/2)`, `a''/a = -1/(4t^2)`). **It has no horizon-exit epoch:**
no scale leaves the horizon; every scale the CMB reads is outside the horizon from the first frame until it
re-enters. That is FIRST-HEAT-2's route (iv).

**D-TAU is kept.** Cells stay a fixed physical size (`a` Planck lengths); the number of cells in a comoving
volume grows as the cube of the scale factor. Physical wavelengths only grow, so every mode the CMB reads is
on the lattice at every frame from the first; no CMB mode is born at the cell scale after the first frame.

**The regime, stated as a price.** At the first frame `rho / M_red^4 = 6 pi / a^2` **[arithmetic]**: `18.85`
(`a = 1`), `1.51` (`a = 3.53`), `1.37` (`a = 3.71`). H0 applies GR's Friedmann equation (FIRST-HEAT-2's
assumption (v)) above the reduced Planck density at every measured width; it drops below at `a > sqrt(6 pi) =
4.34`. This is the regime of H0's first frames, not a caveat on what follows: the pivot's number below does not
depend on the first frame's temperature at all (see Q).

**The record's own capacity, checked, in both countings.** The bath's entropy inside the Hubble radius at the
first frame is `S = (16/3) h^2 a^(3/2) / (2h)^(3/2)` in nats (Planck units, `R = 2a`) **[arithmetic]**. Its
sphere's area is `A = 16 pi a^2` Planck areas, which is `16 pi` cell areas.

- **Per cell area, the record's own rule** (`OBJECT.md` item 7: "an area `A` holds `A` over four cell areas";
  the final horizon's `pi N^2`): `S_max = A/(4 a^2) = 4 pi`, and
  `S / S_max = 0.7519 a^(3/2)` **[arithmetic]**: `0.752` (`a = 1`), `2.127` (`a = 2`), `4.99` (`a = 3.53`),
  `5.37` (`a = 3.71`). **The first frame's bath fits the record's capacity only for `a < 1.21`.** At both
  measured widths H0's first frame holds about five times the entropy the record's rule allows inside its
  Hubble radius.
- **Per Planck area** (a quarter nat per `l_Pl^2`, the Bekenstein-Hawking counting):
  `S / S_max = sqrt(2h) / (3 pi sqrt a) = 0.7519 / sqrt(a)` **[arithmetic]**: `0.752`, `0.532`, `0.400`,
  `0.390` at the same widths; it fits for every `a > 0.565`.

The two countings agree at `a = 1` and part as `a^2`. The record's rule is the first. **H0, applied at the
measured widths, overfills the record's own capacity at its first frame.** This is a consequence of H0, staked
below as a gate that prints both countings (G-H2) and decides a branch (B-OVERFULL); the form of the check is a
convergent finding with the holographic bound in cosmology.

### T-W, the tensor sector

**The record holds no tensor sector on the walk.** No file on `origin/main` under `conformance/`, `lean/`,
`engine/crates/` or `engine/kernel/` defines a graviton, a spin-2 field, a tensor mode or a metric
perturbation (search for "graviton", "spin-2", "tensor mode", "metric perturbation", "gravitational wave":
only FIRST-HEAT-2's own text and two unrelated rows of `COSMOS_BOUND_FREE.md`). Gravity enters the record
twice: `G = c^5 tau^2 / hbar` defines the frame, and Jacobson's route (a quarter nat per cell) gives the
Friedmann equation (`OBJECT.md` item 3; `PRIOR_ART.md` line 103). Jacobson's route gives the whole Einstein
equation as an equation of state; its linear transverse-traceless part is two helicities of a massless classical
field. That the part is a quantised field carried by the walk is not a consequence of the route; it is stated as
a premise.

**Premise P-TW:** the linear transverse-traceless part is a quantised free field, one walker per mode and
helicity; no gate here tests it; its test is owed.

**T-W writes P-TW on the walk.** For each comoving wavevector `k` and each helicity `lambda = +2, -2`, the
canonical field `v_lambda = a M_red h_lambda / 2` is carried by one massless walker of the record's walk (a wall
that never reverses: light, `OBJECT.md` item 2), at one momentum, stepped once per frame on the D-TAU ladder with
the physical momentum of that frame, `p_n = k / a(t_n)` in radians per frame. **Step convention:** `p_n` is
applied on the step from frame `n` to frame `n + 1`. The strain is `h = 2 v / (a M_red)`.

Why this is GR's tensor mode and not a model of it: GR's equation is `v'' + (k^2 - a''/a) v = 0` in conformal
time. In a radiation era `a` is linear in conformal time, so `a'' = 0` and the equation is the free massless
wave equation, exactly. The walk's massless step at one momentum is an exact phase per frame. So under P-TW,
in H0's radiation era, the walk's massless walker is the tensor mode; the only difference is the frame's
discreteness in time, which G-T1 measures. G-T1 tests a Riemann sum (the walk's phase, `sum p_n`) against an
integral (GR's `k eta`), nothing more. Outside the radiation era (an accelerating epoch, or matter
domination) `a''` is not zero and the mode is squeezed, which a unitary walk step does not do; T-W is stated
for the radiation era, which is where every CMB tensor mode spends the whole time from the first frame to its
re-entry. (The pivot re-enters at `T = 5.44` eV, before equality; see Q.)

### S-TH, the state at the first frame

The record's statement of the start (FIRST-HEAT-2, A): every mode populated alike, heavy states at
`N_eq(0) = 1`. **S-TH, primary:** every degree of freedom, gravitons included, in Bose-Einstein or Fermi-Dirac
occupation at the first frame's `T_1`. Gravitons never reach equilibrium dynamically (`Gamma/H = 2.8e-3` at the
first frame, FIRST-HEAT-2); their thermal occupation is part of the initial condition, as the heavy states'
is. After the first frame they are free, so their temperature falls exactly as `1/a`:
`T_g,0 = 2.7255 K x (3.909/228.75)^(1/3) = 0.7020 K` **[arithmetic]**, A3's `0.70 K`.

In H0's radiation era the canonical field of a free graviton mode is a free oscillator, so a thermal state of
`v` is stationary: `<|v_k|^2> = (1 + 2 n_k)/(2k)` at every frame, `n_k = 1/(exp(k/T_g,0) - 1)` with `k`
comoving (today's units). Then, per log `k`, both helicities:

```
P_h(k, eta) = (2 / pi^2) (k/a)^2 (1 + 2 n_k) / M_red^2
```

**Labelled beside, deciding no branch:** S-0, the graviton vacuum at the first frame (`n_k = 0`); S-EQ, equal
occupation `n_bar` in every mode (the literal "every mode populated alike", an infinite-temperature lattice
state). Q is linear in `1 + 2 n_k*`, so every state with `n_k* < n_crit` (below) fires the same branch.

## Q, the quantity read against the bound

**Definition.** `Q(k) = P_h(k, eta_re(k))`, the strain power per log `k` at the moment the mode re-enters the
horizon, `k = a H` (`k eta = 1` in a radiation era).

**Why this, and the bar from it.** An inflationary mode with primordial power `P_t` is frozen until re-entry
and then follows `j0(k eta) = sin(k eta)/(k eta)`, so at `k eta = 1` its power is `sin^2(1) P_t = 0.70807 P_t`.
BICEP/Keck's bound is `P_t <= 0.036 A_s = 7.5561e-11` (`ln(1e10 A_s) = 3.044`; FIRST-HEAT-2's inputs). Read at
the same conformal moment, the bound on Q is

```
Q_bar = sin^2(1) x 0.036 x A_s = 5.3502e-11        [arithmetic]
```

The bound's likelihood rests on a nearly scale-invariant shape, and Q rises as `k^3` (below). The bar is
therefore applied to the largest Q in the band `k` in `[0.001, 0.1] Mpc^-1`, two decades around the pivot and
wider than the multipoles BICEP/Keck uses. Band and bar are fixed here. Applying a likelihood built for a
scale-invariant shape to a random-phase `k^3` spectrum is a heuristic; it is harmless here only through the
seventy-order margin below.

**The number, from H0, T-W and S-TH.** **[arithmetic]** `k* = 0.05 Mpc^-1 = 3.1975e-40` GeV;
`k*/T_g,0 = 5.2855e-27`, so `n_k* = 1.8920e26`. Re-entry in the radiation era (`g*rho = 3.3826` with
`N_eff = 3.044`, `g*s = 3.909`; radiation only): `T_re = 5.444` eV, `H_re = 7.4110e-36` GeV. Then

| quantity | value |
|---|---|
| `Q_0 = (2/pi^2)(H_re/M_red)^2`, the vacuum's | `1.8766e-108` |
| `Q(k*)` under S-TH | `7.1009e-82` |
| `Q(k*) / Q_bar` | `1.327e-71` |
| largest Q in the band (at `0.1 Mpc^-1`; Q grows as `k^3`) | `5.681e-81`, `1.06e-70` of `Q_bar` |
| the same expressed as an inflationary `r` at the pivot, `Q / (0.70807 A_s)` | `4.78e-73` |
| `n_crit`, the pivot occupation at which Q would reach `Q_bar`, `(Q_bar/Q_0 - 1)/2` | `1.4255e97` |

**Q does not depend on the cell width or on the first frame's temperature.** Under S-TH the occupation is
`T_g,0/k`, set by the entropy count at decoupling (`g*s = 228.75`) alone, and `(k/a)` at re-entry is `H_re`.
The width enters only through whether the first frame exists and is hot, which H0 states.

For comparison with FIRST-HEAT-2's "about `1e-28`, order of magnitude only": the strain power at the first
frame, `(2/pi^2)(k_phys,1/M_red)^2 (1 + 2 n)`, is `1.07e-27` at `a = 1` **[arithmetic]**. It falls as `1/a^2`
until re-entry; the bound reads the power at re-entry, which is Q.

**The regime of Q.** Radiation-only `H` at re-entry: matter is `0.8/5.4` of the radiation there and moves
`H_re` by about `7 %`. The margin is seventy orders; nothing in the regime moves the branch.

## Definitional facts, not reads

- The frame and the cell (`OBJECT.md` item 1; `CELL_WIDTH1_STAKE.md`: a frame is `a` Planck times, a cell `a`
  Planck lengths); D-TAU (`FIRST_HEAT2_D0_RULING.md`).
- `h = 1.66 sqrt(g*) = 25.1067` at `g* = 228.75` (`frame.rs` `HUBBLE_COEFF`; the exact
  `sqrt(8 pi^3 g*/90)` is `25.109`), `M_Pl = 1.220890e19` GeV, `M_red = M_Pl/sqrt(8 pi) =
  2.435323e18` GeV (FRAME-JOIN-1).
- `T* = M`, `n'`, `kappa`, `z0` per width: `CELL_WIDTH1_RESULTS.md`.
- `r < 0.036` (BICEP/Keck, arXiv:2110.00483, pivot `0.05 Mpc^-1`); labelled `r < 0.032` (arXiv:2112.07961
  Eq. 7); `ln(1e10 A_s) = 3.044 +- 0.014` (Planck 2018 VI). Observed values; not inserts.
- `T_0 = 2.7255` K, `g*s,0 = 3.909`, `N_eff = 3.044`. **`T_0` and `3.909` are from memory and are opened at
  their primary sources before freeze** (FIRST-HEAT-2 already owes `3.909`).
- The record's thermal start `Z0 = 0.01` and its `A_th` per cell: `FIRST_HEAT1_RESULTS.md`.

## The arms

### B3, the tensor arm (this stake's B)

Quantities: H0's checks (G-H1, G-H2); T-W's mode run (G-T1 to G-T3); Q over the band under S-TH; Q under
S-0 and at `n_bar = 1` for S-EQ, beside.

### A3, the first frame as the start (FIRST-HEAT-2's A, carried unchanged)

1. The first frame's `T_1` and `z_first`: `1.7229e18` GeV and `0.010893` (`a = 1`); `9.1702e17` GeV and
   `0.007008` (`a = 3.53`) **[arithmetic]**.
2. **A2**, the walk from that start: the record's cell with `z_s = z_first` and `N_i = N_eq(z_s)` against the
   record's `Z0 = 0.01`, at `K = 2.864`, the record's `kappa` per width, rungs `n_M = 32, 64, 128`. Bar
   (FIRST-HEAT-2's, unchanged): `|A(z_s)/A(Z0) - 1| <= e(A(z_s)) + e(A(Z0))`, the measured Richardson errors.
3. `Delta N_eff` from S-TH's gravitons, `(8/7)(11/4)^(4/3)(3.909/228.75)^(4/3) = 0.01938` **[arithmetic]**,
   a prediction printed and not read against a bound in this stake. It is the energy of the same graviton
   state whose Rayleigh-Jeans tail is Q; the two are one prediction, not two.

## Carrier, instrument and kernel tier

- **T-W's mode run: S1X lane M**, the mode lane (`engine/kernel/SPEC_S1X.md`, frozen part M on
  `origin/kernel/spec-s1x`): one momentum per lane, the walk a product of 2-by-2 matrices, GPU-native, with
  `pinx.rs` as the bit referee. The tensor mode is a new mode function (TENSOR: per frame,
  `diag(exp(-i p_n), exp(+i p_n))` with `p_n` from H0), bound to lane M by an amendment committed alone before
  its first build step, as S1X section 0 provides for appendix B's mode functions.
- **H0's numbers, Q, n_crit, Delta N_eff, T_max: closed-form arithmetic.** Computed by the lane's host
  (`gatex.mjs`) and by the referee (`pinx.rs`); the two must agree to every printed figure.
- **A2's cell: the record's two-sector walk** (`holon-baryo` `walk.rs`, pinned by its declaration). No kernel
  tier carries it today. A2 runs on a baryo lane, W, a fifth lane of S1X (not an amendment inside its four
  lanes), added by an amendment committed alone before A2's build, with `walk.rs` as the bit referee and FIRST-HEAT-2's G-E1 cell as its first pin. FIRST-HEAT-2's E1
  cells ran on the Rust instrument before the rule of 2026-12-07 and stand as referee-only records.
- Every build and run through the machine's scheduler, in the form the record uses:
  `grace-sched run ... cargo run --release -p <crate> --example <name> -- <arg>`; the device lane through the
  same scheduler.

## Gates (run before any read; a red gate means no staked read is taken)

- **G-H1, the first frame.** `T_1` and `z_first` reproduce FIRST-HEAT-2's `1.723e18` / `0.0109` (`a = 1`)
  and `9.17e17` / `0.0070` (`a = 3.53`) to the printed figures. *Plant:* `t = 1/H` in place of `1/(2H)` must
  move `z_first` by `sqrt 2`.
- **G-H2, the capacity.** Prints both countings at the four widths and reproduces them to four figures: per
  cell area `0.7519 a^(3/2)` (`0.7519`, `2.127`, `4.987`, `5.373`) and per Planck area `0.7519/sqrt(a)`
  (`0.7519`, `0.5316`, `0.4002`, `0.3903`) **[arithmetic]**. The gate checks the arithmetic; whether the bath
  fits is the branch B-OVERFULL, not a gate colour. *Plant:* the Hubble radius taken as `1/(2H)` (one cell at the
  first frame) must move both ratios by a factor `1/2` and fail the reproduction.
- **G-T1, T-W reproduces GR's radiation-era mode.** On lane M, the regular mode (`v ~ sin(k eta)`, `h ~ j0`)
  at three test modes that re-enter at `n_e = 1e4, 1e5, 1e6` frames, started at `n = 1`. In H0 the exact phase
  is `k eta(n) = sqrt(n/n_e)` and the frame's momentum `p_n = (1/(2 sqrt n_e)) n^(-1/2)`; the walk's phase at
  re-entry exceeds the exact phase by `(2 + zeta(1/2)) p_1 - p_1^2` with `p_1 = 1/(2 sqrt n_e)` and
  `2 + zeta(1/2) = 0.539645` (Euler-Maclaurin on `sum m^(-1/2)`; the drafter's direct sums give `0.53465`,
  `0.53806`, `0.53915` times `p_1`). Bar: the walk's offset equals that expression within `p_1^2/10` at each
  rung, and `|v|` is conserved to `1e-12` relative. At the pivot `p_1 = 7.5e-28` (`a = 1`), so the walk's
  departure from GR there is below `1e-27` radians. *Plants:* the matter-era momentum `p_n ~ n^(-2/3)` must
  miss the phase bar at every rung; a friction factor `(1 - p_n)` per frame must fail the `|v|` bar.
- **G-T2, normalisation.** The closed-form de Sitter vacuum power `2 H^2/(pi^2 M_red^2)` returns
  `T_max = 4.7818e15` GeV at `r = 0.036`, `g* = 228.75` (and `4.6431e15` at `0.032`). *Plant:* `M_Pl` in place
  of `M_red` must move `T_max` by `(8 pi)^(1/2) = 5.013`.
- **G-T3, the thermal state.** The sum over modes of `k n_k` for two helicities reproduces
  `rho_g = (pi^2/15) T_g^4` to `1e-6`, and `Delta N_eff = 0.01938`. *Plant:* Fermi-Dirac occupation must give
  `7/8` of it.
- **G-A, A2's cell.** On lane W, the walk at `z_s = Z0` reproduces the record's `A_th` bit for bit at
  `a = 1` (`+1.1526611e-3`) and `a = 3.53` (`+2.7844839e-3`). *Plants:* `N_i = 0` must not (it gives the
  record's `A_late`); a rung ladder labelled `32, 64, 128` but built at `32, 64, 256` must fail the Richardson
  order range `[0.98, 1.05]`.

## Branches

### B (per width `a = 1`, `3.53`; exactly one, the first that applies)

| branch | condition | what it says |
|---|---|---|
| **B-NOT-READ** | any of G-H1, G-H2, G-T1 to G-T3 red or a plant unconvicted. Named | nothing is read |
| **B-OVERFULL** | G-H2's per-cell-area ratio at this width exceeds `1` (capacity exceeded per cell area) | H0's first frame holds more entropy inside its Hubble radius than the record's own rule (`A` over four cell areas) allows: H0 as built is not the record's history at this width. Q and the A3 numbers are printed and decide nothing; the history's first frames are owed (a first frame later than `n = 1`, a cooler start, or a different counting, each by amendment) |
| **B-ACCEL** | the history as built has an accelerating interval between the first frame and the pivot's re-entry | the record holds an epoch H0 missed; FIRST-HEAT-2's (i) to (v) analysis applies to it, by amendment |
| **B-HOT-LOUD** | no accelerating interval, and the largest Q in the band exceeds `Q_bar` | the start's own gravitons would already be seen: the bound binds on the initial state |
| **B-HOT-QUIET** | no accelerating interval, and the largest Q in the band is at most `Q_bar` | the bound does not bind; the walk predicts no primordial B-modes at any reachable level; the whole scalar sector is owed by the initial state (campaign 58) |
| **B-NO-ROW** | none of the above (for example the pivot found off the lattice at some frame). Named | an amendment decides it |

B-HOT-QUIET and B-HOT-LOUD split FIRST-HEAT-2's B-HOT by the number it did not have. B-BLOCKED does not
appear: the history and the sector are stated. B-OVERFULL sits before B-ACCEL so that exactly one row fires for
every result: a width whose first frame overfills the record's capacity takes B-OVERFULL whatever Q is.

### A (per width; exactly one, the first that applies)

| branch | condition |
|---|---|
| **A-NOT-READ** | G-A red or a plant unconvicted, or A2 fails the Richardson rule at either start |
| **A-DIFFERS** | A2's bar fails; reported with its number and sign |
| **A-OVERFULL** | A2 holds and B is B-OVERFULL: the start's walk number is printed; the first frame as built overfills the record's capacity at this width, so the start is owed with the history |
| **A-ACCEL** | A2 holds and B is B-ACCEL, B-NOT-READ or B-NO-ROW |
| **A-LOUD** | A2 holds and B is B-HOT-LOUD |
| **A-HOT-OWED** | A2 holds and B is B-HOT-QUIET: the start is the first frame; the CMB scalars (`A_s`, `n_s`, phase coherence, adiabaticity, isotropy) are owed by the initial state, campaign 58 (FIRST-HEAT-2's A-HOT-OWED text). Its gravitational waves are below the bound by seventy orders |

FIRST-HEAT-2's recorded B-BLOCKED / A-BLOCKED stand on its record. FIRST-HEAT-2's wording "the thermal start is
the walk's own first frame" is its A-STANDS, reserved for B-ESCAPE, and is not used here.

## Predictions, blind, with the expected outcome

- **B: B-HOT-QUIET at `a = 1`; B-OVERFULL at `a = 3.53`.** At `a = 1` the per-cell-area ratio is `0.752`;
  at `a = 3.53` it is `4.99` **[arithmetic]**, so the rule fires there before Q is read. At both widths
  `Q(k*)/Q_bar = 1.33e-71`; equivalent `r = 4.8e-73`. Any state with pivot occupation below `1.4e97` gives the
  same Q branch; S-TH has `1.9e26`. **B-HOT-QUIET is true by construction of H0 and S-TH; it is not a hit.** H0
  is built with no accelerating interval, so B-ACCEL cannot fire, and Q follows from S-TH in closed form. The
  run checks the walk's discreteness only.
- **G-T1 green.** The walk's tensor mode is GR's in the radiation era because `a'' = 0` there.
- **A2 holds; A: A-HOT-OWED at `a = 1`, A-OVERFULL at `a = 3.53`.** Reason for A2: at the thermal start the heavy states sit at equilibrium
  and the record's washout there is `K z^2/4 = 7e-5`, so moving the start from `z = 0.0100` to `0.0109`
  (`0.0070` at `a = 3.53`) changes nothing the Richardson errors resolve. If it does, A-DIFFERS fires and its
  number is the read.
- **The sky.** The walk's primordial tensor spectrum at re-entry rises as `k^3` and is a thermal graviton
  background at `0.70 K`: `Delta N_eff = 0.0194` from gravitons, and no B-mode signal LiteBIRD or CMB-S4 can
  reach. A detection of primordial B-modes at any level those instruments reach counts against H0 with S-TH
  (`STEELMAN.md`'s test row, now with its number).

## What was already seen (disclosure)

- `FIRST_HEAT2_STAKE.md` in full, `FIRST_HEAT2_RESULTS.md`, `FIRST_HEAT2_D0_RULING.md`,
  `FIRST_HEAT2_AMEND1.md`; from `first_heat2/RUN.txt` the G-D2, G-E1, G-E2, G-E4 lines only (found by search).
- `FIRST_HEAT1_RESULTS.md`, `FIRST_HEAT1_AMEND1_RESULTS.md`, `CELL_WIDTH1_RESULTS.md`, `OBJECT.md`,
  `CLAUDE.md`, `STEELMAN.md` (first-heat and test sections), `CAMPAIGNS.md` (cosmology section; entries 119 to
  122 do not exist on `origin/main` as of this draft), `PRIOR_ART.md` lines 103 to 116, the S1X part M header.
- **[arithmetic], drafter's awk:** every number marked above, including `Q`, `Q_0`, `Q_bar`, `n_crit`, `T_re`,
  `H_re`, the band, `S/S_max`, `rho/M_red^4`, `p_1`, the three direct phase sums, `T_max` and its plant.
- **FIRST-HEAT-2's arm A2 was read on 2026-12-07, seen before this freeze.** The walk started at its own first
  frame gives the record's excess to `1.4e-5` and `3.8e-5` against bars near `1e-3`; A1: `T = 1.723e18` and
  `9.17e17` GeV; A3: `Delta N_eff = 0.0194`, gravitons today at `0.70 K`. This stake's A2 prediction is
  therefore made with that read in hand.
- No walk value of this stake's A2 has been computed.

## Prior art (credited; depth stated; each opened before freeze)

- **The tensor mode is free in a radiation era.** CONVERGENT FINDING: Grishchuk, "Amplification of
  gravitational waves in an isotropic universe", Sov. Phys. JETP 40, 409 (1975): no amplification where
  `a'' = 0`. Ford and Parker, Phys. Rev. D 16, 1601 (1977): each helicity a minimally coupled massless scalar.
  From memory; not opened.
- **Tensor power from inflation**, the comparison case: Starobinsky, JETP Lett. 30, 682 (1979). From memory.
- **The thermal graviton background**: Kolb and Turner, *The Early Universe* (1990), the decoupled-species
  temperature `(g*s,0/g*s)^(1/3) T_0`. CONVERGENT on A3. From memory.
- **The capacity check**: Fischler and Susskind, hep-th/9806039; Bousso, hep-th/9905177 (already on
  `PRIOR_ART.md` line 104). CONVERGENT on G-H2's form. Fischler-Susskind from memory.
- **Jacobson's route to the Einstein equation**: gr-qc/9504004; Cai and Kim, hep-th/0501055 (`PRIOR_ART.md`
  line 103). T-W uses its linear tensor part.
- **The cost of a hot start with no horizon-exit epoch**: Spergel and Zaldarriaga, astro-ph/9705182; Hu,
  Spergel and White, astro-ph/9605193; Peiris et al., astro-ph/0302225 (as in FIRST-HEAT-2, abstracts).
- **Thermal origins of a blue tensor spectrum**: Brandenberger, Nayeri, Patil and Vafa, hep-th/0604126 (a
  thermal, Hagedorn-phase origin with a blue tilt). From memory; to be opened and checked for whether it is
  convergent with Q's `k^3` before freeze.
- **Thermal tensor states and the `1 + 2n` factor.** CONVERGENT FINDING: Gasperini, Giovannini and Veneziano,
  Phys. Rev. D 48, R439 (1993). Cited from memory, to be read.
- **A blue tensor spectrum from thermal gravitons.** CONVERGENT FINDING: Bhattacharya, Mohanty and Nautiyal,
  Phys. Rev. Lett. 97, 251301 (2006). Cited from memory, to be read.

## What this stake does not claim

- That H0's first frames obey GR's Friedmann equation; it applies it there, at `rho/M_red^4 = 6 pi/a^2`.
- That S-TH is derived. It is the record's start written for gravitons; the branch holds for any state below
  `n_crit`.
- Anything about the scalar sector. B-HOT-QUIET moves all of it to the initial state: `A_s`, `n_s = 0.9649`
  (eight sigma red), adiabatic, Gaussian, coherent on scales never inside the horizon before decoupling.
  Campaign 58 owes it; this stake does not touch it.
- That P-TW is derived. It is a premise; its test is owed.
- That T-W describes gravitons outside a radiation era, or nonlinear gravity.
- Any change to FIRST-HEAT-2's D, C or E reads.

## Order of work (tasks, not durations)

1. Review once by a fresh agent, numerical checks off the staked point (for example `g*s = 106.75`, `a = 2`);
   fixes in one pass; freeze; commit alone.
2. Open `T_0` and `g*s,0` at their primary sources; open each prior-art item; amend if any number moves.
3. Amendment binding TENSOR to S1X lane M; amendment binding lane W; each committed alone before its build.
4. Gates G-H1, G-H2, G-T1 to G-T3, then G-A, each with its plants.
5. Reads: Q over the band; A2 at both widths; the branch tables.
6. Results file; `STEELMAN.md` question 4 and the test row updated from the read.

## What the review changed

One adversarial review, verdict "freeze after these fixes". The pre-review text is kept beside this file as
`first_heat3_prefreeze/STAKE_DRAFT_as_reviewed.md`. Every number below was recomputed by the editor in `awk`.

1. **`h`.** `sqrt(8 pi^3 g*/90)` at `g* = 228.75` is `25.109`, not `25.1067`. Rewritten as
   `h = 1.66 sqrt(g*) = 25.1067` (`frame.rs` `HUBBLE_COEFF`, confirmed at
   `engine/crates/holon-closure/src/frame.rs` line 57), with the exact value beside. Reproduced.
2. **The capacity counting.** The draft's `0.7519/sqrt(a)` counts a quarter nat per Planck area. `OBJECT.md`
   item 7 (not item 6, as the draft said) counts `A` over four cell areas, which gives `0.7519 a^(3/2)`:
   `4.987` at `a = 3.53`, `5.373` at `a = 3.71`, `2.127` at `a = 2`; the bath fits only for `a < 1.209`.
   Reproduced. Both countings are now stated; G-H2 prints both; new branch **B-OVERFULL** (and the matching
   **A-OVERFULL**) placed before B-ACCEL so exactly one row fires for every result. The predictions change:
   B-OVERFULL and A-OVERFULL at `a = 3.53`; B-HOT-QUIET and A-HOT-OWED at `a = 1` only. Stated as the finding
   it is: H0 at the measured widths overfills the record's own capacity at its first frame.
3. **T-W is a premise.** Added **Premise P-TW**; the "Jacobson's route implies it" sentence now says only what
   the route gives (a classical equation). Step convention stated (`p_n` on the step from `n` to `n + 1`).
   G-T1 described as a Riemann sum against an integral, nothing more.
4. **B-HOT-QUIET by construction.** Added: true by construction of H0 and S-TH, not a hit; B-ACCEL cannot fire;
   the run checks the walk's discreteness only.
5. **A's wording.** A-HOT-OWED now carries FIRST-HEAT-2's A-HOT-OWED text; "the thermal start is the walk's own
   first frame" (FIRST-HEAT-2's A-STANDS, reserved for B-ESCAPE) removed; FIRST-HEAT-2's recorded B-BLOCKED /
   A-BLOCKED stand on its record. FIRST-HEAT-2's A2 read of 2026-12-07 added to the disclosure with its
   numbers (taken from the reviewer's statement; the editor did not open that read).
6. **Notes.** "No superhorizon epoch" replaced by "no horizon-exit epoch". The scale-invariant likelihood on a
   `k^3` spectrum named a heuristic, harmless only through the seventy-order margin. Lane W named a fifth lane
   of S1X, not an amendment inside its four. Prior art added as convergent findings, cited from memory, to be
   read: Gasperini, Giovannini and Veneziano, PRD 48 R439 (1993); Bhattacharya, Mohanty and Nautiyal, PRL 97
   251301 (2006).
7. **Header** set at the freeze.

**Owed after the freeze, by the order of work:** `T_0` and `g*s,0` opened at their primary sources and each prior-art
item opened (step 2; an amendment if any number moves); P-TW's test. H0 is frozen as built: at `a = 3.53` its branch
is B-OVERFULL by arithmetic, and a history that fits the record's capacity at that width is a new stake, not an
amendment to this one.
