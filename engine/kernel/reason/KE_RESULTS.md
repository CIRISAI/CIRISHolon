# KE: the same counts read three more ways (R38)

REASON.md part 6.3, row "KE the escape: how the counts are read" (commit 3c53564ce), bar written before any read.

## The finding

**KE's bar is met, by two readings of the three.** At 5 bytes of context, counted on the first 3,072,000 bytes of
TinyStories-valid and scored on ORIGIN-1's 400 windows (128 predictions a window, the context cut at the window's
first byte), KN's reading gives 1.5121 bits a character and:

| reading | bits | KN's less the reading, window by window | standard error | ratio | bar (ratio over 3) |
|---|---|---|---|---|---|
| (C) exclusion (Cleary and Witten 1984), method C (Moffat 1990), PPMC | 1.5076 | 0.0045 | 0.0039 | 1.15 | MISSED |
| (D) exclusion, method D (Howard 1993), PPMD | 1.4977 | 0.0144 | 0.0033 | 4.34 | MET |
| (K) interpolated modified Kneser-Ney (Chen and Goodman 1999) | **1.4651** | **0.0470** | 0.0042 | **11.27** | MET |

```
KE bar: reading C at c=5 on the first 3,072,000 bytes: 1.5076 bits; KN's reading 1.5121; KN's less the reading 0.0045 +- 0.0039; ratio 1.15; bar (ratio over 3): MISSED
KE bar: reading D at c=5 on the first 3,072,000 bytes: 1.4977 bits; KN's reading 1.5121; KN's less the reading 0.0144 +- 0.0033; ratio 4.34; bar (ratio over 3): MET
KE bar: reading K at c=5 on the first 3,072,000 bytes: 1.4651 bits; KN's reading 1.5121; KN's less the reading 0.0470 +- 0.0042; ratio 11.27; bar (ratio over 3): MET
KE bar: MET by D, K
```

These lines are the mend's own read (`paired.txt` at 94726a7dd); every per-window file of the bar's cell is byte for
byte the one read before the mend. The blind second author's program and the attacker's reference read the same four
means at this cell to twelve digits.

(K) reads the same counts 0.0470 bits a character lower than KN's reading. As built it holds the table (3,056,704
bytes) and the continuation counts beside it (740,304 bytes). At a place with at least 5 bytes of history (K) reads
the table's own counts at length 5 alone and the continuation counts at lengths 0 to 4; the table's own lengths 0 to 4
are read only at a window's first 5 places, where the row's place rule asks for them. Held for a stream, the table's
length 5 with the continuation counts below it packs to **2,902,488 bytes, 154,216 under KN's table** (`layout.txt`).
Against arm (a) at seed 9 (1.6379, 3,588,096 multiply-adds a byte), the table read by (K) is under it by 0.1728 in
the mean at no multiply-adds. On the whole file (K) reads 1.4214, 1.3218, 1.2582 and 1.2167 at 5, 6, 7 and 8 bytes,
against KN's 1.4402, 1.3591, 1.3237 and 1.3194: the gap grows with the context, to 0.1026 at 8 bytes (ratio 16.91).

