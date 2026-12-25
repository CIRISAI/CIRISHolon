# R36: the kernel's process on a counted table (KT)

**The finding.** KT's bar is met at the table of 3 bytes of context: the kernel's process (mode 0, `k` = 30, `n` = 1,
seed 9, 1,500 steps at KD's rate 1e-1) with its read-out added to the logarithm of the table's probability reads
**1.8738** bits a character on ORIGIN-1's 400 scoring windows, against the same table alone at **1.8838**: 0.0100 under
it, 9.82 standard errors of the paired difference a window. At 5 bytes of context it is level with the table:
**1.5117** against **1.5121**, 0.0004 +- 0.0004, ratio 1.01, missed. The table of 3 bytes counted on the first
6,144,000 bytes, the text the process and the table see together, reads **1.8720**, 0.0018 +- 0.0019 under KT: at 3
bytes descent on the second 3,072,000 bytes buys what counting them buys, and at 5 bytes counting them buys 0.0415
+- 0.0039 more than descent. The pursuit at 5 bytes (seeds 10, 11 and 12; `k` at 9 and 15 on seed 9) is level with the
table at every run: ratios 0.21, -0.65, 0.78, 0.90 and 0.43. The met cell is off the frontier: the 3-byte table counted on
6,144,000 bytes reads 1.8720 at no multiply-adds in 394,984 bytes, under KT at 3 bytes (1.8738 at 8,580
multiply-adds in 401,944 bytes) on every count of the scale. KT at 5 bytes is on the frontier by the letter of the
definition and by 0.0004 bits, one standard error, level with the 5-byte table alone ("The frontier").

```text
KT bar: process on table c=5: 1.5117; table alone: 1.5121; paired difference 0.0004 +- 0.0004; ratio 1.01; bar (ratio over 3 at one cell): MISSED
KT bar: process on table c=3: 1.8738; table alone: 1.8838; paired difference 0.0100 +- 0.0010; ratio 9.82; bar (ratio over 3 at one cell): MET
```

**At KD's rate the descent of the sum diverges and recovers in every run at `k` = 30.** The batch's bits leave the
table's (1.56 at step 0 at 5 bytes, 1.94 at 3 bytes) between steps 50 and 75, while the warm-up raises the rate to
1e-1, reach 1.6e24 (c = 5, seed 9) to 1.6e45 (seed 10) bits a byte, and come back under 2 by step 400 to 500 as the
cosine lowers the rate; the runs end at 1.41 (c = 5) and 1.77 (c = 3) on their last batch. At `k` = 9 and 15 the
largest batch reading is 1.705 and 1.704 bits: no divergence. KD's process alone at the same rate and seed did not
diverge (`/home/user/runs/kd/train_m0_k30_P5_n1.1500.log`: 8.023, 4.411, 3.414, 3.239 bits at steps 0, 25, 50, 75).
The ablation on KT's own windows is in "The ablation" below.

## The regime

- Training text: TinyStories-valid, 19,447,282 bytes, sha256 `94e43181...cb38b4`. The table: counted on its first
  3,072,000 bytes, contiguous, at lengths 0 to C, read by KN's rule (`ntable`, interpolated Witten-Bell; KN_RESULTS.md).
  The process's windows: 24,000 windows of 129 bytes drawn by the trainer's sampler (`train::draw_full`) on bytes
  3,072,000 to the end (`kt::rest`), stream (seed, "kd windows"); the least start drawn at seed 9 is byte 3,072,670.
  The start: KD's (`Tables::init`, stream (seed, "kd init")).
- The sum (`src/kt.rs`): at place `t` of a window, `z = ln p_C(. | the window's bytes before t, cut at its first byte)
  + w0 + W c`, the cross-entropy of byte `t` under the soft-max of `z`; only the process's tables move.
- Recipe: KD's, `kproc::recipe(1500, 1e-1)` (ORIGIN-1's recipe in f64, 16 windows a step, clip 1.0, warm-up 100 steps,
  cosine, AdamW 0.9/0.95, decay 0.1 on E, A, W). Rate 1e-1: KD's sweep for mode 0, `k` 30, `n` 1
  (`/home/user/runs/kd/sweep_m0_k30_P5_n1.txt`: "rate 1e-1 has the least bits, 2.8511"). The pursuit's `k` = 9 and 15
  take the same rate: KD swept no rate for those shapes and KT's own scores choose none.
