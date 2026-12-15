# GAUGE-CARRY-PAID: `1 / alpha_U = 8 pi` carried from the cell to the meeting scale

witness: `CIRISHolon.GaugeCarryPaid.carry_paid` (`lean/CIRISHolon/GaugeCarryPaid.lean`: 13 declarations, 11 theorems, zero
errors, no `sorry`, no `axiom`). Spine:
`ForceWholeCarry.no_run_on`, `ForceWholeCarry.b_zero`, `ForceWholeJoin.chain_first_order`,
`ForceWholeJoin.capacity_fill`, `ForceWhole.force_whole`, `Whole.isospin_sq`. Campaign 136, the gauge-couplings row.
A derivation: no stake, no read.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BARE-CHARGE, M-COND-PROBE, M-LOOP-BLIND. M-LOOP-BLIND: "loop" names the order
of the running and no holonomy is read. M-BARE-CHARGE: "charge" is the weak isospin `t` of `Whole.sixteenIso`.
M-PLANT-SECTOR and M-PLANT-OBS: the sector is the Lean statement; the planted false statement is refused by the
checker. M-COND-PROBE: nothing here is conditioned on a run.

## The finding

**The carry is derived. Holonomics holds at every scale (ruled 2026-12-13), and from the cell down to the meeting
scale `M* = 1.3529e16` GeV the sixteen are one multiplet of the act, because the meeting scale is where the unified
group breaks. With both, the unified coupling is `1/2` at every scale of `[M*, cell]`: `1 / alpha_U = 8 pi` at `M*`,
the cell's own value, and the one-loop coefficient on the interval is zero (`carry_paid`, `carry_meets_cell`,
`b_zero_paid`).**

**At `M*`, HALF-1 read `8 pi` on the engine and found `sin^2 theta_W = 0.231962` (`+0.32 %`) and `alpha_s =
0.117392` (`-0.43 %`), both inside the `1 %` rule, with the measured `alpha_em` fixing the partner scale at `796.62`
GeV. CARRY-WALL-1 read `8 pi` at the wall's cutoff and found no root at any of 3,851 survivors (floors `25.3554` to
`26.7191`). The whole fixes the coupling at the meeting scale.**

## The proof, smallest piece first

1. **The act at a scale** (definition, `act`). The unified group breaks at one scale `v`. At and above `v` the act
   takes every word of the sixteen with one coupling, `g(mu) t^2`: the first-order form of
   `ForceWhole.coupling`, one angle for the whole multiplet. Below `v` it is any broken act.
2. **`v` is the meeting scale.** The meeting scale is the scale at which the forces meet, which is the scale at
   which the unified group breaks. The record places it at `M* = v_u^2 / m1 = 174.10^2 / 2.2404e-12 = 1.3529e16`
   GeV, from the horizon and the Higgs value (`TABLE_ROWS1_NOTE.md`, section 1; the origin of matter where the three
   forces meet). `meeting_scale` checks `1.3528e16 < M* < 1.3530e16 < 1.0999e19`, the cell
   `E_Planck / 1.110`.
