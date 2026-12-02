# S2 results: charge and the links, and the closure rule

Stake: `engine/SCAFFOLD.md` §12 and `SPEC_S2.md`, committed before any S2 code (`6eca6950`). The fragment, the referee and the gates were written against the contract by three authors who did not assemble or run them; the kernel assembled on the first join and the gates were green on the first run against the referee's pins.

## The finding

The kernel carries a gauge theory and refuses an open colour charge. The rung is LINKS-1's SU(2) chain, four sites and two colours, stepped by the exact propagator of the banked operator; the frame draws its four sites by their charge and its three links by their flux. A colour singlet is handed up as one holon with its energy posted to the ledger and comes back to the same bits. A state of four open charges (Casimir 2) asks to be handed up eight times and is refused eight times: no ledger row, the state stays fine and keeps stepping, bit for bit as if nothing had been asked.

## Gates

| gate | result |
|---|---|
| G1 bits (three starts, 64 frames each: norm, energy, Casimir, state, marks) | PASS |
| G2 conservation (drift over 64 frames at most `7.5e-13` norm, `3.5e-12` energy, `1.5e-12` Casimir; Casimir `0, 0, 2`) | PASS |
| G3 the derived tables (the propagator unitary and commuting with the Casimir; `U^8 = exp(−iW)`; lowest eigenvalue `−4.411638213375`, LINKS-1's; `W` rebuilt from hop, sites and fluxes; table bytes hash to the pin) | PASS |
| G4 fine meets coarse (energy at coarsen and at refine agree; the coarse totals are the banked ones) | PASS |
| G5 acuity (zoom out at frame 16, back at 48: the straight run's state, two tier-2 rows, one mark and an empty state while coarse) | PASS |
| G6 closure (the open state: 8 refusals, no row, never coarse, the straight run's bits) | PASS |
| G7 one holon | PASS |
| G8 regime (no imports, memory `482 482`; S0's gates 9 of 9 and S1's 9 of 9 on the joined kernel) | PASS |
| G9 cost | 1.8 µs a fine frame; the kernel is 72 539 bytes, of which 13 177 are code and the rest S2's three tables |

Plants: 9 of 9 caught (`node plants2.mjs`). The referee's W agrees with the reviewer's independent construction of the chain to every digit quoted (`−4.41164, −2.55950, −1.97430`).

**Branch (a).** The closure rule stands in the kernel. TRIPLET-C1 is staked on this carrier.

## Amendments, after the run

- S0's K6 and S1's J7 asked for 480 memory pages; `SPEC_S2.md` fixes 482 and both now ask for that.
- The plant "row sum taken from `j = 35` down" also turns G4 red: G4 compares the coarse energy with its pin by bits, and the reversed sum moves the last bits. The stake listed G1, G5 and G6; the runner allows G4 as well.

## Owed at this rung

- The tables are 59 KB because each observable has a fixed 4 KB slot; packed they are under 30 KB.
- A dense propagator is the right fine law for 36 states and the wrong one for a longer chain or SU(3): the scale-up is a list of gauge-invariant two-state rotations, each exact, the same routine reading a different table.
