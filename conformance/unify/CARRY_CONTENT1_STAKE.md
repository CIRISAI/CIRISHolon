# CARRY-CONTENT-1: what keeps the unified coupling at `8 pi` above the meeting, on the contents the record names

**REVISED after one adversarial review, not frozen.** The draft as reviewed is `ced88f5e`. The review is
`carry_content1_prefreeze/REVIEW.md` (B 3, M 5, S 5, N 3), and every finding is answered item by item in
`carry_content1_prefreeze/REVIEW_RESPONSE.md`. No code for this stake exists. The engine has not been run for it, and
no value of lines M, Y or T has been computed beyond what "Seen" quotes. Campaign 136, the gauge-couplings row. Records
will be `conformance/unify/carry_content1_runs/`.

## Seen when this was written

All on the record, or arithmetic written into this stake; none made from a run.

- `ForceWholeCarry.b_zero` (`lean/CIRISHolon/ForceWholeCarry.lean`): with one multiplet of the act and the whole at
  every scale of an interval, a one-loop running there has coefficient zero. `so10_three_sixteens`: three sixteens
  alone give `b = -18`, and `b_U = 0` asks the rest for index `18`.
- `FORCE_WHOLE_CARRY.md`:
  - `E_cell = 1.0998e19` GeV and `L = 6.7007` e-folds to `M* = 1.3529e16` GeV.
  - HALF-1's gap is `25.2511 - 8 pi = +0.1184`; the MS-bar gaps are `-0.0143` and `-0.0938`.
  - The scheme shifts are `0.133` and `0.212`, and the meeting scale's error is `0.0076` in `1/alpha`.
- `SURVEY_GAUGE_CARRY.md` lists two SO(10) contents of index `18` beyond the three sixteens: `54 + 16 + 16bar + 2 x 10`
  and `45 + 16 + 16bar + 6 x 10`.
- **TRIPLET-C1** (`TRIPLET_C1_RUN.txt` line 7), at the median survivor:
  - `M_c = 7.830e15` and `M_s = 9.994e15` GeV, both below `M*`, with one level between them.
  - The unified coupling at the cutoff is `1/alpha = 26.774`: `1.64` above `8 pi` (arith).
  - Over the survivors with a root, `M_s` runs `8.942e15` to `3.311e16` GeV.
- **The gauge-only two-loop term at `b = 0`** (the review, B1; arith, checked here):
  - At `b = 0`, `b2 = 4 sum_R T(R) C_2(R)`, and the running integrates in closed form:
    `(1/alpha (M*))^2 = (8 pi)^2 + b2 L / (4 pi^2)`.
  - For every SO(10) content with three sixteens at `b = 0`, `b2 >= 459`, so `1/alpha (M*) >= 26.64`.
  - With the one-loop Yukawa condition `gamma_i = 0`, the two-loop term vanishes (Parkes and West). That is why the
    draft's gauge-only line R is dropped.
- **The one-loop counts of line B were computed by hand** (a script in the scratchpad, not in the repository):
  - 4,320 contents in the space of section 2, of which 90 have `b = 0`.
  - Of those 90, 30 hold no further `16bar` of the other parity, 60 hold no chiral `45`, and 18 hold neither.
  - Two of the 90 have eight `10`s and no `45` or E6 completion: `(7, 1, 0, 0, 3)` and `(7, 2, 0, 0, 1)`, with four
    `16` and four `16bar`, and five `16` and three `16bar`.
  - Line B's outcome is therefore known; it carries no weight as a prediction.
- **The record's Yukawa at the meeting, in units of `g_U`:**
  - Where the top's pole mass is measured, `y_U = 0.5619, 0.5674, 0.5733, 0.5816` at partner scales `500` to
    `5000` GeV (`table_rows2/top_closure.txt`).
  - With `g_U^2 = 1/2` that is `(y_U / g_U)^2 = 0.6315` to `0.6765` (arith).
  - HALF-1's unified Yukawa at `m_E`, `0.59970`, gives `0.7193` (arith).
  - `Whole.shares` gives the family's share over the force's as `2/3`.
  - `ThirdShare.third_coupling` is a ratio, one copy's coupling against the whole's, `c = y / sqrt 3`. It fixes no
    coupling in units of `g_U` (the review, M4).

## 0. The spine and the record, read first (each with only what it proves)

