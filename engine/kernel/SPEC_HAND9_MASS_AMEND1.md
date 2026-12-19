# SPEC_HAND9_MASS amendment 1: forms 3 and 5 with the strength within the read; their codes; G-IN1's bar

Committed alone, before any code. Contract amended: `SPEC_HAND9_MASS.md` (51f688d2), on `hand1/hand9-kernels` at
a823b253. It is the amendment `HAND_CARRIER1_STAKE.md` section 9 item 4 asks for (read 4, B1b): HAND-9's forks gain
forms 3 and 5 with the strength within the read, `K_b(lambda, k)` and `Gamma(lambda, k)` of `CompoundKeep.lean`, their
form codes and vertices, and the bar of G-IN1. Nothing in sections 1 to 5 of the contract changes for
`f = 0, 3, 5, 9, 10, 11`: every output bit at those words is as before. Names, plant bits and the operation order here
are binding: the gates compare bits. B1b's own stake is not part of this amendment.

## 1. The selector

Two form codes are added:

- `12`: F3 within the read, `m = K_b(lam, p) = 1 - prod_t r_t(p)`.
- `13`: F5 within the read, `m = Gamma(lam, p) = -sum_t ln r_t(p)`.

with the hop's keep `r_t(p) = ((3.0 - lam) + (lam * cs_t)) / 3.0` (section 2). At `12` and `13`, as at `9`, `10`,
`11`, the strength sits within the reads: `m`, `m1_a`, `m2_a` are **not** multiplied by `lam` (HAND-8's section 1
multiplies at `3` and `5`; that rule does not apply here).

The accepted words become `0`, `3`, `5`, `9`, `10`, `11`, `12`, `13`; each nonzero one with bit `0x100`; and `12` and
`13` with bit `0x200`. A word with both `0x100` and `0x200` set, and any other word, is refused as in
`SPEC_HAND8_MASS.md` section 1 with its amendment 1 (the call adds 1 to `refusals`, returns `0`, changes nothing). The
form is `word & 0xff`. On `12` and `13`, bit `0x100` is **P-M0** (HAND-8's plant, so G-M0 (i) is restated on the new
codes) and bit `0x200` is **P-IN0** (section 4). Light: the word at `H5_IN + 0x40`; electron: `h5e_form(word)` at
`0x014` of page 501.

**The strength's range.** At `12` and `13` a call that evaluates the mass, `m1_a` or `m2_a` with the given `lam > 1.0`,
before P-IN0's scaling, is refused the same way: on the electron at every export that evaluates them, returning `+0.0`;
on light at the point's call and in the device layout. The reason (`HAND_CARRIER1_STAKE.md` section 9 item 4): `ln_k`
holds on `[1/3, 3]` (`SPEC_HAND8_MASS.md` section 3), and at `0 <= lam <= 1` every keep is in `[1/3, 1]`
(`CompoundKeep.factor_ge`, `factor_le`), so every ratio of two keeps, which `psi1` and `ln_k` take, is in `[1/3, 3]`.
`lam` keeps its range `[0, 4]` at the other words.

## 2. The functions at `f = 12` and `f = 13`

They are `SPEC_HAND8_MASS.md` section 3's F3 and F5, operation for operation, with the strength moved within each hop's
keep. Per hop `t` (list order, `t = 0 .. 14`), with `(sn_t, cs_t) = l1_sincos(tw_t * p_{a_t})` as there:

- `den_t = (3.0 - lam) + (lam * cs_t)` (each operation in that order; `3.0 - lam` evaluated once a call);
- `r_t = den_t / 3.0`.

At `lam = 1.0` these are HAND-8's `2.0 + cs_t` and `(2.0 + cs_t) / 3.0` in every bit, since `3.0 - 1.0 = 2.0` and
`1.0 * cs_t = cs_t` exactly.

