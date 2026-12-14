# The kernel, tier LANDSCAPE: the carrier's gap over a face of the zone, as the read's strength rises. The contract the fragment is written against

DRAFT 2026-12-13, committed alone for its one adversarial review. Nothing here has been written, built or run: no
fragment, no referee line, no pin, no scene code. Names, offsets and operation order are binding once frozen: the
gates compare bits.

**What it is for.** A ladder scene, "why light keeps one speed" (section 9), that shows the four-band carrier of
HAND-5 as a landscape: every point of one face of the walk's zone, its height and colour the carrier's gap there,
from the massless beat (`lambda = 0`), where the 35 slow nodes are dark pits and HAND-1's ridges are the dark
valleys between them, to the walk's own strength (`lambda = 1`), where every point is lit but the origin, light's
own cone. On the way the gaps of four node orbits close for an instant, each at the strength the Lean says.

**What it rests on.**

- `CIRISHolon.MirrorCarrier.carrier`, `node_carrier`, `mix_split`: the carrier `W = E diag(U, V) E`, `E = mix (m / 2)`;
  at a node `W = s . mix m`.
- `CIRISHolon.NodeGap.sep_qn`, `sin_halfGap`: at a node the two levels of the carrier's block are `2 |sin m|` apart,
  and `|sin m| = sin mu`, `mu = dist (m, pi Z)` the half-gap.
- `CIRISHolon.NoLogAtOne.orbitM_eq`, `closing_cases`, `closings`, `massless_at_one`, `closing_above_quarter`: the ten
  orbits' masses at `lambda = 1` exactly; a node's gap closes exactly at `lambda = j pi / M`; in `(0, 1]` the closings
  are `(pi, pi, pi)` at `pi/8` and `pi/4`, both corner orbits at `pi/6`, `(pi, pi, 0)` at `3 pi/16`, the orbit at
  `pi - theta` at `pi / M_9 = 0.397241` and `2 pi / M_9 = 0.794481`, and no other; at `lambda = 1` the only massless
  orbit is the origin.
- `conformance/unify/HAND5_STAKE.md` (frozen), section 2: the beat `U(k)` of `beat_list`, the mirror `U(k)^dagger`, the
  mass `m(k) = lambda G(k) / 3`, `G(k) = sum_a [4 (1 - cos k_a) + (1 - cos 2 k_a)]` (`ReadLaw.G`), the carrier as
  above. That the read's leak is a mass (R-ONE) is owed there, section 7, and is not claimed here.
