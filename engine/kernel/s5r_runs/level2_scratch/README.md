# A scratch read of the mesh above the element: the far field under rule 2 (2026-12-22)

Scratch: no stake, no gate, no pin. The referee as committed does not hold the patch, and no kernel text was
written. It was read after `S5R_RESULTS.md`, whose branch (f) puts the level-2 stake on rule 2, to learn what
that stake has to build before it is written.

## The finding

**Above the skin a level is a record.** Give rule 2's object the mass of the cube at 1 km (`3.34e37` molecules
of 18.0154 amu) and it moves at `1.1e-36` and `2.4e-36` Å/ps; the run then equals the run with the object held at
rest, digest for digest, at both positions of the frame (`0xe12fcf171bb8ec75`, `0x2c6d8c225ce5dcb7`). With the
object at rest a coarse molecule never moves, two coarse molecules never meet in the force pass, and the fine
region reads its coarse neighbours where they stand.

**A molecule in no element has to be handed up alone beyond a guard.** S5a hands up elements only, so on 1,296
molecules a frame at rest leaves fine molecules to the scene's edge: 629 and 623 molecules are fine at some frame
after the third, fine oxygens stand 23.29 Å beyond the box, and a mean of 775 coarse molecules carry a force. With a lone
molecule handed up once no site of it is within one cell edge (6.2103 Å) of the box, at most 180 and 166 are ever
fine, none farther than 7.06 Å beyond the box, and a mean of 333 and 275 coarse molecules carry a force.

**The frame returns what it borrowed, on 1,296 molecules and on the walk.** 46 framed runs of 512 frames, 32 on
the slab and 14 on the slab tiled 3 × 3: none halts, every pair that left the force pass returned (973 to
35,947 pairs), no record is over its bar, and `|m_work|` with everything refined is at most `2.0e-11` kJ/mol
against `2.1e-6` or more on the slab and at most `4.8e-10` against `8.1e-5` or more on the tiled scene. A frame
that walks half, one and two slab sides in the 512 frames closes the same way.

**The price at 16 frames is the frame's own, at either size.** The ratio of M5 reads 0.44 to 0.60 with the far
field of 1,296 molecules and 0.44 to 0.54 on the slab under the same law with no guard; two unframed runs `1e-10` Å apart read
0.0000 there. The fine molecules of a frame at rest read 264.62 to 312.04 K against the unframed 296.72 K, and
those of a walking frame 292.77 to 301.76 K.

## What the patch adds to `Mirror`

- *The object's far mass and its rest.* Rule 2's object takes `M_coarse + mfar` as its mass and carries the far
  part's momentum; or it is held at rest, the impulse it is given summed and nothing of the coarse set moved.
- *A guard.* In the refresh a molecule in no element is handed up alone, as a composite of one, when it is not
  wanted fine and no site of it is inside the box widened by the guard. No element is born in a cell that holds a
  coarse molecule.
- *Scene 6 and room for it.* Every per-molecule array holds 1,296; the partition is `ncx × ncx × 4` cells of edge
  `L / ncx`; scene 6 is SCENE1's rows nine times, copy `t` moved by `(t mod 3, t div 3)·L/3` in x and y after its
  SHAKE. The record of pairs that left the force pass is a map (a table of 1,296² entries before).
- Accessors for the reads, and the example `level2_scratch`.

`slab.log` was printed before and after the second and third items were applied and is the same file byte for
byte: room for 1,296, the partition by `ncx` and the map move no number of the slab.

## The reads

A pair of numbers is the two positions of the frame, `(0.5, 0.5)` and `(0.25, 0.75)` of the slab's side, half
width a quarter of the slab's side (4.6577 Å); on the tiled scene the same two places in the middle copy. The
ratio is M5's over the molecules wholly inside the box at the start (18 and 20). The runs open the frame at the
first step; S5r's scripts take 64 single steps first, so `|m_work|` and `B` here differ from S5r's pins while the
ratio, the energy, the temperatures, the transitions and the skipped share at far mass 0 are S5r's.

### S1. The object's far mass, the frame at rest (`slab.log`)

