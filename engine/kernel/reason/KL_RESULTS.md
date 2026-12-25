# KL, the table on seven scripts (R51): results

```
KL cut8 English: chars 97799 windows 765 bits 2.159299 se 0.010846
KL cut8 Greek: chars 98863 windows 1405 bits 2.319799 se 0.009674
KL cut8 Russian: chars 80304 windows 1127 bits 2.672999 se 0.010433
KL cut8 Hebrew: chars 58847 windows 833 bits 2.724539 se 0.009749
KL cut8 Arabic: chars 61878 windows 872 bits 2.975838 se 0.011478
KL cut8 Hindi: chars 92174 windows 1843 bits 2.591374 se 0.010891
KL cut8 Chinese: chars 26987 windows 636 bits 5.425645 se 0.027770
KL cut8 all: chars 516852 windows 7481 bits 2.679531 se 0.008322
```

The bar of row KL (REASON.md part 6.3, written at `72350cbf` before any read) is not formed. It waits for U1's
UTF-8 arm with a byte a beat (arm (a), seed 1, 1,500 steps), whose seven lines
`U1 utf8 a s1 step 1500 <script>: chars <C> windows <N> bits <B> se <S>` a training worker sends. The bar is then
formed by `node engine/kernel/reason/kl_bar.mjs <the lines above> <the arm's lines>`. No arm at 1,500 steps has read
John: this note sets the table against no arm. (Arm (a) at seed 1 after 25 steps read John's English, Greek and Russian
blocks in lane/d1u1's equality pins, `/home/user/runs/d1u1/pins/score_utf8_a_*.log`, written 02:00 to 02:08 UTC; those
lines are the kit's pins, not the bar's arm.)