**The pursuit, read at once.** On tables cut to the bytes of the arms' downloads (4,400,248 and 12,804,360), (K)
keeps its lead on the cut by entries and loses it on the cut by whole contexts, the better cut: at 7 bytes cut by
contexts to 4.4 MB KN's reading gives 1.3723 and (K) 1.5509. The cause is one thing, by ablation: (K)'s continuation
counts are formed from the cut table's levels, and a cut that removes the rare long contexts removes the evidence the
shorter lengths' continuation counts are made of. With the uncut table's continuation counts on the same cut table,
(K) is under KN's reading at every cut by contexts (1.3408 against 1.3723 at 7 bytes to 4.4 MB, ratio 5.96; 1.2392
against 1.3096 at 8 bytes to 12.8 MB, ratio 12.69), with those counts held beside the budget (13.6 MB and 31.1 MB).
In the as-built layout, the table cut by contexts and its continuation counts together inside 4.4 MB or 12.8 MB, the
frontier stays KN's reading (1.3723 at 7 bytes, 1.3096 at 8 bytes). That layout holds raw lengths (K) reads only at a
window's first places; the stream layout above holds none of them. Owed, a run, its bar written in the brief before
it: (K) in the stream layout (the table's longest length plus the continuation counts), cut inside 4.4 MB and 12.8 MB
with the continuation counts carried through the cut by a rule of their own (revised Kneser pruning, Siivola,
Hirsimaki and Virpioja 2007; it folds into KQ).

## Reproduced first

Through (W), this module's own path over ntable's levels, KN's nine values on the first 3,072,000 bytes, every one of
the 51,200 predictions equal to ntable's bit for bit at each length (`reproduce.txt`):

```
KN reproduced: yes: 4.4619, 3.3107, 2.4482, 1.8838, 1.6231, 1.5121, 1.4735, 1.4842, 1.5253
```

KN's pursuit values on the cut tables were reproduced the same way by (W) on the copied cut (`pursuit.txt`, column
kn_bits, against `/home/user/runs/kn/pursuit.txt`: 1.4610, 1.4409, 1.6680, 1.3762, 1.3767, 1.3587, 2.1454, 1.5071,
1.3723, 1.3207, 2.7054, 1.8299, 1.3824, 1.3096, each to the printed digit).

## The table

Bits a character on ORIGIN-1's 400 windows; KN's reading (W) less each reading, window by window, its standard error
(the sample sd, n - 1, divided by sqrt(400) = 20) and the ratio. Bytes held: KN's KNT1 packed table. Added: (K)'s
continuation counts in the same layout. Counted on TinyStories-valid (sha256 94e43181...cb38b4); nothing is counted on
the scoring text. Every number is the mend's read (`score.txt`, `paired.txt` at 94726a7dd).

| counted on | c | W | C | D | K | W less C (ratio) | W less D (ratio) | W less K (ratio) | entries | bytes held | K adds |
|---|---|---|---|---|---|---|---|---|---|---|---|
| first 3,072,000 | 3 | 1.8838 | 1.8866 | 1.8831 | 1.8780 | -0.0028 (-2.01) | 0.0008 (0.64) | 0.0058 (3.33) | 44,162 | 239,576 | 35,232 |
| first 3,072,000 | 4 | 1.6231 | 1.6270 | 1.6197 | 1.6033 | -0.0039 (-1.66) | 0.0034 (1.75) | 0.0198 (6.76) | 148,651 | 894,520 | 189,848 |
| first 3,072,000 | **5** | **1.5121** | 1.5076 | 1.4977 | **1.4651** | 0.0045 (1.15) | 0.0144 (4.34) | 0.0470 (11.27) | 381,747 | 3,056,704 | 740,304 |
| first 3,072,000 | 6 | 1.4735 | 1.4485 | 1.4370 | 1.3859 | 0.0250 (4.63) | 0.0365 (7.80) | 0.0876 (15.86) | 783,436 | 7,525,176 | 2,669,392 |
| whole file | 5 | 1.4402 | 1.4370 | 1.4323 | 1.4214 | 0.0032 (1.32) | 0.0080 (3.87) | 0.0188 (7.05) | 743,317 | 6,469,376 | 1,173,224 |
| whole file | 6 | 1.3591 | 1.3515 | 1.3446 | 1.3218 | 0.0076 (2.07) | 0.0145 (4.52) | 0.0373 (10.21) | 1,746,684 | 16,380,912 | 4,724,624 |
| whole file | 7 | 1.3237 | 1.3042 | 1.2956 | 1.2582 | 0.0195 (4.03) | 0.0281 (6.58) | 0.0655 (13.67) | 3,452,887 | 35,546,704 | 13,632,792 |
| whole file | 8 | 1.3194 | 1.2834 | 1.2731 | 1.2167 | 0.0359 (5.89) | 0.0462 (8.56) | 0.1026 (16.91) | 6,076,152 | 67,303,392 | 31,092,384 |

