# BANDPRICE-DIAL-1 code notes (written, not compiled, not run)

Stake: `BANDPRICE_DIAL1_STAKE.md` (frozen). Nothing was compiled or run; expect compile errors. Paths below are under `engine/crates/holon-unify/`.

## Files

| file | what |
|---|---|
| `src/lorentz3.rs` | `loop_impl_w` body moved to `loop_core` over a `WalkOps` (weights `wts`, bit-for-bit at `[1;4]` over `PlainOps`); `band_l_m`, `photon_w_from_matrix` factored from `band_l`, `photon_w_band` (same arithmetic); `step`, `prod_with`, `contact_w` made `pub(crate)`; appended `drive_axis`, `shifted_list`, `speed_axis`, `contact_band`, `contact_wts`, `sigma_total_band_pol`, `sigma_total_band_two` (section 8 signatures; `sigma_total_band_pol` returns `sigma_total_band` itself at `w = [1;4]`) |
| `src/bandprice_dial.rs` | driven lists (arm H, `arm_e`, P3, P7), closed forms (`pred_m_driven`, `lambda_driven`, `fold_driven`, `vol_driven`, `sh_coeff`, `map_weights/map_args/map_rhs`, `local_constant` and `LocVariant` for P11b/P12/P13, `local_constant_plus`), arm W (`Win`, `WinOps`, `WinModel`, `ward_residual_win`), unit tests at eps 0.013, -0.017 |
| `src/route_r.rs` | the evaluator moved out of the example, arithmetic kept; `Model` (Plain, Two, Pol, Win), `Ctx` (rmin, r_in, tag_r, nthreads, peak, fac, region), `directions`, `shell`, `shell_pieces`, `band_integral`, `shape_delta`, `ball`, `region_volume`, `gate0_geometry`, `selfcheck_rows_at` |
| `src/lib.rs` | `pub mod bandprice_dial; pub mod route_r;` |
| `examples/lorentz3c_formula.rs` | now calls `route_r` (16 threads, `RMIN = 1e-6`, tag radius `8e-6`, as before); keeps the dead patch rule |
| `examples/bandprice_dial1.rs` | `gates`, `run`, `shell`, `pol`, `ppol`, `shape`, `ball`, `calib`, `armw`, `plant`, `table`, `test` |

Bitwise-undriven argument: `drive_axis(.., 0.0)` multiplies alpha by `1.0`; `loop_core` at `wts = [1;4]` takes the same operations in the same order (the weight multiply is skipped when the weight is exactly 1); `ctx.speed` is `speed_axis` = exactly `3.0` (dyadic sums), so `/ctx.speed[j]` equals `/3.0`; `steps` multiplies `fac` by `ctx.fac = 1.0`. The only change to printed text of the old example is the dropped-core line (prints `ctx.tag_r` with `{:e}`, which is `8e-6`) and the `test` label of the third integrand.

## Gate, stake, plant to function

