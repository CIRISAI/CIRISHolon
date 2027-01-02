# State of the work, 2 January 2027

This branch holds the work of the cloud session of 30 December to 2 January, so that it can go on anywhere. The score is 15 of 18 and this branch does not move it. No root document changes here: text that waits for the research lead's word is in `drafts/`. New commits land here as they are made.

## Going now

| What | How far | To go on from another machine |
|---|---|---|
| **JOIN-RATE-2:** does one tan beta serve the top quark and the early universe? | Running from its gates on the amended program since 11:35 UTC on 2 January. The first gate, `G-FE(i)`, had come back red: above the light cone the exchanged particle has a spike, and at the gate's two smallest couplings the spike is thinner than the program's steps. Amendment 4 takes the spike at its own width. An independent reader was asked whether it changes a criterion; it does not, and the one slip the reader found, two spikes very close together, is mended and tested. By its own unchanged limit the gate reads `0.18` against `0.5`. No line is read before every gate and its planted faults are through | Build the example `join_rate2_ref` from `holon-unify`, then from the top folder: `bash conformance/unify/join_rate2_runs/run.sh <the built program> <a folder for its stores>`. The same line goes on after a stop, with the program it started with: a program built anew starts from nothing. About a day and a half on four cores |
| **HAND-9 at the weaker strengths: one column made again** | The run's own finer check found that the grid stepped over four of the beat's slow places. The answer stands: with the finer values the least ratio is `3.0` where one price asks `1.22`. Amendment 6 makes that part again at every strength, and the results file's table changes with it | `hand9_runs/slope/theta.mjs`, then `read.mjs out_amend6` |
| **Brief 52:** the rule of many walkers that meet, on the certified many-walker kernel | The Rust referee, its pins, the JavaScript host, the gate and the planted faults are done. The gate is green on 13 of 13 tests, run three times with every byte equal: 1,432 digests against the pins, 0 differ; the record's 224 and 900 rows; one to six walkers. 54 of 54 planted faults are caught. The demo's page is made: `docs/crew/`. The results are written: `engine/kernel/CREW_RESULTS.md`. Left: the speed of a beat on a quiet machine | From `engine/kernel/`: `node gate_crew.mjs --only G13` for what is left, `node gate_crew.mjs` and `node plants_crew.mjs` for the rest. The brief is `briefs/CREW.md` |

## What is on this branch

| What | Where |
|---|---|
| **HAND-9, read.** On the ruled reader at full strength light's price is `-1.1630` and the electron's `-0.0404`. **At no weaker strength are the two one:** their difference rises with the strength all the way, so light is the cheaper by at least `1.1226` everywhere in `(0, 1]`. Of the five readers on record one holds, fresh after every hop, and one is open | `conformance/unify/HAND9_RESULTS.md`, `HAND9_*`, `hand9_runs/`, `engine/kernel/*hand9*` |
| **TURN-ONE-2, read.** The kernel holds the six-copy form level by level at the hand's size. With the turn on one direction the second pair wears `3.90` times the first, the top light level stands at `0.98` of the heavy one, and the lightest at `0.256` of the next. With the turn alike on the frames nothing is read | `TURN_ONE2_RESULTS.md`, `TURN_ONE2_*`, `turn_one2_runs/` |
| **What a reader can read.** Nothing reads a balanced set, ruled on 2 January; what follows from it | `SILENCE_RULING_2027-01-02.md`, `READ_CHARGE_NOTE.md`, `read_charge/`, `lean/CIRISHolon/ReadCharge.lean` |
| The ruled meeting of many walkers, in Lean: its charges and copies, what rests, its signal bound, its charge current, its contact, its mirror law, and the program that runs it, with a law of its own for every step | `lean/CIRISHolon/Crew*.lean` |
| What one speed for light and the electron asks: meeting only slows a thing | `ONE_SPEED_ASKS_NOTE.md`, `NeverFaster.lean`, `SteadySpeed.lean` |
| The 35 slow places of the beat, and what lifting them costs light | `SLOW_CONES_RULED_NOTE.md`, `LIGHT_LINE_NOTE.md`, `LOCAL_MIRROR_NOTE.md`, with `SlowCones.lean`, `LightLine.lean`, `LeastBalanced.lean`, `MeetsNothing.lean`, `LightOnSea.lean`, `LocalMirror.lean` |
| **The links.** No hop, read or meeting of the ruled walk reads what stands on a link, so every link's angle is a constant of the walk | `LINK_STILL_NOTE.md`, `LinkStill.lean` |
| **Light's own step, proved.** A strictly local step of the links, taken twice a frame, sends light one cell a frame along each axis, no faster in any direction, and keeps the charge at every site. Three asks leave no other. It is close to the light that the price campaigns write in by hand, and rounder. The ruled walk does not hold it | `LIGHT_STEP_NOTE.md`, `LightStep.lean`, `light_step/` |
| **What a whole turn of the clock gives away.** A walk that repeats once a beat keeps its phases only up to whole turns. With light's own step in the walk a thing at rest gives off light about once a beat, at all 21 places the step can stand. With the ruled meeting alone it lasts `337` beats above a filled sea, and the sea itself does not rest. With light held to its first band, as the price is read, a thing at rest gives off none at first order. The sameness is proved, for every light of one link a step that keeps up with the front; the chances are computed | `WHOLE_TURN_NOTE.md`, `WHOLE_TURN_FORM.md`, `whole_turn/`, `WholeTurn.lean` |
| **Massless for good.** No read of up to a bit and three quarters a beat gives a mass to a thing of one hand, whatever stands beside it; a mass asks for the mirror partner | `NODE_STAYS_NOTE.md`, `NodeStays.lean` |
| The families' five light copies: one exact equation for how each wears, which TURN-ONE-2's kernel read stands on | `LIGHT_LEVELS_NOTE.md`, `LightLevels.lean` |
| The neutrino row: the third tie's side carries no debt, and the link is the last frame written whole | `REST_EDGE_NOTE.md`, `LAST_FILL_NOTE.md`, `RestEdge.lean`, `LastFill.lean` |
| The hand ladder's first finding: the third form needs no rung | `HAND_LADDER1_STAKE.md` |
| The price's value, the note of 31 December with its programs and logs | `PRICE_VALUE_NOTE_2026-12-31.md`, `price_value/` |
| Three small tools for planted false forms in Lean: open them, check that each is refused, wrap comments | `tools/` |

