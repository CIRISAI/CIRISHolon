# CARRY-CONTENT-1: response to the review, item by item

Review: `REVIEW.md` in this directory, of the draft `ced88f5e`. Every finding is accepted (the lead's word) and applied
in one pass to `../CARRY_CONTENT1_STAKE.md`, which is marked "REVISED after one adversarial review, not frozen".

## B: blocking

- **B1 (line R decided by construction).** Accepted.
  - The gauge-only line R is dropped. Its closed form and the bound `b2 >= 459`, `1/alpha (M*) >= 26.64`, are in
    "Seen" as arithmetic.
  - The staked line is the finiteness condition itself, line Y. KMZ's Eq. (3), as diagonal linear conditions on the
    squared couplings `z_tau >= 0`. Its branches are Y-NONE, Y-ISOLATED and Y-FAMILY, decided by linear programs for
    the minimum and maximum of every unknown.
  - The third-family `16 16 10` coupling is read in line T against the record's Yukawa in units of `g_U`, with the
    normalisation stated: `(y / g)^2 = z / 240` from `gamma_{H_u} = 4 y^2`.
  - With a solution, `D = -0.1184` is stated as a consequence, not a branch.
- **B2 (the regime).** Accepted.
  - Section 1 now states two regimes. Regime 5 is the record's picture: the whole fixes the four-dimensional
    zero-mode coupling `1/g_4^2 = (pi R/2)/g_5^2` at the cutoff, and above `M_s` there is nothing to carry.
  - Line M reads `1/alpha (M_s)` over TRIPLET-C1's survivors against `8 pi`, from a byte-for-byte replay of its
    example with one added print. The median survivor's `26.774` is in "Seen".
  - Regime 4 is read as the alternative the carry would need, and the stake says it sets aside TRIPLET-C1's
    boundary and its proton result.
  - On the tower term: the record does not print TRIPLET-C1's tower term separately, so line M compares the whole
    coupling at `M_s`, which includes it. The meeting scale's `0.0076` is printed beside, as a fraction.
- **B3 (section 7's licence).** Accepted.
  - Pieces carry multiplicities with derived caps: D and E one for each family; A2, B and C bounded by the index
    budget `17`. That gives 4,320 contents, 90 at `b = 0` (counted by hand, in "Seen").
  - 30 of the 90 hold no further `16bar` and 18 hold neither that nor the adjoint, so section 7 now says `b_U = 0`
    asks for neither.
  - SURVEY's two contents are in "Seen". The `54` content is outside the record's pieces, and the stake says so.

## M: major

- **M1 (A1 varied).** Accepted: A1 is in every content.
- **M2 (SO(10) indices ungated).** Accepted: G-SO10 from the SU(5) branching, with the plant `T(16) = 3/2`.
- **M3 (no published two-loop model).** Accepted: G-KMZ2 reads `b = 0`, the gauge-only `b2 = 1088/5` and the Yukawa
  term under `gamma = 0`, `4 sum dim C_2^2 / dim G = 1088/5`, so the two-loop term is zero. The plant `dim G = 25`.
- **M4 (the Yukawa out of its theorem).** Accepted.
  - `ThirdShare.third_coupling` is quoted as the ratio `c = y / sqrt 3`.
  - The record's coupling in units of `g_U` is taken from `top_closure.txt`'s `y_U` with `g_U^2 = 1/2`, a band
    `[0.6315, 0.6765]`.
  - `Whole.shares`' `2/3` and HALF-1's `0.7193` are printed beside.
- **M5 (the bar borrowed).** Accepted. The `0.212` bar is gone with line R. Line M's edges are the survivors' own
  range, and line T's band is the record's `top_closure.txt`.

## S: smaller

- **S1 (P-STEP).** The integrator is gone with line R; no step gate remains. The solver's tolerance `1e-9` is gated
  by G-LP and its plant P-LP.
- **S2 (zero modes).** Accepted: each piece is "a four-dimensional chiral multiplet with the representation named",
  and the stake states that the record gives none of A2, B and C a zero mode.
- **S3 ("Seen").** Accepted: SURVEY's contents and the closed-form bound are in "Seen". M-SOLVED-THEN-PREDICTED
  covers the bound and line B.
- **S4 (G-ONE at `b = 0`).** The integrator is gone with line R; the closed form is printed as arithmetic.
- **S5 (one branch a line).** Accepted: section 6 states the lines (one for M, one a content for B, one a `b = 0`
  content for Y and T) and how differing branches are reported.

## N: notes

- **N1.** HALF-1's precedent is cited by line.
- **N2.** E is "allowed" and never "named".
- **N3.** Accepted.
  - Parkes and West, Jones, Mezincescu and Yao, and Lucchesi, Piguet and Sibold are added, each opened on INSPIRE.
  - A title search for "finite SO(10)" returned nothing; KMZ's section 4 SO(10) proposal is credited.
