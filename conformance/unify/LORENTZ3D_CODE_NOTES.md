# LORENTZ-3D code notes (written without being built or run)

Stake: `LORENTZ3D_STAKE.md` (frozen, not edited). Files, all in `engine/crates/holon-unify` (the stake's section 7 names this crate, not `holon-closure`):
`src/lorentz3d.rs` (L), `tests/lorentz3d.rs` (T), `examples/lorentz3d_formula.rs` (E, the route-R evaluator: `lorentz3c_formula.rs` copied with its gauge arithmetic unchanged,
plus the partner passes, `gates`, `plant`). Edits elsewhere: `src/lib.rs` (`pub mod lorentz3d;`), `src/lorentz2.rs` (appended `pole_coeffs_c`, `sigma_y_c`; nothing else touched).
Line numbers are at the time of writing.

## Gates

| gate | function (line) | test / evaluator |
|---|---|---|
| 2.0.1 shift lemma, 20 `(Z,P,l)`, bar 1e-12; plants PP0, PP0b, PP10 above 1e-6; PP0c passes; variants without `Z^-1, Z` (0.26) and plain conjugation (1.9) | `shift_lemma_residual_y` L674, `shift_lemma_variants_y` L679, `rotate_list` L662, `sample_gate1` L978 | T `gate1_*` L153; E `val_shift`, `gy_sh` |
| 2.0.2 cycle-summed `g_j`, 8 points, spread 1e-10; PP0, PP10 above 1e-6 | `cycle_summed_y` L717, `cycle_perm` L711, `g_y_h` L763 (fixed `h = 1e-3` as the REPORT) | T `gate2_*` L182; E `val_cycle` |
| 2.0.3 node condition T2, 1000 points, 1e-13 `max(1, 1/sin Omega~)` | `node_residual_y` L655 (returns the residual already divided by the scale) | T `gate3_*` L193; E `gy_t2`, `val_t2` |
| 2.0.4 `nb = 1` against `lorentz2::sigma_y`, 1e-13 | `sigma_y_loop_l` L565, `sigma_y_contact_l` L571, `sigma_y_total_l` L579 | T `gate4_*` L229; E `gy_n1_pointwise` (1000 points, both closings) |
| 2.0.5 GY-R2 on `triple_list()`, weight `Z^-J`, 1e-10; plant `z^-tau` fails | `sigma_y_total_l`, `lorentz2::sigma_y_c` (new) | T `gy_r2_*` L308, L322; E `r2_residual`, `gy_r2`, `val_r2` |
| 2.0.6 origin, `r = 1e-4`, five directions, 1e-6 | `ab_y` L786 (`a`, `b_j`) | T `gate6_*` L398 |
| 2.0.7 six fold points `|g| <= 1`, scan ratio `>= 0.1` | `g_y_h`, `y_steps` L749, `scan_ratio` L728 | T `gate7_*` L431, L455; E `rays`, `gy_b` |
| 2.0.8 `C_Y` | `origin_constant_y` L931, `origin_constant_y_at` L926, `origin_integral_y` L943 | T `the_origin_constant_*` L498; GY-C below |
| GY-N1 pointwise | as 2.0.4 | E `gy_n1_pointwise` |
| GY-N1 stored pieces `Y_A_split_mu0.2`, `Y_B{0,1,2}_split_mu0.2` (1e-7) | `big_a_zone_y` L841, `big_b_zone_y` L857 | E `n1pieces` (reads `$L3D_REPO/conformance/unify/lorentz2_runs`) |
| GY-N1 four-`mu` fit (`delta_f^Y = 0.0885434`, `0.0775832`, `kappa = -6.5584`) | NOT WRITTEN, see ambiguity 17 | |
| GY-G | the copied gauge path, `run` | E `gy_g` (levels 2, 3, 4 against the stored ten digits, bar 5e-11), `gates` runs it unless `nogg` |
| GY-F1 (optional) | NOT WRITTEN | |
| GY-S1 | `selectron_s1_residual` L251 | T `gy_s1_*` L72; E `gy_s` |
| GY-S2 | `photino_beat` L273, `photino_monodromy` L365, `photino_band` L422, `photino_s2_residuals` L438 (5 numbers) | T `gy_s2_*` L87; E `gy_s`, `val_s2` |
| GY-S3 | `photino_steps` L300 (arm A: `W_c = Phi_t`), `photino_monodromy` | T `gy_s3_*` L119; E `gy_s` |
| GY-T2 integrated, SY6 | `sigma_y_total_l` | E `t2int [level]` (integral over F of the four half-trace components) |
| G3Y(i) pointwise | `sigma_y_loop_l` with `Closing`, `pair_scalars` L481 | T `g3y_the_two_closings_*` L359; E `gy_g3y`, `val_closing` |
| G3Y(i) integrated at `mu = 0.2` | `big_a_zone_y`, `big_b_zone_y` (with `Closing`) | E `n1pieces` |
| G3Y(ii) closed form against time domain, 1e-10, 20 points on 3 lists | `sigma_y_ref` L593 | T `g3y_the_closed_form_*` L376; E `val_ref` |
| GY-O | `sphere_y` L880, `sphere_shell_y` L892 (CG6's code with `Sigma^Y`) | E `sphere`, `gy_o` |
| GY-B | `g_y_h`, `y_steps` | E `rays`, `fib_half`, `gy_b` |
| GY-C | `origin_integral_y`, `a_y_point` L798, `b_y_point` L804, `g_y_h` | E `gyc_ball`, `gyc_residual`, `gyc_bar`, `gy_c`, mode `const` |
| GY-SH | gates 2.0.1 and 2.0.2 | E `gy_sh` |
| RG1 | the evaluator calls the Rust referee | by construction |
| RG2 `e_R` | none: compare levels of `run` | |
| RG3 three `X_Y,j` agree to 1e-7 | `run_y` prints `max_j - min_j` | E `run_y` |
| shell quadrupole of `g^Y` | the `q(j)` components in `run_y`, integrated over F (not shell by shell) | E `run_y` |
| CG1Y..CG9Y lane gates | NOT MINE (GPU lane) | `a_y_point`, `b_y_point` are the pointwise integrands the lane's referee needs |
| Free (`e = 0`) | `big_*_zone_y`, `big_*_piece_y` return `0` when `e == 0` | T `free_walk_*` L486; E `gy_free` |

## Stakes

SY1, SY2, SY2b, SY4 (ladder `delta_Y,j(mu)`): `a_y_point`, `b_y_point`, `big_a_piece_y` L816, `big_b_piece_y` L828; E `ladder_y`, `ladder <mu> <level> --partners only|sum`.
SY2 route R clause, SY3, SY5, `X_tot`, `kappa`, `X_Y/X_F`: E `run <level> [P|A]` (`run_y`, `print_total`). SY6: `t2int` and gate 2.0.3. SY2b `d_3, d_4`: run `run 3 P`, `run 4 P`, `run 3 A`, `run 4 A` and subtract; not automated.
Q-outcomes are read by hand from these.

## Plants (E `plant <name> [level]` runs the gate it must fail; `gates` runs the pointwise ones)

PP0 `PhDef::UniformRoot` (gates 1, 2). PP0b `Label::Reflected` with Pairs (`PP0b`, Pb) and with UniformRoot (`PP0bU`, Ub) (gate 1). PP0c `PhDef::Squares` (passes gates 1, 2; S2 band clause `photino_s2_residuals[3]`).
PP0d `Weight::ZTau` (`pair_scalars`, `sigma_y_ref`: GY-R2). PP1 `photino_electron` (S2 `[3]`, R2). PP2 `coupling2 = 1` (GY-O `G_A = -1`). PP3 `sel_sign = -1` (T2 holds; GY-O `+2`).
PP4 `swap_pole` (`pair_scalars`, inside only; G3Y(i)). PP5 `eps = false` (`pair_terms_c`: GY-O, R2). PP6 `contact = 0` (T2, R2). PP7 `z_one` (R2; `plant PP7 <level>` runs the evaluator shift).
PP8 `photino_clock = Beat` (`photino_zph` L284, `photino_band`; S2 `[4]`, R2). PP9 `sel_clock = Beat` (`sel_phase_o` L236; R2). PP10 `Sites::BeatOnly{block: 0}` (gates 1, 2).
PP11 `run <level> control` (control_list, its own `s_control(l/2) > 0` through `sval`). PP12 lane only. PP13, PP13b, PP13c (doubled), PP13c1 (halved): `CyPlant`, GY-C at `(0.05, 2e-3)` and `(0.02, 5e-4)`.

## Ambiguities and the reading taken

1. Crate: `holon-unify`, not `holon-closure` (the files `lorentz2.rs`, `lorentz3.rs`, `lorentz3c_formula.rs` are there; the stake's section 7 says the same).
2. `nb` general. The stake writes 3 and 6; I use `nb` and `2 nb` (`a_i = B_{i mod nb}(l/2)^-1`, `Phi_t = a_{2t+o+1} a_{2t+o}`, `M_t = Phi_{t+nb} .. Phi_{t+1}`), so that `nb = 1` is LORENTZ2 and `frame_list()` runs. `a_i = B_{i mod nb}^-1` is the stake's `f_{(2-i) mod 3}^-1` with `f_t = B_{2-t}`.
3. `PhotinoBand` has no slot argument; `pu, pl` are those of the monodromy at `t = nb - 1` of the first arm (for `o = 0` exactly `W_P(l)^-1`); the loops use the projectors of `M_t` at each pair's own in-slot. `w` is the frame-clock phase `w_B/nb` (`w_B` for PP8), not the monodromy's.
4. Fugacity: `pair_coeffs`, `sigma_y_c`, `sigma_y_ref`, `sigma_y_loop_c` take the FRAME fugacity `z` as `C` (the stake's `z_beat: C` would need a complex root); `*_l` take the real beat fugacity.
5. `pair_coeffs` returns the two SCALAR coefficients; `N = T(r') P_u cu + T(-n0) P_l ch`. The closed form uses the monodromy phase `bd.w` of the same matrix whose projectors are taken (equal to `w_B` on F).
6. Outside closing for general `nb`: the stake only says "as `pole_coeffs` for `nb = 1`". I wrote the hole factor over the `nb` roots `rho_r = e^{i(w+2 pi r)/nb}` of the monodromy and moved each pole term to lorentz2's outside form with `1/(2 sin om (rho-b)) = 1/(2 sin om (rho-a)) - i z/((rho-a)(rho-b))`; it is identical to the inside form algebraically and reduces to `pole_coeffs` at `nb = 1`. PP4 swaps `a`, `b` in the inside form only. Particle coefficient is the same in both closings.
7. PP0b: `Label::Reflected` uses the factors at `-l/2`, not inverted, in the electron's order (`e_i = B_{nb-1-(i mod nb)}(-l/2)`), so the pair monodromy is `W_P(-l)` (stake's Pb); with `UniformRoot` it is the root of `W_P(-l)` (Ub). Which eigenspace is called particle follows `M_t`'s `e^{-iw}` as for arm P.
8. PP1 `photino_electron`: single factors at `l` (`Phi_t = B_{(t+o) mod nb}(l)^-1`), monodromy `U_P(l)`-conjugate inverse, `nb = 1` equals lorentz2's P1 (tested). PP8: `Z_ph = cos(w_B/2)` and `PhotinoBand.w = w_B`; the transport is unchanged. PP9: `Omega~ = Omega_P(k)` per frame with amplitude `1/(2 sin Omega_P)`. The stake's text does not fix the beat-clock forms; these are my readings and each fails GY-R2 by construction of the difference.
9. PP5 as the stake defines it (swap `P_u`, `P_l`, keep `T`) is not lorentz2's `eps = false` (which keeps the step `W` and the unswapped photon projectors): they differ at `nb = 1`, so the `nb = 1` test does not include `eps = false`, and the closed form's eigenvalue relation no longer matches `T` for PP5 (G3Y is not asserted for it; its gates are GY-O and GY-R2).
10. PP10 `BeatOnly{block}`: `b* = 0` in both lists; the loop keeps only the pair `(b*, b*)`, the contact is counted once. Not run before-frame placement: `after = false` hits `todo!` (D4).
11. Samples: the stake's numpy seeds (20261203, 20261204, 20261205) cannot be reproduced; `sample_f`, `sample_gate1` follow the recipe with the repository LCG, so the fixed points differ from the REPORT's and the REPORT's quoted values (`1.0e-15`, `5.3e-2`, ...) are not expected to the digit; the bars are the stake's.
12. Gate 2 uses the REPORT's fixed step `h = 1e-3` for both stencils; the integrand `g_y` uses the evaluator's steps (`y_steps`, with `rho_res` from `w_B` and `Omega_P(-l)`).
13. GY-C. Sign: the regulated integrand is `-(A_Y - B_Y,j)` (the route-R `g = a + b` convention, in which `I_0^Y = -pi/3` and CG6's `G_A = -2`), so `regulated - (PV + I_0)` is formed with `I_0 = 8 pi^3 C_Y`. Radial: Gauss six-node panels of width at most 1/2 in `ln r`, from `1e-4 mu` to `R` with an edge at `|p|` (regulated), from `2e-4` (PV); the stake gives "log-spaced Gauss panels" without the width or node count. Angular 48 x 16 about `e_j`. PV derivative step `r/100` for both stencils. The bar is `0.4 mu (1 + ln(1/mu)) + 1.2e-3`.
14. GY-B: 64 directions `z_i = (i + 1/2)/64` along the inward axis, azimuth `i` golden angles (the stake says "Fibonacci"); directions whose point is outside F (`s <= 0`) are skipped and counted; step `h = min(rho/10, evaluator steps)`.
15. `big_a_piece_y`, `big_b_piece_y` take a weighted point set (the evaluator's), not a tolerance: F is not a box, so a library cubature over it would integrate a discontinuity. The `*_zone_y` versions are LORENTZ2's own form for `frame_list()`.
16. `sphere_y` is CG6's code with `Sigma^Y` at `mu = 1e-7`, radii `4e-3, 2e-3, 1e-3`, Richardson `(8 c1 - 6 c2 + c4)/3`; at the six fold points part of the sphere lies outside F (printed as a record, not gated).
17. Not written: the four-`mu` fit of GY-N1 (needs LORENTZ2's `analyse_lorentz2` fit and the stored pieces at four `mu`: `todo` by omission, to be run from `tests/lorentz2.rs` with the stored files); GY-F1 (optional); the example `lorentz3d_gates.rs` and the per-piece files under `lorentz3d_runs/gates/` (the gates are in `lorentz3d_formula gates`, which prints); the `#[ignore]`d heavy tests; the `--partners` flag on `lorentz3c_formula.rs` itself (done in the copy, as asked); the lane.
18. `ladder` in the copy now returns the three `delta_j` (no arithmetic change) so that `--partners sum` can add them. Gauge `run` is called with exactly the original code; thread count (`L3D_THREADS`, default 4) changes only who computes the 16 fixed chunks, not the summation order.
19. `YOpts3` has one extra field, `c_y: CyPlant`, for PP13 to PP13c (the stake's struct has none). `PhDef::Pairs` carries `offset` as the stake's `Pairs{offset}`.
20. T2 reading: `node_residual_y` is `|(1/2) tr Sigma^Y(1, 0; l)|` divided by `max(1, 1/sin Omega~(-l))`; the bar is then plain `1e-13`.
21. `shift_lemma_*` take the beat fugacity `z`; `S_i2` is the sum of pair terms with `bi = nb - 1`, `bo != nb - 1`, `S_o2` with `bo = nb - 1`, `bi != nb - 1`, `S_22` the pair `(nb - 1, nb - 1)`, all taken from the loop alone, `F3 = B_{nb-1}(P)`; the contact enters through `Sigma_L'` and `Sigma_L` and is conjugated exactly.
22. A stray `python3 -` (no script, empty stdin) was started and stopped during the edit of `lorentz2.rs`; it executed nothing. No cargo, rustc or computation was run.
