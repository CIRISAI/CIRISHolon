# BARRINGTON-1 results: the commutator of two frames is an AND gate

Stake `BARRINGTON1_STAKE.md` (frozen at 59f0b2ce, committed alone before the code, reviewed once;
the reviewer's checks were at a half-turn angle of 0.37 and one random momentum off the grid).
Code `engine/crates/holon-closure/src/frames_exact.rs` and
`engine/crates/holon-closure/examples/barrington1.rs` (be362cc6). Output `BARRINGTON1_RUN.txt`.
Run 2026-12-04, exact arithmetic, 49 seconds. G1 to G3 hold, P1 to P3 hold, the plant is caught:
outcome A.

## The result

**Two frames of the walk that do not commute make an AND gate, exactly. With it, frames of the
walk's grid run the complete NAND tree of depth `d` on one two-component thing in `6 * 4^d - 5`
frames. Checked on every input to depth 4 (65,536 inputs, 1,531 frames) and on 65,538 inputs at
depth 5 (6,139 frames): every value is `c` where the formula is true and `1` where it is false.**

The three frames, on the 32-grid:

| | mode | what it is |
|---|---|---|
| `a` | `(8, 0, 0)` | a half-turn about the first axis, `-i s1` |
| `x` | `(0, 0, 2)` | an eighth-turn about the third axis |
| `y` | `(0, 4, 0)` | a quarter-turn about the second axis |

`b = x a x^-1` is the half-turn about the axis 45 degrees from the first. The commutator
`c = a b a^-1 b^-1` is the half-turn about the third axis, `i s3`, the frame at `(0, 0, 24)`, and
`c = y a y^-1`. So the commutator of two half-turns is again a half-turn of the same kind, and the
step repeats at every depth.

## The control and the plant

| | read |
|---|---|
| 4-grid | 8 distinct frames; they generate a group of order 8; derived series `8, 2, 1`; no triple |
| plant, `x` a quarter-turn | the commutator is `-1`; P1 fails; the depth-1 program fails |

## Reported, not staked

| grid | distinct frames | pairs `(a, b)` that close | first triple `(a, x, y)` |
|---|---|---|---|
| 8 | 80 | 16 | `(0,2,1)`, `(3,1,1)`, `(0,0,2)` |
| 16 | 800 | 688 | `(0,0,4)`, `(0,1,0)`, `(0,4,6)` |
| 32 | 7,232 | not searched | the staked one |

The 8-grid was the unknown, and it holds triples. So among the grids of 4, 8, 16 and 32 modes the loop
closes from the 8-grid up and cannot close on the 4-grid.

## What it says

One two-component thing, moved by frames of the walk chosen from outside, computes every formula
of logarithmic depth, by the standard reduction from such formulas to trees of NAND gates. That
is the class NC1. It sits inside P, and a product of 2 by 2 matrices is itself computed in
polynomial time, so these programs never leave P. Non-commutation is what lifts them from modular
counting to all of NC1. It does not reach NP, and this result does not bear on P against NP.

A program needs something outside the thing to set which mode's frame is applied at each step.
The walk left alone at one mode applies powers of one frame, and those commute.

## Credit

A convergent finding. Barrington (1989) is the theorem. Ablayev, Moore and Pollett (2002, arXiv
quant-ph/0201139) showed that polynomial-length programs on a single qubit recognise every NC1
language exactly. Ours: the walk's own frames on its own grid do it, with half-turns and an
eighth-turn, from the 8-grid up.

## What comes next is held

The next step, a controller inside the walk so that a program runs with nothing outside it
choosing the frames, is held by the research lead's decision of 4 December 2026. It is not
staked and nothing toward it is built. It leads toward computing at scale, which falls under the
same review as other held capabilities.