Notes are in `conformance/unify/` and Lean files in `lean/CIRISHolon/` where no folder is named. The library builds and the axiom audit is green at 15,180 declarations. The merge checks of `CLAUDE.md` belong to a pull request and have not been run on the joined tree.

## What waits on the research lead's word

1. The pending lines of the root documents: `drafts/root_text/PROPOSED_TEXT.md`, 59 changes in six groups, with a table of what each group says. Tried on this branch's files: every old text is found exactly once, the declaration checker reads 0 failures, and the check of the two end pages passes 101 of 101. `SKIP=HAND9 python3 state_text.py apply every <folder>` applies them. One line more for `claude/price-form3` is in `drafts/bundle_price.patch`, and the list of 30 December is in `drafts/PROPOSED_TEXT_2026-12-30.md`.
2. What stands in place of "the reader is forced". **Answered, 2027-01-02: yes to the proposed line.** The HAND-9 group of `drafts/root_text/state_text.py`, at `full`, is applied on this branch: 19 replacements, each matched once, in `CLAUDE.md`, `STEELMAN.md`, `GANTT.md`, `CAMPAIGNS.md`, `papers/III.md`, `V.md`, `VI.md` and `CLAIMS.tsv`; the declaration checker reads 0 failures. The other groups of that file still wait. Ruled with it: light's own step is proved in Lean before the walk takes it (item 7).
3. Which charge the reader reads: the electric one, the electric and the weak one, or the beat bit. The build takes each as a table, so A14's reads can be made on all three and compared.
4. The last frame, written whole as the first is: the neutrino link's one premise.
5. A row in the plan for the step that turns the read's loss into a mass, campaign 100b (`LIGHT_LINE_NOTE.md`, section 6).
6. Plan rows B6, B7a and B7b: proposed text in `NODE_STAYS_NOTE.md` and `LINK_STILL_NOTE.md`. A crowd at the ruled strength gives light no step (`LINK_STILL_NOTE.md`, "The second road").
7. Light's own step, the one in `LIGHT_STEP_NOTE.md`. It is proved, and the advice that the walk take it is withdrawn: a charge at rest does not last a beat beside it (`WHOLE_TURN_NOTE.md`).
8. The words of row 1's end in `STEELMAN.md`, as applied on 2 January: a read of both prices "with both in it". With light's own step in the walk there is no electron at rest to read. Proposed in its place, group 2 of item 1's page: "a light that moves by itself and leaves a thing at rest alone". None is on record.
9. What keeps a thing at rest for good once things meet. It is owed by every row read on a filled sea, and it has no campaign of its own.

## Not on this branch

- `claude/read-whole`, the branch of the session that wrote READ-WHOLE: the silence ruling as it took it down, `ReadWhole.lean` and its note. It names `READ_CHARGE_NOTE.md` as the one that stands where the two differ. It changes one paragraph of `CAMPAIGNS.md`, 153. At `8d6125416` it also holds a `LightStep.lean` of its own: the wave form of light's step in 25 theorems, over any commutative ring. That file and this branch's were written at the same time and apart, and they agree: each of its statements has its counterpart here. They share one name and one namespace, and both branches changed `LIGHT_STEP_NOTE.md`. So a join keeps this branch's file and note, and gives the other file a name of its own, such as `LightStepWave.lean`.
- `claude/price-form3`, the price's approved text. It is on GitHub under its own name, and meets this branch in one line of `papers/CLAIMS.tsv`.
- HAND-9's restart files, 38 MB, and TURN-ONE-2's remade data, 900 MB. The first is for a line that did not finish, and all finished. The second is made again by `turn_one2_runs/cpu/remake.sh`.
