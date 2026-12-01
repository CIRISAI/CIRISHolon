# ORDER_LIMIT1 results: the strong-washout limit of the order coefficient

Stake `ORDER_LIMIT1_STAKE.md` (6ff9fb5d), tests `engine/crates/holon-unify/tests/order_limit.rs` (210eb45e, before the module), code `engine/crates/holon-unify/src/order_limit.rs`. Every engine number used is at K <= 46; the K = 50 to 60 stake was not read. `cargo test -p holon-unify`: 16 order-limit tests and the 8 existing tests pass (debug build, 38 s).

## Result

**c_inf = 1, for every flavour mix p strictly between 0 and 1. It is not 3/8.**

The maximum over the reader's rate is

```
c_max(K) = max_x  x F'(x)/F(x),   F(x) = Tr/Tr0 = 1 + r x e^{-x} [ Lambda - ln x + Ei(x) ],   x = 2 p (1-p) kappa zf
Lambda(K) = (K/2) Int A0 (1 - e^{-Int_z W}) dz - gamma  ~  ln zf + (1/3) ln K + C0/2 - gamma,   C0 = -1.2399
c_max = 1 - 2/sqrt(Lambda + gamma) + O(1/Lambda)   as Lambda -> infinity
```

`p` enters only through `x`, a rescaling of kappa, so `c_max` does not depend on `p` at this order; the five banked p = 0.3 values differ from p = 0.5 by 0.012 at K = 8 and 0.0012 at K = 46, which is the second-order zone term that the formula drops. The limit is reached because the log-slope of the yield in kappa is the slope of a flux that grows like `ln K`: `Lambda ~ (1/3) ln K + ln ln K`. The five banked values are a slow climb, not a plateau, and 3/8 is a point on the way:

| K | 8 | 12 | 20 | 30 | 46 | 50 | 60 | 100 | 261 | 1e3 | 1e4 | 1e6 | 1e9 | 1e12 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| c_max (p = 0.5) | 0.3158 | 0.3259 | 0.3358 | 0.3427 | 0.3495 | 0.3508 | 0.3537 | 0.3613 | **0.3750** | 0.3928 | 0.4200 | 0.4639 | 0.5126 | 0.5490 |

c_max passes 3/8 at K = 260.9, 0.4 at K = 1.78e3, 0.5 at K = 1.34e8. In the closed form it reaches 0.75 at ln K = 146, 0.9 at ln K = 1112, 0.99 at ln K = 1.2e5.

**Verdicts (stake):** route D: **D2**, the limit is a candidate of the list, namely 1; route F: **F2**, 3/8 lies inside the band of the power-in-K fit (P: c_inf = 0.3707, band [0.3621, 0.3881]) and outside the band of the power-in-ln-K fit (L: c_inf = 0.4248, band [0.3971, 0.6076]). The derivation stands; the P fit's agreement with 3/8 is the fit form, not the limit: the P form forces a plateau that the logarithm does not have.

**What p would give 3/8:** none. c_inf(p) = 1 identically, so no p makes the limit 3/8. At finite K, p moves c_max by less than 0.012 (K = 8) and less than 0.0014 (K = 46).

**Predictions at the blinded rungs, from the formula alone (no engine number at K above 46 was read or run):** c_max(50) = 0.3508, c_max(55) = 0.3523, c_max(60) = 0.3537 at p = 0.5, accurate to about the formula's error at K = 46 (0.0005); about 0.001 lower at p = 0.3.

## Derivation

The walk is linear in `(A, B, X) = (N_pp, N_qq, N_pq)`. With `s2 = 2 sqrt(p(1-p))`, `c2 = 2p - 1` and the flavour coherence `o = (s2/2)(A - B) + c2 X`, its continuum limit is

```
A' = g - W A - kappa s2 o        B' = kappa s2 o        X' = -(W/2) X - kappa c2 o
```

(`rop` in `walk.rs` is `y -> y - (1 - e^{-kappa h}) u (l.y)` with `l.u = 1`, `u = (s2, -s2, c2)`: it damps `o`, keeps the trace and the flavour-diagonal part.)

