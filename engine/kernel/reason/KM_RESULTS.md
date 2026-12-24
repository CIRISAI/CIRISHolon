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
  byte and reads 1.4509. No row on the record with at most those multiply-adds, bytes and training bytes reads at or
  under it: the nearest, KN's table at 6 bytes on the same 3,072,000 bytes, holds 7,525,176 bytes (68,224 more)
  and reads 1.4735 by KN's reading and 1.4485 (C), 1.4370 (D), 1.3859 (K) by KE's readings
  (`/home/user/runs/ke/score.txt`); KE's K reading of the 5-byte table reads 1.4651. By part 6.3's definition the
  mix moves the frontier, by bytes held, at the arm's cost. Reported to the orchestrator with the command
  `km read`. The pursuit this names: the same mix with the table read by K (KE's met reading), and the arm at
  6,000 steps when its weights stand.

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

| f | h_f | share kept, held-out | share kept, scoring | gate bits | g(f) | g(f)/g(1) |
|---|---|---|---|---|---|---|
| 1.00 | none | 1.0000 | 1.0000 | 1.4509 | 0.0613 | 1.0000 |
| 0.50 | 1.136085 | 0.5000 | 0.4987 | 1.4696 | 0.0425 | 0.6935 |
| 0.25 | 2.106057 | 0.2500 | 0.2479 | 1.4889 | 0.0232 | 0.3786 |
| 0.10 | 3.435365 | 0.1000 | 0.0996 | 1.5036 | 0.0086 | 0.1395 |
| 0.05 | 3.761850 | 0.0495 | 0.0502 | 1.5101 | 0.0020 | 0.0329 |

At `f = 0.05` the held-out share is 0.0495, under 0.05, because values of `H` tie at `h_f`.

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

The row's reading taken where it is not explicit, each the plainest: the draw is the trainer's rule over the whole
file with starts under 3,072,000 refused (the crate's way of drawing by key, as KD's sweep draws "kd held out"); the
quantile is the value at sorted index `ceil((1 - f) N) - 1`; "over `h_f`" is strictly greater.

## Checks on the run

- `T`'s bits at every place equal KN's `window_bits` bit for bit, 51,200 of 51,200; `T` 1.512135718 and `A`
  1.637913350 by KN's and the log-probability path's own code.
- Each distribution sums to one within its derived bound: the table's largest `|sum p - 1|` 8.5e-15 against
  `(4 x 9 + 256) 2^-53` = 3.2e-14; the arm's rows, `exp` of the stored f32 `ln p`, 7.1e-6 against
  `(256 + 8 ln 2 + 1) 2^-24` = 1.6e-5 (the f32 softmax's sum of 256 terms and the f32 rounding of `ln p`; the
  derivation is in `src/mix.rs`, `ARM_SUM_TOL`).
- `km read` run twice: the two outputs equal byte for byte but the 3-byte block's label (mended at 8aa03549) and the
  seconds.

## Files for the second author (`/home/user/runs/km/`, `km export`)

| file | what | sha256 |
|---|---|---|
| `score_logp_a.f32` | arm (a)'s rows on ORIGIN-1's 400 windows, 400 x 128 x 256 f32 little-endian `ln p`, row `t` of window `j` predicts `win[t + 1]`; mean 1.637913350 | 44634e37386a123314c636df613dd8286f33a137f3f9a31191c73da8516aeab1 |
| `held_logp_a.f32` | the same on the 400 held-out windows; mean 1.638567138 | 54164f07a6e2960123964b9b8a50f6bce2fd0616a441294017db8fef31de90f8 |
| `score_win.u8` | the scoring windows, 400 x 129 bytes (KN's `windows.u8`) | de937a05c65d9b3fa2684761dd4f28e91e890d84a9d03c04d9c2590bfae89d29 |
| `held_win.u8` | the held-out windows, 400 x 129 bytes | 51992f5edda52653f772de3e5e70247f718f363909a3b47a1b5c08bea85d3930 |

Run outputs: `dev.txt`, `read.txt` (the record), `read.first.txt` (the first run), `export.txt`, `suite.txt`.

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
`src/lib.rs`), 8aa035491 (the label), on lane/km. `km read` takes 102 to 188 seconds on one core beside the
training runs.

## Tests and plants

`tests/mix.rs`, 13 tests, green: the mix sums to one; the product sums to one; weight 1 gives `T`'s bits and weight 0
`A`'s, bit for bit; the bins' edges; the quantile rule on a list of eight by hand; the weight search finds a planted
best weight (0.35, worked by hand in the test); the paired statistics by hand; on made data where `A` is right
exactly at the high-entropy quarter the gate's statistic is +0.104880, as worked by hand, and the gate at 0.25
keeps the whole gain; on made data where `A`'s gain is spread evenly it is -0.209759, as worked by hand; the weights
km returns are those of the held-out set whatever the scoring set; the gate takes the mix over `h_f` and not under;
the held-out draw refuses a planted overlapping start and starts in the counted bytes; the entropy.

`plants_km.sh`, the unmutated copy green, then 12 of 12 caught: weights chosen on the scoring windows; the gate under
`h_f`; the product not normalised; a refused start accepted; the sd over `n`; an edge to the lower bin; the quantile
one index high; weights 0 and 1 swapped; the mix's second weight not `1 - w`; the greatest weight on a tie; a start
in the counted bytes accepted; the entropy in nats.

The crate's whole suite (`cargo test --release -p holon-reason-train -- --test-threads=1`): 47 of 47 green (arm_e 2, f2r 9, flags 5, gradient 4, mix 13, ntable 8, origin 5, pins 1), `suite.txt`; the pins test keeps the earlier arms' bits.

## Credits

The linear mix of predictors with weights set on held-out text: Jelinek and Mercer (1980). Mixing predictors by
context in a compressor: Mahoney's PAQ. Patches cut where a byte model's entropy rises: Pagnoni and co-authors
(2024), the Byte Latent Transformer; KM's gate reads the same quantity, the small model's entropy, as the place for
the large one. A recurrent net trained with a maximum-entropy n-gram model beside it: Mikolov and co-authors (2011).
The table is Cleary and Witten's PPM (1984) with Witten and Bell's escape (1991), KN's reading.

## Not claimed

- Nothing here is a design: the mix runs the arm at every place, at 3,588,096 multiply-adds a byte, and the gate at
  `f` still needs the arm's state at every place it skips.
- The weights are set on 400 held-out windows of TinyStories-valid at one seed and read on one text; no read is on
  seeds 1 to 5, on another text, or on the arm at 6,000 steps.
- The frontier statement is against the rows on the record at this commit and the 68,224 bytes by which the mix
  holds less than the 6-byte table.
