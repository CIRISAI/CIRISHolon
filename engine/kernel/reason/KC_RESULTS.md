# R42: a match on the window's own bytes beside the counted table (KC)

**The finding.** A match on the window's own earlier bytes, mixed into KN's 5-byte table with one weight for each bin
of the match's length, reads **1.501841** bits a character on ORIGIN-1's 400 scoring windows against the table
alone's **1.512136**: 0.010295 under it, 6.50 standard errors of the paired difference a window. Its gain from far
places over the table's is **0.019494**, 6.69 standard errors: the table's `G` is -0.006625 and KC's 0.012869. Both
bars of row KC are met. The match costs no multiply-adds. Beside them, with no bar: arm (a) at seed 9 has `G` =
0.038438, over KC's by 0.025569 +- 0.018950 (1.35 standard errors) on these 400 windows at 1,500 steps. On the scoring
text read as one stream the match takes the table from 1.465682 to **1.406146** bits a byte with a reach of 1,024
bytes and to **1.404578** with 65,536 (0.0595 and 0.0611 under the table), at 423,078 and 456,234 bytes a second
natively on one core of this machine's processor before the 02:11 UTC restart (Intel Xeon @ 2.10GHz) against the
table alone's 1,400,451 in the same run.

```text
KC bits bar: table 5 alone 1.512136 bits; with the match 1.501841 bits; table less KC 0.010295 +- 0.001583; ratio 6.50; bar (ratio over 3): MET
KC far bar: G(KC) - G(table) = 0.019494 +- 0.002913; ratio 6.69; bar (ratio over 3): MET; G(table) = -0.006625, G(KC) = 0.012869, G(arm a) = 0.038438
```

The gain sits in a tenth of the windows. KC is under the table in 181 of the 400 windows and over it in 219; the
median window pays 0.001609 bits (the table less KC: 5% -0.011403, 25% -0.006412, 75% 0.013900, 95% 0.060035, largest
0.236750); the largest tenth of the windows, 40, carry 0.811 of the summed gain. The far gain is spread the same way:
better in 185 windows, worse in 215, median -0.001898, the largest tenth 0.783 of the sum. A phone gets a large gain on
a few windows and a small cost on the median one. Both bars are on the mean, as the row writes them, and both stand.

Both bars met fire the pursuit row "KC": the match is the table's from then on (KT's table, KA's table and the counted
tier's brief take it), and RATCHET's far rules get the table with the match as their control. That control is the
pursuit row's instruction. Whether arm (a)'s far gain and the match's are the same gain is a run owed (below, "What it
means for carrying context").

## The regime

- `T`: KN's table at 5 bytes of context counted on the first 3,072,000 bytes of TinyStories-valid (sha256
  `94e43181...cb38b4`), read by KN's own path (`Predict::prob`), its context cut at the window's first byte. Reproduced
  first: 1.512135718, 400 of 400 window means equal bit for bit to `ntable::window_bits`, KP's bands 1.8962, 1.4753,
  1.5040, 1.4820, `G` = -0.0066; arm (a) at seed 9 (`/home/user/runs/explore/arm_a.s9.1500.bin`, sha256
  `fd75b4a8...6ec30`) 1.637913350 by the log-probability path and by the trainer's forward. Printed "reproduced: yes".
- The match (`src/nmatch.rs`): at the place that predicts `w[t + 1]`, `m` is the largest length in 1..=16 such that
  `w[t - m + 1 ..= t]` also ends at an earlier index `j < t` of the window (the run is allowed to overlap itself), the latest such
  `j` on a tie; `b* = w[j + 1]`, a known byte; `m = 0` where `w[t]` does not occur earlier.
- KC: `q = lambda_b [x = b*] + (1 - lambda_b) p_T(x)`, `b` the bin of `m` (0; 1; 2; 3; 4; 5 to 6; 7 to 8; 9 to 12; 13 to
  16), `lambda_0 = 0`, each other `lambda` from 0, 0.05, ..., 0.95, the least sum of bits over the bin's places on the
  held-out windows, the least on a tie.
- Held-out windows: 400 windows of 129 bytes of TinyStories-valid drawn by the trainer's rule from the stream
  (9, "kc dev"): 458 drawn, 58 refused under byte 3,072,000, least start 3,089,445, so no held-out byte is a counted
  byte (`/home/user/runs/kc/held_starts.txt`, sha256 `ce240a4e...85b7`). Every weight is set there; nothing of the
  scoring text reaches the fit.
