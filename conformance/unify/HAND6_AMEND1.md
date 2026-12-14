# HAND-6 amendment 1: gate G-Z1's bar read on the mode's scale

Committed alone, before any rerun of the gate it states. It changes no outcome cell of the frozen stake
(`HAND6_STAKE.md`), no other gate, no branch and the read. The research lead's ruling of 2026-12-13, given on the
numbers below: the fault is in the bar, which measured each combination's error against that combination's own `|S|`.

**Seen when this was written.** The stake, `SPEC_HAND6_DRIVE.md` and its amendment 1, and the records
`hand6_runs/G_ZT_cpu.txt`, `G_ZT_cpu_amend1.txt`, `JET_CHECK.txt`, `G_Z0.txt` and `G_Z1.txt`. From `G_Z1.txt`, as
differences only (no value of an integral exists yet):

1. G-Z1 as staked, `1e-7 (1 + |S_c|)` on each combination `c` (each as its term of `S`, `T / 6`), read RED at
   `λ = 1` and `0.82`. The worst is `2.84e-6` (mode 1051 on the sphere `|k| = 0.01`, the link `A_2` along `e_2`). The
   red set at `λ = 1`: the three spheres about the origin, `|k| = 0.01, 0.003, 0.001`, with 35, 42 and 38 combinations
   above the bar, and 10 combinations at the near-closings. The 1,000 uniform modes are within `1.0e-8`.
2. The instrument falls onto the referee's jet as `h^4`. At the worst mode it is `4.6e-5`, `2.8e-6` and `1.8e-7` at the
   steps `2h`, `h` and `h/2`, and `-1.9e-9` at `h/4`. The jet is right; the remainder is the Richardson pair's.
3. Measured against the mode's largest `|S|`, the error is `1.28e-8`, `1.35e-8` and `1.31e-8` on the three spheres and
   `8.4e-9` at the near-closings. The stake forecast `1.5e-8` relative near the origin (review, item 6). On the spheres
   a combination near the zero of its angular form `f_{j,a}(n)` is up to 220 times smaller than the mode's largest,
   and the per-combination bar divides by that small value.
4. The plants on the same run, on the mode's scale: P-Z1 (one-sided) `3.08e-5` on the uniform modes and `2.97e-4` on
   the sphere `|k| = 0.001`; P-Z1b (`phi1` without `z^2`) `6.98e-2` on the uniform modes and `1.40e-3` at the
   near-closings. Per combination they read `6.0e-2` and `0.33`.

## 1. The restated bar

At each mode `k`, with `S_c(k)` the referee's jet for the twelve combinations `c` (each as its term of `S`):

`max_c |S_inst,c(k) - S_jet,c(k)| <= 1e-7 (1 + max_c |S_jet,c(k)|)`.

The scale is what a quadrature weighs. The read integrates `S_{j,a}`, a sum of two combinations, against `d^3 k`, and
an error of `ε` times the mode's largest combination moves the integral by at most `ε` times the integral of
`max_c |S_c|`. The Richardson pair's remainder is `O((h / |k|)^4)` times the mode's scale, `|k|^-3` near the origin,
and does not shrink where one combination crosses zero. The stake's bar on the per-mode scale is the stake's own
forecast (item 3) with a factor of about 7 to spare.

## 2. The plants under the restated bar

- **P-Z1** (stake section 4) fails by at least `1e-4 (1 + max_c |S_c|)` at some mode. The planted one-sided difference
  adds the odd part `[I(k; h e) - I(k; -h e)] / h^2`, of order `1 / h` against `S`'s `1`. That is `3.1e-5` of the scale
  on the uniform modes and `3.0e-4` on the origin's spheres (item 4): 3,000 times the restated bar. The stake's
  "above `1e-3 (1 + |S|)`" was per combination and is restated here on the mode's scale.
- **P-Z1b** (stake section 4) fails by at least `1e-3 (1 + max_c |S_c|)` at some mode. The dropped `(∂_e m)^2 / 24`
  enters each of `E`'s divided differences, `0.125` at `|∂_e m| = 1.732` against the link combinations' `O(1)` values
  away from the origin, and is `7.0e-2` of the scale on the uniform modes (item 4).
- **P-Z1c (new),** the plant the per-combination form would have caught and the restated bar must still catch: one
  combination's coefficient wrong at ten times the bar. In the instrument the scalar's combination along `e_0`,
  `T[0][0]`, is multiplied by `1 + 1e-6`, every other combination kept. Its error at a mode is `1e-6 |S_{φ,0}(k)|`. On
  the origin's spheres every combination's angular form is `O(1)` and the scalar's along `e_0` reaches the mode's
  largest in some direction, so the error reaches `1e-6 |S| / (1 + |S|) = 1e-6` of the scale, against `1e-7`.
  **G-Z1 must fail, above `2e-7 (1 + max_c |S_c|)` at some mode.** On the uniform modes the error is
  `1e-6 |S_{φ,0}| / (1 + max_c |S_c|)`, below the bar where `|S| <= 0.1`. The plant is caught on the origin's spheres,
  the sector it acts on: the instrument's `S` at the scale where the read's weight is largest.

Nothing else changes. G-Z1 is rerun with its three plants at each strength read, and the record states both forms:
the restated bar, which decides the gate, and the per-combination numbers beside it.

misfits: M-PLANT-OBS (each plant names G-Z1 and its failing number), M-PLANT-SECTOR (each plant is nonzero in the
sector it acts on: P-Z1 and P-Z1c in the instrument's `S`, P-Z1b in the referee's jet), M-BAR-FROM-THE-READ (the bar's
scale is the referee's jet at the same mode and the stake's forecast; no value of the read exists), M-VOLUME-SCALE
(the grid samples the continuum zone; nothing here scales with a volume), M-DEVICE-CLASS (G-Z1 is read on the host on
the certified point; the device is bit for bit with it by G-DWg).

The regime of every number here: `λ = 1` and `0.82`, the step rule `h = min (|k|_T / 64, 2^-10)`, the Richardson
pair at `h` and `h / 2`, the 1,400 modes of the stake's LCG with seed `0x4836_2026`.

witness: `CIRISHolon.ConeCount.origin_cancels` (the origin's form `f_{j,a}`, mean zero on the sphere: each
combination crosses zero on it, which is item 3), `CIRISHolon.StraightLine.step2_three_frames_one_beat`.
