# The kernel, TS: the two-sector walk, its read schedules and its dilated read

Frozen 2026-12-08

**DRAFT, not frozen.** The line above is a placeholder so the prereg audit can read the date; it becomes true only when
the research lead freezes this text, after one blind review applied in full, committed alone before any code. Nothing in
this file has been written, built or run. Earlier SPECs stay in force (S0 to S4, S1R, L1 and its amendment 1, L2 and its
amendments). Names, offsets and operation order here are binding, because the gates compare bits.

**Who uses it.** ONE-READ-1 (`conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07 at `3b9c1faa`, on `origin/main`),
section 5's third row: G2, G3, G6 (c), G7's `p` edges, R1 and section 8's excess run on "a tier for the two-sector walk:
the frame table `(om, sv, h)`, the state `(A, B, X)`, the read schedules of `frame_sixteen.rs` and `frame_words.rs`, the
4-by-4 complex dilated read". A read counts only on a tier certified bit for bit (the stake's branch NOT-READ).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-STALE-INSTRUMENT, M-LOOP-BLIND, M-HOMOG.
Each digest in section 1 names the bytes of a file at a named commit, measured by `git show <commit>:<path> | sha256sum`; it
says nothing of which build ran, which TSG2 (0) reads separately (M-PROVENANCE-OVERREACH). The instrument's commit and the
commit of each banked record are named beside each other, and the code each record was printed by is shown unchanged since
(section 1, M-STALE-INSTRUMENT). The device lane is held to the kernel's bits, never to a tolerance (M-DEVICE-CLASS). The
scheduler's timeout is a per-job limit, never a sensor (section 12). Each plant of section 9 is read on the scripts of
section 6, its carrier, and each names the states and calls in which it is nonzero (M-PLANT-OBS, M-PLANT-SECTOR). M-LOOP-BLIND is contacted only by the word "loop" (a program loop over frames;
no holonomy or closed path is read). M-HOMOG is contacted only by "locals" (WebAssembly locals); nothing in the tier is placed in space.

witness: read_order (Read: the antilepton's frame is the adjoint of the lepton's; not re-tested here, see section 10)
witness: read_mixture (Read: the dilation's reduced map is the read; the kernel's dilated step is its arithmetic, section 2.6)
witness: read_fixes_iff (Read: a member fixes its axis; the `p = 0, 1` edges of section 8 TSG5 are its walk form)
witness: antiparticle_frame (Locks: `theta U^-1 = U` gives read-then-travel; TSG5's identity row is its hypothesis, built)
witness: one_frame_apart (StraightLine step 5: the sectors one frame apart; TSG5's offset-1 row is its walk form)
witness: no_change_no_matter (StraightLine step 5: a constant read makes no matter, in exact arithmetic; see section 13 gap 3)

## 0. What TS is

One sector of the two-flavour leptogenesis toy is a real symmetric `2 x 2` density matrix `N = [[A, X], [X, B]]` in the
`(p, perp)` basis, absolute (equilibrium `N^eq = I/2` included). A walk crosses `m` frames. Each frame has a **travel**
(source and washout, exact over the frame) and one or more **reads** (the flavour reader). The lepton sector takes each
frame travel-then-read (ER), the antilepton read-then-travel (RE). TS holds one frame table and runs:
- one sector's walk in a given order with a given read (`ts_sector`), or both sectors and their net (`ts_net`);
- FRAME-SIXTEEN-1's schedule: read after `j` of each group of three frames, with the width of the group `b` ahead
  (`ts_sixteen`);
- FRAME-WORDS-1's schedule: after each travel, read with the mean of `h[k + j]` over the set bits `j` of a word
  (`ts_word`).

**The read, four kinds.** Kind 0 is the instrument's inline read (`readop` and the two examples' `read` closures).
Kind 1 is the shared Bloch path (`one_read::bloch` around the `(A, B, X) <-> u` map, ONE-READ-1 section 5). Kind 2 is the
shared Kraus path (`one_read::kraus` on `N`). Kind 3 is the dilated read: a `4 x 4` complex unitary on the system and a
fresh bath qubit, the bath traced (`dilated_read.rs`). **Kinds 1 and 2 are not bound by this draft** (section 13, gap 1):
`holon_closure::one_read` does not exist on any branch on 2026-12-07.

**What stays host arithmetic.** The source `g`, `W`, the edges and the frame table (`source`, `edges_geo`, `edges_tau`,
`tick_data`, `decays_with`, `washout_k`), all produced by the referee in platform mode and written as the same bits to the
referee and the kernel (section 2.1); every Richardson combination, `A_phys`, ratio, unit and bar; the choice of `(p, kappa,
t_odd)` per call, including the stake's plant multipliers (section 11). The Node host never forms a table or a state.

## 1. The bound sources

All at commit `9d2bfc206897390010dd607a22d8ffec1275556b` (`origin/main`, pushed). Measured by `git show 9d2bfc20:<path> |
sha256sum`. "Last change" is the newest commit touching the file at or before `9d2bfc20`.

| file | sha256 at `9d2bfc20` | last change | bound for |
|---|---|---|---|
| `engine/crates/holon-baryo/src/two_sector.rs` | `51a785401839813ef987b2e2b31be2fd4e7c9b721d7abc889a0442664fea855f` | `2e497157` | `Ticks`, `Ticks::new`, `decays_with`, `N_EQ_PER_FLAVOUR`, `sector_walk` (`evolve`, `readop`), `two_sector_ticks`, `edges_tau`, `SOURCE_SHARE` |
| `engine/crates/holon-baryo/src/walk.rs` | `9ae7f46aa85b9912b1c5b8d1dc28c8e5cb44aecc1f8b5b90d637f728a42b0013` | `c590c9b5` | `source`, `tick_data`, `edges_geo`, `geomspace`, `interp`, `trapz`, `cumtrapz`, `Order`, `Z0`, `Z1`, `NZ`, `FRAME_LADDER` |
| `engine/crates/holon-baryo/src/lib.rs` | `73f4bc99f9953dfd53ad6b48607006592d97b7b03ea2e798a4eac1e0b3c61c86` | `2e497157` | `bessel_k_scaled` (reached by `source`) |
| `engine/crates/holon-baryo/src/json.rs` | `986f67bcb2207fe3234143bbcd1f04d6dad80f2a2cf1859705a06a974b45efdd` | | compiled with `lib.rs`; reaches no bound arithmetic |
| `engine/crates/holon-baryo/examples/frame_sixteen.rs` | `f3694e1a9b33256dd8fc5fe29d731ad84f0781caeaee627c9c70cd4ea0eda609` | `40ac0c9f` | lines 2 to 44 (`use`, `LADDER`, `KAPPA`, `P`, `trace`); the driver |
| `engine/crates/holon-baryo/examples/frame_words.rs` | `7d33a1fd65390d65a8d22ff43b9e939c18b2ed7be8af62486448e5500574c582` | `579a6845` | lines 3 to 33 (`use`, constants, `trace`); the driver |
| `engine/crates/holon-baryo/examples/dilated_read.rs` | `e4ac252cf1e2559feacf70bfbe70007711177ff245d89f194b808b827e89959f` | `7a6ba575` | lines 7 to 67 (`Cx`, `M4`, `Z`, `mm`, `dag`, `conj`, `maxdiff`, `read_unitary`, `apply`, `sector`); the driver |
| `engine/crates/holon-baryo/examples/frame_derive.rs` | `fe07e52fa71c52b69968641a72d333ac73637df301594a65283a07a2ed0d9a12` | `560cf1f5` | the driver of A4 and A5 (the flat and reversed tables) |
| `engine/crates/holon-baryo/examples/two_sector_walk.rs` | `512123aede0c8ff5cff625698e5f6b10abc290bf15f023d60f49d8191e376528` | `d285d628` | the driver of TABLE 0 |
| `engine/crates/holon-closure/src/frame.rs` | `4c4fd04a668c70ed76e407f03079c1140c65f0a04efd9dd00b092ad32f47a4d4` | `ac05e4ee` | `washout_k` (FRAME-SIXTEEN-1's and FRAME-WORDS-1's `K = 2.8642`) |
| `engine/crates/holon-baryo/Cargo.toml`; `engine/Cargo.lock`; `engine/rust-toolchain.toml` | `05b3e54f69382c3cd4b6e154ae5d1bd879606081f6972ee660a17492cbd2fb1e`; `23de83168fe5254e40aea5d315126510c6dae2c92d100f2e0738213f9953c9c7`; `abaf1f54eb1196edc91456db701d18cca13b1e636cd04acaafe872dbf500e2f2` | | the build (toolchain `1.95.0`) |
| `engine/kernel/src/97_atom4.wat`; `engine/crates/holon-kernel-ref/src/atom4.rs` | `e67db0cfed71d6348b56be250b5dbf7332efd4bad638dd59d4b5597414c0a6f0`; `27fee28d354fd68397bcb141fd9896a161b0ff49a3bb3f8c045f530155da1b72` | `eb08ac75` | `$a_exp` and its referee `exp_k` (SPEC_S4 section 3) |

**The banked records**, each printed by the bound code:

| record | sha256 at `9d2bfc20` | commit | printed by |
|---|---|---|---|
| `conformance/omega/FRAME_SIXTEEN1_RUN.txt` | `ce69d40f958a8f379ebd41a52097bb55bbdf004ae51f0661743ca289410eda60` | `40ac0c9f` | `frame_sixteen` |
| `conformance/omega/FRAME_WORDS1_RUN.txt` | `42d181a70f59f0398f881eb871f9ed757cde039e78f26cf1d799297edc22851a` | `579a6845` | `frame_words` |
| `conformance/omega/antiparticle_frame1/dilated_read.txt` | `3e5cadf0a6deec78c9573cdbb107cbeac7ab1cda36f66da580db9f0996c00f6d` | `7a6ba575` | `dilated_read` |
| `conformance/omega/FRAME_DERIVE1_RUN.txt` | `1b917c3df1561b0ca048fdf22d181b98baaa9689f365afd2aa8c9078ca88eb35` | `560cf1f5` | `frame_derive` |
| `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md` (TABLE 0) | `084681a0ac19117a1a4410c666a32ff33903f2392a611a0f577c7af605607bac` | `bf1f0369` | `two_sector_walk 0` at `7cd0252c` |

`two_sector.rs` and `walk.rs` at `2e497157` and `c590c9b5` are ancestors of the first four records' commits. TABLE 0 was
printed at `7cd0252c`; between `7cd0252c` and `9d2bfc20` `walk.rs` is unchanged and `two_sector.rs` changed only by added
items (`edges_lin`, `edges_tau`, the profile and FRAME-JOIN-1 functions) and doc comments (`2e497157`: doc only, no code
line), so `sector_walk` and `two_sector_ticks` are the code that printed it.

**The frozen crate** `engine/kernel/frozen/two_sector1/`, lane R's form: its own `[workspace]`, listed in
`engine/Cargo.toml`'s `exclude`; `[lib] name = "holon_baryo"` so the examples compile verbatim; `src/lib.rs`, `json.rs`,
`walk.rs`, `two_sector.rs` verbatim; the five examples verbatim under `examples/`; `holon-closure` as a path dependency on the
live crate, with `frame.rs`'s digest checked at every gate run; `bound/` holding the build files at their repository paths;
`DIGESTS` listing every file. The examples' private functions are reached through `src/x_sixteen.rs`, `src/x_words.rs` and
`src/x_dilated.rs`: each holds the bound line span of its example verbatim, followed by `pub fn` wrappers that only call
the spanned functions. TSG2 (0) checks each span's sha256 against the same lines extracted from the bound example.

## 2. Numbers and the binding order

All arithmetic `f64`, no fused multiply-add, IEEE `sqrt`, no `v128`. **The binding order is the instrument's**: where this
file restates an expression and the bound source differs, the source binds. Rust's left-to-right association holds:
`a * b * c` is `(a * b) * c`, `a + b * c + d` is `(a + (b * c)) + d`; unary minus binds first (`-kappa * h` is
`(-kappa) * h`).

### 2.1 Every transcendental, per quantity

| quantity | instrument | platform mode | kernel mode and kernel |
|---|---|---|---|
| `source(K)`, the edges, `tick_data`'s `exp` in `S`, `decays` | `bessel_k_scaled`, `exp`, `ln`, `powi`, `sqrt`, `ceil`, `floor` | **host input**: the frozen crate's `Ticks::new(&source(K), &edges)`, its bits | the same bits, read from the table file |
| `K` of FRAME-SIXTEEN-1 and FRAME-WORDS-1 | `washout_k(2.24, 228.75, 0.9996, 2.0, 174.0)` | host input, the frozen call | the same bits |
| the flat and reversed tables of A4, A5 | `frame_derive`'s `mean` (`iter().sum()` over `h`, divided by `len as f64`) and `reverse` | host input, the frozen driver's expressions | the same bits |
| `exp(-om)`, `exp(-0.5 om)` in the travel | `f64::exp` | Rust `exp` | S4's `$a_exp` (referee: `atom4::exp_k`) |
| `exp(-kappa w)` in a read | `f64::exp` | Rust `exp` | `$a_exp` / `exp_k` |
| `s2 = 2 sqrt(p (1 - p))`, `nrm = sqrt(1 + t^2)` | `f64::sqrt` | IEEE `sqrt` | IEEE `f64.sqrt` |
| dilated `theta = 0.5 acos(e)`, `cos theta`, `sin theta` | `acos`, `cos`, `sin` | Rust `acos`, `cos`, `sin`, the instrument's expression | **`cs = sqrt(0.5 * (1.0 + e))`, `sn = sqrt(0.5 * (1.0 - e))`**, closed-list entry D (section 2.6) |

`$a_exp`'s domain (`x <= -708` gives `0.0`; a trap above `709`): every argument here is `-om`, `(-0.5) * om` or
`(-kappa) * w` with `om, w, kappa` finite and `>= 0` (section 4's refusals), so `x <= 0`, finite, never NaN.
`$a_exp(-0.0) = 1.0` exactly. Arguments below `-708` give `0.0` where Rust gives a subnormal; that is a kernel/platform
difference only (TSG3).

**The closed list of kernel-mode differences** (everything else is the platform mode's operation for operation):
(E) `exp` is `exp_k`; (D) the dilated step's `(cos theta, sin theta)` are the half-angle square roots above.

### 2.2 The travel (`evolve`), one frame `k`

`om = if washout { OM[k] } else { 0.0 }`; `E1 = exp(-om)`; `E2 = exp((-0.5) * om)`;
`A = (eq + ((A - eq) * E1)) + SV[k]`; `X = X * E2`; `B` untouched; `src = src + SV[k]`; `inj = inj + SV[k]` (kind 0 only).
`eq = 0.5`. In `ts_sixteen`, `ts_word` and kind 3 `washout` is 1 and the same expressions hold (kind 3 forms `E2` twice,
once per part of `n01`, as `dilated_read.rs` does: the same bits).

### 2.3 The read, kind 0 (`readop`; the examples' `read`)

At `ts_params`: `s2 = 2.0 * sqrt(p * (1.0 - p))`, `c2 = (2.0 * p) - 1.0`, `vec3 = (s2, -s2, c2)`.
For a width `w`: `c = ((0.5 * s2) * (A - B)) + (c2 * X)`; `e = exp((-kappa) * w)`; `f = (e - 1.0) * c`; `tr0 = A + B`;
`A = A + (f * s2)`; `B = B + (f * (-s2))`; `X = X + (f * c2)`; then `rdt = rdt + ((A + B) - tr0)` and
`inj = inj + (f * s2)` in `ts_sector` and `ts_net` (the examples keep neither). With `read = 0` the read is skipped.

### 2.4 The widths and the schedules

- **ER, RE** (`ts_sector`, `ts_net`): the read of frame `k` has width `H[k]`; ER is travel then read, RE read then travel.
- **Sym** (kind 0 only): travel, then a read of width `0.5 * (H[k] + nxt)`, `nxt = H[k + 1]` if `k + 1 < m` else `0.0`.
- **Sixteen** (`ts_sixteen(j, b)`, `frame_sixteen.rs` `trace`): `width(i) = ` the sum of `H[i .. min(i + 3, m))` in rising
  index, folded from `-0.0` (Rust 1.95's `Sum for f64`), for `i < m`; `0.0` for `i >= m`. Frames in groups from `k = 0`:
  `q = min(3, m - k)`; `w = width(k + 3 b)` formed once per group; `at = min(j, q)`; for `i = 0 .. q - 1`: if `i == at`
  read with `w`, then travel frame `k + i`; after the loop, if `at == q` read with `w`; `k = k + q`. One read per group.
- **Words** (`ts_word(mask)`, `frame_words.rs` `trace`): bit `j` of `mask` is character `j` of the record's word string,
  read from the left (`"0100"` is `mask = 0b0010`). After each travel `k`, if `mask != 0`: `w = S / f64(popcount)`, `S` the
  sum over set bits `j` in rising `j` of (`H[k + j]` if `k + j < m` else `0.0`), folded from `-0.0`. `mask = 0` is no read.
- The examples' fixed `P = 0.5` and `KAPPA = 0.0358` become `ts_params`'s `p` and `kappa`. The tier ties to the examples'
  bits at the record's point, and to `sector_walk` at every point through `ts_word(0b1) == ts_sector(ER)` bit for bit (the
  word `"1"`, mean of one width, is `H[k] / 1.0`).

### 2.5 The result of a walk

`excess = (A + B) - (2.0 * eq)` (kinds 0, 1); kind 2 and 3: `(n00.re + n11.re) - (2.0 * eq)`. `ts_net`:
`net = (excess_lep - excess_anti) / decays`, `total = (excess_lep + excess_anti) / decays`. Sums over frames (`src`,
`rdt`, `inj`) run in rising `k` from `+0.0`. `sector_walk`'s two smallest-eigenvalue fields are **not carried**: they use
`f64::min`, whose result on `+0`/`-0` ties is not fixed, and no reader of this tier uses them.

### 2.6 The dilated read, kind 3 (`dilated_read.rs` lines 9 to 67)

State `N` complex `2 x 2` (`Cx(re, im)`), start `[[(eq, +0), Z], [Z, (eq, +0)]]`, `Z = (+0, +0)`. Complex `m`:
`(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re)`; `a`: componentwise `+`; `c`: `(re, -im)`. **No product by an exact
zero is skipped**, so every signed zero follows the instrument. Per frame `k`:
- `e = exp((-kappa) * H[k])`; platform: `theta = 0.5 * acos(e)`, `(cs, sn) = (cos theta, sin theta)`; kernel: entry D.
- `read_unitary(s2, c2, t_odd, cs, sn)`: `nrm = sqrt(1.0 + (t_odd * t_odd))`; `a = s2 / nrm`; `b = (-c2) / nrm`;
  `t = t_odd / nrm`; `sys = [[(b, +0), (a, -t)], [(a, t), (-b, +0)]]`; for `i, j, k, l` in `0..2` nested in that order,
  `g = sys[i][j]` if `k != l` else `Z`; `id = (cs, +0)` if `i == j && k == l` else `Z`; `U[2i + k][2j + l] = id.a((+0, -sn).m(g))`.
- Antilepton (order RE): `UA = conj(dag(U))`, `worst = max(worst, maxdiff(UA, U))` with `maxdiff` the instrument's (rising
  `i`, then `j`; real part then imaginary; `max` written as a comparison `x > d`, which equals `f64::max` on these
  non-negative finite operands); the read uses `UA`. Lepton (ER): `U`.
- `apply(U, N)`: `rho` `4 x 4` all `Z`, `rho[2i][2j] = N[i][j]`; `T = mm(U, rho)`; `R = mm(T, dag(U))`, `mm` each entry from
  `Z` adding `a[i][k] m b[k][j]` for `k = 0..3`; `N'[i][j] = R[2i][2j] a R[2i + 1][2j + 1]`.
- Travel: `n00 = ((eq + ((n00.re - eq) * E1)) + SV[k], n00.im)`; `n01 = (n01.re * E2, n01.im * E2)`; `n10 = c(n01)`.
- RE: apply then travel; ER: travel then apply. Output `excess` and `worst`.

### 2.7 Kinds 1 and 2: the shared path (not bound in this draft)

The stake's section 5 maps `(A, B, X)` to `u = (X, 0, (A - B)/2)` and back around `one_read::bloch(n, e)` with
`n = (s2, 0, -c2)`, `e = exp(-kappa w)`; the brief names `one_read::kraus(A, e)`, `K0 = I - (1 - sqrt((1 + e)/2)) A^2`,
`K1 = sqrt((1 - e)/2) A`, `A = n . sigma`. Their operation order is `one_read.rs`'s, which is not written. They are bound by
digest at freeze if `one_read.rs` is pushed by then, else by an amendment committed alone before build step 6. Until bound,
`ts_params` refuses kinds 1 and 2.

## 3. Memory (offsets in bytes)

`(global $HEADTS i32 (i32.const 0x20D0000))`: page 525, above every region contracted so far (L2 pages 497 and 498, WC
499 to 508 on `kernel/wc-build`, S1X lane M from 499 and lane R 508 to 524 on `kernel/s1x-build`), so joining any of them
needs no rebase. **TS is built on `origin/main`'s kernel** (memory line 497 pages, WC not merged), as WC was; pages 497 to
524 are unused in TS's build. The region is 385 pages, `0x1810000` bytes; **`(memory 910 910)`**. Joining tiers is a
later amendment.

| offset from `HEADTS` | size | name |
|---|---|---|
| `0x0` | 256 | header: i32 `m` @0, `frames_ok` @4, `params_ok` @8, `kind` @12, `washout` @16, `read` @20, `refusals` @24; f64 `p` @32, `kappa` @40, `t_odd` @48, `decays` @56, `s2` @64, `c2` @72 |
| `0x100` | 128 | `OUT0` (the walk, or the lepton): f64 `n00.re` (= `A`) @0, `n00.im` @8, `n01.re` (= `X`) @16, `n01.im` @24, `n10.re` @32, `n10.im` @40, `n11.re` (= `B`) @48, `n11.im` @56, `excess` @64, `src` @72, `rdt` @80, `inj` @88, `worst` @96, `net` @104, `total` @112 |
| `0x180` | 128 | `OUT1` (the antilepton of `ts_net`), the same layout |
| `0x200` .. `0x7FF` | 6 x 256 | kind 3 scratch: `U`, `UA`, `RHO4`, `T4`, `R4`, `DU` (`4 x 4` complex, row-major, re then im) |
| `0x10000` | `2^20 x 8` | `OM` |
| `0x810000` | `2^20 x 8` | `SV` |
| `0x1010000` | `2^20 x 8` | `H` |

`MAXF = 2^20` frames: the largest table any reader uses is `edges_tau(384)` (FRAME-SIXTEEN-1's top rung, `3 x 128`),
`m = 691,200`. Each export zeroes the `OUT` records it writes (all 16 slots to `+0`) before writing them; kinds 0 and 1
write `A`, `X`, `B` into the `n00.re`, `n01.re`, `n11.re` slots and leave the rest `+0`.

## 4. Exports

Argument types: `m`, `kind`, `washout`, `read`, `order`, `lo`, `ao`, `j`, `b`, `mask` are i32; `decays`, `p`, `kappa`,
`t_odd` are f64. **A refused call** changes nothing but `refusals` (`+1`) and returns `0` (an i32 export) or `-inf`
(bits `0xFFF0000000000000`, an f64 export: no finite walk yields it). It never returns a NaN.

| export | instrument | what |
|---|---|---|
| `ts_init()` | | zeroes the header and both `OUT` records; the tables are not touched |
| `ts_frames(m, decays) -> i32` | `Ticks` | declares that the host has written `OM`, `SV`, `H` for `m` frames. Refused where `m` is not in `[1, MAXF]`, `decays` is not finite and `> 0`, or any of the first `m` entries of `OM` or `H` is negative or not finite, or of `SV` not finite. Sets `frames_ok`; clears both `OUT` records |
| `ts_params(p, kappa, t_odd, kind, washout, read) -> i32` | | refused where `p` is not in `[0, 1]`, `kappa` is negative or not finite, `t_odd` is not finite, `kind` is not 0 or 3 (1 and 2 until bound), `washout` or `read` is not 0 or 1, or `kind = 3` with `washout` or `read` 0. Forms `s2`, `c2`; sets `params_ok`; clears both `OUT` records |
| `ts_sector(order) -> f64` | `sector_walk`; kind 3: `dilated_read::sector` | one sector from equilibrium; `order` 0 Sym, 1 RE, 2 ER (`Order`'s order). Kind 3: RE is the antilepton (`anti`, `read_first`), ER the lepton; Sym refused for kinds other than 0. Writes `OUT0`, returns `excess` |
| `ts_net(lo, ao) -> f64` | `two_sector_ticks` | the sector `lo` into `OUT0`, then `ao` into `OUT1`; `net`, `total` into `OUT0`; returns `net`. Refusals as `ts_sector` for each order |
| `ts_sixteen(j, b) -> f64` | `frame_sixteen.rs` `trace` | refused where `j` is not in `0..3`, `b` not in `0..1`, kind 3, or `washout`/`read` 0. Writes `OUT0`; returns `excess` |
| `ts_word(mask) -> f64` | `frame_words.rs` `trace` | refused where `mask` is not in `[0, 0xFFFF]`, kind 3, or `washout`/`read` 0. Writes `OUT0`; returns `excess` |
| `ts_refusals() -> i32` | | |

**Not ready.** `ts_sector`, `ts_net`, `ts_sixteen` and `ts_word` are refused unless `frames_ok` and `params_ok` are both
1. `ts_frames` and `ts_params` may be called in either order and any number of times; each clears `OUT`. The host may write
the tables at any time; a write after `ts_frames` is the host's own fault, and the scripts never do it.

The tier posts nothing to the ledger and writes no marks. It is an instrument tier, as L1, L2 and WC are.

## 5. The referee

`engine/crates/holon-kernel-ref/src/two_sector.rs` (`pub mod two_sector;`): `pub enum Mode { Platform, Kernel }`;
`pub struct Ts` with the header's fields, the tables as `Vec<f64>`, every export of section 4, sections 2.2 to 2.6 in
the instrument's order, no `mul_add`. Kernel mode differs from platform mode in entries (E) and (D) only.
- `examples/tsframes.rs` writes each table the scripts and gates use (section 6) as a binary file (`m`, `decays`, then `OM`,
  `SV`, `H`, little-endian f64) from the frozen crate's `Ticks::new`, with its sha256 and FNV-1a 64 digest.
- `examples/pints.rs` writes `pinsts.json` in kernel mode; `examples/gatets_ref.rs` runs TSG2 and TSG3.
- The referee's platform mode is compared with the frozen crate's functions (`sector_walk`, `two_sector_ticks`, the span
  wrappers), never with itself.

## 6. Host, scripts and pins (`gatets.mjs` and `pints.rs` run the same)

The host is Node (`tsrun.mjs`, `gatets.mjs`, `plantsts.mjs`): it loads a table file into `OM`, `SV`, `H` byte for byte,
calls the exports, reads `OUT`, and forms Richardson values in the instrument's order (`((0.5 * n) * (t_l - t_a)) /
decays`, then `(2.0 * f2) - f1`). Generator: L1's, seed `0x5453_2026`, restarted per script. **No script uses a staked
point** of ONE-READ-1: no `p` in `{0.05, 0.15, 0.3, 0.5, 0.7, 0.85}`, no `kappa` in `{0.00895, 0.0358, 0.1432, 0.5, 1,
3}`, no `K` in `{10, 30, 100}` or `2.8642` (TSG2 and TSG4 read the banked records, which are not reads).
- **tables:** `K` drawn in `[3, 50]` (four values); `edges_geo(n)` for `n` in `{4, 16}`, `edges_tau(n)` for `n` in
  `{2, 8}`; one capacity table `edges_tau(384)` at a drawn `K` (691,200 frames); the flat and reversed forms of one
  `edges_tau(8)` table. Digests pinned.
- **sector:** per table, 8 drawn `(p, kappa)` (`p` in `(0, 1)`, `kappa` in `(0, 4)`) plus `p = 0`, `p = 1`, `kappa = 0`;
  orders Sym, RE, ER; `washout`, `read` in all four combinations (kind 0); kind 3 RE and ER at `t_odd` in `{0, 0.3, drawn}`.
  Returns and both `OUT` records pinned in full.
- **net:** `(ER, RE)`, `(RE, ER)`, `(ER, ER)`, `(RE, RE)`, `(Sym, Sym)` at the same points, both kinds.
- **sixteen:** all eight `(j, b)` at 4 drawn `(p, kappa)` on the `edges_tau` tables, the capacity table included.
- **words:** masks `0`, `0b1`, `0b10`, `0b11`, `0b1111`, `0b1001`, `0b0110`, `0x8001`, `0xFFFF` and 8 drawn, at 4 drawn
  `(p, kappa)`.
- **refuse:** `ts_frames(0, 1.0)`, `ts_frames(MAXF + 1, 1.0)`, `decays = 0`, an `OM` entry `-1.0`, an `H` entry NaN, an `SV`
  entry `+inf`; `ts_params` at `p = -0.1, 1.1, NaN`, `kappa = -1, +inf`, `t_odd = NaN`, `kind = 1, 2, 4`, `washout = 2`, kind 3
  with `read = 0`; `ts_sector(3)`, Sym on kind 3; `ts_sixteen(4, 0)`, `(0, 2)`; `ts_word(0x10000)`; each walk export before
  `ts_frames` and before `ts_params`. Returns, `refusals` and both `OUT` records (unchanged) pinned.

## 7. The device lane

CUDA in `engine/crates/holon-gpu`, double precision, built with the one compiler of SPEC_S1X section 5 rule 2
(`-O3 -fmad=false -prec-div=true -prec-sqrt=true -arch=sm_89 -Xcompiler -fno-fast-math,-ffp-contract=off`). **The leaves are
translated from `e0_two_sector.wat`'s text** by the translator of SPEC_S1X section 5 (`translate.mjs`, taken by digest from
`origin/kernel/s1x-build` at the commit named at freeze), with lane R's slot row (SPEC_S1X amendment 2 section 5) for the
kind 3 scratch and **one row added here**:

| WebAssembly | device C |
|---|---|
| an `f64.load` whose address is `$HEADTS + T + 8 e`, `T` one of `OM`, `SV`, `H`'s constant offsets, `e` computed by the leaf's integer arithmetic | a load through the launch's read-only pointer to that table, `tab[e]`. **Guarded:** `e` outside `[0, m)` sets the thread's flag and returns; the walk is refused as section 4 refuses it |

The hand-written part is the launch: one thread per walk (a table index, `p`, `kappa`, `t_odd`, kind, export and its
arguments), the tables uploaded once and shared by every thread, outputs the thread's own `OUT` record. A walk shares
nothing with another and is reduced nowhere. The PTX gate (no `fma`, `mad`, `rcp`, `.approx`; every f64 op `.rn`) holds.

## 8. Gates

- **TSG1 bits.** Every pin of section 6 from the kernel equals the referee's in kernel mode. EXACT.
- **TSG2 the referee against the instrument.** (0) The frozen crate's examples, run, reprint `FRAME_SIXTEEN1_RUN.txt`,
  `FRAME_WORDS1_RUN.txt`, `dilated_read.txt` and `FRAME_DERIVE1_RUN.txt` byte for byte, and `two_sector_walk 0` reprints
  TABLE 0's block of `TWO_SECTOR_WALK.md` byte for byte; every digest of section 1 and every span digest match. Its content
  is the toolchain and the host: the files are those that printed the records. (a) In platform mode, bit for bit (EXACT):
  `ts_sector` against `sector_walk` (`state`, `excess_trace`, `src_trace`, `read_trace`, `inj_p`) and `ts_net` against
  `two_sector_ticks` on every script point and every table; `ts_sixteen` against `x_sixteen::trace` at FRAME-SIXTEEN-1's
  `(K, kappa, p)` for all eight `(j, b)` on the three rungs; `ts_word` against `x_words::trace` on every word of
  `FRAME_WORDS1_RUN.txt` on the three rungs; kind 3 against `x_dilated::sector` (excess and `worst`) on dilated_read's 18
  cases and their plant (`t_odd = 0.3`); `ts_word(0b1) == ts_sector(ER)` at every script point. (b) The referee in platform
  mode, printing with the examples' own format strings, gives FRAME-SIXTEEN-1's eight read-moment lines and its unit,
  FRAME-WORDS-1's tables A and B, dilated_read.txt's 18 rows and its last line, TABLE 0's `(b)` lines at the three banked
  points `(10, 0.5, 1)`, `(30, 0.3, 3)`, `(100, 0.15, 0.5)` for `n = 16 .. 512`, and FRAME-DERIVE-1's A4 and A5 lines, byte
  for byte. EXACT.
- **TSG3 kernel mode against platform mode** (entries E and D; expected with room, not proved). Kinds 0 and 1: every
  sector's `excess` within `1e-15 m` absolute (`m` the table's frames) on every script point. Kind 3: within `1e-12 m`
  absolute, and the net per decay within `1.6e-8` relative where its platform value exceeds `1e-12` in magnitude. The
  median, 99.9th percentile and largest of each ratio to its bar are printed.
- **TSG4 the record through the kernel** (`tsrun.mjs` on the kernel; bars are one unit in the last printed digit of the
  record line, written out by an amendment committed alone from the records before the kernel computes any row):
  (i) FRAME-SIXTEEN-1: `X = -1.152116e-3` and the eight `excess over X` values (`-0.00000` to `+1.99960`); (ii)
  FRAME-WORDS-1: `A_phys(10|01) = +1.152116e-3` and every Richardson value and ratio of tables A and B; (iii) dilated_read:
  the toy column's 18 values to 11 figures; the kernel's dilated net against the kernel's toy net within `1.6e-8` relative
  (the record's own column is reproduced in platform mode, TSG2 (a): entry D moves it by up to the record's `1.6e-9`);
  (iv) TABLE 0 (b): the 18 nets at 6 figures; (v) FRAME-DERIVE-1: A5 `-4.390388e-9` and `+3.602721e-5` within `1e-6`
  relative; A4 `|net| <= 2^-52 / decays`, and whether it is exactly `0.0` is printed (section 13, gap 3).
- **TSG5 identities on the kernel** (structural in f64 for kinds 0 and 3, EXACT): same order in both sectors gives `net`
  exactly `+0` or `-0` (ER-ER, RE-RE, Sym-Sym); `net(lo, ao) + net(ao, lo) == 0`; kind 0 at `kappa = 0` and with `read = 0`
  net 0; kind 0 at `p = 0` and `p = 1`, `A` and `B` of both sectors equal bit for bit and net 0 (the read is `f s2 = +-0`
  on the populations); `ts_sixteen(0, 0) == ts_sixteen(3, 1)` bit for bit (the first read acts on equilibrium, `c = +0`, and
  the last on width `0`, `e = 1`); kind 3 with `t_odd = 0`: `worst = 0` on every frame (`maxdiff` of `U^T` against `U` with
  `G` real symmetric; signed zeros vanish under `abs`).
- **TSG6 regime.** No import; no `memory.grow`; `(memory 910 910)` before and after; every earlier tier's gate script in
  its recorded state (the ten scripts that name page 497 move to 910, as L1 and WC moved them); every earlier pin
  byte-identical when regenerated (only `kernel.wasm` lines of the `pins*.sha256` files change).
- **TSG0 the lane's rows.** Lane R's XR0 form on TS's slot and table rows: `2^22` loads and stores over the whole scratch
  slot and the tables including first and last entries, the guards' out-of-range and misaligned indices (must set the flag),
  three launch shapes (blocks of 64, 256, 1024; grids of 1, 127 and the largest), twice, walks split over 1, 2 and 5 launches.
  EXACT.
- **TSG0e `$a_exp` on the device**, before any device walk: through the translator, `EXP4` a read-only table; `2^22`
  arguments over `[-64, 0]` and again over `[-708, 0]`, S4's `sweep4` pins, the edges `-708`, `-707.5`, `-0`, `+0`, and one
  ulp around `nearest`'s half-way boundaries; device bits equal to the kernel's at three launch shapes, twice. EXACT.
- **TSG7 the lane.** Every pin of section 6 from the device equals the kernel's, bit for bit, at three launch shapes, split
  over 1, 2 and 5 launches, twice; the PTX gate. EXACT.
- **TSG8 speed, reported.** Kernel and instrument per frame-step on the capacity table, kind 0, one thread, one scheduler
  job; the lane's walks per second at the R1 grid's walk count. By the ruling of 2026-12-07 ("Forget performance targets")
  it is reported and decides nothing.

## 9. Plants

plants: each a one-line change to a copy, read on the scripts of section 6 (its carrier). A plant fails if its named gate
stays green.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| TP1 | kernel: ER's read placed before its travel | TSG1 | every ER walk with `read = 1`, `kappa > 0`, `0 < p < 1` |
| TP2 | kernel: `X` decayed by `E1` in place of `E2` | TSG1, TSG4 (i) | every walk with `washout = 1` once `X != 0` |
| TP3 | kernel: sixteen's width from group `k + b` in place of `k + 3b` | TSG1, TSG4 (i) | the `b = 1` calls |
| TP4 | kernel: words' mean divided by `popcount + 1` | TSG1, TSG4 (ii) | every word with a set bit |
| TP5 | kernel: words' widths summed in falling `j` | TSG1 | words with three or more set bits (`0b1111`, `0xFFFF`, drawn) |
| TP6 | kernel: `UA` formed as `dag(U)` without `conj` | TSG1, TSG5 | every kind 3 RE frame with `sn != 0` |
| TP7 | kernel: Sym's last width `H[m-1]` in place of `0.5 * (H[m-1] + 0.0)` | TSG1 | Sym walks with `read = 1` |
| TP8 | referee kernel mode: Rust `exp` in place of `exp_k` | TSG1 | every walk with `washout = 1` or a read |
| TP9 | referee platform mode: the travel's source taken from `SV[k + 1]` | TSG2 (a) | every walk |
| TP10 | referee platform mode: the dilated trig by entry D | TSG2 (a) | kind 3 at every frame with `kappa H[k] > 0` |
| TP11 | one character of a frozen file changed | TSG2 (0), the digest | the changed file |
| TP12 | one TSG4 record line moved by twice its bar; apart, by a tenth of its margin, which must stay green | TSG4 | the moved row |
| TP13 | an import; apart, a `memory.grow` in a dead function | TSG6 | the module |
| TP14 | the lane built with `-fmad=true` | TSG7, the PTX gate | every walk |
| TP15 | the lane: a store into the next walk's scratch slot | TSG0 | kind 3 walks in adjacent slots |
| TP16 | the lane: the table guard dropped | TSG0 (refuse lines) | the out-of-range indices |
| TP17 | one `EXP4` entry moved one ulp in the device's table | TSG0e | arguments whose `j` is that entry |
| TP18 | the lane's words summed in falling `j` | TSG7 | words with three or more set bits |
| TP19 | a refused f64 export returning `+0.0` in place of `-inf` | TSG1 (refuse script) | the refuse script's f64 calls |

## 10. What is not tested here

Lean holds, and no gate here re-tests: `read_order` (the antilepton's frame is the adjoint), `read_mixture` (the
dilation's reduced map is the read), `read_fixes_iff`, `antiparticle_frame` (`theta U^-1 = U` gives read-then-travel) and
StraightLine step 5's `one_frame_apart` and `no_change_no_matter`, all in exact arithmetic. TSG5 checks only that the
tier's f64 walk keeps the identities that are structural in f64 (section 2's operations make them exact); it proves nothing.
ONE-READ-1's gates G0 to G9, its reads R1 and R2 and its section 8 are that campaign's, run on this tier once certified;
none is a gate here.

## 11. What ONE-READ-1 needs from the tier

| stake item | on TS |
|---|---|
| G2, R1, section 8's unit `X` | `ts_sixteen` at kind 1 (the shared path, once bound), `p` and `kappa` per grid point, on FRAME-SIXTEEN-1's tables; `ts_word` for `A_phys(10|01)` |
| G3, G6 (c), section 8's excess | `ts_net(ER, RE)` at kinds 0, 1 and 3 on `edges_geo(n)`, `n` in `FRAME_LADDER`; `worst` from kind 3 RE; A4, A5 on the flat and reversed tables |
| G7's `p` edges | `ts_net` at `p = 0`, `1` |
| P1 (`t = 0.3` on `sigma_y`) | `ts_params`'s `t_odd` (kind 3; kind 2 once bound) |
| P7 (`kappa -> 2 kappa`) | the host passes `2.0 * kappa`: `(-(2 kappa)) * w` equals `2 ((-kappa) * w)` exactly, so the bits are a plant copy's |
| P8 (at `p = 1` the read damps the population) | a plant copy of the fragment and the referee (one line each) |
| P10 (`kappa (1 + 0.2 j/3)`) | the host passes `kappa * (1.0 + ((0.2 * f64(j)) / 3.0))` per `ts_sixteen` call, the same bits to both sides |

## 12. Outcomes: exactly one, read after the last build step, in this order (bits and plants only)

- **(d) not certified.** Any of TSG1 to TSG6 red, or a plant of TP1 to TP13 or TP19 missed. ONE-READ-1's floor 2 and 3 reads
  stay NOT-READ.
- **(c) certified, the lane not.** Not (d), and TSG0, TSG0e or TSG7 red, or TP14 to TP18 missed. ONE-READ-1 reads on the
  kernel.
- **(a) certified with the lane.** Every gate green and every plant caught. ONE-READ-1 may read on either, the kernel's
  numbers the reference.

TSG8 is reported in every outcome. "(a), the shared path not bound" (or "(c), ...") is written where kinds 1 and 2 are not
yet bound; G2 and R1, which run through the shared path, then wait.

## 13. The build, in certified steps

Every build, gate and run goes through the scheduler, one at a time, never detached:
`~/.local/bin/grace-sched run --owner holon --kind "TS <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`
with `CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/tgt-ts`. Exit 75 means resubmit. GPU jobs run inside
`flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, start only when `nvidia-smi` lists no other compute process and
the card is at or below 75 C, and stop at 83 C. M-IDLE-CALIBRATED-TIMEOUT: the timeout is a job limit set per job.

1. The frozen crate and its `DIGESTS`; TSG2 (0).
2. The referee `two_sector.rs` in two modes, `tsframes`, `gatets_ref`; TSG2 (a), (b); TP9 to TP11.
3. `e0_two_sector.wat`: `ts_init`, `ts_frames`, `ts_params`, `ts_sector`, `ts_net` at kind 0; the memory line; pins;
   TSG1 (tables, sector, net, refuse), TSG3 (kind 0), TSG5 (kind 0), TSG6; TP1, TP2, TP7, TP8, TP13, TP19.
4. `ts_sixteen`, `ts_word`; TSG1, TSG3, TSG4 (i), (ii) after their rows' amendment; TP3 to TP5, TP12.
5. Kind 3; TSG1, TSG3, TSG4 (iii) to (v), TSG5 (kind 3); TP6, TP10 re-read.
6. Kinds 1 and 2, once `one_read.rs` is bound by digest; TSG1, TSG3 on them.
7. The device: TSG0 with TP15, TP16; TSG0e with TP17; the lane; TSG7 with TP14, TP18.
8. TSG8, reported. Then the letter.

## 14. Gaps this draft could not close from the sources

1. **`one_read.rs` does not exist** (no branch holds it on 2026-12-07). Kinds 1 and 2, the path ONE-READ-1's G2, G3 and R1
   run through, cannot be bound by digest or given an operation order. Either it is written and pushed before this freezes,
   or kinds 1 and 2 come by an amendment committed alone before step 6.
2. **Bloch or Kraus.** The stake's section 5 puts floors 2 and 3 through `bloch` around an `(A, B, X) <-> u` map; the brief
   names `kraus`. Both are carried (kinds 1, 2). The map's arithmetic is written nowhere.
3. **Exact rows that are rounding outcomes.** A4's `0.0` is the trace change of the final read in f64 (`(A + d) + (B - d)`
   against `A + B`), not a structure; on the kernel its bits differ from the record's. Through a Bloch round trip
   (`A' = 0.5 tr + u_z'`), an identity read (`e = 1`) and the population at `p = 0, 1` are not bit-exact either, so the
   stake's EXACT rows G2 (offset 1), G7 (`p` edges) and G3 (A4) can fail by one ulp through kind 1 unless the map applies
   the read as a difference (`A' = A + delta`, `B' = B - delta`). For `one_read.rs`'s author and the stake's owner.
4. **No `acos` on `origin/main`'s kernel.** `sx_acos` is on `kernel/s1x-build`, not main. Entry D uses the half-angle roots
   (the Kraus weights). The kernel's dilated column then differs from the record's by up to its `1.6e-9`; the record is
   reproduced in platform mode.
5. **The device lane borrows unmerged tooling**: the translator and lane R's slot row are on `origin/kernel/s1x-build`
   (`b3358aac`), whose XR0 has not run; the table row is new here.
6. **Pages 497 to 524 unused** in TS's own build, the price of never rebasing; ten earlier gate scripts change their page
   count.
7. **TABLE 0 lives in a markdown file**, printed at `7cd0252c`; TSG2 (0) will find any hand edit there, and then this
   stops for the lead.
8. The `bound/` file list of the frozen crate is fixed at freeze.
