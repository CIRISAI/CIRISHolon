# The kernel, A1: acuity on the kernel. The contract every fragment is written against (FROZEN 2026-12-04)

Frozen 2026-12-04, before any A1 code. REVIEW_1 is applied: its blockers and notes are closed in the table at the end. Earlier SPECs and `DRAW_ABI.md` stay in force and are not edited. A1 adds one post-pass after a draw build.
It reads the frozen draw buffer and writes a new buffer, a new row table and a certificate. It writes no byte of
`DRAWBUF`, `DRAWTAB` or any tier region. Names, offsets and operation order here are binding: the gates compare
bits. Sources cited: the worktree `wt-draw` (branch `kernel/draw-abi`) for `engine/...`; the worktree `wt-braid`
for `docs/ladder/draw.js`.

## 0. Why, and what the audit found

The Rust rule that A1 replaces lives in `Scene::frame` (`lib.rs:777-850`). Its certificate is
`Acuity::remainder` (`alloc.rs:46-55`): the largest `error_px` among tiles drawn coarse. `error_px` is
`Camera::pixels(at, size[0]) * coarse_shortfall(kind)` (`lib.rs:831-846`), and `coarse_shortfall` is nonzero for
spheres and rods only (`lib.rs:672-678`). Four faults follow, each measured on the story scenes:

1. The fine mesh is treated as exact. A fine sphere has 28 segments (`draw.js:1979`), a fine rod 20 sides
   (`draw.js:1980`, `1981`), so its outline falls short of the true circle by `r_px * (1 - cos(pi/n))`. Scene 1 at
   home zoom: certificate 0, true error 0.41 px; half a decade in 1.7 px; one decade in 5.8 px (8.6 px on a phone).
2. Only spheres and rods have a coarse form (`draw.js:1980`, `1982`). Discs (24-gon, `draw.js:1998`), lines and arcs
   (8-sided tubes, `draw.js:1983`, `1985`) get nothing. Scenes of discs and lines draw up to 52,674 marks, all fine.
3. Nothing is culled. About half the marks of a zoomed scene are off screen or behind the eye and are still emitted.
4. `Camera::pixels` returns 0.0 when the mark's clip `w` is at most 0 (`lib.rs:480-482`). A mark whose centre is behind
   the eye therefore counts as zero error, whatever it looks like in front.

The kernel has no camera. Tile coarse is a constant or a header word per tier (`DRAW_ABI.md:175-196`). A1 gives the
kernel a camera block, a per-mark level rule with a certificate that prices the chosen mesh, and a conservative cull.

## 1. The camera block (input; the host writes it into linear memory)

The memory today ends at `0x2260000` = 550 pages: `DRAWBUF 0x1F10000..0x2250000`, `DRAWTAB 0x2250000` with its
R11 scratch at `+0x600..+0x800`, region rounded to `0x2260000` (`00_memory.wat:98-99`, `DRAW_ABI.md:198-203`).
A1 adds 53 pages above it, which no earlier region touches:

| global | address | size | what |
|---|---|---|---|
| `$ACUBUF` | `0x2260000` | `0x340000` (52 pages) | output records, 65536 of 52 bytes: `0x2260000..0x25A0000` |
| `$ACUCAM` | `0x25A0000` | `0x180` | the camera block |
| `$ACUCERT` | `0x25A0200` | `0x50` | the certificate (section 6) |
| `$ACUTHR` | `0x25A0400` | `0x120` | the level tables (data segment, section 4) |
| `$ACUTAB` | `0x25A1000` | `256 * 24 = 0x1800` | output rows, `0x25A1000..0x25A2800` |

The A1 region ends at `0x25B0000`; the line becomes `(memory (export "memory") 603 603)` (`0x25B0000 / 0x10000 = 603`).
Every address is above `0x2260000`, the end of the ABI's last page, so no frozen region overlaps. Pages
`0x25A2800..0x25B0000` are unused. Why a separate output buffer and not an in-place rewrite: a stable partition of
52-byte records in place needs rotations or a second buffer; a second buffer is the simple and exact choice, and it
leaves the frozen buffer readable for DG gates and for a host that does not call A1.

**Camera block layout** (little-endian; all f64 are IEEE binary64):

| offset | type | field |
|---|---|---|
| `+0x00` | i32 | `enable`: 1 = valid, anything else = apply refuses |
| `+0x04` | i32 | `ntile`, 0..4 |
| `+0x08` | f64 x 16 | `m`, row-major, world to clip: element `(r, c)` at `+0x08 + 8 * (4 r + c)`. This is `Camera::m` (`lib.rs:413`) |
| `+0x88` | f64 | `width`, device pixels |
| `+0x90` | f64 | `height`, device pixels |
| `+0x98` | f64 | `scale`, pixels per world unit at the focus (`Camera::scale`, `lib.rs:417`) |
| `+0xA0` | f64 x 3 | `focus` (`+0xA0`, `+0xA8`, `+0xB0`) |
| `+0xB8` | f64 | `eps_px`, default 1.0; the host writes it |
| `+0xC0` | f64 | `wnear`: the clip `w` of the near plane (for `Camera::orbit` it is `dist * 0.02`, `lib.rs:447`; for an orthographic `Camera::map` it is 1.0) |
| `+0xC8` | i32 | `cull`: 1 = cull wholly outside marks; 0 = cull nothing (section 5). Any other value refuses |
| `+0xCC` | i32 | reserved, zero |
| `+0xD0` | f64 | `margin_px`: the cull margin in device pixels, `>= 0` (derived below) |
| `+0xD8..+0x100` | | reserved, zero |
| `+0x100` | 4 x 32 bytes | tile table: entry `i` at `+0x100 + 32 i`: `id` u64, then `ox, oy, oz` f64 (the tile's origin in the space `m` takes) |

**`margin_px`, derived.** The cull is exact in world units; the backend draws beyond the world extent by pixel amounts.
`margin_px` must be at least `H + 1.5`, where `H` is the largest of: (a) `params[21]` (FLOOR_CASING) and `params[24]`
(FLOOR) over the frame's batches: a line or arc has a least HALF width in pixels, so a width-0 mark just outside an edge
still draws that many pixels into view (`draw.js:187`, `191`); (b) half the `size[0]` of every ribbon record
(`ribbon: true`): a ribbon's width is `size[0]` DEVICE PIXELS (`draw.js:20`, `252-257`), so the kernel's world-unit `B`
neither bounds it nor equals it; and the three increments of 1.5 are: 0.5 px that a flush ribbon runs past each end
(`draw.js:261-262`), 0.5 px of coverage falloff beyond the half width (`cov = clamp(hw + 0.5 - dist, 0, 1)`,
`draw.js:258`), and 0.5 px for pixel-centre sampling of a triangle edge (a pixel is shaded when its centre is inside,
so an edge within half a pixel of a centre can shade it; the half diagonal `0.71` is rounded to 0.5 per axis). Glyph
antialiasing (`draw.js:365`) is inside the same 1.5. The host sets the value; the referee recomputes `H + 1.5` from each
scene's tile params and records (gate AG11). The GPU's f32 arithmetic is a different effect, in clip units, and is
handled in M4 by the term `V32`, not by `margin_px`. A frame with no FLOOR and no ribbon uses `margin_px = 1.5`.
One matrix serves the whole call: a batch that carries its own `vp` (`draw.js:358-370`) is outside A1; the host calls A1
only for a frame whose batches share one `vp` (shadows already require this, `draw.js:370-371`).

The host writes the block with ordinary stores, `enable` last. There is no setter export. A tile id not in the table
has origin `(0, 0, 0)`. The matrix is the one the GPU is given, so the clip volume `|x|, |y|, |z| <= w` is the
backend's volume. A mark's world position is the tile origin plus the record's `pos` (the rule of `Scene::frame`,
`lib.rs:832-834`).

