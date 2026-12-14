# The kernel, tier LANDSCAPE: the carrier's gap over a face of the zone, as the read's strength rises. The contract the fragment is written against

FROZEN 2026-12-13 by the lead, after one adversarial review (the revision is `192b2839`). The draft (`ddae89e9`) was committed alone before any fragment,
referee line, pin or scene code existed. The review is `landscape_prefreeze/REVIEW.md` (fix-then-freeze: B 6, M 9,
S 12, N 4); the research lead accepted every finding and ruled on M5 and M7; the answer to each item is
`landscape_prefreeze/REVIEW_RESPONSE.md`. This revision is the one pass. Nothing has been written, built or run. Names,
offsets and operation order are binding once frozen: the gates compare bits.

**What it is for.** A ladder scene, "why light keeps one speed" (section 11), that shows the four-band carrier HAND-5
stakes as a landscape: every point of one face of the walk's zone, its height and colour the carrier's gap on the
line of the zone behind it, from the massless beat (`lambda = 0`), where the slow nodes' shadows are dark pits and
HAND-1's ridges are the dark valleys between them, to the walk's own strength (`lambda = 1`), where every cell is lit
but the origin's, light's own cone. On the way the gaps of four node orbits close for an instant, each at the strength
the Lean says.

**The tier.** One self-contained module, `engine/kernel/kernel_landscape.wasm`, built by
`engine/kernel/build_landscape.sh` from `engine/kernel/src_landscape/*.wat` in name order, on pages of its own, as tier
COPIES is. It carries its own sine and cosine, its own `atan2` and its own fifteen-hop walk, written token for token
after the certified routines (section 2), and calls nothing outside itself. It joins the lanes kernel later by digest.
The Rust referee is `engine/crates/holon-kernel-ref/src/landscape.rs`, `pub struct Landscape`, scalar, bit for bit,
self-contained outside its tests (`std` and `holon_draw` only), so the page's crate compiles the same file by
`#[path]`. On the page it is slot 6 of the tier bus (`crate::tier`, `SLOTS = 7`; slot 5 is COPIES).

**What it rests on.**

- `CIRISHolon.MirrorCarrier.carrier`, `node_carrier`, `mix_split`: the carrier `W = E diag(U, V) E`, `E = mix (m / 2)`;
  at a node `W = s . mix m`.
- `CIRISHolon.NodeGap.sep_qn`, `sin_halfGap`: at a node the two levels of the carrier's block are `2 |sin m|` apart,
  and `|sin m| = sin mu`, `mu = dist (m, pi Z)` the half-gap.
- `CIRISHolon.NoLogAtOne.rep`, `orbitM_eq`, `closing_cases`, `closings`, `massless_at_one`, `closing_above_quarter`:
  the ten orbits and their masses at `lambda = 1` exactly; a node's gap closes exactly at `lambda = j pi / M`; in
  `(0, 1]` the closings are `(pi, pi, pi)` at `pi/8` and `pi/4`, both corner orbits at `pi/6`, `(pi, pi, 0)` at
  `3 pi/16`, the orbit at `pi - theta` at `pi / M_9 = 0.397241` and `2 pi / M_9 = 0.794481`, and no other; at
  `lambda = 1` the only massless orbit is the origin.
- `conformance/unify/HAND5_STAKE.md` (frozen), section 2: the beat `U(k)` of `beat_list`, the mirror `U(k)^dagger`, the
  mass `m(k) = lambda G(k) / 3`, `G(k) = sum_a [4 (1 - cos k_a) + (1 - cos 2 k_a)]` (`ReadLaw.G`), the carrier as
  above. That a rate read once a beat is that mass (R-ONE) is owed there, section 7.
- `conformance/unify/HAND6_STAKE.md` and `conformance/kernel_spike/SURVEY_HAND6.md` (branch `hand1/hand6-stake`,
  `3661f1a1`, a stake draft under its review): at `lambda = 1` the four-band gap `min (Phi, pi - Phi)` has its smallest
  minima `0.11104` (4 points) and `0.11178` (4); the ridge's floor (survey section 11) at a beat gap of `0.010` to
  `0.075`, lifted at `lambda = 1` to `1.17` to `1.57`. These are the survey's numbers at its own figures; section 9
  says what this tier records itself.
