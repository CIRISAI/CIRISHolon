# The kernel, L2: the band price on the three-frame beat, for any cut. The contract every fragment is written against

FROZEN 2026-12-07. Nothing here has been written, built or run. The adversarial review
(`open2/l2_review/SPEC_L2_REVIEW.md`: B1 to B3, M1 to M6, m1 to m7) is applied in full; the draft before it is
`open2/l2_review/SPEC_L2_DRAFT.pre_review.md`. Earlier SPECs stay in force (S0 to S4,
L1 and its amendment 1). L2 adds one tier beside them and changes one S0 line: the memory is `(memory 499 499)`.
Names, offsets and operation order here are binding: the gates compare bits.

Read on `origin/main` at `42ee7cfc`: `engine/kernel/SPEC.md`, `SPEC_L1.md`, `SPEC_L1_AMEND1.md`, `L1_RESULTS.md`,
`L1_AMEND1_RESULTS.md`; `engine/crates/holon-unify/src/lorentz.rs` (`C`, `M2`, `gauss_legendre`),
`src/lorentz3.rs` (the list, the cut, the loop and the contact under photon W),
`examples/lorentz3c_formula.rs` (route R: `steps`, `derivative`, `g_all`, `level`, `dir_rule`, `gen_points`,
`fold_radius`, `par_sum`, `run_core`), `examples/worlds_census1/stage1.rs` (the census calls `make_ctx` and
`run_core` of the same file through `#[path]`); `conformance/unify/LORENTZ3C_ROUTE_R.md`,
`WORLDS_CENSUS1_STAKE.md`, its rulings and code notes, `PRICE_FORM1_STAKE.md` and amendments 1 and 2. No census
output for any world other than P, d6, d7, d9 was opened.

## 0. Why, and what it buys

Route R prices the beat by integrating `g_j(l)` over the first band `F` on a fixed point set: Gauss panels on
the six pyramids of the cube, log panels inside `r < R_IN`, dyadic panels toward the fold out to `R(n)`.
`g_j = A + B_j` is built from sixteen evaluations of the loop-plus-contact `Sigma` (four for the `Z` stencil
at `p = 0`, four for each of the three `p_j` stencils at `Z = 1`).

Two costs block the campaigns.

1. **Memory.** `gen_points` holds every point (40 bytes) and then flattens the per-thread vectors. Level 5
   (`140,356,800` points) needs about `5.6 GB` with a transient peak near `11.2 GB`; level 6
   (`195,706,368`) about `15.7 GB` at peak. PRICE-FORM-1 had to schedule both after census stage 2 for that
   reason alone. A point is a pure function of `(direction index, radial index)`: L2 makes it on the fly
   and the memory is fixed.
2. **The point.** One point of route R on P is sixteen `Sigma` evaluations of fifteen sub-steps each. The
   banked logs give the instrument's rate at sixteen threads: level 2 `11,400,000` points in `194 s`
   (`58,800` a second), level 3 `57,800` a second, level 4 `37,500` a second; Part 1 logged d9 (27
   sub-steps) at `4.9` times P's cost. The census's remaining stages are up to about `2.2e10` points.

Counted in the instrument's operation order (section 1 below), one `Sigma` on P is about `400` products of
2 by 2 complex matrices and `230` sine and cosine pairs, about `54,000` floating-point operations; a point is
about `870,000`. Three things in that order are repeated work that changes no bit when it is done once:

- the four `Z` evaluations at `p = 0` differ only in `zn`, which enters the five coefficient pairs and the
  contraction (about `10 %` of an evaluation); the band, the vertices and the contact are the same bits;
- the photon's phase and its walk matrix are the same in all sixteen evaluations;
- about `300` of the `400` matrix products are products with one sub-step matrix
  `cos(c) 1 - i sin(c) sigma_a`, whose entries have structural zeros; and many sine and cosine arguments
  repeat bit for bit across evaluations of one point.

Taken together the kernel's work is about `0.39` of the instrument's operation count. L1 measured a scalar
gain of `3.15` (`2332 ns` to `740 ns`), but that factor already includes leaving out structural zeros and the
heap, which the `0.39` counts again; and the L2 instrument allocates less per operation than L1's did (about
25 vectors per `Sigma` over 54,000 operations, against 12 over 5,900). Counted once, the kernel's work
relative to the instrument at L1's scalar rate is `0.5` to `0.8`, so **the expected single-thread gain is
`3.15 / (0.5 to 0.8)`, about 4 to 6**. L2G5 stakes `4`, the research lead's "clearly outperform"; outcome (c)
is a live possibility.

L2 is the beat's point, the point set of route R at any level, and the sum over one direction. The host sums
directions. The lane `l2gpu` evaluates the same directions on the graphics processor; it is the production
lane for long runs once certified, and it is not part of the kernel.

### Scope

Every list that keeps P's constants (`keeps_p_constants` in `lorentz3c_formula.rs`): `R_IN = 1.0`, the fold
scan from `R_IN` in `529` steps, `J = 3`. That is every census world `(kind, cut, offset)` with kind C or R,
mask `0x00` to `0x7f`, offset `0 <= o < 3m`; the seven different-per-frame lists `NUc<hex>` (kind NU); and
P, d6, d7, d9, which are the census worlds `Cc00o0`, `Cc08o0`, `Cc14o0`, `Cc55o0` bit for bit
(`worlds_census_tests` asserts the lists equal). Not in scope: `rev`, `Pmirror`, the mirrored links, and
every beat that computes its own `R_IN` (b1, b2, PP, e2, e4, PPrev, S, control).

## 1. Numbers and the binding order

All arithmetic is f64. No fused multiply-add. `C` and `M2` and every operation on them are as in
`lorentz.rs`: `C::mul` is `(a c - b d, a d + b c)` with each product formed first; `C::inv` is
`n = re re + im im`, `(re / n, (-im) / n)`; `C::scale(s)` multiplies both parts by the real `s`;
`M2::mul` is `r_ij = A_i0 B_0j + A_i1 B_1j`, each complex product formed first, then the one complex sum;
`M2::add`, `M2::sub` entry by entry; `M2::sc(c)` is each entry times `c` by `C::mul`; `M2::tr` is
`m00 + m11`; `M2::id()` and `M2::sigma(a)` are the constant matrices of `lorentz.rs`.