3. **`hm` discharged** (`one_multiplet_above`). At every scale of `[M*, cell]` the act is one multiplet.
4. **`hone` discharged** (`writes_whole_iff`). Holonomics at a scale, in the form ruled at the cell
   (`chain_first_order`'s `hfill`, carried in the chain as `EndToEnd.Ruled.act_fills`): the act's count of words
   times the step's `log 16` fills `log 16`. By `capacity_fill` that is `sumOver p = 1`, the whole on the sixteen.
   On one multiplet the count is `8 (g/4)`, the cell's form exactly (`cell_form`).
5. **The carry** (`carry_paid`). `no_run_on` on `[M*, cell]` with 3 and 4: `g = 1/2` and `4 pi / g = 8 pi` at every
   scale; at `M*` the coupling equals the cell's; `oneLoopCoeff g M* cell = 0`.
6. **The cell's value** (`carry_meets_cell`). With the cell's premise the coupling at `M*` is the cell's derived
   `ForceWhole.coupling` on colour's axis, and `4 pi` over it is `8 pi`.
7. **No running** (`b_zero_paid`). Every one-loop running between two distinct scales of `[M*, cell]` has `b = 0`:
   `ForceWholeCarry.b_zero` with nothing left as a hypothesis but the ruled principle and the definitions.

Below `M*` the group is broken and the whole fixes one combination of the couplings, not each
(`ForceWholeCarry.broken_underdetermined`). The three couplings run there as RUNNING-1 and HALF-1 have them.

## The ledger

| row | theorem | hypothesis | what it says | how it stands |
|---|---|---|---|---|
| 22 | `ForceWholeCarry.no_run_on` | `hm : OneMultiplet` on `[M*, cell]` | the sixteen one multiplet at every scale of the interval | discharged in `carry_paid` by `one_multiplet_above`, from the definition of the act broken at the meeting scale; the group SO(10), GROUP-1 (4 of 132), the sixteen by SIXTEEN-FORCED-1, `M*` from `TABLE_ROWS1_NOTE.md` |
| 23 | `ForceWholeCarry.no_run_on` | `hone` at every scale | the whole at every scale | carried by holonomics (ruled 2026-12-13, `FORCE_WHOLE.md`) as `WritesWhole`, the cell's `hfill` form at every scale; turned into `hone` by `writes_whole_iff` |
| 24 | `ForceWholeCarry.b_zero` | `hrun` | a one-loop running on the interval | a definition, `oneLoopCoeff`; `carry_paid` gives it zero from `M*` to the cell, and `b_zero_paid` gives `b = 0` for every running of that form |
| | `GaugeCarryPaid.carry_paid` | `hle : M* <= cell` | the meeting below the cell | `meeting_scale`, arithmetic on `v_u = 174.10` GeV and `m1 = 2.2404` meV (measured: the Higgs value and the dark energy) and `E_Planck = 1.22089e19` GeV |
| | `GaugeCarryPaid.carry_meets_cell` | `hfill` at the cell | the act writes the step whole | carried as `Ruled.act_fills` (holonomics) |
| | `three_sixteens_off` | `6.70 < L` | the e-folds from the cell to `M*` | `L = ln (1.0999e19 / 1.3529e16) = 6.7007`, arithmetic on the record's numbers (`FORCE_WHOLE_CARRY.md`) |

No premise is a free hypothesis: rows 22 and 24 are discharged, row 23 is the ruled principle.

## Where the whole fixes the coupling

- **At the meeting scale.** HALF-1 (`HALF1_RESULTS.md`): `8 pi` at `M*` in the engine's scheme gives W-MET at
  `0.231962` and S-MET at `0.117392`.
- **Not at the wall's cutoff.** CARRY-WALL-1 (`CARRY_WALL1_RESULTS.md` on `unify/carry-wall1-run`, `93b35f23`):
  WALL-NO-ROOT at 3,851 of 3,851, the lowest floor `25.3554` above `8 pi` by `0.2227` (`wall_above_eight_pi`). In
  TRIPLET-C1's wall picture the tower between `M_c` and `M_s` is not one multiplet with `b = 0`, so the carry does not
  reach the wall's cutoff, and the read agrees.

## Against the perturbative count

The frame's statement is `b_U = 0` above `M*`. Three sixteens alone in supersymmetric SO(10) give `b = -18`
(`ForceWholeCarry.so10_three_sixteens`). HALF-1's room, `|b_U| <= 0.111` (its DR-bar gap `25.2511 - 8 pi = 0.1184`
over `6.70` e-folds), holds the frame's `0` and lies `162` times inside the count's `18` (`room_holds_zero`). Carried
down by `b = -18`, `8 pi` would land below `6.2` at `M*` (`5.94` at one loop), against the `25.2511` the record reads
there; `8 pi` lies within `0.12` of it (`three_sixteens_off`). So `b_U = 0` is what the record reads, and it fixes the
content above `M*`: index `18` beyond the three sixteens, the condition of finite unification, a convergent finding
credited to Kapetanakis, Mondragon and Zoupanos (hep-ph/9210218), Jones and Raby (1984), and Heinemeyer, Mondragon,
Tracas and Zoupanos (arXiv:1904.00410). `CARRY_CONTENT_NOTE.md` counts the record's pieces: none of their three-family
contents is one-loop finite, so the content is named by campaign 136's run.