Standard errors of each cell are in `score.txt` and `paired.txt`. The cells other than the bar's carry no bar. The
mend moved two of these numbers, both by the discount rule of section "The discounts of (K)": whole file at 6 bytes,
(K) 1.3217 before, 1.3218 now; whole file at 8 bytes, KN less (K) 0.1027 before, 0.1026 now.

(K)'s bytes held, as built and on a stream (`layout.txt`; KNT1; the stream layout is the table's length `c` with the
continuation counts at lengths 0 to `c - 1`, one packed table of the same entries as KN's):

| counted on | c | KN's table | (K) as built | (K) on a stream | stream less KN's |
|---|---|---|---|---|---|
| first 3,072,000 | 3 | 239,576 | 274,808 | 223,992 | -15,584 |
| first 3,072,000 | 4 | 894,520 | 1,084,368 | 844,792 | -49,728 |
| first 3,072,000 | **5** | 3,056,704 | 3,797,008 | **2,902,488** | -154,216 |
| first 3,072,000 | 6 | 7,525,176 | 10,194,568 | 7,137,864 | -387,312 |
| whole file | 5 | 6,469,376 | 7,642,600 | 5,584,072 | -885,304 |
| whole file | 6 | 16,380,912 | 21,105,536 | 14,636,160 | -1,744,752 |
| whole file | 7 | 35,546,704 | 49,179,496 | 32,798,584 | -2,748,120 |
| whole file | 8 | 67,303,392 | 98,395,776 | 62,849,072 | -4,454,320 |

The stream layout reads every place with at least `c` bytes of history exactly as (K) as built does. It does not
serve a window's first `c` places, where the row's place rule reads the table's own shorter lengths: a stream has
such places only at its start.

The pursuit (`pursuit.txt`; whole file; KN's reading beside (K); bytes with added = table and continuation counts,
the as-built layout):

| c | cut | bytes held | with (K)'s added | KN | K | KN less K (ratio) |
|---|---|---|---|---|---|---|
| 5 | uncut | 6,469,376 | 7,642,600 | 1.4402 | 1.4214 | 0.0188 (7.05) |
| 5 | entries, 4.4 MB | 4,400,248 | 5,208,648 | 1.4610 | 1.4373 | 0.0237 (8.10) |
| 5 | contexts, 4.4 MB | 4,400,240 | 5,215,368 | 1.4409 | 1.4243 | 0.0166 (6.25) |
| 5 | contexts, both within 4.4 MB | 3,692,664 | 4,400,144 | 1.4426 | 1.4302 | 0.0124 (4.64) |
| 6 | entries, 4.4 MB | 4,400,248 | 5,844,824 | 1.6680 | 1.4893 | 0.1788 (18.78) |
| 6 | entries, 12.8 MB | 12,804,352 | 16,381,152 | 1.3762 | 1.3276 | 0.0486 (11.73) |
| 6 | contexts, 4.4 MB | 4,400,208 | 5,807,448 | 1.3767 | 1.4142 | -0.0375 (-10.04) |
| 6 | contexts, 12.8 MB | 12,804,360 | 16,448,400 | 1.3587 | 1.3243 | 0.0343 (9.34) |
| 6 | contexts, both within 4.4 MB | 3,316,856 | 4,399,928 | 1.4003 | 1.4934 | -0.0931 (-22.13) |
| 6 | contexts, both within 12.8 MB | 9,919,976 | 12,803,656 | 1.3594 | 1.3288 | 0.0306 (8.66) |
| 7 | entries, 4.4 MB | 4,400,232 | 6,264,024 | 2.1454 | 1.6061 | 0.5394 (29.62) |
| 7 | entries, 12.8 MB | 12,804,360 | 17,865,632 | 1.5071 | 1.3577 | 0.1494 (18.48) |
| 7 | contexts, 4.4 MB | 4,400,224 | 6,132,840 | 1.3723 | 1.5509 | -0.1786 (-32.47) |
| 7 | contexts, 12.8 MB | 12,804,360 | 17,734,568 | 1.3207 | 1.2943 | 0.0264 (5.88) |
| 7 | contexts, both within 4.4 MB | 3,169,552 | 4,400,224 | 1.4104 | 1.6988 | -0.2885 (-43.13) |
| 7 | contexts, both within 12.8 MB | 9,209,456 | 12,804,048 | 1.3267 | 1.3384 | -0.0117 (-2.64) |
| 8 | entries, 4.4 MB | 4,400,240 | 6,543,600 | 2.7054 | 1.6811 | 1.0243 (39.42) |
| 8 | entries, 12.8 MB | 12,804,352 | 18,924,760 | 1.8299 | 1.4268 | 0.4031 (25.66) |
| 8 | contexts, 4.4 MB | 4,400,240 | 6,313,120 | 1.3824 | 1.7359 | -0.3534 (-45.92) |
| 8 | contexts, 12.8 MB | 12,804,352 | 18,492,000 | 1.3096 | 1.3431 | -0.0335 (-5.93) |
| 8 | contexts, both within 4.4 MB | 3,087,528 | 4,400,240 | 1.4343 | 1.9205 | -0.4862 (-57.61) |
| 8 | contexts, both within 12.8 MB | 8,864,128 | 12,803,536 | 1.3210 | 1.4423 | -0.1213 (-20.05) |

