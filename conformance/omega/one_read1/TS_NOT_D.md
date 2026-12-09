# ONE-READ-1: TS cannot be "not certified" (amendment 7, section 2.2)

The binding that excludes TS's outcome (d) on the record. Committed alone, with its check `engine/kernel/oneread_ts_notd.sh`,
the host's digest line and `LETTERS.md`'s TS row, under ONE-READ-1's ruling on the order (`ONE_READ1_RULING_ORDER.md`, `dba4015c`).

**What was seen when this was written.** This binding comes after TS's staked read (`201b67f0`) and the branch read (`c365fa37`),
which were made without it; the ruling on the order records why, every number seen (12 of 12 TS rows PASS, R1 at 18 of 18 with
worst `0.0200 %`, branch ONE), and makes this binding's check, its five plants, TSGH, TP29 and A5-P1 the condition on which those
reads count. TS's letter (c) at `ee333f04` was written on TP17, a plant that cannot convict (it moves row 18's low word, ulp
`7.7e-33`); its replacement is put to the research lead, and the letter moves no row here (amendment 7, section 2.3).

**The bound record.**
- `kernel/ts-build` at `09a0f1d712e2cf18c3bee5e9b51266b2ae27fa68`, `engine/kernel/TS_RESULTS.md` as it is there.
- TS's certified kernel, `engine/kernel/kernel.wasm`, built at `d21e1c04` and unchanged since:
  `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`.
- TS's referee, `engine/crates/holon-kernel-ref/src/two_sector.rs`, the same on `kernel/ts-build` and on `omega/one-read1-hosts`:
  `57521ac9512fcd208c0b8dc7653e80cdc9b88f3b11beff6a7f7f4711b5e07eb8`.

**TSG6, part by part** (SPEC_TS section 9). The first XK0 (2026-12-08, `tgt-ts/xk0.log`) printed `XK0 (xr4) (xg4) RED` through one
line, L1's speed line LG5 (1,128 ns against 1,000 ns under load); its quiet rerun read 768 and 819 ns, and under the research lead's
ruling of 2026-12-07 a speed line is reported and decides nothing. XK0 was read again on the bound kernel at `378a695f` (grace-sched
113258-bdbec4): XK0, XR4, XG4 and XK5 GREEN, every earlier pin byte-identical, 0 changed in git, L1 PASS. Each part is bound to its
line of that record.

**Superseded reads.** TSG3's lines 29 and 48 and TSG4's line 49 are the reads before TS ruling 3's fix; each reads GREEN. The reads
that count are lines 94 and 95, after the fix's commit `dfb6f17f`. TP20's first run died in the harness before its red line
(ruling 3); TP24's first read trapped before its red line (ruling 1). Neither first read is a line of `TS_RESULTS.md`.

**What the check refuses.** `oneread_ts_notd.sh <commit>` (or `--file <path>`) exits nonzero unless every bound line below is present
byte for byte, no table row records any of TSG1 to TSG6 red or any of the nineteen plants missed, the kernel's bytes have the digest
above, and the referee on `omega/one-read1-hosts` has the digest above. TP17, TSG0, TSG0e, TSG0t, TSG7 and TP14 to TP18, TP25 to
TP28 enter no outcome (d) and are not read by the check.

| part | `TS_RESULTS.md` line at `09a0f1d7` | read under |
|---|---|---|
| TSG1 | 47 | step 3 to 6 record |
| TSG2 (0) | 15 | step 1 |
| TSG2 (a) | 27 | step 2 |
| TSG2 (b) | 28 | step 2 |
| TSG3 | 94 | the read after TS ruling 3's fix (dfb6f17f); supersedes lines 29 and 48 |
| TSG4 | 95 | the read after TS ruling 3's fix; supersedes line 49 |
| TSG5 | 50 | steps 3 to 6 |
| TSG6 | 51 | the module lines and the first XK0, its LG5 speed line reported under the ruling of 2026-12-07 |
| TSG6 regime | 191 | XK0 read again at 378a695f |
| TSG6 earlier gates | 192 | the same |
| TSG6 XR4 XG4 | 193 | the same |
| TSG6 pins | 194 | the same |
| TSG6 LG5 quiet | 76 | the quiet rerun of L1's speed line, reported |
| TP1 | 55 | as recorded |
| TP2 | 56 | as recorded |
| TP3 | 57 | as recorded |
| TP4 | 58 | as recorded |
| TP5 | 59 | as recorded |
| TP6 | 60 | as recorded |
| TP7 | 61 | as recorded |
| TP8 | 62 | as recorded |
| TP9 | 30 | as recorded |
| TP10 | 31 | as recorded |
| TP11 | 16 | as recorded |
| TP12 | 63 | as recorded |
| TP13 | 64 | as recorded |
| TP19 | 65 | as recorded |
| TP20 | 96 | under TS ruling 3 (ONE_READ1_TS_RULING3.md, 9e78d310) |
| TP21 | 32 | as recorded |
| TP22 | 66 | as recorded |
| TP23 | 67 | as recorded |
| TP24 | 68 | under TS ruling 1 (ONE_READ1_TS_RULING1.md) |

