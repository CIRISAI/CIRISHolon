# SPEC_S1X amendment 2 (amendment R): lane R, the block lane. The contract its fragments are written against

FROZEN 2026-12-07. Nothing here has been written into the kernel or run. It is committed alone, before lane R's first build step.
One blind review (`engine/kernel/s1x_lane_r_prefreeze/REVIEW.md`: seven must-fix, six should-fix items, a list of the gaps a
builder would face, two corrections) is applied in full in one pass. The reviewed text is kept as
`engine/kernel/s1x_lane_r_prefreeze/DRAFT_as_reviewed.md`. Its base is `SPEC_S1X.md` (frozen at `10ac1d5f`), appendix A,
sections A (a), A (c) and lane R's rows of the later sections. Amendment 1 (`d4e99e73`) applies to lane R as it does to lane M:
the speed gate is reported and decides no letter.

**The review file is gone.** `SPEC_S1X.md` names `open2/s1x_review/SPEC_S1X_REVIEW.md`. It is not in
`refs/bank/2026-12-07/kernel/spec-s1x`, not in the papers bank `e1cf541b` (on no remote branch: only the branch `papers/drafts-2026-12-07` on this machine; that bank holds `SPEC_S1X_DRAFT.md`, byte-identical to
the frozen contract), and not on this machine's disk. The review's findings survive only as appendix A's summary, "Review
findings to be applied when each lane is bound". The ones directed at lane R are applied below from that summary: B1, B4 (window
table: not lane R), B5, M3, M6, minor m8. The review's full arguments behind them are not available.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-PROVENANCE-OVERREACH. Each digest in section 1 names the bytes of a file at a named
commit, measured by `git show <commit>:<path> | sha256sum`; it says nothing of which build ran, which XR3(0) reads separately
(M-PROVENANCE-OVERREACH). Each plant of section 7 is read on the scripts of section 6, which are its carrier of
record, and each script holds the plant's sector nonzero: the read script has channel A at `h > 0` on states with weight on the
plane; the trig script has residues `(m sigma2) mod 2L >= L`; the deriv and fid-out pins have `OUT` nonzero in the plane's
sector; the slot gate stores into every slot it reads. No other registered misfit is contacted.

witness: none (a kernel contract: its gates compare bits and numbers made by the kernel, the referee and the device lane; no Lean
statement is cited)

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
drift `floor(b / N)`); the order of reads and walks inside a period; the iteration of `fidelity_series`; `rate_fit`, `rates`, every
Richardson combination; the sum of the sector weight `W(t)`; G-OCT's histogram of `(cos^2 theta_0, rotation angle)`
(`quat0`, `cos_theta`); every bar, count and branch.

**Every state is the referee's** (review must-fix 6). Every `VEC` (block vectors, class vectors `psi_l`, the `u_r` of `W`,
drawn states) and every `RHO` the host writes is produced by the referee in platform mode (`band_plus`, `up_along`, `cis`,
`vnorm` in Rust) and written as the same bits to the referee and to the kernel. The Node host never forms a state.

## 1. Numbers and the binding order

All arithmetic f64, no fused multiply-add, IEEE `sqrt`, no `v128` (section 1 as frozen).

**The bound sources** (commit `0c74eddc`, an ancestor of `origin/omega/moving-read1-run`, whose tip `06285766` changes nothing
under `engine/`; pushed):