**The binding order is the instrument's.** Every function of the table in section 2 is computed with the
operations, the operands and the order of the function it names in `lorentz3.rs` and `lorentz3c_formula.rs`
at `42ee7cfc`, with the plant switches all off and `mirror_links` false. Where this file restates a
formula, the restatement and the source agree; where they ever disagree, the source binds and the
restatement is corrected by amendment.

**What the fragment may do differently, and only where every bit of every exported value is the same**
(the sign of a zero included; L2G1 holds it to that):
- compute a value once and reuse it wherever the referee computes the same operation on the same operand
  bits (the band, vertices and contact across the four `Z` evaluations; the photon's phase across all
  sixteen; a sine and cosine pair across equal arguments);
- leave out an operation with a structural zero (L1's rule, `SPEC_L1.md` section 1);
- skip a value the referee computes and never reads (`Ph.z = zb.powf(1/nb)` and `Ph.g` are never read).

**Transcendentals.** The instrument calls the platform's `sin`, `cos`, `asin`, `atan2`, `exp`. The kernel and
the referee in kernel mode (section 6) use:
- `sin x`, `cos x`: the two values of L1's `l1_sincos(x)`, unchanged. `step` and `C::exp_i` call it once per
  argument. Arguments satisfy `|x| < 64` (the test as L1 wrote it; a larger one or a NaN traps).
- `exp x`: S4's `$a_exp`, unchanged.
- `atan2(y, x)` for `y >= +0` (every call has `y = |v|`, a square root): fdlibm `e_atan2.c` restricted to
  that half plane. `k` is fdlibm's `(iy - ix) >> 20`, on the high words masked with `0x7fffffff` (not a
  difference of exponent fields; the two differ by one near the `+-60` edges). If `y = 0`: `+0` when `x > 0`
  or `x = +0`; `PI` when `x < 0` or `x = -0`. If `x = +-0` (and `y > 0`): `PIO2`. If `k > 60`:
  `z = PIO2 + 0.5 * PI_LO`; else if `x < 0` and `k < -60`: `z = 0`; else `z = $atan(|y / x|)` (S0's
  `$atan`, fdlibm `s_atan.c`). Then `z` when `x > 0`, `PI - (z - PI_LO)` when `x < 0`.
  `PI` bits `0x400921FB54442D18`, `PIO2` bits `0x3FF921FB54442D18`, `PI_LO = 1.2246467991473532e-16`.
- `asin x` for `0 <= x <= 1` (every call has `x = min(1, sqrt(max(0, 1 - s s)))`):
  `l2_atan2(x, sqrt((1 - x) * (1 + x)))`, the two factors in that order.

The kernel exports `l2_asin` and `l2_atan2` for the trig gate. `ln` is not computed: the one logarithm,
`ln(RMIN) = ln(1e-6)`, is a constant of the table (section 5) holding the platform's bits, and
`ln(R_IN) = ln(1.0) = 0`.

**`min`, `max`, `clamp`.** `steps` and `photon_w_band` use Rust's `f64::min`, `f64::max` and `f64::clamp`
(a NaN operand returns the other operand). WebAssembly's `f64.min` and `f64.max` propagate NaN and order
`-0 < +0`, so the fragment does not use them for these. It writes `max(x, y)` as `x > y ? x : y`,
`min(x, y)` as `x < y ? x : y`, and `clamp(x, lo, hi)` as Rust defines it: `if x < lo { x = lo }; if x > hi
{ x = hi }; x`. The referee uses Rust's own. The two agree in every bit here: no operand at these calls is a
NaN (every input is finite and every quantity is a finite sum, product or square root of finite values),
and the only possible tie of `+0` against `-0` (in `rho = max(min(t, 2 pi - t), 0)` and `min(vn, rho)`) is
followed by `0.01 x` and a clamp to a positive lower bound (`1e-13`, `1e-12`), which erases the sign.
L2G1 and L2G2(a) hold it.

**The host's conversion is not bit-bound.** `X_j = -(PV_j / (2 pi)^3 + c0)` on the host uses its own
`(2 pi)^3`, which may differ in the last bit from the instrument's `powi(3)`. That is harmless at L2G3's
precision; the gates that compare bits compare the totals, not `X`.

## 2. The point

**The list.** `l2_world(kind, mask, offset)` builds the matrix-order list exactly as
`beat_cut_list(Cut(mask), offset, kind)` (kind 0 = C, 1 = R) or `beat_frames_list([Cut(mask), Cut(0),
Cut(0)])` (kind 2 = NU, `offset` must be 0): `frame_pieces` over `BEAT_ORDERS`, the pieces of each step
split at `CUT_POINTS` inside it, widths as differences of those quarter-grid values (exact), the rotation
left by `o mod n`, the labels re-cut into runs of `m` for kind C and carried with the entries for kind R.
Per entry: `axis` (i32), `frame` (i32), `alpha` (f64). Then, as the instrument derives them:
`runs = frame_blocks(list).len()`; `wrapped` (first and last runs carry one label); `N = runs - wrapped`;
`J` the per-axis sum of `alpha` in list order (it is `3.0`; `l2_world` refuses a list where the three sums
differ by `1e-12` or more); `R_IN = 1.0`; `scan_steps = 529` (`ceil((2 pi - 1)/0.01)`, stated as the integer).

**The pieces, in the instrument's names** (each binds to the function it names):

