# SPEC_S1X amendment 9: lane D-W, the doubling extension of the digit lane, for RIPPLES-3

DRAFT 2026-12-09, on branch `omega/ripples-reads` (from `kernel/ripples-lanes` at `4978dce7`, the 950-page kernel `60a46681...`
with lanes C and D certified (a)). To be committed alone, reviewed once blind, audited, and frozen alone before D-W's first build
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
M-VOLUME-SCALE, M-HOMOG, M-LOOP-BLIND.
- **M-PLANT-OBS, M-PLANT-SECTOR.** Every plant of sections 7 and 8 names the script or the staked carrier it is read on and the
  sector where it is nonzero; the stake's plants keep the carriers and sectors the stake gives them.
- **M-CONTROL-CANNOT-FAIL.** G-BIT-P is a re-association read on pins of block size four (rulings 1 item 2 and 5): a commuted pair
  cannot fail, and a re-association inside a sum of `2^10` terms is absorbed (ruling 5's finding).
- **M-DEVICE-CLASS.** The device lane is held to the kernel's bits (XW6, G-BIT), never to a tolerance.
- **M-PROVENANCE-OVERREACH.** Every file and line cited names bytes at a commit, not which build ran.
- **M-FIRST-VIOLATION-ONLY.** Every gate prints every red row.
- **M-VOLUME-SCALE.** Contacted by "lattice" and "cube": the cube is the reach of the history, `|D_a| <= h_f`, exactly, no box.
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
rule 1 the mover), `$sd_disp`, `$sd_kcopy`, `$sd_weight`; lane C's `$sc_m2mul`, the cascade (`$sc_push`, `$sc_end` on D-W's own
stack); `$sc_pairsum` for combining block trees (amendment 7, section 1's split).

## 2. The recursion (W-1)

**Inputs.** A table source `t` (0: `KTAB` rule 0; 1: `KTAB` rule 1, the mover; 2: `TBLP`, G-UNITAL-P's planted table, section 7);
a start orientation `r_0` in `{0, 1, 2}`; multipliers `m_1 .. m_F`, whole numbers, `F <= 8`, `m_1 = 1` for every staked history.
Frame `f` is read with orientation `r_f = (r_0 + f - 1) mod 3`.

**The cube.** `h_f = m_1 + ... + m_f`; `A_f` is held on the cube `|D_a| <= h_f`, side `s_f = 2 h_f + 1`, entry index
`(D_0 + h_f) + s_f ((D_1 + h_f) + s_f (D_2 + h_f))`, each entry a `2 x 2` complex matrix of 8 f64 in lane D's order (`M00.re,
M00.im, M01.re, M01.im, M10.re, M10.im, M11.re, M11.im`).

**`A_1`**: zero, then the table's 18 slots of frame `r_1` at `D = m_1 d` (lane D's `A^(1)`, generalised by `m_1`).

**`A_f`, `f >= 2`**, at every site `D` of the cube in index order: the 18 sources `S_i = D - m_f d_i`, `d_i` the global displacement
of slot `i` of frame `r_f` (`$sd_disp`), in slot order `i = 0 .. 17`. **The gather:** source `i` is `A_(f-1)(S_i)` when `|S_(i,a)| <=
h_(f-1)` on every axis, else the zero matrix; the 18 gathered matrices are copied into `GATH` (section 5). **The site leaf**
`$sdw_site(r, GATH, OUT)`: for each slot `i`, `M_i = table_r(i) A_(f-1)(S_i)` by `$sc_m2mul` (the table's matrix on the left; the
zero matrix gives `+0` products); for each of the 8 components, the bound tree over `i` of `M_i`'s component; written to `OUT`.
This is lane D's `$sd_coh` with `D - d` replaced by `D - m_f d`; its product is formed once per slot and its 8 components summed in
8 trees, which gives the same bits as lane D's per-component products.

**Sizes.** Doubling (`m_n = 2^(n-1)`): `h_f = 2^f - 1`, `s_6 = 127` (2,048,383 sites, 131,096,512 B), `s_7 = 255` (16,581,375 sites,
1,061,208,000 B). Tripling (`m_n = 3^(n-1)`, `f <= 4`): `h_4 = 40`, `s_4 = 81`.

## 3. The law and its moments (W-2)

For a built `A_f` and a site range `[lo, lo + n)` in index order, with inputs `Ydiv` (the divisor of `Y = D / Ydiv`: `2^f` for the
doubling history), `l` (the block side for the leak: `3^j` for G-TRIPLE), and `reach` (G-CONE's bound, `2^f - 1`), the **terms leaf**
`$sdw_terms(A_f(D), D, Ydiv, l, reach)` forms, with `P = $sd_weight(A_f(D))` (`Tr[A (I/2) A^dagger]`), `y_a = f64(|D_a|) / Ydiv`
(exact for a power-of-two divisor), `g_a = 1.0 - f64(|D_a|) / f64(l)`:
- `U = P`;
- `T1 = P ((y_0 + y_1) + y_2)`;
- `T2 = P (((y_0 y_1) + (y_0 y_2)) + (y_1 y_2))`;
- `T3 = P ((y_0 y_1) y_2)`;
- `TL = P ((g_0 g_1) g_2)` (lane D's `$sd_pctl` term);
- `TB = P` where `max_a |D_a| > reach`, else `+0`.

Each pushed to its own tree in site order; the export returns the six trees of the range. The stake's `E_1 = sum T1`, `E_2 = sum
T2`, `E_3 = sum T3` (`E_k` as `RIPPLES3_STAKE.md`, "The digits"), `sum_D P_f(D) = sum U` (G-UNITAL), `p = 1.0 - sum TL` (G-TRIPLE),
`sum TB` (G-CONE's weight beyond the reach). Over the whole cube the trees are formed from block trees of aligned blocks of `2^b`
sites combined by `$sc_pairsum` (section 1's split): the same bits as one tree.

## 4. The device lane (W-4)

`crates/holon-gpu/s1x/sxdw.cu`, unit `sxdw`, built by `build.sh` with the leaves `$sdw_site`, `$sdw_terms` and their callees
translated by `translate.mjs --slot --slot-base 0x6F90000 --slot-bytes 0x4000`; only the loops, the gathers and the launches by
hand. Every bit rule of amendment 3 and section 5 of `SPEC_S1X.md` holds (`.rn`, no `fma`, gather only, control flow per thread,
guard flags). **Mode `step`:** two device buffers of `s_7^3` entries; for `f = 1 .. F` a launch with one thread per site of `A_f`:
the thread gathers its 18 sources from the previous buffer into its slot's `GATH` (zero where outside), calls the site leaf, writes
`OUT` to the next buffer. **Mode `mom`:** one thread per aligned block of `2^b` sites (`b <= 10`), the terms leaf on each site, the
six block trees; the host combines them with the kernel's `sxc_pairsum`. The tables (`KTAB`, `TBLP`) are read through amendment 2's
table row. D-W's device runs `f <= 7` for the doubling history; the kernel runs `f <= 6` (section 6).

## 5. Exports and memory

**Exports** (kernel): `sxdw_init()`; `sxdw_refusals() -> i32`; `sxdw_mult(i, m) -> i32` (`i` in `1 .. 8`, `m` in `1 .. 2^20`);
`sxdw_r0(r) -> i32`; `sxdw_table(t) -> i32` (`t = 2` builds `TBLP`); `sxdw_build(F) -> i32` (builds `A_1 .. A_F` in `BUF0`, `BUF1`;
refused if `s_F^3` entries exceed a buffer); `sxdw_site(f, site) -> i32` (one site of `A_f` from the built `A_(f-1)`, into `OUT`);
`sxdw_mom(f, lo, n, Ydiv, l, reach) -> i32` (the six trees into `OUTM`; `f` the built `F`); `sxdw_digest(f) -> i64` (FNV-1a 64
over `A_f`'s entries' bits in index order, for the pins).

**Memory**, from `$HEADDW = 0x6F90000` (page 1785):

| offset | size | name |
|---|---|---|
| `0x0` | `0x100` | header: i32 `ready`, `refusals`, `built_F`, `r0`, `t`; multipliers `MULT` (8 i64 at `0x40`); `OUTM` (6 f64 at `0xC0`) |
| `0x100` | `0x1C00` | `STACK`: 14 components (8 for W-1, 6 for W-2) x 64 f64 |
| `0x1D00` | `0x480` | `GATH`: 18 matrices of 8 f64 |
| `0x2180` | `0x40` | `OUT`: one matrix |
| `0x2200` | `0x1B00` | `TBLP`: 3 x 18 x 8 f64 |
| `0x4000` | `0x7D10000` | `BUF0`: up to `s_6^3` entries |
| `0x7D14000` | `0x7D10000` | `BUF1` |

D-W ends at `0x6F90000 + 0xFA24000 = 0x169B4000`: **`(memory 5788 5788)`** on this fork (pages 950 to 1784 unused and zero).
`A_f` lies in `BUF[(f - 1) mod 2]`. The device slot is `0x4000` bytes from the base (header, `STACK`, `GATH`, `OUT`, `TBLP`).

## 6. The referee and the host

`holon-unify/src/ripples_dw.rs`, std only, against amendment 7's `Tx` (no transcendental enters W-1 or W-2): `build(table, mults, r0,
F) -> Vec<Vec<M2>>`, `site(...)`, `terms(...)`, `moments(..., lo, n, ydiv, l, reach) -> [f64; 6]`, `planted_table()`, `digest(...)`,
each in the operation order of sections 2 and 3. `holon-kernel-ref/examples/pindw.rs` writes `engine/kernel/pinsdw.json`; the host
is `holon-kernel-ref/examples/ripples3_host.rs` (W-3, gates and branches), reading the lane's outputs as bits after the referee's
replay of every call (as RIPPLES-1 amendment 3 item 9 and RIPPLES-2 amendment 1 item 5 bind for lanes C and D).

## 7. The stake's gates, mapped to code

| gate | lane calls | host | bar (the stake's) |
|---|---|---|---|
| G-UNITAL | `sxdw_build` doubling, `F = 6` (kernel) and `7` (device); `mom` with `sum U` at `f = 1 .. 7` | `|sum U - 1|` | `1e-12` |
| G-CONE | `mom` `TB` with `reach = 2^f - 1` | `sum TB = 0.0` | EXACT |
| G-MOVER | `t = 1`, doubling; `mom` | `E_1 = 3(1 - 2^-f)`, `E_2 = 3(1 - 2^-f)^2`, `E_3 = (1 - 2^-f)^3` | `1e-12` |
| G-TRIPLE | `m_n = 3^(n-1)`, `F = 4`; `mom` with `l = 3^j` at `f = j` | `p = 1 - sum TL` against lane D's `p_j` (RIPPLES-2's raw bits, `5768bf2f`) | `1e-12` |
| G-SYM | doubling at `r_0 = 1` and `2` | the moments against `r_0 = 0` | `1e-12` |
| G-CONV | the moments at `f = 1 .. 7` | the stake's envelope | as staked |
| G-KERNEL | RIPPLES-2's, on lane D's `KTAB` in this kernel | as RIPPLES-2 | as RIPPLES-2 |
| G-BIT | device against kernel: `sxdw_digest` of `A_f`, `f <= 6`, in full; the first `2^20` sites of `A_7` (kernel `sxdw_site` on the built `A_6`); `mom`'s block trees at `b = 10` and at `b = 2` over the first `2^10` sites of `f = 5` (ruling 5) | none | EXACT |

**The stake's plants**, each by input unless said: G-UNITAL-P `t = 2` (`TBLP`: `KTAB` rule 0 with every entry of frame orientation
0 multiplied by `0.999`, one sub-step's spin rule of that frame scaled: every `f` whose frames include orientation 0, nonzero there);
G-CONE-P `m_3 = 8`; G-MOVER-P `t = 1` with `m_3 = 5`; G-TRIPLE-P `m_2 = 2` in the tripling list; G-SYM-P host (`1.1 |Y_1|` in
`E_1`); G-CONV-P host; G-KERNEL-P as RIPPLES-2; G-BIT-P a planted copy of the device text whose `mom` tree combines every aligned
group of four among the first `2^10` sites of `f = 5` as `(s0 + (s1 + s2)) + s3` (rulings 1 item 2 and 5): it must turn G-BIT red on
an added `b = 2` pin whenever the referee's count of differently rounding groups there is not zero, and that count is printed.

## 8. The contract's own gates and plants

| gate | what | bar |
|---|---|---|
| XW0 | **the join**: every earlier pin and table of lanes M, R, C, D and TS byte-identical when regenerated on this kernel (the scripts XC4, XD4, the TS and lane M and R gate scripts, with the page count asserted moved from `950` to `5788`); no import, no `memory.grow`, `(memory 5788 5788)` before and after | EXACT |
| XW1 | every pin of `pinsdw.json` from the kernel equals the referee's (kernel mode): the digests of `A_f` for doubling `f <= 6`, tripling `f <= 4`, the mover, `r_0 = 1, 2`, `TBLP`; the moments at every `f`; `sxdw_site` at drawn sites; the refusals | EXACT |
| XW2 | the referee's own: `build` with every `m_n = 1` equals lane D's `coherent(n)` (`ripples_d.rs`) in bits for `n <= 6`; the tripling `p_j` from `moments` equals `ripples_d::leak(j, 3)` within `1e-12` (the stake's G-TRIPLE, on the referee) | EXACT; `1e-12` |
| XW6 | the device: every pin from the device equals the kernel's at three launch shapes, twice; the PTX gate; zero guard flags | EXACT |

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| XW-P1 | the site leaf multiplying `A_(f-1)(S_i) table_r(i)` (right in place of left) | XW1 | every site with two non-commuting factors (ruling 4's lesson: XW1 reads the digests of the products, not their weights) |
| XW-P2 | the gather taking `D + m_f d` in place of `D - m_f d` | XW1 | every site whose sources are not symmetric |
| XW-P3 | an import; a `memory.grow` in a dead function | XW0 | the module |
| XW-P4 | the device built with `-fmad=true` | XW6 | every `cmul` |
| XW-P5 | the device's `step` reading the next buffer in place of the previous one | XW6 | every `f >= 2` |

## 9. Outcomes, per lane

(d) not certified: XW0, XW1, XW2 red, or a plant of those missed; no staked read. (c) the kernel certified, the device not: XW6 or
G-BIT red, or XW-P4, XW-P5 or G-BIT-P missed; RIPPLES-3's reads at `f = 7` wait (the kernel holds `f <= 6`). (a) certified with the
device: every gate green and every plant caught.

## 10. The build, in certified steps

Every build and run through the scheduler, low priority, `--peak` at the measured need; device runs through
`engine/kernel/gate_s1x/gpu_run.sh` (the lock, 75 C to start, 83 C stop); CPU work at most 4 threads, `nice -n 19`, and at most 2
while a device run holds or waits on the lock.

| step | builds | certified by | committed at its green boundary |
|---|---|---|---|
| 1 | `ripples_dw.rs`, `pindw.rs` | XW2 | the referee and its pins |
| 2 | `src/d9_doublex.wat`, `00_memory.wat` to `(memory 5788 5788)`, every page assertion moved; `gatedw.mjs` | XW0, XW1; XW-P1, XW-P2, XW-P3 | the fragment, `kernel.wasm` digest |
| 3 | `sxdw.cu`, its `build.sh` unit | XW6, the PTX gate; XW-P4, XW-P5 | the device text, the lane's letter in `S1X_RESULTS.md` |
| 4 | RIPPLES-3's gates (section 7), each with its plant | the stake | `conformance/omega/ripples3_runs/gates/` |

**The reads, each once** (RIPPLES-3's order of work, step 5): the moments at `f = 1 .. 7` as raw bits, committed alone before the
host reads them; then the host once, every branch in `RIPPLES3_RESULTS.md`.

## 11. Arithmetic this draft rests on

The sizes of section 2 (`s_f`, sites, bytes) and the memory end of section 5, by hand. No amplitude, moment or leak was formed.

## 12. Disclosure

Read while drafting: `RIPPLES3_STAKE.md` in full; `SPEC_S1X_AMEND7.md` sections 0 to 12; `d7_digitx.wat` (`$sd_coh`, `$sd_pctl`,
`$sd_weight`, the header); `ripples_d.rs` (`coherent`, `p_ctl`); rulings 1 to 5; the lead session's page assignment of
2026-12-09. Seen from this line's runs, none of them a read of RIPPLES-3: RIPPLES-2's raw `p_1 .. p_5` (`5768bf2f`), which G-TRIPLE
compares against.
