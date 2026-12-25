# KM, the counted table and the arm read together (R39): results

REASON.md part 6.3, row "KM the table and the arm together", its two bars written at b80b42d95 before any read.

## The finding

Regime: seed 9, 1,500 steps, one text. `T` is KN's table at 5 bytes of context counted on the first 3,072,000 bytes
of TinyStories-valid (3,056,704 bytes held, no multiply-adds); `A` is arm (a) at seed 9 (3,588,096 multiply-adds a
byte, 4,400,248 bytes). Every weight and threshold is set on 400 held-out windows of TinyStories-valid (51,200
places); every read is on ORIGIN-1's 400 scoring windows (51,200 places).

```
reproduced: table 5 1.512135718, arm (a) s9 1.637913350: yes
KM mix bar: table 5 alone 1.5121 bits; mix 1.4509 bits; table less mix 0.0613 +- 0.0041; ratio 14.89; bar (ratio over 3): MET
KM gate bar: mean of g(0.25) - 0.5 g(1) = -0.0074 +- 0.0017; ratio -4.46; bar (ratio over 3): MISSED; g(1) = 0.0613, g(0.25) = 0.0232, share kept at 0.25 on the scoring windows = 0.2479
```

- **The mix bar is MET.** The table and the arm mixed with one weight for each bin of the table's entropy read
  1.4509 bits a character, under the table alone by 0.0613 (standard error 0.0041, ratio 14.89) and under the arm
  alone by 0.1871. At 1,500 steps the arm adds to a 5-byte table.
- **The gate bar is MISSED.** The quarter of places where the table is least sure hold 0.3786 of what the arm adds,
  under one half: the statistic is -0.0074 (standard error 0.0017, ratio -4.46). The row's branch for this case
  fires: the arm's addition is spread over the places, and the hand-over is placed by a period, M6's 255, 15, 5
  and 1.
- **On the scale.** The mix holds 7,456,952 bytes (table 3,056,704 + arm 4,400,248) at 3,588,096 multiply-adds a
  byte and reads 1.4509. Its training bytes, three parts, all of TinyStories-valid (`km dev`): the table's first
  3,072,000 bytes; arm (a)'s 24,000 windows, 3,072,000 predictions on 2,857,123 distinct bytes, 2,399,663 of them
  at or after byte 3,072,000; and the 400 held-out windows that set the weights, 51,600 bytes. Together the mix has
  seen 5,523,263 distinct bytes (6,195,600 counted as the table's bytes, the arm's predictions and the held-out
  bytes). No row on the record with at most its multiply-adds, its bytes held and its training bytes reads at or
  under 1.4509. The rows that read under it are each kept out by one term:
  - by bytes held, on the same 3,072,000 training bytes: KN's table at 6 bytes of context holds 7,525,176 bytes
    (68,224 more than the mix) and reads 1.4735 by KN's reading (W), 1.4485 by C and 1.4370 by D; read by K it
    needs its continuation counts too, 7,525,176 + 2,669,392 = 10,194,568 bytes, and reads 1.3859
    (`/home/user/runs/ke/score.txt`). KE's K reading of the 5-byte table holds 3,056,704 + 740,304 = 3,797,008
    bytes and reads 1.4651, over the mix.
  - by training bytes alone, at no multiply-adds and fewer bytes held, each counted on the whole file
    (19,447,282 training bytes): the 5-byte table reads 1.4402 (W), 1.4370 (C) and 1.4323 (D) in 6,469,376 bytes
    (`/home/user/runs/kn/score.txt`, `/home/user/runs/ke/score.txt`); KN's cut by contexts reads 1.3767 at 6 bytes
    and 1.3723 at 7 bytes in 4.4 MB (`/home/user/runs/kn/pursuit.txt`); KQ's C = 8 table reads 1.3211 in 4,400,248
    bytes (`/home/user/runs/kq/bar.txt`); KR's cut by cost reads 1.2564 in 4.4 MB.

  By part 6.3's definition the mix moves the frontier, at the arm's full cost, between the tables counted on
  3,072,000 bytes and the tables counted on the whole file. Reported to the orchestrator with the command
  `km read`. The pursuit read this names: the same row, the bin-weighted mix with its weights set on the same 400
  held-out windows, on KQ's whole-file C = 8 table cut to 4,400,248 bytes (1.3211) with arm (a); and the arm at
  6,000 steps when its weights stand. The bar of that read is written before it is made, by the brief's owner.