| kernel (`c0_beat2.wat`) | instrument | what |
|---|---|---|
| `$l2_step(t, c, order)` | `lorentz3::step` | `X = cos(a c) 1 + sigma_axis (0, -sin(a c))`; order 1: `(sigma_axis X) (0, -a)` |
| `$l2_walk(k)` | `walk_matrix` | the ordered product from `id` |
| `$l2_vs(M)` | `vs_of` | `s`, `v_0, v_1, v_2` |
| `$l2_omega(M)` | `omega_of` | `atan2(|v|, s)` |
| `$l2_band(k)` | `band_l` | `pu`, `pl`, `lu = exp_i(-om)`, `ll = exp_i(om)` |
| `$l2_subterms(q, k)` | `sub_terms` | `T_s = (P_s(k+q) X'_s(k_a + 0.5 q_a)) S_{s+1}(k)` |
| `$l2_wchain(q, k)` | `w_chain` | `W_t = P_t(k+q) S_t(k)` |
| `$l2_cpart`, `$l2_chole` | `c_part`, `c_hole` | the coefficient pair per `delta`, drop_dn false |
| `$l2_loop(zb, p, w, l)` | `loop_impl_w`, `Closing::Inside` | `mdel`, the vertices per run, the contraction |
| `$l2_contact(p, w, l)` | `contact_w` | `D(0) [walk(p) (0.5 N - 0.5 sum a^2) + same-axis pairs in each run]` |
| `$l2_photon(l)` | `photon_w_band` | `2 asin(min(1, sqrt(max(0, 1 - s s)))) / N`, `s` of `walk(l/2)` |
| `$l2_sig(zb, p, l)` | `sigma_total_band` | `loop + contact` |
| `$l2_steps(l)` | `steps`, `fac = 1` | `hz = clamp(0.01 rho, 1e-13, 0.02)`, `hp = clamp(0.01 min(vn, rho), 1e-12, 0.02)` |
| `$l2_deriv(l)` | `derivative`, `fac = 1` | `A = Re st5` of `half_tr(Sigma(Z, 0, l))`; `B_j = -Im st5(comp_j) / J` |
| `$l2_g(l)` | the closure `f` of `run_core` | `[g_0, g_1, g_2, 1, q_0, q_1, q_2, 0]` |
| `$l2_fold(n)` | `fold_radius` | scan from `R_IN` by `+0.01`, bisection to `1e-14`, at most 80 halvings |

Restated where a slip is easiest:
- `st5(fp2, fp1, fm1, fm2, h) = ((fm2 - fp2) + (fp1 - fm1).scale(8.0)).scale(1.0 / (12.0 h))`; the four
  values are at `1 + 2h, 1 + h, 1 - h, 1 - 2h` (for `Z`) and `2h, h, -h, -2h` along `e_j` (for `p`).
- `half_tr(M) = M.tr() (0.5, 0)` by `C::mul`; `comp(M, i) = half_tr(sigma_{i-1}.mul(M))`, `i = 1, 2, 3`.
- `c_part(lam, d) = (first + ed (an - lam).inv()).scale(0.25 / sh)` with `ed = exp_i((-w) d)`,
  `first = ed lam.inv()` where `d >= 1` else `0`, `an = exp_i(N w).scale(zn)`, `sh = sin(w / 2)`.
  `c_hole(lam, d) = -(ed inner).scale(0.25 / sh)` with `ed = exp_i(w d)`, `bn = exp_i(-(N) w).scale(zn)`,
  `inner = (lam - bn).inv()` where `d <= 0`, else `bn (lam (lam - bn)).inv()`.
- The contraction: `tot = 0`; for `bo` in `0 .. runs`, for `bi` in `0 .. runs`: `m = mdel[bi - bo + runs - 1]`;
  `tot = tot - (phi_out[bo] m) phi_in[bi]`; for `a = 0, 1, 2`: `tot = tot + (sp_out[bo][a] m) sp_in[bi][a]`.
  On a wrapped list `phi_out[0] = phi_in[0] = 0` (the zero matrix, multiplied as the instrument does).
- Signs of zero. `so_a` and `si_a` start from the zero matrix and subtract their terms (`so = 0 - T_s`, then
  `so - T_s'`), and the contraction starts from the zero matrix: `0 - T` is not `-T` on an entry that is
  zero. `steps` takes `walk(-l)` with `-l = (-l_0, -l_1, -l_2)` by negation, while `band_l` at `p = 0` takes
  `k = p - l = (0 - l_0, ..)` by subtraction: where a component of `l` is `+0` these are `-0` and `+0`, not
  the same operand, and the one may not be reused for the other (the point script pins such points).
- `g`: `r2 = (l_0 l_0 + l_1 l_1) + l_2 l_2`; `r5 = (r2 r2) sqrt(r2)`; `q_j = (0.25 (r2 - (3 l_j) l_j)) / r5`.

## 3. The point set (route R's rule, generated on the fly)

**The rule** has six settings: `m_dir`, `ng_dir`, `panel`, `ng_in`, `m_w`, `ng_w`. The instrument's level
`k` ties them: `(m, ng, panel)` with `ng_dir = ng_in = ng_w = ng` and `m_dir = m_w = m`:

| level | `m` | `ng` | `panel` | directions `6 L^2`, `L = 2 (m+1) ng` | radial per direction | points |
|---|---|---|---|---|---|---|
| 1 | 6 | 4 | 1.0 | 18,816 | 56 + 28 = 84 | 1,580,544 |
| 2 | 9 | 5 | 0.5 | 60,000 | 140 + 50 = 190 | 11,400,000 |
| 3 | 12 | 6 | 0.25 | 146,016 | 336 + 78 = 414 | 60,450,624 |
| 4 | 15 | 6 | 0.25 | 221,184 | 336 + 96 = 432 | 95,551,488 |
| 5 | 18 | 6 | 0.25 | 311,904 | 336 + 114 = 450 | 140,356,800 |
| 6 | 21 | 6 | 0.25 | 418,176 | 336 + 132 = 468 | 195,706,368 |

Levels 1 to 4 are `level(k)` and `dir_rule` of the instrument; levels 5 and 6 are PRICE-FORM-1's
(stake, "Level 5, defined now"; amendment 1 section 2(b)). The six settings apart are there so that
PRICE-FORM-1's FP and FP-dir arms can be put on L2 by a later amendment; no gate here certifies them.

**Gauss–Legendre nodes and weights** are the instrument's own: the bits of
`holon_unify::lorentz::gauss_legendre(n)` for `n = 4, 5, 6, 8`, written into the table by `pinl2.rs`.
Neither side recomputes them.

