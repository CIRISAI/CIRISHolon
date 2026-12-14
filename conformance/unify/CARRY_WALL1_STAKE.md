# CARRY-WALL-1: `8 pi` at the record's own cutoff, and the strong coupling it predicts

**DRAFT, committed alone, before any code.** No code for this stake exists, and the engine has not been run with the
condition it stakes. Campaign 136, the gauge-couplings row. Records will be `conformance/unify/carry_wall1_runs/`. One
adversarial review, then the lead freezes.

## Seen when this was written

All on the record or in `CARRY_CONTENT_NOTE.md` (`592cfe93`, branch `unify/carry-content`), arithmetic in
`carry_content/carry_content.txt`. None of it comes from a run with this stake's condition.

- **The note's finding:** no three-family content of the record's pieces is one-loop finite (90 of 4,320 contents at
  `b_U = 0`, 12 with a solution, all with `0` or `2` net families). The carry is not a four-dimensional identity with
  those pieces.
- **TRIPLET-C1** (`TRIPLET_C1_RUN.txt`), which ran with the strong coupling measured:
  - At the representatives, the four-dimensional crossing at the cutoff is `1/alpha (M_s) = 26.774` (median,
    `x = 1.2765`), `27.027` (lowest `T_SUSY`, `x = 1.7553`) and `28.162` (shortest lifetime, `x = 3.5128`).
  - The limit `x -> 1`, the plain meeting at the nearby T5 row of TRIPLET-1, is `26.34`.
  - `8 pi = 25.1327` lies `1.21` to `3.03` below these.
  - 3,649 of 3,851 survivors have a root.
  - C2b at the median: with `x` held at `10` and `100` and `alpha_s (M_Z)` solved for the meeting, `0.1133` and
    `0.1087`.
  - The median's `e+ pi0` lifetimes, with matter on the SO(10) wall: `1.932e34` years (sharp rule) and `2.985e34`
    years (zeta rule), against Super-Kamiokande's `2.4e34`.
- **The other identification:** if the whole fixes the five-dimensional coupling made dimensionless at the cutoff,
  `g_5^2 M_s = 1/2`, then `1/alpha_4 = 4 pi^2 x`, at least `39.48` for `x > 1`. Over the representatives' `x` the
  crossing runs `26.3` to `28.2`. That identification has no root at the representatives by this arithmetic, and it is
  not staked.
- **The measured strong coupling:** `alpha_s (M_Z) = 0.1180 +- 0.0009` (PDG 2024). TRIPLET-C1 printed its sigmas
  against `0.1179`.

## 0. The spine and the record, read first (each with only what it proves)

- `CIRISHolon.ForceWholeJoin.chain_first_order` with holonomics (ruled 2026-12-13): the whole on the complete sixteen
  gives `g^2 = 1/2`, `1/alpha = 8 pi`, for the act on one multiplet.
- `CIRISHolon.ForceWholeCarry.b_zero`: on an interval where the whole holds on one multiplet, the coupling does not
  run. It does not say which coupling of a five-dimensional picture is held.
- TRIPLET-C1:
  - SO(10) on an interval, Pati-Salam on the horizon wall.
  - The solve finds `(M_c, x)` with the three couplings meeting at `M_s = x M_c`, with the strong coupling measured.
  - The tower of levels below `M_s` enters as thresholds by the sharp rule.

This stake tests none of these. It reads the solve with one condition changed.

## 1. The question, and the identification it rests on

In the record's picture the carry from the cell to the cutoff is no running, because above `M_s` the record has no
field theory. The statement is that the four-dimensional coupling of the act on the sixteen at the cutoff is `8 pi`.

**The identification, committed here before the read:** the coupling the whole fixes is the four-dimensional crossing
at `M_s`, `1/alpha (M_s)` as `boundary.rs` computes it (`t.unif.inv_g`). The research lead rules it before the freeze.
The other identification, `g_5^2 M_s = 1/2`, is decided by arithmetic ("Seen") and is not staked.

**The question.** Impose `1/alpha (M_s) = 8 pi` and free the strong coupling. Does a solution exist, and what
`alpha_s (M_Z)` does it give against the measurement?

