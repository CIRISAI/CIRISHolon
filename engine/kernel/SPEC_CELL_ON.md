# SPEC_CELL_ON: the read-on fragment of tier CELL

Committed alone, before the fragment and its referee. Campaign 38, stake `conformance/unify/CELL_BEAT2_STAKE.md`
(frozen at `acae123c`).

The tier is `engine/kernel/kernel_cell_on.wasm`, built from the one directory `engine/kernel/src_cell_on/`: tier
CELL's `00_cell.wat`, byte for byte, and one fragment after it, `01_on.wat`. It has 0 imports, core f64, i32 and
i64 only, and joins the other tiers by digest. Its referee is the Rust twin
`engine/crates/holon-kernel-ref/src/cell_on.rs`, bit for bit on every export, calling `cell.rs` for everything
`SPEC_CELL.md` defines. Every export of `SPEC_CELL.md` is kept with the same bits.

Every operation below is one IEEE-754 binary64 operation, in the order written, with no fused multiply-add.
`sincos`, `qvec`, the band's vector `n` and size, the gap, the length `len`, `S_seg` and the constants are
`SPEC_CELL.md`'s.

## 1. The parameters

The host writes a block `PAR` at `0x500`:

| offset | type | name | meaning |
|---|---|---|---|
| 0 | f64 | `delta` | the turn for each unit of `Phi` |
| 8 | f64 | `keep` | what the read keeps of the part across its line |
| 16 | f64 | `a` | the pump |
| 24 | f64 | `wc` | a fixed kept length (kind 2) |
| 32, 40, 48 | f64 | `pw_0, pw_1, pw_2` | the weight of each axis in `Phi` (1 on the walk) |
| 56 | i32 | `beats` | the number of beats of a history |
| 60 | i32 | `kind` | 0 a history; 1 held by the pump; 2 the fixed length `wc` |
| 64 | i32 | `order` | 0 the turn and then the read; 1 the read and then the turn |
| 68 | i32 | `band` | 0 the band's vector; 1 the fixed vector `(0, 0, 1)` |

The kernel executes `unreachable` unless `kind` is 0, 1 or 2, `order` and `band` are 0 or 1, and
`1 <= beats <= 65536` when `kind` is 0.

## 2. The turn at a momentum

`Phi(q)`: `p = 0`; for `a = 0, 1, 2` in order: `(s1, c1) = sincos(q_a)`, `(s2, c2) = sincos(2 q_a)`,
`p = p + pw_a ((4 (1 - c1)) + (1 - c2))`. It is `StraightLine.Phi_eq`'s closed form at the band's momentum.
`theta = delta Phi(q)`, and `(s, c) = sincos(theta)`, `omc = 1 - c`.

## 3. The flavour vector, the turn and the read

The flavour vector is `f = (f_0, f_1, f_2)` in the basis whose third axis is the read's line. The turn's axis is
`t = (T0, 0, T2)` with `T0 = 0.8660254037844386` (bits `0x3febb67ae8584caa`) and `T2 = 0.5`: sixty degrees from
the read's line.

**The turn** `Z(f)`: `d = T0 f_0 + T2 f_2`; `x = (-(T2 f_1), T2 f_0 - T0 f_2, T0 f_1)`; `u = omc d`;
`Z(f) = ((c f_0 + s x_0) + u T0, c f_1 + s x_1, (c f_2 + s x_2) + u T2)`.

**The read** `R(f) = (keep f_0, keep f_1, f_2)`.

**One beat**: `R(Z(f))` when `order` is 0, `Z(R(f))` when `order` is 1.

## 4. The kept length

`w(q)`, with `(s, c)` of section 2 computed once:

- **kind 0, a history.** `f = (0, 0, 1)`; `beats` times, `f` becomes one beat of `f`.
  `w = sqrt((f_0 f_0 + f_1 f_1) + f_2 f_2)`.
