# SPEC_CELL: the tier that reads the entropy of a cut

Committed alone, before the fragment and its referee. Campaign 38, stake `conformance/unify/CELL_BEAT1_STAKE.md`.

The tier is a kernel of its own, `engine/kernel/kernel_cell.wasm`, built by `build.sh` from the one directory
`engine/kernel/src_cell/`. It has 0 imports, core f64 and i32 and i64 only, and it joins the other tiers by digest.
Its referee is the Rust twin `engine/crates/holon-kernel-ref/src/cell.rs`, bit for bit on every export. The twin is
held to CELL1's instrument, `engine/crates/holon-unify/src/cell.rs`, by gate G2 of the stake: the two differ only in
the three functions named in section 9.

Every operation below is one IEEE-754 binary64 operation, in the order written, with no fused multiply-add.

## 1. Constants

`PI = 3.141592653589793`, `TWO_PI = 6.283185307179586`, `LN2 = 0.6931471805599453`,
`SQRT2 = 1.4142135623730951`, `EPS = 2^-52`, `TINY = 1e-300`. The constants of the sine and cosine are those of
`SPEC_L1.md` section 1 (`INVPIO2`, `PIO2_1`, `PIO2_1T`, `S1` to `S6`, `C1` to `C6`), the same bits.

## 2. Sine and cosine

`sincos(x)` is `l1_sincos` of `SPEC_L1.md` section 1, copied whole. It executes `unreachable` unless `|x| < 64`.

## 3. The logarithm

`ln(x)` for a normal `x > 0`. With `b` the bits of `x`: `e = ((b >> 52) & 0x7ff) - 1023`; `m` is the f64 with bits
`(b & 0x000fffffffffffff) | 0x3ff0000000000000`. If `m > SQRT2` then `m = 0.5 m` and `e = e + 1`.
`s = (m - 1) / (m + 1)`, `z = s s`, `p = 1 / 23`, then for `j = 10, 9, ..., 0` in that order `p = 1 / (2 j + 1) + z p`
(each `1 / (2 j + 1)` one division of `1.0` by the integer as f64). `ln(x) = e LN2 + (2 s) p`, with `e` converted to
f64. It executes `unreachable` unless `x >= 2^-1022` and `x` is finite.

## 4. The walk and its band

A **program** is `nsub` sub-steps, `1 <= nsub <= 32`, each an axis `a_i` in `{0, 1, 2}` and a weight `w_i` (f64).
Sub-step 0 acts first. For a momentum `q = (q_0, q_1, q_2)` the walk is the quaternion `U = (u, v)`, standing for
`u - i v . sigma`, built as: `U = (1, (0, 0, 0))`; for `i = 0 .. nsub - 1`: `(s, c) = sincos(w_i q_{a_i})`,
`R = (c, s e_{a_i})`, `U = qmul(R, U)`.

`qmul((w1, v1), (w2, v2))`: `dot = v1_0 v2_0 + v1_1 v2_1 + v1_2 v2_2` (left to right);
`cr = (v1_1 v2_2 - v1_2 v2_1, v1_2 v2_0 - v1_0 v2_2, v1_0 v2_1 - v1_1 v2_0)`; the result is
`(w1 w2 - dot, (w1 v2_j + w2 v1_j) + cr_j)` for `j = 0, 1, 2`.

The **size** is `sz = sqrt((v_0 v_0 + v_1 v_1) + v_2 v_2)`. If `sz < TINY` the band's vector is `n = (0, 0, 1)` and
the size is `0`; otherwise `n = (v_0 / sz, v_1 / sz, v_2 / sz)`.

The frame of CELL1 is the program `(0, 1/2), (1, 1/2), (2, 1), (1, 1/2), (0, 1/2)`. The beat of the stake, beat P of
`BEAT_CYCLE1_STAKE.md`, is the fifteen sub-steps of `F(1,2,3)`, then `F(2,3,1)`, then `F(3,1,2)`:
axes `0 1 2 1 0, 1 2 0 2 1, 2 0 1 0 2`, weights `1/2 1/2 1 1/2 1/2` in each frame. A read from sub-step start `t` is
the program turned `t` places: sub-steps `t, t + 1, ..., nsub - 1, 0, ..., t - 1`. The host writes the program.

## 5. A chain

`qvec(axis, qa, qb, qc)` is `(qa, qb, qc)` for axis 0, `(qb, qa, qc)` for axis 1, `(qb, qc, qa)` for axis 2.

**The table.** For `M` points, `j = 0 .. M - 1`: `q_j = (TWO_PI j) / M - PI` (j and M converted to f64), and
`NT[j]` is the band's vector `n` at `qvec(axis, q_j, qb, qc)`. `TAB[j] = (c_j, s_j)` from
`sincos((TWO_PI j) / M)`. `M` is a power of two, at most 4096; the kernel executes `unreachable` otherwise.

**The projector.** `P(n)`, row major, entries `(re, im)`: `P_00 = ((1 - n_2) / 2, 0)`,
`P_01 = (-n_0 / 2, n_1 / 2)`, `P_10 = (-n_0 / 2, -n_1 / 2)`, `P_11 = ((1 + n_2) / 2, 0)`.