## The weights by bin (table 5, arm (a))

`w` is the weight on `T`; `H` in bits; a value equal to an edge goes to the upper bin.

| bin | H | held-out places | scoring places | w |
|---|---|---|---|---|
| 0 | [0, 0.25) | 12,746 | 12,685 | 0.95 |
| 1 | [0.25, 0.5) | 3,826 | 3,802 | 0.85 |
| 2 | [0.5, 1) | 6,946 | 7,027 | 0.75 |
| 3 | [1, 1.5) | 7,701 | 7,909 | 0.65 |
| 4 | [1.5, 2) | 6,226 | 6,207 | 0.70 |
| 5 | [2, 3) | 6,033 | 5,981 | 0.70 |
| 6 | [3, 4) | 6,137 | 6,039 | 0.55 |
| 7 | [4, inf) | 1,585 | 1,550 | 0.50 |

Every bin has held-out places; no bin falls back to the table alone. The weight on the table falls from 0.95 where
the table is sure to 0.50 where it is least sure, and the arm still takes a share of every bin.

## The gate (table 5, arm (a))

`h_f` is the value at sorted index `ceil((1 - f) N) - 1` of the 51,200 held-out `H` values (ascending, integer
arithmetic with `f` in thousandths); the gate takes the mix where `H > h_f` (strictly) and `T` alone elsewhere; at
`f = 1` every place takes the mix. `g(f)` is `T`'s bits less the gate's, the mean of the 400 windows.

| f | h_f | kept, held-out (share) | ties at h_f, held-out | kept, scoring (share) | ties at h_f, scoring | gate bits | g(f) | g(f)/g(1) |
|---|---|---|---|---|---|---|---|---|
| 1.00 | none | 51,200 (1.0000) | | 51,200 (1.0000) | | 1.4509 | 0.0613 | 1.0000 |
| 0.50 | 1.136085 | 25,600 (0.5000) | 13 | 25,534 (0.4987) | 12 | 1.4696 | 0.0425 | 0.6935 |
| 0.25 | 2.106057 | 12,798 (0.2500) | 4 | 12,691 (0.2479) | 9 | 1.4889 | 0.0232 | 0.3786 |
| 0.10 | 3.435365 | 5,119 (0.1000) | 4 | 5,100 (0.0996) | 6 | 1.5036 | 0.0086 | 0.1395 |
| 0.05 | 3.761850 | 2,535 (0.0495) | 28 | 2,572 (0.0502) | 35 | 1.5101 | 0.0020 | 0.0329 |

