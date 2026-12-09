# READ-1 ruling 1

Ruled 2026-12-04 by the lead and committed alone, before any staked run and before the instrument is committed. The instrument's author found, while writing the code to the frozen stake, 22 places where the stake cannot be implemented as written, defines one thing twice, or leaves a map unstated. Each item gives where the stake says it, what fails, and the ruling. No bar is widened to make a result pass: each replacement is derived in the item, two gates gain a clause (items 14 and 15), and no prediction, branch or candidate is changed. The staked run is the stake as amended by this ruling (the instrument's `--ruling1`); without it the named gates are red on correct code.

Three items choose a reading the stake did not fix, and a result that rests on one says so in the results: item 6 (C2's set is the 300 non-edge pairs), item 12 (C1P's per-beat law in the dose line, so DOSE-SHIFT for C1P is a statement under that law), item 13 (the dose maps of C2, C3, C5b). Item 20: the two undefined reads of DEC-TWO are dropped and the instrument prints what the item lists.

1. **G-INV set equality (section 3, G-INV).** The grep of the 13 signatures over `engine/` (after the allowlist) finds 22 files; the table lists 21. In the grep and not the table:
   `holon-baryo/tests/repro.rs`, `holon-closure/tests/walk.rs`, `holon-kernel-ref/examples/pin1r.rs`, `holon-kernel-ref/src/lib.rs`. In the table with no grep hit:
   `holon-closure/examples/absorb1.rs` (its sites are `(-lam * h).exp_m1()`), `kernel/src/10_walk.wat` (`read then travel` comment form), `kernel/src/50_exact.wat` (`$exact_step`).
   Replacement: add three signatures `\(-lam \* h\)\.exp_m1\(\)`, `read then travel`, `\$exact_step` and four table rows for the four files above.
   After both, grep 25 = table 25. Plants 01 and 02 still convict (checked).
2. **A4 sign convention (section 6, A4; G-A4).** The stake writes `Z_k = q_0 + i (q_vec . u_hat)`. The engine's `mat_of_q` is `q_0 - i q.sigma`, so the overlap `<psi_+|psi_->` is `q_0 - i q_vec.u_hat`
   (the complex conjugate). Same object, same modulus, opposite `rho`. Replacement: write `q_0 - i (q_vec . u_hat)`; the instrument computes that form.
3. **G-A4, C1P clause "the exact character function at N_eff".** The phase-only character function `sum w exp(i 6 g N_eff k.v)` is second order in `g` (Part A) and differs from the exact
   `Z` by the tilt (`a(g) >= 4e-5`), so a `3e-13` bar against it cannot hold. Replacement: the C1P comparison is the quaternion form of A4 applied to the product over the ramp beats and the `N` beats
   (`z_quat`), and the separate identity `N_eff = sum of the drive / g` (`n_eff` against `drive_seq`), both at `3e-13`.
4. **G-B2 against printed digits (section 13, G-B2).** The bar `1e-6` relative is below the half-unit of the digits the banked values are printed with for `Mean(k.v)` (`-0.151150`: half-unit `3.3e-6` relative),
   `Var` (`1.1e-6`), the C2 `gamma` medians (`-1.99, -1.98`: `2.5e-3`), the C2 `Q` (`1.2046`: `4e-5`), `omega(0)` (`0.451027`: `1.1e-6`). No instrument can be within `1e-6` of a rounded print.
   Replacement: bar = max(`1e-6` relative, `0.5 x 10^-d` absolute for a value printed to `d` decimals). The `g*` bar stays `1e-5` relative against the exact root.
5. **G-BAR strict inequality on S (section 13, G-BAR; section 2.1).** `bar < s_min/10^3` is `1e-6 < 1e-6` for `S` (bar `1e-6`, `s_min = 1e-3`), false by equality; section 2.1's own column says "bar x `10^3` = `s_min`".
   Replacement: `bar <= s_min/10^3`.
6. **C2's pattern set (section 5, C2).** "The first 50 non-edge patterns of each class" cannot exist: the non-edge set has 42 per class (84). The banked `tb_L32` set is pairs, not patterns. Implemented: the 300 non-edge
   `(pattern, axis)` pairs of the 108 patterns (`j_a != 4`), in `drift::build` order; `gamma` median and `Q` over them, `S` the largest over the pairs. Replacement: name this set (300 pairs) in the stake's lines; PC-4 "at least one of the 100" reads "of the 300 pairs".
7. **G-FORM's arctan (section 13, G-FORM).** `sigma arctan(z_o sin(N pi/3)/(z_s + z_o cos(N pi/3)))` is the principal value of `arg Z` only where `z_s + z_o cos > 0`; at `N = 2, 3, 4` with `z_o > z_s` it is off by `pi`.
   Replacement: `atan2(sigma z_o sin(N pi/3), z_s + z_o cos(N pi/3))`; the gate also compares `Z` as a complex number.
