# The kernel, HAND-1 (stage A2): the read inside light's loop at one point. The contract the fragment is written against

Written and committed alone before any code of stage A2 exists: no bit referee, no fragment, no pin, no gate.
`SPEC_HAND1.md` stays in force, with its amendments and the drivers' specifications. Stage A2 adds to HAND-1's
fragment (`src/d0_hand1.wat`, page 499) what `conformance/unify/HAND3_STAKE.md` section 3 names: the pair's sum as
an export of its own, and HAND-1's integrand with that sum in place of the between-band denominator.

It carries two weights behind one switch:

- **weight 0, two things read apart** (`holon_unify::lorentz3::pair_kept_sum`, a 9 by 9 solve): HAND-3's, as frozen.
- **weight 1, one line read once a beat** (`holon_unify::lorentz3::line_kept_sum`, a 4 by 4 solve): the weight
  `conformance/unify/HAND2_NOTE.md` ("The pair's weight, from the Lean") takes from `Read.State` and
  `Read.count_kept`, which the stake after HAND-3 uses.

Names, offsets, plant bits and operation order here are binding: the gate compares bits. No integral over the zone
is taken at this stage and no value of `E2`, `Z_E`, `Z_B` or `Delta` is computed with the read on.

## 1. Regime and numbers

As `SPEC_HAND1.md` section 1, unchanged: `f64`, `i32`, `i64` core instructions, no imports, no fused multiply-add;
complex arithmetic, `inv`, `exp_i`, the sums' and products' association, and the kernel's own `sin`, `cos`
(`$l1_sincos`, arguments `|x| < 64.0`) and `atan2`. Stage A2 uses no other transcendental.

- `z.scale(s) = (z.re * s, z.im * s)` for a real `s`.
- `norm2(z) = (z.re * z.re) + (z.im * z.im)`.
- **The keep is an argument.** The read keeps `eps` of what lies across its axis; the stake's strength `h` enters as
  `eps = exp(-h)`, formed outside the kernel and passed as an `f64`. The values used for staked reads are the bits
  the Rust referee's `(-h).exp()` returns for `h = 0.005, 0.01, 0.02`, pinned in `pins_hand1_read.json` (section 7)
  and written into every line a driver prints.
- **The read's axis.** `n = (N0, +0.0, N2)` with `N0 = 0.8660254037844386` (bits `0x3FEBB67AE8584CAA`) and
  `N2 = 0.5000000000000001` (bits `0x3FE0000000000001`), the `f64` values of `sin(pi / 3)` and `cos(pi / 3)` that
  `holon_unify::lorentz3` forms; the pin writer asserts the two bit patterns against the platform's values.

## 2. Memory map (page 499; additions only)

HAND-1's blocks keep their places. Stage A2 adds:

**Read block (`H1_RD`, `0x1F30040 .. 0x1F30057`, 24 bytes)**

| offset | type | name | meaning |
|---|---|---|---|
| `0x40` | `f64` | `delta` | the turn of a thing's flavour vector about `z` for each unit of `G` of its own mode |
| `0x48` | `f64` | `eps` | the read's keep, `exp(-h)` |
| `0x50` | `i32` | `weight` | `0` two things read apart, `1` one line |
| `0x54` | `i32` | `rplants` | the read's plant bitmask (bits 0 to 3 below; bits 4 to 31 must be 0) |

**The read's plant bits (`rplants`)**, the kernel's part of `HAND3_STAKE.md` section 4:

| bit | mask | name | effect |
|---|---|---|---|
| 0 | `0x01` | `P-R1` | the sum's first term scaled: after section 4.3 or 4.4, `S = (S.re - C1, S.im)` with `C1 = 0.0199` for weight 0 (both things' `c(0)` at `0.99`) and `C1 = 0.01` for weight 1 |
| 1 | `0x02` | `P-R1b` | the hole's turn used for both things: in section 4.5 the particle's turn is `phi0` |
| 2 | `0x04` | `P-R2` | the keep applied along `n` as well: in section 4.2, `P[i][l] = (i == l) ? eps : +0.0` |
| 3 | `0x08` | `P-R2b` | the read's axis put along `z`: `n = (+0.0, +0.0, 1.0)` everywhere in sections 4.2 to 4.4 |

HAND-1's own plant bits (`plants` at `0x08`) act as before; `P-H8` (`0x08`) is `HAND3_STAKE.md`'s P-R4.

