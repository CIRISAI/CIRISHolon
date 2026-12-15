# The cell and its loops: what the page draws

`docs/loops/index.html` loads `loops-math.js` (the mathematics) and `loops-app.js` (the four scenes). `build.mjs` writes
`loops-one-file.html`, the same page in one file. No network request. `selftest.mjs` loads `loops-math.js` unchanged;
`selftest.out` is its output, 40 lines ok.

## The four scenes and the Lean behind each

| scene | what is drawn | record |
|---|---|---|
| the cell | the forward piece's places, half-cells: `000 100 110 112 122 222 \| 232 233 433 434 444 \| 445 545 565 665 666`; each frame corner, edge middle, face middle, through the centre, face middle, edge middle, corner | `CubeWalk.frame_in_cell`; `StraightLine.frame`, `hop`, `Spin` |
| the cell | three cells in a row on the corner line, the axes turned one place each frame | `CubeWalk.beat_three_cells`; `ForcedThree.frame_spans_three_cells` |
| the cell | the stops round a cell's centre: cube (8 corners), cuboctahedron (12 edge middles), octahedron (6 face middles) | `CubeWalk.frame_in_cell` (count of odd coordinates `0, 1, 2, [3], 2, 1, 0`) |
| the cell, every way | places after each step `2 4 8 12 18 24 48 80 100 125 150 180 252 294 343`; after one frame 14 places: 8 corners (1/8 unturned, 1/8 turned about x, together), 4 edge middles (1/4, about y), 2 face middles (1/2, about z) | `CubeWalk.frame_fourteen`, `frame_spread`, `frame_shares`; `NODES.md`, finding 1 |
| six ways | each step `exp(-i n k_a sigma_a / 2) = e^{-i n k_a/2} P(+a) + e^{i n k_a/2} P(-a)`; a way is a walk on the octahedron's six points; the sum of the 32,768 ways is the product of the fifteen turns (`1.4e-15`) and equals `OrderBlind.beat` (`0`) | `CubeWalk.substep_two_ways`, `toMat_wave`, `back_and_forth`; `OrderBlind.beat` |
| six ways | each way closed over a beat: size `2^-7.5`, an odd count of eighths, on all 32,768; the forward piece trace `(1 - i)/256`, the reverse order `(1 + i)/256` | `CubeWalk.odd_eighths`, `front_eighth` |
| the cell, down the corner line | each frame two opposite triangles; the beat's six fill the hexagon of the cell's corner eighth, alternating in sense | `CubeWalk.hexagon_six`, `hexV_corner_eighth` |
| six ways | the read's line: colour corner = middle of the face `(+x, +y, +z)`; middle axis = the point `+y` | `ClosedGroup.colour`, `EndToEnd.middleAxis` |
| slow ways | the 36 nodes, beat `+1` on 14 and `-1` on 22 (`8.9e-16`): light `+`; octahedra at `pi/3` `-`, `2 pi/3` `+`; cube `(pi/2)^3` = tetrahedron `+` and tetrahedron `-`; tetrahedra at `theta`, `pi - theta` `-` (`sin theta = 1/phi`); zone face middles `-`, edge middles `+`, corner `-`; the tetrahedron's group (24) keeps every sign, `k -> -k` changes 16 | `NODES.md`, `NoLogAtOne.rep`, `orbitM`, `gs`, `gc` |
| the ball | as before, with the octahedron inside: each arc turns about one of its three axes | `ClosedGroup.turnAbout`, `Read.read`, `ReadLeak.leak`, `ClosedGroup.lossChance_eq`, `CompoundKeep.Kb`, `StraightLine.share`, `NuStep9.mirror_share`, `PairLine.weight_is_first_power` |

## Drawn with no theorem on the record behind it

- Each way's turn is minus half the solid angle it goes round on the octahedron, one eighth of a circle a face: checked
  on all 32,768 ways to `4.0e-15` (`selftest.mjs`, D). The rule is Pancharatnam's and Bargmann's, credited in
  `conformance/unify/CUBE_WALK.md`. `CubeWalk.odd_eighths` proves the size and the odd count; the face count is the
  run.
- The cancellation at home: after one beat the start holds `0`; 512 ways come home, 128 at each of 1, 3, 5 and 7
  eighths, adding to the zero matrix. Run by a host; its theorem (`home_cancels`) is its lane's.
- The ball's patch and the corners' solid; the bright bands at axes other than the colour corner; the read's keep as
  `1 - lam` when walking with the read.

## What the picture shows

1. The 15 steps trace a cube: one frame goes corner to opposite corner of one cell, through its centre, and the beat
   crosses three cells on the corner line.
2. The arrow's 15 steps trace an octahedron: every step lands on one of its six points, and the forward piece goes once
   round one face, the face whose middle is the colour corner.
3. Seen down the corner line, the beat's six triangles turn in alternation, three each way.
4. In wave numbers, the walk's own nodes form the same solids: octahedra, a cube split into two tetrahedra, and two
   golden tetrahedra, with the tetrahedron's symmetry and not the cube's.
