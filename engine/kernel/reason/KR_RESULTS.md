# KR, the cut by cost (R45): results

**The bar is met at 7 and 8 bytes of context.** Within 4,400,248 bytes (the two KNT1 files together), the table counted
on the whole of TinyStories-valid and cut by cost reads **1.2564 bits a character at 8 bytes of context** on ORIGIN-1's
400 scoring windows, against KQ's least cell, 1.3211 at 8 bytes: KQ's less KR **0.0647 ± 0.0029, ratio 22.40**. At 7
bytes KR reads 1.2833 (0.0378 ± 0.0033, ratio 11.42); at 6 bytes 1.3353, over KQ's 1.3211 (−0.0142 ± 0.0037, missed).
The cut at 8 bytes in 4.4 MB now reads under KQ's 8-byte cut in 12.8 MB (1.2523) and under the uncut table at 7 bytes
(1.2582, 49 MB).

Regime: tables counted on TinyStories-valid (19,447,282 bytes, sha256 94e43181…cb38b4) at 6, 7 and 8 bytes of context;
read by K (interpolated modified Kneser-Ney, `src/nescape.rs`) on KQ's two files (`src/nprune.rs`); ORIGIN-1's 400
scoring windows of TinyStories-train bytes 80,000,000 to 81,999,999, 128 predictions a window, the context cut at the
window's first byte; the paired difference window by window against KQ's C = 8 per-window file
(`/home/user/runs/kq/win/kq_wholefile_c8_b4400248.txt`, sha256 fbf07887…c402b), standard error the sample standard
deviation (n − 1) over 20. Native f64, one core. A lookup a length: 9 lookups a byte at 8 bytes of context, no
multiply-adds, the same cost a byte as KQ's cell.

The bar lines, as printed (`/home/user/runs/kr/bar.txt`):

```
KR bar: C=6 within 4,400,248 bytes: 1.3353 bits (files 3895896 + 504352 = 4400248 bytes); KQ's least cell 1.3211; KQ's less KR -0.0142 +- 0.0037; ratio -3.82; bar (ratio over 3): MISSED
KR bar: C=7 within 4,400,248 bytes: 1.2833 bits (files 3895880 + 504352 = 4400232 bytes); KQ's least cell 1.3211; KQ's less KR 0.0378 +- 0.0033; ratio 11.42; bar (ratio over 3): MET
KR bar: C=8 within 4,400,248 bytes: 1.2564 bits (files 3895864 + 504352 = 4400216 bytes); KQ's least cell 1.3211; KQ's less KR 0.0647 +- 0.0029; ratio 22.40; bar (ratio over 3): MET
KR bar: MET by C=7, 8
```

## The reads again under the mended reading of K

