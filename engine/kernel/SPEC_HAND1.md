# The kernel, HAND-1 (stage A): the static polarisation integrand at one point. The contract every fragment is written against

Written and committed alone before any HAND-1 kernel fragment or bit referee code exists. Earlier SPECs stay in
force (S0 to S4, S1R, L1 and its amendment 1, L2 and its amendments). HAND-1 adds one fragment beside them on one
page of its own above every existing lane and changes one line of `src/00_memory.wat`:

```wat
(memory (export "memory") 500 500)
```

Names, offsets, plant bits and operation order here are binding: the gate compares bits.

Stage A evaluates the pointwise integrand `holon_unify::lorentz3::pol_integrand_l(list, field, q, k, plant)` at a
single `(list_id, field, q, k, plants)` on the CPU. No integral over the zone is taken and no GPU is used.

## 1. Regime and numbers

`f64`, `f32`, `i32`, `i64` core instructions only. No imports, no `memory.grow`, no SIMD, no relaxed SIMD, no bulk
memory, no threads, no reference types. `f64.mul` then `f64.add` stay two instructions (no fused multiply-add).

All arithmetic is IEEE 754 `f64`. A complex number is a pair `(re, im)` of `f64`.

- Constants: `C::ZERO = (+0.0, +0.0)`, `C::ONE = (1.0, +0.0)`, `C::I = (+0.0, 1.0)`.
- Negation `-z = (-z.re, -z.im)` (so `-C::ONE = (-1.0, -0.0)` and `-C::I = (-0.0, -1.0)`).
- Addition `(a, b) + (c, d) = (a + c, b + d)`; subtraction `(a, b) - (c, d) = (a - c, b - d)`.
- Multiplication `(a, b) * (c, d) = ((a * c) - (b * d), (a * d) + (b * c))`, each product formed first, then the
  one subtraction or addition (`$l1_cmul`).
- Reciprocal `inv(r, i)`: `n = (r * r) + (i * i)`; `(r / n, (-i) / n)` (`$b2_inv`).
- `exp_i(t)`: `(sn, cs) = l1_sincos(t)`; returns `(cs, sn)` (`$b2_expi`).
- A 2x2 complex matrix `M` is `[[m00, m01], [m10, m11]]`, stored in memory as 8 `f64` (64 bytes):
  `m00.re (+0), m00.im (+8), m01.re (+16), m01.im (+24), m10.re (+32), m10.im (+40), m11.re (+48), m11.im (+56)`.
- Constant matrices (matching `holon_unify::lorentz::M2`):
  - `ZERO`: all eight `f64` are `+0.0`.
  - `ID`: `m00 = (1.0, +0.0)`, `m01 = (+0.0, +0.0)`, `m10 = (+0.0, +0.0)`, `m11 = (1.0, +0.0)`.
  - `sigma_0`: `[[(+0.0, +0.0), (1.0, +0.0)], [(1.0, +0.0), (+0.0, +0.0)]]`.
  - `sigma_1`: `[[(+0.0, +0.0), (-0.0, -1.0)], [(+0.0, 1.0), (+0.0, +0.0)]]`.
  - `sigma_2`: `[[(1.0, +0.0), (+0.0, +0.0)], [(+0.0, +0.0), (-1.0, -0.0)]]`.
