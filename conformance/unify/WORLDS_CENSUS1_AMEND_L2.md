# WORLDS-CENSUS-1 amendment: every remaining band integral on the GPU kernel's native layout

2026-12-07. Committed alone, before any band integral of the census is computed through the kernel tier L2. It
follows `engine/kernel/SPEC_L2_AMEND2.md` (branch `kernel/l2-build`, `969b1885`), with `L2_RESULTS.md` (`99e6bdbe`) and
`L2GPU_NATIVE_RESULTS.md` committed there. Its base text was drafted on 2026-12-06 and reviewed with the kernel
amendment's; the changes since (the native layout, level 1 included) have had no second reader.

**The research lead's direction, 2026-12-07:** the science runs on the GPU kernel, not on the WebAssembly tier and not
on the Rust instrument. The WebAssembly kernel stays what it is in `SPEC_L2`: the definition the GPU's bits are
checked against. The Rust code stays the referee.

## 1. What was seen before this was written

Stage 0 and its gates (every gate green; the counts of `WORLDS_CENSUS1_RUN` stage 0). The level-1 records the Rust
instrument has already written (`bands_L1.txt`, 808 lines) and the reading made from them (Family 8,
UNIFORM-FORCED). The kernel's reference rows for P, d6, d7 and d9 at levels 2 to 4, which `SPEC_L2.md` quotes. No
census value at level 2 or 3.

## 2. What changes

**Every band integral not yet printed is computed by the GPU kernel's native layout** (`SPEC_L2_AMEND2.md`'s lane):
levels 1, 2 and 3, kinds C and R, the NU lists. Every census world is in L2's scope: each keeps P's `R_IN = 1.0` and
P's first band. No stage runs on the WebAssembly kernel, and from this commit none starts on the Rust instrument.

**What the instrument already wrote stands.** A `B` line already in `bands_L1.txt` is kept and is not recomputed for
the read. It is checked instead: gate G-L2 (iv) below.

**The record.** A lane run writes the census's own `B` line (`name`, `lev`, `pv`, `x`, `pv_in`, `pv_out`, `npts`,
`secs`, full precision) into `bands_L<lev>.txt`, so `load_bands`, the gates and the families read it unchanged. Beside
it `bands_L<lev>.src` holds one line a world: the name, the source (`instrument` or `l2gpu-native`), the digests of
`kernel.wasm` and of the GPU binary, and the audit's result. A `B` line is written only after its audit is green.

**One source a stage.** Stages 2C, 3C, 1R, 2R, 3R and any NU list not yet printed run wholly on the lane, named in
`bands_L<lev>.src` before the stage's first world. Where a family compares a lane record with an instrument record of
level 1, the census's bars there (the level-1 screen `1e-6`, W1b `1e-7`, Family 4b and 5 `1e-7`, Family 1 `2.18e-2`)
are at least `1000` times L2G3's `1e-10`; this is recorded and no bar changes. Family 8's comparison is already read
on one source and stands.

**A new gate, G-L2**, read with the census's gates before the first lane stage; no stage starts while it is red:
- (i) `L2_RESULTS.md` and `L2GPU_NATIVE_RESULTS.md` read every bit gate green and every plant caught, the gates of
  `SPEC_L2_AMEND2.md` section 6 are green on the build that runs, and every `B` line's source record names the
  digests of `kernel.wasm` and of the GPU binary;
- (ii) the lane, in the same build, reproduces G-Part1's values within L2G3's bars: `X_j` within `1e-10` of P's, d6's,
  d7's and d9's level-2 values and P's level-3 values, `PV_0` within `1e-8`;
- (iii) in every lane run, the audit L2G7 in bits: coverage, every direction's volume against the kernel's
  `l2_vol_dir`, the quadrupole integrals, one direction in 1009 recomputed. A world whose audit is red gets no `B`
  line and is run again;
- (iv) the lane at level 1 on P and on the first world of each `m` from 5 to 9 already in `bands_L1.txt`: `X_j` within
  `1e-10` and `PV_0` within `1e-8` of the instrument's line. Six comparisons, printed as within or not, with the
  largest difference. A miss stops the census and goes to the research lead: it would mean the level-1 record and
  the lane disagree.

**Plants.** Plant 11 acts on the printed `X` after the band record is read, so it acts on a lane record unchanged.
New: **plant L2a**, a lane run of P at level 2 with the partials of `SPEC_L2.md`'s named direction `d* = 19,595`
zeroed, the audit seed chosen so that `d*` is outside the sample, must turn G-L2 (iii) red and leave no `B` line;
**plant L2b**, the native layout built with LP14, must turn G-L2 (ii) red; **plant L2c**, one instrument line of
`bands_L1.txt` moved by `1e-9` in a copy, must turn G-L2 (iv) red.

## 3. What does not change

Every gate, condition, family, branch and bar; the test set; the stages and their order; the level definitions; the
plants of the frozen table. Stage 0 and the gates that need no band integral stay on the Rust driver, as the referee.
The census's blindness: no value of a stage is opened before its stage's commit.

## 4. Running

Each world at each level (or a slice of its directions) is its own scheduler job, as `SPEC_L2_AMEND2.md` section 7
sets it: nothing else on the card, no ARRAY-DRIVE-1 or LOCK-ENTROPY GPU phase running or waiting, `--peak 1
--priority low --timeout 7200`. The drive has the card first.