The 51,200 held-out places hold 17,769 distinct values of `H` (the attacker's count). Under the strict "over", a
tie at `h_f` takes `T` alone, so the held-out kept count falls under `f N` by the ties above the quantile's index:
at `f = 0.05` by 25 places (2,535 of 2,560). To nine places (`km read`): the mix 1.450855290; the gate at
`f` = 1, 0.5, 0.25, 0.1, 0.05: 1.450855290, 1.469634911, 1.488933125, 1.503584735, 1.510122475; the table less
the mix 0.061280427 +- 0.004115711; the gate statistic -0.007437621 +- 0.001666791.

What the gate does and does not price (the row's own sentence): the gate says where the arm's addition sits. It
prices no design: an arm consulted at one place in twenty still needs its state at that place, and what carries that
state is M6's.

## Printed with no bar

Table 5 with arm (a), on the scoring windows (T less it: the paired difference a window, standard error = sample sd
with `n - 1` over 20):

| predictor | bits | T less it | se | ratio |
|---|---|---|---|---|
| T, the table | 1.5121 | | | |
| A, arm (a) | 1.6379 | -0.1258 | 0.0074 | -17.06 |
| the mix by bin | 1.4509 | 0.0613 | 0.0041 | 14.89 |
| the mix, one weight 0.75 | 1.4562 | 0.0559 | 0.0040 | 13.85 |
| the product `q ∝ p_T^0.5 p_A^0.5` | 1.4578 | 0.0543 | 0.0036 | 15.28 |
| the floor, the lower of T and A a place | 1.2630 | 0.2491 | 0.0059 | 42.12 |

The weights by bin buy 0.0054 over one weight for all places. The floor is what no mix reaches.

Table 5 with arm (b) at seed 9 (1.6734; 12,804,360 bytes): the mix 1.4515, under T by 0.0606 +- 0.0041 (ratio
14.70); one weight 0.75, 1.4582; the product at a = b = 0.5, 1.4595; the floor 1.2544; the weights by bin are arm
(a)'s but 0.55 in bin 7; the gate's statistic -0.0057 +- 0.0017 (ratio -3.37), `g(0.25)/g(1)` = 0.4068. Arm (b)
draws the same 24,000 training windows as arm (a) (`run::run` draws them from the stream (seed, "windows") whatever
the arm), so its held-out windows are the same 400.

Table 3 with arm (a) (table 1.8838): the mix 1.6253, under T by 0.2586 +- 0.0046 (ratio 55.91) and under the arm
by 0.0126; one weight 0.10, 1.6290; the product at a = 0.25, b = 0.75, 1.6155, the lowest of the three combinations;
the floor 1.4451; the weights on T from 0.90 in bin 0 to 0.05 in bins 4 to 7; the gate's statistic -0.0643 +- 0.0020
(ratio -32.17), `g(0.25)/g(1)` = 0.2513.

The arm at 6,000 steps has no weights on this machine: that read is owed with them.

## The held-out windows

Starts drawn by the trainer's own rule (`draw_full`: `below(len - 4 x 129)` from one SplitMix64 draw) on the stream
`stream_seed(9, "km dev")`; a start under byte 3,072,000 is refused, and a start whose 129 bytes share a byte with
one of the 24,000 windows arm (a) trained on is refused. 661 starts drawn, 99 refused under byte 3,072,000, 162
refused for a shared byte, 400 kept; the least start is 3,176,090, so no held-out byte is in the counted bytes; no
two held-out windows share a byte. `held_starts.txt` sha256 d4a0d959...41be, `held_win.u8` sha256 51992f5e...3930.

The training windows are proved the trainer's three ways (`km dev`): `mix::training_starts` gives the windows of
`ntable::drawn_windows` at 24,000 of 24,000; KN's count on them at length 0 gives 83 entries and `n() = 3,072,000`,
KN's printed 83; each arm's start (`Net::new` on the stream (9, "init")) on the first 16 of them reads 8.053804 and
8.109076 bits a byte, the run logs' step 0 of x9-a and x9-b, 8.054 and 8.109.

The row's reading taken where it is not explicit, each the plainest, five in all:

1. the draw is the trainer's rule over the whole file with starts under 3,072,000 refused (the crate's way of
   drawing by key, as KD's sweep draws "kd held out");
2. the quantile is the value at sorted index `ceil((1 - f) N) - 1` (nearest rank);
3. "over `h_f`" is strictly greater;
4. a value of `H` equal to a bin's edge goes to the upper bin, `[lo, hi)`;
5. the arm's stored rows are used as they stand, `exp` of the f32 `ln p`, not renormalised (they sum to 1 within
   7.1e-6, inside the derived bound 1.565e-5).

The blind second author took the same five (choices 2 to 5 stated in its result) and agrees at every printed digit,
and at nine places on `T`, `A`, the mix, the gates and both statistics. Where each choice could move a bar, by the
two authors' own reads: at `f = 0.5` nearest rank gives 1.136085, upper rank 1.136352 and linear interpolation
1.136218, with the same scoring share and gate bits; at `f = 0.25`, 0.1 and 0.05 the three rules give the same
`h_f`. With `H >= h_f` the bar's statistic is -0.007425 +- 0.001667 (ratio -4.45), MISSED. No `H` on either set
lies within 1e-12 of an edge. Renormalising the arm's rows moves the mix by 1.2e-7. No choice moves either bar.

A small example of the row's words, worked by hand (the test `quantile_by_hand`): eight values 3, 1, 4, 1, 5, 9,
2, 6 sorted are 1, 1, 2, 3, 4, 5, 6, 9; at `f = 0.25` the index is `ceil(0.75 x 8) - 1 = 5`, so `h_f` = 5, and the
places "over" it are 6 and 9: two of eight, a quarter. With the values 1, 1, 2, 3, 4, 5, 5, 9 the value at index 5
is again 5, and it repeats at index 6; the strict "over" keeps only 9, one of eight: the tie goes to `T`, which is
why the held-out kept counts above sit under `f N`.

## Checks on the run

- `T`'s bits at every place equal KN's `window_bits` bit for bit, 51,200 of 51,200; `T` 1.512135718 and `A`
  1.637913350 by KN's and the log-probability path's own code.
- The places the mix reads hold the arm's own bits: summed in `logp::window_nats`'s order, each window's `A` equals
  the arm's window bits bit for bit, 400 of 400 on the scoring windows and 400 of 400 on the held-out windows, for
  arm (a) and for arm (b) (`mix::arm_windows_equal`). `km read` stops on any mismatch here, on `T`'s places and on
  the training windows.
- The training windows are checked at the start of every subcommand: `mix::training_starts` equals
  `ntable::drawn_windows` at 24,000 of 24,000, and the program stops otherwise.
- Each distribution sums to one within its derived bound: the table's largest `|sum p - 1|` 8.5e-15 against
  `(4 x 9 + 256) 2^-53` = 3.2e-14; the arm's rows, `exp` of the stored f32 `ln p`, 7.1e-6 against
  `(256 + 8 ln 2 + 1) 2^-24` = 1.6e-5 (the f32 softmax's sum of 256 terms and the f32 rounding of `ln p`; the
  derivation is in `src/mix.rs`, `ARM_SUM_TOL`).
- `km read` run three times: the first two outputs equal byte for byte but the 3-byte block's label (mended at
  8aa03549) and the seconds; the third, after the mend, prints every number of the first two unchanged, with the
  added checks, kept and tie counts and nine-place lines, and with no verdict word on the no-bar blocks.