8. **R6 defined twice (section 2 and section 7).** Section 2: `R6 = Rec6/Rec6_sg` from the rule's `e(N)`, `N = 0..8`. Section 7 (C1P rows): `R6 = (width of 6 beats)/(6 x width of one beat) = 2 N_eff + 6`, `29` and `33`. These are different numbers for C1P.
   Implemented and scored: section 2's. Replacement: section 7's C1P line reads "`Rec6/Rec6_sg` as section 2; the ratio of six-beat to one-beat width is printed as `W6`"; the instrument prints `W6` beside it.
9. **Coin momentum labelling (section 5, C4; A7).** The stake's dispersion `cos omega = a cos k` and its stationary points `k = 0, pi`; the engine's coin walk has `sin omega = a sin k`, the same law with `k_engine = k_stake + pi/2`.
   Implemented: `m(0)`, `m(pi)` evaluated at the engine's `pi/2`, `3 pi/2`. Replacement: state the stake's `k` as the engine's `k - pi/2`.
10. **Node row (section 11, DEC-DOSE) against NODES-READ-1.** The row "Gamma = 1.25 h per beat" and the file's "half-lives 141.8 to 142.0 beats" are not the same quantity (`Gamma = 1.25 h` with `h = 0.02` is a half-life of `27.7`).
    Implemented: the row is the ratio `Gamma_X / Gamma_banked = mean strength of rule X over the history`, banked `1`, bar the printed digit `0.005`. Replacement: state the row as that ratio.
11. **DEC-DOSE's ladder (section 11).** `T` in `{512, 1024}` cannot reproduce ABSORB-1's `D(15) = -8.818109e-2`, which is `2 D_512 - D_256` (the pair 256, 512). Implemented: `T` in `{256, 512, 1024}`:
    `F(5)`, `F(10)` by the three-point ladder, the shares by the 2-point ladder (256, 512), `D(15)` by `2 D_512 - D_256`, `rem` the ladders' disagreement. Replacement: the ladder is `{256, 512, 1024}`.
12. **C1P in the dose line (section 11).** "Per-beat width `s(t, ...)`" of a never-refreshed partner over `T = 256..1024` beats is not defined by the stake (the exposure grows with `t`; `-ln e` after 1000 beats is `O(10^2)`).
    Implemented: `s(t) = [W(N_eff + 1) - W(N_eff)]/h` with `W(N_eff) = w_1 (N_eff/N_eff,1)^gamma` from the two staked windows, rotation `rho_1/N_eff,1` per beat. Replacement: name this (or another) per-beat law; DOSE-SHIFT(C1P) will otherwise be a statement about the law chosen.
13. **C2, C3, C5b in the dose line.** C2: `s(mode, place) = -ln(1 - mean_axes R_k)/h` at the eps that makes the largest sudden `R` equal `0.0198013`, no rotation. C3: `s = 1/P_b` for a returning mode, `0` otherwise. C5b: `s(t) = -ln e(t+1) + ln e(t)`
    (negative where `e` rises) from the phase-only `w = 0.0409`, `rho(t)` the increment of `arg Z`. Replacement: state these three maps.
14. **G-SIGMA (section 13).** As written (`k.v`, period, `omega` equal on the orbit) cannot convict plant 11 (a single-axis vertex), which changes only the driven beat. The gate also compares the omega of the driven beat at `g = 0.007`
    along the engine's coupled axes across each orbit. Replacement: add that clause to the statement.
15. **G-DIL3 and plant 04.** A dilation with `beta = arccos e` is still unitary, so a unitarity-only G-DIL3 cannot convict plant 04. The gate also checks the single-reader dilation at `e = sqrt(1 - mu^2)` reduces to `E`. Replacement: add that clause.
16. **G-C5C1 (section 13).** "C5a with the pattern's own branch equals C1" is an identity of the construction in this instrument (C5a's partner is `imprint_z` at the pattern's own `k`); the gate is the code-path check
    that the partner is the pattern's own, which plant 50 breaks. State it as that.
17. **G-A3 on zero-strength orbits.** With `s_k = |v_k|` an orbit with `v = 0` has `D(15) = 0` and the shares are 0/0. Such orbits are skipped and counted in the printed line. Replacement: say so.
18. **Plants on the staked lattice.** Plants 08, 16 and any gate that compares a banked value, or counts 84 and 42 + 42, can only be convicted at lattice 32; `plants` at lattice 8 reports NOT CAUGHT for them by construction.
19. **Line K prints two BRANCH lines** (`K[a=0.8]`, `K[a=0.6]`), one per staked `a`; the stake's "line K" has one exponent per `a`.
20. **DEC-TWO's read list (section 11).** "`a(g)` floor" and "`W` on the orbit" are not defined; the instrument prints `rho` at the matched scale, the matched scales and (for the C1 family) `a(g)` at place 0; no "W on the orbit". Replacement: define them or drop them.
21. **C1P's matched scale** is solved at `N = 3` beats after the ramp (the first staked window); the stake says only "the scale at which `1 - e = 0.0198013`". Replacement: say `N = 3`.
22. **PC-1's `g_m`** is C1F's (`N_eff = 1`, including `a(g)`); `c_a` is taken as the range over the two staked `g` of the mean of `a/g^2` over the 84 and the places 1, 8, 15. Replacement: say so.