- **kind 1, held by the pump.** The held state is the fixed point `f = (1 - a) B(f) + a (0, 0, 1)` with `B` one
  beat. The beat's matrix `m_ij`, row `i`, column `j`: column `j` is one beat of the unit vector `e_j`, computed by
  section 3 on `(1, 0, 0)`, `(0, 1, 0)`, `(0, 0, 1)`. `oma = 1 - a`; `A_ij = -(oma m_ij)` off the diagonal and
  `1 - oma m_ii` on it. `det = (A_00 (A_11 A_22 - A_12 A_21) - A_01 (A_10 A_22 - A_12 A_20)) + A_02 (A_10 A_21 - A_11 A_20)`.
  `f_0 = (a (A_01 A_12 - A_02 A_11)) / det`, `f_1 = (a (A_02 A_10 - A_00 A_12)) / det`,
  `f_2 = (a (A_00 A_11 - A_01 A_10)) / det`. `w = sqrt((f_0 f_0 + f_1 f_1) + f_2 f_2)`.
- **kind 2.** `w = wc`; `f = (0, 0, wc)`.

`f` is left at `FV`, `0x580`, three f64.

## 5. The table with the read on

`on_fill(nsub, axis, qb, qc, M)`: for `j = 0 .. M - 1`, `q_j = (TWO_PI j) / M - PI`, `Q = qvec(axis, q_j, qb, qc)`;
`n` is the band's vector at `Q` when `band` is 0 and `(0, 0, 1)` when `band` is 1; `w = w(Q)`;
`NT[j] = (w n_0, w n_1, w n_2)`. `SPEC_CELL.md`'s projector is linear in the vector, so `P(NT[j])` is the state
`(1 - w n . sigma) / 2`.

## 6. The share of a cut, and the sum over rows

`on_share(L, M) = S_seg(L, M) - 0.5 S_seg(2 L, M)` from the `NT` in memory, which the host may have written. The
kernel executes `unreachable` unless `1 <= L <= 96`.

`on_scut(nsub, axis, qb, qc, lfac, lcap)`: `L = len(gap, lfac, lcap)` as `SPEC_CELL.md` section 8; `M` is the least
power of two at or above `32 L`, and at least 128; `on_fill(nsub, axis, qb, qc, M)`; the result is
`on_share(L, M)`.

`on_rows(nsub, axis, g, lfac, lcap, i0, i1, j0, j1)`: `s = 0`; for `i = i0 .. i1 - 1`,
`qb = (TWO_PI (i + 0.5)) / g`; for `j = j0 .. j1 - 1`, `qc = (TWO_PI (j + 0.5)) / g`; `s = s + on_scut(...)`.

`on_wsum(g, i0, i1)`: `s = 0`; for `i = i0 .. i1 - 1`, `j = 0 .. g - 1`, `k = 0 .. g - 1` in that order, with
`q = ((TWO_PI (i + 0.5)) / g, (TWO_PI (j + 0.5)) / g, (TWO_PI (k + 0.5)) / g)`: `s = s + w(q)`.

## 7. Memory and exports

90 pages, as tier CELL. `PAR` at `0x500`, `FV` at `0x580`; the rest is `SPEC_CELL.md` section 10's.

Exports added: `on_phi(q0, q1, q2)`; `on_w(q0, q1, q2)` (`FV` filled); `on_fill(nsub, axis, qb, qc, M)`;
`on_share(L, M)`; `on_scut(nsub, axis, qb, qc, lfac, lcap)`;
`on_rows(nsub, axis, g, lfac, lcap, i0, i1, j0, j1)`; `on_wsum(g, i0, i1)`.

## 8. Certification

Pins: the twin's bits for every added export at fixed points (seed 2), 256 or more, with chains from 12 to 96 sites
and segments to 192, both arms' parameters, written by the example `pin_cell_on` to
`engine/kernel/pins_cell_on.json` with its digest; tier CELL's own pins are checked on this kernel too. The gate
`gate_cell_on.mjs` compares the kernel to the pins bit for bit and carries the stake's gates G1 to G8 and plants P1
to P9. A planted fault in the fragment (one multiply dropped in the eigenvalue routine) must turn the pins red.
