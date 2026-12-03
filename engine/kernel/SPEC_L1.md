# The kernel, L1: the single frame's one-loop integrand and its integral. The contract every fragment is written against

FROZEN 2026-12-03 after two adversarial reviews, before any fragment or referee line is written. Earlier SPECs stay in force. L1 adds one tier beside them and changes one S0 line:
the memory is `(memory 497 497)`. Names, offsets and operation order here are binding: the gates
compare bits.

## 0. Why, and what the speed analysis found

LORENTZ-1Q integrates the one-loop electron self-energy of the single frame over the photon zone at
regulators down to `0.0004`. The campaign's instrument (`holon-unify`, `lorentz3.rs`,
`integrate_logsph_par_n`) is general over lists of sub-steps. Measured on it, single thread
(`lorentz1p BENCH frame 0.01 300000`):

| | cost |
|---|---|
| loop plus contact at one `l`, one image | `2332 ns` |
| the same with eight images, the time at one `l` divided by eight | `2878 ns` |
| one platform sine or cosine (a point makes about eighty) | `7` to `13 ns` |

Three costs, in order of size:

1. **The point.** A point is 33 sine and cosine pairs and about 73 products of 2 by 2 complex
   matrices (66 in mode 1): about 5900 floating-point operations. The general code also builds twelve
   heap vectors per point and carries the list, the blocks and the plants.
2. **The floor.** Every base box is refined three levels before any test: `584` rule boxes of `64`
   points each, whether or not the integrand moves. `A` at `mu = 0.025, 0.004, 0.0011` used
   `2.58e6, 2.81e6, 2.92e6` boxes against a floor of `585 * 192 * nslab = 2.58e6, 2.81e6, 2.92e6`
   (`nslab = 23, 25, 26`): the floor is all of the work to `0.4 %`.
3. **The images.** The eight images are four counted twice (the whole-cell axis repeats on `2 pi`).

L1 is the single frame only, with no heap, four images, and the floor a parameter of the call.

The photon's phase is `w = 0` at the point `(0, 0, 0)` alone; at the other seven points of `{0, pi}^3` it is
`w = pi`, where `1 - q` of §2 step 4 is a difference of numbers of order one. The instrument has the same
loss there. The points carry the weight `s^3`.

## 1. Numbers

All arithmetic is f64. No fused multiply-add. A complex number is a pair `(re, im)`.

- `(a, b) + (c, d) = (a + c, b + d)`; minus alike.
- `(a, b) (c, d) = (a c - b d, a d + b c)`, each product formed first, then the one subtraction or sum.
- `x (c, d) = (x c, x d)` for a real `x`.
- `1 / (c, d)`: `n = c c + d d`; `(c / n, (-d) / n)`.
- A matrix is `[[m00, m01], [m10, m11]]` of complex numbers.
  `(A B)_ij = A_i0 B_0j + A_i1 B_1j`, each complex product formed first, then the one complex sum.
  `A + B`, `A - B` and `c A` (complex `c`) are entry by entry.
- A sum written `a + b + c` is `(a + b) + c`. A product written `a b c` is `(a b) c`.
- `sigma_0 = [[0, 1], [1, 0]]`, `sigma_1 = [[0, -i], [i, 0]]`, `sigma_2 = [[1, 0], [0, -1]]`, `1` the identity.
- `X`, `X'` and the `sigma` are matrices of complex numbers. `cos(a c) 1` is written entry by entry, not
  as a product with the identity: `(cos, +0.0)` on the diagonal and `(+0.0, +0.0)` off it.
  `i sin(a c) sigma` is `(0, sin)` times each entry of `sigma`, formed as a complex product.
- The referee forms every other product, including a product with a structural zero. The fragment may
  leave out an operation with a structural zero only where every bit of the result, the sign of a zero
  included, is the same as with the operation made; LG1 holds it to that.

**`l1_sincos(x)`** leaves `(sin x, cos x)`. Constants are the f64 nearest to the decimals of §7.
`n = nearest(x * INVPIO2)` (ties to even); `r = x - n * PIO2_1`; `w = n * PIO2_1T`; `y0 = r - w`;
`y1 = (r - y0) - w`. `z = y0 * y0`.
- `ks`: `v = z * y0`; `q = S2 + z * (S3 + z * (S4 + z * (S5 + z * S6)))`;
  `ks = y0 - ((z * (0.5 * y1 - v * q) - y1) - v * S1)`.
