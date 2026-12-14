# CARRY-CONTENT: what holds the unified coupling at `8 pi` above the meeting, worked by hand

witness: `CIRISHolon.ForceWholeCarry.b_zero` (the carry is the identity on one multiplet with the whole at every
scale). Spine: `ForceWholeCarry.so10_three_sixteens`, `StraightLine.other_parity`, `Whole.isospin_sq`. Campaign 136,
the gauge-couplings row. No stake: nothing here is a read. The arithmetic is
`conformance/unify/carry_content/carry_content.mjs`, and its output, `carry_content.txt`, is quoted below line for line.
The work began as the stake CARRY-CONTENT-1 (`CARRY_CONTENT1_STAKE.md` at `55d2c2c9`). Its reviews
(`carry_content1_prefreeze/REVIEW.md`, `REVIEW_ADDITIONS.md`) showed that each of its lines is decided by arithmetic,
so the lead did not freeze it, and its findings are recorded here.

misfits: M-LOOP-BLIND, M-PARITY-PROTECT, M-BARE-CHARGE, M-COND-PROBE.
- M-LOOP-BLIND: "loop" names the order of the running or of the finiteness conditions; no holonomy is read.
- M-PARITY-PROTECT: "parity" names the five-bit word's parity rule; nothing is protected by it.
- M-BARE-CHARGE: "singlet" names the SO(10) representation `1`; no charge is read.
- M-COND-PROBE: nothing is conditioned on a probe.

## The finding

**Every three-family content built from the record's pieces fails one-loop finiteness: none has a solution.** Of
4,320 supersymmetric SO(10) contents (three `16`, the gauge `45` and the reader's `10` in every one, the allowed pieces
added with derived multiplicities), 90 have `b_U = 0`. The finiteness conditions summed over each representation are a
determined system of four equations in four unknowns.
- 78 of the 90 admit no solution.
- The 12 that do have a net of `0` or `2` chiral families, never `3`. This is the even count Kapetanakis, Mondragon
  and Zoupanos state for their SO(10) proposal, a convergent finding.

So the carry as a four-dimensional identity from the cell to `M* = 1.3529e16` GeV is not available with the walk's
three families and these pieces. What it leaves is content outside the record's pieces (a `54`, `120`, `126`, `210`
and the rest), or the five-dimensional picture.

**In the record's own wall picture, the unified coupling at the cutoff is `26.3` to `28.2`, not `8 pi = 25.133`.**
TRIPLET-C1's survivors carry `1/alpha (M_s) = 26.774`, `27.027` and `28.162` at its three representatives. The limit
`x -> 1`, the plain four-dimensional meeting, is about `26.34`. Which coupling the whole fixes in that picture is not
decided on the record:
- the four-dimensional zero mode's, `8 pi`;
- or the five-dimensional one made dimensionless at the cutoff, `g_5^2 M_s = 1/2`, which gives `1/alpha_4 = 4 pi^2 x`,
  `50.39` at the median.

## Worked by hand

Smallest piece first. Supersymmetric SO(10), `T(10) = 1`, `C_2(R) = T dim G / dim R`, `dim G = 45`, `C_2(G) = 8`.

