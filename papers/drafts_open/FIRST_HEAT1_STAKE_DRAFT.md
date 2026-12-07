# FIRST-HEAT-1 stake (DRAFT, not frozen): the heavy states from a late start

Campaigns 74 and 80 of `CAMPAIGNS.md`; question 4 of `STEELMAN.md` ("The first heat"). Written
2026-12-06, before any instrument exists and before any number of this campaign has been computed
by the walk. To be committed alone, after one adversarial review, before any code. Arithmetic on
the two-flavour toy's walk (`engine/crates/holon-baryo`); the walk's size is not transferred to the
universe beyond what FRAME-JOIN-1 already transfers.

## The question

The frame makes the matter excess from heavy states of mass `M = T*`: `1.88e16` GeV at one Planck
length per cell, `6.43e15` GeV at the measured width `3.53` (tan beta 50, `CELL_WIDTH1_RESULTS.md`).
The hottest bath instant reheating allows is `T_max = 4.8e15` GeV (`r < 0.036`, `g* = 228.75`). The
record's walk starts at `z = M/T = 0.01` with the heavy states already at their equilibrium
abundance: a bath at `100 M`. Can the heavy states be made, and the measured excess left, when the
bath starts at `T_max` (`z0 = M/T_max`, `3.91` and `1.34` at the two widths) with **no heavy states
present**? And if a bath alone cannot do it, how many heavy states must a non-thermal source put in
at `T_max` for the excess to come out right?

## The model (unchanged) and what is new

The walk of `walk.rs` and the two-sector construction of `two_sector.rs`, both pinned
(`standard/registry/cosmos.frame.json`, `cosmos.frame_join.json`) and not edited. State per sector
`(A, B, X)`; per frame EVOLVE then READ (lepton, ER) or READ then EVOLVE (antilepton, RE), on the
fixed-duration ladder `edges_tau(n_M, z_min, Z1)`, `n_M = 32, 64, 128`, Richardson
`A = 2 f(128) - f(64)`, `A_phys = SOURCE_SHARE x A` (one decay feeds one sector). The heavy-state
equation is the model's: `x = N_N - N_eq`, `dx/dz = -D x + (1/2) z^2 K1(z)`, `D = K z K1/K2`,
`N_eq = (1/2) z^2 K2(z)` (units where `N_eq(z -> 0) = 1`), source `g = D x`, washout
`W = (K/4) z^3 K1(z)` (decays and inverse decays only).

New, all in one example (`examples/first_heat.rs`), built from public functions and the public
fields of `Source` and `Ticks`:

- **The late start.** On the record's own grid (`geomspace(Z0, Z1, NZ)`, 8000 points), `i_s` is the
  first grid point with `z >= z0` and `z_s = z[i_s]` the start actually used (at most `0.11 %` above
  `z0`, reported). Below `i_s`: `g = 0`, `w = 0`, `wc = 0` (no bath, no heavy states, no washout).
  At `i_s`: `x = N_i - N_eq(z_s)`, `N_i` the heavy abundance present when the bath appears. From
  `i_s` on: the record's exponential integrator, line for line, and `wc` the trapezoid from
  `wc[i_s] = 0`. The frames start at the bath: `edges_tau(n_M, z_s, Z1)`.
- **Three starts.** Bath only: `N_i = 0`. Thermal at the late start (reference): `N_i = N_eq(z_s)`.
  Injected: `N_i > 0`, a stated non-thermal source (arm N).
- **The absolute net.** With heavy states starting at zero, the decays summed with the washout off
  are zero (`Int g dz = N_N(z_s) - N_N(Z1) = 0`), so the record's "per decay" normalisation divides
  by zero. The run uses the absolute net `(Tr n_L - Tr n_Lbar)` in units of `N_eq(0)`, which is the
  unit the conversion `d` multiplies (`d = 2 x 1.8207e-3 x (8/23) x 7.04`). For the record's thermal
  start the two differ by `decays = N_eq(0.01) = 0.99997` (gate G1b). Implemented by building
  `Ticks { om, sv, h, decays: 1.0 }` from `tick_data`, so `net_per_decay` is the absolute net.
