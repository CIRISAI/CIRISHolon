# The HAND-1 integral driver (stage B), amendment 4: the difference from `q = 0`, and each node's tail by octaves

2026-12-11. Committed alone, before any driver, Rust twin or gate code for it is written. Amends
`SPEC_HAND1_DRIVE_AMEND3.md` without modifying it. The second driver (`hand1_drive2.mjs`, gate G-D2 green) stands as
certified; this is a third driver, `hand1_drive3.mjs`, with its twin `hand1_drive3_ref`.

## What has been seen

- Gate G-D2, green, on the single frame (`conformance/unify/hand1_runs/G_D2_gate.txt`).
- The second driver's cost on `beat_list`, values hidden (`hand1_runs/DRIVE2_COST.txt`): the exterior's evaluations
  go as `q^-0.56 tol^-0.44`; the scalar field at `q = 0.0125`, `tol = 4.6875e-7` reaches the cap of `2e9` evaluations
  in `504 s` on 16 threads with the exterior unfinished and no box at the depth cap. Stage 1's 234 integrals come to
  about 30 hours on 16 threads, and HAND-3's `q` (down to `7.8e-5`) is out of reach.
- Pointwise values of the integrand on `beat_list`, `beat_rev_list` and `frame_list` at 4 to 6 fixed points and
  along 2 rays, no integral (`hand1_runs/DRIVE3_POINTWISE.txt`):
  the scalar field's integrand at `q = 0` is zero to rounding (`1e-15`) and at `q` it is `q^2` times a function of
  `k`; a link's is of order one at `q = 0` and changes at first order in `q`; for every field
  `D = (f(k; q) + f(k; -q)) / 2 - f(k; 0)` is `q^2` times a function of `k` (the ratio `|D| / q^2` holds to 3 figures
  from `q = 0.1` to `0.0125`); near a node at distance `r`, `|D| r^3 / q^2` is constant for `r` from `3 q` to `0.1`
  (`0.44` to `0.58` at the origin, `4.7` to `6.1` at the slow off-axis node) and `|D|` levels at `r < q`.
- No value of `E2`, `Z_E`, `Z_B`, `Delta` or `L` on `beat_list` or `beat_rev_list` has been read or printed.

## Why

Two costs, each with its cause.

1. A link's integrand is of order one and its integral is of order `q^2`. The rule's tolerance is absolute, so the
   bulk is paid for at a precision `1 / q^2` finer than the answer needs.
2. Near each node the integrand falls as `q^2 / r^3` from `r = q` out to the bulk. That tail is the logarithm
   itself: every octave of `r` gives the same share. Boxes with straight sides pay for each octave in three
   directions.

## 1. The integrand: the difference from `q = 0`

For a run at `q_vec`, with `f(k; q)` the kernel's `pol_integrand_l` (`SPEC_HAND1.md`, bits unchanged):

```
D(k) = (0.5 * (f(k; q_vec) + f(k; -q_vec))) - f(k; 0)        (each component; three kernel calls)
E2   = I0 + ID,    I0 = (2 pi)^-3 int_zone f(k; 0) d^3k,    ID = (2 pi)^-3 int_zone D(k) d^3k.
```

This is exact: the integrals of `f(k; q)` and `f(k; -q)` over the zone are equal. The sum over the two signs of `q`
in `pol_integrand_l` is already even; the one term taken at `+q` only is the within-band term
`pff(k; q) = tr4(P_l(k), V(-q, k + q), P_l(k + q), V(q, k)) / (lambda_l(k) lambda_l(k + q))`, and
`pff(k + q; -q) = pff(k; q)` by the trace's cyclic order, so a shift of `k` by `q` carries one integral to the other.
Gate G-D3b checks it against the second driver.

`I0` does not depend on `q` or its axis. It is taken once for each list and field by this driver's mode `--i0`
(section 5) and given to every other run by `--i0 <re_bits> <im_bits>`.