**Scratch.** `0x1F35000 .. 0x1F35FFF`, layout the fragment's own (the augmented matrices, the two beats, `P`).

**Status.** `last_rc` at `0x184` takes a third value, `2` (section 5).

## 3. The turn

`G(k)` for the active list (`n` sub-steps, `axis[t]`, `alpha[t]`):

1. `g = +0.0`.
2. For `t = 0 .. n - 1` in order: `(sn, cs) = l1_sincos((2.0 * alpha[t]) * k[axis[t]])`; `g = g + (1.0 - cs)`.
3. Return `g`.

A cosine may be reused within one call wherever `(2.0 * alpha[t]) * k[axis[t]]` has the same bits.

## 4. Binding operation order

Every function matches `holon_unify::lorentz3` operation for operation, with `$l1_sincos` in place of the platform's
`sin` and `cos`, `eps` in place of `(-h).exp()`, and the sums written out from `+0.0`.

### 4.1 The pivot rule and the solve, for an `R` by `R + 1` complex array `a`

For `c = 0 .. R - 1`:

1. `p = c`. For `x = c + 1 .. R - 1` in order: if `norm2(a[p][c]) > norm2(a[x][c])` is false, `p = x`. (The later
   row wins a tie; a comparison with a `NaN` is false.)
2. Rows `c` and `p` exchange all `R + 1` entries.
3. `d = inv(a[c][c])`.
4. For `l = c .. R`: `a[c][l] = a[c][l] * d`.
5. For `r = 0 .. R - 1`, `r != c`: `f = a[r][c]`; for `l = c .. R`: `t = a[c][l]`; `a[r][l] = a[r][l] - (f * t)`.

No entry is skipped for being zero.

### 4.2 The read on a vector, `P`, and one beat, `M(phi)`

1. `P[i][l] = (((1.0 - eps) * n[i]) * n[l]) + ((i == l) ? eps : +0.0)` for `i, l` in `0 .. 2`.
2. `(s, c) = l1_sincos(phi)`.
3. `rz = [[c, -s, +0.0], [s, c, +0.0], [+0.0, +0.0, 1.0]]`.
4. `M[i][j] = ((+0.0 + (P[i][0] * rz[0][j])) + (P[i][1] * rz[1][j])) + (P[i][2] * rz[2][j])`.

### 4.3 Weight 0: `pair(phi1, phi2, eps, z)`, `R = 9`

1. `M1 = M(phi1)`, `M2 = M(phi2)`.
2. For `i, j, l, m` in `0 .. 2`: `v = z.scale((-M1[i][l]) * M2[j][m])`;
   `a[3 i + j][3 l + m] = (i == l and j == m) ? (1.0 + v.re, +0.0 + v.im) : v`.
3. `a[3 i + j][9] = (n[i] * n[j], +0.0)`.
4. The solve of section 4.1.
5. `S = (+0.0, +0.0)`; for `i = 0 .. 2`, `j = 0 .. 2` in that order: `S = S + a[3 i + j][9].scale(n[i] * n[j])`.

### 4.4 Weight 1: `line(phi_p, phi_h, eps, z)`, `R = 4`

1. `pb = 0.5 * (phi_p + phi_h)`; `d = 0.5 * (phi_p - phi_h)`.
2. `(s, c) = l1_sincos(pb)`; `(sd, cd) = l1_sincos(d)`.
3. `T` is 4 by 4 complex, all `(+0.0, +0.0)` except `T[0][0] = (cd, +0.0)`, `T[0][3] = (+0.0, -sd)`,
   `T[1][1] = (c, +0.0)`, `T[1][2] = (-s, +0.0)`, `T[2][1] = (s, +0.0)`, `T[2][2] = (c, +0.0)`,
   `T[3][0] = (+0.0, -sd)`, `T[3][3] = (cd, +0.0)`.
4. For `j = 0 .. 3`: `Mm[0][j] = T[0][j]`; for `i = 0 .. 2`: `v = (+0.0, +0.0)`; for `l = 0 .. 2`:
   `v = v + T[1 + l][j].scale(P[i][l])`; `Mm[1 + i][j] = v`.
5. For `i, j` in `0 .. 3`: `v = z * Mm[i][j]`; `a[i][j] = (i == j) ? ((1.0, +0.0) - v) : ((+0.0, +0.0) - v)`.
6. `a[0][4] = (+0.0, +0.0)`; `a[i][4] = (n[i - 1], +0.0)` for `i = 1, 2, 3`.
7. If `sd == 0.0`: `a[0][0] = (1.0, +0.0)`.
8. The solve of section 4.1.
9. `S = (+0.0, +0.0)`; for `i = 0 .. 2`: `S = S + a[1 + i][4].scale(n[i])`.

