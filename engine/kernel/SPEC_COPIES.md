# The kernel, tier COPIES: three copies as lanes of one kernel, the read as the lane swap. The contract every fragment is written against

FROZEN 2026-12-13 by the lead, after one adversarial review (the revision is `a614040b`). The review is `copies_prefreeze/REVIEW.md` (B 3, M 5, S 8, N 4), and
every finding was accepted by the research lead; the answer to each is `copies_prefreeze/REVIEW_RESPONSE.md`. This
draft was committed alone before any fragment, referee line or pin existed, and it is revised in one pass. Names,
offsets and operation order are binding once frozen: the gates compare bits.

**What it is for.** The ladder's scene of the three copies (`engine/crates/holon-draw-ladder/src/scenes/frame/copies3.rs`)
runs three instances of `kernel.wasm` (the 3D walk on the cycled beat, tier S1P, 32,768,000 bytes of memory each). It
shows the read along a line on tier LADDER because the 3D walk carries no mass. This tier is one module,
`engine/kernel/kernel_copies.wasm`, built by `engine/kernel/build_copies.sh` from `engine/kernel/src_copies/*.wat` in
name order, on pages of its own. In 3D it carries the three copies, a mirror for each, and the read between a thing and
its mirror. It also forms the totals and one mark list for the whole picture. It joins the lanes kernel later by
digest. The Rust referee is `engine/crates/holon-kernel-ref/src/copies.rs`, `pub struct Copies`, scalar, bit for bit,
and self-contained outside its tests (`std` and `holon_draw` only, so the page's crate compiles the same file by
`#[path]`).

**What it rests on.**
- The walk is tier S1P's (`SPEC_S1P.md` section 1, `SPEC_S1.md` section 1): the five sub-steps of a frame, the axes
  cycled by `t mod 3`, three frames a beat, one cell per frame along each axis (`StraightLine.step1_one_cell_per_frame`).
- The copies are `ForcedThree.three_copies` and `step_three_is_the_walk_on_a_class`. Each class carries an exact copy
  of the walk, so the three copies run the same calls and are alike in every bit until a read tells them apart.
- The thing, its mirror and the read are `MirrorCarrier.carrier`, the four-band **beat**: `W = E diag(P, V) E` with
  `E = mix theta = cos(theta) - i sin(theta) tau_x`, `tau_x` exchanging the two blocks, `P` the beat and `V = P^dagger`
  the carrier's staked mirror. `mix_add` says two reads in a row are one read of the summed angle. `node_carrier` says
  that at a node of the beat, `P = V = s 1`, the beat's carrier is `s mix (2 theta)`.
- The read on one copy is `OneClass.one_class_read`. A read that sits on one class leaves every state of the other two
  exactly as it was.
- Each copy keeps its weight because each copy's travel and read are unitary (`Antiparticle.readUnitary_unitary` for
  the read's form, and S1's sub-steps). That is why the three shares are a third each. `ThirdShare.copy_holds_third` is the read's
  rate on one copy in the class-vector basis, and this tier does not read it.

## 1. The regime

`f64`, `f32`, `i32`, `i64` core instructions and the baseline `simd128` instructions, each one named in G-C0's census
and no other. There is no relaxed SIMD, no fused multiply-add, no bulk memory, no threads and no reference types. No
imports, no start function, no table, one memory `(memory 464 464)` exported as `memory`.

**Every lane is the scalar arithmetic.** `f64x2.add`, `f64x2.sub`, `f64x2.mul` and `f64x2.div` round each lane as the
scalar instruction does (IEEE 754, round to nearest even). A vector expression therefore gives, in each lane, the bits
of the scalar expression of the same shape, and the referee is written lane by lane in scalar `f64`.

**Order.** A product binds before a sum; a bracket is taken first. Every chain of products and every chain of sums
runs left to right as written. Every sum over sites runs in site index order from `+0.0`. No routine stores or
returns a NaN. f64 to f32 is `f32.demote_f64`. All values are little-endian. Integer comparisons are signed.

`clamp01(x)` is `1.0` if `x > 1.0`; else `x` if `x > 0.0`; else `0.0`. It is written as two comparisons, as in tier
LADDER. `alpha(x) = i32.trunc_f64_u(clamp01(x) x 255.0)`.

**Zero and its sign.** A test of a value against zero (`!= 0.0`, `> 0.0`) is `f64.ne` or `f64.gt` and treats `-0.0`
as zero. The alike compare of section 5 is on bits, so `-0.0` and `+0.0` differ there.

## 2. Memory

**The box.** `L = 38` sites per axis, periodic, `N = L^3 = 54,872` sites, the centre `C = 19`. Site `(x, y, z)` has
index `i = x + 38 (y + 38 z)`; neighbours wrap mod 38. A site's displacement `d = (x - C, y - C, z - C)` runs `-19`
to `18` on each axis.

*Why 38.* The tier never steps past frame 9, three whole beats (section 3 says why the scene needs three). In frame
`t` (1 to 9), before a hop of `n` along axis `a`, both lanes are zero beyond displacement `2 (t - 1) + (2 - n) <= 18 - n`
on that axis. That covers the frame's first and second hops of one and its one hop of two, and holds on both lanes
because the read stays at its site. A site at displacement `e` reads `e - n` and `e + n`, and a read crosses the
wrap only when `abs(e +- n) >= 19`. Its image then lies at `abs` at least `38 - 19 - n = 19 - n > 18 - n`, which is
always zero. No wrapped read reaches a nonzero value, so the box's values are S1P's 64-cube values at the same
displacements, and S1P's cube is zero beyond displacement 18 (G-C2 reads both).

