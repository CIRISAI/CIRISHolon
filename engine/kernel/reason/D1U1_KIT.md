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
| `node d1_share.mjs --p TABLE --p-windows TABLE1500 --r-a SPLIT --r-b SPLIT --d-a SPLIT --d-b SPLIT` | D1's share `S = (P − D) / (P − R)` for each class from `f2r table` and `f2r split` output, and the bar line for each arm: "D1 bar: arm (a): S inside X, S at a word's start Y; bar (...): MET\|MISSED". The bar is decided in whole units of the inputs' fourth decimal (`2 (p − d) ≥ p − r` inside; `(p_s − d_s)(p_i − r_i) < (p_i − d_i)(p_s − r_s)` for the start under the inside), so a share of exactly 1/2 is at 1/2: in doubles `(3.3806 − 2.3883) / (3.3806 − 1.3960)` is 0.4999999999999999, and before this rule arm (b) at that `D` printed "S inside 0.5000 ... MISSED". A value that is not four decimals, and a class where `P` is not over `R`, is refused |
| `node u1_bar.mjs FILE...` | U1's bar from the four arms' lines: the count of the six scripts of two or three bytes where code3 f is under utf8 a (bar five), the count of seven where code3 f is under code3 a (bar six), English's cost with its sign, each arm's range, "U1 bar: MET\|MISSED", judged on lines of 1,500 steps alone ("U1 bar: not judged ..." for any other step). Beside the bar, read by nothing in it: code3 f less utf8 f on each script (the code with the arm held), and each arm's symbols and characters drawn in training (16 × 1,500 windows: utf8 a 3,072,000 symbols, 1,572,691 characters at the training text's 1.9534 bytes a character; utf8 f 9,216,000, 4,718,072; code3 f 9,216,000, 3,072,000; code3 a 3,072,000, 1,024,000) |

The scoring of John: each script's block of `u1_held.txt` (offsets in `u1_blocks.tsv`) as symbols of the arm's code,
cut by `u1::layout` with the arm's predictions a training window (128 for (a), 384 for (f)) and the block's own symbols
as the stream, so no window holds another script's symbols; every character of a block but its first is counted
once; a window at the block's end shorter than the arm's is fed with zeros after its last symbol, which no counted
prediction reads. `B = Σ b_i / Σ c_i`, `se = sqrt(n/(n−1) · Σ (b_i − B c_i)²) / Σ c_i` over the windows.

## The tests and the plants

- `engine/crates/holon-reason-train/tests/u1run.rs` (17 tests; one of them runs the command's own path, `command()`
  with `--steps 1 --john no` on the real files under both codes, its stream's length and weights against `train_on`
  over the training text alone, then `score_command` on those weights for Chinese against `score_john`, and another
  runs `join_command`), planted faults in `engine/crates/holon-reason-train/plants_u1run.sh` (22; one scratch copy of
  the crate, one plant a slot).
- `d1_share.test.mjs` (8 tests; one walks 118,632 exact halves on a grid of `P` and `R`, 30,469 of them under 1/2 in
  doubles) and `u1_bar.test.mjs` (7 tests) beside the tools, planted faults in `plants_d1u1.sh` (20).

## The sheet and the pins

- The worker's sheet: `/home/user/runs/d1u1/WORKER_SHEET.txt` (the sources by address and digest, the build at the
  commit the orchestrator names, the texts and their digests, the six 25-step equality checks, the six runs at 1,500
  steps with their logs, D1's `f2r logp` and `f2r split`, what to send back).
- The 25-step pins of the six runs on this machine with the workers' build: `/home/user/runs/d1u1/pins25.txt`.
- D1's `R` on this machine (the exploring pair by class) and `P`: `/home/user/runs/d1u1/d1_here.txt`.

## Choices the rows leave open, as the kit makes them

- D1's `P`: the row does not say which pair table. `d1_share.mjs` prints both, the table counted on the whole of
  TinyStories-valid (3.3806 inside, 4.4726 at a start, 2.2945 other) and the one counted on seed 1's 24,000 windows
  (3.3848, 4.4722, 2.2995), and its bar line is the whole-file table's.
- Arm (f)'s window: 385 symbols (the trainer's `Net::window_len` for (f)), 384 predictions; under `code3` that is 128
  characters, a character a beat. John is cut by `u1::layout` with `w` = 128 for (a) and 384 for (f).
- The last window of a block: as long as the block's symbols leave it, fed to the net padded with zero symbols to the
  arm's window; each counted prediction reads only the symbols before the one it predicts, so no count reads a pad.
- "Each sampling its own symbols evenly": under `utf8` the trainer's own draw over the bytes (a window starts on any byte, inside a character
  too, as `f2 train --train` draws); under `code3` `u1::draw_code`, a start drawn evenly over the
  characters that leave room.
- "Under" on one seed: `u1_bar.mjs` counts a script as under when its bits a character are lower, with no standard
  error in the count (each difference is printed with the unpaired `sqrt(se1² + se2²)` beside it). The row's terms
  define "under" through five seeds' differences and the row runs one seed ("One seed is stated as one seed").

## Where the rows and the code differ (reported; the rows are not edited)

- U1's row says "every character counted once". The layout counts every character of a block but its first, which
  has no symbol before it: 7 of John's characters are never counted (English 97,799 of 97,800, and so for each
  script). KL's row states "every character of a script's block but its first". Every U1 line is stated with "every
  character but each block's first".
- U1's first clause (code3 f under utf8 a) moves two things at once, the code and the arm, and at 1,500 steps the
  arms draw different amounts of text: (f) draws three times (a)'s symbols. The bar and the row stand; code3 f less
  utf8 f (the code with the arm held) and each arm's characters drawn are printed beside the bar.
- D1's row says the budget covers about a seventh of the walk. It covers 3,072,000 of 17,920,326 bytes, 0.1714
  (`d1walk` prints "0.171425 of the walk's bytes"), a fifth and a little under. Results state 0.171.
