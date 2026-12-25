# R42: a match on the window's own bytes beside the counted table (KC)

**The finding.** A match on the window's own earlier bytes, mixed into KN's 5-byte table with one weight for each bin
of the match's length, reads **1.501841** bits a character on ORIGIN-1's 400 scoring windows against the table
alone's **1.512136**: 0.010295 under it, 6.50 standard errors of the paired difference a window. Its gain from far
places over the table's is **0.019494**, 6.69 standard errors: the table's `G` is -0.006625 and KC's 0.012869. Both
bars of row KC are met. Arm (a) at seed 9 has `G` = 0.038438; arm (a)'s `G` less KC's is 0.025569 +- 0.018950 (1.35
standard errors), so a match on the window's own bytes, at no multiply-adds, shows 0.0195 of the 0.0451 that KP read as
arm (a)'s gain over the table, and what is left over the match is inside two standard errors. On the scoring text read
as one stream the match takes the table from 1.465682 to **1.406146** bits a byte with a reach of 1,024 bytes and to
**1.404578** with 65,536 (0.0595 and 0.0611 under the table), at 423,078 and 456,234 bytes a second natively on one
core here against the table alone's 1,400,451 in the same run.

```text
KC bits bar: table 5 alone 1.512136 bits; with the match 1.501841 bits; table less KC 0.010295 +- 0.001583; ratio 6.50; bar (ratio over 3): MET
KC far bar: G(KC) - G(table) = 0.019494 +- 0.002913; ratio 6.69; bar (ratio over 3): MET; G(table) = -0.006625, G(KC) = 0.012869, G(arm a) = 0.038438
```

Both bars met fire the pursuit row "KC": the match is the table's from then on (KT's table, KA's table and the counted
tier's brief take it), and a gain across the window that a match also shows is repetition: RATCHET's far rules get the
table with the match as their control.

## The regime

- `T`: KN's table at 5 bytes of context counted on the first 3,072,000 bytes of TinyStories-valid (sha256
  `94e43181...cb38b4`), read by KN's own path (`Predict::prob`), its context cut at the window's first byte. Reproduced
  first: 1.512135718, 400 of 400 window means equal bit for bit to `ntable::window_bits`, KP's bands 1.8962, 1.4753,
  1.5040, 1.4820, `G` = -0.0066; arm (a) at seed 9 (`/home/user/runs/explore/arm_a.s9.1500.bin`, sha256
  `fd75b4a8...6ec30`) 1.637913350 by the log-probability path and by the trainer's forward. Printed "reproduced: yes".
- The match (`src/nmatch.rs`): at the place that predicts `w[t + 1]`, `m` is the largest length in 1..=16 such that
  `w[t - m + 1 ..= t]` also ends at an earlier index `j < t` of the window (the run may overlap itself), the latest such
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
places 65 to 128, where the window holds most of its own earlier bytes.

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

No bin was empty on the held-out windows. Matches of one and two bytes take no weight: the 5-byte table already holds
what a run of two bytes names. On the held-out windows the table alone reads 1.537886 and KC 1.524725.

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
0.018515. A long match where the table is already sure (H under 0.25 bits) takes a weight of 0.95; where the
table is spread over many bytes (H over 3 bits) a match is worth little.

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
`/home/user/runs/kc/stream.txt`. A stream of 1,800,000 bytes holds whole stories, so its gain (0.06 bits a byte) is six
times the window's (0.0103): a story's own earlier text is far context a phone gets for a lookup.

## What a match costs a byte

No multiply-adds of the scale. The hashed search does, at each byte, 16 integer hash mixes (one for each length),
at most 16 lookups from the longest length the place before allows down to the first that checks, and 16 writes; the
plain search in a window of 129 bytes compares at most 128 earlier ends. Measured natively on one core here (release
build with `-C target-cpu=native`, five readings of the 1,800,000 predicted bytes, the load 8.28 at the start and 4.79
at the end, beside the training runs): the table alone 1,400,451 bytes a second (median; range 1,333,864 to
1,497,942); with the match at a reach of 1,024, 423,078 (351,662 to 467,420); at 65,536, 456,234 (378,931 to
467,948). Each is over the phone goal's 20,000 bytes a second by twenty times or more on this machine. The match
holds, for each length, the latest place of every run of that length seen: at most 16 entries a byte of history, held
in a hash map in this referee. A form with one hash of a fixed length and a ring of the last `reach` bytes, as the
compressors keep it, is the build's to measure in WebAssembly against these bits.