**The derivation.** `CompoundKeep.hopFactor lam k t = 1 - lam * leak k t` with `leak = (2/3) sin^2(x/2)`
(`ReadLeak.leak`), and `sin^2(x/2) = (1 - cos x)/2` (`ReadLeak.half_leak`), so the keep is
`1 - lam (1 - cos x)/3 = ((3 - lam) + lam cos x)/3`. With `g_t = -ln r_t`:
`g_t' = lam tw sin(tw x) / den_t` and `g_t'' = lam tw^2 cos(tw x) / den_t + lam^2 tw^2 sin^2(tw x) / den_t^2`; the
difference of two keeps is `r_t(p + l) - r_t(p) = -lam (tw D) sin(tw (p_a + l_a/2)) / 3`. So the strength enters each
vertex's numerators as well as `den_t`: writing `(2.0 + cs_t)` as `den_t` alone gives the vertices of `lam = 1`. In each
function below `lam * tw` replaces HAND-8's `tw` where a numerator carries one power of the leak's derivative.

**Form 13 (`Gamma(lam, k)`)**:
- `F(p) = sum_t (-ln_k(r_t(p)))`, from `+0.0` in list order.
- `F1_a(l, p) = sum_{t: a_t = a} (-((lam * tw) * sc) / den_t) * psi1(u_t)`, with `c`, `sc`, `sh` and `D` as HAND-8's,
  and `u_t = -(((lam * tw) * D) * sc) / den_t`. At `l_a = 0` it is `-g_t'(p_a)`.
- `F2_a(l, p) = sum_{t: a_t = a} [ (lam * ((tw * tw) * cs_t)) / den_t + (vp * vp) * psi2(up) + (vm * vm) * psi2(um) ]`,
  each sum in that order, with `sp`, `sm` as HAND-8's, `vp = -((lam * tw) * sp) / den_t`,
  `vm = ((lam * tw) * sm) / den_t`, `up = D * vp`, `um = D * vm`. At `l_a = 0` it is `g_t''(p_a)`, and in general
  `[g_t(p + l) + g_t(p - l) - 2 g_t(p)] / D^2`: the second difference of `cos` is `-cs_t tw^2 D^2`, and
  `-ln(1 + u) = -u + u^2 psi2(u)`.

**Form 12 (`K_b(lam, k)`)**: HAND-8's F3 with `P(p) = prod_t r_t(p)` from `1.0` in list order and `Gamma(p)` form 13's
`F(p)`: `F(p) = 1.0 - P(p)`; `F1_a` and `F2_a` as HAND-8's F3, with form 13's `F1_a` and `F2_a` in place of F5's, and
the same `ph1`, `ph2` (with `SPEC_HAND8_MASS_AMEND2.md`).

`m = F`, `m1_a = F1_a`, `m2_a = F2_a`. `psi1`'s argument stays in `[-2/3, 2]`: `1 + u_t` is a ratio of two keeps.

**P-M0** on `12` and `13` (bit `0x100`) is HAND-8's: every `l1_sincos(tw * x)` above takes `(tw * x) * (1.0 + 1e-6)`.

**Where they enter.** Unchanged (`SPEC_HAND9_MASS.md` section 3, "Where they enter").

## 3. The referee

`holon_kernel_ref`'s bit referee of HAND-8's forms (`mass8`, through `hand5` and `h5e`) gains `12` and `13` with section
2's operations in section 2's order, and `holon_unify::hand6`'s `Form` (and `hand6_jet`) gains them in any scalar, as
`kept9` was added for `9` to `11`.

