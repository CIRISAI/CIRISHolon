# KU, the text beyond the file (R48): results

Row "KU the text beyond the file" of `engine/kernel/briefs/REASON.md` part 6.3 (written at `370de2917`, before any
byte of the added text was fetched). Every number below is bits a character on ORIGIN-1's 400 scoring windows
(TinyStories-train bytes 80,000,000 to 81,999,999; 128 predictions a window, the context cut at the window's first
byte), 8 bytes of context, reading K, read by `kr` and `kq` built from lane/ku at `48a829f8a` (copies
`/home/user/runs/ku/bin/kr-48a829f8`, `kq-48a829f8`, sha256 in `/home/user/runs/ku/bin/SHA256SUMS`), release,
`-C target-cpu=native`, one core, on a machine shared with other runs (load 8 to 14, the 1-minute load at the start and
end of each read; each read's file gives its load). The reads were made before the container's restart at 02:11 UTC on
2026-12-25, on the `Intel(R) Xeon(R) Processor @ 2.10GHz`; those binary copies die with `Illegal instruction` (exit
132) on the present `@ 2.80GHz` processor, so a replay rebuilds from lane/ku first. A clean rebuild of lane/ku at
`edd316b29` on the present processor gives the four-times and file-alone cells and their per-window files byte for byte
(the independent check's replay, `/home/user/runs/ku/check/replay.log`).

## The bar

```
KU bar: C=8 within 4,400,248 bytes, cut by cost: counted on the file alone 1.2564 bits; on four times the text 1.2677 bits; alone less four times -0.0114 +- 0.0025; ratio -4.56; bar (ratio over 3): MISSED
```

Within a phone's download of 4,400,248 bytes, KR's cell counted on four times the text (77,789,128 bytes) reads
1.2677, over the cell counted on TinyStories-valid alone (1.2564) by 0.0114 ± 0.0025 a window (400 windows paired,
the same starts in the same order, se the sample sd with n − 1 over 20). The bar is missed.
File: `/home/user/runs/ku/bar.txt`.

The row's sentence for a missed bar ("past its 19 MB the text adds nothing a 4,400,248-byte download holds") does not
hold at twice the text: 38.9 MB reads 1.2467 within 4,400,248 bytes, 0.0097 ± 0.0020 under the file alone (ratio 4.80,
no bar); over the 380 windows not found whole in the added text, 0.0082 ± 0.0020 (ratio 4.03, no bar). What the missed
bar gives is this: four times the text reads over the file alone within 4,400,248 bytes. The row is not edited; this is
reported to the research lead.

## The cells

```
KU cell: counted on valid_x2.txt (38894564 bytes), C=8, cut by cost, within 4400248 bytes: 1.2467 bits (1.2467006551); files 3810312 + 589896 = 4400208 bytes; entries 716277 + 78992; contexts removed 4617879
KU cell: counted on valid_x4.txt (77789128 bytes), C=8, cut by cost, within 4400248 bytes: 1.2677 bits (1.2677358513); files 3711528 + 688648 = 4400176 bytes; entries 545617 + 93080; contexts removed 6327654
```

The file alone: 1.2563829097, files 3,895,864 + 504,352 bytes, entries 698,492 + 67,115, contexts removed 3,335,018.
Contexts removed at lengths 1 to 8, twice the text: 15, 806, 7,987, 46,356, 197,774, 605,413, 1,342,681, 2,416,847;
four times: 28, 1,178, 10,715, 60,833, 252,985, 786,256, 1,815,330, 3,400,329. Per-window files
`/home/user/runs/ku/win/kr_valid_x2_c8_b4400248.txt` (sha256 `954d25cb…1b11bf`) and `kr_valid_x4_c8_b4400248.txt`
(`29fef023…6359fa2`). File: `/home/user/runs/ku/cells.txt`.

The texts: `valid_x2.txt` = TinyStories-valid then TinyStories-train bytes [0, 19,447,282), sha256 `49612f55…906266`;
`valid_x4.txt` = TinyStories-valid then train bytes [0, 58,341,846), sha256 `5f6a65fe…4f7353`. Train bytes 0 to
79,999,999 were fetched in one request by range; the size and the four digests RATCHET's plans recorded (READ-1,
FOLD-2, FOLD-2B, PARALLAX-2) hold. Files: `/home/user/runs/ku/fetch.txt`, `/home/user/runs/ku/texts.txt`.

## The curve, printed with no bar

| download | the file alone (19.4 MB) | twice (38.9 MB) | four times (77.8 MB) | alone less twice | twice less four times |
|---|---|---|---|---|---|
| 4,400,248 bytes, cut by cost (KR) | 1.2564 | 1.2467 | 1.2677 | 0.0097 ± 0.0020 (4.80) | −0.0210 ± 0.0018 (−11.80) |
| 12,804,360 bytes, cut by cost (KR) | 1.2377 | 1.2127 | 1.2037 | 0.0251 ± 0.0022 (11.25) | 0.0090 ± 0.0017 (5.16) |
| uncut (63.4, 87.5, 137.7 MB) | 1.2404 | 1.2124 | 1.2002 | 0.0279 ± 0.0027 (10.31) | 0.0122 ± 0.0018 (6.91) |
| 4,400,248 bytes, KN's order (KQ) | 1.3211 | 1.3157 | 1.3298 | 0.0054 ± 0.0017 (3.17) | −0.0141 ± 0.0017 (−8.33) |

KV's curve for KQ's cell carried on: a sixteenth 1.4687, an eighth 1.3748, a quarter 1.3337, a half 1.3273, the whole
file 1.3211, twice 1.3157, four times 1.3298. Within 12,804,360 bytes four times the text reads under the file alone
by 0.0340 ± 0.0024 (ratio 13.92); uncut by 0.0401 ± 0.0029 (13.71). Within 4,400,248 bytes the second file (the plain
counts at 0 to 3 bytes of context for a window's first places, kept whole) grows from 504,352 to 589,896 and 688,648
bytes, and the first file's entries go from 698,492 to 716,277 and 545,617. File: `/home/user/runs/ku/nobar.txt`.

The same curve over the 380 windows not found whole in the added text (the 20 found are the same 20 in both longer
texts; see the copy share below), no bar, paired window by window by `/home/user/runs/ku/tools/leftout.mjs` from the
per-window files above:

| download, 380 windows | the file alone | twice | four times | alone less twice | twice less four times | alone less four times |
|---|---|---|---|---|---|---|
| 4,400,248 bytes, cut by cost (KR) | 1.2553 | 1.2471 | 1.2676 | 0.0082 ± 0.0020 (4.03) | −0.0205 ± 0.0018 (−11.24) | −0.0123 ± 0.0026 (−4.76) |
| 12,804,360 bytes, cut by cost (KR) | 1.2367 | 1.2144 | 1.2037 | 0.0222 ± 0.0021 (10.58) | 0.0107 ± 0.0017 (6.15) | 0.0329 ± 0.0025 (13.15) |
| uncut | 1.2388 | 1.2168 | 1.2028 | 0.0220 ± 0.0022 (10.13) | 0.0140 ± 0.0018 (7.81) | 0.0360 ± 0.0027 (13.22) |
| 4,400,248 bytes, KN's order (KQ) | 1.3191 | 1.3147 | 1.3281 | 0.0044 ± 0.0017 (2.59) | −0.0134 ± 0.0018 (−7.63) | −0.0090 ± 0.0023 (−3.90) |

Over the 20 windows found whole, the file alone less the longer text is 0.0380 (twice) and 0.0068 (four times) within
4,400,248 bytes by KR's cut; 0.0790 and 0.0543 within 12,804,360 bytes; 0.1410 and 0.1185 uncut; 0.0238 and −0.0040
by KQ's cut. With the 20 left out every difference keeps its sign; the KQ cell's alone less twice falls from 0.0054
(ratio 3.17) to 0.0044 (ratio 2.59). The commands and their lines: `/home/user/runs/ku/leftout_curve.txt`.

## The copy share, no bar

Of ORIGIN-1's 400 windows (starts from the per-window files' first column, `train::score_starts`; the windows equal
`/home/user/runs/kn/windows.u8` window for window), the share whose 129 bytes occur whole in the counted text: the file
alone 0 of 400; twice 20 of 400 (0.0500); four times the same 20 (0.0500), all in train bytes [0, 19,447,282). The share
whose first 32 bytes occur: 39 (0.0975), 65 (0.1625), 71 (0.1775). Over the 380 windows not found whole in the
four-times text the four-times cell reads 1.2676 and the file alone 1.2553 (alone less four times −0.0123 ± 0.0026,
ratio −4.76); over the 20 found, 1.2704 and 1.2772 (0.0068 ± 0.0075). File: `/home/user/runs/ku/copyshare.txt`
(tool `/home/user/runs/ku/tools/copyshare.mjs`, outside the repository).

## Memory

Peak resident memory of the reading process (VmHWM), each read alone in its slot: on the file alone 504,600 kB (`kr
read`, KQ's and KR's cells both built, 43.6 s) and 431,396 kB (`kq read`); twice the text 785,232 kB (97 s); four times
1,480,108 kB (172 s); uncut on four times 1,480,108 kB (44 s). Every read ran under `ulimit -v 8000000` (3,000,000 on
the file alone) and none met its ceiling. File: `/home/user/runs/ku/nobar.txt`.

## The reproductions

Before any code change KR's cell on the file alone read 1.2563829097 with files 3,895,864 + 504,352 bytes and entries
698,492 + 67,115, its per-window file byte for byte KR's (sha256 `132ca4bf…54661`); after the change the default path
gives the same, and `kq read --c 8 --budget 4400248` gives KQ's 1.3211056221 with KQ's per-window file (`fbf07887…402b`).
The 12,804,360-byte and uncut reads on the file alone give KR's and KV's per-window files byte for byte. File:
`/home/user/runs/ku/reproduce.txt`.

## The code

`examples/kr.rs` and `examples/kq.rs` take `--train PATH --train-sha256 HEX` (`examples/text_arg/text_arg.rs`,
`data::Text::named`): a digest that differs is refused, exit 2, before anything is counted; with neither option, or
`--train` alone, TinyStories-valid's digest is asserted and every line prints as before. `src/` is unchanged.
`tests/ku.rs`: 5 of 5 green; `plants_ku.sh`: 9 of 9 planted faults caught (`/home/user/runs/ku/plants.txt`).

## The ablation: the budget's split between the two files

The ablated cell: counted on four times the text (valid_x4.txt, 77,789,128 bytes), C = 8, reading K, cut by cost, with the second file held to the file alone's 504,352 bytes (the file alone's second file, byte for byte) and the first file cut by cost within what is left of 4,400,248 bytes (3,895,896 bytes). Read on ORIGIN-1's 400 scoring windows, paired window by window with the file-alone cell (1.2563829097), the standard error the sample sd with n - 1 over 20.

