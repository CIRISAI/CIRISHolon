# The kernel, TS: the two-sector walk, its read schedules, the shared read and the dilated read

Frozen 2026-12-07

This text was reviewed once, blind (`engine/kernel/ts_prefreeze/review/REVIEW.md`: 10 must-fix, 9 should-fix, 12 builder gaps; scratch
`round_trip.mjs`, `entry_d.mjs`, off-grid). Every finding is applied, in one pass, under the research lead's rulings of
2026-12-07 (section 15). The reviewed text is kept as `engine/kernel/ts_prefreeze/DRAFT_as_reviewed.md`, with the review and its scratch. This
file is committed alone, before any code. Nothing in it has been written, built or run.

Earlier SPECs stay in force on the base: S0 to S4, S1R, L1 and its amendment 1, and S1X with its amendments 1 to 3. Names,
offsets and operation order here are binding, because the gates compare bits.

**Who uses it.** ONE-READ-1 (`conformance/omega/ONE_READ1_STAKE.md`, frozen 2026-12-07 at `3b9c1faa`), section 5's third
row: G2, G3, G6 (c), G7's `p` edges, R1 and section 8's excess run on "a tier for the two-sector walk". A read counts only on
a tier certified bit for bit (the stake's branch NOT-READ). **No gate of this contract computes a row of ONE-READ-1 at a
staked point** (section 6).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-DEVICE-CLASS, M-PROVENANCE-OVERREACH, M-IDLE-CALIBRATED-TIMEOUT, M-STALE-INSTRUMENT, M-LOOP-BLIND, M-HOMOG.
- **M-PROVENANCE-OVERREACH.** Each digest in section 1 names the bytes of a file at a named commit, measured by
  `git show <commit>:<path> | sha256sum`. It says nothing of which build ran; TSG2 (0) reads that separately.
- **M-STALE-INSTRUMENT.** The instrument's commit and each banked record's commit are named beside each other. The code each
  record was printed by is shown unchanged since.
- **M-DEVICE-CLASS.** The device lane is held to the kernel's bits, never to a tolerance.
- **M-IDLE-CALIBRATED-TIMEOUT.** The scheduler's timeout is a per-job limit, never a sensor (section 14).
- **M-PLANT-OBS, M-PLANT-SECTOR.** Each plant of section 10 is read on the scripts of section 7, its carrier. Each names the
  calls in which it is nonzero.
- **M-LOOP-BLIND, M-HOMOG.** Contacted only by the words "loop" (a program loop over frames or bits; no holonomy or closed
  path is read) and "locals" (WebAssembly locals); nothing in the tier is placed in space.

witness: none (a kernel contract: its gates compare bits made by the kernel, the referee and the device lane. The Lean statements it leans on and does not re-test, `read_order`, `read_mixture`, `read_fixes_iff` (Read.lean), `antiparticle_frame` (Locks.lean), `one_frame_apart` and `no_change_no_matter` (StraightLine.lean), are on `origin/main` and not on this branch's base; section 11 names them)

## 0. What TS is

One sector of the two-flavour leptogenesis toy is a real symmetric `2 x 2` density matrix `N = [[A, X], [X, B]]` in the
`(p, perp)` basis, absolute (equilibrium `N^eq = I/2` included). A walk crosses `m` frames. Each frame has a **travel**
(source and washout, exact over the frame) and **reads** (the flavour reader). The lepton sector takes each frame
travel-then-read (ER), the antilepton read-then-travel (RE). TS holds one frame table and runs:
- one sector's walk in a given order with a given read (`ts_sector`), or both sectors and their net (`ts_net`);
- FRAME-SIXTEEN-1's schedule: read after `j` of each group of three frames, with the width of the group `b` ahead
  (`ts_sixteen`);
- FRAME-WORDS-1's schedule: after each travel, read with the mean of `H[k + j]` over the set bits `j` of a word (`ts_word`).

**The read, five kinds.**

| kind | name | source | what it is for |
|---|---|---|---|
| 0 | the carrier's own order | `two_sector.rs` `readop`; both `trace` closures; **`one_read::apply_sector`** | the instrument's read, and the shared path of floors 2 and 3 under ONE-READ-1's amendment |
| 1 | the Bloch round trip | `one_read::bloch`, `read_bloch` around the stake's section-3 map (`shared_read_bloch`) | the operator form, read a second time against a derived rounding bar |
| 2 | the difference form | `one_read::bloch_minus_identity`, `read_bloch` | the same Kraus form written for `R - I` |
| 3 | the record's dilation | `dilated_read.rs` `read_unitary`, `apply` | the record of ANTIPARTICLE-FRAME-1 |
| 4 | the shared dilation | `one_read::dilation`, `reduce` | the shared path's reversible step |

**Kind 0 is one routine under two names.** `one_read::apply_sector(y, s2, c2, e)` is `readop`'s arithmetic with `e` passed
in (`vec3 = [s2, -s2, c2]`; `c = 0.5 * s2 * (y[0] - y[1]) + c2 * y[2]`; `f = (e - 1.0) * c`; `y[j] += f * vec3[j]`). With
`e = exp((-kappa) * w)` formed by the tier, it gives `readop`'s state bits and both `trace` closures' bits, so the tier
carries it once. Under ONE-READ-1's amendment (committed alone, before any tier read), floors 2 and 3's shared path is
`apply_sector`. **The stake's EXACT rows then hold on kind 0 by construction**: G2's offset-1 equality, G7's `p` edges and the
structure of G3's A4 are properties of this one routine's bits (section 12). Kinds 1, 2 and 4 are the operator form, carried
so that the stake's amendment can read each headline number a second time through them. **This contract does not decide which
stake row uses which kind**: the stake and its amendment do.

**What stays host arithmetic.** The source `g`, `W`, the edges and the frame table (`source`, `edges_geo`, `edges_tau`,
`tick_data`, `decays_with`, `washout_k`) are produced by the referee in platform mode. It writes them as the same bits to the
referee and the kernel (section 2.1). Also host arithmetic: every Richardson combination, `A_phys`, ratio, unit and bar, and
the choice of `(p, kappa, t_odd, beta's e)` per call, including the stake's plant multipliers (section 13). The Node host
never forms a table or a state.

## 1. The bound sources

**The instrument**, at `9d2bfc206897390010dd607a22d8ffec1275556b` (`origin/main`). `two_sector.rs` and `walk.rs` hash the
same at `8f96b5c4` (no change between). "Last change" is the newest commit touching the file at or before the named commit.

| file | sha256 | last change | bound for |
|---|---|---|---|
| `engine/crates/holon-baryo/src/two_sector.rs` | `51a785401839813ef987b2e2b31be2fd4e7c9b721d7abc889a0442664fea855f` | `2e497157` | `Ticks`, `Ticks::new`, `decays_with`, `N_EQ_PER_FLAVOUR`, `sector_walk` (`evolve`, `readop`), `two_sector_ticks`, `edges_tau`, `SOURCE_SHARE` |
| `engine/crates/holon-baryo/src/walk.rs` | `9ae7f46aa85b9912b1c5b8d1dc28c8e5cb44aecc1f8b5b90d637f728a42b0013` | `c590c9b5` | `source`, `tick_data`, `edges_geo`, `geomspace`, `interp`, `trapz`, `cumtrapz`, `Order`, `Z0`, `Z1`, `NZ`, `FRAME_LADDER` |
| `engine/crates/holon-baryo/src/lib.rs` | `73f4bc99f9953dfd53ad6b48607006592d97b7b03ea2e798a4eac1e0b3c61c86` | `2e497157` | `bessel_k_scaled` (reached by `source`) |
| `engine/crates/holon-baryo/src/json.rs` | `986f67bcb2207fe3234143bbcd1f04d6dad80f2a2cf1859705a06a974b45efdd` | `985418c6` | compiled with `lib.rs`; reaches no bound arithmetic |
| `engine/crates/holon-baryo/examples/frame_sixteen.rs` | `f3694e1a9b33256dd8fc5fe29d731ad84f0781caeaee627c9c70cd4ea0eda609` | `40ac0c9f` | lines 2 to 44 (`use`, `LADDER`, `KAPPA`, `P`, `trace`); the driver |
| `engine/crates/holon-baryo/examples/frame_words.rs` | `7d33a1fd65390d65a8d22ff43b9e939c18b2ed7be8af62486448e5500574c582` | `579a6845` | lines 3 to 33 (`use`, constants, `trace`); the driver |
| `engine/crates/holon-baryo/examples/dilated_read.rs` | `e4ac252cf1e2559feacf70bfbe70007711177ff245d89f194b808b827e89959f` | `7a6ba575` | lines 7 to 67 (`use`, `Cx`, `M4`, `Z`, `mm`, `dag`, `conj`, `maxdiff`, `read_unitary`, `apply`, `sector`); the driver |
| `engine/crates/holon-baryo/examples/frame_derive.rs` | `fe07e52fa71c52b69968641a72d333ac73637df301594a65283a07a2ed0d9a12` | `560cf1f5` | the driver of A4 and A5 (the flat and reversed tables) |
| `engine/crates/holon-baryo/examples/two_sector_walk.rs` | `512123aede0c8ff5cff625698e5f6b10abc290bf15f023d60f49d8191e376528` | `d285d628` | the driver of TABLE 0 |
| `engine/crates/holon-baryo/Cargo.toml` | `05b3e54f69382c3cd4b6e154ae5d1bd879606081f6972ee660a17492cbd2fb1e` | `d760d5e1` | the build |

**The shared read**, at `8f96b5c4` (`origin/omega/one-read1-run`, pushed):

| file | sha256 | last change | bound for |
|---|---|---|---|
| `engine/crates/holon-closure/src/one_read.rs` | `8e4779e502f855a90faa274451eca0e69ee0fb760f1535e422e37edc80cf1ab9` | `8f96b5c4` | `Cx`, `cadd`, `cmul`, `cconj`, `cscale`, `CMat` (`zeros`, `identity`, `at`, `set`, `mul`, `dag`, `conj`, `add`, `scale`, `trace`, `max_diff`), `pauli_dot`, `GENERATOR_TOL`, `kraus`, `apply`, `bloch`, `bloch_minus_identity`, `read_bloch`, `apply_sector`, `dilation`, `reduce` |
| `engine/crates/holon-closure/src/held_reads.rs` | `4e24b0164e63e95b86b0ac24d0f4d278faae3567610a13bddb929d9a057bfb2d` | `6f0fe272` | `M3` (the type `one_read` imports); `read_vec` (reached by `inline_read_vec`, which no export calls) |
| `engine/crates/holon-closure/src/frame.rs` | `4c4fd04a668c70ed76e407f03079c1140c65f0a04efd9dd00b092ad32f47a4d4` | `ac05e4ee` | `washout_k` (FRAME-SIXTEEN-1's and FRAME-WORDS-1's `K = 2.8642`) |
| `engine/crates/holon-closure/src/lib.rs`; `Cargo.toml` | `1ef25f257557ab599017eb18df40a5789fff348dd5e22137bf4314a26bb7a84a`; `de84b1075dc30d8f14c5a08e23a92aeb8f51604755a62dbd23920310150fe24d` | `aa65b095`; `96f5c35f` | the build (kept under `bound/`) |
| `engine/crates/holon-baryo/examples/one_read1_baryo.rs` | `8d9b1ab860299c82765f7f8a7d76a3307f098255865b6bc63e21dc37f86ef8ed` | `8f96b5c4` | lines 33 to 40, `shared_read_bloch` (kind 1's reference) |

**The kernel's exponential and the build**, at the base `6f8d680108a54863d0c58027e3b7f408c17e20d6`
(`origin/kernel/s1x-build`'s tip on 2026-12-07, section 3): `engine/kernel/src/97_atom4.wat`
`e67db0cfed71d6348b56be250b5dbf7332efd4bad638dd59d4b5597414c0a6f0`, `engine/crates/holon-kernel-ref/src/atom4.rs`
`27fee28d354fd68397bcb141fd9896a161b0ff49a3bb3f8c045f530155da1b72` (both last changed at `eb08ac75`: S4's `$a_exp` and its
referee `exp_k`); `engine/Cargo.lock` and `engine/rust-toolchain.toml` (toolchain `1.95.0`) as they stand at the base, with
their digests written into `DIGESTS` at step 1; the translator `engine/crates/holon-gpu/s1x/translate.mjs`
`9d4263625e9942f61bdef3048a20e21d30080f75d622041ed1703c6e89742f70` at the base. The translator is re-bound at the commit
where lane R's step 4 is certified (section 8).

**The banked records**, each printed by the bound code:

| record | sha256 at `9d2bfc20` | commit | printed by |
|---|---|---|---|
| `conformance/omega/FRAME_SIXTEEN1_RUN.txt` | `ce69d40f958a8f379ebd41a52097bb55bbdf004ae51f0661743ca289410eda60` | `40ac0c9f` | `frame_sixteen` |
| `conformance/omega/FRAME_WORDS1_RUN.txt` | `42d181a70f59f0398f881eb871f9ed757cde039e78f26cf1d799297edc22851a` | `579a6845` | `frame_words` |
| `conformance/omega/antiparticle_frame1/dilated_read.txt` | `3e5cadf0a6deec78c9573cdbb107cbeac7ab1cda36f66da580db9f0996c00f6d` | `7a6ba575` | `dilated_read` (through `acos`, `cos`, `sin`) |
| `conformance/omega/FRAME_DERIVE1_RUN.txt` | `1b917c3df1561b0ca048fdf22d181b98baaa9689f365afd2aa8c9078ca88eb35` | `560cf1f5` | `frame_derive` |
| `conformance/baryo/overshoot1/TWO_SECTOR_WALK.md`, TABLE 0 | `084681a0ac19117a1a4410c666a32ff33903f2392a611a0f577c7af605607bac` | `bf1f0369` | `two_sector_walk 0` at `7cd0252c` |

TABLE 0's block runs from the line `TABLE 0: the checks (a) to (f) at the three banked points (K, p, kappa); numbers behind
the pass/fail of tests/two_sector.rs.` to the last `smallest eigenvalue ...` line of the `K = 100` point. `two_sector.rs` and
`walk.rs` at `2e497157` and `c590c9b5` are ancestors of the first four records' commits. TABLE 0 was printed at `7cd0252c`.
Between `7cd0252c` and `9d2bfc20`, `walk.rs` is unchanged. `two_sector.rs` changed only by added items and doc comments
(`2e497157` is doc only), so `sector_walk` and `two_sector_ticks` are the code that printed it. `lib.rs` lost `walk_score`, and
`Cargo.toml` and `Cargo.lock` changed: the build differs, the bound functions do not.

**The frozen crates.** These follow lane R's form: each has its own `[workspace]`, is listed in `engine/Cargo.toml`'s
`exclude`, and has no live path dependency.
1. `engine/kernel/frozen/two_sector1/closure`, `[lib] name = "holon_closure"`. Its `lib.rs` declares only `frame`,
   `held_reads` and `one_read`, with those three module files verbatim at `8f96b5c4`. The bound `lib.rs` and `Cargo.toml` are
   kept under `bound/`.
2. `engine/kernel/frozen/two_sector1/baryo`, `[lib] name = "holon_baryo"`. It holds `lib.rs`, `json.rs`, `walk.rs` and
   `two_sector.rs` verbatim at `9d2bfc20`, and the five examples plus `one_read1_baryo.rs` verbatim under `examples/`.
   `holon_closure` is a dependency on crate 1 under that lib name.
3. `engine/kernel/frozen/two_sector1/spans`, depending on crates 1 and 2 under their lib names. Its `src/x_sixteen.rs`,
   `x_words.rs`, `x_dilated.rs` and `x_bloch.rs` each hold the bound line span verbatim, followed by `pub fn` wrappers that
   only call the spanned functions. A span that begins with no `use` line (`x_bloch.rs`) gets one `use holon_closure::one_read;`
   line above it, outside the span.

`DIGESTS` lists every file and span. TSG2 (0) checks each against `git show <commit>:<path>`, and each span against the same
lines extracted from the bound file. `bound/` holds `holon-baryo/Cargo.toml`, `holon-closure/Cargo.toml` and `lib.rs`,
`engine/Cargo.lock` and `engine/rust-toolchain.toml` at their commits, at their repository paths.

## 2. Numbers and the binding order

All arithmetic is `f64`, with no fused multiply-add, IEEE `sqrt` and no `v128`. **The binding order is the source's**: where
this file restates an expression and the bound source differs, the source binds. Rust's left-to-right association holds:
`a * b * c` is `(a * b) * c`, and `a + b * c + d` is `(a + (b * c)) + d`. Unary minus binds first: `-kappa * h` is
`(-kappa) * h`.

### 2.1 Every transcendental, per quantity

| quantity | instrument | platform mode | kernel mode and kernel |
|---|---|---|---|
| `source(K)`, the edges, `tick_data`'s `exp` in `S`, `decays` | `bessel_k_scaled`, `exp`, `ln`, `powi`, `sqrt`, `ceil`, `floor` | **host input**: the frozen `Ticks::new(&source(K), &edges)`, its bits | the same bits, from the table file |
| `K` of FRAME-SIXTEEN-1 and FRAME-WORDS-1 | `washout_k(2.24, 228.75, 0.9996, 2.0, 174.0)` | host input, the frozen call | the same bits |
| the flat and reversed tables | `frame_derive`'s `mean` (`iter().sum()` over `h` divided by `len as f64`) and `reverse` | host input, the frozen driver's expressions | the same bits |
| `exp(-om)`, `exp(-0.5 om)` in the travel | `f64::exp` | Rust `exp` | S4's `$a_exp` (referee `atom4::exp_k`): entry E |
| `e = exp(-kappa w)` in a read | `f64::exp` | Rust `exp` | `$a_exp` / `exp_k`: entry E |
| `s2 = 2 sqrt(p (1 - p))`, `nrm`, `kraus`'s weights, `max_diff`'s root | `f64::sqrt` | IEEE `sqrt` | IEEE `f64.sqrt` |
| kind 3's `theta = 0.5 acos(e)`, `cos theta`, `sin theta` | `acos`, `cos`, `sin` | Rust's, the instrument's expression | **`cs = sqrt(0.5 * (1.0 + e))`, `sn = sqrt(0.5 * (1.0 - e))`**: entry D |
| kind 4's `(c, s)` in `one_read::dilation` | `theta.cos()`, `theta.sin()` | `theta = 0.5 * e.acos()`, then `dilation`'s own `cos`, `sin` | entry D |

**Entry D.** For `e` in `[0, 1]`, `theta = acos(e)/2` lies in `[0, pi/4]`. The half-angle identities give `cos theta` and
`sin theta` exactly, both non-negative. In f64, `0.5 x` is exact here, `1 - e` is exact for `e >= 0.5`, and `sqrt` is
correctly rounded. The edges match the instrument bit for bit: `e = 1` gives `(1, +0)`, and `e = 0` gives
`(sqrt 0.5, sqrt 0.5)`. Over `10^6` off-grid widths (the review's `entry_d.mjs`), `cs` and `sn` differ from the trig path in
19 % and 24 % of cases, never by more than one ulp. **They are the shared path's Kraus weights bit for bit**: `one_read::kraus`
writes `((1.0 + e) / 2.0).sqrt()` and `((1.0 - e) / 2.0).sqrt()`, and `/2` and `x0.5` are both exact. That is why D is kept,
and not the base's `$sx_acos` with L1's `l1_sin`, `l1_cos`: fewer leaves, correctly rounded, and the Kraus weights. **The banked
dilated record used `acos`, `cos` and `sin`.** It is reproduced in platform mode (TSG2). The kernel's dilated walks are held to
the two-sector walk's own numbers through TSG3 and TSG4's absolute bars. D's effect on the net at the record's points is not
measured before ONE-READ-1's G3 (section 6).

**`$a_exp`'s domain** (`x <= -708` gives `0.0`; a trap above `709`). Every argument here is `-om`, `(-0.5) * om` or
`(-kappa) * w`, with `om`, `w` and `kappa` finite, non-negative and at most `1.6e301` (section 5's refusals). So `x <= 0`,
finite, never NaN, and `$a_exp(-0.0) = 1.0` exactly. Arguments below `-708` give `0.0` where Rust gives a subnormal; that is a
kernel/platform difference only (TSG3).

**The closed list of kernel-mode differences.** Everything else is the platform mode's, operation for operation:
- (E) `exp` is `exp_k`;
- (D) kinds 3 and 4 form `(cos theta, sin theta)` as above.

### 2.2 The travel, one frame `k`

`om = if washout { OM[k] } else { 0.0 }`; `E1 = exp(-om)`; `E2 = exp((-0.5) * om)`.
`A = (eq + ((A - eq) * E1)) + SV[k]`; `X = X * E2`; `B` is untouched. `src = src + SV[k]` and `inj = inj + SV[k]` (kind 0 in
`ts_sector` and `ts_net` only). `eq = 0.5`. In `ts_sixteen`, `ts_word` and kinds 3 and 4, `washout` is 1 and the same
expressions hold. Kinds 3 and 4 form `E2` twice, once per part of `n01`, then set `n10 = c(n01)`, as `dilated_read.rs` does.

### 2.3 The read: kind 0 (`readop`, `apply_sector`, the examples' `read`)

At `ts_params`: `s2 = 2.0 * sqrt(p * (1.0 - p))` and `c2 = (2.0 * p) - 1.0`.
For a width `w`:
- `e = exp((-kappa) * w)`;
- `c = ((0.5 * s2) * (A - B)) + (c2 * X)`; `f = (e - 1.0) * c`; `tr0 = A + B`;
- `A = A + (f * s2)`; `B = B + (f * (-s2))`; `X = X + (f * c2)`;
- in `ts_sector` and `ts_net`, then `rdt = rdt + ((A + B) - tr0)` and `inj = inj + (f * s2)`.

With `read = 0` the read is skipped. `tr0`, `rdt` and `inj` are bookkeeping and touch no state, so `apply_sector`'s state bits
equal these.

### 2.4 The read: kinds 1 and 2 (the operator form)

Both take `n = (s2, +0.0, -c2)` and refuse `t_odd != 0` (`u` has no `y` part to carry `Im X`).
- **Kind 1** is `shared_read_bloch`'s order.
  1. `b = one_read::bloch(n, e)`.
  2. `half = 0.5 * (A + B)`.
  3. `u' = read_bloch(b, [X, +0.0, 0.5 * (A - B)])`. Row `i` is `((b[i][0] * u0) + (b[i][1] * u1)) + (b[i][2] * u2)`.
  4. `A = half + u'[2]`; `B = half - u'[2]`; `X = u'[0]`.

  `u'[1]` is discarded. It is `+0` or `-0` when `n_y = 0`: `bloch`'s `y`-coupling entries are exactly zero there (5,000 of
  5,000 draws in the review).
- **Kind 2.**
  1. `beta = 1.0 - e`, with `e` as in 2.3.
  2. `d = one_read::bloch_minus_identity(n, beta)`.
  3. `du = read_bloch(d, [X, +0.0, 0.5 * (A - B)])`.
  4. `A = A + du[2]`; `B = B - du[2]`; `X = X + du[0]`.

  This is the difference form: the kept part is never rewritten. `beta = 1.0 - e` is ONE-READ-1's amendment's choice. If the
  amendment forms `beta` otherwise, this contract is amended to match, committed alone, before step 6.

**`one_read`'s arithmetic, as the kernel carries it**:
- `CMat::mul` loops `i`, then `k`, then `j`. It **skips** a left factor `x` with `x == [0.0, 0.0]`, which is true for `+0` and
  `-0`, and the kernel skips on the same test. Otherwise it adds `cmul(x, o[k][j])` into `r[i][j]` from `[+0, +0]`.
- `cmul` is `(a0 * b0 - a1 * b1, a0 * b1 + a1 * b0)`; `cscale(a, s)` is `(a0 * s, a1 * s)`. `scale(s)` is `cmul` by `s`, every
  entry. `add` is entrywise. `dag` and `conj` are as written. `trace` folds `cadd` from `[+0, +0]` in rising index.
- `kraus`: `c0 = 1.0 - sqrt((1.0 + e) / 2.0)`; `K0 = identity(2).add(a2.scale([-c0, 0.0]))`;
  `K1 = a.scale([sqrt((1.0 - e) / 2.0), 0.0])`. Its three checks, in order:
  - `e` in `[0, 1]`;
  - `a.max_diff(a.dag()) <= 1e-12`;
  - `a2.mul(a2).max_diff(a2) <= 1e-12`.
- `max_diff`: each entry's `sqrt((dx * dx) + (dy * dy))` (`powi(2)` is `x * x`), folded from `+0` with a comparison that
  equals `f64::max` on these non-negative finite operands.
- `apply(k, rho)`: `(K0 rho) K0^dag` added to `(K1 rho) K1^dag`.
- `bloch`: for each unit `j`, `out = apply(k, pauli_dot(e_j))`; then `b[i][j] = 0.5 * (pauli_dot(e_i).mul(out).trace())[0]`.
- `bloch_minus_identity`: it checks `a.mul(a).max_diff(identity) <= 1e-12` and `beta` in `[0, 1]`.
  `K1 = a.scale([sqrt(beta / 2.0), 0.0])`; `out = s_j.scale([-beta / 2.0, 0.0]).add((K1 s_j) K1^dag)`; then `d` as `bloch`'s `b`.

Where `one_read` would refuse, panic or assert, the kernel refuses the call (section 5).

### 2.5 The widths and the schedules

- **ER, RE** (`ts_sector`, `ts_net`). The read of frame `k` has width `H[k]`. ER is travel then read; RE is read then travel.
- **Sym** (kind 0 only). Travel, then a read of width `0.5 * (H[k] + nxt)`, where `nxt = H[k + 1]` if `k + 1 < m`, else `0.0`.
- **Sixteen** (`ts_sixteen(j, b)`, `frame_sixteen.rs` `trace`, lines 11 to 44).
  - `width(i)` is the sum of `H[i .. min(i + 3, m))` in rising index, folded from `-0.0` (Rust 1.95's `Sum for f64`), for
    `i < m`; it is `0.0` for `i >= m`.
  - Frames go in groups from `k = 0`. For each group: `q = min(3, m - k)`; `w = width(k + 3 b)`, formed once per group;
    `at = min(j, q)`.
  - For `i = 0 .. q - 1`: if `i == at`, read with `w`; then travel frame `k + i`. After the loop, if `at == q`, read with `w`.
    Then `k = k + q`.
  - There is one read per group.
- **Words** (`ts_word(mask)`, `frame_words.rs` `trace`).
  - Bit `j` of `mask` is character `j` of the record's word string, read from the left: `"0100"` is `mask = 0b0010`.
  - After each travel `k`, if `mask != 0`: `w = S / f64(count)`. `S` is the sum over set bits `j` in rising `j` of `H[k + j]`
    (or `0.0` where `k + j >= m`), folded from `-0.0`. `count` is the number of set bits, counted by a loop of `i32.and`,
    `i32.shr_u` and `i32.add` over the 16 bits; **`i32.popcnt` is not used**, because the translator has no row for it.
  - `mask = 0` is no read.
- The examples' fixed `P = 0.5` and `KAPPA = 0.0358` become `ts_params`'s `p` and `kappa`. The tier ties to the examples' bits
  at the record's point, in platform mode (TSG2). It ties to `sector_walk` at every point through `ts_word(0b1) ==
  ts_sector(ER)`, bit for bit: the word `"1"` is `(-0.0 + H[k]) / 1.0 = H[k]`.

### 2.6 The result of a walk

- **Excess.** Kinds 0 to 2: `excess = (A + B) - (2.0 * eq)`. Kinds 3 and 4: `(n00.re + n11.re) - (2.0 * eq)`.
- **`ts_net`.** `net = (excess_lep - excess_anti) / decays` and `total = (excess_lep + excess_anti) / decays`.
- **Sums over frames.** `src`, `rdt` and `inj` run in rising `k` from `+0.0`. They are formed only by `ts_sector` and `ts_net`
  at kind 0; every other call writes them `+0`.
- **Not carried.** `sector_walk`'s two smallest-eigenvalue fields use `f64::min`, whose result on a `+0`/`-0` tie is not
  fixed, and no reader of this tier uses them.

### 2.7 The dilated reads, kinds 3 and 4

The state is a complex `2 x 2` `N` (`Cx(re, im)`). It starts as `[[(eq, +0), Z], [Z, (eq, +0)]]`, with `Z = (+0, +0)`.

**The read's frame.** Per frame `k`, `e = exp((-kappa) * H[k])` and `(cs, sn)` by entry D (kernel) or the instrument's trig
(platform). For `t_odd` finite, `nrm = sqrt(1.0 + (t_odd * t_odd))`, `a = s2 / nrm`, `b = (-c2) / nrm` and `t = t_odd / nrm`.

**The order.**
- RE is the antilepton: read with `UA`, then travel. Each frame sets `worst = max(worst, maxdiff)`.
- ER is the lepton: travel, then read with `U`.
- Sym is refused.

**Kind 3** (`dilated_read.rs` lines 9 to 67). Complex `m` is `(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re)`, `a` is
componentwise `+`, and `c` is `(re, -im)`. **No product by an exact zero is skipped**, so every signed zero follows the record.
- `sys = [[(b, +0), (a, -t)], [(a, t), (-b, +0)]]`.
- For `i, j, k, l` in `0..2`, nested in that order: `g = sys[i][j]` if `k != l`, else `Z`; `id = (cs, +0)` if
  `i == j && k == l`, else `Z`; `U[2i + k][2j + l] = id.a((+0, -sn).m(g))`.
- `UA = conj(dag(U))`. `maxdiff` runs in rising `i`, then `j`, real part then imaginary, over `|x - y|`.
- `apply(U, N)`: `rho` is `4 x 4`, all `Z`, with `rho[2i][2j] = N[i][j]`. Then `T = mm(U, rho)` and `R = mm(T, dag(U))`, each
  entry of `mm` formed from `Z` by adding `a[i][k] m b[k][j]` for `k = 0..3`. Finally `N'[i][j] = R[2i][2j] a R[2i + 1][2j + 1]`.

**Kind 4** (`one_read::dilation`, `reduce`).
- The generator is `A = pauli_dot([a, t, b])`, and `A2 = A.mul(A)`.
- `U` starts as `identity(4)`. For `i, j, k, l` in that nesting: if `k == l`,
  `U[2i + k][2j + l] = cadd(U[..], cscale(A2[i][j], -(1.0 - cs)))`; else `U[..] = cadd(U[..], cmul([+0, -sn], A[i][j]))`.
- `UA = U.dag().conj()`, and the identity is `UA.max_diff(U)`.
- `reduce(U, N)`: `big` is `zeros(4)` with `big[2i][2j] = N[i][j]`. Then `o = (U.mul(big)).mul(U.dag())`, and
  `N'[i][j] = cadd(o[2i][2j], o[2i + 1][2j + 1])`. Every `mul` has the zero skip.

**The travel** (kinds 3 and 4): `n00 = ((eq + ((n00.re - eq) * E1)) + SV[k], n00.im)`; `n01 = (n01.re * E2, n01.im * E2)`;
`n10 = c(n01)`.

## 3. The base

TS is built on `origin/kernel/s1x-build` at `6f8d680108a54863d0c58027e3b7f408c17e20d6`, its tip on 2026-12-07, which has
memory `525`. On that base:
- pages 497 and 498 are unused;
- pages 499 to 524 are S1X's (lane M 499 to 507, lane R 508 to 524);
- L2 and WC are absent.

`kernel/ts-build` is rebased there before any build. Later S1X commits are merged into `kernel/ts-build` only at a TS step
boundary, and each merge is followed by TSG6. TS touches no file of S1X's.

**The base's scripts that assert the page count** change `525` to `910` (15 files, read at `6f8d6801`): `gate.mjs`,
`gate1r.mjs`, `gate2.mjs`, `gate3.mjs`, `gate3n.mjs`, `gate3p.mjs`, `gate4.mjs`, `gatel1.mjs`, `gatex.mjs`, `gater.mjs`,
`gate_s1x/xr4.sh`, `plants1r.mjs`, `plants4.mjs`, `plantsr.mjs`, `plantsx.mjs`. This is the same move each earlier tier made
for the one before. Any later S1X script that asserts the page count, merged in, changes the same way. S1X's XR4 and XG4 are
reread on the joined kernel and must be green, with every earlier pin byte-identical. The only lines that change are the
`kernel.wasm` lines of the `pins*.sha256` files.

## 4. Memory (offsets in bytes)

`(global $HEADTS i32 (i32.const 0x20D0000))`: page 525, directly above lane R's last page. The region is `0x1810000` bytes, 385
pages, and the memory line becomes **`(memory 910 910)`**. Joining TS with WC (pages 499 to 508 on `kernel/wc-build`, whose
page 508 is lane R's first) is a later amendment, of WC's, not TS's.

**Why 385 pages.** The largest table any reader uses is `edges_tau(384)`, FRAME-SIXTEEN-1's top rung (`3 x 128`). It has
`384 (60^2 - 0.01^2)/2 = 691,199.98`, so `m = 691,200` frames. Three tables at that size need 16,588,800 bytes, which is 254
pages. `MAXF = 2^20` frames is 1.52 times that: 384 pages, a round cap. One more page holds the slot. Floor 3's largest
table, `edges_geo(512)`, has about 4,450 frames.

**The slot** (`$SLOT = $HEADTS` on the kernel; `SLOT_BYTES = 0x1000`):

| offset from `$SLOT` | size | name |
|---|---|---|
| `0x0` | 256 | header: i32 `m` @0, `frames_ok` @4, `params_ok` @8, `kind` @12, `washout` @16, `read` @20, `refusals` @24; f64 `p` @32, `kappa` @40, `t_odd` @48, `decays` @56, `s2` @64, `c2` @72 |
| `0x100` | 128 | `OUT0` (the walk, or the lepton): f64 `n00.re` (= `A`) @0, `n00.im` @8, `n01.re` (= `X`) @16, `n01.im` @24, `n10.re` @32, `n10.im` @40, `n11.re` (= `B`) @48, `n11.im` @56, `excess` @64, `src` @72, `rdt` @80, `inj` @88, `worst` @96, `net` @104, `total` @112 |
| `0x180` | 128 | `OUT1` (the antilepton of `ts_net`), the same layout; its `net` and `total` are `+0` |
| `0x200` | `6 x 256` | kind 3: `U`, `UA`, `RHO4`, `T4`, `R4`, `DU` (`4 x 4` complex, row-major, re then im) |
| `0x800` | `6 x 256` | kind 4: `U`, `UA`, `BIG`, `T4`, `O4`, `DU` |
| `0xE00` | `8 x 64` | `2 x 2` complex scratch for `pauli_dot`, `A`, `A2`, `K0`, `K1`, products (kinds 1, 2 and 4) |

**The tables** (`$TAB`, on the kernel `$HEADTS + 0x10000` for `OM`, `+ 0x810000` for `SV`, `+ 0x1010000` for `H`; `2^20 x 8`
each).

Every export zeroes each `OUT` record it writes (all 16 slots to `+0`) before writing it. Kinds 0 to 2 write `A`, `X` and `B`
into the `n00.re`, `n01.re` and `n11.re` slots.

## 5. Exports

**Argument types.** `m`, `kind`, `washout`, `read`, `order`, `lo`, `ao`, `j`, `b` and `mask` are i32. `decays`, `p`, `kappa`
and `t_odd` are f64.

**A refused call** adds 1 to `refusals` and changes nothing else, with three exceptions:
- a refused `ts_frames` also sets `frames_ok = 0` and clears both `OUT` records (the host may have changed the tables it
  declared);
- a refused `ts_params` sets `params_ok = 0`;
- a refused walk export also leaves `OUT` as it found it.

A refused call returns `0` from an i32 export, or `-inf` (bits `0xFFF0000000000000`) from an f64 export, which no finite walk
yields. **No export returns a NaN.**

| export | instrument | what |
|---|---|---|
| `ts_init()` | | zeroes the header and both `OUT` records; the tables are not touched |
| `ts_frames(m, decays) -> i32` | `Ticks` | declares that the host has written `OM`, `SV`, `H` for `m` frames. Refused where `m` is not in `[1, MAXF]`; `decays` is not finite or not `> 0`; any of the first `m` entries of `OM` or `H` is negative, not finite or above `1e300`; or any of `SV` is not finite or has `|SV[k]| > 1e300`. On success it sets `frames_ok = 1` and clears both `OUT` records |
| `ts_params(p, kappa, t_odd, kind, washout, read) -> i32` | | refused where `p` is not in `[0, 1]`; `kappa` is negative, not finite or above `1e300`; `t_odd` is not finite; `kind` is not in `[0, 4]`; `washout` or `read` is not 0 or 1; kind 3 or 4 has `washout` or `read` 0; or kind 0, 1 or 2 has `t_odd != 0`. Forms `s2` and `c2`; sets `params_ok = 1`; clears both `OUT` records |
| `ts_sector(order) -> f64` | `sector_walk`; kind 3 `x_dilated::sector`; kinds 1, 2, 4 the referee | one sector from equilibrium. `order` is 0 Sym, 1 RE, 2 ER (`Order`'s order). For kinds 3 and 4, RE is the antilepton and ER the lepton. Sym is refused for kinds other than 0. Writes `OUT0` and returns `excess` |
| `ts_net(lo, ao) -> f64` | `two_sector_ticks` | runs the sector `lo` into `OUT0`, then `ao` into `OUT1`, writes `net` and `total` into `OUT0`, and returns `net`. Refused as `ts_sector` for either order |
| `ts_sixteen(j, b) -> f64` | `frame_sixteen.rs` `trace` | refused where `j` is not in `[0, 3]` or `b` not in `[0, 1]`, for kind 3 or 4, or with `washout` or `read` 0. Writes `OUT0` and returns `excess` |
| `ts_word(mask) -> f64` | `frame_words.rs` `trace` | refused where `mask` is not in `[0, 0xFFFF]`, for kind 3 or 4, or with `washout` or `read` 0. Writes `OUT0` and returns `excess` |
| `ts_refusals() -> i32` | | |

**Inside a walk.** Where a check of `one_read`'s would refuse, panic or assert (`kraus`'s three checks,
`bloch_minus_identity`'s two), the walk stops. It returns `-inf`, adds 1 to `refusals` and clears the `OUT` records it was
writing.

**Not ready.** `ts_sector`, `ts_net`, `ts_sixteen` and `ts_word` are refused unless `frames_ok` and `params_ok` are both 1.
`ts_frames` and `ts_params` may be called in either order, any number of times, and each clears `OUT`.

The tier posts nothing to the ledger and writes no marks. It is an instrument tier, as L1, L2 and WC are.

## 6. The referee and the staked points

`engine/crates/holon-kernel-ref/src/two_sector.rs` (`pub mod two_sector;`) has `pub enum Mode { Platform, Kernel }` and
`pub struct Ts`. `Ts` holds the header's fields, the tables as `Vec<f64>` and every export of section 5. It runs sections 2.2
to 2.7 in the sources' order, with no `mul_add`. Kinds 1, 2 and 4 call the frozen `one_read` functions directly in platform
mode. In kernel mode they call the same functions' text, transcribed into the referee with entries E and D, and nothing else
differs.
- `examples/tsframes.rs` writes each table as a binary file: `m` as a little-endian u64, `decays`, then `OM`, `SV`, `H` as
  little-endian f64. It uses the frozen `Ticks::new` and writes the file's sha256 and FNV-1a 64 digest.
- `examples/pints.rs` writes `pinsts.json` in kernel mode. `examples/gatets_ref.rs` runs TSG2 and TSG3.

**No staked point.** No gate here computes a row of ONE-READ-1 at a point of its grid: no `p` in `{0.05, 0.15, 0.3, 0.5, 0.7,
0.85}` paired with a staked `kappa`, `K` or table. Platform mode reproduces the banked records at their own points (TSG2), and
that is not a read: the banked records were read when they were banked, and platform mode is the instrument's arithmetic.
Kernel numbers at those points are ONE-READ-1's, and are not computed here.

## 7. Host, scripts and pins (`gatets.mjs` and `pints.rs` run the same)

The host is Node (`tsrun.mjs`, `gatets.mjs`, `plantsts.mjs`). It loads a table file into `OM`, `SV` and `H` byte for byte,
calls the exports and reads `OUT`. The generator is L1's, seed `0x5453_2026`, restarted per script.

**Off the grid.** The scripts use none of these:
- a `p` in `{0.05, 0.15, 0.3, 0.5, 0.7, 0.85}`;
- a `kappa` in `{0.00895, 0.0358, 0.1432, 0.5, 1, 3}`;
- a `K` in `{10, 30, 100}`, or `2.8642`.

The A4 shape needs `p = 0.5`. It is run only on drawn-`K` tables, never on FRAME-DERIVE-1's.

- **tables:** four `K` drawn in `[3, 50]`; `edges_geo(n)` for `n` in `{4, 16}`; `edges_tau(n)` for `n` in `{2, 8}`; one
  capacity table, `edges_tau(384)` at a drawn `K` (691,200 frames); and the flat and reversed forms of one `edges_tau(8)` table.
  Digests are pinned.
- **sector:** per table, 8 drawn `(p, kappa)` (`p` in `(0, 1)`, `kappa` in `(0, 4)`), plus `p = 0`, `p = 1` and `kappa = 0`.
  - Kind 0: orders Sym, RE and ER, with `washout` and `read` in all four combinations.
  - Kinds 1 and 2: RE and ER.
  - Kinds 3 and 4: RE and ER at `t_odd` in `{0, 0.3, drawn}`.
  - Returns and both `OUT` records are pinned in full.
- **net:** `(ER, RE)`, `(RE, ER)`, `(ER, ER)`, `(RE, RE)` and `(Sym, Sym)` at the same points, every kind that admits them.
- **sixteen:** all eight `(j, b)` at 4 drawn `(p, kappa)` on the `edges_tau` tables, the capacity table included, at kinds 0
  to 2.
- **words:** masks `0`, `0b1`, `0b10`, `0b11`, `0b1111`, `0b1001`, `0b0110`, `0x8001`, `0xFFFF` and 8 drawn, at 4 drawn
  `(p, kappa)`, at kinds 0 to 2.
- **refuse:**
  - `ts_frames(0, 1.0)`, `ts_frames(MAXF + 1, 1.0)`, `decays = 0`;
  - an `OM` entry `-1.0`, an `H` entry NaN, an `SV` entry `+inf`, an `SV` entry `2e300`;
  - `ts_params` at `p = -0.1`, `1.1` and NaN; `kappa = -1` and `+inf`; `t_odd = NaN`; `t_odd = 0.3` on kind 0; `kind = 5`;
    `washout = 2`; kind 3 with `read = 0`;
  - `ts_sector(3)`, and Sym on kinds 1 to 4;
  - `ts_sixteen(4, 0)`, `(0, 2)`; `ts_word(0x10000)`;
  - each walk export before `ts_frames`, and before `ts_params`;
  - **a valid `ts_frames`, then an `H` entry set NaN, then a refused `ts_frames`, then `ts_sector(2)`: refused.**

  Returns, `refusals` and both `OUT` records are pinned.

## 8. The device lane

CUDA in `engine/crates/holon-gpu`, double precision, built with SPEC_S1X section 5's one compiler under amendment 3's rule 1.
**The leaves are translated from `e0_two_sector.wat`'s text** by `translate.mjs`. The loop over walks and the launch are written
by hand.

**Rows.** Every TS leaf that touches the header, `OUT` or the scratch takes `$SLOT` as an i32 parameter (on the device,
`slot_base + walk_index x 0x1000`) and addresses it as `$SLOT + e`: lane R's slot row. Every load from a table takes its base as
a leaf parameter `$TAB` and addresses it as `$TAB + 8 e`. On the device, `$TAB` is the base of the walk's table set (a
`table_index` in the walk's launch record). The guard compares `e` with that table's `m`, read from the launch's per-table
length array, never from the slot. An out-of-range `e` sets the thread's flag, and the walk is refused as section 5 refuses
it. The tables are read-only: TS stores into the slot only. No leaf uses `i32.popcnt`, `f64.min` or `f64.max`.

**When the device steps start.** On the base, `translate.mjs` refuses every load and store. The slot row and the table row are
lane R's step 4, in progress at `53116cda` under SPEC_S1X amendment 3. **TS's device steps (step 8) start only after lane R's
step 4 is certified on the base, with XR0 and XR0e green**, at a commit named in TS's results when it is reached, with the
translator re-bound there by digest. If that row does not cover a host-uploaded table guarded by a per-launch length array, TS's
table row is added by an amendment to this contract, committed alone, before step 8. TS's referee and WebAssembly steps do not
wait.

**The launch.** One thread per walk: a table index, `p`, `kappa`, `t_odd`, kind, export and its arguments, written into the
walk's slot header by the host. The tables are uploaded once and shared by every thread, and the outputs are the slot's `OUT`
records. A walk shares nothing with another and is reduced nowhere.

## 9. Gates

- **TSG1 bits.** Every pin of section 7 from the kernel equals the referee's in kernel mode. EXACT.
- **TSG2 the referee against the instrument.**
  - **(0)** The frozen crates build.
    - The examples reprint `FRAME_SIXTEEN1_RUN.txt`, `FRAME_WORDS1_RUN.txt`, `dilated_read.txt` and `FRAME_DERIVE1_RUN.txt`
      byte for byte.
    - `two_sector_walk 0` reprints TABLE 0's block (section 1's first and last lines) byte for byte.
    - Every digest and span digest of section 1 matches.
    - The record names the toolchain and the glibc version (`ldd --version`), because `exp`, `acos`, `cos`, `sin` and `ln`
      come from the host's libm, which no digest covers.
  - **(a)** In platform mode, bit for bit (EXACT):
    - `ts_sector` against `sector_walk` (`state`, `excess_trace`, `src_trace`, `read_trace`, `inj_p`), and `ts_net` against
      `two_sector_ticks`, on every script point and every table;
    - kind 0's read against `one_read::apply_sector` on every read of those walks;
    - `ts_sixteen` against `x_sixteen::trace` at FRAME-SIXTEEN-1's point, for all eight `(j, b)` on its three rungs;
    - `ts_word` against `x_words::trace` on every word of `FRAME_WORDS1_RUN.txt`, on its three rungs;
    - kind 3 against `x_dilated::sector` (excess and `worst`) on dilated_read's 18 cases and its plant (`t_odd = 0.3`);
    - kind 1 against a walk through `x_bloch::shared_read_bloch`, and kinds 2 and 4 against walks through
      `bloch_minus_identity` and `read_bloch`, and through `dilation` and `reduce`, called directly, at every script point;
    - `ts_word(0b1) == ts_sector(ER)` at every script point.
  - **(b)** The referee in platform mode, printing with the examples' own format strings, gives these lines byte for byte
    (EXACT):
    - FRAME-SIXTEEN-1's unit line and its eight read-moment lines;
    - FRAME-WORDS-1's tables A and B;
    - dilated_read.txt's 18 rows and its last line;
    - TABLE 0's first `(b)` line (`net per decay at n = 16, 32, ..., 512`) at the three banked points;
    - FRAME-DERIVE-1's net, A4 and A5 lines.
- **TSG3 kernel mode against platform mode** (entries E and D). These bars are expected, with room, not proved.
  - **Kinds 0 to 2.** Each sector's `excess` is within `1e-15 m` absolute, where `m` is the table's frame count. One `exp` ulp
    moves a frame's state by at most `2^-52` times an entry no larger than `1` on these tables, and the travel contracts.
  - **Kinds 3 and 4.** Each sector's `excess` is within `1e-12 m` absolute, so the net per decay is within `2e-12 m / decays`
    absolute.
    - *Derivation.* Entry D moves `cs^2` and `sn^2` by at most `2 x 2^-53` relative. So one read moves `N` by at most
      `8 x 2^-53 max(1, tr N)` (about `8.9e-16`). The travel does not expand it (`E1`, `E2 <= 1`), so `m` frames move the
      excess by at most `8.9e-16 m max(1, tr N)`.
    - The review measured at most `8.3e-18` per frame off the grid. The bar leaves room of `10^3` for `tr N` up to `10^3`.
    - **A relative bar on the net is not used.** The net is a difference of two sectors, and `(|l| + |a|) / |l - a|` reaches
      `8.7e2` off the grid. A `1.6e-8` relative bar failed at 23 of 40 off-grid points with no fault (worst `2.7e-6`). The
      relative difference is printed and decides nothing.
  - The median, 99.9th percentile and largest of each difference's ratio to its bar are printed.
- **TSG4 the kernel against the instrument, end to end, off the grid.** This compares the kernel's numbers with the frozen
  instrument called directly, never through the referee, at the script's off-grid points and tables, within TSG3's bars:
  - kind 0's `ts_sector` and `ts_net` against `sector_walk` and `two_sector_ticks`;
  - `ts_word(0b1)` against `sector_walk(ER)`;
  - kind 3 against `x_dilated::sector`;
  - kinds 1, 2 and 4 against walks through the frozen `one_read` functions.

  No banked record is recomputed on the kernel at its own point, because those points are ONE-READ-1's (section 6).
- **TSG5 identities on the kernel, kinds 0, 3 and 4.** Each row is EXACT and structural in f64.
  - **Rows that cannot fail without nondeterminism**, kept as the identity rows ONE-READ-1 names, not as tests:
    - the same order in both sectors gives `net` exactly `+0` or `-0` (ER-ER, RE-RE, Sym-Sym);
    - `net(lo, ao) + net(ao, lo) == 0`.
  - **Kind 0's structural rows:**
    - at `kappa = 0` and with `read = 0`, the net is 0;
    - at `p = 0` and `p = 1`, `A` and `B` of both sectors are equal bit for bit and the net is 0 (the read adds `f * s2 = +-0`
      to the populations);
    - `ts_sixteen(0, 0) == ts_sixteen(3, 1)` bit for bit (the first read acts on equilibrium with `c = +0`; the last acts at
      width `0`, `e = 1`).
  - **Kinds 3 and 4** with `t_odd = 0`: `worst = 0` on every frame. The generator is real symmetric, and signed zeros vanish
    under `abs` and `max_diff`.
- **TSG6 regime.**
  - No import and no `memory.grow`; `(memory 910 910)` before and after.
  - Every earlier tier's gate script is in its recorded state on the joined kernel, the scripts of section 3 moved to 910.
  - S1X's XR4 and XG4 are green.
  - Every earlier pin is byte-identical when regenerated.
- **TSG0 the lane's rows on TS's shapes**, in XR0's form:
  - `2^22` loads and stores over the whole `0x1000` slot, first and last entries included;
  - `2^22` loads over the tables, first and last entries included, stores refused;
  - the guards' out-of-range and misaligned indices, each of which must set the flag;
  - three launch shapes (blocks of 64, 256 and 1024; grids of 1, 127 and the largest), twice, with walks split over 1, 2 and 5
    launches.

  EXACT.
- **TSG0e `$a_exp` on the device**, before any device walk.
  - It runs through the translator, with `EXP4` a read-only table.
  - The arguments: `2^22` over `[-64, 0]` and again over `[-708, 0]`; S4's `sweep4` pins; the edges `-708`, `-707.5`, `-0`
    and `+0`; one ulp around `nearest`'s half-way boundaries.
  - Device bits equal the kernel's at three launch shapes, twice. EXACT.

  If lane R's XR0e is green on the same translator and table at the named commit, TSG0e is that record, reread.
- **TSG7 the lane.** Every pin of section 7 from the device equals the kernel's, bit for bit, at three launch shapes, split
  over 1, 2 and 5 launches, twice. It includes the PTX gate under SPEC_S1X amendment 3's rule 1. EXACT.
- **TSG8 speed, reported.** The kernel and the instrument per frame-step on the capacity table, kind 0, one thread, in one
  scheduler job; and the lane's walks per second at the R1 grid's walk count. By the ruling of 2026-12-07 ("Forget
  performance targets"), it is reported and decides nothing.

## 10. Plants

plants: each plant is a one-line change to a copy, read on the scripts of section 7 (its carrier). A plant fails if its named
gate stays green.

| # | plant | must turn red | nonzero in |
|---|---|---|---|
| TP1 | kernel: ER's read placed before its travel | TSG1 | every ER walk with `read = 1`, `kappa > 0` and `0 < p < 1` |
| TP2 | kernel: `X` decayed by `E1` in place of `E2` | TSG1, TSG4 | every walk with `washout = 1`, `read = 1` and `p != 0.5` (at `p = 0.5`, `c2 = 0` and `X` stays `+-0`) |
| TP3 | kernel: sixteen's width from group `k + b` in place of `k + 3b` | TSG1 | the `b = 1` calls |
| TP4 | kernel: words' mean divided by `count + 1` | TSG1 | every word with a set bit |
| TP5 | kernel: words' widths summed in falling `j` | TSG1 | words with three or more set bits (`0b1111`, `0xFFFF`, drawn) |
| TP6 | kernel: kind 3's `UA` formed as `dag(U)` without `conj` | TSG1, TSG5 | every kind 3 RE frame with `sn != 0` |
| TP7 | kernel: Sym's last width `H[m-1]` in place of `0.5 * (H[m-1] + 0.0)` | TSG1 | Sym walks with `read = 1` |
| TP8 | referee kernel mode: Rust `exp` in place of `exp_k` | TSG1 | every walk with `washout = 1` or a read |
| TP9 | referee platform mode: the travel's source taken from `SV[k + 1]` | TSG2 (a) | every walk |
| TP10 | referee platform mode: kind 3's trig by entry D | TSG2 (a) | kind 3 at every frame with `kappa H[k] > 0` |
| TP11 | one character of a frozen file changed | TSG2 (0), the digest | the changed file |
| TP12 | kernel: the travel's source multiplied by `1 + 2^-20` | TSG1, TSG4 | every walk |
| TP13 | an import; apart, a `memory.grow` in a dead function | TSG6 | the module |
| TP14 | the lane built with floating-point `fma` allowed (`-fmad=true`) | TSG7, the PTX gate | every walk |
| TP15 | the lane: a store into the next walk's slot | TSG0 | adjacent slots |
| TP16 | the lane: the table guard dropped | TSG0 (refuse lines) | the out-of-range indices |
| TP17 | one `EXP4` entry moved one ulp in the device's table | TSG0e | arguments whose `j` is that entry |
| TP18 | the lane's words summed in falling `j` | TSG7 | words with three or more set bits |
| TP19 | a refused f64 export returning `+0.0` in place of `-inf` | TSG1 (refuse script) | the refuse script's f64 calls |
| TP20 | referee kernel mode: entry D's `sn` from `sqrt(0.5 * (1.0 + e))` | TSG3 | kinds 3 and 4 at every frame with `e < 1` |
| TP21 | the referee's TSG2 (b) printer: one format width changed | TSG2 (b) | the changed line |
| TP22 | kernel: kind 1's `u_z` formed as `A - B` without the `0.5` | TSG1 | every kind 1 read with `A != B` and `p != 0, 1` |
| TP23 | kernel: kind 2 applying `du` as `A = half + du[2]` (the absolute form) | TSG1 | every kind 2 read with `u_z != 0` |
| TP24 | kernel: a refused `ts_frames` leaving `frames_ok` set | TSG1 (refuse script's last line) | the refuse script's NaN-table sequence |

## 11. What is not tested here

Lean holds, and no gate here re-tests, all in exact arithmetic:
- `read_order`: the antilepton's frame is the adjoint;
- `read_mixture`: the dilation's reduced map is the read;
- `read_fixes_iff`;
- `antiparticle_frame`: `theta U^-1 = U` gives read-then-travel;
- StraightLine step 5's `one_frame_apart` and `no_change_no_matter`.

TSG5 checks only that the tier's f64 walk keeps the identities that are structural in f64; it proves nothing. ONE-READ-1's
gates G0 to G9, its reads R1 and R2 and its section 8 are that campaign's, run on this tier once it is certified; none is a
gate here.

## 12. Which kind can meet which stake row

Sizes are from the review's `round_trip.mjs` (60 off-grid points) and the referee's `baryo_exact.txt` at `8f96b5c4` (the
staked points). This section decides nothing; the stake's amendment names the kind per row.

| stake row | kind 0 (`apply_sector`) | kind 1 (Bloch round trip) | kind 2 (difference form) |
|---|---|---|---|
| G2 offset 1, `(0,0)` against `(3,1)` | structural: EXACT by construction | not structural (the last read's map can move `A` or `B` by one ulp); 0 of 60 seen, 0 at the staked rungs | structural where `bloch_minus_identity(n, 0)` is exactly zero (`beta = 0` gives `K1 = 0`, skipped, and `out = s_j.scale(-0)`) |
| G7 `p` edges, net 0 | structural: EXACT by construction | **not met**: nonzero at 94 of 108 staked cases, largest `8.0e-15` per decay; 54 of 60 off the grid, ER minus RE up to `6.2e-15` | not structural: `d = (B_zz - 1) u_z` rounds away only while `|u_z|` is small; 0 of 60 seen |
| G3 A4, net `0.0` | one read's trace change, not structure (below) | the same mechanism | the same mechanism |

**The round trip's rounding, per read.**
- The map alone, with an exact identity read, moves `A` or `B` by at most one ulp: 112,652 of 200,000 random states, at most
  `2^-53` near `0.5`.
- At the `p` edges, `bloch`'s `B_zz` is off 1 by up to `2 x 2^-53` (10,616 of 40,000 widths).
- A bar for kind 1 on G7 that the review derives is `|net| <= 2^-50 m / decays`. Whether to use it is the stake's.

**A4's mechanism, on any kind.**
- With a flat table every read is the same bit map, and the antilepton's first read acts on equilibrium and does nothing.
- So the RE walk is the ER walk without its final read. The net per decay is
  `(fl(fl(A + f) + fl(B - f)) - fl(A + B)) / decays` at the last frame.
- That is zero exactly when the last read's `|f|` is below half an ulp of the sum's terms. At the end of a walk `|A - B|` was
  `1.2e-9` to `2.4e-5` off the grid, so the row held at all 60 points, and the record's `0.0` is this mechanism.
- It is a rounding outcome, not structure, on every kind.

## 13. What ONE-READ-1 needs from the tier

| stake item | on TS |
|---|---|
| G2, R1, section 8's unit `X` | `ts_sixteen` at the kind the amendment names, `p` and `kappa` per grid point, on FRAME-SIXTEEN-1's tables; `ts_word` for `A_phys(10|01)` |
| G3, G6 (c), section 8's excess | `ts_net(ER, RE)` on `edges_geo(n)`, `n` in `FRAME_LADDER`; the dilated column on kind 3 or 4 as the amendment names; `worst` from RE; A4 and A5 on the flat and reversed tables |
| G7's `p` edges | `ts_net` at `p = 0` and `1` |
| P1 (`t = 0.3` on `sigma_y`) | `ts_params`'s `t_odd` (kinds 3 and 4) |
| P7 (`kappa -> 2 kappa`) | the host passes `2.0 * kappa`. `(-(2 kappa)) * w` equals `2 ((-kappa) * w)` exactly, so the bits are a plant copy's |
| P8 (at `p = 1` the read damps the population) | the host runs the `p = 1` row with `ts_params(0.5, ...)`: `s2 = 2.0 * sqrt(0.25) = 1.0` and `c2 = 0.0` are P8's bits (`apply_sector(y, 1.0, 0.0, e)`). The travel does not depend on `p` |
| P10 (`kappa (1 + 0.2 j/3)`) | the host passes `kappa' = kappa * (1.0 + ((0.2 * f64(j)) / 3.0))` per `ts_sixteen` call, the same bits to both sides. `(-kappa') * w` equals the referee's `((-kap) * (1.0 + ((0.2 * j) / 3.0))) * w`, since negation commutes exactly with multiplication. The reference trace `(3, 0)` takes `j = 3`'s multiplier, as the referee's `trace16` does |

## 14. Outcomes and the build

**Outcomes: exactly one, read after the last build step, in this order (bits and plants only).**
- **(d) not certified.** Any of TSG1 to TSG6 is red, or a plant of TP1 to TP13 or TP19 to TP24 is missed. ONE-READ-1's floor
  2 and 3 reads stay NOT-READ.
- **(c) certified, the lane not.** Not (d), and TSG0, TSG0e or TSG7 is red, or TP14 to TP18 is missed. ONE-READ-1 reads on
  the kernel.
- **(a) certified with the lane.** Every gate is green and every plant caught. ONE-READ-1 may read on either, with the
  kernel's numbers as the reference.

TSG8 is reported in every outcome.

**The build, in certified steps.** Every build, gate and run goes through the scheduler, one at a time, never detached:
`~/.local/bin/grace-sched run --owner holon --kind "TS <what>" --peak <GB> --priority low --timeout <s> --wait 86400 -- <cmd>`,
with `CARGO_TARGET_DIR=/home/emoore/CIRISHolon/.claude/tgt-ts`. Exit 75 means resubmit.
- **GPU jobs** run inside `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`. They start only when `nvidia-smi` lists no
  other compute process and the card is at or below 75 C, and they stop at 83 C. They are launched through the base's
  `engine/kernel/gate_s1x/gpu_run.sh` form.
- **M-IDLE-CALIBRATED-TIMEOUT:** the timeout is a job limit set per job.

1. The three frozen crates and `DIGESTS`; TSG2 (0); TP11.
2. The referee `two_sector.rs` in two modes, `tsframes`, `gatets_ref`; TSG2 (a), (b); TP9, TP10, TP21.
3. `e0_two_sector.wat`: `ts_init`, `ts_frames`, `ts_params`, `ts_sector` and `ts_net` at kind 0, plus the memory line and the
   section 3 scripts. Pins; TSG1 (tables, sector, net, refuse), TSG3 and TSG4 (kind 0), TSG5 (kind 0), TSG6; TP1, TP2, TP7, TP8,
   TP12, TP13, TP19, TP24.
4. `ts_sixteen`, `ts_word`; TSG1, TSG3; TP3 to TP5.
5. Kinds 3 and 4; TSG1, TSG3, TSG4, TSG5 (kinds 3 and 4); TP6, TP20.
6. Kinds 1 and 2; TSG1, TSG3, TSG4; TP22, TP23.
7. TSG8, the kernel's half, reported.
8. The device, after lane R's step 4 is certified on the base (section 8): TSG0 with TP15 and TP16; TSG0e with TP17; the lane;
   TSG7 with TP14 and TP18; TSG8, the lane's half.

Then the letter.

## 15. The review and the rulings, applied

- **Rulings on the six gaps** (2026-12-07):
  1. `one_read.rs` is bound by digest at `8f96b5c4`.
  2. The shared path of floors 2 and 3 is `apply_sector`, under the stake's amendment: one routine with kind 0, and the EXACT
     rows hold by construction. The Bloch round trip stays as kind 1, `bloch_minus_identity` as kind 2, and
     `one_read::dilation` as kind 4, distinct from the record's kind 3.
  3. Both reads are carried, and the per-row table is section 12.
  4. Entry D is kept, with the dilated column held to the walk's own numbers by absolute bars, and the record's `acos` stated.
  5. TS is based on s1x-build's tip, with the device steps after lane R's step 4.
  6. Page 525, with the arithmetic printed.
- **Must-fix:**
  - M1: section 0, 2.3, 2.4.
  - M2: section 2.4.
  - M3: kind 4, section 2.7.
  - M4: three vendored frozen crates.
  - M5: section 3.
  - M6: section 8, the slot and table parameters, and the popcount loop.
  - M7: TSG3's absolute bar, derived.
  - M8: section 6, and TSG4 off the grid.
  - M9: TP2.
  - M10: section 5 and the refuse script.
- **Should-fix (S1 to S9):**
  - S1: section 2.1.
  - S2: section 4.
  - S3: TP20, TP21.
  - S4: TSG5's labelled rows.
  - S5: TABLE 0's first `(b)` line only.
  - S6: glibc in TSG2 (0).
  - S7: P8 in section 13.
  - S8: the cross-references.
  - S9: the base commit.
- **Builder gaps 1 to 12:**
  - the ranges `[0, 3]` and `[0, 1]`;
  - `src`, `rdt` and `inj` written `+0` outside kind 0's `ts_sector` and `ts_net`;
  - `OUT1`'s `net` and `total` `+0`;
  - the table file's u64 `m`;
  - `table_index`;
  - `SV` capped at `1e300`;
  - tables read-only in TSG0;
  - TABLE 0's edges;
  - the 2x2 Kraus kind dropped: no reader names it, and `bloch` carries `kraus` and `apply`;
  - the kind 4 scratch;
  - P10's order;
  - the `bound/` list.

## 16. What is not committed or not yet true

- ONE-READ-1's amendment (the shared path `apply_sector`; the kind per row; `beta = 1.0 - e`) is being written. It is committed
  alone before any tier read. This contract does not depend on its row choices.
- Lane R's step 4 (the translator's slot and table rows) is in progress at `53116cda`. TS's step 8 waits for it.
