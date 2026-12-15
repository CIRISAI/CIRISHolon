# GANTT3: where the programme stands, 2026-12-15

*`GANTT.md` is the build graph. `GANTT2.md` is the log. This file is the third view: what stands tonight, what each
remaining row of the fair table owes, and what is running. It is rewritten, not appended. The previous text
(2026-12-14) is `archive/2026-12-15a/GANTT3.md`. Every claim cites its record. A front not named here stands as
`CAMPAIGNS.md` has it.*

## In one paragraph

The chain from the walk to the end theorems is one Lean file, `lean/CIRISHolon/EndToEnd.lean`: 124 theorems, zero
errors. The theorems it uses carry 99 named hypotheses: 35 discharged by the chain, 20 carried (10 by ruled principles,
7 measured, 3 owed), 39 premises of theorems stated for every value, 1 decided over data a host wrote, and 4 with
theorems the chain does not use; the engine's numbers enter through `EngineRead`, twelve fields, each with its record
(`conformance/unify/END_TO_END.md`). The three owed are the weak read of the neutrino rule's rows off the corners and the
link `m1 = rho_Lambda^(1/4)` (118), and the place's last write whole, the read's strength held at the one-price strength
from the last move on (44, 117). Every row of the fair table has a theorem in Lean (`GaugeGroup.lean` for the gauge
group). New in the chain: the wall's symmetry (`wall_symmetry`: a breaking that gives the partners their
masses carries R-charge `2`, keeps every dimension-four term forbidden and opens the dimension-five term and `10 10` at
its own size, a convergent finding with Lee, Raby, Ratz and co-authors, 2011); the partner on the carrier
(`link_partner_carrier`: its frame is the word's beat at every strength, light's partner massless, a gauge phase passes
the spin trace); the three derived rows as links (`link_third_family`, `link_seesaw`, `link_proton`); the neutrino
carrier, with the nodes' handedness summing to zero in each sector, run (`NuLoop.lean`). Light's two origin constants,
`+1/(40 pi^2)` and `-1/(40 pi^2)`, sum to zero to `2.3e-6`, run on a host (`partner_scale/ORIGIN_CONSTANTS.txt`). The fair
table stands at 15 of 18 for the frame (12 derived, 6 partly, none open) against the smooth GUT's 7 and the Standard
Model's 2 (`STEELMAN.md`; `CLAUDE.md`, "The maximal"). The hardening review of 2026-12-14 is answered item by item
(`conformance/unify/harden_2026_12_14/RESPONSE.md`); the items for the research lead are written out in
`PROPOSED_TEXT.md` beside it.

## The rows that remain

Twelve rows are derived. Six are partly, each with its owed edge named (`STEELMAN.md`, "The owed edges").

| row | what the record holds tonight | what moves it to derived | campaigns |
|---|---|---|---|
| one top speed | one cell per frame proved; on the beat the electron's price `0.0205139`, alike on three directions to seven figures; on the first-order carrier at full strength its axis mean `0.0213699`, the axes `0.0209930` to `0.0217049` (HAND-5); the carrier's mass as the read's compounded leak (`CompoundKeep.lean`); the hand the difference of the two prices, `(3/16) d = 2.3957e-3` there (`EndToEnd.diff_hand_numbers`) | HAND-8's read of the difference on the compounded carrier | 44 |
| gauge couplings | `8 pi` derived at the cell and carried to the meeting scale; `0.2317` and `0.1179` with `1 / alpha_U` fixed by `alpha_em` and partners at `1` TeV; `0.2320` and `0.1174` at the derived `8 pi` with one common partner scale (HALF-1); the soft terms held, a convergent finding with finite unified theories; a partner at its word's mass at tree level, one loop and on the carrier; the breaking carries R-charge `2` (`wall_symmetry`) | the breaking of `Z_4^R`, its scale and the split spectrum | 87, 88, 136 |
| other masses, mixing, Higgs | the third family from the tau; the light levels in closed form, one light scale; the mixing zero at a steady read; the stop mixing derived, `X_t / M_SUSY = 1.03` (`PARTNER_SCALE_NOTE.md`); HIGGS-2: `111.6` to `128.5` GeV over the record's 3,851 spectra, 772 within its error | the partner spectrum, on which the Higgs is one number; the turn that sets the families' scale, which is not the hand (`EndToEnd.hand_two_rows`), the second light scale (TURN-ONE-1); the read's change at the join with its three statements | 131, 135, 87, 88, 136 |
| neutrino mass values | the rule's form derived (`NuPass.lean`) and run (NU-PASS-2, lane L); the read's line across the middle axis (`NuMember.lean`); four finite rows (`NuCount.lean`); the looping's sign does not give the table, the nodes' handedness sums to zero (`NuLoop.lean`); the gap ratio `33.361` frozen | the weak read of the rows off the corners, with the row at `12 - 6 sqrt 3` not a light weak-read state | 118 |
| matter over antimatter | the mechanism with no CP phase; the loop on the measured horizon at tan beta `51.9`; the fill derived and run | one tan beta for the join and the top, from the reader's rate at the join; the sign and size on the three-flavour walk | 136, 121, 131 |
| the early universe | no primordial B-modes, `r = 4.8e-73`; the tilt `0.9688` (`RipplesTilt.window_ns`; the bare `1 - 2 / N` gives `0.9680`); the write in thirds; the size's law and its angle; which write the sky keeps, frame `2.140e4`, after the unified group breaks | what holds the read's strength at the one-price strength from the last move on, where the ripples ask the hand under `1.21e-5`: within `1.96e-4` of it at light's share `3/16`, within `3.74e-4` at its measured floor (`EndToEnd.hand_at_last_move_diff`); HAND-8 reads where that strength is | 117, 44, 133 |