- The speed gates were lifted on 2026-12-07 ("All holds lifted, forget performance targets"): there is no staked
  benchmark for this tier to beat, and none is staked here.

## 1. The gap in closed form, the method stated

On the staked carrier (`V = U^dagger`) the four eigenphases need no eigen-solver. Write the beat as a unit quaternion,
`U = s 1 - i v . sigma` (`s^2 + |v|^2 = 1`), so `diag(U, U^dagger) = s 1 - i (v . sigma) tau_z`, and
`E = cos (m/2) - i sin (m/2) tau_x`. Since `E tau_z = tau_z E^dagger`, `E (v . sigma) tau_z E = (v . sigma) tau_z`, and

    W = E diag(U, U^dagger) E = s cos m 1 - i A,   A = s sin m tau_x + (v . sigma) tau_z,
    A^2 = (s^2 sin^2 m + |v|^2) 1

(`tau_x` and `tau_z` anticommute and both commute with `v . sigma`). So `W^2 - 2 (s cos m) W + 1 = 0`: the
eigenvalues of `W` are `e^(+i Phi)` and `e^(-i Phi)`, each twice, with

    cos Phi = s cos m,   sin Phi = sqrt (s^2 sin^2 m + |v|^2),   Phi in [0, pi].

This is the value of HAND-5's `lam_F = (cm * s, an)` (SPEC_HAND5 section 3.6, step 4), not its bits (HAND-5 forms
`an` as `sqrt((a0 a0) + (a2 a2))` with `a2 = sg vn`, `vn = sqrt(VV)`; this tier forms `sqrt((a a) + VV)`). The review
checked the identity at 1,200 random modes, every entry within `2.5e-16`; it is the factored form of HAND-5's referee
(`fd375d0c`, "cos Phi = cos m cos omega"), a convergent check. **The height at a point is the four-band gap
`g = min (Phi, pi - Phi)`, HAND-6's measure.** At a node (`v = 0`, `s = +-1`) `g = dist (m, pi Z) = mu`, and
`2 sin g = 2 |sin m|`, `NodeGap.sep_qn`. Off the nodes `g = 0` exactly when `v = 0` and `sin m = 0`, so with the
closed form and the beat's node set the gap's positivity at `lambda = 1` off the origin is `massless_at_one`. The
closed form's Lean statement is a 4 by 4 identity in the style of `WilsonRead.dirac_sq` and `MirrorCarrier.node_carrier`,
owed to `MirrorCarrier`; gate G-LS0 does its arithmetic until then.

## 2. The regime and the carried routines

`f64`, `i32`, `i64` core instructions only, with `f64.sqrt`. No SIMD, no fused multiply-add, no bulk memory, no
threads, no reference types, no imports, no start function, no table, one memory `(memory 86 86)` exported as
`memory` (`5,636,096` bytes). A product binds before a sum, a bracket is taken first, every chain of products and of
sums runs left to right as written, every sum from `+0.0` at the first index named. No routine stores or returns a NaN.
All values little-endian; integer comparisons signed. `clamp01(x)` is `1.0` if `x > 1.0`; else `x` if `x > 0.0`; else
`0.0`, two comparisons.

The fragment carries three routines, each the certified routine's operations token for token, with the constants
written as `f64.const` with their bits in the fragment and as `f64::from_bits` in the referee:

- `ls_sincos(x) -> (sin, cos)`: `loop1::sincos` (`b0_loop1.wat`'s `$l1_sincos`): the reduction by `INVPIO2`,
  `PIO2_1`, `PIO2_1T`, the `ks` and `kc` polynomials with the constants `S[0..5]` and `C[0..5]` of `loop1.rs`, the
  quadrant by `n & 3`; arguments `|x| < 64` (section 5 keeps every argument below `16`).
- `ls_atan2(y, x)`: `bk_trig::atan2_k` (`d0_hand1.wat`'s `$h1_atan2`, L2's `$b2_atan2` token for token).
- `ls_walk(k) -> (v0, v1, v2, s)`: HAND-1's `walk_matrix` on `beat_list` (`list_id 0`, frames `[2, 0, 1]`, `[1, 2, 0]`,
  `[0, 1, 2]` in matrix order, each `(o0, 0.5) (o1, 0.5) (o2, 1.0) (o1, 0.5) (o0, 0.5)`; SPEC_HAND1 sections 3, 4.1 with
  `order 0`, 4.2) with the 2 by 2 complex product of `holon_unify::lorentz::M2::mul` (each entry `(a00 b0j) + (a01
  b1j)`, each complex product formed first), then `vs_of` (SPEC_HAND1 section 4.3, step 2).