- **Linearity in `N_i`.** The walk is linear in the source and the source is linear in `x0`, so
  `A(N_i) = A_0 + N_i A_1` exactly, with `A_0` the bath-only value and `A_1 = A(1) - A(0)` the
  response to one unit of injected heavy states (gate G5). One table of `A_0` and one of `A_1` serve
  every injected abundance.
- **The fixed point with the start tied to the mass.** At width `a`, with `n'` Planck times per Hubble
  time at `T = M` (`CELL_WIDTH1_STAKE.md`): `M = M_Pl/sqrt(h n')`, `kappa = c y^2 sqrt(n'/h)`,
  and now also `z0 = M/T_start`. The excess the walk leaves, over the measured one, is
  `Q(n') = a (d/eta) s A(kappa(n'), z0(n')) / n'`, `s = +1` the matter sign (the sign of the record's
  thermal `A_phys` at its root; positive in FRAME-JOIN-1). A root of FRAME-JOIN-1's equation exists
  exactly where `Q(n') = 1`, so **the mechanism leaves the measured excess if and only if
  `Q_max = max over n' of Q(n') >= 1`**. `Q_max` is one number per row: the most matter excess a
  late start can leave, at any heavy mass, as a fraction of the measured one.

`A_0` and `A_1` are tabulated on `z0` = `0.25` to `10` in steps of `0.25` (40 columns) times 61
log-spaced `kappa` from `1e-3` to `10`, and interpolated by `interp_cubic` in `ln kappa` and linearly
in `z0`. Outside the table: `z0 < 0.25` uses the `0.25` column (only `n' > 4.1e6` reach it, where
`Q < 1e-2` in every record row); `z0 > 10` gives `A = 0` for the bath (the efficiency there is below
`1e-4` of thermal, `FIRST_HEAT1_NOTES.md`). Every reported root and every reported `Q_max` is re-run
directly at its own `z_s` and `kappa`; a direct value more than `1 %` from the interpolated one
marks the row NOT READ (FRAME-JOIN-1's rule).

## Inputs, each with its source (nothing scanned that is not listed)

| input | value | source |
|---|---|---|
| `T_max` | `4.8e15` GeV; arithmetic here gives `4.78e15` (`V^{1/4} = (3 pi^2 A_s r/2)^{1/4} M_P,red`, `ln(1e10 A_s) = 3.044`, `r = 0.036`, `rho = (pi^2/30) g* T^4`) | `r < 0.036` at 95 %, BICEP/Keck, arXiv:2110.00483 (`CAMPAIGNS.md` 55); `A_s` from Planck 2018 from memory, not in `SOURCES1.md` |
| `T_start` | `T_max` (the hottest allowed start, the most favourable); a cooler start, `T_max/2`, is reported, not staked | |
| `g*`, `h` | `228.75`, `25.1067` | FRAME-JOIN-1 R1 |
| `K` | `2.864` (primary, `m~ = m1`); `11.43` (`m2`); `55.25` (the blind crossing of `TWO_SECTOR_WALK.md`); `64.2` (`m3`, never run on this ladder) | FRAME-JOIN-1 R2, `TWO_SECTOR_WALK.md` |
| `p` | `0.5` | FRAME-JOIN-1 |
| `c`, `y_tau` | `4.83e-3`; `0.535` (tan beta 50), `0.421` (45), `0.732` (55) | FRAME-JOIN-1 R3 |
| `d` | `8.92e-3` (`8/23` from memory in that stake; the MSSM `(24 + 4 n_H)/(66 + 13 n_H)` at `n_H = 2` is `8/23`, Giudice et al. hep-ph/0310123 Eq. 37, read here) | FRAME-JOIN-1 R1 |
| `eta_obs` | `6.1e-10`; band `6.086e-10` to `6.168e-10` from Planck 2018 `Omega_b h^2 = 0.02237 +- 0.00015` (`SOURCES1.md`) at `eta = 273.9e-10 Omega_b h^2` (the conversion from memory) | FRAME-JOIN-1; `SOURCES1.md` |
| `a` | `1`, `3.53` (verdict rows); `3.25`, `3.71` reported | `CELL_WIDTH1_STAKE.md` |
| `M_Pl`, joining constant | `1.220890e19` GeV, `3.336e65` | FRAME-JOIN-1 |

**The band (fixed now).** The corners over which "inside the input band" is read, at each width and
`K`: `y_tau` in `{0.421, 0.535, 0.732}`, `d` in `{8.92e-3/1.15, 8.92e-3, 8.92e-3 x 1.15}` (the
stated 15 %), `c` in `{c, 2c}` (the record's secondary row; the stake there expected the
supersymmetric coefficient 1 to 3 times `c`). 18 corners. `Q_max` is linear in `d`; `y_tau` and `c`
enter only through `kappa(n')`, so each corner is a read of the same two tables.

**Where `Q = 1` sits.** The measured excess is reached when `Q_max x 6.1e-10 >= 6.086e-10`, that is
`Q_max >= 0.9977` (the lower 1-sigma edge of `eta` from `Omega_b h^2`). This is the cell edge of
every branch below.

## What the literature leads us to expect (computed before any walk number; working in the notes)

**Credited known physics.** In the decays-and-inverse-decays picture the model uses (Buchmuller, Di
Bari and Plumacher, hep-ph/0401240, Eqs. 1, 2, 8, 33, 59, 62, 63, read in full for Sections 1 to 2.3.3
and 3.4): (i) with zero initial abundance inverse decays first make heavy states and a NEGATIVE
asymmetry, which later decays cancel exactly when there is no washout; washout breaks the
cancellation (their Eq. 41 ff.; Giudice et al. hep-ph/0310123 Section 4.1, "exactly cancelled");
(ii) in strong washout the final asymmetry is made in a window of about `z_B +- 2` and does not
depend on the initial abundance; (iii) a start below `M` costs little while `z0 < z_i^max
= z_B - 2 e^{-3/K}` (their Eq. 127; "T_i can be about one order of magnitude smaller than M1" at
strong washout); beyond it the efficiency falls fast, Boltzmann-like. In weak washout `z_i^max ~ 1`.
Non-thermal production (Lazarides and Shafi 1991, abstract only; Asaka, Hamaguchi, Kawasaki and
Yanagida, hep-ph/9906366, read in full: `n_L/s = (3/2) eps B_r T_R/m_phi`, needing `m_phi > 2 M`;
Giudice, Peloso, Riotto and Tkachev, hep-ph/9905242, read in part: preheating makes fermions up to
`1e17` to `1e18` GeV with `rho_X/rho ~ g^2/(3 pi^2)`; Hahn-Woernle and Plumacher, arXiv:0801.3972,
read in part: inflaton decaying only into N1, efficiency "almost independent of K" for
`T_RH < M1`) replaces the thermal production entirely; the asymmetry is then set by the injected
number and the washout after injection.

**The numbers this leads to, in the model's own equations, unread (`kappa = 0`), one sector**
(`expect.log`, `z90.log`, `proxy.log`, `proxy_nt.log`; Python quadrature of the literature's
equations in the scratch folder, grid-converged to `5e-5`; not the walk, not two sectors):

| K | `z_B` (Eq. 59 / Eq. 62) | `z_i^max` (Eq. 127 with 59 / 62) | zero start at `z0`, as a fraction of the record's thermal start |
|---|---|---|---|
| 2.864 | 3.96 / 2.86 | 3.06 / 2.15 | `0.721` at `z0 = 0.01`; `0.653` at 1.339; `0.453` at 2.5; `0.181` at 3.91; `0.020` at 5.94 |
| 11.43 | 6.34 / 5.46 | 4.80 / 3.92 | `0.9997` at 1.339; `0.904` at 3.91; falls to 0.9 at `z0 = 3.93` |
| 55.25 | 8.59 / 7.95 | 6.70 / 6.05 | `1.0000` up to 4.5; `0.983` at 5.94; falls to 0.99 at 5.79 and to 0.9 at 6.57 |

So: at the strong washouts (`K = 55.25`, `64.2`) a start at `T_max` costs nothing while
`M < 5.8 T_max = 2.8e16` GeV; at `K = 11.43` it costs 10 % at the record's `z0 = 3.91`; at the
record's own primary washout, `K = 2.864`, where the excess is fixed near `z_B ~ 4`, it costs a factor
`5.5` at one Planck length and `1.5` at the measured width.

**The expected fixed point (a proxy, stated as such).** Taking the walk's late-start net to scale
like the unread efficiency (`A_late = R(z0) A_th`) and the record's local law `A_th ~ kappa^0.85`
(FRAME-JOIN-1 band), the late start moves the best heavy mass to `M ~ 2.5 T_max = 1.2e16` GeV in
every row (it maximises `R(z) z^1.15`), and gives at `K = 2.864`:

| row | thermal root `z0` | `R(z0)` | proxy `Q_max` | proxy `Q_max` at the most favourable corner (`d x 1.15`, `2c`, `y = 0.732`) |
|---|---|---|---|---|
| `a = 1`, tan beta 50 | 3.910 | 0.182 | `0.27` | `0.96` |
| `a = 3.53`, tan beta 50 | 1.339 | 0.653 | `0.93` | `3.3` |

The expectation is therefore: at the record's primary washout a bath alone falls short at one
Planck length, just short or just inside at the measured width, and the a = 1 band verdict sits
within 5 % of the edge. The proxy does not decide; the walk does.

**The non-thermal requirement (proxy).** At the record's own root (heavy mass held), the injected
abundance that closes the gap is `N_req = (1 - R)/U`, `U` the unread yield per injected unit: `0.43`
at `a = 1` (`z0 = 3.91`, `U = 1.91`), `0.96` at `a = 3.53` (`z0 = 1.339`, `U = 0.36`). In energy, at
injection, `rho_N/rho_R = 4.855e-3 N_i z0` (one unit is one heavy neutrino and one sneutrino at the
relativistic equilibrium number, `Y = 135 zeta(3)/(4 pi^4 g*) = 1.8207e-3` each): `8.1e-3` and
`6.2e-3`. Preheating's `g^2/(3 pi^2)` gives that at `g ~ 0.5`.

## Staked statements

Everything below is computed by the walk, from the gates up, in one run. `R_A = A_0(late)/A_th`,
both at the same `kappa`, `A_th` the record's thermal start at `Z0 = 0.01` on `edges_tau(n_M, Z0,
Z1)`; `R_0` the same ratio of the walk's own unread yield `Tr0` (`limits(s, p).0`).

**FH1, the bath alone (arm B): does a late start leave the measured excess?** At each verdict row
(`K = 2.864` at `a = 1` and at `a = 3.53`, tan beta 50, the record's primary; then `K = 11.43`,
`55.25`, `64.2` at both widths), with `T_start = T_max`, `N_i = 0`:

| branch | condition |
|---|---|
| **B1, runs** | `Q_max >= 0.9977` at the primary inputs |
| **B2, runs only inside the band** | `Q_max < 0.9977` at the primary inputs and `>= 0.9977` at one or more of the 18 corners (the corners that reach are listed) |
| **B3, does not run from a bath alone** | `Q_max < 0.9977` at all 18 corners; the shortfall `1/Q_max` at the most favourable corner is reported |

At each row the run also reports: the `n'`, `M`, `z0`, `kappa` and horizon ratio
`r = J/(n' N_meas)` of the largest root (B1, B2) or of the maximum (B3); and `Q_max` for the
antimatter sign. A row whose largest root carries the antimatter sign does not count as reaching
the measured excess.