## 2. Definitions

**The solve.** For one TRIPLET-1 survivor (its spectrum, `tan beta = 48.9`, PDG 2024's `alpha_em` and
`sin^2 theta_W`, two loops with Yukawa terms, DR-bar at `m_S = T_SUSY`, the survivor's species thresholds, the tower
by the sharp rule), find `(M_c, x, alpha_s)` such that:
1. the 1-2 crossing lies at `M_s = x M_c`;
2. the three couplings meet there, `D = 0`;
3. the crossing's `1/alpha = 8 pi`.

`M_c`, `x` and `D` are TRIPLET-C1's (`boundary.rs`: `solve_fixed_x`, `alpha_s_at_fixed_x`, `D_TOL = 1e-6`).

**The procedure.**
- At each `x`, conditions 1 and 2 are solved by `alpha_s_at_fixed_x(x)`. It uses Illinois on `alpha_s` in
  `[0.085, 0.140]`, and `solve_fixed_x` for `M_c`, as in C2b.
- Condition 3 is solved by bisection on `ln x` over `(1 + 1e-9, X_CAP = 3000]`, 60 halvings, on
  `1/alpha (M_s) - 8 pi`.
- A survivor has **no root** when that difference has one sign at both ends, or when any `x` on the path is refused
  (`ABOVE_PLANCK`, no sign change of `D` over `alpha_s`).