| file under `engine/crates/holon-closure/` | sha256 at `0c74eddc` | bound for |
|---|---|---|
| `src/moving_read.rs` | `b09054d68778834cd27048c5aaabb6bcf168ab37bdeea7a4612da2abcf391753` | `C`, `M2`, `m2_mul`, `m2_dag`, `m2_add`, `m2_scale`, `su2`, `pauli_dot`, `Carrier::subs`, `two_p`, `Block::{new, f, phi, pure_vec, walk, read, read_deriv, fidelity_vec, kraus_period_vec}`, `block_vec`. (`up_along`, `band_plus`,
`pure` and `fidelity` are reached by no export: the vectors they make are the referee's, section 4.) Equal to appendix A's recorded digest; unchanged since `dea7ff8d` |
| `src/held_reads.rs` | `4e24b0164e63e95b86b0ac24d0f4d278faae3567610a13bddb929d9a057bfb2d` | `rot`, `mul`, `beat_from_n`, `split_place_n`, `SUBS`, `CONE_BAR`, `dot3`. This is the version with `beat_from_n`, not lane M's (`b985a895…`): review B5, so it gets its own frozen crate |
| `src/bin/moving_read1.rs` | `4ebadd3469b4572111330aaa1f3cb62170ce1ade85a1ee0a6f3eb89dde3bd098` | the record's driver (stages `g0`, `gates`, `read-a`, `read-b`, `barx`), carrier X (`bad[0].1 /= 3.0`), G4's plant planes. **Changed since appendix A recorded it** (`e9320fbe…` at `dea7ff8d`) by `2e0f1ba4` (a type annotation), `54d98f99` (G2 under MOVING-READ-1 amendment 1) and `8c3b34b3` (read-a's box size, amendment 2). The record at `0c74eddc` ran the current file |
| `src/lib.rs`; `Cargo.toml`; `engine/Cargo.lock`; `engine/rust-toolchain.toml` | `285f8a32…`; `de84b107…`; `23de8316…`; `abaf1f54…` | the build |

The frozen crate is `engine/kernel/frozen/moving_read1/`: the three source files verbatim, a `lib.rs` with `held_reads` and
`moving_read` only, the driver as `examples/moving_read1.rs` (the same move as lane M's `drift1`), and `DIGESTS`. Campaign 131's
referee stage ("schedule with drift, two reads, `h/4`, sector weight", its stake's carrier section) is **not written**. It is bound
by digest in this amendment's frozen text once written, before any campaign 131 run, and it calls the bound functions unchanged.

**Transcendentals** (FG2, by a search of the two bound files):
- `sin`, `cos` in `rot` (through `beat_from_n`): argument `(k_a + q) size / 2`, the instrument's `k[t.0] * t.1 / 2.0` with
  `k_a + q` formed first. **`place` is an integer in `[0, nsubs)`:** `Block::new` takes `place: usize`, so split places are not
  reachable and are not scripted. `beat_from_n`'s `split_place_n(f64(place), n)` then has exact kernel counterparts:
  `rem_euclid(n)` of an integer-valued f64 in `[0, n)` is itself; `floor` of it is itself; the cast `as usize` is the i32
  `place`; `f = x - i` is `+0`, so both `1e-12` tests take the `f = 0` branch. The kernel uses `i = place`, `f = 0` and takes
  `beat_from_n`'s unsplit path. A sine argument is checked on `|x| < 64` before its call, and the call is refused otherwise
  (section 1's rule). Over MOVING-READ-1's and campaign 131's reads, `k` is on the `L` grid in `[0, 2 pi)`, `q < 4 pi` and
  `size <= 6` (V-C), so `|x| < 3 x 6 pi = 56.5`. Grids that reach further (G4's and G-COPY's `[0, 4 pi)` plus `2 pi/3`, about
  81) run on the referee, never on lane R.
- `cos`, `sin` in `C::cis(-q sigma)` (`Block::phi`). Unreduced, the argument reaches `4 pi x 32 = 402`. **Review B1:** the kernel
  reduces it in integers. `sigma2` (i32, `sigma = sigma2 / 2`) is any integer with `|sigma2| <= 2^24`, so `m sigma2` cannot
  overflow. Campaign 131's referee stage hands in `sigma2 = (2 sigma) rem_euclid 2L`, so platform mode sees the same `sigma`
  (D7a, D7b and D8's plane B reach `sigma >= L`). **The kernel's operation order, binding:** `r = (m * sigma2) rem_euclid (2L)`
  in i32 (`i32.rem_s`, then `+ 2L` where negative); `x = -((TWO_PI * f64(r)) / f64(2 L))`, where `TWO_PI` is the f64 with bits
  `0x401921FB54442D18` (`2.0 * PI`); `(s, c) = l1_sincos(x)`; `sf = sqrt(1.0 / (2.0 * f64(L)))` (`Block::f`, then `sqrt`);
  `phi_m = (c * sf, s * sf)` (`C::cis(x).scale(sf)`). This is entry (5) of the modes' closed list. The referee's platform
  mode keeps the instrument's unreduced `C::cis(-q * sigma)` with `q = 2.0 * PI * f64(m) / f64(L)` (that order) and
  `sigma = f64(sigma2) / 2.0`. Its kernel mode reduces exactly as the kernel does.
- `exp(-h)` in `two_p` and the placeless channels: the kernel's S4 `$a_exp`, entry (1) of the closed list for this lane. The
  referee's kernel mode calls the same. `$a_exp`'s domain (`SPEC_S4.md`: `0.0` at or below `-708`, a trap above `709`) covers
  every `-h` with `h >= 0` finite. `sxr_read` refuses `h` that is negative or not finite, so `$a_exp` never traps here.
- `sqrt` in `phi` (`sqrt f`), `read` (`sqrt(1 - 2p)`), `kraus_period_vec` (`sqrt(2p)`): IEEE.
- `ln` only in `rate_fit`, which is host arithmetic.

**Data-dependent branches:** `split_place_n` (`1e-12`), which always takes `f = 0` here (above). Also the skip of a
zero factor in `read_deriv`'s `mm` (`xv == 0`) and in `fidelity_vec` (`psi[i] == 0`); a skipped product is `+-0` into a sum that
starts at `+0`, so the kernel skips exactly where the instrument does. XR2 (b) compares branch-free reads at a branch, as section
8 does.

## 2. The functions

The kernel holds one block. The host writes its inputs as bits and calls:

Every argument's type is fixed: `n`, `L`, `place`, `sigma2`, `ch`, `i` are i32; `k0 .. k2`, `n0 .. n2`, `h` are f64. A
refused call changes nothing, adds 1 to `refusals_r`, and returns 0 (an i32 export) or `-1.0` (an f64 export: no fidelity is
negative). It never returns a NaN.

| export | instrument | what |
|---|---|---|
| `sxr_subs(n) -> i32` | `Carrier::subs` (the host builds the list) | declares `SUBS[0 .. n)`, `1 <= n <= 45`, each `(axis as f64, size)`. Beat P from a start, the frame, V-C and **carrier X** (campaign 131 item 3) are lists the host writes. Refused where an axis is not 0, 1 or 2, a size is not finite and positive, or `n` is out of range. Marks the block not ready |
| `sxr_block(L, k0, k1, k2, place, n0, n1, n2) -> i32` | `Block::new` (`beat_from_n`, `su2`), `Block::f` | `B_q` at each `q = 2 pi m / L`, `m = 0 .. 2L - 1`, the period from `place` to `place`; the read axis `n` stored in the header. Refused where `L` is not in `[1, 32]`, `place` is not in `[0, nsubs)`, an input is not finite, `SUBS` is not declared, or a sine argument fails `|x| < 64`. **A new block clears:** `RHO`, `VEC`, `OUT` are zeroed over the new dimension `n = 4L`, `block_ok <- 1`, `state_ok <- 0` |
| `sxr_pure() -> i32` | `Block::pure_vec` | `RHO <- VEC VEC^dag`; `state_ok <- 1` |
| `sxr_rho_set() -> i32` | none | declares that the host has written `RHO` (`n x n`, bits from the referee, section 0); `state_ok <- 1`. G0-style states and AS1 (i)'s `F rho F^dag` enter this way |
| `sxr_walk() -> i32` | `Block::walk` | `rho_ij <- (B_i rho_ij) B_j^dag`, `i` then `j` rising |
| `sxr_read(ch, sigma2, h) -> i32` | `Block::read` | `ch` 0: channel A on the plane at `sigma = sigma2 / 2` through `phi`; 1: `Global`; 2: `Diluted`. `sigma2` **is handed in at every call** (campaign 131 item 1) and is read only by channel A (`Global` and `Diluted` ignore it and do not check it). **The host may call it any number of times between walks** (item 2: D8's two reads at one place, then the walk). Refused where `|sigma2| > 2^24` (channel A), `h` is negative or not finite, or `ch` is not 0, 1 or 2 |
| `sxr_fid() -> f64` | `Block::fidelity_vec` | `<VEC| RHO |VEC>` |
| `sxr_deriv(ch, sigma2) -> i32` | `Block::read_deriv` | `OUT <- dR/d(2p)` at `p = 0` applied to `RHO`, exactly; `ch`, `sigma2` as `sxr_read`. Schedule in section 3 |
| `sxr_fid_out() -> f64` | `Block::fidelity_vec` on `OUT` | `<VEC| OUT |VEC>` (campaign 131's G-OCT: `ell = -<psi| D(psi psi^dag) |psi>` is `-` this after `sxr_pure`, `sxr_deriv`); refused before an `sxr_deriv` on the current state |
| `sxr_branch(i, sigma2, h) -> i32` | `Block::kraus_period_vec` | `VEC <- (walk)(K_i at sigma) VEC`, `i` in `{0, 1}`, in place: `a = (phi^dag (x) I) VEC` is formed before any entry is written, and each written entry reads only its own old entry and `a` |
| `sxr_rho_digest() -> i64`, `sxr_out_digest() -> i64` | none (FNV-1a 64 over the bits) | for the scripts |
| `sx_refusals()` | | as lane M (lane R adds its `refusals_r`) |

**Not ready.** `sxr_walk`, `sxr_read`, `sxr_deriv`, `sxr_fid`, `sxr_fid_out` and `sxr_branch` are refused before an
`sxr_block`, and the first four and `sxr_fid_out` also before an `sxr_pure` or `sxr_rho_set` on the current block. The host
may write `VEC` at any time; `VEC`'s length is `n` of the current block.

The `h/4` series (item 4) is a parameter. The sector weight `W(t) = sum_r <r, u_r| rho |r, u_r>` is three `sxr_fid` calls with
`VEC` rewritten, summed by the host.

**One name, one instrument function** (section 2's rule): `sxr_pure` is `pure_vec`, not `pure`; the host forms `block_vec`.

## 3. Memory and header

`$HEADR = 0x1FC0000`, directly above lane M's region (page 508). Lane R takes `0x110000` bytes, pages 508 to 524:
**`(memory 525 525)`**, the largest any joined SPEC asks for.

| offset from `HEADR` | size | name |
|---|---|---|
| `0` | 64 | header: i32 at 0, 4, .., 32: `ready`, `refusals_r`, `L`, `nq`, `n`, `nsubs`, `place`, `block_ok`, `state_ok`; i32 at 36: `out_ok`; the read axis `n0, n1, n2` (f64 at 40, 48, 56). `s_n` has no buffer: it is `pauli_dot(n)`, formed exactly where it is used (its entries are the axis components, their negations and `+0`) |
| `0x100` | 45 x 16 | `SUBS` |
| `0x1000` | 64 x 64 | `BQ` (`B_q`, row-major complex) |
| `0x2000` | 64 x 16 | `PHI` |
| `0x3000` | 128 x 16 | `VEC` |
| `0x4000`, `0x5000` | 2 x 128 x 16 each | `A`, `BM` (the read's contractions) |
| `0x10000` | 128 x 128 x 16 | `RHO` |
| `0x50000` | same | `OUT` (`sxr_deriv`) |
| `0x90000`, `0xD0000` | same | `T1`, `T2` (`read_deriv`'s products, in the instrument's order) |

**`read_deriv`'s schedule** (binding; the bits are the instrument's). For channel A:
1. `T1 <- P rho`, `T2 <- rho P`, each entry the instrument's `mm` sum in rising `kk` from `+0`, skipping a factor of the left
   matrix that is `+0` exactly. `P`'s entries are `phi_i conj(phi_j)` on equal spins and `+0` off them, formed from `PHI` where read.
2. `T1 <- T1 + T2`, entry by entry.
3. `T2 <- (P S) rho`: each entry of `P S` is its own sum `sum_kk p[i][kk] sfull[kk][j]` in rising `kk` with the skip, recomputed
   where used. The outer sum skips where that entry is `+0`.
4. `OUT <- T2 (S P)`: each entry of `S P` likewise, recomputed. The outer sum skips where `T2`'s entry is `+0`.
5. `OUT <- OUT - T1.scale(0.5)`, entry by entry (`psrsp - (prho + rhop).scale(0.5)`).

Recomputing `P S` and `S P` costs `n^4` operations a call (`2.7e8` at `L = 32`). It is accepted, because `sxr_deriv` is a
first-order read (G-OCT) and not a beat. `Global` and `Diluted` follow the instrument's blockwise form into `OUT`.

## 4. The referee and the host

`holon-kernel-ref/src/walkr/`: the bound functions moved source for source with `Mode { Platform, Kernel }`. Kernel mode differs in
closed-list entries (1) (`sin`, `cos`, `exp`) and (5) (`phi`'s integer reduction) only. `examples/pinr.rs` writes `pinsr.json` and
`d5_table_s1x_r.wat`. `examples/gater_ref.rs` runs XR2 (a) and XR3(0). The host is the frozen driver's arithmetic for MOVING-READ-1,
and campaign 131's referee stage plus its Node host.

## 5. The device lane

**The research lead's decision (2026-12-07): lane R's device text is translated whole, with one row added to section 5's table.**
Ruling 5 says the device text is translated; hand-written device code iterating over terms would need its own bit proof. So
`sxr_walk`, `sxr_read`, `sxr_deriv`, `sxr_fid` and `sxr_branch` are translated from the fragment's text as they stand. The
hand-written part stays what lane M's is: the iteration over blocks and the launch.

**The row added to section 5's table** (this amendment's only change to section 5):

| WebAssembly | device C |
|---|---|
| an `f64.load`, `f64.store`, `i32.load` or `i32.store` whose address is `$SLOT + e`, where `$SLOT` is the base of the block's own state slot (a parameter the leaf receives; on the WebAssembly kernel the region at `HEADR`, on the device `slot_base + block_index x SLOT_BYTES`, which the hand-written code passes) and `e` is computed by the leaf's own integer arithmetic, with a constant `offset=` allowed | a load or store through `slot[e / 8]` (or `/ 4`) on the thread's own slot pointer. **Guarded:** an `e` outside `[0, SLOT_BYTES)` or not aligned sets the thread's flag and returns, and the block is refused as section 2 refuses a record |

Every other load or store, a store to a read-only table, `memory.*`, `call_indirect` and a mutable global stay refused. One thread
owns a block's slot at a time, or the threads of a block's launch own disjoint entries of it (the walk's `(i, j)` pairs, the
read's outputs). Gather only: no thread writes an entry another thread of the same launch reads in that launch. A matrix
that must be finished before it is read is a launch boundary. Channel A's read is **three launches**, in the fragment's order:
`A` and `BM`; then `M` and `core`; then the entries.

**Blocks in flight.** At most `floor((device free memory - 1 GiB) / SLOT_BYTES)` blocks in flight: 13,000 on this card. XR5's
`2^12` blocks need 4.5 GB and fit. A larger set is split over launches, which changes no bit (XR6).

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
- **XR-P17**, a store that crosses slots: one store at `slot_base + (block_index + 1) x SLOT_BYTES`, within the device buffer and
  outside the guard of a correct row. It must turn XR0 red, through another block's bits and the twice-over comparison.
- **XR-P18**, the guard dropped: the out-of-range index must then not set the flag, and XR0's refuse lines must turn red.

**Gate XR0e, `$a_exp` on the device (step 1's form, before any device `sxr_read`).** `$a_exp` goes through the translator. Its
table `EXP4` is a read-only load at a constant base, section 5's existing row. It runs at `2^22` arguments over `[-h_max, 0]`, with
`h_max = 2^-3` above every scripted and campaign `h` (`2/512` and its halves), and again at `[-708, 0]`. It includes the S4 pins
(`sweep4`), the edges `-708`, `-707.5`, `-0` and `+0`, and arguments one ulp around the table's `nearest` boundaries. Device bits
must equal the kernel's at three launch shapes, twice. *Plant XR-P20:* one `EXP4` entry moved one ulp in the device's table must
turn XR0e red.

## 6. Scripts

Generator: L1's, seed `0x5358_2026`, restarted per script. **Review m8:** `L` and `d` are MOVING-READ-1's own while it runs, so
the scripts use `L = 4, 5, 10, 14` (none of the campaigns' `6, 12, 15`) and no staked `k`.
- **trig:** `phi` at every `m` and at `sigma2` in `[-4L, 4L]` plus `+-2^24` for each script `L`, so that residues `>= L` and
  negative `sigma2` appear; `$a_exp` at the scripts' `h`; and, through the kernel's `l1_sin` and `l1_cos`, step 1's half-way
  arguments (`x * INVPIO2` a half-integer, with neighbours), so that XR-P15 has its carrier.
- **block:** for each `L` and each carrier (beat P from starts 0, 1, 2; the frame; V-C; carrier X): `B_q` digests at 8 drawn `k`,
  places 0 and 7 (integers; split places are not reachable), drawn read axes; one record in full.
- **read:** for each `L`: 8 periods from a drawn pure state; at each period one or two `sxr_read` calls (channels 0, 1, 2;
  `sigma2` from `d = +3, -3, 0` and a drifting form), then `sxr_walk`; `RHO`'s digest and `sxr_fid` every period; at `h`, `h/2`,
  `h/4`; `sxr_deriv`, `sxr_fid_out` and `sxr_branch` on the same states; one state entered by `sxr_rho_set` (a Bloch matrix
  from the referee). Every state is the referee's (section 0).
- **refuse:** `L = 33`; `place = nsubs`; `sigma2 = 2^24 + 1` on channel A (and the same on `Global`, which must not refuse); `h = -1`,
  NaN, `+inf`; `ch = 3`; `i = 2`; a sub-step list of 46 and of 0; an axis of 3; a sine argument at 64 (`k` beyond the grid);
  `sxr_walk` before `sxr_block`; `sxr_fid` and `sxr_read` before `sxr_pure`; `sxr_fid_out` before `sxr_deriv`. Returns,
  `refusals_r`, and a state unchanged (digest) are pinned.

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
| XR-P19 | `sxr_fid_out` reading `RHO` in place of `OUT` | XR1 (read: `sxr_fid_out`) |
| XR-P20 | one `EXP4` entry moved one ulp in the device's table | XR0e |

## 8. Gates

- **XR1 bits.** Every pin of section 6 from the kernel equals the referee's in kernel mode (NaN by class, amendment 1 (a)).
- **XR2 (a)** platform mode against the frozen crate, bits, on section 6's records; the digests of section 1.
  **XR2 (b)** kernel mode against platform mode. **Review M3:** the bar is expected, with room, not proved:
  absolute, `1.4e-14 T` on every real and imaginary part of every entry of `RHO` (and `OUT`) and on a fidelity, after `T`
  periods (`T = 1` for `sxr_deriv` and a single read). The ratio's median, 99.9th percentile and largest are
  printed. Phase-reduction differences enter here (entry 5).
- **XR3 the record.** **(0)** It is close to true by construction (the crate is the file that wrote the record). Its content is
  the toolchain, and the deterministic order of `par_map`'s output in `read-b.txt.gz`. The frozen crate's `moving_read1` reproduces byte for byte the lines of `moving_read1_runs/g0.txt`,
  `gates.txt`, `read-a_L12.txt`, `read-b.txt.gz` and `barx.txt` at `0c74eddc`. **(1)** Its rows through the kernel (and through the
  device, once certified), in lane M's three classes. The rows are written out by an amendment committed alone, from
  `MOVING_READ1_RESULTS.md` (banked at `06285766` on `omega/moving-read1-run`: MR-ONE-AND-NO-SPEED-LAW under amendments 1 and 2),
  before the kernel computes any value of a row. **Its rows are only those the exports compute:** AS1 at `L = 12` (i) to (iii); line B's summaries
  (both places); items 4 and 5. G0 (it needs `rot_matrix_quat`, `omega_of`, `det3`), G1 (`first_order_loss` uses `pure` and
  `fidelity`, whose bits differ from `pure_vec` and `fidelity_vec`), G5 (the box, lane B) and line C (R-c3's law is read from
  beat quaternions, not lane R) **stay on the referee**, and the record says so. Known anchors: AS1 (iii) `Gamma_1 =
  1.194707e-1` on 1296 of 1296 modes, the other classes `<= 3.248e-13`.
  Campaign 131's G-FLOOR and G-PIN are that campaign's gates on this lane, not rows here.
- **XR4 regime** (whole kernel): no import, no `memory.grow`, `(memory 525 525)`, every earlier gate script in its recorded state,
  every earlier pin byte-identical when regenerated (lane M's `pinsx.json` included).
- **XR5 speed: reported, decides no letter** (amendment 1). **Review M6:** the workload is pinned (one period of V-C at `L = 32`,
  `2^12` blocks over drawn `k`, channel A, `h = 2/512`, ten-second passes; the instrument on 16 threads through `par_map`). The
  saturation read counts blocks in flight. The ratio at each campaign's own instance count (MOVING-READ-1's 1,296 modes at
  `L = 12`; campaign 131's 1,296 x 5 drift periods x 2 planes) is printed beside. The appendix's expectation (5 to 11) is printed,
  not staked. Timed reads start at or below 70 C, under the lead's thermal marks. Where the card's slowdown flag sets, the
  figure is reported as a lower bound, as amendment 1 records for lane M.
- **XR0 the slot row's bits** and **XR0e `$a_exp`'s** (section 5), before any lane R device step; plants XR-P17, XR-P18, XR-P20.
- **XR6 device bits.** Every pin from the device equals the kernel's, at three launch shapes, blocks of mixed `L` split over 1, 2
  and 5 launches, twice; the PTX build gate.

## 9. Outcomes (exactly one, read after the last build step, in this order; bits and plants only)

- **(d)** XR1, XR2, XR3(0), XR3(1) (rows written) or XR4 red, or a plant of XR1 to XR4 missed.
- **(c)** not (d), and XR0, XR0e or XR6 red, or XR-P13 to XR-P18 or XR-P20 missed.
- **(a)** otherwise. "(a), no record for <campaign>" where a row does not yet exist.

What (a) allows, by section 9's rules unchanged: MOVING-READ-1's arms may move to the kernel by an amendment to that campaign, since
it has a Rust instrument. Campaign 131 runs on lane R as its stake names it, with every device run auditing records
`s0 + 1009 i` on the WebAssembly kernel.

## 10. The build, in certified steps

1. The frozen crate `frozen/moving_read1/`, the referee `walkr` in two modes, XR2 (a), XR3(0).
2. `sxr_subs`, `sxr_block`, `sxr_pure`, `sxr_rho_set`, `sxr_walk`, `sxr_fid`; the table; XR1 (trig, block), XR2 (b), XR4.
3. `sxr_read` (A, Global, Diluted), `sxr_deriv`, `sxr_fid_out`, `sxr_branch`; XR1 (read, refuse), XR2 (b).
4. The slot row: XR0 with XR-P17 and XR-P18. Then `$a_exp` on the device: XR0e with XR-P20, before any device `sxr_read`. Then
   the device lane; XR6 with its plants.
5. XR5, reported.
6. XR3(1) on MOVING-READ-1's rows (`MOVING_READ1_RESULTS.md`, `06285766`), after their rows' amendment is committed.
7. Campaign 131's referee stage written and bound by digest (its stake's task 2); its gates are the campaign's.

Then lane R's letter.

## 11. Disclosure and what is not committed

- **Committed and pushed:** `moving_read.rs`, `held_reads.rs` and `bin/moving_read1.rs` at `0c74eddc`, an ancestor of
  `origin/omega/moving-read1-run` (tip `06285766`, no `engine/` change since),
  with MOVING-READ-1's run outputs `g0.txt`, `gates.txt`, `read-a.txt`, `read-a_L12.txt`, `read-b.txt.gz`, `barx.txt`.
- **Banked:** `MOVING_READ1_RESULTS.md` at `06285766` on `omega/moving-read1-run` (written from the banked records, no rerun).
- **Campaign 131 is bound to** `conformance/unify/BREAK_RANK_ONE1_STAKE.md` at `13ffec5b`. Committed and pushed:
  `origin/unify/keystone1-read` and `origin/main`.
- **Not written:** campaign 131's referee stage (drift schedule, two reads, `h/4`, sector weight) and its Node host.
- **Gone:** the S1X review file (see the head of this file). The papers bank `e1cf541b` is on no remote branch.
- **Changed since appendix A's record:** `bin/moving_read1.rs` (three commits, named in section 1).
- Seen while drafting: the stake texts, the bound sources, the last lines of `gates.txt` (`G1` to `G5` true) and
  `read-a_L12.txt` (AS1 (i) to (iii)), already quoted by campaign 131's stake. Nothing was run.
