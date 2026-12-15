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

**Home cancels (`home_cancels`, theorem).** After a beat, the amplitude to be back where it started is exactly
zero. Each frame is fourteen places carrying Gaussian-integer matrices over `8` (`kern`): the 8 corners carry
`1 - ε_a σ_a`, the 4 edge middles `-2 ε_b σ_b`, the 2 face middles `-4 ε_c σ_c`. Lean ties each frame's places to
its closed form, the axes turned one place a frame (`frame_one_closed`, `frame_two_closed`, `kern_is_frame`,
`frames_are_kerns`), writes the beat as the sum over the `14^3 = 2744` triples of places (`product_expand`), and
adds the triples whose places sum to zero by kernel computation: the zero matrix (`home_coeff_zero`, `decide`, a
few seconds). The host reads the same on the 32,768 half-cell paths (`cube_walk_host.out`, line 1: 512 closed
paths, the zero matrix).

**The nodes have the tetrahedron's symmetry, not the cube's.** The tetrahedron's group of 24 (the turns of the
axes and the even sign changes) keeps the beat's sign at every one of the record's 36 nodes, and `k -> -k` changes
it at 16 of them (`lorentz3c_runs/geometry/NODES.md`, finding 5; the loops page's self-test, line E). The beat
run backward is the beat at `-k` inverted, so the reversed order gives the mirror node set.

The loops page's self-test (`docs/loops/selftest.mjs`, on the loops lane) holds each fact above as an exact check,
and ties the product of the fifteen turns to `OrderBlind.beat` to `1e-14`.

## Plants

Ten copies in the scratch directory, each with one headline statement made false and the namespace renamed; Lean
refuses every one: the odd-count list `[0, 1, 2, 3, 1, 0]` (Cell), a triangle's area `-1` (Hex), one outline
corner of the corner eighth moved to two half-cells (Eighth), the forward part's phase put on `P(-a)` (Sub), `1/4`
for back and forth (Back), the front's trace `(1 + i)/256` (Front), `t^4 = +(1/2)^30` (Odd), the last component of
frame 0 a cosine (Four), a face middle's coefficient `-3` in place of `-4` (Kern: `kern_is_frame` fails), the home
coefficient claimed to be the identity (Home: `decide` proves it false).

## Prior art and convergent findings

`PRIOR_ART.md` read for it: C1 (the walk itself, its band and bound: Cedzich, Joye, Werner and Werner,
arXiv:2408.02108), C3 (the Weyl walks: Bialynicki-Birula, hep-th/9304070; D'Ariano and Perinotti, arXiv:1306.1934),
C5 (the turned frames), C44 (D'Ariano and Perinotti's Dirac automaton). Feynman's checkerboard has no row on main.
Searched again, in general physics terms.

- **The step as a spin projector, a fixed factor a bend: Foster and Jacobson, the closest convergent finding.**
  "Spin on a 4D Feynman Checkerboard", arXiv:1610.01142 (2016): the Weyl equation on a time-diagonal hypercubic
  lattice with null faces; a right-handed step's amplitude is proportional to the spin projector along the step,
  a left-handed step's to the orthogonal projector, so a path's amplitude is a product of projectors; a path of
  `N` steps, `B` bends and `T` net right-minus-left bends carries `i^(±T) 3^(-B/2) 2^(-N)`. Read: the abstract, the
  introduction and excerpts of the ar5iv text; the derivation itself not read. "Propagating spinors on a
  tetrahedral spacetime lattice", hep-th/0310166 (2003): a path of `N` steps
  and `B` bends carries `±(1/2)^N (i/sqrt 3)^B`; read: abstract. **What it holds of ours:** statement 2
  (`substep_two_ways`, the step as `e^{∓iθ} P(±a)`, a history as a product of projectors) and statement 4 in kind
  (each bend a fixed size times a root of one; ours `1/sqrt 2` between the cube's axes, theirs `1/sqrt 3`).
  **What it does not hold:** the cube's stops and the corner-to-corner frame (statement 1), the hexagon
  (statement 7), the cancellation at home (statement 6), and the odd count of eighths for this beat, which is the
  five `x y` neighbours of its closed axis cycle (statement 4's number), nor the frame's fourteen places
  (statement 5).
- **The phase of a closed chain of projections.** Read through secondary sources (Resource Letter GPP-1,
  quant-ph/9702011; arXiv:1107.5447, excerpts): the product of overlaps around a closed chain of states (the
  Bargmann invariant) has as its phase the geometric phase, half the solid angle of the geodesic polygon for spin
  one half. `proj_chain` and `closed_trace` are that invariant for this walk; `odd_eighths` reads its fourth
  power. **Convergent finding, credited.** That each history's turn is minus half its solid angle on the
  octahedron is read by host to `1e-15` (the loops self-test, line D) and is not stated in Lean. The records
  opened:
  - S. Pancharatnam, "Generalized theory of interference, and its applications. Part I. Coherent pencils",
    Proc. Indian Acad. Sci. A 44, 247-262 (1956), doi:10.1007/BF03046050 (the Indian Academy's repository record
    and the publisher's record, by search).
  - V. Bargmann, "Note on Wigner's theorem on symmetry operations", J. Math. Phys. 5, 862-868 (1964),
    doi:10.1063/1.1704188 (the bibliographic record, by search).
  - M. V. Berry, "Quantal phase factors accompanying adiabatic changes", Proc. R. Soc. Lond. A 392, 45-57 (1984),
    JSTOR 2397741 (the bibliographic record, by search).
- **The cube's characteristic simplex.** Coxeter, *Regular Polytopes*, §7.9 (not opened); the orthoscheme from a
  corner through an edge centre and a face centre to the solid centre, read in the encyclopedia entry on Schläfli
  orthoschemes and an excerpt of arXiv:1701.06757. `frame_in_cell`'s first half runs along that simplex's three
  right-angled edges; the second half is its image through the centre. **Convergent finding, credited.**
- **Feynman's checkerboard.** R. P. Feynman and A. R. Hibbs, *Quantum Mechanics and Path Integrals*
  (McGraw-Hill, New York, 1965), Problem 2-6, pp. 34-36, as the encyclopedia entry and arXiv:1710.11123 cite it
  (the book not opened): a particle stepping left or right at light's speed, a factor `i m ε` at each reversal,
  the sum giving the 1+1 Dirac propagator. T. Jacobson and L. S. Schulman, "Quantum stochastics: the passage from
  a relativistic to a non-relativistic path integral", J. Phys. A 17, 375-383 (1984),
  doi:10.1088/0305-4470/17/2/023 (bibliographic record and abstract): the checkerboard's sums in closed form and
  its non-relativistic limit. Ord, Front. Phys. 2023, doi:10.3389/fphy.2023.1286030 (abstract). The octahedron
  walk is a three-dimensional path sum of this family.

## Proposed `PRIOR_ART.md` rows (unnumbered: the landing lane numbers them, next free after C95)

```
| next free | The walk's step as the spin projector along it, so a history is a walk on the octahedron `±x, ±y, ±z` and a product of projectors, each turn between two axes `1/sqrt 2` times a root of one (`lean/CIRISHolon/CubeWalk.lean`, `substep_two_ways`, `ov4_01` to `ov4_21`) | Foster and Jacobson, "Spin on a 4D Feynman Checkerboard", arXiv:1610.01142 (2016): a step's amplitude the spin projector along it, a path `i^(±T) 3^(-B/2) 2^(-N)`; Foster and Jacobson, "Propagating spinors on a tetrahedral spacetime lattice", hep-th/0310166 (2003): `±(1/2)^N (i/sqrt 3)^B` | **Convergent finding, credited.** The projector rule and a fixed factor a bend are theirs. Theirs does not hold the cube's stops, the hexagon, the cancellation at home, or the odd count of eighths for this beat | abstract, introduction and ar5iv excerpts (1610.01142); abstract (hep-th/0310166) |
| next free | The trace of a history closed over the beat is the product of neighbours' overlaps; `t^4 = -(1/2)^30` on all 32,768 histories (`CubeWalk.proj_chain`, `odd_eighths`) | S. Pancharatnam, "Generalized theory of interference, and its applications. Part I. Coherent pencils", Proc. Indian Acad. Sci. A 44, 247-262 (1956); V. Bargmann, "Note on Wigner's theorem on symmetry operations", J. Math. Phys. 5, 862-868 (1964); M. V. Berry, "Quantal phase factors accompanying adiabatic changes", Proc. R. Soc. Lond. A 392, 45-57 (1984): the invariant of a closed chain of states and its geometric phase | **Convergent finding, credited.** The invariant and its phase are theirs | bibliographic records opened; content read through a secondary source (Resource Letter GPP-1, quant-ph/9702011) |
| next free | A frame's forward piece runs corner, edge middle, face middle, centre, and on to the opposite corner (`CubeWalk.frame_in_cell`) | Coxeter, *Regular Polytopes*, §7.9: the characteristic simplex (orthoscheme) of the cube | **Convergent finding, credited.** The simplex is Coxeter's; ours is that one frame traces it and its image through the centre | read through the encyclopedia entry and an excerpt of arXiv:1701.06757; Coxeter not opened |
| next free | The walk's histories as a three-dimensional path sum, each turn with its factor (`CubeWalk.lean`, sections 3 to 5) | Feynman and Hibbs, *Quantum Mechanics and Path Integrals* (McGraw-Hill, 1965), Problem 2-6: the 1+1 checkerboard, a factor `i m ε` a reversal; Jacobson and Schulman, J. Phys. A 17, 375-383 (1984): its sums in closed form and its non-relativistic limit | **Convergent finding, credited.** The path sum with a factor a turn is Feynman's | Feynman and Hibbs through the encyclopedia entry and arXiv:1710.11123; Jacobson and Schulman, bibliographic record and abstract |
```