- `conformance/unify/HAND6_STAKE.md` (branch `hand1/hand6-stake`, `3661f1a1`, a draft for its review), "the band structure,
  no integrand": at `lambda = 1` the four-band gap `min (Phi, pi - Phi)` has its smallest minima `0.11104` (4 points)
  and `0.11178` (4), then `0.34744` (12); at the closing node `3e-6` at `lambda = 0.397241` and `2e-6` at `0.794481`;
  HAND-1's ridges (its record `DRIVE3_POINTWISE2.txt`) are a valley floor from `(pi/3) e_0` to `(theta, -theta,
  theta)` at a beat gap of `0.010` to `0.075`, lifted at `lambda = 1` to a four-band gap of `1.17` to `1.57`.

## 1. The gap in closed form, the method stated

On the staked carrier (`V = U^dagger`) the four eigenphases need no eigen-solver. Write the beat as a unit quaternion,
`U = s 1 - i v . sigma` (`s^2 + |v|^2 = 1`, SPEC_HAND1 section 4.3's `(v0, v1, v2, s)`), so `diag(U, U^dagger) =
s 1 - i (v . sigma) tau_z`, and `E = cos (m/2) - i sin (m/2) tau_x`. Since `tau_z E = E^dagger tau_z`,

    W = E diag(U, U^dagger) E = s E^2 - i (v . sigma) tau_z E^dagger E = s cos m 1 - i A,
    A = s sin m tau_x + (v . sigma) tau_z,   A^2 = (s^2 sin^2 m + |v|^2) 1

(`tau_x` and `tau_z` anticommute and both commute with `v . sigma`). So the eigenvalues of `W` are `e^(+i Phi)` and
`e^(-i Phi)`, each twice, with

    cos Phi = s cos m,   sin Phi = sqrt (s^2 sin^2 m + |v|^2),   Phi in [0, pi].

This is HAND-5's own `lam_F = (cm * s, an)` (SPEC_HAND5 section 3.6, step 4). **The height at a point is the
four-band gap `g = min (Phi, pi - Phi)`, HAND-6's measure.** At a node (`v = 0`, `s = +-1`) `g = dist (m, pi Z) = mu`,
and `2 sin g = 2 |sin m|`, `NodeGap.sep_qn`. Gate G-LS0 checks the identity against the 4 by 4 product. Its Lean
statement (`W = s cos m - i A`, `A^2 = (s^2 sin^2 m + |v|^2) 1` for the staked carrier) is owed to `MirrorCarrier`
and is the review's to weigh; the contract does not depend on it, the gate does the arithmetic.

## 2. The regime and the fork

A kernel of its own, `engine/kernel/kernel_landscape.wasm`, built by `engine/kernel/build_landscape.sh` from every
fragment of `engine/kernel/src/` except `00_memory.wat`, plus `engine/kernel/landscape/00_memory.wat` (the same text
with `(memory (export "memory") 584 584)`) and `engine/kernel/landscape/e0_landscape.wat`. LANDSCAPE takes pages 500
to 583 (`$HEADLS = 0x1F40000`). It calls HAND-1's routines (`src/d0_hand1.wat`, `list_id = 0`, the beat) for
`walk_matrix` and `vs_of` (SPEC_HAND1 sections 4.2, 4.3, step 2), `$l1_sincos` (`b0_loop1.wat`) and `$h1_atan2`, and
writes no page below 500. The certified `kernel.wasm` is not touched; the fork joins it later by digest.

`f64`, `i32`, `i64` core instructions; no imports, no `memory.grow`, no SIMD, no bulk memory, no fused multiply-add.
Transcendentals: `$l1_sincos` (arguments `|x| < 64`) and `$h1_atan2` only; `sqrt` is `f64.sqrt`. A product binds
before a sum, every chain left to right as written, every sum from `+0.0` at the first index named.

**Bit referee:** `engine/crates/holon-kernel-ref/src/landscape.rs`, with `hand1`'s `walk_matrix` and `vs_of`,
`loop1::sincos`, `hand1`'s `atan2`, `f64::sqrt`; no platform `sin`, `cos`, `atan2`, no `mul_add`. It needs only
`std`, `holon_draw` and `holon-kernel-ref`'s `hand1` and `loop1`, so the ladder's wasm compiles it by `#[path]` with
those two, as it does `ladder.rs` and `kernel3.rs`.

## 3. The grid: one face, the zone seen through it

`N = 60`. The coordinate `c(j) = -pi + j (2 pi / N)`, `j = 0 .. N - 1`, the `f64` products as written with `PI` the
`f64` nearest `pi`. With `N = 60` the grid holds `0`, `+-pi/3`, `+-pi/2`, `+-2pi/3` and `-pi` exactly as the `f64`
the formula gives, so every node of orbits 0 to 7 lies on it; the two `theta` orbits do not.

**The face** is `(k_1, k_2) = (c(i), c(j))`, `N^2 = 3,600` cells. **The height of a face cell** is the smallest gap
over the line of the zone behind it:

    H(i, j) = min over l of g(c(i), c(j), c(l)),   l = 0 .. N - 1 in order, ties to the first.

So the face shows the whole zone's slow places, every one of the 36 nodes' shadows among them: a node on the grid
puts its own `g` into its cell. The `l` that gives the minimum is kept (`DEPTH`).

