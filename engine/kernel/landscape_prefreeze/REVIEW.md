# SPEC_LANDSCAPE.md at `ddae89e9`: the one adversarial review before freeze

Reviewer: a fresh agent, 2026-12-13. Read: the contract; `CLAUDE.md`; `SPEC_LADDER.md`, `SPEC_COPIES.md`,
`SPEC_HAND1.md`, `SPEC_HAND5.md`; `HAND5_STAKE.md` sections 0 and 2; `MirrorCarrier.lean`, `NoLogAtOne.lean`,
`NodeGap.lean`, `WilsonRead.lean`, `GappedNoLog.lean`; `HAND6_STAKE.md` and `conformance/kernel_spike/SURVEY_HAND6.md`
on `hand1/hand6-stake` (`3661f1a1`); `hand1_runs/DRIVE3_POINTWISE2.txt`; `src/d0_hand1.wat`, `src/b0_loop1.wat`;
`holon-kernel-ref` (`hand1.rs`, `loop1.rs`, `bk_trig.rs`, `atom4.rs`); `holon-draw-ladder` (`story.rs`, `tier.rs`,
`view.rs`, `scenes/frame/kwalk.rs`, `scenes/frame/mod.rs`, `tests/story_reading.rs`, `tests/story_dock.rs`);
`docs/ladder/tier.js`.

Arithmetic: a plain JavaScript model of the beat (HAND-1's `beat_list`: frames `[2,0,1]`, `[1,2,0]`, `[0,1,2]`, hops
`0.5, 0.5, 1, 0.5, 0.5`, `walk_matrix` and `vs_of` as `hand1.rs` writes them) and of the carrier as `MirrorCarrier`
defines it, with platform `sin`, `cos`, `atan2`: the values below are the mathematics, not the kernel's bits. The
closed form was checked at `lambda = 0.13, 0.37, 0.81, 2.3`, off every staked strength. The floor's descent and the
`0.107` were read at `lambda = 1` because the brief asks for them there. Nothing was built, nothing run on the kernel
or the graphics card, nothing committed; the contract is untouched.

## The closed form holds

`W = E diag(U, U^dagger) E = s cos m 1 - i A`, `A = s sin m tau_x + (v . sigma) tau_z`, `A^2 = (s^2 sin^2 m + |v|^2) 1`
is exact for the staked carrier. Derivation: `diag(U, U^dagger) = s - i (v . sigma) tau_z`; `E tau_z = tau_z E^dagger`,
so `E (v . sigma) tau_z E = (v . sigma) tau_z`; `s E^2 = s (cos m - i sin m tau_x)`; `tau_x` and `tau_z` anticommute and
commute with `v . sigma`. Numerically, at 1,200 random modes over the four strengths above: every entry of the 4 by 4
product `E D E` against `s cos m - i A` within `2.5e-16`; `A^2` scalar within `3.3e-16`; the minimal polynomial
`W^2 - 2 (s cos m) W + 1` within `2.2e-15`. The plant "mirror as `U`" moves the entries by up to `1.99`. This is the
factored form of HAND-5's referee (`fd375d0c`, "cos Phi = cos m cos omega"), a convergent check.

## B: blocking

**B1. MARKS lies inside the table.** "`0x1F50000` | 3 x 216,000 f64 | `S`, `VV`, `G`" and "`0x1FD0000` | 4,096 x 52 |
MARKS". The table is `5,184,000` bytes (`0x4F1A00`): it runs from `0x1F50000` to `0x2441A00`. MARKS, `212,992` bytes,
runs from `0x1FD0000` to `0x2004000`, bytes `0x80000` to `0xB4000` of the table. Every `ls_marks` overwrites the
part of the table the next `ls_frame` reads. *Fix:* MARKS at `0x2442000` (it ends at `0x2476000`, below the memory's
end `0x2480000 = 584 x 65,536`). Say whether the table is three arrays or three `f64` a point.

