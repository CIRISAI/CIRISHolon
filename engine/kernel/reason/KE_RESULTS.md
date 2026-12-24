# KE: the same counts read three more ways (R38)

REASON.md part 6.3, row "KE the escape: how the counts are read" (commit 3c53564ce), bar written before any read.

## The finding

**KE's bar is met, by two readings of the three.** At 5 bytes of context, counted on the first 3,072,000 bytes of
TinyStories-valid and scored on ORIGIN-1's 400 windows (128 predictions a window, the context cut at the window's
first byte), KN's reading gives 1.5121 bits a character and:

| reading | bits | KN's less the reading, window by window | standard error | ratio | bar (ratio over 3) |
|---|---|---|---|---|---|
| (C) exclusion, PPMC (Moffat 1990) | 1.5076 | 0.0045 | 0.0039 | 1.15 | MISSED |
| (D) exclusion, PPMD (Howard 1993) | 1.4977 | 0.0144 | 0.0033 | 4.34 | MET |
| (K) interpolated modified Kneser-Ney (Chen and Goodman 1999) | **1.4651** | **0.0470** | 0.0042 | **11.27** | MET |

```
KE bar: MET by D, K
```

(K) reads the same 3,056,704 bytes of counts 0.0470 bits a character lower than KN's reading, and holds 740,304 bytes
of continuation counts beside them. Against arm (a) at seed 9 (1.6379, 3,588,096 multiply-adds a byte), the table
read by (K) is under it by 0.1728 in the mean at no multiply-adds. On the whole file (K) reads 1.4214, 1.3217, 1.2582 and 1.2167
at 5, 6, 7 and 8 bytes, against KN's 1.4402, 1.3591, 1.3237 and 1.3194: the gap grows with the context, to 0.1027
at 8 bytes (ratio 16.91).

**The pursuit, read at once.** On tables cut to the bytes of the arms' downloads (4,400,248 and 12,804,360), (K) as
built keeps its lead on the cut by entries and loses it on the cut by whole contexts, the better cut: at 7 bytes cut
by contexts to 4.4 MB KN's reading gives 1.3723 and (K) 1.5504. The cause is one thing, by ablation: (K)'s
continuation counts are formed from the cut table's levels, and a cut that removes the rare long contexts removes
the evidence the shorter lengths' continuation counts are made of. With the uncut table's continuation counts on the
same cut table, (K) is under KN's reading at every cut by contexts (1.3408 against 1.3723 at 7 bytes to 4.4 MB, ratio
5.96; 1.2392 against 1.3096 at 8 bytes to 12.8 MB, ratio 12.69), but those counts are held beside the budget
(13.6 MB and 31.1 MB). Inside the budget, table and continuation counts together, the frontier at 4.4 MB and at
12.8 MB stays KN's reading on the cut by contexts (1.3723 at 7 bytes, 1.3096 at 8 bytes). Owed, a run: (K) with its
continuation counts cut by the same rule as the table, both inside one budget.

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
(sample sd, n - 1, over 20) and the ratio. Bytes held: KN's KNT1 packed table. Added: (K)'s continuation counts in the
same layout. Counted on TinyStories-valid (sha256 94e43181...cb38b4); nothing is counted on the scoring text.

| counted on | c | W | C | D | K | W less C (ratio) | W less D (ratio) | W less K (ratio) | entries | bytes held | K adds |
|---|---|---|---|---|---|---|---|---|---|---|---|
| first 3,072,000 | 3 | 1.8838 | 1.8866 | 1.8831 | 1.8780 | -0.0028 (-2.01) | 0.0008 (0.64) | 0.0058 (3.33) | 44,162 | 239,576 | 35,232 |
| first 3,072,000 | 4 | 1.6231 | 1.6270 | 1.6197 | 1.6033 | -0.0039 (-1.66) | 0.0034 (1.75) | 0.0198 (6.76) | 148,651 | 894,520 | 189,848 |
| first 3,072,000 | **5** | **1.5121** | 1.5076 | 1.4977 | **1.4651** | 0.0045 (1.15) | 0.0144 (4.34) | 0.0470 (11.27) | 381,747 | 3,056,704 | 740,304 |
| first 3,072,000 | 6 | 1.4735 | 1.4485 | 1.4370 | 1.3859 | 0.0250 (4.63) | 0.0365 (7.80) | 0.0876 (15.86) | 783,436 | 7,525,176 | 2,669,392 |
| whole file | 5 | 1.4402 | 1.4370 | 1.4323 | 1.4214 | 0.0032 (1.32) | 0.0080 (3.87) | 0.0188 (7.05) | 743,317 | 6,469,376 | 1,173,224 |
| whole file | 6 | 1.3591 | 1.3515 | 1.3446 | 1.3217 | 0.0076 (2.07) | 0.0145 (4.52) | 0.0373 (10.21) | 1,746,684 | 16,380,912 | 4,724,624 |
| whole file | 7 | 1.3237 | 1.3042 | 1.2956 | 1.2582 | 0.0195 (4.03) | 0.0281 (6.58) | 0.0655 (13.67) | 3,452,887 | 35,546,704 | 13,632,792 |
| whole file | 8 | 1.3194 | 1.2834 | 1.2731 | 1.2167 | 0.0359 (5.89) | 0.0462 (8.56) | 0.1027 (16.91) | 6,076,152 | 67,303,392 | 31,092,384 |