- Scoring: ORIGIN-1's 400 windows of 129 bytes (`train::score_starts`), bytes 80,000,000 to 81,999,999 of
  TinyStories-train (sha256 `325732e6...1d7144`), the windows' bytes sha256 `de937a05...9d29` (KD's and KN's windows
  file). 128 predictions a window. Bits: the mean over the 400 windows of the window's mean. The table alone is read by
  KN's own reader (`ntable::window_bits`); it prints KN's 1.5121357176 and 1.8838467770. Paired difference: the
  table's bits less KT's, window by window; se the sample deviation (n - 1) over 20.
- Machine: Intel Xeon @ 2.80 GHz, model 85, stepping 7, built with `-C target-cpu=native`; f64 throughout.

## The cells and the pursuit, as printed

| cell | KT | table alone | table less KT | ratio | bar | table on 6,144,000 bytes | that table less KT | tables file sha256 |
|---|---:|---:|---:|---:|---|---:|---:|---|
| c = 5, `k` 30, seed 9 | 1.5117155485 | 1.5121357176 | 0.0004201691 +- 0.0004177306 | 1.0058 | MISSED | 1.4702225517 | -0.0415 +- 0.0039 | `7205c1cf...43fd` |
| c = 3, `k` 30, seed 9 | 1.8738487392 | 1.8838467770 | 0.0099980379 +- 0.0010182812 | 9.8185 | MET | 1.8720171589 | -0.0018 +- 0.0019 | `7e9f4dd4...2f93` |
| pursuit c = 5, `k` 30, seed 10 | 1.5120514774 | 1.5121357176 | 0.0000842401 +- 0.0004071299 | 0.2069 | MISSED | 1.4702225517 | -0.0418 +- 0.0039 | `9cd0cebf...0c01` |
| pursuit c = 5, `k` 30, seed 11 | 1.5124434586 | 1.5121357176 | -0.0003077410 +- 0.0004747574 | -0.6482 | MISSED | 1.4702225517 | -0.0422 +- 0.0038 | `870420cd...6d92` |
| pursuit c = 5, `k` 30, seed 12 | 1.5117950905 | 1.5121357176 | 0.0003406271 +- 0.0004378234 | 0.7780 | MISSED | 1.4702225517 | -0.0416 +- 0.0039 | `fd89377b...0c5c` |
| pursuit c = 5, `k` 9, seed 9 | 1.5117965163 | 1.5121357176 | 0.0003392013 +- 0.0003748765 | 0.9048 | MISSED | 1.4702225517 | -0.0416 +- 0.0039 | `f49f526d...f4a3` |
| pursuit c = 5, `k` 15, seed 9 | 1.5119647765 | 1.5121357176 | 0.0001709411 +- 0.0003990366 | 0.4284 | MISSED | 1.4702225517 | -0.0417 +- 0.0039 | `df5939ee...59ca` |

The pursuit's lines as printed:

```text
KT bar: process on table c=5: 1.5121; table alone: 1.5121; paired difference 0.0001 +- 0.0004; ratio 0.21; bar (ratio over 3 at one cell): MISSED   (seed 10)
KT bar: process on table c=5: 1.5124; table alone: 1.5121; paired difference -0.0003 +- 0.0005; ratio -0.65; bar (ratio over 3 at one cell): MISSED   (seed 11)
KT bar: process on table c=5: 1.5118; table alone: 1.5121; paired difference 0.0003 +- 0.0004; ratio 0.78; bar (ratio over 3 at one cell): MISSED   (seed 12)
KT bar: process on table c=5: 1.5118; table alone: 1.5121; paired difference 0.0003 +- 0.0004; ratio 0.90; bar (ratio over 3 at one cell): MISSED   (k 9)
KT bar: process on table c=5: 1.5120; table alone: 1.5121; paired difference 0.0002 +- 0.0004; ratio 0.43; bar (ratio over 3 at one cell): MISSED   (k 15)
```

## The cost

