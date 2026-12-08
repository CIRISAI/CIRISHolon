# RIPPLES-1 amendment 2: C-7's range in `ln x`, so G-R can go green, and C-3's slab variance in G-SLAB's form

Committed alone, 2026-12-08, after RIPPLES-1's freeze (#313, `0eaaf168`) and amendment 1 (`24a51c74`), and before
`SPEC_S1X_AMEND7` binds lane C. No instrument of RIPPLES-1 is built and no read is taken. It corrects two faults in the
frozen carrier, both found by the lane C and D builder while drafting `SPEC_S1X_AMEND7`:

- G-R's bar cannot be met on C-7's staked range;
- C-3's written formula does not give G-SLAB's own known answer.

Each fault is corrected here at its source. The bars stay where they are, and no branch, edge or prediction moves.

## What was already seen

- The lane builder's scratch arithmetic on the tail of C-7's range, and the draft of `SPEC_S1X_AMEND7`, which records
  both faults (its header, faults 1 and 2) and takes C-7's range and spacing as arguments.
- The drafter's arithmetic for this amendment **[arithmetic]**:
  - the tails in closed form (series below), at factors `3`, `9` and `6`;
  - a float64 trapezoid over the window shapes against the Gamma closed forms, on the staked range and the new one.

  These are window shapes, the same arithmetic RIPPLES-1 printed at freeze.
- No walk value, lane, referee or device. No staked read.

## Fault 1: G-R and C-7's range

**The fault.** C-7 takes the Mellin quadrature of one tier's contribution in `t = ln x`:

- trapezoid, spacing `0.01`, `t` from `-6` to `10`;
- `M_W(omega) = integral e^((3 + i omega) t) |W(e^t)|^2 dt`;
- `A_1 = 2 |M_W(omega)| / M_W(0)`.

G-R holds C-7's `A_1` for W-GAUSS, W-POISSON and W-ROOT to the Gamma closed forms
`M_W(omega) = (1/beta) Gamma((3 + i omega)/beta)` within `1e-10` relative. The bar is G-R's own reason, kept whole:
the trapezoid on these analytic integrands converges faster than any power of the spacing, so what remains is
rounding.

What the staked range leaves out is the integrand beyond its ends. At P-FACTOR `3` that changes `A_1` by these
relative amounts:

| window | change in `A_1` |
|---|---|
| W-GAUSS | `-3.13e-8` |
| W-POISSON | `-5.12e-8` |
| W-ROOT | `+3.13e-8` |

These reproduce the builder's `3.1e-8`, `5.1e-8` and `3.1e-8`. All are above the bar, so G-R is red on the staked
range whatever the lane does.

**Which end.** The low end. Below `t = -6`, `|W|^2 -> 1` for every window, and the integrand is `e^((3 + i omega) t)`.
The left tail is exactly

`T(t0, omega) = sum_(n >= 0) (-1)^n e^((3 + i omega + n beta) t0) / (n! (3 + i omega + n beta))`,

and its leading term is `e^(3 t0) / |3 + i omega|`: `e^-18 = 1.5e-8` of the integrand's scale at `t0 = -6`. The high
end gives nothing at `t1 = 10` (`x = 22026`):

- W-GAUSS falls as `exp(-x^2)`;
- W-POISSON as `exp(-x)`, about `e^-22026`;
- W-ROOT as `x^3 exp(-x^(1/2))`, at most `e^-118` relative.

The trapezoid's own error at spacing `0.01` is under rounding: on the staked range its departure from the closed
form equals the tail's to three figures on all nine rows (three windows, factors `3`, `9`, `6`).

**The range, derived.** The relative error of `A_1` from a left cut at `t0` is at most

`|T(t0, omega)| / |M_W(omega)| + |T(t0, 0)| / M_W(0)`,

which is `C e^(3 t0)`, with the largest `C` over the three windows and factors `3`, `9` and `6` (W-POISSON at `3`):
`ln C = 1.79`. Asking `bar / 10 = 1e-11` gives `t0 <= (ln 1e-11 - 1.79) / 3 = -9.04`. **The staked range becomes
`t = ln x` from `-10` to `10`, spacing `0.01`.** The left edge is the first whole number past `-9.04`. The grid is
`t_i = (i - 1000) / 100`, `i = 0 .. 2000`, and the high edge is unchanged.

**The tail at the new edges, per window** (relative change of `A_1`, signed; the bound in brackets):

