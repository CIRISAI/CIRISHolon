# R36: the counted tables on the scale (KN) and the bits by place (KP)

**The finding.** A table of counts with back-off at 5 bytes of context, counted on the first 3,072,000 bytes of
TinyStories-valid (the predictions a 1,500-step run trains on), reads **1.5121** bits a character on ORIGIN-1's 400
scoring windows, against arm (a) at seed 9's **1.6379**: 0.1258 under it, 17.06 standard errors of the paired
difference a window. It holds 381,747 entries in 3,056,704 bytes and pays 6 multiply-adds and 6 divisions a byte
for one byte's probability (about 1,536 of each for the 256-way distribution) and about 100 dependent memory reads in
6 binary searches; it runs at 1,840,666 bytes a second natively on one core of the Xeon at 2.10 GHz this machine
had before the restart of 02:11 UTC on 2026-12-25. Arm (a) holds 4,400,248 bytes and
pays 3,588,096 multiply-adds a byte, at least 2,300 times the table's. Against arm (a) at 1,500 steps, seed 9, on
ORIGIN-1's 400 windows of 128 predictions, the counted tables stand on the frontier; an arm trained longer is not
read here. Counted on the whole training file and cut by whole contexts to arm (a)'s 4,400,248 bytes, a table of 7 bytes of context reads
**1.3723**, 0.2656 under arm (a) (38.43 standard errors); cut to arm (b)'s 12,804,360 bytes, a table of 8 bytes of
context reads **1.3096**, 0.3283 under arm (a) (39.65 standard errors). KN's bar is met. KP's bar is missed: arm (a)'s
gain from far places over the 5-byte table is 0.0451 +- 0.0187, 2.41 standard errors.

```text
KN bar: table c=5 on the first 3,072,000 bytes: 1.5121; arm (a) s9: 1.6379; paired difference 0.1258 +- 0.0074; ratio 17.06; bar (ratio over 3): MET
KP bar: G(a) - G(table 5) = 0.0451 +- 0.0187; ratio 2.41; bar (ratio over 3): MISSED
```

