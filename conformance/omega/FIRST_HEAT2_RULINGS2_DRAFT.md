# FIRST-HEAT-2, rulings draft 2: the points the frozen stake leaves open for A1, A2, A3, B's arithmetic and F0

Written 2026-12-07, after the stake (`FIRST_HEAT2_STAKE.md`), D0 (D-TAU), amendment 1 and the first arms' results, and **before
the instruments `examples/first_heat2_a2.rs` and `examples/first_heat2_cosmo.rs` were built or run**. No bar, branch or definition
of the stake is changed. Each point below states what is open, the options, and the recommended reading; the instruments take the
recommended reading, and every printed result that depends on one names it (`RULING2-n`). The rule is FIRST-HEAT-1's: the literal
text; else the record's convention; else the stricter reading. **Draft: the research lead may rule otherwise; a different ruling
reruns the arm it touches.**

## A2, the walk from the first frame

**RULING2-1. How the walk reaches `z_s = 0.0070` (`a = 3.53`), below the record's grid start `Z0 = 0.01`.** The stake asks for "the
record's walk with `z_s = 0.0109` (and `0.0070`)"; the record's grid is `geomspace(0.01, 60, 8000)`.

- (a) Extend the record's grid below `Z0` at the record's own log step, leaving every point from `Z0` on bit for bit the record's.
- (b) Regrid, `geomspace(z_s, 60, 8000)`: every point moves, so `A(z_s)` and `A(Z0)` would sit on different grids.
- (c) Start at `Z0` with `N_i = N_eq(0.0070)`: not the walk from the first frame (the frames between `0.0070` and `0.01` are lost).
- (d) Do not compute; A2 at `a = 3.53` NOT READ.

**Recommended: (a).** It is the only option under which the walk from `Z0` is the record's walk unchanged (gated: G-A2 runs on the
extended grid and must reproduce the record's `A_th` bit for bit). An added gate, G-A2x, checks that the extension keeps every record
point and the record's step, with a plant (twice the step). **A2's `a = 3.53` result depends on this ruling; `a = 1` does not
(`0.0109 > Z0`).**

**RULING2-2. Which `z_s`.** The stake prints `0.0109` and `0.0070` as the first-frame values of the identity `z_first = sqrt(2a/n')`.
The instrument computes `z_first` from the identity (`0.010893`, `0.007008`) and, as FIRST-HEAT-1 and the first arms do for every late
start, takes the first grid point at or above it. Alternative: the printed rounded values. **Recommended: the identity**, with the
printed values run and reported beside.

**RULING2-3. Which cell.** The stake names no `kappa` for A2. **Recommended: the record's heavy state at each width**, `K = 2.864`,
`kappa = 0.03582` (`a = 1`) and `0.10460` (`a = 3.53`), the tan beta 50 rows of `CELL_WIDTH1_RESULTS.md`, at the record's rungs
`n_M = 32, 64, 128` on `edges_tau` (D0: D-TAU). `A(Z0)` is then FIRST-HEAT-1's `A_th` at the same cell (`+1.153e-3`, `+2.784e-3`).

**RULING2-4. The measured Richardson error `e`.** As the first arms define it (`first_heat2.rs`, `Rich.err`): `|R(128) - R(64)|/|R(128)|`
in one normalisation. No alternative is closer to the stake's words; recorded so the bar is reproducible.

**RULING2-6. Where A2 lives.** The stake allows `first_heat.rs` with arguments or "a sibling `first_heat2.rs`". Adding A2 to
`first_heat2.rs` would change the binary whose gates and read are on the record. **Recommended: a further sibling,
`examples/first_heat2_a2.rs`, on the same public functions**, with its own gates marker (`gates_green_a2.txt`).

## A1 and A3

**RULING2-5. "`7.2` frames at `a = 3.53`".** The record's start `z0 = 0.01` falls `(0.01/z_first)^2 = 2.04` frames of width `a t_Pl`
after `t = 0` at `a = 3.53`, which is `7.19` Planck times. At `a = 1` the two counts agree (`0.84`). **Reading: the stake's `7.2`
counts Planck times**; both are printed. Not a bar.