lane/ke's mend (`94726a7dd`: a discount out of range kept as Chen and Goodman's formula gives it, the plain form only
where some context's gamma would be at zero or under) came into this lane with lane/kq (merged at `d489909a7`, and
lane/kq's own mend `73222c33b` at `ab6edecff`). Every read was made again at `e35eb66e8`, each paired with KQ's file of
the same rule (`/home/user/runs/kq/mend/win/`, KQ's C = 8 cell 1.3211086454, sha256 1a45ac8c…3757d1e8), into
`/home/user/runs/kr/mend/`. The mend moves the readings in the sixth decimal and no file byte: every cut removes the
same contexts, every file has the same bytes and entries, and every printed four-digit number is the same but one
ratio (the cost formed again, 17.40 against 17.41).

- Reproduced first (`mend/reproduce.txt`): KQ's C = 8 cell 1.3211086454, files 3,895,896 + 504,352, entries
  785,386 + 67,115; (i) KQ's reader gives KQ's mended per-window file byte for byte; (ii) the cut taken through
  `build_with_order` with KN's order gives every window within 0 of (i) (bound 1e-9). reproduced: yes.
- The bar (`mend/bar.txt`), the same three lines and the same verdict: C = 6 1.3352785483 (MISSED, −0.0142 ± 0.0037,
  ratio −3.82); C = 7 1.2833007236 (MET, 0.0378 ± 0.0033, ratio 11.42); C = 8 1.2563856195 (MET, 0.0647 ± 0.0029,
  ratio 22.40). **KR bar: MET by C=7, 8.** Per-window files `mend/win/kr_wholefile_c{6,7,8}_b4400248.txt`, sha256
  7639213c…54cc4f, 1fa3d4c8…30c5f7, 7cf73beb…7c8f46.
- No bar (`mend/nobar128.txt`), within 12,804,360 bytes against KQ's mended cells there: 1.3360244304, 1.2761882982,
  1.2377429230 at C = 6, 7, 8 (KQ's less KR 0.0010 ± 0.0004, 0.0060 ± 0.0012, 0.0146 ± 0.0016). The shares both
  orders keep and the bits by place band (`mend/share.txt`) are the table's below to the last printed digit. The cost
  formed again after each tenth (`mend/reform.txt`): 1.2827512443, files 3,895,880 + 504,352, 3,330,369 removed (one
  removal fewer than under the earlier rule: the cost formed again reads the cut's own discounts, which the mend
  changes), 0.0384 ± 0.0022 under KQ's 1.3211, ratio 17.40.
- The cost (`mend/cost_c{6,7,8}.txt`) moves in the fifth figure at most (length 1 at C = 6: sum 22,063,792.885 bits
  against 22,063,772.851): its counts of contexts and of costs under zero are the same at every length.

## What was built

`src/ncost.rs`. For a context `s` of length `l` and `s'`, `s` less its oldest byte,
`cost(s) = Σ_x n(s, x) (log2 K_l(x | s) − log2 K_{l−1}(x | s'))`: the bits the training text pays at the places of `s`
when the reading falls from the uncut table taken to `l` to the uncut table taken to `l − 1`. Both sides are nescape's
reading K of the uncut table: the top length on plain counts with that length's own discounts, every length under it on
continuation counts with theirs; none of the cut's discounts enters. `bytes(s)` is the context's record and entries in
the first KNT1 file (key, start, sum, a byte and a count an entry) at the uncut first file's widths. Of the removable
contexts (no kept context one byte longer ends in them) the least `cost(s) / bytes(s)` goes first; ties by the least
`n(s)`, the longest, the least key. The whole sequence is formed and handed to KQ's build, which returns the counts
through every removed context, sets the discounts again from the cut's counts of counts, adds the second file of plain
counts at 0 to 3 bytes and stops at the shortest prefix within the budget by its exact scan
(`nprune::build_with_order`, the one function added to `src/nprune.rs`; `nprune::build` calls it with KN's order).

The cost at 8 bytes, by length (`kr cost --c 8`, `/home/user/runs/kr/cost_c8.txt`): 104, 1,711, 12,142, 53,158,
183,245, 492,956, 1,003,366 and 1,706,202 contexts at lengths 1 to 8; 0, 131, 1,193, 6,874, 28,646, 89,751, 175,333 and
244,833 of them cost under zero (the shorter reading reads their places better: removing them gains bits and frees
bytes); the median cost a byte falls from 550 bits at length 1 to 0.0075 at length 8. Formed in 14.7 s on a loaded core.

## The cells, beside KQ's

Within 4,400,248 bytes (`kr bar`):

| C | KR bits | KQ bits | files (KR) | entries (KR) | contexts removed by length, KR | the same, KQ |
|---|---|---|---|---|---|---|
| 6 | 1.3353 (1.3352759651) | 1.3470 | 3,895,896 + 504,352 | 642,325 + 67,115 | 2, 358, 4,253, 29,231, 137,984, 443,841 | 27, 736, 6,148, 32,643, 135,650, 420,862 |
| 7 | 1.2833 (1.2832980900) | 1.3224 | 3,895,880 + 504,352 | 675,614 + 67,115 | 7, 448, 5,313, 33,670, 150,365, 455,407, 979,574 | 31, 867, 7,304, 38,538, 156,261, 458,721, 965,085 |
| 8 | 1.2564 (1.2563829097) | 1.3211 | 3,895,864 + 504,352 | 698,492 + 67,115 | 9, 504, 5,852, 35,917, 156,033, 463,024, 980,122, 1,693,557 | 33, 924, 7,768, 40,726, 162,492, 468,418, 977,122, 1,680,485 |

KR keeps fewer entries than KQ in the same bytes (698,492 against 785,386 at C = 8) and more short contexts: it removes
the long contexts whose places the shorter reading already reads, and keeps the short ones KN's order removes first.
The discounts set again of every cell are printed in `bar.txt`. Per-window bits: `/home/user/runs/kr/win/`
(`kr_wholefile_c6_b4400248.txt` sha256 d06f132b…0489e, `…c7…` 8a9befc0…c1be0, `…c8…` 132ca4bf…54661).

## Printed with no bar

Within 12,804,360 bytes (`kr nobar128`), beside KQ's cells there (KQ's per-window files in `/home/user/runs/kq/win/`):

| C | KR | KQ | KQ's less KR |
|---|---|---|---|
| 6 | 1.3360 | 1.3370 | 0.0010 ± 0.0004 (ratio 2.28) |
| 7 | 1.2762 | 1.2822 | 0.0060 ± 0.0012 (ratio 5.02) |
| 8 | 1.2377 | 1.2523 | 0.0146 ± 0.0016 (ratio 9.18) |

The contexts both orders keep, within 4,400,248 bytes at C = 8 (`kr share`), by length 1 to 8: kept by KR 95, 1,207,
6,290, 17,241, 27,212, 29,932, 23,244, 12,645; by KQ 71, 787, 4,374, 12,432, 20,753, 24,538, 26,244, 25,717; by both 71,
752, 3,934, 10,028, 13,600, 12,206, 8,770, 3,715 (both over KQ's: 1.00, 0.96, 0.90, 0.81, 0.66, 0.50, 0.33, 0.14). The
two orders agree on the short contexts and part at the long ones: of KQ's 25,717 kept contexts of 8 bytes KR keeps
3,715. C = 6 and 7 are in `share.txt`.

The cost formed again after each tenth of the 3,335,018 removals (`kr reform`, C = 8, within 4,400,248 bytes): 1.2827
bits (3,330,370 removed), over the cost formed once (1.2564) and under KQ (0.0384 ± 0.0022 under KQ's 1.3211). The cost
formed again reads both sides on the cut as it stands (its revised counts and its discounts set again): a context with
kept children holds continuation counts there, which price it as the uncut table's plain counts do not.

Bits by place band within 4,400,248 bytes (`kr share`):

| predictor | m(1..8) | m(9..32) | m(33..64) | m(65..128) | G |
|---|---|---|---|---|---|
| KR, C = 6 | 1.9393 | 1.2933 | 1.2977 | 1.2943 | −0.0010 |
| KQ, C = 6 | 2.0080 | 1.3024 | 1.3051 | 1.3021 | 0.0003 |
| KR, C = 7 | 1.9365 | 1.2442 | 1.2475 | 1.2342 | 0.0101 |
| KQ, C = 7 | 2.0195 | 1.2834 | 1.2804 | 1.2709 | 0.0125 |
| KR, C = 8 | 1.9526 | 1.2142 | 1.2196 | 1.2036 | 0.0106 |
| KQ, C = 8 | 2.0496 | 1.2796 | 1.2738 | 1.2693 | 0.0104 |

KR gains in every band; the most at a window's first eight places (0.097 at C = 8), where the short contexts it keeps
are the ones read.

## What it means for the phone's table

The phone's download of 4.4 MB now holds a table that reads 1.2564 bits a character, 0.0647 under KQ's and 0.1159 under
KN's 1.3723, at nine lookups a byte and no multiply-adds. By the pursuit row, KT's table, KA's table and the counted
tier's brief take KR's cut at 8 bytes, and the cut is read again with `bytes(s)` from KZ's layout when it stands.

## Commands

From `engine/`, builds through the slot:

```
SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kr CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="-C target-cpu=native" cargo build --release -p holon-reason-train --example kr
```

Each read through the queue by `/home/user/runs/kr/run.sh NAME ARGS`, which writes the command, the commit, the load and
the regime above the read: `kr reproduce` (`reproduce_commit.txt`), `kr bar` (`bar.txt`), `kr cost --c 6|7|8`
(`cost_c6.txt` …), `kr nobar128`, `kr share`, `kr reform`, each under `ulimit -v 3000000`, one core.

## Commits

- Code: `af6181f96` (src/ncost.rs, `nprune::build_with_order`, examples/kr.rs, tests/ncost.rs); plants `plants_kr.sh`
  in the commit after it. Every read above was made by the build of `af6181f96`.
- lane/kq: the reads stand on KQ's sources at `27d875870`. lane/kq moved to `9d482532a` during the reads, in
  `tests/nprune.rs` alone; `src/nprune.rs`, `src/nescape.rs` and `src/ntable.rs` are the same at both.
- After the merges: lane/kq at `73222c33b` merged at `ab6edecff`; `e35eb66e8` makes `kr` compare each reading with
  KQ's file of its own rule (`--kq-rule mended`, the default, or `before`, the files of the first reads) and print
  part (ii) of the reproduction. The reads under the mended rule (`/home/user/runs/kr/mend/`) are of `e35eb66e8`;
  lane/kq stood at `a0d71ca87` during them, which differs from `73222c33b` in `examples/kq.rs` alone.
- Reproduced first (`/home/user/runs/kr/reproduce.txt`, before any change; `reproduce_commit.txt`, on `af6181f96`):
  KQ's C = 8 cell within 4,400,248 bytes, 1.3211056221, files 3,895,896 + 504,352, entries 785,386 + 67,115, its
  per-window file byte for byte (sha256 fbf07887…c402b). KQ's tests (`tests/nprune.rs`, 6 of 6) are green after the
  change.

## Tests and plants

`tests/ncost.rs`, 6 of 6 green:

1. The cost by a second route: `K_l` at every entry of a made table equal to nescape's probability bit for bit (3,820
   entries); every `cost(s)` equal to the walk over the text's places within `(γ_{u+2} + γ_{n+2}) Σ |terms|` (2,155
   contexts, worst at 0.202 of the bound; 663 costs under zero).
2. The sum identity: `Σ_s cost(s)` at length `l` equals the text's bits under K at `l − 1` less its bits under K at `l`
   over the places with `l` bytes before them (each place has one context of length `l` and is counted once in its
   `n(s, x)`); on the made text at every length 1 to 5 and on the first 400,000 bytes of TinyStories-valid at `l = 3`
   (246,445.882525 bits both ways, difference 1.0e-7 against a bound of 1.5e-4).
3. The order: closed at every prefix; on a made text by brute force each of 927 removals the least
   `(cost / bytes, n(s), longest, key)` among the contexts removable then, with `bytes(s)` formed by the test, once with
   the costs and once with every cost zero (every ratio a tie).
4. KN's order through `build_with_order` gives KQ's cell formed by the test alone (its own sort, every prefix packed):
   the same 764 contexts removed, counts, discounts and every distribution bit for bit.
5. The budget: within it at six budgets, and one removal fewer in KR's order over it.
6. Every distribution of KR's cut sums to one within KQ's derived bound at 2,000 places; the two files read back give
   every distribution bit for bit.

The crate's whole suite at `b013fb378` (`/home/user/runs/kr/suite.txt`, the slot taken once a test target): 12 test
targets, 65 of 65 green (arm_e 2, arm_f 6, f2r 9, flags 5, gradient 5, kproc 8, ncost 6, nescape 5, nprune 6, ntable 7,
origin 5, pins 1).

After the merge of lane/kq's mend, at `e35eb66e8` on the new processor (Intel Xeon @ 2.80GHz;
`/home/user/runs/kr/mend/suite.txt`): 12 test targets, 74 of 74 green (arm_e 2, arm_f 6, f2r 9, flags 5, gradient 5,
kproc 8, ncost 6, nescape 10, nprune 10, ntable 7, origin 5, pins 1); `plants_kr.sh` 11 of 11 caught again
(`/home/user/runs/kr/mend/plants.txt`).

`plants_kr.sh` (the unmutated tree first; one file mutated in place and restored with `git checkout`): s' taken as s
less its latest byte; the weight n(s, x) left out; bytes(s) taken as 1; the removable rule ignored; the ratio sorted
from the greatest; the tie rule dropped; K's sum at an entry taken one higher; the order read in its first half; the
budget widened by a tenth; gamma without its third discount; the file's sum read at the count width. 11 of 11 caught
(`/home/user/runs/kr/plants.txt`), each by the tests named there.

## Credits

Pruning a back-off table by the relative entropy each removal costs is Stolcke's (1998, "Entropy-based pruning of
backoff language models"). Returning a removed context's counts to the shorter context, and a criterion of this kind
for Kneser and Ney's reading, are Siivola, Hirsimäki and Virpioja's (2007, "On growing and pruning Kneser-Ney smoothed
n-gram models"): KR is a convergent finding with that work, credited to them. The reading is Kneser and Ney's (1995) in
the modified interpolated form of Chen and Goodman (1999). That a cut made for one reading harms Kneser and Ney's, and
that pruning by entropy and Kneser and Ney's reading interact, is Chelba, Brants, Neveitt and Xu's (2010).

## Not claimed

- No speed of KR's cut is read here: its files are KNT1 files of KQ's form, read by KQ's reader; its rate is KW's.
- The cost a byte is formed once on the uncut table; the cost formed again on the cut reads 1.2827, and no other way of
  forming it again is read.
- Nothing here is read on a second text or on a phone. The cut is counted on TinyStories-valid alone.