**The table, once (`ls_table`).** For every grid point `p = (c(i), c(j), c(l))`, index `t = (i N + j) N + l`:
`(v0, v1, v2, s)` from `walk_matrix(p)` (`list_id 0`) by `vs_of`; `VV[t] = ((v0 v0) + (v1 v1)) + (v2 v2)`;
`S[t] = s`; `G[t] = ((gfun(c(i)) + gfun(c(j))) + gfun(c(l)))` with `gfun(x) = (4.0 * (1.0 - cx)) + (1.0 - c2x)`,
`(_, cx) = l1_sincos(x)`, `(_, c2x) = l1_sincos(2.0 * x)`. `216,000` points, three `f64` each, `5,184,000` bytes.

**One strength (`ls_set_lambda(lam)`, then `ls_frame()`).** `mlam = lam / 3.0`. For every face cell in `(i, j)`
order and every `l` in order: `m = mlam * G[t]`; `(sm, cm) = l1_sincos(m)`; `a = s * sm`; `sn = sqrt((a * a) +
VV[t])`; `cs = s * cm`; `Phi = h1_atan2(sn, cs)`; `g = Phi` if `Phi <= PI - Phi` else `PI - Phi`. `H` and `DEPTH`
as above. `m` stays below `8.0` for `lam <= 3`, inside `l1_sincos`'s range; the host keeps `0 <= lam <= 1`.

## 4. Memory (page 500 on)

| offset | type | name |
|---|---|---|
| `0x1F40000` | i32 | `regime` (0 before `ls_table`, 1 after) |
| `+4` | i32 | `mark_count` |
| `+8` | f64 | `lam` |
| `+16` | f64 | `hmin`, the smallest `H` over the face |
| `+24` | i32, i32 | `imin`, `jmin`, its cell (first in `(i, j)` order) |
| `+32` | f64 | `h0`, `H` at the origin's cell `(30, 30)` |
| `+40` | i32 | `nclose`, the node cells with `H <= CLOSE_EPS` (section 5) |
| `+48` | f64 x 16 | STYLE (section 6) |
| `+176` | i32 x 8 | PAINT |
| `0x1F41000` | f64 x 3,600 | `H` |
| `0x1F48100` | i32 x 3,600 | `DEPTH` |
| `0x1F50000` | 3 x 216,000 f64 | `S`, `VV`, `G` |
| `0x1FD0000` | 4,096 x 52 | MARKS |

## 5. The nodes and the closings

The node cells are the shadows of orbits 0 to 7 (`NoLogAtOne.rep`, their signs and permutations): the face cells
whose `(k_1, k_2)` are the first two components of a node and whose line holds its third. The kernel holds their list
as a table written by the referee (`ls_nodes`, `(i, j, l, orbit)`, 26 rows with the origin), pinned. A node cell
with `H <= CLOSE_EPS = 1e-9` at the strength set is a closing: it is drawn as a flash (section 6) and counted in
`nclose`. The host (the scene) sets the strength to each closing exactly, as the `f64` of `j PI / M_o` written in
that order, `M_o` the `f64` of `NoLogAtOne.orbitM` (`(16.0 / 3.0)`, `8.0`, `6.0`, and `M_9 = (6.0 + (4.0 * gc)) -
(2.0 * gs)` with `gs = (sqrt(5.0) - 1.0) / 2.0`, `gc = sqrt(gs)`). The `theta` orbits are off the grid: their closing
at `0.397241` and `0.794481` is read by the gate at the orbit's own points (G-LS3), and drawn at the face cell nearest
each node's shadow, from the referee's table (`ls_nodes` rows with `orbit` 8 and 9 and their exact `k`).

## 6. The marks

