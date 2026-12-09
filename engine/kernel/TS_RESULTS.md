# TS results: the two-sector walk's tier, built in SPEC_TS's steps

Contract `SPEC_TS.md` (frozen at `8b8c76ff`, committed alone before any fragment; the reviewed draft and its blind review at
`7c492d61`). Base `origin/kernel/s1x-build` at `6f8d6801`. Each step is certified before the next. In progress.

## Step 1: the frozen crates (TSG2 (0), TP11)

`engine/kernel/frozen/two_sector1/`: crate 1 `closure` (`frame`, `held_reads`, `one_read` verbatim at `8f96b5c4`), crate 2
`baryo` (`lib.rs`, `json.rs`, `walk.rs`, `two_sector.rs` and five examples verbatim at `9d2bfc20`, `one_read1_baryo.rs` at
`8f96b5c4`), crate 3 `spans` (the four bound spans verbatim, then `pub fn` wrappers). `DIGESTS` lists every file and span;
`bound/` holds the build files. Each crate has its own `[workspace]`; `kernel/frozen/two_sector1` is in the engine's `exclude`.

| gate | read |
|---|---|
| TSG2 (0) | GREEN (`gate_ts/tsg2_0.sh`): all 18 file digests equal to `git show <commit>:<path>` and to SPEC_TS section 1; all 4 spans equal to their source lines; `frame_sixteen` (23 lines), `frame_words` (32), `dilated_read` (20), `frame_derive` (16) reprint their records byte for byte, and `two_sector_walk 0` reprints TABLE 0's block (31 lines, `TWO_SECTOR_WALK.md` lines 16 to 46 at `bf1f0369`) byte for byte. glibc 2.39 (Ubuntu 2.39-0ubuntu8.12), rustc 1.95.0 |
| TP11 | caught (`gate_ts/plants_step1.sh`): one character of `one_read.rs` changed in a copy; its digest DIFFERS and TSG2 (0) is red |

## Step 2: the referee in two modes (TSG2 (a), (b), TSG3; TP9, TP10, TP21)