**The correlations.** For `dx = 0 .. L - 1` and `ab = 0 .. 3` with `a = ab / 2`, `b = ab mod 2`: `sr = si = 0`;
for `j = 0 .. M - 1` in order, with `(c, s) = TAB[(j dx) mod M]` and `(pr, pi) = P(NT[j])_{b a}`:
`sr = sr + (c pr + s pi)`, `si = si + (c pi - s pr)`. Then `T[dx][ab] = (g sr / M, g si / M)` with `g = 1` for even
`dx` and `g = -1` for odd (`(g sr) / M`).

**The matrix.** `n = 2 L`, `m = 4 L`. For sites `x, y` in `0 .. L - 1` and orbitals `a, b`: `(cr, ci)` is
`T[x - y][2 a + b]` when `x >= y`, and `(r, -i)` with `(r, i) = T[y - x][2 b + a]` otherwise. With `I = 2 x + a`,
`J = 2 y + b`: `A[I][J] = cr`, `A[I + n][J + n] = cr`, `A[I + n][J] = ci`, `A[I][J + n] = -ci`. `A` is `m x m`,
row major.

## 6. The eigenvalues

`eig(A, m)` is `eig_sym` of `engine/crates/holon-unify/src/cell.rs` at commit `19d67978`, statement for statement
(Householder reduction reading the lower triangle, then implicit QL with at most 200 iterations for each
eigenvalue and the stop `|e_k| <= EPS (|d_k| + |d_{k+1}|)`), with one change: each `hypot(a, b)` is
`pyth(a, b) = sqrt(a a + b b)`. The result is sorted ascending (an insertion sort; equal values are the same bits,
so the order of equal values does not show).

## 7. The entropy

`S_seg = 0`; for the sorted eigenvalues of index `0, 2, 4, ...` in order: `v` clamped to `[0, 1]`; if
`v > TINY` and `v < 1` then `S_seg = S_seg - (v ln(v) + (1 - v) ln(1 - v))`.

## 8. One cut, and the sum over rows

**The gap.** `f(qa)` is the size at `qvec(axis, qa, qb, qc)`. Scan `j = 0 .. 511`, `q = (TWO_PI j) / 512 - PI`,
keeping the first least `f` as `best` at `bq`. `h = TWO_PI / 512`, `lo = bq - h`, `hi = bq + h`; forty times:
`m1 = lo + (hi - lo) / 3`, `m2 = hi - (hi - lo) / 3`; if `f(m1) < f(m2)` then `hi = m2`, else `lo = m1`. The gap
is the lesser of `f(0.5 (lo + hi))` and `best`.

**The length.** `want = ceil(lfac / gap)` when `gap > 0`, else `1e9`. `L = want`, raised to 24 when below it, then
lowered to `lcap` when above it. `M` is the least power of two at or above `16 L`, and at least 128. The kernel
executes `unreachable` unless `1 <= L <= 192`.

**One cut.** `s_cut(nsub, axis, qb, qc, lfac, lcap) = 0.5 S_seg` for that `L` and `M`.

**Rows.** `rows(nsub, axis, g, lfac, lcap, i0, i1)`: `s = 0`; for `i = i0 .. i1 - 1`, `qb = (TWO_PI (i + 0.5)) / g`;
for `j = 0 .. g - 1`, `qc = (TWO_PI (j + 0.5)) / g`; `s = s + s_cut(...)`. The entropy for each boundary cell is the
sum of all rows over `g g`, divided by the host.

## 9. Where the twin and CELL1's instrument differ

The sine and cosine (section 2 against the platform's), the logarithm (section 3 against the platform's), and
`pyth` (section 6 against the platform's `hypot`). Nothing else. Gate G2 holds the difference inside `2e-5` on the
three axis values of CELL1.

## 10. Memory and exports

90 pages. `PROG` at `0x100`: record `i` is 16 bytes, the axis as i32 at `+0`, the weight as f64 at `+8`. `NH` at
`0x400`: `u, v_0, v_1, v_2, n_0, n_1, n_2, sz`. `TAB` at `0x10000` (16 bytes a point), `NT` at `0x20000` (24 bytes a
point), `T` at `0x40000` (64 bytes a `dx`), `D` at `0x50000`, `E` at `0x52000`, `A` at `0x100000`.

Exports: `mem`; `cell_sin(x)`, `cell_cos(x)`, `cell_ln(x)`; `cell_size(nsub, q0, q1, q2)` (the size; `NH` filled);
`cell_gap(nsub, axis, qb, qc)`; `cell_fill(nsub, axis, qb, qc, M)` (fills `NT`);
`cell_seg(L, M)` (builds `TAB` for `M`, then `S_seg` from the `NT` in memory, which the host may have written);
`cell_len(gap, lfac, lcap)` (`L`); `cell_scut(nsub, axis, qb, qc, lfac, lcap)`;
`cell_rows(nsub, axis, g, lfac, lcap, i0, i1)`.

## 11. Certification

Pins: the twin's bits for every export at fixed points (seed 1), written by the example `pin_cell` to
`engine/kernel/pins_cell.json` with its digest. The gate `gate_cell.mjs` compares the kernel to the pins bit for
bit, and carries the stake's gates G1 to G7 and plants P1 to P8. A planted fault in the fragment (one multiply
dropped in the eigenvalue routine) must turn the pins red.