**G-IN1's referee value**, `CompoundKeep`'s closed forms in `f64` by a route of their own, with no extrapolation:
`x_t = tw_t * p_{a_t}` (the kernel's argument, bit for bit); `(s_t, _) = l1_sincos(0.5 * x_t)`;
`lk_t = C23 * (s_t * s_t)` with `C23 = 2.0 / 3.0` (one `f64.div`, evaluated once); `h_t = 1.0 - (lam * lk_t)`;
`Pr = prod_t h_t` from `1.0` in list order; `K_b = 1.0 - Pr`; `Gamma = -lnq(Pr)` (`lnq` of `SPEC_HAND9_MASS.md` section
3). That is `beatKeep`, `Kb` and `Gamma` of `CompoundKeep.lean` taken literally: the half angle's `sin^2`, the product
of the keeps, and one logarithm of the product, where the kernel takes `cos` of the whole angle and, on form 13, a sum
of logarithms.

## 4. Gates and plants of this amendment

- **G-IN0 (EXACT)**, the stake's: at `lam = 1` the forms `12` and `13` equal HAND-8's forms `3` and `5` in every bit at
  HAND-6's 1,400 modes and HAND-5's 1,000 electron points. By section 2 it holds by construction of the operations.
- **P-IN0** (bit `0x200` on `12` and `13`, in the kernel alone): the strength within the forms scaled by `1 + 1e-6`,
  `lam_i = lam * (1.0 + 1e-6)` in every place `lam` enters section 2; this is each hop's leak `lam * leak_t` scaled by
  `1 + 1e-6`. It is nonzero in the mass at every mode where some `cs_t != 1`. G-IN0 must fail (bits differ). The range
  reads the `lam` given, so P-IN0 at `lam = 1` is not refused.
- **G-IN1 (within `z_IN1`)**, the stake's: at `lam = 0.5` and `0.8`, at HAND-9's 1,000 LCG modes of G-K2
  (`hand9_runs/GK2_MODES.txt`), the kernel's `m` at `12` and `13` equals section 3's referee value within `z_IN1`:
  `7.8e-14` at `12`; `9.2e-14 + 1.9e-15 |m|` at `13` (section 5).
- **P-IN1**, the stake's (in the driver): the words `3` and `5` in place of `12` and `13`, the strength as a multiplier.
  At `(pi/3) e_a` on `12` at `lam = 0.8`, `0.6070988` against `0.6614993`. Pre-checked on the 1,000 modes before G-IN1
  is judged; G-IN1 must fail: at that mode it fails by `0.054`. On `12` it is nonzero wherever two hops leak
  (`lam (1 - lam) a b` for leaks `a`, `b`), on `13` wherever one does: the strength's place in the mass, the sector the
  plant acts on.
- **G-M1 on `12` and `13`**, the stake's at every rung: HAND-8's G-M1 with each hop's lattice keep
  `((3 - lam) + lam T_s)/3` at the rung's `lam`, its bars as frozen (every keep at `lam <= 1` is at least its keep at
  `1`, so `max |g| <= 13.2` and the floors stand). **P-IN2** (in the referee): the numerators without `lam`, the stake's
  swap of `(2.0 + cs_t)` alone; G-M1 must fail, pre-checked before the gate is judged. G-M2 on `12` and `13` is read at
  `lam = 1`, where G-IN0 makes it HAND-8's.

## 5. G-IN1's bar, derived

From the record: `u = 2^-53`, half the `f64` unit at `1`; `l1_sincos` within `5e-16` of the true `sin` and `cos`
(`SPEC_L1_AMEND1.md`, LG2(a): within `4e-16` of the platform's, the platform's within half a unit), on the trig script's
range, which holds every `|tw_t p_{a_t}|` of G-K2's modes; `ln_k`'s series truncation below `1.3e-19`
(`SPEC_HAND8_MASS.md` section 3). Every keep is at least `1/3` at `lam <= 1` (`CompoundKeep.factor_ge`). Errors are
bounded to first order; the products of two first-order terms are below `3e-27`.

1. **The kernel's keep.** `3.0 - lam` errs by at most `3u`, `lam * cs_t` by `lam 5e-16 + u`, their sum by `3u`, the
   division by `u`: `|r_t - r| <= (7u + 5e-16)/3 + u = 5.4e-16`, relative `1.62e-15`.
2. **The referee's keep.** `s_t * s_t` errs by `2 (5e-16) + u`; `C23` and its product by `(2/3) u` each; `lam * lk_t`
   and `1.0 - ...` by `u` each: `|h_t - h| <= (2/3)(1e-15 + 3u) + 2u = 1.11e-15`, relative `3.33e-15`.