At 5 bytes the whole-file table fits 12.8 MB uncut, and its rows at 12.8 MB are the uncut row. The rows "both within"
cut the table by contexts to the largest table budget, found by 14 halvings of `[b/8, b]`, at which the table and the
continuation counts formed from it fit `b` together (`nescape::cut_contexts_with_cont`; test 10 checks the fit, the
bracket's width and that the cut at its upper end does not fit). `pursuit.txt`'s comment line for 5 bytes at 12.8 MB
reads "table budget 12804360 fits ..., 12804360 does not": the cut at the budget itself fits there, and the line's
wording is mended in `examples/ke.rs` after this read. The mend moved the (K) column at five rows (6 bytes uncut
1.3217 to 1.3218; 6 bytes contexts 4.4 MB 1.4140 to 1.4142; 7 bytes contexts 4.4 MB 1.5504 to 1.5509; 7 bytes both
within 4.4 MB 1.6976 to 1.6988; 8 bytes both within 12.8 MB 1.4421 to 1.4423), with their differences and ratios, and
two more numbers (8 bytes uncut, KN less K 0.1027 to 0.1026; 6 bytes contexts 12.8 MB, ratio 9.33 to 9.34); KN's
column did not move.

The ablation (`ablate.txt`): (K) on each table cut by contexts, with continuation counts formed from the cut levels
and with the uncut table's (`Escape::with_cont_from`, test 10), nothing else changed.

| c | cut by contexts | KN | K, continuation of the cut | K, continuation of the uncut table | that continuation's bytes | KN less the last (ratio) |
|---|---|---|---|---|---|---|
| 5 | 4.4 MB | 1.4409 | 1.4243 | 1.4224 | 1,173,224 | 0.0185 (7.11) |
| 6 | 4.4 MB | 1.3767 | 1.4142 | 1.3523 | 4,724,624 | 0.0244 (6.41) |
| 6 | 12.8 MB | 1.3587 | 1.3243 | 1.3227 | 4,724,624 | 0.0359 (9.69) |
| 7 | 4.4 MB | 1.3723 | 1.5509 | 1.3408 | 13,632,792 | 0.0315 (5.96) |
| 7 | 12.8 MB | 1.3207 | 1.2943 | 1.2650 | 13,632,792 | 0.0557 (12.05) |
| 8 | 4.4 MB | 1.3824 | 1.7359 | 1.3412 | 31,092,384 | 0.0413 (6.30) |
| 8 | 12.8 MB | 1.3096 | 1.3431 | 1.2392 | 31,092,384 | 0.0704 (12.69) |

## What each reading adds

In bytes held:

- (W), (C), (D) read only `n(s, x)`, `n(s)`, `u(s)`: no entry and no byte is added. (C) and (D) use as working
  memory the set of bytes taken out: 256 bytes as built (`[bool; 256]`), 32 as a bit set.
- (K) as built holds the continuation counts beside the table, a second table of lengths 0 to `c - 1` built from the
  table's own levels (at length `l`, the count of the length-`l + 1` entries that share `(s', x)` after the oldest
  byte is dropped), and `6 c + 3` discounts. In the KNT1 layout: 35,232 bytes at 3 bytes of context (15 % of the
  table), 740,304 at 5 (24 %), 2,669,392 at 6 (35 %) on the first 3,072,000 bytes; on the whole file 1,173,224 at 5
  (18 %) to 31,092,384 at 8 (46 %). Its entries at `c` equal the table's entries at lengths 0 to `c - 1`, entry for
  entry: 148,651 at 5 bytes on the first 3,072,000, packed in 740,304 bytes against the raw lengths' 894,520.
- (K) on a stream replaces the table's lengths 0 to `c - 1` with the continuation counts and holds fewer bytes than KN's
  table at every cell (the table above): 2,902,488 against 3,056,704 at the bar's cell.

In a byte's cost, for one byte's probability read at `c` with `c` bytes of history (each lookup a binary search of a
context's key, then of the byte within the context):

- (W): `c + 1` context lookups and `c + 1` byte lookups, three operations a length.
- (C), (D): the walk from length `c` down stops at the first context where the byte is seen, so it takes at most
  the `c + 1` context lookups of (W); at each context visited it adds the exclusion, a scan of the context's `u(s)`
  bytes against the set taken out to form `n'` and `u'`, and below the empty context one division.
- (K): the same `c + 1` context lookups and byte lookups, `c` of them in the continuation table and one in the table,
  and at each length the scan of the context's counts for `N1`, `N2`, `N3+` (three numbers a context if held: not
  held here).

Measured on this machine (one core, beside training runs), the whole 256-way distribution at each of the 51,200
places at 5 bytes on the first 3,072,000 bytes: (W) 0.24 s, (C) 0.19 s, (D) 0.16 s, (K) 0.27 s in the mend's read
(`score.txt`, column dist_seconds; 0.13, 0.11, 0.09 and 0.17 s in the read before the mend, on a lighter load): 2 to
5.3 microseconds a place native. None adds a multiply-add a byte.

## The discounts of (K)

From each length's counts of counts (`score.txt`, lines "raw length" and "continuation length"). At 5 bytes on the
first 3,072,000 the table's own counts give `D1, D2, D3+ = 0.588, 1.042, 1.535`. Every length read by the bar's cell
takes the modified form inside `(0, i]`.

Where the two authors parted. On counts of counts that put a modified discount outside `(0, i]`, the builder's first
read took the plain form `n1 / (n1 + 2 n2)` (worded as KenLM's practice), and the blind second author took no value
(its program stops if such a length is read). The row gives `D1`, `D2`, `D3+` by Chen and Goodman's formula and sets
no range. The paper's formula, worked by hand on the smallest case (test 8): one context with bytes a, b, c, d seen
once, e twice, f, g, h, i three times and j four times; `n = 22`, counts of counts `4, 1, 4, 1`:

```
Y   = 4 / (4 + 2 * 1)          = 2/3
D1  = 1 - 2 (2/3) (1/4)        = 2/3
D2  = 2 - 3 (2/3) (4/1)        = -6      (outside (0, 2])
D3+ = 3 - 4 (2/3) (1/4)        = 7/3
shares: a 1 - 2/3 = 1/3 (x4), e 2 + 6 = 8, f 3 - 7/3 = 2/3 (x4), j 4 - 7/3 = 5/3
gamma = (2/3) 4 - 6 * 1 + (7/3) 5 = 25/3
4/3 + 8 + 8/3 + 5/3 + 25/3 = 22 = n       (the reading sums to one)
p(e) = (8 + (25/3)/256) / 22 = 6169/16896; an unseen byte (25/3)/256/22 = 25/16896 > 0
```

No discount exceeds its count (each formula takes a term of no sign below zero from `i`), so the paper's reading sums
to one whatever the counts of counts, and every value is positive while `gamma(s) > 0`. The paper's reading is taken:
a discount out of range is kept as the formula gives it. Where the kept discounts would leave some context of a length
with `gamma(s) <= 0` (an unseen byte would get no share; it happens on made text, test 5, never on a length any cell
here reads), the length takes the plain form, a rule of this module named `DiscForm::OutOfRangePlain`; KenLM stops on
such a discount, and its `--discount_fallback` puts 0.5, 1, 1.5 in its place.

On the cells read: the continuation counts' length 0 on the whole file has counts of counts `21, 7, 8, 2`, so
`Y = 0.6`, `D1 = 0.6`, `D2 = 2 - 3 (0.6) (8/7) = -2/35 = -0.057`, `D3+ = 2.4`, with `gamma = 12.6 - 0.4 + 2.4 N3+ > 0`
at its one context. Every whole-file cell reads that length. The read before the mend put `0.6` three times there; the
mend's read puts `0.6, -0.057, 2.4`, and two numbers of the table moved in the fourth decimal (above). The table's own
length 0 is also out of range (first 3,072,000 bytes: `4, 2, 5, 2`, `D2 = -1.75`; whole file: `7, 3, 4, 2`), and no
cell reads it: every place has at least one byte of history.

## Where the row and the build part

- The row says "a reading adds no entry to the table: its bytes held are KN's". (W), (C), (D) add none. (K) as built
  holds 148,651 continuation entries (740,304 bytes) beside the table at the bar's cell. (K) on a stream replaces the
  table's lengths 0 to 4 with continuation counts of equal entries and fewer bytes (2,902,488 in all, under KN's
  3,056,704); the raw shorter lengths serve only a window's first places, where the row's place rule reads them. The
  row is reported, not edited.
- (C) and (D) at a context whose seen bytes are all taken out: the row's formula divides by zero there; the module
  passes that context with no escape paid, as a PPM coder with exclusion does: no byte is left to code there. Both
  authors read it this way.
- (C) and (D) with all 256 bytes taken out: the row gives no rule; it does not occur on the first 3,072,000 bytes (93
  distinct bytes) or on any distribution the tests sum, and the sum test would turn red.
- The row sets no range for (K)'s discounts: section "The discounts of (K)".
- The bar's "three readings allowed for" is read as written in the task: each reading against three standard
  errors. With three readings each read at three standard errors, the chance that one of three level readings passes
  by luck is `1 - (1 - 0.00135)^3 = 0.0040`; (K) passes at ratio 11.27 and (D) at 4.34. Under a correction for three
  readings (Bonferroni, two-sided 0.05 over three, ratio 2.39) the verdict is the same: D and K over, C under.

## Commands and commits

Lane `lane/ke`, worktree `/home/user/wt/ke`, cargo target `/home/user/targets/ke`. Code: 8cb5371d9 (module, example,
tests, plants), 43b67113f (`ke pursuit`, the plant script's closing brace), 03a56bca4 (`ke ablate`), 94726a7dd (the
mend: the discount rule, tests 6 to 10, the cut, the bisection and the swap moved into `src/nescape.rs`, `ke layout`,
six plants added), 064814715 (the wording of one comment line of `ke pursuit`). Runs in `/home/user/runs/ke/`, each file headed by its command, commit and regime; the reads made
again at 94726a7dd by `rerun.sh` (queue job ag-ke-mendreads, each read through the slot), the earlier files kept in
`before_mend/`:

```
SLOTS=2 /home/user/sched/bin/slot /home/user/targets/ke/release/examples/ke reproduce        # reproduce.txt (8cb5371d9)
SLOTS=2 /home/user/sched/bin/slot bash -c 'ulimit -v 3000000; .../ke score'                 # score.txt, win/*.txt
SLOTS=2 /home/user/sched/bin/slot bash -c 'ulimit -v 3000000; .../ke paired'                # paired.txt
SLOTS=2 /home/user/sched/bin/slot bash -c 'ulimit -v 3000000; .../ke layout'                # layout.txt
SLOTS=2 /home/user/sched/bin/slot bash -c 'ulimit -v 3000000; .../ke pursuit --reading K'   # pursuit.txt
SLOTS=2 /home/user/sched/bin/slot bash -c 'ulimit -v 3000000; .../ke ablate'                # ablate.txt
```

The per-window bits of every cell are in `win/<counted>_c<c>_<reading>.txt` (400 lines: start, bits as an f64 that
reads back exactly); `paired.txt` gives each file's sha256. The sixteen files of the first 3,072,000 bytes are byte for
byte those of the read before the mend.

## Tests and plants

`tests/nescape.rs`, ten tests, green:

1. every reading's distribution sums to one within `400 * 2^-53` (the bound derived in the file's head comment from
   the readings' operations), every value positive and finite, at 23,880 distributions of real text: places of
   TinyStories-valid past the counted bytes, of the scoring text and of drawn bytes, every length 0 to 8, contexts of
   6 bytes seen (253) and unseen (197), and the first 8 places of 40 windows read at 3 to 8;
2. (W) equals ntable's own reading bit for bit on the 400 windows at 5 bytes (1.512135718);
3. by hand on "abracadabra" counted at 2 bytes: 19 probabilities of the four readings worked in exact fractions in
   the comment and checked to 1e-12, with a place where exclusion changes the answer (PPMC's `a` after "ab": 5/39,
   not the 5/16 of the escape a reading without exclusion gives) and places where a continuation count differs from
   the plain count (`a` at length 0: 3, not 5; `b` after `a`: 1, not 2);
4. the discounts from counts of counts by hand: the plain and half forms on "abracadabra", the modified form on
   "abcdeeffggghhhh" (`D = 1/2, 5/4, 1`), the out-of-range form kept (`n = 4, 1, 4, 1`: `D = 2/3, -6, 7/3`), and a
   level of two contexts where the kept discounts give `gamma = -7/3` and `-2`, so the plain form 2/3 serves;
5. no reading gives zero or a number that is not finite for any byte, on a made text with rare bytes, at every
   length, and on histories never seen;
6. (C), (D), (K) pinned on the 400 windows at 5 bytes on the first 3,072,000 bytes, to nine decimals: 1.507646467,
   1.497688462, 1.465146342 (the means three programs read, section "Checks");
7. "xayaza" counted at 1 byte, where the bytes before a byte and the bytes after it differ (`a` has three different
   bytes before it and two after; `x` none before, one after): the continuation counts and 11 probabilities of (C),
   (D), (K) by hand;
8. a discount out of range read by the formula: the hand example of section "The discounts of (K)", five
   probabilities to 1e-12 and the sum;
9. the refusal: discounts set by hand to give `gamma = -5.5` stop (K) with its message;
10. the example's own reads: the cut by contexts (at or under its budget; every context removed has `n(s)` no larger
    than any kept; kept contexts copied whole; a budget one byte smaller removes more), the bisection of the rows
    "both within" (table and continuation counts at or under the budget, the bracket no wider than
    `ceil((b - b/8) / 2^14)`, the cut at its upper end over the budget), the ablation's swap (the donor's continuation
    counts and their discounts, the table's own top discounts; a table given its own continuation counts reads bit for
    bit as before) and the stream layout's levels.

`plants_ke.sh` at 94726a7dd: the unmutated copy green, then **20 of 20 caught**, each fault turning a test red.
The run (queue job ag-ke-mendplants, `/home/user/runs/ke/plants_cut_at_pause.txt`) caught 18 of 18 before a pause of the
machine stopped it; the two plants it did not reach ran from the same script with the other plants removed (job
ag-ke-plantsrest, `plants_rest.txt`, its unmutated copy green first) and both were caught. The faults: (W) the
denominator one over, the window reaching two bytes before its first; (C) no exclusion in `n'` and `u'`, the escape
one over; (D) the share `2n - 1/2`, the escape `2u'`; (C, D) the rest shared over 256; (K) the shorter lengths on
plain counts, the longest length fixed at the order, gamma without `D3+`, continuation keys dropping the newest byte,
`D2` over `n1`, the half form only when `n1` is zero, a discount out of range replaced by the plain form where the
formula gives a distribution (tests 4, 8), the plain form never taken where gamma would be at zero or under (tests 4,
5), no refusal of gamma at zero or under (test 9), continuation counts over the bytes after `s'x` (tests 6, 7, the
attacker's plant); the cut by contexts largest `n(s)` first, the bisection's comparison flipped, the ablation's swap
keeping the table's own continuation discounts (test 10). The first queue job of the build, ag-ke-plants, stopped on a
missing brace in the script after its unmutated copy ran green; fixed at 43b67113f.

The crate's whole suite, `cargo test --release -p holon-reason-train -- --test-threads=1` through the slot
(`/home/user/runs/ke/suite.txt`, queue job ag-ke-mendsuite, at 94726a7dd): 51 tests in nine files, all green.

## Checks

The blind second author wrote its own program from the row (`ke2.mjs`, outside the repository) and read the bar's cell:
W 1.512135717593, C 1.507646467223, D 1.497688462152, K 1.465146341510, each equal to this module's mean to the last
digit printed, the largest window difference 4.4e-16, and the bar's three lines the same. The attacker's own reference
agrees at the bar's cell (largest window difference 0 for W, 4.4e-16 for C, D, K) and on the whole file at 5 bytes
(2.2e-16, read with the plain form at continuation length 0, the rule before the mend), recomputed the bar's lines
from `win/*.txt`, summed 2,000 drawn distributions of each reading to within 9.0e-15 of one, and ran four plants of
its own: three caught, the fourth (continuation counts over the bytes after) not caught by the five tests then, and
caught now by tests 6 and 7 (plant `k-cont-following`).

## Credits

PPM, the counted table read with back-off, and exclusion: Cleary and Witten (1984). The escape KN's reading uses:
Witten and Bell (1991), in the interpolated form Chen and Goodman (1999) state. Method C: Moffat (1990). Method D:
Howard (1993). The discounted reading with continuation counts: Kneser and Ney (1995); three discounts from counts of
counts, interpolated: Chen and Goodman (1999). One discount `n1 / (n1 + 2 n2)`: Ney, Essen and Kneser (1994). KenLM
stops on a discount out of range; this module keeps the formula's discount there and takes the plain form only where
a context's gamma would be at zero or under, a rule of its own, named in `Disc::form`. Revised Kneser pruning, named for
the owed run: Siivola, Hirsimaki and Virpioja (2007). The finding that the modified Kneser-Ney reading beats the
Witten-Bell escape and PPM's escapes on the same counts is Chen and Goodman's (1999), on words: this is a convergent
finding on bytes, credited to them.

## Not claimed

One text (TinyStories-valid, scored on ORIGIN-1's slice of TinyStories-train); one protocol of 128-byte windows with
the context cut at a window's first byte; tables that do not adapt to the scoring text; 400 windows. The independent
reads cover the bar's cell (both checks) and the whole file at 5 bytes (the attacker, under the rule before the mend);
the cells at 3, 4 and 6 bytes on the first 3,072,000 bytes, the whole file at 6 to 8 bytes, `layout.txt`, the pursuit
and the ablation are read by this module alone. The stream layout's bytes are counted; (K) read from a file in that
layout, and its speed in WebAssembly or for a one-byte probability, were not measured. Every check the mend was given
returned a result: none was missing.