| item | function (file) |
|---|---|
| G0 (levels 2, 3 against banked; selfcheck lines 2 to 11 of `routeR_L3.txt`, path from env `ROUTER_L3`, default `conformance/unify/route_r/routeR_L3.txt`; OWED if the file is absent) | `gate_g0` (example) |
| G-MAP, plants P1, P3, P5 | `gate_map`, `map_stats`, `map_rhs` (lib), `cmd_plant` |
| G-POL (sum to 1e-12; shell monopoles of the four pieces at r = 1e-4) | `gate_pol`, `shell_pieces`, `sigma_total_band_pol` |
| G-FLOOR | `gate_floor` |
| G-VOL, P3, P4 (`Ctx::region`) | `gate_vol`, `region_volume`, `fold_radius`, `gate0_geometry` |
| G-SPEED, P2 | `gate_speed` (divisor against `3(1+eps delta)` and against the vertex's own `sum alpha`), `Ctx::speed` |
| G-DERIV, P9 (`Ctx::fac`) | `gate_deriv`, `deriv_stats`, `selfcheck_rows_at` |
| G-CYC, P8 | `gate_cyc`, arms `CYC` and `CYCBAD` of `mk`, `shifted_list` |
| G-EVEN, S7 | `table` (needs saved runs at 0, +-0.01, +-0.02) |
| G-LOC, P11 to P13 | `gate_loc`, `calibrate`, `gloc_readings`, `ball`, `local_constant_plus` |
| G-PRP, P10 | `gate_prp`, `ppol_run`, `cmd_ppol` |
| S1 (m_a, undriven floor) | `shell` via `cmd_shell`; judged in `table` |
| S2 (ladder per decade) | `cmd_run` with `rho` list; judged in `table` |
| S3 | `shape_delta`, `cmd_shape` |
| S4 (route P against route D) | `cmd_ppol` + `table` |
| S5, S6, S7, Q^_a, C (restored) | `table` |
| B1 to B5 | the last block of `table` |
| P7 (control) | `cmd_plant` "P7" |
| GW-MAP, GW-WARD, GW-WARD2 | `gates_w`; `WinModel::sigma`, `ward_residual_win`, `WinModel::contact` |
| GW-FLOOR, L, A, U, E, PW1 to PW4 | `armw`, `cmd_plant`, `win_model` |

## Readings taken where the text is open (each is a place to check)

1. **Sign of the S2 step.** `X(rho) = -[PV_rho/(2 pi)^3 + c0]` with `PV_rho` over `|l| > rho` and `X(rho) = Q + lambda ln(1/rho)` make `X(1e-5) - X(1e-6) = -lambda ln 10`; the stake writes `[X(1e-5) - X(1e-6)] - [same at 0] equals lambda ln 10`. Code and `table` use the step `X(smaller rho) - X(larger rho)`, which equals `+lambda ln 10`. If the stake means the literal order, the sign flips in `cmd_plant` (P6), `armw` (`step_e`) and `table` (S2).
2. **`J` in `I_loc^+ = I_loc + J s c_j`** is not defined; taken as `1/(1+eps)` (the prefactor of `I_loc`). Used in `local_constant_plus` and in the bar `0.1 e_R (2 pi)^3 + J s u_c` (with the largest `|s|/(1+eps)` over the readings).
3. **G-LOC reading count.** "all sixteen readings": 4 strengths x (driven readout at 3 `mu` + one undriven readout) = 16 only if the undriven readout is read at one `mu`; taken as the middle `mu = 2.5e-6`. Rule for the readings `20 x 40 x 8` (`ball` with `nth = 20, ngr = 8`); radial panels of width 1 in `ln |Dl|` from `1e-3 mu` to `R`.
4. **`calib`**: the closed form of the readout-axis piece is taken as `+(1/2)(I_A - I_B)` (`readout_axis_piece`, at `P = 0.8`); `c_j` = (20x40x8 value) minus it, `u_c` = difference of the 14x28x8 and 20x40x8 values; one `c_j` (at `mu = 2.5e-6`) is used for all readings.
5. **`nu_0`** (the S1 and A floors `max(5 nu_0, 5e-8)`) is not defined in the stake text; taken as the largest `|m_j|` of the undriven list on the same rule and radius (computed in `gate_pol` and `armw`; in `table` from the `eps = 0` shell record at `r = 1e-4`, zero if absent).
6. **G-VOL** at both signs for all three drive axes, `fold_radius` along `e_a` and along the two undriven axes. G-MAP: `mu = 1e-3` for `z = e^{-3 mu}`; "p on each axis" = `p = 0.05 e_j`.
7. **G-DERIV at eps = 0** is checked against the same 3x bars as at +-0.03 (the exact reproduction of the ten printed lines is `G0-selfcheck`).
8. **Windowed vertex.** The stake's `V_s = [2 sin(Delta/2)/q_a] sigma exp(-i bar sigma)` lacks the `-i` of the sub-step convention and is normalised to `q_a`; the evaluator's Ward identity carries `qhat_s = (2/alpha')sin(alpha' q/2)`, `alpha' = alpha(1+eps)`. Implemented: `T_s = P (-i [2 sin(Delta/2)/qhat] sigma exp(-i bar sigma)) S`, so `qhat T = X(k+q) - X(k)` exactly. In the flat part (both `|k_a|, |k_a + q_a| <= k_c`) the vertex is the driven list's own midpoint vertex, bit for bit; this is the reading of "equals the evaluator's vertex bit for bit in the flat part" (the pure quotient differs from the midpoint vertex by the factor `sin(x)/x`, `x = alpha' q/2`, so it cannot be bit-identical).
9. **Window arguments.** The electron's window is evaluated at `k_a` (the sub-step's own argument); the photon's at `l_a/2`. GW-MAP points are taken with `|p_a|, |l_a| <= k_c/4` (stake: `|p_a|, |p_a - l_a|, |l_a/2| <= k_c/2`), so that the contact term's arguments `p_a + l_a` are also flat.
10. **Contact term in arm W** (was OWED): built, see "Round 2, item 4" below.
11. **PW3** (window on `l` instead of `l/2`) differs from the stake's window only where `|l_a| > k_c`; GW-MAP's flat points and L at `r = 0.5 k_c` cannot see it. `cmd_plant PW3` compares loop-only against the correct windowed model at `|l_a|` in `(1.1, 1.9) k_c`. The stake's catch claim ("GW-MAP and L at r = 0.5 k_c") looks wrong; check.
12. **PW4** (`w = 1`): `Win` with `k_c = infinity`; U is computable there (everything flat) and must FAIL; L must hold.
13. **S6** "three permuted pairs": implemented as the two orbits of `(j, a) -> (j+1, a+1)` over the six undriven slopes, `{(1,0),(2,1),(0,2)}` and `{(2,0),(0,1),(1,2)}`, each with spread `<= 2 sigma_S(0.03)`; the driven-axis half compares the three `Q^` slopes at `rho = 1e-6`.
14. **S4 bar** is the stake's literal `1.6e-3` (its formula `sigma_S(0.03) + 2e-5` gives `1.49e-3` with `e_R = 4.4e-5`).
15. **`Q^_a`** is computed in `cmd_run` and `table` as `(X_a + 1/(24 pi^2) - Sh_aa eps) - I_loc(eps; rho)/(2 pi)^3` with `P = 0.8(1+eps)` (option (a); (b) printed in `run`); `X_a` is the evaluator's number, which includes the constant `1/(24 pi^2)` that the stake says is not applied on the driven axis.
16. **Slopes** are formed in `table` from pairs of records (a single run cannot give one); `run` prints `X~_j = X_j - Sh_ja eps` and `Q^_a`.
17. **G-PRP**: the four-pieces-versus-total check is gated at `e_R` in X units; the "1/3 per transverse polarisation" constants are not separately checked (they enter `Y_ja` in `ppol`/`table`).
18. **Records.** Every reading prints `REC <kind> key=value ...`; `table` reads every file in the directory. Kinds: `X`, `M`, `VOL`, `POL`, `PPOL`, `SHAPE`, `QHAT`, `CALIB`, `GATE`, `PLANT`, `W`. Save each run's stdout to a file in the directory. `table` needs `GATE` records for G0, G-MAP, G-VOL, G-SPEED, G-DERIV, G-CYC, G-FLOOR, G-PRP, G-POL and `PLANT` records for P1 to P13 before it assigns a branch (it prints "UNDECIDED" otherwise; G-LOC PASS is needed for `Q^_a` and C). `PLANT P7` is recorded caught = 1 when it shows the uniform formula.
19. `RMIN` and the core tag: `7.39 RMIN` for driven runs (the stake), `8e-6` kept for `lorentz3c_formula` so its printed line is unchanged. `R_IN` is `Ctx::r_in` (default 1.0).
20. Threads: `LORENTZ3C_THREADS`, default 4, in the new example; `lorentz3c_formula` keeps 16 (a different thread count changes only summation order, `1e-12`).