The method is interpolated Witten-Bell smoothing (Witten and Bell 1991; the name is Chen and Goodman's, 1996): PPM's
method-C escape count `u(s)` (Moffat 1990), blended over every length of context without exclusion, after Cleary and
Witten's (1984) blending. For a context `s` of `c` bytes, `p_c(x | s) = (n(s, x) + u(s) p_{c-1}(x | s')) / (n(s) +
u(s))`, `p_{-1} = 1/256`, a context never counted passing `p_{c-1}` on unchanged (`src/ntable.rs`).

## The regime

- Training text: TinyStories-valid, 19,447,282 bytes, sha256 `94e43181...cb38b4`. Three countings: its first
  3,072,000 bytes, contiguous; the 24,000 windows of 129 bytes arm (a)'s sampler draws at seed 9 in 1,500 steps
  (`train::draw_full` on the stream `(9, "windows")`), each window's 128 predictions with contexts inside it; the whole
  file, contiguous.
- Scoring: ORIGIN-1's 400 windows of 129 bytes (`train::score_starts`) of bytes 80,000,000 to 81,999,999 of
  TinyStories-train (sha256 `325732e6...1d7144`); `/home/user/runs/kn/windows.u8`, 51,600 bytes, sha256
  `de937a05c65d9b3fa2684761dd4f28e91e890d84a9d03c04d9c2590bfae89d29`. 128 predictions a window; at a window's place
  `t` the table sees the `t + 1` bytes of the window before the target and nothing before the window's first byte,
  what the arm sees. Bits: the mean over the 400 windows of the window's mean.
- Arm (a), seed 9, 1,500 steps: `/home/user/runs/explore/arm_a.s9.1500.bin`, sha256
  `fd75b4a8e01f5db175ab2ce9b5f5217f5b7c195bd0b97bd0901b5d5b29f6ec30`. Recomputed window by window by the crate's
  log-probability path (`logp::rows`, `logp::window_nats`): 1.637913350, and by the trainer's forward pass in
  `train::score`'s order: 1.637913350; it prints 1.6379, the trainer's number.
- The paired difference a window: arm (a)'s bits less the table's; its standard error the sample standard deviation
  of the 400 differences (denominator 399) over 20.
- Bytes held: the table's packed file in the layout below.

## KN: the rows

| counted on | context | entries | bytes held | bits | arm (a) less the table | se | ratio |
|---|---:|---:|---:|---:|---:|---:|---:|
| first 3,072,000 bytes | 0 | 93 | 1,608 | 4.4619 | -2.8240 | 0.0171 | -165.26 |
| first 3,072,000 bytes | 1 | 1,393 | 9,280 | 3.3107 | -1.6728 | 0.0122 | -137.14 |
| first 3,072,000 bytes | 2 | 10,021 | 50,816 | 2.4482 | -0.8103 | 0.0080 | -101.06 |
| first 3,072,000 bytes | 3 | 44,162 | 239,576 | 1.8838 | -0.2459 | 0.0054 | -45.61 |
| first 3,072,000 bytes | 4 | 148,651 | 894,520 | 1.6231 | 0.0148 | 0.0062 | 2.40 |
| first 3,072,000 bytes | 5 | 381,747 | 3,056,704 | 1.5121 | 0.1258 | 0.0074 | 17.06 |
| first 3,072,000 bytes | 6 | 783,436 | 7,525,176 | 1.4735 | 0.1644 | 0.0088 | 18.75 |
| first 3,072,000 bytes | 7 | 1,389,033 | 14,965,672 | 1.4842 | 0.1537 | 0.0103 | 14.95 |
| first 3,072,000 bytes | 8 | 2,228,448 | 25,962,328 | 1.5253 | 0.1126 | 0.0117 | 9.62 |
| 24,000 windows of seed 9 | 0 | 83 | 1,560 | 4.4614 | -2.8235 | 0.0171 | -165.33 |
| 24,000 windows of seed 9 | 1 | 1,324 | 8,832 | 3.3094 | -1.6714 | 0.0122 | -136.73 |
| 24,000 windows of seed 9 | 2 | 9,935 | 49,600 | 2.4463 | -0.8083 | 0.0081 | -99.33 |
| 24,000 windows of seed 9 | 3 | 43,899 | 237,544 | 1.8805 | -0.2426 | 0.0052 | -47.08 |
| 24,000 windows of seed 9 | 4 | 146,329 | 883,928 | 1.6195 | 0.0185 | 0.0059 | 3.12 |
| 24,000 windows of seed 9 | 5 | 372,375 | 2,992,472 | 1.5124 | 0.1255 | 0.0069 | 18.26 |
| 24,000 windows of seed 9 | 6 | 757,492 | 7,302,008 | 1.4794 | 0.1585 | 0.0083 | 19.05 |
| 24,000 windows of seed 9 | 7 | 1,331,758 | 14,395,360 | 1.4954 | 0.1425 | 0.0099 | 14.35 |
| 24,000 windows of seed 9 | 8 | 2,119,243 | 24,760,760 | 1.5431 | 0.0948 | 0.0113 | 8.38 |
| whole file | 0 | 104 | 1,656 | 4.4613 | -2.8234 | 0.0171 | -165.39 |
| whole file | 1 | 1,815 | 11,512 | 3.3090 | -1.6710 | 0.0122 | -136.94 |
| whole file | 2 | 13,957 | 92,808 | 2.4428 | -0.8049 | 0.0081 | -98.93 |
| whole file | 3 | 67,115 | 504,352 | 1.8689 | -0.2310 | 0.0052 | -44.32 |
| whole file | 4 | 250,360 | 2,058,528 | 1.5855 | 0.0524 | 0.0060 | 8.79 |
| whole file | 5 | 743,317 | 6,469,376 | 1.4402 | 0.1977 | 0.0065 | 30.22 |
| whole file | 6 | 1,746,684 | 16,380,912 | 1.3591 | 0.2788 | 0.0074 | 37.54 |
| whole file | 7 | 3,452,887 | 35,546,704 | 1.3237 | 0.3142 | 0.0082 | 38.24 |
| whole file | 8 | 6,076,152 | 67,303,392 | 1.3194 | 0.3186 | 0.0091 | 34.90 |

Entries are the (context, byte) pairs with a nonzero count at lengths 0 to `c`. The rows on the first 3,072,000
bytes at 2 to 5 bytes of context give the critic's look's entries exactly (10,021, 44,162, 148,651, 381,747) and its
bits to four places on ORIGIN-1's own windows. Counted on the windows arm (a) draws, the bytes arm (a) itself is
trained on, the 5-byte table reads 1.5124, 18.26 standard errors under the arm.

What a byte costs the table at `c` bytes of context, from `Packed::prob` and `Packed::dist` (`src/ntable.rs`): for
each length 0 to `c` whose context is found, one multiply, two adds and one divide for one byte's probability, so at
most `c + 1` multiply-adds and `c + 1` divisions; 256 multiplies and 256 divides for the whole 256-way distribution,
about 1,536 of each at `c = 5`. Each length is a binary search of its keys and then of the context's bytes. At `c = 5`
on the first 3,072,000 bytes the lengths hold 1, 93, 1,300, 8,628, 34,141 and 104,489 contexts (`pack.txt`), so the
key searches take about 0 + 7 + 11 + 14 + 16 + 17 = 65 dependent reads, and start, total, the bytes search and the
count add about 4 to 7 a length: about 100 dependent memory reads a byte, in a 3,056,704-byte file, larger than a
phone's L2 cache.

## The pursuit: the tables cut to an arm's download

KN's bar met, the pursuit ran: tables at 5 to 8 bytes of context counted on the whole file, cut to 4,400,248 bytes
(arm (a)'s weights file, the 4.4 MB row of the scale) and 12,804,360 bytes (arm (b)'s, the 12.8 MB row), in the packed
layout, each scored from its packed file.

Two cuts, each stated exactly:

- **By entries** (`ntable::cut`, the cut the task named): every (context, byte) entry is ordered by its count,
  smallest first, then by its context's length, longest first, then by its place (length, key, byte); the shortest
  prefix of that order whose removal brings the packed file to the budget or under is removed. `n(s)` and `u(s)` are
  formed again from the entries kept and a context left with none is removed, so every distribution sums to 1.
- **By whole contexts** (`ntable::cut_contexts`): every context of length 1 to `c` is ordered by its `n(s)`, smallest
  first, then by length, longest first, then by place; the shortest prefix whose removal brings the file to the budget
  is removed, each context with all its entries. A context kept keeps every count, its `n(s)` and `u(s)` those of the
  uncut table; a context removed passes the shorter context's `p` on as one never counted. Length 0 is never removed.

| context | counted on | cut | entries | bytes held | bits | arm (a) less the table | se | ratio |
|---:|---|---|---:|---:|---:|---:|---:|---:|
| 5 | whole file | uncut | 743,317 | 6,469,376 | 1.4402 | 0.1977 | 0.0065 | 30.22 |
| 5 | whole file | by entries to 4.4 MB, 247,872 entries removed | 495,445 | 4,400,248 | 1.4610 | 0.1769 | 0.0067 | 26.41 |
| 5 | whole file | by contexts to 4.4 MB, 107,500 contexts removed | 614,364 | 4,400,240 | 1.4409 | 0.1970 | 0.0065 | 30.42 |
| 6 | whole file | uncut | 1,746,684 | 16,380,912 | 1.3591 | 0.2788 | 0.0074 | 37.54 |
| 6 | whole file | by entries to 4.4 MB, 1,321,598 entries removed | 425,086 | 4,400,248 | 1.6680 | -0.0301 | 0.0140 | -2.15 |
| 6 | whole file | by entries to 12.8 MB, 382,340 entries removed | 1,364,344 | 12,804,352 | 1.3762 | 0.2617 | 0.0077 | 34.00 |
| 6 | whole file | by contexts to 4.4 MB, 614,141 contexts removed | 733,866 | 4,400,208 | 1.3767 | 0.2612 | 0.0068 | 38.31 |
| 6 | whole file | by contexts to 12.8 MB, 206,469 contexts removed | 1,540,215 | 12,804,360 | 1.3587 | 0.2793 | 0.0074 | 37.66 |
| 7 | whole file | uncut | 3,452,887 | 35,546,704 | 1.3237 | 0.3142 | 0.0082 | 38.24 |
| 7 | whole file | by entries to 4.4 MB, 3,064,691 entries removed | 388,196 | 4,400,232 | 2.1454 | -0.5075 | 0.0243 | -20.89 |
| 7 | whole file | by entries to 12.8 MB, 2,235,003 entries removed | 1,217,884 | 12,804,360 | 1.5071 | 0.1308 | 0.0124 | 10.54 |
| 7 | whole file | by contexts to 4.4 MB, 1,623,393 contexts removed | 781,538 | 4,400,224 | 1.3723 | 0.2656 | 0.0069 | 38.43 |
| 7 | whole file | by contexts to 12.8 MB, 1,265,229 contexts removed | 1,850,611 | 12,804,360 | 1.3207 | 0.3172 | 0.0079 | 39.95 |
| 8 | whole file | uncut | 6,076,152 | 67,303,392 | 1.3194 | 0.3186 | 0.0091 | 34.90 |
| 8 | whole file | by entries to 4.4 MB, 5,710,451 entries removed | 365,701 | 4,400,240 | 2.7054 | -1.0675 | 0.0310 | -34.43 |
| 8 | whole file | by entries to 12.8 MB, 4,952,062 entries removed | 1,124,090 | 12,804,352 | 1.8299 | -0.1920 | 0.0198 | -9.72 |
| 8 | whole file | by contexts to 4.4 MB, 3,333,218 contexts removed | 809,137 | 4,400,240 | 1.3824 | 0.2555 | 0.0069 | 37.10 |
| 8 | whole file | by contexts to 12.8 MB, 3,002,397 contexts removed | 2,018,451 | 12,804,352 | 1.3096 | 0.3283 | 0.0083 | 39.65 |

(At 5 bytes of context the uncut table, 6,469,376 bytes, is under 12.8 MB, and both cuts to 12.8 MB remove nothing.)

At 4.4 MB the best table is 7 bytes of context cut by whole contexts, **1.3723**; at 12.8 MB, 8 bytes cut by whole
contexts, **1.3096**, under the uncut 8-byte table's 1.3194 at 67,303,392 bytes. The pick of context and cut (4
contexts by 2 cuts at each budget) was made on these 400 windows, the windows the result is read on; the second draw
below reads it on 400 others. The cut by entries loses to the cut by contexts at every cell where it removes
anything. The two cuts are an ablation of the unit removed, on the same tables, budgets and windows. Why the cut by
entries loses is owed to a run that cuts by entries while keeping each context's uncut `u(s)`. These tables count the
whole 19,447,282-byte file, more training bytes than the 3,072,000 predictions arm (a) trains on: on the scale they stand at an arm's download, not at its training budget.

### The pick read on a second draw

Written before the read. `kn second` draws 400 other windows of 129 bytes from the same scoring text, none meeting
ORIGIN-1's 400 or each other (`ntable::second_draw`, stream `(9, "kn second draw")`, starts in ORIGIN-1's range), and
reads on them arm (a) at seed 9, KN's bar cell, and all 18 rows of the pursuit. The check: the pick is confirmed when,
on the second draw, each picked cell (7 bytes cut by contexts at 4.4 MB; 8 bytes cut by contexts at 12.8 MB) is under
arm (a) by more than three times the standard error of the paired difference a window, and is the lowest cut row at
its budget. When the first holds and another cell is lowest, the lowest is named and the pick stands as the pick of
ORIGIN-1's windows. When the first fails, the pick is withdrawn from the pursuit. The bar of KN is not this check: it
is read on ORIGIN-1's 400 windows, as the brief writes it.

The read (`/home/user/runs/kn/second.txt`, `second_starts.txt` sha256
`55cd5d90c8a5b7256bd76c3413014c38624e48e1ab23447ca64815690bf22c30`): **the pick is confirmed.** On the second draw arm
(a) at seed 9 reads 1.5916 (1.591587447). The 7-byte table cut by contexts to 4.4 MB reads **1.3334**, 0.2582 +-
0.0083 under arm (a), ratio 30.95, the lowest cut row at 4.4 MB; the 8-byte table cut by contexts to 12.8 MB reads
**1.2747**, 0.3169 +- 0.0101 under arm (a), ratio 31.34, the lowest cut row at 12.8 MB. KN's bar cell on the second
draw, printed with no bar: the 5-byte table on the first 3,072,000 bytes 1.4822, 0.1093 +- 0.0082 under arm (a), ratio
13.31.

| context | cut | bits, ORIGIN-1's 400 | bits, second 400 | arm (a) less the table, second 400 | se | ratio |
|---:|---|---:|---:|---:|---:|---:|
| 5 | by entries to 4.4 MB | 1.4610 | 1.4247 | 0.1669 | 0.0079 | 21.08 |
| 5 | by contexts to 4.4 MB | 1.4409 | 1.4041 | 0.1875 | 0.0072 | 26.00 |
| 6 | by entries to 4.4 MB | 1.6680 | 1.6004 | -0.0088 | 0.0151 | -0.58 |
| 6 | by contexts to 4.4 MB | 1.3767 | 1.3397 | 0.2519 | 0.0079 | 31.97 |
| 7 | by entries to 4.4 MB | 2.1454 | 2.0723 | -0.4807 | 0.0260 | -18.50 |
| 7 | by contexts to 4.4 MB | 1.3723 | 1.3334 | 0.2582 | 0.0083 | 30.95 |
| 8 | by entries to 4.4 MB | 2.7054 | 2.6401 | -1.0485 | 0.0339 | -30.92 |
| 8 | by contexts to 4.4 MB | 1.3824 | 1.3463 | 0.2453 | 0.0086 | 28.36 |
| 6 | by entries to 12.8 MB | 1.3762 | 1.3356 | 0.2560 | 0.0088 | 29.22 |
| 6 | by contexts to 12.8 MB | 1.3587 | 1.3225 | 0.2691 | 0.0086 | 31.45 |
| 7 | by entries to 12.8 MB | 1.5071 | 1.4430 | 0.1486 | 0.0131 | 11.34 |
| 7 | by contexts to 12.8 MB | 1.3207 | 1.2848 | 0.3068 | 0.0093 | 32.92 |
| 8 | by entries to 12.8 MB | 1.8299 | 1.7458 | -0.1543 | 0.0208 | -7.42 |
| 8 | by contexts to 12.8 MB | 1.3096 | 1.2747 | 0.3169 | 0.0101 | 31.34 |

The uncut rows on the second draw: 1.4040 (5 bytes, 6,469,376 bytes held, also the 12.8 MB row at 5 bytes, where
neither cut removes anything), 1.3232 (6), 1.2883 (7), 1.2829 (8). Every table and arm (a) read lower on the second
draw than on ORIGIN-1's; the check uses the differences, window by window.

## KP: the bits by place

Arms (a) and (b) at seed 9 (arm (b) `/home/user/runs/explore/arm_b.s9.1500.bin`, sha256
`6f7d8715e16ba57eaf3665bb55501f533d8e76e4278be7cad12b343588e4f3bd`, 1.6734 by both paths) and the tables at 3 and 5
bytes counted on the first 3,072,000 bytes. Place 1 is a window's first prediction. The 128 means per place are in
`/home/user/runs/kn/place.tsv` (sha256 `60d04084b6c9ded112ce5c3dcee0544e73727b7012452ccb0f3b82b1b911f8e0`).

| predictor | m(1..8) | m(9..32) | m(33..64) | m(65..128) | G = m(9..32) - m(65..128) |
|---|---:|---:|---:|---:|---:|
| arm (a) | 2.1069 | 1.6332 | 1.6104 | 1.5948 | 0.0384 |
| arm (b) | 2.1344 | 1.6720 | 1.6413 | 1.6324 | 0.0396 |
| table, 3 bytes | 2.1111 | 1.8683 | 1.8788 | 1.8638 | 0.0045 |
| table, 5 bytes | 1.8962 | 1.4753 | 1.5040 | 1.4820 | -0.0066 |

```text
KP bar: G(a) - G(table 5) = 0.0451 +- 0.0187; ratio 2.41; bar (ratio over 3): MISSED
KP beside, no bar: arm (a) less table 5 in places 65 to 128 = 0.1128 +- 0.0098; ratio 11.48
KP beside, no bar: G(b) - G(table 5) = 0.0462 +- 0.0200; ratio 2.31
KP beside, no bar: arm (b) less table 5 in places 65 to 128 = 0.1504 +- 0.0107; ratio 14.12
```

The brief's branch for a missed KP bar fires: at 1,500 steps arm (a) holds nothing a table of five bytes lacks that
these 400 windows resolve at three standard errors; its 3,588,096 multiply-adds a byte buy what six lookups buy, and
TA's 6,000-step pair is read by the same bands. In places 65 to 128, where the arm has the most context, it reads
0.1128 bits over the 5-byte table.

## The packed layout (KNT1)

One file, little-endian, every array starting on a multiple of 8 bytes, read in place by typed arrays:

- bytes 0 to 3 `KNT1`; 4 to 7 u32 `C`, the longest context; 8 to 11 u32 `H`, the comment's length; 12 to 15 u32 `D`,
  the directory's offset; then the comment, ASCII, which states this layout.
- at `D`, for each length `l` = 0 to `C`, ten u32: `nctx`, `npairs`, `kw` (a key's width: 4 bytes for `l` up to 4, 8
  above), `tw` (the width of `n(s)`), `cw` (the width of a count), and the offsets of five arrays. `tw` and `cw` are
  1, 2 or 4 bytes, the least that holds the length's largest value.
- **keys**: `nctx` keys of `kw` bytes, a context's bytes as a big-endian number (oldest byte most significant), stored
  as a little-endian u32 or u64, increasing.
- **start**: `nctx + 1` u32; context `i`'s pairs are `start[i]` to `start[i + 1]`, so `u(s) = start[i + 1] - start[i]`.
- **total**: `nctx` values of `n(s)`, `tw` bytes each.
- **bytes**: `npairs` u8, increasing within a context.
- **counts**: `npairs` values of `n(s, x)`, `cw` bytes each.

A lookup of `x` after the bytes seen: `p = 1/256`; for `l` = 0 to the lesser of `C` and the bytes seen, form the key
of the last `l` bytes, binary-search it in length `l`'s keys; if found, binary-search `x` in its bytes and set `p =
(n(s, x) + u(s) p) / (n(s) + u(s))`. A context costs `kw + 4 + tw` bytes and an entry `1 + cw`. The 5-byte table on
the first 3,072,000 bytes: 3,056,704 bytes (sha256 `1710218bd8620cb6aa22c07d9b9f12eb885cd4b8f658bf101d3b5a72316e88d3`);
the 3-byte table: 239,576 bytes (sha256 `9cee04ef843298d6bf6e891cf58faabdbb9eb74c4a450d53a49f8d47f5feb469`). Read
back from the file alone they score 1.512135718 and 1.883846777, equal to the in-memory tables in all 400 window
means bit for bit.

## Speed, native

On this machine before the restart of 02:11 UTC on 2026-12-25 (`Intel(R) Xeon(R) Processor @ 2.10GHz`, 4 cores, load 4.28 at the start with three training runs beside it), one core,
release build with `-C target-cpu=native`, from the packed file, the 2,000,000-byte scoring text read as one stream
(each byte's context the up to `c` bytes before it), 200,000 bytes thrown away, then five readings of 1,800,000 bytes:

| table | one byte's probability, bytes a second | the whole 256-way distribution, bytes a second |
|---|---|---|
| 3 bytes, 239,576 bytes held | median 5,620,214; range 5,344,368 to 5,795,983 | median 952,110; range 789,604 to 1,002,494 |
| 5 bytes, 3,056,704 bytes held | median 1,840,666; range 1,691,232 to 1,923,184 | median 599,687; range 593,543 to 685,857 |

On that stream, with contexts crossing the windows' edges, the 3-byte table reads 1.8484 and the 5-byte table 1.4657
bits a byte. These are native numbers on the processor named; the WebAssembly number is read by KS's procedure. No
reading on the processor this machine has had since the restart (`Intel(R) Xeon(R) Processor @ 2.80GHz`, model 85,
stepping 7) is made by this lane.

## Tests and plants

`tests/ntable.rs`, 11 of 11 green (also on the 2.80 GHz processor after the restart, `RUSTFLAGS="-C target-cpu=native"`, at commit `3a4a450c8`): (a) `p_c` against the definition in exact integers on a made text, 133,632
probabilities within 1e-12 (the bound derived in the file's head), the exact values summing to 1 and the f64 values
to 1 within 1e-12; (b) changing every byte outside a window leaves its bits unchanged bit for bit; (c) the table is
the same whatever scoring text is given, and the counts at length `l` on `N` contiguous bytes sum to `N - l` (and to
`129 - max(l, 1)` a window); (d) arm (a) at seed 9 recomputed prints 1.6379 by both paths; (e) pack and read back give
the same bits and distributions bit for bit, every width exercised; (f) the paired standard error formed again in the
test's own loop; (g) the cut by entries: under budget, order kept, `n(s)` formed again, sums to 1; (h) the cut by
contexts: under budget, order kept, kept contexts unchanged, sums to 1; (i) the windows counted as arm (a)'s own are
the trainer's draws, lengths 0 and 1 count for count against K0's `count_windows`; (j) the bars as the example prints
them (`ntable::kn_bar`, `kp_bar`, `verdict`, `is_kn_bar_cell`, `gain`): on made differences a ratio of 2.99 misses and
3.01 is met, the difference is the arm's bits less the table's (the reverse misses), KN's cell is 5 bytes on the first
`FIRST` bytes and `FIRST` is `RECIPE.steps x RECIPE.batch x T`, and `G` is formed again from the places in the test's
own loop; (k) the second draw: 400 windows in range, none meeting ORIGIN-1's or each other, the same on a second call.
`plants_kn.sh` holds 22 planted faults, one or more for each test: 22 of 22 caught (queue job `ag-kn-plants2-r` at commit `3a4a450c8`, on the 2.80 GHz processor after the restart; log copied to `/home/user/runs/kn/plants.txt`). Plant j-threshold moves the bar from a ratio over 3 to a ratio over 0.3 and j-order takes the difference the table less the arm; test (j) catches both.

## Commands

From `engine/` at the commit below, `K=/home/user/targets/kn/release/examples/kn`:

```text
env SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kn CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="-C target-cpu=native" cargo build --release -p holon-reason-train --example kn
$K windows
env SLOTS=2 /home/user/sched/bin/slot $K score
env SLOTS=2 /home/user/sched/bin/slot $K place
env SLOTS=2 /home/user/sched/bin/slot $K pack --c 3 ; env SLOTS=2 /home/user/sched/bin/slot $K pack --c 5
env SLOTS=2 /home/user/sched/bin/slot $K speed --c 3 ; env SLOTS=2 /home/user/sched/bin/slot $K speed --c 5
env SLOTS=2 /home/user/sched/bin/slot bash -c "ulimit -v 3000000; $K pursuit"
env SLOTS=2 /home/user/sched/bin/slot bash -c "ulimit -v 3000000; $K second"
env SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kn CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 RUSTFLAGS="-C target-cpu=native" cargo test --release -p holon-reason-train --test ntable -- --test-threads=1
CARGO_TARGET_DIR=/home/user/targets/kn engine/crates/holon-reason-train/plants_kn.sh
```

The printed lines are in `/home/user/runs/kn/` (`windows.txt`, `score.txt`, `place.txt`, `pack.txt`, `speed.txt`,
`pursuit.txt`, `second.txt`), each with its command and commit at the top. `windows`, `pack` and `speed` ran at
commit `90236eef24f0cc3ba40fd35e3b568fc465332915`; `pursuit` at `52676540a86e4344829ab15b52dac3ddcbbb3419`, which adds
the cut by contexts and changes nothing the earlier reads use. `score`, `place` and `second` ran at
`c6fcb2f2ec0c47f5b2466ddfa52bfc61096b752c`, which moves the bars' arithmetic into `src/ntable.rs`: `score` and `place`
print every line they printed at `90236eef2`, byte for byte but the timing lines. On the 2.80 GHz processor after the restart, rebuilt with `-C target-cpu=native` at `3a4a450c8`, `kn score` prints every line of `score.txt` byte for byte but the three timing lines (the KN bar line included).

## Not claimed

- One training budget for the bar: 3,072,000 bytes, the predictions of a 1,500-step run; the arms at 1,500 steps,
  seed 9.
- Bits on 128-byte windows, the context cut at each window's first byte, on 400 windows of one scoring text.
- A table carries no context past its bytes: at 5 bytes it reads nothing six or more bytes back.
- The pursuit's tables count the whole training file, 19,447,282 bytes, and stand on the scale at an arm's download.
- The speeds are native, on the 2.10 GHz processor; the WebAssembly and phone numbers are KS's.
