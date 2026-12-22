# KEY-BEAT-1 mend 1, designer "numerics": D9 in full, G13, G15, G17's tolerance, the Haar and half-step wording

Scripts: `/tmp/claude-0/s/198441886345/scratchpad/keybeat/mend1/numerics/`. Every check is on synthetic matrices or
draws; no state of any model, no staked quantity, no sealed record. C compiled `gcc -O2 -ffp-contract=off`, run under
`nice -n 19`, one thread; numpy under `OMP_NUM_THREADS=2 OPENBLAS_NUM_THREADS=2`.

| script | what | sizes, seeds | output |
|---|---|---|---|
| `polar.c` | draft 1's eigen route, Frobenius-scaled Newton, one-sided Jacobi, against a 64-bit-mantissa reference (long double scaled Newton) | D = 192; geometric spectra `kappa = 2^0..2^30`, one-outlier spectra, twin-like keys N = 256, 1024, 4096; seeds 1 to 3 (xorshift, `0x9E3779B97F4A7C15 ^ seed * 0xD1B54A32D192ED03`) | `sweep.out` |
| `polar2.c` (binary `polar2b`) | the chosen route (Newton, Byers-Xu scaling) with its checks: residual, Cholesky, orthogonality, a posteriori bound, phases (Householder + implicit QL), comb ratio, plant P10a, G9 recovery | D = 192; `kappa = 2^0..2^44`; det -1 keys; twin-like keys N = 256, 1024, 4096 (seeds 1 to 4); plants seeds 9, 10; G9 seed 3 | `run3.out` (route), `run2_frobenius_partial.out` |
| `halfstep.py`, `slow.py`, `return_paper.py` | `p*` and RETURN's least member on paper; the 72/120 mixture boundaries; slow-plane margins; 200 Haar keys | Haar seed 20261221 (numpy PCG64) | stdout, quoted below |
| `fitted_g13.py` | G13's cases on fitted keys: states `x_(t+1) = R x_t + 2^-8 e_t`, 4,096 windows x 254 pairs, 16 group fits and the full fit | seeds `0x4B4231334731 + i` | `fitted_g13.out` |
| `haar_family.py` | Haar moments and the family figures | none | stdout |

---

## D9. The route (answers HO H2, BA H5, FE H2; the cost for D12h)

**What was measured.** Three routes against the reference, D = 192 (`sweep.out`, `run3.out`). `err` is
`||R - R_exact||_F`, `u = 2^-53`.

| keys | draft 1 eigen route err | Newton (Byers-Xu) err | one-sided Jacobi err | Newton inversions |
|---|---|---|---|---|
| geometric, `kappa = 1` | 2.7e-15 to 3.0e-15 | 2.7e-14 to 2.8e-14 | 2.3e-15 to 2.7e-15 | 2 |
| `kappa = 2^10` | 7.8e-11 to 8.6e-11 | 1.7e-13 | 3.6e-13 to 3.8e-13 | 7 |
| `kappa = 2^15` | 4.4e-8 to 5.0e-8 | 2.1e-12 to 2.2e-12 | 3.5e-12 | 8 |
| `kappa = 2^20` | 2.8e-5 to 3.1e-4 | 3.5e-11 | 6.9e-11 to 7.2e-11 | 8 |
| `kappa = 2^25` | 4.6e-2 to 1.7e-1 | 6.8e-10 to 7.5e-10 | 1.4e-9 to 1.5e-9 | 8 |
| `kappa = 2^30` | NaN (negative `lambda_min`) | 1.4e-8 to 1.5e-8 | 3.9e-8 to 4.2e-8 | 9 |
| `kappa = 2^35, 2^40, 2^44` | not run | 3.6e-7, 9.2e-6, 9.8e-5 | not run | 9 |
| one small singular value `2^-30`, rest in [0.5, 1] | 0.89 to 0.92 | 4.0e-14 | 2.5e-13 | 9 |
| twin-like, N = 256 (kappa_F 4.1e3 to 2.5e4) | 6.8e-12 to 1.9e-10 | 5.8e-14 to 7.9e-14 | 2.8e-13 | 7 |
| twin-like, N = 1024 (kappa_F 9.1e3 to 1.0e6) | 4.9e-11 to 4.9e-8 | 5.0e-14 to 6.0e-14 | 2.8e-13 | 7 to 8 |
| twin-like, N = 4096 (kappa_F 2.3e3 to 8.5e5) | 2.4e-12 to 1.8e-11 | 4.9e-14 to 5.9e-14 | 2.7e-13 | 7 to 8 |

The eigen route errs as `kappa^2 u` (BA H5, confirmed: 2^20 gives `kappa^2 u = 1.2e-4`, measured 2.8e-5 to 3.1e-4). Newton
and one-sided Jacobi err as `kappa u`: the largest Newton ratio `err / (kappa u)` is 0.62 (at `2^15`), falling to 0.05 at
`2^44`. On every key `err <= (4 D + kappa) u`. Where only the least singular value is small (twin keys, the outlier
spectra) the error stays at 4e-14 to 8e-14, as Li's bound `||Delta R||_F <= 2 ||Delta M||_F / (sigma_n + sigma_(n-1))`
says. Newton: `||R^T R - I||_F <= 3.42e-14` on all 61 keys, `||skew(R^T M)||_F / ||M||_F <= 2.66e-15`, `sym(R^T M)`
positive definite on all.

