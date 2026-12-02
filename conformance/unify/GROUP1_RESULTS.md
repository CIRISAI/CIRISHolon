# GROUP1 results: which gauge group does the walk select?

Stake: `GROUP1_STAKE.md` (with its dated amendment of two plants, committed before the final run). Code:
`engine/crates/holon-unify/src/group.rs`. Tests: `engine/crates/holon-unify/tests/group.rs`, 24 tests, all
passing (about 80 s in release; the tables print with `-- --nocapture`). Exact integers, zero dependencies.

## The hits, and the smallest group

Of the 132 irreducible representations of dimension 2 to 32 of the 30 compact simple Lie algebras of rank at most 8 that were searched, 29 of which have one (E7 has none below 56; E8, the thirty-first, has none below 248 and was not searched)
(A1 to A8, B2 to B8, C3 to C8, D4 to D8, E6, E7, F4, G2), 52 are complex (chiral), 50 real and 30 pseudoreal.
Only **4** of the 52 complex representations have zero cubic anomaly, and those 4 are the hits. Each holds one
generation, and each is a generation of the SU(3) x SU(2) x U(1) in every regular embedding searched.

| group | representation | dim | content under SU(3) x SU(2) x U(1) | class |
|---|---|---:|---|---|
| SO(10) | 16 = [0,0,0,0,1] | 16 | `Q, u^c, d^c, L, e^c` (`6Y = 1, -4, 2, -3, 6`) and one singlet with `6Y = 0` | EXACT+nu: one generation and the right-handed neutrino |
| SO(10) | 16bar = [0,0,0,1,0] | 16 | the conjugate generation, `3 <-> 3bar`, `Y -> -Y` | EXACT+nu |
| E6 | 27 = [1,0,0,0,0,0] | 27 | the 16 above, plus `(3,1) 6Y=-2`, `(3bar,1) 6Y=+2`, `(1,2) 6Y=+3`, `(1,2) 6Y=-3` and a second singlet (the 10 and the 1 of 16 + 10 + 1) | SUPERSET: one generation and 12 extra states |
| E6 | 27bar = [0,0,0,0,0,1] | 27 | the conjugate | SUPERSET |

**The smallest group is SO(10)**, of dimension 45 (E6 has 78). No searched group of dimension below 45 has an
irreducible representation that is chiral, anomaly-free, and holds one generation. There is no hit at dimension
15 for any group (no EXACT class anywhere). The stake G1 is met exactly: the list is {SO(10) 16, 16bar; E6 27,
27bar}.

Why the other 48 complex representations fail: all of them are SU(N) representations (N = 3 to 9), and each has
a nonzero cubic anomaly index: `+-1` for the fundamental, `N - 4` for the antisymmetric pair (the 10 of SU(5) is
+1, the 15 of SU(6) is +2), `N + 4` for the symmetric pair (the 15 of SU(5) is +9), and larger for the rest;
the SU(N) representations of rank 2 and 3 are further excluded by rank. No B, C, F4, G2, E7 or even-D group has a
complex representation at all (each is real or pseudoreal by the Frobenius-Schur parity), and the complex spinor
of SO(14) is 64-dimensional, above the range. The groups with no cubic invariant that have complex
representations of dimension at most 32 are SO(10) and E6, so the anomaly gate and the chirality gate together
leave exactly their four.

## G2: SU(5) holds a generation only as 5bar + 10

Every multiset of irreducible representations of SU(5) of total dimension at most 16 (95 multisets) was
branched to every one of the 10 regular SU(3) x SU(2) embeddings and tested. Four multisets hold exactly one
generation, with no extras beyond one singlet:

| dims | anomaly | class |
|---|---:|---|
| 5bar + 10 | 0 | EXACT (15 states) |
| 5 + 10bar | 0 | EXACT |
| 5bar + 10 + 1 | 0 | EXACT+nu (16 states) |
| 5 + 10bar + 1 | 0 | EXACT+nu |

The cubic anomaly of the 5bar is -1 and of the 10 is +1; they cancel between the two. No single irreducible
representation of SU(5) of dimension at most 16 holds a generation. This is the Georgi-Glashow content, reached
here as the SU(5) content of the 16 of SO(10) (below).

## G3: sin^2 theta_W = 3/8

