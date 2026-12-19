# FIRST-HEAT-1 working notes (2026-12-06)

Working behind `FIRST_HEAT1_STAKE_DRAFT.md`. Read-only tree:
`scratchpad/wt-docs/` (HEAD 47d31996). Nothing in it was edited. No cargo, lake or git was run.

## 1. The code, read

`engine/crates/holon-baryo/src/walk.rs` (pinned, `standard/registry/cosmos.frame.json`):

- Grid: `geomspace(Z0 = 0.01, Z1 = 60, NZ = 8000)`, ratio per step `6000^(1/7999) = 1.00109`.
- `source(k)`: `x[0] = 0.0` hard-coded, then the exponential integrator of
  `dx/dz = -D x + (1/2) z^2 K1(z)` at the geometric midpoints (`D = k zm K1/K2`), `g = k z K1/K2 x`,
  `w = (k/4) z^3 K1 e^-z`, `wc` the cumulative trapezoid of `w`. `x = N_N - N_eq` with
  `N_eq = (1/2) z^2 K2(z)` (units `N_eq(0) = 1`; BDP use 3/4). **`x[0] = 0` is the thermal start:**
  heavy states at equilibrium abundance at `z = 0.01`. A zero start is `x[0] = -N_eq(z0)`.
- `Z0`, `Z1`, `NZ` are constants; `source` cannot start elsewhere. But `Source { z, g, w, wc }` has
  public fields, so an example can build one. `limits`, `wtotal` use `NZ` (keep the grid length),
  `tick_data` interpolates `g` and `wc` on `s.z` (any grid of length NZ works), `edges_geo` and
  `edges_clock` use `Z0`, `Z1` (not needed). Conclusion: keep the record's grid, zero `g`, `w`, `wc`
  below the start, start `x` at the first grid point at or above `z0`.
- `tick_data` scans every grid point for every tick: cost about `NZ` compares per frame.

`src/two_sector.rs` (pinned, `cosmos.frame_join.json`):

- `sector_walk` starts each sector at `(1/2, 1/2, 0)` (excess zero) whatever the source; a frame with
  `om = 0`, `sv = 0` leaves an equilibrium state unchanged exactly (the read acts on
  `0.5 s2 (A - B) + c2 X = 0`). So idle frames before the bath are exact no-ops (gate G2).
- `Ticks { om, sv, h, decays }` all public; `Ticks::new` calls `tick_data` twice (the second for
  `decays_with`, washout off).
- `net_per_decay = (Tr n_L - Tr n_Lbar)/decays`. **With a zero start `decays = Int g dz =
  N_N(z_s) - N_N(Z1) = 0`:** the per-decay normalisation is undefined. Inverse decays first put in
  `-N_eq`-weighted negative source, decays later the same positive amount. Use the absolute net
  (`decays: 1.0` in a hand-built `Ticks`).
- `TauLadder::new` hard-codes `edges_tau(n, Z0, Z1)`; `edges_tau(n_m, z_min, z_max)` itself takes
  `z_min`. The example builds its own rungs and repeats the two-line Richardson of `a_banked`.
- `kappa_of_n`, `interp_cubic`, `fixed_points` public; `fixed_points` takes any closure.

Examples read: `frame_join.rs` (the solve with `a_at` interpolation and extrapolation outside the
kappa grid), `cell_width.rs` (`n' = a (d/eta)|A|`, `T* = M_Pl/sqrt(h n')`).

What the engine can already do: everything for arm B and arm N as parametrised (initial heavy
abundance at a start point). What must be added (in the example only): the late-start source
builder, the absolute-net Richardson, the `(z0, kappa)` tables, the fixed point with `z0` tied to
`n'`, `Q_max`, the RK4 cross-check, the plants. What the model cannot do and the campaign does not
add: `Delta L = 1` scatterings, `Delta L = 2` washout, a continuous injection over a non-instant
reheating, a matter-dominated stretch (the tau ladder assumes `n(z) = n_M z^2`).

## 2. The records, read

- `CELL_WIDTH1_STAKE.md`, `_RESULTS.md` in full. Rows used: `a = 1`, tb 50: `n' = 1.68561e4`,
  `kappa = 0.03582`, `T* = 1.8767e16`; tb 55: `4.05537e4`, `0.10401`, `1.2099e16`; tb 45:
  `7.30602e3`, `0.01460`, `2.8506e16`; `a = 3.53`, tb 50: `1.43741e5`, `0.10460`, `6.4268e15`;
  tb 55: `2.40578e5`, `0.25334`, `4.9677e15`; tb 45: `7.55988e4`, `0.04698`, `8.8619e15`.