| window | P-FACTOR `3` (`omega = 5.719`) | P-FACTOR `9` (`omega = 2.860`) | P-FACTOR `6` (`omega = 3.507`, printed by amendment 1) |
|---|---|---|---|
| W-GAUSS | `4.2e-13` (`4.3e-13`) | `8.6e-14` (`1.8e-13`) | `2.2e-14` (`2.1e-13`) |
| W-POISSON | `5.6e-13` (`5.6e-13`) | `-7.6e-15` (`6.1e-14`) | `6.0e-14` (`8.8e-14`) |
| W-ROOT | `-2.1e-13` (`2.3e-13`) | `8.9e-16` (`1.4e-15`) | `-1.7e-15` (`3.5e-15`) |

Every entry is under `bar / 10 = 1e-11`. The largest, `5.6e-13`, is `1/18` of it. At the high edge every one of the
three is below `1e-50`.

A float64 trapezoid on `[-10, 10]` against the closed forms departs from them by at most `5.7e-13` relative over the
nine rows **[arithmetic]**. That is the tail plus rounding, so G-R can go green on the lane's own sums.

**W-SHARP** shares C-7's range. G-R prints its `A_1`, at `2e4` and `8e4` directions with their difference, and does
not gate it against `1e-10`.

- **Low edge.** `|W|^2 -> 1`, so the tail is as above: below `1e-14` at `t0 = -10`.
- **High edge.** The angle-averaged profile follows Porod's law. A body of surface `S` has a shell-averaged
  `|F(k)|^2 -> 2 pi S / k^4`, so for the unit cube `x^3 |W|^2 -> 12 pi / x`, against `M_W(0) = 2 pi^2`. Cut at
  `t1 = 10`, `A_1` moves by at most `(12 pi e^-10 / 2 pi^2) (2 / |1 - i omega| + A_1)`:
  - `5.4e-5` absolute at P-FACTOR `3`;
  - `1.1e-4` at P-FACTOR `9`.
- **Effect on line R.** None. W-SHARP's `0.281` stands at `83` times its 95 % top, and its `0.572` at P-FACTOR `9`
  likewise.
- **RIPPLES-2's G-WIN.** It compares C-7's W-SHARP at P-FACTOR `3` to `1e-4` absolute, and `5.4e-5` sits under that.

The high edge stays at `10` for every window.

**What moves.** C-7's range in RIPPLES-1's carrier (task C-7, "`ln x` from `-6` to `10`") and the W-SHARP quadrature
line in line R's section both read `ln x` from `-10` to `10`. G-R's bar, its closed forms and its plant G-R-P are
unchanged:

- G-R-P's `0.0087` is the closed form for `x^2 |W|^2`;
- its tail at `-10` is `e^-20`-scaled;
- it still fires.

No staked `A_1` changes in any printed figure: the largest change is `5.6e-13` relative. Line R's branches and its
prediction stand as frozen:

- R-EXCLUDED for W-SHARP, W-GAUSS and W-POISSON;
- R-ALLOWED for W-ROOT at `5.3e-4` (P-FACTOR `3`);
- R-EXCLUDED for every staked window at P-FACTOR `9`.

## Fault 2: C-3's slab variance

**The fault.** C-3 is written `sum_m F_R(k_m) P(k_m e_z) / L`. For a slab of `R` planes normal to `e_z` on the `L^3`
torus, the variance of its total is

`Var(R) = sum_(x, y in slab) C(x - y) = (1/L^3) sum_k P(k) |sum_(x in slab) e^(i k x)|^2 = L sum_m |W_R(k_m)|^2 P(k_m e_z)`,

with `k_m = 2 pi m / L`, `m = 0 .. L - 1`. The transverse sums give `L^4 delta_(k_perp, 0)`, and
`W_R(k) = sum_z w_R(z) e^(-i k z)` is the slab's own window in `z`.

**The corrected C-3.** `Var(R) = L sum_m |W_R(k_m)|^2 P(k_m e_z)`, with the windows' weights unnormalised
(`w_R(0) = 1`):

- **sharp:** `w_R = 1` on `R` consecutive planes, `|W_R(k)|^2 = sin^2(k R / 2) / sin^2(k / 2)`. This is `R` times the
  Fejér kernel, and `R^2` at `k = 0`.
- **smooth:** the Gaussian of width `R`, `w_R(z) = exp(-z^2 / (2 R^2))`, whose continuum `|W_R(k)|^2` is
  `2 pi R^2 exp(-k^2 R^2)`. Its lattice form is the lane's to bind in `SPEC_S1X_AMEND7`.