## Round 2 (level-2 gate run)

1. **G-LOC NaN.** The ball started at `r = 1e-3 mu` (`2.5e-9`); below `|l| ~ 2e-8` `s = (1/2) Re tr U(l/2)` rounds to 1, `w_B = 0`, `D(0) = 1/(4 sin(w/2))` is infinite and `Sigma` is NaN (unit test `small_l`: finite from `3e-8`, `w` accurate to 1% from `1e-7`). `f64::max` ignores NaN, so the "worst" stayed 0 and the bar (`u_c` from the same NaN ball) was NaN. Fixes: `ball` starts the shells at `r0 = max(0.05 mu, 1e-7)` and adds the regular core as `(r0^3/3)` times the angular mean of `g` on the shell `r0` (relative error `O((r0/mu)^2)`, largest at `mu = 1.25e-6`); `gloc_worst` returns NaN on any non-finite reading or on zero readings; `G-LOC` and the plants P11 to P13 are FAIL / not caught (printed INVALID) on a NaN bar or reading.
   Second cause, a sign: the ladder's `delta_j = a - b` is `-g_j` (X ~ delta, `X = -PV/(2 pi)^3`; the stake's "g = A - B_j" is loose about which `B`), so `ball` integrates `b - a` = route R's `g`. With it the undriven ball is `+1.047443` against `pi/3`-based closed form `1.047403` (diff `4.0e-5`, the stake's `6e-5`); `calib` gives `c_j = +5.18e-3` (stake `4.0e-3 +- 0.2e-3`: my core approximation and rule), `u_c = 8.1e-6`.
   Level-1 line: `G-LOC PASS  16 readings, worst |ball - I_loc^+| = 7.423e-4 (bar 1.096e-3 raw)`; P11 caught `58.6 x`, P11b `2.3 x` (the stake's marginal one), P12 `708 x`, P13 `1014 x`. The worst readings are at `mu = 1.25e-6` (diff `~ 7e-4`, scales as the core approximation); at `mu >= 2.5e-6` they are `<= 4.7e-4`.
2. **GW-WARD.** The clause is "the same points with the legacy midpoint vertex must read >= 1e-9". The old points drew `k_a` in `[k_c, 2 k_c]` and `q_a` freely, so the minimum over 120 combinations landed where `k_a` or `k_a + q_a` sits at a ramp edge, where the C-infinity bump is flat to all orders and the legacy error is exponentially small. The legacy error is `O(eps alpha w'' q^3)` (the midpoint derivative differs from the quotient by the third derivative of `theta`). Points are now interior: `k_a` in `[1.2, 1.8] k_c`, `|q_a|` in `[0.2, 0.5] k_c`, `k_a + q_a` in `[1.05, 1.95] k_c`. Result (`gates 1 w`): quotient residual `1.0e-15`, legacy smallest `8.3e-8` (>= 1e-9, so the construction is needed); the clause is true as staked.
3. **G0-selfcheck path.** `conformance/unify/lorentz3c_runs/route_r/routeR_L3.txt` (relative to the repo root); the default is now that, `ROUTER_L3` overrides.
4. **GW-WARD2: the contact term for a nonlinear theta.** Derivation. The hop kernel of a sub-step on axis `a` is `t(r)`, `X(k) = sum_r t(r) e^{i k r}` (here `X(k) = exp(-i theta(k) sigma_a)`); a gauge field couples by the Peierls phase `exp(i int_x^{x+r} A)` on each hop. For `A = a_1 e^{i q_1 x} + a_2 e^{i q_2 x}`: first order in `a_1`: `int A = e^{iq_1 x} (e^{iq_1 r} - 1)/(i q_1)`, so the one-photon vertex is `[X(k+q_1) - X(k)]/q_1`, whose Ward identity is `q_1 V = X(k+q_1) - X(k)` for ANY `theta`. Second order in `a_1 a_2` (the cross term of `-(1/2)(int A)^2`): `(e^{iq_1 r}-1)(e^{iq_2 r}-1)/(q_1 q_2)`, i.e. the second mixed divided difference `[X(k+q_1+q_2) - X(k+q_1) - X(k+q_2) + X(k)]/(q_1 q_2)`. With the evaluator's link momentum `qhat = (2/alpha') sin(alpha' q/2)` in place of `q` (the evaluator's vertex is `X'(mid)`, whose quotient normalisation is `qhat`), a linear `theta` gives `X'(mid)` at first order and `X'' = -alpha'^2 X` at `q_2 = -q_1`: the legacy values exactly. Two photons on different slots `u`, `v` give the product of two quotient vertices with the momenta of the regions between them (`k` right of the earlier slot, `k + q_first` between, `k + q_1 + q_2` left). The contact term is the equal-time pair `(l, -l)`: scalar seagull `(1/2) nb U(p)`; same-slot `(1/2) X''_s` (driven axis: `mixed2` at `(l, -l)`; other axes: `-(1/2) alpha^2 U(p)`); one-sign cross pairs of same-axis slots in a block with quotient vertices at the two slots (`p -> p + l` at the later, `p + l -> p` at the earlier), exactly the structure of `contact_w`. This is `WinModel::contact_ramp`; `WinModel::contact` still returns arm H's `contact_w` when `|p_a|, |p_a + l_a| <= k_c`.
   Gate (second-order Ward identity): `sum_{u,v} qh_u(q_1) qh_v(q_2) Gamma2_{uv}(k; q_1, q_2) = sum_u qh_u(q_1) [T_u(q_1; k + q_2) - T_u(q_1; k)]`; checked algebraically (telescoping of the product: the `v > u` terms come from expanding the right factors of `G_u(q_1; k+q_2)`, the `v < u` and `v = u` terms from `P(k+q_1+q_2) - P(k+q_1)` and `a - b = D2`). `ward2_residual_win`. The left side uses `gamma2_uv` (normalised pieces and quotient vertices), so the gate tests the normalisations of the pieces the contact term is built from, and fails with the legacy midpoint vertex (smallest `5.8e-8`). It does not test the choice of the one-sign cross pairs and the factor `1/2` of the same-slot term; those are fixed by `contact_w` at linear `theta`, and `contact_ramp` equals arm H's contact term at flat points to `1e-10` (unit test; the floor is the rounding of `theta` over `(alpha q)^2`; `mixed2` is written in the eigenbasis of `sigma_a` to avoid the four-term cancellation).
   `gates 1 w`: GW-WARD2 PASS, residual `7.0e-16` (bar `1e-12`). The stake leaves the form open only at this point; the construction above is the unique one that reproduces `contact_w` for linear `theta` and satisfies the second-order identity for any `theta`, but the choice of normalising by `qhat` (rather than `q`) is a reading, and a different reading changes the contact term in the ramp by `O(eps)` relative, which enters the legs U and E (not L, A at `r < k_c`).
   `armw` now computes U (`m_a(20 k_c)`) and E (`m_a` at `2, 5, 10, 30, 40 k_c`) with the contact term; the `table` W-branch follows the stake (W0, W-below, W-above, W-neither); `profile` prints the full profile.

## Owed

- The frozen `e_R` (`E_R` in the example is the provisional `4.4e-5`).