**B2. The origin's cell is zero at every strength, and the contract counts it.** "`hmin`, the smallest `H` over the
face"; "`nclose`, the node cells with `H <= CLOSE_EPS`"; "26 rows with the origin"; G-LS3 "no other orbit's cell is
under `1e-9`" and "On a ladder of 1,001 strengths `lam = n / 1000`, no node cell is under `1e-9`"; G-LS5 "from the
face's eight lowest local minima ... The grid's minimum `hmin` is at least the descended minimum"; the live line
"lowest gap 0.000 at the orbit at pi - theta". At the origin `c(30) = 0.0` exactly, `U = 1`, `G = 0`, `m = 0`, so
`H(30, 30) = +0.0` at every `lambda` (G-LS4 states it at `lambda = 1`). So: `hmin = 0` at every strength and G-LS5's
`hmin >= 0.11104` is red; the face's lowest local minimum is the origin; `nclose >= 1` and the origin flashes at
every strength; G-LS3's "no other orbit" and the ladder are red at every strength; the ladder's `n = 0` is
`lambda = 0`, where every node reads `0` to `2.3e-15`; and a live line from `ls_hmin` always names the origin.
*Fix:* leave orbit 0's row and the origin's cell out of `hmin`, `nclose`, the flashes and the minima search; the ladder
`n = 1 .. 1000`. With that, this review's grid minimum at `lambda = 1` is `0.14917` at cell `(14, 46)`; the grid
points next to the origin read `0.3145` and `0.4448` (light's cone, `3 |k|` a beat).

**B3. G-LS2 and G-LS3 read a face cell where they mean a node.** G-LS2: "at every on-grid node cell: `H` equals
`dist (lam orbitM_o, PI Z)` ... At `lam = 0` every node cell is `0` exactly." G-LS3: "the orbit's node cells have
`H <= 1e-9`, `nclose` is their count and no other orbit's cell is under `1e-9`". `H` is the minimum over the line.
The 28 node points of orbits 0 to 7 (by orbit 1, 6, 6, 3, 3, 1, 4, 4) fall in 16 face cells: `(30, 30)` holds the
origin and five nodes of orbits 1 to 3 on the `k_3` axis; `(0, 0)` holds `(pi, pi, 0)` (orbit 4) and `(pi, pi, pi)`
(orbit 5); `(0, 30)` and `(30, 0)` hold one node of orbit 3 and one of orbit 4; each corner cell holds one node of
orbit 6 and one of orbit 7. Off-node points on a node's line are lower than the node: `H` differs from
`dist (lambda M_o, pi Z)` on 16 of the 28 rows at `lambda = 0.25`, 20 at `0.5`, 23 at `1` (the corners at
`lambda = 1`: `H = 0.1836` against `0.2832`; `(pi, pi, pi)`: `0.7624` against `1.4248`), while `g` at each row's own
point `(i, j, l)` equals the `dist` on all 28. At `lambda = 0`, of eight node points read, three give `0` and five
give `1.7e-16` to `2.3e-15` (`(2 pi/3, 0, 0)`: `2.3e-15`), so "exactly 0" is red. At `pi/8` orbit 5's closing puts orbit 4's
row in cell `(0, 0)` under `1e-9`; at `3 pi/16` orbit 4's closing does the same to rows of orbits 3 and 5. *Fix:* both
gates read `g` at each row's own table point (`ls_gap_at(c(i), c(j), c(l), lam)`, or a value per row that `ls_frame`
stores); `nclose` counts rows; `lambda = 0` within `B_node`. The picture keeps its rule: at a closing the closing node
is its line's minimum, so its cell goes to `0`.

**B4. The face holds four floor basins, not eight.** G-LS5: "from the face's eight lowest local minima the referee
descends on `g` ...; the eight minima are `0.11104` (4) and `0.11178` (4)". Descended in this review's model (Nelder
and Mead to `1e-13`): `0.111044` at `0.51975 pi (+-1, +-1, +-1)`, sign product negative, and `0.111783` at
`0.51965 pi (+-1, +-1, +-1)`, product positive, HAND-6's survey's numbers. Two minima with the same `(k_1, k_2)` and
opposite `k_3` have opposite products, so each of the face cells `(46, 46)`, `(46, 14)`, `(14, 46)`, `(14, 14)` holds
one of each on its line and shows the lower. The face's local minima at `lambda = 1` are the origin, then `0.14917` at
six tied cells of those four basins, then `0.35962`. *Fix:* start the eight descents from `0.52 pi (+-1, +-1, +-1)`, or
from the zone table's local minima (26 neighbours, the origin out) taken once a basin (points within `0.3` of each
other counted once: the table has 64 local minima at `lambda = 1` counting ties).
*The `0.107`, verified:* the minima lie `0.1075` (product negative) and `0.1069` (positive) from the nearest corner
in the Euclidean `|k - k_c|`, inside `0.107 +- 0.01`; in `||k - k_c||_1` they lie `0.186`.

