# WATER-WALK-1 amendment 1: the independent read

Read 2026-12-21 on `water/walk-water-1-instrument` by a reader who did not write the stake, the instrument or the
amendment. Read: `WATER_WALK1_PREREG.md` (sections 3, 5, 6, the `prereview` block), `WATER_WALK1_AMEND1.md` (16980a528),
`gates/g2.tsv`, `g2_values.tsv`, `g2_values_plant.tsv` (7d8c8e1e8), `water_walk_fourier.rs` and `ww_g2.rs` (f991ff3b5).
The arithmetic below is recomputed in my own script, `scratchpad/amend1-read/check.mjs` (Node), from the TSV values and
the `prereview` cells.

## 1. Does the amendment change only G2's criterion?

Yes. `git diff --stat 2b52f0075 HEAD -- WATER_WALK1_PREREG.md` is empty: the stake is untouched. The amendment commit
adds one file, `WATER_WALK1_AMEND1.md`. Every change in its "What changes" list is a change to how G2's output is
compared with the stake: the tolerance for short-printed values, the comparison of line D2's law, the map on which the
column's decay is compared. It edits no line, rule, answer, region, cell, margin or plant, and no other gate. Line D2's
cells in the `prereview` block are the stake's law values with their truncation bounds, as before. The derived margins
the amendment recomputes (C2's `9.30e-7`, E's `2.15e-8`) stay under the staked margins, so no region moves.

## 2. The four changes

**(1) Nine or more decimals within 1e-9.** This is the staked rule. Unchanged.

**(2) Fewer decimals, to the printed digits.** Justified. Frame-step growth: 1.0266337736 against `1.026634`,
`2.26e-7` off, inside half a unit (`5e-7`). CARRY's condition number: 1.31081 against `1.31`, `8.1e-4` off, inside
`5e-3`. "At most 1.17" stays a bound (IND 1.0627, COH 1.0749, D3Q19 1.1604 all under it). No weakening that matters: a
1e-9 test on a number the stake printed to six or two decimals tests the stake's rounding, not the derivation. Headroom
to the margin is large: C2's margin `2^-20 = 9.537e-7` against `9.296e-7` at 1.3108 (recomputed), so a CARRY condition
number up to about 1.345 leaves the margin intact, and the tolerance `1.315` sits well inside that. Note for the lead:
section 3 reads "at most ... `1.31` for CARRY" as a bound, and the true value 1.3108 exceeds it by `8.1e-4`; the
amendment treats `1.31` as a printed value, not a bound. It is the only place the amendment's treatment differs from a
literal reading of the stake, and no line's answer depends on it.

**(3) Line D2's law by its value inside the staked cells; A, B and the miss at box size 96 printed, not graded.**
Justified by what G2 found. The coefficients are the ill-conditioned part of a `k^4`, `k^6` fit: the independent
derivation's own five-box fit (`ind.law5`) moves IND `B` from 2.16275 to 2.16399 while the law's value at `2 pi/64`
moves by `1e-9`. Grading the coefficients to 1e-9 asks the fit for a stability binary64 speeds do not give.
The law's values are what line D2 stakes (cells), so grading them is grading what the line reads. Does it weaken G2 so
that a wrong D2 law could pass? Only by the stake's own declared uncertainty, and nothing more:

- A law value passes if it lies in the cell, which is the stake's law widened by its truncation bound (IND `1.365e-7`
  and `2.37e-10`, COH `8.73e-9` and `1.52e-11`). A wrong IND law at `2 pi/64` can pass only if it is within `1.365e-7`
  of the stake's; the ALIKE region there is `[1.000050512347, 1.000050904609]` and the cell lies inside it, so a law that
  passes the cell gives the same line answer. A wrong law that moves any answer lies outside the cell and fails.
- The two wavevectors tie the law twice per arm; at `2 pi/128` the cells are much tighter (IND `2.4e-10`, COH
  `1.5e-11`), so a wrong `A` or `B` that passes at `2 pi/64` mostly fails at `2 pi/128`.
- The four exact ratios (`ind.k64.ratio` and the rest), which are what plants P-D2C1, P-D2C2, P-D2I1 and P-D2I2 land,
  stay graded within 1e-9 and all four are MET in `g2.tsv`. I also recomputed that each exact ratio lies in its cell.
- The coefficients enter no staked quantity except through the cells.

Residual weakness, stated: criterion 3 is looser than 1e-9 on IND at `2 pi/64` (by up to `1.4e-7`). That is the width
the stake already gives its own cell, so it is not new looseness in the read.