Bar: the file alone less the ablated cell over three standard errors (ratio over 3). MET: the budget's split between the two files is why four times the text read worse; with the second file held, more text reads better within 4,400,248 bytes. MISSED: the split is not the whole cause; the next ablation is then the first file's cut order (the four-times counts cut in the order the file alone's costs give), a run of its own with its bar written first.

Printed beside it with no bar: the ablated cell less the four-times cell (1.2677358513), which says how much of the 0.0114 the split explains; and the same two differences over the 380 windows not found whole in the added text.

Written before any code of the ablation and before any read.

### The ablation's read

```
KU ablation bar: C=8 within 4400248 bytes, cut by cost, the second file held: counted on the file alone 1.2564 bits; on valid_x4.txt (77789128 bytes) with the file alone's second file 1.2642 bits; alone less ablated -0.0078 +- 0.0025; ratio -3.16; bar (ratio over 3): MISSED
```

The bar is missed. With the second file held to the file alone's 504,352 bytes, four times the text reads 1.2642
within 4,400,248 bytes: 0.0036 ± 0.0006 under the four-times cell with its own second file (ratio −6.44), and still
0.0078 ± 0.0025 over the file alone (ratio −3.16). The split holds 0.0036 of the 0.0114 (31 %); the rest stays with
the first file.

```
KU ablation cell: counted on valid_x4.txt (77789128 bytes), C=8, cut by cost, the second file held to TinyStories-valid's, within 4400248 bytes: 1.2642 bits (1.2641735405); files 3895720 + 504352 = 4400072 bytes (the first file's part 3895896); entries 571109 + 67115; contexts removed 6323646 (lengths 1..8: [27, 1161, 10619, 60425, 252097, 785011, 1814352, 3399954])
KU ablation no bar, the 380 windows not found whole in valid_x4.txt (77789128 bytes): the file alone 1.2553 (1.2552881523); ablated 1.2640 (1.2640154533); alone less ablated -0.0087 +- 0.0026; ratio -3.42
KU ablation no bar: ablated 1.2642 less the cell with its own second file 1.2677: -0.0036 +- 0.0006; ratio -6.44
KU ablation no bar, the 380 windows not found whole in valid_x4.txt (77789128 bytes): ablated 1.2640 (1.2640154533) less the cell with its own second file 1.2676 (1.2675978900): -0.0036 +- 0.0006; ratio -6.27
```

Over the 380 windows not found whole, the standard error is the sample sd with n − 1 over sqrt(380), as in the copy
share's lines (`ntable::paired` divides by the square root of the number of windows paired, which over all 400 is 20).

The files: the first file 3,895,720 bytes (571,109 entries) against the four-times cell's 3,711,528 (545,617) and the
file alone's 3,895,864 (698,492); the second file 504,352 bytes, 67,115 entries, sha256 `e1a721f8…c22d30d`, the same
digest `kr held` prints for the file alone's own second file (four times the text's own: 688,648 bytes, sha256
`d3388fd3…27aba90`). The 184,192 bytes the held file frees go to the first file; the cut removes 6,323,646 contexts
against the four-times cell's 6,327,654. The windows found whole in valid_x4.txt are the copy share's 20 (window
indices 7, 14, 20, 23, 26, 121, 123, 149, 158, 207, 224, 236, 244, 262, 266, 284, 292, 294, 310, 372); over the other
380 the split holds 0.0036 of the 0.0123 (29 %). Per-window file `/home/user/runs/ku/ablation/win/krheld_valid_x4_c8_b4400248.txt`
(sha256 `503d91db…2ea31b38`), paired with `/home/user/runs/kr/win/kr_wholefile_c8_b4400248.txt` (`132ca4bf…54661`)
and `/home/user/runs/ku/win/kr_valid_x4_c8_b4400248.txt` (`29fef023…6359fa2`), each refused unless its digest and its
400 starts in the reader's order are the ones given. File: `/home/user/runs/ku/ablation/held_x4.txt`.