Gate G-LS7 checks all three bit for bit against the certified routines on the table's 216,000 points.

## 3. The grid: one face, the zone seen through it

`N = 60`. The coordinate `c(j) = (-PI) + (f64(j) * (2.0 * PI / 60.0))`, `j = 0 .. 59`, with `PI` the `f64` nearest
`pi` and `2.0 * PI / 60.0` computed once as written. `c(0)`, `c(15)`, `c(30)`, `c(45)` are `-pi`, `-pi/2`, `0`,
`pi/2` exactly as `f64`; `c(10)`, `c(20)`, `c(40)`, `c(50)` differ from the `f64` of `-2pi/3`, `-pi/3`, `pi/3`, `2pi/3`
by `-4.4e-16`, `-2.2e-16`, `-2.2e-16`, `-4.4e-16`. So the 28 nodes of orbits 0 to 7 lie on grid points (to those
offsets); the 8 nodes of the two `theta` orbits lie `0.038` off the grid in each component.

**The face** is `(k_1, k_2) = (c(i), c(j))`, `3,600` cells. **The height of a face cell** is the smallest gap on the
line of the zone behind it:

    H(i, j) = min over l = 0 .. 59, in order, ties to the first, of g(c(i), c(j), c(l)),

except the origin's cell `(30, 30)`, whose line holds the origin (`g = 0` at every strength): there the minimum runs
over `l != 30`, and the origin is drawn as light's own cone (section 8). The `l` that gives the minimum is `DEPTH(i, j)`.
So the face shows the zone's slow places: the 36 nodes fall in 24 face cells (16 holding nodes of orbits 0 to 7, 8 the
nearest cells to the `theta` orbits' shadows).

**The table, once (`ls_table`).** For every grid point `t = (i 60 + j) 60 + l`, `p = (c(i), c(j), c(l))`:
`(v0, v1, v2, s) = ls_walk(p)`; `S[t] = s`; `VV[t] = ((v0 v0) + (v1 v1)) + (v2 v2)`;
`G[t] = (gfun(c(i)) + gfun(c(j))) + gfun(c(l))`, `gfun(x) = (4.0 * (1.0 - cx)) + (1.0 - c2x)` with
`(_, cx) = ls_sincos(x)`, `(_, c2x) = ls_sincos(2.0 * x)`. Three arrays of `216,000` `f64` (section 4). The node rows
(section 6) get the same three values at their own `k`.

**One strength.** `ls_set_lambda(lam)` stores `lam` if `0.0 <= lam <= 1.0`, `1.0` if `lam > 1.0`, else `0.0` (a NaN
gives `0.0`). `ls_frame()`: `mlam = lam / 3.0`; for each face cell in `(i, j)` order and each `l` in order, with `t` as
above: `m = mlam * G[t]`; `(sm, cm) = ls_sincos(m)`; `a = S[t] * sm`; `sn = sqrt((a * a) + VV[t])`; `cs = S[t] * cm`;
`Phi = ls_atan2(sn, cs)`; `g = Phi` if `Phi <= (PI - Phi)` else `PI - Phi`. Then `H`, `DEPTH`; then each node row's own
`g` into `NODEG` (section 6); then the header's readouts (section 5). `m <= 8 lam <= 8`, so every `ls_sincos` argument is
below `16`.

## 4. Memory