- `FRAME_JOIN1_STAKE.md`, `_RESULTS.md`, `JOIN_INPUTS1_RESULTS.md` in full. K = 2.864 is `m~ = m1`;
  the primary. `|A_phys|` max `5.49e-3` at `kappa* = 0.555`. `A_phys` at the root:
  `n* eta/d = 1.68561e4 x 6.1e-10/8.92e-3 = 1.1527e-3`.
- `TWO_SECTOR_WALK.md` in full (tables skimmed), `CONST_TAU_WALK.md` lines 1 to 113,
  `FRAMES_256_RESULTS.md` in full, `FRAME_COEFF.md` first 40 lines, `ORDER_K261_STAKE.md` in full,
  `BARYO_REPRO0_RESULTS.md` first 80 lines. `CONST_TAU_STAKE.md`, `TWO_SECTOR_K60_STAKE.md`,
  `ORDER_K261_RESULTS.md` not opened.
- `SOURCES1.md`, `SOURCES2.md` in full: no entry for `r`, `A_s`, `eta_B` or the `eta`-`Omega_b`
  conversion. `PRIOR_ART.md` lines 105 to 109 (the `M ~ 1e16` GeV entry flags the `Delta L = 2`
  search as owed).
- `STEELMAN.md` lines 30 to 60 and 370 to 410; `CAMPAIGNS.md` items 55, 57, 73, 74, 80, 86;
  `CLAUDE.md` "How a campaign runs" and "Building and running".

## 3. Literature, and how much was read

| work | read |
|---|---|
| Buchmuller, Di Bari, Plumacher, "Leptogenesis for pedestrians", hep-ph/0401240 | Text extracted from the arXiv PDF by `pdftotext`; Sections 1, 2 to 2.3.3 and 3.4 read in full; Section 4 opening (Eqs. 130 to 136) read; rest skimmed. Figures not visible. |
| Giudice, Notari, Raidal, Riotto, Strumia, hep-ph/0310123 | Read by a fetch agent from the arXiv HTML: Sections 1 to 7 and Appendix A verbatim, Appendix B in part; C, D not read. Figures captions only. |
| Asaka, Hamaguchi, Kawasaki, Yanagida, hep-ph/9906366 | In full (fetch agent, arXiv HTML). |
| Giudice, Peloso, Riotto, Tkachev, hep-ph/9905242 | In part: through Section 2.3 verbatim (Eq. 27, `(m_X)_max ~ m_phi sqrt(q)/2`; Eq. 35 `rho_X/rho ~ g^2/(3 pi^2)` as reported); Section 3 (leptogenesis formulas) only through a model summary, unverified. |
| Hahn-Woernle, Plumacher, arXiv:0801.3972 | In part: Sections 1 to 5.4 verbatim (arXiv HTML); 5.6 on, conclusions, appendix not verified. |
| Lazarides, Shafi, PLB 258 (1991) 305 | Abstract only (INSPIRE). |
| BICEP/Keck arXiv:2110.00483 | Not opened here; the `r < 0.036` is the record's (`CAMPAIGNS.md` 55). |

What they say that the stake uses:

- BDP Eq. 1, 2: `dN_N/dz = -(D + S)(N_N - N_eq)`, `dN_{B-L}/dz = -eps D (N_N - N_eq) - W N_{B-L}`;
  Eq. 10: `eta_B = (3/4)(a_sph/f) eps kappa_f = 0.96e-2 eps kappa_f` (SM). Same `D`, `W_ID` as the
  walk.
- BDP 2.3 (zero abundance): inverse decays first, `kappa^- < 0`; Eq. 63 `kappa_f = (2/(z_B K))
  (1 - e^{-z_B K/2})`; Eq. 62 interpolation for `z_B`; Eq. 59 the defining condition; "the difference
  with respect to the basic decay-plus-inverse-decay picture becomes significant only for K < 1".
- BDP 3.4: "in the more interesting strong washout regime Ti can be about one order of magnitude
  smaller than M1"; "In the weak washout regime ... zimax ~ zB ~ 1"; "In the strong washout regime
  the baryon asymmetry is predominantly produced around zB. The value of zimax is thus given by
  zimax ~ zB - 1.3 sigma_psi"; Eq. 127 `z_i^max(K) ~ z_B - 2 e^{-3/K}`; "for m~1 = matm ... zB ~ 8
  and thus zimax ~ 6". Fig. 11: "For zi >~ zB there is a significant suppression."
