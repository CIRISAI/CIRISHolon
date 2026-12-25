# The runs' kit for D1 and U1 (plan rows R28 and R29)

The rows and their bars are in `engine/kernel/briefs/REASON.md` part 6.2: "K0 the table alone", "D1 one walk of the
dictionary", "U1 the three-unit code". This kit is what a training worker needs to make the six runs and what this
machine reads beside them. No 1,500-step run is made on this machine.

## The commands

| command | what it does |
|---|---|
| `u1run train --code utf8\|code3 --arm a\|f --seed S --train u1_train.txt --held u1_held.txt --blocks u1_blocks.tsv [--steps M] --out DIR [--john yes\|no] [--win DIR]` | trains one of U1's four arms with the trainer's own loop, recipe and seed streams (`train::train`, `train::RECIPE`, streams (S, "init") and (S, "windows")); under `utf8` a window is the trainer's own (`train::draw_window`), under `code3` it is `u1::draw_code`'s, on a character of the three-unit code. Writes `arm_<a\|f>.u1-<code>.s<S>.<M>.bin` and its sha256, then scores John a script at a time and prints `U1 <code> <arm> s<S> step <M> <script>: chars C windows N bits B se S` for the seven scripts and for all seven together |
| `u1run score --code C --arm A --seed S --steps M --weights W --held H --blocks B [--script NAME] [--win DIR]` | the same scoring on saved weights, every script or the one named; `--win` writes each script's windows (`start chars bits`, a line a window) |
| `u1run join --code C --arm A --seed S --steps M --win DIR` | the seven lines and the all-script line formed again from those files |
| `node d1_share.mjs --p TABLE --p-windows TABLE1500 --r-a SPLIT --r-b SPLIT --d-a SPLIT --d-b SPLIT` | D1's share `S = (P − D) / (P − R)` for each class from `f2r table` and `f2r split` output, and the bar line for each arm: "D1 bar: arm (a): S inside X, S at a word's start Y; bar (...): MET\|MISSED" |
| `node u1_bar.mjs FILE...` | U1's bar from the four arms' lines: the count of the six scripts of two or three bytes where code3 f is under utf8 a (bar five), the count of seven where code3 f is under code3 a (bar six), English's cost with its sign, each arm's range, "U1 bar: MET\|MISSED" |

The scoring of John: each script's block of `u1_held.txt` (offsets in `u1_blocks.tsv`) as symbols of the arm's code,
cut by `u1::layout` with the arm's predictions a training window (128 for (a), 384 for (f)) and the block's own symbols
as the stream, so no window holds another script's symbols; every character of a block but its first is counted
once; a window at the block's end shorter than the arm's is fed with zeros after its last symbol, which no counted
prediction reads. `B = Σ b_i / Σ c_i`, `se = sqrt(n/(n−1) · Σ (b_i − B c_i)²) / Σ c_i` over the windows.

## The tests and the plants

- `engine/crates/holon-reason-train/tests/u1run.rs` (15 tests), planted faults in
  `engine/crates/holon-reason-train/plants_u1run.sh` (one scratch copy of the crate, one plant a slot).
- `d1_share.test.mjs` and `u1_bar.test.mjs` beside the tools, planted faults in `plants_d1u1.sh`.

## The sheet and the pins

- The worker's sheet: `/home/user/runs/d1u1/WORKER_SHEET.txt` (the sources by address and digest, the build at the
  commit the orchestrator names, the texts and their digests, the six 25-step equality checks, the six runs at 1,500
  steps with their logs, D1's `f2r logp` and `f2r split`, what to send back).
- The 25-step pins of the six runs on this machine with the workers' build: `/home/user/runs/d1u1/pins25.txt`.
- D1's `R` on this machine (the exploring pair by class) and `P`: `/home/user/runs/d1u1/d1_here.txt`.