`sum T3^2 / sum Q^2` over the representation, with the hypercharge functional fitted by the exact rational
solve of `f(residual) = 6Y` for the five generation fields, comes out **3/8** for all three: SU(5) (5bar + 10),
SO(10) (16, in all 80 embeddings that match) and E6 (27). On the generation, `sum T3^2 = 2` and `sum Q^2 =
16/3` in the 15 states, so the ratio is 3/8 exactly. The fitted functional is unique on the whole representation
in each (the residual span is fixed by the five fields), and every field in each representation has an integer
`6Y` (whole-number charges, `quantised`).

## The plants

- **P1, a real representation is rejected**: the SO(10) vector 10 and the SU(5) adjoint 24 are real, the SU(2)
  doublet is pseudoreal; none is a hit, each rejected by the chirality gate (the weight multiset equals its
  negative). The Frobenius-Schur parity classes agree with the tables for B_n spinors (real for n = 3, 4 mod 8,
  pseudoreal for n = 1, 2), D6's 32 (pseudoreal), E7's 56 (pseudoreal), G2's 7 and F4's 26 (real).
- **P2, a nonzero cubic anomaly is rejected**: SU(5) 10 (+1), 5bar (-1) and 15 (+9) are rejected by the anomaly
  gate, as are all 48 SU(N) representations in the census. Groups with no cubic invariant (D5, E6, B, C, F4, G2,
  SU(2)) give index 0 for every representation of dimension at most 32.
- **P3, the adjoint** never branches to a generation for SU(5) (24) or SO(10) (45): none of the embeddings
  gives the fields `Q, u^c, d^c, L, e^c`. **Amendment recorded in the stake, after the first test run**: the E6 adjoint 78 = 45 + 1 + 16 +
  16bar does hold the 16 and so one generation by content (in all 720 embeddings, with 18 extra fields); it is
  rejected by the chirality gate (it is real), not by the content test. The stake had said it never branches to
  a generation; for E6 it does.
- **P4, content without chirality**: the E7 56 (pseudoreal) contains the 27 under E6 and so holds one
  generation by content (in all 5,040 embeddings). It is rejected by the chirality gate alone. So the content
  test is not what separates the hits; chirality and the anomaly are.

## Checks against Slansky and the tables

Node-deletion branching, read from the simple-root-coefficient grading: SO(10) to SU(5): 16 = 1 + 5bar + 10
(index of the pieces 0, -1, +1, summing to 0; the other spinor gives the conjugates), 10 = 5 + 5bar, 45 = 24 + 1
+ 10 + 10bar, 54 = 24 + 15 + 15bar. E6 to SO(10): 27 = 16 + 10 + 1 (and the 27bar), 78 = 45 + 1 + 16 + 16bar. E7
to E6: 56 = 27 + 27bar + 1 + 1, 133 = 78 + 1 + 27 + 27bar. SU(6) to SU(5): 15 = 5 + 10. The weight-system
check: all 162 irreducible representations (the 132 plus the 30 trivial ones) have Freudenthal weight count equal to the Weyl dimension and are invariant under every simple
reflection with multiplicities preserved; every adjoint has the roots and `rank` zero weights. SU(5) has 10
regular SU(3) x SU(2) embeddings, SO(10) 80, E6 720, E7 5,040.

## What this establishes and what it does not

Convergent findings, credited: Georgi and Glashow (SU(5): `5bar + 10`, `sin^2 theta_W = 3/8`); Fritzsch and
Minkowski, and Georgi (SO(10): one generation and a right-handed neutrino in the 16); Gursey, Ramond and
Sikivie (E6: the 27); Slansky's tables (the branchings above). The count's requirements (a conserved count, whole
charges, a chiral spectrum, a whole multiplet of a compact simple group) leave exactly two groups with a
single-representation generation among rank at most 8 and dimension at most 32: SO(10), and E6 containing it.
SU(5) needs two representations. SO(10) is the smallest.

The search space is the stake's: regular embeddings (every A2 and orthogonal A1 sub-root-system with
hypercharge a linear functional on the commutant), compact simple groups of rank at most 8, representations
of dimension at most 32. It does not cover non-regular embeddings of SU(3) or SU(2) (a principal SU(2), a
diagonal SU(3)), non-simple groups (Pati-Salam SU(4) x SU(2) x SU(2) holds a generation in (4,2,1) + (4bar,1,2)
and is not simple, so it is outside the question), rank 9 and above, or representations above 32. The walk
itself forces a U(1) connection (`FORCES.md`); a non-abelian group needs N degenerate copies of the walker, so
what is derived here is the smallest group the count's requirements leave, not that the walk selects it alone.