| offset | size | name |
|---|---|---|
| `0x0000` | 256 | HEADER (section 5) |
| `0x0100` | 16 x 8 | STYLE (f64, section 8) |
| `0x0180` | 8 x 4 | PAINT (rgba bytes, section 8) |
| `0x0200` | 36 x 64 | NODES (section 6), a data segment the referee writes, pinned |
| `0x0C00` | 36 x 8 | NODEG, each node row's own `g` at the strength set (f64) |
| `0x1000` | 3,600 x 8 | `H` (f64), to `0x8080` |
| `0x8100` | 3,600 x 4 | `DEPTH` (i32), to `0xB940` |
| `0x10000` | 216,000 x 8 | `S`, to `0x1B5E00` |
| `0x1C0000` | 216,000 x 8 | `VV`, to `0x365E00` |
| `0x370000` | 216,000 x 8 | `G`, to `0x515E00` |
| `0x520000` | 4,096 x 52 | MARKS, to `0x554000` |

The memory's end is `0x560000` (86 pages). The table is three arrays, each in `t` order.

## 5. The header

| offset | type | name |
|---|---|---|
| `0` | i32 | `regime`: 0 before `ls_table`, 1 after |
| `4` | i32 | `mark_count` |
| `8` | f64 | `lam` |
| `16` | f64 | `hmin`, the smallest `H` over the face, the origin's cell out |
| `24` | i32, i32 | `imin`, `jmin`, its cell (first in `(i, j)` order) |
| `32` | f64 | `h0`, `g` at the origin (row 0 of NODES), `0.0` |
| `40` | i32 | `nclose`, the node rows of orbits 1 to 9 with `NODEG <= CLOSE_EPS` |
| `44` | i32 | `0`, reserved |
| `48` to `255` | | `0` |

`CLOSE_EPS = 1e-9`.

## 6. The nodes

NODES holds 36 rows of 64 bytes, in the order of `NoLogAtOne.rep`'s orbits and, within an orbit, of the signs and
permutations in lexicographic order of `(k_1, k_2, k_3)`: `i`, `j`, `l` (i32: the face cell and the line's index for
orbits 0 to 7; for orbits 8 and 9 the nearest grid indices, `round((k_a + pi) 60 / (2 pi))` mod 60), `orbit` (i32),
then `k_1`, `k_2`, `k_3` (f64; for orbits 0 to 7 `c(i)`, `c(j)`, `c(l)`; for orbits 8 and 9 the exact node, with
`theta = ls_atan2(gs, gc)`, `gs = (sqrt(5.0) - 1.0) / 2.0`, `gc = sqrt(gs)`), then `S`, `VV`, `G` at that `k` (f64,
written by `ls_table`), then 8 bytes `0`. The referee writes the 36 rows' first 40 bytes as the module's data segment;
the pin holds them.

`ls_frame` writes each row's own `g` at its own `k` into NODEG, by the same operations as section 3.

## 7. The closings

The host (the scene) sets each closing strength exactly, as the `f64` of `(f64(j) * PI) / M_o` written in that order,
`M_o` the `f64` of `NoLogAtOne.orbitM`: `(16.0 / 3.0)`, `8.0`, `6.0`, and `M_9 = (6.0 + (4.0 * gc)) - (2.0 * gs)`. At a
closing the closing rows' `NODEG` falls under `CLOSE_EPS`; each such row of orbits 1 to 9 is drawn as a flash at its
face cell (section 8), so the two `theta`-orbit closings flash at their nearest cells, read at their exact `k`. At a
closing node on the grid the node is its line's minimum, so its cell's `H` goes to `0` with it.

## 8. The marks

`ls_marks()` writes, in this order, records packed as `holon_draw::Instance::pack_as` writes them (the base kernel's
52-byte record: `pos`, `size`, `aux` 9 x f32, `angle` f32, `rgba` 4 x u8, `tag` u32, then `kind`, `detail`, `flags`,
`variant`; every field not named below is `0`, `angle` `0.0`, `detail` `0`, `flags` `0` but where `pin` is named):

1. **The land:** for each face cell `(i, j)` in order, the origin's cell included: kind 5 (Box);
   `t = sqrt(clamp01(H / (PI / 2.0)))` (the square root lifts the small gaps, so the floor is seen at `lambda = 1`);
   `h = HMAX * t`; `pos = (c(i) * SCALE, c(j) * SCALE, h / 2)`; `size = (CELL, CELL, h)`; `aux = (f32(H),
   f32(f64(DEPTH)), 0)`; `rgba` each of red, green, blue `i32.trunc_f64_u(b0 + (t * (b1 - b0)))` from PAINT 0 (dark)
   to PAINT 1 (lit), alpha 255.