## Landed tonight

| piece | what it holds | record |
|---|---|---|
| the chain | `EndToEnd.lean` with `wall_symmetry`, `link_partner_carrier`, the three rows' links and the neutrino carrier, hardened per the review (`EngineRead`, the link `m1` owed, the hand stated on HAND-6's difference) | `lean/end-to-end-3`; `END_TO_END.md` |
| the partner on the carrier | `PartnerSpeed`, `PartnerBeat`, `PartnerGauge`, `PartnerTime`; the origin constants on a host; PARTNER-SPEED-1 staked as a draft with its review | `unify/partner-scale`; `PARTNER_SPEED1_STAKE.md` |
| the neutrino carrier | `NuLoop.lean`, 10 theorems; the nodes' handedness, run | `NU_LOOP_NOTE.md` |
| the two paper drafts | "The whole" brought to the record of 2026-12-15, with the Bekenstein-Mukhanov credit (C95); "The carrier", the partner on the carrier and the hand as the difference of the two prices | `papers/drafts/9_whole`, `papers/drafts/8_carrier` |
| the hardening review | the review, the response, the fixes the record decides, and the text for the research lead | `conformance/unify/harden_2026_12_14/` |
| the gauge group in Lean | `GaugeGroup.gauge_group_four_of_132`: of 132 candidates exactly four are consistent, SO(10)'s 16 and 16bar and E6's 27 and 27bar, all computed by the kernel. With it every row of the fair table has a theorem in Lean | `lean/gauge-group`; `GAUGE_GROUP_LEAN.md` |
| the partner's coupling placed | of four placements on the beat exactly one has the logarithm the record's continuum equality requires, factor `27`, forced (`PartnerYukawa.lean`); the electron's partner loop's origin constant `-1/(24 pi^2)` against the gauge loop's `+1/(24 pi^2)`, run | `PARTNER_YUKAWA_FORMS.md`; `partner_scale/YUKAWA_ORIGIN_REFINE.txt` |
| the loops page | `docs/loops/` redrawn as four scenes (the cell, six ways, slow ways, the ball), self-test 40 of 40; not published | `docs/loops-explorer`; `docs/loops/NOTE.md` |

## Running, not in tonight's landing

| run | campaign | state | branch |
|---|---|---|---|
| TURN-ONE-1 | 131 | frozen, amendment 1; gates green, each plant convicted; no line read | `unify/turn-spread1-run` |
| CROSS-RATE-1 | 131 | frozen; gates through G-FORM-PIN green; stopped at stage G-CELLS; no line read | `unify/cross-rate1-run` |
| JOIN-RATE-2 | 136 | frozen after one review; the reader's rate at the join from its own diagrams | `unify/one-tan-beta` |
| the three-flavour walk | 121, 131 | the size of the excess on the physical densities | |
| HAND-8 | 44 | frozen; light's price against the electron's on the compounded carrier | `unify/lambda-star` |
| PARTNER-SPEED-1 | 44, 87 | the stake drafted with its review; light's price against the electron's with the partner lines | `unify/partner-scale` |
| MIXING-B-1 | 135 | the stake held at its review, with the review and the response | `unify/mixing-b1` |
| the bound sixteen | 146 | opened 2026-12-15, stake owed | |
| thirds never alone, as dynamics | 147 | opened 2026-12-15, stake owed | |
| the cube walk | | the walk as walks on a cube and an octahedron, the theorems behind the loops page | `lean/cube-walk` |

## Carried from 2026-12-13

The heavy lane (HAND-5's lines and the electron's read, PRICE-FORM-2, the ripples' held reads), the final kernel's
tasks and the rulings asked then stand as `archive/2026-12-14l/GANTT3.md` and `CAMPAIGNS.md` have them.

## Standing rules, so they are not repeated

- This file is rewritten when a front closes or a date passes; the earlier text goes whole to `archive/`.
- A stake is committed alone before its instrument; one review, fixes in one pass, then the freeze.
- Gates before reads; every gate has a plant; a red gate means no read.
- Every build and run goes through the machine's scheduler, with the memory it will use and no more.
- A device job holds a sleep inhibitor: the machine suspends when its lid closes.
