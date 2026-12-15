# GANTT3: where the programme stands, 2026-12-15, after the fourth batch

*`GANTT.md` is the build graph. `GANTT2.md` is the log. This file is the third view: what stands tonight, what each
remaining row of the fair table owes, and what is running. It is rewritten, not appended. The previous text
(2026-12-14) is `archive/2026-12-15b/GANTT3.md`. Every claim cites its record. A front not named here stands as
`CAMPAIGNS.md` has it.*

## In one paragraph

The chain from the walk to the end theorems is one Lean file, `lean/CIRISHolon/EndToEnd.lean`: 125 theorems, zero
errors. The theorems it uses carry 104 named hypotheses: 36 discharged by the chain, 20 carried (10 by ruled principles,
7 measured, 3 owed), 42 premises of theorems stated for every value, 1 decided over data a host wrote, 1 a record, and 4
with theorems the chain does not use; the engine's numbers enter through `EngineRead`, twelve fields
(`conformance/unify/END_TO_END.md`). The walk's own CPT map discharges the antiparticle premises at every wave number
(`WalkCPT.lean`), and the gauge group is linked (`EndToEndGroup.lean`). Every row of the fair table has a theorem in Lean.
Floors 1 and 2 hold the cube walk: the frame on the cube and the step two ways onto the octahedron, all seven statements
proved (`CubeWalk.lean`), a convergent finding with Foster and Jacobson's spin on a checkerboard. Tonight's derivations:
the second light scale in closed form (`TurnBreak.lean`), the mixing the identity on every read the record holds
(`MixingAxis.lean`), the walk's supercharge and the partner's placement it forces (`OneSpeed.lean`), the weak read that
gives the table with one term added (`NuWeakRead.lean`), the matching from the act, `-8/pi` (`CarrierResponse.lean`).
Tonight's reads: SPLIT-SPECTRUM-2 (ROOT-IN at `M = 4811` GeV, H-MET at `125.13 +- 2.19` GeV, E, W, S and T-MISS, E-D
NO-ROOT), TURN-ONE-1 (NOT-READ on all twelve lines). The fair table stands at 15 of 18 for the frame (12 derived, 6 partly,
none open) against the smooth GUT's 7 and the Standard Model's 2. The root documents' changes that follow from tonight are
written out for the research lead in `conformance/unify/landing4/PROPOSED_TEXT.md`, two groups, neither applied.

## The rows that remain

Twelve rows are derived. Six are partly, each with its owed edge named (`STEELMAN.md`, "The owed edges").

| row | what the record holds tonight | what moves it to derived | campaigns |
|---|---|---|---|
| one top speed | one cell per frame proved; on the beat the electron's price `0.0205139`, alike on three directions to seven figures; on the first-order carrier at full strength its axis mean `0.0213699` (HAND-5); the hand the difference of the two prices; with all four loops one price only at isolated strengths, not as an identity (`OneSpeed.log_not_identity`) | PARTNER-SPEED-1's line D, the sign at full strength; HAND-8's read of the difference on the compounded carrier | 44 |
| gauge couplings | `8 pi` derived at the cell and carried to the meeting scale; the matching to the run derived from the act, `-8/pi` (`CarrierResponse.lean`); at `1/alpha_U = 22.586` the run finds no partner scale, `1/alpha_em` short by `6.34` to `9.22` (SPLIT-SPECTRUM-2, E-D); the soft terms held; a partner at its word's mass at tree level, one loop and on the carrier; the breaking carries R-charge `2` | the carrier's own loop on the walk, what the cell's `8 pi` is a coupling of; the breaking of `Z_4^R`, its scale and the split spectrum | 87, 88, 136 |
| other masses, mixing, Higgs | the third family from the tau; the light levels in closed form, one light scale; the second light scale in closed form, three even levels `0.064813 : 0.52621 : 1` (`TurnBreak.lean`); the mixing derived the identity on every read the record holds (`MixingAxis.lean`); HIGGS-2 over the 3,851 spectra; SPLIT-SPECTRUM-2's line H, `125.13 +- 2.19` GeV at `M = 4811` GeV | the read of the light ratios (TURN-ONE-2); a change of the read from one beat to the next that breaks the copies' turn (135); the partner spectrum | 131, 135, 87, 88, 136 |
| neutrino mass values | the rule's form derived and run; the read's line across the middle axis; four finite rows; the weak read derived up to one term, the beat's parity read against moving with the read, which gives exactly the table (`NuWeakRead.weakRead_table`); the gap ratio `33.361` frozen | the direction term from the walk; the rest row's edge; the link's form `m1^4 = 3/(8 pi N^2)`; tan beta | 118, 136 |
| matter over antimatter | the mechanism with no CP phase; the loop on the measured horizon at tan beta `51.9`; the fill derived and run | one tan beta for the join and the top, from the reader's rate at the join; the sign and size on the three-flavour walk | 136, 121, 131 |
| the early universe | no primordial B-modes, `r = 4.8e-73`; the tilt `0.9688` (`RipplesTilt.window_ns`; the bare `1 - 2 / N` gives `0.9680`); the write in thirds; the size's law and its angle; which write the sky keeps, frame `2.140e4`, after the unified group breaks | what holds the read's strength at the one-price strength from the last move on, where the ripples ask the hand under `1.21e-5`: within `1.96e-4` of it at light's share `3/16`, within `3.74e-4` at its measured floor (`EndToEnd.hand_at_last_move_diff`); HAND-8 reads where that strength is | 117, 44, 133 |