**A site.** Four reals, `j` = 0 `u_re`, 1 `u_im`, 2 `d_re`, 3 `d_im`. For each real there are four `f64x2` vectors, `v`
= 0, 1, 2 the copies and `v = 3` the consolidator `K`. In each vector lane 0 is the thing and lane 1 is its mirror. The
address of real `j`, vector `v`, lane `l` at site `i` is `base + 256 i + 64 j + 16 v + 8 l`. A site is 256 bytes.

**Header** (`HEADC`, base 0)

| offset | type | name | meaning |
|---|---|---|---|
| 0 | i32 | regime | 0 before the first init, 1 after |
| 4 | i32 | t | frames taken, 0 to 9 |
| 8 | i32 | cls | the pending read's copy, 0 to 2; -1 for none |
| 12 | i32 | start | the init's start bits |
| 16 | i32 | mark_count | |
| 20 | i32 | budget_marks | 8 to 41,168 |
| 24 | i32 | alike | 1 when the three copies are alike in every bit, else 0 |
| 28 | i32 | (zero) | |
| 32 | f64 | ru | the pending read's half-angle tangent, `tan(theta / 2)` |
| 40 | f64 | cc | the pending read's `cos(theta)`, section 4 |
| 48 | f64 | ss | the pending read's `sin(theta)`, section 4 |
| 56 | f64 | (zero) | |

**Regions**

| offset | size | name | layout |
|---|---|---|---|
| 0x40 | 16 x 4 | BLOCKS | i32, the mark list's block starts, section 7 |
| 0x80 | 3 x 24 | LOG | per beat `b` = 0, 1, 2 at `0x80 + 24 b`: `cls` i32, 4 zero bytes, `cc` f64, `ss` f64 |
| 0x100 | 64 x 8 | OUT | f64 readouts, section 6 |
| 0x400 | 16 x 8 | STYLE | f64, section 7 |
| 0x500 | 8 x 4 | PAINT | rgba bytes, section 7 |
| 0x10000 | 54,872 x 256 | CELLS | the box, vectors 0 to 3 |
| 0xD80000 | 54,872 x 256 | SCRATCH | the same layout; the travel writes vectors 0 to 2 |
| 0x1AF0000 | 41,168 x 52 | MARKS | `Instance` records |

The gaps are `0x00C8` to `0x00FF`, `0x0300` to `0x03FF`, `0x0480` to `0x04FF`, `0x0520` to `0xFFFF`, `0xD75800` to
`0xD7FFFF`, `0x1AE5800` to `0x1AEFFFF`, and `0x1CFAA40` to the end. No routine writes them. CELLS ends at `0xD75800`, SCRATCH at
`0x1AE5800`, MARKS at `0x1CFAA40`. The memory is 464 pages, 30,408,704 bytes, against `3 x 32,768,000` for three
instances of `kernel.wasm`.

**The first init.** If `regime = 0`: `budget_marks <- 41168`, `cp_style_reset`, `regime <- 1`. No later call touches
STYLE or PAINT except their setters.

## 3. The walk and the beat

**The sub-step on one lane.** `S_a(n)` moves the `+` part of a spinor along axis `a` by `+n` and the `-` part by `-n`.
Its adjoint is `S_a(n)^dagger = S_a(-n)`, the same projectors with the two hops exchanged. For a lane, an axis `a` and
a hop `n` (positive or negative), at each site `x` with `m = x - n e_a` and `p = x + n e_a` (wrapped), S1's lines are
taken with the vector at `m` as the minus operand `A` and the vector at `p` as the plus operand `B`, lane-wise, `h`
the splat of `0.5`:
- **Axis 1:** `t1 = A_u + A_d`; `t2 = B_u - B_d`; `u' = h * (t1 + t2)`; `d' = h * (t1 - t2)`, on the `re` reals and on
  the `im` reals.
- **Axis 2:** `p_re = A_ure + A_dim`; `p_im = A_uim - A_dre`; `q_re = B_ure - B_dim`; `q_im = B_uim + B_dre`;
  `u'_re = h * (p_re + q_re)`; `u'_im = h * (p_im + q_im)`; `d'_re = h * (q_im - p_im)`; `d'_im = h * (p_re - q_re)`.
- **Axis 3:** `u' = A_u`; `d' = B_d`.

With `n` negative, `m` is the plus site and `p` the minus site, which is `S_a(-abs(n))`. The thing's lane is S1's line
exactly.

**A sub-step on the pair.** The thing's lane takes `(a0, n0)` and the mirror's lane `(a1, n1)`, which can be a
different axis (below). For each site `x` in index order and each copy `v` = 0, 1, 2, the kernel computes two
results, `Q0` with axis `a0` and hop `n0` and `Q1` with axis `a1` and hop `n1`, both on whole vectors. It keeps lane 0
of `Q0` and lane 1 of `Q1`, each real by one `i8x16.shuffle` of `(Q0, Q1)` with indices `0..7, 24..31`, and writes
them to SCRATCH. The lane each result does not keep is computed and dropped. It is finite, being a sum of halves of
finite values, and it never reaches memory. After every site, vectors 0 to 2 of every site are copied from SCRATCH to
CELLS. Vector 3 is not touched by the travel. Each kept lane is that lane's scalar line in every bit.

