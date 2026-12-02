# The kernel, S0: the contract every fragment is written against

`engine/SCAFFOLD.md` says why. This file says exactly what. Every name, offset and operation
order here is binding: the gates compare bits.

## 1. Files

| file | holds |
|---|---|
| `src/00_memory.wat` | the memory, the constants as globals |
| `src/10_walk.wat` | the fine law: `init`, `$step_fine`, the fine totals |
| `src/20_acuity.wat` | `$coarsen`, `$refine`, `$allocate`, `$ledger_post`, `frame`, the view and budget setters, the totals a consumer reads |
| `src/30_coarse.wat` | `$atan`, `$cdf`, `$bin_mass` |
| `src/40_marks.wat` | `$write_instance`, `$marks_fine`, `$marks_coarse`, `$marks`, `digest`, `pick` |
| `src/50_exact.wat` | the exact-integer arm |
| `build.sh` | wraps the fragments, in name order, in `(module ... )` and runs `wasm-tools parse` |
| `gpu/exact.wgsl`, `gpu/exact.html` | the exact arm on the second device class |
| `gate.mjs` | the gates and the plants |
| `../crates/holon-kernel-ref/` | the Rust referee and the pin writer |

A fragment is a sequence of module fields (`(func ...)`, `(global ...)`, `(memory ...)`) with
no enclosing `(module`. Fragments refer to each other's functions by `$name`. Exports are
written inline, `(func $frame (export "frame") ...)`. No fragment declares an import, a start
function, a table, or a second memory. Every function is written in the folded or flat text
format that `wasm-tools parse` accepts; comments are `;;`.

## 2. The regime

`f64`, `f32`, `i32`, `i64` core instructions only. No `v128` in S0. No relaxed SIMD ever.
`f64.mul` then `f64.add` are two instructions and stay two. Sums run in the stated order.
No routine may return or store a NaN.

## 3. Memory: 4 pages, fixed, exported as `memory`

All values little-endian. Offsets in bytes.

**Header**

| offset | type | name | meaning |
|---|---|---|---|
| 0 | i32 | regime | 1 |
| 8 | i64 | t | frames taken |
| 16 | f64 | a | the coin, `cos θ` |
| 24 | f64 | b | `sqrt(1 − a·a)` |
| 32 | f64 | cpp | cells per device pixel |
| 40 | i32 | view_w | view width in pixels |
| 44 | i32 | state | 0 fine, 1 coarse |
| 48 | i64 | bank_t | the frame the bank was taken at |
| 56 | i32 | mark_count | |
| 60 | i32 | ledger_count | |
| 64 | i32 | budget_marks | |
| 68 | i32 | budget_work | |
| 72 | i32 | exact_t | frames taken by the exact arm |

**Regions**

| offset | size | name | layout |
|---|---|---|---|
| 0x1000 | 601 × 32 | CELLS | per cell: `r_re, r_im, l_re, l_im`, f64 each |
| 0x6000 | 601 × 32 | SCRATCH | same |
| 0xB000 | 601 × 32 | BANK | same |
| 0x10000 | 256 × 32 | LEDGER | per row: `t` i64, `tier` i32, `dir` i32, `quantity` f64, `price` f64 |
| 0x12000 | 1024 × 52 | MARKS | `Instance` records, §7 |
| 0x20000 | 121 × 16 | XCELLS | per cell: `r_re, r_im, l_re, l_im`, i32 each |
| 0x21000 | 121 × 16 | XSCRATCH | same |

Constants (globals in `00_memory.wat`, immutable): `$WIDTH` = 601, `$HALF` = 300,
`$XWIDTH` = 121, `$XHALF` = 60, the region bases as `$CELLS`, `$SCRATCH`, `$BANK`, `$LEDGER`,
`$MARKS`, `$XCELLS`, `$XSCRATCH`, and
`$H` = `f64.const 0x1.6a09e667f3bcdp-1` (`1/√2`, the bits `0x3FE6A09E667F3BCD`),
`$INV_PI` = the f64 with bits `0x3FD45F306DC9C883`.

Cell `i` (0 to 600) is the cell at centred coordinate `j = i − 300`.

## 4. The fine law (`10_walk.wat`); the referee is `holon_closure::walk::Walk`

`init(a: f64)` (export `init`):
1. `a ← max(0, min(1, a))`; `b ← sqrt(1 − a·a)`; store both.
2. Zero CELLS, SCRATCH, BANK. Cell 300 gets `r = (H, 0)`, `l = (0, H)`.
3. `t ← 0`, `state ← 0`, `bank_t ← 0`, `mark_count ← 0`, `ledger_count ← 0`, `cpp ← 1.0`,
   `view_w ← 601`, `budget_marks ← 1024`, `budget_work ← 601`, `regime ← 1`.