KT pays the process's 8,580 multiply-adds a byte at `k` = 30 (4,065 at 15, 2,385 at 9) and holds its 20,296 numbers
(162,368 bytes at eight a number; 9,151 and 5,323 at 15 and 9), beside the table: C + 1 lookups a byte (one a length
of context), and for the whole distribution 256 multiplies and 256 divides a length found; 381,747 entries in
3,056,704 bytes packed at 5 bytes of context, 44,162 entries in 239,576 bytes at 3 (KNT1, KN's layout). The sum
`q = p e^(w0 + W c) / Z` adds 256 multiplies to the soft-max's 256 exponentials, and no logarithm.

## What the read-out learned

Over the 51,200 places of the scoring windows, the read-out `w0 + W c` spreads 8.22 nats between its largest and least
byte at 5 bytes of context (seed 9) and 9.40 at 3, against the table's `ln p` spreading 44.46 and 35.72; its standard
deviation over the 256 bytes is 1.35 and 1.58 nats. The fixed bias `w0` alone spreads 8.19 and 8.92 nats with standard
deviation 1.35 and 1.57 (read from the tables files): the part the chart moves, `W c`, is small beside `w0`, and at
the read byte `w0 + W c` stands 0.48 and 0.62 nats from its mean over the 256 bytes. What the descent left is a
fixed correction a byte to the table's back-off, which at 3 bytes of context buys 0.0100 bits and at 5 bytes nothing.
The same holds at every pursuit run (spread of `w0 + W c` 7.84 to 9.65 nats, of `w0` 7.80 to 9.64).

## The ablation

The same run at 5 bytes of context with every offset zero (`kt train --c 5 --zero`: KD's process alone, seed 9, rate
1e-1, the same start and the same windows from byte 3,072,000 on), stopped by the builder at step 500 of 1,500, past
the steps the divergence falls in (`/home/user/runs/kt/train_kt_zero.log`):

| step | 0 | 25 | 50 | 75 | 100 | 125 | 150 | 200 | 300 | 400 | 475 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| offsets zero, bits a byte (batch) | 8.016 | 4.386 | 3.468 | 3.175 | 3.223 | 3.166 | 3.232 | 3.178 | 3.181 | 3.214 | 3.083 |
| with the table at c = 5 (`train_kt_c5_m0_k30_P5_n1.s9.1500.log`) | 1.564 | 1.596 | 1.474 | 7.4e18 | 7.1e23 | 1.6e24 | 2.7e6 | 7.2e23 | 73,577 | 4.2e9 | 138,142 |

On the same windows, start, seed and rate, the descent without the offset does not diverge and the descent with it
does: the table's offset is what makes the descent at 1e-1 diverge. The gradient's norm at step 0 is 0.770 without
the offset and 0.084 with it; AdamW's step is near the rate whatever the gradient's size, so the small and noisy
gradient a near-right sum leaves is followed at the full rate.

## The frontier

A predictor is on the frontier when no row of the scale with at most its multiply-adds a byte, its bytes held and its
training bytes reads at or under its bits (part 6.3).

| predictor | bits | multiply-adds a byte | bytes held | training bytes |
|---|---:|---:|---:|---:|
| KT at 3 bytes | 1.8738 | 8,580 | 401,944 (239,576 table + 162,368 process) | 6,168,000 (3,072,000 counted + 24,000 windows of 129) |
| the 3-byte table counted on the first 6,144,000 bytes | 1.8720 | none | 394,984 (51,596 entries, KNT1) | 6,144,000 |
| KT at 5 bytes, seed 9 | 1.5117 | 8,580 | 3,219,072 (3,056,704 + 162,368) | 6,168,000 |
| the 5-byte table counted on the first 6,144,000 bytes | 1.4702 | none | over 3,056,704 (KN: 6,469,376 on the whole file) | 6,144,000 |

The 3-byte table on 6,144,000 bytes stands at or under KT at 3 bytes on all four counts, so KT's met cell is off the
frontier. At 5 bytes no row of KN_RESULTS.md or of this file stands at or under KT's 1.5117 on all four counts: the 5-byte table counted on
3,072,000 bytes reads 1.5121, 0.0004 +- 0.0004 over KT (ratio 1.01, level), in 162,368 fewer bytes at no
multiply-adds; the 5-byte table counted on 6,144,000 bytes reads 1.4702, 0.0415 under KT, its bytes held not printed
here (the same table on the whole file holds 6,469,376). KT at 5 bytes stands on the frontier by the letter of the
definition and by 0.0004 bits, one standard error, level with the table it adds to.

## Tests and planted faults

`tests/kt.rs`, 5 of 5 green (`/home/user/runs/kt/test1.txt`):

- (a) the whole gradient under a nonzero offset (a counted table's `ln p` at 3 bytes on a made text, spreading over 5
  nats at every place) against central differences, mode 0, `k` 6, `n` 1 and 5, two windows each: error 1.78e-11 to
  1.23e-9 against bounds 5.16e-7 to 6.37e-7 (the bound derived as tests/kproc.rs derives it, under 1e-3 of `g . u`);
  and the forward of the reverse pass equal to the forward to the bit.
- (b) no training window starts before byte 3,072,000: the 24,000 windows of seed 9's 1,500 steps, each `draw_full`'s
  own and the file's bytes at its place; least start 3,072,670.
- (c) with a zero offset KT is KD to the last bit: 6 steps at the row's shape on seed 9 at rate 1e-1 give
  `kproc::train_span`'s tables, moments and logged bits bit for bit; on 20 scoring windows `kt::nats` equals
  `Tables::nats` and `kt::loss_grad` equals `Tables::loss_grad` (loss and every gradient number) bit for bit.
- (d) with the process zeroed KT is the table alone: on 40 scoring windows at 5 and 3 bytes of context KT's bits equal
  KN's reader's within a bound derived from the roundings (largest difference 0.026 and 0.041 of the bound); means
  1.5891805895 and 1.9646739369 on those 40 windows, equal in both.
- (e) the bar's order: the table's bits less KT's, MET on a sum under the table, MISSED with the two swapped.

`plants_kt.sh`, eight planted faults, each one mutation of `src/kt.rs` and the whole of `tests/kt.rs` run, one slot
call a fault (`/home/user/runs/kt/plants.txt`). The unmutated copy is green. Read at 12:31 UTC on 2026-12-25, 3 of 8
are run and 3 of 3 caught; the other 5 are in the same run, which goes on (its slot waits were held with the
machine's other waiters from 11:36 UTC):

| plant | the fault | caught by |
|---|---|---|
| a-reverse-no-offset | the reverse pass takes the soft-max of `lg`, not of `z = off + lg` | (a), caught |
| b-whole-file | the training windows drawn from the whole file | (b), caught |
| b-place | a window's place given without the range's first byte | (b), caught |
| c-adam-eps | AdamW's term beside the root at 1e-9 | (c), in the run |
| c-bias | the second moment's bias correction one step ahead | (c), in the run |
| d-log2 | the offset in bits, not nats | (d), in the run |
| d-context | the offset read at one byte of context fewer | (d), in the run |
| e-bar-order | the bar's difference taken KT less the table | (e), in the run |

The script's first run (queue job `ag-kn-kt-plants`) stopped on a syntax error in the script after its unmutated copy
was green (`/home/user/runs/kt/plants_first_syntax_error.txt`); the plant function's closing brace was put back at
`7bb0fb003`.

## What changed in the code

New files: `src/kt.rs`, `examples/kt.rs`, `tests/kt.rs`, `plants_kt.sh`; one line `pub mod kt;` in `src/lib.rs`.
`kproc` is unchanged: `kt::loss_grad` and `kt::train_span` are `Tables::loss_grad` and `kproc::train_span` written
again with the offset, and test (c) proves them equal to kproc's bit for bit at a zero offset. lane/kd's head
(`0add7f082`) is merged into lane/kn before this work.

## Commands

```text
# merge (before the work)
cd /home/user/wt/kn && git merge lane/kd                      # 0add7f082 merged
# build and tests (from /home/user/wt/kn/engine)
env SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kn CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="-C target-cpu=native" cargo build --release -p holon-reason-train --example kt --test kt
env SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kn CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="-C target-cpu=native" cargo test --release -p holon-reason-train --test kt -- --test-threads=1 --nocapture   # /home/user/runs/kt/test1.txt
# the cells and the pursuit (queue jobs, priority 7; /home/user/runs/kt/cell.sh: three spans of 500 steps, then the score, one slot call each)
/home/user/sched/bin/jobq add ag-kt-c5 7 -- /home/user/runs/kt/cell.sh 5
/home/user/sched/bin/jobq add ag-kt-c3 7 -- /home/user/runs/kt/cell.sh 3
/home/user/sched/bin/jobq add ag-kt-c5-s10 7 -- /home/user/runs/kt/cell.sh 5 30 10     # and s11, s12
/home/user/sched/bin/jobq add ag-kt-c5-k9 7 -- /home/user/runs/kt/cell.sh 5 9 9        # and k15
#   each span: kt train --c C --k K --seed S --steps 1500 --rate 1e-1 --until U --out /home/user/runs/kt
#   then:      kt score --c C --tables /home/user/runs/kt/kt_c<C>_m0_k<K>_P5_n1.s<S>.1500.tables --out /home/user/runs/kt
#   binary /home/user/runs/kt/bin/kt, sha256 f24db704855ece4f70e02297a620b10ffb42ba1df4b3876b425dda898a376c19 (commit f24c2ebe6)
# the ablation (/home/user/runs/kt/ablate.sh: the build into /home/user/targets/kt, binary /home/user/runs/kt/bin/kt2 sha256 063f1f75fa65d7df8ca0e36086db1e4dcbac31504d2f8c8a41cf5c6deba2170d, commit 7bb0fb003; then kt2 train --c 5 --zero --seed 9 --steps 1500 --rate 1e-1 --until 500 --out /home/user/runs/kt, one slot call a span)
nohup /home/user/runs/kt/ablate.sh > /home/user/runs/kt/ablate.out 2>&1 &
# the 3-byte cell scored again by kt2, to print the 6,144,000-byte table's bytes (per-window bits equal the first score's byte for byte)
env SLOTS=2 /home/user/sched/bin/slot bash -c "ulimit -v 3000000; /home/user/runs/kt/bin/kt2 score --c 3 --tables /home/user/runs/kt/kt_c3_m0_k30_P5_n1.s9.1500.tables --out /home/user/runs/kt/rescore" > /home/user/runs/kt/rescore_c3.txt
# the planted faults, one slot call a fault
nohup bash -c "cd /home/user/wt/kn/engine/crates/holon-reason-train && CARGO_TARGET_DIR=/home/user/targets/kt RUSTFLAGS='-C target-cpu=native' ./plants_kt.sh > /home/user/runs/kt/plants.txt 2>&1" &
```

The ablation and the planted faults were queued as `ag-kn-kt-ablate2` and `ag-kn-kt-plants2` at 07:34 UTC; the
queue's 33 places stayed full and the two jobs stayed first in line until 08:38 UTC, when they were taken off the
queue and run as the two background shells above, which take the slot once an item as the queue jobs do. The ablation
was stopped by the builder at step 500 of 1,500, past the steps its question needs.

Outputs: `/home/user/runs/kt/` (`score_*.txt`, `train_*.log`, `*.tables`, `win/` with 400 lines a file, 17
significant digits: KT's bits a window for each run and the tables alone).

## Not claimed

- The pursuit of the met cell at 3 bytes of context (seeds 10, 11 and 12; `k` at 9 and 15; the table's context at 2
  and 4) is not run: the pursuit made here is the one the task named, at 5 bytes.
- No rate other than KD's 1e-1 is read for the sum; a rate chosen by the sum's own held-out bits (KH's rule) is a run
  of its own.
- Whether the gain at 3 bytes needs the chart (`W c`) or the fixed bias `w0` alone is not read: that is the run with
  `W` held at zero.
- No speed is read: KT's bytes a second in WebAssembly is KS's procedure on the sum.
- The ablation's steps 500 to 1,500 and its score are not run.
- Five of the eight planted faults (c-adam-eps, c-bias, d-log2, d-context, e-bar-order) are in a run that goes on;
  their lines land in `/home/user/runs/kt/plants.txt`.
