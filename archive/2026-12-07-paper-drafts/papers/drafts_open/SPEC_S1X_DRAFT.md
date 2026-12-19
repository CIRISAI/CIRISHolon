# The kernel, S1X: the driven and read walk. Part M, the mode lane. The contract every fragment is written against

FROZEN 2026-12-07. Nothing here has been written, built or run. The adversarial review
(`open2/s1x_review/SPEC_S1X_REVIEW.md`: B1 to B5, M1 to M9, m1 to m9) is applied to this part in full; the
draft it read is `open2/SPEC_S1X_DRAFT.pre_review.md`, and the one before the research lead's first rulings is
`open2/SPEC_S1X_DRAFT.pre_rulings.md`. The reviewer's last check (L1 to L6, appended to the review) is applied too; the text before it is
`open2/SPEC_S1X_DRAFT.pre_lastcheck.md`. Section 12's gates on the freeze are recorded with the commit, which
carries this file alone. Earlier SPECs stay in force (S0 to S4, S1P, S1R, L1 and its amendment 1, L2). Names, offsets and
operation order here are binding: the gates compare bits.

**What is frozen here, and what is not.** S1X has four lanes (section 0). This contract binds **one: the mode
lane M**, with its eight build steps: the first proof that the device returns the kernel's bits, the first
record (DRIFT-1 part 1), and DRIFT-2 amendment 2's mode arms (SHIFT with G-SHIFT, TRAIN, BENCH-POS). The line
lane L, the box lane B and the block lane R are **not yet a contract**. Each is bound later by an amendment
committed alone before that lane's first build step. Their sections as reviewed, and the review's findings
still to be applied to them, are appendix A. Mode functions of campaigns whose instruments are not yet
committed are appendix B.

S1X part M adds one tier beside the others and changes one S0 line: the memory is `(memory 508 508)`.

Read for this contract: as listed in the reviewed draft, and in addition the banked DRIFT-1 outputs
`drift1_runs/modes_L32.txt.gz` and `tb_L32.txt.gz` (`origin/omega/drift1`), `examples/drift1.rs` at `10559da8`
(`pair_res`, the time-boundary rows), `SPEC.md` section 2 and `build.sh`, and `DRIFT2_AMEND2.md` sections 3, 4
and 8. **No output of any running campaign was opened.**

## 0. Why, and what it buys

The research lead's rule of 2026-12-07: no standalone Rust instruments. Every campaign runs on a kernel tier,
and the GPU path is the kernel itself on the GPU, bit for bit. DRIFT-1, DRIFT-2, MOVING-READ-1 and
FRAME-ORIENT-1 ran or are running on Rust code that writes S1's walk again. Their runs finish as they are,
labelled referee-only. S1X is the tier they move to.

| lane | the state | who uses it | status |
|---|---|---|---|
| **M**, mode | one momentum; the walk is a product of unit quaternions or 2 by 2 matrices | DRIFT-1 part 1; DRIFT-2 amendment 2's SHIFT, TRAIN, BENCH-POS; later FRAME-ORIENT-1 and DRIFT-2's own mode arms | **bound here** |
| L, line | position along the driven axis, a plane wave across the other two | DRIFT-2's fronts, slabs, walls, echo, W0 | appendix A |
| B, box | position on all three axes | MOVING-READ-1's box gates; the 256 box | appendix A |
| R, block | a density block on the momenta a plane read couples | MOVING-READ-1's staked reads | appendix A |

**What has not been shown on this machine, and is tested first.** A device lane returning the kernel's doubles
bit for bit. L1's lane agreed with its referee to `3.3e-14`; L2's is gated at `1e-13` with the count of equal
points only reported. Step 1 of the build (section 10) is that test, on functions the kernel already holds.

**What the kernel does once where the instrument repeats work** (the kernel's bits against its own referee are
unchanged by any of these): a turn about one axis is a quaternion with two non-zero parts, so a product with
it is 12 operations where the general product is 28; a driven beat has six distinct turn angles where the
instrument calls the platform's sine and cosine 30 times; no heap.

**Expected gain on the production engine**, the device filled with mode records (arithmetic in XG5): the
device against DRIFT-1's instrument on 16 threads, on a 256-beat exact run, **12 to 43, staked 10**. One
WebAssembly thread is the public page's engine and is reported against a 16.7 ms frame (about `8e4` beats of
an exact run a frame); it feeds no outcome.

Doubles on this device are slow: the banked `l1gpu` rate is `4.1e11` operations a second, about four times the
sixteen CPU threads together. The device is an RTX 4090 Laptop GPU with 16,376 MiB.

## 1. Numbers and the binding order

All arithmetic is f64. No fused multiply-add. `f64.sqrt` is IEEE. No `v128`: `SPEC.md` section 2 reads
"`f64`, `f32`, `i32`, `i64` core instructions only. No `v128` in S0. No relaxed SIMD ever", and `build.sh`
validates the joined kernel with `--features=-simd,-relaxed-simd`.

**The binding order is the instrument's.** Every function of section 2's table is computed with the
operations, the operands and the order of the function it names, every fault switch off (`Fault::NONE`), in
these files at commit `10559da8` (reachable from `origin/omega/drift1`; `DRIFT1_RESULTS_PART1.md` names it as
the instrument of the banked run):

| file under `engine/crates/holon-closure/` | sha256 at `10559da8` | bound for |
|---|---|---|
| `src/drift.rs` | `038015329521f45a44cedbdb05948cce2d1d5bc6cd7a800609b8d926a3863e4f` | the functions of section 2 |
| `src/held_reads.rs` | `b985a89538f751f0144aeccf1b40aa0370aaffa6ecdf99a67c8654aa2a55a4cb` | `rot`, `mul`, `frame`, `beat`, `omega_of`, `SUBS`, `substeps`, `period`, `par_map`. This is the version without `beat_from_n`; `origin/main` holds a later one (`4e24b016…`) which this contract does not bind |
| `src/held_charge.rs` | `974ba874c5e95bf46db2d84ed9d8c946bb0edb04081b0860cd8d4ad83fb2e649` | the held patterns (host arithmetic; needed to reproduce the record) |
| `src/walk3.rs`, `src/lib.rs` | as at `10559da8` (`lib.rs`: `3b929e87…`) | compiled, not bound (`drift.rs` reaches `walk3` in a test and in the walker) |
| `examples/drift1.rs` | `0ca553780701ebc2c5c3213b52459523bd90b6b7e9f371fbd9552ccc4572f58f` | the record's printing and its host arithmetic |
| `Cargo.toml`; `engine/Cargo.lock`, `engine/rust-toolchain.toml` | `de84b107…`; as at `10559da8` | the build |

Where this file restates a formula, the restatement and the source agree; where they ever disagree, the source
binds and the restatement is corrected by amendment. If an instrument file changes after the freeze, its row
changes by amendment and XG2(a) and XG3(0) are read again.

**Amendment 2's arms have no instrument** (ruling 6). `DRIFT2_AMEND2.md` at `6a4270f5`, sections 3, 4 and 8,
binds them, through section 2's composition of functions that are themselves bound above.

