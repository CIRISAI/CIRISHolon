# The kernel, tier LADDER: the walk on copies and the meeting. The contract every fragment is written against

DRAFT 2026-12-13, for one adversarial review before the freeze. Nothing here has been written, built or run. It is
committed alone, before any fragment, referee line or pin exists. Names, offsets and operation order are binding: the
gates compare bits.

**What it is for.** The ladder page (`docs/ladder/`) tells the frame's story in scenes. Three of them, what a read
does, what mass is, and the three copies with their shared read, are to be drawn from marks this tier writes itself,
through `holon-draw`'s kernel path (`docs/holon-draw/kernel.js`, `holon_draw::kernel`). The tier is an own module,
`engine/kernel/kernel_ladder.wasm`, built by `engine/kernel/build_ladder.sh` from `engine/kernel/src_ladder/*.wat` in
name order. It joins the lanes kernel later by digest. The Rust referee is `engine/crates/holon-kernel-ref/src/ladder.rs`,
bit for bit.

**What it rests on.** The walk's fine law is the base kernel's (`SPEC.md` section 4): a read that mixes the two
directions of travel at a cell, then a travel. With a hop of one and the read on every cell this tier is that law, bit
for bit (gate G-L2). The copies are `ForcedThree`'s: a hop of three cells keeps a site's class, and each class carries
an exact copy of the walk (`ForcedThree.step_three_keeps_class`, `step_three_is_the_walk_on_a_class`, `three_copies`).
The read on one class is `OneClass.plane_in_one_class`. The third is `ThirdShare.copy_holds_third` and
`thirds_make_whole`. The meeting is the reversible step under a read (`FRAME.md`, "What a read does"; Stinespring):
two things, one step shared by both, and the fading is what one side carries away.

## 1. The regime

`f64`, `f32`, `i32`, `i64` core instructions only, with `f64.sqrt`. No imports, no start function, no table, one
memory `(memory 4 4)` exported as `memory`. `f64.mul` then `f64.add` are two instructions and stay two. Every sum runs
left to right from `0.0` in the order written. No routine stores or returns a NaN. f64 to f32 is `f32.demote_f64`. All
values are little-endian.

## 2. Memory

**Header**

