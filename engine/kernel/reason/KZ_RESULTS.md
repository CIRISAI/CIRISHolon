# KZ, the packing: the same counts in fewer bytes (R46)

Row "KZ the packing: the same counts in fewer bytes" of `engine/kernel/briefs/REASON.md` part 6.3, its two bars
written before any read (commit 5b94ac68d).

## The finding

**The bits bar is MET.** KQ's cut continued in KQ's own order until the two trees together fill 4,400,248 bytes
keeps 271,718 contexts and 1,452,911 entries (KQ's KNT1 files keep 785,386 entries in the same bytes) and reads
**1.2707** bits a character (1.2706598074) on ORIGIN-1's 400 scoring windows, against KQ's least cell 1.3211
(1.3211086454 on lane/kq's mend; 1.3211056221 as its builder first printed it): KQ's less KZ **0.0504 +- 0.0026** a
window, ratio **19.49** (bar: over 3), the same to four places against either.

**The bytes bar is MISSED.** KQ's cut at 8 bytes of context, written context for context and entry for entry as two
trees, takes **2,974,653** bytes (2,715,549 + 259,104) against KNT1's 4,400,248 (3,895,896 + 504,352): a share of
**0.6760**, over the bar's two thirds (2,933,498.7 bytes) by 41,154 bytes. It reads back equal by bits at **51,200 of 51,200**
places (each place's whole 256-way distribution, bit for bit), and the two tables come out of the trees equal to
KQ's, context for context and entry for entry. Each KNT1 file carries a 1,072-byte header (its 1,049-byte ASCII
statement of the layout) and the tree stores no statement; with both KNT1 headers taken out the base is 4,398,104
bytes, two thirds of it 2,932,069 bytes, and the tree's 2,974,653 still misses: the bar's answer does not depend on
the 2 x 1,072 header bytes.

Regime: tables counted on the whole of TinyStories-valid (19,447,282 bytes) to 8 bytes of context, read by Kneser and
Ney's reading K as KQ reads it (`src/nprune.rs` at lane/kq's mend 73222c33b: KQ's order of whole contexts, its
returns, its discounts set again by `Disc::of`'s rule, its place rule, its second file of plain counts at 0 to 3
bytes); scored on ORIGIN-1's 400 windows of the scoring text, 128 predictions a window, the context cut at the
window's first byte; the paired difference window by window against KQ's per-window file on its mend
`/home/user/runs/kq/mend/win/kq_wholefile_c8_b4400248.txt` (sha256 1a45ac8c...d1e8), its standard error the sample
deviation (n - 1) over 20. Recomputed from the two per-window files with awk: 0.0504, 0.0026, 19.49.

Why the bytes missed: the keys were the cost of contexts, not of entries. A context drops from 10 to 14 bytes in
KNT1 to 3.125 bytes in the tree. An entry stays at 3 bytes: the first file's counts are K's counts with the returns,
and at every length more than one in a thousand of them are 255 or more, so the width rule gives a count two bytes
(`W = 2` at lengths 0 to 8), the same width KNT1 gives it. The first file holds 114,917 contexts and 785,386
entries: entries are 2.36 MB of its 2.72 MB.

**The branch that fired.** The row's column for a missed bar opens with the branch for the bytes missed, which does
not depend on the bits: "the bytes missed: the keys were not the cost, and the file stays KNT1." The bytes bar
missed, so that branch fired: by the row, the phone's file stays KNT1. (The first version of this file said the row
had no branch for the bytes missed with the bits met. It has one: the branch above, whatever the bits read. That
sentence is withdrawn.)

**The row problem (reported, not edited; the ruling is the research lead's).** The fired branch states a cause, "the
keys were not the cost", and the bytes table below contradicts it: the keys were the cost of the contexts (10 to 14
bytes a context in KNT1, 3.125 in the tree), and the bar missed because the entries cost 3 bytes in both layouts. And
its outcome, "the file stays KNT1", stands against the met bits bar: in the same 4,400,248 bytes the tree reads
1.2707 bits where KQ's KNT1 files read 1.3211. The row's two bars were written without the arithmetic that KNT1's
entries are already 3 bytes at `W = 2`, so the two-thirds line could only be reached through the contexts' bytes.

