# The kernel, HAND-5, amendment 1: the box rule, and the reversed carrier with its plant

2026-12-13. Committed alone, before any code implementing it is written. Amends `engine/kernel/SPEC_HAND5.md`
without modifying it. Everything there stands; this adds one export and two input bits.

## What has been seen

Stage A is certified (`a1742f92`): `kernel_h5.wasm` bit for bit with `holon_kernel_ref::hand5::pol_integrand5` on
16,384 points, 72 special and 13 refusals, 0 imports, 501 pages; the plants P-W2, P-W3, P-W5 and P-W8 caught. The
gate prints bit patterns and counts; no integral over the zone has been taken and no value of `E2`, `Z_E`, `Z_B`,
`Delta`, `L` or `delta_f` exists.

## Why

1. **The box rule.** The driver of stage B is HAND-1's third driver (`SPEC_HAND1_DRIVE_AMEND4.md`), the driver of
   HAND-1 stage 1's read. Its exterior takes a box that touches no cube whole, with the kernel's own 64-point rule
   (`h1_eval_box64`), and that test is binding: the 64-point sum in the kernel and the same sum in the driver differ
   in their last bits. The HAND-5 kernel needs the same export.
2. **The reversed carrier.** The stake's G-W6 reads the instrument's `delta_gamma` on the carrier built on
   `beat_rev_list()` (its matrix for `U`, the adjoint for the mirror, the same `m`), which is `tau_x W(-k) tau_x`,
   against the forward carrier's, within `1e-10`; its plant P-W10 builds that carrier with `beat_rev_list()`'s matrix
   in both blocks. Stage A computes the forward carrier only.

## 1. Input bits

`plants` (offset `0x04` of `H5_IN`) takes bits 0 to 5; bits 6 to 31 must be `0` (refusal as section 4 of
`SPEC_HAND5.md`, with the mask `0x3f` for `0x0f`).

| bit | mask | name | effect |
|---|---|---|---|
| 4 | `0x10` | REV | the reversed carrier (section 2) |
| 5 | `0x20` | P-W10 | the reversed carrier with `beat_rev_list()`'s matrix in both blocks (section 2) |

Bits 0 to 3 keep their meaning and combine with these.

## 2. The reversed carrier

Write `Lt` for the thing's list and `Lp` for the partner's. Unset bits 4 and 5: `Lt = 0`, `Lp = 1` (stage A). With
bit 4 or bit 5 set: `Lt = 1`, `Lp = 0`. Section 3.1 of `SPEC_HAND5.md` then reads with `Lt` for every `0` and `Lp` for
every `1`, and `uk = walk(Lt, k)`, `uq[g] = walk(Lt, kq[g])`. The mass of section 3.3 is unchanged: `G(p)` is
`turn_g` on `beat_list` (list `0`) in every case, the same `m`.

With bit 5 set, after section 3.2: `d2M = d2T`, `outM[g] = outT[g]`, `backM[g] = backT[g]` (each a copy, whatever
the field and bit 3), and in section 3.2's `D` the partner blocks are the walk matrices themselves:
`Dk = bdiag(uk, uk)`, `Dq[g] = bdiag(uq[g], uq[g])`. Sections 3.3 to 3.7 are unchanged.

## 3. The box rule

Export `h5_eval_box64(field: i32, plants: i32, lam: f64, q0, q1, q2, c0, c1, c2, h0, h1, h2: f64) -> i32`.
`GX` and `GW` are `SPEC_HAND1_DRIVE.md`'s 4-point Gauss-Legendre nodes and weights (`H1_GX`, `H1_GW` of page 499).
It writes `field`, `plants`, `lam`, `q` into `H5_IN` and then:

```
r = (+0.0, +0.0)
for i in 0 .. 3:  k0 = c0 + (h0 * GX[i]);  gwi = GW[i]
  for j in 0 .. 3:  k1 = c1 + (h1 * GX[j]);  gwij = gwi * GW[j]
    for l in 0 .. 3:  k2 = c2 + (h2 * GX[l])
      w = ((((gwij * GW[l]) * h0) * h1) * h2)
      v = the integrand at (k0, k1, k2)          (h5_eval's path, its refusal rule)
      r = (r.re + (w * v.re), r.im + (w * v.im))
```

A refused point returns `0` at once (the refusal counted as `h5_eval` counts it, the output `(+0.0, +0.0)`).
Otherwise `H5_OUT = r` and it returns `1`. This is `h1_eval_box64`'s loop with HAND-5's integrand.

## 4. Referee, gate and plants

- `holon_kernel_ref::hand5::pol_integrand5` takes the bits of section 1 (mask `0x3f`) and `eval5` refuses as
  section 1; a function `box64_5(field, plants, lam, q, c, h)` gives section 3.
- `pin_hand5.rs` keeps its 16,384 points, special points, refusals and plant set; it adds the plant set's 72 points
  with the bit REV (`0x10`) and with P-W10 (`0x20`), refusals for `plants = 0x40`, and 64 box rules
  (`seed = 0x4835_2029`: every field, `lam` in `{0.3, 1.0}`, every axis, the 4 bit sets `0, 0x10, 0x08, 0x20`;
  `c` uniform on `[-pi, pi]^3`, `h` uniform on `[0.01, 0.5]^3`).
- The gate: every pinned call bit for bit, and each box rule bit for bit. The bit REV is not a plant: it must equal
  the referee with REV and is reported against the unplanted referee, deciding nothing. P-W10 must equal its planted
  referee and differ from the referee with REV on at least one point.
- G-W6's identity on the integrand, read by `examples/hand5_checks.rs` on the referee: at the 20 points of
  `points_gw1.txt` with `q` there, the integrand with REV at `(q, k)` equals the forward integrand at `(-q, -k)`
  within `1e-12 (1 + |value|)` at each `lam` of the stake; with P-W10 it differs by more than `1e-3` at some point.
  The integral clause of G-W6 is read on stage B's integrals.

Nothing in `conformance/unify/HAND5_STAKE.md` changes. The forward integrand's bits are stage A's.
