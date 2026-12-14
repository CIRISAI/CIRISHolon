# SPEC_S1X amendment R (DRAFT, not frozen, not built): lane R, the block lane

DRAFT 2026-12-07. Nothing here is frozen, written into the kernel, or run. It is bound only when the research lead freezes it,
and it is then committed alone before lane R's first build step. Its base is `SPEC_S1X.md` (frozen at `10ac1d5f`), appendix A,
sections A (a), A (c) and lane R's rows of the later sections. Amendment 1 (`d4e99e73`) applies to lane R as it does to lane M:
the speed gate is reported and decides no letter.

**The review file is gone.** `SPEC_S1X.md` names `open2/s1x_review/SPEC_S1X_REVIEW.md`. It is not in
`refs/bank/2026-12-07/kernel/spec-s1x`, not in the papers bank `e1cf541b` (that bank holds `SPEC_S1X_DRAFT.md`, byte-identical to
the frozen contract), and not on this machine's disk. The review's findings survive only as appendix A's summary, "Review
findings to be applied when each lane is bound". The ones addressed to lane R are applied below from that summary: B1, B4 (window
table: not lane R), B5, M3, M6, minor m8. The review's full arguments behind them are not available.

**Who uses it.** MOVING-READ-1's staked reads (`conformance/omega/MOVING_READ1_STAKE.md`, frozen; amendments 1 and 2; rulings),
whose referee is `moving_read.rs`. Campaign 131, BREAK-RANK-ONE-1 (`conformance/unify/BREAK_RANK_ONE1_STAKE.md`, frozen at
`13ffec5b`, on `origin/main` and `origin/unify/keystone1-read`), which names lane R as its kernel tier and asks for four things beyond appendix A's rows (its section "Carrier,
instrument and kernel tier", items 1 to 4). All four are carried here.

## 0. What lane R is

A plane read `x_1 + x_2 + x_3 = sigma (mod L)` is invariant under the translations with `t_1 + t_2 + t_3 = 0`. So a plane wave
`k` couples only to `k + q (1, 1, 1)`, `q = 2 pi m / L`, `m = 0 .. 2L - 1`. One such set is a **block**: `2L` momenta and two spin
components each, dimension `n = 4L`, a density matrix `n x n` complex. Lane R holds one block's matrices and applies the walk's
period (a `2 x 2` unitary `B_q` per momentum), channel C1 on the plane (or its placeless variants), the exact first-order
derivative of the channel, one Kraus branch on a vector, and the fidelity with a vector. Sizes: `L <= 32`, `n <= 128`.

**What stays host arithmetic** (ruling 2): the plane's `sigma` at every application (`Plane::sigma`, the front sums, campaign 131's
drift `floor(b / N)`); the order of reads and walks inside a period; `fidelity_series`' loop; `rate_fit`, `rates`, every
Richardson combination; the class vectors `psi_l`; the sector weight `W(t)`; every bar, count and branch.

## 1. Numbers and the binding order

All arithmetic f64, no fused multiply-add, IEEE `sqrt`, no `v128` (section 1 as frozen).

**The bound sources** (commit `0c74eddc`, the tip of `origin/omega/moving-read1-run`; pushed):

