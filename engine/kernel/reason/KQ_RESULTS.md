# KQ: the cut made for the reading (R43)

REASON.md part 6.3, row "KQ the cut made for the reading" (commits ea18d9e84 and 6477ce7a2), bar written before any
read of KQ.

## The finding

**KQ's bar is met, at every length of the three.** Tables counted on the whole of TinyStories-valid (19,447,282
bytes), cut by whole contexts in KN's order with each removed entry's count returned to the context one byte shorter
(the revised Kneser pruning of Siivola, Hirsimäki and Virpioja 2007) and the discounts set again, held as two KNT1
files together within 4,400,248 bytes (arm (a)'s download), read by K (Kneser and Ney's reading as Chen and Goodman
modified it) on ORIGIN-1's 400 scoring windows (128 predictions a window, the context cut at the window's first
byte), against KN's reading on its own cut by whole contexts at 7 bytes (1.3723, the least KN's cuts reach in that
size), paired window by window:

| C | KQ bits | files (first + second = together) | KN's less KQ | standard error | ratio | bar (ratio over 3) |
|---|---|---|---|---|---|---|
| 6 | 1.3470 | 3,895,888 + 504,352 = 4,400,240 | 0.0253 | 0.0051 | 4.99 | MET |
| 7 | 1.3224 | 3,895,880 + 504,352 = 4,400,232 | 0.0499 | 0.0038 | 13.10 | MET |
| 8 | **1.3211** | 3,895,896 + 504,352 = 4,400,248 | **0.0512** | 0.0038 | **13.32** | MET |

```
KQ bar: MET by C=6, 7, 8
```

At 8 bytes of context the cut table reads 1.3211 bits a character in 4.4 MB: 0.0512 under KN's best in the same
size, under KN's reading of the uncut 7-byte table (1.3237 on 35.5 MB), and 0.0115 over KN's best in 12.8 MB
(1.3096). It costs no multiply-adds. Against arm (a) at seed 9 (1.6379 at 3,588,096 multiply-adds a byte and the same
4.4 MB) it is 0.3168 lower; it is counted on 19.4 MB of text against the arm's 3.07 MB of training bytes.

Before the revision, K on KN's plain cut by whole contexts reads 1.4140 at 6 bytes (KE's pursuit): the returns and
the discounts set again take the same kind of cut from 1.4140 to 1.3470 at 6 bytes. The harm a cut made for one
reading does to Kneser and Ney's is Chelba, Brants, Neveitt and Xu's finding (2010), met again here; the remedy is
Siivola, Hirsimäki and Virpioja's, a convergent finding credited to them.

**What it means for the phone's table.** A phone that downloads 4.4 MB of counts reads text at 1.3211 bits a
character with no multiply-adds, where the best cut read KN's way gave 1.3723. The pursuit's line for a met KQ moves
the phone's table to KQ's at 8 bytes; one byte's probability costs more to read than KN's (the speed below), and the
cut ordered by what each context costs the text (Stolcke 1998) is the next read, its bar written then.

## Reproduced first

`kq reproduce`, through this lane's paths, each to its printed digits (`/home/user/runs/kq/reproduce.txt`):

| what | printed | read here |
|---|---|---|
| KN's reading (W), whole file, 7 bytes, cut by whole contexts to 4,400,224 bytes (1,623,393 contexts removed) | 1.3723 | 1.3722915281 |
| KN's reading (W), whole file, 8 bytes, cut by whole contexts to 12,804,352 bytes (3,002,397 contexts removed) | 1.3096 | 1.3095660881 |
| K uncut, whole file, 6 / 7 / 8 bytes | 1.3217 / 1.2582 / 1.2167 | 1.3217480107 / 1.2581778225 / 1.2167029109 |
| K on KN's plain cut by whole contexts, 6 bytes, to 4,400,248 bytes (614,141 contexts removed) | 1.4140 | 1.4140267680 |
| K uncut, first 3,072,000 bytes, 5 bytes | 1.4651 | 1.4651463415 |

```
reproduced: yes
```