## Landed tonight

| piece | what it holds | record |
|---|---|---|
| the chain | `EndToEnd.lean` at 125 theorems; `WalkCPT.lean` (`cpt`, `cpt_travel`, `cpt_read`, `spin_only_obstruction`); `EndToEndGroup.lean` | `lean/end-to-end-4`; `END_TO_END.md` |
| the cube walk | `CubeWalk.lean`, seven statements proved; floors 1 and 2 (papers 1 and 3) | `lean/cube-walk`; `CUBE_WALK.md` |
| the second light scale and the mixing | `TurnBreak.lean`, `MixingAxis.lean` | `TURN_BREAK_NOTE.md`, `MIXING_AXIS_NOTE.md` |
| one speed | `OneSpeed.lean`: the supercharge, `exchange_forces_27`, `log_not_identity` | `ONE_SPEED_NOTE.md` |
| the weak read | `NuWeakRead.lean`, 48 theorems | `WEAK_READ_NOTE.md` |
| the matching | `CarrierResponse.lean`: `-8/pi` at `M*`; the carrier's two record forms, `-4/pi` and `-56/(3 pi)` | `CARRIER_RESPONSE.md`, `MATCHING_CARRIER_RESULTS.md`, `MATCHING_AT_THE_CELL.md` |
| SPLIT-SPECTRUM-2 | the read and its amendment | `SPLIT2_SPECTRUM_RESULTS.md` |
| PARTNER-SPEED-1 | frozen after two reviews, amendment 1 | `PARTNER_SPEED1_STAKE.md` |
| TURN-ONE-1, TURN-ONE-2 | TURN-ONE-1's results; TURN-ONE-2 frozen | `TURN_ONE1_RESULTS.md`, `TURN_ONE2_STAKE.md` |
| CROSS-RATE-1 | the form's crossing, the walk's test stopped at G-ONE, amendment 1 frozen; taken at `c0c53d36` while its read runs | `CROSS_RATE1_RESULTS.md` |

## Read tonight, each branch that fired

| read | branch | numbers | record |
|---|---|---|---|
| SPLIT-SPECTRUM-2 | ROOT-IN; H-MET; C-PASS; E, W, S, T-MISS; E-D NO-ROOT at either matching | `M = 4811` GeV; `m_h = 125.13 +- 2.19` GeV; `1/alpha_em = 125.417`, `sin^2 theta_W = 0.226465`, `alpha_s = 0.14457`, `M_t = 178.95` GeV | `SPLIT2_SPECTRUM_RESULTS.md` |
| MATCHING-CARRIER | the carrier's loop not defined on the walk; no partner scale at either form | `Delta = -4/pi` or `-56/(3 pi)` | `MATCHING_CARRIER_RESULTS.md` |
| TURN-ONE-1 | NOT-READ on all twelve lines (G-ONE, G-FORM, G-FORM-S red) | the five starts one rate at 0 of 72, 108, 108 modes | `TURN_ONE1_RESULTS.md` |

## Running, not in tonight's landing

| run | campaign | state | branch |
|---|---|---|---|
| CROSS-RATE-1 | 131 | amendment 1 frozen; the rerun from `gcells` | `unify/cross-rate1-run` |
| TURN-ONE-2 | 131 | frozen after one review; not run | `unify/turn-one2` |
| PARTNER-SPEED-1 | 44, 87 | frozen, amendment 1; line D reads the sign at full strength | `unify/partner-scale` |
| JOIN-RATE-2 | 136 | frozen after one review | `unify/one-tan-beta` |
| the three-flavour walk | 121, 131 | the sign and size of the excess on the physical densities | |
| HAND-8 | 44 | frozen; the difference on the compounded carrier | `unify/lambda-star` |
| MIXING-B-1 | 135 | the stake held at its review | `unify/mixing-b1` |
| the bound sixteen | 146 | opened 2026-12-15, stake owed | |
| thirds never alone, as dynamics | 147 | opened 2026-12-15, stake owed | |

## Carried from 2026-12-13

The heavy lane (HAND-5's lines and the electron's read, PRICE-FORM-2, the ripples' held reads), the final kernel's
tasks and the rulings asked then stand as `archive/2026-12-14l/GANTT3.md` and `CAMPAIGNS.md` have them.

## Standing rules, so they are not repeated

- This file is rewritten when a front closes or a date passes; the earlier text goes whole to `archive/`.
- A stake is committed alone before its instrument; one review, fixes in one pass, then the freeze.
- Gates before reads; every gate has a plant; a red gate means no read.
- Every build and run goes through the machine's scheduler, with the memory it will use and no more.
- A device job holds a sleep inhibitor: the machine suspends when its lid closes.