**Directions.** `ed = dyadic(m_dir)`: `0, 2^-m, 2^-(m-1), .., 1/2, 1` (`m + 2` edges). The one-dimensional
list `uw`, in order: for `sg' = -1, +1`, for each panel `i` (`a = ed[i]`, `b = ed[i+1]`), for each node `q`:
`u = sg' (0.5 (xg_q + 1) (b - a) + a)`, `w_u = 0.5 (b - a) wg_q`. `L = len(uw)`. Direction `d` in
`[0, 6 L^2)` is `d = ((2 axis + sgi) L + iu) L + iv` (`sg = -1` where `sgi = 0`, `+1` where `sgi = 1`):
`e[axis] = sg`, `e[(axis+1) mod 3] = u_iu`, `e[(axis+2) mod 3] = u_iv`;
`nn = sqrt((1 + u u) + v v)`; `n = e / nn` entry by entry; `w_o = (w_u w_v) / ((nn nn) nn)`.
This is the instrument's order of `dirs` exactly.

**Radial points of direction `d`, in order.** Inner: `u0 = ln(RMIN)` (table bits), `u1 = 0`;
`npan = ceil((u1 - u0) / panel)`; for panel `ip`: `a = u0 + (u1 - u0) f64(ip) / f64(npan)`,
`b = u0 + (u1 - u0) f64(ip + 1) / f64(npan)`; for node `q`: `u = 0.5 (xg_q + 1) (b - a) + a`, `r = exp(u)`,
`w_r = ((((0.5 (b - a)) wg_q) r) r) r`; the point `l = r n`, weight `w_o w_r`, tag 1 where `r < 8e-6`, else 0.
Then the wedge: `rf = fold(n)`, `len = rf - R_IN`, `ed_w = dyadic(m_w)`; for panel `i`
(`a = ed_w[i] len`, `b = ed_w[i+1] len`), for node `q`: `x = 0.5 (xg_q + 1) (b - a) + a`, `r = rf - x`,
weight `((((w_o 0.5) (b - a)) wg_q) r) r` (the instrument's `wo * 0.5 * (b - a) * wg[q] * r * r`, left to
right), tag 2. (Operation order as `gen_points`; the inner radii and weights depend on the rule alone and may
be kept from `l2_rule`.)

**The volume of one direction.** `l2_vol_dir(d)` is channel 3 of the direction sum below with no integrand
evaluated: from `0`, `vol = vol + w 1.0` over the direction's points in the same order (the fold search is
the only work). It equals `tot_3` of `l2_dir(d)` bit for bit.

**The sum of one direction.** From `tot = inn = shell = 0` (8 values each), for each point in the order
above: `v = $l2_g(l)`; `tot_k = tot_k + w v_k` for `k = 0 .. 7`; the same into `inn` where the tag is 1 and
into `shell` where it is 2. This is `par_sum`'s inner loop.

**The host's sum** (`l2run.mjs` for the kernel, the lane's driver for `l2gpu`, the same rule): the
direction partials in rising `d`, each of the 24 values by Neumaier's compensated sum from zero. Then the
instrument's formulas: `PV_j = tot_j`, `X_j = -(PV_j / (2 pi)^3 + 1 / (24 pi^2))`,
`PV_out = shell_j`, `PV_in = tot_j - shell_j`, volume `tot_3`, quadrupole `tot_4 .. tot_6`, dropped core
`inn_j / 6.39`. The instrument sums in thread chunks, so its totals are not bit-comparable to any other
order; L2G3 compares at the record's printed precision.

## 4. Memory added (offsets in bytes)

`(global $HEADL2 i32 (i32.const 0x1F10000))` in `00_memory.wat`; the region is `0x20000` bytes: pages 497 and 498 (counted from 0), the last two pages of the
499-page memory. Fields from `HEADL2`:

| offset | type | name |
|---|---|---|
| 0 | i32 | kind (0 C, 1 R, 2 NU) |
| 4 | i32 | mask |
| 8 | i32 | offset |
| 12 | i32 | n (entries) |
| 16 | i32 | runs |
| 20 | i32 | wrapped |
| 24 | i32 | N (frames) |
| 28 | i32 | refusals |
| 32 | f64 | J |
| 40 | f64 | R_IN |
| 48 | i32 | scan_steps |
| 52 | i32 | m_dir |
| 56 | i32 | ng_dir |
| 60 | i32 | ng_in |
| 64 | f64 | panel |
| 72 | i32 | m_w |
| 76 | i32 | ng_w |
| 80 | i32 | npan |
| 84 | i32 | ndir (`6 L^2`) |
| 88 | i32 | nrad (radial points per direction) |
| 96 | f64 | fold (of the last `l2_dir`) |
| 0x100 | 16 f64 | OUT |
| 0x200 | 24 f64 | PART: `tot[8]`, `inn[8]`, `shell[8]` |
| 0x300 .. 0x600 | 48 x 16 | LIST: `axis` i32, `frame` i32, `alpha` f64 |
| 0x1000 .. 0x3000 | | UW: `(u, w_u)` pairs, at most 512 |
| 0x3000 .. 0x7000 | | RIN: `(r, w_r)` pairs, at most 1024 |
| 0x7000 .. 0x7400 | | ED, ED_W: dyadic edges, at most 64 each |
| 0x8000 .. 0x20000 | | WORK (the point's scratch; layout the fragment's own) |

The longest list is the full mask, `3 x 12 = 36` entries. No state outlives a call except the header, LIST,
UW, RIN, ED and ED_W. The memory is zero at instantiation; the host calls `l2_init` first.

## 5. Fragments and exports