2. **The closings:** for each NODES row of orbits 1 to 9 with `NODEG <= CLOSE_EPS`, in row order: kind 7 (Sphere) at
   `(c(i) * SCALE, c(j) * SCALE, HMAX + 0.5)`, `size = (FLASH, 0, 0)`, PAINT 2, alpha 255, variant `0x30`, `tag = 2`.
3. **Light's own cone:** kind 7 at `(0, 0, 0.5)`, `size = (CONE, 0, 0)`, PAINT 3, alpha 255, `tag = 1`, pin.

**STYLE** (`ls_style(slot: i32, v: f64)` stores one, a slot outside 0 to 15 ignored; `ls_style_reset()` stores the
defaults and `0.0` in slots 5 to 15): 0 `SCALE` `1.0`; 1 `HMAX` `2.0`; 2 `CELL` `2 PI / 60` as written in section 3;
3 `FLASH` `0.35`; 4 `CONE` `0.25`. **PAINT** (`ls_paint(slot: i32, rgba: i32)`, the four bytes little-endian, its
lowest byte red, a slot outside 0 to 7 ignored): 0 dark `(18, 22, 30)`, 1 lit `(212, 154, 54)`, 2 flash
`(255, 255, 255)`, 3 light `(237, 233, 223)`, each fourth byte 255; 4 to 7 `0`. `ls_table` begins with
`ls_style_reset` when `regime = 0`.

`ls_marks_ptr() -> i32` returns `0x520000`. `ls_mark_count() -> i32`. `ls_digest() -> i64`: FNV-1a 64 over MARKS
`[0, mark_count x 52)`, then the header's bytes `[0, 48)` as section 5 sets them.

## 9. Exports, all of them

`memory`, `ls_table`, `ls_set_lambda(lam: f64)`, `ls_frame()`, `ls_marks() -> i32`, `ls_marks_ptr() -> i32`,
`ls_mark_count() -> i32`, `ls_digest() -> i64`, `ls_hmin() -> f64`, `ls_h0() -> f64`, `ls_nclose() -> i32`,
`ls_h(i: i32, j: i32) -> f64` (`-1.0` outside 0 to 59), `ls_nodeg(r: i32) -> f64` (`-1.0` outside 0 to 35),
`ls_gap_at(k1: f64, k2: f64, k3: f64, lam: f64) -> f64` (one point's `g` by section 3's operations at the `lam` given,
clamped as `ls_set_lambda`; `-1.0` if any `|k_a| > 4.0`, so every `ls_sincos` argument stays below `16`), `ls_style`,
`ls_paint`, `ls_style_reset`. 17 names.

## 10. Gates (each compares the kernel with the referee, with the certified routines, or with a stated number)

- **G-LS-B, the build.** `wasm-tools parse` accepts the module and validates it with SIMD, threads, bulk memory and
  reference types off; 0 imports; the memory is 86 pages, and 86 pages after every script; the exports are section 9's
  17 names and no other.
- **G-LS0, the closed form** (the referee's test, apart from the bits). At 1,000 points (L1's LCG, seed
  `0x4C53_2026`) and `lam` in `0.13`, `0.37`, `0.81`, `1.0`: `W = E diag(U, U^dagger) E` built by the test's own 4 by 4
  products from `holon_unify::lorentz3::walk_matrix` and `vs_of` (public on main) and `E = mix (m / 2)` with platform
  `sin` and `cos`, against `s cos m 1 - i A`, every entry within `1e-15`; `A^2 - (s^2 sin^2 m + |v|^2) 1` within
  `1e-15`; the minimal polynomial `W^2 - 2 (s cos m) W + 1` within `1e-14`, entry by entry; `tr W = 4 s cos m` within
  `1e-15`. The bars sit above the review's measured `2.5e-16`, `3.3e-16`, `2.2e-15`.