**The thing's frames** are S1P's, by `r = t mod 3` before the frame: `F0 = S_1(1) S_2(1) S_3(2) S_2(1) S_1(1)`;
`F1 = S_2(1) S_3(1) S_1(2) S_3(1) S_2(1)`; `F2 = S_3(1) S_1(1) S_2(2) S_1(1) S_3(1)`, each listed in the order applied.
The beat is `P = F2 F1 F0` as an operator, `F0` applied first.

**The mirror's frames.** The carrier's mirror is `V = P^dagger = F0^dagger F1^dagger F2^dagger`. Applied to a state,
`F2^dagger` comes first, then `F1^dagger`, then `F0^dagger`. Each `F_r^dagger` is the product of its hops' adjoints in the
reversed order. Every `F_r` is a palindrome, so the reversed order is the same order and `F_r^dagger` is `F_r`'s five
sub-steps with each hop reversed. So in the frame with `r = t mod 3` the mirror's lane takes `F_(2 - r)^dagger`.
Sub-step `k` of that frame is `(a0, n0)` = the `k`-th hop of `F_r` and `(a1, n1)` = the `k`-th hop of `F_(2 - r)` with its
hop negated. In the frame with `r = 1` both lanes take the same axes. In the frames with `r = 0` and `r = 2` they take
different axes at the same sub-step, which is why a sub-step computes `Q0` and `Q1`.

**The read sits at the beat's two ends.** One beat of three frames is, in this order:
1. at the start of the frame with `r = 0`: the pending read (`cls`, `cc`, `ss`) is copied into `LOG[t / 3]`, and if its
   `cls >= 0`, `E(cc, ss)` is applied on copy `cls` (section 4);
2. the three frames, each its five sub-steps on all three copies, both lanes, then `t <- t + 1`;
3. at the end of the frame with `r = 2`: if `LOG[(t - 1) / 3]` has `cls >= 0`, `E(cc, ss)` from that entry on that copy.

This is `MirrorCarrier.carrier`, `W = E diag(P, P^dagger) E`, applied as the first `E`, then the beat, then the second
`E`. Between a beat's two ends the kernel does the travel alone. A read at every frame is not the carrier the
record defines, and the tier does not apply one. A read set by `cp_set_read` while `t mod 3 != 0` waits for the next
beat's start, and the beat in progress keeps its own entry. Two beats in a row put `E E = mix (2 theta)` between their
travels (`mix_add`). At a node of the beat, `P = P^dagger = s 1`, a beat is `s mix (2 theta)` (`node_carrier`).

*Why nine frames.* The scene shows the walk before any read (beat 0), the read on one copy (beat 1) and the read moved
to another (beat 2). Each read copy has one whole beat, so it takes both ends of the carrier, two reads. At eight
frames the third beat would hold its opening read and not its closing one. Nine frames is the smallest whole number
of beats that shows the read on one copy and then on another.

**One frame backward**, the inverse of a forward frame, applied by `cp_back`: `t <- t - 1`; `r = t mod 3`; `b = t / 3`;
- if `r = 2` and `LOG[b]` has `cls >= 0`: `E(cc, -ss)` from `LOG[b]` on that copy;
- the five sub-steps in the same order with every hop negated on both lanes: the thing's lane takes `F_r^dagger`, the
  mirror's `F_(2 - r)`;
- if `r = 0` and `LOG[b]` has `cls >= 0`: `E(cc, -ss)` from `LOG[b]` on that copy.

It is the exact inverse in reals of the forward frame, and it reads the log, so a run whose read moved between copies is
undone beat by beat with each beat's own copy and angle. `cp_back` leaves the pending read as it is.

**Start.** `cp_init(start)`, `start` in 1 to 3: CELLS, SCRATCH, BLOCKS, LOG, OUT and MARKS zeroed whole; `t <- 0`;
`mark_count <- 0`; the pending read `cls <- -1`, `ru <- 0.0`, `cc <- 1.0`, `ss <- 0.0`. In every copy, at the centre,
`u_re <- 1.0` on lane 0 when bit 0 of `start` is set and on lane 1 when bit 1 is set. Then the consolidator runs
(section 5) and the marks are written. The scene starts with `start = 1`: the thing in each copy, no mirror.
`start = 3` seeds the mirror too, so that the mirror's walk is read on its own (G-C2).

**Exactness.** Frames `r = 1, 2` halve three times and `r = 0` four times, on both lanes. To frame 9 (three frames
with `r = 0`, six without) every travelled value is an integer over `2^30`, exact in f64, as S1P's are to frame 13.
Both lanes of a copy no read has touched stay exact at every frame, forward and backward, so a backward run returns
them to their start in every bit. A read with `ss != 0.0` leaves the read copy's lanes rounded values, bit-fixed by the order above.
Such a copy returns to a bound (G-C4).

## 4. The read: the lane swap on one copy

`cp_set_read(c: i32, u: f64) -> i32` sets the pending read and returns a code:
- `2` if `c` is outside -1 to 2, and nothing changes;
- `1` if `u` is not in `-2^26` to `2^26`, taken as the two comparisons `u >= -67108864.0` and `u <= 67108864.0`
  (a NaN or an infinity fails them), and nothing changes;
- `0` otherwise: `cls <- c`; `ru <- u`; then, in this order, `q = u * u`; `w = 1.0 + q`; `cc <- (1.0 - q) / w`;
  `ss <- (u + u) / w`; and OUT slots 38 to 40 are written (section 6).