`holon-kernel-ref/src/two_sector.rs` (`Mode::Platform`, `Mode::Kernel`, every export of section 5, the plants by `TS_PLANT`),
`src/two_sector_scripts.rs` (the generator at seed `0x5453_2026`, the 19 tables, the five scripts, the call lines, the
records), `examples/tsframes.rs` (the table files), `examples/gatets_ref.rs` (TSG2 (a), (b), TSG3; its part 4 is TSG4, read
at step 3 on the kernel's records).

| gate | read |
|---|---|
| TSG2 (a) | GREEN, 0 differences everywhere (178 s): `ts_sector` kind 0 against `sector_walk` (state, excess, src, read, inj) 17,556; every kind 0 read against `one_read::apply_sector` 156,955,392; `ts_net` kind 0 against `two_sector_ticks` (net, total) 2,090; `ts_word(0b1)` against `ts_sector(ER)` 209; kinds 1 and 2 against walks through `shared_read_bloch` and `bloch_minus_identity` 836; kind 3 against `x_dilated::sector` 2,508; kind 4 against walks through `dilation` and `reduce` 2,508; `ts_sixteen` against `x_sixteen::trace` at FRAME-SIXTEEN-1's point 24; `ts_word` against `x_words::trace` on FRAME-WORDS-1's words 36; kind 3 on dilated_read's 18 cases and its plant 144 |
| TSG2 (b) | GREEN, byte for byte: FRAME-SIXTEEN-1's unit line and eight read moments (9 lines), FRAME-WORDS-1's tables A and B (32), dilated_read's 18 rows and last line (19), TABLE 0's first (b) line at the three banked points (3), FRAME-DERIVE-1's net, A4 and A5 lines |
| TSG3 | GREEN (1,154 s), kernel mode against platform mode: kinds 0 to 2 excess, 11,478 values, ratio to the `1e-15 m` bar median 0, 99.9th 9.25e-5, largest 1.54e-4; kinds 3 and 4 excess, 12,540 values, ratio to the `1e-12 m` bar median 9.56e-7, 99.9th 2.23e-4, largest 2.23e-4; nets, 7,733 values, ratio to `2 bar / decays` median 0, 99.9th 1.85e-5, largest 7.71e-5; no call refused in one mode only. The kinds 3 and 4 net's relative difference, reported and deciding nothing: largest 13.5 over 2,124 (the cancelling nets section 9 names) |
| TP9 | caught (`gate_ts/plants_step2.sh`): the travel's source from `SV[k + 1]`; TSG2 (a) red, 12,160 of 17,556 sector and 1,333 of 2,090 net comparisons differ, and every kind |
| TP10 | caught: kind 3's trig by entry D in platform mode; TSG2 (a) red, kind 3 1,099 of 2,508 at the script points and 68 of 144 on dilated_read's cases. The referee's dilation trig is one routine for kinds 3 and 4, so kind 4 (1,095 of 2,508) is red with it |
| TP21 | caught: one format width in the FRAME-SIXTEEN-1 printer; TSG2 (b) red, 1 of 9 lines differs |

Step 2 is certified.

## Steps 3 to 6: the WebAssembly kernel, bit for bit with the referee on all five read kinds

`src/e0_two_sector.wat` was written whole: kinds 0 to 4, `ts_sixteen` and `ts_word`. Each step's gates and plants were then read
on it in the contract's order, and every gate read below covers all of steps 3 to 6. Memory is `(memory 910 910)`. The page
asserts moved to 910 in section 3's 15 scripts and in the three S1X scripts merged at the step 2 boundary (`mr1_run.mjs`,
`xk0.sh`, `plantsk.mjs`): `kernel/s1x-build` at `ef961e52`, merged as `4eea9a21`. `pints.rs` writes `pinsts.json` and
`ts_calls/*.calls` from the referee in kernel mode. `gatets.mjs` replays them on the kernel (TSG1, TSG5 and TSG6's module lines),
`gatets_ref 4=` reads TSG4 from the kernel's own records, and `plantsts.mjs` and `gate_ts/plant_tp8.sh` run the plants.

| gate | read |
|---|---|
| TSG1 | GREEN. All 19 table files match their pinned `m` and digest. Every digest equals its pin: sector 8,399 calls `5d899c01476155e5`, net 9,653 `11711fca63e6fcea`, sixteen 991 `1c4795b1fda0ac95`, words 1,963 `f0d7c7222426d092`, refuse 100 `ba02ac106b2b0835` |
| TSG3 | GREEN, read at step 2 on every kind (largest 2.23e-4 of the bar) |
| TSG4 | GREEN, the kernel's records against the frozen instrument called directly (77 s). Largest ratio to the bar: kind 0 `ts_sector` 3.08e-5 (2,508 values), kind 0 `ts_net` 0 (1,045), kind 1 1.54e-4 (418), kind 2 1.54e-5 (418), kind 3 2.23e-4 (1,254), kind 4 2.23e-4 (1,254), `ts_word(0b1)` against `sector_walk(ER)` 0 (36) |
| TSG5 | GREEN, every row holds: same order in both sectors gives `+-0`, 3,971/3,971; `net(ER, RE) + net(RE, ER) == 0`, 1,881/1,881; kind 0 at `kappa = 0`, 95/95; kind 0 with `read = 0`, 627/627; kind 0 at `p = 0, 1`, 190/190; `ts_sixteen(0, 0) == ts_sixteen(3, 1)`, 36/36; kinds 3 and 4 at `t_odd = 0`, `worst = 0`, 2,508/2,508 |
| TSG6 | Module lines: 0 imports, 0 `memory.grow`, `(memory 910 910)`, 910 pages before and after. XK0 on the joined kernel: every earlier pin and table byte-identical (XG4's 15 files, lane M's `pinsx`, lane R's `pinsr` and `d5` table), 0 changed in git; gates `gate`, `1r`, `2`, `3`, `3n`, `4` and `x` at rc 0, `3p` in its recorded branch (b), lane R's XR1 5,540/5,540 calls as pinned, XK5 green. L1's LG5 speed line read 1,128 ns against its 1,000 ns bar, which is staked on a quiet machine, at load average 12 to 14; see the LG5 line below |

| plant | read |
|---|---|
| TP1 ER's read before its travel | caught, TSG1 red |
| TP2 `X` decayed by `E1` | caught, TSG1 and TSG4 red |
| TP3 sixteen's width from group `k + b` | caught, TSG1 red (TSG5's sixteen row red with it) |
| TP4 words' mean over `count + 1` | caught, TSG1 red |
| TP5 words' widths in falling `j` | caught, TSG1 red |
| TP6 kind 3's `UA` without `conj` | caught, TSG1 and TSG5 red |
| TP7 Sym's last width `H[m-1]` | caught, TSG1 red |
| TP8 the referee's kernel mode on Rust `exp` | caught: its pins differ from the true kernel's on sector, TSG1 red |
| TP12 the source times `1 + 2^-20` | caught, TSG1 and TSG4 red |
| TP13 an import; apart, a `memory.grow` | both caught, TSG6 red |
| TP19 a refused f64 export returning `+0.0` | caught, TSG1 red (45 of 100 refuse calls) |
| TP22 kind 1's `u_z` without the `0.5` | caught, TSG1 red |
| TP23 kind 2's absolute `A = half + du[2]` | caught, TSG1 red |
| TP24 a refused `ts_frames` leaving `frames_ok` set | caught under ruling 1 (`conformance/omega/ONE_READ1_TS_RULING1.md`): its first read trapped in `$a_exp` on the NaN width and the harness printed no red line. With the harness fix, TSG1 is red on exactly the refuse script's last call (1 of 100) |

**LG5.** L1's speed line read 1,128 ns against its 1,000 ns bar at load average 12 to 14. Under the research lead's ruling of
2026-12-07 ("forget performance targets"; SPEC_WC.md line 251 on main), a speed line is reported and decides nothing. Its quiet
rerun (grace-sched 110114-023533, 2026-12-08, load average 9.3, the two kernels alternately, twice) printed:

```
base ef961e52  LG5 speed: PASS (one image 777 ns per l1_point, bar 1000 ns; four images 3217 ns)
joined (TS)    LG5 speed: PASS (one image 768 ns per l1_point, bar 1000 ns; four images 3191 ns)
base ef961e52  LG5 speed: PASS (one image 798 ns per l1_point, bar 1000 ns; four images 3225 ns)
joined (TS)    LG5 speed: PASS (one image 819 ns per l1_point, bar 1000 ns; four images 3616 ns)
```

The joined kernel reads 768 and 819 ns against the base's 777 and 798 ns: the same speed, under the bar. (gatel1.mjs's other lines
read FAIL on the base kernel only because this tree's page assertion is 910 and the base has 525; on the joined kernel every L1 line
reads PASS.)