### 4.5 The integrand with the read

`SPEC_HAND1.md` section 4.8's `pol_integrand_l`, with these changes and no other:

- After step 1: `phi0 = delta * G(k)`.
- In step 5, after `back`: `phiq = delta * G(kq)`, or `phi0` under P-R1b; `z = bq.lu * inv(b0.ll)`;
  `S = pair(phi0, phiq, eps, z)` for weight 0, `S = line(phiq, phi0, eps, z)` for weight 1; then P-R1 if set.
- The line `tot = tot + (tr4(b0.pl, back, bq.pu, out) * inv(b0.ll - bq.lu))` becomes
  `tot = tot + ((tr4(b0.pl, back, bq.pu, out) * S) * inv(b0.ll))`.

The within-band term `pff` and step 6 are unchanged.

## 5. Exports

- `h1_pair_sum(phi1 f64, phi2 f64, eps f64, zre f64, zim f64, weight i32, rplants i32) -> i32`: checks
  `|phi1| < 64.0`, `|phi2| < 64.0`, `0.0 <= eps <= 1.0`, `|zre| < 4.0`, `|zim| < 4.0`, `weight` in `{0, 1}`,
  `(rplants & ~0x0f) == 0`; on failure refuses as `h1_eval` does (zeros, `refusals` incremented, returns `0`).
  Otherwise forms `S` by section 4.3 (`phi1` the hole's turn, `phi2` the particle's) or section 4.4
  (`phi_p = phi2`, `phi_h = phi1`), P-R1 and P-R2, P-R2b as set (P-R1b has no effect here), and ends as below.
- `h1_read_eval_args(list_id i32, field i32, plants i32, q0 f64, q1 f64, q2 f64, k0 f64, k1 f64, k2 f64,
  delta f64, eps f64, weight i32, rplants i32) -> i32`: writes `H1_IN` and `H1_RD`, checks HAND-1's conditions with
  `|q[a]| < 16.0` and `|k[a]| < 16.0` in place of `32.0`, and `|delta| <= 2.0`, `0.0 <= eps <= 1.0`, `weight` in
  `{0, 1}`, `(rplants & ~0x0f) == 0`; on failure refuses. Otherwise computes section 4.5 and ends as below. The
  bounds give `|(2.0 * alpha) * (k + q)| < 64.0` and `|delta * G| <= 60.0`.
- **The end of both.** With the result `(re, im)`: if `re - re` or `im - im` is not `+0.0` or `-0.0` (a value that
  is not finite), stores `+0.0` at `H1_OUT + 0` and `H1_OUT + 8`, stores `last_rc = 2` and returns `2`; `refusals`
  does not change. Otherwise stores the result, `last_rc = 1`, returns `1`.
- `h1_init`, `h1_eval`, `h1_eval_args`, `h1_eval_box64`, `h1_in_ptr`, `h1_out_ptr`, `h1_refusals`: unchanged in
  every bit they return. `h1_init` also zeroes `H1_RD`.

## 6. The bit referee

`engine/crates/holon-kernel-ref/src/hand1.rs` gains `turn_g`, `pair_sum`, `line_sum`, `pol_integrand_read`,
`Hand1::pair_sum` and `Hand1::eval_read`, written from sections 3 to 5 with `crate::loop1::sincos`, no platform
transcendental and no `mul_add`. Its existing functions keep their text.

## 7. Checks, gate and plants (all pointwise)

- **Mathematics check** (`examples/check_hand1_read_ref.rs`), the bit referee against `holon_unify::lorentz3`, with
  `eps = (-h).exp()`:
  - the two sums against `pair_kept_sum` and `line_kept_sum` at 4,096 drawn cases each (`phi1`, `phi2` in
    `[0, 0.9]`, `h` in `[0.005, 0.2]`, `z = exp(i t)`, `t` in `[0.05, 2 pi - 0.05]`): difference at most
    `1e-10 * (1 + |S|)`;
  - the integrand at weight 0 against `pol_integrand_read`, and at weight 1 against HAND-1's integrand with
    `line_kept_sum` put in its place by the check's own text, at 4,096 points for each of lists 0, 1 and 4, the 4
    fields, `q` cycling through `{0.4, 0.0125, 7.8125e-5} * e_a` and `0`, the read at
    `(delta, h)` cycling through `(0, 0)`, `(0, 0.02)`, `(0.0075, 0.005)`, `(0.015, 0.01)`, `(0.03, 0.02)`: at most
    `1e-10 * (1 + |value|)`.
