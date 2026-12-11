# The HAND-1 integral driver (stage B), amendment 5: the scalar field's one call, the gate at the long tolerance, the cap of `--i0`

2026-12-11. Committed alone, before the third driver, its twin or its gate are committed and before gate G-D3 is
run. Amends `SPEC_HAND1_DRIVE_AMEND4.md` without modifying it.

## What has been seen since amendment 4

- The twin and the driver of amendment 4 were written and smoked on `frame_list`, gate G-D3 not run: driver on 1
  and 4 threads and twin on 4 agree on every bit pattern and count of the line in 5 cases. The control `C` at
  `q = 0.05`, `tol = 7.5e-6` reads `0.50000000030921532` (this driver) against `0.50000000000341815` (the second
  driver), `3.06e-10` apart.
- On the single frame every `E2` is `0` or `0.5` at every `q` (the second driver, `plants = 1, 2, 4, 8`, `q = 0.05`
  and `0.1`), so the control's `ID` is zero and its value is all `I0`.
- `--drop-shell 0` on `C` at `q = 0.05` misses by `5.389e-5`. That is `7.2 tol` at `tol = 7.5e-6`, under plant
  P-D3's bar of `10 tol`. Amendment 3's plant P-D2 was read at `tol = 4.8e-6 = 3e-5 q^2`, the long tolerance, where
  its miss of `5.468e-5` was `11.4 tol`; amendment 4 carried the `10` to a tolerance 100 times looser.
- Cost on `beat_list`, values hidden (`hand1_runs/DRIVE3_COST.txt`). Scalar, `q = 0.0125`, `tol = 3.515625e-7`:
  361,996,288 rule points, 0 capped, where the second driver stops at its cap of `2e9` with the exterior
  unfinished. Scalar, `q = 0.1`, `tol = 2.25e-5`: 173,348,864 points (the second driver at `3e-5`: 266.2M);
  with `--abig 0.45`: 180,129,792, no gain. Mode `--i0`, link `A_2`, `tol = 5.9e-7`: 576,067,584 points, 0 capped.
- Where the points go (`hand1_runs/DRIVE3_POINTWISE2.txt`, pointwise). In the bulk `D / q^2` is the same at `q = 0.1`
  and `0.0125` and has no kink or jump. The shells' points are in the two outer octaves (53.5M of 62.1M) and at the
  nodes `(0, +-pi/3, 0)` and `(0, 0, +-pi/3)` (9.1M each). Around the twelve on-axis nodes at `+-pi/3` and
  `+-2pi/3` the integrand at `r = 0.1` is 20 to 52 times its mean on 1 % to 4 % of a face. The ridges are lines that
  run from node to node: a climb of `|f|` from any point of one ends at an on-axis node or at an off-axis node
  `(+-theta, ..)`. Along them `|f| / q^2` is `3e3` to `2e4` against a median of `2`. They are the same at every `q`.
- The scalar field's `f(k; 0)` is zero to rounding (`2e-14`) at every point probed.
- The GPU's native point takes 2,000,000 points of `beat_list` in `0.283` to `0.382 s`, `5.2` to `7.1` million a
  second; the kernel on 16 threads takes `4.8` million (scalar) and `2.75` million (link).
- The second driver is taking stage 1's `trans` integrals at `q = 0.4, 0.2, 0.1, 0.05` on lists 0 and 1
  (`hand1_runs/stage1_d2_list0_trans.txt`, `stage1_d2_list1_trans.txt`). Their lines are stored. No value of `E2`,
  `Z_E`, `Z_B`, `Delta` or `L` on `beat_list` or `beat_rev_list` has been read or printed.

## 1. The scalar field: one call

For `field = 0` and no `--i0`: `D(k) = f(k; q_vec)`, one kernel call a point; a box that touches no cube is
`R = R(q)`; no `I0` is given and `E2 = d + 0.0`. This is `E2`'s own definition. It costs a third of the three-call
form, and its integrand is of order `q^2` as the three-call form's is.

