# GANTT3: where the programme stands, 2026-12-14

*`GANTT.md` is the build graph. `GANTT2.md` is the log. This file is the third view: what stands tonight, what each
remaining row of the fair table owes, and what is running. It is rewritten, not appended. The previous text
(2026-12-13) is `archive/2026-12-14l/GANTT3.md`. Every claim cites its record. A front not named here stands as
`CAMPAIGNS.md` has it.*

## In one paragraph

The chain from the walk to the end theorems is one Lean file, `lean/CIRISHolon/EndToEnd.lean`: 105 theorems, zero
errors. The theorems it uses carry 78 named hypotheses: 31 discharged by the chain, 18 carried (9 by ruled principles,
7 measured, 2 owed), 25 premises of theorems stated for every value, and 4 with theorems the chain does not use
(`conformance/unify/END_TO_END.md`). The two owed are the weak read of the neutrino rule's rows off the corners (118)
and the place's last write whole, the read's strength held at the one-price strength from the last move on (44, 117). Tonight's derivations and reads: the unified
coupling `8 pi` carried to the meeting scale (`GaugeCarryPaid.lean`); the first frame's fill derived and run
(`FirstFillRate.lean`; FILL-WRITE-1 at `0.99832`); which write the sky keeps, the last move's at frame `2.140e4`, after
the unified group breaks (`RipplesEpoch.lean`, `EndToEnd.order_of_events`); the hand as the record defines it, the difference of light's price and the electron's, `(3/16) d = 2.3957e-3` at full
strength on the first-order carrier where the whole holds (`EndToEnd.diff_hand_numbers`); one pass of the moving read
carrying the dose law `1 / g` on the open line (NU-PASS-2, lane L); three derived rows in Lean (`ThirdFamily.lean`,
`NeutrinoSeesaw.lean`, `ProtonWall.lean`); the light levels in closed form with one light scale (`LightFamilies.lean`;
TURN-SPREAD-1, ONE-SCALE at 270 of 270 cells); the partners' soft terms held at `A = -M` with the sum rule, and a
partner at its word's mass at tree level and one loop (`PartnerScale.lean`, `PartnerTraceWord.lean`,
`PartnerLoop.lean`; PARTNER-READ-1, D-ZERO). The fair table stands at 15 of 18 for the frame (12 derived, 6 partly, none
open) against the smooth GUT's 7 and the Standard Model's 2 (`STEELMAN.md`; `CLAUDE.md`, "The maximal").

## The rows that remain

Twelve rows are derived. Six are partly, each with its owed edge named (`STEELMAN.md`, "The owed edges").