`width` and `height` are validated (finite, positive). They enter the cull through one number only, `mn = min(width,
height)` (M4). The LEVEL and the ERROR of a mark are functions of `m` row 3, `scale`, `focus`, `eps_px`, `wnear` and the
mark, and of nothing else; the culled set is a function of those, `margin_px`, `mn`, `cull` and the tile table. (AG7.)

## 2. Per mark: the exact operation order

All arithmetic is f64. No fused multiply-add. `a + b + c` is `(a + b) + c`; a product `a b c` is `(a b) c`; every
product is formed first, then the sum. `|x|` is `f64.abs`. `sqrt` is `f64.sqrt`. `U = 2^-48 = 0x1p-48` is a constant.
f32 record fields are widened with `f64.promote_f32` (exact). No transcendental function appears.

**Frame constants** (computed once at the start of `acuity_apply`; `m[i]` is element `i` of the row-major block):

- F1 `wf = ((m[12] fx + m[13] fy) + m[14] fz) + m[15]`: the `w` at the focus, the order of `Camera::pixels`
  (`lib.rs:479`).
- F2 `gw = sqrt((m[12] m[12] + m[13] m[13]) + m[14] m[14])`: how fast `w` changes with distance.
- F3 six planes, `k = 0..5` = near, left, right, bottom, top, far. Each has a clip value built from the mark's clip
  components `c0..c3` (section below) and a world normal `(nx, ny, nz)` built from the matrix rows:

| k | plane | value `s_k` | normal | axis row `ax` |
|---|---|---|---|---|
| 0 | near | `c3 + c2` | `(m[12]+m[8], m[13]+m[9], m[14]+m[10])` | 2 |
| 1 | left | `c3 + c0` | `(m[12]+m[0], m[13]+m[1], m[14]+m[2])` | 0 |
| 2 | right | `c3 - c0` | `(m[12]-m[0], m[13]-m[1], m[14]-m[2])` | 0 |
| 3 | bottom | `c3 + c1` | `(m[12]+m[4], m[13]+m[5], m[14]+m[6])` | 1 |
| 4 | top | `c3 - c1` | `(m[12]-m[4], m[13]-m[5], m[14]-m[6])` | 1 |
| 5 | far | `c3 - c2` | `(m[12]-m[8], m[13]-m[9], m[14]-m[10])` | 2 |

  `N_k = sqrt((nx nx + ny ny) + nz nz)`. The sum `m[12]+m[8]` is one f64 addition.
- F4 `mpx = (2.0 * margin_px) / mn`, with `mn = width < height ? width : height`: the margin as a fraction of a clip-space unit.
- F5 refusal. `acuity_apply` refuses (section 7) if: `enable != 1`; `ntile` outside 0..4; any of `m`, `width`, `height`,
  `scale`, `focus`, `eps_px`, `wnear`, `margin_px` is not finite (`x - x != 0`, the test of R10); `width <= 0`, `height <= 0`,
  `scale <= 0`, `eps_px <= 0`, `wnear <= 0`, `wf <= 0`, `margin_px < 0`, `cull` not 0 or 1; any `N_k == 0`; or `DRAW_ROWS > 64`.