- BDP Eq. 130 to 136: `Delta W(z) ~ (omega/z^2)(M1/1e10 GeV)(m_bar/eV)^2`, `omega ~ 0.186`,
  `kappa_bar_f = kappa_f exp(-(omega/z_B)(M1/1e10 GeV)(m_bar/eV)^2)`.
- Giudice et al. 2004: zero-abundance cancellation "exactly cancelled"; Section 6 low `T_RH` with
  non-instant reheating gives `T_RH > ~2e9` GeV (SM) and suppression ~`(M/T_RH)^5` from entropy
  release (their model has `T_MAX > M`; different from instant reheating to `T_max < M`). MSSM sphaleron
  factor `(24 + 4 n_H)/(66 + 13 n_H)` at `n_H = 2` is `8/23` (Eq. 37). The agent's check found their
  Eq. 46 prefactor `1.48e-3` not reproducible from the stated factors (it got `1.27e-3`); not used.
- Asaka et al.: `n_L/s ~ (3/2) eps B_r T_R/m_phi`, `m_phi > 2 M1`, `M1 >~ 100 T_R`.
- Hahn-Woernle and Plumacher: inflaton decaying only into N1; for `T_RH < M1` "almost independent of
  K", no washout for `K > 1` once produced.

## 4. Numbers computed here (all in this folder, `python3 -P`, each a few seconds)

`expect.py` -> `expect.log`:

- `T_max`: `V^{1/4} = 1.4082e16` GeV at `r = 0.036` (`A_s = e^{3.044} 1e-10 = 2.099e-9`, from memory,
  `M_P,red = 2.435e18`); `T_max = 4.7812e15` (g* 228.75), `5.7847e15` (106.75); at `r = 0.032`
  (a newer bound, from memory, not opened) `4.6425e15`.
- `z0 = M/4.8e15`: a=1 tb50 `3.9098`, tb55 `2.5206`, tb45 `5.9387`; a=3.53 tb50 `1.3389`, tb55
  `1.0349`, tb45 `1.8462`; a=3.71 tb55 `1.0032`.
- `z_B` (Eq. 62 / Eq. 59), `z_i^max` (127 with 62), `kappa_f` (63): K=2.864: `2.855 / 3.961`, `2.154`,
  `0.2405`; K=11.43: `5.455 / 6.340`, `3.916`, `3.208e-2`; K=55.25: `7.945 / 8.593`, `6.051`,
  `4.556e-3`. (127 with 59: 3.06, 4.80, 6.70.)
- Numerical efficiency (walk units, exponential integrator, unread, one sector), thermal start at 0.01:
  K=2.864 `0.18543`, K=11.43 `2.6645e-2`, K=55.25 `4.0275e-3` (Eq. 63 within 30 % at K ~ 3 and 12 % at
  55, as BDP state). Zero start at `z_i` over that:

| zi | K=2.864 zero / thermal-at-zi | K=11.43 | K=55.25 |
|---|---|---|---|
| 1.339 | 0.6534 / 0.9095 | 0.9997 / 1.0000 | 1.0000 / 1.0000 |
| 2.0 | 0.5514 / 0.8225 | 0.9988 / 0.9998 | 1.0000 |
| 2.5 | 0.4532 / 0.7412 | 0.9958 / 0.9992 | 1.0000 |
| 3.0 | 0.3488 / 0.6482 | 0.9854 / 0.9971 | 1.0000 |
| 3.5 | 0.2504 / 0.5476 | 0.9555 / 0.9899 | 1.0000 |
| 3.91 | 0.1811 / 0.4640 | 0.9037 / 0.9751 | 1.0000 |
| 4.5 | 0.1049 / 0.3501 | 0.7708 / 0.9272 | 1.0000 |
| 5.94 | 0.0199 / 0.1459 | 0.3062 / 0.6357 | 0.9826 / 0.9971 |

`expect2.log`: zero start at `z = 0.01` over thermal: K=2.864 `0.7208`, K=11.43 `0.9999`, K=55.25
`1.0000`; most negative running asymmetry `-0.394`, `-0.453`, `-0.483`; identical at 5e4 and 2e5 steps.

`z90.log`: zero start falls to 0.9 / 0.99 of thermal at `z0 = 3.932 / 2.846` (K=11.43) and
`6.569 / 5.787` (K=55.25). `Delta L = 2` exponent `(0.186/z_B)(M/1e10)(m_bar^2)` with
`m_bar^2 = (2.24^2 + 8.94^2 + 50.18^2) meV^2 = 2.6030e-3 eV^2`: `229.4` (M 1.877e16, z_B 3.96),
`105.8` (z_B 8.59), `78.6` and `36.2` (M 6.427e15), `146.7` and `67.6` (M 1.2e16). `Y_eq =
1.8207e-3`; `rho_N/rho_R` per walk unit per unit `z`, with the sneutrino: `4.855e-3`.