3. **The products.** Fifteen keeps and fourteen roundings: the kernel's `P` within `15 (1.62e-15) + 14u = 2.59e-14`
   relative, the referee's `Pr` within `15 (3.33e-15) + 14u = 5.15e-14`.
4. **Form 12.** `1.0 - P` adds `u` on each side, and `P <= 1`: `|m - K_b| <= 2.59e-14 + 5.15e-14 + 2u = 7.8e-14`.
5. **`ln_k`.** `z = (x - 1)/(x + 1)` errs by at most `3u` relative; `y = z * z` by `7u`; Horner's rounding at each step
   is carried by the remaining powers of `y <= 1/4`, so the series errs by at most `2u sum 4^-j = (8/3) u` plus `u` from
   its coefficients, and `y`'s error moves `atl` by at most `7u y atl'(y)/atl <= 0.75u` at `y = 1/4`; the last product
   `u`: `8.42u`, inside `8.5u` relative, `8.5u ln 3 = 1.04e-15` absolute on `[1/3, 3]`.
6. **Form 13, the kernel.** Each hop: `|delta r| / r <= 1.62e-15` plus `ln_k`'s `1.04e-15`: `2.66e-15`; fifteen hops
   `3.99e-14`; the sum's fourteen roundings at most `14u |Gamma|`.
7. **Form 13, the referee.** `Pr`'s `5.15e-14` relative is `5.15e-14` in `Gamma`; `lnq` adds `2u (|Gamma| + 0.35)` from
   `f64(e) * LN2`, `u |Gamma|` from the sum and `8.5u |ln y| <= 3.3e-16` from `ln_k` at `y in [2^-1/2, 2^1/2]`.
8. **The bar.** `3.99e-14 + 5.15e-14 + 4.1e-16 + 17u |m| = 9.2e-14 + 1.9e-15 |m|` at `13`, rounded up; `7.8e-14` at
   `12`.

The bar is the two sides' rounding and nothing else; no value of a read enters it, and P-IN1's `0.054` is `7e11` times
it.

## 6. Order of work

1. This amendment, alone.
2. The referees (section 3) with G-IN0 and G-IN1 on the referee first.
3. The kernel forks, light and electron, and light's device layout, against sections 1 and 2; G-K0 at `12` and `13` as
   at `9` to `11`; G-IN0 with P-IN0, G-IN1 with P-IN1, G-M0 (i) at `lam = 0.25` with P-M0 on the new codes.

## 7. Choices the research lead rules

- The codes `12` and `13`, and P-IN0 on bit `0x200` beside P-M0 on `0x100`.
- G-IN1's referee route (section 3): `CompoundKeep`'s forms taken literally, on the record's certified `l1_sincos` and
  `lnq`, not the platform's `sin` and `log`, so that the bar rests on bounds the record holds.
- The stake writes the change as `(2.0 + cs_t)` becoming `((3.0 - lam) + lam * cs_t)`. The vertices also carry `lam` in
  their numerators (section 2, "The derivation"); this amendment writes them so. G-IN1 reads only `m`; the vertices at
  `lam < 1` are read by G-M1 on `12` and `13` at each rung (section 4).

misfits: M-REFEREE-FIT-FORM (G-IN1's referee values are `CompoundKeep`'s closed forms, no extrapolation), M-PLANT-OBS
(P-IN0 is nonzero in the mass wherever a leak is; P-IN1 by `0.054`), M-PLANT-SECTOR (P-IN1 acts on the strength's place
in the mass), M-VOLUME-SCALE (G-M1 on `12` and `13` keeps HAND-8's lattices, `L = 64` for F5 and `L = 16` for F3, with
their frozen floors: at `lam <= 1` no keep falls below its keep at `1`), M-BAR-FROM-THE-READ (G-IN1's bar is derived
from the rounding of both sides, before any code or read)

witness: `CIRISHolon.CompoundKeep.Kb_eq_one_sub_exp`, `CIRISHolon.CompoundKeep.factor_ge`,
`CIRISHolon.CompoundKeep.factor_le`, `CIRISHolon.ReadLeak.half_leak`, `CIRISHolon.ReadLeak.colour_leak`