- `kc`: `ww = z * z`; `q = z * (C1 + z * (C2 + z * C3)) + (ww * ww) * (C4 + z * (C5 + z * C6))`; `hz = 0.5 * z`;
  `w1 = 1.0 - hz`; `kc = w1 + (((1.0 - w1) - hz) + (z * q - y0 * y1))`.
- `m = i64(n) & 3`: `0: (ks, kc)`; `1: (kc, -ks)`; `2: (-ks, -kc)`; `3: (-kc, ks)`.

Arguments satisfy `|x| < 64`; the test is written `!(|x| < 64)`, so a larger one or a NaN is a trap
(`unreachable`). The two kernels are the FreeBSD and musl forms, without the small-argument shortcut.
**`exp`** is S4's `$a_exp` (`SPEC_S4.md`), unchanged.

## 2. The point

Inputs: the fugacity `z` (`0 < z <= 1`), the external momentum `p = (p_0, p_1, p_2)`, the photon momentum
`l`. Sub-steps `t = 0 .. 4` have axes `ax = (0, 1, 2, 1, 0)` and weights `al = (0.5, 0.5, 1, 0.5, 0.5)`.

`X(t, c) = cos(al_t c) 1 - i sin(al_t c) sigma_ax_t`, one `l1_sincos(al_t * c)`.
`X'(t, c) = (0, -al_t) (sigma_ax_t X(t, c))`.
`k_a = p_a - l_a`.

1. `xk_t = X(t, k_ax_t)`, `xp_t = X(t, p_ax_t)`.
2. Prefixes `Pp_0 = 1`, `Pp_{t+1} = Pp_t xp_t`; `Pk` alike from `xk`. Suffixes `Sp_5 = 1`, `Sp_t = xp_t Sp_{t+1}`;
   `Sk` alike. `Uk = Sk_0`, `Up = Sp_0`.
3. Band of `Uk`: `s = 0.5 (Uk_00.re + Uk_11.re)`; `v_0 = -0.5 (Uk_01.im + Uk_10.im)`;
   `v_1 = 0.5 (Uk_10.re - Uk_01.re)`; `v_2 = 0.5 (Uk_11.im - Uk_00.im)`; `vn = sqrt(v_0 v_0 + v_1 v_1 + v_2 v_2)`.
   `n = v / vn` where `vn > 1e-14`, else `n = (0, 0, 1)`. `ns = n_0 sigma_0 + n_1 sigma_1 + n_2 sigma_2`.
   `Pu = 0.5 (1 + ns)`, `Pl = 0.5 (1 - ns)`. `r = sqrt(s s + vn vn)`; `lu = (s / r, -(vn / r))`; `ll = (s / r, vn / r)`.
