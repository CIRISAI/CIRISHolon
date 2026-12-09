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
