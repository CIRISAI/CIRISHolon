# R36: the kernel's process on a counted table (KT)

**The finding.** KT's bar is met at the table of 3 bytes of context: the kernel's process (mode 0, `k` = 30, `n` = 1,
seed 9, 1,500 steps at KD's rate 1e-1) with its read-out added to the logarithm of the table's probability reads
**1.8738** bits a character on ORIGIN-1's 400 scoring windows, against the same table alone at **1.8838**: 0.0100 under
it, 9.82 standard errors of the paired difference a window. At 5 bytes of context it is level with the table:
**1.5117** against **1.5121**, 0.0004 +- 0.0004, ratio 1.01, missed. The process trained on 24,000 windows of 129 bytes
(3,096,000 bytes drawn, a byte drawn twice counted twice) from bytes 3,072,000 to the end of the file (16,375,282
bytes), not on one span of 3,072,000 bytes. Beside it, with about as many training bytes and not the same text, the
table of 3 bytes counted on the first 6,144,000 bytes reads **1.8720**, 0.0018 +- 0.0019 under KT at 3 bytes (ratio
0.95), and the table of 5 bytes counted on them reads 1.4702, 0.0415 +- 0.0039 under KT at 5 bytes. The row calls the
6,144,000-byte table the text the process and the table see together; that premise is wrong (the windows are drawn
over the whole rest of the file), and the bar does not rest on it. The pursuit at 5 bytes (seeds 10, 11 and 12; `k` at 9 and 15 on seed 9) is level with the
table at every run: ratios 0.21, -0.65, 0.78, 0.90 and 0.43. Both cells are off the frontier. At 3 bytes the table counted on
6,144,000 bytes reads 1.8720 at no multiply-adds in 394,984 bytes, at or under KT at 3 bytes (1.8738 at 8,580
multiply-adds in 401,944 bytes) on every count of the scale. At 5 bytes KE's reading D of the same 5-byte table reads
**1.4977** with no multiply-adds, in the table's 3,056,704 bytes and on its 3,072,000 training bytes: KT less D is
0.0140 +- 0.0034 a window (ratio 4.15). KE's reading C (1.5076) and KC's match on the table (1.5018) also stand at or
under KT at 5 bytes on all four counts ("The frontier").

```text
KT bar: process on table c=5: 1.5117; table alone: 1.5121; paired difference 0.0004 +- 0.0004; ratio 1.01; bar (ratio over 3 at one cell): MISSED
KT bar: process on table c=3: 1.8738; table alone: 1.8838; paired difference 0.0100 +- 0.0010; ratio 9.82; bar (ratio over 3 at one cell): MET
```

**At KD's rate the descent of the sum blows up in every run at `k` = 30, and again after step 500.** The runs log
the batch's bits at every 25th step and at the last step (`/home/user/runs/kt/train_kt_*.log`). The logged bits leave
the table's (at step 0, 1.45 to 1.62 at 5 bytes and 1.94 at 3 bytes) at step 75 in four runs and at step 50 in seed 11, while the
warm-up raises the rate to 1e-1. They peak between 1.9e20 (c = 5, seed 11, at step 50) and 1.6e45 (seed 10, at step
200) bits a byte (c = 3: 9.3e20 at step 100; seed 9: 1.6e24 at step 125; seed 12: 1.6e30 at step 250). They first come
back under 2 at step 425 (seeds 9 and 10), 450 (c = 3), 350 (seed 12) and 75 (seed 11, which leaves again). Every run
blows up again after step 500: c = 3 at steps 575 and 625 (2.007 and 3.0e15), seed 9 at 675 (6.7e20), seed 10 at 650
(3.398), seed 11 at 600, 625 and 650 (9.0e17, 517,349 and 355.7), seed 12 at 500 and 750 (1,327 and 13,731). From the
last logged reading over 2 (step 625, 675, 650, 650 and 750) on, every logged batch is under 2; the last batch reads
1.413 (c = 5, seed 9), 1.465, 1.596 and 1.565 (seeds 10, 11 and 12) and 1.767 (c = 3). At `k` = 9 and 15 the
largest batch reading is 1.705 and 1.704 bits: no divergence. KD's process alone at the same rate and seed did not
diverge (`/home/user/runs/kd/train_m0_k30_P5_n1.1500.log`: 8.023, 4.411, 3.414, 3.239 bits at steps 0, 25, 50, 75).
The ablation on KT's own windows is in "The ablation" below.

## The regime

- Training text: TinyStories-valid, 19,447,282 bytes, sha256 `94e43181...cb38b4`. The table: counted on its first
  3,072,000 bytes, contiguous, at lengths 0 to C, read by KN's rule (`ntable`, interpolated Witten-Bell; KN_RESULTS.md).
  The process's windows: 24,000 windows of 129 bytes drawn by the trainer's sampler (`train::draw_full`) on bytes
  3,072,000 to the end (`kt::rest`), stream (seed, "kd windows"); the least start drawn at seed 9 is byte 3,072,670.
  The start: KD's (`Tables::init`, stream (seed, "kd init")). In every window the chart starts at the learned `c0`
  (not zero), sub-step 0, and steps the window's byte 0 before the first prediction.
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
(162,368 bytes at eight a number; at `k` = 15 and 9, 9,151 and 5,323 numbers), beside the table: C + 1 lookups a byte (one a length
of context), and for the whole distribution 256 multiplies and 256 divides a length found; 381,747 entries in
3,056,704 bytes packed at 5 bytes of context, 44,162 entries in 239,576 bytes at 3 (KNT1, KN's layout). The sum
`q = p e^(w0 + W c) / Z` written in that product form adds 256 multiplies to the soft-max's 256 exponentials and no
logarithm; that form is not built. The code built (`kt::offsets`) takes the logarithm of each of the 256 table
probabilities at every place and adds it to the logits. The 8,580 multiply-adds are the process's alone; the table's
whole distribution (256 multiplies and 256 divides a length found) is beside them. Bytes held count eight bytes a
number (f64); at four bytes a number KT at 3 bytes holds 239,576 + 81,184 = 320,760 bytes, and its bits at f32 are not
read.

## What the read-out learned

Over the 51,200 places of the scoring windows, the read-out `w0 + W c` spreads 8.22 nats between its largest and least
byte at 5 bytes of context (seed 9) and 9.40 at 3, against the table's `ln p` spreading 44.46 and 35.72; its standard
deviation over the 256 bytes is 1.35 and 1.58 nats. The fixed bias `w0` alone spreads 8.19 and 8.92 nats with standard
deviation 1.35 and 1.57 (read from the tables files): at the read byte `w0 + W c` stands 0.48 and 0.62 nats from its mean
over the 256 bytes. The same sizes hold at every pursuit run (spread of `w0 + W c` 7.84 to 9.65 nats, of `w0` 7.80
to 9.64).

`W c` is small in size beside `w0` and carries the whole gain at 3 bytes. Its mean standard deviation over the 256
bytes is 0.125 nats at 3 bytes and 0.049 at 5, against `w0`'s 1.574 and 1.352. With every number of `W` set to zero in
the trained tables, an ablation of the tables the joint descent left (`kt::zero_w`, `kt score --zero-w`) and not a
descent with `W` held at zero:

| cell | `W` zeroed | table alone less it | it less KT |
|---|---:|---:|---:|
| c = 3, `k` 30, seed 9 | 1.8842163410 | -0.0003695639 +- 0.0003942404 (ratio -0.94) | 0.0103676018 +- 0.0009357909 (ratio 11.08) |
| c = 5, `k` 30, seed 9 | 1.5122595922 | -0.0001238746 +- 0.0002932390 (ratio -0.42) | 0.0005440437 +- 0.0002632650 (ratio 2.07) |

At 3 bytes `w0` alone on the table buys nothing over the table's 1.8838; the 0.0100 bits come with `W c`. These numbers
are the attack's Node reader (`/home/user/runs/kt/mend/attack/reader.mjs`, sha256 `b435deb1...0bf9`; its output
`reader.out` beside it, sha256 `6cc6b2b9...b122`), which gives the pinned KT windows within 4.2e-15 at 3 bytes and
2.7e-15 at 5. They stand as the read until the file's own command, `kt score --zero-w`, prints its run: queue job
`ag-kt-mend-run`, output `/home/user/runs/kt/mend/zerow/` ("Tests and planted faults").

## The ablation

The same run at 5 bytes of context with every offset zero (`kt train --c 5 --zero`: KD's process alone, seed 9, rate
1e-1, the same start and the same windows from byte 3,072,000 on), stopped by the builder at step 500 of 1,500, past
the steps the divergence falls in (`/home/user/runs/kt/train_kt_zero.log`):

| step | 0 | 25 | 50 | 75 | 100 | 125 | 150 | 200 | 300 | 400 | 475 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| offsets zero, bits a byte (batch) | 8.016 | 4.386 | 3.468 | 3.175 | 3.223 | 3.166 | 3.232 | 3.178 | 3.181 | 3.214 | 3.083 |
| with the table at c = 5 (`train_kt_c5_m0_k30_P5_n1.s9.1500.log`) | 1.564 | 1.596 | 1.474 | 7.4e18 | 7.1e23 | 1.6e24 | 2.7e6 | 7.2e23 | 73,577 | 4.2e9 | 138,142 |

Over steps 0 to 475, the ablation's logged steps, on the same windows, start, seed and rate, the descent without the
offset reads 3.048 to 3.468 bits a byte from step 50 on, and the descent with it blows up at step 75: within those
steps the offset is the one thing that differs between the run that blows up and the run that does not. The run with
the offset blows up again at step 675; the ablation's steps 500 to 1,500 are not run, so this sentence covers steps 0
to 500. The gradient's norm at step 0 is 0.770 without the offset and 0.084 with it. Why the offset makes the descent
blow up is not read: no run varies the optimiser or the scale of the gradient.

## The frontier

A predictor is on the frontier when no row of the scale with at most its multiply-adds a byte, its bytes held and its
training bytes reads at or under its bits (part 6.3). The rows searched: every `*_RESULTS.md` under
`engine/kernel/reason/` on lane/kn (`KN_RESULTS.md`, this file), on the work branch claude/reason-tier-537 at
`524e097d4` (`TL_RESULTS.md`) and on integrate/count at `f0e7e29da` (`KC_RESULTS.md`, `KE_RESULTS.md`,
`KN_RESULTS.md`, `KQ_RESULTS.md`, `KR_RESULTS.md`, `KW_RESULTS.md`). The paired differences below are read window by
window on the same 400 windows by `/home/user/runs/kt/mend/frontier_pairs.mjs` (output `frontier_pairs.out`, sha256
`a668d23e...bd00`); KE's per-window file of reading W equals this file's table alone window for window (KT less each:
-0.0004201691 at 5 bytes, -0.0099980379 at 3), so the windows are the same.

| predictor | bits | multiply-adds a byte | bytes held | training bytes |
|---|---:|---:|---:|---:|
| KT at 3 bytes | 1.8738 | 8,580 and the table's distribution | 401,944 (239,576 table + 162,368 process at f64) | 6,168,000 (3,072,000 counted + 24,000 windows of 129) |
| the 3-byte table counted on the first 6,144,000 bytes (this file) | 1.8720 | none | 394,984 (51,596 entries, KNT1) | 6,144,000 |
| KE's reading K at 3 bytes, first 3,072,000 bytes (KE_RESULTS.md) | 1.8780 | none | 274,808 (239,576 + 35,232) | 3,072,000 |
| KT at 5 bytes, seed 9 | 1.5117 | 8,580 and the table's distribution | 3,219,072 (3,056,704 + 162,368 at f64) | 6,168,000 |
| KE's reading C at 5 bytes, first 3,072,000 bytes (KE_RESULTS.md) | 1.5076 | none | 3,056,704 | 3,072,000 |
| KE's reading D at 5 bytes, first 3,072,000 bytes (KE_RESULTS.md) | 1.4977 | none | 3,056,704 | 3,072,000 |
| KC, the match on KN's 5-byte table (KC_RESULTS.md) | 1.5018 | none by KC's count | 3,056,704 and 8 weights | 3,123,600 (3,072,000 counted + 400 held windows of 129) |
| KE's reading K at 5 bytes, first 3,072,000 bytes (KE_RESULTS.md) | 1.4651 | none | 3,797,008 as built | 3,072,000 |
| the 5-byte table counted on the first 6,144,000 bytes (this file) | 1.4702 | none | over 3,056,704, not printed | 6,144,000 |

**At 3 bytes** the table counted on 6,144,000 bytes stands at or under KT on all four counts: KT less it 0.0018 +-
0.0019 a window (ratio 0.95), 6,960 fewer bytes at f64, no multiply-adds, 24,000 fewer training bytes. KT at 3 bytes is
off the frontier. That dominance on bytes rests on storing the process at eight bytes a number: at four bytes a number
KT holds 320,760 bytes, under the table's 394,984, and KT's bits at f32 are not read. KE's reading K at 3 bytes (1.8780)
reads over KT (KT less K -0.0042 +- 0.0021) and does not dominate it.

**At 5 bytes** three rows stand at or under KT on all four counts, each with no multiply-adds, in the table's 3,056,704
bytes and on at most 3,123,600 training bytes:

- KE's reading D (lane/ke, KE_RESULTS.md, read at `bba39c4a2` and mended at `94726a7dd` and `6777db3c2`; on
  integrate/count at `f0e7e29da`): 1.4976884622 (`/home/user/runs/ke/win/first3072000_c5_D.txt`, sha256
  `e6919bbd...86b3`). KT less D: **0.0140270864 +- 0.0033815730** (ratio 4.15).
