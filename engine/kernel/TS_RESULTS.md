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
