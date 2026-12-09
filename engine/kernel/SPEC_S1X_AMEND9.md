# SPEC_S1X amendment 9: lane D-W, the doubling extension of the digit lane, for RIPPLES-3

FROZEN 2026-12-09 after its one blind review (`SPEC_S1X_AMEND9_REVIEW.md`, `4cecf193`, FREEZE AFTER FIXES: every must-fix and
should-fix applied here in one pass), on branch `omega/ripples-reads` (from `kernel/ripples-lanes` at `4978dce7`, the 950-page kernel
`60a46681...` with lanes C and D certified (a)). The draft was committed alone (`89b2411d`). Committed alone before D-W's first build
step, as `RIPPLES3_STAKE.md` ("The kernel tier") and amendment 7's header require. `SPEC_S1X.md` (`10ac1d5f`) and amendments 1 to 7
stand in every line this file does not replace. **Nothing in it has been written, built or run. No read of RIPPLES-3 has been
taken: no amplitude of the doubling walk, no moment `E_k`, no leak `p_j` of the doubling history.**

**Who uses it.** `conformance/omega/RIPPLES3_STAKE.md` (frozen `3b60525e`), with `RIPPLES3_FIG28_COLUMNS.tsv`: lane D-W, tasks W-1 to
W-4, for lines S2, S3, R2 and R3 and the gates G-UNITAL, G-CONE, G-MOVER, G-TRIPLE, G-SYM, G-CONV and G-BIT. Its G-KERNEL is
RIPPLES-2's on lane D's `KTAB`; its W-SHARP harmonics are lane C's C-7 (amendment 7, section 2.6); its host gates (G-H, G-TIERS,
G-FIG, G-FOURIER, G-TONE, G-SLOPE, G-A) are host arithmetic. Rulings 1 (item 2) and 5 bind G-BIT-P's form.

**The memory, assigned by the lead session for joining forks by concatenation** (2026-12-09): lane W holds pages 1206 to 1783,
the BARRINGTON extension X2 page 1784, SPEC_TRACE and its neighbour pages 950 to 1205. **D-W starts at page 1785, `$HEADDW =
0x6F90000`**, a fixed address. On this fork pages 950 to 1784 are unused and zero.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-FIRST-VIOLATION-ONLY, M-CONTROL-CANNOT-FAIL,
M-VOLUME-SCALE, M-HOMOG, M-LOOP-BLIND, M-IDLE-CALIBRATED-TIMEOUT.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's `--timeout` is a per-job limit, not a sensor (as amendment 7 section 10).
- **M-PLANT-OBS, M-PLANT-SECTOR.** Every plant of sections 7 and 8 names the script or the staked carrier it is read on and the
  sector where it is nonzero; the stake's plants keep the carriers and sectors the stake gives them.
- **M-CONTROL-CANNOT-FAIL.** G-BIT-P is a re-association read on pins of block size four (rulings 1 item 2 and 5): a commuted pair
  cannot fail, a re-association inside a sum of `2^10` terms is absorbed (ruling 5), and an exact sum cannot round differently under
  any association (section 11): the plant is read on TL at a non-dyadic `l`, the one tree that rounds at `f = 5`.
- **M-DEVICE-CLASS.** The device lane is held to the kernel's bits (XW6, G-BIT), never to a tolerance.
- **M-PROVENANCE-OVERREACH.** Every file and line cited names bytes at a commit, not which build ran.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.
- **M-VOLUME-SCALE.** Contacted by "lattice" and "cube": the cube is the reach of the history, `|D_a| <= h_f + pad`, no box.
- **M-HOMOG, M-LOOP-BLIND.** Contacted by "loop" (program loops over sites); no holonomy is read and no region is chosen.

witness: span_frame (the frame's 18 displacement slots, `{-1, 0, 1}^2 x {-1, +1}`, which W-1 moves by `m_f`)
witness: whole_hop_front (a frame whose hops are multiplied by a whole `m_f` has front `m_f`: the cube's reach `h_f = sum m_n`)
witness: frame_turn (frame `f` is read with orientation `r_f = (r_0 + f - 1) mod 3`)
witness: none (the rest is a kernel contract: its gates compare bits of the kernel, the referee and the device, and numbers against
the stake's closed forms; the stake carries the spine's witnesses)

## 0. What the lane is, and what stays host arithmetic

**Lane D-W** builds the coherent amplitude of a walker whose frame `n` moves it by `m_n d_n`, `d_n` one of the frame's 18 slots
(W-1), and reads from it the walker's law and its moments (W-2). The multipliers are an input list: `2^(n-1)` (P-SPREAD, the
doubling history), `3^(n-1)` (G-TRIPLE), or a plant's. **Host arithmetic** (RIPPLES-3's W-3, in Rust): `P(s)`, `Q(phi)`, `c_m`, `V`,
`V_tot`, `A_k`, `B_k`, `e`, the tones, the table lookup, the `s_*` fits, `A_W`, the Gamma closed forms, G-FIG's regeneration of the
TSV, and every bar, count and branch. W-SHARP's `A_W` is lane C's C-7 (amendment 7, section 2.6), on amendment 2's range.