- **G-LS1, the bits.** 24 scripts from splitmix64 (seed 3), `u` the next 53 bits over `2^53`, `pick(m) = floor(u m)`:
  `ls_table`; then `4 + pick(17)` calls, each by `pick(6)`: 0, 1, 2: `ls_set_lambda(u)` then `ls_frame()`;
  3: `ls_style(pick(5), d (0.5 + u))` with `d` that slot's default; 4: `ls_paint(pick(4), the high 32 bits of the next
  output)`; 5: `ls_marks()`. After every call the kernel against the referee bit for bit on: the header's 256 bytes,
  STYLE, PAINT, NODES, NODEG, `H`, `DEPTH`, MARKS over `mark_count x 52`, `ls_digest`, `ls_h` at `(-1, 0)`, `(0, 0)`,
  `(59, 59)`, `(60, 0)`, `ls_nodeg` at `-1`, `0`, `35`, `36`, and `ls_gap_at` at 64 points drawn from the script
  (`k_a = 8 (u - 0.5)`, so some fall past `4.0`).
- **G-LS2, the nodes, at each row's own point.** At `lam` in `0`, `0.25`, `0.5`, `1`: for each NODES row of orbits 1 to
  9, `NODEG` against `dist (lam orbitM_o, pi Z)` (the referee's closed form at the exact node, `m = lam orbitM_o`,
  `orbitM_eq`) and `2 sin NODEG` against `2 |sin m|` (`NodeGap.sep_qn`), within the row's
  `B_node = 1.33e-14 + (lam / 3) 1.07e-14 + 4.5e-16 + 3 ||k_row - k_n||_1`. Derived: at a node `|v| <= 15 x 4 x 2^-52`
  from the fifteen hops' rounding; `G` from six `ls_sincos` within `6 x 8 x 2^-52`, into `m` times `lam / 3`; one
  `ls_sincos` and one `ls_atan2` within `2^-52` each; the grid's offset from the node through
  `NodeGap.beat_lipschitz` (`|Delta q| <= 3 ||Delta k||_1`). The referee computes each row's bound; it comes to at most
  `1.9e-14` at `lam = 1` (the largest offset `||k_row - k_n||_1 = 4.4e-16`, orbit 2's rows, so `3 x` it is `1.3e-15`;
  the `theta` orbits' rows hold the exact `k`, offset `0`). At `lam = 0` the same
  bound, not "exactly zero" (the review read `1.7e-16` to `2.3e-15`). Plant P-LS2: `mlam = lam / 2.0`.
- **G-LS3, the closings.** At each closing strength of section 7, set exactly: the closing orbit's rows have
  `NODEG <= 1e-9`; `nclose` is their count; no other row is under `1e-9`; the flash marks are exactly those rows', in
  row order. At `lam_c +- 1e-3`: every row of orbits 1 to 9 is above `1e-4` (`|sin (M delta)| >= (2 / pi) M delta`,
  `M >= 16/3`, so above `3.3e-3`), `nclose = 0` and no flash mark is written. On the ladder `lam = n / 1000`,
  `n = 1 .. 1000` (none a closing; the review's smallest node gap there `2.6e-4`, `n = 589`): every row above `1e-9`,
  `nclose = 0`, no flash. Plant P-LS3: `CLOSE_EPS = 1e-2`: at `lam_c +- 1e-3` the closing orbit's rows (`5.3e-3` to
  `8.0e-3`) and at `n = 589` orbit 4's (`2.6e-4`) count and flash, and G-LS3 is red.
- **G-LS4, light alone at the full strength.** At `lam = 1`: `ls_h0() = 0.0` exactly (`U = 1`, `G = 0` at the origin,
  so `m = 0`, `sn = 0`, `Phi = 0`); every face cell's `H > 0`, the origin's cell (its line without the origin, `0.314`)
  among them, and `hmin > 0.1` (this review's grid: `0.14917` at `(14, 46)`; the positivity is `massless_at_one` with the
  closed form, section 1; the `0.1` is under HAND-6's survey's `0.11104`). Plant P-LS4: the origin's rule dropped, `l = 30` read in cell `(30, 30)`: `H(30, 30) = 0` in place of
  `g(0, 0, pi/30) = 0.314`, and G-LS4 is red.
- **G-LS5, the floor.** At `lam = 1`, the referee descends on `g` (Nelder and Mead on `ls_gap_at`, to `1e-12` in `k`)
  from the eight starts `0.52 pi (+-1, +-1, +-1)`: the eight minima are `0.11104` (the four with negative sign product)
  and `0.11178` (positive) within `1e-4` (HAND-6's survey), and each lies `0.107 +- 0.01` from the nearest corner
  `(+-pi/2)^3` in the Euclidean `|k - k_c|` (the review: `0.1075` and `0.1069`). The face shows four floor basins, cells
  `(46, 46)`, `(46, 14)`, `(14, 46)`, `(14, 14)`, each line holding one minimum of each product. The grid's `hmin` is at
  least the descended minimum and at most it plus `L h_g`, `L = 3 + 1.75 lam` (`NodeGap.beat_lipschitz`'s `3`, plus
  `|dm/dk|_1 <= lam max |gfun'| / 3`, `max |4 sin x + 2 sin 2x| < 5.25`), `h_g = (3/2)(2 pi / 60)`: `0.746` at
  `lam = 1`. The bound is loose; the descent is the decisive read. Plant P-LS5: `G` without its `(1 - cos 2k)` term
  (the descended minima move off `0.11104`).
