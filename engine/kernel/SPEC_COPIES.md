# The kernel, tier COPIES: three copies as lanes of one kernel, the read as the lane swap. The contract every fragment is written against

DRAFT for its one review, committed alone, before any fragment, referee line or pin exists. Names, offsets and
operation order are binding once frozen: the gates compare bits.

**What it is for.** The ladder's scene of the three copies (`engine/crates/holon-draw-ladder/src/scenes/frame/copies3.rs`)
runs three instances of `kernel.wasm` (the 3D walk on the cycled beat, tier S1P, about 32 MB of memory each), and
shows the read along a line on tier LADDER because the 3D walk carries no mass. This tier is one module,
`engine/kernel/kernel_copies.wasm`, built by `engine/kernel/build_copies.sh` from `engine/kernel/src_copies/*.wat` in
name order, on pages of its own. It carries the three copies, a mirror for each, and the read between a thing and
its mirror, all in 3D. It also forms each frame's totals and one mark list for the whole picture. It joins the lanes kernel later by
digest. The Rust referee is `engine/crates/holon-kernel-ref/src/copies.rs`, `pub struct Copies`, scalar, bit for bit,
and self-contained (`std` and `holon_draw` only, so the page's crate compiles the same file by `#[path]`).

**What it rests on.**
- The walk is tier S1P's (`SPEC_S1P.md` section 1, `SPEC_S1.md` section 1): the five sub-steps of a frame, the axes
  cycled by `t mod 3`, one cell per frame along each axis (`StraightLine.step1_one_cell_per_frame`).
- The copies are `ForcedThree.three_copies` and `step_three_is_the_walk_on_a_class`. Each class carries an exact copy
  of the walk, so the three copies run the same calls and are alike in every bit until a read tells them apart.
- The thing, its mirror and the read are `MirrorCarrier.carrier`: `W = E diag(U, V) E` with `E = mix theta =
  cos(theta) - i sin(theta) tau_x`, `tau_x` exchanging the two blocks, and `V = U^dagger` the carrier's staked mirror.
  `mix_add` and `node_carrier` say what two reads in a row and a read at a node are.
- The read on one copy is `OneClass.one_class_read`. A read that sits on one class leaves every state of the other two
  exactly as it was.
- The shares are `ThirdShare.copy_holds_third` and `thirds_make_whole`.

## 1. The regime

`f64`, `f32`, `i32`, `i64` core instructions, `f64.sqrt`, and the baseline `simd128` instructions named in G-C0's
census, and no other vector instruction. There is no relaxed SIMD, no fused multiply-add, no bulk memory, no threads and no reference
types. No imports, no start function, no table, one memory `(memory 384 384)` exported as `memory`.

**Every lane is the scalar arithmetic.** `f64x2.add`, `f64x2.sub`, `f64x2.mul` and `f64x2.div` round each lane as the
scalar instruction does (IEEE 754, round to nearest even). A vector expression therefore gives, in each lane, the bits
of the scalar expression of the same shape, and the referee is written lane by lane in scalar `f64`.

**Order.** A product binds before a sum; a bracket is taken first. Every chain of products and every chain of sums
runs left to right as written. Every sum over sites runs in site index order from `+0.0`. No routine stores or
returns a NaN. f64 to f32 is `f32.demote_f64`. All values are little-endian. Integer comparisons are signed.

`clamp01(x)` is `1.0` if `x > 1.0`; else `x` if `x > 0.0`; else `0.0`. It is written as two comparisons, as in tier
LADDER. `alpha(x) = i32.trunc_f64_u(clamp01(x) x 255.0)`.

## 2. Memory

**The box.** `L = 36` sites per axis, periodic, `N = L^3 = 46,656` sites, the centre `C = 18`. Site `(x, y, z)` has
index `i = x + 36 (y + 36 z)`; neighbours wrap mod 36. A site's displacement is `(x - C, y - C, z - C)`.

*Why 36.* The tier never steps past frame 8 (the scene uses at most eight). Each axis moves at most two half-cells a
frame, so after any sub-step of the first eight frames every nonzero value sits at displacement at most 16 on each axis. A
hop of `n <= 2` reads displacement at most 18. Mod 36 a displacement of 17 or 18 is a site at 17 or 18, which is
always zero. The box therefore never folds a value onto another, and its cells are S1P's 64-cube cells around S1P's
centre `(32, 32, 32)`, which S1P holds zero outside displacement 16 (G-C2 reads it).

**A site.** Four reals, `j` = 0 `u_re`, 1 `u_im`, 2 `d_re`, 3 `d_im`. For each real there are four `f64x2` vectors, `v` = 0,
1, 2 the copies and `v = 3` the consolidator `K`. In each vector lane 0 is the thing and lane 1 is its mirror. The address of real `j`,
vector `v`, lane `l` at site `i` is `base + 256 i + 64 j + 16 v + 8 l`. A site is 256 bytes.

**Header** (`HEADC`, base 0)

| offset | type | name | meaning |
|---|---|---|---|
| 0 | i32 | regime | 0 before the first init, 1 after |
| 4 | i32 | t | frames taken, 0 to 8 |
| 8 | i32 | cls | the copy the read sits on, 0 to 2; -1 for none |
| 12 | i32 | start | the init's start bits |
| 16 | i32 | mark_count | |
| 20 | i32 | budget_marks | 8 to 20,480 |
| 24 | i32 | alike | 1 when the three copies are alike in every bit, else 0 |
| 28 | i32 | (zero) | |
| 32 | f64 | ru | the read's half-angle tangent, `tan(theta / 2)`, as the host sends it |
| 40 | f64 | cc | the read's `cos(theta)`, section 4 |
| 48 | f64 | ss | the read's `sin(theta)`, section 4 |
| 56 | f64 | (zero) | |

**Regions**

| offset | size | name | layout |
|---|---|---|---|
| 0x40 | 16 x 4 | BLOCKS | i32, the mark list's block starts, section 7 |
| 0x100 | 64 x 8 | OUT | f64 readouts, section 6 |
| 0x400 | 16 x 8 | STYLE | f64, section 7 |
| 0x500 | 8 x 4 | PAINT | rgba bytes, section 7 |
| 0x10000 | 46,656 x 256 | CELLS | the box, vectors 0 to 3 |
| 0xB80000 | 46,656 x 256 | SCRATCH | the same layout; the travel writes vectors 0 to 2 |
| 0x16F0000 | 20,480 x 52 | MARKS | `Instance` records |

CELLS ends at `0xB74000`, SCRATCH at `0x16E4000`, MARKS at `0x17F4000`. The memory is 384 pages, 25,165,824 bytes,
against 3 x 32,768,000 for three instances of `kernel.wasm`.

**The first init.** If `regime = 0`: `budget_marks <- 20480`, `cp_style_reset`, `regime <- 1`. No later call touches
STYLE or PAINT except their setters.

## 3. The walk: travel on every lane

**The sub-step on a pair.** `S_a(n)` moves the `+` part of a spinor along axis `a` by `+n` and the `-` part by `-n`.
Its adjoint is `S_a(n)^dagger = S_a(-n)`, the same projectors with the two hops exchanged. The thing's lane takes `S_a(n)`;
the mirror's lane takes `S_a(-n)`. For each site `x` in index order, with `m = x - n e_a` and `p = x + n e_a`
(wrapped), and for each copy `v` = 0, 1, 2 and each real `j`, two operands are formed by one `i8x16.shuffle` each,
which copies lanes and does no arithmetic:
- `A_j = (lane 0 of V_j(m), lane 1 of V_j(p))`, shuffle indices `0..7, 24..31` of `(V_j(m), V_j(p))`;
- `B_j = (lane 0 of V_j(p), lane 1 of V_j(m))`, the same indices of `(V_j(p), V_j(m))`.

Then S1's lines with `A` in place of the minus site and `B` in place of the plus site, lane-wise, `h` the splat of
`0.5`:
- **Axis 1:** `t1 = A_u + A_d`; `t2 = B_u - B_d`; `u' = h * (t1 + t2)`; `d' = h * (t1 - t2)`, on the `re` reals and on
  the `im` reals.
- **Axis 2:** `p_re = A_ure + A_dim`; `p_im = A_uim - A_dre`; `q_re = B_ure - B_dim`; `q_im = B_uim + B_dre`;
  `u'_re = h * (p_re + q_re)`; `u'_im = h * (p_im + q_im)`; `d'_re = h * (q_im - p_im)`; `d'_im = h * (p_re - q_re)`.
- **Axis 3:** `u' = A_u`; `d' = B_d`.

Lane 0 is S1's line exactly. Lane 1 is the same line with the minus and plus sites exchanged, which is `S_a(-n)`. Each
sub-step reads CELLS and writes vectors 0 to 2 of SCRATCH for every site in index order, then copies vectors 0 to 2
of every site back to CELLS. Vector 3 is not touched by the travel. In the backward frame (below) the two shuffles
exchange their roles: `A` takes lane 0 from `p` and lane 1 from `m`, and `B` the other way.

*The order.* `U^dagger` of a frame `U = S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)` is the product of the hops' adjoints in the
reversed order. Every frame of the cycled beat is a palindrome, so the reversed order is the same order: the
mirror's lane takes the same five sub-steps, each hop reversed. This is the carrier's `V = U^dagger` frame by frame.

**One frame**, `r = t mod 3` before the frame (`SPEC_S1P.md` section 1): `r = 0`: `S_1(1) S_2(1) S_3(2) S_2(1)
S_1(1)`; `r = 1`: `S_2(1) S_3(1) S_1(2) S_3(1) S_2(1)`; `r = 2`: `S_3(1) S_1(1) S_2(2) S_1(1) S_3(1)`. A frame is, in
this order:
1. if `cls >= 0`, the read `E(cc, ss)` on copy `cls` (section 4);
2. the five sub-steps on all three copies, both lanes;
3. if `cls >= 0`, the read `E(cc, ss)` on copy `cls`;
4. `t <- t + 1`.

The read stands on both sides of the travel because `MirrorCarrier.carrier` is `E diag(U, V) E`, applied as the first `E`, then
the frame, then the second `E`. Two frames in a row put `E E = mix (2 theta)` between their travels (`mix_add`). At a node
(`U = V = s 1`) a frame is `s mix (2 theta)` (`node_carrier`).

**One frame backward**, the inverse of a frame: `t <- t - 1`; `r = t mod 3`; the read `E(cc, -ss)` on copy `cls`;
the same five sub-steps with the shuffles' roles exchanged (thing `S_a(-n)`, mirror `S_a(n)`); the read `E(cc, -ss)`.
It is `E^-1 diag(U^dagger, U) E^-1`, each sub-step the exact inverse of its forward one.

**Start.** `cp_init(start)`, `start` in 1 to 3: CELLS, SCRATCH, BLOCKS, OUT and MARKS zeroed whole; `t <- 0`;
`mark_count <- 0`; `cls <- -1`, `ru <- 0.0`, `cc <- 1.0`, `ss <- 0.0`. In every copy, at the centre, `u_re <- 1.0` on
lane 0 when bit 0 of `start` is set and on lane 1 when bit 1 is set. Then the consolidator runs (section 5) and the
marks are written. The scene starts with `start = 1`, which puts the thing in each copy with no mirror. `start = 3` seeds the
mirror too, so that the mirror's walk is read on its own (G-C2).

**Exactness.** Frames `r = 1, 2` halve three times and `r = 0` four times. To frame 8 (three frames with `r = 0`,
five without) every travelled value is an integer over `2^27`, exact in f64, as S1P's are to frame 13. On a
copy the read has not touched, both lanes stay exact at every frame, forward and backward. The read copy's lanes are
exact while `ss = 0.0`. Once a read with `ss != 0.0` is applied they are rounded values, bit-fixed by the order above.
A backward run therefore returns an unread copy to its start bit for bit, and the read copy to a bound (G-C4).

**Totals of the walk** are formed by the consolidator, section 5.

## 4. The read: the lane swap on one copy

`cp_set_read(c: i32, u: f64)`: `cls <- c` if `c` is in -1 to 2 (any other `c` stores -1); `ru <- u`; then, in this
order, `q = u * u`; `w = 1.0 + q`; `cc <- (1.0 - q) / w`; `ss <- (u + u) / w`. This is S1R's Cayley form
(`SPEC_S1R.md` section 2). With `u = tan(theta / 2)`, `cc` is `cos(theta)` and `ss` is `sin(theta)`, each to rounding,
and `u = 0.0` gives `cc = 1.0`, `ss = 0.0` exactly. The read's strength is the number the scene sends. The walk's own value
of it is campaign 44's, and this tier does not claim it.

**`E(c, s)` at a site of copy `cls`**, for the spinor's two components, `u` with its pair `(u_re, u_im)` and `d` with
`(d_re, d_im)`. With `R` the vector of the real part, `I` the vector of the imaginary part, `swap(X)` the
`i8x16.shuffle` of `(X, X)` with indices `8..15, 0..7` (the two lanes exchanged, `tau_x`), and `c`, `s` splats:
- `R' = (c * R) + (s * swap(I))`;
- `I' = (c * I) - (s * swap(R))`;

both from the OLD `R` and `I`. In lanes, with `T` the thing and `M` the mirror, this is `T_re' = c T_re + s M_im`;
`T_im' = c T_im - s M_re`; `M_re' = c M_re + s T_im`; `M_im' = c M_im - s T_re`. Read as complex numbers, it is
`T' = c T - i s M` and `M' = c M - i s T`: `E = cos(theta) - i sin(theta) tau_x`, `MirrorCarrier.mix`. It is applied
at every site of copy `cls`. Copies other than `cls` and vector 3 are not touched (`OneClass.one_class_read`).

*At angle zero it is no read.* With `c = 1.0` and `s = 0.0`, `c * x` is `x` and `s * y` is `+0.0` or `-0.0`. `x + (+-0.0)`
and `x - (+-0.0)` are `x` for every `x` other than `-0.0`. A value travelled from this start is never `-0.0`: the
travel only adds, subtracts and halves, and a sum of nonzero values that comes out zero is `+0.0`. So `u = 0.0` gives
the unread walk in every bit (G-C4).

## 5. The consolidator: the fourth vector and the totals

After the last frame of `cp_frame` or `cp_back`, and in `cp_init`, one pass over the sites in index order forms, with
no call from the host:

1. **The three together.** For each real `j`: `K_j <- (V_0j + V_1j) + V_2j`, lane-wise, stored in vector 3.
2. **Alike.** A `v128` accumulator `X`, from zero, takes `X <- X | ((V_0j ^ V_1j) | (V_0j ^ V_2j))` (`v128.xor`,
   `v128.or`) for every real of every site. `alike <- 1` if `v128.any_true(X)` is 0, else 0. This is one compare over the
   whole box: three copies, one set of bits.
3. **Weights.** For each copy `v` = 0, 1, 2 and for `K`, the lane-wise `rho_v = ((u_re * u_re + u_im * u_im) + d_re * d_re)
   + d_im * d_im` (an `f64x2`, lane 0 the thing's weight, lane 1 the mirror's).
4. **Sums**, each an `f64x2` accumulator from `+0.0` taking one term per site in index order, so each lane is S1's
   left-to-right sum:
   `NV_v <- NV_v + rho_v` for `v` = 0 to 3; and for `v` = 0 to 2 and each axis `a`,
   `MV_va <- MV_va + (fa * rho_v)` with `fa` the splat of `f64(c_a - C) * f64(c_a - C)`, formed in scalar as S1's factor.
5. **Reach.** For `v` = 0 to 2 and each lane, the largest `abs(c_a - C)` over the three axes and every site where any
   of the lane's four reals is not `0.0`. It is 0 when there is none.

Then, in scalar: `n_v = NT_v + NM_v` (lane 0 plus lane 1 of `NV_v`) for `v` = 0 to 2; `W = (n_0 + n_1) + n_2`;
`share_v = n_v / W`, or `0.0` if `W = 0.0`; `whole = (share_0 + share_1) + share_2`.

Lane 0 of `NV_v`, `MV_va` and the thing's reach, for an unread copy, are S1P's `w3_norm`, `w3_m2(a)` and `w3_reach` in
every bit. The nonzero sites of the box and of S1P's cube come in the same order (both indices run `z`, then `y`, then
`x`), and a sum from `+0.0` passes over the zeros between them unchanged (G-C2).