## 2. The big cubes and their flat tops

Nodes `N(list)`, centres `c_p`, half-widths `a_p`, `pd`, `psi` and `W_p` are amendment 3's.

- **`psi2(u)`:** `1.0` if `u <= 0.5`; `0.0` if `u >= 1.0`; else `psi((2.0 * u) - 1.0)`.
- **Big cube of node `m`:** centre the node (wrapped as a centre is), half-width `A_m = A_BIG`, replaced by
  `0.49 *` the least `dist` to another node where that is smaller. `A_BIG = 0.3` (option `--abig`).
  `B_m(k) = (psi2(|d_0| / A_m) * psi2(|d_1| / A_m)) * psi2(|d_2| / A_m)`, `d_a = pd(k_a, node_a)`, and `0.0` outside.
- **Nested or plain.** The run is *nested* when, for every node `m` and each of its three centres `p = 3m, 3m+1, 3m+2`,
  `dist(c_p, node m) + a_p <= A_m / 2`, so the node's three small cubes lie where `B_m = 1.0`; and for every other
  centre `p'`, `dist(c_p', node m) >= A_m + a_p'` (else the driver refuses). Otherwise the run is *plain*: there are
  no big cubes and `B = 0.0` everywhere. Mode `--i0` is always plain with the nodes alone as centres (`|S| = |N|`).
- **The octaves of node `m`.** `N_m` is the least `N >= 1` with `A_m 2^-N <= a_(3m) / 4`, found by halving. The
  `N_m + 1` radial boxes are `t` in `[2^-(n+1), 2^-n]` for `n = 0 .. N_m - 1` and `[0, 2^-N_m]` for `n = N_m`; every
  centre and half-width is an exact power of two times `0.75`, `0.25` or `0.5`.

The partition, exact at every `k`:

```
D = sum_p W_p D  +  sum_m B_m (1 - W) D  +  (1 - B)(1 - W) D
```

with `W` the weight of the one small cube that holds `k` and `B` that of the one big cube, each `0.0` where none does.

## 3. The three parts

**Exterior.** Sections 3 to 5 of `SPEC_HAND1_DRIVE.md`. At a point: `gB = 1.0 - B(k)`; if `gB == 0.0` the kernel is
not called and the point adds nothing; else `g = gB * (1.0 - W(k))` and the point adds `w * (g * D)`.
A box that touches no cube (for every small and every big cube, some axis has
`|pd(c_box[a], centre[a])| > h[a] + halfwidth + 1e-9`) is taken whole: `R = (0.5 * (R(q) + R(-q))) - R(0)` with
`R(.)` the plain 64-point rule of `SPEC_HAND1_DRIVE.md` section 4.1 at that `q` (in mode `--i0`, `R = R(0)`). The test
is binding: the two forms differ in their last bits.

**Small cubes.** Amendment 3 section 5 with `D` for `f`.

**Shells.** Big cube `m` in the pyramid coordinates of amendment 3 section 5 about the node, with `A_m` for `a_p`:

```
at = A_m * t;  k as there
B  = (psi2(t) * psi2(t * |al|)) * psi2(t * |be|)
J  = ((A_m * A_m) * A_m) * (t * t)
ww = (J * B) * (1.0 - W(k))          W among the node's own three small cubes, in the order 3m, 3m+1, 3m+2
F  = ww * D(k)                       (where ww == 0.0 the kernel is not called)
```

Top boxes: pyramid `y`, angular halves `(ia, ib)` as amendment 3, and octave `n`:
`s = ((y * 2 + ia) * 2 + ib) * (N_m + 1) + n`. Stack as `SPEC_HAND1_DRIVE.md` section 4.2 from depth `0`, accepted
when `(err <= limit && d + 1 >= 1) || d + 1 >= 16`.