**B5. G-LS6 reads a record that does not hold its numbers.** "at the points of HAND-1's ridge record the kernel's
`ls_gap_at` gives the record's beat gap within `1e-12`, `0.010` to `0.075` along the valley". `DRIVE3_POINTWISE2.txt`
holds `|D|/q^2` along four lines, second differences, the shape about each node, the faces' maxima and polished
`|f|/q^2` peaks: no beat gap and no floor point. The floor is `SURVEY_HAND6.md` section 11 on `hand1/hand6-stake`
("the floor found across the segment at eleven points, 0.02 to 0.12 off it"), values to two and three figures and no
coordinates. *Fix:* state the floor's rule in the contract (for `t = n/12`, `n = 1 .. 11`, on the segment from
`(pi/3, 0, 0)` to `(theta, -theta, theta)`, the least beat gap over the plane across it within `0.15`, on a stated
grid), have the referee pin the points, compare the kernel with the referee bit for bit there, and give the survey's
range as the stated number at its own figures. This review's trace by that rule (grid `0.005`): floor `0.0172` to
`0.0749` at `lambda = 0`, `0.030` to `0.120` off the segment; four-band gap `1.1706` to `1.5609` at `lambda = 1`.

**B6. Slot 5 is taken, and the referee cannot go where the page's bit check needs it.** "Slot 5 of the tier bus
(`crate::tier`), one instance of `kernel_landscape.wasm`"; "It needs only `std`, `holon_draw` and `holon-kernel-ref`'s
`hand1` and `loop1`, so the ladder's wasm compiles it by `#[path]` with those two"; "with `hand1`'s `walk_matrix` and
`vs_of`". `tier.rs`: "Slot 5 is the tier COPIES" (`COPIES_SLOT = 5`; `tier.js` routes slot 5 to `copiesCall`).
`hand1.rs` imports `holon_unify::lorentz::{C, M2}` and `crate::bk_trig::atan2_k`; `loop1.rs` imports `crate::atom4`,
which imports `nucleus3`, `holon_chem` and `holon_render::sim`; `bk_trig.rs` imports `atom4`, `coarse`, `loop1`.
`holon-draw-ladder` depends on neither `holon-unify` nor `holon-chem`. On main `walk_matrix` and `vs_of` are private
(`3646b649` makes them public on the HAND-5 branches). *Fix:* a slot of its own (`6`, `SLOTS = 7`), and a tier and
referee self-contained on the model of COPIES (`std` and `holon_draw` only): the fifteen-hop product, the sine and
cosine and the `atan2` carried in the fragment and in the referee, with a gate that they equal `loop1::sincos`,
`atan2_k` and `hand1`'s walk bit for bit on the table's 216,000 points. That also clears M8.

## M: to fix in the same pass

