# CARRY-CONTENT-1: the unified coupling's running above the meeting scale, on the contents the record names

**DRAFT, committed alone, before any code.** No code for this stake exists, and the engine has not been run on any
content above the meeting scale. Campaign 136, the gauge-couplings row. Records will be
`conformance/unify/carry_content1_runs/`. One adversarial review, then the lead freezes.

## Seen when this was written

All on the record; none made for this stake.

- `ForceWholeCarry.b_zero` (`lean/CIRISHolon/ForceWholeCarry.lean`, on main since #430): with one multiplet of the
  act and the whole at every scale of an interval, a one-loop running there has coefficient zero.
- `ForceWholeCarry.so10_three_sixteens`: with `T(16) = 2` and `C_2(SO(10)) = 8`, three sixteens alone give
  `b = 3 T(16) - 3 C_2 = -18`. `b_U = 0` holds exactly when the rest of the content carries index `18`.
- `conformance/unify/FORCE_WHOLE_CARRY.md`:
  - The cell's scale is `E_cell = E_Planck / 1.110 = 1.0998e19` GeV, and `L = ln (E_cell / M*) = 6.7007`.
  - HALF-1's gap is `25.2511 - 8 pi = +0.1184`, a one-loop `b` of `+0.111`. Read in MS-bar the gap is `-0.0143`
    (SU(5)) or `-0.0938` (SO(10)).
  - The scheme shift is `0.133` (SU(5)) or `0.212` (SO(10)). The meeting scale's error is `0.0076` in `1/alpha`.
  - Three sixteens alone put `1/alpha (M*)` at `5.94` at one loop.
- `conformance/kernel_spike/SURVEY_GAUGE_CARRY.md`: the record derives SO(10) (GROUP-1) and the three sixteens, and
  names none of the rest of the content in four dimensions.
- `TRIPLET_C1_RESULTS.md`: the record's wall across the fifth direction puts the compactification scale at
  `M_c = 7.83e15` GeV and the cutoff at `M_s = 9.99e15` GeV at the median survivor, both below `M*`. That picture is
  five-dimensional above `M_c`. This stake reads the four-dimensional contents only, and states the five-dimensional
  one as owed (section 7).

**The one-loop counts below (section 2) were computed by hand while this stake was written.** They are exact sums of
quoted indices, so line B's outcome is known before the read. Line B is staked to put the counts on the record from
the instrument and to gate line R. The two-loop terms of line R were not computed. An order-of-magnitude estimate was
in view: the gauge-only two-loop term over `L` is of order one in `1/alpha`, so the forecast for line R is R-OUT
(section 5).

## 0. The spine and the record, read first (each with only what it proves)

- `CIRISHolon.ForceWholeCarry.b_zero`: the carry is the identity on one multiplet with the whole at every scale. It
  says nothing of which content holds the running at zero; this stake reads that.
- `CIRISHolon.StraightLine.other_parity`: flipping every bit maps the allowed words onto the words of the other parity
  and negates every charge. The other parity carries the conjugate generation. Whether those words are further fields
  or the generation's own conjugates is not decided by it.
- `CIRISHolon.Whole.isospin_sq`: the sixteen's squared isospin sums to `2`, the index `T(16) = 2` in the normalisation
  `T(10) = 1`.
- GROUP-1 (`GROUP1_RESULTS.md`): SO(10)'s `16` is the smallest home of one generation. E6's `27` is a SUPERSET hit,
  `16 + 10 + 1` under SO(10).
- TRIPLET-1 (TC2) and TRIPLET-C1:
  - The engine's matter is one 16 a family, and its reader is one `10` with one coupling.
  - On the wall, a brane pair `(4bar,1,2) + (4,1,2)` breaks Pati-Salam. Those are the Pati-Salam parts of
    `16 + 16bar`.
  - `Sigma`, the adjoint partner of the five-dimensional vector, has no zero mode.

This stake tests none of these. It reads the running of `1/alpha_U` from the cell to `M*` on contents built from them.

## 1. The question

With `1/alpha_U = 8 pi` at the cell (holonomics, ruled 2026-12-13), which contents the record names give `b_U = 0`
above `M*`? And for each that does, where does the two-loop gauge running from the cell leave `1/alpha_U` at `M*`?

## 2. Definitions: the pieces, and what the walk does with each

Supersymmetric SO(10). Indices `T(R)` in the normalisation `T(10) = 1`; quadratic Casimirs
`C_2(R) = T(R) dim G / dim R`, with `dim G = 45`.

| piece | `T` | `C_2(R)` | given or allowed | where on the record |
|---|---|---|---|---|
| `F`: three `16` and the gauge `45` | `6` (matter) | `45/8` (the 16); `C_2(G) = 8` | **given**: in every content | GROUP-1, SIXTEEN-FORCED-1, three families (`ForcedThree.lean`) |
| `A1`: one `10` | `1` | `9/2` | **given**: the reader | TRIPLET-1 TC2 |
| `A2`: a second `10` | `1` | `9/2` | allowed | the five-dimensional partner `H^c` of TRIPLET-C1, as a second four-dimensional `10` |
| `B`: `16 + 16bar` | `4` | `45/8` each | allowed | the brane pair of TRIPLET-C1 is its Pati-Salam part |
| `C`: one chiral `45` | `8` | `8` | allowed | `Sigma` of TRIPLET-C1, as a four-dimensional adjoint |
| `D`: the E6 completion, three `(10 + 1)` | `3` | `9/2`, `0` | allowed | GROUP-1's `27 = 16 + 10 + 1` |
| `E`: three `16bar` | `6` | `45/8` | allowed | `StraightLine.other_parity`, read as further fields |

The record names no `54`, `120`, `126` or `210`.

A **content** is `F` with any subset of `{A1, A2, B, C, D, E}`: 64 contents. The one-loop coefficient is
`b = sum_R T(R) - 3 C_2(G) = 6 + (subset's T) - 24`. The two-loop gauge coefficient, Yukawa terms excluded, is
`b2 = sum_R T(R) (2 C_2(G) + 4 C_2(R)) - 6 C_2(G)^2`.

The running is `d (1/alpha) / d t = -b / (2 pi) - b2 alpha / (8 pi^2)`, `t = ln mu`, started at
`1/alpha (E_cell) = 8 pi` and run down to `M* = 1.3529e16` GeV.

**The counts, by hand (seen).** `b = 0` needs the subset's `T` to sum to `18`. Three of the 64 subsets do:
- `{B, C, E}` (`4 + 8 + 6`);
- `{A1, C, D, E}` (`1 + 8 + 3 + 6`);
- `{A2, C, D, E}`, the same content as the second with the other `10`.

As contents there are two:
- **X1** = three `16` + four `10` + one `45` + three `1` + three `16bar`, which holds the given `10`.
- **X2** = four `16` + four `16bar` + one `45`, which does not hold the given `10`.

Both need the other parity's three `16bar` and the adjoint. No content with `A1` and without `E` reaches `18`; the
largest such is `{A1, A2, B, C, D}`, at `17`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** None. The read is `holon-unify`'s running, read as RUNNING-1 and HALF-1 read it, through a new
example `carry1.rs`:
- the indices as exact rationals;
- the contents enumerated as bitmasks;
- the two-loop equation integrated by fourth-order Runge-Kutta in `t`, with `N = 4096` steps from `ln E_cell` to
  `ln M*`.

The coefficient formulas are the single-group case of Martin and Vaughn's, the coefficients `running.rs` already
carries (`RUNNING1_RESULTS.md`, the coefficients line).

| gate | what it reads | green when |
|---|---|---|
| G-B3 | the formulas of section 2 applied to SU(3) with the MSSM's coloured content (twelve fundamentals, `T = 1/2`, `C_2 = 4/3`; `C_2(G) = 3`) | `b = -3` and `b2 = 14`, equal as rationals to `running.rs`'s `b_3` and `b_33` |
| G-SU5 | the one-loop formula on Kapetanakis, Mondragon and Zoupanos's finite SU(5) (three `(5bar + 10)`, four `(5 + 5bar)`, one `24`; `T(5) = 1/2`, `T(10) = 3/2`, `T(24) = 5`, `C_2 = 5`) | `b = 0` exactly |
| G-ONE | the integrator with `b2` set to `0`, at `b = -18` and `b = +6` | `1/alpha (M*)` equals `8 pi + (b / 2 pi) L` to `1e-10` |
| G-STEP | the read at `N` and `2N` steps, every content | the largest difference in `1/alpha (M*)` below `1e-8` |
| G-COUNT | the enumeration | exactly 64 contents; the subset sums of section 2 reproduced for all 64 |

## 4. Plants (each must turn its gate red, and is nonzero in the sector the plant acts on)

| plant | fault | gate | failing number |
|---|---|---|---|
| P-B3 | the `4 C_2(R)` term of `b2` with the sign reversed | G-B3 | `b2 = 6 (6 - 16/3) - 54 = -50` in place of `14` |
| P-SU5 | three `(5 + 5bar)` in place of four | G-SU5 | `b = -1` |
| P-ONE | `b / pi` in place of `b / 2 pi` in the integrator | G-ONE | at `b = -18` the read differs from the closed form by `19.2` |
| P-STEP | `N = 4` steps | G-STEP | the difference between `N` and `2N` exceeds `1e-8` at `b2 != 0` |
| P-COUNT | piece `E`'s `T` as `3` | G-COUNT | the subset sums differ from section 2's, and the `b = 0` contents change |

## 5. Staked, before the read

**Line B** (every content): its `b`, an exact rational. Forecast: the three subsets of section 2 at `b = 0`, every
other content at `b != 0`. This forecast is certain from the counts; the line puts them on the record from the
instrument.

**Line R** (each content with `b = 0`): `D = 1/alpha_U (M*) - 25.2511`, from the two-loop gauge-only running started at
`8 pi` at `E_cell`. The two-loop terms were not computed. The order-of-magnitude estimate in view (section "Seen")
forecasts **R-OUT** for both X1 and X2.

## 6. Outcomes: one branch for each line

**Line B**, per content:

| branch | condition |
|---|---|
| B-NOT-READ | a gate red |
| B-ZERO | `b = 0` exactly |
| B-RUNS | `b != 0` |

**Line R**, per content with B-ZERO. The edge is HALF-1's SO(10) scheme shift, `0.212`, the largest known term between
the half as stated and the engine's coupling at `M*`:

| branch | condition |
|---|---|
| R-NOT-READ | a gate red, or B not ZERO |
| R-WITHIN | `abs(D) <= 0.212` |
| R-OUT | `abs(D) > 0.212` |

Exactly one branch fires per line. The engine is deterministic, so a rerun gives the same bits.

**Printed beside, deciding no branch:**
- For every content: `b`, `b2`, the one-loop `1/alpha (M*)`, and the two-loop `1/alpha (M*)`.
- For X1 and X2: the share of `b2 alpha / (8 pi^2) L` that Yukawa terms would have to cancel for two-loop finiteness.
- `D` against the gap `0.1184`, the MS-bar gaps `-0.0143` and `-0.0938`, and the meeting scale's error `0.0076`.

## 7. What each outcome states, and what is owed beside it

- **B-ZERO on X1 and X2 only:** among the contents the record names, `b_U = 0` above `M*` asks for the other parity
  as three further `16bar` and a chiral adjoint, with the given `10` (X1) or without it (X2). The walk gives `F` and
  `A1`; it allows the rest. Which of its allowances are fields is a derivation owed: whether the other parity's words
  are further fields or the conjugates of the generation's own.
- **R-OUT:** at two loops the gauge terms alone run `1/alpha_U` out of HALF-1's band. Finiteness at two loops then
  asks the Yukawa terms to cancel the printed share. That is the reduction-of-couplings condition, a Yukawa coupling
  fixed in units of `g`, and it is owed as a derivation with the record's unified Yukawa `1/sqrt 3`
  (`ThirdShare.third_coupling`) beside it.
- **R-WITHIN:** the gauge-only two-loop running of that content leaves `8 pi` at `M*` within HALF-1's scheme band.
- **Owed beside every outcome:**
  - The five-dimensional content of TRIPLET-C1, whose tower of levels between `M_c` and `M_s` lies below `M*`. Its
    running above `M_s` is not a four-dimensional statement.
  - The partner scale from the walk (campaigns 88, 131).
  - The walk's matching constant to the DR-bar coupling.

## Prior art

- **Convergent finding:** a unified theory finite above the unification scale.
  - Kapetanakis, Mondragon and Zoupanos, "Finite Unified Models", hep-ph/9210218, gives the one-loop condition
    `sum_i l(R_i) = 3 C_2(G)` and the finite SU(5) content of G-SU5.
  - Jones and Raby, Phys. Lett. B 143, 137 (1984).
  - Heinemeyer, Mondragon, Tracas and Zoupanos, arXiv:1904.00410.
- The two-loop coefficients: Martin and Vaughn, as on the record (`RUNNING1_RESULTS.md`).
- Mirror families (a `16bar` for each `16`) as content above unification are searched for in `PRIOR_ART.md` and the
  literature before any page calls the reading new.

witness: `CIRISHolon.ForceWholeCarry.b_zero`
witness: `CIRISHolon.StraightLine.other_parity`

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-PARITY-PROTECT, M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ.
M-PARITY-PROTECT: "parity" names the five-bit word's parity rule and the other parity's words
(`StraightLine.other_parity`); nothing here is protected by a parity. M-LOOP-BLIND: "loop"
names the order of the running, and no holonomy is read. M-SOLVED-THEN-PREDICTED: line B's counts were solved by hand
before the read and are disclosed as such. Line B is a certain forecast and carries no weight as a prediction; line R
was not computed. M-BAR-FROM-THE-READ: line R's edge, `0.212`, is HALF-1's scheme shift, on the record before this
stake. M-PLANT-SECTOR: the carrier is one example of the engine, and each plant acts in the sector its gate reads
(the coefficient formulas, the content counts, the integrator), nonzero there, with its failing number in section 4.
