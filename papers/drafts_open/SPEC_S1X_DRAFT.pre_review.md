# The kernel, S1X: the driven and read walk. The contract every fragment is written against

DRAFT 2026-12-06, with the research lead's rulings of 2026-12-07 applied (section 13; the draft before
them is `open2/SPEC_S1X_DRAFT.pre_rulings.md`). Not frozen: section 14's three gates stand before the
freeze, one of them an adversarial review (its numerical checks kept off the campaigns' parameter points).
Nothing here has been written, built or run. Earlier SPECs stay in force (S0 to S4, S1P, S1R, L1 and its amendment 1,
L2). S1X adds one tier beside them, extends S1 and S1P, and changes one S0 line: the memory is
`(memory 516 516)`. Names, offsets and operation order here are binding once frozen: the gates compare bits.

Read for this draft. On `origin/main` at `f37a8e26`: `engine/kernel/SPEC.md`, `SPEC_S1.md`, `SPEC_S1P.md`,
`SPEC_S1R.md`, `S1_RESULTS.md`, `SPEC_L1.md`, `L1_RESULTS.md`, `SPEC_L2.md`; `holon-mesh` (`lib.rs`,
`mesh.rs`); `conformance/omega/MOVING_READ1_STAKE.md`, `FRAME_ORIENT1_STAKE.md` and both rulings files.
On `origin/omega/drift2`: `DRIFT2_STAKE.md`, `DRIFT2_AMEND1.md`, `DRIFT2_AMEND2.md` (definitions, gates and
plants; not every theorem). On `origin/omega/drift1`: `DRIFT1_RESULTS_PART1.md`. Instruments, source only:
`holon-closure/src/drift.rs` and `drift2/{line,slab,modes,ramp}.rs` (`origin/wip/drift2-instrument`,
`cb8ba302`), `drift2/{echo,sym}.rs` (local branch `omega/drift2-amend`, `07e32c0c`), `moving_read.rs`
(uncommitted, worktree of `omega/moving-read1-run`), `frame_orient.rs` and `holon-gpu/kernels/frame_orient.cu`
(uncommitted, worktree of `omega/frame-orient1-run`). **No output of any running campaign was opened.** No
results file exists yet for DRIFT-2, MOVING-READ-1 or FRAME-ORIENT-1 on `origin` or in the run worktrees.

## 0. Why, and what it buys

The research lead's rule of 2026-12-07: no standalone Rust instruments. Every campaign runs on a kernel
tier, and the GPU path is the kernel itself on the GPU, bit for bit. Three frozen campaigns ran or are
running on Rust walkers that each write S1's walk again: DRIFT-1 and DRIFT-2, MOVING-READ-1, FRAME-ORIENT-1.
Their runs finish as they are, labelled referee-only. S1X is the tier they move to.

The three instruments carry one walk in four representations. S1X has one lane for each.

| lane | the state | who uses it |
|---|---|---|
| **M**, the mode lane | one momentum `k`; the walk is a product of 2 by 2 matrices (or unit quaternions) | FRAME-ORIENT-1 (all of it); DRIFT-1 part 1 (the mode arm, the time boundary); DRIFT-2's `modes`, `ramp`, `sym`, the roots |
| **L**, the line lane | position along the driven axis (a ring of `n` half-cells), a plane wave across the other two axes | DRIFT-2's fronts, slabs, walls, echo, frozen region, W0 |
| **B**, the box lane | position on all three axes: S1's lattice at any size | DRIFT-1's packet arm; MOVING-READ-1's gates on the full box |
| **R**, the block lane | a density matrix on the `2L` momenta `k + q(1,1,1)` that a read on a plane couples | MOVING-READ-1's staked reads |

What the kernel does once where the instruments repeat work, with no bit of any read changed:

- **Structural zeros.** A turn about one axis has four of its eight real parts zero. The instruments multiply
  general 2 by 2 complex matrices: 64 operations a product in `frame_orient.rs`, 28 a site in `rot_all`.
  Leaving the zeros out is about 20 and 12.
- **Equal arguments.** A beat has six distinct turn angles; the instruments call the platform's sine and
  cosine 18 to 30 times a beat.
- **The window.** From a point start the walk reaches 6 half-cells a beat along an axis. `Line` sweeps the
  whole ring of 4096 at every sub-step. Sweeping only the reached sites is the same arithmetic on the same
  sites (S1 made this cut and its pins held: 12 ms to 2.1 ms a frame).
- **Direct shifts.** The slab arms hop through a table of images (`Perm`) for every state. A slab rule
  differs from the plain shift at `z` sites a wall.
- **No heap.** `BoxWalk::substep` allocates the lattice at every sub-step; `Line` clones its tables.

**Expected gains on the production engine, the device filled with kernel instances** (ruling 3; arithmetic
in XG5, section 9; all are estimates until that gate measures them):

| lane | the device lane against the instrument on 16 threads | staked |
|---|---|---|
| M (a point of `omega`, a beat) | 23 | 10 |
| L, whole ring | 4 to 11 | 4 |
| L, a front run of 128 beats from a point on a ring of 4096 | 20 to 58 | 12 |
| B, the 256 box | 6 to 14 | 4 |
| R (a period of walk and read) | 5 to 11 | 4 |

One WebAssembly thread is the public page's engine, reported against a 16.7 ms frame and not staked:
expected 3 to 4 times the instrument's thread on M, about 3 on L, 1 to 1.5 on the box, about 2 on R.

Two plain facts under that table. Doubles on this device are slow: the banked `l1gpu` rate is 0.41 TFLOPS
in double precision, about four times the sixteen CPU threads together. And the device is an RTX 4090
Laptop GPU with 16,376 MiB, so the 256 box with its second buffer takes 8.6 of 16.4 GB. The large factors
come from the kernel doing less work, from the window, and from memory bandwidth, not from the device's
double rate.

### Scope

In: the free walk on the frame and on beat P, any even size; the local drives of DRIFT-2 (whole extra hops,
on-site turns, the finite-range kernel `K_R`, the smooth local turn `G` of the polynomial kinds, the
doubled-hop slab with its wall rules, the `m`-tick slab for every integer `m`, W0's flip defect); the time
boundary, the ramp and the train as a schedule of strengths; MOVING-READ-1's read on a plane; the mode
lane's matrices and eigenphases; the reads those campaigns print.

Not in S1X (ruling 1): the non-local fractional hop of DRIFT-1 (kind `N`: a transform along every line,
and the dense exponential of the confined generator), which is not a stencil. It stays referee-only and
gets its own tier later. DRIFT-1's packet arm waits on that tier.

Not in the kernel at all: fits, statistics, harmonic projections, searches and the comparison with outside
data (`lstsq`, `ylm`, `chi2`, `nelder_mead`, `spearman`). They are arithmetic on reads the kernel has
already returned. They are host arithmetic in the campaigns' crates (ruling 2).

## 1. Numbers and the binding order

All arithmetic is f64. No fused multiply-add. `f64.sqrt` is IEEE and is used as the instruments use `sqrt`.

**The binding order is the instrument's.** Every function in the tables of section 2 is computed with the
operations, the operands and the order of the function it names, with every plant and fault switch off, at
these sources:

| campaign | source that binds | state today |
|---|---|---|
| DRIFT-1 | `holon-closure/src/drift.rs`, `examples/drift1.rs` at `10559da8` (part 1); the lean walker at `d1697036` | committed |
| DRIFT-2, stake | `drift2/{line,slab,modes,ramp}.rs` at `cb8ba302` | committed, pushed |
| DRIFT-2, amendment 1 | `drift2/{echo,sym}.rs` at `07e32c0c` | committed on a local branch, not pushed |
| DRIFT-2, amendment 2 | none: W0, SHIFT, TRAIN, BENCH-POS and G-SHIFT (d) are written on the kernel first (ruling 6) | `DRIFT2_AMEND2.md` at `6a4270f5` binds, sections 3, 4, 7 and 8 |
| MOVING-READ-1 | `moving_read.rs`, `src/bin/moving_read1.rs` | **uncommitted** |
| FRAME-ORIENT-1 | `frame_orient.rs`; `holon-gpu` `frame_orient.{cu,rs}`, `bin/frame-orient1.rs` | **uncommitted** |

A freeze of S1X names a commit for every row (FG1, section 14). Where this file restates a formula, the restatement and the source agree; where they ever
disagree, the source binds and the restatement is corrected by amendment.

**What a fragment may do differently, and only where every exported read has the same bits:** compute a
value once and reuse it where the instrument computes the same operation on the same operand bits; leave out
an operation with a structural zero (L1's rule); skip a value never read; sweep only the window; shift
directly where the instrument goes through a table of images; write to a second buffer and swap where the
instrument copies.

**Signs of zero.** `0 - T` is not `-T`, and `c * (+0) + (-s) * (+0)` can be `-0`. A site outside the window
holds `+0` in the kernel and may hold `-0` in an instrument that swept it. So: every read (a sum of squares,
a product, a comparison with `0.0`) has the same bits; cells are compared by digest inside the window and by
`== 0.0` outside it; the pins include a state whose window edge carries negative turns.

**Transcendentals.** The instruments call the platform's `sin`, `cos`, `atan2`, `exp`, `sqrt`. The kernel
and the referee in kernel mode use: `l1_sincos` (L1, unchanged; one call per distinct argument; `|x| < 64`
or it traps); `l2_atan2` for `y >= +0` (L2, unchanged; every call here has `y` a square root); S4's `$a_exp`
(for `2p = 1 - exp(-h)` only). **A gate on the freeze (FG2, section 14):** the list of every platform call in every bound
function, by a search of the sources, so that no call is met for the first time by a fragment's author. The
ramp shapes (`exp`, `erf`, `sin` in `ramp.rs`) are not kernel work: a schedule reaches the kernel as an
array of f64 bits (section 2b).

**`min`, `max`, `rem_euclid`.** As L2: written out as comparisons, never WebAssembly's `f64.min`/`f64.max`.
The plane's position `sigma` is formed by the host and handed in as bits; the kernel tests a box site against
it in integers (twice the coordinate sum, against twice `sigma`).

**Reductions are in mesh order.** Every total over sites is: along axis 0 left to right from `0.0` (a
line); the lines of a plane in rising axis-1 index from `0.0`; the planes in rising axis-2 index from `0.0`.
Every total over lines of the line lane is the instrument's: blocks of 256 lines, each line then each spin
start, the blocks summed in rising index. Neither depends on a thread count, a launch shape or a shard
count. On the box this differs in its last bits from S1's one flat sum: S1's `norm3` and `m2_a` are
unchanged, and S1X exports its own.

## 2. What S1X adds to S1

### (a) Size

A ring of `n` half-cells per axis, `n` even, held in the header as `n_0, n_1, n_2`. Site
`(x_0, x_1, x_2)` has index `x_0 + n_0 (x_1 + n_1 x_2)`; neighbours wrap by compare and subtract (no
mask: 12 and 24 are sizes). S1's storage, four f64 a site.

| lane | sizes | engine |
|---|---|---|
| L | `n` even, `8 <= n <= 4096` (the campaigns use 32, 512, 2048, 4096) | WebAssembly and device |
| B | `n_a` even, `4 <= n_a <= 64`: the boxes of 16 and 32 cells, V-C's 6 and 12 | WebAssembly and device |
| B | `n_a = 512`: the box of 256 cells | device only, audited by the kernel on sampled slabs (ruling 4) |
| R | `L <= 32` cells: blocks of dimension `4L <= 128` | WebAssembly and device |

**The sub-step on the box** is S1's `S_a(z)`, with S1's three axis rules and S1's `0.5` factors, for any
hop `z >= 1` (V-C hops 3 and 6). The frame is S1's; with `cycle = 1` it is S1P's beat P. The start is no
longer fixed: the host writes the cells (a point, a packet, a plane wave) as bits. Each sub-step reads one
buffer and writes the other in mesh order, then the two exchange names. No frame cap: the tier is not exact
arithmetic and does not claim to be.

**The sub-step on the line** is `Line::frame`'s: on the driven axis `a`, `to_pq` (the `sigma_a` sector
basis, with the constant `H = 1/sqrt 2` of S0), the shift of sector `P` by `+z` and `Q` by `-z`, `from_pq`;
on another axis `b`, the on-site turn `rot_mat(b, z * kh_b)` at every site in index order.

### (b) The drive: a step rule per region

A rule is chosen per run and applies on the driven axis. Order inside one sub-step of size `z` on that
axis, binding: **the flip (W0), the hop, the wall unitaries, the extra operator, the on-site family.**

| rule | instrument | what |
|---|---|---|
| plain | `Perm::plain` | S1's hop |
| `D_m`, whole extra hops | `Ext::D(m)` | hops of `m z` |
| `WhA`, `WhB` | `Ext::WhA`, `WhB`, `hop_wh` | one more plain hop of 1 after each `z = 2` hop (A) or each `z = 1` hop (B) |
| on-site turns `O1` to `O4` | `osite_mats`, `apply_onsite` | a turn at each site after the sub-step, uniform or patterned by cell |
| `K_R`, finite range | `Ext::K(r)`, `taps_row`, `kernel_taps`, `sector` | taps `-R .. R` at stride 2 on each sector; the `Q` taps are the `P` taps reversed and conjugated; the taps are table input |
| `G`, the smooth local turn | `Ext::G(kind, r)`, `taylor`, `Mask` | `exp(-i beta X)` on sector `P` and `exp(+i beta X)` on `Q`, `beta = lambda z / 2`, by the series: at most 80 terms, stop when the largest part of a term is below `1e-20`, term `j` scaled by `-beta / (2 j)`; kinds flat, rect, fej; with a mask, `sqrt(chi)` before and after each application |
| S2, the doubled-hop slab | `s2_base`, `s2_perm`, `WallRule` | hop `2z` on `[x0, x1)`, `z` outside; at the entry wall the `z` clashing `Q` states go to the holes `x0 + z + perm[j]` in sector `P`; at the exit wall the `z` clashing `P` states go to `x1 - 2z + perm[j]` in sector `Q`. The plain rule (`WallRule::plain`) is `slab_perm`'s wall rule; the other `(mask, perm)` choices are family (i) |
| wall family (ii), (iii) | `wall_u`, `apply_wall_u`, `cfg_family` | listed 2 by 2 unitaries in the sector basis at listed sites, after the hop |
| S2T and the `m`-tick slab | `s2t_perm`, `rf_map`, `rfi_map`, `tick_ops(m)`, `EL::op` | `U_m = W_slab^(m-1) W_full`: the beat on the ring, then `m - 1` beats on the slab alone with the reflecting shift (forward for `m >= 2`), or `1 - m` inverse slab beats (`m <= 0`). `m = 1` is the free walk, `m = 2` is S2T, `m = 0` the frozen region, `m = -1` the reversed region |
| W0, the flip defect | amendment 2, section 7 (text; written on the kernel first) | with switch `w = 1`: before each shift of size `z` on the driven axis, exchange `P` and `Q` on the sites `[x0, x0 + z)` and `[x1 - z, x1)`. Everything else plain |
| the kick | `apply_kick` | one on-site turn at one site at one beat |
| a schedule | `ramp`, `schedule`, `weight_after`, `ramp_r_substep`, the train | the strength of the beat (or of the sub-step) read from the array LAMS: the time boundary is a step, the ramp a rise, the train an alternation. The host fills LAMS; in the pins it is written as bits |

A rule the header does not hold is refused: the call changes nothing, adds 1 to `refusals`, returns 0.

### (c) The read at a place

MOVING-READ-1's channel C1 on the plane `x_1 + x_2 + x_3 = sigma (mod L)`, with Kraus operators
`K_0 = P_off + sqrt(1 - 2p) P_on` and `K_1 = sqrt(2p) P_on s_n`, `2p = 1 - exp(-h)`, `s_n = n . sigma`.
The plane moves with the period: `sigma = (c + (d / 3) S) mod L`, `S` the front sum at that application,
3 cells a frame; `d = +3` rides the front, `-3` runs against it, `0` stays. One application a period, at one
place among the sub-steps, **the read first, then the walk**.

| kernel | instrument | what |
|---|---|---|
| `sxr_block(L, k, place)` | `Block::new`, `beat_from_n`, `su2` | the period's matrix `B_q` at each `q = 2 pi m / L`, `m = 0 .. 2L - 1`, for the carrier's sub-step list (beat P from a start, the frame, V-C's `U(3k)`) |
| `sxr_walk` | `Block::walk` | `rho_qq' <- (B_q rho_qq') B_q'^dag`, `q` then `q'` rising |
| `sxr_read(sigma, h, ch)` | `Block::read` | channel `A` on the plane through `phi(q) = sqrt(f) e^(-i q sigma)`, `f = 1/(2L)`; or the record's read with no place (`Global`); or its dilution by `f` (`Diluted`, G1's plant) |
| `sxr_fid` | `fidelity_vec` | `<psi| rho |psi>` |
| `sxr_deriv` | `read_deriv` | the channel's exact derivative in `2p` at `p = 0` |
| `sxr_branch(i, sigma, h)` | `kraus_period_vec` | one Kraus branch then one period, on a block vector |
| `sxb_mask(sigma2, kind)`, `sxb_kraus(i, h)` | `BoxWalk::mask`, `kraus` | the same read on the box, on a vector; the plane, the tilted plane and the plane along `e_1` |

The full density matrix of the box (dimension 3,456 at V-C, `L = 6`; 191 MB) is not carried. It is used in
one gate (G5) and is built there by the host from `sxb_` calls on its columns, as `BoxRho::conj_by` does.

### (d) The mode lane

| kernel | instrument | what |
|---|---|---|
| `sxm_frame_d(k, d)` | `frame_orient::frame_matrix_d` | `U_d = ((((A B+) C) B-) A)`; at `d = 0`, `walk3::frame_matrix` |
| `sxm_omega(U)` | `frame_orient::omega_of` | `c = 0.5 (U00.re + U11.re)`, the three symmetrised traceless parts, `atan2(sqrt(..), c)` |
| `sxm_rot`, `sxm_frame`, `sxm_beat` | `held_reads::rot`, `frame`, `beat` | unit quaternions, `mul(a, mul(b, mul(c, mul(b, a))))`, beat P as three frames |
| `sxm_list(subs, k, place)` | `beat_from_n`, `beat_cut`, `sym::eval` | the product over any list of `(axis, size)` from any place |
| `sxm_driven(k, a, lambda)` | `drift::beat_driven` | every turn on axis `a` scaled by `1 + lambda` |
| `sxm_grad` | `beat_grad` | the beat and its three momentum derivatives |
| `sxm_symbol(rule, a, lambda, k)` | `modes::symbol`, `band_vel` | the symbol of each local rule and its band velocity |
| `sxm_eig` | `eig_plus`, `perp`, `fix_gauge` | the band vectors |
| `sxm_run(k, a, LAMS, ..)` | `exact_run`, `r_k`, `weight_after` | the state carried through a schedule of beats; the weight left in the other band; the displacement |
| `sxm_omega_q` | `held_reads::omega_of` | `atan2(|v|, w)` of a quaternion |

Every mode call has a batch form: `count` records in MIO, results written beside them, one call. A mode is
independent of every other mode.

### (e) The reads

Each is the function named, in its order; sums in section 1's mesh order.

| read | instrument |
|---|---|
| norm, weight at a site, the profile summed over lines | `Line::norm`, `weight`, `profile_add`, `front_run` |
| fronts: the hard front, the weight beyond `r`, the `eps`-front | `radial`, `hard_front`, `tail_beyond`, `eps_front` |
| a region's weight and centre; reflected and transmitted fractions | `region_weight`, `region_centre`, `wall_run`'s windows |
| band weights at a momentum window | `spectrum`, `window_k`, `band_spectrum`, `band_at` |
| the echo: overlap with the start, largest difference, touch weights | `inner`, `inner_on`, `max_diff`, `touch_weight` |
| the weight in the other band; the displacement | `exact_run`'s `p_minus`, `d_tot` |
| the eigenphase at a momentum | section (d) |
| the fidelity under the read | `fidelity_series`; `rate_fit` and `rates` are host arithmetic on it |
| box totals: norm, second moments, reach, the centre | S1's, in mesh order; `Walker::centre`, `marginals` |
| the colour of the reflection (SHIFT), the trains' `R_N` | amendment 2, sections 4 and 8 (text; ruling 6) |
| digests | FNV-1a 64 (SPEC section 7) over the window's cells, over PROF, over RHO |

`hard_front` compares a weight with `0.0`. It is a read of the support, and the support is set by the
shifts alone, so it is the same integer in both modes of the referee. XG2 holds it to that.

## 3. Memory added (offsets in bytes; fixed at the freeze)

`(global $HEADX i32 (i32.const 0x1F30000))`; the region is `0x110000` bytes, pages 499 to 515. The box lane
uses S1's CELLS3 and SCRATCH3 as its two buffers (`n_a <= 64`); `w3_init` and `sxb_init` each clear them,
and each tier's scripts call its own init first.

| offset | size | name |
|---|---|---|
| 0x000000 | 0x1000 | header: lane, `n_0, n_1, n_2`, `a`, rule, `m`, `x0`, `x1`, `z`-classes, `w`, `cycle`, `t`, window `lo, hi`, `kh[3]`, `lambda`, `L`, `place`, `refusals`, OUT (16 f64) |
| 0x001000 | 0x1000 | RULE: wall choices, wall unitaries, taps, generator coefficients |
| 0x002000 | 0x8000 | LAMS: 4096 f64 |
| 0x00A000 | 0x6000 | BQ (128 matrices), PHI, SN, PSI |
| 0x010000 | 0x20000 | LINE0 |
| 0x030000 | 0x20000 | LINE1 |
| 0x050000 | 0x40000 | PROF: 8 checkpoints of 4096 f64, and their norms |
| 0x090000 | 0x40000 | MIO: mode batch records |
| 0x0D0000 | 0x40000 | RHO: `(4L)^2` complex, `L <= 32` |

The tier posts nothing to the ledger and writes no marks through S1X's exports: it is an instrument tier.
S1's marks still draw the box lane's cells when the host asks for them.

## 4. Fragments and exports

`src/d0_modex.wat`, `d1_linex.wat`, `d2_boxx.wat`, `d3_readx.wat` (hand-written) and `d4_table_s1x.wat`
(generated by `pinx.rs`: `PI` and the constants the bound functions name, as hexadecimal f64 literals).
No `v128` (ruling 3: `SPEC.md` section 2 does not permit it).
Exports by lane: `sxm_*` (section 2d, each with `_batch`); `sxl_init`, `sxl_rule`, `sxl_set(ptr)`,
`sxl_delta(x, s)`, `sxl_kh(b, c)`, `sxl_beat(count)`, `sxl_tick(m, count)`, `sxl_ops(ptr, count)`,
`sxl_block(first, last)` (a block of lines of a front run into PROF), the reads of 2(e), `sxl_digest`;
`sxb_init(n_0, n_1, n_2)`, `sxb_cycle`, `sxb_frame(count)`, `sxb_sub(a, z)`, `sxb_mask`, `sxb_kraus`, the
totals, `sxb_plane_total(which, x_2)`, `sxb_digest`; `sxr_*` (section 2c); `sx_refusals`.

## 5. The referee

`engine/crates/holon-kernel-ref/src/walkx/` (`pub mod walkx;`): the campaigns' instruments, moved here
source for source with one switch threaded through them, `Mode { Platform, Kernel }`.

- **`Mode::Platform`** calls Rust's `sin`, `cos`, `atan2`, `exp`, keeps each instrument's own form of the
  hop, its own index order and its own sums. It is bit-equal to the instrument that produced the banked
  results. The proof is XG2(a): the frozen sources are kept verbatim under `engine/kernel/frozen/<campaign>/`
  with a digest file, the gate checks each digest against `git show <commit>:<path>`, includes them by
  `#[path]`, and compares bits on the pinned states.
- **`Mode::Kernel`** differs in exactly four things, and the list is closed: (1) the kernel's sine, cosine,
  arctangent and exponential; (2) on the box, S1's form of the sub-step in S1's index order (MOVING-READ-1's
  `BoxWalk::substep` projects and accumulates; the two forms are expected equal as numbers at every site,
  differing only in signs of zero, and XG2(b) counts them); (3) section 1's mesh order for totals on the
  box; (4) the window. It is bit-equal to the kernel (XG1).
`examples/pinx.rs` writes `d4_table_s1x.wat` and `pinsx.json` (kernel mode). `examples/gatex_ref.rs` is
XG2.

**Amendment 2's arms** (ruling 6) have no instrument. Their referee, `walkx/amend2.rs`, is written with the
fragments from the amendment's text, in kernel mode only; XG1 holds the kernel to it, and the amendment's
own gates (G-W0, G-SHIFT, G-TRAIN, G-TRAIN-S2T) and plants (28, 70 to 75) hold both to the walk.

**The host arithmetic** (ruling 2): fits, statistics, projections, searches and comparisons with outside
data stay in the campaigns' crates, in Rust. They take the kernel's reads as hexadecimal bits. They are not
bit-bound; they are deterministic, and each keeps the plants its campaign gave it.

## 6. The device lane: the kernel on the GPU

The device text is CUDA in `engine/crates/holon-gpu`, double precision, flags as L1's lane
(`-fmad=false -prec-div=true -prec-sqrt=true`, host `-ffp-contract=off`, no fast math). WebGPU has no
64-bit float, so it cannot carry this tier. The leaf functions (the transcendentals, the matrix and
quaternion products, the per-site rules) are **generated from the fragments' text**, instruction for
instruction, by a small translator run at build time, so the device executes the kernel's own sequence of
operations; only the loops and the launches are written for the device (ruling 5). XG6 holds it.

**Every lane has a device lane, and the card is kept full** (ruling 3). One launch carries many instances
side by side: a mode batch over momenta, directions, offsets, strengths and schedules; the lines of every
transverse momentum, spin start and run of a campaign arm; many blocks over patterns, places and plane
speeds; several small boxes, or the slabs of one large one. Instances share nothing, so batching changes
no bit; XG6 checks it by splitting the same work over different launches.

| part | shape on the device | reductions |
|---|---|---|
| M: every mode function | one thread a record; no neighbour, no shared state | none |
| L: the hop on the driven axis | a stencil along the line: read one buffer, write the other, exchange; one thread a site, all lines of a block at once | none |
| L: the on-site turns, the wall unitaries, the flip, the kick | in place, a thread a site; the turns between two hops stay in registers | none |
| L: `K_R`, `G` | a stencil of range `2R` along the line; `G`'s series is a fixed loop with the instrument's stop test taken over the line by one ordered pass | the stop test: a maximum, order-free |
| L: profile, norm, fronts | one thread a (site, block): the 512 line-starts of a block in order; then the host sums blocks in rising index | fixed, the instrument's |
| B: `S_a(z)` | a stencil of range `z` on one axis; two buffers | none |
| B: the plane mask and the Kraus branch | in place, a thread a site | none |
| B: totals | a thread a line (axis 0, in order); a thread a plane (its lines in order); the host sums planes | mesh order |
| R: the walk | a thread a `(q, q')` pair | none |
| R: the read | the contractions `a`, `bm`, `M`: a thread an output, its `2L` terms in rising `q`; then a thread an entry | fixed, the instrument's |
| over transverse momenta, patterns, axes, strengths, places, starts | independent runs side by side | none |

**The bit rules.** IEEE double add, subtract, multiply, divide and square root only, in the fragment's
order; the kernel's own transcendentals; no fused multiply-add; no reduction whose order depends on the
launch; integer indexing in 64 bits where `n^3` needs it. A shard is a slab of whole planes (a range of
axis 2) with a halo of the sub-step's hop on each side, refreshed before every sub-step on axis 2; a slab
owns its planes' totals; the host sums planes in rising index. Nothing in a result depends on the grid, the
block size, the number of slabs or the number of devices.

## 7. Scripts (`gatex.mjs` and `pinx.rs` run the same)

The generator is L1's, seed `0x5358_2026`, restarted for each script. Every f64 fed to the kernel is written
as bits. No pinned state sits on a campaign's staked point: momenta are drawn, sizes are 24, 40 and 64 on
the box and 96, 640 and 4096 on the line, slabs are drawn.

- **mode**: 4096 drawn `(k, d)` through `sxm_frame_d` and `sxm_omega`; 1024 through each of the other mode
  functions; `k` on an axis, on a face, at `1e-6` and at `pi - 1e-7` value by value; digest and the first
  four in full. The batch form equals the single form on all of them.
- **line-free**: a point start and a drawn dense state, 64 beats, each size; digest and norm every 8 beats;
  the window's edges.
- **line-rule**: for each rule of 2(b) and each of `m = -2, -1, 0, 1, 2, 3`: 16 beats from a drawn dense
  state on a drawn slab; digest every beat; then the same from a point start inside, outside and on each
  wall.
- **line-reads**: every read of 2(e) on the states of the two scripts above; `sxl_block` on blocks 0, 1 and
  the last of a 16 by 16 transverse grid.
- **schedule**: `sxm_run` over 8 drawn schedules of 1, 2, 16 and 64 beats; the sudden step with no beat.
- **box**: a point start and a drawn dense state at each size, 6 frames with `cycle` 0 and 1, hops 1, 2, 3
  and 6; digest, totals and three plane totals every frame.
- **tie**: at `n = 64`, the point start at the centre, `cycle` 0 then 1, 13 frames: `sxb_digest` over the
  whole lattice equals `w3_cells_digest` of S1's `straight3` and of S1P's script, frame by frame. No pin:
  computed in the gate from S1's own pins.
- **read**: for `L = 4, 6, 12, 16`: 8 periods of read and walk from a drawn pure state, channels `A`,
  `Global`, `Diluted`, `d = +3, -3, 0`, two places; RHO's digest and the fidelity every period; `sxr_deriv`
  and `sxr_branch` on the same states; `sxb_mask` and `sxb_kraus` at `L = 6`.
- **refuse**: an odd size, a size above the lane's bound, an unknown rule, a slab outside the ring, a slab
  shorter than `4 z`, `L = 33`, a schedule longer than LAMS: returns and `refusals` pinned.

## 8. Plants (each a one-line change to a copy)

| # | plant | must turn red |
|---|---|---|
| XP1 | `to_pq` on axis 1 with the sign of one imaginary part changed | XG1 (line-free) |
| XP2 | the S2 entry wall's hole written `x0 + z - perm[j]` | XG1 (line-rule) |
| XP3 | the reflecting shift not mirrored (DRIFT-2's plant 35) | XG1 (line-rule, `m = 2`) |
| XP4 | `tick_ops(0)` returning the free beat (the frozen region not frozen) | XG1 (line-rule, `m = 0`) |
| XP5 | W0's flip after the shift on the landing sites (amendment 2's plant 74) | XG1 (line-rule) |
| XP6 | W0 with the switch ignored at `w = 0` (plant 73) | XG1: `w = 0` must equal the plain digest |
| XP7 | the window one site short on the `+` side | XG1 (line-free, the edge pins) |
| XP8 | the on-site turn with a structural zero left out where the operand is `-0` | XG1 (the negative-turn edge state) |
| XP9 | `sxm_frame_d` formed `A (B+ (C (B- A)))` | XG1 (mode) |
| XP10 | `sxm_omega` with `c = U00.re` (not symmetrised) | XG1 (mode) |
| XP11 | the read applied after the walk | XG1 (read) |
| XP12 | `phi` with `+ i q sigma` | XG1 (read) |
| XP13 | a box total summed flat, not in mesh order | XG1 (box totals); and XG6 across slab counts when planted in the device lane |
| XP14 | S1's axis-2 rule with `p_im` and `q_im` exchanged at `z = 3` only | XG1 (box, hop 3); the tie must stay green |
| XP15 | the referee, platform mode, calling the kernel's sine in `rot_mat` | XG2(a) |
| XP16 | a frozen source file with one character changed | XG2(a) (the digest) |
| XP17 | the kernel's cosine coefficient `C1` moved by `1e-12` relative, in the fragment and the referee's kernel mode alike (an error the two share) | XG2(b) |
| XP18 | DRIFT-1's largest reflection at strength 0.05 handed in for strength 0.025 | XG3 (`1.77e-2` against `4.33e-3`) |
| XP19 | one printed value moved by one unit of its last digit after the read; and by a tenth of that unit, which must stay green | XG3 |
| XP20 | an import; and apart, a `memory.grow` in a dead function | XG4 |
| XP21 | the speed gate fed the instrument's time as the device's; and apart, the saturation read fed one instance's throughput at every count | XG5 (the ratio; the read must report no saturation) |
| XP22 | the device lane compiled with fused multiply-add on | XG6 |
| XP23 | the device lane with one slab's halo one plane shallow | XG6 (two slabs against one) |
| XP24 | the device lane, in a production run, with one plane of one sub-step zeroed, outside the audit's sample | XG7 (the plane digests) |

## 9. Gates

- **XG1 bits.** Every pin of section 7 from the kernel equals the referee's in kernel mode.
- **XG2 the referee against the instruments.**
  (a) *Bits, platform mode.* For each campaign, on section 7's states: every bound function of the frozen
  source and the referee's same function return the same bits; `front_run`'s profiles and norms equal at 1,
  4 and 16 threads; `EL` equals `Line` with `cfg_s2t` (the campaign's own G-U2-SAME); the lean `Walker`
  equals `Walk3`.
  (b) *Tolerance, kernel mode against platform mode.* The two differ by the transcendentals. L1 measured the
  kernel's sine and cosine at `1.1e-16` from the platform's. A turn's matrix is then off by at most `2.2e-16`
  in norm, a beat has ten turns off the driven axis, so a state of norm at most 1 moves by at most `2.2e-15`
  a beat. **Bar: every amplitude within `4.4e-15 T` after `T` beats** (twice the bound), and the norm within
  the same. Mode values within `1e-13 max(1, |value|)` (L1 measured `8.5e-14` over a longer product). Block
  entries within `4.4e-15 T` after `T` periods. On the box, kernel form against the projecting form: equal
  under `==` at every site; the count of zero-sign differences is reported. `hard_front` and every other
  support read: the same integer.
  (c) *The tie to S1.* Section 7's tie script: equal digests, 13 frames, both beats.
  (d) *The lanes against each other,* at drawn points, kernel mode: a plane wave on the box after 6 frames
  against `sxm_frame` at its momentum; a line at transverse momentum `(kh_b, kh_c)` against the box at
  `n = 24` summed with that phase; the block at `L = 6` against the box (MOVING-READ-1's G5, to its bar).
  Each within XG2(b)'s bar for its length.
- **XG3 the record.** Each campaign's banked results, recomputed through the kernel and compared to their
  printed digits. For a value printed with last digit `u`: `|kernel - printed| <= 0.5 u + e`, `e` the
  transcendental share from XG2(b) for that read's length, shown beside each row; a count or an integer read
  is equal. A branch read from recomputed values equals the banked branch. The table is filled, row by row,
  by an amendment committed alone when a results file is banked; the fragments' authors do not open a
  running campaign's output before then.

  | campaign | certified against | lanes | state |
  |---|---|---|---|
  | DRIFT-1, part 1 | `conformance/omega/DRIFT1_RESULTS_PART1.md` (the twelve Values rows, the eleven branch rows), and the VALUES lines of `drift1_runs/modes_L32`, `modes_L16`, `tb_L32`, `tb_L16` (`.txt.gz`) on `origin/omega/drift1` | M | **banked: the first record** |
  | DRIFT-1, packet arm | its part 2 results, when banked | B, and the ruling on kind `N` | unread; not run |
  | DRIFT-2 | `DRIFT2_RESULTS*.md` and the outputs under `conformance/omega/drift2/`, when banked (stake, amendments 1 and 2) | M, L | running |
  | MOVING-READ-1 | `MOVING_READ1_RESULTS.md` and its run outputs, when banked | R; M and B for its gates | running or queued |
  | FRAME-ORIENT-1 | `FRAME_ORIENT1_RESULTS.md` and the run record of `frame-orient1`, when banked | M | running or queued |

  FRAME-ORIENT-1's banked numbers will have come from the device's own sine and cosine, which its G1 holds
  to the CPU at `1e-13`; that enters `e` for its rows.
- **XG4 regime.** No import; no `memory.grow`; `(memory 516 516)` before and after; every earlier gate
  script in its recorded state on the joined kernel; every earlier tier's pins byte-identical when
  regenerated (only the `kernel.wasm` line of each digest file changes).
- **XG5 speed, staked, read on the device** (ruling 3). The production engine of every lane is the device
  filled with kernel instances: a batch of modes, the lines of many runs, the slabs of a box, many blocks,
  side by side. The instrument is timed on 16 threads in its own scheduler job; the device with nothing else
  on it; `grace-sched status` and `nvidia-smi` printed at start and end; five alternations, ratio of medians.

  The banked rates the arithmetic stands on: L1's kernel point, about 5,900 operations in `740 ns`, is
  8 operations a nanosecond on one thread, and its instrument 2.5 (`2332 ns`); S1's full sweep is
  `12 ms / (5 x 262,144)`, `9.2 ns` a site and sub-step with the copy; a platform sine or cosine is 7 to
  `13 ns`; `l1gpu` made `7e7` points a second, **`4.1e11` operations a second in double on this device**.
  Sixteen threads of this CPU (8 fast cores, 16 slow) are taken as 12 fast ones. Memory: the device about
  300 to 500 GB a second, the host 35 to 50.

  | lane | the instrument on 16 threads | the device, full | **staked** | expected |
  |---|---|---|---|---|
  | M: `omega` at a point | about 250 ns a point on a thread (14 platform calls at 7 to 13 ns, four general products of 64 operations, `atan2`): `6e7` points a second | about 300 operations a point (four `l1_sincos`, about 80 for the products with their zeros left out, `atan2`): `4.1e11 / 300 = 1.4e9` points a second | **at least 10 times** | 23 |
  | L: one beat, whole ring | 430 operations a site and beat (10 turns of 28, 5 hops of about 30 through the table), 60 to 170 ns on a thread: `7e7` to `2e8` site-beats a second | 200 a site and beat (10 turns of 12, 5 hops of 16). A front run's 8,192 line starts of 4,096 sites are `3.4e7` sites, 2.15 GB in two buffers, five passes a beat: about 45 ms a beat by bandwidth (16 ms by arithmetic): `7.5e8` site-beats a second | **at least 4 times** | 4 to 11 |
  | L: a front run of `T` beats from a point | the whole ring every sub-step | the window, `6T + 7` sites on average | **at least 12 times at `T = 128`, `n = 4096`** | the row above times `4096 / 775 = 5.3`: 20 to 58 |
  | B: the 256 box | 4.29 GB read and written in place a sub-step: 0.17 to 0.25 s | 8.59 GB a sub-step: 17 to 29 ms (3 ms by arithmetic) | **at least 4 times** | 6 to 14, the ratio of the two memory bandwidths |
  | R: one period at `L = 32` | about `330 nq^2 = 1.35e6` operations at 3 to 6 a nanosecond a thread: `4e4` periods a second | `4.1e11 / 1.35e6 = 3e5` periods a second, with enough blocks in flight to fill the card | **at least 4 times** | 5 to 11 |

  Reported beside the M row: the device lane against FRAME-ORIENT-1's own CUDA kernel (expected about 2, by
  operation count; both finish that campaign's grid of `2^22` points in milliseconds).

  **The saturation read**, per lane: throughput against the number of concurrent instances (records in a
  mode batch, lines, blocks, boxes of 64 side by side), doubled from 1 until a doubling adds under 5 %, or
  the device's memory is full. Printed as a table; the staked ratio is read at the saturated count. The
  count at which each lane saturates is what a campaign's amendment uses to size its batches.

  **WebAssembly, one thread, against one frame of 16.7 ms** (reported; feeds no outcome):

  | lane | expected cost | what fits in a frame |
  |---|---|---|
  | M | about 65 ns a point | `2.6e5` points: FRAME-ORIENT-1's whole `2^22` grid is 16 frames, 0.27 s |
  | L | 25 to 50 ns a site and beat | `3.3e5` to `6.7e5` site-beats: one ring of 4,096 for 80 to 160 beats, or a point start for its first 230 beats |
  | B, the 32 box | about 6 ns a site and sub-step without the copy | one full frame of the walk on `64^3` is about 8 ms (S1 measured 12 with the copy); a beat does not fit; from a point start, the first frames do (S1: 2.1 ms) |
  | R | about 0.15 ms a period at `L = 32`, 0.04 at `L = 16` | about 110 periods at `L = 32` |

  Against the instrument on one thread these are expected at 3 to 4 (M), about 3 (L; 1.2 to 7), 1 to 1.5
  (B) and about 2 (R). They are printed and not staked.
- **XG6 the device's bits.** Every pin of section 7 from the device lane equals the kernel's, bit for bit;
  and the same bits at three launch shapes (blocks of 64, 256 and 1024 threads; grids of 1, 127 and the
  largest), at 1, 2, 3 and 7 slabs on the box at `n = 64`, and with the lines of a block split over 1, 2 and
  5 launches. At `n = 512` (no kernel run exists): 2 frames from a drawn sparse state at 1, 2 and 5 slabs,
  equal plane digests; and the planes that the same state reaches at `n = 64` embedded, equal to the kernel's.
- **XG7 the audit, in every production run of the device lane** (a gate of that run): (i) every plane
  digest of every checkpoint returned exactly once; (ii) the norm total, plane by plane; (iii) every
  sub-step `s = s0 + 1009 i` (`s0` the run's seed mod 1009): a drawn slab of 4 planes and the halo it reads
  are copied to the host before the sub-step, the WebAssembly kernel makes the sub-step on that slab, and
  its planes' digests equal the device's; (iv) for mode batches, every record `r = s0 + 1009 i` recomputed
  by the kernel, equal bits. A red audit voids the run.

## 10. Outcomes: exactly one per lane, read in this order; the tier's outcome is the four letters M L B R

- **(d) not certified.** XG1, XG2, XG3 (the rows that exist) or XG4 red on the lane, or one of its plants
  XP1 to XP20 missed. Nothing changes in any campaign; the failing gate is reported.
- **(c) the kernel certified, the device not.** Not (d), and XG6 or one of XP22 to XP24 red on the lane.
  The WebAssembly kernel ships for the public page and as the auditor. No campaign arm moves: the production
  engine is not certified, so the speed stake cannot be read.
- **(b) certified with the device, speed owed.** Not (d) or (c), and the lane's staked XG5 bar missed or
  XP21 missed. The lane ships; no campaign arm uses it until a further speed stake is met.
- **(a) certified.** Every gate of the lane green, every plant caught. Campaign arms may use the device
  lane, with XG7 in every run.

**What certified lets a campaign do.** Nothing frozen changes: no stake, bar, branch, ruling or banked
number. The banked results keep their label, referee-only, and gain one line: reproduced on S1X to their
printed digits (XG3's row). A later arm or a rerun moves to the kernel by an amendment to that campaign,
committed alone, that names the lanes it uses, their outcome letters and the kernel's digest.

| campaign | needs at (a) | then |
|---|---|---|
| FRAME-ORIENT-1 | M | reruns and new offsets or radii on the kernel; the device's own sine and cosine leave the instrument |
| DRIFT-1 | M for part 1 | part 1 reruns on the kernel. The packet arm waits on the non-local tier (ruling 1) |
| DRIFT-2 | M and L | later arms (longer rings, finer transverse grids, new wall rules) on the kernel. Amendment 2's arms are written on the kernel from the start (ruling 6); they are read once the lane they run on is at (a) |
| MOVING-READ-1 | R; B for G5 | second order, `L = 32`, V-frame and larger `L` on the kernel |

## 11. The build, in certified steps, smallest first

Each step ends with its pins, its plants and its slice of XG1, XG2, XG4 and XG6 green before the next
begins. Section 14's gates come before step 1.

1. **The frozen sources and the two modes.** `frozen/`, the digests, `walkx` with `Mode`; XG2(a) for the
   mode functions. No kernel yet.
2. **M1: one function.** `sxm_frame_d` and `sxm_omega` with the batch form. XG1, XG2.
3. **The device's first bits.** The translator; M1 on the device; XG6 for the mode script at three launch
   shapes; XG5's M row with its saturation read. This is the cheapest test of the whole premise that doubles
   come back bit for bit.
4. **M2: the beat on lists, the driven beat, the schedule,** kernel and device.
5. **XG3's first row: DRIFT-1 part 1.** The first record certified.
6. **Amendment 2, SHIFT and G-SHIFT (d)** (mode lane), written on the kernel with their referee.
7. **Amendment 2, TRAIN and BENCH-POS** (mode lane: schedules of boundaries; the added strengths).
8. **L1: the free line, the window, the reads,** kernel and device (lines of a block side by side).
9. **L2: `D_m`, `WhA`, `WhB`, the on-site family, `K_R`.**
10. **L3: S2 and its wall rules, the wall unitaries, S2T, the `m`-tick slab, the kick.**
11. **Amendment 2, W0** (line lane), with G-W0 and plants 73 and 74 as the amendment states them.
12. **L4: the smooth local turn `G` (polynomial kinds) and its mask.** XG5's L rows.
13. **B1: the box at any size, both beats, hops 3 and 6, the two buffers, mesh-order totals, the tie;**
    the device at `n <= 64` with slabs.
14. **R1: the block, the read, the box's mask and Kraus branch; XG2(d);** the device; XG5's R row.
15. **B at 512 on the device and XG7;** XG5's B row.
16. **XG3's remaining rows as results are banked; one amendment per campaign.**

## 12. Running it on the shared box

As L2 section 12, unchanged: every build, gate and run through
`~/.local/bin/grace-sched run --owner holon --kind "S1X <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
one at a time, never detached; exit 75 means resubmit. Device jobs never run while a LOCK-ENTROPY or
ARRAY-DRIVE-1 GPU phase runs or is reserved, check `nvidia-smi` for other processes before the context
opens, and run one at a time. The 256 box needs 8.6 GB of the device's 16.4 GB and is cut into slices of
frames with the plane digests kept on disk.

## 13. Rulings (the research lead, 2026-12-07, on the draft's six questions)

1. **The non-local hop is not in S1X.** DRIFT-1's kind `N` (the transform along every line, the dense
   exponential on a slab) stays referee-only for now and gets its own tier later. DRIFT-1's packet arm
   waits on that tier.
2. **Host arithmetic.** Fits, statistics, harmonic projections, searches and comparisons with outside data
   are Rust in the campaigns' crates, fed the kernel's reads as bits. They are not bit-bound. They are
   deterministic (the same reads give the same output on any thread count) and each is gated by its own
   plants in its campaign.
3. **Speed.** The win is the device filled with parallel meshed kernel instances. The staked speed gate of
   each lane is read on its production engine, which is the device lane; every lane has one (M and L
   included), batched across momenta, directions, worlds and runs so the card is full, with a saturation
   read. The single-thread WebAssembly kernel is for the public page's demonstrations: its figures are
   reported against one frame of 16.7 ms and feed no outcome.
   *Fixed-width SIMD:* allowed only if `SPEC.md`'s regime permits it and every bit is unchanged. It does
   not, as written: `SPEC.md` section 2 reads "`f64`, `f32`, `i32`, `i64` core instructions only. No `v128`
   in S0. No relaxed SIMD ever", and `build.sh` validates the whole joined kernel with
   `--features=-simd,-relaxed-simd`. So S1X uses no `v128`. Using `f64x2` in a later tier needs an amendment
   to that section and to `build.sh`'s flag; none is proposed here.
4. **The 256 box** is device-only, with the WebAssembly kernel auditing sampled slabs (XG7), as drafted.
5. **The device text** is the leaf functions translated from the fragments' text at build time, so the
   device runs the kernel's own operations, and XG6 holds it. The machine is this one, an RTX 4090 Laptop
   GPU with 16,376 MiB; every device figure is computed on the banked 0.41 TFLOPS in double.
6. **DRIFT-2 amendment 2's arms** (W0, SHIFT, TRAIN, BENCH-POS, and G-SHIFT (d)) are written on the kernel
   first, with no standalone Rust instrument before them. Their referee is written with them in
   `holon-kernel-ref` (`walkx/amend2.rs`), in kernel mode only: there is no platform mode for them, since
   no instrument exists to be bit-equal to. They are build steps after the first record is certified
   (section 11, steps 6 to 8).

## 14. Gates on the freeze itself

This draft is not frozen until all three are green; the freeze commit records each.

- **FG1 the instruments are committed and pushed.** Every row of section 1's source table names a commit
  reachable from a branch on `origin`: MOVING-READ-1's `moving_read.rs` and `src/bin/moving_read1.rs` and
  FRAME-ORIENT-1's `frame_orient.rs` and its `holon-gpu` files, committed exactly as they ran (the commit
  message says so and names the run); DRIFT-2 amendment 1's `echo.rs` and `sym.rs` (`07e32c0c`) pushed. The
  check: `git cat-file -e <commit>:<path>` for every bound file, and `git branch -r --contains <commit>`
  non-empty.
- **FG2 the full list of platform calls.** A table, one row per bound function of section 2, of every call
  to `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`, `exp`, `ln`, `powf`, `powi`, `sqrt`, `hypot`,
  `rem_euclid`, `round`, `floor`, `min`, `max`, `clamp` it makes, directly or through a callee, made by a
  search of the committed sources and attached to the freeze. A call with no kernel counterpart in section 1
  either gets one there or its function leaves section 2.
- **FG3 the review.** One adversarial review, its findings applied in one pass, the draft before it kept
  beside it.