The regime of every number here: bits a character on John (`/home/user/data/u1/u1_held.txt`, sha256 `d567aad4…7143`),
a script at a time, each script's block cut by `u1::layout(u1::utf8_lens(block), 128, block bytes)` (windows of 129
bytes, starting on a character; every character of the block but its first counted once); a place's history is the
window's own earlier bytes; reading K with KQ's place rule (the first file at 8 bytes of history or more, the second
file at a window's first places); K under the rule from before KE's mend (lane/kr at `b013fb378`, which reproduces KR's
1.2563829097 and per-window sha256 `132ca4bf…4661`, `/home/user/runs/kl/reproduce.txt`: "reproduced: yes").

## The cell

The table: `/home/user/data/u1/u1_train.txt` (13,809,438 bytes, sha256 `016f9d39…f425`) counted as its UTF-8 bytes at
8 bytes of context, cut by cost (`ncost::build`: KR's order, KQ's stop and returns) within 4,400,248 bytes.

| file | bytes | sha256 |
|---|---:|---|
| `/home/user/runs/kl/kl_cut8_first.knt` | 2,924,936 | `75406ab24064d15df2624166e92fbbfedb9cdb26f45a5896927203b651841cfd` |
| `/home/user/runs/kl/kl_cut8_plain.knt` | 1,475,296 | `170af2acd7292a4b6888a0882c7078d2a814b678c3f9968b85090ace329cf19c` |
| together | 4,400,232 | budget 4,400,248 |

5,201,617 contexts removed. Kept in the first file, contexts / entries by length 0 to 8: 1/155, 155/5,325,
4,144/44,941, 17,687/119,944, 20,110/113,919, 16,737/104,729, 18,099/90,531, 11,803/63,978, 5,197/12,380. The second
file (plain counts at 0 to 3 bytes, never cut): 1/155, 155/5,325, 5,325/47,019, 47,019/193,829. The two files read
back in place (`KqFiles`) give each script's window bits equal to the table in memory bit for bit, at all seven
scripts. 73.5 s and 724,452 kB peak (old processor, load 13). Command and commit: `/home/user/runs/kl/cells.txt`;
per-window files (start, counted characters, bits): `/home/user/runs/kl/win/cut8_<script>.txt`.

## Printed with no bar (the row's list)

`/home/user/runs/kl/nobar.txt`, each under its own table name, the same windows.

| table | English | Greek | Russian | Hebrew | Arabic | Hindi | Chinese | all |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| uncut8: nothing removed, 92,788,448 + 1,475,296 bytes | 2.060882 | 2.252076 | 2.626647 | 2.706931 | 2.922634 | 2.571840 | 5.199810 | 2.617103 |
| first8: the first 438,857 bytes of each training block (3,071,999 bytes), cut within 4,400,248 (3,664,056 + 736,184) | 2.206168 | 2.450993 | 2.832764 | 2.956216 | 3.119272 | 2.697445 | 7.163743 | 2.891537 |
| alone8: each script's block alone within 4,400,248 | 2.066255 | 2.254185 | 2.641842 | 2.708250 | 2.934817 | 2.558447 | 5.234339 | 2.621907 |
| seventh8: each script's block alone within 628,606 | 2.104531 | 2.283741 | 2.652757 | 2.707227 | 2.939170 | 2.551134 | left out | none |
| stream8: cut8 read on John as a stream a script | 2.139540 | 2.281664 | 2.637544 | 2.697675 | 2.946496 | 2.547012 | 5.412307 | 2.647810 |

The standard errors are in the lines of `nobar.txt`. Under alone8 the Greek and Hindi tables are uncut: their
counts fit 4,400,248 bytes whole (3,588,560 and 2,037,192 bytes).

Left out, each with its reason:
- seventh8 Chinese: the second file, plain counts at 0 to 3 bytes, which KQ's rule never cuts, holds 1,056,752 bytes
  for Chinese's block alone, over 628,606; no prefix of the order fits. So seventh8 has six script lines and no
  all-script line. The first attempt stopped at this script (exit 2, the section kept in `nobar.txt`); the read was
  made again at lane/kl `91cfe5a56` after the restart, with the one script named and left out.
- code3 at 9 units of context: `ntable.rs` counts at most 8 bytes of context (`CMAX = 8`) and keys a context as a
  u64 of its bytes, and KNT1's key widths stop at 8 bytes. A table at 9 units needs a change to `ntable.rs`, which
  stays unchanged in this lane.

## The code and its tests

`src/kl.rs` (blocks checked against the files, the training text refused by the held text's digest, the windows, the
window sums, the line), `examples/kl.rs` (`reproduce`, `cells`, `nobar uncut|first|alone|seventh|stream`),
`tests/kl.rs` (9 tests, green), `engine/kernel/reason/kl_bar.mjs` with `kl_bar.test.mjs` (7 cases: six of seven with
one ratio of exactly 3, five of seven, seven of seven, every ratio exactly 3, chars differ refused, windows differ
refused, a script missing refused; green). `plants_kl.sh`: 15 of 15 planted faults caught at `16b9cc3db`
(`/home/user/runs/kl/plants.txt`).

The mend after the independent check (`/home/user/runs/kl/check/`) adds two tests and their plants; no number above
moves. Test 5 now also passes a blocks table with its last row removed and is red unless `kl::blocks` refuses it
(plant blocks-short: the last check `at != text.len()` weakened to `at > text.len()`). Test 9 reads `kl::win_text`'s
lines back and compares start, counted characters and `bits.to_bits()` with the sums, on bits no f32 holds (plant
win-f32: the bits written as f32). The per-window files on disk were written as f64 and stand: the check found all
7,481 cut8 values equal to its own bit for bit. The plants after the mend: `/home/user/runs/kl/mend/plants.txt`.

## A problem with the row (reported, the row not edited)

Row KL (REASON.md part 6.3) gives the first 438,857 bytes of each script's block as 3,072,000 bytes in all; 7 x 438,857
is 3,071,999. first8 counts 3,071,999 bytes. It moves no bar.