`$step_fine` (no export): one frame, **read then travel**, exactly as the referee:
1. Read. For each cell `i` from 0 to 600, with the OLD `r`, `l`:
   `r_re' = a·r_re + b·l_re`; `r_im' = a·r_im + b·l_im`;
   `l_re' = b·r_re − a·l_re`; `l_im' = b·r_im − a·l_im`.
   Each is two multiplies then one add or subtract, left operand first as written.
2. Travel. Zero SCRATCH. For each `i`: if `i + 1 < 601`, SCRATCH[i+1].r ← CELLS[i].r; if
   `i > 0`, SCRATCH[i−1].l ← CELLS[i].l.
3. Copy SCRATCH to CELLS. `t ← t + 1`.

Fine totals, each a single left-to-right sum over `i = 0..600` starting from `0.0`:
- `$norm_fine → f64`: the term for cell `i` is `((r_re·r_re + r_im·r_im) + l_re·l_re) + l_im·l_im`.
- `$m2_fine → f64`: with `j = f64(i) − 300.0`, the term is `(j·j) · (that same four-square sum)`.
- `$reach_fine → i32`: the largest `|i − 300|` over cells with any of the four values `!= 0.0`;
  0 if none.

## 5. The coarse law (`30_coarse.wat`); the referee is `holon-kernel-ref`'s `coarse.rs`

The limit law of the walk (Konno) for this coin and this start: in `x = j / t` the density is
`b / (π (1 − x²) sqrt(a² − x²))` on `|x| < a`, and its cumulative is closed:

`$cdf(x: f64) → f64`: if `x ≤ −a` return `0.0`; if `x ≥ a` return `1.0`; else
`0.5 + INV_PI · atan( (b·x) / sqrt(a·a − x·x) )`.

`$atan(x: f64) → f64`: the fdlibm algorithm (`s_atan.c`: argument reduction at 7/16, 11/16,
19/16, 39/16; the eleven-coefficient polynomial; `atanhi`/`atanlo`), written once in WAT and
once in Rust by the same author, operation for operation. The input is always finite here.

`$bin_mass(j0: i32, j1: i32) → f64`, the mass in centred cells `j0..=j1` at frame `t`:
- `t = 0`: `1.0` if `j0 ≤ 0 ≤ j1`, else `0.0`.
- `b = 0.0` (a photon): `0.5` if `j0 ≤ −t ≤ j1` else `0.0`, plus `0.5` if `j0 ≤ t ≤ j1` else
  `0.0` (add the first to the second, so a bin holding both gives `1.0`).
- otherwise `cdf((f64(j1) + 0.5) / f64(t)) − cdf((f64(j0) − 0.5) / f64(t))`.

Coarse totals: norm `1.0`; second moment `(1.0 − b) · (f64(t) · f64(t))`; reach `t`.

## 6. Acuity (`20_acuity.wat`)

`set_view(cpp: f64, w: i32)` and `set_budget(marks: i32, work: i32)` (exports) store their
arguments. S0 views use `cpp` in {1, 2, 4, 8}.

`$allocate → i32`: 1 (fine) if `cpp ≤ 1.0` and `budget_work ≥ 601`, else 0.

`$ledger_post(dir: i32, quantity: f64)`: writes row `ledger_count` as
`(t, tier = 0, dir, quantity, price = cpp)` and increments `ledger_count`. `dir` is 1 for
coarsen, 2 for refine. At 256 rows it stops writing.

`$coarsen`: `q ← $norm_fine`; copy CELLS to BANK; zero CELLS (a coarse holon carries no cells); `bank_t ← t`; `state ← 1`;
`$ledger_post(1, q)`.

`$refine`: `target ← t`; copy BANK to CELLS; `t ← bank_t`; call `$step_fine` until
`t = target`; `state ← 0`; `$ledger_post(2, $norm_fine)`.

`frame(n: i32) → i32` (export `frame`):
1. If `state = 0` and `$allocate = 0`, `$coarsen`. If `state = 1` and `$allocate = 1`, `$refine`.
2. `n ← min(n, 300 − t)` (never negative). Fine: `$step_fine` `n` times. Coarse: `t ← t + n`.
3. `$marks`; return `mark_count`.

Exports for a consumer: `t() → i64`; `norm() → f64`, `second_moment() → f64`, `reach() → i32`,
each the fine total when `state = 0` and the coarse total when `state = 1`.

## 7. Marks (`40_marks.wat`); the referee packs with `holon_draw::Instance::pack_as`

One record is 52 bytes: `pos` 3×f32, `size` 3×f32, `aux` 3×f32, `angle` f32, `rgba` 4×u8,
`tag` u32, then the bytes `kind`, `detail`, `flags`, `variant`. `flags` is `pin | coarse << 1`.
f64 to f32 is `f32.demote_f64`. Alpha is `i32.trunc_f64_u( min(d, 1.0) · 255.0 )`.

`$marks` sets `mark_count ← 0`, then writes, in this order:

**Fine (`state = 0`).** For each cell `i` from 0 to 600 with `dr = r_re·r_re + r_im·r_im`,
`dl = l_re·l_re + l_im·l_im`, `d = dr + dl`, and `d != 0.0`:
kind 1 (Quad); `pos = (f32(i − 300), 0, 0)`; `size = (1, 1, 0)`; `aux = (f32(dr), f32(dl), 0)`;
`angle = 0`; `rgba = (255, 255, 255, alpha(d))`; `tag = 0`; `detail = 0`; `flags = 0`;
`variant = 0`.

**Coarse (`state = 1`).** `n = i32.trunc_f64_s(cpp)`. For each bin `p` from 0 while
`p·n ≤ 600`: `i0 = p·n`, `i1 = min(i0 + n − 1, 600)`, `j0 = i0 − 300`, `j1 = i1 − 300`,
`m = $bin_mass(j0, j1)`, and `m != 0.0`:
kind 1; `pos = (f32( f64(j0 + j1) · 0.5 ), 0, 0)`; `size = (f32(j1 − j0 + 1), 1, 0)`;
`aux = (f32(m), 0, 0)`; `rgba = (255, 255, 255, alpha(m))`; `tag = 0`; `flags = 2`; the rest 0.

Untagged marks stop being written once `mark_count = budget_marks − 1`.

**The holon, always, last.** kind 4 (Disc); `pos = (0, 0, 0)`; `size = (f32(reach), 0, 0)`;
`aux = (f32(second_moment), 0, 0)`; `rgba = (255, 255, 255, 255)`; `tag = 1`;
`flags = 1 | state << 1`; the rest 0. `reach` and `second_moment` are §6's exports.

`digest() → i64` (export): FNV-1a, 64-bit. `h = 0xcbf29ce484222325`; for each byte,
`h ← (h xor byte) · 0x100000001b3`. Over MARKS `[0, mark_count·52)`, then LEDGER
`[0, ledger_count·32)`.

`pick(x: f64) → i32` (export): 1 if `|x| ≤ f64(reach)`, else 0.

## 8. The exact arm (`50_exact.wat`, `gpu/exact.wgsl`); the referee is `exact.rs`

The Hadamard coin, amplitudes as integers `m` with the true amplitude `m / √2^(t+1)`.
`exact_init()` (export): zero XCELLS and XSCRATCH; cell 60 gets `r = (1, 0)`, `l = (0, 1)`;
`exact_t ← 0`.
`exact_step()` (export): if `exact_t ≥ 60` do nothing. Read, per cell, componentwise on `re`
and `im`: `r' = r + l`, `l' = r − l` (from the OLD `r`, `l`). Travel as §4. `exact_t += 1`.
`exact_norm() → i64` (export): the sum over cells of the four squares, each product widened
to i64 before it is added. It equals `2^(exact_t + 1)` exactly.
`exact_t() → i32` (export).

`gpu/exact.wgsl`: the same step as a compute shader over two `array<vec4<i32>, 121>` storage
buffers (`x = r_re, y = r_im, z = l_re, w = l_im`), one dispatch per frame, ping-ponged.
`gpu/exact.html`: runs 60 frames, reads the buffer back, and sets
`window.exactResult = { ok, t, cells: [...484 integers] }`; it takes the kernel's XCELLS from
`../kernel.wasm` in the same page and compares all 484.

## 9. The referee crate (`engine/crates/holon-kernel-ref`)

Depends on `holon-closure` and `holon-draw` only. `src/lib.rs` re-states §4 to §8 in Rust
using `holon_closure::walk::Walk` for the fine law (its `norm`, `second_moment`, `reach`,
and a cell reader added to `Walk` if one is needed: `pub fn amplitudes(&self, i: usize) ->
[f64; 4]`). `src/coarse.rs` and `src/exact.rs` come from the authors of the matching WAT.
`examples/pin.rs` writes `engine/kernel/pins.json`: every f64 as its 16-hex-digit bit
pattern, every record as hex bytes, for the scripts of §10.

## 10. The scripts the gates run (`gate.mjs` and `pin.rs` run the same ones)

- **straight(a)**: `init(a)`; 300 × `frame(1)`. Pinned per frame: `t`, norm, second moment,
  reach, the digest; and the 2404 cell values at frames 1, 2, 3, 150, 300.
- **zoom(a)**: `init(a)`; 100 × `frame(1)`; `set_view(2, 300)`; `frame(50)`;
  `set_view(8, 75)`; `frame(50)`; `set_view(1, 601)`; 100 × `frame(1)`. Pinned: the marks
  bytes and digest after each `frame`, the ledger at the end (two rows), the cells at the end.
- **exact**: `exact_init()`; 60 × `exact_step()`. Pinned: all 484 integers and the norm at
  each frame.

Both for `a = 1.0` (a photon) and `a = 0.9`.
