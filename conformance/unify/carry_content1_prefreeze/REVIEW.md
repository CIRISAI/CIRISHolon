# CARRY-CONTENT-1: adversarial review before the freeze

Stake: `conformance/unify/CARRY_CONTENT1_STAKE.md`, branch `unify/carry-content`, commit `ced88f5e`. One review,
reading and hand arithmetic only. No build, no run. Records read on main: `FORCE_WHOLE_CARRY.md`,
`SURVEY_GAUGE_CARRY.md`, `ForceWholeCarry.lean` (by its record), `HALF1_STAKE.md`, `HALF1_RESULTS.md`,
`TRIPLET_C1_STAKE.md`, `TRIPLET_C1_RESULTS.md`, `ThirdShare.lean`, `engine/crates/holon-unify/src/running.rs`.

The numerical checks below stay off the staked contents X1 and X2: they use the SO(10) branching, the MSSM's SU(3),
Kapetanakis-Mondragon-Zoupanos's SU(5), and a bound that holds for every `b = 0` content.

**Counts: B 3, M 5, S 5, N 3. Verdict: restate line R and section 7, then freeze.** Line B and the group theory are
right as written.

## What checks out

- **The indices.** In the normalisation `T(10) = 1`, the SU(5) branching gives each quoted index: `10 = 5 + 5bar`,
  `1/2 + 1/2 = 1`; `16 = 1 + 5bar + 10`, `0 + 1/2 + 3/2 = 2`; `45 = 24 + 10 + 10bar + 1`, `5 + 3/2 + 3/2 = 8`;
  `54 = 24 + 15 + 15bar`, `5 + 7/2 + 7/2 = 12` (SURVEY's value). `C_2(R) = T dim G / dim R`: `9/2` for the 10,
  `45/8` for the 16, `8` for the 45. All correct.
- **The sign.** `b = sum T - 3 C_2(G)` with `d(1/alpha)/dt = -b/(2 pi)` is `running.rs`'s convention: MSSM SU(3)
  gives `6 - 9 = -3 = b_3` (line 16). Three sixteens alone give `-18`, and `8 pi + (-18 / 2 pi)(6.7007) = 5.94`, as
  FORCE-WHOLE-CARRY prints.
- **The count.** Indices `A1 = 1, A2 = 1, B = 4, C = 8, D = 3, E = 6`, total `23`. A subset reaches `18` exactly when
  its complement sums to `5`: `{A1, B}`, `{A2, B}`, `{A1, A2, D}`. So the three subsets are `{A2, C, D, E}`,
  `{A1, C, D, E}`, `{B, C, E}`, as section 2 says. Every one holds `C` (without it the most is `15`) and `E` (without
  it the most is `{A1, A2, B, C, D} = 17`). The claim "with `A1` and without `E`, at most 17" is right.
- **The two-loop formula.** `b2 = sum T(R)(2 C_2(G) + 4 C_2(R)) - 6 C_2(G)^2` is the single-group gauge part of
  Martin and Vaughn's two-loop beta function (Phys. Rev. D 50, 2282), in the convention
  `beta_g = b g^3 / 16 pi^2 + b2 g^5 / (16 pi^2)^2`. MSSM SU(3): `6 (6 + 16/3) - 54 = 14 = b_33` (`running.rs` line 89).
  The conversion `d(1/alpha)/dt = -b/(2 pi) - b2 alpha/(8 pi^2)` follows from `1/alpha = 4 pi / g^2` and is the form
  `running.rs` integrates (line 216).
- **The plants P-B3, P-SU5, P-ONE.** `-50`, `-1` and `19.2` are correct (`18 x 6.7007 / 2 pi = 19.196`).

## B: blocking

**B1. Line R is decided by construction, and its forecast is a theorem, not an estimate.**
Stake: "The two-loop terms were not computed. The order-of-magnitude estimate in view ... forecasts R-OUT for both X1
and X2."
Evidence. At `b = 0`, `sum T = 3 C_2(G)`, so `2 C_2(G) sum T - 6 C_2(G)^2 = 0` and the gauge-only two-loop
coefficient is exactly `b2 = 4 sum_R T(R) C_2(R) > 0` for every content. The equation then integrates in closed form:
`(1/alpha(M*))^2 = (8 pi)^2 + b2 L / (4 pi^2)`. A bound for every `b = 0` SO(10) content with three sixteens: the
sixteens give `T C_2 = 6 x 45/8 = 33.75`; the other index `18` sits on representations with `C_2 >= 9/2` (the 10 is the
smallest), so `sum T C_2 >= 114.75` and `b2 >= 459`. Then `(1/alpha)^2 >= 631.65 + 459 x 6.7007 / 39.478 = 709.56`,
`1/alpha(M*) >= 26.64`, `D >= +1.39`, six and a half times the edge `0.212`. R-OUT fires for every content line B can
pass, before the read. And it is the term finiteness removes: Parkes and West, and Jones, Mezincescu and Yao, show that
an N = 1 theory with `b = 0` and every one-loop anomalous dimension zero (`gamma_i = 0`, the Yukawa condition) is finite
at two loops, the gauge-only `4 sum T C_2` cancelled exactly by the Yukawa terms (Kapetanakis-Mondragon-Zoupanos, quoted
on the record in `FORCE_WHOLE_CARRY.md`: the one-loop conditions "automatically ensure also two-loop finiteness"). The
"share the Yukawa terms would have to cancel" printed beside is `1` by the theorem.
Fix. Drop the gauge-only R line as a staked read; print the closed form and the bound as arithmetic. Stake instead
**line Y**: for each `b = 0` content, does the system `gamma_i^(1) = 0` for every chiral multiplet have a solution in
the SO(10)-invariant superpotential couplings, in units of `g_U`; is it isolated (Lucchesi, Piguet and Sibold's
condition for all orders); and what value does it give the third family's `16 16 10` coupling against the record's
(`ThirdShare.third_coupling`, see M4). With a solution, the running is zero to two loops and `1/alpha_U(M*) = 8 pi`,
`D = -0.1184` (HALF-1's gap) by construction; that is a statement, not a branch. The branches of line Y are
SOLUTION-ISOLATED, SOLUTION-FAMILY, NO-SOLUTION, with the third-family coupling printed beside.

**B2. The regime of line R is outside the record's own picture.**
Stake: "That picture is five-dimensional above `M_c`. This stake reads the four-dimensional contents only, and
states the five-dimensional one as owed (section 7)."
Evidence. TRIPLET-C1 puts `M_c = 7.83e15` and the cutoff `M_s = 9.99e15` GeV (median survivor; `M_s` median
`1.21e16` over survivors), both below `M* = 1.3529e16`. The whole interval from `M*` to `E_cell = 1.0998e19` lies
above the cutoff: in the record's picture there is no four-dimensional theory there, and no five-dimensional field
theory either (above `M_s` is the cutoff's own completion). Between `M_c` and `M_s` the record does not run
`1/alpha` as a power law: it counts the tower level by level with the sharp rule `S(x)` (`TRIPLET_C1_STAKE.md`
section 2), one level at the median, and the couplings meet at `M_s`, not at `M*`. A four-dimensional log run from
`E_cell` to `M*` with a four-dimensional content is therefore a read of a different theory from the one TRIPLET-C1
derived. Further, the pieces `A2` (`H^c`) and `C` (`Sigma`) are cited from fields the record gives no zero mode
(`H^c` is odd under `P`; "Sigma has no zero mode"), so as massless four-dimensional chiral multiplets they contradict
the record they cite (see S2).
Fix. State the regime in section 1 and choose one, as two separate lines: (a) the four-dimensional reading, valid only
if `M_c >= E_cell`, which the stake must then say sets aside TRIPLET-C1's proton result; or (b) the record's picture:
the carry is the identity from the cell down to `M_s`, and the read is the matching there. In (b) the four-dimensional
coupling is the five-dimensional one times the interval's length (`1/g_4^2 = (pi R / 2)/g_5^2` on
`[0, pi R/2]`), so the read is whether `8 pi`, held at the cell, and the tower of `M_s / M_c = 1.28` (one level) give
HALF-1's `25.2511` at the meeting, with TRIPLET-C1's "the tower moves the unified coupling by about 2 %" as the
scale of the term. (b) is the read the record's regime asks for; (a) is the stake's as written and is not the record's.

**B3. Section 7's licence is an artefact of the menu's multiplicity caps.**
Stake: "among the contents the record names, `b_U = 0` above `M*` asks for the other parity as three further `16bar`
and a chiral adjoint".
Evidence. The menu allows each piece at most once, and the 10 at most twice outside `D`. `SURVEY_GAUGE_CARRY.md`,
which the stake cites in "Seen", already lists `45 + 16 + 16bar + 6 x 10` at index `18` (`8 + 4 + 6`): the given `10`,
the brane pair `B`, the adjoint `C`, five further `10`s, and no `E`. With `A2` allowed once, nothing in the record
caps it at once. So "asks for the other parity" holds only for the cap the stake chose; it is not a statement about
the record.
Fix. Either let each allowed piece carry a multiplicity `0 ... n_max` with `n_max` derived (state it), and recount;
or keep the 0/1 menu and write section 7 as "among the 64 menus with each piece at most once". Add SURVEY's two
index-18 contents to "Seen".

## M: major

**M1. A1 is "given" but the space varies it.** Section 2 marks `A1` "given: the reader" and then counts 64 contents,
half without it. X2 drops the given 10. Fix: either `A1` is in every content (32 contents; the rest must carry `17` from
`{A2, B, C, D, E}`, whose complement must sum to `5`, which only `{A2, B}` does: one content, X1, and X2 leaves the
space) or `A1` is allowed, and the table says so.

**M2. No gate checks the SO(10) indices that decide line B.** G-COUNT compares the enumeration with section 2's own
sums, which is circular; G-B3 checks only SU(3). Fix: a gate G-SO10 computing `T(10), T(16), T(45)` from the SU(5)
branching above (and `C_2` from `T dim G / dim R`), green on `1, 2, 8` and `9/2, 45/8, 8`; plant: `T(16) = 3/2`
(the 10 of SU(5) alone), failing at `2` against `3/2`, and the `b = 0` subsets change.

**M3. No gate reproduces a published finite model at two loops.** G-SU5 is one loop only. Fix: a gate on
Kapetanakis-Mondragon-Zoupanos's SU(5) reading the identity `b2 = 4 sum T C_2(R)` at `b = 0`: three `5bar` (`3 x 1/2 x
12/5 = 18/5`), three `10` (`3 x 3/2 x 18/5 = 81/5`), four `5` and four `5bar` (`24/5` each), one `24` (`25`); sum `272/5`,
`b2 = 1088/5`, as rationals; with the Yukawa condition of the published model, the two-loop gauge coefficient `0`.
This gate is the one that shows line R's construction (B1).

**M4. The record's Yukawa is quoted out of its theorem.** Section 7: "the record's unified Yukawa `1/sqrt 3`
(`ThirdShare.third_coupling`)". `third_coupling` proves `c = y / sqrt 3` from `c^2 = y^2 / 3`: one copy's coupling
against the whole's, a ratio. It fixes no coupling in units of `g_U`, which is what the reduction-of-couplings
condition gives. Fix: quote it as the ratio, and name the normalisation in which line Y's solution is compared.

**M5. The bar is a scheme constant, borrowed.** `0.212 = 8 / (12 pi)` is the one-loop MS-bar to DR-bar shift at
SO(10) (`HALF1_STAKE.md` line 200). It bounds what the half means as a number, not how far a running may move it. It
is on the record before the stake (the stake says so), so M-BAR-FROM-THE-READ is answered; but under B1 no bar is
needed for line R, and under B2(b) the bar for the matching is TRIPLET-C1's tower term plus the meeting scale's
`0.0076`, which should be derived there.

## S: smaller

**S1. P-STEP has no failing number.** "the difference between `N` and `2N` exceeds `1e-8` at `b2 != 0`": the
equation at `b = 0` is `x' = -k/x`, smooth on a scale of hundreds of e-folds, and RK4 at `N = 4` (`h = 1.68`) may
pass `1e-8` on those contents. Fix: plant `N = 1` on the content `F` alone (`b = -18`, the stiffest) and print the
failing difference. The `1e-8` tolerance itself is stated, not derived: derive it from RK4's `h^4` and the read's
precision need (`0.212`).

**S2. Two "where on the record" cells contradict their sources.** `A2` is cited as `H^c` of TRIPLET-C1, and `C` as
`Sigma`; the record gives neither a zero mode (`H^c` odd under `P`; `Sigma` "has no zero mode", section 0 of the stake
itself). `B` is cited from the brane pair, which lives on the horizon wall as Pati-Salam parts, not as an SO(10)
`16 + 16bar` in the bulk. Fix: write each as "a four-dimensional field with the representation of ...", and state that
the record gives it no zero mode.

**S3. "Seen" omits SURVEY's index-18 contents** (B3), and omits that the gauge-only two-loop read is a closed form at
`b = 0` (B1). M-SOLVED-THEN-PREDICTED should cover line R as well as line B.

**S4. G-ONE checks `b2 = 0` only.** Add the closed form at `b = 0` with `b2` nonzero, off the staked contents (say
`b2 = 100`): `1/alpha(M*) = sqrt((8 pi)^2 + b2 L / 4 pi^2)` to `1e-10`.

**S5. "Exactly one branch fires per line" with per-content lines.** Line B has 64 lines and line R two; say so, and
state what the campaign reports when R fires differently on X1 and X2.

## N: notes

**N1. Kernel tier "None".** HALF-1 set the precedent (`HALF1_STAKE.md` line 120: "None: the read is `holon-unify`'s
running, with no kernel tier"). Cite that precedent by line, since "How a campaign runs" asks every campaign to name
its tier.

**N2. E rests on nothing derived.** `StraightLine.other_parity` maps the allowed words onto the conjugate
generation; step 4 reads the antiparticle as the same frame read backward, which a chiral `16` already carries. The
stake says the theorem does not decide further fields; section 7 names it as owed. Fine as stated; keep "allowed"
and never "named" for E.

**N3. Prior art.** Add Parkes and West, and Jones, Mezincescu and Yao (two-loop finiteness from the one-loop
conditions), and Lucchesi, Piguet and Sibold (all orders). Search for published finite SO(10) contents before section
7 states anything about "the contents".

## Wording

No hedge word found ("may", "might", "not yet", "suggests", "appears"), and none of "input", "setting", "fitted",
"put in" for the frame.

## Answers to items 2 and 3

**Item 2.** The two-loop formula is correct (Martin and Vaughn's single-group gauge term; it gives `running.rs`'s
`b_33 = 14`), but at `b = 0` it reduces to `b2 = 4 sum T C_2(R) >= 459` for every SO(10) content with three sixteens,
so gauge-only line R fires R-OUT by construction with `D >= +1.39`. The honest line is the Yukawa condition
`gamma_i^(1) = 0`: whether X1 and X2 admit an isolated solution in units of `g_U`, and its third-family coupling against
the record's ratio `c = y / sqrt 3`; with a solution, the running vanishes to two loops and `D = -0.1184` is arithmetic.

**Item 3.** The record's TRIPLET-C1 puts `M_c` and the cutoff `M_s` below `M*`, so the whole interval from the cell to
`M*` is above the cutoff, where the record has neither a four-dimensional nor a five-dimensional field theory, and
between `M_c` and `M_s` it counts one Kaluza-Klein level with the sharp rule, not a power law; a four-dimensional run
from the cell to `M*` is not the record's regime. The read becomes meaningful as the matching at `M_s`: `8 pi` carried
to the cutoff, the four-dimensional coupling set by the five-dimensional one over the interval's length, and the
one-level tower's term (TRIPLET-C1's "about 2 %") read against HALF-1's `25.2511` with the meeting scale's `0.0076`.