`ls_marks()` writes, in this order, as `holon_draw::Instance::pack_as` records (the base kernel's 52-byte record):

1. **The land:** for each face cell `(i, j)`: kind 5 (Box); `pos = (x, y, h / 2)` with `x = c(i) * SCALE`, `y = c(j)
   * SCALE`, `h = HMAX * (H / (PI / 2))`; `size = (CELL, CELL, h)`; `aux = (H, f64(DEPTH), 0)` as `f32`; colour the
   ramp of PAINT 0 (dark, `H = 0`) to PAINT 1 (lit, `H = PI / 2`) by `t = H / (PI / 2)`, each byte `b0 + t (b1 - b0)`
   truncated; alpha 255.
2. **The closings:** for each node cell with `H <= CLOSE_EPS`: kind 7 (Sphere) at `(x, y, HMAX + 0.5)`, size `FLASH`,
   PAINT 2, variant `0x30`, `tag = 2`.
3. **Light's own cone:** at the origin's cell, kind 7 at `(0, 0, 0.5)`, size `CONE`, PAINT 3, `tag = 1`, pin.

STYLE defaults: `SCALE = 1.0`, `HMAX = 2.0`, `CELL = 2 PI / N`, `FLASH = 0.35`, `CONE = 0.25`; PAINT defaults dark
`(18, 22, 30)`, lit `(212, 154, 54)`, flash `(255, 255, 255)`, light `(237, 233, 223)`. `ls_marks_ptr`, `ls_mark_count`,
`ls_digest` (FNV-1a 64 over MARKS then the header's first 48 bytes) as tier LADDER's.

**Exports:** `memory`, `ls_table`, `ls_set_lambda`, `ls_frame`, `ls_marks`, `ls_marks_ptr`, `ls_mark_count`,
`ls_digest`, `ls_hmin`, `ls_h0`, `ls_nclose`, `ls_h(i, j)`, `ls_gap_at(k1, k2, k3, lam)` (one point's `g`, the same
operations, for the gates), `ls_style`, `ls_paint`, `ls_style_reset`. With `kernel.wasm`'s exports unchanged.

## 7. Gates (each compares the kernel with the referee or with a stated number)

- **G-LS0, the closed form.** In the referee only, at 1,000 points (L1's LCG, seed `0x4C53_2026`) and `lam` in `0`,
  `0.3`, `0.397241`, `1`: HAND-5's 4 by 4 `W(k)` built by its own products (`holon_unify::hand5`), against `s cos m 1
  - i A`: every entry within `1e-14`; `A^2 - (s^2 sin^2 m + |v|^2) 1` within `1e-14`; the four eigenvalues of `W` by
  the referee's 4 by 4 characteristic polynomial against `e^(+-i Phi)` within `1e-12`. Plant P-LS0: `A` with `s cos m`
  in place of `s sin m`.
- **G-LS1, the bits.** 24 scripts from splitmix64 (seed 3): `ls_table`, then 4 to 20 calls of `ls_set_lambda(u)`,
  `ls_frame`, `ls_style`, `ls_paint`; after each, the kernel against the referee bit for bit on the header, `H`,
  `DEPTH`, MARKS, `ls_digest`, and `ls_gap_at` at 64 points. Plant P-LS1: one byte of one pinned record.
- **G-LS2, the nodes.** At `lam` in `0`, `0.25`, `0.5`, `1` and at every on-grid node cell: `H` equals `dist (lam
  orbitM_o, PI Z)` (`m = lam orbitM_o`, `orbitM_eq`) in its `f64` form, and `2 sin H` equals `2 |sin m|` (`NodeGap.sep_qn`), within the bound
  `B_node = 4.0e-15 * (1 + m)`. Derived: `s = +-1` and `v = 0` at a node to the 15 hops' rounding (`|v| <= 15 * 2^-52
  * 4`, `HAND5_STAKE` G-W0 measured `5e-16`); `G` from six `l1_sincos` within `6 * 2^-52 * 8`; one `l1_sincos(m)`
  within `2^-52`; `atan2` within `2^-52`; the sum taken. At `lam = 0` every node cell is `0` exactly. Plant P-LS2:
  `mlam = lam / 2.0`.
- **G-LS3, the closings.** At each closing strength of section 5 set exactly: the orbit's node cells have `H <=
  1e-9`, `nclose` is their count and no other orbit's cell is under `1e-9`; at `lam +- 1e-3` every node cell is above
  `1e-4` (`|sin (M delta)| >= (2 / PI) M delta`, `M >= 16/3`, so above `3.3e-3`). For the `theta` orbit, at its exact
  `k` through `ls_gap_at`: `g <= 1e-12` at `0.397241` and `0.794481` (the `f64` of `j PI / M_9`) and above `1e-4` at
  `+- 1e-3`. On a ladder of 1,001 strengths `lam = n / 1000`, no node cell is under `1e-9` (none of them is a
  closing). Plant P-LS3: `CLOSE_EPS = 1e-2` (cells flash away from the closings).
- **G-LS4, light alone at the full strength.** At `lam = 1`: `H(30, 30) = 0.0` exactly (`s = 1`, `v = 0`, `G = 0` at
  the origin, so `m = 0`, `sn = 0`, `Phi = 0`), and every other face cell `H > 0`, its smallest above `0.1`
  (`massless_at_one`). Plant P-LS4: the origin's line left out of `H`.
- **G-LS5, the floor.** At `lam = 1`: from the face's eight lowest local minima the referee descends on `g` (Nelder
  and Mead on `ls_gap_at`, to `1e-12` in `k`); the eight minima are `0.11104` (4) and `0.11178` (4) within `1e-4`
  (HAND-6's survey), and each is within `0.107 +- 0.01` of the nearest corner `(+-pi/2)^3` in `|k - k_c|`. The grid's
  minimum `hmin` is at least the descended minimum, and at most it plus the grid's bound `L h_g`: `L = 3 + 1.75 lam`
  (`NodeGap.beat_lipschitz`'s `3` on the quaternion in `||k||_1`, plus `|dm/dk|_1 <= lam max |gfun'| / 3`, `max |gfun'|
  = max |4 sin x + 2 sin 2x| < 5.25`), `h_g = (3 / 2) (2 pi / N)`, the largest `||k - grid||_1`. The bound is loose
  (`0.70` at `N = 60`); the decisive read is the descent. Plant P-LS5: `G` without its `(1 - cos 2k)` term.
- **G-LS6, the ridges at `lam = 0`.** At `lam = 0`, `g = min (omega, pi - omega)` with `omega` the beat's own
  quasi-energy (`sin Phi = |v|`); at the points of HAND-1's ridge record the kernel's `ls_gap_at` gives the record's
  beat gap within `1e-12`, `0.010` to `0.075` along the valley from `(pi/3) e_0` to `(theta, -theta, theta)`; at
  `lam = 1`, the same points read `1.17` to `1.57` within `1e-2`. Plant P-LS6: the mirror taken as `U` in place of
  `U^dagger` (the `tau_z` dropped from `D`): the closed form fails G-LS0 and the ridges' gap does.

Every plant names the gate it must turn red and is nonzero in the sector it acts on.

## 8. What the tier states, and what it does not

It computes the carrier's four-band gap over the face, bit for bit with its referee, and the closed form of
section 1 is checked against the 4 by 4 product. That a node's gap closes exactly at `j pi / M` and that at `lambda =
1` only the origin is massless are theorems (`NoLogAtOne`); the gates check that the tier's numbers carry them. That
the read's leak is a mass is R-ONE, owed by HAND-5. Whether light's slowing and the electron's meet at some strength
is HAND-6's read, in progress; nothing here reads it.

## 9. The scene: "why light keeps one speed"

**Place.** Story scene 17, told after scene 4 (what mass is), before scene 14 (the three copies): this contract
reads "the scene for one top speed" as scene 4, the last scene that shows light's one speed; the told order becomes
`1, 13, 16, 2, 3, 4, 17, 14, 15, 5, ...`. **Span:** it takes `(-21.25, -20.9)` from the top of scene 4's span,
which keeps `(-21.6, -21.25)` and its home at `-21.45`. The unit `-21` puts a face cell (`2 pi / 60` units) at about
`12` device pixels at the home `-21.07`, the face about `720` pixels across on a phone. Pose: the three-quarter view
from above the other kernel scenes keep (`yaw -pi/2`, `pitch 0.85`).

**The card** (counted with the reading gate's rule: 12, 8, 8, 9, 11, 12, sixty words, an 18.0 s hold; the shortest
sentence's beat 2.57 s; every word in the easy-word list but "electron", which the supplement takes with its reason):

1. "Each point of this land is one way a thing can move."
2. "Dark pits and valleys are the slow ways."
3. "Turn up the read, and they fill in."
4. "Some pits close for a moment on the way."
5. "At the full read, every way is lit but light's own."
6. "A run now going tells if light and the electron slow alike."

The card's sentences go into `FRAME.md` (the research lead's) before the scene ships, as the reading gate requires of
every scene's sentences.

**Beats.**
1. `lam = 0`: the land, the 35 slow nodes dark pits and the ridges dark valleys between them; the origin marked as
   light's own.
2. Held at `lam = 0`; the pits named ("a slow way"), one valley named ("a ridge").
3. `lam` rises from `0` to `1` over the beat and the next, along a schedule that stops exactly at each closing
   strength (`pi/8`, `0.397241`, `pi/6`, `3 pi/16`, `pi/4`, `0.794481`) for a quarter second; the land fills.
4. The closings flash where and when the Lean says, each labelled with its strength.
5. `lam = 1`: every cell lit but the origin; the floor named ("the lowest, 0.111"), at its eight points.
6. Two needles beside the land: the electron's slowing, `0.0205` per unit of coupling at `lam = 0`, on the record
   (`LORENTZ3C_ROUTE_R.md`); light's needle drawn with no value, captioned "the run that tells whether they meet
   here" (HAND-6, in progress). The meeting point is added by an amendment after HAND-6's read lands.

**Live line:** "strength 0.397 · lowest gap 0.000 at the orbit at pi - theta · drawn by the kernel, bit for bit" (the
numbers from `lam`, `ls_hmin` and the referee's orbit table).

**Three kinds of statement, kept apart on the card's fine print.** Forced by the geometry: the land at `lam = 0` (the
beat's slow ways, the 35 nodes, the ridges) and the closings at `j pi / M` (`NoLogAtOne.closings`), and light's cone
alone massless at `lam = 1` (`massless_at_one`). Read with the stake's mass: the land's lifting and its floor `0.111`
(HAND-5's carrier; HAND-6's survey); that the leak is a mass, R-ONE, owed. The run owed: the meeting point of the two
needles (HAND-6).

**The kernel on the page.** Slot 5 of the tier bus (`crate::tier`), one instance of `kernel_landscape.wasm`, made
when the scene comes into view and let go after (584 pages, `38.3` MB, as the three base kernels of scene 14 are).
`ls_table` runs once a run (`216,000` beats of HAND-1's walk); each strength is one `ls_frame` (`216,000`
`l1_sincos` and `h1_atan2`). The scene calls `ls_set_lambda`, `ls_frame` and `ls_marks`; it moves no mark.

## 10. Plants, listed

P-LS0 (`A` with `cos m`; G-LS0), P-LS1 (one record byte; G-LS1), P-LS2 (`lam / 2`; G-LS2), P-LS3 (`CLOSE_EPS =
1e-2`; G-LS3), P-LS4 (the origin's line dropped; G-LS4), P-LS5 (`G` without `1 - cos 2k`; G-LS5), P-LS6 (the mirror
as `U`; G-LS0 and G-LS6).
