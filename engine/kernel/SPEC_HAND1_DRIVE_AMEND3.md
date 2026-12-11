# The HAND-1 integral driver (stage B), amendment 3: cubes for the shells, and the binding detail of amendment 2

2026-12-11. Committed alone, before any driver, Rust twin or gate code for amendment 2's quadrature is written.
Amends `SPEC_HAND1_DRIVE_AMEND2.md` without modifying it. `SPEC_HAND1_DRIVE.md` and `SPEC_HAND1_DRIVE_AMEND1.md`
stand, and the plain driver (`hand1_drive.mjs`, `hand1_drive_ref`) stays as certified by G-D1: the amended quadrature
is a second driver, `hand1_drive2.mjs`, with its twin `hand1_drive2_ref`.

## What has been seen

The cost-only lines of amendment 2, and nothing since on a staked list. No value of `E2`, `Z_E`, `Z_B`, `Delta` or `L`
on `beat_list` or `beat_rev_list` has been read or printed. One probe of the walk matrix alone (no integrand): `|v|`
at the 36 points of `lorentz3c_runs/geometry/NODES.md` on `beat_list` and on `beat_rev_list`, which is change 2 below.

## The three changes

1. **Cubes, not spheres (the research lead's word, 2026-12-11: space is cells, so there is no sphere).** The zone is a
   cube with its opposite faces joined. Each singular centre gets a cube of half-width `a_p`, a weight that is a
   product of one bump for each axis, and an integral over the cube taken as six pyramids with their tips at the
   centre. The map from a pyramid to the zone uses `+`, `-` and `*` only: no square root, no sine, no cosine, so the
   driver and its twin agree bit for bit with nothing to certify beyond the integrand. Amendment 2's ball radius
   `R_p`, radial bump, spherical coordinates and grading `r = R_p t^3` are replaced by sections 2 to 5 below.
   The integrand is bounded at every centre (its projectors and energy factors have limits that depend on the
   direction, and no `1 / r`), so the pyramid's own `t^2` is all the weight the tip needs.
2. **The nodes of `beat_rev_list` are the nodes of `beat_list` with every sign turned.** Reversing the order of the
   steps sends `U(k)` to an anti-automorphic image of `U(-k)`, so `U_rev(k) = +-1` exactly where `U(-k) = +-1`. The
   probe: on `beat_list` 36 of the 36 listed points have `|v| <= 8.9e-16`; on `beat_rev_list` 28 of 36 do and 8 (the
   off-axis points, four of them the slowest cones, `|det V| = 0.008362`) have `|v|` up to `0.999`, and all 36 of the
   negated points have `|v| <= 8.9e-16`. Amendment 2's letter gave both lists the same 36 points.
3. **Gate G-D2 is stated with its bars and its plants** (section 7).

## 1. Constants

Those of `SPEC_HAND1_DRIVE.md` section 1, and:

| name | decimal | IEEE 754 `f64` bits |
|---|---|---|
| `T3` (`PI / 3.0`) | `1.0471975511965976` | `0x3ff0c152382d7365` |
| `HP` (`PI / 2.0`) | `1.5707963267948966` | `0x3ff921fb54442d18` |
| `THETA` (`arcsin((sqrt 5 - 1) / 2)`) | `0.6662394324925153` | `0x3fe551d55bbb8ced` |
| `PMT` (`PI - THETA`) | `2.475353221097278` | `0x4003cd85fd5549dd` |
| `A_FRAC` | `0.49` | |
| `A_MAX` (default; option `--amax`) | `0.25` | |
| `N_CTOP` (top boxes of one cube) | `24` | |
| `CUBE_MAX_DEPTH` | `16` | |

All arithmetic is IEEE 754 binary64, round to nearest even, no fused multiply-add, left to right as written.

## 2. The singular centres

**Nodes `N(list)`, in this order.**

- `list_id = 0` (36): the origin; for `a = 0, 1, 2` and `n = 1, -1, 2, -2` the point with `f64(n) * T3` on axis `a`
  and `0.0` elsewhere; for `m = 1 .. 7` the point `(m & 4 ? PI : 0.0, m & 2 ? PI : 0.0, m & 1 ? PI : 0.0)`; for
  `m = 0 .. 7` the point `(m & 4 ? HP : -HP, m & 2 ? HP : -HP, m & 1 ? HP : -HP)`; for `m = 0, 3, 5, 6` (the sign
  triples `e = (m & 4 ? 1.0 : -1.0, m & 2 ? 1.0 : -1.0, m & 1 ? 1.0 : -1.0)` with product `-1`) the point
  `e * THETA` and then the point `e * PMT`.
- `list_id = 1` (36): the same points in the same order with each component `x` replaced by `0.0 - x`.
- `list_id = 4` (8): for `m = 0 .. 7` the point `(m & 4 ? PI : 0.0, m & 2 ? PI : 0.0, m & 1 ? PI : 0.0)`.
- `list_id = 2, 3`: refused (their zero sets are surfaces and curves, `SPEC_HAND1_DRIVE_AMEND1.md`).

**Centres.** For node index `m` ascending and `s` in `(0.0, +1.0, -1.0)` in that order, centre `p = 3 m + i_s` has
components `x_a = N[m][a] + (s * q_vec[a])`, then wrapped once: if `x_a >= PI` then `x_a - TWO_PI`, else if
`x_a < -PI` then `x_a + TWO_PI`. `|S| = 3 |N|` (108 or 24).

**Periodic difference.** `pd(x, y)`: `d = x - y`; if `d > PI` then `d - TWO_PI`; else if `d < -PI` then `d + TWO_PI`.

**Half-widths.** `dist(p, p') = max over a of |pd(c_p[a], c_p'[a])|`. `dmin_p` is its minimum over `p' != p`. If any
`dmin_p < 1e-6` the driver refuses. `a_p = A_FRAC * dmin_p`, replaced by `A_MAX` where it is larger. The open cubes
`|pd(k_a, c_p[a])| < a_p` are disjoint, since `a_p + a_p' <= 0.98 dist(p, p')`.

## 3. The weight

`psi(u)`: `0.0` if `u >= 1.0`; else `u2 = u * u`, `u3 = u2 * u`, `u4 = u2 * u2`,
`s = ((35.0 - (84.0 * u)) + (70.0 * u2)) - (20.0 * u3)`, `psi = 1.0 - (u4 * s)`.

`W_p(k)`: `d_a = pd(k_a, c_p[a])`; if `|d_a| < a_p` on all three axes,
`W_p = (psi(|d_0| / a_p) * psi(|d_1| / a_p)) * psi(|d_2| / a_p)`, else `0.0`.

`g(k) = 1.0 - W_p(k)` for the one cube that holds `k`, and `1.0` where none does. Then, exactly,

```
I = I_ext + sum_p I_cube(p),   I_ext = int_zone g f d^3k,   I_cube(p) = int_cube W_p f d^3k.
```

`g` vanishes to fourth order at every centre and is `C^3` across every cube face.

## 4. The exterior

Sections 3 to 5 of `SPEC_HAND1_DRIVE.md` unchanged (512 top boxes, depth cap 22, the stack, the order), with

- `box_tol = ((tol / 2.0) * TWO_PI_3) / 512.0`;
- in the rule, `r0 = r0 + (w * (g * v0))` and `r1 = r1 + (w * (g * v1))` with `g = g(k)` at the point.

A box none of whose 64 points lies in a cube has `g = 1.0` at each, and `1.0 * v` is `v`, so it may be taken by any
path already certified bit for bit with the point loop (the kernel's `h1_eval_box64`).

## 5. The cubes

**Pyramids.** Cube `p` has six, `y = 2 m + j` for face axis `m = 0, 1, 2` and `j = 0` (`sg = +1.0`), `j = 1`
(`sg = -1.0`); `m1 = (m + 1) mod 3`, `m2 = (m + 2) mod 3`. In coordinates `(t, al, be)`, `t` in `[0, 1]`,
`al` and `be` in `[-1, 1]`:

```
at    = a_p * t
k[m]  = c_p[m]  + (at * sg)
k[m1] = c_p[m1] + (at * al)
k[m2] = c_p[m2] + (at * be)
W     = (psi(t) * psi(t * |al|)) * psi(t * |be|)
J     = ((a_p * a_p) * a_p) * (t * t)
F     = (J * W) * f(k)            (both components)
```

`k` is not wrapped. `d^3k = a_p^3 t^2 dt dal dbe`.

**Top boxes.** Each pyramid has four, `(ia, ib)` in `{0, 1}^2`: centre `(0.5, ia ? 0.5 : -0.5, ib ? 0.5 : -0.5)`,
half-widths `(0.5, 0.5, 0.5)`, so the kinks of `|al|` and `|be|` lie on box faces. The index in the cube is
`b = (y * 2 + ia) * 2 + ib`, `0 .. 23`.

**Rule and stack.** Sections 4.1 and 4.2 of `SPEC_HAND1_DRIVE.md` in the coordinates `(t, al, be)` with `F` for the
integrand, starting depth `d = 0`, and

```
cube_tol     = (tol * TWO_PI_3) / (2.0 * f64(|S|))
cube_box_tol = cube_tol / 24.0
limit        = cube_box_tol * share
accept when (err <= limit && d + 1 >= 2) || d + 1 >= CUBE_MAX_DEPTH
```

so every top box is split twice before it can be accepted.

## 6. Tasks, combination, output

Tasks are numbered `0 .. 511` (the exterior's top boxes) and `512 + 24 p + b` (the cubes'); a worker takes the next
number. The evaluation cap is section 6 of `SPEC_HAND1_DRIVE.md`.

```
tot = +0.0;  for idx = 0 .. 511: tot = tot + box_acc[idx]
for p = 0 .. |S| - 1:
  cube_acc = +0.0;  for b = 0 .. 23: cube_acc = cube_acc + cbox_acc[p][b]
  tot = tot + cube_acc            (skipped for the one cube named by --drop-cube)
re = tot0 / TWO_PI_3;  im = tot1 / TWO_PI_3
```

The line keeps the plain driver's keys and adds `ext_evals`, `ext_boxes`, `ext_capped`, `cube_evals`, `cube_boxes`,
`cube_capped`, `centres`, `amax`, `drop`; `evals`, `boxes` and `capped` are the totals. `--cost-only` hides `re` and
`im`. `--centres` prints the centres and half-widths as bit patterns and takes no integral. Every run carries
amendment 1's caps.

Error bound: `|err(I_ext)| + sum_p |err(I_cube(p))| <= tol / 2 + tol / 2`.

## 7. Gate G-D2, before any staked read

- **G-D2a, the singular set.** (i) `--centres` from the driver and from the twin are equal byte for byte for
  `list_id = 0, 1, 4`, each axis, `q = 0.4` and `q = 0.0125`. (ii) The twin's `--check-nodes`: at every node of
  `N(list)`, `list_id = 0, 1, 4`, the referee's walk matrix has `|v| <= 1e-12` (a node reads `1e-15`, a point that
  is not one reads of order 1). That the 36 are all of them is `NODES.md`, finding 2. **Plant P-D2a:** `N(0)` checked
  on `beat_rev_list` must fail.
- **G-D2, the twin.** On `frame_list`, `field = 0` and `2`, `q = 0.4` on axis 0, `tol = 4.8e-4`, `plants = 0`: the
  driver on 1 and on 4 threads and the twin on 1 and on 4 threads agree bit for bit on `re_bits`, `im_bits` and the
  six counts, and `|E2| <= 1e-12` (theorem T1; amendment 2's bar).
- **G-D2b, the partition changes nothing.** (a) The same two integrals lie within `tol` of the plain driver's.
  (b) The control integral `C`: `frame_list`, `field = 2`, axis 0, `q = 0.4`, `plants = 1` (the link's contact term
  dropped, so `E2` is not zero; the single frame is not a staked list), at `tol = 4.8e-4` and at `tol = 4.8e-6`:
  the values at `A_MAX = 0.25` and at `A_MAX = 0.18` lie within `tol` of each other and each within `tol` of the plain
  driver's at the same `tol`.
- **Plant P-D2.** `C` at `tol = 4.8e-6` with `--drop-cube 0` (the origin's cone) must miss the plain driver's value by
  more than `10 tol`.

Nothing in `conformance/unify/HAND1_STAKE.md`, `HAND1_AMEND1.md` to `HAND1_AMEND4.md` or `engine/kernel/SPEC_HAND1.md`
changes. The integrand's bits are the kernel's; only the way the zone is added up is amended.