`proxy.py` -> `proxy.log` (PROXY; assumption `A_late = R(z0) A_th(kappa)`,
`A_th ~ kappa^0.85` through the record's root, capped at `5.49e-3`): K=2.864 `R(z)` at z = 1, 2, 3,
4, 5, 6, 7, 8, 9: `0.688, 0.551, 0.349, 0.168, 0.062, 0.018, 0.0047, 0.0011, 0.0002`. Proxy `Q_max`
(optimum always at `n' ~ 4.12e4`, `M ~ 1.20e16`, `z0 ~ 2.50`): a1 tb50 `0.271`, tb55 `0.449`, tb45
`0.168`; a3.53 tb50 `0.929`, tb55 `1.250`, tb45 `0.642`. Most favourable corner by the same scaling
(`Q ~ d (c y^2)^0.85`): a=1 `0.271 x 1.15 x (2 x 1.872)^0.85 = 0.96`; a=3.53 `3.3`. Unread yield per
injected unit at `z0`, over thermal: K=2.864 `0.362` (1.339), `0.770` (2.52), `1.906` (3.91); K=11.43
`0.0003`, `0.0095`, `0.481`.

`proxy_nt.py` -> `proxy_nt.log`: with injection free and `M` free the proxy runs to the table's edge
(`z0 = 9`, `N_req ~ 0.02` to `0.12`): the minimum over `M` is not bounded inside the table, which is
why FH4 stakes `N_req` at the record's mass and reports `N_min` only as a read. At the record's root:
`N_req = (1 - 0.1817)/1.906 = 0.429` (a=1), `(1 - 0.6526)/0.362 = 0.96` (a=3.53);
`f = 4.855e-3 N z0 = 8.1e-3`, `6.2e-3`.

## 5. Unclear or inconsistent in the record

1. **Which washout.** The brief calls `K ~ 55` the programme's washout. The temperatures in question
   (`T* = 1.88e16` GeV, ratios `3.91` and `1.339`) come from FRAME-JOIN-1 and CELL-WIDTH-1 at
   `K = 2.864` (`m~ = m1`), on the tau ladder, per decay, at the self-consistent reader. `K = 55.25` is
   the blind crossing on the banked `edges_geo` ladder, full-source normalisation (twice per decay),
   with `kappa` maximised (the record's own M-OPTIMUM-AS-VALUE warning); it is not a value of the
   frame's spectrum (`m~ = 43` meV, between `m2` and `m3`; `m3` gives `K = 64.2`, never run on the tau
   ladder). The answer to the first heat differs completely between them; the stake runs both.
2. **"Fixed near one-eighth of the heavy mass."** Traced (archive OBJECT.md line 898; CONST_TAU_WALK
   caveat ii; `zf = 9.03` at K = 46). True at K about 46 to 55. Not true at the K = 2.864 row that sets
   `T*`, where `z_B ~ 4`. And "fixed below the limit" is not the literature's condition, which is a
   start below `z_B - 2 e^{-3/K}`.
3. **`eta_obs = 6.1e-10`** against Planck 2018 `Omega_b h^2 = 0.02237` gives `6.127e-10` with the
   usual `273.9` conversion (from memory): the record's value is `0.44 %` low, inside 1 sigma. No
   source row for `eta`, `A_s`, or the conversion in `SOURCES1/2.md`.
4. **`T_max`**: reproduced as `4.78e15`; it uses `V` at the pivot's horizon exit, which exceeds `V`
   at the end of inflation, so it is a generous upper bound; a newer `r` bound (`0.032`, from memory)
   gives `4.64e15`. Neither is in the sources file.
5. **`Delta L = 2` washout** (section 4 above): exponent about `229` at the record's `M`. Already
   listed as owed in `PRIOR_ART.md`; the steelman's first-heat item does not mention it, and it is at
   least as severe.
6. **Per-decay normalisation** fails for a zero start (section 1); any reuse of `TauLadder::a_phys`
   or `net_per_decay` for this campaign would divide by about zero.
7. Giudice et al.'s MSSM prefactor `1.48e-3` (their Eq. 46) did not reproduce from their stated factors
   in the fetch agent's check (`1.27e-3`); the record's `d` is built independently and is not affected,
   but the record cites `8/23` from memory: Eq. 37 of that paper gives it.