KN's per-window values at 7 bytes (the bar's other side) are read from its packed file and kept in
`/home/user/runs/kq/win/kn_cut_c7_b4400248.txt` (sha256 `218e11a04720b12e025c231bd498125c134771526e013cf1ac5d5f00ebb52e93`).

## The cells

Whole file, within 4,400,248 bytes (`/home/user/runs/kq/bar.txt`):

| C | entries (first file) | contexts removed, lengths 1 to C | per-window file sha256 |
|---|---|---|---|
| 6 | 796,569 | 596,066: 27, 736, 6,148, 32,643, 135,650, 420,862 | `0610a41aa4c8346c66a55be19c5cbb4fb16799ad072f467794c1f01a83fab3ba` |
| 7 | 766,438 | 1,626,807: 31, 867, 7,304, 38,538, 156,261, 458,721, 965,085 | `5eed1e82aad70514f6cc836bc9a4daa094fc8570f8d77cb82df263caf9a5a467` |
| 8 | 785,386 | 3,337,968: 33, 924, 7,768, 40,726, 162,492, 468,418, 977,122, 1,680,485 | `fbf078879a95f2eb60eefa8aa998bc453c1785f9632b70d546e187fb328c402b` |

The second file is the same in every cell: the uncut table's plain counts at 0 to 3 bytes, 67,115 entries, 504,352
bytes, sha256 `e1a721f8c331940e48dabb968ea45cf0e2d62ec1abda1af682c801c0ec22d30d`.

The discounts, set again at each length from the first file's own counts of counts: at length 0 (`n1..n4` = 19, 6, 9, 2 at C = 6
and 7) the modified discounts fall out of range and the plain form serves (`D = n1 / (n1 + 2 n2)` = 0.612903, KenLM's
refusal of such discounts); at every other length of every cell the modified form serves. At C = 8 the top length
reads `D1, D2, D3+` = 0.488609, 0.995242, 1.521639 on `n1..n4` = 30,649, 16,039, 10,994, 8,316. Every length's
values are printed in `bar.txt`. The second file's discounts are KE's on the plain counts (length 0 plain out of range,
0.538462; lengths 1 to 3 modified).

The two files, written and read back from the files alone (`kq pack`, `/home/user/runs/kq/pack.txt`): 400 of 400
window means equal to the in-memory read bit for bit at every C, the discounts formed from the files equal.

| C | first file | bytes | sha256 |
|---|---|---|---|
| 6 | `kq_c6_first.knt` | 3,895,888 | `120c8f47dc98955180dfe1d82a11837637f6851a40197337779bb029758f9dc3` |
| 7 | `kq_c7_first.knt` | 3,895,880 | `8437a116b2ac4e33d0e94cb804aeb28bd6e0b2ac0e4fa611bb57420cc4db7881` |
| 8 | `kq_c8_first.knt` | 3,895,896 | `11fffb6ff642e484f199e53739564247141e364e3925373de67ea40114c36cc9` |

## Printed with no bar

`/home/user/runs/kq/nobar.txt`.

**Within 12,804,360 bytes** (arm (b)'s download), against KN's cut at 8 bytes (1.3096):

| C | KQ bits | files | KN's less KQ | se | ratio |
|---|---|---|---|---|---|
| 6 | 1.3370 | 12,300,008 + 504,352 | -0.0274 | 0.0062 | -4.43 |
| 7 | 1.2822 | 12,300,008 + 504,352 | 0.0274 | 0.0054 | 5.03 |
| 8 | 1.2523 | 12,299,992 + 504,352 | 0.0573 | 0.0049 | 11.78 |

At 6 bytes the budget removes contexts of length 6 alone (137,421 of them), so that cell is K at 6 bytes nearly
uncut, and 6 bytes of context is short of what 12.8 MB holds.

**The arms' own training bytes:** the table counted on the first 3,072,000 bytes at 6 bytes of context, cut to the
5-byte table's 3,056,704 bytes (2,817,128 + 239,576), reads 1.4032, against K at 5 bytes uncut 1.4651 (3,797,008 bytes
with its second table): 0.0620 lower, se 0.0026, ratio 23.62, in fewer bytes. Against arm (a)'s 1.6379 on the same
3.07 MB of training bytes it is 0.2347 lower.