**RULING2-7. G-A1's "textbook `t(T)`".** Recommended: the standard radiation-era form `t = 0.301 g*^(-1/2) M_Pl/T^2`, that is
`2.42 g*^(-1/2) (T/MeV)^(-2)` s (Kolb and Turner, *The Early Universe*; the form from memory, the coefficient printed to three
figures), checked at `g* = 106.75` as the stake says, with the first frame placed at `t = a t_Pl`.

**RULING2-8. `g*s` today, "opened before the instrument runs".** No source was opened. The instrument derives it from its
definition, `2 + (7/8) x 2 x 3 x (4/11) = 43/11 = 3.909` (photons and three neutrino species at `T_nu/T = (4/11)^(1/3)`), and takes
`T_CMB = 2.7255` K (Fixsen 2009, ApJ 707, 916; from memory) for `T_grav`. A3 stays a prediction: no bound is read against it.

## B's arithmetic

**RULING2-10. G-B1 and G-B2 without a stated epoch.** B is B-BLOCKED at freeze and stays so. G-B1 needs no epoch of the frame: it is
run on de Sitter (the tensor mode function integrated numerically from the Bunch-Davies vacuum). G-B2 asks that "the pivot's horizon
exit is placed by the stated history". **Recommended: run G-B2 on the one history the stake does state, the textbook one its
assumptions (i) to (v) describe** (de Sitter at `H_inf` from the bound, instant reheating to `T_max`), with the stake's plant (a
history whose bath comes before the pivot's exit must be flagged route (iv)). The walk's first-frame numbers under route (iv) (the
pivot's `1/k` in Planck lengths, `k T/M_Pl^2`) are printed as the stake's arithmetic; **no route is assigned to the walk and no branch
other than B-BLOCKED is read.** Alternative: skip G-B2 until an epoch is stated.

**RULING2-11. An added gate on the stake's arithmetic.** The stake says the instrument recomputes each **[arithmetic]** number
before any read. G-AR checks every such number under A, B and F to its printed figures (order of magnitude where the stake says
"order of magnitude only"); plant: the review's off-point `g* = 106.75`.

**RULING2-12. `z_i^max = 6.70`** (Buchmuller, Di Bari and Plumacher, Eq. 127) is cited from the stake, not recomputed; the bath
`M3/z_i^max = 1.25e14` GeV and its `r_equiv = 1.7e-8` depend on it. `z_B`, `kappa_f`, `epsilon` and the Davidson-Ibarra maxima are
recomputed from the forms the stake uses (from memory, as the stake says).

## F0

**RULING2-9. The loop functions, the Yukawa convention, "relative", and the plant.**

- Form: the flavoured asymmetry of Covi, Roulet and Vissani (hep-ph/9605319), from memory as the stake says:
  `eps_ia = 1/(8 pi (Y^dag Y)_ii) sum_{j != i} { Im[Y*_ai Y_aj (Y^dag Y)_ij] (f_V + f_S)(x_j) + Im[Y*_ai Y_aj (Y^dag Y)_ji] /(1 - x_j) }`,
  `f_V(x) = sqrt(x)[1 - (1 + x) ln((1 + x)/x)]`, `f_S(x) = sqrt(x)/(1 - x)`, `x_j = M_j^2/M_i^2`, `Y` lepton row by heavy column.
  **The identity does not depend on the loop functions** (every term carries `(Y^dag Y)_ij`, `i != j`); the separating case's size does.
- Masses: E's `a = 1` spectrum (`1.877e16`, `4.692e15`, `8.381e14` GeV). One Dirac mass: `Y = y W V`, `y = m_D/v_u = 205.05/173.97`,
  `W`, `V` Haar-random (seeded, deterministic).
- "Relative": `|eps_ia|` divided by `y_max^2/(8 pi)`, the scale of `eps` at order-one loop functions (the stricter of "relative" and
  absolute, since `y^2/(8 pi) < 1`).
- Plant: `Y = W diag(1, 0.5, 0.1) V` (the stake's arithmetic quotes these singular values without the `1.18`); its statistic is the
  largest `|eps_ia|` over the same 1,000 draws, against `1e-3`; the count of draws above `1e-3` is printed.