1. **The contents.** `F` (three `16`, the gauge `45`) and `A1` (the reader's `10`, TRIPLET-1 TC2) are in every
   content. To them are added further `10`s (`A2`, `0` to `17`), pairs `16 + 16bar` (`B`, `0` to `4`), chiral `45`s
   (`C`, `0` to `2`), E6 completions `(10 + 1)` (`D`, `0` to `3`, one for each family) and further `16bar`s from the
   other parity (`E`, `0` to `3`, one for each family). The caps on D and E are the only ones that shape the space;
   the others are the index budget and never bind at `b = 0`.
   - Output: `contents 4320 b_U = 0: 90 E = 0: 30 C = 0: 60 both: 18`. The reviewer reproduced this.
   - So `b_U = 0` asks for neither the other parity nor the adjoint: 18 of the 90 hold neither.
2. **The finiteness rows.** The one-loop anomalous dimension is `gamma^(1) = (1/2) Y Y^dagger - 2 g^2 C_2` (the form
   of Jones, Mezincescu and Yao, and of Martin and Vaughn). Its vanishing, traced over each copy of a representation
   by Schur, is `sum_tau m_f(tau) z_tau = 12 dim(f) C_2(f) = 540 T(f)`. Here `z_tau` is the squared norm of a cubic
   term's full tensor in units of `g^2`, and `m_f` is the number of times field `f` occurs in it.
   - Kapetanakis, Mondragon and Zoupanos print the condition (their Eq. (3)) as `C C = 2 g^2 C_2`. Traced, that is
     `270 T`: the same condition in their normalisation.
   - The form used here reproduces their model A. The family-diagonal rows give `z(10 10 H) = z(10 5bar Hbar) = 144`,
     so `g_t^2 = (8/5) g^2` and `g_b^2 = (6/5) g^2`, their Eq. (7). Output: `g_t^2/g^2 = 1.6`, `g_b^2/g^2 = 1.2`.
   - The SO(10) normalisation follows by the same rule: one `16 16 10` at `|C|^2 = 240 y^2` gives `gamma_10 = 4 y^2`
     and `gamma_16 = 5 y^2`.
3. **The traced system.** Every singlet row forces every term with a singlet to zero (`C_2(1) = 0`). The cubic
   invariants left are `16 16 10`, `16bar 16bar 10`, `16 16bar 45` and `10_a 10_b 45` (`a != b`). Summed over each
   representation the rows are four equations in four unknowns:
   - `2 Z1 + Z3 = 1080 N16`
   - `2 Z2 + Z3 = 1080 N16bar`
   - `Z1 + Z2 + 2 Z4 = 540 N10`
   - `Z3 + Z4 = 4320 N45`

   Each `Z` must be non-negative, and zero where its fields are absent.
   - Output: `traced rows: admit a solution 12 of 90; none: 78`. The traced rows are necessary conditions, so the 78
     are final.
   - Four of the 12 have one chiral `45`, three further `16bar` and four `10`s. There `Z1 = 0`: every `16 16 10`
     coupling vanishes, so no top Yukawa.
   - Eight have no `45` and eight `10`s, with `N16 + N16bar = 8`. That is exactly the shape of KMZ's section 4,
     "eight 10, n 16 and (8 - n) 16bar".
4. **The families.** The net count is `N16 - N16bar = 3 - E`.
   - Output: `net families among the solutions: 0, 2; three-family contents with a solution: 0; three-family contents
     at b_U = 0: 30`.
   - With no `45` the rows force `N10 = N16 + N16bar`, so the net count is even: KMZ's "even number of fermion
     families". Their range `5 <= n <= 8` holds the net-2 contents; the net-0 ones (`n = 4`) are vectorlike.
5. **The wall** (`TRIPLET_C1_RUN.txt` lines 7 to 11; `TRIPLET_C1_STAKE.md` line 100). Output:

   | representative | `x = M_s / M_c` | `1/alpha (M_s)` | minus `8 pi` | `4 pi^2 x`, if `g_5^2 M_s = 1/2` |
   |---|---|---|---|---|
   | median | `1.2765` | `26.774` | `1.641` | `50.39` |
   | lowest `T_SUSY` | `1.7553` | `27.027` | `1.894` | `69.30` |
   | shortest lifetime | `3.5128` | `28.162` | `3.029` | `138.68` |
   | `x -> 1`, the T5 row of TRIPLET-1 | `1` | `26.34` | `1.207` | |

   - The column is the four-dimensional crossing at the cutoff (`triplet_c1.rs`, `t.unif.inv_g`). It rises with `x`,
     and the solve has `x > 1`.
   - `1/g_4^2 = (pi R/2)/g_5^2` holds at tree level, bulk only. At the median the bulk volume factor is `pi x / 2 = 2.0`,
     which does not suppress brane kinetic terms on the Pati-Salam wall.

## The corrections the reviews made (M1 to M5)

- **The factor.** The condition is `(1/2) C C = 2 g^2 C_2`. KMZ's printed Eq. (3) is the same condition in their own
  normalisation, and `540 T` is the coefficient that reproduces their `8/5` and `6/5`.
- **The band.**
  - `[0.6314, 0.6765]` is `(y_U / g_U)^2` over `top_closure.rs`'s scan of the partner scale, `500` to `5000` GeV, at
    `g_U^2 = 1/2`. The scan's edges are not derived, since the partner scale is owed.
  - At the record's own `g_U^2 = 4 pi / 25.2511 = 0.4977` the band is `[0.6344, 0.6797]`.
  - The record holds three values: the top fitted (`0.631` to `0.676`), HALF-1's `0.59970` (`0.7193`), and the loop
    closed on the horizon, `y = 0.6687` (`0.8943`).
  - `Whole.shares` gives `2/3`.
- **Which `10` holds `H_u`.** In a content with eight `10`s the light `H_u` is a mixture set by mass terms. The top
  Yukawa is `sum_a U_a y_{33a}`, bounded by `sum_a z(33, a) / 240`. The mixing is owed.
- **The off-diagonal conditions.**
  - The traced rows are necessary. The full matrix condition can only remove solutions from the 12, never add one to
    the 78.
  - Parkes and West's two-loop vanishing needs the full matrix `gamma = 0`.
  - A point in `z` is not a point in the couplings.
- **The record's `Z_4^R`.** TRIPLET-C1 gives `R(16) = 1` and `R(10) = 0`, so `16 16 10` carries `R = 2` and is allowed.
  The record gives no R-charge to a further `16bar` or a chiral `45`, so on the record the symmetry leaves the 12 as they are. KMZ reach
  their isolated solution only with discrete symmetries that restrict the superpotential.

## What is owed

- **The content above the meeting scale, outside the record's pieces.** A three-family one-loop-finite SO(10) content
  needs representations the record does not name. The search is KMZ's and its successors'.
- **The regime.** The record's own picture is five-dimensional with its cutoff below `M*`. There the carry is not a
  running, and the question is which coupling the whole fixes at the cutoff. CARRY-WALL-1
  (`conformance/unify/CARRY_WALL1_STAKE.md`) stakes the one line the record does not already decide: `8 pi` imposed
  at the cutoff in TRIPLET-C1's solve, and `alpha_s (M_Z)` read against its measurement.
- **Beside both:** the partner scale (campaigns 88, 131) and the walk's matching constant to the DR-bar coupling.

## A ruling the research lead owns

Whether the gauge row's sentence "`1 / alpha_U = 8 pi` derived at the cell, its carry to the meeting scale owed"
changes. It does not move by this note. The note narrows what the carry can be: not a four-dimensional identity on the
record's pieces with three families.

## Prior art

- **Convergent finding:** Kapetanakis, Mondragon and Zoupanos, "Finite Unified Models", hep-ph/9210218, Z. Phys. C 60,
  181 (1993). It gives the finiteness conditions (their Eq. (2), (3)) and model A's "unique solution", with the top at
  `(8/5) g^2` and the bottom at `(6/5) g^2`, reproduced here. Its section 4 proposes an SO(10) model with "eight 10, n
  16 and (8 - n) 16bar", which "can accommodate an even number of fermion families". The traced rows force every
  finite content without a `45` into that shape.
- Parkes and West, Phys. Lett. B 138, 99 (1984): the one-loop conditions imply two-loop finiteness.
- Jones, Mezincescu and Yao, Phys. Lett. B 148, 317 (1984).
- Lucchesi, Piguet and Sibold, Phys. Lett. B 201, 241 (1988): all orders.
- Jones and Raby, Phys. Lett. B 143, 137 (1984).
- Heinemeyer, Mondragon, Tracas and Zoupanos, arXiv:1904.00410.
- The two-loop coefficients are Martin and Vaughn's.