- **G-LS6, the ridge's floor, qualitative, then pinned.** The rule: for `n = 1 .. 11`, the point `P_n = (1 - n/12)
  (pi/3, 0, 0) + (n/12) (theta, -theta, theta)`; on the plane through `P_n` across the segment, the least beat gap
  (`g` at `lam = 0`, `min (omega, pi - omega)`) over the disc of radius `0.15` on the square grid of step `0.005` in
  that plane (axes the two unit vectors the referee forms by Gram and Schmidt from `e_1`, `e_2` against the segment),
  ties to the first; that point is `F_n`. The referee writes the eleven `F_n` and pins them (this tier's own first run
  records them). The gate: at the eleven pinned `F_n`, `ls_gap_at` equals the referee bit for bit at `lam = 0` and
  `lam = 1`; and the qualitative bars: every `g(F_n)` below `0.1` at `lam = 0` and above `1.0` at `lam = 1`. The
  survey's numbers (`0.010` to `0.075`; `1.17` to `1.57`) are stated beside them at their own figures and decide
  nothing (the review's trace by this rule: `0.0172` to `0.0749`, `1.1706` to `1.5609`). Plant P-LS6: `VV` without its
  `v2 v2` term (nonzero at `lam = 0`; the floor values move and the bits differ).
- **G-LS7, the carried routines.** In `holon-kernel-ref`'s test (where the certified routines are in reach): at each of
  the table's 216,000 points, the referee's `ls_walk` against `holon_unify::lorentz3::walk_matrix` and `vs_of` on
  `beat_list` (the same operations; bit for bit, the sign of a zero included); its `ls_sincos` against `loop1::sincos`
  at every argument the table and the scripts form; its `ls_atan2` against `bk_trig::atan2_k` likewise. All bit for bit.
  Plant P-LS7: one constant of `ls_sincos`'s `C` polynomial off by one bit.
- **G-LS-P, the referee in the page's crate.** `holon-draw-ladder` compiles `landscape.rs` by `#[path]` and its test
  runs G-LS1's scripts on that copy: the same bytes.

Every plant names the gate it must turn red and is nonzero in the sector it acts on.

**Plants, listed.** P-LS0: in G-LS0's test, the mirror taken as `U` in place of `U^dagger` (the entries move by up to
`1.99`); P-LS1: one byte of one pinned record (G-LS1); P-LS2 (G-LS2); P-LS3 (G-LS3); P-LS4 (G-LS4); P-LS5 (G-LS5); P-LS6
(G-LS6); P-LS7 (G-LS7); P-LS-B: an 18th export (G-LS-B).

## 11. The scene: "why light keeps one speed"