## 6. OUT (64 f64, written by the consolidator)

| slots | value |
|---|---|
| 0, 1, 2 | `NT_v`, the thing's weight in copy `v` |
| 3, 4, 5 | `NM_v`, the mirror's weight in copy `v` |
| 6, 7, 8 | `share_v` |
| 9 | `whole` |
| 10 | `f64(alike)` |
| 11, 12 | the thing's and the mirror's weight in `K` (lanes 0 and 1 of `NV_3`) |
| 13 | `f64(t)` |
| 14 to 22 | `MT_va`, the thing's second moment, slot `14 + 3 v + a` |
| 23 to 31 | `MM_va`, the mirror's, slot `23 + 3 v + a` |
| 32, 33, 34 | the thing's reach in copy `v`, as f64 |
| 35, 36, 37 | the mirror's reach in copy `v`, as f64 |
| 38 | `f64(cls)` |
| 39, 40 | `cc`, `ss` |

Slots 41 to 63 are `0.0`. `cp_out(k)` returns slot `k`, or `0.0` outside 0 to 63.

## 7. Marks: one list for the whole picture

One record is 52 bytes, the base kernel's (`SPEC.md` section 7), packed by the referee with
`holon_draw::Instance::pack_as`: `pos` 3 x f32, `size` 3 x f32, `aux` 3 x f32, `angle` f32, `rgba` 4 x u8, `tag`
u32, then the bytes `kind`, `detail`, `flags`, `variant`. Fields not named are 0.