This is S1R's Cayley form (`SPEC_S1R.md` section 2). With `u = tan(theta / 2)`, `cc` is `cos(theta)` and `ss` is
`sin(theta)`, each to rounding. `u = 0.0` gives `cc = 1.0` and `ss = 0.0` exactly. `u = 1.0` gives `cc = +0.0` exactly,
`u = -1.0` the same, and `abs(u) > 1` gives `cc < 0`. Under `2^26`, `q` is finite and `w >= 1`, so `cc` and `ss` are
finite. The read's strength is the number the scene sends. `MirrorCarrier.carrier` holds for every angle, and the walk's
own value of it is campaign 44's.

**`E(c, s)` at a site of copy `cls`**, for the spinor's two components, `u` with its pair `(u_re, u_im)` and `d` with
`(d_re, d_im)`. Here `R` is the vector of the real part, `I` the vector of the imaginary part, `swap(X)` the
`i8x16.shuffle` of `(X, X)` with indices `8..15, 0..7` (the two lanes exchanged, `tau_x`), and `c`, `s` splats:
- `R' = (c * R) + (s * swap(I))`;
- `I' = (c * I) - (s * swap(R))`;

both from the OLD `R` and `I`. In lanes, with `T` the thing and `M` the mirror, this is `T_re' = c T_re + s M_im`;
`T_im' = c T_im - s M_re`; `M_re' = c M_re + s T_im`; `M_im' = c M_im - s T_re`. Read as complex numbers, it is
`T' = c T - i s M` and `M' = c M - i s T`: `E = cos(theta) - i sin(theta) tau_x`, `MirrorCarrier.mix`. It is applied at
every site of copy `cls`. Copies other than `cls` and vector 3 are not touched (`OneClass.one_class_read`).

*At angle zero it is no read.* With `c = 1.0` and `s = 0.0`, `c * x` is `x` and `s * y` is `+0.0` or `-0.0`. `x + (+-0.0)`
and `x - (+-0.0)` are `x` for every `x` other than `-0.0`. A value travelled from this start with no read is never `-0.0`:
memory starts at `+0.0`, `+0.0 +- +0.0 = +0.0`, a sum of nonzero values that comes out zero is `+0.0`, and the halving
keeps the sign. So `u = 0.0` gives the unread walk in every bit (G-C4).

*Negative zero on the read copy.* At `c = +0.0` (`u = +-1.0`), `c * R` is `-0.0` for every negative `R`. With
`c < 0` the signs turn over. A read copy can then hold `-0.0` in either lane. Every zero test of the tier is
`f64.ne` or `f64.gt` (section 1) and treats it as zero. The referee forms the same `-0.0`, and G-C1 compares those bits.

## 5. The consolidator: the fourth vector and the totals

The consolidator is one pass over the sites in index order, run by `cp_init`, by `cp_frame` and `cp_back` after their
frames (also when they take none), and by `cp_marks` before it writes the list. It forms the following, with no call
from the host:

1. **The three together.** For each real `j`: `K_j <- (V_0j + V_1j) + V_2j`, lane-wise, stored in vector 3.
2. **Alike.** A `v128` accumulator `X`, from zero, takes `X <- X | ((V_0j ^ V_1j) | (V_0j ^ V_2j))` (`v128.xor`,
   `v128.or`) for every real of every site. `alike <- 1` if `v128.any_true(X)` is 0, else 0. This is one compare over
   the whole box: three copies, one set of bits.
3. **Weights.** For each copy `v` = 0, 1, 2 and for `K`, the lane-wise `rho_v = ((u_re * u_re + u_im * u_im) + d_re * d_re)
   + d_im * d_im`, an `f64x2` with lane 0 the thing's weight and lane 1 the mirror's.
4. **Sums.** Each is an `f64x2` accumulator from `+0.0` taking one term per site in index order, so each lane is S1's
   left-to-right sum: `NV_v <- NV_v + rho_v` for `v` = 0 to 3; and for `v` = 0 to 2 and each axis `a`,
   `MV_va <- MV_va + (fa * rho_v)` with `fa` the splat of `f64(c_a - C) * f64(c_a - C)`, formed in scalar as S1's factor.
5. **Reach.** For `v` = 0 to 2 and each lane, the largest `abs(c_a - C)` over the three axes and every site where any
   of the lane's four reals is not `0.0`, or 0 when there is none.

Then, in scalar: `n_v = NT_v + NM_v` (lane 0 plus lane 1 of `NV_v`) for `v` = 0 to 2; `W = (n_0 + n_1) + n_2`;
`share_v = n_v / W`, or `0.0` if `W = 0.0`; `whole = (share_0 + share_1) + share_2`.

For an unread copy, lane 0 of `NV_v`, `MV_va` and the thing's reach are S1P's `w3_norm`, `w3_m2(a)` and `w3_reach` in
every bit. Both indices run `z`, then `y`, then `x`, so the box and S1P's cube meet their nonzero sites in the same
order, and a sum from `+0.0` passes over the zeros between them unchanged (G-C2).

## 6. OUT (64 f64, written by the consolidator; slots 38 to 40 also by `cp_set_read`)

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
| 38 | `f64(cls)`, the pending read's copy |
| 39, 40 | the pending read's `cc`, `ss` |
| 41, 42, 43 | `f64(LOG[b].cls)` for `b` = 0, 1, 2 |

Slots 44 to 63 are `0.0`. `cp_out(k)` returns slot `k`, or `0.0` outside 0 to 63.

## 7. Marks: one list for the whole picture

One record is 52 bytes, the base kernel's (`SPEC.md` section 7), packed by the referee with
`holon_draw::Instance::pack_as`: `pos` 3 x f32, `size` 3 x f32, `aux` 3 x f32, `angle` f32, `rgba` 4 x u8, `tag` u32,
then the bytes `kind`, `detail`, `flags`, `variant`. Fields not named are 0.