**Places 1 to 8 left out** (each window's places 9 to 128, what a stream reads), within 4,400,248 bytes: KN's cut
reads 1.3405; KQ 1.3029, 1.2760 and 1.2725 at C = 6, 7, 8 (KN's less KQ 0.0376, 0.0646, 0.0680; ratios 7.22, 16.69,
17.56).

**By place band**, the bar's best cell (C = 8) and KN's cut at 7 bytes:

| predictor | m(1..8) | m(9..32) | m(33..64) | m(65..128) | G |
|---|---|---|---|---|---|
| KQ, C = 8 | 2.0496 | 1.2796 | 1.2738 | 1.2693 | 0.0104 |
| KN's cut, 7 bytes | 1.8487 | 1.3619 | 1.3404 | 1.3326 | 0.0293 |

KQ is over KN's cut at places 1 to 8 by 0.2009 and under it in every later band. The row's place rule reads the top
at 4 to C - 1 bytes known on the first file's counts as they stand, which at those lengths are continuation counts
(revised), not plain counts; KE's reading of the uncut table reads that top on plain counts. The read with that one
thing changed (plain counts at 4 to C - 1 in the second file, inside the budget) is a run owed.

**Native speed**, one core, the scoring text as one stream (200,000 bytes thrown away, five readings of 1,800,000
bytes, the median), the machine at load 11.7 on 4 cores (training runs and other lanes' plants beside it), KN's
5-byte table read the same way in the same process (`/home/user/runs/kq/speed_c8.txt`):

| table | whole 256-way distributions a second | one byte's probability a second | stream bits a byte |
|---|---|---|---|
| KQ, C = 8, 4.4 MB (two files read in place) | 107,975 (99,587 to 124,240) | 181,723 (167,515 to 226,182) | 1.2580 |
| KN, 5 bytes, first 3,072,000 bytes, 3.06 MB | 215,648 (199,688 to 257,019) | 991,776 (799,399 to 1,375,159) | 1.4657 |

KN's table read 599,687 and 1,840,666 on its own run at load 4.3 (`/home/user/runs/kn/speed.txt`); beside each other
now, KQ reads whole distributions at half KN's rate and one byte's probability at 0.18 of it. K needs `N1`, `N2`,
`N3+` of every context on the path, and the KNT1 layout holds the counts alone, so one byte's probability scans each
context's entries. Three numbers more a context (or `gamma(s)` itself) make it a lookup; that layout and its speed
are a run owed, and KW reads the tables' speed in WebAssembly.

## How it is built

`engine/crates/holon-reason-train/src/nprune.rs` (its head comment states every rule), `examples/kq.rs`.

1. K's counts on the uncut table: the table's `n(s, x)` at length C, the continuation counts of nescape below.
2. KN's order of whole contexts (lane/kn's `cut_contexts`, copied with its order): least `n(s)` first, the longest
   first on a tie, then by place. The order keeps the closure by construction (`n(y s') <= n(s')`, the longer first on
   a tie); `order_breaks` counts the pairs where a longer context comes after the one it ends in, on every cell: 0.
3. The set removed: the shortest prefix of that order whose two files together are within the budget. The revised
   counts change a level's widths, so the size is not monotone in the prefix; no bisection is used. The scan removes
   the contexts one at a time, applying each one's returns, keeps each level's contexts, entries, and counts and sums
   at or over 256 and 65,536, forms the first file's size with KNT1's layout after every removal, and stops at the
   first prefix within the budget. The row's revision by lengths from C down is then made on its own and checked
   equal to the scan's counts, and the first file's packed size equal to the scan's.
4. The revision: for each removed context and each of its entries, `a(s', x) += a(s, x) - 1`, lengths from C down.
5. The discounts of each length from the first file's counts of counts (`Disc::from_counts`, its own rule out of
   range); the second file's from its own.
6. The reading: K's formula at every length; at `h >= C` bytes known lengths 0 to C on the first file, a context not
   in it passing the shorter one's `p` on; at `h` of 0 to 3 the top on the second file's plain counts, every length
   under it on the first file; at `h` of 4 to C - 1 the top on the first file.