**Place.** Story scene 17, told after scene 4 (what mass is), before scene 14 (the three copies). This contract reads
"the scene for one top speed" as scene 4, the last scene that shows light's one speed; the research lead confirms or
moves it. The told order becomes `1, 13, 16, 2, 3, 4, 17, 14, 15, 5, ...`. **Span:** `(-21.25, -20.9)`, taken from the
top of scene 4's span, which keeps `(-21.6, -21.25)` and its home at `-21.45`; scene 14 starts at the new scene's top,
`-20.9`, as now (its start is written as `-20.9`, not as scene 4's top). **Unit** `-19`: at the home `-21.07` a pixel
spans `10^(-21.07 + 19) = 0.0085` units, a face cell (`2 pi / 60 = 0.105` units) `12.3` device pixels and the face
`738` pixels across. Pose: the three-quarter view from above the other kernel scenes keep (`yaw -pi/2`, `pitch 0.85`).

**The card** (counted with the reading gate's rule: 9, 8, 8, 10, 10, 12, fifty-seven words, a `17.25` s hold, the
shortest sentence's beat `2.56` s; every word in the easy-word list but "electron", which the supplement takes with its
reason; "read" taught in scene 3):

1. "Each point shows the slowest way in a row."
2. "Dark pits and valleys are the slow ways."
3. "Turn up the read, and they fill in."
4. "Some pits go dark for a moment on the way."
5. "At the full read, only light's fast way stays dark."
6. "A run now going tells if light and the electron slow alike."

The sentences go into `FRAME.md` (the research lead's) before the scene ships, and scene 17 joins the reading gate's
`FRAME.md` list. Sentence 6 is true when the scene ships if HAND-6 is frozen and running by then; that is the research
lead's to time.

**Beats.**
1. `lam = 0`: the land; the 23 slow pits it shows (16 cells at `0`, the origin's among them, and the 8 `theta`-orbit
   cells at `0.026` and `0.046`) and the ridges, dark valleys between them; the origin marked as light's own.
2. Held at `lam = 0`; one pit named ("a slow way"), one valley named ("a ridge").
3. `lam` rises from `0` to `1` over this beat and the next, on a schedule that stops exactly at each closing strength
   (`pi/8`, `0.397241`, `pi/6`, `3 pi/16`, `pi/4`, `0.794481`) for a quarter second; the land fills.
4. Each closing flashes where and when the Lean says, labelled with its strength; the pit goes dark for the instant.
5. `lam = 1`: every cell lit but the origin's; the floor named ("the lowest, 0.111"), at its four basins.
6. Two empty dials beside the land, captioned "the run that tells whether they meet here" (HAND-6). No value is drawn
   on either until a value at `lam = 1` is read; the meeting point is added by an amendment after HAND-6's read lands.

**Live line:** "strength 0.397 · gap 0.000 at the orbit at pi - theta · drawn by the kernel, bit for bit": the strength
from `lam`, the gap the closing orbit's own `NODEG` (the nearest closing's) or, away from the closings, `hmin`; never the
origin.

**Three kinds of statement, kept apart in the fine print** (the research lead's ruling on M7).
- *Forced by the geometry:* the landscape, its closings at `j pi / M` (`NoLogAtOne.closings`), and light alone left
  massless at the full strength (`massless_at_one`), all for the carrier HAND-5 stakes, with the read's mass
  `m = lambda G / 3`; run on the kernel, the lifting and its floor `0.111`.
- *Named as owed:* reading a rate as that mass (R-ONE, HAND-5 section 7).
- *The needles:* none at `lambda = 1` until a value there is read; the run is HAND-6. The electron's `0.0205` is its
  price with no mass, on the record (`LORENTZ3C_ROUTE_R.md`); the fine print says so, and it is not drawn as the full
  read's.

**The kernel on the page.** Slot 6 of the tier bus, one instance of `kernel_landscape.wasm` (86 pages, `5.6` MB), made
when the scene comes into view and let go after. `ls_table` runs once a run (`216,000` fifteen-hop walks); each strength
is one `ls_frame` (`216,000` `ls_sincos` and `ls_atan2`). The scene calls `ls_set_lambda`, `ls_frame` and `ls_marks`;
it moves no mark.

## 12. What the tier states, and what it does not

It computes the carrier's four-band gap over the face and at the 36 nodes, bit for bit with its referee, and the closed
form of section 1 is checked against the 4 by 4 product. That a node's gap closes exactly at `j pi / M` and that at
`lambda = 1` only the origin is massless are theorems (`NoLogAtOne`, `GappedNoLog`); the gates check that the tier's numbers carry
them. That a rate is a mass is R-ONE, owed by HAND-5. Whether light's slowing and the electron's meet is HAND-6's read;
nothing here reads it.