- KE's reading C: 1.5076464672 (`first3072000_c5_C.txt`, sha256 `04c4d93a...8d41`). KT less C: 0.0040690813 +-
  0.0039456614 (ratio 1.03); C's mean is under KT's, which is what the definition asks.
- KC, the match on the window's own bytes mixed into KN's 5-byte table: 1.501841 (KC_RESULTS.md; no per-window file
  of KC is on this machine, so no paired difference is printed here).

KT at 5 bytes is off the frontier. KE's reading K at 5 bytes reads 1.4651 (KT less K 0.0466 +- 0.0042) but holds
3,797,008 bytes as built, over KT's 3,219,072; its stream layout holds 2,902,488 and does not serve a window's first 5 places (KE_RESULTS.md), so it reads no figure on these windows and is left out of the comparison.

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

Two tests added at the mend after the attack (`443c1458c`), queued in job `ag-kt-mend-run` and not read until `/home/user/runs/kt/mend/test2.txt` ends with its `tests/kt.rs exit` line (log `/home/user/sched/logs/ag-kt-mend-run.log`):

- (f) `kt::zero_w`, the ablation `kt score --zero-w` reads: every number of `W` zero after it, every other number the
  trained one bit for bit; on a window under a counted table's offset, the sum's nats with `W` zero equal the mean
  cross-entropy of `ln p + w0` formed with no chart, bit for bit; the tables with `W` read apart from that.