**Tolerances** (`tol` is the run's, absolute on `ID`):

| part | nested | plain |
|---|---|---|
| exterior, `box_tol` | `((tol * 0.25) * TWO_PI_3) / 512.0` | `((tol * 0.5) * TWO_PI_3) / 512.0` |
| small cubes, top box | `((tol * 0.25) * TWO_PI_3) / (f64(abs S) * 24.0)` | `((tol * 0.5) * TWO_PI_3) / (f64(abs S) * 24.0)` |
| shells, top box of node `m` | `((tol * 0.5) * TWO_PI_3) / (f64(abs N) * f64(24 * (N_m + 1)))` | none |

Each octave has the same tolerance because each gives the same share.

## 4. Tasks, combination, output

Tasks: `0 .. 511` the exterior; then `512 + 24 p + b` the small cubes; then the shells, node by node, `s` ascending.
The total is the exterior's sum, then each small cube's sum in `p`, then each shell's sum in `m`, as amendment 3
section 6; `--drop-cube p` and `--drop-shell m` leave one out.

```
d  = tot / TWO_PI_3                  (ID, or I0 in mode --i0)
E2 = d + I0                          (the given I0; +0.0 when none is given)
```

The line carries `re_bits`, `im_bits` (of `E2`), `d_re_bits`, `d_im_bits`, `i0_re_bits`, `i0_im_bits`, the totals
`evals` (rule points), `kcalls` (kernel calls), `boxes`, `capped`, and for each part its `evals`, `boxes` and
`capped`; `centres`, `nested`, `abig`, `octaves` (the largest `N_m + 1`), `drop`. The cap of amendment 1 counts rule
points.

## 5. Mode `--i0`

`D := f(k; 0)`, plain, centres the nodes alone, `q_vec` ignored. Its `tol` is the caller's. For stage 1 the caller
takes `I0` at one quarter of the smallest tolerance any `E2` of that field is read at, and every `ID` at three
quarters of its own, so that each `E2` holds its staked tolerance.

## 6. Gate G-D3, before any staked read

All integrals are on `frame_list` except G-D3d, which prints no value.

- **G-D3, the twin.** Driver on 1 and 4 threads and twin on 1 and 4 threads, bit for bit on every bit pattern and
  count of the line, for: `--i0` (field 2, `plants = 1`, `tol = 1e-6`); nested (`q = 0.05` on axis 0, fields 0 and 2,
  `plants = 0` and `1`, `tol = 7.5e-6`); plain (`q = 0.4`, field 2, `plants = 1`, `tol = 4.8e-4`).
- **G-D3a, zero by T1.** `|E2| <= 1e-12` on the `plants = 0` runs above with `I0` from `--i0`.
- **G-D3b, the same integral three ways.** The control `C` (field 2, axis 0, `plants = 1`) at `q = 0.4`, `0.05` and
  `0.0125`, each at `tol = 3e-3 q^2`: `E2` from this driver (`I0` at `tol / 4`, `ID` at `3 tol / 4`), from the
  second driver and from the plain driver, each pair within `tol`.
- **G-D3c, the partition changes nothing.** `C` at `q = 0.05`: `--abig 0.3` and `--abig 0.24` within `tol`.
- **G-D3d, the beat, blind.** On `beat_list` at `q = 0.1` on axis 0, the scalar field and the link `A_1`,
  `tol = 3e-5`: `|E2(this driver) - E2(second driver)| <= tol`. The gate prints the difference and no value.
- **Plants.** `C` at `q = 0.05` with `--drop-shell 0` must miss the second driver's value by more than `10 tol`
  (P-D3); with `I0` left out it must miss by more than `10 tol` (P-D3b).

Nothing in `conformance/unify/HAND1_STAKE.md`, `HAND1_AMEND1.md` to `HAND1_AMEND4.md` or `engine/kernel/SPEC_HAND1.md`
changes. The integrand's bits are the kernel's; only the way the zone is added up is amended.