**`src/c0_beat2.wat`** (hand-written) and **`src/c1_table_l2.wat`** (generated by `pinl2.rs`: the
Gauss–Legendre bits for `n = 4, 5, 6, 8`, `ln(1e-6)`, `PI`, `PIO2`, `PI_LO`, `CUT_POINTS`, the step edges of
the frame, as `(global $L2_.. f64 (f64.const 0x1.<13 hex>p<exp>))`, L1's form).

- `l2_init()`: zeroes the header; sets level 1.
- `l2_world(kind i32, mask i32, offset i32) -> i32`: section 2's list. Returns 1 where `kind` is 0, 1 or 2,
  `0 <= mask <= 0x7f`, `0 <= offset < 3 m` (and `offset = 0` for NU) and the axis sums agree; else changes
  nothing, adds 1 to `refusals`, returns 0.
- `l2_level(k i32) -> i32`: the table's level `k = 1 .. 6`; `l2_rule(m_dir, ng_dir, panel f64, ng_in, m_w,
  ng_w) -> i32`: the six settings, accepting `1 <= m <= 24`, `ng` in `{4, 5, 6, 8}`, `panel` in
  `{1.0, 0.5, 0.25, 0.125}`, `L <= 512`, `npan ng_in <= 1024`. Both fill UW, RIN, ED, ED_W; both refuse as
  `l2_world` does.
- `l2_ndir() -> i32`, `l2_nrad() -> i32`.
- `l2_sigma(z, p0, p1, p2, l0, l1, l2)`: `Sigma` into `OUT[0..8]` as the instrument's `pt` mode orders it,
  `(Re, Im)` of `comp(Sigma, i)`, `i = 0 .. 3` (`i = 0` the identity's half trace).
- `l2_point(l0, l1, l2)`: `$l2_g` into `OUT[0..8]`, `hz` and `hp` into `OUT[8]`, `OUT[9]`.
- `l2_fold_dir(d i32) -> f64`: the fold radius of direction `d`.
- `l2_vol_dir(d i32) -> f64`: section 3's volume of direction `d` (no integrand); refuses as `l2_dir`, returning `-1.0`.
- `l2_dir(d i32) -> i32`: section 3's direction sum into PART; returns the points summed. `d` outside
  `[0, ndir)`: adds 1 to `refusals`, zeroes PART, returns -1. No fold found within `scan_steps`: zeroes PART,
  returns -2 (the instrument panics there).
- `l2_asin(x f64) -> f64`, `l2_atan2(y f64, x f64) -> f64`; `l2_refusals() -> i32`.

The tier posts nothing to the ledger and writes no marks: it is an instrument tier, as L1.

## 6. The referee

`engine/crates/holon-kernel-ref/src/beat2.rs` (`pub mod beat2;`): `pub enum Trig { Platform, Kernel }`,
`pub struct Beat2` with the header's fields and `new(trig)`, `world(..)`, `level(..)`, `rule(..)`,
`sigma(z, p, l) -> [f64; 8]`, `point(l) -> ([f64; 8], f64, f64)`, `fold_dir(d) -> f64`,
`dir(d) -> ([f64; 24], i64)`, `vol_dir(d) -> f64`, `dir_points(d) -> Vec<([f64; 3], f64, u8)>` (for G-SUB and L2G2), exactly
sections 1 to 3 in the instrument's order, no `mul_add`. `Trig::Platform` calls Rust's `sin`, `cos`, `asin`,
`atan2`, `exp`; `Trig::Kernel` calls the kernel's (L1's `sincos`, S4's `exp` from `atom4`, `$atan` from
`coarse.rs`, section 1's `atan2` and `asin`). With `Trig::Platform` the referee is the instrument written a
second time; with `Trig::Kernel` it is the kernel's referee. `examples/pinl2.rs` writes
`src/c1_table_l2.wat` and `pinsl2.json` (kernel mode). `examples/gatel2_ref.rs` includes the instrument by
`#[path = "../../holon-unify/examples/lorentz3c_formula.rs"]`, as `worlds_census1` does, so the census's
instrument and route R's instrument are the code the gate calls.

## 7. The lane `l2gpu`

