# CUBE-WALK: the fifteen steps on a cube, and the turns on an octahedron

File: `lean/CIRISHolon/CubeWalk.lean` (zero errors, no `sorry`, no new axioms; checked alone with
`lake env lean`). It reads `StraightLine`'s `frame`, `beat`, `rot`, `tmul` and `wave`, and
`ForcedThree.frame_spans_three_cells`, as they stand. No hypothesis of an earlier file is discharged.
Host: `cube_walk_host.mjs` beside this note, output `cube_walk_host.out`.

## In plain words, smallest first

**A frame is one cell's long diagonal (`frame_in_cell`, theorem).** Follow the part of a thing that rides
forward on every step. In one frame it starts at a corner of a cell, steps to the middle of an edge, then to
the middle of a face, passes through the centre of the cell, and goes on to the middle of a face, the middle of
an edge and the opposite corner. Counting odd coordinates in half-cells: `0, 1, 2, [3], 2, 1, 0`. The second half
is the first half turned through the cell's centre. The first half runs along three edges at right angles, from
a corner to the centre: that is the cube's characteristic simplex (corner, edge middle, face middle, centre).

**Three frames cross three cells (`beat_three_cells`, theorem).** Each frame ends one cell further along
`(1, 1, 1)`, so the beat crosses three cells on the long diagonal. The count of six half-cells a frame is
`ForcedThree.frame_spans_three_cells`.

**Seen down the diagonal, a hexagon (`hexagon_six`, theorem).** Look along `(1, 1, 1)`: a cube is a hexagon.
Each frame draws two triangles of equal and opposite signed area. The beat's six triangles are the six slices of the
hexagon that outlines the cell's corner eighth (the cube half a cell wide at the frame's starting corner), each
slice once, the sense alternating around it. That hexagon is half as wide as the whole cell's outline
(`hexV_corner_eighth`: radius one half-cell against two, in the projection).

**A step goes two ways (`substep_two_ways`, theorem).** On a wave, a step along an axis is a turn about that
axis. It splits into a part that rides forward, `P(+a) = (1 + σ_a)/2`, with phase `e^{-iθ}`, and a part that
rides back, `P(-a)`, with phase `e^{+iθ}`, `θ = n k_a / 2` for a hop of `n` half-cells. `toMat` carries the spine's
turns to two-by-two matrices and keeps products (`toMat_mul`, `toMat_wave`). So a history is a choice of sign at
each step: a walk on the six corners `±x, ±y, ±z` of an octahedron.

**Back and forth halves (`back_and_forth`, theorem).** `P(a,s) P(b,t) P(a,s) = (1/2) P(a,s)` whenever `a ≠ b`.

**The front turns one eighth of a circle (`front_eighth`, theorem).** Each frame of the forward piece is
`(1/4) P` of its first axis, so the beat is `(1/64) P(+z) P(+y) P(+x)`. Its trace is `(1 - i)/256`: size
`2^-7.5`, one eighth of a circle. The steps in reverse order give
`(1 + i)/256`, the other way.

**Every history turns an odd number of eighths (`odd_eighths`, theorem).** For each of the `2^15 = 32,768`
sign histories, the trace `t` of its product closed over the beat has `t^4 = -(1/2)^30`: size `2^-7.5`, and an odd
count of eighths of a circle. The proof is structural. A closed chain of projections has trace equal to the
product of the overlaps of neighbours (`proj_chain`, `closed_trace`). An overlap of two different axes is
`1/sqrt 2` times a fourth root of one, unless the two axes are `x` and `y`, where it is an odd eighth
(`ov4_01`, `ov4_10`; the rest `ov4_02` to `ov4_21`). The beat never repeats an axis twice in a row, and its closed
cycle of axes `x y z y x y z x z y z x y x z` has five `x y` neighbours: `(-1)^5`. The host counts the same,
32,768 of 32,768.

**After one frame, fourteen places (`frame_fourteen`, `frame_fourteen_matrix`, `frame_spread`,
`frame_shares`, theorems).** On a wave of `k` a cell, frame 0 is `C_a C_b C_c - i [C_b C_c S_a σ_a + C_c S_b σ_b +
S_c σ_c]`, `C = cos k`, `S = sin k`: the record's closed form (`lorentz3c_runs/geometry/NODES.md`, finding 1),
now proved from the spine's `wave`. Split into waves, the 8 corners together hold `1/8` unturned and `1/8` turned about `a`,
the 4 edge middles together `1/4` turned about `b`, and the 2 face middles together `1/2` turned about `c`:
`1/8 + 1/8 + 1/4 + 1/2 = 1` (coefficients of size `1/8`, `1/4`, `1/2` at each place). The host reads 14 places holding something, `1/4` on the corners, `1/4` on the edge middles, `1/2` on the
face middles.

**Home cancels (`home_cancels`, run).** After a beat, the amplitude to be back where it started is exactly zero:
the 512 histories that close cancel. The host enumerates them in exact Gaussian integers (`cube_walk_host.out`,
line 1: the zero matrix, 343 places reached). A Lean proof needs the zone average of the beat's trigonometric
polynomial, or the path sum evaluated in a computable ring; that is the one run owed to make it a theorem.