What it gives: the larger second file of the longer text costs four times the text 0.0036 bits a character within
4,400,248 bytes, and with it held the longer text still reads 0.0078 over the file alone: 0.0078 of the 0.0114 lives in
the first file (its counts and its cut), which the next ablation separates.

The replays, through the same binary before the ablated read: `kr read --c 8 --budget 4400248` on the file alone and
on valid_x4.txt give the lane's per-window files byte for byte (`cmp` equal: `132ca4bf…54661`, `29fef023…6359fa2`;
1.2563829097 and 1.2677358513, files 3,895,864 + 504,352 and 3,711,528 + 688,648); `kr held` on the file alone (its
own second file held) gives KR's file-alone per-window file byte for byte. File: `/home/user/runs/ku/ablation/cmp.txt`.

The reads: binary `/home/user/runs/ku/ablation/bin/kr-31712a5bd` (lane/ku at `31712a5bd`, release, no RUSTFLAGS,
sha256 `da23520c…615e0cd3`), one slot each, on the `Intel(R) Xeon(R) Processor @ 2.80GHz` (model 85, stepping 7), with
the machine's 1-minute load at start and end and peak resident memory:

| read | load at start, end | seconds | peak resident |
|---|---|---|---|
| replay, the file alone (`replay_alone.txt`) | 35.39, 40.50 | 784 | 504,164 kB |
| replay, four times (`replay_x4.txt`) | 40.50, 29.73 | 1,705 | 1,479,916 kB |
| held, the file alone (`held_alone.txt`) | 29.73, 32.73 | 532 | 457,760 kB |
| held, four times: the ablated cell (`held_x4.txt`) | 32.73, 28.72 | 1,469 | 1,555,784 kB |

