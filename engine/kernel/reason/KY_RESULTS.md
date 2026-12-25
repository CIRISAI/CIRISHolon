# KY, the cut by cost on the tree (R49): results

**KY bar: C=8 within 4,400,248 bytes of the tree, cut by cost: 1.2408171773 bits (trees 4,141,122 + 259,104 = 4,400,226 bytes; contexts kept 251,746, entries kept 1,118,084); KR's cell 1.2564; KR's less KY 0.0156 +- 0.0017; ratio 9.24; bar (ratio over 3): MET**

The two gains add. The table counted on the whole of TinyStories-valid at 8 bytes of context, cut in KR's order with a
context's bytes taken from KZ's tree and stopped at 4,400,248 bytes of KZ's two trees, reads 1.2408171773 bits a
character on ORIGIN-1's 400 windows (128 predictions a window, the context cut at the window's first byte; reading K
by KQ's place rule, read from the trees). KR's cell in KNT1 files of the same budget reads 1.2563829097; KR's less KY
is 0.0156 with a standard error of 0.0017 a window (paired window by window over the 400 windows, sample sd with
n - 1 over 20), ratio 9.24. KZ's cell (KN's order in the tree) reads 1.2706577472; KZ's less KY 0.0298 +- 0.0020,
ratio 14.81. A second instrument (`/home/user/runs/ky/tools/bar2.mjs`, Node, outside the repository) formed the bar
again from the two printed per-window files alone and prints the same line: 0.0156 +- 0.0017, ratio 9.24, MET, the
same 400 starts in the same order (`/home/user/runs/ky/bar2.txt`).

The bar line, the cell and the per-window file: `/home/user/runs/ky/bar.txt`; per-window bits
`/home/user/runs/ky/win/ky_wholefile_c8_b4400248.txt`, sha256
`5084f743ed44fe060331e00b7f0ffa8701a3bba2bd537f412a34d4c8dccc6b86` (the same digest from the bar read and from the
`krtree` no-bar read; the `kept` read forms the cell and writes no per-window file). The pursuit row "KY: its bar met" fires.

The reading of K here is the rule from before KE's mend (lane/kr at b013fb37), the rule of KR's pinned per-window file
(sha256 `132ca4bf…4661`, 1.2563829097). Under the mended rule KR's cell reads 1.2563856195; KY under the mended rule
is formed at integration with the other pinned digests.

## The cell

KY cell: whole file, C=8, within 4,400,248 bytes of the tree, cut by cost: 1.2408171773 bits; trees 4,141,122 + 259,104 = 4,400,226 bytes; contexts kept 251,746 + 13,958; entries 1,118,084 + 67,115; contexts removed 3,201,139 (lengths 1..8: [5, 373, 4489, 29966, 133787, 422287, 938569, 1671663]); widths [1, 1, 1, 1, 1, 1, 1, 1, 2]; the trees' reading equal by bits to the reading in memory at 51,200 of 51,200 places

The widths `W_0..W_8` are those ntree's writer takes for the uncut first tree (K's counts, `nprune::k_counts`, on the
uncut table): one byte at lengths 0 to 7, two bytes at length 8. `bytes(s) = 3 + (1 + W_l) e(s)`. They are the cost's
widths, as the row states them, and not the written trees': the counts a removed context gives back raise the counts of
the shorter contexts, and ntree's writer takes 1, 2, 2, 2, 2, 2, 2, 2, 2 bytes at lengths 0 to 8 of the cut first tree
(the `W` of its directory; the second tree's are 3, 3, 3, 2). An entry at 1 to 7 bytes of context is 2 bytes in
`bytes(s)` and 3 in the file, on 1,001,795 of the first tree's 1,118,084 entries. The stop uses the written trees' true
size, so the 4,400,226 bytes hold; the order alone rests on the uncut widths. The row is followed as written; this is a
fact about the row, and the row is unchanged. The cell line's `widths` are the cost's.

The cell's two trees are KNT2 files on disk (each size equal to the KNT2 statement's formula on its own directory):