- (g) the example's wiring. `examples/kt.rs` now takes its table, its windows' range and its offsets' context from
  `kt::Wiring` and its scoring starts and table from `kt::scoring_starts` and `kt::counted`, and (g) reads those: the
  table's lengths are 0 to C, its entries and packed bytes KN's (381,747 and 3,056,704 at 5 bytes; 44,162 and 239,576
  at 3), the windows' range bytes 3,072,000 to the end, 64 windows of seed 9 each at or over byte 3,072,000 and the
  file's own bytes, each window's offset at the byte that came the logarithm of KN's reader's probability at context
  C within a bound derived from the roundings, `--zero` the same window with every offset zero, and the 400 scoring
  windows KD's and KN's file (sha256 `de937a05...9d29`). Left in the example and read by no test: the process's shape, its start's stream and the windows' stream, the recipe and the resume of a span, the 6,144,000-byte table of the comparison, the calls of `score` (the order of the bar's two arguments among them), the files written, the parsing of its arguments and the printing. The runs print the wiring's numbers (381,747 entries, the least start, KN's 1.5121357176 and 1.8838467770), which the logs show.

`plants_kt.sh`, fifteen planted faults, each one mutation of `src/kt.rs` and the whole of `tests/kt.rs` run, one slot
call a fault. Read: 3 of the first 8, all 3 caught (`/home/user/runs/kt/plants.txt`, the unmutated copy green). The
builder's run of the other 5 waits in the slot's queue (its slot call has waited from 11:36 UTC and had not started its fourth fault at 13:47 UTC); the mend rewrote `plants_kt.sh` under that running shell, so no line it adds to `/home/user/runs/kt/plants.txt` after its third `plant` line is read. Those 5 and the 7 added at the mend are queued as job `ag-kt-mend-plants`
(`ONLY=...` names the 12; scratch `/home/user/targets/kt/mend/plants_kt`; output
`/home/user/runs/kt/mend/plants.txt`, its last line "N of 12 caught"). Until that file has its last line these 12 are
queued, not read:

| plant | the fault | caught by |
|---|---|---|
| a-reverse-no-offset | the reverse pass takes the soft-max of `lg`, not of `z = off + lg` | (a), caught |
| b-whole-file | the training windows drawn from the whole file | (b), caught |
| b-place | a window's place given without the range's first byte | (b), caught |
| c-adam-eps | AdamW's term beside the root at 1e-9 | (c), queued |
| c-bias | the second moment's bias correction one step ahead | (c), queued |
| d-log2 | the offset in bits, not nats | (d), queued |
| d-context | the offset read at one byte of context fewer | (d), queued |
| e-bar-order | the bar's difference taken KT less the table | (e), queued |
| f-zero-w-w0 | the ablation zeroes `w0` in place of `W` | (f), queued |
| f-zero-w-short | the ablation leaves `W`'s last number | (f), queued |
| g-counted-2first | the table counted on the first 6,144,000 bytes | (g), queued |
| g-rest-whole | the wiring draws its windows on the whole file | (g), queued |
| g-item-context | the wiring's offsets at one byte of context fewer | (g), queued |
| g-zero-ignored | the wiring ignores `--zero` | (g), queued |
| g-score-starts | 401 scoring starts in place of 400 | (g), queued |

The script's first run (queue job `ag-kn-kt-plants`) stopped on a syntax error in the script after its unmutated copy
was green (`/home/user/runs/kt/plants_first_syntax_error.txt`); the plant function's closing brace was put back at
`7bb0fb003`.