| row | what the record holds tonight | what moves it to derived | campaigns |
|---|---|---|---|
| one top speed | one cell per frame proved; the price `0.0205139` alike on three directions; the carrier's mass as the read's compounded leak, light the only massless thing (`CompoundKeep.lean`); the hand the difference of the two prices, `(3/16) d = 2.3957e-3` at full strength on the first-order carrier (`EndToEnd.diff_hand_numbers`) | HAND-8's read of the difference on the compounded carrier | 44 |
| gauge couplings | `8 pi` derived at the cell and carried to the meeting scale; the two-loop run from it, `0.2317` and `0.1179`; HALF-1 at a common partner scale, `0.2320` and `0.1174`; the soft terms held, a partner at its word's mass at tree level and one loop | the breaking of `Z_4^R` and its scale | 87, 88, 136 |
| other masses, mixing, Higgs | the third family from the tau; the light levels in closed form, one light scale; the mixing zero at a steady read; the stop mixing derived, `X_t / M_SUSY = 1.03`; the Higgs bracketed | the turn that sets the families' scale, which is not the hand (`EndToEnd.hand_two_rows`), the second light scale (TURN-ONE-1); the read's change at the join with its three statements; the partner spectrum, on which the Higgs is one number (HIGGS-2 read: `111.6` to `128.5` GeV over the record's 3,851 spectra, 772 within its error) | 131, 135, 88, 136 |
| neutrino mass values | the rule's form derived (`NuPass.lean`) and run (NU-PASS-2, lane L); the read's line across the middle axis (`NuMember.lean`); four finite rows (`NuCount.lean`); the gap ratio `33.361` frozen | the weak read of the rows off the corners, with the row at `12 - 6 sqrt 3` not a light weak-read state | 118 |
| matter over antimatter | the mechanism with no CP phase; the loop on the measured horizon at tan beta `51.9`; the fill derived and run | one tan beta for the join and the top, from the reader's rate at the join; the size on the three-flavour walk | 136, 121, 131 |
| the early universe | no primordial B-modes, `r = 4.8e-73`; the tilt `0.9688`; the write in thirds; the size's law and its angle; which write the sky keeps, frame `2.140e4`, after the unified group breaks | what holds the read's strength at the one-price strength from the last move on, where the ripples ask the hand under `1.21e-5` (`EndToEnd.hand_at_last_move_diff`); HAND-8 reads where that strength is | 117, 44, 133 |

## Read tonight, each branch that fired

| read | branch | numbers | record |
|---|---|---|---|
| CARRY-WALL-1 | WALL-NO-ROOT | 3,851 of 3,851; floors `25.3554` to `26.7191` above `8 pi` | `CARRY_WALL1_RESULTS.md` |
| FILL-WRITE-1 | W-INSIDE, A-AGREES | `R_W = 0.9983161` | `omega/FILL_WRITE1_RESULTS.md` |
| DL2-WASH-1 | W-ERASED (forecast) | `R2 = -0.100` on `l2`, `-7.1e-4` on `l3`; the term on `p` alone `0.99979` | `omega/DL2_WASH1_RESULTS.md` |
| TURN-SPREAD-1 | ONE-SCALE (forecast) | `r = 0.81267` to `0.82325` at 270 of 270 cells | `TURN_SPREAD1_RESULTS.md` |
| PARTNER-READ-1 | D-ZERO | the one-loop shift `0` to the last bit | `PARTNER_READ1_RESULTS.md` |
| SPLIT-SPECTRUM-1 | ROOT-IN, W-MET, S-MISS, H-BELOW, C-FAIL (each the forecast) | `M = 690.50` GeV; `alpha_s = 0.12178` | `SPLIT1_SPECTRUM_RESULTS.md` |
| SCAN-8PI-1 | N-NONE (forecast), C-NOT-READ | `alpha_s` `0.1219` to `0.1471` over 3,851 | `SCAN_EIGHT_PI1_RESULTS.md` |
| JOIN-PRODUCT-1 | P-LOW, B-ROBUST | the reader's product `7.823` against `[1.1663, 2.0290]` | `JOIN_PRODUCT1_RESULTS.md` |
| NU-DOSE-1 | DOSE-WITH at `h = 2/512`; DOSE-AGAINST at `h = ln 2` under amendment 4 | `Delta_3 = -8.442e-11`, `+1.178e-5`; the per-frame take, a premise of nothing in the chain | `NU_DOSE1_RESULTS.md`, `NU_DOSE1_RESULTS_A4.md` |
| HIGGS-2 | H-R H-BELOW; H-S N-SOME; J-SOME | `111.6` to `128.5` GeV over 3,851, 772 within error; 580 pass the Higgs, coloured, heavy-Higgs and rare-B limits together | `HIGGS2_RESULTS.md` |
| NU-PASS-1 | G-ONE-PASS red, no line read | lane R's 32 cells too short for one pass | `NU_PASS1_RESULTS.md` |
| NU-PASS-2 | DL: G-LAW met | the third orbit's doses `2.3318` and `0.6532` against their dwells, within `0.74 %`; the member not selected | `NU_PASS2_RESULTS.md` |

## Running, not in tonight's landing

| run | campaign | state | branch |
|---|---|---|---|
| TURN-ONE-1 | 131 | frozen, amendment 1; G-COUNT, G-ZERO, G-HEAVY, G-REPLAY, G-FORM-PIN green, each plant convicted; no line read | `unify/turn-spread1-run` |
| CROSS-RATE-1 | 131 | frozen; gates through G-FORM-PIN green; the run stopped at stage G-CELLS; no line read | `unify/cross-rate1-run` |
| the gauge group in Lean | 136 | the gauge group's row as a Lean statement | `lean/gauge-group` |
| JOIN-RATE-2 | 136 | frozen after one review; the reader's rate at the join from its own diagrams | `unify/one-tan-beta` |
| the three-flavour walk | 121, 131 | the size of the excess on the physical densities | |
| HAND-8 | 44 | frozen; light's price against the electron's on the compounded carrier | `unify/lambda-star` |
| MIXING-B-1 | 135 | the stake held at its review, with the review and the response | `unify/mixing-b1` |

## Carried from 2026-12-13

The heavy lane (HAND-5's lines and the electron's read, PRICE-FORM-2, the ripples' held reads), the final kernel's
tasks and the rulings asked then stand as `archive/2026-12-14l/GANTT3.md` and `CAMPAIGNS.md` have them.

## Standing rules, so they are not repeated

- This file is rewritten when a front closes or a date passes; the earlier text goes whole to `archive/`.
- A stake is committed alone before its instrument; one review, fixes in one pass, then the freeze.
- Gates before reads; every gate has a plant; a red gate means no read.
- Every build and run goes through the machine's scheduler, with the memory it will use and no more.
- A device job holds a sleep inhibitor: the machine suspends when its lid closes.