- `/home/user/runs/ky/trees/ky_wholefile_c8_b4400248.first.knt2`: 4,141,122 bytes, sha256
  `c96996f8a94280ea661f628fde0c2cc71a12d8f86e7945c7afbd6a2f27191fca`;
- `/home/user/runs/ky/trees/ky_wholefile_c8_b4400248.second.knt2`: 259,104 bytes, sha256
  `ee84d523df59d09c4864a364136fde185937e20773f91a34efe67013c3af31aa` (`trees/SHA256SUMS`).

The check wrote them with `ntree::pack` on `nky::build`'s cut, from a program linked to lane/ky's library at f078388b2
(`/home/user/runs/ky/check/dump.rs`), and its own writer in Node gives both byte for byte. They are
copied here unchanged. `ky` itself packs the two trees in memory, reads them there and writes no tree file.

## Reproduced first (before any KY number)

With lane/ky's merged build and no new code (`kr read`, `kz read`; `/home/user/runs/ky/reproduce.txt`, old processor,
before the restart of 02:11 UTC): KR's cell 1.2563829097, files 3,895,864 + 504,352 bytes, entries 698,492 + 67,115,
per-window sha256 `132ca4bf…4661` equal to `/home/user/runs/kr/win/kr_wholefile_c8_b4400248.txt`; KZ's cell
1.2706577472, trees 4,141,143 + 259,104 bytes, per-window sha256 `e0387a6a…0eb5` equal to KZ's file (then in `/home/user/runs/kz/win`);
the crate's tests of ncost (6 of 6), ntree (7 of 7) and nprune (6 of 6) green. "reproduced: yes". After the restart, on the new processor,
`ky reproduce` gives both cells again with every digest equal (`/home/user/runs/ky/reproduce_ky.txt`).

**Where KZ's per-window files are.** KZ's builder moved its first outputs to `/home/user/runs/kz/first/win` at 02:50 UTC
on 2026-12-25. `/home/user/runs/kz/win` now holds KZ's cells under KE's mended reading of K: its file at 8 bytes within
4,400,248 bytes has sha256 `9251063e…a68c` and mean 1.2706598074, not `e0387a6a…0eb5` and 1.2706577472. The reproduce
and no-bar reads after the restart took KR's and KZ's files from copies, `/home/user/runs/ky/krwin` and
`/home/user/runs/ky/kzwin`, whose SHA256SUMS are those of `/home/user/runs/kr/win` and `/home/user/runs/kz/first/win`.
KZ's 8-byte file within 4,400,248 bytes is `e0387a6a…0eb5` in both; the twelve copies' digests are in
`/home/user/runs/ky/krwin/SHA256SUMS` and `/home/user/runs/ky/kzwin/SHA256SUMS`. Every KZ number here is from before
the mend. `ky`'s default `--kz-win` is still `/home/user/runs/kz/win`, so `ky reproduce` and `ky nobar` run again with
`--kr-win /home/user/runs/ky/krwin --kz-win /home/user/runs/ky/kzwin` (or `--kz-win /home/user/runs/kz/first/win`), as
`/home/user/runs/ky/reads3.sh` ran them. `bar`, `reproduce` and `nobar --part krtree` refuse an 8-byte file of KR or KZ
whose sha256 is not the pinned one; the no-bar parts at 6 and 7 bytes and within 12,804,360 bytes print each file's
sha256 and compare it with nothing, so on KZ's present folder they set the two rules side by side with no refusal.

## Printed with no bar (`/home/user/runs/ky/nobar.txt`)

All at the regime above. Paired differences are the other cell's bits less KY's, window by window.