## Commands and commits

Builds: `cd /home/user/wt/kq/engine && env SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kq CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="-C target-cpu=native" cargo build --release -p holon-reason-train --example kq`.
Reads: `/home/user/runs/kq/run.sh NAME ARGS`, which writes the command, the commit, the load and the regime above each
output: `SLOTS=2 /home/user/sched/bin/slot bash -c 'ulimit -v 3000000; /home/user/targets/kq/release/examples/kq ARGS'`
with ARGS `reproduce`, `bar`, `nobar`, `pack`, `speed --c 8`.

- Code: lane/kq at 27d875870 (every read above), then 9d482532a (test 6 widened; no code read changed).
- lane/ke under the reads: its code (`src/nescape.rs`, `src/ntable.rs`) unchanged since 43b67113f; lane/ke stood at
  03a56bca4 during `reproduce` and `bar` and at bba39c4a2 (KE_RESULTS.md alone) during `nobar`, `pack` and `speed`.

## Tests and plants

`tests/nprune.rs`, six tests on made texts (stories of a small vocabulary; a text of 64 letters for widths), all green:

1. nothing removed: KQ equals nescape's K on the uncut table bit for bit at every place with at least C bytes known
   and at 0 to 3 bytes known; at 4 bytes known (4 to C - 1) it reads the top on continuation counts and differs (852
   places seen to differ);
2. every context of length C removed: the revised counts at C - 1 equal the plain `n(s', x)` at every entry but the
   one at the text's first place, which holds `n - 1` (no byte comes before it); KQ at C equals K at C - 1 bit for bit
   at every place with at least C bytes known outside that entry's context;
3. conservation by an enumeration of its own: `a(s', x) = sum over y in Y(s', x) of [y s' kept] + [y s' removed]
   max(a(y s', x), 1)`, `Y(s', x)` the different bytes before `s' x` in the text, the removed set by its own sort of
   KN's order; the first file equals it exactly, with 552 returns passing through a removed context under C;
4. the closure of the order and of each removed set; the two files within the budget and one context fewer over it,
   at six budgets;
5. every distribution sums to one within `(8 (C + 1) + 256) 2^-53` at 2,000 places (worst 1.14e-14 against
   3.38e-14), no value zero or not finite, one byte's probability the distribution's entry bit for bit;
6. the files read back in place equal the in-memory read bit for bit, discounts included.

`plants_kq.sh`, the unmutated copy green first, ten plants: the minus one left out of the return; the return not
chained (a removed context gives its counts from before its own returns); the discounts not set again (taken from
K's counts on the uncut table); the second file left out of the budget; the place rule's 0 to 3 bytes read on the
first file; the order's tie broken shortest first; the scan's widths; gamma without its third term; the files'
discounts without the counts of 1; the file's sums read at the count width. On the first run the last was not caught
(the made cut had equal widths at every length): test 6 now reads back a cut whose widths differ, and the second run,
at 9d482532a, catches all ten (`/home/user/runs/kq/plants.log`: "10 of 10 caught"; the first run is
`plants_first.log`, "9 of 10 caught").

The crate's whole suite at 9d482532a (`/home/user/runs/kq/suite.txt`): 59 tests in 12 files, all green, the pins
included.

## Credits

Kneser and Ney (1995) for the reading; Chen and Goodman (1999) for its interpolated modified form and the discounts'
estimate; Siivola, Hirsimäki and Virpioja (2007) for the revision that returns each removed entry's count to the
shorter context; Chelba, Brants, Neveitt and Xu (2010) for the harm a cut made for one reading does to this one;
Stolcke (1998) for cutting by what an entry costs, the next read; KenLM (Heafield 2011) for the refusal of discounts
out of range.

## Not claimed

One text: TinyStories, counted on TinyStories-valid and read on ORIGIN-1's scoring windows of TinyStories-train.
These tables are counted on 19.4 MB, against the 1,500-step arms' 3.07 MB of training bytes; the one cell on the
arms' own bytes is the 3,072,000-byte row above. No WebAssembly speed: the speed here is native.