**M1. `B_node` is not what its derivation gives.** "`B_node = 4.0e-15 * (1 + m)`. Derived: ... (`|v| <= 15 * 2^-52 *
4` ...); `G` from six `l1_sincos` within `6 * 2^-52 * 8`; ... the sum taken." The first term is `1.33e-14` and the
second `1.07e-14` (in `G`, times `lambda / 3` in `m`): the listed terms sum past `4.0e-15`. The grid's offset from the
node is missing: `c(10)`, `c(20)`, `c(40)`, `c(50)` differ from the `f64` of `-2 pi/3`, `-pi/3`, `pi/3`, `2 pi/3` by
`-4.4e-16`, `-2.2e-16`, `-2.2e-16`, `-4.4e-16` (`c(0)`, `c(15)`, `c(30)`, `c(45)` are exact), and `|v| <= 3 ||c - k_n||_1`
(`NodeGap.beat_lipschitz`). This review reads `2.3e-15` at `(2 pi/3, 0, 0)`, `lambda = 0`. *Fix:* `B_node` from the
listed terms plus `3 ||c - k_n||_1` per row (the referee computes it), with the number it comes to.

**M2. G-LS0's eigenvalues and its referee.** "the four eigenvalues of `W` by the referee's 4 by 4 characteristic
polynomial against `e^(+-i Phi)` within `1e-12`". Each eigenvalue is double; the roots of a polynomial at a double
root move by the square root of the coefficients' rounding, about `1e-8`. And `holon_unify::hand5` is on the HAND-5
branches (`b823094c`, `fd375d0c`), not on main or `ladder/one-speed-landscape`. *Fix:* the minimal polynomial
`W^2 - 2 (s cos m) W + 1 = 0` entry by entry (`2.2e-15` here) and `tr W = 4 s cos m`; name the commit of
`holon_unify::hand5` the gate builds on.

**M3. Three plants the gates do not read.** *P-LS3* (`CLOSE_EPS = 1e-2`) changes `nclose` and the flashes only; G-LS3's
clauses read `H` against `1e-9` and `1e-4`. The plant is nonzero where it should be read: at `lambda_c +- 1e-3` the
closing orbit's gap is `M x 1e-3 = 5.3e-3` to `8.0e-3`, and on the ladder at `n = 589` orbit 4 reads `2.6e-4`. *Fix:*
G-LS3 reads `nclose` and the flash marks there (none expected). *P-LS6* ("the mirror taken as `U` ...: the closed form
fails G-LS0 and the ridges' gap does"): the kernel computes the closed form and never forms `D`, so the plant has no
place in it; at `lambda = 0`, `W = D` and either mirror gives phases `+-omega`, so the plant is zero in G-LS6's
`lambda = 0` read; at `lambda = 1` its phases `+-omega +- m` lower the floor's gap by the floor's `omega`, to `1.1534`
to `1.5108` in this review's trace, 10 of 11 points inside "1.17 to 1.57 within 1e-2". *Fix:* P-LS6 is G-LS0's; G-LS6
takes a kernel plant nonzero at `lambda = 0` (`VV` without `v2 v2`, say). *P-LS4* ("the origin's line left out of
`H`"): if cell `(30, 30)` is skipped it keeps the `0` of the last frame and G-LS4 stays green. *Fix:* "`l = 30` skipped
in cell `(30, 30)`", giving `g(0, 0, pi/30) = 0.314`.

**M4. Two of the six closings have no mark, and `ls_nodes` has no home.** Section 5: "drawn at the face cell nearest
each node's shadow, from the referee's table"; section 6 item 2: "for each node cell with `H <= CLOSE_EPS`". The
`pi - theta` nodes lie `0.038` off the grid in each component; their nearest cells (`(54, 54)` and images) read
`H = 0.0466` at `0.397241` and `0.0484` at `0.794481`, so section 6 draws no flash and beat 4 shows four closings of
six. `ls_nodes` is in no row of section 4 and has no stated way into the kernel; its rows are 28 for orbits 0 to 7
(not 26) plus 8 for the `theta` orbits. *Fix:* a mark rule for orbit 9's rows read at their exact `k`; `ls_nodes` in the
memory map, a data segment the referee writes, pinned, 36 rows.

**M5. The unit is two decades off.** "The unit `-21` puts a face cell (`2 pi / 60` units) at about `12` device pixels
at the home `-21.07`, the face about `720` pixels across". The view takes `10^(z - unit)` units a pixel (`view.rs`
line 102, `lib.rs` line 428): `10^(-0.07) = 0.851`, a cell `0.123` px, the face `7.4` px. Unit `-19` gives `12.3` px a
cell and `738` px a face. `kwalk.rs` sets `COPIES_LO = MASS_HI`: moving scene 4's top to `-21.25` moves scene 14's
start with it. *Fix:* unit `-19`; scene 14 starts at the new scene's top, `-20.9`.

**M6. The card says what the picture does not show.** (1) "Each point of this land is one way a thing can move": each
point is the least of the 60 ways on its line (section 3). (4) "Some pits close for a moment on the way", after "they
fill in": a visitor reads "close" as "fill"; the picture shows the pit going back to dark. (2) with (5): dark is "the
slow ways", and at the full read the one dark place is light's own, so the card calls light's way slow. "lit but
light's own" sets "lit" beside "light" and leaves "way" to be supplied. Beat 1, "the 35 slow nodes dark pits": the face
shows 24 shadows of the 36 nodes, 16 cells at `0` (the origin's among them) and 8 `theta`-orbit cells at `H = 0.026`
(`theta`) and `0.046` (`pi - theta`) at `lambda = 0`, so 23 slow pits. *Fix* (counted with the gate's rule; every word in
the list, "read" taught in scene 3): "Each point shows the slowest way in a row." (9); "Some pits go dark for a
moment on the way." (10); "At the full read, only light's fast way stays dark." (10). With sentences 2, 3 and 6 as
drafted: 57 words, a `17.25` s hold, the shortest sentence `2.56` s. Beat 1 names the shadows it shows. The live line
reads the closing orbit's own `g` (`ls_gap_at` at its exact `k`), not `ls_hmin`.

**M7. The three kinds of statement, and the electron's needle.** The fine print puts "the closings at `j pi / M`
(`NoLogAtOne.closings`), and light's cone alone massless at `lam = 1` (`massless_at_one`)" under "Forced by the
geometry". `NoLogAtOne`'s carrier is HAND-5's, with the mass `lambda G / 3`, and section 8 says "That the read's leak is
a mass is R-ONE, owed by HAND-5". *Fix:* three kinds as the record has them: forced by the geometry, the land at
`lambda = 0` (the beat's 36 cones, the ridges); proved in Lean on HAND-5's carrier, the closings at `j pi / M` and light
alone at `lambda = 1`, and run on the kernel, the lifting and its floor `0.111`; owed, R-ONE (HAND-5 section 7) and the
meeting of the needles (HAND-6). The electron's needle ("`0.0205` per unit of coupling at `lam = 0`") is drawn in
beat 6, with the land at `lambda = 1`: it reads as the electron's slowing at the full read, which is HAND-5's electron
read, not on the record. *Fix:* the needle labelled "with no read", or drawn in beats 1 and 2.

**M8. Pages and routines.** HAND-5's fork takes page 500 with `e0_hand5.wat` (`SPEC_HAND5.md` section 1,
`$HEADH5 = 0x1F40000`); LANDSCAPE takes 500 to 583 with `e0_landscape.wat`: "joins it later by digest" needs pages of
its own. "writes no page below 500": HAND-1's routines keep their list, meta, steps and prefixes on page 499
(`d0_hand1.wat`, "HAND-1 reads and writes page 499 only"), and `d0_hand1.wat` has no `walk_matrix` function: the walk
is `$h1_load_list`, the step routines, `$h1_prefixes` with `$h1_mmul_step` (which "can differ in the sign of a zero"
from `$l1_mmul`) and `$h1_vs`. *Fix:* B6's self-contained tier; or name the routines, their scratch on page 499, and a
page range no other fork claims.

**M9. What the gates compare is not all stated.** No build gate (G-L0 and G-C0's: `wasm-tools parse`, 0 imports, 584
pages before and after, the exports exactly section 6's names, the regime's validation). G-LS1's scripts name the
calls but not how each is drawn (`pick`, the range of `u`, the style index and value, the paint bytes), and MARKS is
compared with no `ls_marks` call in the script. `ls_style` and `ls_paint` have no signatures and STYLE and PAINT no
index map. No guard: `ls_set_lambda` past `lambda = 8` puts `m = lambda G / 3` past `64` at `G = 24` and
`l1_sincos` traps; `ls_gap_at` needs `|k| < 32` (it takes `l1_sincos(2 k)`). *Fix:* all of these written as LADDER's
section 8 writes them.

## S: small

- **S1.** "The bound is loose (`0.70` at `N = 60`)": `L h_g = 4.75 x 3 pi / 60 = 0.746` at `lambda = 1`.
- **S2.** "`m` stays below `8.0` for `lam <= 3`": `m <= 8 lambda`; `8` at `lambda = 1`, inside `|x| < 64` for
  `lambda < 8`.
- **S3.** "This is HAND-5's own `lam_F = (cm * s, an)`": the same value, not the same bits (HAND-5's `an` is
  `sqrt((a0 a0) + (a2 a2))` with `a2 = sg vn`, `vn = sqrt(VV)`; here `sqrt((a a) + VV)`).
- **S4.** "`hand1`'s `atan2`": the referee's is `bk_trig::atan2_k`, which `hand1.rs` imports; the fragment's is
  `$h1_atan2`, L2's `$b2_atan2` token for token. Both certified, with `$l1_sincos` and `loop1::sincos`.
- **S5.** G-LS4 cites `massless_at_one` for "its smallest above `0.1`": that theorem is about the nodes. Off the nodes,
  `g = 0` exactly when `v = 0` and `sin m = 0` (the closed form), so with the closed form and the beat's node set the
  positivity is the theorem; the `0.1` is HAND-6's survey (`0.11104`), and this review's grid gives `0.14917`.
- **S6.** G-LS5's "`|k - k_c|`": say Euclidean (B4's numbers).
- **S7.** The ramp is linear in `H / (pi/2)`: at `lambda = 1` the floor's cells (`H` about `0.149` on the grid) take
  `t = 0.095`, red byte `36` of `255`, as dark to the eye as the origin. A ramp that lifts small `H` (`t^0.5`, or a
  step above `0`) lets sentence 5 be seen.
- **S8.** The 52-byte record's `angle`, `detail` and `coarse` fields, and the header's bytes `+44` to `+48` inside
  `ls_digest`'s 48, are unstated.
- **S9.** The `theta` orbit's exact `k`: `theta = atan2_k(gs, gc)` with `gs`, `gc` from `f64::sqrt`, so the pins do not
  rest on a platform `asin`.
- **S10.** "584 pages, `38.3` MB, as the three base kernels of scene 14 are": scene 14 runs tier COPIES (30 MB, slot
  5); the base kernels are slots 1 to 3.
- **S11.** The closed form's Lean statement is a 4 by 4 identity in the style of `WilsonRead.dirac_sq` and
  `MirrorCarrier.node_carrier`. With it the gap is zero exactly at a node with `sin m = 0`, and sentence 5 holds over
  the whole zone by `massless_at_one`.
- **S12.** Sentence 6, "A run now going", and section 8, "in progress": HAND-6 is a stake draft under its one review
  (`3661f1a1`), no read taken. The sentence is true when the scene ships if HAND-6 is frozen and running by then. The
  scene's name, "why light keeps one speed", is the lead's: the picture shows what `NoLogAtOne` and `GappedNoLog` prove
  at `lambda = 1`; one speed shared with the electron is HAND-6's read.

## N: notes

- **N1.** The card as drafted passes the gate's rules: 12, 8, 8, 9, 11, 12 words, 60, an `18.0` s hold, the shortest
  sentence `2.571` s; every word in the list but "electron"; "read" (taught in scene 3) first used before scene 17;
  "Dark pits" does not touch "dark energy" (the rule matches the phrase). `story_reading.rs`'s FRAME.md check lists
  its scenes by number, and 17 joins that list with the sentences.
- **N2.** The closings and the ladder, by the closed form at the nodes: on `n = 1 .. 1000` the smallest node gap is
  `2.6e-4` (`n = 589`, orbit 4); at `lambda_c +- 1e-3` every node gap is at least `5.3e-3`; orbit 9 at its exact `k`
  reads `9e-16` and `1.3e-15` at its two closings.
- **N3.** The place after scene 4 keeps the zoom's order the told order (`-21.6 .. -21.25`, `-21.25 .. -20.9`,
  `-20.9 .. -20.2`), and scene 4's home `-21.45` stays inside its span. Reading "the scene for one top speed" as scene 4
  (scene 1's card is the one that says "nothing goes faster") is the lead's to confirm.
- **N4.** No staked benchmark: `CLAUDE.md` asks that a tier "beats it on the staked benchmark"; the record lifted the
  speed gates on 2026-12-07. Cite that ruling in the contract.

## Verdict

FIX-THEN-FREEZE. The mathematics stands: the closed form is exact for the staked carrier (2.5e-16 against the 4 by 4
product), the floor is `0.111044` (4) and `0.111783` (4) at `0.107` from the corners as stated, the ridge lifts from
`0.017 .. 0.075` to `1.17 .. 1.56`, and the closings fall where `NoLogAtOne` puts them. The six blocking faults are in
the instrument, not the physics: the marks overwrite the table (B1); the origin's cell, zero at every strength, is
counted in `hmin`, `nclose`, the flashes and the minima (B2); the node gates read a line's minimum for a node (B3); the
face shows four floor basins where G-LS5 looks for eight (B4); G-LS6 reads numbers no record holds (B5); slot 5 is
COPIES' and the referee cannot be compiled into the page (B6). Each has its fix above, and all go in one pass with the
M items; a self-contained tier on COPIES' model clears B6 and M8 together.