**(4) The column's decay on the force-free map.** Justified as to effect, and slightly off as to label. Forced map:
0.99864556409, `1.09e-9` from the stake's `0.998645563`. Force-free map: 0.99864556341, `4.1e-10`. The stake's figure
is the force-free map's to nine decimals (the forced map rounds to ...564), so the amendment's reading of which map the
stake printed is correct. But section 4 gives the column's force (`j_z <- j_z - rho g` after the travel) and the walled
column that line E runs has it, so "from section 4 alone" gives the forced value and the stake's figure is a
force-free number written where the forced column's belongs. The amendment says the stake's figure is the force-free
column's; it does not say that the line E text sets it against the forced column. The effect is nil on any line: the
figure enters only `gamma_512/(1 - decay)`, and `1 - decay` differs between the maps by 5e-7 relative, the bound
`2.15e-8` the same to six digits, under the margin `2^-25 = 2.98e-8`. Could a wrong column decay pass? Tolerance
stays 1e-9 (or half a unit at nine decimals, 5e-10); the plant's decay is `0.99837283` (force-free
`0.99837282917`), `2.7e-4` off, convicted by three orders of magnitude. A wrong decay passes only if it is within 1e-9 of
`0.998645563`, which changes the bound by about `1e-6` of itself. The forced value is printed beside it, as the
amendment says.

## 3. Does G2's plant still convict?

Yes. Under the new criterion, from `g2_values_plant.tsv` and the `prereview` cells (my recomputation):

- IND law at `2 pi/64`: 1.00006615634 against the cell `[1.000050571951718, 1.0000508450038186]`: outside, `1.54e-5`
  from the centre.
- IND law at `2 pi/128`: 1.00000399385 against `[1.0000030784827392, 1.000003078956788]`: outside, `9.15e-7` from the
  centre.
- COH's law values are unchanged by the plant (inside both cells, as in the real run), so criterion 3 convicts on IND.
- Column decay, force-free: 0.99837282917 against 0.998645563: `2.73e-4` off, NOT MET.
- Frame-step growth is unchanged by the plant (1.0266337736), as in the record: the plant does not move it, so this row
  convicts nothing either way.
- CARRY condition number 1.3893 against `1.31`: `8.0e-2` off, outside half a unit: NOT MET.
- Nine other rows (V, R, C2, CARRY mean, D, the two IND ratios, the two column slopes) stay NOT MET at 1e-9 and at their
  printed digits, unchanged by the amendment. The plant is convicted by many rows that do not depend on the amendment.

## 4. Is "what was already seen" complete and true?

I find it true and complete as far as the record shows. Checked: `git log 2b52f0075..HEAD` has the instrument commit
(f991ff3b5), the gate-record commit (7d8c8e1e8) and the amendment (16980a528), plus merged unrelated work from main
(JUNO errata, scientists page, ladder, water cube); `gates/` holds `g1.tsv`, `g2.tsv` and the two value files and
nothing for G3 to G7. No staked read exists. The G2 derivation's commit message and the amendment agree on what ran: the
three implementations compared on small boxes, plus one beat of three starts on `64^3`. The instrument commit says
"on the small boxes tried so far", consistent. A one-beat byte comparison of a start is state, not a line's quantity.
Two things to state, none disqualifying:

- The instrument's author compared the independent values with the stake before writing the amendment (item 1 of
  "What was already seen", `g2.tsv`), so criterion 3's design was chosen after the author saw that all four law values
  lie in their cells. This is disclosed and is the cause of the amendment; the check I made in section 3 above is not
  circular, because the cells are the stake's.
- The `64^3` timing run's three starts and the claim that it ran no 16-beat staked start cannot be verified from commits
  (a timing run leaves no record); the absence of any G3 to G7 record, and the commit message's "small boxes tried so
  far", are consistent with it.

## 5. Recomputed containment arithmetic

From `check.mjs`: each independent law value inside its D2 cell, distance from the cell's centre against the half-width
(the quoted truncation bound):

| cell | inside | distance from centre | half-width | amendment quotes |
|---|---|---|---|---|
| IND `2 pi/64` | yes | 4.063e-9 | 1.365e-7 | 4.06e-9, 1.365e-7 |
| IND `2 pi/128` | yes | 4.327e-11 | 2.370e-10 | 4.33e-11, 2.37e-10 |
| COH `2 pi/64` | yes | 4.362e-10 | 8.732e-9 | 4.36e-10, 8.73e-9 |
| COH `2 pi/128` | yes | 4.877e-12 | 1.516e-11 | 4.88e-12, 1.52e-11 |

All four match the amendment. The four exact ratios also lie in their cells. Short-printed values: frame-step growth
differs by `2.264e-7` from `1.026634` (within `5e-7`); CARRY's 1.3108092 rounds to 1.31 at two decimals (differs by
`8.09e-4`, within `5e-3`). Column decay: forced `1.0885e-9` off, force-free `4.106e-10` off, `.toFixed(9)` of the
force-free value is `0.998645563`. C2's bound at 1.3108: `9.296e-7`, under `2^-20 = 9.537e-7`. IND's law at `2 pi/64`
is `4.04e-9` from the stake's printed value: 3.0 % of the truncation bound, 6.8 % of `2^-24`, as the amendment says.

ACCEPT (the amendment changes only G2's criterion, justifiably, and G2 still convicts its plant)