```bound
COMMIT	09a0f1d712e2cf18c3bee5e9b51266b2ae27fa68
KERNEL	06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24
REFEREE	57521ac9512fcd208c0b8dc7653e80cdc9b88f3b11beff6a7f7f4711b5e07eb8
TSG1	| TSG1 | GREEN. All 19 table files match their pinned `m` and digest. Every digest equals its pin: sector 8,399 calls `5d899c01476155e5`, net 9,653 `11711fca63e6fcea`, sixteen 991 `1c4795b1fda0ac95`, words 1,963 `f0d7c7222426d092`, refuse 100 `ba02ac106b2b0835` |
TSG2 (0)	| TSG2 (0) | GREEN (`gate_ts/tsg2_0.sh`): all 18 file digests equal to `git show <commit>:<path>` and to SPEC_TS section 1; all 4 spans equal to their source lines; `frame_sixteen` (23 lines), `frame_words` (32), `dilated_read` (20), `frame_derive` (16) reprint their records byte for byte, and `two_sector_walk 0` reprints TABLE 0's block (31 lines, `TWO_SECTOR_WALK.md` lines 16 to 46 at `bf1f0369`) byte for byte. glibc 2.39 (Ubuntu 2.39-0ubuntu8.12), rustc 1.95.0 |
TSG2 (a)	| TSG2 (a) | GREEN, 0 differences everywhere (178 s): `ts_sector` kind 0 against `sector_walk` (state, excess, src, read, inj) 17,556; every kind 0 read against `one_read::apply_sector` 156,955,392; `ts_net` kind 0 against `two_sector_ticks` (net, total) 2,090; `ts_word(0b1)` against `ts_sector(ER)` 209; kinds 1 and 2 against walks through `shared_read_bloch` and `bloch_minus_identity` 836; kind 3 against `x_dilated::sector` 2,508; kind 4 against walks through `dilation` and `reduce` 2,508; `ts_sixteen` against `x_sixteen::trace` at FRAME-SIXTEEN-1's point 24; `ts_word` against `x_words::trace` on FRAME-WORDS-1's words 36; kind 3 on dilated_read's 18 cases and its plant 144 |
TSG2 (b)	| TSG2 (b) | GREEN, byte for byte: FRAME-SIXTEEN-1's unit line and eight read moments (9 lines), FRAME-WORDS-1's tables A and B (32), dilated_read's 18 rows and last line (19), TABLE 0's first (b) line at the three banked points (3), FRAME-DERIVE-1's net, A4 and A5 lines |
TSG3	| true referee, TSG3 | GREEN. Kinds 0 to 2: 11,478 values, largest ratio to the bar 1.542e-4. Kinds 3 and 4: 12,540 values, largest 2.232e-4. Nets: 7,733 values, largest 7.710e-5. Not finite: 0 in every class. 0 calls refused in one mode only |
TSG4	| true referee, TSG4 (the kernel's records) | GREEN. Kind 0 `ts_sector` 3.084e-5 (2,508), `ts_net` 0 (1,045), kind 1 1.542e-4 (418), kind 2 1.542e-5 (418), kind 3 2.232e-4 (1,254), kind 4 2.232e-4 (1,254), `ts_word(0b1)` 0 (36). Not finite: 0 |
TSG5	| TSG5 | GREEN, every row holds: same order in both sectors gives `+-0`, 3,971/3,971; `net(ER, RE) + net(RE, ER) == 0`, 1,881/1,881; kind 0 at `kappa = 0`, 95/95; kind 0 with `read = 0`, 627/627; kind 0 at `p = 0, 1`, 190/190; `ts_sixteen(0, 0) == ts_sixteen(3, 1)`, 36/36; kinds 3 and 4 at `t_odd = 0`, `worst = 0`, 2,508/2,508 |
TSG6	| TSG6 | Module lines: 0 imports, 0 `memory.grow`, `(memory 910 910)`, 910 pages before and after. XK0 on the joined kernel: every earlier pin and table byte-identical (XG4's 15 files, lane M's `pinsx`, lane R's `pinsr` and `d5` table), 0 changed in git; gates `gate`, `1r`, `2`, `3`, `3n`, `4` and `x` at rc 0, `3p` in its recorded branch (b), lane R's XR1 5,540/5,540 calls as pinned, XK5 green. L1's LG5 speed line read 1,128 ns against its 1,000 ns bar, which is staked on a quiet machine, at load average 12 to 14; see the LG5 line below |
TSG6 regime	| no import, no `memory.grow`, `(memory 910 910)` before and after | XK5 GREEN: imports 0, `memory.grow` 0, pages 910 before and after, module imports 0 |
TSG6 earlier gates	| every earlier tier's gate script in its recorded state on the joined kernel | `gate`, `1r`, `2`, `3`, `3n`, `4`, `l1`, `x` at rc 0 (`L1 kernel gates: PASS`), `3p` in its recorded branch (b) |
TSG6 XR4 XG4	| S1X's XR4 and XG4 green | `XK0 (xr4) (xg4) GREEN` and `XK0 (xr4) GREEN` |
TSG6 pins	| every earlier pin byte-identical when regenerated | 14 pin and table files of XG4, lane M's `pinsx.json` and `d4_table_s1x.wat`, lane R's `pinsr.json` and `d5_table_s1x_r.wat`: byte-identical; 0 changed in git; lane R's XR1 5,540 of 5,540 calls as pinned |
TSG6 LG5 quiet	joined (TS)    LG5 speed: PASS (one image 768 ns per l1_point, bar 1000 ns; four images 3191 ns)
TP1	| TP1 ER's read before its travel | caught, TSG1 red |
TP2	| TP2 `X` decayed by `E1` | caught, TSG1 and TSG4 red |
TP3	| TP3 sixteen's width from group `k + b` | caught, TSG1 red (TSG5's sixteen row red with it) |
TP4	| TP4 words' mean over `count + 1` | caught, TSG1 red |
TP5	| TP5 words' widths in falling `j` | caught, TSG1 red |
TP6	| TP6 kind 3's `UA` without `conj` | caught, TSG1 and TSG5 red |
TP7	| TP7 Sym's last width `H[m-1]` | caught, TSG1 red |
TP8	| TP8 the referee's kernel mode on Rust `exp` | caught: its pins differ from the true kernel's on sector, TSG1 red |
TP9	| TP9 | caught (`gate_ts/plants_step2.sh`): the travel's source from `SV[k + 1]`; TSG2 (a) red, 12,160 of 17,556 sector and 1,333 of 2,090 net comparisons differ, and every kind |
TP10	| TP10 | caught: kind 3's trig by entry D in platform mode; TSG2 (a) red, kind 3 1,099 of 2,508 at the script points and 68 of 144 on dilated_read's cases. The referee's dilation trig is one routine for kinds 3 and 4, so kind 4 (1,095 of 2,508) is red with it |
TP11	| TP11 | caught (`gate_ts/plants_step1.sh`): one character of `one_read.rs` changed in a copy; its digest DIFFERS and TSG2 (0) is red |
TP12	| TP12 the source times `1 + 2^-20` | caught, TSG1 and TSG4 red |
TP13	| TP13 an import; apart, a `memory.grow` | both caught, TSG6 red |
TP19	| TP19 a refused f64 export returning `+0.0` | caught, TSG1 red (45 of 100 refuse calls) |
TP20	| TP20, TSG3 | RED, caught. Kinds 3 and 4: 7,260 of 12,540 ratios not finite. Nets: 2,904 of 7,733 not finite. Kinds 0 to 2 unchanged (1.542e-4), as the plant touches entry D only |
TP21	| TP21 | caught: one format width in the FRAME-SIXTEEN-1 printer; TSG2 (b) red, 1 of 9 lines differs |
TP22	| TP22 kind 1's `u_z` without the `0.5` | caught, TSG1 red |
TP23	| TP23 kind 2's absolute `A = half + du[2]` | caught, TSG1 red |
TP24	| TP24 a refused `ts_frames` leaving `frames_ok` set | caught under ruling 1 (`conformance/omega/ONE_READ1_TS_RULING1.md`): its first read trapped in `$a_exp` on the NaN width and the harness printed no red line. With the harness fix, TSG1 is red on exactly the refuse script's last call (1 of 100) |
```

witness: none (a binding of records by digest and line; it states no claim about the walk)

misfits: M-PROVENANCE-OVERREACH (a digest names bytes; the bound lines and the host's replay say what the kernel answered),
M-PLANT-OBS, M-PLANT-SECTOR (the plants are amendment 7's A7-P1a to A7-P2, each planted on the bytes the check reads; the sector the
plant acts on is the bound line or digest it names, nonzero in that line).
M-IDLE-CALIBRATED-TIMEOUT and M-FIRST-VIOLATION-ONLY are contacted by the quoted lines of `TS_RESULTS.md` only (LG5's "quiet
machine"; TSG3's "every class"): the speed line decides nothing, and TSG3 counts the ratios that are not finite in every class
after ruling 3, so no first violation hides a later one.