| far mass | ratio at 16 frames | first frame at or above 1.0 | true energy's change (kJ/mol) | fine molecules (K) | transitions | pairs skipped | object's speed at the end (Å/ps) |
|---|---|---|---|---|---|---|---|
| 0 (S5r's rule 2) | 0.5208; 0.4550 | 401; 63 | −11.843; −7.720 | 291.20; 278.90 | 410; 653 | 23.9 %; 38.7 % | 1.630; 1.811 |
| 8 slabs | 0.5407; 0.4399 | none; 40 | −9.730; −7.509 | 288.70; 278.20 | 281; 538 | 46.8 %; 41.8 % | 0.0698; 0.0854 |
| the cube's | 0.5444; 0.4417 | 180; 58 | −7.420; −8.732 | 290.91; 297.36 | 111; 97 | 52.7 %; 41.3 % | `1.106e-36`; `2.351e-36` |
| the object at rest | 0.5444; 0.4417 | 180; 58 | −7.420; −8.732 | 290.91; 297.36 | 111; 97 | 52.7 %; 41.3 % | 0 |

The last two rows are one run twice: every reading and the state digest agree. The walls push on coarse
molecules, so with no far mass the object rides the wall's potential in z (it reaches 1.6 to 1.8 Å/ps); with the
far mass or at rest the momentum in all three axes, the object's share counted, holds to `1.6e-8` amu Å/ps.

### S2. The guard on the slab, frame and object at rest (`slab.log`)

| guard | ratio at 16 frames | first at or above 1.0 | fine molecules (K) | coarse molecules, mean | farthest fine oxygen beyond the box (Å) |
|---|---|---|---|---|---|
| 0 | 0.7490; 0.9776 | 137; 18 | 266.90; 263.48 | 127.5; 122.1 | 0.480; 0.801 |
| `e/2` = 3.105 Å | 0.5822; 0.4819 | 58; 37 | 281.94; 272.30 | 76.6; 77.5 | 3.886; 3.953 |
| none | 0.5444; 0.4417 | 180; 58 | 290.91; 297.36 | 104.8; 92.0 | 4.657; 4.826 |

A guard of 0 hands a molecule up as it leaves the box: the ratio at 16 frames rises to 0.75 and 0.98 and the fine
set cools by 30 K. A guard of `e` on the slab prints the unguarded run exactly: the widened box (4.66 + 6.21 Å)
is wider than half the side and holds every molecule. The guard is read at `e` and `2e` on the tiled scene.

### S3. The frame walks in +x on the slab (`slab.log`)

Half, one and two slab sides in the 512 frames, under rule 1, rule 2, and rule 2 with the object at rest and no
guard, guard 0 and guard `e/2` (the rows marked guard `e` reprint the unguarded rows, as in S2). No run of the 18
halts; `|m_work|` is `4.5e-13` to `1.5e-11` against `2.1e-6` to `1.2e-5`; the smallest oxygen-oxygen distance is
2.401 Å. With the object at rest and guard `e/2` the three walks make 322, 359 and 314 transitions, their fine
molecules read 293.86, 300.86 and 298.57 K, and no fine oxygen is farther than 4.61 Å beyond the box; with no
guard they make 1,762, 1,721 and 1,143. The ledger holds at most 14 rows a frame.

### S4. The slab tiled 3 × 3: 1,296 molecules, side 55.892949 Å (`tiled.log`)

Unframed: the true energy changes by −79.518 kJ/mol in 512 frames and the temperature over frames 17 to 512 is
296.72 K; two unframed runs `1e-10` Å apart read 0.0000 at 16, 32 and 64 frames, 0.2436 at 128, 0.5548 at 256,
0.8100 at 512. Frame and object at rest:

| guard | ratio at 16 | at 64 | at 512 | first at or above 1.0 | fine molecules, mean (most) | ever fine after frame 3 | farthest fine oxygen beyond the box (Å) | coarse molecules with a force, mean | fine molecules (K) | wholly inside (K) | true energy's change | pairs skipped |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| none | 0.5644; 0.4714 | 0.9769; 0.9314 | 1.0016; 0.9990 | 314; 70 | 71.4 (629); 81.1 (623) | 629; 623 | 23.288; 23.280 | 775.2; 775.9 | 312.04; 307.16 | 285.43; 282.15 | −67.287; −67.959 | 88.8 %; 87.7 % |
| `e/2` | 0.5900; 0.5019 | 0.9574; 1.0578 | 0.9332; 1.0049 | none; 41 | 62.1 (97); 58.7 (105) | 97; 105 | 3.922; 3.995 | 190.0; 163.7 | 279.29; 264.62 | 289.31; 253.01 | −16.953; −26.380 | 92.5 %; 93.2 % |
| `e` | 0.5481; 0.4426 | 0.9523; 0.8818 | 1.0311; 1.0469 | 88; 255 | 82.5 (180); 85.9 (166) | 180; 166 | 7.060; 7.005 | 332.6; 274.9 | 276.16; 296.62 | 262.20; 287.39 | −23.169; −25.425 | 88.7 %; 89.6 % |
| `2e` | 0.5638; 0.4653 | 0.9900; 1.0485 | 1.0364; 1.0217 | 302; 59 | 112.1 (336); 124.0 (337) | 336; 337 | 13.267; 13.106 | 692.6; 493.7 | 296.46; 284.28 | 305.92; 287.71 | −52.343; −50.904 | 84.0 %; 83.0 % |

In all eight `|m_work|` with everything refined is `2.9e-11` to `3.4e-10` against `3.3e-4` to `4.2e-4`; 25,532 to
28,320 pairs left and returned; the smallest oxygen-oxygen distance of a fine molecule is 2.413 Å; `p_x` and
`p_y`, the object's share counted, hold to `1.1e-7` amu Å/ps; the ledger holds at most 10 rows a frame.

Controls at the first position: rule 2 with no far mass and guard `e` reads 0.5202 at 16 frames, makes 1,838
transitions and closes at `4.7e-10` against `3.8e-4`; rule 1 with no guard reads 0.4690, skips 9.4 % of pairs,
leaves 1,197 coarse molecules with a force and 640 molecules ever fine, and closes at `8.2e-11` against `8.1e-5`.

The frame walks in +x, object at rest:

| walk in 512 frames | guard | ratio at 16 | first at or above 1.0 | transitions | fine molecules, mean (most) | ever fine after frame 3 | farthest fine oxygen beyond the box (Å) | fine molecules (K) | true energy's change |
|---|---|---|---|---|---|---|---|---|---|
| half a slab side | `e/2` | 0.5970 | 301 | 1,322 | 58.1 (97) | 119 | 4.187 | 292.77 | −11.629 |
| half a slab side | `e` | 0.5582 | 59 | 1,803 | 77.5 (179) | 200 | 7.064 | 301.76 | −11.471 |
| one slab side | `e/2` | 0.6008 | 137 | 1,391 | 54.1 (97) | 147 | 3.982 | 300.83 | +0.126 |
| one slab side | `e` | 0.5492 | 57 | 1,609 | 67.2 (182) | 227 | 7.125 | 294.12 | −8.557 |

## What the reads settle for the stake

1. *The object.* At the cube's mass the object is at rest to the bit, so the cube's form of rule 2 holds the
   coarse set still and sums the impulse given to it. A finite far mass is the same law with a moving object.
2. *The guard.* One cell edge: the ratio at 16 frames equals the unguarded law's within 0.03 at both positions,
   and the fine set is bounded (at most 182 of 1,296 molecules, 7.13 Å beyond the box). Half an edge costs 0.04
   to 0.06 of the ratio and reads the fine set of a frame at rest 17 and 32 K low.
3. *The reach.* With guard `e` every molecule that is ever fine has its oxygen within `4.66 + 7.13` Å of the
   focus in x and y and every molecule it meets within 7.9144 Å more: 19.7 Å, under half the tiled scene's side
   (27.9 Å) and over half the slab's (9.3 Å). The minimum image on the scene of 3 × 3 slabs then never wraps a
   pair that is evaluated, and on the slab it does.
4. *The work.* With the object at rest a pair of two coarse molecules is never evaluated and never changes, so a
   force pass that visits only pairs with a molecule that is fine now or was at the last pass visits every pair
   the full pass evaluates, in the same order.

## Not read

A kernel: no WebAssembly text holds any of this. The cost of a step. A third position, a longer run, a scene
tiled in z, or a walk longer than the tiled scene's reach. A composite carried without its members: every one of
the 1,296 molecules is in memory in every run here. The temperature of the fine set has no derived bar.

A first tiled run placed the box's centre in z at nine times the mean height (a helper divides by 144 whatever
the count); it was stopped part-way and its numbers are not banked.

## Replay

From the repository root, on a clean tree:

```
git apply engine/kernel/s5r_runs/level2_scratch/level2_scratch.patch
cd engine && cargo run --release -p holon-kernel-ref --example level2_scratch
cargo run --release -p holon-kernel-ref --example level2_scratch -- tiled
git checkout -- crates/holon-kernel-ref/src/water5.rs
rm crates/holon-kernel-ref/examples/level2_scratch.rs
```

The first command prints `slab.log`, the second `tiled.log` (the seconds at each run's end differ by machine). No
pin writer is run with the patch applied.