- `CIRISHolon.ForceWholeCarry.b_zero`: the carry is the identity on one multiplet with the whole at every scale. It
  does not say which content holds the running at zero, nor in which dimension the coupling is held.
- `CIRISHolon.StraightLine.other_parity`: the other parity's words carry the conjugate generation, every charge
  negated. Whether they are further fields or the generation's own conjugates is not decided by it.
- `CIRISHolon.Whole.isospin_sq`: the sixteen's squared isospin sums to `2`, the index `T(16) = 2` with `T(10) = 1`.
- GROUP-1: SO(10)'s `16` is the smallest home of one generation; E6's `27 = 16 + 10 + 1` is a SUPERSET hit.
- TRIPLET-1 (TC2): the reader is one `10` with one coupling.
- TRIPLET-C1: SO(10) on an interval, Pati-Salam on the horizon wall, the triplet with no zero mode, and `H^c` and
  `Sigma` with no zero mode.

This stake tests none of these. It reads three things built from them:
- the record's own five-dimensional picture at its cutoff (line M);
- which four-dimensional contents keep `b_U = 0` (line B);
- whether the one-loop finiteness condition has a solution for those contents, and its third-family Yukawa coupling
  against the record's (lines Y and T).

## 1. The question, and the regime

Holonomics (ruled 2026-12-13) fixes the dimensionless coupling of the act on the complete sixteen: `g^2 = 1/2`,
`1/alpha = 8 pi`, on one multiplet of the act. Which scale and dimension that is depends on the regime:

