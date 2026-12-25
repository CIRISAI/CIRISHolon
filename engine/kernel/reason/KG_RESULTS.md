# KG: the kernel's process with its map chosen by the byte (R37), results

**A value over a line of pursuit.** Part 6.3's row "the process alone, by M6 or by KD" fires at 0.3 bits or more
under K0's pair table. KD's own process at `k` = 15 (mode 0, `n` = 1, seed 9, 1,500 steps, rate 1e-1, read by the twin,
9,151 numbers, 4,065 multiply-adds a byte) is under the pair table by +0.3741 +- 0.0067 bits a character (pair table
3.3096, process 2.9354) on ORIGIN-1's 400 windows: over the line. The command:
`kd score --tables /home/user/runs/kg/kd_m0_k15_P5_n1.s9.1500.tables --score <ORIGIN-1's scoring text> --train
<TinyStories-valid> --train-sha256 94e43181...cb38b4` (output `/home/user/runs/kg/kdsmall_score_m0_k15_P5_n1.txt`).
At `k` = 9 the same read gives +0.2225 +- 0.0053, under the line. KG's four cells, read the same way (`kg score
--train`, `/home/user/runs/kg/mend/pair.txt`), are under the pair table by +0.9401 +- 0.0109 (rank 8), +1.0997 +-
0.0120 (rank 16), +1.2414 +- 0.0123 (rank 32) and +1.6455 +- 0.0125 (whole map), and KD's control (`m1_k32_P1_n1`)
by +0.5853 +- 0.0093. What that row's pursuit still owes:
each point scored by the kernel (the `k` = 9 and 15 points here are the twin's), and `n` = 5 and 15 at `k` = 9 and 15.

**The finding.** KG's bar is missed at all four cells: on ORIGIN-1's 400 scoring windows (seed 9, 1,500 steps, `k` =
32) the counted table of at most each cell's bytes held reads under KG by 0.1227 to 0.4641 bits a character. What
the byte's choice of the map buys is large: against KD's own cell at `k` = 32 in mode 1 (the control, 2.7242), KG
reads 2.3694 at rank 8 (9,736 multiply-adds a byte, 162 KB), 2.0681 at rank 32 (11,296, 224 KB) and 1.6641 with a
whole map for each byte, 1.0601 +- 0.0094 bits under the control at the control's 9,216 multiply-adds a byte and
15.7 times its bytes held (2,230,784 against 141,824).

The row's consequence, as the brief writes it for a miss: the process alone stays off the frontier at `k` = 32 with
its map chosen by the byte; its place is on a counted table, and KT's two cells are run with KG's map at the rank
that read lowest here, `r` = 32 (2.0681). The whole map read lower than every rank (1.6641).

## The process and its credit

A byte `v` moves the chart `c` of `k` numbers by `c ← b + E[v] + A_v c`, the read-out is `w0 + W c`. Factored,
`A_v = A + U diag(g[v]) V` at rank `r`: the factored map of Sutskever, Martens and Hinton (2011), "Generating Text
with Recurrent Neural Networks", here with no squashing of the chart, so every operation is a multiply-add. Whole,
each byte has its own `k x k` map. The counted tables are Cleary and Witten's PPM (1984) read with Witten and Bell's
escape (1991), as KN counts and packs them. The definition and the bar are REASON.md part 6.3, row KG (commit
dbda9885b, the whole-map count corrected at eacebcf6e), written before any read of KG; the layout of the tables file
and the process in words and formulas are `engine/kernel/reason/KG_SHEET.md`.

## The cells (seed 9, `k` = 32, 1,500 steps, ORIGIN-1's recipe at the chosen rate, scored by the twin)

Regime: training text TinyStories-valid (sha256 94e43181...cb38b4), windows of 129 bytes from the stream (9,
"kd windows") by the trainer's sampler, 16 a step; start from (9, "kd init"); scoring text ORIGIN-1's (sha256
325732e6...1d7144), its 400 windows (sha256 of the 400 x 129 bytes de937a05...9d29), 128 predictions a window; bits =
mean over the 400 windows of each window's mean; the paired difference is window by window, its standard error the
sample deviation (`n - 1`) over 20. One core, native build, three training runs beside it.

```
KG bar: cell r 8 rate 2e-1: KG 2.3694 bits (20,288 numbers, 9,736 multiply-adds a byte, 162,304 bytes held); bar table context 3, cut, 162,296 bytes 1.9054 bits; table less KG -0.4641 +- 0.0084; ratio -55.45; bar (ratio over 3): MISSED; control less KG +0.3548 +- 0.0055
KG bar: cell r 16 rate 1e-1: KG 2.2098 bits (22,848 numbers, 10,256 multiply-adds a byte, 182,784 bytes held); bar table context 3, cut, 182,784 bytes 1.8927 bits; table less KG -0.3171 +- 0.0077; ratio -40.97; bar (ratio over 3): MISSED; control less KG +0.5144 +- 0.0065
KG bar: cell r 32 rate 1e-1: KG 2.0681 bits (27,968 numbers, 11,296 multiply-adds a byte, 223,744 bytes held); bar table context 3, cut, 223,736 bytes 1.8847 bits; table less KG -0.1834 +- 0.0075; ratio -24.51; bar (ratio over 3): MISSED; control less KG +0.6561 +- 0.0071
KG bar: cell whole rate 3e-2: KG 1.6641 bits (278,848 numbers, 9,216 multiply-adds a byte, 2,230,784 bytes held); bar table context 5, cut, 2,230,784 bytes 1.5414 bits; table less KG -0.1227 +- 0.0084; ratio -14.52; bar (ratio over 3): MISSED; control less KG +1.0601 +- 0.0094
```

| cell | rate | bits | to 9 places | numbers | multiply-adds a byte | bytes held | train | tables sha256 |
|---|---|---:|---:|---:|---:|---:|---:|---|
| `r` = 8 | 2e-1 | 2.3694 | 2.369448524 | 20,288 | 9,736 | 162,304 | 83.1 s | 3b284a43...cdc4e |
| `r` = 16 | 1e-1 | 2.2098 | 2.209828111 | 22,848 | 10,256 | 182,784 | 104.4 s | cf80779b...8df7 |
| `r` = 32 | 1e-1 | 2.0681 | 2.068108757 | 27,968 | 11,296 | 223,744 | 92.9 s | bf8dfd84...2f0c |
| whole | 3e-2 | 1.6641 | 1.664086931 | 278,848 | 9,216 | 2,230,784 | 84.4 s | 84e751a8...fed5 |
| control: KD `m1_k32_P1_n1` | 1e-1 | 2.7242 | 2.724231235 | 17,728 | 9,216 | 141,824 | | c72f673a...e335 |

Bytes held = numbers x 8: binary64, the width the twin and the kernel hold and the file stores. At 4-byte floats the
same numbers would hold 81,152 (`r` 8), 91,392 (`r` 16), 111,872 (`r` 32) and 1,115,392 bytes (whole), the control
70,912; no bits are claimed at that width, and no bar is read against those figures.

The rank-8 cell's rate, 2e-1, is the highest of the five the row names.

## The bar tables (printed before any KG training was scored)

`kg bar --budget B`: KN's tables counted on the first 3,072,000 bytes of TinyStories-valid at contexts 0 to 8, each
whose packed KNT1 size is over `B` cut by count to at most `B` (`ntable::cut`), scored on the same 400 windows; the
least bits names the bar table.

| budget (cell) | c = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | the bar table |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| 162,304 (`r` 8) | 4.4619 | 3.3107 | 2.4482 | 1.9054 cut | 2.6627 cut | 3.9347 cut | 4.8009 cut | 5.2353 cut | 5.4731 cut | context 3, cut, 162,296 bytes, 1.9054 |
| 182,784 (`r` 16) | 4.4619 | 3.3107 | 2.4482 | 1.8927 cut | 2.5220 cut | 3.7548 cut | 4.6072 cut | 5.1164 cut | 5.3326 cut | context 3, cut, 182,784 bytes, 1.8927 |
| 223,744 (`r` 32) | 4.4619 | 3.3107 | 2.4482 | 1.8847 cut | 2.2787 cut | 3.4778 cut | 4.3282 cut | 4.8570 cut | 5.1503 cut | context 3, cut, 223,736 bytes, 1.8847 |
| 2,230,784 (whole) | 4.4619 | 3.3107 | 2.4482 | 1.8838 | 1.6231 | 1.5414 cut | 1.8174 cut | 2.2916 cut | 2.7368 cut | context 5, cut, 2,230,784 bytes, 1.5414 |

The uncut tables reproduce KN's printed bits (2.4482, 1.8838, 1.6231 at contexts 2, 3, 4).

## The sweeps (seed 9, 300 steps, the cosine over 300; 400 held-out windows of the training text, 419 drawn, none sharing a byte with the 4,800 training windows)

| cell | 3e-3 | 1e-2 | 3e-2 | 1e-1 | 2e-1 | chosen |
|---|---:|---:|---:|---:|---:|---|
| `r` = 8 | 3.4987 | 2.9166 | 2.6059 | 2.4256 | 2.4212 | 2e-1 |
| `r` = 16 | 3.4172 | 2.7810 | 2.4627 | 2.3034 | 2.3060 | 1e-1 |
| `r` = 32 | 3.3251 | 2.6489 | 2.3089 | 2.1500 | 2.1843 | 1e-1 |
| whole | 2.7133 | 2.0333 | 1.8250 | 4.8697 | 1.4e16 (finite) | 3e-2 |

KD's sweep of the control's shape on the same windows read 2.7485 at 1e-1 (`/home/user/runs/kd/sweep_m1_k32_P1_n1.txt`).

## The small end of the cost table: KD's own process at `k` = 9 and 15 (no bar)

Mode 0, `n` = 1, seed 9, `examples/kd.rs` built in this lane's target, KD's sweep of its four rates (3e-3, 1e-2,
3e-2, 1e-1) at 300 steps, then 1,500 steps, scored by the twin. Part of the pursuit row "the process alone, by M6 or
by KD": `k` at 9, 15 and 30.

| cell | sweep (3e-3, 1e-2, 3e-2, 1e-1) | rate | bits | numbers | bytes held | multiply-adds a byte | pair table less process |
|---|---|---|---:|---:|---:|---:|---|
| `m0_k9_P5_n1` | 4.4413, 3.9295, 3.3175, 3.1779 | 1e-1 | 3.0871 | 5,323 | 42,584 | 2,385 | +0.2225 +- 0.0053 |
| `m0_k15_P5_n1` | 4.3806, 3.5241, 3.1124, 3.0026 | 1e-1 | 2.9354 | 9,151 | 73,208 | 4,065 | +0.3741 +- 0.0067 |

Against the counted table of the same bytes held, neither is on the frontier: each reads over a counted table of no
more bytes held and no multiply-adds. The 2-byte table cut to 42,584 bytes reads 2.4489
(`/home/user/runs/kg/bar_42584.txt`), and the uncut 2-byte table, 50,816 bytes, reads 2.4482. The `k` = 15 point is
over the pursuit line of its row (the head of this file).

## BEATQ-3's request: KD's eight tables on windows held out of 6,000 steps

`kg kd-heldout --tables FILE --seed 9 --steps 6000`: 400 windows of TinyStories-valid drawn by KD's sweep rule
(stream (9, "kd held out")), each sharing no byte with the 96,000 windows of 6,000 steps of (9, "kd windows"), 1,416
drawn; bits in the sweep's order (`kproc::score`). Written to `/home/user/runs/kd/heldout_6000.txt`; all eight files
were there.

| shape | rate | steps | multiply-adds a byte | bits |
|---|---|---:|---:|---:|
| `m0_k30_P5_n1` | 1e-1 | 1,500 | 8,580 | 2.763290475 |
| `m0_k30_P5_n1` | 1e-1 | 6,000 | 8,580 | 2.736471957 |
| `m0_k30_P5_n5` | 3e-2 | 1,500 | 12,180 | 2.860422920 |
| `m0_k30_P5_n5` | 3e-2 | 6,000 | 12,180 | 2.830915709 |
| `m0_k30_P5_n15` | 1e-2 | 1,500 | 21,180 | 2.949705226 |
| `m0_k30_P5_n15` | 1e-2 | 6,000 | 21,180 | 2.922177230 |
| `m1_k32_P1_n1` | 1e-1 | 1,500 | 9,216 | 2.714618883 |
| `m1_k32_P1_n1` | 1e-1 | 6,000 | 9,216 | 2.701975402 |

The least bits: `m1_k32_P1_n1` at 6,000 steps, rate 1e-1, 2.7020.

## Commands and commits

- Code, tests, plants, sheet: commit 996ebaac2 on lane/kg. Binary `kg` sha256 5a65b277...5427 (native build,
  `RUSTFLAGS="-C target-cpu=native"`, target `/home/user/targets/kg`).
- Before any work: every example built and the 25-step pins of arms (a) and (b) at seed 1 held, 6f4d4ebb... and
  879f53db... (`/home/user/runs/kg/eq/eq.log`).
- The bar tables: `kg bar --budget B --train ... --score ... --bits /home/user/runs/kg/bar_B.bits` for B = 162,304,
  182,784, 223,744, 2,230,784, each through the slot (`/home/user/runs/kg/bar_B.txt`).
- The sweeps, trainings, scores and paired reads: `/home/user/runs/kg/runs.sh` through the queue (job `ag-kg-runs`,
  one slot call an item; log `/home/user/runs/kg/runs.log`): `kg sweep (--rank R | --whole) --seed 9 --steps 300`,
  `kg train ... --steps 1500 --rate R`, `kg score --tables ... --bits ...`, `kg paired --a bar_B.bits --b kg_cell.bits`
  and `kg paired --a control.bits --b kg_cell.bits`; then `kd sweep|train|score` for the two small cells.
- BEATQ-3: `/home/user/runs/kg/heldout.sh` (job `ag-kg-heldout`).
- The mend (commit 212273a47): `/home/user/runs/kg/mend/pair.sh`, one slot call a table, `kg score --tables T --score
  ... --bits ... --train ... --train-sha256 ...` on the four cells and the control (`/home/user/runs/kg/mend/pair.txt`;
  binary sha256 59119877...0780, built on the processor of 2026-12-25 02:11 UTC). Each per-window file is byte for byte
  the builder's (`cmp` against `kg_r8.bits`, `kg_r16.bits`, `kg_r32.bits`, `kg_whole.bits`, `control.bits`), so no
  number of the cells moved.
- Every table, per-window file and log is under `/home/user/runs/kg/`.

## Tests and plants

`tests/kg.rs`, twelve tests, green: the gradient against central differences for every table of the factored form at
rank 8 (nine tables) and of the whole map (six tables), each twice, on a window of 29 drawn letters (map `0.7 I`,
`U`, `V` at `0.1 normal()`) and on TinyStories-valid's 129 bytes from offset 1,234,567 (map `0.4 I`, `U`, `V` at `0.2
normal()`), with the bound derived as KD's (truncation by Richardson's step, rounding by `128 (madds + 768)`
operations each off by at most `2^-53` relative; worst share of `g . u` 1.1e-4 on the drawn letters, 4.3e-5 on the
story);
"g frozen is KD" (two steps at ranks 8, 16 and 32 with `g` frozen give `c0`, `b`, `E`, `A`, `W`, `w0` equal by sha256
to kproc's `m1_k32_P1_n1` run at seed 9, and at seed 7 equal to `tests/kproc.rs`'s pin 2c439e44...); a planted
process, factored and whole, at `k` = 2, its charts and logits after three bytes worked by hand in binary fractions;
the counts against the brief's literals; the file's round trip and its refusal of four damaged files; the held-out
windows against every training window; `kd-heldout` at 300 steps reaching KD's sweep's 419 draws and 2.7485; the
two-step pin of each of the four cells; a run at rate 1e30 stopping with "not finite at step 1"; the bar's verdict
`kg::paired` on made reads of 400 windows worked by hand (mean 1/8 exact, standard error `sqrt(1.5625 / 399) / 20`
= 0.0031289, ratio 39.95: MET; the operands turned: never MET; ratios 2.50 and 3.75 on the two sides of three); and
`kg::least`, the choice of the sweep's rate and of the bar's table (the least, the first of equal values, never a NaN
or `+inf`, the two printed choices it must give, and its two calls in `examples/kg.rs`).

`plants_kg.sh`: nineteen planted faults; the mend's run through the queue (job `ag-kg-mend-plants`, one slot call a plant, `/home/user/runs/kg/mend/plants.log`): the unmutated copy green and the first twelve caught, 12 of 12, at 06:35 UTC; the seven added by the mend are owed to that run, which waits on the slot (no slot came to it between 06:35 and 09:40 UTC; load 98 on four cores at 08:25 UTC; at 09:35 UTC its call was sixth of 61 in the slot queue, and each later plant takes a new place at the back). Before the commit each of the seven was checked to fail its target test by reading: the made reads and lists in `paired_verdict` and `least_is_the_choice` turn each mutation into a failed assertion. The seven added by the
mend: the verdict's absolute value, the operands turned, two standard errors for three (caught by `paired_verdict`);
the most bits chosen, the last of equal values (caught by `least_is_the_choice`); the sweep's and the bar's choice
made inside `examples/kg.rs` (caught by `least_is_the_choice`, which reads the example's source: `cargo test --test
kg` does not build the example).

The crate's whole suite at 212273a47, one slot call a target (`/home/user/runs/kg/mend/suite.log`): green at every target read by 09:40 UTC, 59 tests (arm_e 2, arm_f 6, f2r 9, flags 5, gradient 5, kg 12, kproc 8, ntable 7, origin 5; the library has no unit tests); `pins` and the examples' build are owed to the same run, which waits on the slot. `tests/kg.rs` alone at 212273a47's code, one slot call (03:59 UTC): 12 of 12 green, the four cells' two-step pins equal on the processor of 02:11 UTC.

## The two checks and the mend

A second author wrote a reader from `KG_SHEET.md` alone (Node, f64, outside the repository) and read the four
cells' tables: all 1,600 window values are within 8.9e-16 bits of the twin's, and five planted faults in the reader
were convicted. Its four gaps in the sheet (the windows file and its digest, the per-window file's format, the twin's
`exp` and `ln`, the order of the mean) are filled at 212273a47. An attacker read `src/kg.rs` against the row, ran its
own gradient check on real text, reran the rank-8 cell from scratch (equal tables by sha256, equal per-window file)
and recomputed every bar-line number; it found no wrong number and eight faults of test and word, each mended:

1. The bar's verdict `kg::paired` had no test; two plants passed. Test `paired_verdict` and three plants added.
2. The sweep's and the bar's choices were made in the example, which no test builds; two plants passed. Both are
   now `kg::least`, tested by `least_is_the_choice`, with four plants. The printed choices of every sweep and bar
   were checked by hand against the printed bits: each is the least, so no chosen rate or table moves.
3. The builder's claim "no value met a pursuit line" was wrong: the `k` = 15 point is over its line (the head of
   this file).
4. The builder's summary said "under a counted table" for a predictor that reads over it. Every cell and both small
   KD cells read over a counted table of no more bytes held and no multiply-adds.
5. "Not claimed" lacked 1,500 steps only and `k` = 32 only: added below.
6. The finding named multiply-adds and not bytes held beside the whole map's gain over the control: both are named.
7. The gradient check ran only on drawn letters: a window of TinyStories-valid is added.
8. The width of bytes held was not stated: binary64, with the 4-byte figures beside the cells' table.

## Not claimed

- No seed but 9 is read; the confirming seeds 10, 11 and 12 are owed only to a met cell, and no cell met.
- No step count but 1,500 is read for KG: no 6,000-step KG cell.
- No chart but `k` = 32 is read for KG.
- The second author did not form the 400 scoring starts again from numpy's draw; it read them from
  `/home/user/runs/kd/score_windows.u8`, and the attacker found each of the 400 at exactly one place of the scoring
  text. The second author did not read `src/kg.rs` (a blind read, by design).
- No cell is scored by the kernel: KG is a twin's read; a kernel tier with the map chosen by the byte is not built.
- No speed is measured for KG.
- The whole map's 1.6641 is not set against an arm: arms and tables hold other bytes and multiply-adds, and the
  frontier read here is the table's.