## The bytes by length (KQ's cut at 8 bytes, `kz bytes`)

The first file (K's counts, 0 to 8 bytes of context):

| length | contexts | entries | KNT1 bytes a context | KNT1 bytes an entry | tree bytes a context | tree bytes an entry | KNT1 bytes | tree bytes | W |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 104 | 24.000 | 3.000 | 11.000 | 3.000 | 336 | 323 | 2 |
| 1 | 71 | 1,594 | 10.141 | 3.006 | 3.225 | 3.000 | 5,512 | 5,011 | 2 |
| 2 | 787 | 10,032 | 10.013 | 3.000 | 3.132 | 3.000 | 37,976 | 32,561 | 2 |
| 3 | 4,374 | 36,475 | 10.003 | 3.000 | 3.126 | 3.000 | 153,184 | 123,099 | 2 |
| 4 | 12,432 | 94,518 | 10.001 | 3.000 | 3.125 | 3.000 | 407,888 | 322,410 | 2 |
| 5 | 20,753 | 144,428 | 14.000 | 3.000 | 3.125 | 3.000 | 723,840 | 498,143 | 2 |
| 6 | 24,538 | 159,488 | 14.000 | 3.000 | 3.125 | 3.000 | 822,008 | 555,150 | 2 |
| 7 | 26,244 | 171,663 | 14.000 | 3.000 | 3.125 | 3.000 | 882,416 | 597,009 | 2 |
| 8 | 25,717 | 167,084 | 14.000 | 3.000 | 3.125 | 3.000 | 861,304 | 581,619 | 2 |

The second file (plain counts, 0 to 3 bytes):

| length | contexts | entries | KNT1 bytes a context | KNT1 bytes an entry | tree bytes a context | tree bytes an entry | KNT1 bytes | tree bytes | W |
|---|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 104 | 24.000 | 5.000 | 11.000 | 4.000 | 544 | 427 | 3 |
| 1 | 104 | 1,711 | 12.077 | 5.003 | 3.154 | 4.000 | 9,816 | 7,172 | 3 |
| 2 | 1,711 | 12,142 | 12.007 | 5.000 | 3.126 | 4.000 | 81,256 | 53,917 | 3 |
| 3 | 12,142 | 53,158 | 12.001 | 5.000 | 3.125 | 3.001 | 411,504 | 197,484 | 2 |

KNT1's bytes a context are its key, its place and its sum, with the padding that follows them; its bytes an entry
the byte and the count with their padding (the file's header and directory are in length 0). Numbers in side lists:
none in the first tree, 8 counts in the second (length 3).

## The cells (no bar), beside KQ's

| C | budget | KZ (tree) | trees (bytes) | contexts kept | entries kept | KQ at the same C and budget | KQ less KZ (ratio) | against KQ's least cell 1.3211 |
|---|---|---|---|---|---|---|---|---|
| 6 | 4,400,248 | 1.3381 | 4,141,142 + 259,104 | 327,555 + 13,958 | 1,241,002 + 67,115 | 1.3470 | 0.0089 +- 0.0012 (7.36) | -0.0170 +- 0.0039 (-4.32) |
| 7 | 4,400,248 | 1.2914 | 4,141,138 + 259,104 | 288,754 + 13,958 | 1,373,706 + 67,115 | 1.3224 | 0.0310 +- 0.0023 (13.47) | 0.0297 +- 0.0033 (8.87) |
| 8 | 4,400,248 | **1.2707** | 4,141,143 + 259,104 | 271,718 + 13,958 | 1,452,911 + 67,115 | 1.3211 | 0.0504 +- 0.0026 (19.49) | the bar |
| 6 | 12,804,360 | 1.3363 | 6,819,806 + 259,104 (nothing cut) | 743,317 + 13,958 | 1,746,684 + 67,115 | 1.3370 | 0.0006 +- 0.0003 (2.44) | |
| 7 | 12,804,360 | 1.2779 | 12,545,256 + 259,104 | 1,497,648 + 13,958 | 3,203,852 + 67,115 | 1.2822 | 0.0043 +- 0.0011 (4.02) | |
| 8 | 12,804,360 | 1.2500 | 12,545,254 + 259,104 | 1,269,800 + 13,958 | 3,665,697 + 67,115 | 1.2523 | 0.0023 +- 0.0016 (1.41) | |

At C = 6 the whole uncut table fits in 7,078,910 bytes of the tree.

Chosen on the scoring windows, not a result: `kz nobar` also prints a smallest tree at C = 8 with bits at or under
KQ's 1.3211 (2,975,402 bytes, 3,337,921 contexts removed, 1.3210861231 bits). Its bisection on the number of removals
reads the bits on ORIGIN-1's 400 scoring windows at every step (`examples/kz.rs`, `bits_at` over `cx.starts`), so the
tree it lands on is chosen on the scoring windows. It stands in `kz_nobar.txt` as that file prints it and no line of
this file uses it; the code now labels the line so (lane/kz ad1d0349).

Every cell's trees read equal by bits to nprune's in-memory reading of the same cut at 51,200 of 51,200 places.

## The speed (no bar)

Native, one core, the scoring text read as one stream with 8 bytes of context (200,000 bytes thrown away, five
readings of 1,800,000 bytes, the tree's and the KNT1 reader's readings taken in turn in the same run), on KZ's cut at
C = 8 within 4,400,248 bytes of the tree; the KNT1 reader is nprune's `KqFiles` (the reader `kq speed` times) on the
same kept contexts packed as KNT1 (8,009,848 + 504,352 bytes). Stream bits 1.2086 a byte for both. Two readings, each
beside three training runs and other lanes' jobs on 4 cores:

| reader | one byte's probability, bytes a second (median; range) | the whole 256-way distribution, bytes a second (median; range) |
|---|---|---|
| first processor, load 9.8 to 11.3, lane/kz 3537d45c | | |
| tree (KNT2, the walk) | 235,823 (203,453 to 342,572) | 115,295 (107,570 to 133,270) |
| KNT1 (nprune's reader) | 206,219 (191,395 to 240,560) | 139,023 (120,375 to 147,892) |
| Xeon 2.80 GHz after the restart, load 10.8 to 14.7, lane/kz eb1aeb2d | | |
| tree (KNT2, the walk) | 85,179 (68,604 to 87,236) | 37,226 (31,672 to 56,677) |
| KNT1 (nprune's reader) | 84,591 (80,757 to 91,049) | 57,361 (45,952 to 69,039) |

The walk reads one byte's probability at 1.14 and 1.01 times the KNT1 reader's median and the whole distribution at
0.83 and 0.65 of it: the walk sums a context's entries once for `n(s)` before it reads them, and every context it
meets costs a scan of up to 63 records for its place. A reading on a quiet core is owed to the quiet-machine window.

## Beside the row's outcome (no bar)

The row's outcome is the fired branch above: the phone's file stays KNT1, until the research lead rules on the row
problem. Read beside it, with no bar: in the same 4,400,248 bytes the tree holds 1,452,911 entries in its first file,
1.85 times KQ's 785,386, and reads 1.2707 bits a character where KQ's KNT1 files read 1.3211; KQ's own cut takes
2,974,653 bytes of the tree, 0.6760 of the download.

## Commands

From `/home/user/wt/kz/engine`, builds through the slot:

```
SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= RUSTFLAGS="-C target-cpu=native" CARGO_TARGET_DIR=/home/user/targets/kz CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo build --release -p holon-reason-train --example kz --example kq
```

Each read through `/home/user/runs/kz/run.sh NAME BIN ARGS` (the slot, `ulimit -v 3000000`, the command, commit and
load above the output), all five queued as `ag-kz-reads2` (`/home/user/runs/kz/reads.sh`; the first round as `ag-kz-reads`):

```
kq read --c 8 --budget 4400248 --out /home/user/runs/kz/kqout   -> kq_read_c8.txt, reproduce.txt
kz reproduce                                                     -> kz_reproduce.txt (KQ's mended cell)
kz bytes                                                         -> kz_bytes.txt (the first bar)
kz bar                                                           -> kz_bar.txt (the second bar)
kz nobar                                                         -> kz_nobar.txt
kz speed                                                         -> kz_speed.txt
```

The two bar lines with their commands and commits: `/home/user/runs/kz/bar.txt`. Per-window bits:
`/home/user/runs/kz/win/` with `SHA256SUMS`
(the bar's cell `kz_wholefile_c8_b4400248.txt`, sha256 9251063e...a68c). The trees of KQ's cut:
`/home/user/runs/kz/kq_c8_first.knt2` (sha256 5b780673...4da0) and `kq_c8_plain.knt2` (sha256 ee84d523...31aa).

## Commits

- lane/kz 3537d45c2b2a3291f3710a98719d2e5e1ed5b13a: `src/ntree.rs`, `examples/kz.rs`, `tests/ntree.rs` (tests 1 to 6),
  `plants_kz.sh`, one `pub mod ntree;` line. The first round of reads (`/home/user/runs/kz/first/`, binary sha256
  9ea7ad40...14a4) stands on it and on lane/kq's code at 27d875870: bytes bar MISSED (0.6760), bits bar MET (1.2707,
  1.2706577472, against 1.3211056221: 0.0504 +- 0.0026, ratio 19.49).
- lane/kz 8de064dfba6beb33de1d10d4cb59d7c9bf18db26: test 7 (the scan's sizes after every removal).
- lane/kz fc921d219 merges lane/kq at 73222c33b (KQ's mend: discounts out of range kept as the formula gives them, the
  plain form only where a context's gamma would be at zero or under; lane/ke at 94726a7dd).
- lane/kz eb1aeb2d971b4cee73fe5fd1199e99681f6cac8f: the trees' discounts by the same rule, test 1's check of them with
  its plant, `kz reproduce` and `kz bar` on KQ's mended cell. **The reads above stand on this commit** (binary
  `/home/user/runs/kz/bin/kz`, sha256 da2ee531...5571) and on lane/kq's code at 73222c33b; lane/kq's head at the reads,
  a0d71ca87, changed `examples/kq.rs` only. A read's header reads "dirty files" for the untracked results file and
  `plants_kz.sh`'s in-place mutation of `src/ntree.rs`, both after the binary was built.
- Reproduced first, with this lane's own build: KQ's cell at C = 8 within 4,400,248 bytes, 1.3211056221, files
  3,895,896 + 504,352, entries 785,386 + 67,115, per-window file byte for byte (sha256 fbf07887...402b), on lane/kq's
  code at 27d875870 (`/home/user/runs/kz/reproduce.txt`); and on the mend by `kz reproduce`, 1.3211086454, the same
  files and entries (`/home/user/runs/kz/kz_reproduce.txt`).
- lane/kz c6cbcab4a: this file's first version.
- lane/kz ad1d0349e8f02e202b6b6e9d698beaf302d05ea4: the mend after the two checks: `Tree::open`'s three new refusals,
  test 8, ten plants, the head comment on refusals and the missing checksum, `kz nobar`'s label on the scoring windows.
- lane/kz 415098191a0d54efccaa3b478d5bd5be6e27f853: `plants_kz.sh` with `COPY=<dir>`.

## Tests and plants

`tests/ntree.rs`, eight tests: (1) round trip on made tables holding each edge (a context of 256 entries, parents of
255 and 256 children, the root's 256 children and 256 entries, counts 254, 255, 256 at a one-byte field and 65,534,
65,535, 65,536 at a two-byte field, a length with no context, the root alone, 63, 64 and 65 contexts at a length),
size() equal to the bytes written, the side lists and widths where the statement puts them, and the discounts formed
from the tree equal to nescape's `Disc::of` on every made table, one of which reaches its plain form (a context with
`gamma(s) <= 0` under the formula's discounts); (2) the walk by brute
force on a made text cut by KZ: every kept context that ends at the place, the shortest first, with its entries, and
never a removed one; (3) size() and the budget at six budgets, one removal fewer over each; (4) the trees read bit for
bit as nprune's reader on the KNT1 files of the same cut, 0 to 8 bytes known, distribution and probability; (5) the
refusals, each its own error: cut short, bad magic, sums that fall, a side list out of order; (6) the real cut (KQ's at
C = 8): round trip, and the reading equal to the KNT1 files' at all 51,200 window places and 2,000 stream places;
(7) the scan's sizes equal the cut's after every removal on a parent of 256 children thinned below 255; (8) from the
mend (lane/kz ad1d0349), every other refusal of the statement, each its own error, on the edges' file (listed under
"The two checks and the mend", finding 4).

`plants_kz.sh` (the unmutated tree green first; each fault a mutation of `src/ntree.rs` in place, restored by git
checkout): sums off by one record; children ordered by parent only; "entries less one" read as entries; the side
list ignored; a width one byte too small with no side list; the walk taking the oldest byte first; the root's record
skipped; the side lists' order unchecked; the scan's tally of 255 children not raised again; gamma without the
discount of 3 or more; and, from eb1aeb2d, the discounts' rule for a gamma at zero or under not applied by the
tree. From the mend, ten more, one for each refusal test 8 holds (listed under "The two checks and the mend"),
twenty-one in all, run with `COPY=<dir>` so the worktree is not mutated. The first run caught 9 of 10: the scan's tally plant was not caught, a missing test; test 7 was added (8de064df) and the suite run again: see the line below.

The second run (`ag-kz-plants2`, lane/kz at 8de064df): unmutated green, **10 of 10 caught**; each fault's red
tests are in `/home/user/sched/logs/ag-kz-plants2.log` (the scan's tally plant is caught by test 7 alone; the side
lists' order plant by test 5 alone).

The third run, on the merged code (`ag-kz-plants3`, lane/kz at eb1aeb2d, eleven plants): unmutated green, **11 of 11
caught**, the gamma-rule plant by tests 1 and 4. In that run `git checkout` was refused once by another process's
index lock, so the gamma-third plant ran stacked on the scan's tally plant; `plants_kz.sh` now restores the file with
`git show` (bdb8f460) and gamma-third was run again alone (`ag-kz-plant-gamma3`, `ONLY=gamma-third`): unmutated green,
caught by tests 4 and 6.

The crate's whole suite on the merged code, one test file a slot (`ag-kz-suite2`, `/home/user/runs/kz/suite.sh`,
started at lane/kz bdb8f460; each file builds the worktree as it stands when its slot comes): `tests/ntree.rs` 7 of 7 passed (in its own slot, 37.9 s), arm_e 2, arm_f 6, f2r 9 and flags 5
passed when this file was committed; gradient, kproc, nescape, nprune, ntable, ntree, origin, pins, the lib's own tests
and the examples' build wait in the queue behind a machine at load 19 to 24, each writing
`/home/user/runs/kz/suite_<file>.log`.

## The two checks and the mend (2026-12-25)

A blind second author and an attacker checked this file at lane/kz c6cbcab4a. No number of a bar moved in the mend:
`Tree::open` gained refusals only, a file that opened before opens the same, and the reading of an opened file is
unchanged. `/home/user/runs/kz/bar.txt` stands as written. The reads stand on lane/kz eb1aeb2d (binary
`/home/user/runs/kz/bin/kz`, sha256 da2ee531...5571) with lane/kq's code at 73222c33b; lane/kq's head at the mend,
083ad24ce, moved in `examples/kq.rs` and `KQ_RESULTS.md` only (`git diff 73222c33b 083ad24ce --stat`), not in
`src/nprune.rs`, `src/nescape.rs` or `src/ntable.rs`, so nothing was merged and no read was made again.

The second author found no difference in anything read: a reader written from the head comment alone read the bytes
bar's two trees bit for bit as KQ's mended per-window file (400 of 400 windows, mean 1.3211086454), with the census of
both files equal to `kz bytes`. It did not read the bits bar's trees: they were not saved. The two authors differ on
nothing; one wording point of the statement is settled here by its own words on a small case. Statement: "`ne` is the
field plus one", and a field of 255 has "its value in a side list", the side list of entries holding "its number of
entries less one". Case: the edges' context `[7]` of 256 entries. Its entries less one are 255, so the field is
written 255 and the side list of entries of length 1 holds the pair (7, 255); read back, `ne` = 255 + 1 = 256. The
second author took `ne` = side value + 1; the code (`Tree::nent`) reads the same; test 1 holds this context.

The attacker's findings, each reproduced first:

1. The fired branch (row problem). Reproduced by reading the row: its missed column opens with "the bytes missed: the
   keys were not the cost, and the file stays KNT1." Mended above ("The branch that fired", "The row problem"); the
   section on the phone's download is now "Beside the row's outcome (no bar)". The row is not edited.
2. The smallest tree chosen on the scoring windows. Reproduced in the code: `bits_at` in `kz nobar` reads
   `cx.starts`, ORIGIN-1's 400 scoring windows. Mended: the line is labelled "chosen on the scoring windows: not a
   result" here and in the code's print; no line here uses it, and the sentence that it "agrees with the bytes read" is
   withdrawn. No held-out text of the counted file exists for it (the tables are counted on the whole file), so it is
   not read again.
3. A panic in place of a refusal. Reproduced in the code: `Tree::side` panics when a field of all ones has no side
   entry, and `Tree::open` reads `kids` and `nent` of every record; a count of all ones with no side entry passed
   `Tree::open` and panicked in `TreeKq::open`. The same reading found two more silent faults the statement allowed: a
   count of 0 (it underflows `cnt.min(3) - 1` in the reading) and children or entries out of the order the walk's
   binary search needs. Mended (lane/kz ad1d0349): `Tree::open` checks each side list against its part both ways
   before any field is read through it (`SideMismatch`), checks the order under each parent and within each context
   (`Order`) and refuses a count of 0 (`ZeroCount`); the head comment lists the three refusals.
4. Five refusals with no test. Reproduced by reading `five_refusals`: it tests cut short, bad magic, sums that fall and
   side-list order only. Mended: test 8 (`eight_more_refusals`) makes each listed condition on the edges' file and
   asserts its own error: bytes after the last part (`Trailing(1)`), `C` = 9, `W` = 0 at length 0 and `W` = 5 at
   length 3 (`BadHeader`), two records at length 0 with the parts kept whole (`Root`), pair 1 of length 2's sums one
   entry high (`SumsWrong`), entries one short at length 3 and a child too many at length 2 (`CountsWrong`), a field
   of 255 with no side entry, a count of all ones with no side entry, a side entry moved to the next record, a side
   value of 200 (`SideMismatch`), two entries of the root swapped and two added bytes of length 1 swapped (`Order`),
   a count of 0 (`ZeroCount`). Ten plants added, one for each check: trailing-accepted, c-unchecked, w-unchecked,
   root-unchecked, sums-wrong-unchecked, counts-unchecked, side-mismatch-unchecked, order-children-unchecked,
   order-entries-unchecked, zero-unchecked (side-mismatch-unchecked makes test 8 panic: the attacker's finding 3 run).
5. No checksum. Not a fault of the statement, which promises none; stated in the head comment and under "Not claimed".
6. Credits. Mended: KenLM for the reversed trie with sorted children and least-width packed fields (it quantises
   probabilities and back-offs; KZ quantises nothing); Pauls and Klein for a context written as its suffix's place and
   the added symbol.
7. "Not claimed". Mended: the loaded-machine speed, the scoring-window line, no checksum, the bits cell's single read,
   the suite's state; "nearly twice" is now 1.85 times; the sentence on "the live form" is dropped.
8. Plants beside the suite in one worktree. Reproduced from the logs: `ag-kz-plant-gamma3` (04:58:51 to 05:04:09)
   mutated `src/ntree.rs` in place while `ag-kz-suite2` (from 04:41:51) built in the same worktree; `suite_arm_e.log`
   is stamped 05:12:59. Mended: `plants_kz.sh` takes `COPY=<dir>` and mutates a one-crate copy of the committed crate
   there (lane/kz 415098191); `ag-kz-mend` runs arm_e, arm_f, f2r, flags and gradient again on the mend.
9. Two KNT1 headers of 1,072 bytes. Reproduced from the files (`H` = 1,049, the directory at byte 1,072 in both).
   Mended: one sentence in the bytes bar's paragraph; the bar's answer does not depend on them.

The runs of the mend, one queue job (`ag-kz-mend`, `/home/user/runs/kz/mend/mend.sh`, outputs under
`/home/user/runs/kz/mend/`), every item through the slot: (1) `tests/ntree.rs` on the mend; (2) the `kz` binary;
(3) `kz pack --c 8 --budget 4400248`, the bits bar's two trees saved with their sha256; (4) the second author's reader
(`/home/user/runs/kz/mend/second/read.mjs`, sha256 25b4f594...78ac, copied from its scratch folder) on those trees
against `/home/user/runs/kz/win/kz_wholefile_c8_b4400248.txt`; (5) `plants_kz.sh` with `COPY`; (6) the crate's
whole suite, a file whose `ag-kz-suite2` log was written after the mend's commit taken from it.

State at 11:58 UTC on 2026-12-25, when this file was committed: none of these runs has run. `ag-kz-mend` waits in
the queue behind 33 running jobs, and the three common slots have been held by the same three d1u1 commands since
about 06:55 UTC, with 46 tickets waiting. A direct slot call for test 8 (11:37:59 UTC) was paused by the usher and its
shell ended (exit 147, `/home/user/runs/kz/mend/test_ntree.txt`); the job runs it again. So the mend's code is
committed and not yet compiled: test 8, the ten new plants and the mend's effect on the eleven earlier plants are
owed as `ag-kz-mend`'s run, which writes `/home/user/runs/kz/mend/job.log` one line an item. `ag-kz-suite2`
(arm_e, arm_f, f2r, flags, gradient passed at bdb8f460 and earlier code) still waits for its kproc slot and builds the
worktree as it stands, the mend from here on.

## Credits

PPM's context tree: Cleary and Witten (1984), Moffat (1990). The reversed trie with each node's children sorted by
the added symbol and its fields packed at the least width that holds them: Heafield's KenLM (2011) (KenLM quantises
its probabilities and back-offs; KZ stores exact counts and quantises nothing). A context written as its suffix's
place and the one symbol it adds: Pauls and Klein (2011). The reading: Kneser and Ney (1995), as
Chen and Goodman (1999) modified it. The count return of the cut: Siivola, Hirsimäki and Virpioja (2007). Writing the
cut's table as a keyless tree is their construction met again here: a convergent finding, credited to them.

## Not claimed

- One text: every number here is on TinyStories-valid counted and ORIGIN-1's scoring text read.
- No speed in WebAssembly: KW's host times the tree. The native speed was read on a loaded machine (load 10.8 to
  14.7 on the new processor, 9.8 to 11.3 on the first): a reading on a quiet core is owed.
- The smallest-tree line of `kz_nobar.txt` (2,975,402 bytes) is chosen on the scoring windows and is not a result.
- The file has no checksum. A count, a side-list value, an entry's byte or an added byte changed to another value
  that keeps the statement's rules opens, and the reading is wrong with no error (the head comment says so).
- The bits bar's cell has one author's read: the second author's reader has read the bytes bar's trees bit for bit
  (400 of 400 windows) and not the bits bar's trees, which were not on disk. `ag-kz-mend` saves them with their
  digests and runs that reader on them (see "The two checks and the mend").
- The crate's whole suite and the plants on the mend: see "The two checks and the mend" for what ran and what waits.