## What the row holds

- **Derived:** `1 / alpha_U = 8 pi`, at the cell and at the meeting scale; the meeting scale `1.353e16` GeV from the
  horizon and the Higgs value; `b_U = 0` above it.
- **Measured, one number:** `alpha_em(M_Z)`. With the meeting value derived it is no longer used for the unified
  coupling; it closes the running below `M*` by fixing the partner scale, `796.62` GeV (HALF-1, ME-BELOW: `4.34 %`
  under the frame's window `832.79` to `2764.39` GeV).
- **Out of it:** `sin^2 theta_W = 0.231962` and `alpha_s = 0.117392`, both inside the `1 %` rule.
- So the row is one measured number fewer than the smooth GUT (one against two), the rubric's *partly*. The one run
  that makes it *derived*: the partner scale from the walk (the heavy spectrum, 88, 131), then HALF-1's three lines
  at that scale with no coupling measured.

### Proposed row (for the research lead to rule)

| gauge couplings | 14 | 3 measured | 2 measured, the third derived | partly: 1 measured, two derived; the unified coupling `1 / alpha_U = 8 pi` derived at the cell from the act written whole and carried without running to the meeting scale `1.353e16` GeV, which comes from the horizon and the Higgs value (holonomics at every scale, ruled 2026-12-13; the sixteen one multiplet above the meeting; `GaugeCarryPaid.lean`); there the measured `alpha_em` fixes the partner scale at `796.62` GeV and HALF-1 reads `sin^2 theta_W = 0.2320` and `alpha_s = 0.1174`, both inside `1 %`; the partner scale from the walk owed (88, 131) |

### Proposed line for campaign 136 (`CAMPAIGNS.md`)

The carry paid (2026-12-14, `lean/CIRISHolon/GaugeCarryPaid.lean`, `conformance/unify/GAUGE_CARRY_PAID.md`, branch
`unify/gauge-carry-paid`): the meeting scale is where the unified group breaks, so the sixteen are one multiplet from
the cell down to `M*`; with holonomics at every scale `1 / alpha_U = 8 pi` holds at `M*`, the cell's value, and
`b_U = 0` on the interval (`carry_paid`, `b_zero_paid`; ledger rows 22 to 24 discharged or ruled). CARRY-WALL-1
(`unify/carry-wall1-run`, `93b35f23`): WALL-NO-ROOT at 3,851 of 3,851, floors `25.3554` to `26.7191` above `8 pi`, the
forecast met; the whole fixes the coupling at the meeting scale, where HALF-1 reads both couplings inside `1 %`.
HALF-1's room `|b_U| <= 0.111` holds `0` and sits `162` times inside the three sixteens' `18`. Owed: the partner scale
from the walk (88, 131); the content above `M*` with index `18`, the finite-unification condition (credited).

## Planted false statement

A copy of `GaugeCarryPaid.lean` in `/tmp`, namespace renamed, with `carry_paid`'s conclusion `g Mstar = 1 / 2` changed
to `g Mstar = 1 / 3`: refused, exit status `1`, two errors (the planted conclusion, `application type mismatch`, and
`carry_meets_cell`, which rests on it, `unsolved goals`). The file itself: exit status `0`, no errors, no warnings;
`#print axioms` for `carry_paid`, `carry_meets_cell`, `b_zero_paid` and `three_sixteens_off` gives only `propext`,
`Classical.choice`, `Quot.sound`.

## Prior art

- Finite unification, `b_U = 0` above the unification scale: Kapetanakis, Mondragon and Zoupanos; Jones and Raby;
  Heinemeyer, Mondragon, Tracas and Zoupanos (above). Convergent finding.
- `sin^2 theta_W = 3/8` and the couplings from a condition on composite vector fields: Terazawa, Chikashige and Akama
  (1977), credited on the record (`FORCE_WHOLE.md`).
- `PRIOR_ART.md` C9 and C23.