**FH2, does the frame's net follow the efficiency under a late start?** At the record's thermal
roots (`K = 2.864`: `a = 1`, `n' = 1.68561e4`, `kappa = 0.03582`, `z0 = 3.910`; `a = 3.53`,
`n' = 1.43741e5`, `kappa = 0.10460`, `z0 = 1.339`), heavy mass held: `|R_A/R_0 - 1| <= 0.015`
(HOLDS) or `> 0.015` (DEPARTS, with the sign of the departure). The tolerance is the instrument's,
not the inputs': both ratios are read at the same `z_s` and `kappa`, so `T_max`, `y_tau`, `c` and
`d` move them together; what is left is the Richardson error of `A` (gate G6, at most `1 %` each)
taken twice in quadrature, `1.4 %`, rounded up to the table edge `1.5 %`. Expected values from the
proxy: `R_0 = 0.182` and `0.653` (`R_0` is the walk's own and will differ from the Python number
by the 8000-point grid's error, `2.2e-3` relative). A DEPARTS reading means the order defect's
weighting `-Int rho z^-2` (`CONST_TAU_WALK.md` S3b) shifts the late-start ratio off the
efficiency's; it is a finding about the mechanism, reported with its number.

**FH3, the strong washout forgets its start (the meaning of "fixed near one-eighth of the heavy
mass").** At `K = 55.25` and `64.2`, at the record-anchored `kappa` of each row's thermal root on
this ladder (solved in the same run), for every table column `z0 <= 5.5`:
`|R_A - 1| <= 0.015` (HOLDS) or not (FAILS, the first column that fails is reported). `5.5` sits
below the literature's 99 % point `5.79` (`K = 55.25`), so the expectation is HOLDS; the bar is the
instrument's `1.5 %` as in FH2. The run also reports `z90`, the largest `z0` with `R_A >= 0.9`, at
each `K` (expected `6.57` at `55.25`, `3.93` at `11.43`, none at `2.864`, where even a start at
`0.01` gives `0.72`).

**FH4, what a non-thermal source must supply (arm N), read only where FH1 is B2 or B3.** At the
record's thermal root of each such row (heavy mass held, `z0 = M/T_max`):
`N_req = (s A_th - s A_0)/(s A_1)`, the heavy abundance (units of `N_eq(0)`, heavy neutrino plus
sneutrino) that must be present at `T_max`; and `f_req = 4.855e-3 N_req z_s`, its energy over the
radiation's at injection. Also, minimised over `n'` along the fixed-point curve, `N_min` and its `M`.
The cap is fixed by the walk's own regime: the fixed-duration ladder assumes radiation domination
(`n(z) = n_M z^2`), so a source is inside the model only while `rho_N <= rho_R`, `f <= 1`.

| branch | condition |
|---|---|
| **N1, runs with a stated source** | `s A_1 > 0` and `f_req <= 1`; the number `N_req` (and `f_req`) is the requirement on the source |
| **N2, needs a source outside the model's regime** | `s A_1 > 0` and `f_req > 1` |
| **N3, cannot be rescued by injected heavy states** | `s A_1 <= 0` (injected heavy states push the excess toward antimatter or nowhere) |

Expected: N1 with `N_req ~ 0.4` (`f ~ 8e-3`) at `a = 1`, `~1` (`f ~ 6e-3`) at `a = 3.53`. What
supplies it is named, not computed: perturbative decay of the reheating field needs `m_phi > 2 M`
(`3.75e16` GeV at `a = 1`, Asaka et al. Eq. 9), above the inflation scale `V^{1/4} = 1.41e16` GeV of
the same `r` bound; preheating (Giudice et al. 1999) has no such floor.

## Gates (all before any read; each with its plant; a red gate means nothing below is read)

- **G1, the record reproduced.** (a) The late-start builder with `i_s = 0` and the thermal start
  (`x0 = 0.0` literally) returns `g`, `w`, `wc` equal to `walk::source(K)` element for element, bit
  for bit, at all four `K`. (b) On `edges_tau(n_M, Z0, Z1)`, the example's `Ticks` built from
  `tick_data` equal `Ticks::new`'s `om`, `sv`, `h` bit for bit, and its per-decay Richardson value
  equals `TauLadder::a_phys` bit for bit at `K = 2.864`, `kappa = 0.03582`; the absolute value over
  the per-decay value equals `decays` to `1e-12` relative. (c) The fixed point at `a = 1` and `a = 2`
  returns CELL-WIDTH-1's plants: `n' = 1.68561e4`, `r = 1.9286`; `n' = 5.69518e4`, `r = 0.5708`,
  each within `1e-3`. *Plant:* the builder with the midpoint `zm = (z_i + z_{i+1})/2` in place of
  `sqrt(z_i z_{i+1})` must fail (a).
- **G2, no heavy states before the bath.** On the unaligned ladder `edges_tau(n_M, Z0, Z1)` with the
  late source, every frame that ends at or before `z_s` leaves both sectors at `(1/2, 1/2, 0)` bit for
  bit, and the aligned and unaligned `A_0` agree within their Richardson errors summed (the start's
  frame phase is a second-order effect). *Plant:* the builder that leaves `g` unzeroed below `i_s`
  (heavy states decaying before the bath exists) must fail the bitwise check.
- **G3, nothing in, nothing out.** `g = 0` everywhere: `A = 0` exactly at every `kappa`. Both
  sectors in one order (ER-ER, RE-RE, Sym-Sym) at a late start: `|net| <= 1e-12 |total|`. Swapping
  the assignments gives `A(ER,RE) + A(RE,ER) = 0` exactly. *Plant:* one frame's `sv` raised by
  `1e-9` in one sector only must give `A != 0`.
- **G4, the zero start is the zero start.** The walk's unread `Tr0` for the bath-only start at
  `z0 = 1.339, 3.910` (`K = 2.864`) and `5.94` (`K = 55.25`) agrees with an independent quadrature in
  the example (fourth-order Runge-Kutta on `N_N` and the asymmetry, `1e5` steps, step halved once to
  show its own error) within `3e-3` relative (the 8000-point grid's recorded `2.2e-3` at `K = 46`,
  rounded up to the bar `ORDER_K261_STAKE.md` used). And at `K = 55.25` the zero start at `Z0`
  gives the thermal `Tr0` within `3e-3` (strong washout forgets the start; literature value `1.0000`).
  *Plant:* `x0 = +N_eq(z_s)` (twice the equilibrium in place of none) must miss the quadrature by more
  than `3e-3`.
- **G5, linear in what is injected.** `|A(2) - 2 A(1) + A(0)| <= 1e-12 |A(1)|` at the FH4 points.
  *Plant:* `sv` scaled by `(1 + 1e-6 N_i)` must fail.
- **G6, convergence.** At every cell that enters a staked number: order of `|net|` in `1/n_M` within
  `[0.98, 1.05]` (the record's `1.003` to `1.024`) and `|R(128) - R(64)|/|A| <= 0.01`. A cell that
  fails is NOT READ and named; a staked number resting on it is not read. *Plant:* a ladder labelled
  `32, 64, 128` but built at `32, 64, 256` must fail the Richardson bound.
- **G7, interpolation.** The `1 %` direct re-run rule above. *Plant:* the `z0` axis shifted by one
  column must fail it at the `K = 2.864`, `a = 1` maximum.

## What was already seen (disclosure)

- `CELL_WIDTH1_RESULTS.md` (every row), `FRAME_JOIN1_RESULTS.md` (the primary `n* = 1.686e4`,
  `kappa = 0.0358`; the walk's maximum `|A_phys| = 5.49e-3` at `kappa* = 0.555`, K = 2.864),
  `JOIN_INPUTS1_RESULTS.md`.
- `TWO_SECTOR_WALK.md`: tables 0 to 6, including the blind K = 50 to 60 rows and the crossing
  `K = 55.25` on the banked (`edges_geo`) ladder in the full-source normalisation, with `kappa`
  maximised; `CONST_TAU_WALK.md`: the tau-ladder `A_max` at K = 10 (`3.53e-3`) and 46 (`1.62e-3`),
  the S3b formula `-Int rho z^-2`, and caveat (ii), "the frame count at the washout freeze-out (z
  about 8)"; `FRAME_COEFF.md` (heads), `FRAMES_256_RESULTS.md`, `ORDER_K261_STAKE.md`
  (`zf = 9.03` at K = 46), `unify/ORDER_LIMIT1_RESULTS.md` (`zf = z_B + gamma`),
  `BARYO_REPRO0_RESULTS.md` (heads).
- The Python expectation numbers above (`expect.log`, `proxy.log`, `proxy_nt.log`, `z90.log`): the
  literature's equations at the staked `K` and `z0`, unread and single-sector. They are the
  expectation the run is tested against, not the walk.
- Nothing of the walk at a late start, at `K = 64.2`, or at `K = 55.25` on the tau ladder has been
  computed by anyone.

## Where "fixed near one-eighth of the heavy mass" comes from

Traced to `archive/2026-12-02/OBJECT.md` line 898 ("The excess is fixed late, near one-eighth of the
heavy mass, which is below that limit") and to `CONST_TAU_WALK.md` caveat (ii) ("the washout
freeze-out (z about 8)"); the record's measured freeze-out is `zf = 9.03` at `K = 46`
(`ORDER_K261_STAKE.md`), and the literature's `z_B = 8.6` at `K = 55.25`. It is a statement about the
strong washout (`K` about 46 to 55), where the excess is fixed at `T ~ M/8` and FH3 tests that the
start then does not matter. It does not describe the row that sets `T* = 1.88e16` GeV: that row has
`K = 2.864`, `z_B` about `4`, and the excess is fixed near `M/4`, about `4.7e15` GeV, at the bound
itself. And "fixed below the limit" is not the condition: the start must be below
`z_i^max = z_B - 2 e^{-3/K}`, two units of `z` earlier than `z_B` (BDP Eq. 127).

## Outside this campaign, named

- `Delta L = 1` scatterings are not in the model (BDP: negligible for `K >> 1`; at `K ~ 3` they raise
  production from zero abundance; Giudice et al.: thermal masses and top scatterings move `eta` by up
  to a factor 2 near `m~ ~ 1e-3` eV).
- `Delta L = 2` washout is not in the model. In the standard treatment it multiplies the efficiency by
  `exp(-(omega/z_B)(M/1e10 GeV)(m_bar/eV)^2)` (BDP Eq. 136, `omega = 0.186` for the Standard Model):
  with the frame's spectrum (`m_bar^2 = 2.603e-3 eV^2`) the exponent is `229` at `M = 1.88e16` GeV,
  `79` at `6.43e15` GeV. This is `PRIOR_ART.md`'s owed search ("before any statement of viability at
  1e16 GeV"); it bears on the mechanism with or without a late start and is its own campaign.
- Non-instant reheating (`T_max > T_RH`, campaign 56's question); the gravitino bound at the first
  heat (campaign 73).

## Instrument (described, not written)

`engine/crates/holon-baryo/examples/first_heat.rs`, std only, single-threaded. Calls:
`walk::{geomspace, Z0, Z1, NZ, Source, tick_data, source, limits, Order}`,
`two_sector::{Ticks, two_sector_ticks, edges_tau, TauLadder, SOURCE_SHARE, kappa_of_n, interp_cubic,
fixed_points}`, `holon_baryo::bessel_k_scaled`, the joining constant as in `cell_width.rs`. Its own
functions: the late-start builder, the absolute Richardson value, the two tables, the corner scan,
`Q_max` by a 3000-point log scan of `n'` in `[1, 1e9]` refined by golden section, the RK4 quadrature
of G4, and the plants. Arguments: `gates`, `tables K`, `read`. Cost: the tick table is `8000` grid
compares per frame, about 9 microseconds per frame (`ORDER_K261_STAKE.md`'s calibration on the 18 s
`n_M = 128` run of `CONST_TAU_WALK.md`); per `(K, z0, start)` the three rungs hold about 403,000
frames (`n_M (3600 - z0^2)/2` each), so about 4 s; two starts times 40 columns times four `K` is
320 tables, about 20 core-minutes, plus the gates' few tables (G1(b) uses `Ticks::new`, twice the
cost, at one `K`). The walks over 61
`kappa` are under 1 % of that. Memory under 100 MB (the top rung's table is 5.5 MB). One job through
`grace-sched run ... cargo run --release -p holon-baryo --example first_heat -- <arg>`, one at a time.

## Order of work

1. This stake, reviewed once by a fresh agent (its numbers off the staked points), fixed, frozen,
   committed alone.
2. The example with its gates and plants; `walk.rs` and `two_sector.rs` untouched.
3. `gates`, then `tables` per `K`, then `read`, each a scheduler job. `FIRST_HEAT1_RESULTS.md` with
   every branch that fired.
