# WORLDS-CENSUS-1 amendment (draft; number assigned at commit): the remaining band integrals on the kernel tier L2

DRAFT 2026-12-06. To be committed alone, before use, once L2 is certified with outcome (a) or (b): after `engine/kernel/L2_RESULTS.md` on `origin/main` reads outcome
(a) or (b) of `SPEC_L2.md`, and before any band integral of the census is computed through L2. If L2 reads
(c) or (d), this draft is not committed and the census runs as frozen.

## 1. What changes

**The remaining band integrals may be computed through L2.** Every band integral of stage 1 (levels 1, 2,
3; kinds C and R; the NU lists) not yet printed in `bands_L<lev>.txt` when this amendment is committed may be
computed by the lane `l2gpu` where L2 read outcome (a), or by the kernel through `l2run.mjs` where it read
(a) or (b). Every world in the census is in L2's scope (`SPEC_L2.md` section 0): every census world and
every NU list keeps P's `R_IN = 1.0` and P's first band.

**The record.** An L2 run writes the census's own `B` line (`name`, `lev`, `pv`, `x`, `pv_in`, `pv_out`,
`npts`, `secs`, full precision by `fl`) into `bands_L<lev>.txt`, so `load_bands`, the gates and the families
read it unchanged. Beside it, `bands_L<lev>.src` holds one line per world: the name, the source
(`instrument`, `kernel` or `l2gpu`), the digests of `kernel.wasm` and of the lane's build, and the audit's
result. A `B` line is written only after its audit is green.

**One source per stage.** A stage in progress when this amendment is committed finishes on the source that
began it. Every later stage (of 2C, 3C, 1R, 2R, 3R, NU) runs wholly on one source, named for each stage in
`bands_L<lev>.src` before its first world. Where a family compares records of two stages run on different
sources, the census's bars there (W1b `1e-7` at levels 2 and 3, Family 5 `1e-7`, Family 4b `1e-7`, the
level-1 screen `1e-6`, Family 1 `2.18e-2`) are at least `1000` times L2G3's `1e-10`; the amendment records
this and changes no bar. Family 8 compares the NU lists' level-1 spreads with P's level-1 spread: when NU
runs on L2, P's level 1 is computed on the same source for that comparison, and the instrument's P is
printed beside.

**A new gate, G-L2**, read with the census's gates before the first L2 stage, and a stage does not start
while it is red:
- (i) `L2_RESULTS.md` reads (a) or (b), and the run names the certified digests;
- (ii) certified equality with the record: the producing source, in the same build, reproduces G-Part1's
  values within `SPEC_L2.md` L2G3's bars: `X_j` within `1e-10` of P's, d6's, d7's and d9's level-2 values
  and P's level-3 values as G-Part1 lists them, `PV_0` within `1e-8`;
- (iii) in every L2 run, the audit L2G7: coverage (every direction returned once with `nrad` points; the
  `npts` of the `B` line is the sum of the returned counts), every direction's volume against the kernel's
  `l2_vol_dir(d)` for the same world to `1e-13` relative, the quadrupole integrals, and one direction in 1009
  recomputed by the kernel. A world whose audit is red gets no `B` line and is run again.

**Plants.** Plant 11 (`axis_bias`) acts on the printed `X` after the band record is read, so it acts on an
L2 record unchanged. New: **plant L2a**, an L2 run of P at level 2 with the partials of `SPEC_L2.md`'s named
direction `d* = 19,595` (volume share about `1e-4`, printed) zeroed, the audit seed chosen so that `d*` is
outside the sampled directions, must turn G-L2(iii) red (that direction's volume against the same world's
`l2_vol_dir`) and leave no `B` line; **plant L2b**, the lane
built from a copy with `SPEC_L2.md`'s LP14 (a contact pair left out), must turn G-L2(ii) red.

## 2. What does not change

Every gate, condition, family, branch and bar; the test set; the stages and their order; the level
definitions (levels 1, 2, 3 are route R's, which L2 reproduces by L2G2 and L2G3); the plants of the frozen
table. Stage 0 and the gates that need no band integral stay on the Rust driver.

## 3. Running

Kernel runs and lane slices go through `SPEC_L2.md` section 12: one scheduler job at a time,
`~/.local/bin/grace-sched run --owner holon --kind "l2gpu WORLDS-CENSUS-1 <stage> <world> L<k> slice <i>"
--peak 2 --priority low --timeout <s> --wait 86400 -- <cmd>`, and no lane slice while a LOCK-ENTROPY or
ARRAY-DRIVE-1 GPU phase runs or is reserved.