- Scoring: ORIGIN-1's 400 windows (`train::score_starts`) of TinyStories-train bytes 80,000,000 to 81,999,999 (sha256
  `325732e6...1d7144`), 128 predictions a window. The paired difference a window: the table's bits less KC's (bits),
  KC's `G` less the table's (far gain); its standard error the sample standard deviation of the 400 differences
  (denominator 399) over 20. `G = m(9..32) - m(65..128)` window by window, KP's definition.

## KP's bands

| predictor | m(1..8) | m(9..32) | m(33..64) | m(65..128) | G | bits |
|---|---:|---:|---:|---:|---:|---:|
| table, 5 bytes | 1.8962 | 1.4753 | 1.5040 | 1.4820 | -0.0066 | 1.5121 |
| KC, the table with the match | 1.8963 | 1.4762 | 1.4994 | 1.4634 | 0.0129 | 1.5018 |
| arm (a), seed 9, 1,500 steps | 2.1069 | 1.6332 | 1.6104 | 1.5948 | 0.0384 | 1.6379 |

Printed with no bar: the table less KC in places 65 to 128 is 0.018617 +- 0.002969 (6.27); arm (a) less KC is
0.136073 +- 0.007251 (18.77). The match costs nothing in places 1 to 8 (1.8963 against 1.8962) and gives most in
places 65 to 128, where the window holds most of its own earlier bytes. KP's `G` for KC also counts the match's own
cap by place: `m` is at most the bytes before it, so the far gain comes both from more repeats late in a window and
from the longer matches more history allows. Worked by hand on a window of period 2, "abab...": at the place that
predicts `w[t + 1]` the run ending at `t` also ends at `t - 2`, so `m = min(t - 1, 16)`; places 9 to 32 (`t` 8 to 31)
have `m` 7 to 16 and weights 0.30 to 0.50, places 65 to 128 all have `m` = 16 and weight 0.50, and the same repeat
reads as a far gain. On balanced repeats (the same chunks early and late) the statistic reads what the row says.
The attacker's read on 40 made windows each, with these weights: an exact period of 8 bytes all through, `G(KC) -
G(T)` = 0.627; 12-byte chunks written twice at equal density early and late, -0.069; the same chunks only in the second
half, 0.282; a 64-byte repeat only in the second half, 1.016; plain text, 0.012.

## The weights and hit rates by bin of `m`

The hit rate is how often `b*` is the byte that comes.

| bin of m | lambda | held-out places | held-out hit rate | scoring places | scoring hit rate |
|---|---:|---:|---:|---:|---:|
| 0 | 0.00 | 10,955 | 0.0000 | 11,086 | 0.0000 |
| 1 | 0.00 | 22,484 | 0.1428 | 22,791 | 0.1391 |
| 2 | 0.00 | 10,168 | 0.2383 | 10,104 | 0.2327 |
| 3 | 0.05 | 3,363 | 0.4594 | 3,314 | 0.4415 |
| 4 | 0.15 | 1,635 | 0.6489 | 1,560 | 0.6128 |
| 5 to 6 | 0.15 | 1,611 | 0.5009 | 1,477 | 0.5403 |
| 7 to 8 | 0.30 | 481 | 0.6694 | 482 | 0.6577 |
| 9 to 12 | 0.30 | 358 | 0.7291 | 312 | 0.6859 |
| 13 to 16 | 0.50 | 145 | 0.7655 | 74 | 0.6622 |

No bin was empty on the held-out windows. Matches of one and two bytes take no weight on the held-out windows.
On the held-out windows the table alone reads 1.537886 and KC 1.524725.

**`lambda` by bin of `m` and bin of the table's entropy** (KM's eight bins, edges 0.25, 0.5, 1, 1.5, 2, 3, 4 bits; a
cell under 50 held-out places takes its `m`-bin's `lambda`, marked *; held-out places in brackets), printed with no bar:

| bin m \ H | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.00 (6159) | 0.00 (1773) | 0.00 (3014) | 0.00 (3354) | 0.00 (2735) | 0.00 (2393) | 0.00 (2632) | 0.00 (424) |
| 2 | 0.00 (1727) | 0.05 (683) | 0.00 (1237) | 0.00 (1652) | 0.05 (1199) | 0.05 (1614) | 0.00 (1646) | 0.00 (410) |
| 3 | 0.05 (493) | 0.05 (348) | 0.10 (548) | 0.10 (582) | 0.10 (345) | 0.15 (433) | 0.05 (440) | 0.05 (174) |
| 4 | 0.05 (451) | 0.25 (166) | 0.10 (221) | 0.25 (244) | 0.20 (199) | 0.30 (106) | 0.05 (206) | 0.15* (42) |
| 5 to 6 | 0.35 (269) | 0.30 (75) | 0.25 (110) | 0.25 (212) | 0.30 (130) | 0.45 (123) | 0.05 (333) | 0.05 (359) |
| 7 to 8 | 0.95 (79) | 0.30* (23) | 0.65 (63) | 0.55 (68) | 0.45 (57) | 0.65 (65) | 0.10 (99) | 0.30* (27) |
| 9 to 12 | 0.95 (97) | 0.30* (23) | 0.30* (44) | 0.30* (40) | 0.30 (51) | 0.30* (40) | 0.05 (52) | 0.30* (11) |
| 13 to 16 | 0.50* (27) | 0.50* (13) | 0.50* (24) | 0.50* (23) | 0.50* (17) | 0.50* (14) | 0.50* (17) | 0.50* (10) |

With these weights KC reads 1.500272 on the scoring windows, the table less it 0.011863 +- 0.001997 (5.94), `G` =
0.018515. Two cells sit at the grid's top, 0.95: `m` 7 to 8 and `m` 9 to 12, each at H under 0.25 bits (79 and 97
held-out places). There the best weight is 0.95 or more and its value is not read: the row's grid (0 to 0.95) stops
short in those two cells, and 1.500272 is the read on that grid (a row problem, below). Where the table is spread over
many bytes (H bin 6, 3 to 4 bits) the weights are 0.05 to 0.10. The bar's weights by bin of `m` top out at 0.50, inside
the grid.

## The stream, a protocol of its own

The scoring text read as one stream, as `kn speed` reads it: bytes 200,000 to 1,999,999 predicted, the table's
context and the match's history reaching back into the bytes before (to byte 0). The table alone reproduces `kn
speed`'s 1.4657 (1.465682; "reproduced: yes"). The match is the same definition with the earlier end at most `reach`
bytes back (`j >= t - reach`), found by the hashed search. The weights are set on a stream of the held-out part of
TinyStories-valid, its bytes 3,072,000 to 4,871,999, the history starting at byte 3,072,000 so no counted byte is read
even as context; there the table alone reads 1.482803.

| reach | lambda by bin (1, 2, 3, 4, 5-6, 7-8, 9-12, 13-16) | held-out stream, with the match | scoring stream, with the match | the table less the match |
|---|---|---:|---:|---:|
| 1,024 bytes | 0, 0, 0.05, 0.10, 0.15, 0.25, 0.35, 0.50 | 1.419640 | 1.406146 | 0.059536 |
| 65,536 bytes | 0.05, 0.05, 0.05, 0.05, 0.05, 0.15, 0.20, 0.35 | 1.419325 | 1.404578 | 0.061103 |

At 1,024 bytes of reach 95,805 of the 1,800,000 scoring bytes have a match of 13 to 16 bytes, hit 0.8420 of the time;
at 65,536, 357,967, hit 0.7832. No hash collision was met in either stream. The whole tables of hits by bin are in
`/home/user/runs/kc/stream.txt`. The stream differs from the windows in its history before the predicted bytes, in the
table's context crossing window edges, and in its weights; a reach of 65,536 bytes spans many stories, and the search
takes its match from any of them, the story's own text or another's. Which of the 0.0595 comes from the story's own
earlier text is a run owed: on the stream, a match held within the current story (cut at each story's end marker)
against the one-reach match.

## What a match costs a byte

No multiply-adds of the scale. The hashed search does, at each byte, 16 integer hash mixes (one for each length),
at most 16 lookups from the longest length the place before allows down to the first that checks, and 16 writes; the
plain search in a window of 129 bytes compares at most 128 earlier ends. Measured natively on one core of this
machine before the 02:11 UTC restart, processor Intel(R) Xeon(R) Processor @ 2.10GHz (release
build with `-C target-cpu=native`, five readings of the 1,800,000 predicted bytes, the load 8.28 at the start and 4.79
at the end, beside the training runs): the table alone 1,400,451 bytes a second (median; range 1,333,864 to
1,497,942); with the match at a reach of 1,024, 423,078 (351,662 to 467,420); at 65,536, 456,234 (378,931 to
467,948). These are native x86 figures on a loaded machine, not on the phone's scale; the match's speed in WebAssembly
is owed (KW's host can time it). No reading was made on the processor after the restart (Intel(R) Xeon(R) Processor
@ 2.80GHz, model 85, stepping 7); these three are compared only with readings on the 2.10GHz processor.

**Numbers held.** This referee keeps, for each of the 16 lengths, the latest place of every distinct run of that
length ever seen, and removes nothing, so its size does not depend on the reach. At the end of the scoring stream
(2,000,000 bytes of history) it holds 10,068,087 entries at either reach, one 64-bit key and one 32-bit place each:
120,817,044 bytes of keys and places alone, more in the hash map; at the end of the held-out stream (1,800,000 bytes)
9,272,124 (`kc stream --no-speed`, `/home/user/runs/kc/stream_held.txt`). The reach-1,024 bits need no more than a
ring of the last 1,024 bytes and a table bounded by it; that bounded form, one hash of a fixed length over the ring as
the compressors keep it, with its bits checked equal to this referee's at a reach of 1,024 and its speed read in
WebAssembly, is a build owed.

## What it means for carrying context

What was read: on ORIGIN-1's 400 windows the match's far gain over the table is 0.019494 (6.69 standard errors) at no
multiply-adds, and arm (a)'s `G` at 1,500 steps is over KC's by 0.025569 +- 0.018950 (1.35 standard errors). These are
two `G` values side by side; whether the arm's gain and the match's are the same gain is an overlap this read does not
measure. The ablation that measures it is a run owed: arm (a) with the match mixed in, the same weights by bin of `m`
set on the held-out windows. If `G(arm a + match)` less `G(arm a)` is about the match's 0.0195, the arm does not carry
the repeats; if it is near zero, the arm carries them. Until that run the control rule (the table with the match is the
control for a claim that a model carries context) stands as the pursuit row's instruction.

## The check

A second author wrote KC again from the row in Node (`kc2.mjs`, `stream2.mjs`, outside the repository), with a table
of its own counted on the same bytes (381,747 entries), without opening `src/nmatch.rs`, `examples/kc.rs` or this
file. Every weight, place count and hit rate, both means (1.512135718 and 1.501840569), the bands, both bar lines, the
(m, H) read and both stream protocols equal the builder's; the 400 windows of `windows.tsv` agree within 5.0e-10, the
rounding of its nine printed places. Its planted fault (the earliest place instead of the latest) moved the 5 to 6
weight to 0.10 and KC to 1.501430. Arm (a)'s `G` less KC's was not read independently: it is the builder's arm column
in `windows.tsv`. The two authors differ in no number, so no reading of the row had to be settled between them; the
two open choices the second author named (the cap and overlap) are under "Row problems".

An attacker went through the code and the numbers and found no leak (7,680 place checks with every later byte changed,
`q` bit for bit; the stream at 28 places), the bars equal from its own per-place dump (largest difference 5.0e-10),
and a standard error from 20 blocks of 20 windows giving ratios 5.62 and 5.73, both over 3. Its findings are mended
here: the fit and the verdict are library functions with tests and plants (its x1 and x4 were caught by nothing
before); the repetition sentence is cut to what was read and the ablation named as owed; the spread a window is
printed; the phone comparison is dropped; the numbers held are printed; the stream's cause is named as a run owed; the
grid's top cells are a row problem; LZP and PPM* are credited; the place cap on `m` is stated with a worked example.

## Commands and commits

- Code: commit `5daea8a87` on lane/kc (`src/nmatch.rs`, `examples/kc.rs`, `tests/nmatch.rs`, `plants_kc.sh`, one
  `pub mod nmatch;` line in `src/lib.rs`).
- `SLOTS=2 /home/user/sched/bin/slot /home/user/targets/kc/release/examples/kc dev` -> `/home/user/runs/kc/dev.txt`
- `SLOTS=2 /home/user/sched/bin/slot /home/user/targets/kc/release/examples/kc read` -> `/home/user/runs/kc/read.txt`,
  `windows.tsv` (sha256 `03b8a7a9e31460c4628bfb4c91903e5cba56dd138bbb0786b293a165128cac43`)
- `SLOTS=2 /home/user/sched/bin/slot /home/user/targets/kc-native/release/examples/kc stream` (queue job
  `ag-kc-stream`) -> `/home/user/runs/kc/stream.txt`
- Builds: `env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kc CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo build
  --release -p holon-reason-train --example kc`; the stream's with `RUSTFLAGS="-C target-cpu=native"` into a second
  directory, `/home/user/targets/kc-native`, so that the plain build in the lane's target is not rebuilt each time the
  flags change (cargo keys its artifacts on RUSTFLAGS).
- The mend (commit `873073fcf`): `kc read` again (queue job `ag-kc-mend-read`, plain build) -> `read.txt`, whose
  `windows.tsv` is byte for byte the first read's (sha256 `03b8a7a9...ac43`) and whose lines equal the first read's
  apart from the two spread lines and the lambdas.txt line it adds; `kc stream --no-speed` (queue job
  `ag-kc-mend-stream`, plain build) -> `stream_held.txt`, its bits equal to `stream.txt`'s at every printed digit.
- After the restart (the second mend: the test and plant of the cap before the tie; this file): the whole suite, then
  `plants_kc.sh`, each through the slot (queue job `ag-kc-mend-final`, `/home/user/runs/kc/mend_final.sh`) ->
  `suite.txt`, `plants.txt`. No number of the reads moved: no code that a read runs was changed.

## Tests and plants

`tests/nmatch.rs`, 18 tests: the match by hand on a string with no repeat, on "abcabcab" at each place, on the
overlapping run "aaaa", at the cap of 16, the cap before the tie (the row problem below), and the latest `j` on a tie; `b*` never the byte being predicted (every match
has `j < t`, and 255 distinct bytes give no match by either search); the plain and the hashed search agree on 40
windows and on streams with a reach and a history start; the hashed answer checked against the bytes (with 8 bits of
hash, collisions met and every match a true run); the stream's places take the match of the bytes before; `q` sums to
one within `|sum p_T - 1| + 259 u` (derived in the file's head); `lambda = 0` gives the table's bits bit for bit; the
weight search finds a planted best (`lambda = 3/10` where three hits and seven misses put the least bits) and the
least `k` on a tie; no held-out window inside the counted bytes; the verdict at its edges (a ratio of exactly 3 missed, just over it met,
a negative mean missed); the weights from the held-out windows alone (`nmatch::kc_read` gives the held-out fit with two
scoring texts whose own fits differ); the spread a window on ten values by hand; the entries held by hand (3,960 on 255
distinct bytes, 16 on one byte repeated, at every reach). `kc read` also checks its refit against `kc dev`'s
`lambdas.txt` and stops when they differ. `plants_kc.sh`: 26 planted faults, the unmutated copy first, green;
the whole run of the 26 is owed: it is in the queue (job `ag-kc-mend-final`, `/home/user/runs/kc/plants.txt`) and waits on the slot, where this lane is not among the lanes served first; at 04:38 UTC the unmutated copy is green and the first two plants, `a-leak-plain` and `a-leak-hashed`, are caught. The run of the 25 before the restart caught each of the four it reached (`plants.cut.txt`, cut by the restart), the builder's run caught 16 of 16 (`plants.before-mend.txt`), and the attacker's run caught its x2 and x3. The new plant `k-uncapped-longest` is queued alone (job `ag-kc-mend-kplant`, `plant_k_only.txt`); the ten added are the attacker's x1
(the read fits on the scoring windows), x2 (the table reads the byte it predicts), x3 (the hashed table keeps the
earliest place) and x4 (the verdict at 2.0), the verdict at exactly 3 and blind to the sign, the median, the largest
tenth, the entries held at one length, and `k-uncapped-longest` (the other reading of the cap, two mutations in one plant). The crate's whole suite, `cargo test --release -p holon-reason-train --
--test-threads=1`: 52 of 52 green across eight test files (arm_e 2, f2r 9, flags 5, gradient 4, nmatch 18, ntable 8, origin 5, pins 1), exit 0 (`/home/user/runs/kc/suite.txt`, on the processor after the restart; the first read's "nine" files counted the library's unit tests, which hold none).

## Credits

- The longest earlier match as a predictor of what follows: Ziv and Lempel (1977).
- Predicting the byte that followed the last occurrence of the current context, found by hash: Bloom's LZP (Data
  Compression Conference, 1996), the closest earlier method.
- Unbounded contexts on the count side of the same idea: Cleary, Teahan and Witten's PPM* (Data Compression Conference,
  1995).
- The match model mixed with count contexts in compressors: Mahoney's PAQ and lpaq, whose match model predicts the
  byte after the longest earlier match with a confidence set by its length, as KC's weight by bin of `m` does.
- A cache of recent text beside a count model: Kuhn and De Mori (1990).
- The table: Cleary and Witten's PPM (1984) with Witten and Bell's escape (1991), as KN states.

KC arrives at the compressors' match model: a convergent finding, credited to Bloom (LZP) and to Mahoney (PAQ, lpaq).
Checked against `PRIOR_ART.md` line by line: it holds no row for Ziv and Lempel, LZP, PPM, PPM*, PAQ or Kuhn and De
Mori; the credits here are cited from the literature by the session, and their rows in `PRIOR_ART.md` are owed before
this note leaves the lane.

## Row problems

Reported, not edited; the row and its bars stand as written.

- In the (bin of `m`, bin of `H`) grid, printed with no bar, two cells (`m` 7 to 8 and 9 to 12, H under 0.25 bits)
  take the grid's top weight, 0.95: the row's grid is too short there, and 1.500272 is a read on that grid. The bars'
  weights by bin of `m` (0 to 0.50) are inside the grid.
- The row's "no byte repeats" for `m` = 0 was read as "`w[t]` does not occur earlier". These agree.
- "Reaching back R bytes" on the stream is not defined by the row; it was read as the earlier run's end at most `R`
  bytes back (`j >= t - R`), the run free to start up to 15 bytes further back. The second author's reading is the same.
- The row says the earlier run "ends at an earlier place" and does not say whether it is allowed to overlap the current run; it
  was read as allowed (`j < t`). The second author allowed overlap too and agrees; forbidding overlap moves the 7 to 8
  weight to 0.35, KC to 1.501912, the bits bar to 6.41 and the far bar to 6.61 standard errors (the second author's
  read): both bars are met either way.
- "The length, 16 at most, of the longest run ... (the latest such place where several give that length)" has two
  readings where earlier runs pass 16 bytes: cap first (every place with a run of 16 or more ties, the latest wins), or
  the longest uncapped run, then reported as 16. The row's own words settle it: the length it names is the capped one
  ("16 at most"), and "that length" is the tie, so cap first. Worked by hand (`tests/nmatch.rs`,
  `the_cap_comes_before_the_tie`): R = "abcdefghijklmnopqrst" ends at index 20 followed by 'X'; its last 16 bytes end
  again at 40 followed by 'Y'; R ends the text at `t` = 64. The run ending at 64 reaches back 20 bytes at `j` = 20 and
  16 at `j` = 40. Cap first: `m` = 16 at both, the latest, `j` = 40, `b*` = 'Y'. The other reading: `j` = 20, `b*` =
  'X'. Both searches here cap first (the plain search stops at 16 bytes and keeps the latest on equal length; the hashed
  one keeps the latest place of each 16-byte run); the plant `k-uncapped-longest` turns the test red. The second author
  capped first as well and found the other reading equal to 12 decimals in every weight, bit and `G` on both sets of
  windows, so no bar depends on it.
- The row names the held-out stream's key and seed ("kc dev", 9) and not the mapping to starts. Here a start is
  `below(len - 4 * 129)` from SplitMix64 on that stream, refused under byte 3,072,000, with replacement (458 drawn, 58
  refused, one start drawn twice; `/home/user/runs/kc/dev.txt`). The second author and the attacker each reproduced the
  400 starts from the stream. No other draw was read.
- The held-out stream (TinyStories-valid bytes 3,072,000 onward, 1,800,000 predicted) was read with its history
  starting at byte 3,072,000, so no counted byte is read even as context; the scoring stream has 200,000 bytes of
  history before its first predicted byte.

## Not claimed

- That a match carries meaning: it names the byte that followed the same run before.
- Any speed in WebAssembly or on a phone, or on the processor after the restart: the speeds are native, one core, this
  machine's 2.10GHz processor before the restart, beside other runs.
- That the arm's far gain and the match's are one gain, or that they are two: the ablation (arm (a) with the match
  mixed in) is owed; TA's 6,000-step arm is read by the same bands.
- That the stream's gain comes from a story's own earlier text: the within-story match is owed.
- That a typical window gains: the median window pays 0.001609 bits.
- The weights by (bin of `m`, bin of `H`) as a bar: printed with no bar.