- **G-R1, G-R2, G-R3 of `HAND3_STAKE.md`, on the referee first and then on the kernel:**
  - G-R1: 4,096 points on `beat_list` (the generator of `hand3_checks.rs` with seed 1: `k` by its `k()`, the axis
    `j = floor(3 u) mod 3`, `q = 0.001 * 400^u` along `j`, field `i mod 4`, `h = 0` for even `i` and `0.02` for odd,
    `delta = 0`): the kernel equals the bit referee bit for bit, and HAND-1's integrand within
    `1e-13 * (1 + |value|)`.
  - G-R2: the 20 cases of `hand3_checks.rs`, `|S - 1 / (1 - z)| <= 1e-12`, at both weights.
  - G-R3: the 10 cases of `hand3_checks.rs` against 4,000 beats summed by the gate's own text, within `1e-9`; for
    weight 1 the 10 cases of `hand4_line.rs`.
- **Bit-for-bit gate** (`gate_hand1_read.mjs`, `pins_hand1_read.json` and its `sha256`, written by
  `examples/pin_hand1_read.rs`): 65,536 points over the 5 lists, the 4 fields, the 2 weights, the 4 values of `q`
  above on each axis and the 5 read settings above, `k` drawn in `[-pi, pi]^3` (seed `0x4831_2028`); 4,096 cases of
  `h1_pair_sum` at each weight; special points (`k = (0, 0, 0)` with `q = 0` on every list, field and weight, at the
  read settings `(0, 0)` and `(0.03, 0.02)`: at the first the solve divides by zero and both sides return `2`; at the
  second the solve's pivots are rounding's own, the result is finite and both sides return the same bits; `k` at
  each of the beat's 36 nodes shifted by `1e-3` and `1e-6` along `(0.48, -0.6, 0.64)`);
  the refusals. Every input and output is pinned as 16 hexadecimal digits. Green is `0` differing, `0` imports,
  `500` pages before and after, and `gate_hand1.mjs` rerun on the same binary at `0` differing of its 65,536.
- **Plants.** For each of P-R1, P-R1b, P-R2, P-R2b, on a fixed set of 240 points covering every list, field,
  weight and read setting with `delta > 0` (and `q` not zero for P-R1b): the kernel with the bit equals the bit
  referee with the bit, `0` differing, and differs from the unplanted referee on 1 or more points. The stake's own
  bars, read on the kernel: P-R1 turns G-R1 red (`> 1e-3`); P-R1b at `k = (0.3, -0.7, 1.1)`, `q = (0.4, 0, 0)`,
  `h = 0.02`, `delta = 0.03` moves `S` by more than `1e-4`; P-R2 turns G-R2 red (`> 1e-2`); P-R2b at 20 fixed points
  off the origin with `q` not zero moves the integrand by more than `1e-4`; P-R3, the gate's sum cut at 10 beats,
  turns G-R3 red (`> 1e-2`). **P-A2:** one pinned output with its lowest bit changed turns the gate red.

## 8. Order of work

1. This specification, alone.
2. The bit referee and the mathematics check; G-R1, G-R2, G-R3 on the referee.
3. The pin writer and the pins.
4. The fragment; the gate and the plants on the WebAssembly kernel.
5. The native GPU form of the two exports, bit for bit on the same pins (`gpu/hand1_native.cuh`).
6. The driver's amendment for the read (the third driver's `D(k)` with the read's four arguments), committed alone.

A staked value with the read on is taken only after steps 1 to 4 are green and step 6's gate is green.

## 9. The binary

Stage A2's kernel is built from the same fragments into `engine/kernel/kernel_read.wasm`, its `sha256` beside the
pins' in `pins_hand1_read.sha256`. `engine/kernel/kernel.wasm` keeps the bytes HAND-1's stage 1 is being read on
until that read is complete; the two join by digest after it.

*Corrected 2026-12-11, alone, after the bit referee's pin writer ran and before the fragment's commit: section 7 said
the origin at `q = 0` is not finite at every read setting. The pin writer shows 40 of those 80 rows not finite (the
read off, `eps = 1`) and 40 finite (the read on). Section 5's rule is unchanged and binds; section 9 is added.*
