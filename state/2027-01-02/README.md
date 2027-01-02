# State of the work, 2 January 2027

This branch holds everything that stood only on the cloud machine. The score is 15 of 18 and this branch does not move it. No root document changes here: text that waits for the research lead's word is in `drafts/`.

## The run that is going

**HAND-9** reads the prices of light and the electron at full strength, on the one reader kept across the beat and turned at every hop. Eight of its ten lines are in, committed before anyone has read a number (`conformance/unify/hand9_runs/read_amend3/`). Nobody opens a line's file before the certified reader has run.

To finish it on another machine, from `engine/`:

```
RUSTC_WRAPPER= CARGO_TARGET_DIR=<target> CARGO_INCREMENTAL=0 cargo build --release -p holon-unify --example hand6_read
RUSTC_WRAPPER= CARGO_TARGET_DIR=<target> CARGO_INCREMENTAL=0 cargo build --release -p holon-kernel-ref --example hand9_rays_ref
cd kernel
bash run_hand9_read.sh <target>/release/examples ../../conformance/unify/hand9_runs/read_amend3 e1h pe reader
```

`reader` prints the outcome. It goes into `drafts/HAND9_RESULTS.draft.md`, which then becomes `conformance/unify/HAND9_RESULTS.md`.

## Ready to start, one at a time

**TURN-ONE-2** reads whether the walk holds the six-copy form level by level: the families' masses. It is staked, frozen and amended (`conformance/unify/TURN_ONE2_AMEND5.md`), with no line read. Build `br3ref` and `br1ref` from `holon-kernel-ref`, then, from `conformance/unify/turn_one2_runs/`:

```
mkdir -p <home>/.local/bin <data> logs_cpu && cp cpu/grace-sched <home>/.local/bin/
HOME=<home> TO2_THREADS=4 ./cpu/remake.sh <target>/release/examples <data> 4 > logs_cpu/remake.txt   # has to end REMADE
HOME=<home> TO2_THREADS=4 ./run_all.sh <target>/release/examples <data>/data-two logs_cpu
```

**JOIN-RATE-2** reads whether one tan beta serves the top quark and the early universe. Its gates are to be run under amendment 2 first (`conformance/unify/JOIN_RATE2_STAKE.md` and its amendments; `holon-unify`, example `join_rate2_ref`, `gates`, then `plants`, then `read`).

## What is on this branch

| What | Where |
|---|---|
| The ruled meeting of many walkers, in Lean: its charges and copies, what rests, its signal bound, its charge current, its contact, its mirror law, and the program that runs it | `lean/CIRISHolon/Crew*.lean` |
| What one speed for light and the electron asks: meeting only slows a thing | `conformance/unify/ONE_SPEED_ASKS_NOTE.md`, `NeverFaster.lean`, `SteadySpeed.lean` |
| The 35 slow places of the beat, and what lifting them costs light | `SLOW_CONES_RULED_NOTE.md`, `LIGHT_LINE_NOTE.md`, `LOCAL_MIRROR_NOTE.md`, with `SlowCones.lean`, `LightLine.lean`, `LeastBalanced.lean`, `MeetsNothing.lean`, `LightOnSea.lean`, `LocalMirror.lean` |
| The neutrino row: the third tie's side carries no debt, and the link is the last frame written whole | `REST_EDGE_NOTE.md`, `LAST_FILL_NOTE.md`, `RestEdge.lean`, `LastFill.lean` |
| The hand ladder's first finding: the third form needs no rung | `conformance/unify/HAND_LADDER1_STAKE.md` and the two commits after `155a11f0` |
| HAND-9's amendments 3 and 4, their gates, the ruling, the run's eight lines | `conformance/unify/HAND9_*`, `engine/kernel/*hand9*` |
| TURN-ONE-2's amendment 5 and its instrument | `conformance/unify/TURN_ONE2_AMEND5.md`, `turn_one2_runs/cpu/` |
| The price's value, the note of 31 December with its programs and logs | `conformance/unify/PRICE_VALUE_NOTE_2026-12-31.md`, `price_value/` |
| Brief 52, the many-walker build, with the model it starts from | `drafts/CREW.md`, `crew_model/` |

The library builds and the axiom audit is green at 14,540 declarations on the Lean files as they stand here. The merge checks of `CLAUDE.md` belong to a pull request and have not been run on the joined tree.

## What waits on the research lead's word

1. The pending lines of the root documents (`drafts/PROPOSED_TEXT_ALL.md` and its three patches). The A11 line in it asks where the reader goes at the beat's end; that question is withdrawn, and the line is reworded before anything is applied.
2. The meeting rule. **Answered, 2027-01-02:** silence covers the reader and every balanced set, so a pair meets at the read's own turn times its two charges, `pi/60` a hop (`conformance/unify/READ_WHOLE_RULING_2027-01-02.md`, `READ_WHOLE_NOTE.md`, `lean/CIRISHolon/ReadWhole.lean`; branch `claude/read-whole`).
3. One reader for all things, or one for each kind of word. **Answered with 2: one reader.**
4. The many-walker build, `drafts/CREW.md`. Its Lean task is done (`CrewTables.lean`).
5. The last frame, written whole as the first is: the neutrino link's one premise.
6. A row in the plan for the step that turns the read's loss into a mass, campaign 100b (`LIGHT_LINE_NOTE.md`, section 6).

## Not on this branch

- `claude/price-form3`, the price's approved text. It is on GitHub under its own name, and meets this branch in one line of `papers/CLAIMS.tsv`.
- The run's checkpoints, 39 MB. A finished line does not need them.