## Files for the second author (`/home/user/runs/km/`, `km export`)

| file | what | sha256 |
|---|---|---|
| `score_logp_a.f32` | arm (a)'s rows on ORIGIN-1's 400 windows, 400 x 128 x 256 f32 little-endian `ln p`, row `t` of window `j` predicts `win[t + 1]`; mean 1.637913350 | 44634e37386a123314c636df613dd8286f33a137f3f9a31191c73da8516aeab1 |
| `held_logp_a.f32` | the same on the 400 held-out windows; mean 1.638567138 | 54164f07a6e2960123964b9b8a50f6bce2fd0616a441294017db8fef31de90f8 |
| `score_win.u8` | the scoring windows, 400 x 129 bytes (KN's `windows.u8`) | de937a05c65d9b3fa2684761dd4f28e91e890d84a9d03c04d9c2590bfae89d29 |
| `held_win.u8` | the held-out windows, 400 x 129 bytes | 51992f5edda52653f772de3e5e70247f718f363909a3b47a1b5c08bea85d3930 |

Run outputs: `dev.txt`, `read.txt` (the record, after the mend), `read.first.txt` (the first run), `export.txt`,
`suite.txt`, `plants.txt` (after the mend).

## Commands and commits

From `engine/`, through the slot; the build for this processor (`RUSTFLAGS="-C target-cpu=native"`):

```
SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/km CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="-C target-cpu=native" cargo build --release -p holon-reason-train --example km
cd /home/user/runs/km
SLOTS=2 /home/user/sched/bin/slot /home/user/targets/km/release/examples/km dev
SLOTS=2 /home/user/sched/bin/slot /home/user/targets/km/release/examples/km read
SLOTS=2 /home/user/sched/bin/slot /home/user/targets/km/release/examples/km export
```

Code: cb64db6da (`src/mix.rs`, `examples/km.rs`, `tests/mix.rs`, `plants_km.sh`, one `pub mod mix;` line in
`src/lib.rs`), 8aa035491 (the label), and the mend after the two checks (this file's last commit), on lane/km. `km read` takes 102 to 188 seconds on one core beside the
training runs.

## Tests and plants

`tests/mix.rs`, 18 tests, green: the mix sums to one; the product sums to one; weight 1 gives `T`'s bits and weight 0
`A`'s, bit for bit; the bins' edges; the quantile rule on a list of eight by hand; the weight search finds a planted
best weight (0.35, worked by hand in the test); the paired statistics by hand; the verdict at ratios 2.9, 3.0, 3.1
and 40 and at a negative mean; on made data where `A` is right exactly at the high-entropy quarter the gate's
statistic (`mix::gate_stat`, the program's own) is +0.104880, as worked by hand, and the gate at 0.25 keeps the
whole gain; on made data where `A`'s gain is spread evenly it is -0.209759; on made data with `H` = t at place t the
gates at 0.5 and 0.25 keep 64 and 32 places, `g(0.5) = g(1) / 2`, `g(0.25) = g(1) / 4`, and the statistic is
-0.209759, not the 0 a read at 0.5 gives; the weights km returns are those of the held-out set whatever the scoring
set; the gate takes the mix over `h_f` and not under; the held-out draw refuses a planted overlapping start and
starts in the counted bytes; `training_starts` gives the windows of `ntable::drawn_windows`; on a made text, a table
counted on it and an arm at its start, every place's `A` is the arm's `ln p` at the next byte and every `T` is KN's,
bit for bit, and the two checks `km read` stops on see one moved place each; covered bytes and ties by hand; the
entropy.

`plants_km.sh`, the unmutated copy green, then 18 of 22 caught at this commit and none uncaught; the last four (arm-check-off, table-check-off, covered-short, ties-over) wait for a slot in the queue job ag-km-mend-plants2 since 05:52 UTC at a load of 28, and their lines land in `plants2.txt` (`plants.txt` holds the first 10, the run cut off by a
pause of the machine; `plants2.txt` the other 12, run with `ONLY=`): weights chosen on the scoring windows; the gate
under `h_f`; the product not normalised; a refused start accepted; the sd over `n`; an edge to the lower bin; the
quantile one index high; weights 0 and 1 swapped; the mix's second weight not `1 - w`; the greatest weight on a tie;
a start in the counted bytes accepted; the entropy in nats; the attacker's three, the arm read at the byte before the
target, the bar at two standard errors, the training windows from another stream key (each reproduced uncaught on
the code before the mend: 0 of 3); the bar's gate at `f = 0.5`; the bar's `g(1)` read at 0.25; the mix statistic
flipped; the arm's place check always passing; the table's place check always passing; a covered window one byte
short; a tie counted as at or over.

The crate's whole suite (`cargo test --release -p holon-reason-train -- --test-threads=1`, one slot a test target):
52 of 52 green (arm_e 2, f2r 9, flags 5, gradient 4, mix 18, ntable 8, origin 5, pins 1), `suite.txt`; the pins test
keeps the earlier arms' bits.

## Credits

The linear mix of predictors with weights set on held-out text: Jelinek and Mercer (1980). Mixing predictors by
context in a compressor: Mahoney's PAQ. Patches cut where a byte model's entropy rises: Pagnoni and co-authors
(2024), the Byte Latent Transformer; KM's gate reads the same quantity, the small model's entropy, as the place for
the large one. A recurrent net trained with a maximum-entropy n-gram model beside it: Mikolov and co-authors (2011).
The table is Cleary and Witten's PPM (1984) with Witten and Bell's escape (1991), KN's reading.

## The two checks and the mend

The blind second author (its own Node program, not the builder's code; it read `read.txt` and `export.txt` before
writing it) agrees at every printed digit on every weight, `h_f`, gate and both bars, and within 1e-9 on `T` and
`A`. Its limit on the 1e-9 standard (the builder printed the mix, gates and statistics to four places) is mended:
`km read` now prints them to nine places, and they equal the second author's (mix 1.450855290 against its
1.450855290272; statistic -0.007437621 +- 0.001666791, the same). Its six plants were each convicted.

The attacker's nine findings, each reproduced first, then mended:

1. The real-data path had no test: the plant `arm-target` (the arm read at the byte before the target) left the 13
   tests green (reproduced on a copy of the code before the mend). Mended: `real_path_places_are_the_predictors_own`
   (a table on a made text and an arm at its start, every place's `A` and `T` bit for bit, and the checks see a
   moved place), and `km read` checks the places' `A` against the arm's window bits and stops on a mismatch.
2. Nothing tested `verdict`'s threshold: the plant `verdict-two` was not caught (reproduced). Mended:
   `verdict_at_three_standard_errors` (ratios 2.9, 3.0, 3.1, 40 and a negative mean).
3. Nothing tested `training_starts` against the trainer's stream: the plant `train-stream` was not caught
   (reproduced). Mended: `training_starts_are_the_trainers_windows`, and every subcommand stops when the count is not
   24,000 of 24,000.
4. `km read` formed the gate statistic itself, apart from the tests' copy. Mended: `mix::mix_stat`,
   `mix::gate_stat` and `mix::gains` are the one place both call; `gate_bar_reads_the_quarter_not_the_half` tells
   `f = 0.5` from `f = 0.25` (-0.209759 against 0), and the plants `gate-index`, `gate-all-index` and
   `mix-stat-flipped` are added.
5. K's bytes held for the 6-byte table were wrong: 10,194,568 with its continuation counts, not 7,525,176. Mended in
   "On the scale"; it moves no read.
6. The frontier paragraph left out the mix's training bytes and the whole-file rows. Mended: the three parts
   (5,523,263 distinct bytes, `km dev`) and each row under 1.4509 with the one term that keeps it out.
7. The no-bar blocks printed a verdict word. Mended: they print the difference, its standard error and the ratio.
8. "Not claimed" lacked the 1,500-step line. Mended below.
9. Ties were stated only at `f = 0.05`, and the edge rule was missing from the choices. Mended: kept and tie counts
   in the gate's table, equal to the attacker's, and the edge rule is choice 4.

No fix moved a number: every value of the first `read.txt` is in the new one unchanged.

## Not claimed

- Nothing here is a design: the mix runs the arm at every place, at 3,588,096 multiply-adds a byte, and the gate at
  `f` still needs the arm's state at every place it skips.
- The gate is read at 1,500 steps with an arm weaker than the table (1.6379 against 1.5121, -0.1258 +- 0.0074):
  where the gain sits is read for that arm. The arm at 6,000 steps is the owed read of the same row.
- The weights are set on 400 held-out windows of TinyStories-valid at one seed and read on one text; no read is on
  seeds 1 to 5, on another text, or on the arm at 6,000 steps.
- The frontier statement is against the rows on the record at this commit: the tables on 3,072,000 bytes that read
  under the mix hold more bytes (68,224 more read by W, C or D; 2,737,616 more read by K), and the tables that read
  under it in fewer bytes are counted on 19,447,282 bytes.
- The second author did not read the code and did not recompute the no-bar reads with arm (b), the 3-byte table or
  the product, nor the refusal of held-out windows; the attacker recomputed the held-out draw and the product's sum.