## What it means for carrying context

A window's own earlier bytes carry 0.0195 bits of the far gain at no multiply-adds, and arm (a) at 1,500 steps gains
0.0256 more than that, inside 1.35 standard errors of nothing. So a gain across a window that a match also shows is
repetition, and the control for every claim that a model carries context is the table with the match, not the table
alone.

## Commands and commits

- Code: commit `5daea8a87` on lane/kc (`src/nmatch.rs`, `examples/kc.rs`, `tests/nmatch.rs`, `plants_kc.sh`, one
  `pub mod nmatch;` line in `src/lib.rs`).
- `SLOTS=2 /home/user/sched/bin/slot /home/user/targets/kc/release/examples/kc dev` -> `/home/user/runs/kc/dev.txt`
- `SLOTS=2 /home/user/sched/bin/slot /home/user/targets/kc/release/examples/kc read` -> `/home/user/runs/kc/read.txt`,
  `windows.tsv` (sha256 `03b8a7a9e31460c4628bfb4c91903e5cba56dd138bbb0786b293a165128cac43`)
- `SLOTS=2 /home/user/sched/bin/slot /home/user/targets/kc-native/release/examples/kc stream` (queue job
  `ag-kc-stream`) -> `/home/user/runs/kc/stream.txt`
- Builds: `env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kc CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo build
  --release -p holon-reason-train --example kc`; the stream's with `RUSTFLAGS="-C target-cpu=native"` into
  `/home/user/targets/kc-native`.

## Tests and plants

`tests/nmatch.rs`, 13 tests: the match by hand on a string with no repeat, on "abcabcab" at each place, on the
overlapping run "aaaa", at the cap of 16, and the latest `j` on a tie; `b*` never the byte being predicted (every match
has `j < t`, and 255 distinct bytes give no match by either search); the plain and the hashed search agree on 40
windows and on streams with a reach and a history start; the hashed answer checked against the bytes (with 8 bits of
hash, collisions met and every match a true run); the stream's places take the match of the bytes before; `q` sums to
one within `|sum p_T - 1| + 259 u` (derived in the file's head); `lambda = 0` gives the table's bits bit for bit; the
weight search finds a planted best (`lambda = 3/10` where three hits and seven misses put the least bits) and the
least `k` on a tie; no held-out window inside the counted bytes. `plants_kc.sh`: 16 planted faults, the unmutated copy
first, green; 16 of 16 caught, each by at least one red test (`/home/user/runs/kc/plants.txt`, queue job `ag-kc-plants`). The crate's whole suite, `cargo test --release -p holon-reason-train -- --test-threads=1`: 47 of 47 green across nine test files, nmatch's 13 among them (`/home/user/runs/kc/suite.txt`).

## Credits

- The longest earlier match as a predictor of what follows: Ziv and Lempel (1977).
- The match model mixed with count contexts in compressors: Mahoney's PAQ and lpaq, whose match model predicts the
  byte after the longest earlier match with a confidence set by its length, as KC's weight by bin of `m` does.
- A cache of recent text beside a count model: Kuhn and De Mori (1990).
- The table: Cleary and Witten's PPM (1984) with Witten and Bell's escape (1991), as KN states.

KC arrives at the compressors' match model: a convergent finding, credited to Mahoney.

## Not claimed

- That a match carries meaning: it names the byte that followed the same run before.
- Any speed in WebAssembly or on a phone: the speeds are native, one core, this machine, beside other runs.
- That arm (a) carries nothing beyond the match: its 0.0256 over the match is 1.35 standard errors on 400 windows at
  1,500 steps; TA's 6,000-step arm is read by the same bands.
- The weights by (bin of `m`, bin of `H`) as a bar: printed with no bar.