**STYLE** (`cp_style(slot, v)`, a slot outside 0 to 15 ignored; `cp_style_reset` stores the defaults): 0 `GAIN`
`1.0` (a box's alpha is `alpha(sqrt(rho) x GAIN)`); 1 `BOXW` `1.0` (a box's size on each axis); slots 2 to 15 `0.0`.
With the defaults a box is S1's box exactly. S1's `min(sqrt(rho), 1.0)` and this tier's `clamp01(sqrt(rho) x 1.0)`
are equal for every `rho >= 0`.

**PAINT** (`cp_paint(slot, rgba)`, four bytes little-endian, red lowest; a slot outside 0 to 7 ignored): 0, 1, 2 the
copies `(224, 122, 95)`, `(130, 179, 102)`, `(106, 155, 204)` (the page's class colours); 3 the mirror `(255, 255,
255)`; 4 to 7 `(237, 233, 223)`. Each default's fourth byte is 255. A mark takes red, green and blue from its PAINT slot
and its own alpha byte.

`cp_set_budget(m)` stores 8 if `m < 8`, 41,168 if `m > 41168`, else `m`. A mark with `tag = 0` is not written once
`mark_count >= budget_marks - 8`.

**The list.** `cp_marks` writes OUT through the consolidator, then sets `mark_count <- 0`. Then for each copy `v` = 0,
1, 2 in turn it writes the blocks below, with `o_v = (2.0 * f64(v)) / 3.0` (a third of a cell, in half-cells, along
`(1, 1, 1)`) and `pos(i) = (f64(x - C) + o_v, f64(y - C) + o_v, f64(z - C) + o_v)`, each demoted to f32:
1. *The layer through the centre.* Every site in index order with `z = C` and the thing's `rho != 0.0`: kind 5 (Box),
   `pos(i)`, `size = (BOXW, BOXW, BOXW)`, `aux = (f32(rho), 0, 0)`, paint `v`, alpha byte `alpha(sqrt(rho) x GAIN)`,
   tag 0.
2. *The layers above it*: the same, for sites with `z > C`.
3. *The layers below it*: the same, for sites with `z < C`.
4. *The mirror part*: every site in index order with the mirror's `rho != 0.0`, on every copy whose mirror lane
   holds any. It is the same box from the mirror's `rho`, with paint 3 and `tag = 4`.
5. *The copy's holon*: kind 7 (Sphere), `pos = (o_v, o_v, o_v)`, `size = (f32(sqrt(MT_v0)), f32(sqrt(MT_v1)),
   f32(sqrt(MT_v2)))`, `aux = (f32(the thing's reach), 0, 0)`, paint `v`, alpha byte 255, `tag = 1 + v`, `flags = 1`.

BLOCKS records where each block starts: `BLOCKS[5 v + k]` is the index of the first record of item `k + 1` of copy
`v` (an empty block starts where the next begins), and `BLOCKS[15] = mark_count`. The page cuts its tiles from these
ranges, as it now cuts its records by layer. It draws the layer through the centre bright and the others faint, moves
the copies apart along `(1, 1, 1)` by its own offset, and fades them by the tile's own fade. The kernel writes each
copy at its third of a cell, together. Copy 0's mirror part stays drawn after the read moves on, because the mirror
lane still holds it.

*The budget never cuts at the scene's frames.* After `t` whole frames every nonzero value of either lane sits at an
even displacement from `-2t` to `2t` on each axis. Each frame moves an axis by two half-cells in all, as `+-1` twice
or `+-2` once, on both lanes, and the read stays at its site. At `t <= 9` a lane lights at most `19^3 = 6,859` sites.
The list therefore holds at most `6 x 6,859 + 3 = 41,157` records within MARKS' 41,168. The untagged records are the
thing's boxes, at most `3 x 6,859 = 20,577`. Each is written before at most `2 x (6,859 + 1) + 6,859 = 20,579` tagged
records, so `mark_count` stays under `41,168 - 8` at every untagged write, and the default budget cuts nothing. G-C6
reads the count at every staked frame.

`cp_marks_ptr() -> i32` returns `0x1AF0000`. `cp_mark_count() -> i32`. `cp_digest() -> i64` is FNV-1a 64 over MARKS
`[0, mark_count x 52)`, then BLOCKS `[0, 64)`, then LOG `[0, 72)`, then OUT `[0, 512)`. `cp_cells_digest(v: i32, l: i32)
-> i64` is FNV-1a 64 over the eight bytes of lane `l` of vector `v`, for each site in index order and each real `j`
from 0 to 3: three copies, one digest, when the three are alike.

## 8. Exports, all of them

- `memory`.
- `cp_init(start)`.
- `cp_set_read(c, u) -> i32`.
- `cp_frame(k) -> i32`: `k <- min(k, 9 - t)`, and none when `k <= 0`. Then `k` frames, then the consolidator and the
  marks, which also run when no frame is taken. Returns `mark_count`.
- `cp_back(k) -> i32`: `k <- min(k, t)`, and none when `k <= 0`. Then `k` frames backward, then the same.
- `cp_marks() -> i32`: the consolidator, then the list.
- `cp_marks_ptr`, `cp_mark_count`, `cp_digest`, `cp_cells_digest`.
- `cp_out(k) -> f64`, `cp_t() -> i32`, `cp_alike() -> i32`.
- `cp_style`, `cp_paint`, `cp_style_reset`, `cp_set_budget`.

17 names.

## 9. Gates (each compares the kernel with the referee, with tier S1P, or with a derived number)

- **G-C0, the build and the instructions.**
  - *Build.* `wasm-tools validate --features=-relaxed-simd,-bulk-memory,-threads,-reference-types` accepts the
    module. It has 0 imports and 464 pages and does not grow, and its exports are section 8's 17 names.
  - *Census.* The gate lists every instruction in `wasm-tools print` with its count. It is red on any instruction
    outside this list:
    - control: `block`, `loop`, `br`, `br_if`, `if`, `else`, `end`, `call`, `return`, `select`, `drop`;
    - variables: `local.get`, `local.set`, `local.tee`, `global.get`;
    - `i32`: `const`, `add`, `sub`, `mul`, `and`, `or`, `xor`, `shl`, `shr_s`, `div_s`, `rem_s`, `eq`, `ne`, `eqz`,
      `lt_s`, `le_s`, `gt_s`, `ge_s`, `lt_u`, `ge_u`, `load`, `store`, `store8`, `load8_u`, `trunc_f64_u`;
    - `i64`: `const`, `xor`, `mul`, `extend_i32_u`, `load`, `load8_u`, `store`;
    - `f64`: `const`, `add`, `sub`, `mul`, `div`, `sqrt`, `eq`, `ne`, `gt`, `ge`, `le`, `lt`, `convert_i32_s`, `load`,
      `store`;
    - `f32`: `demote_f64`, `store`;
    - `v128`: `load`, `store`, `const`, `xor`, `or`, `any_true`;
    - `f64x2`: `splat`, `add`, `sub`, `mul`, `div`.
  - *Shuffles.* Every `i8x16.shuffle` has one of the two immediates of sections 3 and 4: `0..7, 24..31` (the keep) or
    `8..15, 0..7` (the swap).
- **G-C1, the referee in every bit.** 48 scripts from splitmix64 with seed 3 (`u` the next 53 bits over `2^53`,
  `pick(m) = floor(u m)`).
  - *Scripts.* Each starts `cp_init(1 + pick(3))`, then `4 + pick(13)` calls, each by `pick(8)`:
    - 0 to 3: `cp_frame(1 + pick(4))`;
    - 4: `cp_back(1 + pick(4))`;
    - 5: `cp_set_read(pick(4) - 1, 4 u - 2)`;
    - 6, by `pick(3)`: `cp_style(pick(2), d (0.5 + u))` with `d` that slot's default; or `cp_paint(pick(8), the high
      32 bits of the next draw)`; or `cp_set_budget(pick(49152))`;
    - 7: `cp_marks()`.

    Scripts 0 and 1 have `cp_set_read(pick(3), 1.0)` and `cp_set_read(pick(3), -1.0)` as their second call, and so
    meet `cc = +0.0` and the `-0.0` it writes. Script 2 has `cp_set_read(0, 1e200)`, `cp_set_read(0, NaN)` and
    `cp_set_read(3, 0.5)` as its second to fourth calls, which return 1, 1 and 2 and change nothing.
  - *After every call*, kernel against referee, bit for bit: the call's result; the header's 64 bytes, BLOCKS, LOG,
    OUT, STYLE, PAINT; MARKS over `mark_count x 52` bytes; `cp_digest`; `cp_cells_digest(v, l)` for `v` = 0 to 3 and
    `l` = 0, 1; `cp_out(k)` for `k` = -1, 0 to 43, 63, 64.
  - *After the last call of each script*, CELLS byte for byte against the referee's image. This is the pin's binary
    side file, `48 x 14,047,232 = 674,267,136` bytes, git-ignored and regenerated as `pins.json` is. Every gap of
    section 2 reads zero, and MARKS reads zero past `mark_count x 52`.
- **G-C2, S1P on every copy, read off.** `cp_init(3)`; on `kernel.wasm`, `w3_init`, `w3_cycle(1)`,
  `w3_set_budget(65536, 262144)`. For each frame 1 to 9 (`cp_frame(1)`, `w3_frame(1)`) and each copy:
  - lane 0 of every real at every box site equals S1P's CELLS3 at the site displaced by `(13, 13, 13)` in every
    bit, and every S1P site outside the box is zero;
  - the 64-cube image formed from lane 0 has S1P's `w3_cells_digest`;
  - `NT_v`, `MT_va` and the thing's reach equal `w3_norm`, `w3_m2(a)` and `w3_reach` in every bit;
  - `alike = 1`;
  - *the mirror's beat*: lane 1's `cp_cells_digest(v, 1)` equals the referee test's digest of a walk it forms on its
    own, outside `Copies`. That walk is S1's scalar lines with the frames in the order `F2, F1, F0, F2, ...`, reflected through the
    centre (`R F_r^dagger R = F_r`, with `R` taking `d` to `-d` mod 38), so it is `P^dagger` frame by frame.

  That is 9 frames x 3 copies, 27 comparisons. Each covers 219,488 lane-0 values against S1P, 207,272 S1P sites
  held zero, and the mirror's digest.
- **G-C3, the read on one copy leaves the other two.** The baseline run is `cp_init(1)`, `cp_set_read(-1, 0.0)`,
  `cp_frame(1)` nine times. For each `cls` of 0, 1, 2: `cp_init(1)`, `cp_set_read(cls, 0.5)`, the same frames. At each
  frame 1 to 9, both lanes of the two other copies equal the baseline run in every bit (lane 0 is S1P, lane 1 is
  zero). Copy `cls`'s mirror weight is above `0.0` from frame 1 (the beat's opening read), and `alike = 0` from frame
  1. That is 3 x 9 x 2 comparisons.
- **G-C4, the read copy.**
  - *Weight.* For each `cls`, each `u` of 0.5, -0.3 and 1.0, from `cp_init(1)` with the read set before frame 1: at
    each frame 1 to 9, `abs((NT_cls + NM_cls) - 1.0) <= 2e-12`.
  - *Back, the read moved.* The scene's own call stream (section 11) at `u = 0.5`: no read in beat 0, copy 0 in beat
    1, copy 1 in beat 2, nine frames, then `cp_back(9)`. Copy 2 is its start in every bit, and every real of both lanes
    of copies 0 and 1 is within `1e-13` of its start. The same with the read on one `cls` for all three beats, for each
    `cls`.
  - *Angle zero.* With `u = 0.0` on each `cls`, every lane of every copy equals the baseline run in every bit at each
    frame 1 to 9.
  - *The bars*, with `u_r = 2^-53 = 1.11e-16`:
    - The read: `cc` and `ss` each carry three roundings (`q`, `w`, the division), so `cc^2 + ss^2 = 1 + e` with
      `abs(e) <= 8 u_r`. Each new real of `E` carries three roundings (two products, one sum), `3 u_r` relative. One
      read therefore moves the copy's weight by at most `8 u_r + 2 x 3 u_r = 14 u_r`.
    - A sub-step: each new real carries two roundings (two sums; the halving is exact), `2 u_r` relative, and the
      sub-step is unitary. So the weight moves by at most `2 x 2 u_r + 2 u_r = 6 u_r`, the cross term of the four
      squares taken once.
    - Nine frames hold 45 sub-steps and at most 6 reads, so `45 x 6 u_r + 6 x 14 u_r = 354 u_r = 3.9e-14`.
    - The weight sums at most `2 x 6,859` lit terms, which rounds by at most `13,718 u_r = 1.52e-12`.
    - Together that is `1.56e-12`, and the bar is set at `2e-12`.
    - The back run is 18 frames: 90 sub-steps of two roundings and 12 reads of three, 216 roundings on any path. The
      error vector against a state of length one is at most `216 x 2 u_r = 4.8e-14`, which bounds every value, and the
      bar is `1e-13`.
- **G-C5, the consolidator.**
  - *Bits.* G-C1 carries the consolidator's sums, `K`, alike and the shares in every bit.
  - *Read off.* Starts 1 and 3, at each frame 0 to 9:
    - each `share_v` is within `4.5e-16` of `1/3`, which is `4 u_r = 4.44e-16` rounded up: the three `n_v` are equal
      bits, and `W` and the division take one rounding each;
    - `whole` is within `1e-15` of 1;
    - `alike = 1`, and the three `cp_cells_digest(v, 0)` are equal.
  - *Read on.* For each `cls` at `u = 0.5`:
    - each `share_v` is within `1e-12` of `1/3`, from G-C4's weight bar (`(2/9) x 2e-12` and `4 u_r`, rounded up);
    - `whole` is within `1e-15` of 1.

    Each copy's weight is one by unitarity (G-C4), and the shares are a third each because of that.
- **G-C6, the marks.** At each frame 0 to 9, read off with starts 1 and 3, and on the scene's own call stream, with the
  default budget.
  - *Counts.* The list decoded record by record holds, for each copy, one box for each site whose thing `rho` is not
    `0.0`, in the three blocks of section 7, each at `pos(i)` with that copy's paint. For every copy whose mirror lane
    holds any weight, the mirror block holds one box for each site whose mirror `rho` is not `0.0`, with `tag = 4` and
    paint 3. On the scene's stream that includes copy 0's mirror in beat 2. The three holons are each copy's last
    record, tags 1 to 3. `BLOCKS` matches the list. `mark_count` is the full count, so nothing is cut, and it is at most
    41,157.
  - *Frame 3, read off, start 1.* Each copy's boxes, taken as a set, are the boxes S1P's `w3_frame(1)` writes at frame
    3, the 324 lit sites `copies3.rs` draws today. Each record's `pos` equals `f32(f64(d) + o_v)` for the S1P site's
    displacement `d`, and its `size`, `aux` and alpha byte equal S1P's, all in every bit. S1P writes the boxes in site
    order and paints them white; this tier writes them by layer in the copy's paint.
- **G-C7, the cost to beat.** The script is the scene's own call stream of section 11, forward to frame 9.
  - *Kernel.* `cp_frame(1)` nine times, consolidator and marks included.
  - *S1P.* Three instances of `kernel.wasm`, each `w3_init`, `w3_cycle(1)`, then `w3_frame(1)` nine times, the three
    stepped in turn.
  - *Referee.* `holon-kernel-ref`'s `Copies` running the same script natively in a release build
    (`examples/time_copies.rs`).

  The kernel and S1P run in one Node process, interleaved, five runs each. The referee runs five times in its own
  process. Each run's time is its nine-frame total over nine, in microseconds a frame, and each side's number is the
  median of its five runs. HIT iff the kernel's median is below both. The reading is reported with its bar and does not
  stop the reads of G-C0 to G-C6.

## 10. Plants (each must turn its gate red, with the number it shows)

- **P-C0:** one `f64x2.add` of the read written as `f64x2.relaxed_madd`. G-C0: the validator refuses it and the census
  names one forbidden instruction.
- **P-C0b:** an 18th export. G-C0 is red on the export list.
- **P-C1:** the mirror's weight `NM_v` summed without its `d_im` term. G-C1 must fail at OUT slots 3 to 5 in the first
  script that seeds or reads a mirror.
- **P-C1b:** `cp_set_read`'s range test removed. G-C1 must fail in script 2: the call with `u = 1e200` returns 0 and
  stores `cc = NaN`.
- **P-C2:** `q_im = B_uim - B_dre` in axis 2. G-C2 must fail at frame 1: lane 0 differs from S1P.
- **P-C2b:** the mirror's frame taken as `F_r^dagger` in place of `F_(2 - r)^dagger`. G-C2's mirror clause must fail
  at frame 1, where `F0^dagger` and `F2^dagger` move different axes first.
- **P-C3:** the read applied to copy `(cls + 1) mod 3`. G-C3 must fail at frame 1 for every `cls`.
- **P-C4:** `ss <- (u + u) / (1.0 - q)`. G-C4 must fail: at `u = 0.5`, `cc^2 + ss^2 = 2.13`, and the weight leaves 1 by
  more than `1.1` at frame 1.
- **P-C4b:** `cp_back` reads the pending read in place of the log. G-C4's back clause must fail on the scene's stream:
  copy 0 does not return.
- **P-C4c:** `cp_set_read` stores `cc <- 1.0 - 2^-53` when `u = 0.0`. The weight moves by about `2^-52` a read,
  inside the weight bar, and the angle-zero clause is red at frame 1.
- **P-C5:** `W` summed from the thing's weights alone. G-C5 must fail: with start 3 and the read off every share is
  `2/3`.
- **P-C6:** the copy's offset `o_v = f64(v) / 3.0`. G-C6 must fail: copy 1 sits a sixth of a cell short and copy 2 a
  third.
- **P-C6b:** the mirror block written only for `v = cls`. G-C6 must fail on the scene's stream at frame 7: copy 0's
  mirror block is missing.
- **P-C7:** a loop of `10^8` integer adds placed in `cp_frame`. G-C7 must read above its bar.

Each plant is nonzero in the sector it acts on. The plant scripts patch exact text, so no comment in a fragment
contains code text.

## 11. The scene this tier draws, beat by beat, in 3D

One module, one call stream, one mark list; no instance of `kernel.wasm` and no handover to a line. The scene's call
stream, which G-C4, G-C6 and G-C7 read, is: `cp_init(1)`; `cp_frame(1)` three times; `cp_set_read(0, u)`;
`cp_frame(1)` three times; `cp_set_read(1, u)`; `cp_frame(1)` three times; `cp_back(9)`.
- **Scene beat 0, one copy.** The page draws copy 0's blocks alone. One site grows into the walk's shape, one cell
  along each direction a frame (frames 1 to 3), with the line through the three directions beside it.
- **Scene beat 1, every third cell.** The shape lands on every third cell of that line.
- **Scene beat 2, three copies.** Copies 1 and 2 appear, apart along `(1, 1, 1)` by the page's offset, each in its
  paint. They slide together to their thirds of a cell, and the view comes round face-on to the layer through the
  centre: that layer is bright in all three paints, the rest faint. The readout is `alike = 1` and one digest. All of
  this is the walk's first beat, frames 1 to 3, which has no read.
- **Scene beat 3, the read on one copy**, the walk's second beat, frames 4 to 6, with the read on copy 0 and the scene's
  stated `u`. At the beat's start the read turns part of copy 0's thing into its mirror, and the mirror block is drawn
  in paint 3. Between the beat's ends the travel alone runs: thing and mirror each spread, the mirror taking the beat's
  adjoint, and nothing passes between them. At the beat's end the second read passes weight again. `NT + NM` stays
  one, and the three shares stay a third each (each copy unitary). The other two copies run on as before, and `alike`
  is 0. The caption takes the read copy's second moments against the others' from OUT slots 14 to 31.
- **Scene beat 4, the read moved**, the walk's third beat, frames 7 to 9, with the read on copy 1. Copy 1 opens and
  closes its own beat with the read. Copy 0 runs on unread, and its mirror block stays drawn with the mirror part it holds.
- **The hold.** `cp_back(9)` runs the scene backward to the start, beat by beat from the log. Copy 2, which no read
  touched, returns in every bit. Copies 0 and 1 return to G-C4's bound, which the readout shows.

## 12. The cost to beat

Today the scene runs three instances of `kernel.wasm` stepping the same calls, three fine cycled frames a frame. Its
record is `3 x 1,565.8 = 4,697.4 us` (`S1P_RESULTS.md`, Q8, best of 5 over 12 frames, 2026-12-02). G-C7 measures that
side again in the same harness as the kernel and the referee, and it is the bar. This tier steps the three copies,
their mirrors, the read and the consolidator in one module of 30,408,704 bytes, on a box of 54,872 sites against S1P's
262,144. Its sub-step computes each lane's result on a whole vector and keeps one lane of each, two vector passes for
the pair.

## 13. What the tier states, and what it does not

It computes what its sections define, bit for bit with the referee, and the three copies' thing lanes are tier S1P
in every bit while no read touches them. That a read on one copy leaves the other two exactly as they were is
`OneClass.one_class_read`, and the gates check that this tier's numbers carry it. The carrier of a thing and its
mirror over one beat is `E diag(P, P^dagger) E`, `MirrorCarrier.carrier`, and it holds for every angle. The read's
strength in this tier is the number the scene sends. The walk's own value of it, the size that gives the electron and
light one speed, is campaign 44's. Which word of matter the read copy is, is campaign 130's. The tier's device form on
the graphics card is a later contract.