4. Photon: `h_a = sin(l_a / 2)` and `s_a = h_a h_a`, one `l1_sincos(0.5 * l_a)` each;
   `q = s_0 + s_1 + s_2 - (s_0 s_1 + s_0 s_2 + s_1 s_2) + s_0 s_1 s_2`; `q <- min(q, 1)`; `sh = sqrt(q)`;
   `ew = (1 - 2 q, 2 sqrt(q (1 - q)))` (the photon's `e^{i w}`); `pref = 0.25 / sh`.
5. Vertices: `phi_out = (0, -1) Uk`; `phi_in = (0, -1) Up`. For each axis `a`:
   `so_a = - sum over t with ax_t = a, in rising t, of Pp_t X'(t, k_a + 0.5 l_a) Sk_{t+1}`;
   `si_a = - sum over the same t of Pk_t X'(t, p_a - 0.5 l_a) Sp_{t+1}`. Each sum starts from the zero matrix
   and subtracts its terms in turn.
6. `loop(z)`: `an = z ew`; `bn = z conj(ew)`; `cu = pref (1 / (an - lu))`; `cl = -(pref (1 / (ll - bn)))`;
   `M = cu Pu + cl Pl`; `loop = (0 - phi_out M phi_in) + so_0 M si_0 + so_1 M si_1 + so_2 M si_2`,
   each triple product formed as `(A M) B`.
7. Contact: `xc_t = X'(t, p_ax_t + 0.5 l_ax_t)`; `xq_t = X(t, p_ax_t + l_ax_t)`;
   `T = (-0.5) Up + ((Pp_0 xc_0) ((xq_1 xq_2) xq_3)) (xc_4 Sp_5) + ((Pp_1 xc_1) xq_2) (xc_3 Sp_4)`;
   `contact = pref T`. (The pairs of sub-steps on one axis are `(0, 4)` and `(1, 3)`.)

**Mode 0** (`SIG`): `S = loop(z) + contact`; eight values `c_0.re, c_0.im, c_1.re, .., c_3.im` with
`c_0 = 0.5 (S_00 + S_11)`, `c_1 = 0.5 (S_10 + S_01)`, `c_2 = 0.5 ((0, -1) S_10 + (0, 1) S_01)`,
`c_3 = 0.5 (S_00 - S_11)` (the half traces `tr S / 2`, `tr (sigma_j S) / 2`).
**Mode 1** (`DIF`): `D = loop(z) - loop(1)`; two values `0.5 (D_00 + D_11)` as `(re, im)`; the other six are `0.0`.
Step 7 is not evaluated.

**Modes 2 and 3** (the integrator's own test functions; they have a peak of width `m` at each of the
eight points of `{0, pi}^3` and exact zone integrals). `m = p_0`; `g_a = sin(l_a)`, one `l1_sincos(l_a)` each;
`d = g_0 g_0 + g_1 g_1 + g_2 g_2 + m m`. Mode 2: the first value is `1.0 / d`. Mode 3: the first value is
`1.0 / (d * sqrt(d))`. The other seven are `0.0`. `images` is not read: the point is the wrapped `l` alone.

**Images.** `wrap(x) = x - TWO_PI * floor((x + PI) * INV_TWO_PI)`. `l1_point(l)` first wraps each `l_a`.
With `images = 1` it is the point at the wrapped `l`. With `images = 4` it is
`0.25 * (f(l) + f(l + (2 pi, 0, 0)) + f(l + (0, 2 pi, 0)) + f(l + (2 pi, 2 pi, 0)))` in that order, the
shifts added to the wrapped `l` with `TWO_PI`; the sum is formed value by value, then times `0.25`.

## 3. The integral of one base box

The zone is eight cubes of half-width `pi / 2` on the points `c` of `{0, pi}^3`; each cube is six
pyramids; each pyramid is four quadrants and `nslab` slabs. A base box has the id
`((ci * 6 + f) * 4 + qd) * nslab + k`: `c_a = PI` where bit `a` of `ci` is set, else `0`; face
`f = 2 * axis + sg` with sign `+1` where `sg = 1` and `-1` where `sg = 0`; `u_lo = 0` where bit 0 of `qd` is
set, else `-1`; `v_lo` alike from bit 1; `t_lo = t0 + dt * f64(k)` with `dt = (t1 - t0) / f64(nslab)`.
The box is `[t_lo, t_lo + dt] x [u_lo, u_lo + 1] x [v_lo, v_lo + 1]`: centre `(t_lo + 0.5 dt, u_lo + 0.5, v_lo + 0.5)`,
half-widths `(0.5 dt, 0.5, 0.5)`.

**The map.** At `(t, u, v)`: `s = exp(t)`; `a1 = (axis + 1) mod 3`, `a2 = (axis + 2) mod 3`;
`l_axis = c_axis + sign * s`; `l_a1 = c_a1 + s * u`; `l_a2 = c_a2 + s * v`; `g = l1_point(l) * ((s * s) * s)`.

**The rule** on a box of centre `x` and half-widths `h`: for `i`, `j`, `k` in `0 .. 3`, nested in that order,
`w = ((((GW_i * GW_j) * GW_k) * h_0) * h_1) * h_2`; the point is `(x_0 + h_0 * GX_i, x_1 + h_1 * GX_j, x_2 + h_2 * GX_k)`;
`R_n <- R_n + w * g_n` from `R = 0`.

**The tree.** A node is `(x, h, val, d)`. The stack starts with the base box, `val` its rule, `d = 0`;
`total = 0`, `boxes = 0`, `capped = 0`. Until the stack is empty: pop the top node. Its eight children
have half-widths `h / 2` (`0.5 * h_a`) and centres `x_a + e_a * (0.5 * h_a)`, `e` running over
`(-1, -1, -1), (-1, -1, 1), (-1, 1, -1), ..` (the first axis slowest); each child's `val` is its rule;
`sum_n` adds the children's `val_n` in that order from `0`; `boxes <- boxes + 8`.
`err` is `f64.max` from `0.0` over `|sum_n - val_n|`, `n = 0 .. 7` in order: a NaN makes `err` NaN, the
test `err <= tol * share` false and the node accepted only by `d + 1 >= maxd` (the referee does not use
Rust's `f64::max`, which drops a NaN). `share = 1 / 8^d` formed as `f64` by `d` multiplications of `1.0` by `0.125`.
The node is accepted where (`err <= tol * share` and `d + 1 >= mind`) or `d + 1 >= maxd`; where it is
accepted with `err > tol * share`, `capped <- capped + 1`. Accepted: `total_n <- total_n + sum_n`.
Not accepted: the children are pushed in their order with `d + 1` (so the last is popped first).

`mind >= 1`, `maxd <= 32`, `mind <= maxd`, `nslab >= 1`. `boxes` does not count the base box's own rule;
the instrument's count does, so `192 * nslab` is added to compare the two.

## 4. Memory added (offsets in bytes)

`(global $HEADL1 i32 (i32.const 0x1F00000))`, in `00_memory.wat`. Fields from `HEADL1`:

| offset | type | name |
|---|---|---|
| 0 | f64 | z |
| 8, 16, 24 | f64 | p_0, p_1, p_2 |
| 32 | i32 | images (1 or 4) |
| 36 | i32 | mode (0 to 3) |
| 40 | f64 | t0 |
| 48 | f64 | t1 |
| 56 | f64 | tol (of one base box) |
| 64 | i32 | nslab |
| 68 | i32 | mind |
| 72 | i32 | maxd |
| 76 | i32 | refusals |
| 80 | i64 | boxes (of the last `l1_base`) |
| 88 | i64 | capped (of the last `l1_base`) |
| 0x100 | 8 f64 | OUT |
| 0x200 .. 0x2000 | | WORK (scratch of the point and the rule; layout the fragment's own) |
| 0x2000 .. 0x10000 | | STACK, records of 128 bytes: `x` 3 f64, `h` 3 f64, `val` 8 f64, `d` i32 at byte 112, then 12 bytes zero |

No state outlives a call except in the header. A quantity that depends on `p` alone (`xp`, `Pp`, `Sp`, `Up`,
`phi_in`) may be kept in WORK from `l1_set` with identical bits; every `l1_set` and `l1_init` forms it
again. The memory is zero at instantiation: the host calls `l1_init` before anything else.

## 5. Fragments and exports

**`src/b0_loop1.wat`** (hand-written) and **`src/b1_table_l1.wat`** (generated by `pinl1.rs`: the constants of
§7 as `(global $L1_.. f64 (f64.const 0x1.<13 hex digits>p<exponent>))`, the hexadecimal literal of the constant's bits).

*Amended 2026-12-03, after the freeze and before the kernel was first assembled or any gate run: the frozen line wrote the globals as `f64.reinterpret_i64` of an `i64.const`, which WebAssembly does not accept as a constant expression. The bits are the same.*

- `l1_set(z f64, p0 f64, p1 f64, p2 f64, images i32, mode i32) -> i32`: stores them and returns 1 where
  `0 < z`, `z <= 1`, `|p_a| < 8` for each `a`, `images` is 1 or 4 and `mode` is 0, 1, 2 or 3 (each test
  written so that a NaN fails it); where not, it changes nothing, adds 1 to `refusals` and returns 0.
- `l1_grid(t0 f64, t1 f64, nslab i32, tol f64, mind i32, maxd i32) -> i32`: alike, accepting where
  `t0 < t1`, `t0 >= -34.0`, `t1 <= 1.0`, `tol > 0` and §3's bounds hold. (Below `t = -34`, `s` is under the
  last place of `pi` and a sample can land on a point of `{0, pi}^3`.)
- `l1_init()`: zeroes the header; `z <- 1.0`, `images <- 1`, `nslab <- 1`, `mind <- 1`, `maxd <- 1`, `t1 <- 1.0`, `tol <- 1.0`.
- `l1_sin(x f64) -> f64`, `l1_cos(x f64) -> f64`: the two values of `l1_sincos`.
- `l1_point(l0 f64, l1 f64, l2 f64)`: §2 into `OUT`.
- `l1_base(id i32) -> i64`: §3; `total` into `OUT`, `boxes` and `capped` into the header; returns `boxes`.
  An `id` outside `[0, 192 * nslab)` adds 1 to `refusals`, zeroes `OUT` and returns `-1`.
- `l1_refusals() -> i32`.

The tier posts nothing to the ledger and writes no marks: it is an instrument tier.

## 6. The referee

`engine/crates/holon-kernel-ref/src/loop1.rs` (`pub mod loop1;`): `pub struct Loop1` with the header's
fields, `new()` (as `l1_init`), `set(..) -> i32`, `grid(..) -> i32`, `sincos(x) -> (f64, f64)`,
`point(l: [f64; 3]) -> [f64; 8]`, `base(id: i32) -> ([f64; 8], i64, i64)`, exactly §1 to §3 with the
operations in the stated order and no `mul_add`. `exp` is `atom4`'s. The constants are parsed from the
decimals of §7. `examples/pinl1.rs` writes `src/b1_table_l1.wat` and `pinsl1.json`.

The referee is itself held to the campaign's instrument (gate LG2), which uses the platform's `sin`,
`cos`, `atan2` and `exp`: that agreement is to a tolerance, the kernel's to the referee is bits.

## 7. Constants (decimal; the f64 nearest is the constant)

`INVPIO2 = 6.36619772367581382433e-01`; `PIO2_1 = 1.57079632673412561417e+00`;
`PIO2_1T = 6.07710050650619224932e-11`.
`S1 = -1.66666666666666324348e-01`; `S2 = 8.33333333332248946124e-03`; `S3 = -1.98412698298579493134e-04`;
`S4 = 2.75573137070700676789e-06`; `S5 = -2.50507602534068634195e-08`; `S6 = 1.58969099521155010221e-10`.
`C1 = 4.16666666666666019037e-02`; `C2 = -1.38888888888741095749e-03`; `C3 = 2.48015872894767294178e-05`;
`C4 = -2.75573143513906633035e-07`; `C5 = 2.08757232129817482790e-09`; `C6 = -1.13596475577881948265e-11`.
`PI = 3.141592653589793`; `TWO_PI = 6.283185307179586`; `INV_TWO_PI = 0.15915494309189535`.
`GX = (-0.8611363115940526, -0.3399810435848563, 0.3399810435848563, 0.8611363115940526)`;
`GW = (0.3478548451374538, 0.6521451548625461, 0.6521451548625461, 0.3478548451374538)`.

## 8. Scripts (`gatel1.mjs` and `pinl1.rs` run the same)

`pinl1.rs` writes every f64 a script feeds to the kernel into `pinsl1.json` as bits, and `gatel1.mjs`
feeds those bits. `gatel1.mjs` calls `l1_init` first.

A generator `g`: `s` starts at the seed `0x4C31_2026`; each call sets
`s <- s * 6364136223846793005 + 1442695040888963407` (mod `2^64`) and returns `f64(s >> 11) / 2^53`. Each
script, and each `(mode, images)` of the point script, starts from the seed again.

- **trig**: for `i = 0 .. 4095`: `x = (g - 0.5) * 40`; pinned: FNV-1a 64 (as `SPEC.md` §7) over the 16 bytes of
  `(l1_sin(x), l1_cos(x))` appended in turn. Then the eleven arguments `0, +-pi/4, +-pi/2, +-pi, +-3, +-1e-9`
  (their f64) pinned value by value.
- **point**: for each of `(mode, images)` in `(0, 1), (0, 4), (1, 1), (1, 4)`: `l1_set(z, p, images, mode)` with
  `z = exp(-0.6 * 0.01)`, `p = (0.008, 0, 0)` in mode 0 and `z = exp(-0.01)`, `p = 0` in mode 1 (`exp` the
  kernel's). 256 uniform points `l_a = (g - 0.5) * TWO_PI`, `a` drawn in the order 0, 1, 2. Then 256 near
  points, `i = 0 .. 255`: `e = g`, `d_0 = g`, `d_1 = g`, `d_2 = g` in that order;
  `sc = exp(((-12.0) * e) * 2.302585092994046)` (the kernel's `exp`); `c_a = PI` where bit `a` of `i & 7` is
  set, else `0.0`; `l_a = c_a + sc * (d_a - 0.5)`.
  Pinned: the digest of `OUT`'s 64 bytes over the 512 points, and the first four `OUT`s in full.
- **special**: `l1_set` as the point script's mode 0 with `images = 1`; the points `l = (0.008, 0, 0)` and
  `l = (0.008 + 1e-15, 0, 0)` (both take the branch `vn <= 1e-14`); `OUT` pinned in full.
- **test functions**: `l1_set(1, 0.01, 0, 0, 1, 2)` and `l1_set(1, 0.01, 0, 0, 1, 3)`: the generator starts from the
  seed and draws the point script's 256 uniform points and then its 256 near points; the first 64 of each
  are fed to the kernel; pinned: the digest of `OUT`. Then the base
  script's grid and the ids `0, 100, 2303`: `OUT`, `boxes`, `capped`.
- **base**: `l1_set` as the point script's mode 0 with `images = 4`, then mode 1 with `images = 4`;
  `l1_grid(ln(1e-10), ln(pi / 2), 24, 1e-9, 1, 12)`; ids `0, 23, 24, 100, 575, 1000, 2303, 4607` in each mode.
  Pinned: `OUT`, `boxes`, `capped`.
- **base2** (capped nodes and the depth bound): the same two settings with
  `l1_grid(ln(1e-10), ln(pi / 2), 24, 1e-13, 1, 3)` and ids `575, 2303, 4607`; then with
  `l1_grid(ln(1e-10), ln(pi / 2), 24, 1e-9, 2, 2)` and ids `575, 2303`. Pinned: `OUT`, `boxes`, `capped`. The
  referee's pins must show `capped > 0` on one or more of these; `pinl1.rs` fails where they do not.
- **refuse**: `l1_set(0, 0, 0, 0, 1, 0)`, `l1_set(1.5, 0, 0, 0, 1, 0)`, `l1_set(NaN, 0, 0, 0, 1, 0)`,
  `l1_set(0.5, 8, 0, 0, 1, 0)`, `l1_set(0.5, 0, 0, 0, 3, 0)`, `l1_set(0.5, 0, 0, 0, 1, 4)`,
  `l1_grid(1, 0, 1, 1e-9, 1, 1)`, `l1_grid(-35, 0, 1, 1e-9, 1, 1)`, `l1_grid(0, 1, 1, 0, 1, 1)`,
  `l1_grid(0, 1, 1, NaN, 1, 1)`, `l1_grid(0, 1, 1, 1e-9, 3, 2)`, `l1_grid(0, 1, 0, 1e-9, 1, 1)`, then after
  `l1_grid(0, 1, 2, 1e-9, 1, 1)`: `l1_base(-1)`, `l1_base(384)`: returns and `refusals` pinned.

The constants `S3 .. S6`, `C3 .. C6`, `PIO2_1T` and `INVPIO2` moved by one unit in the last place change no
bit of these scripts. They are held by the decimals of §7, which both sides parse, and by LG2(a).

## 9. Gates

- **LG1 bits.** Every pin of §8 from the kernel equals the referee's.
- **LG2 the referee against the instrument.** (a) `|sin|`, `|cos|` differ from the platform's by less than
  `4e-16`, absolute, on the trig script. (b) At the point script's 256 uniform points, each mode and image
  count, the referee differs from `holon_unify::lorentz3` by at most `1e-10 * max(1, |value|)` in every
  value: mode 0 against `sigma_point_img` with `frame_list()`, `rho = 1.0`, the shifts `{0, 2 pi}^2 x {0}` and
  the wrapped `l`; mode 1 against `sig_diff_point(list, mu, rho, l, shifts) -> (f64, f64)`, the body of
  `sig_diff_img`'s closure made public in `lorentz3.rs` for this gate. (c) At the 256 near points the
  largest `|difference| / max(1, |value|)` of each mode and image count is reported, with no bar: both
  forms lose `1 - q` at the seven points with `w = pi`, and at `(0, 0, 0)` in mode 1 the real part of
  `an - lu` is `cos w - cos om`.
- **LG3 the record.** Through the referee, summed over every base box in id order, times `1 / (8 pi^3)`:
  `mu = 0.025`, `t0 = ln(1e-8 mu)`, `t1 = ln(pi / 2)`, `nslab = 23` (the instrument's `ceil(t1 - t0)`),
  `mind = 3`, `maxd = 24`, box tolerance `3e-6 * (2 pi)^3 / (192 * 23)`.
  `A`: mode 1, `z = exp(-mu)`, `p = 0`; `D` is the sum of `OUT[0]`; `A = -D / (z - 1)`. With four images it is
  within `1e-6` of `0.15623363692` (`lorentz1p_runs`, eight images, tolerance `3e-6`); with one image within
  `1e-6` of `0.17846153937`.
  `B_0`: mode 0, four images, `z = exp(-0.6 mu)`, `p = (0.8 mu, 0, 0)` then `(-0.8 mu, 0, 0)`; `c_1(.)` is the sum
  of `(OUT[2], OUT[3])`; `v_0` is §2 step 3's `v_0` formed from `Up` at `+p`;
  `B_0 = i (c_1(p) - c_1(-p)) * (0.5 / v_0)`, within `1e-6` of `0.0855141933`. `exp` is the kernel's.
- **LG7 the integrator against exact integrals.** Through the referee, modes 2 and 3 summed over every
  base box and divided by `(2 pi)^3`, at `m = 0.2 / 2^k`, `k = 0 .. 9`, with `rmin = 1e-8 m`, `t1 = ln(pi / 2)`,
  `nslab = ceil(t1 - ln rmin)`, `maxd = 24`, the box tolerance `1e-8 * (2 pi)^3 / (192 * nslab)`, once with
  `mind = 3` and once with `mind = 1`. Exact: `I_1(m) = int_0^inf e^(-m^2 t) [e^(-t/2) I_0(t/2)]^3 dt` and
  `I_2(m) = (2 / sqrt(pi)) int_0^inf sqrt(t) e^(-m^2 t) [e^(-t/2) I_0(t/2)]^3 dt`, formed in the gate by a
  quadrature of its own, checked at `m = 0.2` against a tensor Gauss rule on the zone. Bar: every one of the
  forty values within `1e-6` of the exact one. `I_2` grows as `(4 / pi^2) ln(1 / m)`: an error per slab would
  show as a wrong slope, so the slope of the computed `I_2` over `k = 5 .. 9` is reported against the exact one.
- **LG4 regime.** No import; `memory.grow` absent; the memory is 497 pages before and after; every
  earlier gate script green on the joined kernel with its pins byte-identical when regenerated.
- **LG5 speed, staked.** Single thread, the point script's uniform points in mode 0 repeated to one
  second: the kernel's `l1_point` with one image costs at most `1000 ns`. (The point is about 5900
  floating-point operations and the instrument does `2.5` of them a nanosecond; scalar WebAssembly without
  the heap, with the `p`-only part kept and the operations on structural zeros left out where §1 allows,
  is staked at `2.3` times the instrument.) The referee's cost and the four-image cost are reported.
- **LG6 the floor, reported.** LG3's `A(0.025)` again with `mind = 1`: its value, its distance from the
  `mind = 3` value and its box count.

## 10. Plants (`plantsl1.mjs`; each a one-line change to a copy of the fragments, each must turn LG1 red)

- **LP1** the contact's first term `(-0.5) Up` written `(0.5) Up`.
- **LP2** `GW_1` and `GW_0` exchanged in the rule.
- **LP3** the children pushed in reverse order.
- **LP4** `S1` moved by one unit in the last place.
- **LP5** `cl` without its minus sign.
- **LP6** the fourth image's shift on axis 1 dropped.