| file under `engine/crates/holon-closure/` | sha256 at `0c74eddc` | bound for |
|---|---|---|
| `src/moving_read.rs` | `b09054d68778834cd27048c5aaabb6bcf168ab37bdeea7a4612da2abcf391753` | `C`, `M2`, `m2_mul`, `m2_dag`, `m2_add`, `m2_scale`, `su2`, `pauli_dot`, `up_along`, `Carrier::subs`, `two_p`, `Block::{new, phi, pure, pure_vec, walk, read, read_deriv, fidelity, fidelity_vec, kraus_period_vec}`, `block_vec`. Equal to appendix A's recorded digest; unchanged since `dea7ff8d` |
| `src/held_reads.rs` | `4e24b0164e63e95b86b0ac24d0f4d278faae3567610a13bddb929d9a057bfb2d` | `rot`, `mul`, `beat_from_n`, `split_place_n`, `SUBS`, `CONE_BAR`, `dot3`. This is the version with `beat_from_n`, not lane M's (`b985a895…`): review B5, so it gets its own frozen crate |
| `src/bin/moving_read1.rs` | `4ebadd3469b4572111330aaa1f3cb62170ce1ade85a1ee0a6f3eb89dde3bd098` | the record's driver (stages `g0`, `gates`, `read-a`, `read-b`, `barx`), carrier X (`bad[0].1 /= 3.0`), G4's plant planes. **Changed since appendix A recorded it** (`e9320fbe…` at `dea7ff8d`) by `2e0f1ba4` (a type annotation), `54d98f99` (G2 under MOVING-READ-1 amendment 1) and `8c3b34b3` (read-a's box size, amendment 2). The record at `0c74eddc` ran the current file |
| `src/lib.rs`; `Cargo.toml`; `engine/Cargo.lock`; `engine/rust-toolchain.toml` | `285f8a32…`; `de84b107…`; `23de8316…`; `abaf1f54…` | the build |

The frozen crate is `engine/kernel/frozen/moving_read1/`: the three source files verbatim, a `lib.rs` with `held_reads` and
`moving_read` only, the driver as `examples/moving_read1.rs` (the same move as lane M's `drift1`), and `DIGESTS`. Campaign 131's
referee stage ("schedule with drift, two reads, `h/4`, sector weight", its stake's carrier section) is **not written**. It is bound
by digest in this amendment's frozen text once written, before any campaign 131 run, and it calls the bound functions unchanged.

**Transcendentals** (FG2, by a search of the two bound files):
- `sin`, `cos` in `rot` (through `beat_from_n`): argument `k_a size / 2`, or a fraction of it at a split place, with `k_a + q`.
  Over the campaigns' inputs `k` is on the `L` grid in `[0, 2 pi)`, `q < 4 pi` and `size <= 6` (V-C). So the largest argument is
  under `3 x 6 pi = 56.5`, below 64 for every `L`. Carrier X's sizes are no larger. A record that would pass an argument at or
  above 64 is refused (section 1's rule).
- `cos`, `sin` in `C::cis(-q sigma)` (`Block::phi`). Unreduced, the argument reaches `4 pi x 32 = 402`. **Review B1:** the kernel
  reduces it in integers. `sigma2 = 2 sigma` must be an integer, else the call is refused; the kernel takes
  `cis(-2 pi ((m sigma2) mod 2L) / (2L))` by `l1_sincos`. This is entry (5) of the modes' closed list. The referee's platform
  mode keeps the instrument's unreduced `cis`; its kernel mode reduces as the kernel does.
- `exp(-h)` in `two_p` and the placeless channels: the kernel's S4 `$a_exp`, entry (1) of the closed list for this lane. The
  referee's kernel mode calls the same.
- `sqrt` in `phi` (`sqrt f`), `read` (`sqrt(1 - 2p)`), `kraus_period_vec` (`sqrt(2p)`), `up_along`: IEEE.
- `ln` only in `rate_fit`, which is host arithmetic.

**Data-dependent branches:** `split_place_n` (`1e-12`); `up_along` (`n[2] > -0.5`); `band_plus` (`CONE_BAR`). Also the skip of a
zero factor in `read_deriv`'s `mm` (`xv == 0`) and in `fidelity_vec` (`psi[i] == 0`); a skipped product is `+-0` into a sum that
starts at `+0`, so the kernel skips exactly where the instrument does. XR2 (b) compares branch-free reads at a branch, as section
8 does.

## 2. The functions

The kernel holds one block. The host writes its inputs as bits and calls:

| export | instrument | what |
|---|---|---|
| `sxr_subs(n) -> i32` | `Carrier::subs` (host builds the list) | declares `SUBS[0 .. n)`, `n <= 45`, each `(axis as f64, size)`. Beat P from a start, the frame, V-C, and **carrier X** (campaign 131 item 3) are lists the host writes; refused where an axis is not 0, 1, 2, a size is not finite and positive, or `n` is out of range |
| `sxr_block(L, k0, k1, k2, place, n0, n1, n2) -> i32` | `Block::new` (`beat_from_n`, `su2`, `pauli_dot`) | `B_q` at each `q = 2 pi m / L`, `m = 0 .. 2L - 1`, the period from `place` to `place`; `s_n` for the read axis `n`. Refused where `L` is not an integer in `[1, 32]`, an input is not finite, or a sine argument fails section 1's check |
| `sxr_pure() -> i32` | `Block::pure_vec` | `RHO <- VEC VEC^dag` (`VEC` written by the host: `block_vec`, a class vector, a drawn state) |
| `sxr_walk()` | `Block::walk` | `rho_ij <- (B_i rho_ij) B_j^dag`, `i` then `j` rising |
| `sxr_read(ch, sigma2, h) -> i32` | `Block::read` | `ch` 0: channel A on the plane at `sigma = sigma2 / 2` through `phi`; 1: `Global`; 2: `Diluted`. `sigma2` **is handed in at every call** (campaign 131 item 1). **The host may call it any number of times between walks** (item 2: D8's two reads at one place, then the walk). Refused where `sigma2` is not an integer in `[0, 2L)`, `h` is not finite or is negative, or `ch` is not 0 to 2 |
| `sxr_fid() -> f64` | `Block::fidelity_vec` | `<VEC| RHO |VEC>` |
| `sxr_deriv(ch, sigma2) -> i32` | `Block::read_deriv` | `OUT <- dR/d(2p)` at `p = 0` applied to `RHO`, exactly; `ch`, `sigma2` as `sxr_read` |
| `sxr_branch(i, sigma2, h) -> i32` | `Block::kraus_period_vec` | `VEC <- (walk)(K_i at sigma) VEC`, `i` in `{0, 1}` |
| `sxr_rho_digest() -> i64`, `sxr_out_digest() -> i64` | none (FNV-1a 64 over the bits) | for the scripts |
| `sx_refusals()` | | as lane M |

The `h/4` series (item 4) is a parameter. The sector weight `W(t) = sum_r <r, u_r| rho |r, u_r>` is three `sxr_fid` calls with
`VEC` rewritten, summed by the host.

**One name, one instrument function** (section 2's rule): `sxr_pure` is `pure_vec`, not `pure`; the host forms `block_vec`.

## 3. Memory and header

`$HEADR = 0x1FC0000`, directly above lane M's region (page 508). Lane R takes `0x110000` bytes, pages 508 to 524:
**`(memory 525 525)`**, the largest any joined SPEC asks for.

| offset from `HEADR` | size | name |
|---|---|---|
| `0` | 64 | header: `ready`, `refusals_r`, `L`, `nq`, `n`, `nsubs`, `place`, `block_ok`, the read axis (3 f64) |
| `0x100` | 45 x 16 | `SUBS` |
| `0x1000` | 64 x 64 | `BQ` (`B_q`, row-major complex) |
| `0x2000` | 64 x 16 | `PHI` |
| `0x3000` | 128 x 16 | `VEC` |
| `0x4000`, `0x5000` | 2 x 128 x 16 each | `A`, `BM` (the read's contractions) |
| `0x10000` | 128 x 128 x 16 | `RHO` |
| `0x50000` | same | `OUT` (`sxr_deriv`) |
| `0x90000`, `0xD0000` | same | `T1`, `T2` (`read_deriv`'s products, in the instrument's order) |

`read_deriv` forms `P rho`, `rho P`, `P S`, `S P` and `(P S rho) S P` as the instrument does, each a sum over `k` rising with the
zero-factor skip. The kernel keeps the same sums in `T1`, `T2`, `OUT` and does not hold the instrument's seven `n x n` matrices at
once.

## 4. The referee and the host

`holon-kernel-ref/src/walkr/`: the bound functions moved source for source with `Mode { Platform, Kernel }`. Kernel mode differs in
closed-list entries (1) (`sin`, `cos`, `exp`) and (5) (`phi`'s integer reduction) only. `examples/pinr.rs` writes `pinsr.json` and
`d5_table_s1x_r.wat`. `examples/gater_ref.rs` runs XR2 (a) and XR3(0). The host is the frozen driver's arithmetic for MOVING-READ-1,
and campaign 131's referee stage plus its Node host.

## 5. The device lane

**The research lead's decision (2026-12-07): lane R's device text is translated whole, with one row added to section 5's table.**
Ruling 5 says the device text is translated; a hand-written device loop over terms would need its own bit proof. So
`sxr_walk`, `sxr_read`, `sxr_deriv`, `sxr_fid` and `sxr_branch` are translated from the fragment's text as they stand. The
hand-written part stays what lane M's is: the loop over blocks and the launch.

**The row added to section 5's table** (this amendment's only change to section 5):

| WebAssembly | device C |
|---|---|
| an `f64.load`, `f64.store`, `i32.load` or `i32.store` whose address is `$SLOT + e`, where `$SLOT` is the base of the block's own state slot (a parameter the leaf receives; on the WebAssembly kernel the region at `HEADR`, on the device `slot_base + block_index x SLOT_BYTES`, which the hand-written loop passes) and `e` is computed by the leaf's own integer arithmetic, with a constant `offset=` allowed | a load or store through `slot[e / 8]` (or `/ 4`) on the thread's own slot pointer. **Guarded:** an `e` outside `[0, SLOT_BYTES)` or not aligned sets the thread's flag and returns, and the block is refused as section 2 refuses a record |

Every other load or store, a store to a read-only table, `memory.*`, `call_indirect` and a mutable global stay refused. One thread
owns a block's slot at a time, or the threads of a block's launch own disjoint entries of it (the walk's `(i, j)` pairs, the
read's outputs). Gather only: no thread writes an entry another thread of the same launch reads in that launch. A launch that
needs a whole matrix finished (the read's `A`, `BM` before its entries) is two launches, in the fragment's order.

`SLOT_BYTES = 0x110000` (section 3's region). The device holds one slot per block in flight. Many blocks fill the card: over
momenta `k`, places, planes, channels, strengths and the runs of an arm. The summation order is the fragment's, so the
instrument's: the read's `2L` terms in rising `q`, the walk's products in its order, `read_deriv` with its zero-factor skip.

**Gate XR0, the row's own bits (step 1's form, before any lane R device step).** A gate build adds exports and nothing else,
plus leaves that exercise every load and store form lane R uses: `f64.load` and `f64.store` at a computed index; the same with
each constant `offset=` lane R's fragment uses; `i32.load` and `i32.store` of the header; a read-modify-write of one entry
(`+=` as the read's contractions do); a load of an entry a previous launch stored. They run on a drawn slot, `2^22` operations
over the whole slot including its first and last entries, and through the guard's out-of-range and misaligned indices, which
must set the flag. Device bits equal the kernel's at three launch shapes (blocks of 64, 256 and 1024 threads; grids of 1, 127
and the largest), twice over, and with blocks split over 1, 2 and 5 launches. The PTX build gate (section 5 rule 1) is part of
it. Plants:
- **XR-P17**, a store that crosses slots: one store at `slot_base + (block_index + 1) x SLOT_BYTES`, inside the device buffer and
  outside the guard of a correct row. It must turn XR0 red, through another block's bits and the twice-over comparison.
- **XR-P18**, the guard dropped: the out-of-range index must then not set the flag, and XR0's refuse lines must turn red.

## 6. Scripts

Generator: L1's, seed `0x5358_2026`, restarted per script. **Review m8:** `L` and `d` are MOVING-READ-1's own while it runs, so
the scripts use `L = 4, 5, 10, 14` (none of the campaigns' `6, 12, 15`) and no staked `k`.
- **trig:** `phi` at every `m` and `sigma2` in `[0, 2L)` for each script `L`, against the integer reduction; `$a_exp` at the
  scripts' `h`.
- **block:** for each `L` and each carrier (beat P from starts 0, 1, 2; the frame; V-C; carrier X): `B_q` digests at 8 drawn `k`,
  places 0 and 7 and 7.5 (a split place), drawn read axes; one record in full.
- **read:** for each `L`: 8 periods from a drawn pure state; at each period one or two `sxr_read` calls (channels 0, 1, 2;
  `sigma2` from `d = +3, -3, 0` and a drifting form), then `sxr_walk`; `RHO`'s digest and `sxr_fid` every period; at `h`, `h/2`,
  `h/4`; `sxr_deriv` and `sxr_branch` on the same states.
- **refuse:** `L = 33`; `sigma2 = 2L`; a non-integer `sigma2`; `h = -1`, NaN; `ch = 3`; `i = 2`; a sub-step list of 46; an axis
  of 3; `sxr_walk` before `sxr_block` (returns, changes nothing, counts).

## 7. Plants (each a one-line change to a copy)

Each plant is checked to fire on the carrier of record, and its carrier is nonzero in the sector the plant acts on.

| # | plant | must turn red |
|---|---|---|
| XR-P1 | `walk` with `B_j` in place of `B_j^dag` | XR1 (read) |
| XR-P2 | `phi` with `+ i q sigma` | XR1 (read) |
| XR-P3 | the phase reduced mod `L` in place of `2L` | XR1 (trig) |
| XR-P4 | `read`'s `c = 1 - sqrt(1 - 2p)` taken as `sqrt(2p)` | XR1 (read) |
| XR-P5 | branch 1 without `s_n` | XR1 (read: `sxr_branch`) |
| XR-P6 | `read_deriv`'s `0.5` dropped | XR1 (read: `sxr_deriv`) |
| XR-P7 | `B_q` at `k - q (1,1,1)` | XR1 (block) |
| XR-P8 | the referee's platform mode reducing the phase in integers | XR2 (a) |
| XR-P9 | one character of a frozen file changed | XR2 (a), the digest |
| XR-P10 | `l1_sincos`'s `C1` moved `1e-12` relative, fragment and referee alike | XR2 (b) |
| XR-P11 | one record line moved after the read by twice its row's bar; apart, by a tenth of its margin, which must stay green | XR3 |
| XR-P12 | an import; a `memory.grow` in a dead function | XR4 |
| XR-P13 | fused multiply-add on | the PTX gate; XR6 |
| XR-P14 | the device's read summing the `2L` terms in falling `q` | XR6 |
| XR-P15 | `round` for `nearest` | XR6 (trig) |
| XR-P16 | the device taking the launch's largest `L` for every block | XR6 (blocks of mixed `L` split over 1, 2 and 5 launches) |
| XR-P17 | a store that crosses into the next block's slot | XR0 |
| XR-P18 | the slot guard dropped | XR0 (refuse lines) |

## 8. Gates

- **XR1 bits.** Every pin of section 6 from the kernel equals the referee's in kernel mode (NaN by class, amendment 1 (a)).
- **XR2 (a)** platform mode against the frozen crate, bits, on section 6's records; the digests of section 1.
  **XR2 (b)** kernel mode against platform mode. **Review M3:** the bar is expected, with room, not proved:
  `1.4e-14 T` on a density entry and on a fidelity after `T` periods. The ratio's median, 99.9th percentile and largest are
  printed. Phase-reduction differences enter here (entry 5).
- **XR3 the record.** **(0)** The frozen crate's `moving_read1` reproduces byte for byte the lines of `moving_read1_runs/g0.txt`,
  `gates.txt`, `read-a_L12.txt`, `read-b.txt.gz` and `barx.txt` at `0c74eddc`. **(1)** Its rows through the kernel (and through the
  device, once certified), in lane M's three classes. The rows are written out by an amendment committed alone, from
  `MOVING_READ1_RESULTS.md` (banked at `06285766` on `omega/moving-read1-run`: MR-ONE-AND-NO-SPEED-LAW under amendments 1 and 2),
  before the kernel computes any value of a row. Its rows are G0 to G5's printed lines, AS1 at `L = 12` (i) to (iii), line B's
  summaries (both places) and items 4 to 5, and line C's R-c3 and plant lines. Line C is host arithmetic on R-c3's law, whose
  inputs are lane R and lane M reads. Known anchors: AS1 (iii) `Gamma_1 =
  1.194707e-1` on 1296 of 1296 modes, the other classes `<= 3.248e-13`; G5's `1.505e-14`; `phi = 3.543173e-15` (G0).
  Campaign 131's G-FLOOR and G-PIN are that campaign's gates on this lane, not rows here.
- **XR4 regime** (whole kernel): no import, no `memory.grow`, `(memory 525 525)`, every earlier gate script in its recorded state,
  every earlier pin byte-identical when regenerated (lane M's `pinsx.json` included).
- **XR5 speed: reported, decides no letter** (amendment 1). **Review M6:** the workload is pinned (one period of V-C at `L = 32`,
  `2^12` blocks over drawn `k`, channel A, `h = 2/512`, ten-second passes; the instrument on 16 threads through `par_map`). The
  saturation read counts blocks in flight. The ratio at each campaign's own instance count (MOVING-READ-1's 1,296 modes at
  `L = 12`; campaign 131's 1,296 x 5 drift periods x 2 planes) is printed beside. The appendix's expectation (5 to 11) is printed,
  not staked. Timed reads start at or below 70 C, under the lead's thermal marks. Where the card's slowdown flag sets, the
  figure is reported as a lower bound, as amendment 1 records for lane M.
- **XR0 the slot row's bits** (section 5), before any lane R device step; its plants XR-P17, XR-P18.
- **XR6 device bits.** Every pin from the device equals the kernel's, at three launch shapes, blocks of mixed `L` split over 1, 2
  and 5 launches, twice; the PTX build gate.

## 9. Outcomes (exactly one, read after the last build step, in this order; bits and plants only)

- **(d)** XR1, XR2, XR3(0), XR3(1) (rows written) or XR4 red, or a plant of XR1 to XR4 missed.
- **(c)** not (d), and XR0 or XR6 red, or XR-P13 to XR-P18 missed.
- **(a)** otherwise. "(a), no record for <campaign>" where a row does not yet exist.

What (a) allows, by section 9's rules unchanged: MOVING-READ-1's arms may move to the kernel by an amendment to that campaign, since
it has a Rust instrument. Campaign 131 runs on lane R as its stake names it, with every device run auditing records
`s0 + 1009 i` on the WebAssembly kernel.

## 10. The build, in certified steps

1. The frozen crate `frozen/moving_read1/`, the referee `walkr` in two modes, XR2 (a), XR3(0).
2. `sxr_subs`, `sxr_block`, `sxr_pure`, `sxr_walk`, `sxr_fid`; the table; XR1 (trig, block), XR2 (b), XR4.
3. `sxr_read` (A, Global, Diluted), `sxr_deriv`, `sxr_branch`; XR1 (read, refuse), XR2 (b).
4. The slot row: XR0 with XR-P17 and XR-P18 (step 1's form). Then the device lane; XR6 with its plants.
5. XR5, reported.
6. XR3(1) on MOVING-READ-1's rows (`MOVING_READ1_RESULTS.md`, `06285766`), after their rows' amendment is committed.
7. Campaign 131's referee stage written and bound by digest (its stake's task 2); its gates are the campaign's.

Then lane R's letter.

## 11. Disclosure and what is not committed

- **Committed and pushed:** `moving_read.rs`, `held_reads.rs` and `bin/moving_read1.rs` at `0c74eddc` (`origin/omega/moving-read1-run`),
  with MOVING-READ-1's run outputs `g0.txt`, `gates.txt`, `read-a.txt`, `read-a_L12.txt`, `read-b.txt.gz`, `barx.txt`.
- **Banked:** `MOVING_READ1_RESULTS.md` at `06285766` on `omega/moving-read1-run` (written from the banked records, no rerun).
- **Campaign 131 is bound to** `conformance/unify/BREAK_RANK_ONE1_STAKE.md` at `13ffec5b`, on `origin/main` and on
  `origin/unify/keystone1-read` (pushed by the lead, 2026-12-07).
- **Not written:** campaign 131's referee stage (drift schedule, two reads, `h/4`, sector weight) and its Node host.
- **Gone:** the S1X review file (see the head of this file).
- **Changed since appendix A's record:** `bin/moving_read1.rs` (three commits, named in section 1).
- Seen while drafting: the stake texts, the bound sources, the last lines of `gates.txt` (`G1` to `G5` true) and
  `read-a_L12.txt` (AS1 (i) to (iii)), already quoted by campaign 131's stake. Nothing was run.