**Per record** (record at `src`, kind `K` taken from its ROW's `kind` byte, `tag` at `src+44`, `variant` at `src+51`):

- M0 non-finite record. If any of the nine f32 fields `pos, size, aux`, widened, has `x - x != 0`, the record is emitted
  at level 0 without any other test, `nonfinite` (certificate `+0x4C`) is bumped, and it enters no maximum. (The kernel
  tiers do not check records; `Scene::frame` does, `lib.rs:796-798`. The count shows it.)
- M1 `p_i = o_i + f64(pos_i)` for `i = 0..2`, `o` the tile origin from the table.
- M2 for `r = 0..3`: `c_r = ((m[4r] p0 + m[4r+1] p1) + m[4r+2] p2) + m[4r+3]` and
  `u_r = ((|m[4r] p0| + |m[4r+1] p1|) + |m[4r+2] p2|) + |m[4r+3]|`. (`c3` is the `w` of `Camera::pixels` and the `w` of
  `Camera::project`, `lib.rs:479`, `489`.) `u_r` is the sum of the magnitudes: it sizes the rounding error of `c_r`.
- M3 the bound `B` (world units): a sphere about `pos` that holds the drawn mesh. Each kind's mesh anchor is read from
  the header of `draw.js` and the bound is stated per kind. `s0, s1, s2` are the widened `size`; `|x|` is `f64.abs`.

| kind | what is drawn (`draw.js:16-36`) | `own` | `reach` |
|---|---|---|---|
| 1 Quad, 9 Patch | a rectangle `size[0]` by `size[1]` about `pos`, turned about z | `half = sqrt((s0 s0 + s1 s1) + s2 s2) * 0.5` (`size[2]` is unused by the mesh, so this is a safe superset) | 0 |
| 2 Line, 3 Arc | a tube from `pos` to `aux`, width `size[0]`, radius `0.5 size[0]` (`draw.js:2010-2011`); an arc bent by its control point | `\|s0\| * 0.5` | see below |
| 4 Disc | a 24-gon in the plane `z = pos.z`, radius `size[0]`, centred on `pos` | `\|s0\|` | 0 |
| 5 Box, 6 Prism | BASE CENTRE `pos`; x and y in `[-0.5, 0.5] size`, z in `[0, size[2]]`, turned about z; oriented (variant bit 3): z runs along `aux` from `pos` (`draw.js:28-35`) | `sqrt(((s0 s0) 0.25 + (s1 s1) 0.25) + s2 s2)`: the farthest corner `(+-s0/2, +-s1/2, s2)`, the same distance in every orientation. Prism roofs lie in the same box | 0 |
| 7 Sphere | centre `pos`; `draw.js:34` says radius `size[0]`; the kernel's S1 holon writes three sizes (`SPEC_S1.md:116`) | the largest of `\|s0\|, \|s1\|, \|s2\|` (`m = \|s0\|; if \|s1\| > m then m = \|s1\|; if \|s2\| > m then m = \|s2\|`). A safety margin: if the shader reads `size[0]` only, the bound and `G` are larger than the drawn mark | 0 |
| 8 Rod | a capped cylinder from `pos` to `aux`, radius `size[0]` (`draw.js:35`) | `\|s0\|` | see below |
| 10 Glyph | shape 0: the disc above; shapes 1..15: a camera-facing square of half size `size[0]` (`draw.js:22-23`) | `variant & 0x0F != 0 ? \|s0\| * SQRT2 : \|s0\|`, `SQRT2 = 0x1.6a09e667f3bcdp+0` | 0 |

  `reach` for kinds 2, 3, 8 only: `d_i = f64(aux_i) - f64(pos_i)`; `l = sqrt((d0 d0 + d1 d1) + d2 d2)`. Kind 3 (Arc) then
  forms `alt = 0.5 l + sqrt(s1 s1 + s2 s2)` and sets `l = alt` if `alt > l` (the control point is the chord's midpoint
  raised `size[1]` along z and moved `size[2]` across the chord, `draw.js:16-20`; `lib.rs:197-209`). `B = own + l` for
  kinds 2, 3, 8; `B = own` otherwise. Kinds 11, 12, 13 never reach A1: the copy path skips a kind outside 1..10 (R9).
  Against `Instance::bound` (`lib.rs:191-215`, f32, `max(own, reach)`) the differences are: box and prism take the
  base-centred farthest corner (`Instance::bound`'s centred half diagonal is too small for a tall box: size `(1, 1, 10)`
  gives 5.05 where the far corner is 10.02 from `pos`); a sphere takes all three semi-axes; tubes add reach to `own`
  (the far end's round cap lies beyond the sphere about `pos` of radius `l`). `B` is f64 from exact widenings.
- M4 cull test (run when `cull = 1`, and also when `cull = 0` to classify outside marks, section 5), tried in order
  `k = 0..5` with the constants `U = 2^-48` and `V32 = 2^-20`:
  `wmax = c3 + (B gw)`; `wmc = wmax > 0.0 ? wmax : 0.0`; `t = B N_k`, and for `k = 1..4` (left, right, bottom, top) then
  `t = t + (mpx wmc)`; `v = s_k + t`; `g = (U ((u3 + u_ax) + t)) + (V32 (u3 + u_ax))`; the plane culls if `v + g < 0.0`.
  The first plane that culls decides the class: `k = 0` BEHIND (wholly behind the near side), `k = 1..5` OFF (wholly
  outside the viewport enlarged by the margin, or beyond far). A mark whose centre is behind the eye but whose sphere
  reaches the view has `v >= 0` on the near plane and is not culled.
  *The margin term.* A drawn point may lie `margin_px` pixels outside the clip volume's side: `|x_ndc|` up to
  `1 + 2 margin_px / mn` (taking the smaller window side bounds both axes from above). A point at clip `w'` is then in
  view when `s_k(pt) + mpx w' >= 0`. Over the sphere `w' <= wmax` and `s_k + mpx w'` falls by at most `B (N_k + mpx gw)`
  from its centre value, so the sphere is wholly outside iff `s_k + mpx c3 + B N_k + mpx B gw < 0`, which is
  `s_k + t < 0` with `t` as written (`mpx wmc` is `mpx (c3 + B gw)` with a clamp at 0). Near and far get no margin.
  *The guard `g`.* `U` covers the f64 rounding: `c_r` has three products and three additions (6 roundings) on terms of
  total magnitude `u_r`, the position sum adds one, the sum `s_k` one more, so `(u3 + u_ax)` carries at most
  `8 x 2^-53 = 2^-50` relative error; `B`, `N_k` and `t` have about `13 x 2^-53 = 2^-49.3` relative error on `t`; `U` is
  `2^-48`, at least 2.5 times each. `V32 = 2^-20` covers the GPU: it computes clip positions in f32 (`Camera::relative`,
  `lib.rs:463-474`): the matrix entries, the tile offset, 4 products, 3 sums and the position are each rounded at
  `2^-24` relative, 10 operations in all, on terms no larger than `u_r`, so `10 x 2^-24 = 2^-20.7 (u3 + u_ax)` is the
  worst clip error of `s_k`, and `V32` is 1.6 times that. A cull therefore means the sphere is outside by more than the
  f64 rounding, the f32 rounding and the margin.
- M5 reach in pixels (every kept mark): `reach_px = ((B scale) wf) / w_use` (`w_use` from M6).
- M6 nearest depth. `wlo = c3 - B gw`; `w_use = wlo > wnear ? wlo : wnear`. This is the smallest clip `w` any point of
  the mark's bounding sphere can have inside the view: `w` is linear in position, so over a sphere of radius `B` it
  falls at most `B gw` below `c3`; points nearer than `wnear` are clipped away.
- M7 girth in pixels, the formula of `Camera::pixels` (`lib.rs:477-486`, `2.0 * r * self.scale * wf / wp`) at depth
  `w_use`, with `rho` the girth radius of the kind: Sphere `m` of M3; Rod, Disc and Glyph shape 0 `|s0|`; Line and Arc
  `|s0| * 0.5`: `G = ((((2.0 rho) scale) wf) / w_use`.
  `Camera::pixels` uses `wp = c3` and returns 0.0 where `c3 <= 0`; A1 uses `w_use > 0` always.
- M8 level and error. Kinds 1, 5, 6, 9 and Glyph shapes 1..15 have no mesh levels: level 0, error 0.0. Kinds 2, 3, 4, 7,
  8 and Glyph shape 0 follow section 3.

## 3. Mesh levels, the closed form and the table

A mesh of `n` sides is a convex polyhedron inside the true surface. Its silhouette from a view direction `u` is the
polyhedron's support function `h_mesh(u)`; the true surface has `h = r`. The shortfall is `r - h_mesh(u)` at the
worst direction, in units of `r`: `s`. In pixels it is `(G / 2) s` with `G` the diameter in pixels (`r_px = G / 2`).
`shortfall_px <= eps  <=>  G <= T eps,  T = 2 / s`.

**Four classes, four closed forms.** (REVIEW_1 blocker 1 and note 13.) Verified for the sphere and the capsule
against the real vertex layouts of `draw.js:1520` and `1574`: the convex hull of each vertex set, and 20 x 10^5 random
directions, both in the scratch check that produced these numbers.

| class | mesh | worst view | `s` (closed form) | measured, shipped or level mesh |
|---|---|---|---|---|
| 0 tube (kinds 8, 2, 3 flush) and 2 disc (kinds 4, 10 shape 0) | regular `n`-gon cross-section or fan | face-on to an edge: `h = r cos(pi/n)` | `2 sin^2(pi/(2 n))` | exact |
| 1 sphere (kind 7) | latitude-longitude mesh, `n` segments, `n/2` stacks (`n = 10`: 6 stacks, the shipped coarse mesh `draw.js:1980`) | the axis through a facet centre: half steps `pi/n` in longitude and in latitude | `2 sin^2(sqrt(2) pi / (2 n))` | hull and random directions: 0.07840 / 0.07825 (n = 10), 0.012458 / 0.012444 (28), 0.002405 / 0.002400 (64), 0.000602 / 0.000601 (128); the closed form is at or above every measured value |
| 3 capsule (kinds 2, 3 with round ends, variant bit 1, `draw.js:241-243`) | the tube with a hemisphere cap of `rings` rings (`draw.js:1574`, `1983`: 3 rings at 8 sides) | a cap facet centre: half steps `pi/n` and `pi/(4 rings)` | `2 sin^2(x / 2)`, `x = sqrt((pi/n)^2 + (pi/(4 rings))^2)` | hull: 0.10319 (8 sides, 3 rings), 0.02418 (20, 5), 0.00427 (48, 12), 0.00107 (96, 24); the closed form 0.10932, 0.024573, 0.0042806, 0.0010707 is at or above each |

`n = 10` is loose by 1.24 (the formula assumes `n/2 = 5` stacks, the shipped mesh has 6), which is safe. The level 0
and 1 sphere and capsule shortfalls are twice the equator-only value the draft used; the draft understated them.

`T` and `s` are computed by the referee with a double-double Taylor series of `sin`, not libm (so the generated bits do
not depend on a platform's `sin`; AG0 cross-checks libm), rounded once to f64 and written into the generated fragment
`ba_table_acu.wat`. The kernel contains no `cos` and no `sin`. It multiplies `T` by `eps` once (`lim = T eps`) and compares.

**Levels and segment counts** (level 0 is the cheapest mesh, level 3 the finest):

| level | tube sides (rod, line, arc) | capsule cap rings | sphere segments | disc sides | arc body segments |
|---|---|---|---|---|---|
| 0 | 8 | 3 | 10 | 24 | 16 |
| 1 | 20 | 5 | 28 | 48 | 32 |
| 2 | 48 | 12 | 64 | 96 | 64 |
| 3 | 96 | 24 | 128 | 192 | 128 |

Sphere stacks are `n/2` (level 0: 6). Level 0 is the mesh the backend draws today for coarse spheres and rods, lines,
arcs and discs (`draw.js:1980`, `1982`, `1983`, `1985`, `1998`); level 1 is today's fine sphere and rod. Levels 2 and 3
are new meshes the host must build.

**Threshold table at eps = 1.0** (the referee's generated values are authoritative; these are the same numbers to five
figures). `T` is the largest girth diameter `G` in pixels at which the level still meets eps; `s` is the shortfall
fraction.

| class | level 0 `T`, `s` | level 1 | level 2 | level 3 |
|---|---|---|---|---|
| 0 tube (n = 8, 20, 48, 96) | 26.274, 0.076120 | 162.45, 0.012312 | 934.11, 0.0021411 | 3735.4, 0.00053541 |
| 1 sphere (n = 10, 28, 64, 128) | 20.601, 0.097083 | 159.21, 0.012562 | 830.36, 0.0024086 | 3320.4, 0.00060233 |
| 2 disc (n = 24, 48, 96, 192) | 233.78, 0.0085551 | 934.11, 0.0021411 | 3735.4, 0.00053541 | 14940.7, 0.00013386 |
| 3 capsule (n = 8, 20, 48, 96; rings 3, 5, 12, 24) | 18.294, 0.10932 | 81.391, 0.024573 | 467.22, 0.0042806 | 1867.9, 0.0010707 |

Arc body: a quadratic curve cut into `n_b` equal parameter steps leaves a gap of `h / (2 n_b^2)` world units between
each chord and the curve, where `h = hypot(size[1], size[2])` is the control point's lift (the curve's `B''` has length
`4 h`, so the chord gap is `|B''| / (8 n_b^2)`). In pixels it is `h Q / (2 n_b^2)` with `Q = (scale wf) / w_use`
pixels per world unit at the nearest depth: `S / CB_L` with `S = h Q` and `CB_L = 2 n_b^2` = 512, 2048, 8192, 32768
for levels 0..3, exact integers in f64.

**Class of a mark.** Kind 8: 0. Kind 4: 2. Kind 10 shape 0: 2. Kind 7: 1. Kinds 2 and 3: 3 if `variant & 2 != 0`
(round ends), else 0.

**Level selection** (kinds 2, 3, 4, 7, 8, and Glyph shape 0; `cls` as above):

- L1 not an Arc: `level = 3`; for `L = 0, 1, 2` in order: if `G <= T[cls][L] eps` then `level = L` and stop. This is
  `lim = T eps` formed as one f64 product, compared with `<=`.
- L2 Arc (error is the SUM of the two gaps, REVIEW_1 blocker 7: the centre line moves sideways by the chord gap and the
  tube silhouette is short by the cross-section gap about that line): `h = sqrt(s1 s1 + s2 s2)`, `Q = (scale wf) / w_use`,
  `S = h Q`. For `L = 0, 1, 2, 3` in order: `e_L = ((G * 0.5) s[cls][L]) + (S / CB[L])`; the level is the first `L` with
  `e_L <= eps`, or 3 if none. This is a table comparison: products, one division and one sum; no transcendental. It is
  monotone: `e_L` falls with `L` and rises with `G` and `S`, so the first satisfying `L` is non-decreasing in both.
- L3 If `c3 <= 0` (the centre is behind the eye plane) and the mark was not culled: `level = 3`. Its error is still
  computed from `G` and `S` at `w_use = wnear`, so the certificate prices it.
- L4 error of the chosen level: not an Arc: `err = (G * 0.5) s[cls][level]`; Arc: `err = e_level` of L2. So
  the arc's error includes its chosen level's cross-section shortfall and its chord gap, summed.

**Above the finest level.** A mark is OVER if its finest-level error exceeds eps: not an Arc, `G > T[cls][3] eps`
(3735.4, 3320.4, 14940.7 or 1867.9 pixels at eps 1 for classes 0, 1, 2, 3); an Arc, `e_3 > eps`. An over mark stays
at level 3 and its `err` is above eps. That excess is counted (`over_eps`), maxed into `err_max`, and reported as `excess`
(section 6). Nothing is hidden.

**Worked check against the audit** (sphere, fine mesh today, n = 28). The audit's 0.41, 1.7, 5.8 and 8.6 px errors used
the equator-only `s_28 = 0.0062878`, so they correspond to radii 65.2, 270, 922 and 1368 px and `G` = 130, 541, 1845,
2736 px. The true hull shortfall of today's mesh is `s = 0.012458`, so today's real errors are 0.81, 3.4, 11.5 and 17.0
px (the certificate said 0). A1 picks, by `T` = 20.6, 159.2, 830.4, 3320.4: level 1, 2, 3, 3, and certifies
`r s` = 0.82, 0.65, 0.56, 0.82 px: every one at or below eps, and none is reported as 0.

**Monotone.** `T[cls][0] < T[cls][1] < T[cls][2] < T[cls][3]` in every class, so the level is a non-decreasing function of
`G`, and `G` is a non-increasing function of `w_use`.

## 4. Where the level is written

The level is written in the ROW of the output table, byte 21, and not in the record. Output records are byte-identical
copies of the input records (flags included). Reasons:

- Flags bit 2 is taken: S3 writes flags 7 (`95_nucleus3.wat:95`) and S4 ORs `dcl << 2` into bit 2 (`97_atom4.wat:1173,
  1208, 1226`). Bits 3..7 are free in the bytes today, but a level in the record would change a byte every digest hashes
  and would need two bits taken from the tier-defined space for every future tier.
- The backend picks a mesh per batch, not per instance (`draw.js:2168-2180`, `b.coarse`). A level must therefore be a
  property of a batch, that is of a row. A record-level bit would need a host scan to split the batches.
- Row byte 21 is a pad byte of R3 (`DRAW_ABI.md:29-44`: bytes 21..23 zero). `DRAWTAB` is never written by A1 and keeps
  its zero pad. The output table `ACUTAB` is a new table with its own layout.

**What the 550 -> 603 change touches, exactly** (REVIEW_1 blocker 5). The memory line is hard-coded, as 497 was
(`DRAW_ABI.md:198-217`). Every one of these lines is edited by the A1 landing commit:
`src/00_memory.wat:6` (the line itself); `gate.mjs:186`, `gate2.mjs:233`, `gate3.mjs:255`, `gate3n.mjs:219`,
`gate3p.mjs:273`, `gate4.mjs:370` (each `pagesBefore !== 550 || pagesAfter !== 550` and its message);
`gate1r.mjs:56` (the memory import shim `{initial: 550, maximum: 550}`) and `:273`; `gatel1.mjs:196` and `:197`;
`gatedraw.mjs:26` (`PAGES = 550`); the string anchors `(memory (export "memory") 550 550)` in `plants1r.mjs:36-37` and
`plants4.mjs:54` (both the search and the replacement), and `plantsdraw.mjs:32` (P14's memory anchor).
`plants.sh:53` anchors on `(memory ` and needs no edit. Also regenerated: `kernel.wasm` and the `kernel.wasm` line of
`pins1r.sha256`, `pins2.sha256`, `pins3.sha256`, `pins3p.sha256`, `pins4.sha256`, `pinsl1.sha256`, `pinsdraw.sha256`.
Twelve gate and plant files (fourteen edit sites, fifteen with the fragment's line), one fragment. Not edited: `b8_draw.wat`. Its `draw_test_two_tiles` refuses a source
reaching past `0x2260000` (`b8_draw.wat:331-341`); the comment calls that "past memory". After A1 the number is the end
of the ABI's pages, not of memory: the code and its behaviour are unchanged (a source in A1's region is still refused,
which is also what A1 needs), and only the comment's reading changes; a comment-only edit is owed and does not move any
bit.

**Consequence for the frozen contract, exactly.** No frozen byte changes meaning. R1 records, R2 buffer, R3 rows, R4
order, R5 digest, R7 ids, R8..R11 are untouched, and `draw_digest()` and `draw_rows()` still describe the pre-A1 frame. The
changes to existing files are the list above and nothing else. Every value in every `pins*.json` stays byte-identical
(the same kind of edit as 497 -> 550).

**Output row, 24 bytes** (`ACUTAB + 24 i`): `tile` u64 @0, `first` u32 @8 (a RECORD index into `ACUBUF`), `count` u32
@12 (always > 0), `layer` 0 @16, `screen` 0 @17, `kind` @18, `pinned` @19, `coarse` @20 (the input row's byte),
`level` @21, pad zero @22..23. Order: input rows in table order; within one input row, levels ascending; a level with
no record writes no row. `first(i+1) = first(i) + count(i)`. Within a row the records keep source order. At most
`4 * 60 = 240 <= 256` rows.

## 5. What is culled, and what is never culled

A mark is OUTSIDE if M4 finds a culling plane for it. An outside mark is culled only if `cull = 1` and `tag == 0`.

- A tagged outside mark is emitted: a tagged mark is drawn at worst coarse, never removed (`alloc.rs:36-40`: "this
  selects ALLOCATION and not what exists").
- With `cull = 0` every outside mark is emitted. The host writes `cull = 0` in a frame that has a shadow pass: with
  `opts.shadow` every world batch of a lit kind or a tube line or arc is drawn from the light into the shadow map
  (`draw.js:56-60`), so a tower or tree outside the view still casts a shadow into it, and culling it would change the
  picture. In that frame the kernel computes levels and the certificate only.
- An emitted outside mark is written at level 0, enters no maximum of the certificate (its girth is not in the view,
  and a depth clamp at `wnear` would price it as if it were), and is counted in `outside_kept`.
- A mark whose centre is behind the eye with a sphere that reaches the view is not outside; it is emitted at level 3 (L3)
  and counted in `behind_kept`.
- The shadow's own outline error (a caster drawn at level 0 from the light) is not priced. A later tier may write a
  shadow-only row for culled casters, with its own levels; it is named in section 11 and not built here.

The cap and the kind skip of R8 and R9 act before A1 and are not changed: marks the cap dropped are already absent from the
input.

## 6. The certificate (`ACUCERT = 0x25A0200`, 0x50 bytes, rewritten by every `acuity_apply`)

| offset | type | field |
|---|---|---|
| `+0x00` | f64 | `err_max`: the largest `err` (L4) over emitted non-outside marks, the chosen level's own shortfall (an arc's chord gap too) included; 0.0 if none |
| `+0x08` | f64 | `excess`: `err_max > eps ? err_max - eps : 0.0` |
| `+0x10` | f64 | `reach_px_max`: the largest `reach_px` (M5) over emitted non-outside marks |
| `+0x18` | u32 | `status`: 0 ok; 1 `enable != 1`; 2 bad camera field, zero plane normal, bad `margin_px` or `cull`; 3 bad `ntile`; 4 bad row count |
| `+0x1C` | u32 | `input`: `DRAW_COUNT` at the call |
| `+0x20` | u32 | `emitted` |
| `+0x24` | u32 | `culled_off` |
| `+0x28` | u32 | `culled_behind` |
| `+0x2C` | u32 | `outside_kept`: outside marks that were emitted (tagged, or all when `cull = 0`) |
| `+0x30` | u32 | `behind_kept` (emitted marks with `c3 <= 0` that are not outside) |
| `+0x34` | u32 | `over_eps` (emitted non-outside marks with `err > eps`) |
| `+0x38` | u32 x 4 | `level[0..3]`: emitted marks by level; unlevelled kinds, outside marks and non-finite records count as level 0 |
| `+0x48` | u32 | `rows_out` |
| `+0x4C` | u32 | `nonfinite`: records with a non-finite field (M0) |

Identities: `input = emitted + culled_off + culled_behind`; `level[0] + level[1] + level[2] + level[3] = emitted`.
The accumulators update in pass 3 only (section 7), as `draw_dropped` does in R8. `err_max`, `excess` and `reach_px_max`
are maxima by the comparison `a > b ? a : b`; a non-finite record never reaches a maximum (M0), so no NaN enters one.

## 7. Exports and the pass

All in the new fragment `src/b9_acuity.wat`; the generated table is `src/ba_table_acu.wat` (a data segment at
`0x25A0400`, with the digest of the file pinned like `61_table3.wat`). Both sort after `b8_draw` in `build.sh`'s glob
(`DRAW_ABI.md:216-218`); forward references across fragments are legal. No import, no `memory.grow`, no bulk memory;
the DG4 decoder (`DRAW_ABI.md` section 6a) runs over the new module unchanged.

- `acuity_apply() -> i32`. Call after the tier's `<p>_draw_build()`. Returns `emitted` (>= 0), or -1 on refusal. On
  refusal it sets `status`, zeroes `emitted`, `rows_out` and every counter of the certificate, changes no other byte, and
  leaves `DRAWBUF` and `DRAWTAB` as they were.
- `acu_cam -> i32` (`0x25A0000`), `acu_cert -> i32`, `acu_ptr -> i32` (`0x2260000`), `acu_tab -> i32`,
  `acu_count -> i32` (`emitted`), `acu_rows -> i32` (`rows_out`), `acuity_digest -> i64`.
- `acuity_test_build(src0 i32, n0 i32, id0 i64, src1 i32, n1 i32, id1 i64, src2 i32, n2 i32, id2 i64, src3 i32, n3 i32,
  id3 i64) -> i32`: the A1 test surface (an A1 export, not an addition to `b8_draw.wat`'s two). It runs
  `$draw_begin($draw_tagged` summed over the sources`)`, `$draw_tile(src, n, id, 0)` for each source with `n > 0`,
  `$draw_end`, then `acuity_apply`. It returns -1, with the draw count and rows zeroed, under the rules of
  `draw_test_two_tiles` (`DRAW_ABI.md:147-156`) with A1's region: for either source with `n > 0`, `src + 52 n > 0x25B0000`
  (past memory), or (`src < 0x25A2800` and `src + 52 n > 0x1F10000`): the half-open range `[src, src + 52 n)` meets
  `[DRAWBUF, ACUTAB + 0x1800)` = `[0x1F10000, 0x25A2800)`, which holds `DRAWBUF`, `DRAWTAB`, `ACUBUF`, the camera
  block, the certificate, the tables and `ACUTAB` (REVIEW_1 blocker 6; the draft stopped at `0x25A1800`). 64-bit
  arithmetic, `src` unsigned, `n` signed, as there.

**The pass** (per input row, in `DRAWTAB` order; the row's tile, kind, pinned and coarse are copied to the output):

1. Pass 1: for each record, run M0..M8; count the emitted records, by level, into four i32 locals. No certificate
   update, no write.
2. Pass 2: for `L = 0..3`, if the count is > 0, append an output row with `first = out_count + prefix`.
3. Pass 3: run M0..M8 again (a pure function of the record and the frame constants); copy each emitted record's 52 bytes
   (six i64 and one i32 load and store) to `ACUBUF + (first_L + fill_L) 52`; update the certificate.

**Why a post-pass and not inside `$draw_tile`.** (a) `$draw_tile` and its scratch are frozen and carry nine gates;
a camera argument inside it would change the code under every pin. (b) D1 and W1 are direct writers that never call
`$draw_tile` (`DRAW_ABI.md:175-196`); one post-pass covers all nine tiles with one copy of the rule. (c) The cap
(`R8`) is applied to a build before A1 sees it; integrating would not remove that order. (d) The cost is 53 pages and
one more copy of each kept record. A1 does not move the cap before the cull: marks the cap keeps may then be culled.
That is the stated consequence, not a hidden one.

**Host contract.** Per frame: the tier's native frame export; `<p>_draw_build()`; write the camera block (`cull` = 0 if
the frame has a shadow pass, `draw.js:56-60`; `margin_px >= H + 1.5`, section 1; one `vp` for the frame), `enable` last;
`acuity_apply()`; read `acu_count`, `acu_rows`, `acu_tab`; one `Uint8Array` over `[acu_ptr, acu_ptr + 0x340000)`; per
output row a batch `{ kind, handle, first, count, offset, params, coarse, level }`. The backend (new, host side)
chooses the mesh by `(kind, level)` for kinds 2, 3, 4, 7, 8 and Glyph shape 0, and by the row's `variant` bit 1 the
round-capped mesh of a line or arc (the row carries no variant, so the host splits a line or arc batch on variant bit 1
as it already does for `ribbon`); for every other kind `level` is 0. A host that never calls `acuity_apply` draws
`DRAWBUF` and `DRAWTAB` as today.

## 8. The referee

New `engine/crates/holon-kernel-ref/src/acuity.rs` (`pub mod acuity;` in `lib.rs`), over `draw::Row` (`draw.rs:88`) and
`draw::Draw` (`draw.rs:143`). Signatures that must match the fragment byte for byte:

    pub struct AcuCam { pub enable: i32, pub cull: i32, pub m: [f64; 16], pub width: f64, pub height: f64,
                        pub scale: f64, pub focus: [f64; 3], pub eps_px: f64, pub wnear: f64, pub margin_px: f64,
                        pub tiles: Vec<(u64, [f64; 3])> }
    impl AcuCam { pub fn block(&self) -> [u8; 0x180];
                  pub fn from_camera(c: &holon_draw::Camera, wnear: f64, eps_px: f64, margin_px: f64, cull: i32,
                                     tiles: &[(u64, [f64; 3])]) -> AcuCam }
    pub struct AcuRow { pub tile: u64, pub first: u32, pub count: u32, pub kind: u8, pub pinned: u8,
                        pub coarse: u8, pub level: u8 }          // layer, screen 0
    impl AcuRow { pub fn to_bytes(&self) -> [u8; 24] }
    pub struct AcuFrame { pub rows: Vec<AcuRow>, pub bytes: Vec<u8>, pub cert: [u8; 0x50] }
    pub enum Verdict { Behind, Off, Keep { level: u8, err: f64, reach_px: f64, centre_behind: bool, outside: bool, nonfinite: bool } }
    pub fn frame_consts(cam: &AcuCam) -> Result<FrameConsts, u32>;                      // F1..F5; Err(status)
    pub fn mark_verdict(cam: &AcuCam, fc: &FrameConsts, kind: u8, origin: [f64; 3], rec: &[u8; 52]) -> Verdict;  // M0..M8
    pub fn acuity_apply(cam: &AcuCam, rows: &[Row], buf: &[u8]) -> Result<AcuFrame, u32>;
    pub fn acuity_digest(f: &AcuFrame) -> u64;
    pub struct AcuTables { pub t: [[f64; 4]; 4], pub s: [[f64; 4]; 4], pub cb: [f64; 4] }
    pub fn tables() -> AcuTables;                         // double-double series; s per class; t = 2 / s
    pub fn table_fragment(t: &AcuTables) -> String;       // the text of ba_table_acu.wat
    pub fn outside_proof(cam: &AcuCam, kind: u8, origin: [f64; 3], rec: &[u8; 52], plane: usize) -> bool;  // AG5
    pub fn bound_points(kind: u8, rec: &[u8; 52]) -> Vec<[f64; 3]>;   // AG5: pos, aux, arc control point, box corners
    pub fn hull_shortfall(class: u8, n: u32, rings: u32) -> f64;       // AG0: facet normals and random directions

A new example `examples/pinacu.rs` writes `ba_table_acu.wat` and `pinsacu.json`.

**The digest that is compared.** `acuity_digest()` starts at `h = 0xcbf29ce484222325` and for each output row in order
folds, FNV-1a 64 per byte (`h = (h ^ byte) * 0x00000100000001b3` mod 2^64): `tile` 8 bytes LE, `kind` 1 byte, `level`
1 byte, `count` 4 bytes LE, then the `count * 52` bytes at `ACUBUF + first * 52`. It is R5 with the level byte added
after `kind`. Zero rows give the basis. Gates compare, per call: the `acuity_digest`, the `ACUTAB` bytes, the
`ACUBUF[0, emitted * 52)` bytes and the 0x50 certificate bytes, each against the referee's.

## 9. Gates (`gateacu.mjs`; `pinacu.rs` writes `pinsacu.json`)

Scripts. (i) Every existing draw script of `DRAW_ABI.md` section 6 (S1 fine and coarse, S1P, S2 fine and coarse, S0,
S1R, S3, S4), each followed by `acuity_apply` under three cameras the referee derives from the script's bounding box
(centre `c`, radius `R`): `Camera::orbit(c, 0.4, 0.3, 3 R, 0.8, 1280, 800)` (all in view), `dist = 0.3 R` (a close view,
so the cull and the near plane fire), and `dist = 12 R` (far); `wnear = dist * 0.02`, `margin_px = 1.5`, `cull = 1`.
(ii) The story scenes: the referee dumps each scene's tile records (`Scene::frame` instance bytes with each tile's origin)
and the gate pokes them into `MARKS3` (up to 65536 records) and calls `acuity_test_build`; for each scene the zoom is
home, half a decade in and one decade in (`ladder::rung_camera`, `ladder.rs:168`), at windows 1280x800, 2560x1600 and
1170x2532. `margin_px` is the scene's `H + 1.5` (AG11); `cull = 1`. The scene list and every camera are pinned in
`pinsacu.json`. (iii) Synthetic vectors: one mark per level boundary (`G = T eps` and the f64 neighbours on both sides,
every class, the arc's `e_L = eps` boundary), a long rod whose near end is close to the eye and whose centre is far, a
mark with centre behind the eye and a bound that reaches in front, a tall box (size `(1, 1, 10)`) whose base is below the
bottom edge and whose top is in view, a mark touching each plane at a clearance between `0` and `2 x 2^-20 (u3 + u_ax)`
on both sides of the guard, a tagged mark outside, a width-0 line just outside an edge with `margin_px` 4, a record with a
NaN, an arc of high lift, a round-ended line.

Scripts (i) and (iii) run at `eps_px` 0.5, 1.0 and 2.0 (REVIEW_1 blocker 10). Script (ii) runs at 1.0. Script (i) also
runs at `cull = 0`.

| gate | passes iff |
|---|---|
| AG0 tables | the generated fragment equals `acuity::table_fragment(tables())` byte for byte; each `s` and `T` is within relative `2^-49` of libm's `2 sin^2` (the series is the pin; libm only cross-checks. Bar derived: a libm `sin` is within 1 ulp, the square and the `2.0 *` add two roundings; 4 ulp is at most `4 x 2^-52 = 2^-50`, below the bar); for every class and level, `hull_shortfall(class, n, rings)` (the largest `h_true - h_mesh` over the normals of every triangle of both diagonal triangulations of the real mesh and 2 x 10^6 random directions) is `<= s` |
| AG1 bytes | `ACUBUF[0, emitted * 52)` equals the referee's bytes, and `ACUTAB` equals the referee's rows, for every call of scripts (i), (ii), (iii) at each of their eps values |
| AG2 digest and certificate | `acuity_digest()` equals the referee's, and the 0x50 certificate bytes equal the referee's |
| AG3 rows | every row's fields equal the referee's; `first` prefix sums; no count-0 row; `level` in 0..3; pad 22..23 zero; levels ascend inside one input row; `rows_out <= 4 * DRAW_ROWS` |
| AG4 certificate bar | per mark, from the referee's independent evaluation: a mark is WITHIN if (not an Arc) `G <= T[cls][3] eps`, or (Arc) `e_3 <= eps`; `G` and `e_3` are taken at the mark's `w_use` (for `c3 <= 0` marks that is `wnear`). A frame with every emitted non-outside levelled mark WITHIN has `err_max <= eps` and `excess = 0.0`. A frame with any mark not WITHIN has `excess = err_max - eps` exactly, `over_eps` equal to the referee's count of marks with `err > eps`, and each of those marks is at level 3 and not WITHIN. The bar is the finest mesh's own limit, not a tolerance. The gate also reports the frames whose `err_max` is above 0, so a frame that has levelled marks never certifies 0 |
| AG5 culled are outside | for every culled mark of every call, `outside_proof` is true: in double-double (two-sum and two-product with `mul_add`) `V = s_k + B N_k (+ mpx (c3 + B gw) for k = 1..4)` is at most `-2^-21 (u3 + u_ax)`. Bar derived: the kernel culls only if `V + g < 0` with `g >= 2^-20 (u3 + u_ax)`, and its rounding is under `2^-50 (u3 + u_ax)`, so `V <= -2^-20 (u3 + u_ax) + 2^-50 (...)`, which is below `-2^-21 (...)`. The same gate checks `bound_points`: every point `p` (pos, aux, the arc's control point, the 8 base-centred box corners) satisfies `|p - pos| + (the tube radius for kinds 2, 3, 8; 0 otherwise) <= B (1 + 2^-30)`. A kept mark that the double-double test shows outside by more than `2^-21 (u3 + u_ax)` is counted and reported (not a failure: a kept mark costs only work) |
| AG6 level monotone and eps | on the synthetic ladder of `G` values per class and eps in {0.5, 1.0, 2.0} (every `T eps` and its f64 neighbours, and 4096 log-spaced values in `[1, 2 x 10^4]`): the kernel's level is non-decreasing in `G`, equals the referee's, and flips exactly at `T[cls][L] eps` (`<=` keeps the lower level); for arcs the same ladder over `(G, S)` pairs against `e_L` |
| AG7 window independence | with the real `rung_camera` cameras at each (scene, zoom): (a) on the pair 1280x800 and 2560x1600, with `scale` set to the same f64 in both blocks (the cameras' own scales agree to relative `2^-50`; the gate reports the difference), every mark emitted in both has the same level and the same `err` bits; (b) over all three windows, two blocks that differ only in `width` and `height` with the same `mn` give byte-equal outputs, and blocks with a different `mn` change only the culled set (no emitted mark's level or `err` bit moves); (c) on the pair 1280x800 and 2560x1600 only (both sides grow, so the smaller frustum lies inside the larger), the emitted set of the smaller window is contained in the larger's except marks whose clearance `min_k (s_k / N_k + B)` is within `2^-20 (u3 + u_ax) / N_k` of 0 in either window (listed; every exception must lie in that band); (d) on the same pair `err_max` of the larger is at least the smaller's. The portrait window 1170x2532 has a narrower x field than 1280x800 and a taller y field, so neither contains the other: it is in (b) only. What does NOT hold: the emitted count, the culled counts, `reach_px_max` and `err_max` are properties of the window's visible set and differ between windows (REVIEW_1 blocker 9) |
| AG8 regime | no import; the DG4 decoder accepts the module and finds no `0x40`; `memory.buffer.byteLength` is 603 pages before and after 1000 apply calls; every earlier gate script is green and every `pins*.json` value byte-identical (DG5), with only the `kernel.wasm` hash lines of the `pins*.sha256` changed; the fourteen gate and plant edit sites of section 4 read 603 |
| AG9 refusal | each of: `enable = 0`, `ntile = 5`, a NaN in `m`, `scale = 0`, `eps_px = -1`, `wnear = 0`, `wf <= 0`, a zero plane normal, `margin_px = -1`, `cull = 2`: `acuity_apply` returns -1, the certificate `status` equals the table's code, `emitted = 0`, and `DRAWBUF`, `DRAWTAB` bytes are unchanged; the next valid call is correct |
| AG10 nothing lost | `input = emitted + culled_off + culled_behind`; sum of `level[*] = emitted`; every emitted record is byte-identical to an input record; within each (input row, level) the emitted records are an in-order subsequence of the input row; every tagged input record is emitted (`tag` multiset equal) |
| AG11 margin sufficient | for each scene of script (ii) the referee computes `H + 1.5` from the tile params (FLOOR, FLOOR_CASING) and the ribbon records' `size[0] / 2`, and the pinned `margin_px` is at least it; for the synthetic width-0 line just outside an edge, the kernel keeps it at `margin_px = 4` and culls it at `margin_px = 0` |
| AG12 no-cull frame | with `cull = 0`: `culled_off = culled_behind = 0`, `emitted = input`, `outside_kept` equals the referee's count of outside marks, those marks are at level 0 and absent from `err_max`, and the record bytes of each (input row) equal the input row's in order |

## 10. Plants (each edit compiles; each turns the named gates red)

| plant | edit | red |
|---|---|---|
| AP1 | `c3` negated in M2 (wrong `w` sign) | AG1, AG2, AG5 |
| AP2 | a mark with `c3 <= 0` is culled outright (the old rule's zero) | AG5 (the synthetic behind-the-eye mark is not outside), AG1 |
| AP3 | the level compares `T[cls][L+1]` where `T[cls][L]` belongs (one level late) | AG6, AG1, AG4 |
| AP4 | `err` omits the chosen level's shortfall (`err = 0.0` for levelled marks) | AG2 (certificate bytes), AG4 |
| AP5 | the cull ignores `B` (`t = 0`, centre only) | AG5 |
| AP6 | `G` computed in f32 (`f32.demote` after each product) | AG6 (the boundary vectors), AG1, AG2 |
| AP7 | the level also ORed into the record's flags as `level << 2` (the colliding bit) | AG1, AG10 (bytes differ; S3 and S4 scripts show the collision) |
| AP8 | `t = (B N_k) * 0.5` (a mark outside by less than its bound is culled) | AG5 |
| AP9 | `w_use = c3` (centre depth, the `Camera::pixels` convention) | AG1 on the long-rod vector, AG4 |
| AP10 | the `wnear` clamp removed (`w_use = wlo`) | AG1 on the straddling vector (division by a non-positive `w`), AG4 |
| AP11 | a tagged mark may be culled (the `tag == 0` test removed) | AG10 (tag multiset), AG1 |
| AP12 | pass 3 fills each level range from its end (unstable) | AG1, AG10 (order) |
| AP13 | the arc's chord term dropped from `e_L` | AG1 and AG2 on the high-lift arc vector, AG6 |
| AP14 | pass 1 also updates the certificate (counts twice) | AG2 |
| AP15 | behind and off swapped in the class of the first culling plane | AG2 (counts) |
| AP16 | `acuity_digest` omits the level byte | AG2 (digest only; AG1, AG3 stay green) |
| AP17 | the left plane's normal taken from the right plane's row (`m[12]-m[0]` for `k = 1`) | AG5, AG1 on the close-view scripts |
| AP18 | the output copy writes 48 bytes | AG1, AG2 |
| AP19 | `mpx` formed with `width` in place of `mn` | AG7(b) (the 1600x800 versus 800x800 pair has the same `mn`, different `width`) |
| AP20 | arc cross-section uses `|s0|` where `|s0| * 0.5` belongs | AG1, AG6 on the arc ladder |
| AP21 | `lim = T[cls][L]` without the `eps` factor (and `CB[L]` without it) | AG6 and AG1 at eps 0.5 and 2.0 (green at 1.0 alone) |
| AP22 | the margin term dropped (`mpx = 0`) | AG5 and AG11 (the width-0 line is culled at `margin_px` 4) |
| AP23 | `cull = 0` ignored (outside marks still culled) | AG12, AG1 |
| AP24 | arc error `max(chord, cross)` in place of the sum | AG1, AG2, AG4 on the arc vectors |
| AP25 | the box bound uses the centred half diagonal (`sqrt(s0 s0 + s1 s1 + s2 s2) * 0.5`) | AG5 (`bound_points` corner check) and AG1 on the tall-box vector |
| AP26 | `V32` dropped from `g` | AG5 on the touching vectors (a mark inside the f32 band is culled) |
| AP27 | a non-finite record is not counted and enters `err_max` | AG1, AG2 on the NaN vector |
| AP28 | round-ended lines use class 0 (tube) | AG1, AG2 on the round-ended vector |
| AP29 | the sphere class uses the equator-only `s = 2 sin^2(pi/(2 n))` | AG0 (`hull_shortfall` exceeds `s`), AG1 |
| AP30 | an outside mark with `cull = 0` or tagged is levelled and enters `err_max` | AG12, AG2 |

## 11. What A1 does not do

- No occlusion. A mark hidden behind a nearer mark is emitted.
- No shading error. A polygon sphere is lit with interpolated normals; A1 prices the silhouette gap only.
- Marks with exact meshes (Quad, Box, Prism, Patch, Triangle, Glyph shapes 1..15) get level 0 and error 0.0.
- No screen tiles: the kernel emits none (`DRAW_ABI.md:46-56`).
- A host that draws lines or arcs as a camera-facing ribbon (`draw.js:2168-2171`) has no cross-section polygon: the
  tube levels then overstate the error for those batches, and the arc body segments still hold.
- No shadow-only row. A caster culled from the view (`cull = 1`) leaves no shadow; the host writes `cull = 0` in a frame
  with shadows. A later tier may emit a separate, level-0 row of culled casters for the shadow pass; the shadow's outline
  error is not priced here.
- No chord error of a curve a scene builds from many straight rods. A rod is straight; the sagitta of the polyline is
  the scene's sampling choice, fixed by its tier before the record is written, and the kernel cannot tell which rods
  form a curve. Where a tier wants it priced, the tier writes the curve as one arc (kind 3), whose chord error A1 prices
  by `h / (2 n_b^2)`.
- No pixel snapping or antialiasing error beyond the 1.5 px of `margin_px`; no shadow-map error.
- Perspective foreshortening: the pixel model is the one of `Camera::pixels` (pixels per unit at the mark's depth).
  A mark far off axis is foreshortened and its true polygon gap is smaller; A1's `G` is an upper bound.
- One matrix per call: a batch with its own `vp` is outside A1.

## 12. Open choices (the sources gave no answer)

1. Level bits live in a new row byte (21 of an output table), not in the record flags (section 4). Alternative: flags bits 6..7; rejected because backends batch per row.
2. A separate output buffer `ACUBUF` of 52 pages and a post-pass, not integration into `$draw_tile`; memory 550 -> 603.
3. The camera block address `0x25A0000` and the other A1 addresses; the camera block carries a 4-entry tile origin table, because records are tile-local and the kernel has no other source for a tile's origin. Tiles not in the table have origin zero.
4. `wnear` is a host input in the block (the sources give the near plane only inside `Camera::orbit`).
5. The clip volume is `|z| <= w` on the near and far planes (the GL convention of `Camera::orbit`'s matrix). A backend with `0 <= z <= w` culls less, which is safe.
6. Tagged marks are never culled (section 5), from `alloc.rs:36-40`; the cost is a few tagged marks emitted off screen at level 0.
7. The bound `B` is f64 and per kind (section 2, M3); it is not bit-equal to `Instance::bound` (f32, `max`). Box and prism are base-centred; a sphere takes the largest of three semi-axes as a safety margin (`draw.js:34` says radius `size[0]`).
8. The depth used for a mark's girth is its nearest depth `w_use = max(c3 - B gw, wnear)`, not the centre depth of `Camera::pixels`. A centre-depth rule is plant AP9.
9. A mark with `c3 <= 0` that is kept gets level 3 (the lead's rule), while its error is priced at `wnear`; a tighter rule (level from `G` at `wnear`) would be cheaper and is not taken.
10. Girth radius per kind: sphere the largest semi-axis; rod, disc and glyph shape 0 `|s0|`; line and arc `0.5 |s0|`.
11. The disc and glyph shape 0 are assumed to be drawn as the same 24-gon fan (`draw.js:1798-1805`, `1998`, `2012-2013`) and are priced together (note 16). If the shader masks both to a circle, levels 1..3 change no pixel and the certificate overstates their error; the two kinds resolve together.
12. Segment counts: tube 8/20/48/96, cap rings 3/5/12/24, sphere 10/28/64/128, disc 24/48/96/192, arc body 16/32/64/128. Levels 0 and 1 are today's meshes where they exist; levels 2 and 3 need new meshes in `draw.js`.
13. Arc body segments are assumed uniform in the curve parameter (`h / (2 n_b^2)`); the vertex stage of `draw.js` was not read for this.
14. The error of an arc is the SUM of its cross-section gap and its chord gap (REVIEW_1 blocker 7).
15. `acuity_test_build` takes four sources, to run multi-tile story scenes; the ABI's two-export test surface is not changed.
16. The guard constants `U = 2^-48`, `V32 = 2^-20`, the margin increment 1.5 px and the independent-proof margin `2^-21` are derived in M4, section 1 and AG5, not measured.
17. The cap (R8) is applied before the cull; the alternative (the camera known at admission) changes the frozen `$draw_admit` and is not taken.
18. Story-scene dumps reach the kernel by poking records into `MARKS3`; scenes of more than four tiles are merged by the referee into four before the dump.
19. `margin_px` is a host input that the host must set to at least `H + 1.5`; the kernel cannot read the batch params. AG11 checks the scenes' values; a host that sets less breaks the cull's conservatism, and the kernel does not detect it.
20. The pixel margin uses `mn = min(width, height)` for both axes, which is larger than needed on the longer axis: safe, and it keeps the margin one number.
21. Round-ended lines and arcs use the capsule class (class 3), with rings 3/5/12/24 chosen as `n/4` rounded up to at least the shipped 3. The host splits batches on `variant` bit 1 to pick the mesh.
22. A non-finite record is emitted at level 0 and counted (`nonfinite`), not dropped, to keep the identity `input = emitted + culled`.

## 13. REVIEW_1 closed

| # | verdict | where fixed |
|---|---|---|
| 1 | blocker | section 3: class table with the lat-long hull form `2 sin^2(sqrt(2) pi / (2 n))`, hull and random-direction numbers, thresholds and worked check recomputed (0.82, 0.65, 0.56, 0.82); AG0 `hull_shortfall`; AP29 |
| 2 | blocker | section 2 M3: per-kind bound table with `draw.js:16-36` anchors, box and prism base-centred; AG5 `bound_points` (8 corners); AP25 |
| 3 | blocker | section 1 `margin_px` (+0xD0) with its derivation; section 2 F4 and M4 (margin term, exact operation order, `V32`); AG7(b), AG11; AP19, AP22, AP26 |
| 4 | blocker | section 1 `cull` (+0xC8); section 5; section 7 host contract; section 11 (shadow-only row named); AG12; AP23, AP30 |
| 5 | blocker | section 4 "What the 550 -> 603 change touches": the edit sites by file:line, the `b8_draw.wat:331-341` comment, the claim restated; AG8 |
| 6 | blocker | section 7 `acuity_test_build`: region `[0x1F10000, 0x25A2800)`, memory bound `0x25B0000` |
| 7 | blocker | section 3 L2 and L4: arc error is the sum, level is the first `L` with `e_L <= eps`; open choice 14; AP24 |
| 8 | blocker | AG4: per-mark WITHIN bar, arcs by `e_3`, `c3 <= 0` marks at `wnear` |
| 9 | blocker | AG7(a), (c), (d) restricted to 1280x800 against 2560x1600 with `scale` forced equal; the portrait window in (b) only |
| 10 | blocker | section 9: scripts (i) and (iii) at eps 0.5, 1.0, 2.0; AG6 over eps; AP21 |
| 11 | note, taken | section 2 M4 "The guard `g`": the rounding count corrected (`8 x 2^-53 = 2^-50`; `t`: `2^-49.3`) |
| 12 | note, taken | M0, certificate `nonfinite` at `+0x4C`, open choice 22; AP27 |
| 13 | note, taken | section 3: capsule class 3 with a `rings` column, `hull` numbers; open choice 21; AP28 |
| 14 | note, taken | section 2 M3 sphere row and open choice 7 name the three-semi-axis radius as a safety margin |
| 15 | note, taken | AG0: bar arithmetic corrected (4 ulp = `2^-50`, bar `2^-49`); the table is generated by a double-double series, so the pinned digest does not depend on libm |
| 16 | note, taken | Glyph shape 0 priced as a disc (class 2) in sections 2 and 3; open choice 11 resolves it with the Disc |
