# The kernel, S1: cells in three axes. The contract every fragment is written against

`engine/SCAFFOLD.md` §11 is the stake. `SPEC.md` (S0) stays in force; S1 adds a second tier
beside it and changes one S0 line: the memory is `(memory 480 480)`. Names, offsets and
operation order here are binding: the gates compare bits.

## 1. The walk

A two-component complex spinor `ψ = (u, d)` on a periodic cubic lattice of HALF-cells, 64 per
axis (a cell is two half-cells). Stored per site as four f64: `u_re, u_im, d_re, d_im`. Site
`(x, y, z)` has index `x + 64 (y + 64 z)`; neighbours wrap mod 64. The centre is `(32, 32, 32)`.

A sub-step `S_a(n)` moves the `+` part of the spinor along axis `a` by `+n` half-cells and the
`−` part by `−n`: `ψ'(x) = P+_a ψ(x − n e_a) + P−_a ψ(x + n e_a)`, `P± = (1 ± σ_a)/2`.
Written out, with `m = x − n e_a` (minus site) and `p = x + n e_a` (plus site), each line is
applied to the `re` parts and to the `im` parts unless it says otherwise:

- **Axis 1** (`σ_1`): `t1 = u(m) + d(m)`; `t2 = u(p) − d(p)`; `u' = 0.5 · (t1 + t2)`;
  `d' = 0.5 · (t1 − t2)`.
- **Axis 2** (`σ_2`): `p_re = u_re(m) + d_im(m)`; `p_im = u_im(m) − d_re(m)`;
  `q_re = u_re(p) − d_im(p)`; `q_im = u_im(p) + d_re(p)`;
  `u'_re = 0.5 · (p_re + q_re)`; `u'_im = 0.5 · (p_im + q_im)`;
  `d'_re = 0.5 · (q_im − p_im)`; `d'_im = 0.5 · (p_re − q_re)`.
- **Axis 3** (`σ_3`): `u' = u(m)`; `d' = d(p)`.

Each sub-step reads CELLS3 and writes SCRATCH3 for every site in index order, then copies
SCRATCH3 to CELLS3.