Standard errors of each cell are in `score.txt` and `paired.txt`. The cells other than the bar's carry no bar.

The pursuit (`pursuit.txt`; whole file; KN's reading beside (K); bytes with added = table and continuation counts):

| c | cut | bytes held | with (K)'s added | KN | K | KN less K (ratio) |
|---|---|---|---|---|---|---|
| 5 | uncut | 6,469,376 | 7,642,600 | 1.4402 | 1.4214 | 0.0188 (7.05) |
| 5 | entries, 4.4 MB | 4,400,248 | 5,208,648 | 1.4610 | 1.4373 | 0.0237 (8.10) |
| 5 | contexts, 4.4 MB | 4,400,240 | 5,215,368 | 1.4409 | 1.4243 | 0.0166 (6.25) |
| 5 | contexts, both within 4.4 MB | 3,692,664 | 4,400,144 | 1.4426 | 1.4302 | 0.0124 (4.64) |
| 6 | entries, 4.4 MB | 4,400,248 | 5,844,824 | 1.6680 | 1.4893 | 0.1788 (18.78) |
| 6 | entries, 12.8 MB | 12,804,352 | 16,381,152 | 1.3762 | 1.3276 | 0.0486 (11.73) |
| 6 | contexts, 4.4 MB | 4,400,208 | 5,807,448 | 1.3767 | 1.4140 | -0.0373 (-9.99) |
| 6 | contexts, 12.8 MB | 12,804,360 | 16,448,400 | 1.3587 | 1.3243 | 0.0343 (9.33) |
| 6 | contexts, both within 12.8 MB | 9,919,976 | 12,803,656 | 1.3594 | 1.3288 | 0.0306 (8.66) |
| 7 | entries, 4.4 MB | 4,400,232 | 6,264,024 | 2.1454 | 1.6061 | 0.5394 (29.62) |
| 7 | entries, 12.8 MB | 12,804,360 | 17,865,632 | 1.5071 | 1.3577 | 0.1494 (18.48) |
| 7 | contexts, 4.4 MB | 4,400,224 | 6,132,840 | 1.3723 | 1.5504 | -0.1781 (-32.36) |
| 7 | contexts, 12.8 MB | 12,804,360 | 17,734,568 | 1.3207 | 1.2943 | 0.0264 (5.88) |
| 7 | contexts, both within 12.8 MB | 9,209,456 | 12,804,048 | 1.3267 | 1.3384 | -0.0117 (-2.64) |
| 8 | entries, 4.4 MB | 4,400,240 | 6,543,600 | 2.7054 | 1.6811 | 1.0243 (39.42) |
| 8 | entries, 12.8 MB | 12,804,352 | 18,924,760 | 1.8299 | 1.4268 | 0.4031 (25.66) |
| 8 | contexts, 4.4 MB | 4,400,240 | 6,313,120 | 1.3824 | 1.7359 | -0.3534 (-45.92) |
| 8 | contexts, 12.8 MB | 12,804,352 | 18,492,000 | 1.3096 | 1.3431 | -0.0335 (-5.93) |
| 8 | contexts, both within 12.8 MB | 8,864,128 | 12,803,536 | 1.3210 | 1.4421 | -0.1211 (-20.00) |

The rows "both within" cut the table by contexts to the largest budget (found by bisection) at which the table and
the continuation counts formed from it fit 4.4 MB or 12.8 MB together; `pursuit.txt` holds every row, the 4.4 MB rows
at 6 to 8 bytes included (1.4934, 1.6976, 1.9205 for (K) against 1.4003, 1.4104, 1.4343 for KN's reading).

The ablation (`ablate.txt`): (K) on each table cut by contexts, with continuation counts formed from the cut levels
and with the uncut table's, nothing else changed.

| c | cut by contexts | KN | K, continuation of the cut | K, continuation of the uncut table | that continuation's bytes | KN less the last (ratio) |
|---|---|---|---|---|---|---|
| 5 | 4.4 MB | 1.4409 | 1.4243 | 1.4224 | 1,173,224 | 0.0185 (7.11) |
| 6 | 4.4 MB | 1.3767 | 1.4140 | 1.3523 | 4,724,624 | 0.0244 (6.41) |
| 6 | 12.8 MB | 1.3587 | 1.3243 | 1.3227 | 4,724,624 | 0.0359 (9.69) |
| 7 | 4.4 MB | 1.3723 | 1.5504 | 1.3408 | 13,632,792 | 0.0315 (5.96) |
| 7 | 12.8 MB | 1.3207 | 1.2943 | 1.2650 | 13,632,792 | 0.0557 (12.05) |
| 8 | 4.4 MB | 1.3824 | 1.7359 | 1.3412 | 31,092,384 | 0.0413 (6.30) |
| 8 | 12.8 MB | 1.3096 | 1.3431 | 1.2392 | 31,092,384 | 0.0704 (12.69) |

## What each reading adds

In bytes held:

- (W), (C), (D) read only `n(s, x)`, `n(s)`, `u(s)`: no entry and no byte is added. (C) and (D) use 32 bytes of
  working memory, the set of bytes taken out.
- (K) adds the continuation counts, a second table of lengths 0 to `c - 1` built from the table's own levels (at
  length `l`, the count of the length-`l + 1` entries that share `(s', x)` after the oldest byte is dropped), and
  `6 c + 3` discounts. In the KNT1 layout: 35,232 bytes at 3 bytes of context (15 % of the table), 740,304 at 5
  (24 %), 2,669,392 at 6 (35 %) on the first 3,072,000 bytes; on the whole file 1,173,224 at 5 (18 %) to
  31,092,384 at 8 (46 %). Its entries at `c` are the table's entries at `c - 1` or fewer: 148,651 at 5 bytes on the
  first 3,072,000.

In a byte's cost, for one byte's probability read at `c` with `c` bytes of history (each lookup a binary search of a
context's key, then of the byte within the context):

- (W): `c + 1` context lookups and `c + 1` byte lookups, three operations a length.
- (C), (D): the walk from length `c` down stops at the first context where the byte is seen, so it takes at most
  the `c + 1` context lookups of (W); at each context visited it adds the exclusion, a scan of the context's `u(s)`
  bytes against the set taken out to form `n'` and `u'`, and below the empty context one division.
- (K): the same `c + 1` context lookups and byte lookups, `c` of them in the continuation table and one in the table,
  and at each length the scan of the context's counts for `N1`, `N2`, `N3+` (three numbers a context if held: not
  held here).

Measured on this machine (one core, beside three training runs), the whole 256-way distribution at each of the
51,200 places at 5 bytes on the first 3,072,000 bytes: (W) 0.13 s, (C) 0.11 s, (D) 0.09 s, (K) 0.17 s
(`score.txt`, column dist_seconds): 2 to 3.3 microseconds a place, every reading over 300,000 places a second
native. None adds a multiply-add a byte.

## The discounts of (K)

From each length's counts of counts (`score.txt`, lines "raw length" and "continuation length"). At 5 bytes on the
first 3,072,000 the table's own counts give `D1, D2, D3+ = 0.588, 1.042, 1.535`. Every length read by the bar's cell
takes the modified form. Two lengths take the plain form because a modified discount falls outside `(0, i]` for its
count `i` (counts of counts of single bytes, unlike text): the table's own length 0 (n1..n4 = 4, 2, 5, 2 on the first
3,072,000 bytes; 7, 3, 4, 2 on the whole file; read by no cell, every cell's longest length is 3 or more) and the
continuation counts' length 0 on the whole file (21, 7, 8, 2: `Y = 0.6`, `D2 = 2 - 3 Y n3 / n2 = -0.057`), which every whole-file
cell reads. The row does not name this case; the module takes the plain form `n1 / (n1 + 2 n2)` there, as a
published reading refuses a discount out of range (KenLM's estimator stops on one), and says so in `Disc::form` and
in `score.txt`'s discounts column.

## Where the row and the build part

- The row says "a reading adds no entry to the table: its bytes held are KN's". (W), (C), (D) add none; (K) adds the
  continuation counts, stated above with their bytes. They can be formed from the table at reading time with up to
  256 lookups a shorter length; as built they are held.
- (C) and (D) at a context whose seen bytes are all taken out: the row's formula divides by zero there; the module
  passes that context with no escape paid, as PPM with exclusion does (Moffat 1990).
- The bar's "three readings allowed for" is read as written in the task: each reading against three standard
  errors. Under a correction for three readings (Bonferroni, two-sided 0.05 over three, ratio 2.39) the verdict is the
  same: D and K over, C under.

## Commands and commits

Lane `lane/ke`, worktree `/home/user/wt/ke`, cargo target `/home/user/targets/ke`. Code: 8cb5371d9 (module, example,
tests, plants), 43b67113f (`ke pursuit`, the plant script's closing brace), 03a56bca4 (`ke ablate`). Runs in
`/home/user/runs/ke/`, each file headed by its command, commit and regime:

```
SLOTS=2 /home/user/sched/bin/slot /home/user/targets/ke/release/examples/ke reproduce        # reproduce.txt
SLOTS=2 /home/user/sched/bin/slot bash -c 'ulimit -v 3000000; .../ke score'                 # score.txt, win/*.txt
SLOTS=2 /home/user/sched/bin/slot /home/user/targets/ke/release/examples/ke paired           # paired.txt
/home/user/sched/bin/jobq add ag-ke-pursuit 7 -- /home/user/runs/ke/pursuit.sh               # pursuit.txt
/home/user/sched/bin/jobq add ag-ke-ablate 7 -- /home/user/runs/ke/ablate.sh                 # ablate.txt
```

The per-window bits of every cell are in `win/<counted>_c<c>_<reading>.txt` (400 lines: start, bits as an f64 that
reads back exactly); `paired.txt` gives each file's sha256.

## Tests and plants

`tests/nescape.rs`, five tests, green:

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
   "abcdeeffggghhhh" (`D = 1/2, 5/4, 1`), and the out-of-range case (`n = 4, 1, 4, 1`: `D2 = -6`, plain 2/3);
5. no reading gives zero or a number that is not finite for any byte, on a made text with rare bytes, at every
   length, and on histories never seen.

`plants_ke.sh` (`/home/user/runs/ke/plants.txt`, queue job ag-ke-plants2): the unmutated copy green, then **14 of 14
caught**, each fault turning a test red: (W) the denominator one over, the window reaching two bytes before its
first; (C) no exclusion in `n'` and `u'`, the escape one over; (D) the share `2n - 1/2`, the escape `2u'`; (C, D) the
rest shared over 256; (K) the shorter lengths on plain counts, the longest length fixed at the order, gamma without
`D3+`, continuation keys dropping the newest byte, `D2` over `n1`, the half form only when `n1` is zero, a discount
out of range kept. The first queue job, ag-ke-plants, stopped on a missing brace in the script after its unmutated
copy ran green; fixed at 43b67113f.

The crate's whole suite, `cargo test --release -p holon-reason-train -- --test-threads=1` through the slot
(`/home/user/runs/ke/suite.txt`): 46 tests in nine files, all green.

## Credits

PPM, the counted table read with back-off: Cleary and Witten (1984). The escape KN's reading uses: Witten and Bell
(1991), in the interpolated form Chen and Goodman (1999) state. Exclusion and method C: Moffat (1990). Method D:
Howard (1993). The discounted reading with continuation counts: Kneser and Ney (1995); three discounts from counts of
counts, interpolated: Chen and Goodman (1999). The finding that the modified Kneser-Ney reading beats the
Witten-Bell escape and PPM's escapes on the same counts is Chen and Goodman's (1999), on words: this is a convergent
finding on bytes, credited to them.

## Not claimed

One text (TinyStories-valid, scored on ORIGIN-1's slice of TinyStories-train); one protocol of 128-byte windows with
the context cut at a window's first byte; tables that do not adapt to the scoring text; 400 windows.