**TP20** (the referee's kernel mode, entry D's `sn` from `sqrt(0.5 (1 + e))`, which must turn TSG3 red): **caught**, under TS
ruling 3 (`conformance/omega/ONE_READ1_TS_RULING3.md`, `9e78d310`, committed alone; the harness fix `dfb6f17f`,
`gatets_ref.rs` sha256 `4b101088…`). Its first run (grace-sched 110156-bb8acc) died in `pct`'s `partial_cmp` on a NaN ratio
after printing the kinds 0 to 2 line, so the harness printed no red line; ruling 3 reads a ratio that is not finite as over the
bar. The reruns after the fix's commit (grace-sched 011224-250c1d, 1,446 s, rc 0; raw output
`conformance/omega/ONE_READ1_TS_STEP5_AFTER_COMMIT.log` on `omega/one-read1-hosts` at `64af56ac`):

| run | read |
|---|---|
| true referee, TSG3 | GREEN. Kinds 0 to 2: 11,478 values, largest ratio to the bar 1.542e-4. Kinds 3 and 4: 12,540 values, largest 2.232e-4. Nets: 7,733 values, largest 7.710e-5. Not finite: 0 in every class. 0 calls refused in one mode only |
| true referee, TSG4 (the kernel's records) | GREEN. Kind 0 `ts_sector` 3.084e-5 (2,508), `ts_net` 0 (1,045), kind 1 1.542e-4 (418), kind 2 1.542e-5 (418), kind 3 2.232e-4 (1,254), kind 4 2.232e-4 (1,254), `ts_word(0b1)` 0 (36). Not finite: 0 |
| TP20, TSG3 | RED, caught. Kinds 3 and 4: 7,260 of 12,540 ratios not finite. Nets: 2,904 of 7,733 not finite. Kinds 0 to 2 unchanged (1.542e-4), as the plant touches entry D only |

Steps 3 to 6 are certified on these reads.

## Step 7: TSG8, the kernel's half (reported, decides nothing)

One scheduler job (`TS TSG8`), load average 9, the capacity table `cap_tau384` (`m = 691,200`), kind 0 ER, one thread, at
`p = 0.4`, `kappa = 1.3` (off the grid), best of 20 after one warm-up:
- the instrument's `sector_walk` (`holon-kernel-ref/examples/tsg8_ref.rs`): 11.715 ms, 16.95 ns per frame-step;
- the kernel's `ts_sector` (`kernel/tsg8.mjs`, Node 20): 18.188 ms, 26.31 ns per frame-step.

The two runs return the same excess (0.2843715510209135). Under the ruling of 2026-12-07, this line is reported and decides
nothing. The lane's half is read at step 8.

## Step 8: the device (amendment 1), in progress

The code is at `c86f6dfb`: translator `crates/holon-gpu/s1x/translate.mjs` sha256 `687380ec…` (with `--ts`), `crates/holon-gpu/ts/tsd.cu`
`dbafb167…`, `gate_ts/build_tsd.sh`, `tsg0.mjs`, `tsg7.mjs`, `tsgh.mjs`, `ts_gpu.sh`. Builds (CUDA 12.0.140, driver 580.142,
`-O3 -fmad=false -prec-div=true -prec-sqrt=true -arch=sm_89`, host `-fno-fast-math,-ffp-contract=off`):

| build | kernel.wasm | leaves | PTX | binary | PTX gate |
|---|---|---|---|---|---|
| main | `06805289…` (the certified kernel) | `25e4ec53…` (35 functions, 5,847 statements) | `541240f4…` | `a8c3b087…` | GREEN: 236 f64 operations, all `.rn`; no `fma`, `mad` on f64, `rcp` or `.approx`; one `mad.lo.s32` |
| gate (TSG0) | `8cad8b94…` (the certified kernel plus `gate_ts/tsg0/f0_ts_gate.wat`'s probes) | `fadcbb7b…` (42 functions) | `826fcec7…` | `d5bc3b67…` | GREEN: 238 f64 operations, all `.rn` |

`TAB_EXP4` in the `--ts` output equals the `--slot` output's (sha256 `80c60823…` both), as amendment 1 asks.

| gate | read |
|---|---|
| TSGH (ruling 2's host line) | GREEN: `m = 1,048,562` refused, `m = 1,048,561` admitted (grace-sched 120145-6a65bd) |
| TSG0t | GREEN: 70 translations by the translator at `ef961e52` (`fd2de602…`) and the amended one on lane R's certified kernel and TS's `06805289…`, every lane M and lane R root list and every existing `--plant`: 56 `.cuh` and logs sha256-equal, 14 refused by both, 0 differ; `--ts` with `--slot` refused (120145-6a65bd) |
| TSG0 | GREEN (grace-sched 081235-178a9d, card at most 60 C). Two table sets (`k0_tau8`, `len` 14,400, sha256 `fefb15cf…`; `k1_geo16`, `len` 140, `2afb504a…`); 4,096 walks, 4,214,784 ops: 2,048 slot walks of 1,024 drawn ops over 42 offset forms and `+=`, 2,048 table walks of 1,024 drawn table loads; 16,384 flag lines; 4,096 must-equal lines at `OM`'s and `SV`'s `e = MAXF`. At blocks of 64, 256 and 1,024, grids of 1, 127 and the largest, 1, 2 and 5 launches, twice (18 runs): 0 ops differ, 0 flag lines without the flag, 0 of 4,096 slots differ, the padding slot untouched, the tables read back equal |
| TSG0e | GREEN (the same job): 9,046,429 arguments (2^22 over `[-64, 0]`, 2^22 over `[-708, 0]`, 4,101 S4 sweep pins, 4 edges, 5 around each of 130,743 `nearest` boundaries, S4's trap argument last); 0 differ at three shapes, twice; the trap argument traps on the kernel |
| TSG7 | the kernel's records: all five scripts' digests equal their pins (sector 8,399 calls, net 9,653, sixteen 991, words 1,963, refuse 100); 16,332 walk records over 29 table sets. Pass 1 at block 64, the largest grid, 1 launch: **0 of 16,332 walks differ, 0 flagged, tables read back equal** (408.5 s). The remaining runs are below |

**The 83 C stops.** In the first TSG7 job (grace-sched 081318-b069ef), the card reached 83 C during the second run and
`gpu_run.sh` stopped it (rc 143). Its stop kills its direct child only. The harness's `node` and its `tsd` kept running outside the
device lock at 82 to 83 C until they were killed by exact PID about seven minutes later; 85 C was not reached. A second job started
at 60 C was stopped at 83 C again. A stopped run is not a read. Since then each TSG7 run is its own scheduler job and lock hold,
started only with the card at or below 58 C and the CPU package at or below 72 C, in its own process group so the stop takes the
whole group, with the kernel's records reused from 081318-b069ef's replay (pins equal). These are host-side measures; no gate, bar,
pin or kernel line moves.

**Device plants built** (grace-sched 081320-244eeb): TP15, TP16, TP25, TP26, TP27, TP28 on the gate build; TP14, TP17, TP18 on the
main build. **TP14 is caught at the PTX gate**: with `-fmad=true` the PTX holds 29 `fma.rn.f64` and 160 f64 operations without `.rn`,
PTX gate RED. TP17's `TAB_EXP4` in the `--ts` output differs from `--slot`'s (`16a8fbb0…` against `80c60823…`). The plants' gate
reads follow.

**The device plants' reads** (grace-sched 105953-7a6de3, 147 s, card at most 71 C; `TSG0` and `TSG0e` as above, at every shape and
split, twice):

| plant | gate | read |
|---|---|---|
| TP15 a store into the next walk's slot | TSG0 | caught, RED at all 18 runs: 85,291 ops differ and 2,049 of 4,096 slots differ at the first |
| TP16 the table guard dropped | TSG0 | caught, RED at all 18: 2,048 flag lines without the flag (the `e = len + 15` lines) |
| TP25 the table guard's `len` from the slot's `m` | TSG0 | caught, RED at all 18: 2,048 flag lines without the flag (the `e = len + 15` lines) |
| TP26 the slot guard at `0x110000` | TSG0 | caught, RED at all 18: 4,779 flag lines without the flag, 2,708 slots differ, the padding slot written |
| TP27 the table row's `d & 7` test dropped | TSG0 | caught, RED at all 18: 2,048 flag lines without the flag (the misaligned table lines) |
| TP28 `tb` from table set 0 for every walk | TSG0 | caught, RED at all 18: 1,049,600 ops differ, all on set 1 |
| TP14 `-fmad=true` | the PTX gate | caught: 29 `fma.rn.f64`, 160 f64 operations without `.rn` |
| TP17 one `EXP4` entry moved one ulp | TSG0e | **missed**: 0 of 9,046,429 arguments differ at every shape, twice |

**TP17, what the plant moved.** `build_tsd.sh` moves `TAB_EXP4[45]` and its comment calls that "the table's `j = 37`". The table's
layout is eight constants, then two words per row `j` (`T`, then `Tlo`; `$a_exp` reads `EXP4 + 64 + 16 j`): index 45 is the low word
`Tlo` of row `j = 18`, `5.266e-17`, and its ulp is `7.7e-33`. `$a_exp` adds `Tlo` to `T p` and then to `T` (`T = 1.1024` for `j =
18`), so a move of `7.7e-33` lies far below half an ulp of the result (`1.1e-16`) and reaches no returned bit. The plant as built
cannot be convicted by any bit gate. Row 37's `T` is index `8 + 2 x 37 = 82`. Restaking TP17 on a word that reaches the result is a
change to a plant after its read, and it is the research lead's, as ruling 1 was; it is not made here.

## The letter: (c), certified, the lane not

Section 14, read in its order:
- **Not (d).** TSG1 to TSG6 are green (steps 1 to 6 above), and every plant of TP1 to TP13 and TP19 to TP24 is caught (TP20 under
  ruling 3, TP24 under ruling 1).
- **(c), because TP17 is missed.** Section 14's (c) is "TSG0, TSG0e or TSG7 is red, or TP14 to TP18 is missed". TSG0, TSG0e and
  TSG0t are green, and TSG7's first run is green (0 of 16,332 walks differ); TP17 is missed.

**ONE-READ-1 reads TS on the kernel**, `kernel.wasm` sha256 `06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24`, the
kernel certified at `d21e1c04` and unchanged since.

What is still to be read on the device, and why none of it moves the letter: TSG7's remaining 17 runs (each run so far that reached
83 C was stopped and is not a read), TP18 on TSG7, and TSG8's lane half. (a) needs TP17 caught; (d) reads TSG1 to TSG6 and the kernel
and referee plants only. They are read and recorded here as the card allows. The letter moves to (a) only if the research lead
restakes TP17 and every device gate and plant then reads green and caught.

## TSG6's XR4 and XG4 on the certified kernel, read again (2026-12-09, ONE-READ-1's ruling on the order)

The first XK0 (grace-sched 095446-e840ab, 2026-12-08, `tgt-ts/xk0.log`) printed `XK0 (xr4) (xg4) RED` and `XK0 (xr4) RED`, both
carried by one line, L1's speed line LG5 (1,128 ns against 1,000 ns at load 12 to 14). The committed record above did not name XR4 or
XG4. ONE-READ-1 amendment 7 (section 2.2) binds TSG6 part by part, so XK0 was run again on kernel
`06805289f41893112783271144a4a70871bec4987170d4c1d6a8219a36e95a24` at `378a695f` (grace-sched 113258-bdbec4, load 2.2, 28 s; the
output is `ts_runs/tsg6_xk0_rerun_2026-12-09.txt`):

| part (SPEC_TS section 9, TSG6) | read |
|---|---|
| no import, no `memory.grow`, `(memory 910 910)` before and after | XK5 GREEN: imports 0, `memory.grow` 0, pages 910 before and after, module imports 0 |
| every earlier tier's gate script in its recorded state on the joined kernel | `gate`, `1r`, `2`, `3`, `3n`, `4`, `l1`, `x` at rc 0 (`L1 kernel gates: PASS`), `3p` in its recorded branch (b) |
| S1X's XR4 and XG4 green | `XK0 (xr4) (xg4) GREEN` and `XK0 (xr4) GREEN` |
| every earlier pin byte-identical when regenerated | 14 pin and table files of XG4, lane M's `pinsx.json` and `d4_table_s1x.wat`, lane R's `pinsr.json` and `d5_table_s1x_r.wat`: byte-identical; 0 changed in git; lane R's XR1 5,540 of 5,540 calls as pinned |

`XK0 GREEN`. The speed line LG5 passed on this quiet run; under the research lead's ruling of 2026-12-07 it is reported and decides
nothing in either run.

**2026-12-09, the letter's standing.** The letter (c) above is written on a void plant: TP17, as built, moves a word that reaches no
returned bit, so it cannot convict. The lead session puts its replacement (a table entry whose change reaches a returned bit) to the
research lead; the letter is read again once TSG7's 18 runs are in. Under ONE-READ-1 amendment 7, TS's outcome (d) is excluded by
`one_read1/TS_NOT_D.md` (bound to `09a0f1d7`), and the letter moves no row of ONE-READ-1.