**What a fragment may do differently, and only where every exported value has the same bits as the referee in
kernel mode** (the sign of a zero included): compute a value once and reuse it where the referee computes the
same operation on the same operand bits; leave out an operation with a structural zero (L1's rule); skip a
value never read.

**Signs of zero and zero reads.** `0 - T` is not `-T`. "The same bits" in this contract always means the
kernel against the referee in kernel mode (XG1) or the device against the kernel (XG6). Between the referee's
two modes a signed sum that is exactly zero in one can be `-0`, `+0` or a residue in the other (the banked
record prints `W -0.000e0`); that comparison is XG2(b)'s and XG3's, by tolerance and by class.

**Transcendentals.** The instrument calls the platform's `sin`, `cos`, `atan2`, `acos`, `sqrt`. The kernel and
the referee in kernel mode use:
- `sin x`, `cos x`: L1's `l1_sincos`, unchanged, one call per distinct argument. It traps at `|x| >= 64`.
  **Every argument is checked before the call:** a record that would pass an argument with `|x| >= 64` or not
  finite is refused (section 3), never trapped. **FG2's table shows, for every `l1_sincos` call in a bound
  function, its largest argument over the campaigns' inputs; a call that cannot be shown below 64 is reduced
  in integers or made table input before the freeze.** For the functions bound here the argument is
  `c (1 + lambda) k_a` with `c` in `{1/2, 1}`, `|k_a| <= 2 pi` after the lift and `|lambda| <= 1`: at most 12.6.
- `atan2(y, x)` for `y >= +0`: L2's `l2_atan2` (`SPEC_L2.md` section 1), unchanged. `held_reads::omega_of`
  calls it with `y` a square root. If L2's fragment is not joined when step 3 is built, S1X's fragment carries
  the same function as `$sx_atan2p`, written from L2's text; when both are joined one is removed by amendment
  after a gate shows equal bits on L2's trig script.
- `sx_atan2(y, x)` on the whole plane (the phase of an overlap): `l2_atan2(y, x)` where `y >= 0` is true
  (`-0` included), else `-l2_atan2(-y, x)`.
- `sx_acos(x)` for `-1 <= x <= 1`: `l2_atan2(sqrt((1 - x) * (1 + x)), x)`, the two factors in that order
  (as L2 formed `asin`). `omega_jets` calls it on `clamp(u0, -1, 1)`.
**Integer powers.** `omega_jets`' `s.powi(5)` is `s5 = s * ((s * s) * (s * s))`: `s2 = s * s`, `s4 = s2 * s2`,
`s5 = s * s4`. The run-time routine and the constant-exponent expansion both make this tree, and
multiplication commutes, so only the tree matters; FG2 confirms it on this toolchain and XG2(a) holds it.
`rot_jet`'s `c.powi(n)`, `n = 0 .. 3`, with `c` in `{1/2, 1}`, is exact in any order; the kernel uses the
constants `1, c, c c, c c c` from the table.
`min`, `max`, `clamp`: as L2 section 1, written as comparisons; never WebAssembly's `f64.min` or `f64.max`.

**Data-dependent branches.** FG2's table also lists every branch in a bound function whose condition is
computed from floats. Known now: `eig_plus` (`n3 >= 0.0`), `fix_gauge` (`m < 1e-300`), `with_minus_edge`
(`1e-12`), `r_k`'s caller (`sud == 0.0`), `clamp` in `omega_jets`. On a face of the zone a turn's cosine is a
rounding residue, so the sign of such a quantity can be set by a transcendental's last bit, and the referee's
two modes can then take different branches. XG1 and XG6 are unaffected (same mode on both sides). XG2(b)
and XG3 compare branch-free reads there (section 8).

**The referee's two modes differ in a closed list.** For lane M: (1) the transcendentals above. The list for
all four lanes has six entries; the other five do not act on lane M and are bound with their lanes
(appendix A): (2) S1's form of the box sub-step, (3) mesh-order totals, (4) the window, (5) arguments reduced
in integers (the plane's phase, review B1), (6) the box's mask tested in integers.

## 2. The mode lane

A **record** is 64 f64 (512 bytes): inputs `I0 .. I15`, outputs `O0 .. O47`. A batch is `count` records in
MIO; `sxm_batch(fn, count)` computes function `fn` on each, in record order, each independent of every other.

**Inputs common to every function.** `I0, I1, I2`: a vector `n`; `I3`: a scale `r`. The momentum is
`k_a = r * n_a`, one multiply each (so a batch over directions and radii is formed where it is computed, and
`r = 1.0` hands `k` in unchanged). `I4`: the driven axis `a` (0, 1, 2 as an f64). `I5`: a strength. `I6`,
`I7`: a second and third strength, or a flag. `I8`, `I9`: an offset and a count into LAMS. Unused inputs are
`+0`. A record is refused, its outputs set to `+0` and `O47` to `1.0`, where an input is not finite, an index
is not an integer in range, or a sine argument fails section 1's check; otherwise `O47 = +0`.

| fn | name | instrument (`drift::` unless said) | inputs beyond `k` | outputs |
|---|---|---|---|---|
| 1 | `beat` | `held_reads::beat(p, k)`, `held_reads::omega_of` | `I6 = p` (0 the frame, 1 beat P) | `O0..3` the quaternion; `O4` its eigenphase `atan2(|v|, w)` |
| 2 | `driven` | `beat_driven(k, a, lambda)` (which calls `scaled`), `omega_of` | `a`, `I5 = lambda` | `O0..3`; `O4` |
| 3 | `grad` | `beat_grad(k)` | none | `O0..3` the beat; `O4..15` its three momentum derivatives |
| 4 | `jets` | `omega_jets(k)` | none | `O0 = omega` (by `sx_acos`), `O1 = u0`, `O2..4 = d1`, `O5..10 = d2` (00, 01, 02, 11, 12, 22), `O11..20 = d3` (000, 001, 002, 011, 012, 022, 111, 112, 122, 222), `O21..23 = u1`, `O24..29 = u2` |
| 5 | `vel` | `v_of(k)` | none | `O0..2` |
| 6 | `vel_driven` | `v_driven(k, a, lambda)` | `a`, `lambda` | `O0..2` |
| 7 | `c1c2` | `c1c2(k, a)` | `a` | `O0..2 = c1`, `O3..5 = c2` |
| 8 | `adiabatic` | `adiabatic_disp(k, a, lam)` | `a`, LAMS range | `O0..2` |
| 9 | `eig` | `eig_plus(beat_driven(k, a, lambda))`, `perp` | `a`, `lambda` | `O0..3 = u_+`, `O4..7 = u_-`, `O8..11` the projector on `u_+` (`|u_0|^2`, `Re u_0 conj u_1`, `Im`, `|u_1|^2`) |
| 10 | `run` | `exact_run(k, a, lam, lam_start, lam_end)` | `a`, `I6 = lam_start`, `I7 = lam_end`, LAMS range | `O0..2 = d_tot`, `O3 = p_minus` |
| 11 | `rk` | `r_k(k, a, eps, tau)`, `ramp` | `a`, `I5 = eps`, `I6 = tau` (an integer, 0 to 4096) | `O0 = R` |
| 12 | `rk0` | `r_k_lowest(k, a, eps)`, `fix_gauge` | `a`, `eps` | `O0` |
| 13 | `bandvel` | `band_velocity(k, a, lambda, plus)` | `a`, `lambda`, `I6 = plus` | `O0..2` |
| 20 | `shift` | amendment 2 section 4: `f_walk` | `a`, `I5 = eps` | `O0 = omega(k; eps) / omega(k; 0) - 1`, `O1 = omega(k; eps)`, `O2 = omega(k; 0)`, each `omega` as fn 2's `O4` |
| 21 | `phase` | amendment 2, G-SHIFT (a) | `a`, `eps`, `I6 = beats` (1 to 4096) | `u_+(k; eps)` of fn 9 carried by `beats` driven beats; `O0` the sum over beats of `-sx_atan2(Im z_t, Re z_t)`, `z_t = <psi_(t-1) | psi_t>`; `O1` that sum over `beats`; `O2` the final norm |
| 22 | `train` | amendment 2 section 8: the walk's `R_N` (text) | `a`, `I6 = lam_start`, `I7 = lam_end`, LAMS range | `u_+(k; lam_start)` carried by the beats `lam[0], lam[1], ..` (each `mat_of_q(beat_driven(k, a, lam_t))` applied by `m2apply`); `O0, O1 = <u_-(lam_end) | psi>`; `O2 = |O0, O1|^2`; `O3` the norm of `psi` |

Functions 20 to 22 are compositions of functions 2, 9 and 10's pieces in the order written in the table; with
an empty LAMS range and `lam_start = 0`, fn 22's `O2` is `r_k(k, a, lam_end, 0)` operation for operation.

**One name, one instrument function.** No kernel function stands for two instrument functions. `beat` with
`p = 1` and `driven` with `lambda = 0` are different operation sequences (`driven` multiplies each angle by
`1.0`); XG2(a) reports whether they are equal in bits and nothing depends on it.

**Amendment 2's arms: what is kernel and what is host.**
- *Kernel:* the band and its shift (fn 20); the phase rate (fn 21); the product of beats through any schedule
  of strengths and the weight in the other band (fn 22). The train is a schedule that alternates `eps` and
  `0`; BENCH-POS and PB1 are fn 22 over the four shapes' schedules at `eps = +0.4, +0.6`.
- *Host* (ruling 2; Rust in the campaign's crate, fed the kernel's reads as bits, deterministic, with its own
  plants): the schedules themselves (the shapes, the rounded spacings `T/4`, `T/6`, `T_bar/4`), the textbook
  solver under M1 and M2 and its invariant, the phasor anchor, `bar_B`, the first `N` with `R_N > 1/2`, every
  median and count. **G-SHIFT (d)** is a gate on the textbook solver: host arithmetic that takes the kernel's
  `omega_0` as its one input. Plants 28 and 71 are plants of the textbook solver and plant 70 of the spacing;
  they convict host code and say nothing of the walk.

**Not bound here:** the campaign's own gates on finite differences (`c1c2_check`, `truncation_estimate`,
`v_fd_driven`: host arithmetic on fn 2 and fn 6), `lipschitz_check`, the walker (`Walker`, `run_packet`,
`tb_packet`: lanes B and the later non-local tier), the statistics.

## 3. Memory added, and the exports

`(global $HEADX i32 (i32.const 0x1F30000))` in `00_memory.wat`, directly above L2's region. Part M takes
`0x90000` bytes, pages 499 to 507; the memory line is the largest any joined SPEC asks for, and this one asks
for `(memory 508 508)`. All fields little-endian. The memory is zero at instantiation; the host calls
`sx_init` first.

| offset from HEADX | type | name |
|---|---|---|
| 0 | i32 | `ready` (1 after `sx_init`) |
| 4 | i32 | `refusals` (calls refused) |
| 8 | i32 | `refused_records` (in the last batch) |
| 12 | i32 | `last_fn` |
| 16 | i32 | `last_count` |
| 20 | i32 | `lams_n` |
| 24 .. 0x1000 | | zero, kept for the lanes' amendments |
| 0x1000 .. 0x9000 | 4096 f64 | LAMS |
| 0x10000 .. 0x90000 | 1024 x 512 | MIO: record `i` at `0x10000 + 512 i`; `I_j` at `+ 8 j`; `O_j` at `+ 128 + 8 j` |

**`src/d0_modex.wat`** (hand-written) and **`src/d4_table_s1x.wat`** (generated by `pinx.rs`: `SUBS` and the
constants the bound functions name, as `(global $SX_.. f64 (f64.const 0x1.<13 hex>p<exp>))`). Exports:

- `sx_init()`: zeroes the header, LAMS and MIO; `ready <- 1`.
- `sxm_lams(n i32) -> i32`: declares `LAMS[0 .. n)` in use. Returns 1 where `0 <= n <= 4096` and every entry
  is finite with `|lambda| <= 1`; else changes nothing, adds 1 to `refusals`, returns 0.
- `sxm_batch(fn i32, count i32) -> i32`: section 2. Returns the number of records not refused. Where `fn` is
  not in the table or `count` is outside `[1, 1024]`: changes nothing, adds 1 to `refusals`, returns -1.
- `sx_acos(x f64) -> f64`, `sx_atan2(y f64, x f64) -> f64`: section 1, for the trig gate.
- `sx_refusals() -> i32`.

The tier posts nothing to the ledger and writes no marks: it is an instrument tier.

## 4. The referee, the frozen sources, the host

**The frozen crate.** `engine/kernel/frozen/drift1/` is a small crate of its own (its `Cargo.toml`, its
`lib.rs` with only the modules below, outside the workspace, the toolchain file beside it): every file of
section 1's table, verbatim, and a digest file. A gate checks each digest against section 1 and against
`git show 10559da8:<path>`. Each later campaign gets its own crate the same way, with every file its sources
import, so that two versions of one module (`held_reads.rs`) never share a crate root.

**The referee.** `engine/crates/holon-kernel-ref/src/walkx/` (`pub mod walkx;`): the bound functions moved
here source for source with one switch threaded through them, `Mode { Platform, Kernel }`, and
`walkx/amend2.rs`, which writes functions 20 to 22 over the same `Mode` (review M1: amendment 2's mode arms
are compositions of twinned functions, so they have a platform mode too).
- `Mode::Platform` calls Rust's `sin`, `cos`, `atan2`, `acos`. XG2(a) shows it equal in bits to the frozen
  crate; XG3(0) shows the frozen crate is the instrument that made the banked record.
- `Mode::Kernel` differs in section 1's list, entry (1) only. XG1 holds the kernel to it.

`examples/pinx.rs` writes `d4_table_s1x.wat` and `pinsx.json` (kernel mode). `examples/gatex_ref.rs` is XG2
and XG3(0).

**The host** takes the kernel's reads as hexadecimal bits. For the first record it is `examples/drift1.rs`'s
own arithmetic (the held patterns from `held_charge`, the lifts, the schedules, the differences, the medians,
counts and branches), moved with the functions and calling `walkx` for every bound function.

## 5. The device lane: the kernel on the GPU

CUDA in `engine/crates/holon-gpu`, double precision. WebGPU has no 64-bit float. The leaf functions are
**translated from the fragments' text at build time**, instruction for instruction (ruling 5): the device
runs the kernel's own sequence of operations. Only the loop over records and the launch are written by hand.

**The translator's table** (anything not in it is refused by the translator):

| WebAssembly | device C |
|---|---|
| `f64.add`, `sub`, `mul`, `div` | `+`, `-`, `*`, `/` on `double`, one statement each, never combined in one expression |
| `f64.sqrt`, `f64.abs`, `f64.neg` | `sqrt`, `fabs`, unary minus |
| `f64.nearest` | `rint` (never `round`) |
| `f64.floor`, `ceil`, `trunc` | `floor`, `ceil`, `trunc` |
| `f64.min`, `f64.max` | refused: the fragments write comparisons |
| `f64.eq`, `lt`, `le`, `gt`, `ge`; `f64.ne` | the C comparisons (`ne` true on NaN) |
| `select`; `if`, `block`, `loop`, `br`, `br_if` | both operands evaluated, then a ternary; structured jumps |
| `f64.const` | the hexadecimal float literal, same bits |
| `f64.reinterpret_i64`, `i64.reinterpret_f64` | a bit copy |
| `i32`/`i64` `add`, `sub`, `mul`, `and`, `or`, `xor`, `shl`, `shr_u` | on unsigned types (wrapping) |
| `i32.shr_s`, `i64.shr_s` | on signed types (arithmetic; XG6's trig script holds it) |
| `f64.convert_i32_s`, `i32.trunc_f64_s` | casts; the truncation guarded: out of range or NaN sets the thread's flag |
| `i32.wrap_i64`, `i64.extend_i32_s`, `i64.extend_i32_u` | casts through the unsigned or signed type of that width |
| `f64.convert_i64_s`; `i64.trunc_f64_s` | casts; the truncation guarded as the `i32` form |
| `i32.eqz`, `i64.eqz`; `eq`, `ne`, `lt_s`, `lt_u`, `le_s`, `le_u`, `gt_s`, `gt_u`, `ge_s`, `ge_u` on `i32` and `i64` | the C comparisons on the signed or unsigned type named |
| `br_table` | a `switch` |
| `global.get` of an immutable global | its constant, same bits; a mutable global is refused |
| a load from a named read-only table at a constant base | an index into a `static const` array holding that table's bytes, taken from the built kernel; any other load is refused. (No function of lane M uses one; the row is here for the lanes that will) |
| `local.get`, `set`, `tee`; `call`; multi-value results | locals; a call of the translated function; out-parameters |
| `unreachable` | sets the thread's flag and returns |
| any other load, any store, a mutable global, `call_indirect`, `memory.*` | refused: a leaf takes and returns values only |

**The bit rules.**
1. *The emitted PTX is gated at build:* every f64 `add`, `sub`, `mul`, `div`, `sqrt` carries `.rn`; no `fma`,
   `mad`, `rcp` or `.approx` instruction appears anywhere.
2. *One compiler.* Only the build's `nvcc` with `-O3 -fmad=false -prec-div=true -prec-sqrt=true -arch=sm_89
   -Xcompiler -fno-fast-math,-ffp-contract=off`; no compilation at run time. The `.ptx` digest,
   `nvcc --version` and the driver version are in every run record.
3. *Gather only.* A thread writes only the locations indexed by its own thread index. No atomic, no scatter.
4. *Control flow is per record.* A loop count, a stop test or a branch is computed from that record's values
   alone, never from the launch.
5. *Traps and refusals.* Each thread has its own flag slot, read by the host after the launch; a record with
   its flag set is refused as section 2 refuses it (`O47 = 1.0`, outputs `+0`), and the refuse script pins it.
6. *The translator's table* above; nothing by hand in a leaf.
7. *Determinism.* The same launch made twice returns the same bits.
8. *Order.* Mode records share nothing and are reduced nowhere. (Lanes with sums bind their order with their
   amendment.) There is one device; nothing is claimed for several.

**The card is kept full.** One launch carries as many records as device memory allows, over momenta,
directions, radii, axes, strengths and schedules of every run of an arm at once. **Momenta are formed on the
device** (`k_a = r * n_a` from a direction and a radius, section 2), and a schedule is uploaded once per
launch and shared by index, so a record crosses the bus as a few numbers and returns as its outputs. Splitting
the same records over different launches changes no bit; XG6 checks that.

## 6. Scripts (`gatex.mjs` and `pinx.rs` run the same)

The generator is L1's, seed `0x5358_2026`, restarted for each script. Every f64 fed to the kernel is written
as bits. No pinned momentum is one of the held patterns `2 pi m / 32` or the reference `(0.3, 0, 0)`; no
pinned strength is a campaign's (`0.0125, 0.025, 0.05`, `+-0.1 .. +-0.6`); no schedule is a campaign's.

- **trig**: 4096 drawn `x` in `[-1, 1]` through `sx_acos` and 4096 `(y, x) = ((g - 0.5) 3, (g - 0.5) 3)`
  through `sx_atan2`; digest; then `sx_acos` at `-1, -1 + 2^-53, -0.5, -0, +0, 0.5, 1 - 2^-52, 1 - 2^-53, 1`
  and `sx_atan2` at `(+-0, +-1)`, `(+-1, +-0)`, `(-1e-300, 1)`, `(-1, -1)`, value by value.
- **mode**: for each function 1 to 13: 1024 records, `n` drawn in `[-pi, pi]^3`, `r` from
  `{1.0, 0.5, 1e-3, 1.0 + 2^-52}` by `floor(4 g)`, `a = floor(3 g)`, `lambda = (g - 0.5) 0.7`; digest of all
  outputs, and the first four records in full.
- **edge**: for each function: `k` on an axis, on a face (`k_a` the double nearest `pi`, and nearest `pi/2`),
  at `1e-6 e_a`, at `(pi - 1e-7) e_a`, at `k = 0`, and `lambda = 0` exactly; value by value. These are the
  points where section 1's branches sit.
- **schedule**: functions 8, 10, 11, 22 over 8 drawn schedules of 0, 1, 2, 16, 64 and 256 beats; `rk` at
  `tau = 0`.
- **amend2**: functions 20 and 21 at 256 drawn `(k, a, eps)`, `eps = (g - 0.5) 1.5`, 64 beats; fn 22 on four
  alternating schedules of drawn spacing; fn 22 with an empty range against fn 11 at `tau = 0`.
- **refuse**: an unknown `fn`; `count` 0 and 1025; `sxm_lams(4097)`; a NaN in LAMS; and records with a NaN
  momentum, `a = 3`, `a = 0.5`, `r = 1e3` (a sine argument past 64), a LAMS range past `lams_n`,
  `tau = 4097`: returns, `refusals`,
  `refused_records` and each `O47` pinned.

## 7. Plants (each a one-line change to a copy), and where each belongs

Every plant and gate of this contract belongs to lane M, except XG4 and XP20, which are of the whole kernel:
red there is (d) for every S1X lane and stops the join. Numbers left out below are plants of lanes L, B and R
(appendix A).

| # | plant | must turn red |
|---|---|---|
| XP9 | `driven`'s frame formed `mul(mul(mul(mul(a, b), c), b), a)` | XG1 (mode) |
| XP10 | `omega_of` formed as `sx_acos(w)` | XG1 (mode) |
| XP11 | `driven` scaling only the half-angle sub-steps (DRIFT-1's fault 1) | XG1 (mode) |
| XP12 | `run` reading `p_minus` against band `+` (fault 21's twin) | XG1 (schedule); XG3 |
| XP13 | `jets` with `f3 = -(1 + u0 u0) / s^5` | XG1 (mode) |
| XP14 | the record refused at `|x| >= 64` let through to `l1_sincos` | XG1 (refuse: a trap in place of a refusal) |
| XP15 | the referee, platform mode, calling the kernel's sine in `rot` | XG2(a) |
| XP16 | a frozen source file with one character changed | XG2(a) (the digest) |
| XP17 | L1's cosine coefficient `C1` moved by `1e-12` relative, in the fragment and the referee's kernel mode alike (an error the two share, invisible to XG1) | XG2(b) |
| XP18 | DRIFT-1's largest `R_k` at strength 0.05 handed in for 0.025 | XG3 (`1.766714e-2` against `4.334339e-3`) |
| XP19 | one class-V value moved after the read by twice its row's bar; and, apart, moved by a tenth of its remaining margin, which must stay green | XG3 |
| XP19b | one character of one VALUES line changed in the reproduction | XG3(0) |
| XP20 | an import; and apart, a `memory.grow` in a dead function | XG4 |
| XP21 | the speed gate fed the instrument's time as the device's; and apart, the saturation read fed one instance's throughput at every count | XG5: the ratio; and "does not scale", red |
| XP22 | the device lane compiled with fused multiply-add on | the PTX build gate; and XG6 |
| XP25 | the device's `run` taking the launch's largest beat count for every record | XG6 (records of different counts, split over 1, 2 and 5 launches) |
| XP26 | the translator emitting `round` for `f64.nearest` | XG6 (the trig script's half-way arguments) |
| 75, 70 | amendment 2's own: `shift` returning `eps`; the train's boundaries at `T/2` | XG2(e): G-SHIFT (a); G-TRAIN (b) |

## 8. Gates

- **XG1 bits.** Every pin of section 6 from the kernel equals the referee's in kernel mode.
- **XG2 the referee against the instrument.**
  (a) *Bits, platform mode.* On section 6's records, every bound function of the frozen crate and the
  referee's same function return the same bits.
  (b) *Tolerance, kernel mode against platform mode.* L1 measured the kernel's sine and cosine at `1.1e-16`
  from the platform's. A turn's quaternion is then off by at most `2.2e-16`; a beat is fifteen turns, so to
  first order a beat's quaternion moves by `3.3e-15`. The bars are about thirty times that estimate at one beat, and `e_amp` is 3.8 times it over `T >= 8` beats;
  they are **expected** values with room, not proved bounds (the two modes also round differently once
  perturbed), and the gate prints the distribution of each ratio (median, 99.9th percentile, largest).
  - a quaternion, an eigenphase, `u0`, a projector, a band weight's amplitude after one beat:
    `1e-13 max(1, |value|)`;
  - after `T` beats (functions 10, 11, 21, 22): `e_amp(T) = 1e-13 max(1, T / 8)` on an amplitude, and
    `2 sqrt(R) e_amp(T) + e_amp(T)^2` on a weight `R`;
  - `jets`, `vel`, `c1c2`, `bandvel`, with `s = sqrt(1 - u0^2)`: first derivatives `1e-13 / s`, second
    `1e-13 / s^3`, third `1e-13 / s^5`, each times `max(1, |value|)`; the smallest `s` over the batch is
    printed;
  - `d_tot` over `T` beats: the campaign's own derived rounding bar, scaled, `e_D(T) = 2 x 3.203e-9 (T / 64)^2`
    cells (its gate G-0: operations a beat, times 64 beats, times `2^-53`, times the largest `|3 N v|`);
  - `rk0`: it differences two gauge-fixed eigenvectors, each carrying `1e-13 / s`, over `2h`, `h = 1e-5` the
    instrument's own step. With `e_o = 1e-13 / (s h) = 1e-8 / s`, the bar on the weight `R0` is
    `2 eps |k_a| sqrt(R0) e_o + (eps k_a e_o)^2`. (The record prints the lowest order only in lines that are
    not `VALUES` lines, so XG3 does not read it);
  - `sx_acos` and `sx_atan2` against the platform's: `1e-15` absolute, except `sx_acos` within `2^-26` of
    `+-1`, where both are compared through `cos` of the result to `1e-15`.
  *At a branch* (the edge script, and any record within `1e-12` of a condition of section 1's list): `eig` is
  compared by its projector only; functions that read through `eig` are compared on their weights and norms
  only; the record is counted, not failed.
  (e) *Amendment 2's mode arms* (review M1), all in both modes:
  G-SHIFT (a): fn 21's `O1` equals fn 20's `O1` to `1e-9` at 64 beats; on a momentum with `v_a^2 = 1`
  (`k` on axis `a`), fn 20's `O0 = eps` to `1e-12`; at a strength of `0.01`, `|O0 - eps v_a^2|` at most
  `2 eps^2` (second order, the bound stated with room); the sign of `O0` is the sign of `eps` where
  `v_a^2 > 0.01`. G-TRAIN (a): fn 22 with one boundary and no beat equals fn 11 at `tau = 0`, bit for bit, in
  each mode. G-TRAIN (b): at a strength of `0.01`, fn 22's amplitude against the host's first-order phasor
  within the amendment's residual. G-TRAIN (d): fn 22's `O3` within `e_amp(T)` of 1. Plants 75 and 70.
  XG2(e) is read at drawn points when step 7 and step 8 are built; the campaign reads its own gates at its
  own points when the arm runs.
- **XG3 the record.**
  **(0) The frozen source is the instrument that ran.** The frozen crate's `drift1` example, run as the banked
  runs were (`modes` and the time-boundary set, lattice 32, then 16), reproduces **byte for byte** every line
  beginning `VALUES` or `BRANCH` of `modes_L32`, `modes_L16`, `tb_L32`, `tb_L16` (`.txt.gz`,
  `origin/omega/drift1`); then the referee in platform mode with the moved host does the same. This holds on
  this machine's `libm`; the gate prints the `glibc` version and the toolchain. A difference is red.
  **(1) The first record: DRIFT-1 part 1, through the kernel.** The host of section 4 with the referee
  replaced by the kernel (and, when the device lane is certified, by the device) prints the same lines. Every
  printed quantity is in one of three classes:
  - **(V) a value.** `|kernel - printed| <= 0.5 u + e_row`, `u` one unit of the last printed digit, `e_row`
    in the read's own units.
  - **(R) a rounding residue.** The printed number is the instrument's rounding of an exact zero (or of
    `acos` one or two units under 1). `|kernel| <=` the campaign's own gate bar for that quantity.
  - **(E) exact.** A count, a branch name, the pair a largest or smallest is found at. It is equal. **The edge
    rule:** where it differs, it is red only if some class-V value that decides it is outside its bar;
    otherwise it is printed as an edge and reported to the campaign, and the row is not certified until the
    campaign has ruled on it. A test `x == 0.0` on a class-R quantity is decided by the residue bar, not by
    the bits.
  A maximum, a minimum or a median of values each within `e` of the instrument's is within `e` of the
  instrument's (each is monotone and moves by at most the largest input change); a ratio `p / q` carries
  `(e_p + |p / q| e_q) / |q|`. With `e_v = 1e-12` (XG2(b)'s bar on a velocity; it and the `1e-11` of the `(i)` rows hold where
  `s >= 0.22`; the gate prints the smallest `s` over every momentum a row evaluates, the scaled ones
  included, and a momentum below that takes XG2(b)'s
  formula in their place), `N` the cycle length in beats, `e_D` and `e_amp` as in XG2(b):

  | lines (`modes_L32`: 255 VALUES; `tb_L32`: 10) | count | quantity | class | `e_row` or bar |
  |---|---|---|---|---|
  | `(i)` fastest, slowest | 2 | `c1_a`, `v_a`, `k_a H_aa` (9 decimals) | V | `1e-11` |
  | | | the pair and axis named | E | edge rule |
  | `(ii)` prof S and R, adiabatic | 72 | `|D|` max, min, median; per frame | V | `6 N e_v` (`3.8e-10`, `7.7e-10`, `1.5e-9` at `N = 64, 128, 256`); per frame, that over `3 N` |
  | | | eps-odd part, prof S (printed near `1e-16`) | R | `1e-12` (the campaign's G-S1 bar) |
  | | | eps-odd part, prof R | V | `6 N e_v` |
  | `(ii)` prof S and R, exact | 72 | `|D|`; per frame; eps-odd part | V | `e_D(N)`: `6.4e-9`, `2.6e-8`, `1.0e-7` cells; per frame, that over `3 N`. (The eps-odd minima are printed to `1e-12`; they are certified to `e_D`, which is the walk's own rounding, and no further) |
  | `(iii)` `D_rev-odd` | 36 | largest, median | V | `e_D(N)` |
  | `(iv)` per profile | 18 | `|W|` per cycle; `|W| / omega0` | V | `4 omega0 sqrt(p_minus) e_amp(N)`; that over `omega0` |
  | | | `|Delta e_bar|` | V | `2e-13` |
  | `(iv)` per strength | 9 | steady shift `|Delta e|` | V | `2e-13` |
  | | | `|W_ramp|` at `tau = 64, 256` | V | `2e-13 + 4 omega sqrt(p_minus) e_amp(tau)` |
  | `(v)` reference, the `c1`, `c2` lines | 2 | components printed `1.000000000e0` | V | `1e-11` |
  | | | components printed as zero or near `1e-16` | R | `1e-12` (G-C3a) |
  | `(v)` per axis and strength | 6 | `v_1(k; eps)` (12 decimals), `Delta e`, `W_ramp` | V, or R where printed zero | `e_v`; `2e-13`; `1e-12` |
  | `(v)` per axis, profile, cycle, strength | 36 | `D adiabatic` | R | `1e-12` |
  | | | `D exact`, eps-odd part | R | `e_D(N)` (the campaign's derived bar) |
  | | | `D_tot` (`1.92e2`, `3.84e2`, `7.68e2`) | V | `e_D(N)` |
  | | | leakage `p_minus`, `W` | R | `1e-24`, `7e-24` (G-0's leakage bar) |
  | sudden turn-on | 1 | `p_minus` largest, median | V | `2 sqrt(R) e_amp(1)` |
  | `tb`: `R_k` per strength | 3 | largest, median | V | `2 sqrt(R) e_amp(1)` |
  | | | tau at a tenth (largest, median, share of the period); 300 of 300 | E | edge rule, decided by `R(tau)` against `R(0) / 10` within `2 sqrt(R) e_amp(tau)` |
  | `tb`: reference pattern | 6 | `R_k = 0` | R | `1e-24` |
  | | | "none (R = 0)" | E | the `== 0.0` test read by the residue bar |
  | every `BRANCH` line of both files | | the branch name; each count in it | E | edge rule |
  | `BRANCH Z` | | `1.362758`, `2.236101e-1` | V | `1e-11` |
  | `BRANCH TB3` | | largest component difference | R | `1e-9` (the campaign's bar) |
  | | | largest angle (`2.107e-8`) | R | `3e-8` |

  `DRIFT1_RESULTS_PART1.md`'s twelve Values rows and eleven Branches rows are these lines rounded, plus
  numbers the branches quote from lines that are not `VALUES` lines (the NA and LK ratios, TB1's `3.465` to
  `4.883`, the O and CH reads). Those are host arithmetic on class-V reads: each is a ratio or a count and
  takes the ratio rule or the edge rule above. The header line `VALUES (section 14; ..)` and the lines of the
  16 lattice (the same `VALUES` text) are text: equal.
  **Later rows** (DRIFT-2, MOVING-READ-1, FRAME-ORIENT-1) are written out in this form by an amendment
  committed alone when each results file is banked, **before the kernel computes any value of the row**.
- **XG4 regime** (whole kernel). No import; no `memory.grow`; `(memory 508 508)` before and after; every
  earlier gate script in its recorded state on the joined kernel; every earlier tier's pins byte-identical
  when regenerated (only the `kernel.wasm` line of each digest file changes). The gates and plants that name
  the page count move with it, as at L1 and L2.
- **XG5 speed, staked, read on the device** (ruling 3). Timed end to end: inputs on the host, results on the
  host as bits. The instrument on 16 threads in its own scheduler job; the device with nothing else on it;
  `grace-sched status` and `nvidia-smi` printed at start and end; five alternations, each pass at least ten
  seconds, ratio of medians.
  *The pinned workload:* function 10 against `drift::exact_run`, called through `par_map` with 16 threads;
  `2^16` momenta drawn from seed `0x5358_2027` (none a held pattern), axis 2, one schedule of 256 beats
  (`schedule(Prof::S, 256, 0.03)`), `lam_start = lam_end = lam[0]`.
  *Arithmetic, on banked rates* (L1: the kernel 8 operations a nanosecond on a thread, its instrument 2.5; a
  platform sine or cosine 7 to 13 ns; `l1gpu` `4.1e11` operations a second in double; 16 threads of this CPU,
  8 fast cores and 16 slow, taken as 12 fast): the instrument makes about 2,200 operations a beat (fifteen
  factors each entering four quaternion products of 28, then the chain's matrices) and 30 platform calls. At
  L1's general-code rate that is 0.9 to 1.5 microseconds a beat on a thread; but `exact_run` has no heap, and
  if its arithmetic runs at compiled speed (8 operations a nanosecond) it is about 0.6: `8e6` to `2e7` beats
  a second on sixteen threads. The bound order makes the kernel compute what `beat_grad` computes: fifteen
  prefix and fifteen suffix products with a two-part factor (12 each), fifteen terms (12 and 28), the sums,
  and the three matrix chains (about 440): about 1,450 operations and six `l1_sincos`, near 1,700 a beat,
  `4.1e11 / 1700 = 2.4e8` beats a second on the device. A run crosses the bus as 4 numbers in and 4 out for
  256 beats, so the bus carries under 0.1 GB a second and does not bound it. **Expected 12 to 43 (an operation
  count; the low end if the instrument's arithmetic runs at compiled speed). Staked: at least 10.** Each side
  is timed in beats a second: the instrument at the pinned `2^16` momenta, the device at its saturated count
  of records, drawn from the same seed.
  *Printed beside it:* the same ratio for function 11 at `tau = 64`; the ratio at DRIFT-1's own instance
  count (348 rows by three strengths), which is the gain that campaign gets and at which the card is not
  full; and one WebAssembly thread against one instrument thread.
  *The saturation read:* throughput against the number of records in flight, doubled from 1 until two
  successive doublings each add under 5 %, or device memory is full. Saturation before 16 records, or
  throughput at saturation under 8 times one record's, is reported "does not scale" and is red. At the
  saturated count the gate prints device memory used, utilisation, the split of wall time into device, bus
  and host, and which bound stopped the scaling (memory, arithmetic, bus or host). A plateau set by the bus is
  saturated and not full, and is said so. The staked ratio is read at the saturated count.
  *FRAME-ORIENT-1* already has a CUDA kernel as its production instrument, so ten times a CPU says nothing
  for it. When its functions are bound (appendix B), its speed row is: the device lane at least as fast as
  `holon_frame_orient_omega` on that campaign's own grid, end to end (expected about 2 by operation count, 1
  to 2 with the launch and the 34 MB of results counted), with the ratio against its Rust referee on 16
  threads printed beside it.
  *WebAssembly, one thread, against one frame of 16.7 ms* (reported; feeds no outcome): `run` about 210 ns a
  beat, `8e4` beats a frame; `driven` with its eigenphase about 60 ns, `2.7e5` a frame.
- **XG6 the device's bits.** Every pin of section 6 from the device lane equals the kernel's, bit for bit; the
  same bits at three launch shapes (blocks of 64, 256 and 1024 threads; grids of 1, 127 and the largest); the
  same bits with the records split over 1, 2 and 5 launches (the schedule script's records of different
  lengths among them); the same launch made twice; momenta formed on the device equal to momenta handed in.
  The PTX build gate of rule 1 is part of XG6.

## 9. Outcomes for lane M: exactly one, read after step 8, in this order

- **(d) not certified.** XG1, XG2, XG3(0), XG3(1) or XG4 red, or one of XP9 to XP20, 75 or 70 missed. Nothing
  changes in any campaign; the failing gate is reported.
- **(c) the kernel certified, the device not.** Not (d), and XG6 red or one of XP22, XP25, XP26 missed. This
  includes step 1 failing: the research lead is told at once, the device work stops, and steps 2, 3 and 5 to 8
  go on in WebAssembly alone.
- **(b) certified with the device, speed owed.** Not (d) or (c), and XG5's staked bar missed, or "does not
  scale", or XP21 missed.
- **(a) certified.** Every gate green, every plant caught.

**What each letter allows** (ruling 7: bits are what certify a read; the device is for throughput).
- An arm that has **no Rust instrument** (amendment 2's SHIFT, TRAIN, BENCH-POS) may be read on the certified
  WebAssembly kernel at (c), (b) or (a), and on the device at (b) or (a) with the device's bits checked in the
  run (below). At (d) it is not read.
- An arm that **has** a Rust instrument (DRIFT-1's mode arms; later FRAME-ORIENT-1 and DRIFT-2's own) moves
  to the kernel only at (a): the rule that the kernel must clearly outperform Rust is about leaving Rust.
- Every production run on the device recomputes every record `r = s0 + 1009 i` (`s0` the run's seed mod 1009)
  on the WebAssembly kernel and compares bits; one difference voids the run.

**The letter over time.** A lane at (a) before a campaign's record row exists is "(a), no record for
<campaign>". When an amendment adds a row or functions to the lane, the letter is read again. If a row goes
red the letter falls to (d), and every read made on the lane since its last green reading is void and is made
again after the repair. While an edge of XG3(1) waits on the campaign's ruling, the letter is not read.

**What certified lets a campaign do.** Nothing frozen changes: no stake, bar, branch, ruling or banked number.
The banked results keep their label, referee-only, and gain one line: reproduced on S1X to the classes of
XG3. A later arm or a rerun moves to the kernel by an amendment to that campaign, committed alone, that names
the functions it uses, the lane's letter and the kernel's digest.

## 10. The build, in certified steps

1. **The device's first bits, on functions the kernel already holds.** The translator of section 5, on
   `l1_sin` and `l1_cos` (L1's certified `$l1_sincos`), S0's `$atan`, and two one-instruction leaves,
   `f64.sqrt` and `f64.div`, through a gate build that adds exports and nothing else. (S4's `$a_exp` is not in
   this step: lane M never calls it and it reads a table; it returns with the lane that needs it.) Each at
   `2^22` arguments: 4096 of each function's own pins; drawn arguments across its range; for the sine and
   cosine the arguments `x` with `x * INVPIO2` a half-integer (where `nearest` and `round` part); for `sqrt`
   and `div`, drawn operands that are subnormal and operands whose results are subnormal; and for every
   function the edge arguments `+-0`, `+-2^-1074`, `+-2^-1022`, `+-1e-310` (the sine of `-0` is `-0`;
   `$atan(-0)` is `-0`). `l1_sin` at NaN, `+-inf` and `+-64` sets the thread's flag and returns no value;
   pinned. **No argument that makes the kernel return a NaN is in the script:** WebAssembly does not fix a
   NaN's bits, so NaN results are outside every bit comparison of this contract. The gate: device bits equal
   the kernel's at three launch shapes and twice over; the PTX build gate; XP22 and XP26. Between them the
   five functions exercise add, subtract and multiply in Horner chains (where a fused multiply-add shows),
   divide, square root, `nearest`, the integer conversions, bit casts, branches and multi-value results. No
   new kernel code is needed. **If this is red, lane M's device outcome is (c) and the research lead is told
   at once;** the report names the first differing argument, the instruction class it falls in, and whether
   the PTX gate was green, so that a translator slip can be told from the device's own arithmetic.
2. **The frozen crate, the two modes, XG2(a) and XG3(0).** The proof that the bound source made the banked
   record. No kernel yet.
3. **M1:** functions 1 and 2, `sx_acos`, `sx_atan2`, the record and the batch. XG1, XG2(b), XG4.
4. **M1 on the device.** XG6 on the trig, mode, edge and refuse scripts.
5. **M2:** functions 3 to 13, kernel and device. XG1, XG2, XG6; XG5 with its saturation read.
6. **XG3(1): the first record, DRIFT-1 part 1.**
7. **Amendment 2, SHIFT:** functions 20 and 21, `amend2.rs`, G-SHIFT (a), (b), (c) in XG2(e); the host's
   textbook solver with G-SHIFT (d) and plant 28.
8. **Amendment 2, TRAIN and BENCH-POS:** function 22; G-TRAIN in XG2(e); the host's schedules, phasor anchor
   and textbook train with plants 70 and 71. Then lane M's letter is read.

(The reviewed draft numbered these 1 to 7; the device proof has moved to the front and no longer waits for a
new function. Ruling 6's "steps 6 to 8" are steps 7 and 8 here, and W0, a line-lane arm, is in appendix A.)

## 11. Running it on the shared box

As L2 section 12: every build, gate and run through
`~/.local/bin/grace-sched run --owner holon --kind "S1X <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
one at a time, never detached; exit 75 means resubmit. Device jobs never run while a LOCK-ENTROPY or
ARRAY-DRIVE-1 GPU phase runs or is reserved, check `nvidia-smi` for other processes before the context opens,
and run one at a time.

## 12. Gates on the freeze itself

- **FG1 the bound sources are committed, pushed, and are what ran.** For this part: every file of section 1's
  table exists at `10559da8` with the digest written there (`git show 10559da8:<path> | sha256sum`), and
  `git branch -r --contains 10559da8` names `origin/omega/drift1`; `DRIFT1_RESULTS_PART1.md` names that commit
  as the run's instrument. The run's outputs do not print source digests, so the proof that the source is
  what ran is XG3(0), at step 2; if XG3(0) is red the freeze of the binding is void and section 1 is amended.
  For every later lane and campaign, its amendment carries the same check, and where a run printed no digests
  the sha256 of each then-uncommitted file recorded in appendix B is compared with the committed blob.
- **FG2 the list of platform calls and of data-dependent branches.** One row per bound function of section 2:
  every call it makes, directly or through a callee, to `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `atan2`,
  `exp`, `ln`, `powf`, `powi`, `sqrt`, `rem_euclid`, `round`, `floor`, `min`, `max`, `clamp`; for every sine
  or cosine, its largest argument over the campaign's inputs, shown below 64; and every branch on a float. By
  a search of the frozen files, attached to the freeze. A call with no kernel counterpart in section 1 either
  gets one there or its function leaves section 2. Found so far in the bound functions: `sin`, `cos`,
  `atan2`, `acos` (`omega_jets`), `sqrt`, `powi(5)` (`omega_jets`) and `powi(n)`, `n = 0 .. 3` (`rot_jet`), both as section 1 states them, `clamp`.
- **FG3 the review.** Done (`SPEC_S1X_REVIEW.md`) and applied; the reviewer's last check (L1 to L6) is
  applied too.

## 13. Rulings (the research lead, 2026-12-07)

1. **The non-local hop is not in S1X.** DRIFT-1's kind `N` stays referee-only for now and gets its own tier
   later. DRIFT-1's packet arm waits on that tier.
2. **Host arithmetic.** Fits, statistics, harmonic projections, searches and comparisons with outside data are
   Rust in the campaigns' crates, fed the kernel's reads as bits; not bit-bound; deterministic; gated by their
   own plants.
3. **Speed.** The win is the device filled with parallel kernel instances. Each lane's staked speed gate is
   read on the device; every lane has a device lane, batched so the card is full, with a saturation read. One
   WebAssembly thread is for the public page: reported against a 16.7 ms frame, feeding no outcome.
   Fixed-width SIMD is allowed only if `SPEC.md`'s regime permits it with every bit unchanged; it does not
   (section 1), so S1X uses none.
4. **The 256 box** is device-only, audited by the WebAssembly kernel (appendix A, with review B3's repair).
5. **The device text** is translated from the fragments' text at build time. The machine is this one;
   device figures are computed on the banked `4.1e11` operations a second.
6. **DRIFT-2 amendment 2's arms** are written on the kernel first, with no standalone Rust instrument before
   them; their referee is written with them in `holon-kernel-ref`. SHIFT, TRAIN and BENCH-POS are steps 7 and
   8 here; W0 is bound with lane L.
7. **Reading an arm that has no Rust instrument.** Yes: such an arm may be read on the certified WebAssembly
   kernel when the device is not yet certified or its speed is owed. Bits are what certify a read; the device
   is for throughput (section 9).
8. **The shortest route.** Lane M and its build are frozen now; L, B and R are each bound by an amendment
   committed alone before that lane's first step.

---

# Appendix A. Lanes L, B and R: NOT YET A CONTRACT

Nothing in this appendix binds anyone. It is the reviewed draft's text for the three lanes that are not frozen,
kept so that each lane's amendment starts from it. Each lane is bound by an amendment committed alone before
that lane's first build step, and that amendment carries, as part M does: the bound sources with their digests
and a frozen crate (FG1), the list of platform calls and branches (FG2), header offsets, record layouts and
signatures, the lane's scripts, plants and gates, and its outcome letters (L; R; B to 64; B512, read apart so
that a miss at the 256 box does not hold back a box of 1,728 sites).

**Build order after part M** (each step bound first): the free line, its window and reads; `D_m`, `WhA`, `WhB`,
the on-site family, `K_R`; S2 and its wall rules, the wall unitaries, S2T, the `m`-tick slab, the kick; **W0**
(amendment 2's line-lane arm, written on the kernel first, ruling 6); the smooth local turn `G`; the box to 64
with slabs; the block and the read; the box at 512.

**Review findings to be applied when each lane is bound** (`SPEC_S1X_REVIEW.md`; none is applied in the text
below):

- **B1 (R, L).** The plane's phase `cis(-q sigma)` reaches 389.7 at `L = 32` and `l1_sincos` traps at 64:
  reduce in integers, `-2 pi ((m s2) mod 2L) / (2L)` with `s2 = 2 sigma` an integer or the call refused; this
  is entry (5) of the modes' closed list. `O2` and `O4`: the pattern has period 32 cells; its 64 half-cell
  matrices are table input in RULE.
- **B3 (B512).** The audit by planes cannot run (one `512 x 512` plane fills CELLS3). Audit by lines: draw 256
  lines along the sub-step's axis, copy each before the sub-step, the kernel makes them as a box
  `512 x 16 x 16` (size rule `n_a <= 512`, `n_0 n_1 n_2 <= 262,144`). Every checkpoint's norm within `1e-12`
  of the start's and each sampled line total equal in bits. XP24 re-pointed (a plane carrying at least `1e-6`
  of the norm zeroed, caught by the norm); XP24b (two planes exchanged) is caught only by a second run. XG7
  (v): a staked run is made twice at two slab counts with equal plane digests, which halves B512's effective
  speed.
- **B4 (all).** The window gets a table, one row per rule (growth per sub-step by `z`, `m z`, `2R`, terms
  times range for `G`, the slab's reflecting shift, or "whole ring"); it is computed by the kernel by a scan
  at `sxl_set` and `sxb_set`, never handed in. `sxl_ops`' encoding and the `z`-classes are defined.
- **B5 (all).** A frozen crate per campaign with every imported file; `wt-orient`'s uncommitted changes to
  `holon-gpu` (`build.rs`, `Cargo.toml`, `src/lib.rs`, four `.ptx` files) are part of FRAME-ORIENT-1's bits.
- **M1 (L).** W0 has no instrument: (2) at zero transverse momentum one tick on a line of 32 half-cells has
  entries in `Z[i]/2`; a third author builds it in integers from the amendment's text and the kernel's matrix
  equals it to `2^-52`; (3) the dense build at a drawn non-zero transverse momentum to `1e-12`, unitary to
  `1e-13`, `w = 0` equal to the plain rule in bits.
- **M2 (B, L).** Closed-list entry (6): the box's mask is tested in integers, equal to the instrument's float
  test only when `2 sigma` is an integer, else refused. `hard_front` is the same integer in both modes on
  transverse-summed profiles only; on a single line whose turns have `|c|` or `|s|` under `1e-15` it is
  reported.
- **M3 (L, R).** Bars: R `1.4e-14 T` a period; L with on-site rules `6.6e-15 T`; `G`'s bar from `beta` and the
  generator's norm, or measured then staked; all "expected, with room", not bounds.
- **M4.4 (L).** `taylor`'s stop test is taken over one line, never over a launch; its plant is XP25's line
  form (lines of different term counts split over 1, 2 and 5 launches). Slab wall rules are written as the
  inverse map (gather).
- **M5 (B512).** XG6's drawn state has sites at coordinates 0 and 511 on every axis, the embedding maps by
  translation mod `n`, one site sits in the last plane's last line; a slab thinner than the hop is refused.
- **M6 (L, B, R).** The L ring's 45 ms a beat is 240 GB a second, outside the 300 to 500 assumed; the range is
  3.7 to 11 and the staked 4 can be missed at the instrument's fast end. Each row's workload is pinned
  (function, size, rule, state, threads, ten-second passes); saturation and "filled" as part M's XG5; the
  ratio at each campaign's own instance count.
- **M8 (L).** `spectrum` calls `drift::fft` and `twiddles` (radix 2): both are bound butterfly by butterfly,
  `spectrum` refuses `n` not a power of two, its pins are at 64, 256, 1024.
- **Minor.** m1: PROF needs 64 more bytes for its norms; BQ is 64 matrices at `L = 32`. m3: delete "S1's marks
  still draw the box lane's cells"; define the reference point of the box's moments and reach; refuse a hop
  `z > n_a`. m5: the tie adds `|sxb_norm - w3_norm| <= 1e-12` and the same for the moments at each of the 13
  frames. m7: a general 2 by 2 product is 56 operations, not 64. m8: the read script's `L` and `d` are
  MOVING-READ-1's own while it runs: use `L = 4, 5, 10, 14`. m9: `Channel::Global` also calls `exp(-h)`.

**The reviewed text follows, unchanged** (its section numbers are the reviewed draft's; where it speaks of the
mode lane, part M above replaces it; its "XG" and "XP" names for lanes L, B and R are the names their
amendments will use). **The plant numbers XP9 to XP21 in this appendix are the reviewed draft's and are void;
the lanes' amendments number their own.**

### A: 2. What S1X adds to S1

#### A: (a) Size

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

#### A: (b) The drive: a step rule per region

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

#### A: (c) The read at a place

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

#### A: (d) The mode lane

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

#### A: (e) The reads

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

### A: 3. Memory added (offsets in bytes; fixed at the freeze)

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

### A: 4. Fragments and exports

`src/d0_modex.wat`, `d1_linex.wat`, `d2_boxx.wat`, `d3_readx.wat` (hand-written) and `d4_table_s1x.wat`
(generated by `pinx.rs`: `PI` and the constants the bound functions name, as hexadecimal f64 literals).
No `v128` (ruling 3: `SPEC.md` section 2 does not permit it).
Exports by lane: `sxm_*` (section 2d, each with `_batch`); `sxl_init`, `sxl_rule`, `sxl_set(ptr)`,
`sxl_delta(x, s)`, `sxl_kh(b, c)`, `sxl_beat(count)`, `sxl_tick(m, count)`, `sxl_ops(ptr, count)`,
`sxl_block(first, last)` (a block of lines of a front run into PROF), the reads of 2(e), `sxl_digest`;
`sxb_init(n_0, n_1, n_2)`, `sxb_cycle`, `sxb_frame(count)`, `sxb_sub(a, z)`, `sxb_mask`, `sxb_kraus`, the
totals, `sxb_plane_total(which, x_2)`, `sxb_digest`; `sxr_*` (section 2c); `sx_refusals`.

### A: 5. The referee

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

### A: 6. The device lane: the kernel on the GPU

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

### A: 7. Scripts (`gatex.mjs` and `pinx.rs` run the same)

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

### A: 8. Plants (each a one-line change to a copy)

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

### A: 9. Gates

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

---

# Appendix B. Mode functions waiting on their sources: NOT YET A CONTRACT

These join lane M by an amendment committed alone, with FG1 and FG2 for their sources, and the lane's letter is
read again.

| functions | source | state on 2026-12-06 | sha256 of the file as it stood |
|---|---|---|---|
| FRAME-ORIENT-1: `frame_matrix_d`, `omega_of` (the symmetrised form), `omega`; fn 30, 31 reserved | `holon-closure/src/frame_orient.rs` | uncommitted, worktree of `omega/frame-orient1-run` | `f178124f8c96e4b47ea565bace6d159671f53c3df61ceb70d7859b0910ebbec3` |
| its device kernel and driver (the production instrument XG5 is staked against) | `holon-gpu/kernels/frame_orient.cu` | uncommitted | `763f767fee2104f5b06f4eea1b09e75d174f27626f48c15df4bfcdcf4dc9bc8b` |
| | `holon-gpu/src/frame_orient.rs` | uncommitted | `db82b4cbd0d6c00888a2b7fab18999efc89b0520a65afd251ca474ac58ace604` |
| | `holon-gpu/src/bin/frame-orient1.rs` | uncommitted | `2b1de89bb0db63eb0cc8c30ae1ab8a4ce8555ef8e39579b1094d9948ae434195` |
| | `holon-gpu/build.rs` (modified; the flags are part of the bits) | uncommitted | `5045a6ac19757f7cd33c094a0f0b7efe17f728de1cb53c4102b2e6a785c01568` |
| MOVING-READ-1: `beat_from_n`, `su2`, the block's `B_q` | `holon-closure/src/moving_read.rs` | uncommitted, worktree of `omega/moving-read1-run` | `b09054d68778834cd27048c5aaabb6bcf168ab37bdeea7a4612da2abcf391753` |
| | `holon-closure/src/bin/moving_read1.rs` | uncommitted | `e9320fbee5c415a1f092513b72723cdc0f90ad96d06a44d4602dc0da863bc93e` |
| DRIFT-2's own mode arms: `modes.rs` (`symbol`, `band_vel`, `beat_ext`, the roots), `ramp.rs` (`weight_after`, `ramp_r`, `ramp_r_substep`, `floquet_harmonics`), `sym.rs` (`eval`) | `drift2/` at `cb8ba302` (pushed) and `07e32c0c` (local branch `omega/drift2-amend`, not pushed) | the campaign is running | as committed |

If a file's committed blob does not have the digest above, the amendment says what changed and whether the run
used the file as recorded here. A campaign whose run has not started is bound when it has. FRAME-ORIENT-1's
banked numbers will have come from the device's own sine and cosine, which its G1 holds to the CPU at `1e-13`;
that enters `e_row` for its record's rows.