**The nodes have the tetrahedron's symmetry, not the cube's.** The tetrahedron's group of 24 (the turns of the
axes and the even sign changes) keeps the beat's sign at every one of the record's 36 nodes, and `k -> -k` changes
it at 16 of them (`lorentz3c_runs/geometry/NODES.md`, finding 5; the loops page's self-test, line E). The beat
run backward is the beat at `-k` inverted, so the reversed order gives the mirror node set.

The loops page's self-test (`docs/loops/selftest.mjs`, on the loops lane) holds each fact above as an exact check,
and ties the product of the fifteen turns to `OrderBlind.beat` to `1e-14`.
## Plants

Seven copies (and an eighth) in the scratch directory, each with one headline statement made false and the namespace renamed;
Lean refuses every one: the odd-count list `[0, 1, 2, 3, 1, 0]` (Cell), a triangle's area `-1` (Hex), the
forward part's phase put on `P(-a)` (Sub), `1/4` for back and forth (Back), the front's trace `(1 + i)/256`
(Front), `t^4 = +(1/2)^30` (Odd), the last component of frame 0 a cosine (Four); and an eighth plant for
`hexV_corner_eighth`, one outline corner moved to two half-cells (Eighth).

## Prior art and convergent findings

`PRIOR_ART.md` read for it: C1 (the walk itself, its band and bound: Cedzich, Joye, Werner and Werner,
arXiv:2408.02108), C3 (the Weyl walks: Bialynicki-Birula, hep-th/9304070; D'Ariano and Perinotti, arXiv:1306.1934),
C5 (the turned frames), C44 (D'Ariano and Perinotti's Dirac automaton). Feynman's checkerboard has no row in
`PRIOR_ART.md` on main. Searched again, in general physics terms:

- **The step as a spin projector: Foster and Jacobson.** "Spin on a 4D Feynman checkerboard", arXiv:1610.01142
  (2016; abstract opened): the Weyl equation on a hypercubic lattice, the amplitude of a step proportional to the
  spin projector along the step's direction, so displacement amplitudes are spin transition amplitudes. That is
  `substep_two_ways` and the walk on the octahedron. **Convergent finding, credited.** Their earlier "Propagating
  spinors on a tetrahedral spacetime lattice", hep-th/0310166 (2003; abstract opened): a path of `N` steps and
  `B` bends carries `±(1/2)^N (i/sqrt 3)^B`, a fixed factor a bend. Ours is the same kind of rule on the cube's
  axes: each turn between two axes carries `1/sqrt 2` and a fourth or eighth root of one (`ov4_*`).
- **The phase of a closed chain of projections.** Pancharatnam (1956), Bargmann (1964), Berry (1987): the phase
  of the product of overlaps around a closed chain of states (the Bargmann invariant) is the geometric phase,
  half the solid angle of the geodesic polygon on the sphere for spin one half. Read through secondary
  sources only: Resource Letter GPP-1, quant-ph/9702011; "Bloch sphere representation of three-vertex geometric
  phases", arXiv:1107.5447; Phys. Rev. A 81, 012104 (2010) (search excerpts). `proj_chain` and `closed_trace` are
  the Bargmann invariant written for this walk; `odd_eighths` reads its fourth power. **Convergent finding,
  credited.** That each history's turn is minus half the solid angle it encloses on the octahedron is checked by
  host to `1e-15` and is not stated in Lean.
- **The cube's characteristic simplex.** Coxeter, *Regular Polytopes*, §7.9; the orthoscheme `A0 A1 A2 A3` from a
  corner through an edge centre and a face centre to the solid centre, as in arXiv:1701.06757 (excerpt) and the
  encyclopedia entry on Schläfli orthoschemes (opened). `frame_in_cell`'s first half runs along that simplex's
  three right-angled edges; the second half is its image through the centre. **Convergent finding, credited.**
- **Feynman's checkerboard and path sums with a factor a turn.** Feynman's 1+1 checkerboard (encyclopedia entry
  opened); Ord, "The Feynman chessboard model in 3 + 1 dimensions", Front. Phys. 2023, doi:10.3389/fphy.2023.1286030
  (abstract opened); path counting for discrete-time walks, Konno, arXiv:1102.5587 (abstract opened). The
  octahedron walk is a three-dimensional path sum of this family.

## Proposed `PRIOR_ART.md` rows

```
| C70 | The walk's step as the spin projector along it, so a history is a walk on the octahedron `±x, ±y, ±z`, and each turn between two axes carries `1/sqrt 2` times a root of one (`lean/CIRISHolon/CubeWalk.lean`, `substep_two_ways`, `ov4_01` to `ov4_21`) | Foster and Jacobson, "Spin on a 4D Feynman checkerboard", arXiv:1610.01142 (2016); Foster and Jacobson, "Propagating spinors on a tetrahedral spacetime lattice", hep-th/0310166 (2003): a factor `i/sqrt 3` a bend | **Convergent finding, credited.** The projector rule and a fixed factor a bend are theirs; ours is the rule on the beat's cube axes, and its consequences proved in Lean | abstracts only |
| C71 | The trace of a history closed over the beat is the product of neighbours' overlaps; `t^4 = -(1/2)^30` on all 32,768 histories (`CubeWalk.proj_chain`, `odd_eighths`) | Pancharatnam (1956); Bargmann, J. Math. Phys. 5, 862 (1964); Berry, J. Mod. Opt. 34, 1401 (1987): the Bargmann invariant and its phase, half the geodesic polygon's solid angle | **Convergent finding, credited.** The invariant and its geometric phase are theirs | secondary sources only (quant-ph/9702011, arXiv:1107.5447) |
| C72 | A frame's forward piece runs corner, edge middle, face middle, centre, and on to the opposite corner (`CubeWalk.frame_in_cell`) | Coxeter, *Regular Polytopes*, §7.9, the characteristic simplex (orthoscheme) of the cube | **Convergent finding, credited.** The simplex is Coxeter's; ours is that one frame traces it and its image through the centre | encyclopedia entry and arXiv:1701.06757 excerpt; Coxeter not opened |
```

Bargmann's and Berry's journal details in row C71 are from memory: check them against the papers before the row
lands.