**STYLE** (`cp_style(slot, v)`, a slot outside 0 to 15 ignored; `cp_style_reset` stores the defaults): 0 `GAIN`
`1.0` (a box's alpha is `alpha(sqrt(rho) x GAIN)`); 1 `BOXW` `1.0` (a box's size on each axis); slots 2 to 15 `0.0`.
With the defaults a box is S1's box exactly: S1's `min(sqrt(rho), 1.0)` and this tier's `clamp01(sqrt(rho) x 1.0)`
are equal for every `rho >= 0`.

**PAINT** (`cp_paint(slot, rgba)`, four bytes little-endian, red lowest; a slot outside 0 to 7 ignored): 0, 1, 2 the
copies `(224, 122, 95)`, `(130, 179, 102)`, `(106, 155, 204)` (the page's class colours); 3 the mirror `(255, 255,
255)`; 4 to 7 `(237, 233, 223)`. Each default's fourth byte is 255. A mark takes red, green and blue from its PAINT slot
and its own alpha byte.

`cp_set_budget(m)` stores 8 if `m < 8`, 20,480 if `m > 20480`, else `m`. A mark with `tag = 0` is not written once
`mark_count >= budget_marks - 8`.

**The list**, written by `cp_marks` after OUT: `mark_count <- 0`, then for each copy `v` = 0, 1, 2, in this order,
with `o_v = (2.0 * f64(v)) / 3.0` (a third of a cell, in half-cells, along `(1, 1, 1)`) and
`pos(i) = (f64(x - C) + o_v, f64(y - C) + o_v, f64(z - C) + o_v)`:
1. *The layer through the centre*: every site in index order with `z = C` and the thing's `rho != 0.0`: kind 5 (Box),
   `pos(i)`, `size = (BOXW, BOXW, BOXW)`, `aux = (f32(rho), 0, 0)`, paint `v`, alpha byte
   `alpha(sqrt(rho) x GAIN)`, tag 0.
2. *The layers above it*: the same, sites with `z > C`.
3. *The layers below it*: the same, sites with `z < C`.
4. *The mirror part*, only for `v = cls`: every site in index order with the mirror's `rho != 0.0`: the same box from
   the mirror's `rho`, paint 3, `tag = 4`.
5. *The copy's holon*: kind 7 (Sphere), `pos = (o_v, o_v, o_v)`, `size = (f32(sqrt(MT_v0)), f32(sqrt(MT_v1)),
   f32(sqrt(MT_v2)))`, `aux = (f32(the thing's reach), 0, 0)`, paint `v`, alpha byte 255, `tag = 1 + v`, `flags = 1`.

BLOCKS records where each block starts: `BLOCKS[5 v + k]` the index of the first record of item `k + 1` of copy `v`
(an empty block starts where the next begins); `BLOCKS[15] = mark_count`. The page cuts its tiles from these ranges
as it now cuts its records by layer. It draws the layer through the centre bright and the others faint, moves the
copies apart along `(1, 1, 1)` by its own offset, and fades them by the tile's settings. The kernel writes each copy at
its third of a cell, together.

*The budget never cuts at the scene's frames.* After `t` whole frames every nonzero value of either lane sits at an
even displacement in `-2t` to `2t` on each axis: each frame moves an axis by two half-cells in all, as `+-1` twice
or `+-2` once, and the read stays at its site. At `t <= 8` a lane lights at most `17^3 = 4,913` sites, so the list holds
at most `4 x 4,913 + 3 = 19,655` records, under the default budget's `20,480 - 8`. G-C6 reads the count at every
staked frame.

`cp_marks_ptr() -> i32` returns `0x16F0000`. `cp_mark_count() -> i32`. `cp_digest() -> i64` is FNV-1a 64 over MARKS
`[0, mark_count x 52)`, then BLOCKS `[0, 64)`, then OUT `[0, 512)`. `cp_cells_digest(v: i32, l: i32) -> i64` is FNV-1a 64
over the eight bytes of lane `l` of vector `v`, for each site in index order and each real `j` from 0 to 3: three
copies, one digest, when the three are alike.

## 8. Exports, all of them

`memory`, `cp_init(start)`, `cp_set_read(c, u)`, `cp_frame(k) -> i32` (`k <- min(k, 8 - t)`, none if `k <= 0`; `k`
frames, then the consolidator and the marks; returns `mark_count`), `cp_back(k) -> i32` (`k <- min(k, t)`; `k` frames
backward, then the same), `cp_marks() -> i32`, `cp_marks_ptr`, `cp_mark_count`, `cp_digest`, `cp_cells_digest`,
`cp_out(k) -> f64`, `cp_t() -> i32`, `cp_alike() -> i32`, `cp_style`, `cp_paint`, `cp_style_reset`, `cp_set_budget`.
17 names.

## 9. Gates (each compares the kernel with the referee, with tier S1P, or with a derived number)

- **G-C0, the build and the opcodes.** `wasm-tools validate --features=-relaxed-simd,-bulk-memory,-threads,-reference-types`
  accepts the module; 0 imports; 384 pages, not growing; the exports are section 8's 17 names. The census: every
  vector instruction in `wasm-tools print` is one of `v128.load`, `v128.store`, `v128.const`, `v128.xor`, `v128.or`,
  `v128.any_true`, `i8x16.shuffle`, `f64x2.splat`, `f64x2.extract_lane`, `f64x2.replace_lane`, `f64x2.add`,
  `f64x2.sub`, `f64x2.mul`, `f64x2.div`. The gate prints each opcode found with its count, and is red on any other,
  `relaxed` or `fma` among them, and on any scalar instruction outside section 1.
- **G-C1, the referee in every bit.** 48 scripts from splitmix64 with seed 3 (`u` the next 53 bits over `2^53`,
  `pick(m) = floor(u m)`): `cp_init(1 + pick(3))`, then `4 + pick(13)` calls, each by `pick(8)`: 0 to 3,
  `cp_frame(1 + pick(3))`; 4, `cp_back(1 + pick(3))`; 5, `cp_set_read(pick(4) - 1, 2 u - 1)`; 6, by `pick(3)`:
  `cp_style(pick(2), d (0.5 + u))` with `d` that slot's default, or `cp_paint(pick(8), the high 32 bits of the next
  draw)`, or `cp_set_budget(pick(24576))`; 7, `cp_marks()`. After every call, kernel against referee, bit for bit: the
  header's 64 bytes, BLOCKS, OUT, STYLE, PAINT; MARKS over `mark_count x 52` bytes; `cp_digest`; `cp_cells_digest(v,
  l)` for `v` = 0 to 3 and `l` = 0, 1, which covers every lane of every vector of the box; `cp_out(k)` for `k` = -1, 0 to
  40, 63, 64. The pin file holds MARKS whole after the last call of each script.
- **G-C2, S1P on every copy, read off.** `cp_init(3)` and `cp_set_read(-1, 0.0)`; on `kernel.wasm`, `w3_init`,
  `w3_cycle(1)`, `w3_set_budget(65536, 262144)`. For each frame 1 to 8 (`cp_frame(1)`, `w3_frame(1)`) and each copy:
  lane 0 of every real at every box site equals S1P's CELLS3 at the site displaced by `(14, 14, 14)` in every bit,
  and every S1P site outside the box is zero. The 64-cube image formed from lane 0 has S1P's `w3_cells_digest`.
  `NT_v`, `MT_va` and the thing's reach equal `w3_norm`, `w3_m2(a)`, `w3_reach` in every bit. Lane 1 at site
  `(x, y, z)` equals lane 0 at `(2C - x, 2C - y, 2C - z)` in every bit (`S_a(-n)` is the reflection of `S_a(n)`, and the
  start is the reflection of itself). `alike = 1`. 8 frames x 3 copies: 24 comparisons, each of 186,624 lane-0 values with S1P, 215,488 S1P sites held zero, and 186,624
  lane-1 values with the reflection.
- **G-C3, the read on one copy leaves the other two.** For each `cls` of 0, 1, 2: `cp_init(1)`,
  `cp_set_read(cls, 0.5)`. At each frame 1 to 8, both lanes of the two other copies equal the G-C2 run with
  `cp_init(1)` in every bit (lane 0 is S1P, lane 1 is zero). Copy `cls`'s mirror weight is above `0.0` from frame 1.
  `alike = 0` from frame 1. 3 x 8 x 2 comparisons.
- **G-C4, the read copy.** For each `cls` and each `u` of 0.5, -0.3, 1.0, from `cp_init(1)`:
  - *Weight.* At each frame 1 to 8, `abs((NT_cls + NM_cls) - 1.0) <= 2e-12`.
  - *Back.* After `cp_frame(8)` and `cp_back(8)`, the two other copies are their start in every bit, and every real of
    both lanes of copy `cls` is within `1e-13` of its start.
  - *Angle zero.* With `u = 0.0`, every lane of every copy equals the `cls = -1` run in every bit at each frame 1 to 8.

  The bars, derived with `u_r = 2^-53 = 1.11e-16`. `cc^2 + ss^2` is one to `8 u_r`. One read changes the copy's weight by
  at most `14 u_r` and one sub-step by `6 u_r`, so eight frames of two reads and five sub-steps give `464 u_r =
  5.2e-14`. The weight is a sum of at most `2 x 4,913` lit terms, which rounds by at most `9,826 u_r = 1.09e-12`.
  Together that is `1.14e-12`, and the bar is set at `2e-12`. The back run is sixteen frames of sixteen roundings
  each: an error vector of length at most `256 x 2 u_r = 5.7e-14` against a state of length one bounds every value,
  and the bar is `1e-13`.
- **G-C5, the consolidator.**
  - *Bits.* G-C1 carries the consolidator's sums, K, alike and the shares in every bit.
  - *Read off.* Starts 1 and 3, at each frame 0 to 8: `share_v` within `4.5e-16` of `1/3` for each `v` (the three `n_v`
    are equal bits; `W` takes one rounding and the division one, `4 u_r`); `whole` within `1e-15` of 1; `alike = 1`;
    the three `cp_cells_digest(v, 0)` equal.
  - *Read on.* Each `cls` at `u = 0.5`: `share_v` within `1e-12` of `1/3` (from G-C4's weight bar, `(2/9) x 2e-12`
    and `4 u_r`, rounded up); `whole` within `1e-15` of 1.
- **G-C6, the marks.** At each frame 0 to 8, read off and read on copy 1 at `u = 0.5`, with the default budget:
  - *Counts.* The list decoded record by record holds, for each copy, one box for each site whose thing `rho` is not
    `0.0`, in the three blocks of section 7 (block 1 `z = C`, block 2 `z > C`, block 3 `z < C`), each at `pos(i)` with
    that copy's paint. The read copy's mirror block holds one box for each site whose mirror `rho` is not `0.0`, with
    `tag = 4` and paint 3. The three holons are the last record of each copy, tags 1 to 3. `BLOCKS` matches the list.
    `mark_count` is the full count, so nothing is cut, and it is at most 19,655.
  - *Frame 3, read off.* Each copy's boxes, taken as a set, are the boxes S1P's `w3_frame(1)` writes at frame 3 (the
    324 lit sites `copies3.rs` draws today), with `pos` less `o_v` equal, and `size`, `aux` and the alpha byte equal, in
    every bit. S1P writes them in site order and paints them white; this tier writes them by layer in the copy's paint.
- **G-C7, the cost to beat.** `cp_frame(1)` with its consolidator and marks, read on copy 0 at `u = 0.5`, median of
  five runs of the eight frames, in Node on this machine, against three S1P frames, `3 x 1,565.8 = 4,697.4 us`
  (`S1P_RESULTS.md`, Q8: one fine cycled frame of `kernel.wasm`, best of 5 over 12 frames). HIT iff below. The
  reading is reported with its bar and does not stop the reads of G-C0 to G-C6.

## 10. Plants (each must turn its gate red, with the number it shows)

- **P-C0:** one `f64x2.add` of the read written as `f64x2.relaxed_madd`. G-C0: the validator refuses it and the census
  names one forbidden opcode.
- **P-C1:** the mirror's weight `NM_v` summed without its `d_im` term. G-C1 must fail at OUT slots 3 to 5 in the first
  script that seeds or reads a mirror.
- **P-C2:** `q_im = B_uim - B_dre` in axis 2. G-C2 must fail at frame 1: lane 0 differs from S1P.
- **P-C2b:** the operand `A` takes lane 1 from `m` (the mirror moves as the thing). G-C2 must fail: lane 1 is not the
  reflection of lane 0.
- **P-C3:** the read applied to copy `(cls + 1) mod 3`. G-C3 must fail at frame 1 for every `cls`.
- **P-C4:** `ss <- (u + u) / (1.0 - q)`. G-C4 must fail: at `u = 0.5`, `cc^2 + ss^2 = 2.13`, and the weight leaves 1 by
  more than `1.1` at frame 1.
- **P-C4b:** the backward frame's read takes `+ss`. G-C4's back clause must fail on the read copy.
- **P-C5:** `W` summed from the thing's weights alone. G-C5 must fail: with start 3 and the read off every share is
  `2/3`.
- **P-C6:** the copy's offset `o_v = f64(v) / 3.0`. G-C6 must fail: copy 1 sits a sixth of a cell short and copy 2 a third.
- **P-C7:** a loop of `10^8` integer adds placed in `cp_frame`. G-C7 must read above its bar.

Each plant is nonzero in the sector it acts on. The plant scripts patch exact text, so no comment in a fragment
contains code text.

## 11. The scene this tier draws, beat by beat, in 3D

One module, one call stream, one mark list; no instance of `kernel.wasm` and no handover to a line.
- **Beat 0, one copy.** `cp_init(1)`; the page draws copy 0's blocks alone. One site grows into the walk's shape, one
  cell along each direction a frame (`cp_frame(1)`, frames 1 to 3), with the line through the three directions beside it.
- **Beat 1, every third cell.** The shape lands on every third cell of that line.
- **Beat 2, three copies.** Copies 1 and 2 appear, apart along `(1, 1, 1)` by the page's offset, each in its paint.
  They slide together to their thirds of a cell, and the view comes round face-on to the layer through the centre:
  that layer is bright in all three paints, the rest faint. The readout is `alike = 1`, one digest.
- **Beat 3, the read on one copy.** `cp_set_read(0, u)` with the scene's stated `u`; frames 4 to 6. Copy 0 grows its
  mirror part (the tag-4 block, its own paint), and its weight passes between the thing and the mirror while
  `NT + NM` stays one. The other two copies run on as before. `alike` drops to 0. The three shares stay a third each
  (`copy_holds_third`). The caption takes the read copy's second moment against the other two from OUT slots 14 to 22
  at each frame.
- **Beat 4, the read moved.** `cp_set_read(1, u)`; frames 7 and 8. Copy 0 runs on with the mirror part it holds and
  copy 1 begins its own.
- **The hold.** `cp_back(8)` runs the whole scene backward to the start: the two copies the read never touched return
  in every bit and the read copies to G-C4's bound, which the readout shows.

## 12. The cost to beat

Today the scene runs three instances of `kernel.wasm` stepping the same calls: three fine cycled frames,
`3 x 1,565.8 = 4,697.4 us` a frame on this machine (`S1P_RESULTS.md`, Q8), on three memories of 32,768,000 bytes.
This tier steps the three copies, their mirrors, the read and the consolidator in one module of 25,165,824 bytes,
on a box of 46,656 sites against S1P's 262,144. G-C7 is the bar.

## 13. What the tier states, and what it does not

It computes what its sections define, bit for bit with the referee, and the three copies' thing lanes are tier S1P
in every bit while no read touches them. That a read on one copy leaves the other two exactly as they were is
`OneClass.one_class_read`, and the gates check that this tier's numbers carry it. That the carrier of a thing and its
mirror is `E diag(U, U^dagger) E` is `MirrorCarrier.carrier`, and the mixing angle there is free. The read's
strength in this tier is the number the scene sends. The walk's own value of it, the size that gives the electron and
light one speed, is campaign 44's and is not claimed here. Which word of matter the read copy is, is campaign 130's.
The tier's device form on the graphics card is a later contract.