1. **The source is the washout.** `-N_eq' = z^2 K1/2` and `W = K z^3 K1/4`, so with the heavy neutrino on its equilibrium (lag of relative size `1/(K z)`, exponentially small at the freeze-out) `g = W a`, `a(z) = 2/(K z)`, exactly, at every z.
2. **The unread yield.** At kappa = 0, `A = a` while the washout is strong and `Tr0 = Int g e^{-Int_z W} dz = <a>_rho`, with `rho(z) = W e^{-Int_z W}`, the density of the freeze-out position (unit mass, mean `zf`, variance about 3). Defining `zbar = 2/(K Tr0)`: `Tr0 = 2/(K zbar)`, `zbar = z_B + gamma` to leading order, `z_B` the point where `W = 1`.
3. **The reader moves the plateau into the unwashed direction.** For `W >> 1`, `A` and `X` relax at once: `A = (g - kappa s2 o)/W`, `X = -2 kappa c2 o/W`, `o = (s2/2)(A - B) + O(kappa/W)`. The `1/W` pieces drop out of the equation for `B`, leaving
   `B' = lambda (a - B)`, `lambda = kappa s2^2/2 = 2 kappa p (1-p)`.
   What survives is the flux `lambda a = 2 lambda/(K z)`: per unit `ln z` it does not fall as the washout strengthens.
4. **First order in the reader across the freeze-out zone** (every dropped term is second order in kappa times the zone). Tracking `A -> A0 + A1`, the correction to the trace is `T1' = -W A1`, and with `A1' = -W A1 - kappa s2 o` this integrates, by parts in `Int_z W`, to
   `Tr = Tr0 + Int B'(z) (1 - e^{-Int_z W}) dz = Tr0 + <B>_rho`.
   A check on the zone: for `W = e^{-(z - z_B)}`, `Int_0^inf e^w E1(w) dw` diverges as `ln w_m + gamma` at large `w`, which is the plateau's `ln` (matching) and shifts the end of the plateau by gamma: `z_f = z_B + gamma`.
5. **The flux is a logarithm of K.** `B(z) = lambda Int A0 e^{-lambda (z - z')} dz'` with `A0 = a` for `z >> K^{-1/3}`. Below that, the heavy neutrino lags and `A` is not yet on the plateau; in `s = K^{1/3} z` the early system `d delta/ds = -s^2 delta/2 + s/2`, `dA/ds = s^2 delta/2 - s^2 A/4` is K-free, `A -> 2/s + 12/s^4`, and `Int_0^S A ds = 2 ln S + C0` with `C0 = -1.2399` (RK4, `early_constant`). So `Int A0 dz = (2/K)(ln z + (1/3) ln K + C0/2)`: the logarithm of K is `(1/3) ln K`.
6. **Closing the integral.** `<B>_rho` with the zone averaged to a point `zf` gives
   `Tr/Tr0 = 1 + r x e^{-x} [Ei(x) - gamma - ln lambda' + ...]`, which is `F` above with `Lambda = ln zf + (1/3) ln K + C0/2 - gamma` and `r = zbar/zf` (the first Jensen correction of `<1/z>`). `Lambda` is computed in `plateau()` by quadrature of the kappa = 0 system with exact Bessel functions (the plateau flux `K/2 Int A0 (1 - e^{-Int W}) dz`), and in closed form by `lambda_closed` (`z_B` from `W = 1`).
7. **The maximum.** `c = x F'/F`, `x F' = r x [ e^{-x}(1 - x) H + 1 - e^{-x} ]`, `H = Lambda - ln x + Ei(x)`. For large `Lambda`, `F ~ 1 + L x - L x^2` with `L = Lambda + gamma`, so `c ~ (1 - x) u/(1 + u)`, `u = L x`, maximal at `u = sqrt(L)`: `c_max = 1 - 2/sqrt(L)`. `L -> infinity` as `(1/3) ln K + ln ln K`, hence `c_inf = 1`, independent of `p` because `p` only scales `x`.