**The choice: Newton with Byers and Xu's scaling.** Cost per key in f64 multiply-adds (D = 192, `D^3 = 7,077,888`):
inversions by Gauss-Jordan with partial pivoting, `D^3` each, at most 9 measured (`6.37e7`); two 2-norm estimates by 30
power steps, `4.42e6`; the checks `R^T R` (`D^3 / 2 = 3.54e6`), `R^T M` (`7.08e6`), Cholesky (`1.18e6`). **`P = 7.99e7` a
key at 9 inversions, `7.28e7` at 8.** One-sided Jacobi: 1.4e5 to 2.7e5 rotations and 10 to 30 sweeps of 18,336 pairs
(`3D` for the three inner products a pair, `8D` a rotation): `3.3e8` at 10 sweeps, `7.3e8` at 30, four to nine times
Newton's. With the feasible designer's 570,198 polar factors, one-sided Jacobi costs `1.9e14` to `4.2e14` on polar factors
alone, over the 1.0e14 cap (D12h); Newton costs `4.6e13`. Frobenius-norm scaling (Higham's) took up to 11 inversions
(`run2_frobenius_partial.out`); Byers-Xu takes at most 9.

**Phases.** `S = (R + R^T) / 2`, Householder tridiagonalization, values only (`2 D^3 / 3 = 4.72e6`), implicit QL
(`O(D^2)`, at most `4e5`): **`PHI = 5.2e6` a key**, against the feasible designer's placeholder 5.0e7. `acos` near +-1 is
kept and its conditioning carried into `d` (D9's second option): a real Schur form for `atan2` costs about `25 D^3`, near
`1.8e8` a key. Measured: largest phase error 5.4e-8 (one key at `2^20`), mean squared phase error at most `2.5e-13`
(`2^44`); on det -1 keys with `kappa = 1` the phases at 0 and pi come out within 9.7e-15, because the route returns `R`
orthogonal to 3e-14 and `S`'s eigenvalues at +-1 are then exact to rounding.

**The refusal bar.** LAPACK's numerical-rank bar is `sigma_n <= D eps_64 sigma_1`, `kappa >= 2^52 / 192 = 2.35e13 =
2^44.4`. The route refuses a key when an inversion meets a zero pivot or `kappa_est = alpha / beta > 2^44` (the power
estimates, both from below). At `kappa = 2^44` the route converged in 9 inversions with error 9.8e-5, orthogonality 3.2e-14,
residual 2.4e-15: every plant distance of the gates (0.8135 for P9, O(1) for P10a, P10b, P15) stays convicted up to the bar.

**The comb's bar (BA H5).** `|tr R^p - sum_j cos(p theta_j)| <= p^2 D^2 eps_64 + p D ||R^T R - I||_F` held on all 61 keys:
the largest ratio of the error to the bar is 0.0041 (`p = 1..33`). P10b (phases doubled) lands on G9's key at `p = 1` at
`192 cos 24 - 192 cos 48 = 46.93`, a ratio of `46.93 / (192^2 eps_64 + 192 x 2^-36) = 1.7e10` with the orthogonality bar
in place of the measured defect.

### Stake text (replaces section 7, the bullets "Procrustes through a symmetric eigen solver", "Combs", "Eigenphases")

- **The polar factor: Newton's iteration with Byers and Xu's scaling.** `X_0 = M`. Each step inverts `X_k` by
  Gauss-Jordan elimination with partial pivoting (the largest absolute entry at or below the diagonal; the first such row
  on a tie) and sets `X_(k+1) = (mu_k X_k + (mu_k X_k)^-T) / 2`. `alpha` and `beta` estimate `||M||_2` and
  `1 / ||M^-1||_2`, each by 30 power steps from `(1, ..., 1) / sqrt(D)`, on `M^T M` and on `M^-1 M^-T` from the first
  inverse. `mu_0 = 1 / sqrt(alpha beta)`, `mu_1 = sqrt(2 sqrt(alpha beta) / (alpha + beta))`,
  `mu_(k+1) = 1 / sqrt((mu_k + 1 / mu_k) / 2)` (Byers and Xu 2008); `mu = 1` from the first step that changes `X` by at
  most `10^-2 ||X_(k+1)||_F`. The exit: the first step that changes `X` by at most `2^-20 ||X_(k+1)||_F` is followed by one
  step with `mu = 1`, whose result is `R`. A key that has not met the exit after 20 inversions throws: an error, never a
  result (M-EXIT-DISCRIMINATOR). Measured at `D = 192` on synthetic keys of condition number 1 to `2^44` and on
  cross-covariances of independent windows: at most 9 inversions.
- **Refusal at numerical rank deficiency.** A key is refused when an inversion meets a zero pivot or when
  `kappa_est = alpha / beta > 2^44`, LAPACK's rank bar `D eps_64 sigma_1` (`2^52 / 192 = 2^44.4`). Printed per key:
  `kappa_est`, `||M||_F`, `||M^-1||_F`, the inversions, `||R^T R - I||_F`, `||skew(R^T M)||_F / ||M||_F` and `e_R`.
- **The route's bound.** Measured against a 64-bit-mantissa reference on those keys, `||R - R_exact||_F <= (4 D + kappa) u`
  (`u = 2^-53`), the largest ratio to `kappa u` 0.62; draft 1's eigen route erred 3.1e-4 at `kappa = 2^20` and 0.17 at
  `2^25`. Per key the instrument prints the a posteriori bound
  `e_R = ||R^T R - I||_F + ||M^-1||_F (||skew(R^T M)||_F + gamma_D sqrt(D) ||M||_F)`, `gamma_D = D u / (1 - D u)`: `R`
  is the exact polar factor of `M - R skew(R^T M)` up to its orthogonality defect, and Li's bound
  `||Delta R||_F <= 2 ||Delta M||_F / (sigma_n + sigma_(n-1))` with `sigma_n + sigma_(n-1) >= 2 / ||M^-1||_F` gives `e_R`.
  Every tolerance below that names a key's error uses `e_R`.
- **The route's checks (G10).** `||R^T R - I||_F <= 2^-36` (evaluating `R^T R` for an exactly orthogonal `R` errs by at
  most `gamma_D D = 2^-37.8`; the route's defect measured at most `2^-44.7`). `||skew(R^T M)||_F <= 2^-40 ||M||_F`
  (evaluation floor `gamma_D sqrt(D) = 2^-41.6`; measured at most `2^-48.4`) and `sym(R^T M)` positive definite by
  Cholesky: together they make `R` the polar factor. `det R` is the sign of the first inversion's pivot product times its
  row-exchange parity (`det M`'s sign; `sym(R^T M)` is positive definite).
- **Combs.** `P_1 = R`, `P_(p+1) = P_p R`, `p` to 33; `tr P_p` and `tr(P_p Sigma_a)`.
- **Eigenphases.** `S = (R + R^T) / 2` reduced to tridiagonal form by Householder reflections, its eigenvalues by the
  implicit QL method (values only), each clipped to `[-1, 1]`, `theta = acos`, sorted ascending. For orthogonal `R`,
  `S`'s eigenvalues are `cos theta_j` and `sum_j cos(p theta_j) = tr R^p` for every `p` (G10). Phase error: each
  eigenvalue lies within `e_c = e_R + D^2 u sqrt(D)` of the exact factor's `cos theta_j` (Weyl; the reduction's backward
  error `D^2 u ||S||_F`), and `|acos x - acos y| <= (pi / sqrt 2) |x - y|^(1/2)`, so each sorted phase lies within
  `eps_theta = (pi / sqrt 2) e_c^(1/2)` (sorting moves no phase further than the largest error). Between two copies of a
  key with phase errors at most `eps_theta`, `|d - d'| <= 4 eps_theta d^(1/2) + 4 eps_theta^2`.

### Stake text (section 10, Cost; joins the feasible designer's count)

"The polar factor costs at most `7.99e7` multiply-adds a key at 9 inversions (`9 D^3`, two power estimates `4.42e6`,
`R^T R`, `R^T M` and Cholesky `1.18e7`); the eigenphases `5.2e6`; a comb by powers to 33, `32 D^3 = 2.26e8`."

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| BA | H5: eigen route errs as `kappa^2 u`; comb and G15 tolerances assume orthogonal `R` | `polar.c`: eigen route 2.8e-5 to 3.1e-4 at `2^20`, NaN at `2^30`; Newton 3.5e-11, orthogonal to 3.4e-14 | fixed in section 7: Newton with Byers-Xu scaling, `e_R` printed, comb bar of BA H5, phases' error carried into `d`; refusal at `2^44` |
| HO | H2: twin keys' `kappa` puts G15 and the comb red | `polar.c`, `polar2.c` on 14 twin-like keys (N = 256, 1024, 4096): Newton 4.9e-14 to 7.9e-14, eigen route up to 4.9e-8 | fixed in section 7 (route) and G15 (EXACT, prescribed arithmetic) |
| FE | H2: error above the tolerance from `kappa` near 3e5; refusal at 2^-32 or one-sided Jacobi | `sweep.out`; cost: one-sided Jacobi `3.3e8` to `7.3e8` a key, Newton `7.99e7` | fixed in section 7 by Newton (one-sided Jacobi breaks the cost cap: `1.9e14` on polar factors alone); refusal at numerical rank, `2^44` |

---

## BA H10 and HO H12. P10a convicted by the 64-sweep throw, not by a refused reconstruction

**Hole.** With the Jacobi sine negated the solver never converges; it throws at 64 sweeps, and by G10's letter the plant
is not convicted (BA H10, HO H12). D9 asks for the sine flipped in V's accumulation only.

**Checked.** The route of D9 above has no `V`: Newton forms `R` directly. The plant that converges and is refused by
the reconstruction test is the update with the transpose dropped, `X_(k+1) = (mu_k X_k + (mu_k X_k)^-1) / 2`, which is
the matrix sign iteration. `polar2.c`, plant 1, seed 9: it converged in 13, 13 and 15 inversions (cap 20) at `kappa` 1,
`2^10`, `2^20` and on two twin-like keys, and the residual refused it every time: `||skew(R^T M)||_F / ||M||_F` = 0.70,
6.2, 13.2 against `2^-40`, Cholesky failing at `2^10` and `2^20`. It is convicted only where `M` is not symmetric positive
definite (there the sign and the polar factor coincide), so its sector is counted.

### Stake text (replaces section 8, G10)

- **G10 the polar route, eigenphases and two combs.** On every key: the exit met within 20 inversions (else a throw, an
  error), `||R^T R - I||_F <= 2^-36`, `||skew(R^T M)||_F <= 2^-40 ||M||_F` and `sym(R^T M)` positive definite, 0 refusals
  among the gates' synthetic keys; and `|tr R^p - sum_j cos(p theta_j)| <= p^2 D^2 eps_64 + p D ||R^T R - I||_F` for
  `p = 1..33` (`8.9e-9` plus the orthogonality term at 33; measured at most 0.0041 of the bar on 61 synthetic keys).
  Plant P10a: the update without the transpose, `X_(k+1) = (mu_k X_k + (mu_k X_k)^-1) / 2`; it converges and its result
  is refused by the residual (measured `||skew(R^T M)||_F / ||M||_F` 0.70 to 13.2); G10 fails if no key is refused or if
  any key under the plant passes the residual test. Plant P10b: phases doubled (`cos(2 p theta)`), landing at `1.7e10`
  times the bar on G9's key at `p = 1`; G10 fails if it passes. Nonzero in: every key whose `M` is not symmetric positive
  definite (counted and printed before G10 runs); every `p`.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| BA | H10: P10a stopped by the throw, not the reconstruction | the route has no `V`; the transpose-dropped update converges in 13 to 15 inversions and is refused (skew 0.70 to 13.2 of `||M||_F`) | fixed in G10: P10a redefined on the route, convicted by the residual test |
| HO | H12: same, and no plant convicts the reconstruction bar | same check | fixed in G10, same text |

---

## BA H11. The Haar bound's hypothesis is the Haar law; `|tr R| > 12` left out

**Checked.** `haar_family.py`: `E (tr g)^16 = 15!! = 2,027,025` (exact at total order 16 <= 191), so
`P(|tr R| > 12) <= 2,027,025 / 12^16 = 1.096e-11`; by the fourth moment alone `3 / 12^4 = 1.45e-4`. Per comparison
`3 x 32^2 / 140^4 = 7.997e-6`. Under D1's counts: ORDER `713 x 7.997e-6 = 5.70e-3`, plus `23 x 1.1e-11 = 2.5e-10`;
RETURN `372 x 7.997e-6 = 2.97e-3`, plus `12 x 1.1e-11 = 1.3e-10`. The return condition: `|tr R| <= 12` gives
`def(1) <= 204`, a return `def(p) <= 51`, `tr R^p >= 141`, `tr R^p - eta_p >= 140`. Any return gives
`tr R^p >= D / 2 = 96`, `z >= (96 - 1) / sqrt 32 = 16.79`. 200 Haar keys (numpy, seed 20261221): none returns at any
`p` in 2..32; the largest `|tr R^p|` over `p = 1..32` is 16.35.

### Stake text (replaces section 6, the sentences from "**The Haar reference**" to "per comparison.")

**The Haar reference** `z(p) = (tr R^p - eta_p) / sqrt(p)` is printed and decides nothing (M-SPREAD-OF-A-DETERMINISTIC-
SERIES): a key's comb is deterministic given its fit. Any return implies `tr R^p >= D / 2`, so `z >= 95 / sqrt 32 = 16.8`.
The Haar reference bounds what a key with no structure would do; the reads construct its order condition, not its law.
Under Haar with `|tr R| <= 12` a return needs `tr R^p - eta_p >= 140`; the fourth moment `3 p^2` (exact, total order
`4 p <= D - 1`) bounds that by `3 x 32^2 / 140^4 = 8.0e-6` per comparison, and the sixteenth moment of `tr R`
(`15!! = 2,027,025`, exact at order 16 <= 191) bounds `P(|tr R| > 12)` by `1.1e-11` a key. On fitted keys a false return
is held by the 17 fits.

### Stake text (replaces in section 6, "Bars from counts", the sentences from "ORDER: 25 keys" to "family at most 0.0032.")

ORDER: 23 keys x 31 values of `p` = 713 comparisons; a Haar key's family is at most `713 x 8.0e-6 + 23 x 1.1e-11 =
0.0057`. RETURN: 12 writes x 31 lags = 372, at most `372 x 8.0e-6 + 12 x 1.1e-11 = 0.0030`. These are a Haar key's
families; on fitted keys a false return is held by the 17 fits.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| BA | H11: Haar families read as the reads' false-return level; `P(|tr R| > 12)` omitted | 16th moment `2,027,025 / 12^16 = 1.1e-11`; families 0.0057 (713) and 0.0030 (372); 200 seeded Haar keys, none returns | fixed in section 6: "a Haar key's families", the 16th-moment term added, "held by the 17 fits" |

---

## BA H12. "p is the nearest whole period" holds for one angle; slow planes decide several

**Checked.** `halfstep.py`: `def(p) / def(1) = sum_j w_j r_j(p)`, `w_j` proportional to `1 - cos theta_j`,
`r_j(p) = (1 - cos p theta_j) / (1 - cos theta_j)`. 89 planes at 24 degrees with 7 at 0.05 rad: `p* = 15`, ratio 0.2438;
88 with 8: `p* = 0`, ratio at 15 0.2818 (`def(1) = 15.236`); 91 at 72 degrees with 5 at 50: `p* = 5`, ratio 0.1038. The
one-angle inequality `1 - cos(phi / 2) >= (1 - cos phi) / 4` holds on `(0, pi]` (it is `2 sin^2(phi/4) >= 2 sin^2(phi/4)
cos^2(phi/4)`; grid minimum `-5.6e-17`, rounding). `slow.py`: with `96 - n` planes at 24 degrees and `n` at 0.05 rad,
`p* = 15` for `n <= 7`, 0 for `n >= 8`; at `n = 4` the ratio is 0.1348, at `n = 10` 0.3603 (0.115 and 0.110 from 1/4).
On fitted keys (`fitted_g13.py`, all 17 fits): 89 + 7 reads 15 on every fit, ratio in [0.2438, 0.2439]; 88 + 8 reads 0,
[0.2817, 0.2819]; 91 + 5 reads 5, [0.1038, 0.1038].

### Stake text (replaces section 6, the paragraph "**The half-step rule.**" up to "nearest whole period.")

**The half-step rule.** A key returns at `p` when `def(p) <= def(1) / 4` and `def_w(p) <= def_w(1) / 4`. Over the planes
of an orthogonal key, `def(p) / def(1)` is the mean of the planes' ratios `(1 - cos p theta_j) / (1 - cos theta_j)`,
weighted by `1 - cos theta_j`; the rule compares that weighted mean with 1/4. For a key of one angle `phi`,
`1 - cos(phi / 2) >= (1 - cos phi) / 4`, so a return lies within half a step of a whole number of turns and `p` is the
nearest whole period. For several angles a slow plane weighs `theta^2` at `p = 1` and `p^2 theta^2` at `p`, and slow
planes decide it: 89 planes at 24 degrees with 7 at 0.05 rad return at 15 (0.244), 88 with 8 at none (0.282 at 15), and
91 planes at 72 degrees with 5 at 50 degrees return at 5 with those five at 250 degrees (G13).

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| BA | H12: "nearest whole period" for many angles; slow planes | `halfstep.py`, `slow.py`, `fitted_g13.py` (17 fits): 15 / 0 / 5 as BA H12 says, fitted ratios within 1e-4 of paper | fixed in section 6 (weighted-mean wording) and G13 (the three cases) |

---

## HO H16. G13 names keys where its rules read states; the mixture has no proportion; TEXT lists 7, 14, 21, 28

**Checked.** (1) Line 394 says how G12's states are made; G13's are not made, so the 17 fits and the lag keys are
undefined on its inputs. (2) `halfstep.py`: with `n` planes at 72 degrees and `96 - n` at 120, `p* = 3` for `n <= 17`, 6
for `18 <= n <= 40`, 15 for `41 <= n <= 83`, 5 for `n >= 84` (HO H16's boundaries, confirmed); 48 and 48 give 15, its
nearest ratio before 15 lies 0.065 above 1/4. (3) TEXT: the chain designer checks the list (7, 14, 21, 28). Every case's
`p*` on paper (`halfstep.py`) and RETURN's least member on paper (`return_paper.py`, lag key `R^k`: `h(k) > 0` and
`def(k) <= def(1) / 4`), and on fitted keys (`fitted_g13.py`: 4,096 windows, 254 pairs each, the full fit and 16 group
fits, plane basis hidden by a Haar rotation; seeds `0x4B4231334731 + i`):

| case (96 planes) | `p*` paper | RETURN least, paper | fitted, 17 fits | ratio at `p*` |
|---|---|---|---|---|
| 24 degrees | 15 | 15 | not run (exact) | 0 |
| 24.5 degrees | 15 | 15 | 15 on all, [0.0950, 0.0951] | 0.095 |
| harmonics `2 pi k / 15`, plane `i` at `k = 1 + (i mod 7)` | 15 | 15 | not run (exact) | 0 |
| 48 at 120 and 48 at 72 degrees | 15 | 15 | 15 on all, [0.0000, 0.0000] | 0 |
| 72 degrees | 5 | 5 | not run (exact) | 0 |
| 120 degrees | 3 | 3 | not run (exact) | 0 |
| 23 degrees | 16 | 16 | 16 on all, [0.1224, 0.1226] | 0.122 (0.429 at 15) |
| harmonics `2 pi k / 13`, plane `i` at `k = 1 + (i mod 6)` | 13 | 13 | not run (exact) | 0 |
| 12 degrees | 30 | 30 | not run (exact) | 0 |
| 0.05 rad | 0 | 0 | not run | none (least 3.75 above) |
| 89 at 24 degrees, 7 at 0.05 rad | 15 | 15 | 15 on all, [0.2438, 0.2439] | 0.2438 |
| 88 at 24 degrees, 8 at 0.05 rad | 0 | 0 | 0 on all, [0.2817, 0.2819] | none (0.282 at 15) |
| 92 at 24 degrees, 4 at 0.05 rad | 15 | 15 | 15 on all, [0.1348, 0.1349] | 0.135 |
| 86 at 24 degrees, 10 at 0.05 rad | 0 | 0 | 0 on all, [0.3602, 0.3604] | none (0.360 at 15) |
| 91 at 72 degrees, 5 at 50 | 5 | 5 | 5 on all, [0.1038, 0.1038] | 0.104 |
| a Haar key | 0 | 0 | 200 seeded keys: none returns | none |

The 92 + 4 and 86 + 10 pair is added beside BA H12's: it sits 0.115 and 0.110 from 1/4, so S-RET's margin 0.05 holds;
BA H12's pair sits 0.006 and 0.032 from it and enters S-ORD (a whole-number read) only.

### Stake text (replaces section 8, G13)

- **G13 the period reads on synthetic inputs.** States made as G12's: 4,096 windows of 256 positions, `x_0` Gaussian,
  `x_(t+1) = R x_t + 2^-8 e_t`, `D = 192`, seed `0x4B42473133535441`; each key `R` is 96 planes, its basis turned by one
  Haar rotation (G8's sampler). ORDER and RETURN read the pooled lag-1 key and the lag keys with their 17 fits, as on a
  write. ORDER must read `p* = 15` and RETURN least member 15 on: 24 degrees; 24.5 degrees; harmonics `2 pi k / 15` with
  plane `i` at `k = 1 + (i mod 7)`; 48 planes at 120 degrees and 48 at 72 (`p* = 15` for 41 to 83 planes at 72); 89 planes
  at 24 degrees with 7 at 0.05 rad; 92 at 24 degrees with 4 at 0.05 rad. `p* = 5` (least member 5) on 72 degrees and on
  91 planes at 72 degrees with 5 at 50; 3 on 120 degrees; 16 on 23 degrees; 13 on harmonics `2 pi k / 13` with plane `i`
  at `k = 1 + (i mod 6)`; 30 on 12 degrees; 0 (NO-PERIOD, NO-RETURN) on a Haar key, on 0.05 rad, on 88 planes at 24
  degrees with 8 at 0.05 rad and on 86 with 10. DEPTH reads 12 depth keys fitted from states `x_(w+1,t) = K_w x_(w,t) +
  2^-8 e`, same windows: `K_w` two keys alternating must read DEPTH-2; a Haar key per step DEPTH-NOT-2(0); a 3-cycle
  DEPTH-NOT-2(3). POSITION: rows `cos(2 pi t / 15) u + 0.1 g_t` must read WPE-PERIOD(15); Gaussian rows WPE-NO-PERIOD.
  TEXT: a 7-byte word repeated with 10 % of bytes redrawn must read TEXT-PERIOD(7, 14, 21, 28); drawn bytes
  TEXT-NO-PERIOD. Plant P13: the DFT's frequency taken as `1 / (p + 1)`; G13 fails if the cosine table still reads 15.
  Nonzero in: every `p`.

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| HO | H16: keys not states; mixture without proportion; TEXT's list | mixture boundaries 17 / 40 / 83 confirmed; 16 cases on paper (ORDER and RETURN) and 9 on fitted keys over 17 fits | fixed in G13: states as G12's with a seed, 48/48, every case's word stated; TEXT list (7, 14, 21, 28) for the chain designer |

---

## SN N6. G15 does not compare the twin keys

**Checked.** Draft lines 418-421: G15's list holds V6D's keys and G12's sets, no twin. Under D9's route the twin keys
err as the real keys do (4.9e-14 to 7.9e-14 measured, `kappa_F` up to 1.0e6), so no separate tolerance is needed: the
sheet prescribes the arithmetic and G15 is EXACT on every quantity.

**Why EXACT and not a tolerance.** Every quantity is made of `+ - * /`, `Math.sqrt` (correctly rounded) and `Math.acos`,
`Math.cos`, `Math.log`, `Math.sin` (V8's port of fdlibm: a fixed function of the input in one Node binary). With every
sum's order, the pivot rule, the exit and the scaling prescribed, two correct instruments agree in every bit, as
GW-INFER-1's sheet made the forward pass agree. A tolerance of the route's bound would admit a reordered sum the sheet
forbids. D9's derived alternative, for a sheet that leaves the route open: keys within `e_R + e_R'`, traces within
`p sqrt(D) (e_R + e_R') + 2 p^2 D^2 eps_64`, `m` within `(e_A + e_A' + e_B + e_B') / sqrt(D)`, `d` within
`4 eps_theta d^(1/2) + 4 eps_theta^2` with `eps_theta` from `e_c` of both copies, plus the accumulation term of G17
below when the sums' order differs.

### Stake text (replaces section 8, G15)

- **G15 the second instrument.** On V6D's keys at writes 1, 6 and 12, their twin keys, and G12's sets, the blind
  author's quantities equal the instrument's bit for bit: keys, `det`, `kappa_est`, `e_R`, traces and weighted traces,
  sorted eigenphases, `m`, `d`, units and shares, every printed number; answer words; EXACT. The sheet prescribes every
  sum's order, the polar route (section 7) step for step, the eigenphase route, and the functions `Math.sqrt`,
  `Math.acos`, `Math.cos`, `Math.sin`, `Math.log` of the Node binary whose sha256 G0 records, so two correct instruments
  differ in no bit. Plant P15: `m` with `tr(A B)` for `tr(A^T B)`; G15 fails if it passes. Nonzero in: every
  non-symmetric pair (count printed).

### Stake text (joins section 9, the sheet's box, after "Haar draws and moments,")

the polar route, the eigenphase route and every sum's order as section 7 states them, the twin keys,

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| SN | N6: G15 does not compare the twin keys | lines 418-421; twin-like keys under the route err 4.9e-14 to 7.9e-14 | fixed in G15: twin keys added; every quantity EXACT under the prescribed arithmetic |

---

## RE H8 basis row: G17's tolerance

**Checked.** Under `x' = Q x`, `M' = Q M Q^T`, `R' = Q R Q^T`, `Sigma_a' = Q Sigma_a Q^T` exactly, so `det`, `kappa`,
`tr R^p`, `tr(R^p Sigma_a) / tr Sigma_a`, the phases, `m`, `d`, `def` and `def_w` are invariant and the keys covariant.
In f64 they differ by the rounding of `Q x` (each entry within `gamma_D |Q| |x|`, so a state moves by at most
`gamma_D sqrt(D) ||x||`), by the accumulation of `M` (each entry within `gamma_n` of the sum of absolute terms, `n` the
longest chain of additions), and by the route on each copy. A copy kept in f32 would add `2^-24` relative to every state,
`kappa x 6e-8` to a key: the copy stays in f64. The bound per key: `||M' - Q M Q^T||_F <= t_M`, and Li's bound with
`sigma_n + sigma_(n-1) >= 2 / ||M^-1||_F` carries it to `R`. With the draft's sums in window and position order,
`n = 4,096 x 254 = 1,040,384` and `2 gamma_n + 2 sqrt(D) gamma_D = 2.3e-10 = 2^-32.0`; with each window's sum over its
positions added by a pairwise tree over windows (the group fits are its subtrees, the full fit its root, as D12h's "full
fit as the sum of the 16 group fits" takes it), `n = 254 + 12 + 2` and the factor is `6.5e-13 = 2^-40.5`. For a signal
key (`y` near `R x`) `S_M / ||M||_F` is about `sqrt(D)`, so `t_R` is about `3e-9 kappa_F` in window order and `9e-12
kappa_F` with the tree. RE H8's remark that G17 also convicts P15's `tr(A B)` is wrong: `tr(Q A Q^T Q B Q^T) = tr(A B)`,
so the plant is as invariant as the correct `m`. G17 gets a plant of its own, a basis-dependent step.

### Stake text (new gate after G16, section 8)

- **G17 one change of basis.** A copy of V6D's states at writes 1, 6 and 12 is conjugated by one fixed Haar rotation `Q`
  (G8's sampler, seed `0x4B42473137524F54`) and kept in f64: `x' = Q x`, each sum in index order from `+0.0`. Every key,
  twin key and quantity is computed on the copy as on the original. Keys covariant: `||R' - Q R Q^T||_F <= t_R`. Invariant
  within their tolerances: `det` (EXACT), `kappa_est` (relative `t_M ||M^-1||_F`), `tr R^p` within `p sqrt(D) t_R +
  2 p^2 D^2 eps_64`, `def_w(p)` within `D (p t_R + 2 t_S / tr Sigma_a)`, `m` within `(t_A + t_B) / sqrt(D)`, `d` within
  `4 eps d^(1/2) + 4 eps^2` with `eps = (pi / sqrt 2) (t_R + 2 D^2 u sqrt(D))^(1/2)`. Answer words EXACT, except a word
  whose deciding quantity lies within its tolerance of its bar in either copy (section 6's rule for such words). The
  tolerances, per key, from printed quantities: `t_M = (2 gamma_(n_M + 2) + 2 sqrt(D) gamma_D) S_M`, `S_M` the sum over
  the fit's pairs of `(||y|| + ||mu_b||)(||x|| + ||mu_a||)`, `n_M` the longest chain of additions in the fit's sums,
  `gamma_k = k u / (1 - k u)`; `t_R = e_R + e_R' + ||M^-1||_F t_M + 2 sqrt(D) gamma_D` (the last term forms `Q R Q^T`);
  `t_S` is `t_M` for `Sigma_a`. Plant P17: before each key, every coordinate of the states divided by its rms over the
  fit (a per-axis scaling, not covariant); G17 fails if it passes. Nonzero in: every key whose coordinates' rms differ by
  more than its `t_R` (count printed before G17 runs).

| lens | the hole, in a few words | checked how | action |
|---|---|---|---|
| RE | H8 (basis row): no gate shows the basis invariance; G17's tolerance | invariance and covariance by algebra; rounding of `Q x` and of the sums bounded (`2^-32.0` in window order, `2^-40.5` with the tree); `tr(AB)` is conjugation invariant | fixed: G17 with per-key tolerances from printed quantities and plant P17; RE H8's P15 remark corrected |

---

## Pre-review entries (replace S-ORD, S-RET, S-PROC, S-COMB, S-HAAR in section 19)

```
{"kind": "stake", "id": "S-ORD", "quantity": "p*, the least p in 2..32 at which a stationary key returns (0 for none)", "margin": 0.4, "margin_reason": "p* is a whole number and the bars sit on half-integers", "regions": [{"name": "NONE", "hi": 1.5}, {"name": "OTHER-LOW", "lo": 1.5, "hi": 14.5}, {"name": "FIFTEEN", "lo": 14.5, "hi": 15.5}, {"name": "OTHER-HIGH", "lo": 15.5}], "separates": [["k24", "k23"], ["k24", "k72"], ["k24", "haar"], ["mix", "k120"], ["k24", "h13"], ["s7", "s8"], ["k24", "m91"]], "table": [{"hypothesis": "k24", "label": "96 planes at 24 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "k245", "label": "24.5 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "h15", "label": "harmonics 2 pi k / 15, k = 1 + (i mod 7)", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "mix", "label": "48 planes at 120 and 48 at 72 degrees", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "s7", "label": "89 at 24 degrees, 7 at 0.05 rad", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "s4", "label": "92 at 24 degrees, 4 at 0.05 rad", "reads": 15, "expect": "FIFTEEN"}, {"hypothesis": "k72", "label": "72 degrees", "reads": 5, "expect": "OTHER-LOW"}, {"hypothesis": "m91", "label": "91 at 72 degrees, 5 at 50", "reads": 5, "expect": "OTHER-LOW"}, {"hypothesis": "k120", "label": "120 degrees", "reads": 3, "expect": "OTHER-LOW"}, {"hypothesis": "h13", "label": "harmonics 2 pi k / 13, k = 1 + (i mod 6)", "reads": 13, "expect": "OTHER-LOW"}, {"hypothesis": "k23", "label": "23 degrees", "reads": 16, "expect": "OTHER-HIGH"}, {"hypothesis": "k12", "label": "12 degrees", "reads": 30, "expect": "OTHER-HIGH"}, {"hypothesis": "haar", "label": "a Haar key", "reads": 0, "expect": "NONE"}, {"hypothesis": "slow", "label": "0.05 rad", "reads": 0, "expect": "NONE"}, {"hypothesis": "s8", "label": "88 at 24 degrees, 8 at 0.05 rad", "reads": 0, "expect": "NONE"}, {"hypothesis": "s10", "label": "86 at 24 degrees, 10 at 0.05 rad", "reads": 0, "expect": "NONE"}]},
{"kind": "plant", "id": "G13-k24", "stake": "S-ORD", "lands": 15, "must": "FIFTEEN"},
{"kind": "plant", "id": "G13-k23", "stake": "S-ORD", "lands": 16, "must": "OTHER-HIGH"},
{"kind": "plant", "id": "G13-s8", "stake": "S-ORD", "lands": 0, "must": "NONE"},
{"kind": "stake", "id": "S-RET", "quantity": "def(15) / def(1) on a lag key", "margin": 0.05, "margin_reason": "the half-step rule's bar 1/4 against the nearest paper ratios: 92 + 4 slow planes 0.135, 86 + 10 0.360, 24.5 degrees 0.095, 23 degrees 0.429; 17 fits moved them by at most 2e-4", "regions": [{"name": "RETURNS", "hi": 0.25}, {"name": "NONE", "lo": 0.25}], "separates": [["carrier", "haar"], ["k245", "k23"], ["s4", "s10"]], "table": [{"hypothesis": "carrier", "label": "return carrier B_(t mod 15) x0", "reads": [0.0, 0.01], "expect": "RETURNS"}, {"hypothesis": "k245", "label": "24.5 degrees", "reads": 0.095, "expect": "RETURNS"}, {"hypothesis": "s4", "label": "92 at 24 degrees, 4 at 0.05 rad", "reads": [0.1348, 0.1349], "expect": "RETURNS"}, {"hypothesis": "s10", "label": "86 at 24 degrees, 10 at 0.05 rad", "reads": [0.3602, 0.3604], "expect": "NONE"}, {"hypothesis": "k23", "label": "23 degrees", "reads": 0.429, "expect": "NONE"}, {"hypothesis": "haar", "label": "a Haar lag key", "reads": [0.8, 1.2], "expect": "NONE"}]},
{"kind": "plant", "id": "G12-ret", "stake": "S-RET", "lands": 0.005, "must": "RETURNS"},
{"kind": "plant", "id": "G13-s10", "stake": "S-RET", "lands": 0.360, "must": "NONE"},
{"kind": "stake", "id": "S-PROC", "quantity": "max |R - R0| on noise-free pairs (G9)", "margin": 1e-12, "margin_reason": "Newton with Byers-Xu scaling recovered R0 to 8.9e-16 (polar2.c, G9 case, seed 3); the plant sits at 0.8135", "regions": [{"name": "PASS", "hi": 8.2e-12}, {"name": "FAIL", "lo": 1e-06}], "separates": [["correct", "transposed"]], "table": [{"hypothesis": "correct", "label": "the polar route of section 7", "reads": [0, 1e-14], "expect": "PASS"}, {"hypothesis": "transposed", "label": "R^T returned, 24-degree planes", "reads": 0.8135, "expect": "FAIL"}]},
{"kind": "plant", "id": "P9", "stake": "S-PROC", "lands": 0.8135, "must": "FAIL"},
{"kind": "stake", "id": "S-COMB", "quantity": "max over p = 1..33 of |tr R^p by powers - sum cos(p theta)| / (p^2 D^2 eps_64 + p D ||R^T R - I||_F)", "margin": 0.5, "margin_reason": "the ratio measured at most 0.0041 on 61 synthetic keys (kappa 1 to 2^44, twin-like keys); the doubled phases land above 1.7e10", "regions": [{"name": "PASS", "hi": 1.0}, {"name": "FAIL", "lo": 1000.0}], "separates": [["correct", "doubled"]], "table": [{"hypothesis": "correct", "label": "phases as computed", "reads": [0, 0.005], "expect": "PASS"}, {"hypothesis": "doubled", "label": "cos(2 p theta) on G9's key at p = 1", "reads": [1.7e10, 6e12], "expect": "FAIL"}]},
{"kind": "plant", "id": "P10b", "stake": "S-COMB", "lands": 1.7e10, "must": "FAIL"},
{"kind": "stake", "id": "S-HAAR", "quantity": "z of the mean of tr R over 4,000 draws", "margin": 0.4, "margin_reason": "a normal z over 4,000 draws: |z| <= 3.0 holds on all 16 tests with probability 0.957; between 3.0 and 3.4205 the gate passes", "regions": [{"name": "PASS", "lo": -3.4205, "hi": 3.4205}, {"name": "FAIL-LOW", "hi": -3.4205}], "separates": [["haar", "no-sign-fix"]], "table": [{"hypothesis": "haar", "label": "sign fix", "reads": [-3.0, 3.0], "expect": "PASS"}, {"hypothesis": "no-sign-fix", "label": "no sign fix (mean -7.79)", "reads": [-560, -420], "expect": "FAIL-LOW"}]},
{"kind": "plant", "id": "P8", "stake": "S-HAAR", "lands": -493, "must": "FAIL-LOW"},
```

Notes on the five. S-ORD: BA H12's three cases and the margin-safe pair join; the read is a whole number, so BA H12's
pair (0.006 and 0.032 from 1/4 in ratio) is safe here (17 fits moved the ratio by at most 2e-4). S-RET: the margin 0.05
now has two slow-plane rows at 0.115 and 0.110 from the bar. S-PROC: the route renamed; the plant is `R^T` (the
transposed polar factor), as draft 1's `V U^T`. S-COMB: the quantity is the ratio to the per-key bar of D9, since the bar
moves with `p` and the orthogonality defect; draft 1's absolute 1e-8 is replaced. S-HAAR: draft 1's correct row read
[-2.5, 2.5], which a correct sampler leaves with probability 0.012 a test and 0.18 over 16; [-3.0, 3.0] is left with
probability 0.0027 a test and 0.043 over 16, and the region PASS runs to 3.4205 (family 0.01 over 16 two-sided tests).

---

## Every derived number

| name | value | how |
|---|---|---|
| polar route cost a key, `P` | 7.99e7 (9 inversions), 7.28e7 (8) | `9 D^3 + 2 x 30 x 2 D^2 + D^3/2 + D^3 + D^3/6`, D = 192 |
| eigenphase cost a key, `PHI` | 5.2e6 | `2 D^3 / 3 = 4.72e6` + implicit QL at most 4e5 |
| comb by powers to 33 | 2.26e8 | `32 D^3` |
| one-sided Jacobi a key | 3.3e8 to 7.3e8 | 10 to 30 sweeps x 18,336 pairs x `3D`, plus 1.45e5 to 2.7e5 rotations x `8D` (`sweep.out`) |
| Newton inversions, worst | 9 | `run3.out`, 61 keys, `kappa` 1 to `2^44`, twin-like keys |
| Newton error envelope | `(4 D + kappa) u`; worst ratio 0.62 `kappa u` | `run3.out` against long double reference |
| eigen route error at `2^20`, `2^25` | 3.1e-4, 0.17 | `sweep.out`, seeds 1 to 3 |
| orthogonality, residual (route) | at most 3.42e-14 = `2^-44.7`; `2.66e-15 ||M||_F` = `2^-48.4` | `run3.out` |
| orthogonality bar | `2^-36` | evaluation floor `gamma_D D = 4.09e-12 = 2^-37.8` |
| residual bar | `2^-40 ||M||_F` | evaluation floor `gamma_D sqrt(D) = 2.95e-13 = 2^-41.6` |
| refusal bar | `kappa_est > 2^44` | LAPACK rank bar `2^52 / 192 = 2.35e13 = 2^44.4` |
| route at the bar | 9.8e-5 error, 9 inversions | `polar2b 0 44 1 1024 20 0 1` |
| comb ratio worst | 0.0041 | `run3.out`, `p = 1..33` |
| P10a residual | 0.70, 6.2, 13.2 of `||M||_F`; 13 to 15 inversions | `run3.out`, plant 1, seed 9, `kappa` 1, `2^10`, `2^20` |
| P10b land | 46.93, ratio 1.7e10 | `192 (cos 24 - cos 48)` over `192^2 eps_64 + 192 x 2^-36` |
| G9 recovery | 8.9e-16 | `polar2b 4 0 3`, 4,096 Gaussian `x`, `y = R0 x` in f64 |
| twin-like key errors | 4.9e-14 to 7.9e-14 | 14 keys, N = 256, 1024, 4096 |
| acos Hölder constant | `pi / sqrt 2 = 2.2214` | `|acos 1 - acos(-1)| / sqrt 2`; random check 2.18 |
| `d` tolerance form | `4 eps d^(1/2) + 4 eps^2` | Cauchy-Schwarz on `mean (a_j + e_j)^2 - mean a_j^2`, `|e_j| <= 2 eps` |
| `P(|tr R| > 12)` | 1.096e-11 | `15!! / 12^16` |
| fourth-moment term | 1.45e-4 | `3 / 12^4` |
| per comparison | 7.997e-6 | `3 x 32^2 / 140^4` |
| ORDER family | 0.0057 | `713 x 7.997e-6 + 23 x 1.1e-11` |
| RETURN family | 0.0030 | `372 x 7.997e-6 + 12 x 1.1e-11` |
| least `z` of a return | 16.79 | `(96 - 1) / sqrt 32` |
| mixture boundaries | 3 for `n <= 17`, 6 for 18..40, 15 for 41..83, 5 for `n >= 84` | `halfstep.py` |
| slow-plane boundary | 15 for `n <= 7`, 0 for `n >= 8` | `slow.py` |
| BA H12 ratios | 0.2438, 0.2818, 0.1038 | `halfstep.py`; fitted ranges in `fitted_g13.out` |
| G17 accumulation factor | `2^-32.0` (window order), `2^-40.5` (tree) | `2 gamma_n + 2 sqrt(D) gamma_D`, `n` = 1,040,384 or 268 |
| S-HAAR coverage | 0.957 over 16 tests at 3.0 | `(1 - 0.0027)^16` |

## What I assume from the other designers

- Logic: a rule for a word whose deciding quantity lies within its tolerance of its bar (G17's words; G15 is EXACT and
  needs none).
- Feasible: the count of polar factors (570,198) and of phase keys; my `P` and `PHI` replace its placeholders (`P = 1e8`
  gives 9.54e13; `P = 8.0e7` lowers that by `1.1e13` to `8.4e13`). Whether sums run in window order or by the pairwise
  tree over windows is theirs; the tree costs nothing and tightens G17 by `2^8.5`.
- Chain: TEXT's list (7, 14, 21, 28) on G13's control.
- Schedule: DEPTH on G13's states is read with the schedule rule's lags and bar.

## What in DECISIONS.md I found wrong

1. **D9, P10a.** "Flipping the sine in V's accumulation" presumes a Jacobi route. The route that meets the cost cap is
   Newton (one-sided Jacobi `3.3e8` to `7.3e8` a key, `1.9e14` or more on the plan's polar factors alone; Newton
   `7.99e7`), and it forms no `V`. P10a becomes the update with the transpose dropped, which converges and is refused by
   the residual test (G10 above).
2. **D12u through RE H8.** G17 does not convict P15: `tr(Q A Q^T Q B Q^T) = tr(A B)`, so `m` read with `tr(A B)` is as
   invariant as `m` read with `tr(A^T B)`. G17 needs its own basis-dependent plant (P17, per-axis scaling).
3. **D9, G15.** D9 asks for tolerances from the route's bound; with the sheet prescribing the route and every sum's order
   (D9's own option) the bound is not needed and G15 is EXACT, which is the stronger test. The derived tolerances are
   given above for a sheet that leaves the route open.
4. **Draft 1's S-HAAR row** reads [-2.5, 2.5] for a correct sampler, which a correct sampler leaves with probability
   0.18 over the 16 tests; replaced.