| C | budget (bytes of the tree) | KY | KR | KZ | KR less KY | KZ less KY |
|---|---|---|---|---|---|---|
| 6 | 4,400,248 | 1.3335843361 (trees 4,141,138 + 259,104) | 1.3352759651 | 1.3380852981 | 0.0017 +- 0.0012 (1.42) | 0.0045 +- 0.0009 (4.94) |
| 7 | 4,400,248 | 1.2755176840 (trees 4,141,140 + 259,104) | 1.2832980900 | 1.2914098003 | 0.0078 +- 0.0015 (5.25) | 0.0159 +- 0.0016 (10.21) |
| 8 | 4,400,248 | 1.2408171773 (the bar's cell) | 1.2563829097 | 1.2706577472 | 0.0156 +- 0.0017 (9.24) | 0.0298 +- 0.0020 (14.81) |
| 6 | 12,804,360 | 1.3363428072 (uncut: trees 6,819,806 + 259,104) | 1.3360222097 | 1.3363428072 | -0.0003 +- 0.0003 | 0 (the same file) |
| 7 | 12,804,360 | 1.2779474385 (trees 12,545,256 + 259,104) | 1.2761855988 | 1.2779063278 | -0.0018 +- 0.0011 (-1.66) | -0.0000 +- 0.0004 |
| 8 | 12,804,360 | 1.2384512658 (trees 12,545,254 + 259,104) | 1.2377403801 | 1.2500224421 | -0.0007 +- 0.0012 (-0.61) | 0.0116 +- 0.0012 (9.42) |

At a phone's 4,400,248 bytes the tree's gain and the cost's gain add at 7 and 8 bytes of context. At 12,804,360 bytes
KY is within two standard errors of KR at every length.

**What the cost's bytes add beyond the tree.** KR's own order (`bytes(s)` from the KNT1 layout, `ncost::bytes_of`)
scanned onto the tree and cut to 4,400,248 bytes of the tree reads 1.2411343357 (trees 4,141,103 + 259,104; contexts
kept 223,604 + 13,958; entries 1,147,393 + 67,115); KR's order less KY 0.0003 +- 0.0009, ratio 0.36. The gain over KR's
cell is the tree's: writing KR's cut order in the tree's bytes carries it, and taking the tree's bytes into the cost
adds 0.0003 bits, under one standard error.

**The smallest trees at C = 8** (bisection on the number of contexts removed in KY's order, the in-memory reading at
each step, the found cut written as trees and read equal by bits to memory at 51,200 of 51,200 places):

- at or under KR's cell (1.2563829097): 2,609,277 bytes (trees 2,350,173 + 259,104; 3,326,682 contexts removed),
  1.2563756872 bits; 0.5930 of 4,400,248.
- at or under KQ's least cell (1.3211056221): 1,234,425 bytes (trees 975,321 + 259,104; 3,408,194 contexts removed),
  1.3210981866 bits; 0.2805 of 4,400,248.

The bits are not monotone in the number removed at the scale of a few removals (at 3,326,672 removed 1.2563181086,
at 3,326,687 removed 1.2563853179, at 3,326,679 removed 1.2563203626): the bisection finds a crossing, the one its
steps print, and not the least crossing.

**Contexts and entries kept in the first file at each length**, C = 8 within 4,400,248 bytes (KY and KZ in bytes of
the tree, KR in bytes of KNT1):

| length | KY contexts | KR contexts | KZ contexts | KY entries | KR entries | KZ entries | KY's kept by KR | KY's kept by KZ |
|---|---|---|---|---|---|---|---|---|
| 0 | 1 | 1 | 1 | 104 | 104 | 104 | 1.0000 | 1.0000 |
| 1 | 99 | 95 | 75 | 1,703 | 1,698 | 1,626 | 0.9596 | 0.7576 |
| 2 | 1,338 | 1,207 | 934 | 11,578 | 11,282 | 10,684 | 0.9021 | 0.6682 |
| 3 | 7,653 | 6,290 | 5,613 | 45,450 | 41,328 | 41,567 | 0.8219 | 0.6744 |
| 4 | 23,192 | 17,241 | 18,517 | 129,929 | 106,817 | 121,706 | 0.7434 | 0.6644 |
| 5 | 49,458 | 27,212 | 40,316 | 252,409 | 168,181 | 235,509 | 0.5502 | 0.5748 |
| 6 | 70,669 | 29,932 | 57,958 | 303,104 | 168,007 | 301,283 | 0.4236 | 0.4453 |
| 7 | 64,797 | 23,244 | 70,686 | 257,622 | 134,264 | 354,577 | 0.3587 | 0.3833 |
| 8 | 34,539 | 12,645 | 77,618 | 116,185 | 66,811 | 385,855 | 0.3661 | 0.3106 |
| all | 251,746 | 117,867 | 271,718 | 1,118,084 | 698,492 | 1,452,911 | 0.4682 | 0.4648 |

KY keeps more contexts than KR at every length from 1 to 8 (the tree's record is three bytes where KNT1's is a key and
a place), most of them at 5 to 7 bytes; it keeps fewer 7- and 8-byte contexts than KZ and more 1- to 6-byte ones. KR
keeps 0.4682 of KY's kept contexts and KZ keeps 0.4648.

**Memory and seconds** (peak resident memory, VmHWM, of the process; seconds of the part, after the count of the whole
file, 18 to 26 s; machine load 11 to 16 on 4 cores; Intel(R) Xeon(R) Processor @ 2.80GHz, model 85, stepping 7,
the processor after the restart): bar 571,100 kB, 72.6 s; `ky reproduce` 538,288 kB, 89.4 s;
KR's order on the tree 571,060 kB, 91.3 s; kept 571,176 kB, 115.7 s; C = 6 and 7 425,096 kB, 38.8 s; 12,804,360
bytes 679,600 kB, 103.1 s; smallest trees 570,972 kB, 207.0 s. KY's order, scan and cut at C = 8 within 4,400,248
bytes: 51.9 s.

## The code and its tests

`engine/crates/holon-reason-train/src/nky.rs` (its head comment states KY) and `examples/ky.rs` (`reproduce`,
`read --c C --budget B`, `bar`, `nobar [--part krtree|kept|c67|b128|small]`, `--kr-win DIR`, `--kz-win DIR`). It
composes ncost (cost, ratio, removal order), ntree (widths, scan, stop, cut, pack, the reading from the trees) and
nprune (K's counts, ranks, closure checks, the reading in memory); none of ncost.rs, ntree.rs, nprune.rs, nescape.rs,
ntable.rs is changed, and no item was made `pub`. Seven tests in `nky.rs`: the bytes are the tree's (summed, they are
the packed tree less header, sums and side lists); the order differs from KR's where the bytes differ and equals it with
KNT1's widths forced; the tie rule against a second route; the cost with its sign against nescape's reading K within a
bound derived from the sums' rounding (Higham, section 4.2); the stop is the shortest prefix (one fewer removal packs
over the budget); the packed trees within the budget read equal by bits to memory; no context removed before a kept
longer context that ends in it. `plants_ky.sh`: the unmutated tree green (7 tests), 9 of 9 planted faults caught
(a wrong width, the record's three bytes left out, KNT1's bytes in the order, the tie rule reversed, the cost's sign,
removable while a longer context is kept, the stop one removal late, the budget against one tree, the tree's reading
without its third discount; `/home/user/runs/ky/plants.txt`, run at 59d02cf47 on the processor before the restart; `src/`
and `plants_ky.sh` are unchanged since. The check ran the unmutated tree, green, and the wrong width, caught, again on
the present processor).

## The lane

lane/ky = lane/kr at b013fb378fecc1c1c4c0d1b70b4c20520f365fd3 + lane/kz at 8de064dfba6beb33de1d10d4cb59d7c9bf18db26
(`/home/user/runs/ky/base.txt`). `/home/user/wt/kz` was not clean in forty minutes of looking, so lane/kz's committed
head was merged. claude/reason-tier-537 was not merged: its merge conflicts in the crate's `lib.rs` module list. Both
lanes have moved since (lane/kr carries KE's mend); the reads stand on the two heads above.

## Owed

- KY under KE's mended reading of K, with every other pinned digest, at integration.
- `ky` with its default `--kz-win` at `/home/user/runs/kz/first/win`, the sha256 of all twelve of KR's and KZ's files
  checked, the cell's trees written by `ky` itself and both sets of widths printed (`/home/user/runs/ky/mend/ky_pins_unbuilt.patch`,
  not built: the slot line held 35 calls ahead of its build from 08:43 to 09:05 UTC), with a planted fault (KZ's folder
  of the mended rule refused).
- KY's two trees timed in WebAssembly by KF's module and host (KF's row prints them with no bar when they stand).