The review note's cancellation is visible in step 3: the `kappa/W` terms of `A` and `X` do not reach `B'`. The term that carries `c` is `lambda g/W`, which is `O(1/K)`, not `O(1/W)`, and sums to a logarithm.

## Comparison, K = 8 to 46 (`print_the_table_for_the_results_file`)

| K | p | banked c_max | formula | formula - banked | bound `0.15/zbar` | banked kappa@max | formula kappa@max | zbar | zf | Lambda (quadrature) | Lambda (closed) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 8 | 0.5 | 0.30665 | 0.31577 | +0.00912 | 0.0254 | 0.1827 | 0.1686 | 5.899 | 6.573 | 1.585 | 1.220 |
| 8 | 0.3 | 0.29458 | 0.31577 | +0.02119 | 0.0254 | 0.2112 | 0.2007 | | | | |
| 12 | 0.5 | 0.32150 | 0.32591 | +0.00441 | 0.0226 | 0.1545 | 0.1441 | 6.652 | 7.174 | 1.778 | 1.479 |
| 12 | 0.3 | 0.31415 | 0.32591 | +0.01176 | 0.0226 | 0.1824 | 0.1716 | | | | |
| 20 | 0.5 | 0.33381 | 0.33579 | +0.00197 | 0.0200 | 0.1288 | 0.1221 | 7.492 | 7.900 | 2.006 | 1.774 |
| 20 | 0.3 | 0.33005 | 0.33579 | +0.00573 | 0.0200 | 0.1539 | 0.1454 | | | | |
| 30 | 0.5 | 0.34165 | 0.34269 | +0.00104 | 0.0185 | 0.1136 | 0.1088 | 8.109 | 8.459 | 2.183 | 1.993 |
| 30 | 0.3 | 0.33943 | 0.34269 | +0.00326 | 0.0185 | 0.1363 | 0.1295 | | | | |
| 46 | 0.5 | 0.34903 | 0.34954 | +0.00051 | 0.0172 | 0.1010 | 0.0975 | 8.729 | 9.034 | 2.369 | 2.213 |
| 46 | 0.3 | 0.34777 | 0.34954 | +0.00177 | 0.0172 | 0.1213 | 0.1160 | | | | |

Banked column: `FRAME_COEFF.md` table 4. The error at p = 0.5 halves at every rung (0.0091, 0.0044, 0.0020, 0.0010, 0.0005); the p = 0.3 error is 2 to 3.5 times larger because the dropped `c2^2` zone term is zero at p = 0.5. All ten values lie inside the bound. The kappa at the maximum is reproduced to 8 % at K = 8 and 3.5 % at K = 46 (bound `0.5/zbar`). The closed `Lambda` runs 0.36 below the quadrature at K = 8 and 0.16 below at K = 46: the early universal system has relative corrections of order `K^{-2/3}` that the K-free constant `C0` does not carry.

Other checks. First-order Born with the exact `A0` from the walk's source against the walk's `Tr_sym/Tr0` at kappa = 0.089, p = 0.5: relative difference 0.7 % (K = 10), 0.35 % (K = 30), 0.26 % (K = 46), growing with kappa (1.9 % at kappa = 0.28, K = 10). The unread yield from the quadrature against the walk's `Tr0`: within 2.2e-3 at K = 46 and less at the lower rungs; the quadrature is converged to 2e-4 (the 8000-point grid of the walk carries the difference). Plants: P1 (the plateau flux restricted to the freeze-out zone) misses every banked value by more than the bound; P2 (`lambda = 2 kappa` in place of `2 kappa p (1 - p)`) leaves `c_max` unchanged to 1e-8 and moves `kappa@max` by exactly the weight ratio.

## Route F (fit on K <= 46, p = 0.5, rule of the stake)

| form | full fit c_inf | a | s | band over the 6 fits |
|---|---|---|---|---|
| P: c_inf - a/K^s | 0.3707 | 0.2255 | 0.607 | [0.3621, 0.3881] (width 0.026) |
| L: c_inf - a/(ln K)^s | 0.4248 | 0.1997 | 0.719 | [0.3971, 0.6076] (width 0.21) |

3/8 is inside P and outside L: F2. The power-law form puts the limit within 0.004 of 3/8 and the logarithmic form well above it; the derivation says the logarithmic form is the right one. The first K where they separate cleanly: the formula has c_max = 0.375 at K = 261, and the P fit has c(261) = 0.3707 - 0.2255/261^0.607 = 0.3630; the two differ by 0.012 there and by 0.026 at K = 1e3 (P: 0.3673, formula 0.3928).

## Normalisation notes

`c = d ln Tr_sym/d ln kappa` is used as banked (`CONST_TAU_WALK.md` S1). Test-only choices recorded: the `Tr0` match to the walk is 3e-3 (the walk's grid error at K = 46 is 2.2e-3, found after the first run, with a convergence test of the quadrature); the series test allows `3/L` for the `O(1/L)` term; the first draft of the series test used `1 - 2 sqrt(2/L)`, a slip of mine in step 7, found by the test and corrected to `1 - 2/sqrt(L)`. The stake's bound `0.15/zbar` and its plants were not changed.