**One frame** is `S_1(1)`, `S_2(1)`, `S_3(2)`, `S_2(1)`, `S_1(1)`, in that order, then
`t3 ← t3 + 1`. In momentum space this is `U(k) = A B C B A` with `A = exp(−i k_1 σ_1/2)`,
`B = exp(−i k_2 σ_2/2)`, `C = exp(−i k_3 σ_3)` (`k` per cell), and
`cos ω = cos k_1 cos k_2 cos k_3` (`holon-unify`'s `lorentz.rs`). Nothing moves more than two
half-cells, one cell, along any axis in a frame.

**Start:** every site zero; the centre has `u = (1, 0)`.

Every amplitude is an integer over `2^(4t)`, so f64 arithmetic is exact (no rounding) while
`4t ≤ 53`, to frame 13. The tier never steps past frame 13 (reach 26 half-cells of 32). The
squares are not exact (denominators `2^(8t)`): the totals below are rounded sums, bit-fixed
by their order.

**Totals**, each one left-to-right sum over the site index from `0.0`, with
`ρ = ((u_re² + u_im²) + d_re²) + d_im²`: `norm3 = Σ ρ`; `m2_a = Σ (c_a − 32)² · ρ` for each
axis (`c_a` the site's coordinate, the factor formed as `f64(c_a − 32)` squared, then times
`ρ`); `reach3` = the largest `|c_a − 32|` over the three axes and all sites with any of the
four values `!= 0.0`.

## 2. The coarse law

The second moment of the packet per frame squared tends to `V = ∫ (∂ω/∂k_a)² d³k / (2π)³`,
the same for every axis and every starting spinor (both bands carry `v²` alike). The referee
computes `V` in cells² per frame² by cubature and writes it into the generated fragment
`src/61_table3.wat` as `(global $V3_BITS i64 (i64.const 0x…))`, with the digest of that file
in `pins3.sha256`. In half-cells: coarse `m2_a = (4.0 · V) · (f64(t3) · f64(t3))` for each
axis, coarse `norm3 = 1.0`, coarse `reach3 = 2 · t3`.

## 3. Memory added (header fields little-endian, offsets in bytes)

| offset | type | name |
|---|---|---|
| 128 | i64 | t3 |
| 136 | i32 | state3 (0 fine, 1 coarse) |
| 144 | i64 | bank_t3 |
| 152 | f64 | cpp3 (half-cells per device pixel) |
| 160 | i32 | mark_count3 |
| 164 | i32 | budget_marks3 |
| 168 | i32 | budget_work3 |
| 172 | i32 | x3_t |

| base | size | name |
|---|---|---|
| 0x0100000 | 64³ × 32 | CELLS3 |
| 0x0900000 | 64³ × 32 | SCRATCH3 |
| 0x1100000 | 64³ × 32 | BANK3 |
| 0x1900000 | 65536 × 52 | MARKS3 |
| 0x1D00000 | 32³ × 16 | XC3 (per site `u_re, u_im, d_re, d_im`, i32) |
| 0x1D80000 | 32³ × 16 | XS3 |

Globals (in `00_memory.wat`): `$L3` = 64, `$N3` = 262144, `$C3` = 32, `$CELLS3`, `$SCRATCH3`,
`$BANK3`, `$MARKS3`, `$XL3` = 32, `$XN3` = 32768, `$XC3`, `$XS3`. The S0 ledger is shared;
tier-1 rows carry `tier = 1`, `t = t3`, `price = cpp3`.

## 4. Fragments and functions

**`src/60_walk3.wat`**: `w3_init` (export; zero the three regions, set the start, `t3 ← 0`,
`state3 ← 0`, `bank_t3 ← 0`, `cpp3 ← 1.0`, `mark_count3 ← 0`, `ledger_count ← 0` (S0's
header field at 60: the ledger is shared and each tier's init clears it), `budget_marks3 ← 65536`,
`budget_work3 ← 262144`), `$w3_sub1`, `$w3_sub2`, `$w3_sub3` (one sub-step each, as §1),
`$w3_step` (one frame), `$w3_norm_fine → f64`, `$w3_m2_fine(axis i32) → f64`,
`$w3_reach_fine → i32`, `$w3_copy(dst i32, src i32)` and `$w3_zero(base i32)` (whole-region
helpers, hand loops), `w3_cells_digest → i64` (export; FNV-1a 64 as SPEC §7 over the
8 388 608 bytes of CELLS3).

**`src/70_acuity3.wat`**: `w3_set_view(cpp f64)`, `w3_set_budget(marks i32, work i32)`
(exports); `$w3_allocate → i32` (1 iff `cpp3 ≤ 1.0` and `budget_work3 ≥ 262144`);
`$w3_coarsen` (`q ← $w3_norm_fine`; copy CELLS3 to BANK3; zero CELLS3; `bank_t3 ← t3`;
`state3 ← 1`; post `(dir 1, q)` with tier 1); `$w3_refine` (`target ← t3`; copy BANK3 to
CELLS3; `t3 ← bank_t3`; `$w3_step` until `t3 = target`; `state3 ← 0`; post
`(dir 2, $w3_norm_fine)`); `$w3_post(dir i32, q f64)` (a ledger row as SPEC §6 with
`tier = 1`, `t = t3`, `price = cpp3`); `w3_frame(n i32) → i32` (export: transition as S0's
`frame`; `n ← min(n, 13 − t3)`, never negative; fine steps `n` times, coarse adds `n`; then
`$w3_marks`; returns `mark_count3`); exports `w3_t → i64`, `w3_norm → f64`,
`w3_m2(axis i32) → f64`, `w3_reach → i32` (fine or coarse by `state3`);
`$w3_marks`; `w3_marks_digest → i64` (export; FNV-1a over MARKS3 `[0, mark_count3 · 52)`).

**Marks** (52-byte records as SPEC §7, written at MARKS3). `$w3_marks` sets
`mark_count3 ← 0`, then:
- Fine: for each site in index order with `ρ != 0.0`, while `mark_count3 < budget_marks3 − 1`:
  kind 5 (Box); `pos = (f32(x − 32), f32(y − 32), f32(z − 32))`; `size = (1, 1, 1)`;
  `aux = (f32(ρ), 0, 0)`; `rgba = (255, 255, 255, α)` with
  `α = i32.trunc_f64_u(f64.min(f64.sqrt(ρ), 1.0) · 255.0)` (the amplitude's size, not its
  square, so the thin shell of a three-axis packet stays visible; a mark is written for every
  `ρ != 0.0` whatever its `α`); `tag = 0`; `flags = 0`.
- Coarse: no untagged marks.
- The holon, always, last: kind 7 (Sphere); `pos = (0, 0, 0)`;
  `size = (f32(sqrt(m2_1)), f32(sqrt(m2_2)), f32(sqrt(m2_3)))` from `w3_m2`;
  `aux = (f32(f64(reach)), 0, 0)`; `rgba = (255, 255, 255, 255)`; `tag = 1`;
  `flags = 1 | state3 << 1`.

**`src/80_exact3.wat`**, **`gpu/exact3.wgsl`**, **`gpu/exact3.html`**, and the Rust mirror
`holon-kernel-ref/src/exact3.rs`: the same walk in i32 on a 32³ lattice (centre 16), with the
`0.5` factors dropped, so the stored integer is the amplitude times `2^(4t)`. `x3_init`,
`x3_step` (does nothing once `x3_t ≥ 7`), `x3_norm → i64` (the sum of the four squares, each
widened first; equals `2^(8t)`), `x3_t → i32`, `x3_digest → i64` (FNV-1a over XC3's 524 288
bytes), all exported. The shader does one sub-step per dispatch, five per frame, seven
frames; the page compares all 131 072 integers with the kernel's and sets
`window.exactResult` as S0's page does.

## 5. The referee

`engine/crates/holon-closure/src/walk3.rs` (new; `pub mod walk3;` appended to its `lib.rs`):
`pub struct Walk3` with `new()`, `step()`, `frames()`, `cell(i) -> [f64; 4]`,
`cells_bytes() -> Vec<u8>`, `norm()`, `m2(axis)`, `reach()`, exactly §1;
`pub fn frame_matrix(k: [f64; 3]) -> [[(f64, f64); 2]; 2]` (`A B C B A` from 2×2 complex
products); `pub fn v_limit(tol: f64) -> [f64; 3]` (the three diagonal integrals of §2 by
its own tensor Gauss-Legendre cubature, the integrand `(∂ω/∂k_a)²` with
`∂ω/∂k_1 = sin k_1 cos k_2 cos k_3 / sin ω` and its like, the removable points handled by
never sampling them).

`holon-kernel-ref`: `pub mod exact3;`, a `Kernel3` mirror of §2 to §4 (marks through
`Instance::pack_as`; the ledger rows it would post), and `examples/pin3.rs`, which writes
`engine/kernel/src/61_table3.wat` and `engine/kernel/pins3.json`.

## 6. The scripts (`gate3.mjs` and `pin3.rs` run the same)

- **straight3**: `w3_init`; 13 × `w3_frame(1)`. Pinned per frame: `t3`, norm, the three
  second moments, reach, `w3_cells_digest`, `w3_marks_digest`, `mark_count3`.
- **zoom3**: `w3_init`; 5 × `w3_frame(1)`; `w3_set_view(4)`; `w3_frame(4)`; `w3_set_view(1)`;
  4 × `w3_frame(1)`. Pinned after each call: `w3_marks_digest`, `mark_count3`; at the end
  `w3_cells_digest` and the ledger bytes.
- **coarse13**: `straight3` to frame 13; `w3_set_view(4)`; `w3_frame(0)` (the transition
  alone). Pinned: `w3_m2(0..2)`, `w3_norm`, `w3_reach`, `w3_marks_digest`.
- **exact3**: `x3_init`; 7 × `x3_step`. Pinned per frame: the norm (decimal string) and
  `x3_digest`.
- **tie**: after `straight3` to frame 7 and `exact3` to frame 7, for every exact site
  `(x, y, z)`: the float cell at `(x + 16, y + 16, z + 16)` times `2^28` equals the integer,
  for all four components. Computed in the gate, no pin.