## 2. Tolerances and caps for stage 1

- `I0` for a list and a link field is taken once, at `tol = 1.875e-8`: one quarter of `7.5e-8`, the smallest
  tolerance any `E2` of a link is read at in stage 1 (the long set at `q = 0.05`). Each link's `ID` is taken at
  three quarters of its own tolerance. The scalar field is taken at its own tolerance.
- Mode `--i0` runs with `max_evals = 10000000000` and `timeout 7200`. Forecast from the point seen and the second
  driver's law `tol^-0.44`: `576e6 * (5.9e-7 / 1.875e-8)^0.44 = 2.6e9` rule points; the cap is four times that, and
  the limit is twice `1e10` calls at the kernel's `2.75` million a second. Every other run keeps amendment 1's
  `2000000000` and `timeout 3000`; the cap counts rule points.
- Which driver takes which integral. `trans` at `q = 0.4, 0.2, 0.1, 0.05` and `long` at `q = 0.2`: the second
  driver. `trans` at `q = 0.025, 0.0125` and `long` at `q = 0.1, 0.05`: the third. Gate G-D3d compares the two
  on the beat where both reach.

## 3. Gate G-D3, whole (this section replaces amendment 4's section 6)

All integrals are on `frame_list` except G-D3d. `C` is field 2, axis 0, `plants = 1`. `I0(C)` is `--i0` at
`tol = 1.875e-8`; `I0(0)` is `--i0` for field 2 with `plants = 0` at the same tolerance. `tol_L = 7.5e-8` is the
long tolerance at `q = 0.05`.

- **G-D3, the twin.** Driver on 1 and 4 threads and twin on 1 and 4 threads, bit for bit on every bit pattern and
  count of the line, for: (i) `--i0`, field 2, `plants = 1`, `tol = 1.875e-6`; (ii) field 0, `q = 0.05`,
  `plants = 0`, `tol = 7.5e-6`; (iii) `C` at `q = 0.05`, `tol = 5.625e-6`, with `I0(C)`; (iv) field 2,
  `plants = 0`, `q = 0.05`, `tol = 5.625e-6`, with `I0(0)`; (v) `C` at `q = 0.4`, `tol = 3.6e-4`, with `I0(C)`.
- **G-D3a, zero by T1.** `|E2| <= 1e-12` on (ii) and (iv).
- **G-D3b, the same integral three ways.** `C` at `q = 0.4`, `0.05` and `0.0125`, each at `tol = 3e-3 q^2`: this
  driver (`I0(C)`, `ID` at `3 tol / 4`), the second driver and the plain driver, each pair within `tol`. And `C`
  at `q = 0.05` at `tol_L`: this driver (`ID` at `3 tol_L / 4`) and the second driver within `tol_L`.
- **G-D3c, the partition changes nothing.** `C` at `q = 0.05`, `tol = 7.5e-6`: `--abig 0.3` and `--abig 0.24`
  within `tol`.
- **G-D3d, the beat, blind.** On `beat_list` at `q = 0.1` on axis 0, `tol = 3e-5`: the scalar field at `tol`, and
  the link `A_2` with the list's `I0` of section 2 and `ID` at `3 tol / 4`, each against the second driver's line
  of stage 1 for the same integral: `|E2(third) - E2(second)| <= tol`. The gate prints the two differences and no
  value.
- **Plants.** P-D3: `C` at `q = 0.05` at `tol_L` with `--drop-shell 0` must miss the second driver's value at
  `tol_L` by more than `10 tol_L`. P-D3b: the same with `I0` left out must miss by more than `10 tol_L`. P-D3d: on
  the beat, the scalar field of G-D3d with `--drop-shell 1` must fail G-D3d's own bar, `tol`; the gate prints the
  difference and no value.

Nothing in `conformance/unify/HAND1_STAKE.md`, `HAND1_AMEND1.md` to `HAND1_AMEND4.md` or `engine/kernel/SPEC_HAND1.md`
changes. The integrand's bits are the kernel's; only the way the zone is added up is amended.