## What changed in the code

New files: `src/kt.rs`, `examples/kt.rs`, `tests/kt.rs`, `plants_kt.sh`; one line `pub mod kt;` in `src/lib.rs`.
At the mend after the attack: `kt::counted`, `kt::scoring_starts`, `kt::Wiring` and `kt::zero_w` in `src/kt.rs`, the
example's `train` and `score` wired through them, `kt score --zero-w`, tests (f) and (g), seven plants and the
`ONLY` filter in `plants_kt.sh`. The record of the mend, finding by finding: `/home/user/runs/kt/mend/MEND.md`.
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

```text
# the mend after the attack (queue jobs, priority 7)
/home/user/sched/bin/jobq add ag-kt-mend-run 7 -- /home/user/runs/kt/mend/mend_run.sh       # build, tests/kt.rs, kt score --zero-w at c = 3 and 5
/home/user/sched/bin/jobq add ag-kt-mend-plants 7 -- /home/user/runs/kt/mend/mend_plants.sh # the 12 faults not read
nice -n 10 node /home/user/runs/kt/mend/frontier_pairs.mjs > /home/user/runs/kt/mend/frontier_pairs.out
```

Outputs: `/home/user/runs/kt/` (`score_*.txt`, `train_*.log`, `*.tables`, `win/` with 400 lines a file, 17
significant digits: KT's bits a window for each run and the tables alone).

## Not claimed

- The pursuit of the met cell at 3 bytes of context (seeds 10, 11 and 12; `k` at 9 and 15; the table's context at 2
  and 4) is not run: the pursuit made here is the one the task named, at 5 bytes.
- No rate other than KD's 1e-1 is read for the sum; a rate chosen by the sum's own held-out bits (KH's rule) is a run
  of its own.
- A descent with `W` held at zero (the process's read-out `w0` alone trained on the table) is not run; the ablation
  read is of the trained tables with `W` set to zero after the descent ("What the read-out learned").
- No speed is read: KT's bytes a second in WebAssembly is KS's procedure on the sum.
- The ablation's steps 500 to 1,500 and its score are not run.
- Twelve of the fifteen planted faults (the five of the first eight not read, and the seven added at the mend) and
  tests (f) and (g) are queued (`ag-kt-mend-plants`, `ag-kt-mend-run`); their lines land in
  `/home/user/runs/kt/mend/plants.txt` and `/home/user/runs/kt/mend/test2.txt`.
- KT's bits with the process stored at four bytes a number are not read.