**At a root** the solve returns `alpha_s (M_Z)`, `M_c`, `x`, `M_s`, the number of levels, and the `e+ pi0` lifetimes
under the sharp and zeta rules with matter on the SO(10) wall (`boundary::lifetimes`, at the root's `1/alpha`).

**The bar for `alpha_s`** is HALF-1's rule, which is MASSES-1's theory budget of `1 %`: met when
`1.01 v >= c - s` and `0.99 v <= c + s`, with `c +- s = 0.1180 +- 0.0009`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** None, as HALF-1 (`HALF1_STAKE.md` line 120). The instrument is a new example `carry_wall1.rs` in
`holon-unify` that calls `boundary.rs` and `triplet.rs` unchanged.

| gate | what it reads | green when |
|---|---|---|
| G-REPLAY | the five representatives through `triplet_c1.rs`'s own path (strong coupling measured), printed by the new example in `triplet_c1.rs`'s row format | each row equal as a string to `TRIPLET_C1_RUN.txt` lines 7 to 11 |
| G-C2B | `alpha_s_at_fixed_x` at the median, `x = 10` and `x = 100` | `0.1133` and `0.1087` at four figures, the strings of `TRIPLET_C1_RUN.txt` |
| G-EIGHT | the imposed coupling | its bits are `0x403921FB54442D18`, HALF-1's G-BITS |
| G-ROOT | every reported root | `abs (1/alpha (M_s) - 8 pi) <= 1e-9` and `abs D <= 1e-6` |
| G-ERR | every call | no `Err` other than the two named refusals, and every printed value finite |

## 4. Plants (each must turn its gate red, and is nonzero in the sector the plant acts on)

| plant | fault | gate | failing number |
|---|---|---|---|
| P-REPLAY | the median survivor's `T_SUSY` moved by one part in `1e6` | G-REPLAY | the median row's string differs |
| P-C2B | `x = 10` passed as `x = 9` | G-C2B | the first string differs from `0.1133` |
| P-EIGHT | the coupling `25.13` in place of `8 pi` | G-EIGHT | the bits differ |
| P-ROOT | the bisection stopped after 4 halvings | G-ROOT | a root with `abs (1/alpha (M_s) - 8 pi) > 1e-9` |
| P-ERR | one survivor's `m_S` set to `-1` | G-ERR | an `Err` printed |

## 5. Staked, before the read

No value at the staked condition has been computed.
- At the representatives, the crossing at the measured strong coupling sits `1.21` to `3.03` above `8 pi` and rises
  with `x`. Freeing `alpha_s` moves the 1-2 crossing only through two-loop terms.
- **Forecast: WALL-NO-ROOT at the three representatives with a root.** No forecast is made over the survivors.

## 6. Outcomes: one branch for each line

One line for each of TRIPLET-C1's 3,649 survivors with a root, the three representatives first. Exactly one branch
fires on each line. The counts of each branch are printed, and every survivor's branch is reported with its index.

**Line WALL** (the branches carry the prefix `WALL`):

| branch | condition |
|---|---|
| WALL-NOT-READ | a gate red |
| WALL-NO-ROOT | no `x` in `(1, 3000]` gives `1/alpha (M_s) = 8 pi` with `D = 0` |
| WALL-MET | a root, and `alpha_s` met by the bar of section 2 |
| WALL-HIGH | a root, and `0.99 alpha_s > 0.1189` |
| WALL-LOW | a root, and `1.01 alpha_s < 0.1171` |

**Line PROTON** (each survivor with a root):

| branch | condition |
|---|---|
| PROTON-NOT-READ | no root |
| PROTON-ABOVE | the sharp-rule lifetime with matter on the SO(10) wall is at least `2.4e34` years |
| PROTON-BELOW | it is below |

The zeta-rule lifetime is printed beside. With matter on the horizon wall the tree-level `e+ pi0` amplitude is zero
(TRIPLET-C1, C4), and that is printed as the record states it.

**Printed beside, deciding no branch:** for each root, `M_c`, `x`, `M_s`, the levels, and `alpha_s`'s distance from
`0.1180` in sigma; over the survivors, the minimum, median and maximum of `alpha_s` at the roots.

## 7. What each outcome states, and what is owed beside it

- **WALL-NO-ROOT everywhere.** With the identification of section 1, the record's wall picture cannot carry `8 pi` at
  its cutoff for any survivor. Holonomics and TRIPLET-C1's picture then disagree, and the research lead rules what
  moves: the identification, the picture, or the content.
- **WALL-MET at some survivors.** `8 pi` at the record's own cutoff predicts the measured strong coupling there. With
  `alpha_em` and `sin^2 theta_W` measured, it is one measured coupling fewer than TRIPLET-C1's solve, a derivation of
  `alpha_s` in that picture.
- **WALL-HIGH or WALL-LOW at every root.** `8 pi` at the cutoff predicts the strong coupling off its measurement by
  the printed amount.
- **PROTON-BELOW at a WALL-MET survivor** puts that survivor's matter on the horizon wall, where the amplitude is zero.
- **Owed beside every outcome:** the ruling on the identification; the content above `M_s` (the note's finding); the
  partner scale (88, 131); the walk's matching constant to the DR-bar coupling.

## Prior art

- The orbifold picture is TRIPLET-C1's, with its credits: Kawamura; Altarelli and Feruglio; Hall and Nomura; Dermisek
  and Mafi, recalled there.
- A gauge coupling fixed at the compactification or string scale by a condition, not by a measurement (Kaplunovsky;
  Dienes), is to be opened before any page cites it, as HALF-1 lists it.
- Finite unification and the even family count: `CARRY_CONTENT_NOTE.md`'s credits.

witness: `CIRISHolon.ForceWholeCarry.b_zero`
witness: `CIRISHolon.ForceWholeJoin.chain_first_order`

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-SOLVED-THEN-PREDICTED, M-BAR-FROM-THE-READ, M-COND-PROBE, M-LOOP-BLIND.

- **M-LOOP-BLIND.** "Loop" names the order of the running; no holonomy is read.

- **M-SOLVED-THEN-PREDICTED.** The other identification is decided by arithmetic and not staked. The representatives'
  distance from `8 pi` at the measured strong coupling is quoted, and the forecast rests on it. No value at the staked
  condition was computed.
- **M-BAR-FROM-THE-READ.** The bar is MASSES-1's `1 %` rule as HALF-1 applies it, and the measurement is PDG 2024's.
  Both were on the record before this stake.
- **M-COND-PROBE.** Nothing is conditioned on a probe. The condition imposed is the stake's own, fixed in section 1
  before the read.
- **M-PLANT-SECTOR.** The carrier is one example of the engine, and each plant acts in the sector its gate reads (the
  replay, C2b, the coupling's bits, the root's tolerance, the refusals), nonzero there, with its failing number in
  section 4.