- **Regime 5 (the record's picture, line M).** TRIPLET-C1 puts the compactification scale and the cutoff below `M*`.
  Above the cutoff `M_s` the record has no field theory, so there is nothing to run from the cell to `M_s`.
  - The coupling the whole fixes is the four-dimensional zero-mode coupling of the act on the sixteen,
    `1/g_4^2 = (pi R / 2) / g_5^2`, held at `M_s`.
  - So the carry above `M_s` is no running at all. The read is whether `8 pi` agrees with the unified coupling the
    record's instrument itself finds at `M_s`.
- **Regime 4 (a four-dimensional theory from the cell to `M*`, lines B, Y, T).** This sets aside TRIPLET-C1's
  boundary, and with it TRIPLET-C1's proton result, which rests on that boundary. It holds only if the
  compactification scale lies at or above the cell, which the record does not have. It is read as the alternative the
  carry would need, never as the record's picture.

## 2. Definitions

**Line M's quantity.** For each survivor with a root in TRIPLET-C1's run, the unified coupling at the cutoff,
`1/alpha (M_s)`, as TRIPLET-C1's instrument computes it (the `1/alpha` column of `TRIPLET_C1_RUN.txt`).

**The pieces of regime 4.** Supersymmetric SO(10), `T(10) = 1`, `C_2(R) = T dim G / dim R`, `dim G = 45`. Each piece is
a four-dimensional chiral multiplet with the representation named. None of A2, B and C is given a zero mode by the
record (the review, S2).

| piece | rep, `T`, `C_2` | given or allowed | multiplicity |
|---|---|---|---|
| `F` | three `16` (`2`, `45/8`) and the gauge `45` (`C_2(G) = 8`) | **given** | in every content |
| `A1` | one `10` (`1`, `9/2`) | **given** (TRIPLET-1 TC2) | in every content |
| `A2` | a further `10` | allowed | `0` to `17` |
| `B` | a pair `16 + 16bar` | allowed (the record names only its Pati-Salam part, TRIPLET-C1's brane pair on the horizon wall) | `0` to `4` |
| `C` | a chiral `45` (`8`, `8`) | allowed | `0` to `2` |
| `D` | a `(10 + 1)`, one family's E6 completion | allowed (GROUP-1) | `0` to `3`, one for each family |
| `E` | a `16bar`, one family's other parity read as a further field | allowed (`StraightLine.other_parity`) | `0` to `3`, one for each family |

**The multiplicity caps are derived.**
- D and E have at most one per family, three families.
- A2, B and C are bounded by the index budget. With A1 in every content the rest must carry `17`, so A2 is at most
  `17`, B at most `4`, C at most `2`.

The space is `18 x 5 x 3 x 4 x 4 = 4320` contents. The record names no `54`, `120`, `126` or `210`, so the survey's
`54` content is outside the space.

**Line B's quantity.** `b = sum_R T(R) - 24`, an exact rational.

**Line Y's quantity.** The one-loop finiteness condition on the superpotential (Kapetanakis, Mondragon and Zoupanos,
Eq. 3, `C^{ikl} C_{jkl} = 2 delta^i_j g^2 C_2(R_i)`, for `W = (1/6) C_{ijk} phi_i phi_j phi_k`).

1. **The terms.** For each content, every SO(10)-invariant cubic term among its fields, each copy of a representation
   a separate field:
   - `16 16 10` and `16bar 16bar 10`, symmetric in the two spinors;
   - `16 16bar 45`, `16 16bar 1` and `10 10 1`;
   - `10_a 10_b 45` with `a != b`, antisymmetric;
   - `45 45 1` and `1 1 1`.
   No other cubic invariant exists among `1, 10, 16, 16bar, 45`. In particular there is none of the forms
   `45 45 45` (symmetric), `10 45 45`, `16 16 45`, `10 16 16bar` or `10 10 10`.
2. **The unknowns.** For term `tau`, `z_tau = |C^tau|^2 / g^2`, the squared norm of its full symmetric coupling tensor
   in units of `g^2`.
3. **The condition.** By Schur, the diagonal condition on field `f` is
   `sum_tau m_f(tau) z_tau = 12 dim(f) C_2(f) = 540 T(f)`, with `m_f(tau)` the number of times `f` occurs in
   `tau`. This is one linear equation a field, with `z >= 0`.
4. **What is not imposed.** The off-diagonal conditions between two copies of one representation are not imposed.
   Their count is printed.

**The record's coupling in line T's units.** With `W = y 16 16 10` in the normalisation where the `H_u` component of
the `10` has one-loop `gamma = 3 y^2 + y^2 = 4 y^2` (the top and the neutrino Dirac Yukawa equal to `y`), Schur gives
`|C|^2 = 240 y^2`. So `(y / g)^2 = z / 240` for the term `16_i 16_i 10_A1`, the family-diagonal coupling of the
given `10`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** None, as HALF-1 (`HALF1_STAKE.md` line 120: "None: the read is `holon-unify`'s running, with no
kernel tier").

**The instruments.**
- **Line M:** the existing example `triplet_c1.rs` with one added print, the `1/alpha` of every survivor with a root.
  Every other byte is unchanged.
- **Lines B, Y and T:** a new example `carry1.rs`.
  - The indices are exact rationals, and line B is an exact enumeration.
  - Line Y builds the linear system of section 2. For every unknown it solves two linear programs (the minimum and the
    maximum of `z_tau` over `{A z = c, z >= 0}`) with a two-phase simplex in `f64`, pivot tolerance `1e-12`.
  - The equality residual is reported for each solution.

| gate | what it reads | green when |
|---|---|---|
| G-REPLAY | `triplet_c1.rs` with the added print | every representative row equal as a string to `TRIPLET_C1_RUN.txt`'s |
| G-SO10 | `T(10)`, `T(16)`, `T(45)` from the SU(5) branching (`10 = 5 + 5bar`, `16 = 1 + 5bar + 10`, `45 = 24 + 10 + 10bar + 1`; `T(5) = 1/2`, `T(10) = 3/2`, `T(24) = 5`) and `C_2 = T dim G / dim R` | `1, 2, 8` and `9/2, 45/8, 8` as rationals |
| G-B3 | `b` and `b2` (the gauge part, `sum_R T (2 C_2(G) + 4 C_2(R)) - 6 C_2(G)^2`) for SU(3) with the MSSM's twelve fundamentals | `-3` and `14`, `running.rs`'s `b_3` and `b_33` |
| G-KMZ2 | Kapetanakis, Mondragon and Zoupanos's finite SU(5) content (three `(5bar + 10)`, four `(5 + 5bar)`, one `24`): `b`; the gauge-only `b2`; and the Yukawa term under `gamma_i = 0`, `4 sum_R dim(R) C_2(R)^2 / dim G` | `b = 0`, `b2 = 1088/5`, and the Yukawa term `1088/5`, so the two-loop term is zero |
| G-MSSM | section 2's row formula on the MSSM top term `y Q H_u u^c` at `y = 1` (`|C|^2 = 36`) | `gamma_{H_u} = 3`, `gamma_Q = 1`, `gamma_u = 2` |
| G-LP | the solver on three systems with known answers: `z1 + z2 = 2, z1 = 1` (one point, `(1, 1)`); `z1 + z2 = 2` (a segment, `z1` in `[0, 2]`); `z1 + z2 = 2, z1 + z2 = 3` (none) | the three answers, each bound to `1e-9` |
| G-COUNT | the enumeration | `4320` contents and `90` with `b = 0` |

## 4. Plants (each must turn its gate red, and is nonzero in the sector the plant acts on)

| plant | fault | gate | failing number |
|---|---|---|---|
| P-REPLAY | the median survivor's `T_SUSY` moved by one part in `1e6` | G-REPLAY | the row's string differs |
| P-SO10 | `T(16) = 3/2` (the SU(5) `10` alone) | G-SO10 | `3/2` against `2`; G-COUNT then also turns red |
| P-B3 | the `4 C_2(R)` term of `b2` with its sign reversed | G-B3 | `b2 = -50` against `14` |
| P-KMZ2 | `dim G = 25` for SU(5) | G-KMZ2 | the Yukawa term `1305.6 / 25 = 52.224`, times 4, against `1088/5 = 217.6` |
| P-MSSM | the `1/3` slot factor dropped | G-MSSM | `9, 3, 6` against `3, 1, 2` |
| P-LP | the simplex's phase one skipped | G-LP | the third system reported feasible |
| P-COUNT | `E`'s index `3` in place of `2` | G-COUNT | the count of `b = 0` contents differs from `90` |

## 5. Staked, before the read

- **Line M.** Not forecast from a computation. The median survivor's `26.774` sits `1.64` above `8 pi`, and the
  survivors' range was not read. The weak forecast is MS-OUTSIDE.
- **Line B.** Known from the hand count: 90 of 4,320 contents at `b = 0`.
- **Line Y.** Not computed. The terms that hold the given `10` and the sixteens (`16 16 10`) cannot carry the `45`'s
  row alone. A content with a chiral `45` needs `16 16bar 45` or `10 10 45` to satisfy it, and a content with singlets
  sets every term holding a singlet to zero (`C_2(1) = 0`, a row of zero). No forecast is made of which branch fires.
- **Line T.** Not computed; no forecast.

## 6. Outcomes: one branch for each line

Line M is one line. Line B is one line for each of the 4,320 contents. Lines Y and T are one line for each content
with `b = 0`. Exactly one branch fires on each line. When the branches differ between contents, every content's branch
is reported with its content, and the counts of each branch are printed.

**Line M** (its branches carry the prefix `MS`, for `M_s`: the audit reads every `M-` name as a misfit id):

| branch | condition |
|---|---|
| MS-NOT-READ | a gate red |
| MS-INSIDE | `8 pi` lies between the smallest and the largest `1/alpha (M_s)` over the survivors with a root |
| MS-OUTSIDE | it does not |

Printed beside: the fraction of survivors with `abs(1/alpha (M_s) - 8 pi) <= 0.0076`, the meeting scale's error,
and the distribution's minimum, median and maximum.

**Line B:**

| branch | condition |
|---|---|
| B-NOT-READ | a gate red |
| B-ZERO | `b = 0` exactly |
| B-RUNS | `b != 0` |

**Line Y** (each B-ZERO content):

| branch | condition |
|---|---|
| Y-NOT-READ | a gate red, or the solver reports a residual above `1e-9` |
| Y-NONE | `{A z = c, z >= 0}` is empty |
| Y-ISOLATED | it is one point: every `z_tau` has minimum equal to maximum within `1e-9` |
| Y-FAMILY | it holds more than one point |

**Line T** (each content with Y-ISOLATED or Y-FAMILY). The interval `[lo, hi]` of `(y / g)^2 = z / 240` for the term
`16_3 16_3 10_A1`, against the record's band `[0.6315, 0.6765]` (`top_closure.txt`'s `y_U` at the partner scales
`500` and `5000` GeV, with `g_U^2 = 1/2`):

| branch | condition |
|---|---|
| T-NOT-READ | line Y not ISOLATED or FAMILY |
| T-MEETS | `[lo, hi]` meets `[0.6315, 0.6765]` |
| T-MISSES | it does not |

Printed beside: `Whole.shares`' `2/3`; HALF-1's `0.7193`; and the number of off-diagonal conditions not imposed.

## 7. What each outcome states, and what is owed beside it

- **Line M, MS-INSIDE.** In the record's own picture, some survivors carry `8 pi` at the cutoff. Holonomics held at
  `M_s` needs no carry, and the survivors near `8 pi` are named.
- **Line M, MS-OUTSIDE.** In the record's picture the unified coupling at the cutoff is not `8 pi` for any survivor.
  Either the record's picture or the carry's regime has to change, and the research lead rules which.
- **Line B.** Among 4,320 contents of the pieces the record names, with the caps of section 2, 90 hold the running at
  zero at one loop. As the hand count already shows, `b_U = 0` asks neither the other parity nor the adjoint: 18 of
  the 90 hold neither.
- **Line Y.** For each content, whether the one-loop finiteness condition has a solution in the cubic couplings, by
  the diagonal conditions alone.
  - A Y-ISOLATED content is the candidate for all-order finiteness (Lucchesi, Piguet and Sibold). Its off-diagonal
    conditions are owed.
  - With a solution the running is zero to two loops (Parkes and West), and `1/alpha_U (M*) = 8 pi`, `D = -0.1184`,
    by construction.
- **Line T.** Whether the finite solution's third-family coupling meets the record's own Yukawa at the meeting, in
  units of `g_U`.
- **Owed beside every outcome:**
  - Which allowed pieces the walk makes fields (the other parity's words, the E6 completion, the further `10`s).
  - The off-diagonal finiteness conditions.
  - The partner scale from the walk (campaigns 88, 131).
  - The walk's matching constant to the DR-bar coupling.

## Prior art

- **Convergent findings:**
  - Kapetanakis, Mondragon and Zoupanos, "Finite Unified Models", hep-ph/9210218, Z. Phys. C 60, 181 (1993). It gives
    the conditions Eq. (2) and (3), the finite SU(5) contents and their solutions (model A's "unique solution", the
    top at `(8/5) g^2`).
  - Its section 4 proposes an SO(10) model with "eight 10, n 16 and (8 - n) 16bar", which is the shape of two of
    line B's contents.
- Parkes and West, "Finiteness in Rigid Supersymmetric Theories", Phys. Lett. B 138, 99 (1984): the one-loop
  conditions imply two-loop finiteness.
- Jones, Mezincescu and Yao, Phys. Lett. B 148, 317 (1984).
- Lucchesi, Piguet and Sibold, "Necessary and Sufficient Conditions for All Order Vanishing Beta Functions in
  Supersymmetric Yang-Mills Theories", Phys. Lett. B 201, 241 (1988).
- Jones and Raby, Phys. Lett. B 143, 137 (1984).
- Heinemeyer, Mondragon, Tracas and Zoupanos, arXiv:1904.00410.
- The two-loop coefficients are Martin and Vaughn's, as on the record.
- An INSPIRE title search for "finite SO(10)" returned no published finite SO(10) model. `PRIOR_ART.md` is searched
  again before section 7 states anything about the contents.

witness: `CIRISHolon.ForceWholeCarry.b_zero`
witness: `CIRISHolon.StraightLine.other_parity`

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-PARITY-PROTECT, M-BARE-CHARGE, M-SOLVED-THEN-PREDICTED,
M-BAR-FROM-THE-READ. M-BARE-CHARGE: "singlet" names the SO(10) singlet representation `1`; no charge is read.

- **M-PARITY-PROTECT.** "Parity" names the five-bit word's parity rule and the other parity's words; nothing is
  protected by a parity.
- **M-LOOP-BLIND.** "Loop" names the order of the running or of the finiteness conditions; no holonomy is read.
- **M-SOLVED-THEN-PREDICTED.** Line B's counts and the gauge-only two-loop bound were solved before the read and are
  disclosed. Line B carries no weight, and no gauge-only line is staked. Lines M, Y and T were not computed.
- **M-BAR-FROM-THE-READ.** Line T's band is `top_closure.txt`'s, on the record before this stake. Line M's edges are
  the survivors' own range, read in the same run. Its printed `0.0076` is HALF-1's.
- **M-PLANT-SECTOR.** The carrier is the engine's two examples, and each plant acts in the sector its gate reads (the
  indices, the coefficients, the row formula, the solver, the enumeration, the replay), nonzero there, with its
  failing number in section 4.
