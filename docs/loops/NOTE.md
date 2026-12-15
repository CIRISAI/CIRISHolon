# The cell and its loops: what the page draws

`docs/loops/index.html` loads `loops-math.js` (the mathematics) and `loops-app.js` (the four scenes). `build.mjs` writes
`loops-one-file.html`, the same page in one file. No network request. `selftest.mjs` loads `loops-math.js` unchanged;
`selftest.out` is its output, 40 lines ok.

## The four scenes and the Lean behind each

| scene | what is drawn | record |
|---|---|---|
| the cell | the forward piece's places, half-cells: `000 100 110 112 122 222 \| 232 233 433 434 444 \| 445 545 565 665 666`; each frame corner, edge middle, face middle, through the centre, face middle, edge middle, corner | `StraightLine.frame`, `beat`, `hop`, `Spin` (the forward part moves `n` half-cells ahead) |
| the cell | three cells in a row on the corner line, the axes turned one place each frame | `StraightLine.frame_turn`, `ForcedThree` |
| the cell | the stops round a cell's centre: cube (8 corners), cuboctahedron (12 edge middles), octahedron (6 face middles) | the places above, by kind |
| the cell, every way | places after each step `2 4 8 12 18 24 48 80 100 125 150 180 252 294 343`; after one frame 14 places: 8 corners (1/8 unturned, 1/8 turned about x, together), 4 edge middles (1/4, about y), 2 face middles (1/2, about z) | `conformance/unify/lorentz3c_runs/geometry/NODES.md`, finding 1 (`F = C_a C_b C_c - i [...]`) |
| six ways | each step `exp(-i n k_a sigma_a / 2) = e^{-i n k_a/2} P(+a) + e^{i n k_a/2} P(-a)`; a way is a walk on the octahedron's six points; the sum of the 32,768 ways is the product of the fifteen turns (`1.4e-15`) and equals `OrderBlind.beat` (`0`) | `OrderBlind.rot`, `beat`, `walkH` |
| six ways | the read's line: colour corner = middle of the face `(+x, +y, +z)`; middle axis = the point `+y` | `ClosedGroup.colour`, `EndToEnd.middleAxis` |
| slow ways | the 36 nodes, beat `+1` on 14 and `-1` on 22 (`8.9e-16`): light `+`; octahedra at `pi/3` `-`, `2 pi/3` `+`; cube `(pi/2)^3` = tetrahedron `+` and tetrahedron `-`; tetrahedra at `theta`, `pi - theta` `-` (`sin theta = 1/phi`); zone face middles `-`, edge middles `+`, corner `-`; the tetrahedron's group (24) keeps every sign, `k -> -k` changes 16 | `NODES.md`, `NoLogAtOne.rep`, `orbitM`, `gs`, `gc` |
| the ball | as before, with the octahedron inside: each arc turns about one of its three axes | `ClosedGroup.turnAbout`, `Read.read`, `ReadLeak.leak`, `ClosedGroup.lossChance_eq`, `CompoundKeep.Kb`, `StraightLine.share`, `NuStep9.mirror_share`, `PairLine.weight_is_first_power` |

## Drawn with no theorem on the record behind it

- **B.** Down the corner line, each frame draws two opposite triangles of signed area `+-sqrt(3)/4`, one each way round;
  the beat draws all six once, alternating `+ - + - + -`. The triangles fill the hexagon of the cell's corner eighth
  (radius one half-cell); the whole cell's outline is the hexagon twice as wide. An edge seen down the line is
  `sqrt(2/3) = 0.816497` of its length.
- **C, the cancellation.** After one beat the thing is on 336 of 343 places; the start holds `0`: 512 ways come home,
  128 at each of 1, 3, 5 and 7 eighths of a turn, and they add to the zero matrix.
- **D.** Each way closed over a repeating beat has size `2^-7.5` and turns by minus half the solid angle it goes round
  (`4.0e-15` on all 32,768): one eighth of a circle for each face of the octahedron, an odd count from `-17` to `+25`.
  The forward piece goes once round the face whose middle is colour's axis: trace `(1 - i)/256`, minus one eighth. The
  steps in reverse order go round it the other way, plus one eighth. Another lane is writing the Lean file for D.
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
