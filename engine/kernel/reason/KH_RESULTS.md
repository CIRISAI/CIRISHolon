# KH: the byte's map on a counted table (R53): results

## The finding

On seed 9 at 1,500 steps both bars are met on ORIGIN-1's 400 TinyStories windows. The byte's map is KG's process at
`k` = 32, its read-out added to the natural logarithm of a fixed counted table's probability and the sum normalised.
Every number below is seed 9, 1,500 steps, the rate of each line, the training text of each line, scored on those 400
windows; the pursuit's seeds 10, 11 and 12 are in the queue. A met bar on TinyStories reads nothing about another text.

- **On the frontier's table.** The whole map on KR's cell (8 bytes of context, cut by cost within 4,400,248 bytes,
  reading K, counted on the whole of TinyStories-valid) reads **1.2372724119** bits a character on ORIGIN-1's 400
  scoring windows against KR's cell alone **1.2563829097**: the table's bits less the sum's **0.0191 ± 0.0010** a
  window, ratio **20.01** (bar: ratio over 3). It costs 9,216 multiply-adds a byte (the map and the read-out), 256
  additions and the table's lookups (one distribution of 256 values a byte), and holds the table's 4,400,216 bytes
  (files 3,895,864 + 504,352) and the process's 278,848 numbers. Process trained on TinyStories-train's bytes 0 to
  79,999,999, text the table has not counted; seed 9, 1,500 steps, rate 3e-3.
- **On KT's tables** (KN's tables at 5 and 3 bytes of context counted on the first 3,072,000 bytes of TinyStories-valid,
  the process trained on the rest of the file): all four cells are under their table by more than three standard
  errors. The line names the largest ratio: the whole map on the 3-byte table, **1.5843027621** against
  **1.8838467770** alone, 0.2995 ± 0.0048, ratio 62.18. On the 5-byte table the whole map reads **1.4539028685**
  against **1.5121357176**, 0.0582 ± 0.0022, ratio 26.29, and the factored map at `r` = 32 reads 1.4861343887,
  0.0260 ± 0.0015, ratio 17.72.

On the scale (bits a character against multiply-adds a byte and bytes held), on seed 9 at 1,500 steps: KR's cell
alone is 1.2564 at no multiply-adds and 4,400,216 bytes; with the whole map it is 1.2373 at 9,216 multiply-adds a byte
and 4,400,216 bytes plus 278,848 numbers (2,230,784 bytes as f64, 1,115,392 as f32). Arm (a) pays 3,588,096 multiply-adds a byte for
1.6379 on seed 9 (`engine/kernel/briefs/REASON.md` part 6.3). KG's process alone at the same 9,216 multiply-adds read
1.6641 (lane/kg, `/home/user/runs/kg/`); on the table it reads 0.4268 lower.

The row's branch that fires on seed 9: both bars met. The pursuit row "KH" fires with its frontier clause: seeds 10, 11 and 12
at 1,500 steps under the same bar (below), `k` at 48 and 64 and 6,000 steps (printed with no bar below), the map in
the kernel's WebAssembly and KS's timing beside the table's lookup (owed, below).

## The two bars as printed

`/home/user/runs/kh/bar.txt` (by `kh bar`, commit `0c72703ef`, the row at `6ab01d322`):

```
KH bar: on KT's tables: k32_whole_kn_c3_kt.s9.1500: sum 1.5843027621; kn_c3 alone 1.8838467770; paired difference 0.2995 +- 0.0048; ratio 62.18; bar (ratio over 3 at one of four cells): MET
KH bar: on the frontier's table: sum 1.2372724119; KR's cell alone 1.2563829097; paired difference 0.0191 +- 0.0010; ratio 20.01; bar (ratio over 3): MET
```

The second instrument (`engine/crates/holon-reason-train/kh_bar2.mjs`, Node, from the printed per-window files alone)
prints the same numbers to every digit (`/home/user/runs/kh/bar2.txt`). The bars' words and numbers are unchanged by
the mend.

**Beside the frontier bar: the bytes.** The bar compares the sum with the table alone within 4,400,248 bytes, as the
row defines it. The sum holds more: the table's 4,400,216 bytes and the map's 278,848 numbers (1,115,392 bytes as f32),
5,515,608 bytes. Two lines with no bar pair KR's own per-window files with the sum's (`kh_bar2.mjs nobar`,
`/home/user/runs/kh/nobar_bytes.txt`):