Device code in `engine/crates/holon-gpu` (outside the workspace, `cudarc`, the crate's own `nvcc` step),
flags as L1's lane: `-O3 -fmad=false -prec-div=true -prec-sqrt=true -arch=sm_89 -Xcompiler
-fno-fast-math,-ffp-contract=off`. Double precision throughout. It ports sections 1 to 3, including the
kernel's sine, cosine, `atan`, `atan2`, `asin` and `exp`, line for line; it is free in how it spreads a
direction's points over threads, but each direction's 24 partials are returned to the host, which sums them
by section 3's rule, each with its direction index and its count of points summed. Host driver: a Rust binary `l2gpu` in the same crate; it writes one record per run
(world, level, rule, counts, the 24 totals as hex, the converted values, the lane's digest, the kernel's
digest, and the audit of L2G7). The lane is held by L2G6 and, in every production run, by L2G7.

## 8. Scripts (`gatel2.mjs` and `pinl2.rs` run the same)

The generator is L1's (`SPEC_L1.md` section 8) from the seed `0x4C32_2026`; each script and each world starts
from the seed again. `pinl2.rs` writes every f64 it feeds the kernel as bits.

**The pinned worlds** (`W`): `Cc00o0` (P), `Cc08o0` (d6), `Cc14o0` (d7), `Cc55o0` (d9), `Cc01o0`, `Cc40o0`,
`Cc2ao0`, `Cc7fo0` (m = 12), `Cc00o1`, `Cc00o4`, `Cc08o3`, `Cc55o8`, `Cc7fo11`, `Rc00o1`, `Rc00o4`,
`Rc08o5`, `Rc14o2`, `Rc55o7`, `Rc7fo13`, `NUc01`, `NUc40`, `NUc7f`. They cover `m = 5, 6, 7, 9, 12`, both
kinds, wrapped lists with the first run of one entry and of several, offsets at and beyond `m`, and the
three NU masks.

- **trig**: 4096 `x = g` for `l2_asin` and 4096 `(y, x) = (g, (g - 0.5) 3)` for `l2_atan2`; FNV-1a 64 over the
  results; then `asin` at `0, 1e-300, 0.5, 1 - 2^-53, 1` and `atan2` at `(0, 1), (0, -1), (1, 0), (1, -0),
  (1e-300, 1), (1, 1e-300), (1e-300, -1), (0, -0)`, value by value.
- **list**: for each world of `W`: `n`, `runs`, `wrapped`, `N`, `J` and every entry; digest and in full.
- **sigma**: for each world of `W`, 64 points: `l_a = (g - 0.5) 2.4`, `z` from `{1, 1 + 1e-3, 1 - 1e-3,
  1 + 2e-3, 1 - 2e-3}` by `floor(5 g)`, `p = 0` or `p = (g - 0.5) 0.04 e_j` (`j = floor(3 g)`) by `g < 0.5`.
  Digest of `OUT[0..8]` over the 64, and the first four in full.
- **point**: for each world of `W`, 64 points inside `F` (`d = floor(g ndir)` at level 1, `r = g l2_fold_dir(d)`,
  `l = r n_d`)
  and the special points `l = 1e-6 e_0`, `l = (1e-6, 1e-6, 1e-6)`, `l = (pi/3 - 1e-7) e_a` for `a = 0, 1, 2`,
  `l = 0.5 e_1` (on an axis: structural zeros), `l = (0.3, 0, 0.2)`. Pinned: `OUT[0..10]` in full.
- **fold**: for each world of `W` at level 1: `l2_fold_dir(d)` at `d = 0, 1, L - 1, L, ndir/2, ndir - 1` and
  32 drawn `d`. Pinned in full.
- **dir**: P, d6, d7, d9 only, at each level 1 to 6: `l2_dir(d)` at the same 38 `d`. PART and the count
  pinned in full; and `l2_vol_dir(d)` at the same 38 `d`, equal bit for bit to PART's `tot_3`; pinned. (No sum over directions is made for any other world: a partial over one direction is not
  a price, and the scripts make no larger one.)
- **rule**: `l2_rule` at level 2's settings equals `l2_level(2)` in every UW, RIN and ED byte; the counts of
  the six levels as section 3's table.
- **refuse**: `l2_world(3, 0, 0)`, `l2_world(0, 0x80, 0)`, `l2_world(0, 0, 15)` (P has `3m = 15`),
  `l2_world(2, 1, 1)`, `l2_level(0)`, `l2_level(7)`, `l2_rule(25, 6, 0.25, 6, 15, 6)`,
  `l2_rule(15, 7, 0.25, 6, 15, 6)`, `l2_rule(15, 6, 0.3, 6, 15, 6)`, `l2_dir(-1)`, `l2_dir(ndir)`: returns
  and `refusals` pinned.

## 9. Gates

- **L2G1 bits.** Every pin of section 8 from the kernel equals the referee's in kernel mode.
- **L2G2 the referee against the instruments.**
  (a) *Bits, platform mode.* With `Trig::Platform`, at every world of `W` that is a census name and at the
  names `P`, `d6`, `d7`, `d9`: the referee's `sigma` equals the instrument's `sig` composed with `comp`, and
  its `point` equals `g_all` and `run_core`'s `f`, bit for bit, at the sigma and point scripts' points; its
  `dir_points` at level 1 and level 2 equal `gen_points` on P (by name and as `Cc00o0`) entry for entry
  (position, weight, tag; the instrument's flattened order is the direction order); and the instrument
  called as `d6` equals itself called as `Cc08o0` (likewise d7, d9, P) at every point.
  (b) *Tolerance, kernel mode.* **The points.** 4096 points inside `F` per world of `W` are formed once, on
  the instrument's side: the generator from the seed `0x4C32_2027`, `d = floor(g ndir)` at level 1, `n_d` and
  `r = g fold_radius(n_d)` by the instrument, `l = r n_d`; the same `l` bits are fed to both sides (the kernel's
  fold radius differs from the instrument's at the bisection's `1e-14`, so an `l` formed on each side would
  not be the same point). **The `Sigma` bar.** At the sigma script's points, each of the 8 values within
  `1e-12 max(1, |value|)` of the instrument's: L1 measured the kernel-mode referee against the instrument at
  `8.5e-14` (LG2), and this is that times ten. **The `g` bar, on the stencil's own scale.** Per component,
  `|g_kernel - g_instrument|_j <= 1e-12 (S_A / hz + S_B,j / (J hp))`, where `S_A` is the largest
  `|half_tr Sigma|` over the four `Z`-stencil evaluations and `S_B,j` the largest `|comp_j Sigma|` over the
  four `p_j`-stencil evaluations (the referee reports both with each point). Derivation: a `Sigma` value
  carries `1e-13` of itself (L1's `8.5e-14`, rounded up); `st5` sums its four values with coefficients of
  total weight `(1 + 1 + 8 + 8) / 12 = 1.5` and divides by `h`, so `g` carries at most `1.5e-13 S / h`;
  the bar is that times about seven. The error scales with `|Sigma| / h`, not with `|g|`, and the
  `p`-stencil's transcendental differences do not cancel (its arguments differ) and its `hp` can be below
  `0.01 rho`: the scaled bar covers all three. Reported: the distribution of
  `|g_kernel - g_instrument|_j / (S_A / hz + S_B,j / (J hp))` (median, 99.9th percentile, maximum) per world,
  and the points where `hz` or `hp` sits on its clamp, counted apart. These bars hold the point to its own
  arithmetic; the campaigns need far less (PRICE-FORM-1's `E` terms are about `1e-5` in `I`, the census's
  bars `1e-7` in `X`).
  (c) *The integral, kernel mode against platform mode.* On P at level 1: `|X_j(kernel) - X_j(platform)|`
  staked at most `2e-11`. **This is the bar that matters**: it is the transcendental share of L2G3's bar, and
  it is what the point errors of (b) add up to.
  (d) *The trig script.* `|asin|` and `|atan2|` differ from the platform's by at most `1e-15`, absolute.
- **L2G3 the record.** Computed by the kernel through `l2run.mjs` and by the lane, each from its direction
  partials summed by section 3's rule. Values (all banked on `origin/main`):

  | world | level | `X_0, X_1, X_2` | `PV_0` (`PV_1`, `PV_2` from the same file) | source |
  |---|---|---|---|---|
  | P | 2 | `0.0204695950, 0.0204696000, 0.0204695958` | `-6.1246849596` | `routeR_L2.txt`, Part 1 `P_L2.txt` |
  | P | 3 | `0.0205132497, 0.0205132448, 0.0205132440` | `-6.1355135115` | `routeR_L3.txt`, `P_L3.txt` |
  | P | 4 | `0.0205137979, 0.0205137930, 0.0205137922` | `-6.1356494973` | `routeR_L4.txt` |
  | d6 | 2 | `0.0186185419, 0.0186185408, 0.0186185414` | `-5.6655308358` | `d6_L2.txt` |
  | d6 | 3 | `0.0186592860, 0.0186592852, 0.0186592855` | `-5.6756374158` | `d6_L3.txt` |
  | d7 | 2 | `0.0184027312, 0.0184027358, 0.0184027294` | `-5.6119989650` | `d7_L2.txt` |
  | d7 | 3 | `0.0184431305, 0.0184431246, 0.0184431231` | `-5.6220200174` | `d7_L3.txt` |
  | d9 | 2 | `0.0181753168, 0.0181752959, 0.0181753049` | `-5.5555887622` | `d9_L2.txt` |
  | d9 | 3 | `0.0182151547, 0.0182151523, 0.0182151420` | `-5.5654705612` | `d9_L3.txt` |

  The level-2 rows of P, d6, d7, d9 and P's level-3 row are the census's own G-Part1 values. Each world is
  computed as its census name (`Cc00o0`, `Cc08o0`, `Cc14o0`, `Cc55o0`).
  **Bar, derived from the printed precision.** `X_j` is printed to ten decimals: half a unit is `5e-11`.
  The instrument's own summation order moved nothing printed: P at level 2 was run twice at different
  thread counts (route R and Part 1) with every `X_j` and `PV_j` the same to the last digit, while the
  quadrupole integral, a sum near zero, moved by `9e-13` in `PV` (`4e-15` in `X`). The transcendental
  share is L2G2(c)'s, staked at `2e-11`. So **`|X_j - printed| <= 1e-10`**: the half unit (`5e-11`), plus
  `2e-11` for transcendentals and about `4e-15` for order, with `3e-11` to spare. (The residual of the printed
  `X` against `X` formed from the printed `PV`, which is printed to `1e-10`, i.e. `4e-13` in `X`, is already
  known: from `-4.5e-11` to `+4.7e-11` over the rows; it is the print's own rounding and lies inside the half
  unit.) **`PV_j` within `1e-8` of the printed value, on all three axes.** In `PV` units: half a printed unit
  `5e-11`; order about `1e-12`; the transcendental share `2e-11` in `X`, which is `2e-11 (2 pi)^3 = 5.0e-9`
  in `PV`. The sum, `5.1e-9`, is under `1e-8`, which is also the census's G-Part1 bar on `PV_0`.
  The volume of `F` within `1e-8` of `4.95968318` (printed to eight decimals) at every row. The dropped core
  within `1e-9` of its printed three digits at every row. The quadrupole integrals below `1e-10` in
  magnitude. The direction and point counts are the sums of the counts the directions return (each `d` in
  `[0, ndir)` returned exactly once, each with `nrad` points), not `l2_ndir()`. The kernel makes P's three
  rows and the four level-2 rows; the lane makes all nine.
- **L2G4 regime.** No import; no `memory.grow`; `(memory 499 499)` before and after; every earlier gate script
  (`gate`, `gate1r`, `gate2`, `gate3`, `gate3n`, `gate3p`, `gate4`, `gatel1`) in its recorded state on the
  joined kernel; every earlier tier's pins byte-identical when regenerated (only the `kernel.wasm` line of
  each `pins*.sha256` changes). The gates and plants that name the page count move with it, as at L1.
- **L2G5 speed, staked.** Single thread. The box is shared, so the two sides are timed in one scheduler
  job, alternating kernel and instrument five times on the same core (both pinned with `taskset -c <k>`,
  the same `k`), and the ratio of the medians is read; no lane slice runs during an L2G5 job;
  `grace-sched status` at the start and end is printed. (a) The point: the kernel's `l2_point` against the
  instrument's `g_all` plus `f` (`LORENTZ3C_THREADS=1`) on the same 4096 points (L2G2(b)'s points), each
  pass at least ten seconds, on P and on d9. **Bar: the kernel at most one quarter of the instrument's time per point on each.**
  (b) The direction: `l2_dir` over the first 2000 directions of level 1 against the instrument's
  `gen_points` plus `par_sum` over the same directions, single thread, P; reported, with the instrument's
  resident memory beside the kernel's fixed 32.7 MB. (c) The lane's points a second on P at level 2 and
  the kernel's on sixteen instances, reported.
- **L2G6 the lane.** Built and run as section 7. (a) At the sigma and point scripts' points of every world of
  `W`: each `Sigma` value within `1e-13 max(1, |value|)` of the referee's (kernel mode), and each `g` value
  within L2G2(b)'s scaled bar `1e-12 (S_A / hz + S_B,j / (J hp))`, with its distribution reported; the
  number of points equal bit for bit is reported.
  (b) Its fold radii at the fold script's directions within `1e-13`. (c) Its direction partials at the dir
  script's directions within `1e-12 max(1, |value|)`. (d) Its nine L2G3 rows within `1e-12` of the
  kernel's in `X_j` where the kernel made the row, and within L2G3's bars everywhere.
- **L2G7 the audit, in every production run of the lane** (a gate of that run, not of the tier):
  (i) *coverage*: every `d` in `[0, ndir)` returned exactly once, each with `nrad` points; the run's
  direction and point counts are the sums of these returned counts, and they equal section 3's table;
  (ii) *every direction's volume*: the lane's `tot_3` of each direction within `1e-13` relative of the
  kernel's `l2_vol_dir(d)` for the same world and rule (one fold search per direction, about `0.3 %` of a
  direction's integrand work); a single dropped, zeroed or duplicated direction is caught here whatever its
  share of the volume (at levels 5 and 6 many directions hold less than `1e-12` of it, so the total volume
  alone could not see one); (iii) the quadrupole integrals below `1e-10`; (iv) every direction
  `d = s + 1009 i` (`s` the run's seed mod 1009) recomputed by the kernel, the lane's 24 partials within
  `1e-12 max(1, |value|)`. A red audit voids the run.

## 10. Plants (`plantsl2.mjs` for the kernel, `plantsl2_ref.rs`, `plantsl2_gpu.sh`; each a one-line change to a copy)

| # | plant | must turn red |
|---|---|---|
| LP1 | `contact_w`'s `0.5 N` written with `runs` (differs on wrapped lists only) | L2G1, on the kind R pins only |
| LP2 | `c_hole`'s `d <= 0` written `d < 0` | L2G1 |
| LP3 | `st5` with `fp1` and `fm1` exchanged | L2G1 |
| LP4 | the wedge weight with one factor `r` dropped | L2G1 (dir), L2G3 |
| LP5 | the rotation by `o + 1` (the census's plant 5) | L2G1 (list) |
| LP6 | `atan2`'s `x < 0` branch without `PI_LO` | L2G1 (trig) |
| LP7 | the referee, platform mode, with one triple product formed `A (M B)` | L2G2(a) |
| LP8 | the referee's table weight `wg[0]` for `n = 5` raised by one ulp | L2G2(a) (`dir_points` at level 2) |
| LP9 | `npan` by `floor` in place of `ceil` (55 inner panels at panel 0.25) | L2G1 (rule counts), L2G3 |
| LP10 | P's level-3 totals handed to the level-2 comparison | L2G3 (`X` off by `4.4e-5`) |
| LP11 | `X_1` raised by `2e-10` after the sum | L2G3; and raised by `2e-11` it must stay green (the bar is not loose) |
| LP12 | `(import "env" "sin" ...)` added; and apart, a `memory.grow` in a dead function | L2G4 |
| LP13 | the speed gate fed the instrument's own time as the kernel's | L2G5 |
| LP14 | the lane with the second same-axis pair of each run left out of the contact | L2G6(a) |
| LP15 | the lane, at level 2, with the partials of the named direction `d*` zeroed (with `s` chosen so that `d*` is outside the audit's sample); and apart, `d*` not returned | L2G7 (ii) volume; (i) coverage |
| LP16 | `asin` written `atan2(x, sqrt(1 - x))`, in the fragment and in the referee's kernel mode alike (an error the two share, invisible to L2G1) | L2G2(d) and L2G2(b) |
| LP17 | the coefficient `S1` of L1's sine moved by `1e-12` relative, in the fragment and the referee's kernel mode alike | reported: L2G2(b)'s ratio distribution and Sigma differences, and L2G2(c); no gate is expected to turn red (a smooth error is not amplified by the stencil) |

**The named direction `d*`.** The first direction of the panel pair `u, v in [1/2, 1]` on the pyramid
`+e_0`: `iu* = L/2 + m_dir ng_dir` (the first node of the last panel of the positive half of `uw`),
`d* = ((2 0 + 1) L + iu*) L + iu*`. Level 2: `L = 100`, `iu* = 95`, `d* = 19,595`; level 5: `L = 228`,
`iu* = 222`, `d* = 102,822`; level 6: `L = 264`, `iu* = 258`, `d* = 138,066`. Its share of the volume of
`F`: `w_o rf^3 / 3` over `4.95968318`, about `1e-4` (estimated from `u = v` near `0.52`, `w_o` near `1e-3`,
`rf` near `1.1`); the gate prints the computed share. With L2G7 (ii) in place any direction is caught; `d*`
is named so the plant is the same run every time.

## 11. Outcomes: exactly one, read in this order

- **(d) not certified.** L2G1, L2G2, L2G3 (the kernel's rows) or L2G4 red, or a plant of LP1 to LP13 or LP16
  missed.
  Nothing changes in WORLDS-CENSUS-1 or PRICE-FORM-1; the failing gate is reported.
- **(c) certified, speed owed.** Not (d), and L2G5(a) above its bar on P or on d9. The tier ships; the
  research lead's rule (the kernel outperforms Rust significantly before finer resolution is computed on it)
  holds the amendments: neither campaign uses L2 until a further speed stake is met.
- **(b) certified, the lane not.** Not (d) or (c), and L2G6, the lane's L2G3 rows or LP14, LP15 red. The
  campaigns may use the kernel (through `l2run.mjs`, sixteen instances under grace-sched), not the lane.
- **(a) certified with the lane.** Every gate green and every plant caught. The campaigns may use the lane,
  with L2G7 in every run, and the kernel.

## 12. Running it on the shared box

Every build, gate and run goes through the scheduler, one at a time, never detached:
`~/.local/bin/grace-sched run --owner holon --kind "L2 <what>" --peak <GB> --priority low --timeout <s>
--wait 86400 -- <cmd>`; exit 75 means resubmit. Kernel runs cap their instances at the thread count named in
`--kind`.

**The graphics processor.** `l2gpu` jobs go through the same command with `--kind "l2gpu <campaign> <world>
L<k> slice <i>"` and never run while a LOCK-ENTROPY or ARRAY-DRIVE-1 GPU phase runs or is reserved:
- a lane run is cut into slices of directions, each its own scheduler job with a `--timeout`; slice
  partials are kept on disk and the run resumes by slice;
- the first act of each slice, before the CUDA context opens: `grace-sched status` shows no running or
  waiting job whose kind starts `holon:LOCK-ENTROPY` or `holon:ARRAY-DRIVE-1` and names a GPU phase, and
  `nvidia-smi --query-compute-apps=pid --format=csv,noheader` lists no process; otherwise the slice exits
  without touching the device and is resubmitted;
- no two lane jobs run at once.

What this cannot do. grace-sched's reservations are per owner, and LOCK-ENTROPY and ARRAY-DRIVE-1 also run as
`holon`, so a reservation held by either cannot be told apart from any other `holon` reservation; and the
check before the context opens is racy (a timing phase can start between the check and the launch). The worst
case is a voided ARRAY-DRIVE-1 or LOCK-ENTROPY block (ARRAY-DRIVE-1's G-GPU-IDLE voids any block another GPU
user touches), not a wrong lane result: the lane's numbers do not depend on what else runs. A shared `flock`
taken by every GPU phase of the three campaigns would close the race; it needs an amendment on their side.