This is the form RIPPLES-1's own derivation of the slab exponents uses, `V(R) = L^2 integral dk/(2 pi) P(k e_z)
|W_R(k)|^2`, the continuum limit of `L sum_m`.

**G-SLAB's known answer, checked.** C0 at `p = 0.3` has `P(k) = 2 p (1 - p)` at every `k` (the two spin components,
uncorrelated). By Parseval, `sum_m |W_R(k_m)|^2 = L R` for `R <= L`, so `Var(R) = L * L R * 2 p (1 - p) =
2 p (1 - p) R L^2`. That is G-SLAB's known answer, exactly. The written form gives `2 p (1 - p) R L^2 / L^2` with
`F_R = |W_R|^2`, or `2 p (1 - p)` with `F_R` the normalised Fejér kernel. Under either reading G-SLAB is red as staked.

**Every line that uses the slab variance, checked:**

- **The predicted slab exponents.** C1's `0` (area law) and C2's `1` (volume law) on `n`, `E` and `C_E`, and G-FS's
  `ln R`. They were derived from `V(R)` in the corrected form and do not move.
  - Read with `F_R = |W_R|^2`, the written form is the corrected one divided by `L^2`. That factor does not depend on
    `R`, so every exponent is the same.
  - Read with the normalised Fejér kernel, it is divided by `R L^2`, which would shift every exponent by `-1`. The
    correction removes that reading.
- **C3's readings.** C3 is "slab exponent `0` on C1, `1` on C2", with its sharp-window reading `0` on C1, beside
  line P. C3 decides no branch (line F and line P, "The sharp-window reading of C3 decides no branch"). Its predicted
  readings are the derivation's and stand.
- **Line P.** Line P's branches decide on C1's and C2's Fourier slopes, from C-2's `P(k)`, not from C-3. No edge of
  line P, and none of lines F, T, R, I or A, uses C-3. Line P's prediction, NONE (C1 `+1` and `+3`, C2 `-1`, C3's
  sharp-window reading on C1 `0`), stands.
- **G-SLAB-P.** Width `R + 1` on the lane against `R` in the closed form, which is a relative change of `1/R >= 1/64`
  under the corrected form, `Var` being proportional to `R` on C0. It fires as staked.
- **G0-P3.** The sharp window reads `alpha_s = 0` and the smooth `alpha_s = 1 - beta = -1` on C1, a derived gap of `1`
  with its bar at `0.5`. Both come from the corrected form, and the gap is unchanged.
- **G-CAP.** It reads C-4, the capacity of entanglement, not C-3, so it is untouched.

**What moves.** C-3's formula in RIPPLES-1's carrier. Nothing else.

## The record after this amendment

| item | frozen | after amendment 2 |
|---|---|---|
| C-7's range | `ln x` from `-6` to `10`, spacing `0.01` | `ln x` from `-10` to `10`, spacing `0.01` |
| G-R's bar | `1e-10` relative | `1e-10` relative (unchanged) |
| G-R on the range | red: tails `3.1e-8`, `5.1e-8`, `3.1e-8` | tails at most `5.6e-13` |
| C-3 | `sum_m F_R(k_m) P(k_m e_z) / L` | `L sum_m |W_R(k_m)|^2 P(k_m e_z)`, unnormalised windows |
| G-SLAB | red as written | the corrected form gives `2 p (1 - p) R L^2` exactly |
| branches, edges, predictions | as frozen | as frozen |

## Credit

Porod's law, the `k^-4` fall of a body's scattering with its surface: G. Porod, "Die Röntgenkleinwinkelstreuung von
dichtgepackten kolloiden Systemen, I", Kolloid-Z. 124, 83 (1951). The citation was checked by a search on 2026-12-08
through the International Tables for Crystallography's chapter on small-angle scattering, which states
`I(Q) -> const x A_s Q^-4`. It is used here for W-SHARP's high-edge tail.

witness: cone_frames (C-3 reads a slab of the walk's own lattice, its variance from the spectrum `P(k)` of a state inside the cone); frameCos (the band behind `P(k)` on C1); the range and the slab sum are arithmetic on window shapes and the torus's Fourier sums, and carry witness none beyond these (no Lean statement names a Mellin range or a slab window).
misfits: M-SPINE-UNREAD (the spine's step 1 and the band are read first; the amendment reads the stake's carrier, not a lone word); M-REFEREE-FIT-FORM (the range and the slab form are fixed here, before any read, from the bar and the known answer, not from a value); M-CONTROL-CANNOT-FAIL (G-R-P and G-SLAB-P are rechecked under the corrected forms and still fire, each nonzero in its sector); M-VOLUME-SCALE (the slab variance's `L^2` is derived from the transverse sums, not chosen); M-PLANT-OBS (G-R-P and G-SLAB-P fire on lane C, the carrier of record, unchanged); M-PLANT-SECTOR (G-R-P's sector is every `k`, G-SLAB-P's every slab, each nonzero in it); M-COND-PROBE (contacted by "inside the cone": no operator acts after a read; C-3 is a sum over one state's spectrum).

## Order of work

1. This amendment, committed alone, before `SPEC_S1X_AMEND7`.
2. `SPEC_S1X_AMEND7` binds C-7 with `t_i = (i - 1000) / 100`, `i = 0 .. 2000`, and C-3 in the corrected form.
