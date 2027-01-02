# State of the work, 2 January 2027

This branch holds the work of the cloud session of 30 December to 2 January, so that it can go on anywhere. The score is 15 of 18 and this branch does not move it. No root document changes here: text that waits for the research lead's word is in `drafts/`. New commits land here as they are made.

## Going now

| What | How far | To go on from another machine |
|---|---|---|
| **HAND-9 at weaker strengths:** does one reader, kept across the beat, give light and the electron one speed at any strength below full? | Its checks are green (`conformance/unify/hand9_runs/slope/out/`). The seven strengths and the limit at zero are running | From the top folder: `bash conformance/unify/hand9_runs/slope/run.sh <out folder> 4`. It ends with `READ.txt`. The rule is `HAND9_SLOPE_FORMS.md` with its five amendments |
| **TURN-ONE-2:** does the walk hold the six-copy form level by level, the families' masses? | Under amendment 6 every gate up to the level starts is green for the first carrier, T-ONE, G-PLACE with them; the second carrier, T-FRAME, is red on convergence, as amendment 3 foresaw. Every planted fault is convicted. The second read of the kernel's tables is going, then the lines. No line is read | See below. The logs in `conformance/unify/turn_one2_runs/logs_cpu/` show what each stage printed |
| **Brief 52:** the rule of many walkers that meet, on the certified many-walker kernel | The Rust referee is done: ten tests green, and its pins are made. A JavaScript host written apart from it gives the same 869 digests. Two faults that both programs found in the brief are mended, and the host's gate and planted faults are being run on it: `crew_wip/`, as they stood at the push | `engine/kernel/briefs/CREW.md`. Part 4 fixes every byte. `crew_ref.rs` tests the referee, `pins_crew.json` holds its digests |

**TURN-ONE-2 on another machine.** Build `br3ref` and `br1ref` from `holon-kernel-ref`, then, from `conformance/unify/turn_one2_runs/`:

```
mkdir -p <home>/.local/bin <data> logs_cpu && cp cpu/grace-sched <home>/.local/bin/
HOME=<home> TO2_THREADS=4 ./cpu/remake.sh <target>/release/examples <data> 4 > logs_cpu/remake.txt   # has to end REMADE
HOME=<home> TO2_THREADS=4 ./run_all.sh <target>/release/examples <data>/data-two logs_cpu
```

## Next

**JOIN-RATE-2** reads whether one tan beta serves the top quark and the early universe. Amendment 3 makes it go on after a stop: every finished integral is kept. It is ready and has not started. Build the example `join_rate2_ref` from `holon-unify`, then, from the top folder: `bash conformance/unify/join_rate2_runs/run.sh <the built program> <a folder for its stores>`. The same line starts it again after a stop. On four cores it takes about a day and a half. Its gates come first and no line is read before they are green.

## What is on this branch

| What | Where |
|---|---|
| **HAND-9, read.** On the ruled reader at full strength light's price is `-1.1630` and the electron's `-0.0404` | `conformance/unify/HAND9_RESULTS.md`, `HAND9_*`, `hand9_runs/`, `engine/kernel/*hand9*` |
| **What a reader can read.** Nothing reads a balanced set, ruled on 2 January; what follows from it | `SILENCE_RULING_2027-01-02.md`, `READ_CHARGE_NOTE.md`, `read_charge/`, `lean/CIRISHolon/ReadCharge.lean` |
| The ruled meeting of many walkers, in Lean: its charges and copies, what rests, its signal bound, its charge current, its contact, its mirror law, and the program that runs it, with a law of its own for every step | `lean/CIRISHolon/Crew*.lean` |
| What one speed for light and the electron asks: meeting only slows a thing | `ONE_SPEED_ASKS_NOTE.md`, `NeverFaster.lean`, `SteadySpeed.lean` |
| The 35 slow places of the beat, and what lifting them costs light | `SLOW_CONES_RULED_NOTE.md`, `LIGHT_LINE_NOTE.md`, `LOCAL_MIRROR_NOTE.md`, with `SlowCones.lean`, `LightLine.lean`, `LeastBalanced.lean`, `MeetsNothing.lean`, `LightOnSea.lean`, `LocalMirror.lean` |
| **The links.** No hop, read or meeting of the ruled walk reads what stands on a link, so every link's angle is a constant of the walk, and light's own step is owed | `LINK_STILL_NOTE.md`, `LinkStill.lean` |
| **Massless for good.** No read of up to a bit and three quarters a beat gives a mass to a thing of one hand, whatever stands beside it; a mass asks for the mirror partner | `NODE_STAYS_NOTE.md`, `NodeStays.lean` |
| The families' five light copies: one exact equation for how each wears | `LIGHT_LEVELS_NOTE.md`, `LightLevels.lean` |
| The neutrino row: the third tie's side carries no debt, and the link is the last frame written whole | `REST_EDGE_NOTE.md`, `LAST_FILL_NOTE.md`, `RestEdge.lean`, `LastFill.lean` |
| The hand ladder's first finding: the third form needs no rung | `HAND_LADDER1_STAKE.md` |
| The price's value, the note of 31 December with its programs and logs | `PRICE_VALUE_NOTE_2026-12-31.md`, `price_value/` |
| Three small tools for planted false forms in Lean: open them, check that each is refused, wrap comments | `tools/` |

Notes are in `conformance/unify/` and Lean files in `lean/CIRISHolon/` where no folder is named. The library builds and the axiom audit is green at 14,984 declarations. The merge checks of `CLAUDE.md` belong to a pull request and have not been run on the joined tree.

## What waits on the research lead's word

1. The pending lines of the root documents: `drafts/root_text/`. Two versions, `page_every.md` if no weaker strength gives one speed and `page_full.md` if that stays open. `state_text.py` applies either. One line more for `claude/price-form3` is in `drafts/bundle_price.patch`, and the list of 30 December is in `drafts/PROPOSED_TEXT_2026-12-30.md`.
2. What stands in place of "the reader is forced". HAND-9 met that claim's own stop condition.
3. Which charge the reader reads: the electric one, the electric and the weak one, or the beat bit. The build takes any of them.
4. The last frame, written whole as the first is: the neutrino link's one premise.
5. A row in the plan for the step that turns the read's loss into a mass, campaign 100b (`LIGHT_LINE_NOTE.md`, section 6).
6. Plan rows B6, B7a and B7b: proposed text in `NODE_STAYS_NOTE.md` and `LINK_STILL_NOTE.md`. Light's own step is a read of the links' field: a crowd at the ruled strength gives none (`LINK_STILL_NOTE.md`, "The second road").

## Not on this branch

- `claude/price-form3`, the price's approved text. It is on GitHub under its own name, and meets this branch in one line of `papers/CLAIMS.tsv`.
- HAND-9's restart files, 38 MB, and TURN-ONE-2's remade data, 900 MB. The first is for a line that did not finish, and all finished. The second is made again by `remake.sh`.