## 1. Numbers and the binding order

As amendment 7 section 1: f64, no fused multiply-add, IEEE `sqrt`, no `v128`; every sum is the bound tree on the index order,
evaluated by the cascade; a complex sum is one tree per real component. Reused leaves, unchanged: lane D's `KTAB` (rule 0 the walk,
rule 1 the mover; a named table), `$sd_disp`, `$sd_kcopy`, `$sd_weight`; lane C's `$sc_m2mul`. **New leaves:** the cascade as
`$sdw_push(c, i, x)` and `$sdw_end(c, n)`, copies of lane D's `$sd_push` and `$sd_end` on D-W's own stack `$SDW_STACK = 0x6F90100`;
`$sdw_tcopy(t, r, i, dst)`. On the kernel a range's tree is one cascade, which equals its aligned block trees combined (amendment 7
section 1's split). The device's block trees are combined by the host through the kernel export `sxc_pairsum`, `PAIR` filled by
the host, one call per tree.

## 2. The recursion (W-1)

**Inputs.** A table source `t` (0: `KTAB` rule 0; 1: `KTAB` rule 1, the mover; 2: `TBLP`, G-UNITAL-P's planted table, kernel only);
a start orientation `r_0` in `{0, 1, 2}`; multipliers `m_1 .. m_F`, whole numbers, `F <= 8`, `m_1 = 1` for every staked history; a
pad `p` in `{0, 1}` (G-CONE, below). Frame `f` is read with orientation `r_f = (r_0 + f - 1) mod 3`.

**The table copy** `$sdw_tcopy(t, r, i, dst)`: `t = 0, 1` call `$sd_kcopy(0, t, r, i, dst)`; `t = 2` copies `TBLP[r][i]`. `TBLP` is
formed by `sxdw_table(2)`: for `r = 0` every one of the 8 f64 of every slot is `f64.mul(KTAB rule 0 entry, 0.999)`; for `r = 1, 2`
the `KTAB` rule 0 entries unchanged (one sub-step's spin rule of frame 0 scaled, which scales that frame's whole operator).

**The cube.** `h_f = m_1 + ... + m_f`; `A_f` is held on the cube `|D_a| <= h_f + p`, side `s_f = 2 (h_f + p) + 1`, entry index
`(D_0 + h_f + p) + s_f ((D_1 + h_f + p) + s_f (D_2 + h_f + p))`, each entry a `2 x 2` complex matrix of 8 f64 in lane D's order
(`M00.re, M00.im, M01.re, M01.im, M10.re, M10.im, M11.re, M11.im`).

**`A_1`**: zero, then the table's 18 slots of frame `r_1` at `D = m_1 d`.

**`A_f`, `f >= 2`**, at every site `D` of the cube in index order: the 18 sources `S_i = D - m_f d_i`, `d_i` the global displacement
of slot `i` of frame `r_f` (`$sd_disp`), slot order `i = 0 .. 17`. **The gather:** source `i` is `A_(f-1)(S_i)` when `|S_(i,a)| <=
h_(f-1) + p` on every axis, else the zero matrix; the 18 gathered matrices are copied into `GATH`. **The site leaf**
`$sdw_site(t, r, gath, out)`: for each slot `i`, the table entry is copied into `TCP` by `$sdw_tcopy`, and `M_i = TCP x GATH[i]` by
`$sc_m2mul` (the table on the left), written in place into `GATH[i]`; then for each of the 8 components the bound tree over `i` of
`M_i`'s component (`$sdw_push` to components 0 to 7, `$sdw_end`), written to `out`. This is lane D's `$sd_coh` with `D - d` replaced
by `D - m_f d`; its product is formed once per slot and its 8 components summed in 8 trees, which gives lane D's bits: lane D forms the
same product 8 times and keeps one component, and a zero source gives `+0` as lane D's literal `+0.0` does.

**Sizes.** Doubling (`m_n = 2^(n-1)`, `p = 0`): `h_f = 2^f - 1`, `s_6 = 127` (2,048,383 sites, 131,096,512 B), `s_7 = 255`
(16,581,375 sites, 1,061,208,000 B). Tripling (`m_n = 3^(n-1)`, `f <= 4`): `h_4 = 40`, `s_4 = 81`.

## 3. The law and its moments (W-2)

For a built `A_f` and a site range `[lo, lo + n)` in index order, with inputs `ydiv` (the divisor of `Y = D / ydiv`: `2^f` for the
doubling history), `l` (the block side for the leak: `3^j` for G-TRIPLE), and `reach` (G-CONE's bound, `2^f - 1`), the **terms leaf**
`$sdw_terms(m, d0, d1, d2, ydiv, l, reach, i)` forms, with `P = $sd_weight(m)` (`Tr[A (I/2) A^dagger]`), `y_a = f64(|d_a|) / ydiv`
(exact for a power-of-two divisor), `g_a = 1.0 - f64(|d_a|) / l`:
- `U = P`;
- `T1 = P ((y_0 + y_1) + y_2)`;
- `T2 = P (((y_0 y_1) + (y_0 y_2)) + (y_1 y_2))`;
- `T3 = P ((y_0 y_1) y_2)`;
- `TL = P ((g_0 g_1) g_2)` (lane D's `$sd_pctl` term);
- `TB = P` where `max_a |d_a| > reach`, else `+0`;

each pushed as term `i` of the range to components 8 to 13 (`$sdw_push`). The stake's `E_1 = sum T1`, `E_2 = sum T2`, `E_3 = sum T3`
(`E_k` as `RIPPLES3_STAKE.md`, "The digits"); `sum_D P_f(D) = sum U` (G-UNITAL); `p = 1.0 - sum TL` (G-TRIPLE); `sum TB` (G-CONE's
weight beyond the reach). Over the whole cube the trees are formed from block trees of aligned blocks of `2^b` sites combined by
`sxc_pairsum` (section 1's split): the same bits as one tree.

## 4. The device lane (W-4)

`crates/holon-gpu/s1x/sxdw.cu`, unit `sxdw`, built by `build.sh` with the leaves `$sdw_site`, `$sdw_terms`, `$sdw_push`, `$sdw_end`,
`$sdw_tcopy` and their callees translated by `translate.mjs --slot --slot-base 0x6F90000 --slot-bytes 0x4000`; only the loops, the
gathers and the launches by hand. Every bit rule of amendment 3 and section 5 of `SPEC_S1X.md` holds (`.rn`, no `fma`, gather only,
control flow per thread, guard flags). The device refuses `t = 2` (`TBLP` is no named table), as lane D's device refuses `KBLD`.
Slots are capped, as `sxd.cu` caps them, and threads take sites by a grid-stride loop.

- **Mode `step`:** two device buffers of `s_7^3` entries; for `f = 1 .. F` a launch over the sites of `A_f`: each thread gathers a
  site's 18 sources from the previous buffer into its slot's `GATH` (zero where outside), calls the site leaf, writes `out` to the
  next buffer.
- **Mode `mom`:** one thread per aligned block of `2^b` sites (`b <= 10`): the terms leaf on each site, the six block trees; the
  host combines them through `sxc_pairsum`.
- **The production run at `f = 7`** is audited as `SPEC_S1X` section 9: every block `r = s0 + 1009 i` is recomputed on the kernel by
  `sxdw_mom_next` on the built `A_6` and compared in bits; one difference voids the run.

## 5. Exports and memory

**Exports** (kernel), integers as i32, values as f64: `sxdw_init()`; `sxdw_refusals() -> i32`; `sxdw_mult(i: i32, m: i32) -> i32`
(`i` in `1 .. 8`, `m` in `1 .. 2^20`); `sxdw_r0(r: i32) -> i32`; `sxdw_pad(p: i32) -> i32`; `sxdw_table(t: i32) -> i32`
(`t = 2` builds `TBLP`); `sxdw_build(F: i32) -> i32` (builds `A_1 .. A_F`; refused if `s_F^3` entries exceed a buffer);
`sxdw_site(f: i32, site: i32) -> i32` (one site of `A_f` from the built `A_(f-1)`, `f` in `{2 .. F + 1}` with `A_(f-1)` built, into
`OUT`); `sxdw_mom(f: i32, lo: i32, n: i32, ydiv: f64, l: f64, reach: i32) -> i32` (the six trees into `OUTM`; `f` in `{F - 1, F}`);
`sxdw_mom_next(lo: i32, n: i32, ydiv: f64, l: f64, reach: i32) -> i32` (the six trees over sites `[lo, lo + n)` of `A_(F + 1)`, each
site formed by `$sdw_site` from the built `A_F`, not stored); `sxdw_digest(f: i32) -> i64` (FNV-1a 64 over each f64's
little-endian bytes, in component then index order, of `A_f`, `f` in `{F - 1, F}`).

**Refusals** (the refusal value, and one more in `sxdw_refusals`): `i` outside `1 .. 8`; `m` outside `1 .. 2^20`; `r_0` outside
`{0, 1, 2}`; `p` outside `{0, 1}`; `t` outside `{0, 1, 2}`; a buffer overflow; `f` outside its set; `lo < 0` or `lo + n` past the
cube; `ydiv <= 0`; `l < 1`; on the device also `t = 2` and `b > 10`.

**Memory**, from `$HEADDW = 0x6F90000` (page 1785):

| offset | size | name |
|---|---|---|
| `0x0` | `0x100` | header: i32 `ready`, `refusals`, `built_F`, `r0`, `t`, `pad`; multipliers `MULT` (8 i64 at `0x40`); `OUTM` (6 f64 at `0xC0`) |
| `0x100` | `0x1C00` | `STACK` (`$SDW_STACK`): 14 components (8 for W-1, 6 for W-2) x 64 f64 |
| `0x1D00` | `0x480` | `GATH`: 18 matrices of 8 f64 |
| `0x2180` | `0x40` | `OUT`: one matrix |
| `0x21C0` | `0x40` | `TCP`: the table copy |
| `0x2200` | `0xD80` | `TBLP`: 3 x 18 x 8 f64 (kernel only) |
| `0x4000` | `0x7D10000` | `BUF0`: up to `s_6^3` entries (2,049,024) |
| `0x7D14000` | `0x7D10000` | `BUF1` |

D-W ends at `0x6F90000 + 0xFA24000 = 0x169B4000`, 5787.25 pages: **`(memory 5788 5788)`** on this fork (pages 950 to 1784 unused
and zero). `A_f` lies in `BUF[(f - 1) mod 2]`. The device slot is `0x4000` bytes from the base (header, `STACK`, `GATH`, `OUT`,
`TCP`; `TBLP` is not read on the device).

## 6. The referee and the host

`holon-unify/src/ripples_dw.rs`, std only (no transcendental enters W-1 or W-2): `build(table, mults, r0, pad, F) -> Vec<Vec<M2>>`,
`site(...)`, `terms(...)`, `moments(..., lo, n, ydiv, l, reach) -> [f64; 6]`, `moments_next(...)`, `planted_table()`, `digest(...)`,
each in the operation order of sections 2 and 3; it calls `ripples_d` with the table, `coherent(&kernel_table(0), n)` and
`leak(&kernel_table(0), j, 3)`. `holon-kernel-ref/examples/pindw.rs` writes `engine/kernel/pinsdw.json`; the host is
`holon-kernel-ref/examples/ripples3_host.rs` (W-3, gates and branches), reading the lane's outputs as bits after the referee's replay
of every call (as RIPPLES-1 amendment 3 item 9 and RIPPLES-2 amendment 1 item 5 bind for lanes C and D).

## 7. The stake's gates, mapped to code

| gate | lane calls | host | bar (the stake's) |
|---|---|---|---|
| G-UNITAL | doubling, `F = 6` (kernel) and `7` (device); `sum U` at `f = 1 .. 7` | `|sum U - 1|` | `1e-12` |
| G-CONE | doubling with `p = 1`, `F = 5` (kernel): `sum TB` at `f = 1 .. 5` with `reach = 2^f - 1`, the padded shell tested; on the unpadded production cube TB is `+0` by the cube's extent | `sum TB = 0.0` | EXACT |
| G-MOVER | `t = 1`, doubling, `F = 6`; the moments | `E_1 = 3(1 - 2^-f)`, `E_2 = 3(1 - 2^-f)^2`, `E_3 = (1 - 2^-f)^3` | `1e-12` |
| G-TRIPLE | `m_n = 3^(n-1)`, `r_0 = 0`, `F = 4`; `mom` with `l = 3^j` at `f = j` | `p = 1 - sum TL` against lane D's `p_j`, re-taken on this kernel through `sxd_batch` fn 2 and first checked equal in bits to `raw_p.tsv` (`5768bf2f`) | `1e-12` |
| G-SYM | doubling at `r_0 = 1` and `2`, `F = 6` | the moments against `r_0 = 0` | `1e-12` |
| G-CONV | the moments at `f = 1 .. 7` | the stake's envelope | as staked |
| G-KERNEL | RIPPLES-2's, on lane D's `KTAB` in this kernel | as RIPPLES-2 | as RIPPLES-2 |
| G-BIT | device against kernel: `sxdw_digest` of `A_f`, `f <= 6`, in full; the first `2^20` sites of `A_7` (kernel `sxdw_site` on the built `A_6`); `mom` block trees at `b = 10` over every `f <= 6` in full and over the first `2^20` sites of `f = 7` against `sxdw_mom_next`; ruling 5's pins: `mom` at `f = 5`, `ydiv = 32`, `reach = 31`, `l = 243`, block trees at `b = 10` and at `b = 2` over two aligned ranges of `2^10` sites, the first and the one from index `124,928` (holding the cube's centre, `125,023`) | the referee's count, per tree and range, of the 256 groups that round differently, printed before the plant runs (U, T1, T2, T3, TB are exact at `f <= 5`: their counts are zero and they are printed as outside the sector; the sector is TL) | EXACT |

**The stake's plants**, each by input unless said:
- G-UNITAL-P `t = 2` on the kernel (sector: every `f`; at `r_0 = 0`, `sum U = 0.999^(2k)`, `k` the count of frame-0 steps);
- G-CONE-P `m_3 = 8`, `F = 5`, kernel (sector `f >= 3`, nonzero beyond the reach);
- G-MOVER-P `t = 1` with `m_3 = 5`, `F = 5`, kernel (sector `f >= 3`);
- G-TRIPLE-P `m_2 = 2` in the tripling list (sector `j = 2 .. 4`);
- G-SYM-P a one-line copy of `$sdw_terms` with `T1 = P (((1.1 * y_0) + y_1) + y_2)`, kernel, `r_0 = 0, 1, 2`, `f = 1 .. 6` (sector:
  every `f`, where `E[|Y_0|]` depends on `r_0`: the top frame's double-hop axis turns with `r_0`);
- G-CONV-P host, as staked;
- G-KERNEL-P as RIPPLES-2;
- G-BIT-P a planted copy of the device text whose `mom` tree combines every aligned group of four in both ruling-5 ranges of `f = 5`
  as `(s0 + (s1 + s2)) + s3`: it must turn G-BIT red on an added `b = 2` pin of every tree and range whose count is not zero.

## 8. The contract's own gates and plants

| gate | what | bar |
|---|---|---|
| XW0 | **the join**: every earlier pin and table of lanes M, R, C, D and TS byte-identical when regenerated on this kernel (the scripts XC4, XD4, the TS and lane M and R gate scripts, the page count they assert moved from `950` to `5788`); no import, no `memory.grow`, `(memory 5788 5788)` before and after | EXACT |
| XW1 | every pin of `pinsdw.json` from the kernel equals the referee's (kernel mode): the digests of `A_f` for doubling `f <= 6`, tripling `f <= 4`, unit multipliers `f <= 6`, the mover, `r_0 = 1, 2`, `p = 1`, `TBLP`; the moments on the mover, the tripling list, unit multipliers and the off-point list `m = (1, 3, 5, 7, 9, 11)` at `r_0 = 0, 1, 2` (the doubling history enters XW1 by digests only; its moments first appear in the step-4 reads file committed alone); `sxdw_site` at 4096 sites per pinned `A_f` (L1's generator, seed `0x5358_2026`, restarted); `sxdw_mom_next` on the off-point list; the refusals | EXACT |
| XW2 | the referee's own: `build` with every `m_n = 1` equals `ripples_d::coherent(&kernel_table(0), n)` in bits for `n <= 6`; the tripling `p_j` from `moments` equals `ripples_d::leak(&kernel_table(0), j, 3)` within `1e-12` | EXACT; `1e-12` |
| XW6 | the device: every pin from the device equals the kernel's at three launch shapes (blocks of 64, 256, 1024; grids of 1, 127, the largest), `mom` records split over 1, 2 and 5 launches and blocks of mixed `b`, twice; the PTX gate; zero guard flags | EXACT |

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| XW-P1 | the site leaf multiplying `GATH[i] x TCP` (right in place of left) | XW1 | every pinned site where `A_f(D) != A_f(D)^dagger` (`KTAB` is Hermitian, so the plant gives the adjoint; 140 of 196 such sites at tripling `f = 2`); the mover's pins are blind to it |
| XW-P2 | the gather taking `D + m_f d` in place of `D - m_f d` | XW1 | every `f >= 2` (`A_r(-d) != A_r(d)` on all 14 nonzero slots of each frame; the mover's pins move) |
| XW-P3 | an import; a `memory.grow` in a dead function | XW0 | the module |
| XW-P4 | the device built with `-fmad=true` | XW6 (the PTX gate's fused-instruction count) | the PTX; bits move only in `TBLP`'s products, T3 at `f >= 6`, T2 at `f = 7`, and TL |
| XW-P5 | the device's `step` reading the next buffer in place of the previous one | XW6 | every `f >= 2` |

## 9. Outcomes, per lane

(d) not certified: XW0, XW1, XW2 red, or a plant of those missed; no staked read. (c) the kernel certified, the device not: XW6 or
G-BIT red, or XW-P4, XW-P5 or G-BIT-P missed; RIPPLES-3's reads at `f = 7` wait (the kernel holds `f <= 6`). (a) certified with the
device: every gate green and every plant caught.

## 10. The build, in certified steps

Every build and run through the scheduler, low priority, `--peak` at the measured need:
`~/.local/bin/grace-sched run --owner holon --kind "ripples3 D-W <step>" --peak <GB> --priority low --timeout <s> --wait 86400 -- env
RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/tgt-ripples-reads CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice -n 19
cargo <build|run> --release -p <crate> ...`; device runs `engine/kernel/gate_s1x/gpu_run.sh bit "ripples3 D-W <step>" <timeout> --
<cmd>` (the lock, 75 C to start, 83 C stop, the run's whole process group), the lock held for device work only; CPU work at most 4
threads, `nice -n 19`, and at most 2 while a device run holds or waits on the lock.

| step | builds | certified by | committed at its green boundary |
|---|---|---|---|
| 1 | `ripples_dw.rs`, `pindw.rs` | XW2 | the referee and its pins |
| 2 | `src/d9_doublex.wat`, `00_memory.wat` to `(memory 5788 5788)`, every page assertion moved; `gatedw.mjs` | XW0, XW1; XW-P1, XW-P2, XW-P3 | the fragment, `kernel.wasm` digest |
| 3 | `sxdw.cu`, its `build.sh` unit | XW6, the PTX gate; XW-P4, XW-P5 | the device text, the lane's letter in `S1X_RESULTS.md` |
| 4 | RIPPLES-3's gates (section 7), each with its plant | the stake | `conformance/omega/ripples3_runs/gates/` |

**The reads, each once** (RIPPLES-3's order of work, step 5): the moments at `f = 1 .. 7` as raw bits, committed alone before the
host reads them; then the host once, every branch in `RIPPLES3_RESULTS.md`.

## 11. Arithmetic this draft rests on

The sizes of section 2 (`s_f`, sites, bytes) and the memory end of section 5, by hand, checked by the review. The review's finding,
by the tables' structure: every operation of W-1 is exact for `KTAB` tables (entries of `A_f` are multiples of `2^(-3f)` of modulus
at most 1; the 18-term partial sums have numerators below `18 x 2^21 < 2^26` at `f = 7`), so `sum U` is exactly `1.0` for `f <= 7`; in
W-2, `P` is a multiple of `2^-(6f + 1)`, U, T1, T2, T3 and TB are exact at `f <= 5`, T3 can round from `f = 6`, T2 from `f = 7`, TL
whenever `l` is not a power of two. No amplitude, moment or leak of the doubling walk was formed.

## 12. Disclosure

Read while drafting: `RIPPLES3_STAKE.md` in full; `SPEC_S1X_AMEND7.md` sections 0 to 12; `d7_digitx.wat` (`$sd_coh`, `$sd_pctl`,
`$sd_weight`, the header); `ripples_d.rs` (`coherent`, `p_ctl`); rulings 1 to 5; the lead session's page assignment of
2026-12-09; this amendment's blind review and its checks on `KTAB` alone. Seen from this line's runs, none of them a read of
RIPPLES-3: RIPPLES-2's raw `p_1 .. p_5` (`5768bf2f`), which G-TRIPLE compares against.