- Matrix operations (reusing L1's routines by `call`):
  - `A.mul(B)` (`$l1_mmul`): `(A B)_ij = (A_i0 * B_0j) + (A_i1 * B_1j)`, each complex product formed first, then
    the complex sum.
  - `A.add(B)` (`$l1_madd`), `A.sub(B)` (`$l1_msub`): entry by entry.
  - `A.sc(c)` (`$l1_mcs`): each entry `A_ij * c` by complex multiplication (`c * A_ij` is bit-identical to
    `A_ij * c` since IEEE `f64` multiplication and addition commute).
  - `A.tr()`: `(A_00.re + A_11.re, A_00.im + A_11.im)`.
- Sums written `a + b + c` associate left to right: `(a + b) + c`. Products written `a * b * c` associate left to
  right: `(a * b) * c`.

**Transcendentals.** Both the kernel fragment and the Rust bit referee (`holon_kernel_ref::hand1`) use the kernel's
own transcendentals, never platform `sin`, `cos` or `atan2`:

- `sin x`, `cos x`: L1's `$l1_sincos(x)` (`loop1::sincos(x)` in Rust), unchanged. Arguments satisfy `|x| < 64.0`.
- `atan2(y, x)` (for `y = |v| >= +0.0`): L2's `$b2_atan2(y, x)` (`beat2::atan2_k(y, x)` in Rust), unchanged.

## 2. Memory map (page 499, bytes `0x1F30000` to `0x1F3FFFF`)

Existing lanes occupy pages `0..498` (`0x0000000..0x1F2FFFF`, ending with L2 on pages 497 and 498). HAND-1 takes
one page of its own: page 499 (`$HEADH1 = 0x1F30000`, size `0x10000` bytes). The memory declaration in
`src/00_memory.wat` becomes `(memory (export "memory") 500 500)`.

All values little-endian. Offsets in bytes from `$HEADH1 = 0x1F30000`:

**Input block (`H1_IN`, `0x1F30000 .. 0x1F3003F`, 64 bytes)**

| offset | type | name | meaning |
|---|---|---|---|
| `0x00` | `i32` | `list_id` | `0` `beat_list`, `1` `beat_rev_list`, `2` `triple_list`, `3` `control_list`, `4` `frame_list` |
| `0x04` | `i32` | `field` | `0` scalar `Phi`, `1` link `A_0`, `2` link `A_1`, `3` link `A_2` |
| `0x08` | `i32` | `plants` | plant bitmask (bits 0 to 3 below; bits 4 to 31 must be 0) |
| `0x0C` | `i32` | reserved | padding (ignored on read; written `0` by `h1_init` and `h1_eval_args`) |
| `0x10` | `f64` | `q[0]` | external momentum component 0 |
| `0x18` | `f64` | `q[1]` | external momentum component 1 |
| `0x20` | `f64` | `q[2]` | external momentum component 2 |
| `0x28` | `f64` | `k[0]` | loop momentum component 0 |
| `0x30` | `f64` | `k[1]` | loop momentum component 1 |
| `0x38` | `f64` | `k[2]` | loop momentum component 2 |

**Plant bits (`plants` at `0x1F30008`)**

| bit | mask | name | effect (identical to `holon_unify::lorentz3::PolPlant`) |
|---|---|---|---|
| 0 | `0x01` | `P-H2` | `no_link_d2`: for `field in {1, 2, 3}`, `pol_d2` returns `M2::ZERO` (scalar `field = 0` unaffected) |
| 1 | `0x02` | `P-H3` | `drop = Some(7)`: in `vertex_spatial_l_opt`, sub-step index `s = 7` is skipped |
| 2 | `0x04` | `P-H4` | `shift_axis`: for `field in {1, 2, 3}`, `pol_v1` uses axis `(a + 1) mod 3` (`pol_d2` still uses `a`) |
| 3 | `0x08` | `P-H8` | `no_cross_frame`: cross-frame pairs are omitted from both `phi_static_d2_l` and `contact_pair` |

**Output block (`H1_OUT`, `0x1F30100 .. 0x1F3010F`, 16 bytes)**

| offset | type | name | meaning |
|---|---|---|---|
| `0x100` | `f64` | `re` | real part of `pol_integrand_l` |
| `0x108` | `f64` | `im` | imaginary part of `pol_integrand_l` |

**Status (`H1_STATUS`, `0x1F30180 .. 0x1F30187`, 8 bytes)**

| offset | type | name | meaning |
|---|---|---|---|
| `0x180` | `i32` | `refusals` | count of refused `h1_eval` calls since `h1_init` |
| `0x184` | `i32` | `last_rc` | `1` if the last `h1_eval` succeeded, `0` if refused |

**Internal tables and scratch (`0x1F30200 .. 0x1F3FFFF`)**

- `0x1F30200 .. 0x1F302FF`: active list `LIST`, up to 16 entries of 16 bytes (`axis` `i32` at `+0`, `frame` `i32` at
  `+4`, `alpha` `f64` at `+8`).
- `0x1F30300 .. 0x1F3030F`: clock slots `SLOTS`, up to 4 `i32` (`[0, 5, 10]` for `n = 15`, `[0]` for `n = 5`).
- `0x1F30400 .. 0x1F3FFFF`: `WORK` scratch (constant matrices, step arrays, prefix/suffix chains, band projectors,
  eigenvalues, vectors, temporaries; layout the fragment's own).

HAND-1 reads and writes only page 499 (`0x1F30000 .. 0x1F3FFFF`). It never touches any earlier lane's memory.

## 3. The five lists

Each palindromic frame `pal5([o0, o1, o2], fr)` appends five sub-steps `(axis, alpha, frame)`:
`(o0, 0.5, fr), (o1, 0.5, fr), (o2, 1.0, fr), (o1, 0.5, fr), (o0, 0.5, fr)`.

| `list_id` | name | `n` | frames (in matrix order, entry 0 leftmost) | `slots` (`nslots`) |
|---|---|---|---|---|
| `0` | `beat_list` | 15 | `pal5([2,0,1], 0)`, `pal5([1,2,0], 1)`, `pal5([0,1,2], 2)` | `[0, 5, 10]` (3) |
| `1` | `beat_rev_list` | 15 | `pal5([0,1,2], 2)`, `pal5([1,2,0], 1)`, `pal5([2,0,1], 0)` | `[0, 5, 10]` (3) |
| `2` | `triple_list` | 15 | `pal5([0,1,2], 0)`, `pal5([0,1,2], 1)`, `pal5([0,1,2], 2)` | `[0, 5, 10]` (3) |
| `3` | `control_list` | 15 | `pal5([1,2,0], 0)`, `pal5([0,1,2], 1)`, `pal5([0,1,2], 2)` | `[0, 5, 10]` (3) |
| `4` | `frame_list` | 5 | `pal5([0,1,2], 0)` | `[0]` (1) |

## 4. Binding operation order

Every function below matches `holon_unify::lorentz3` operation for operation, operand for operand, with `$l1_sincos`
and `$b2_atan2` in place of platform `sin`, `cos`, `atan2`.

### 4.1 `step(t, c, order)`

Given list entry `t` with `ax = axis[t]`, `a = alpha[t]`, momentum component `c` (`f64`), and `order` in `{0, 1, 2}`:

1. `(sn, cs) = l1_sincos(a * c)`.
2. `x = ID.sc((cs, +0.0)).add(sigma[ax].sc((+0.0, -sn)))`.
3. `order == 0`: return `x`.
4. `order == 1`: return `(sigma[ax].mul(x)).sc((+0.0, -a))`.
5. `order == 2`: return `x.sc(((-a) * a, +0.0))`.

### 4.2 `walk_matrix(k)`

1. `r = ID`.
2. For `t = 0, 1, ..., n - 1`: `r = r.mul(step(t, k[axis[t]], 0))`.
3. Return `r`.

### 4.3 `vs_of(M)` and `band_l(k)`

1. `M = walk_matrix(k)`.
2. `v0 = (-0.5) * (M_01.im + M_10.im)`; `v1 = 0.5 * (M_10.re - M_01.re)`; `v2 = 0.5 * (M_11.im - M_00.im)`;
   `s = 0.5 * (M_00.re + M_11.re)` (`$b2_vs`).
3. `vn = sqrt(((v0 * v0) + (v1 * v1)) + (v2 * v2))`.
4. If `vn > 1e-14`: `n = (v0 / vn, v1 / vn, v2 / vn)`; else `n = (+0.0, +0.0, 1.0)`.
5. `ns = ZERO`; for `a = 0, 1, 2` in order: `ns = ns.add(sigma[a].sc((n[a], +0.0)))`.
6. `om = b2_atan2(vn, s)`.
7. `pu = (ID.add(ns)).sc((0.5, +0.0))`; `pl = (ID.sub(ns)).sc((0.5, +0.0))`.
8. `lu = exp_i(-om)`; `ll = exp_i(om)`.

### 4.4 `phi_static_vertex_l(q, k)`

1. `kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]]`.
2. `tot = ZERO`.
3. For `idx = 0 .. nslots - 1`, `i = slots[idx]`:
   - `r = ID`.
   - For `t = 0 .. n - 1`: `c = (t < i) ? kq[axis[t]] : k[axis[t]]`; `r = r.mul(step(t, c, 0))`.
   - `tot = tot.add(r)`.
4. Return `tot.sc((+0.0, -1.0))`.

### 4.5 `vertex_spatial_l_opt(a, q, k, drop_7)`

1. `kq = [k[0] + q[0], k[1] + q[1], k[2] + q[2]]`.
2. Prefixes: `pre[0] = ID`; for `t = 0 .. n - 1`: `pre[t + 1] = pre[t].mul(step(t, kq[axis[t]], 0))`.
3. Suffixes: `suf[n] = ID`; for `t = n - 1` down to `0`: `suf[t] = step(t, k[axis[t]], 0).mul(suf[t + 1])`.
4. `tot = ZERO`.
5. For `s = 0 .. n - 1`:
   - If `axis[s] == a` and (`!drop_7` or `s != 7`):
     - `mid = k[a] + (0.5 * q[a])`.
     - `term = (pre[s].mul(step(s, mid, 1))).mul(suf[s + 1])`.
     - `tot = tot.add(term)`.
6. Return `tot.sc((-1.0, +0.0))`.

### 4.6 `phi_static_d2_l(q, k, cross)`

1. `tot = walk_matrix(k).sc((-f64(nslots), +0.0))` (`-3.0` for `nslots = 3`, `-1.0` for `nslots = 1`).
2. If `!cross`: return `tot`.
3. For `ni = 0 .. nslots - 1`, `i = slots[ni]`:
   - For `nip = ni + 1 .. nslots - 1`, `ip = slots[nip]`:
     - For `sg` in `[+1.0, -1.0]` in that order:
       - `kq = [k[0] + (sg * q[0]), k[1] + (sg * q[1]), k[2] + (sg * q[2])]`.
       - `r = ID`.
       - For `t = 0 .. n - 1`: `c = (t >= i && t < ip) ? kq[axis[t]] : k[axis[t]]`; `r = r.mul(step(t, c, 0))`.
       - `tot = tot.sub(r)`.
4. Return `tot`.

### 4.7 `contact_pair(a, q, k, cross)`

Let `ax_slots` be the ascending list of indices `s` in `0 .. n - 1` with `axis[s] == a`.

1. `tot = ZERO`.
2. For each `s` in `ax_slots` in ascending order:
   - `r = ID`.
   - For `t = 0 .. n - 1`: `r = r.mul(step(t, k[axis[t]], (t == s) ? 2 : 0))`.
   - `tot = tot.add(r)`.
3. For `i = 0 .. len(ax_slots) - 1`, `s = ax_slots[i]`:
   - For `j = i + 1 .. len(ax_slots) - 1`, `sp = ax_slots[j]`:
     - If `!cross` and `frame[s] != frame[sp]`: continue.
     - For `sg` in `[+1.0, -1.0]` in that order:
       - `kq = [k[0] + (sg * q[0]), k[1] + (sg * q[1]), k[2] + (sg * q[2])]`.
       - `cm = k[a] + ((0.5 * sg) * q[a])`.
       - `r = ID`.
       - For `t = 0 .. n - 1`:
         - If `t < s` or `t > sp`: `r = r.mul(step(t, k[axis[t]], 0))`.
         - Else if `t == s` or `t == sp`: `r = r.mul(step(t, cm, 1))`.
         - Else: `r = r.mul(step(t, kq[axis[t]], 0))`.
       - `tot = tot.add(r)`.
4. Return `tot`.

### 4.8 `pol_v1`, `pol_d2`, and `pol_integrand_l`

Let `no_link_d2 = (plants & 1) != 0`, `drop_7 = (plants & 2) != 0`, `shift_axis = (plants & 4) != 0`,
`no_cross = (plants & 8) != 0`.

- `pol_v1(field, q, k)`:
  - `field == 0`: `phi_static_vertex_l(q, k)`.
  - `field in {1, 2, 3}` (`a = field - 1`): `a_eff = shift_axis ? ((a + 1) mod 3) : a`;
    `vertex_spatial_l_opt(a_eff, q, k, drop_7)`.
- `pol_d2(field, q, k)`:
  - `field == 0`: `phi_static_d2_l(q, k, !no_cross)`.
  - `field in {1, 2, 3}` (`a = field - 1`): if `no_link_d2`, return `ZERO`; else `contact_pair(a, q, k, !no_cross)`.
- `tr4(A, B, C, D) = (((A.mul(B)).mul(C)).mul(D)).tr()`.
- `pol_integrand_l`:
  1. `b0 = band_l(k)`.
  2. `d2 = pol_d2(field, q, k)`.
  3. `tot = (b0.pl.mul(d2)).tr()`.
  4. `pff = (+0.0, +0.0)`.
  5. For `sg` in `[+1.0, -1.0]` in that order:
     - `qs = [sg * q[0], sg * q[1], sg * q[2]]`.
     - `kq = [k[0] + qs[0], k[1] + qs[1], k[2] + qs[2]]`.
     - `nqs = [-qs[0], -qs[1], -qs[2]]`.
     - `bq = band_l(kq)`.
     - `out = pol_v1(field, qs, k)`.
     - `back = pol_v1(field, nqs, kq)`.
     - `tot = tot + (tr4(b0.pl, back, bq.pu, out) * inv(b0.ll - bq.lu))`.
     - If `sg > 0.0`:
       - `pff = tr4(b0.pl, back, bq.pl, out) * inv(b0.ll * bq.ll)`.
  6. `r = ((C::I * inv(b0.ll)) * tot) - (C::I * pff)`.
  7. Store `r.re` at `H1_OUT + 0`, `r.im` at `H1_OUT + 8`.

**Permitted reuse (bit-identical only).** The fragment may precompute and reuse any `step(t, c, order)` matrix or
left-to-right prefix product `pre[s] = ID * X_0 * ... * X_{s-1}` whenever the operands have the exact same bits and
the matrix multiplication parenthesisation stays strictly identical (left to right as stated above). In particular,
`kq + (-qs)` is never replaced by `k`, and `kq + 0.5 * (-qs)` is never replaced by `k + 0.5 * qs`.

## 5. Fragment and exports

Hand-written fragment: `engine/kernel/src/d0_hand1.wat`. No table fragment is needed (all frame weights are exact
`0.5` and `1.0`, and all transcendental tables live in existing fragments).

Reused existing internal routines (called directly by `call`): `$l1_sincos`, `$l1_cmul`, `$l1_mmul`, `$l1_madd`,
`$l1_msub`, `$l1_mcs`, `$l1_mcopy`, `$l1_mzero`, `$b2_atan2`, `$b2_expi`, `$b2_inv`, `$b2_vs`, `$b2_st2`, `$b2_m`,
`$b2_v`, `$b2_vset`.

Exports:

- `h1_init()`: zeroes `H1_IN`, `H1_OUT`, `H1_STATUS`, and writes the constant matrices (`ID`, `sigma_0..2`, `ZERO`)
  into `WORK`.
- `h1_in_ptr() -> i32`: returns `0x1F30000`.
- `h1_out_ptr() -> i32`: returns `0x1F30100`.
- `h1_refusals() -> i32`: returns `refusals` at `0x1F30180`.
- `h1_eval() -> i32`: reads `H1_IN` and checks:
  - `0 <= list_id <= 4`,
  - `0 <= field <= 3`,
  - `(plants & ~0x0f) == 0`,
  - `|q[a]| < 32.0` and `|k[a]| < 32.0` for `a = 0, 1, 2` (written with `f64.lt (f64.abs x) 32.0`, so `NaN` and
    `+-inf` fail; guarantees every `$l1_sincos` argument satisfies `|x| < 64.0`).
  If any check fails: stores `+0.0` to `H1_OUT + 0` and `H1_OUT + 8`, increments `refusals`, stores `last_rc = 0`,
  and returns `0`. Otherwise: writes constant matrices, loads the list for `list_id`, computes section 4 into
  `H1_OUT`, stores `last_rc = 1`, and returns `1`.
- `h1_eval_args(list_id i32, field i32, plants i32, q0 f64, q1 f64, q2 f64, k0 f64, k1 f64, k2 f64) -> i32`:
  writes its arguments (and `0` at offset `0x0C`) into `H1_IN`, then calls and returns `h1_eval()`.

## 6. Referee, checks, gate and plants

- **Bit referee** (`engine/crates/holon-kernel-ref/src/hand1.rs`, `pub mod hand1;` in `lib.rs`): implements
  section 3 and section 4 using `crate::loop1::sincos` and `crate::beat2::atan2_k`, never `f64::sin`, `f64::cos`
  or `f64::atan2`, no `mul_add`.
- **Mathematics check** (`examples/check_hand1_ref.rs`): at 4,096 fixed points for each of the 5 lists and 4 fields
  (`81,920` points total), with `q` cycling through the 6 vectors `{0.4, 0.0125} * e_a` (`a = 0, 1, 2`) and `k`
  drawn uniformly from `[-pi, pi]^3` by L1's LCG (`seed = 0x4831_2025`), checks that `hand1` and
  `holon_unify::lorentz3::pol_integrand_l` agree within `1e-10 * (1 + |value|)` on both real and imaginary parts
  and prints the largest relative difference. No sum or average of the integrand is taken.
- **Bit-for-bit gate** (`engine/kernel/gate_hand1.mjs`, `pins_hand1.json`, `pins_hand1.sha256`, written by
  `examples/pin_hand1.rs`): 65,536 fixed points spread evenly across all `5 * 4 * 3 * 2 = 120` combinations of
  `(list_id, field, axis_q, q_mag)` with `q_mag in {0.4, 0.0125}` and `k` drawn from `[-pi, pi]^3` (`seed =
  0x4831_2026`), plus special points (`k = (0, 0, 0)` exercising `vn <= 1e-14`) and refusal checks. Every `f64`
  input and expected `(re, im)` output is pinned as 16-hex-digit bits. Green is `0` differing points, `0` imports,
  and `500` pages before and after.
- **Planted faults** (`engine/kernel/plants_hand1.sh`): for each of P-H2 (`0x01`), P-H3 (`0x02`), P-H4 (`0x04`)
  and P-H8 (`0x08`), on a fixed 120-point set covering every `(list_id, field, axis_q, q_mag)` combination,
  verifies that (a) the kernel with the plant bit equals the bit referee with the same plant bit for bit (`0`
  differing), and (b) the kernel with the plant bit differs from the unplanted referee (`plants = 0`) on at least
  one point.