| offset | type | name | meaning |
|---|---|---|---|
| 0 | i32 | regime | 1 |
| 4 | i32 | scene | 0 none, 1 MEET, 2 WALK |
| 8 | i64 | t | frames taken since the scene's init |
| 16 | i32 | mark_count | |
| 20 | i32 | budget_marks | default 2048 |
| 24 | i32 | hop | 1 or 3 |
| 28 | i32 | period | 1 or 3 |
| 32 | i32 | cls | the read's class, `0 <= cls < period` |
| 36 | i32 | n | cells in use, 600 or 601 |
| 40 | i32 | order | 0: read then travel (the base kernel's). 1: travel then read |
| 44 | i32 | start | section 3 |
| 48 | f64 | a | the read's `cos` |
| 56 | f64 | b | `sqrt(1 - a a)` |
| 64 | f64 | lanes | how far the three classes are drawn apart, 0 to 1 |
| 72 | i32 | met | MEET: 1 when the read was applied in the last frame |
| 76 | i32 | kept | MEET: 1 the partner stays, 0 it is let go |
| 80 | f64 | c2 | MEET: the read's `cos 2 chi` |
| 88 | f64 | s2 | MEET: the read's `sin 2 chi` |
| 96 | f64 | cT | MEET: the thing's own turn each frame, `cos` |
| 104 | f64 | sT | its `sin` |
| 112 | f64 | cP | MEET: the partner's own turn, `cos` |
| 120 | f64 | sP | its `sin` |
| 128 | f64 | pump | MEET: the upkeep, 0 to 1 |
| 136 | i32 | xT | MEET: the thing's cell |
| 140 | i32 | xP | MEET: the partner's cell |
| 144 | i32 | meetings | MEET: reads applied since init |
| 148 | i32 | gone_age | MEET: frames since a partner left; `-1` when none has |
| 152 | f64 | turned | WALK: what the last frame's read turned (section 3) |

**Regions**

| offset | size | name | layout |
|---|---|---|---|
| 0x1000 | 601 x 32 | CELLS | per cell `r_re, r_im, l_re, l_im`, f64 each |
| 0x6000 | 601 x 32 | SCRATCH | same |
| 0xAC00 | 24 x 8 | PAIR | f64: `aT[3]` at 0, `aP[3]` at 24, `C[9]` at 48, row-major (`C[3 i + j]`, `i` the thing's axis, `j` the partner's), `aT0[3]` at 120, `aP0[3]` at 144, `GONE[3]` at 168 |
| 0xB000 | 601 x 8 | FLASH | f64 per cell: what the last frame's read turned at that cell |
| 0xC800 | 32 x 8 | OUT | f64 readouts, section 5 |
| 0xD000 | 16 x 8 | STYLE | f64, section 6 |
| 0xD100 | 8 x 4 | PAINT | rgba bytes, section 6 |
| 0x10000 | 2048 x 52 | MARKS | `Instance` records, section 6 |

Axes of a vector are 0, 1, 2 = x, y, z. The read's line is axis z.

## 3. WALK

Constants, as `f64.const` with these bits: `H = 0x3FE6A09E667F3BCD` (the base kernel's `1 / sqrt 2`),
`C3 = 0x3FE279A74590331C` (`0.5773502691896257`, the f64 nearest `1 / sqrt 3`), `A48 = 0x3FC279A74590331C`
(`0.14433756729740643`, `C3 / 4`, the f64 nearest `1 / sqrt 48`), `S32 = 0x3FEBB67AE8584CAA` (`0.8660254037844386`,
the f64 nearest `sqrt 3 / 2`), `I0 = 150`, `W = 48`.

`ld_walk_init(hop: i32, period: i32, cls: i32, n: i32, order: i32, start: i32, a: f64)`:
1. Store `hop`, `period`, `cls`, `n`, `order`, `start` as given. `a <- max(0, min(1, a))`; `b <- sqrt(1 - a a)`.
2. Zero CELLS, SCRATCH, FLASH. `t <- 0`; `scene <- 2`; `mark_count <- 0`; `turned <- 0.0`; `lanes <- 0.0`.
3. The start:
   - `0`, the base kernel's: cell 300 gets `r = (H, 0)`, `l = (0, H)`.
   - `1`, one pulse: cell `I0` gets `r = (1, 0)`.
   - `2`, three copies: cells `I0`, `I0 + 1`, `I0 + 2` each get `r = (C3, 0)`.
   - `3`, `4`, `5`, a thing spread over the three classes, in the form `m = start - 3` of the three: for `i` from
     `I0` to `I0 + W - 1`, with `e = (m (i - I0)) mod 3`: `r = (A48, 0)` if `e = 0`; `r = (A48 x -0.5, A48 x S32)` if
     `e = 1`; `r = (A48 x -0.5, A48 x -S32)` if `e = 2`. Each product is one `f64.mul`.
   - `6`, one copy alone: cell `I0` gets `r = (C3, 0)`.
4. If `budget_marks = 0` (the module's first init): `budget_marks <- 2048` and `ld_style_reset` (section 6).

The host calls it with `hop` in {1, 3}, `period` in {1, 3}, `0 <= cls < period`, `n` in {600, 601}, `order` in
{0, 1}, `start` in 0 to 6. The kernel does not check them.

**One frame.** `order = 0`: read, then travel. `order = 1`: travel, then read. Then `t <- t + 1`.

*Read.* `turned <- 0.0`. For each cell `i` from 0 to `n - 1`: `FLASH[i] <- 0.0`; if `i mod period = cls`, with the
OLD `r`, `l`:
`r_re' = a r_re + b l_re`; `r_im' = a r_im + b l_im`; `l_re' = b r_re - a l_re`; `l_im' = b r_im - a l_im`,
each two multiplies then one add or subtract, left operand first as written (the base kernel's read). Then
`f = (b r_re)(b r_re) + (b r_im)(b r_im)` from the OLD `r`; `FLASH[i] <- f`; `turned <- turned + f`. A cell with
`i mod period != cls` is left as it is.

*Travel.* Zero SCRATCH over `n` cells. For each `i` from 0 to `n - 1`: if `i + hop < n`, `SCRATCH[i + hop].r <-
CELLS[i].r`; if `i - hop >= 0`, `SCRATCH[i - hop].l <- CELLS[i].l`. Copy SCRATCH to CELLS over `n` cells. What leaves
either end is dropped.

`ld_frame(k: i32) -> i32`: for `scene = 2`, `k` frames (none if `k <= 0`); for `scene = 1`, `k` frames of section 4;
then `ld_marks`; returns `mark_count`.

**Totals** (exports; each a single sum over `i = 0 .. n - 1` in order, the term for a cell being
`((r_re r_re + r_im r_im) + l_re l_re) + l_im l_im`, called `d_i`):
- `ld_norm() -> f64`: every cell.
- `ld_norm_class(k: i32) -> f64`: cells with `i mod 3 = k`.
- `ld_left() -> f64`: the term is `l_re l_re + l_im l_im`, every cell.
- `ld_left_class(k: i32) -> f64`: that term, cells with `i mod 3 = k`.
- `ld_mean() -> f64`: `(sum of f64(i) d_i) / (sum of d_i)`, every cell; `0.0` if the second sum is `0.0`.
- `ld_mean_class(k: i32) -> f64`: the same over cells with `i mod 3 = k`.
- `ld_share(m1: i32, m2: i32, part: i32) -> f64`: the read's share between two of the three spread forms. For `i`
  from `I0` to `I0 + W - 1` with `i mod 3 = cls`, with `(p, q)` the form `m1`'s amplitude at `i` and `(u, v)` the form
  `m2`'s, each built as in start 3 to 5: `part = 0` sums `p u + q v`; `part = 1` sums `p v - q u`.
- `ld_t() -> i64`.

## 4. MEET

Two things on a line of 16 cells, the thing T and its partner P, each with a vector, and the nine numbers they hold
between them. The read's line is axis z.

`ld_meet_init(tx: f64, ty: f64, tz: f64, px: f64, py: f64, pz: f64)`: `aT <- aT0 <- (tx, ty, tz)`; `aP <- aP0 <-
(px, py, pz)`; `C[3 i + j] <- aT[i] aP[j]`; `GONE <- 0`; `xT <- 4`; `xP <- 11`; `t <- 0`; `meetings <- 0`; `met <- 0`;
`gone_age <- -1`; `scene <- 1`; `mark_count <- 0`; and step 4 of `ld_walk_init`. It does not touch `c2` to `kept`.

`ld_meet_set(c2: f64, s2: f64, cT: f64, sT: f64, cP: f64, sP: f64, pump: f64, kept: i32)`: stores them.

**One frame**, in this order:
1. *A partner that left is replaced.* If `gone_age >= 0`, `gone_age <- gone_age + 1`. If `kept = 0` and `met = 1`:
   `GONE <- aP`; `gone_age <- 0`; `aT[i] <- aT[i] + pump (aT0[i] - aT[i])` for `i` = 0, 1, 2 (one subtract, one
   multiply, one add); `aP <- aP0`; `C[3 i + j] <- aT[i] aP[j]` from the new `aT`; `xP <- 11`.
2. *Travel.* If `xT < 7`, `xT <- xT + 1`. Then if `xP - xT > 1`, `xP <- xP - 1`. So from 4 and 11 they stand at 5
   and 10, 6 and 9, 7 and 8, and then stay; a fresh partner, placed at 11, stands beside the thing on its third frame. The own turns: `(aT[0], aT[1]) <- (cT aT[0] - sT aT[1],
   sT aT[0] + cT aT[1])`, and for each `j`: `(C[j], C[3 + j]) <- (cT C[j] - sT C[3 + j], sT C[j] + cT C[3 + j])`.
   Then `(aP[0], aP[1]) <- (cP aP[0] - sP aP[1], sP aP[0] + cP aP[1])`, and for each `i`: `(C[3 i], C[3 i + 1]) <-
   (cP C[3 i] - sP C[3 i + 1], sP C[3 i] + cP C[3 i + 1])`. Every pair is computed from its OLD two values.
3. *Read.* `met <- 0`. If `xP - xT = 1`: `met <- 1`; `meetings <- meetings + 1`; and, each pair from its OLD values,
   two multiplies then one add or subtract, left operand first as written:
   - `aT[0]' = c2 aT[0] - s2 C[5]`; `C[5]' = s2 aT[0] + c2 C[5]` (`C[5]` is the thing's y with the partner's z)
   - `aT[1]' = c2 aT[1] + s2 C[2]`; `C[2]' = c2 C[2] - s2 aT[1]` (`C[2]`: the thing's x, the partner's z)
   - `aP[0]' = c2 aP[0] - s2 C[7]`; `C[7]' = s2 aP[0] + c2 C[7]` (`C[7]`: the thing's z, the partner's y)
   - `aP[1]' = c2 aP[1] + s2 C[6]`; `C[6]' = c2 C[6] - s2 aP[1]` (`C[6]`: the thing's z, the partner's x)
   It is the step `exp(-i chi z z)` on the pair, written on what the two hold. `aT[2]`, `aP[2]`, `C[8]`, `C[0]`,
   `C[1]`, `C[3]`, `C[4]` are not touched by it.
4. `t <- t + 1`.

With `kept = 1` the two stay side by side and the read is applied every frame; a host that sends `s2` with the other
sign runs it backward.

## 5. OUT (written by `ld_marks`, before the marks)

| slot | WALK | MEET |
|---|---|---|
| 0 | `ld_norm` | `sqrt(aT[0] aT[0] + aT[1] aT[1])`, what the thing holds across the line |
| 1 | `ld_left` | `aT[2]`, what it holds along the line |
| 2 | `turned` | `sqrt(aP[0] aP[0] + aP[1] aP[1])` |
| 3 | `ld_mean` | `aP[2]` |
| 4, 5, 6 | `ld_norm_class(0, 1, 2)` | 4: the pair's whole, `((sum of aT[i] aT[i]) + (sum of aP[i] aP[i])) + (sum of C[k] C[k])`, each sum left to right; 5: `f64(meetings)`; 6: `sqrt` of the sum of `aT[i] aT[i]` |
| 7, 8, 9 | `ld_left_class(0, 1, 2)` | 7: `sqrt(GONE[0] GONE[0] + GONE[1] GONE[1])`; 8: `GONE[2]`; 9: `f64(gone_age)` |
| 10, 11, 12 | `ld_mean_class(0, 1, 2)` | `0.0` |
| 13 | `f64(t)` | `f64(t)` |

`ld_out(k: i32) -> f64` returns slot `k`, or `0.0` when `k` is outside 0 to 31. Slots not named hold `0.0`.

## 6. Marks; the referee packs with `holon_draw::Instance::pack_as`

One record is 52 bytes, the base kernel's (`SPEC.md` section 7): `pos` 3 x f32, `size` 3 x f32, `aux` 3 x f32, `angle`
f32, `rgba` 4 x u8, `tag` u32, then the bytes `kind`, `detail`, `flags`, `variant`. `flags` is the pin bit. Kinds: 4
Disc, 5 Box, 7 Sphere, 8 Rod. Variants: `0x30` glow, `0x20` metal.

**STYLE** (f64 slots; `ld_style(slot: i32, v: f64)` stores one, ignoring a slot outside 0 to 15; `ld_style_reset()`
stores the defaults):

| slot | name | default | slot | name | default |
|---|---|---|---|---|---|
| 0 | GAIN | 12.0 | 6 | FLASH1 | 0.5 |
| 1 | HMAX | 2.4 | 7 | HOLONR | 0.9 |
| 2 | LANE | 3.0 | 8 | HOLONZ | 3.4 |
| 3 | CELLW | 0.82 | 9 | ARROW | 2.2 |
| 4 | COMBR | 0.18 | 10 | THINGR | 0.7 |
| 5 | FLASH0 | 0.3 | 11 | DMIN | 1e-7 |

**PAINT** (`ld_paint(slot: i32, rgba: i32)` stores four bytes, little-endian, red first, ignoring a slot outside 0 to
7; `ld_style_reset` stores the defaults): 0, 1, 2 the three classes `(224, 122, 95)`, `(130, 179, 102)`, `(106, 155,
204)`; 3 a lone walker `(212, 154, 54)`; 4 the cells and the comb `(237, 233, 223)`; 5 the thing `(212, 154, 54)`; 6
the partner `(143, 195, 171)`; 7 the read's line `(255, 255, 255)`. Each default's fourth byte is 255. A mark takes
its three colour bytes from its PAINT slot and its own alpha.

`alpha(x) = i32.trunc_f64_u(min(max(x, 0.0), 1.0) x 255.0)`. `g(d) = min(d x GAIN, 1.0)`.

`ld_marks() -> i32` writes OUT, sets `mark_count <- 0`, writes the scene's marks in the order below, and returns
`mark_count`. With `scene = 0` it writes nothing, sets `mark_count <- 0` and returns 0. A mark with `tag = 0` is not written once `mark_count >= budget_marks - 8`. Fields not named are 0;
`angle` is 0.

**WALK.** `x(i) = f64(i) - f64(n - 1) x 0.5`. `k(i) = i mod 3` and `y(i) = (f64(k(i)) - 1.0) x LANE x lanes` when
`period = 3`; `k(i) = 3` and `y(i) = 0.0` when `period = 1`.
1. *The comb*, when `period = 3`: for each `i` from 0 with `i mod 3 = cls`: kind 4; `pos = (x(i), y(i), -0.02)`;
   `size = (COMBR, 0, 0)`; paint 4, alpha byte 60.
2. *The cells*: for each `i` from 0 with `d_i >= DMIN`: `h = HMAX x sqrt(g(d_i))`; kind 5; `pos = (x(i), y(i), h x
   0.5)`; `size = (CELLW, CELLW, h)`; `aux = (f32(r_re r_re + r_im r_im), f32(l_re l_re + l_im l_im), 0)`; paint
   `k(i)`; alpha byte `max(alpha(g(d_i)), 40)`; variant `0x30`.
3. *The meetings*: for each `i` from 0 with `FLASH[i] >= DMIN`: kind 7; `pos = (x(i), y(i), HMAX x sqrt(g(d_i)) +
   0.5)`; `size = (FLASH0 + FLASH1 x sqrt(g(FLASH[i])), 0, 0)`; paint 7; alpha byte `alpha(g(FLASH[i]) x 4.0)`;
   variant `0x30`.
4. *The holons*, last, always: when `period = 3`, for `k` = 0, 1, 2: kind 7; `pos = (ld_mean_class(k) - f64(n - 1) x
   0.5, (f64(k) - 1.0) x LANE x lanes, HOLONZ)`; `size = (HOLONR x sqrt(min(ld_norm_class(k) x 3.0, 1.0)), 0, 0)`;
   `aux = (f32(ld_left_class(k)), 0, 0)`; paint `k`; alpha byte 255; `tag = 1 + k`; `flags = 1`; variant `0x20`. When
   `period = 1`, one: `pos = (ld_mean() - f64(n - 1) x 0.5, 0, HOLONZ)`; `size = (HOLONR x sqrt(min(ld_norm(), 1.0)),
   0, 0)`; `aux = (f32(ld_left()), 0, 0)`; paint 3; `tag = 1`; the rest as above.

**MEET.** `x(c) = f64(c) - 7.5`. A vector `v` is drawn from a centre `(X, 0, 1)` to the tip `(X + ARROW v[2], ARROW
v[0], 1 + ARROW v[1])`: the read's line lies along the track.
1. *The cells*: for `c` from 0 to 15: kind 5; `pos = (x(c), 0, -0.5)`; `size = (0.9, 0.9, 0.1)`; paint 4, alpha byte
   50.
2. *The line*, when `met = 1`: kind 8; `pos = (x(xT), 0, 1)`; `aux = (x(xP), 0, 1)`; `size = (0.06, 0, 0)`; paint 7,
   alpha byte 255; variant `0x30`.
3. *The thing*: kind 7 at `(x(xT), 0, 1)`, `size = (THINGR, 0, 0)`, paint 5, alpha byte 255, `tag = 1`, `flags = 1`,
   variant `0x20`. *Its arrow*: kind 8 from that centre to its tip, `size = (0.08, 0, 0)`, paint 5, alpha byte 255,
   variant `0x30`. *What it holds across*: kind 8 from `(x(xT) + ARROW aT[2], 0, 1)` to the tip, `size = (0.04, 0,
   0)`, paint 4, alpha byte 160, variant `0x30`.
4. *The partner*: the same three marks at `x(xP)` from `aP`, paint 6, `tag = 2`.
5. *The partner that left*, when `0 <= gone_age < 6`: with `q = f64(gone_age)`: kind 7 at `(x(xT) + 1.0 + 1.5 q, 0.8
   q, 1.0 + 0.6 q)`, `size = (THINGR, 0, 0)`, paint 6, alpha byte `alpha(1.0 - q x 0.16)`, variant `0x20`; and its
   arrow, kind 8 from that centre to the tip of `GONE` drawn from it, `size = (0.08, 0, 0)`, paint 6, the same alpha,
   variant `0x30`.

`ld_marks_ptr() -> i32` returns `0x10000`. `ld_mark_count() -> i32` returns `mark_count`. `ld_digest() -> i64`:
FNV-1a, 64-bit, as the base kernel's, over MARKS `[0, mark_count x 52)` then OUT `[0, 256)`.

## 7. Exports, all of them

`memory`, `ld_walk_init`, `ld_meet_init`, `ld_meet_set`, `ld_set_lanes(v: f64)` (stores `lanes`), `ld_set_cls(c:
i32)` (stores `cls`; the walk goes on from where it is), `ld_set_a(a: f64)` (clamps as init, stores `a` and `b`),
`ld_frame`, `ld_marks`, `ld_marks_ptr`, `ld_mark_count`, `ld_digest`, `ld_out`, `ld_norm`, `ld_norm_class`, `ld_left`,
`ld_left_class`, `ld_mean`, `ld_mean_class`, `ld_share`, `ld_t`, `ld_style`, `ld_paint`, `ld_style_reset`,
`ld_set_budget(m: i32)` (stores `budget_marks`).

## 8. Gates (each compares the kernel with the referee or with a stated number)

- **G-L0, the build.** `wasm-tools parse` accepts the module; 0 imports; the memory is 4 pages; the exports are
  section 7's 25 names and no other.
- **G-L1, the pins.** 64 WALK scripts and 64 MEET scripts from a seeded generator (splitmix64, seed 1), each an init
  and from 4 to 40 calls drawn from the scene's setters and `ld_frame(k)` with `k` from 1 to 12, written by the
  referee before the kernel is run on them. After every call: the header's 160 bytes, CELLS over `n` cells or PAIR's
  192 bytes, OUT's 256 bytes, the marks' bytes and `ld_digest`, each bit for bit.
- **G-L2, the base kernel's law.** With `hop 1`, `period 1`, `cls 0`, `n 601`, `order 0`, `start 0` and `a` at each of
  `0.6`, `0.8`, `1.0`: CELLS after every frame from 1 to 300 is the base kernel's CELLS (`engine/kernel/kernel.wasm`,
  `init(a)` then `frame(1)` with the view at `cpp 1`, width 601), bit for bit: 900 comparisons.
- **G-L3, the count is kept.** In each WALK pin, at every call with `t <= 40`, `abs(ld_norm - 1) <= 1e-12`. 64 pins.
- **G-L4, each class is a copy of the walk.** `hop 3`, `period 3`, `n 600`, `order 1`, `start 2`, `a = 0.8`, for each
  `cls` of 0, 1, 2, after 40 frames: for each of the two classes `k` the read does not sit on, `ld_left_class(k)` is `0.0` EXACT, CELLS holds
  exactly one cell of that class that is not all zero, the cell `150 + k + 120`, with `r = (C3, 0)` EXACT, and
  `abs(ld_mean_class(k) - (270 + k)) <= 1e-12` (one multiply and one divide of numbers under 600); and the read's class holds the walk itself: its cells `I0 + c +
  3 j` equal, bit for bit, the cells `I0 + j` of the run `hop 1`, `period 1`, `cls 0`, `n 600`, `order 1`, `start 6`,
  `a = 0.8` after 40 frames, for every `j` both runs hold, where `c` is the offset of the read's class from `I0`.
- **G-L5, the third.** For each `cls` of 0, 1, 2 and each form `m`: `abs(ld_share(m, m, 0) - 1/3) <= 1e-15` and
  `ld_share(m, m, 1)` is `0.0` EXACT; the three diagonal shares add to one within `1e-15`; for `m1 != m2`,
  `abs(ld_share(m1, m2, 0)^2 + ld_share(m1, m2, 1)^2 - 1/9) <= 1e-15`. And in the walk: `start 3 + m`, `hop 3`,
  `period 3`, `n 600`, `order 1`, `a = 0.8`, one frame: `abs(ld_left - 0.36 / 3) <= 1e-15`. 9 runs.
- **G-L6, the meeting.** From `aT = (0.6, 0, 0.8)` and `aP = (0.8, 0, 0.6)`, `c2 = cos 0.4`, `s2 = sin 0.4` as their
  nearest f64, no own turns, no pump, `kept = 1`: after 50 reads `abs(OUT[4] - 3) <= 1e-12`; `aT[2]` and `aP[2]` hold
  their first bits EXACT; after one read `abs(OUT[0] - 0.6 sqrt(c2 c2 + s2 s2 x 0.36)) <= 1e-14` and `abs(OUT[2] - 0.8
  sqrt(c2 c2 + s2 s2 x 0.64)) <= 1e-14`; and 50 reads followed by 50 with `-s2` return `aT` and `aP` within `1e-12` of
  their first values.

## 9. Plants (each must turn its gate red)

- **P-L1:** one multiply of the WALK read dropped (`r_re' = a r_re`). G-L1 and G-L2 must fail.
- **P-L2:** the read applied where `i mod period = cls + 1`. G-L4 must fail: a class the read does not sit on holds a
  left part that is not `0.0`.
- **P-L3:** a hop of 2 in place of 3. G-L4 must fail.
- **P-L4:** the sign of `s2` flipped in `C[2]' = c2 C[2] - s2 aT[1]`. G-L6 must fail: the pair's whole leaves 3.
- **P-L5:** `ld_share` summed over every cell of the form in place of the read's class. G-L5 must fail: the diagonal
  share is one.
- **P-L6:** one byte of one pinned mark record changed. G-L1 must fail at that record.

Each plant names the gate it must turn and is nonzero in the sector the plant acts on.

## 10. What the tier states, and what it does not

It computes what its sections define, bit for bit with the referee. That a read on a site is where a thing turns
around is the base kernel's law. That one read on three copies gives one a mass, and each of three spread forms a
third, are theorems of the spine, and the gates check that this tier's numbers carry them. Which word of matter is
read as one spread form is campaign 130's derivation and is not in this contract.