Three reads ran past ten minutes in their slot at that load. The planted faults ran beside the reads and mutate the
example files in place; the reads' headers mark "uncommitted changes" from the second read on for that reason, and every
read ran the binary copied at `31712a5bd` before the plants began.

The code: `kr held --c C --budget B [--alone-win F --alone-sha256 H] [--full-win F --full-sha256 H]`
(`examples/kr.rs`, with `examples/held/held.rs`): the second file is TinyStories-valid's plain counts at lengths 0 to
3, counted by the reader itself (its digest asserted); the first file is KQ's build (`nprune::build_with_order`) in KR's
order by cost, unchanged, given the budget `B − held + own` (`own` the counted text's own second file), so KQ's exact
scan stops at the shortest prefix whose first file is within `B − held`; the held table and its discounts then replace
the second file. Refused: a held file of other lengths, a held file over the budget, a per-window file without its
digest, of another digest or of other starts. Every earlier subcommand is unchanged and prints as before (the replays
above). `src/` is unchanged. `tests/ku.rs`: 11 of 11 green (6 the sizes; 7 a made text worked by hand; 8 the held path
on the file alone is KR's cut bit for bit; 9 the refusals; 10 the windows found whole; 11 `kr held` itself).
`plants_ku.sh` holds 23 planted faults (the 9 before and 14 for the ablation): its first run caught the 7 it reached
and stopped at the eighth, whose mutation matched twice after the ablation's code (`/home/user/runs/ku/ablation/plants.txt`);
`20149329e` makes it match once, and the whole run of the 23 is the queue job `ag-ku-abl-plants-r`
(`/home/user/runs/ku/ablation/plants2.txt`): at 17:50 UTC the unmutated tree green and 5 of 5 caught, none of the 14
for the ablation reached. The independent check added a 24th, `held-on-counted-text` (`kr held`'s second file counted
on the counted text in place of TinyStories-valid, which makes the ablated cell the counted text's own cell again;
test eleven's `dm != 0` is the test that names it), now in `plants_ku.sh` at `2c2750293` with `PLANTS="<name> ..."`
to plant only the faults named; it is run alone in a clean clone of lane/ku by the queue job `ag-ku-mend-plant`
(`/home/user/runs/ku/ablation/plant_mend.txt`), since the lane's own tree is mutated in place by the run of the 23.

## Owed

- The count of `plants_ku.sh`'s 23 planted faults (14 for `kr held`): queue job `ag-ku-abl-plants-r`,
  `/home/user/runs/ku/ablation/plants2.txt`. The 24th, `held-on-counted-text`, alone: queue job `ag-ku-mend-plant`,
  `/home/user/runs/ku/ablation/plant_mend.txt`.
- The next ablation, the first file's cut order (the ablation bar's MISSED branch): the four-times counts cut in the
  order the file alone's costs give, within 4,400,248 bytes; a run of its own with its bar written first.
- The bar's difference with the 20 copied windows left out is printed above with no bar; a reading of the table on a
  scoring text with no copy in the counted text is a run of its own, with its bar written first.