```
KH nobar: KR's table alone within 12,804,360 bytes less the sum: k32_whole_kr_c8_train80.s9.1500: sum 1.2372724119; KR's table alone within 12,804,360 bytes 1.2377403801; paired difference 0.0005 +- 0.0026; ratio 0.18
KH nobar: KR's table alone within 12,804,360 bytes less the sum: k48_whole_kr_c8_train80.s9.1500: sum 1.2335299269; KR's table alone within 12,804,360 bytes 1.2377403801; paired difference 0.0042 +- 0.0027; ratio 1.56
```

(KR's file `/home/user/runs/kr/win/kr_wholefile_c8_b12804360.txt`, sha256 `9c9b4445…6835`, its windows' starts
checked equal to the pinned 4,400,248-byte file's.) The sum within 5.5 MB reads level with KR's table alone within
12.8 MB, at 9,216 multiply-adds a byte that the table alone does not pay. KR's table alone within the sum's own bytes
(5,515,640, `kr read --c 8 --budget 5515640`) is queued as `ag-kh-eqbytes`; `kh_bar2.mjs nobar` pairs it the same way
when `/home/user/runs/kh/eqbytes/win/kr_wholefile_c8_b5515640.txt` is written, and prints that it is not formed until
then.

**Beside the frontier bar: the text.** The map trained on TinyStories-train bytes 0 to 79,999,999; the table counted
TinyStories-valid, 19,447,282 bytes. The sum stands on 99,447,282 bytes of text, 5.1 times the text the table alone
counted. The lane's cell with the map trained on the table's own text (`kr_c8_valid`, queue job `ag-kh-nvalid`; its
sweep names 3e-3, least held-out sum 1.1729 on windows of the text the table counted) has no score line yet. KU's row
(R48, lane/ku at `568d2719b`) is another line's number, no difference taken: `KU bar: C=8 within 4,400,248 bytes, cut
by cost: counted on the file alone 1.2564 bits; on four times the text 1.2677 bits; alone less four times -0.0114 +-
0.0025; ratio -4.56; bar (ratio over 3): MISSED`; its ablation (the second file held to the file alone's 504,352 bytes)
reads 1.2642 within the same bytes. Within 4,400,248 bytes a table counted on four times the text reads worse than the
table counted on the file alone.

**What the read-out learned.** One temperature on KR's table (`z = a · off`, the read-out left out), fitted on the 400
scoring windows themselves, reads 1.2563523870 at `a` = 0.992521 against 1.2563829097 at `a` = 1: 0.0000305 bits, an
upper bound on anything one temperature fitted on held-out windows gives (the attack's `/home/user/runs/kh/attack/
temp.mjs` on `off/kr_c8.f64` and `score_windows.u8`). The gain of the sum is 0.0191; rescaling the table gives at most
0.16 % of it, so no temperature line is added to `kh`. Where in the window the gain falls (the bands m(1..8),
m(9..32), m(33..64), m(65..128) of the sum and of the table, `kh place` on `kh_k32_whole_kr_c8_train80.s9.1500.tables`)
is not read: the call waits for a slot and writes `/home/user/runs/kh/attack/place_kr.txt`. Whether the gain is at
places past 8, which "far context" asks, is read from it.

## The five cells

`/home/user/runs/kh/cells.txt`. Regime of every cell: seed 9, `k` = 32, 1,500 steps, KD's recipe (16 windows a step,
the mean gradient, the whole norm clipped to 1.0, warm-up and cosine, AdamW), KG's start (stream (9, "kd init")),
windows of 129 bytes drawn by the trainer's rule on the cell's training range (stream (9, "kd windows")); the rate the
least sum at 300 steps on 400 held-out windows of the range that share no byte with the run's 24,000 training windows
(stream (9, "kd held out")), among 3e-3, 1e-2, 3e-2, 1e-1, 2e-1; scored on ORIGIN-1's 400 windows
(`/home/user/runs/kd/score_windows.u8`, sha256 `de937a05…9d29`) by the twin in f64.

```
KH cell: the factored map at r = 32, k = 32 on kn_c5: sum 1.4861343887; table alone 1.5121357176; paired difference 0.0260 +- 0.0015; ratio 17.72; rate 3e-3; steps 1500; seed 9; multiply-adds a byte 11296; numbers 27968
KH cell: the whole map, k = 32 on kn_c5: sum 1.4539028685; table alone 1.5121357176; paired difference 0.0582 +- 0.0022; ratio 26.29; rate 1e-2; steps 1500; seed 9; multiply-adds a byte 9216; numbers 278848
KH cell: the factored map at r = 32, k = 32 on kn_c3: sum 1.7171911296; table alone 1.8838467770; paired difference 0.1667 +- 0.0035; ratio 47.19; rate 3e-2; steps 1500; seed 9; multiply-adds a byte 11296; numbers 27968
KH cell: the whole map, k = 32 on kn_c3: sum 1.5843027621; table alone 1.8838467770; paired difference 0.2995 +- 0.0048; ratio 62.18; rate 3e-2; steps 1500; seed 9; multiply-adds a byte 9216; numbers 278848
KH cell: the whole map, k = 32 on kr_c8: sum 1.2372724119; table alone 1.2563829097; paired difference 0.0191 +- 0.0010; ratio 20.01; rate 3e-3; steps 1500; seed 9; multiply-adds a byte 9216; numbers 278848
```

Training ranges: `kn_c5`, `kn_c3`: TinyStories-valid bytes 3,072,000 to 19,447,281; `kr_c8`: TinyStories-train bytes 0
to 79,999,999 (`/home/user/data/tinystories-train-0-80m/`, sha256 `0a679d5a…e3cf`). Bytes held by the tables:
`kn_c5` 3,056,704, `kn_c3` 239,576 (KN's packed KNT1 files), `kr_c8` 4,400,216. The sweeps' held-out sums
(`sweep_*.s9.h1500.txt`): the factored map on `kn_c5` and the whole map on `kr_c8` take the least of the five rates,
3e-3; the rates 1e-1 and 2e-1 of the whole map give sums from 2.2 bits to over 1e17 bits on the held-out windows
(finite, not stopped, no cell).

## The pursuit

The bar on the frontier's table is met, so the pursuit row "KH" runs at once under the same bar (the whole map on
KR's cell under KR's cell alone by more than three standard errors of the paired difference a window): seeds 10, 11 and
12 at 1,500 steps, each with its own sweep on 400 windows held out of that seed's run. They run in the queue as
`ag-kh-pursuit` (seed 10), `ag-kh-pursuit-s11`, `ag-kh-pursuit-s12`; `ag-kh-pursuit-fin` writes their three "KH cell:"
lines and the count of the four seeds that meet the bar, by the second instrument from the per-window files, to
`/home/user/runs/kh/pursuit.txt` (`/home/user/runs/kh/pursuit_fin.sh`). At this file's commit seed 10's sweep has
named its rate, 3e-3 (least held-out sum 1.2750, `sweep_k32_whole_kr_c8_train80.s10.h1500.txt`), and no seed beyond 9 has a
cell line: the machine's three common slots were held by runs of other lanes for hours (the oldest waiting call at
14:27 UTC had waited since 09:26 UTC). Seed 9 meets the bar (ratio 20.01).

## Printed with no bar

`/home/user/runs/kh/nobar.txt`, each line starting "KH nobar:". The maps' multiply-adds and numbers by
`kg::KShape` equal the row's literals (14,592 / 614,752 at `k` = 48, 20,480 / 1,081,728 at `k` = 64, and the two maps
at `k` = 32; `/home/user/runs/kh/count.txt`). Read so far (seed 9, 1,500 steps, rate by the same sweep rule):

```
KH nobar: the whole map, k = 48 on kn_c5: sum 1.4408922497; table alone 1.5121357176; paired difference 0.0712 +- 0.0023; ratio 30.45; rate 1e-2; steps 1500; seed 9; multiply-adds a byte 14592; numbers 614752
KH nobar: the whole map, k = 48 on kr_c8: sum 1.2335299269; table alone 1.2563829097; paired difference 0.0229 +- 0.0010; ratio 22.31; rate 3e-3; steps 1500; seed 9; multiply-adds a byte 14592; numbers 614752
KH nobar: the whole map, k = 64 on kn_c5: sum 1.4487078253; table alone 1.5121357176; paired difference 0.0634 +- 0.0023; ratio 27.86; rate 1e-2; steps 1500; seed 9; multiply-adds a byte 20480; numbers 1081728
```

On KR's cell the whole map at `k` = 48 reads 1.2335 (0.0038 under `k` = 32's 1.2373) for 5,376 more multiply-adds a
byte; on the 5-byte table `k` = 64 reads 1.4487, over `k` = 48's 1.4409, at 1,500 steps.

Owed, each a queue job whose lines `ag-kh-nobar-fin` (`/home/user/runs/kh/nobar_fin.sh`) writes into `nobar.txt`: the whole
map at `k` = 64 on KR's cell (its sweep names 3e-3, least held-out sum 1.2609; training waits on a slot); the
frontier's cell with the process trained on TinyStories-valid (`ag-kh-nvalid`; its sweep names 3e-3, least held-out
sum 1.1729 on windows of the text the table counted); the five cells at 6,000 steps (`ag-kh-n6k-*`; the sweeps under
the 6,000-step run's held-out windows name 3e-3 for the factored map on `kn_c5`, least 1.5375, and 1e-2 for the whole
map on `kn_c5`, least 1.5226); KP's `G` of each cell less its table's (`kh place`, one slot call after the cells).

## The tables are the record's

`/home/user/runs/kh/tables.txt` (`kh tables`, commit `7aad19cc4`): `kn_c5` and `kn_c3` give KN's printed lines in
`/home/user/runs/kn/score.txt` to every digit printed there (entries, bytes held, bits, the arm's paired difference,
its standard error and ratio). `kr_c8` in two parts: (i) KR's own reader (`Kq::window_bits`, each window's mean by
`ntable::mean`, KR's per-window format) on the table KH makes gives `/home/user/runs/kr/win/kr_wholefile_c8_b4400248.txt`
byte for byte, sha256 `132ca4bf81565b7168032bbc446a2af61a7d4d12e9827cec81d64105eec54661`; (ii) the table alone formed
from KH's offset array is within 4.44e-16 of that file at every window (largest at window 50) and the means are equal,
tolerance 1e-9. The pinned file is the reading from before KE's mend of reading K (mean 1.2563829097; the mended
reading is 1.2563856195); KH reads its cell and its bar under the same rule as the pinned file. The three offsets
files (`/home/user/runs/kh/off/*.f64`, 104,857,600 bytes each) are formed again by this run and equal their recorded
digests (`kn_c5` `5646edab…2080`, `kn_c3` `63683422…3585`, `kr_c8` `6e368cd8…2ec9`).

## The second author

The second author (`/home/user/authors/kh/`, Node, from `KH_SHEET.md` and `KG_SHEET.md` alone;
`/home/user/runs/kh/second.txt`) returned "agrees: false" because its own cell bits are not formed: its job
`ag-kh-second` had not reached a slot. Where its instrument has run, the two instruments are equal and neither is
wrong: the whole map on KR's cell at windows 0 and 1 reads 1.5754590555930983 and 1.2729564105139215 in both (difference
0, against its derived tolerance 2.8e-10 a window); its three tables alone from `off/*.f64` equal `win/kn_c5.txt`,
`win/kn_c3.txt` and `win/kr_c8.txt` at all 400 windows, and `kr_c8` is within 4.44e-16 of KR's pinned file (window 50).
KN prints its tables' cells to 4 decimals with no per-window file, so `kn_c5` (1.5121357176) and `kn_c3`
(1.8838467770) meet KN's record at its 4 printed decimals (1.5121, 1.8838) and at its entries, bytes and arm columns
(`kh tables`). The gaps it found in the sheet are closed in `KH_SHEET.md`: the library of `exp` and `ln` and the bound
two readers agree within (2.8e-10 a window for the whole map at `k` = 32, 3.4e-10 for the factored), `k` over 32 in
KH's tables files, the names `<map>` and `<range>`, what a reader checks of the offsets file, and the cell's mean (the
400 windows' bits added in window order, over 400). Its five cells over 400 windows are owed by `ag-kh-second`.

## What stands on which check

- The sum and its reverse pass: tests/kh.rs `gradient_nonzero_offset_factored_r8`, `gradient_nonzero_offset_whole`
  (central differences under offsets that are logarithms of normalised random distributions, every table sampled,
  the bound derived in the test's comment) and `zero_offset_is_kg` (with every offset zero, loss, gradient and
  forward equal `Kg::loss_grad`'s bit for bit for the factored and the whole map; two descent steps give `kg::train`'s
  tables file by sha256).
- The offset reads only the window's bytes before place `t`: `offset_reads_the_history` (exact fractions by hand at
  places 1, 2 and 4; a zero probability refused with its place named).
- A silent process gives the table alone: `silent_process_is_the_table` (bound derived from the 256-term soft-max).
- The training windows of KT's cells hold no byte of the counted prefix, and no window of the frontier's cell reaches
  byte 80,000,000: `sampler_on_a_range`. The held-out windows share no byte with the run's training windows:
  `heldout_of_a_range_is_clear`.
- The bar's arithmetic: `bar_arithmetic` (hand values; a ratio of exactly 3 is not over 3) and the second instrument
  `kh_bar2.mjs selftest`.
- The table is the record's: `kr_cell_is_the_record` (parts (i) and (ii) above) and `kh tables`.
- The by-place path (`kh place`, KP's `G` of each cell less its table's, the bands): `place_path_is_the_window` (the
  128 place cross-entropies summed and over 128 equal `nats_off` bit for bit; each place equals the soft-max of
  `off_t + readout_t` bit for bit; the table's place bits equal `table_bits` bit for bit) and `bands_by_hand` (exact
  hand values, `G` = -152). Added at the mend: the attack found no test called `place_nats_off`, `by_place`, `bands`
  or `table_place_bits`.
- The tables file read back (every `kh score`, `kh place` and `kh readout` loads through `kh::kg_from_bytes`):
  `tables_file_read_back` (shape and every number bit for bit and `nats_off` bit for bit at `k` = 32, both maps, and
  at `k` = 48; equal to `Kg::from_bytes` at `k` = 32; a wrong magic, a short file and a header count off by one
  refused). Added at the mend.
- The no-bar pairing of KR's own per-window files: `kh_bar2.mjs selftest` (KR's format read, other windows refused, the
  table's bits first).
- Tests 1 to 8 of tests/kh.rs: 9 of 9 green at `7aad19cc4` (`/home/user/runs/kh/suite_kh.txt`; the Rust under test is
  the Rust at `0fb60295b` and at `66f913e19`); the crate's tests KH stands on stay green with no change: kg 10,
  ntable 7, ncost 6, nescape 5, nprune 6, kproc 8 (`/home/user/runs/kh/suite_others.txt`). Planted faults: 15 of 15
  caught by tests/kh.rs (`plants_kh.sh`, `/home/user/runs/kh/plants.txt`), 3 of 3 by the second instrument's selftest.
- The mend's run, the 12 tests of tests/kh.rs whole and the 22 plants of plants_kh.sh whole, with the second
  instrument's selftest, its 6 plants and `kh_bar2.mjs nobar`, is queue job `ag-kh-mend2` (`/home/user/runs/kh/mend/
  mend2.sh`, one slot call for the whole chain, `SLOT=env` inside so that no fault waits for a second slot): it
  writes `/home/user/runs/kh/mend/suite_kh.txt`, `plants.txt`, `bar2_plants.txt` and `/home/user/runs/kh/nobar_bytes.txt`.
  At this file's commit it waits at place 64 of 68 common-slot tickets (16:05 UTC; the head ticket had waited 5 h 30
  min). Tests 9 to 11 and the seven new plants have not run; the no-bar pairing lines above and the second
  instrument's 6 of 6 plants were read once outside the slot (below).

| plant | caught by |
|---|---|
| the gate `g[v]` left out of KG's reverse of `h` | `zero_offset_is_kg` |
| the offset left out of the reverse pass's soft-max | both gradient tests |
| one operation reordered in the reverse pass (the logits' rows from the last) | `zero_offset_is_kg` |
| the descent's weight decay dropped | `zero_offset_is_kg` |
| the offset scaled by 1.5 | `silent_process_is_the_table` |
| the table's bits in nats | `silent_process_is_the_table`, `kr_cell_is_the_record` |
| the history shifted to include byte `t` | `offset_reads_the_history`, `kr_cell_is_the_record` |
| the history reaching before the window's first byte | `offset_reads_the_history`, `kr_cell_is_the_record` |
| a zero probability not refused | `offset_reads_the_history` |
| the sampler drawing on the whole file | `sampler_on_a_range`, `heldout_of_a_range_is_clear` |
| the 80,000,000-byte range taken as 82,000,000 | `sampler_on_a_range` |
| the held-out stream replayed with half the step count | `heldout_of_a_range_is_clear` |
| the bar with `n` in place of `n - 1` | `bar_arithmetic` |
| one count of KR's table changed (the space's at length 0, plus one) | `kr_cell_is_the_record` (i) |
| one offset moved by 1e-6 (the target's at place 64 of every window) | `kr_cell_is_the_record` (ii) |
| place `p` reads the offsets of place `p + 1` in `place_nats_off` (the attack's plant A) | aimed at `place_path_is_the_window`; its run is queued (`ag-kh-mend2`) |
| the table's place bits read the byte before the target | aimed at `place_path_is_the_window`; its run is queued (`ag-kh-mend2`) |
| the last band from place 64 | aimed at `bands_by_hand`; its run is queued (`ag-kh-mend2`) |
| KP's `G` with its first band to place 33 | aimed at `bands_by_hand`; its run is queued (`ag-kh-mend2`) |
| the tables file's numbers read from the last | aimed at `tables_file_read_back`; its run is queued (`ag-kh-mend2`) |
| the header's count and the file's size not checked | aimed at `tables_file_read_back`; its run is queued (`ag-kh-mend2`) |
| the sampler's start one byte under the range (the attack's plant B) | aimed at `sampler_on_a_range`; its run is queued (`ag-kh-mend2`) |
| second instrument: `n` for `n - 1`; the difference reversed; a ratio of 3 taken as over 3 | `kh_bar2.mjs selftest` |
| second instrument: KR's value read from the start column; other windows' starts not refused; the KR pairing reversed | `kh_bar2.mjs selftest` |

## The commands

From `/home/user/wt/kh/engine`, the build: `env SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER=
CARGO_TARGET_DIR=/home/user/targets/kh CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="-C target-cpu=native" cargo
build --release -p holon-reason-train --example kh --tests`; the tests the same with `cargo test --release -p
holon-reason-train --test kh -- --test-threads=1`. Every run through the slot under `ulimit -v 3000000`, each
output file headed by its command, commit, binary digest and load (`/home/user/runs/kh/run.sh`, `cell.sh`):

```
kh tables
kh sweep --map M --k 32 --table T --range R --seed 9 --steps 300 --heldout-steps 1500
kh train --map M --k 32 --table T --range R --seed 9 --steps 1500 --rate X
kh score --tables /home/user/runs/kh/kh_k32_M_T_R.s9.1500.tables --table T --rate X --line cell
kh bar
node engine/crates/holon-reason-train/kh_bar2.mjs bar
```

with (M, T, R) = (r32, kn_c5, kt), (whole, kn_c5, kt), (r32, kn_c3, kt), (whole, kn_c3, kt), (whole, kr_c8, train80).
Queue jobs `ag-kh-chain` (tests, tables, cells, bar), `ag-kh-plants2`, `ag-kh-suite2`, `ag-kh-pursuit*`,
`ag-kh-n*`, `ag-kh-nobar-fin`; logs `/home/user/sched/logs/ag-kh-*.log`.

## The commit

The code, the tests and the instruments: lane/kh at `0c72703ef` (`src/kh.rs`, `examples/kh.rs`, `tests/kh.rs`,
`plants_kh.sh`, `kh_bar2.mjs`, `plants_kh_bar2.sh`); the cells ran from the binary of `0fb60295b` (sha256
`55281f94…45a7`; the commits after it change no Rust); this file is committed on lane/kh with the prefix "REASON R53:".
The row: `engine/kernel/briefs/REASON.md` part 6.3 at `6ab01d322`.

## Not claimed

- The map in the kernel's WebAssembly, equal to the twin after every call, and its speed beside the table's lookup
  (KS) are the pursuit's next runs; no speed of the sum is read here.
- The frontier's cell stands on the pinned reading of K from before KE's mend; its bar under the mended reading is
  formed again at integration with the other K pins.
- Training times in the run files are on a loaded machine (load 10 to 95) and are no speed reading.
- "Moves the frontier" is the pursuit's word: it is written when `pursuit.txt` counts the seeds 10, 11 and 12.
- Outside the slot, disclosed: the attack ran `temp.mjs` and `leak.mjs` under `nice` (about 10 minutes of one core);
  the mend ran `kh_bar2.mjs selftest`, `plants_kh_bar2.sh` and `kh_bar2.mjs nobar` once each (under a second, files of
  10 kB) before queueing them; the recorded runs are the slot's (`ag-kh-mend-tests`).
