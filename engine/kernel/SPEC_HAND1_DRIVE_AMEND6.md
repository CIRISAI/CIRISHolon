# The HAND-1 integral driver, amendment 6: the fourth driver, the third with the read inside the loop

2026-12-11. Committed alone, before the fourth driver, its twin or its gate exist. Amends
`SPEC_HAND1_DRIVE_AMEND4.md` and `SPEC_HAND1_DRIVE_AMEND5.md` without modifying them. It is step 6 of
`SPEC_HAND1_READ.md` section 8.

## What has been seen

- Stage A2 is certified on the kernel (`hand1_runs/A2_GATE.txt`): `h1_read_eval_args` and `h1_pair_sum` bit for bit
  with the bit referee on 91,720 calls; HAND-3's G-R1, G-R2, G-R3 green on the kernel at both weights.
- HAND-3's integrand pointwise on the beat, no integral (`hand1_runs/HAND3_POINTWISE1.txt`, the referee's 9 by 9
  weight at `h = 0.005`, `delta = 0.0075`): the scalar field's `f(k; 0)` is zero to rounding (`2e-15`) with the read
  on; `D / q^2` in the bulk is the same from `q = 1.25e-3` to `7.8e-5` to 5 figures; the origin's cone keeps its
  `1 / r^3` tail down to `r` of about `q`; the slow nodes' tails are cut below `r` of about `0.01`.
- One thread takes 42 and 34 thousand points a second with the pair's weight (scalar, link) and 86 and 59 with the
  line's, against 150 and 88 with the read off.
- The third driver is taking stage 1's integrals; its file is not edited while it runs. No integral over the zone
  has been taken with the read on, and no value of stage 1 has been read.

## 1. The fourth driver

`engine/kernel/hand1_drive4.mjs` is the third driver's text (`hand1_drive3.mjs` at `dc20ced4`) with these changes
and no other. Its twin is `examples/hand1_drive4_ref.rs`, from `hand1_drive3_ref.rs` the same way.

- **Option** `--read <delta> <eps_bits> <weight>` and `--rplants <n>` (default 0). `eps` is given as 16 hexadecimal
  digits. With `--read` the default binary is `kernel_read.wasm`.
- **The point.** With `--read`, `f(k; q_vec)` is `h1_read_eval_args(list_id, field, plants, q_vec, k, delta, eps,
  weight, rplants)` (the twin: `Hand1::eval_read`). A return other than `1` stops the run: a refusal, or `2`, a value
  that is not finite. No rule point sits on the origin at `q = 0`.
- **The plain 64-point rule.** With `--read` it is formed on the driver's side, in the order of
  `SPEC_HAND1_DRIVE.md` section 4.1 that `h1_eval_box64` keeps: `r = (+0.0, +0.0)`; for `i`, `j`, `k` in `0 .. 3`,
  outermost first: `gwij = gw[i] * gw[j]`; `w = ((((gwij * gw[k]) * h0) * h1) * h2)`;
  `kv = (c0 + (h0 * gx[i]), c1 + (h1 * gx[j]), c2 + (h2 * gx[k]))`; `r = r + (w * f(kv))` in each part.
- **`D(k)`, the parts, the cubes, the shells, the tolerances, the tasks:** amendment 4's and amendment 5's,
  unchanged. The scalar field keeps one call a point: with the read on, the within-band term and the second-order
  term cancel at `q = 0` as before (gate G-D4a).
- **The line** gains `read=1 delta=<text> eps_bits=<bits> weight=<n> rplants=<n>` after `drop=`; without `--read` it
  prints the third driver's line.

## 2. Gate G-D4 (`engine/kernel/gate_hand1_drive4.mjs`)

Frame integrals unless said. `eps2 = exp(-0.02)` by its pinned bits; `C` is field 2, axis 0, `plants = 1`.

- **G-D4, the third driver.** Without `--read`, on `kernel.wasm`: the fourth driver prints the third's line, every
  bit pattern and count, in cases (ii), (iii) and (v) of gate G-D3's twin list.
- **G-D4t, the twin.** Driver on 1 and 4 threads and twin on 4, bit for bit on every bit pattern and count, with
  `--read 0.03 eps2`: (i) weight 0, field 0, `q = 0.05`, `tol = 7.5e-6`; (ii) weight 1, field 0, the same;
  (iii) weight 0, field 2, `q = 0.05`, `tol = 7.5e-6`, `--i0` given as zero bits; (iv) weight 1, `--i0`, field 2,
  `tol = 1.875e-5`; (v) weight 1, field 2, `q = 0.4`, `tol = 4.8e-4`, `--i0` given as zero bits.
- **G-D4a, the scalar field at `q = 0`.** `|f(k; 0)| <= 1e-12` at 4,096 drawn points on `beat_list` at each weight
  with `--read 0.03 eps2` (pointwise, the kernel).
- **G-D4b, the read off through the read's own path.** With `--read 0 <bits of 1.0>` every sum is `1 / (1 - z)`.
  On the frame, `C` at `q = 0.05`, `tol = 7.5e-6`, at each weight: `|E2 - 0.5| <= 2 tol`, and the difference from
  the third driver's value at most `2 tol`. On `beat_list`, blind, field 0 and field 2 along axis 0 at `q = 0.4`,
  `tol = 4.8e-4`, at each weight: the difference of `E2` from the third driver's at the same tolerance is at most
  `2 tol`; only the difference is printed.
- **P-D4, the keep applied along `n` as well.** `C` at `q = 0.05`, `tol = 7.5e-6`, `--read 0 eps2 --rplants 4`: every
  sum is `1 / (1 - eps2^2 z)`, and `E2` must leave `0.5` by more than `10 tol`.
- **P-D4b, a point of the rule left out.** The gate's own 64-point rule with its last point dropped, on one box
  of G-D4t (i): the box's value must differ from the driver's by more than `1e-12` of its size.

A red gate means no integral with the read on is taken for a stake.
