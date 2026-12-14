# COUNT-1: light's own price under the one count

2026-12-12. Draft, committed alone before its one review and before any code. Campaign 44.

## 0. The spine and the record, read first

- **The count.** Of the 1,024 counts of the beat's ten node orbits exactly four give light no logarithm: none, the
  origin, the eight corners, both (`ConeCount.zero_counts`, exact; every other count at least `0.0022` away,
  `ConeCount.exclusion_certified`). The cell's measured band admits one cone per field and excludes 8 and 9
  (`CELL1_RESULTS.md`). So each field counts the origin's cone. The zero logarithm is proved; this stake does not
  test it (it is gate G-C2, an instrument check).
- **The electron under the same count.** The electron's price `X_F = 0.0205139` was read with light held to its
  first band, which holds only the origin (`LORENTZ3C_ROUTE_R.md`). Its `ln 3` comes from the six points
  `±(2π/3) e_a`, which are the origin's copies along each axis (`AxisCopies.six_are_copies`, `axis_beat`): the
  electron's line reaches them through a whole period of the axis walk. The electron's side of the count is on the
  record.
- **Light's side.** Light's one-loop response over the whole zone carries `L = -1.845477` from the 35 other cones
  (`HAND1_AMEND1.md`). Under the count, light's pair is held to the same first band. Read in the pair's momentum
  `k`, light's first band is the region `G` where the electron's phase is below a quarter turn: `s(k) > 0` from the
  origin out to the first zero of `s` on each ray, `s` the beat's scalar part (`OrderBlind.beat`). It holds the
  origin and no other node, its radius is `0.5236` to `0.5328`, its volume `F / 8 = 0.619960397625` (route R's
  `4.959683181`, the first band in the photon's momentum `l = 2 k`).
- **The read is off.** The count replaces the read; no read strength enters (`HAND2_NOTE.md` is not used).
- **No value of light's price under the count exists.** Stage 1 of HAND-1 (the whole zone) is running and is not
  read here.

## 1. The question

**Under the one count, is light's own one-loop deficit the electron's `X_F`?** If it is, the electron and light have
one one-loop deficit on the beat, with nothing set: the term campaign 44 owes.

## 2. Definitions

- **Lists, fields, vacuum, `E2`.** As `HAND1_STAKE.md` section 2: `beat_list()` (list 0, staked), `beat_rev_list()`
  (list 1, G-C4), fields `0` (the scalar `Phi`) and `1, 2, 3` (the links `A_0, A_1, A_2`), the lower band filled,
  `N_f = 3`.
- **The integrand.** `D(k) = (f(k; q) + f(k; -q)) / 2 - f(k; 0)`, `f` the HAND-1 stage A kernel's `h1_eval_args`
  (`SPEC_HAND1_DRIVE_AMEND4.md` section 1), real part.
- **The region `G`.** `k = r n` with `0 <= r < r_f(n)`, `r_f(n)` the first zero of `s(r n)` for `r > 0`, found by
  scanning `r` in steps of `0.005` from `0` and bisecting to `1e-15`.
- **`E2_G[field, q e_j] = (2π)^-3 Int_G D(k) d^3 k`.** `Z_E^(j) = -E2_G[Phi, q e_j] / (N_f q^2)`,
  `Z_B^(c) = +E2_G[A_a, q e_j] / (N_f q^2)`, `Delta(q; j, a) = Z_E^(a) - Z_B^(c)`, `{a, j, c}` the three axes.
- **The points.** `q = 0.2, 0.1, 0.05, 0.025, 0.0125, 0.00625` along `e_j`. Fit `D0 + D2 q^2 + D2l q^2 ln q +
  L ln(1 / q)` on all 6 and on the smallest 5. **`delta_G(j; a) = D0 / 2`** from the 6-point fit. Polarisations
  `delta_plus`, `delta_minus` and their mean `delta_G` as `HAND1_STAKE.md`.
- **The quadrature.** `G` is the cube `C = [-0.3, 0.3]^3` (inside `G`: `0.3 sqrt 3 = 0.5196 < 0.5236`) and the shell
  `G \ C`.
  - On `C`: adaptive. `8^3` top boxes; on a box, the 4-point Gauss product rule against the sum of its 8 children's;
    a box is accepted when the difference is at most its share `T (2π)^3 / 512` of the tolerance, scaled by the
    box's volume fraction of its top box, else split, to depth 22. The singular centres `0`, `±q e_j` lie in `C` for
    every `q`.
  - On `G \ C`: for each face of `C`, `x = t (0.3, 0.3 u, 0.3 v)` (axes permuted), `u, v` in `[-1, 1]` on `P x P`
    panels of `g`-point Gauss, `t` from `1` to `r_f(n) / (0.3 |(1, u, v)|)` on `P_t` panels of `g`-point Gauss,
    `d^3 x = 0.027 t^2 dt du dv`. Resolution 1: `P = 4, P_t = 2, g = 8`; resolution 2: `P = 6, P_t = 3, g = 10`. No
    node and no singular centre lies in `G \ C` (the nearest node, `(π/3) e_a`, is `0.51` beyond the region's edge
    plus `q`).
  - Sums are taken in box and point order, independent of the thread count.
- **The instrument's noise.** `N_G = 3 max(|D0(T, res 2) - D0(T2, res 1)|, |D0(6 points) - D0(5 points)|) / 2`, the
  largest over the 6 pairs `(j, a)`, `T = 1e-10`, `T2 = 1e-9`.
- **The bar.** `b = 2e-5`, `0.1 %` of `X_F`. The electron's side carries the spread between its sixth resolution and
  its closed form, `5e-7`; G-C3 holds light's side to `b / 3`; together they are under `b / 2.9`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** The HAND-1 stage A hand-written WebAssembly kernel, unchanged (`pins_hand1.json`, certified bit for
bit against the Rust referee `pol_integrand_l`). The host is a new Node driver `engine/kernel/count1_drive.mjs`; its
Rust twin `count1_ref` (an example of `holon-unify`) takes the same sums with `pol_integrand_l` in the same order.

- **G-C0, the kernel.** `gate_hand1.mjs` green on the kernel bytes the driver loads (`0` differing points).
- **G-C1, the region.** (a) The driver's `s(k)` against the referee's walk matrix at 4,096 points (`seed
  0x4331_2026`) within `1e-14`. (b) The region's volume from the quadrature with `D = 1` is `0.619960397625` within
  `1e-8` at resolution 2. (c) `r_f` at the 6 axis directions is `π / 6` within `1e-13`.
- **G-C2, one cone (the count's check).** `|L| / 2 <= b / ln(1 / 0.00625) = 3.94e-6` for every pair `(j, a)`.
  Proved by `ConeCount.origin_cancels`; red means the instrument is wrong.
- **G-C3, resolution.** `N_G <= b / 3 = 6.7e-6`.
- **G-C4, the reversed beat.** `delta_G(j; a)` on `beat_rev_list()` equals the forward beat's within `2e-6`.
- **G-C5, the axes.** Within each polarisation the 3 values over `j` agree within `b / 3`.
- **G-C6, the twin.** At resolution 1, tolerance `T2`, on the line `(Phi, e_0, q = 0.05)`, the driver's `E2_G` equals
  `count1_ref`'s bit for bit.

## 4. Plants (each must turn its gate red; each is nonzero in the sector the plant acts on)

- **P-C1:** `r_f` multiplied by `1.02`. G-C1 (b) must fail.
- **P-C2:** a synthetic `ln(1 / q) / (12 π^2)` added to `Z_E` only. G-C2 must fail.
- **P-C3:** `T2` set to `1e-4`. G-C3 must fail.
- **P-C4:** in the forward run only, the field on axis `a` read with the vertices of axis `a + 1` (kernel plant bit
  `0x04`). G-C4 must fail.
- **P-C5:** `delta_plus` on 1 axis moved by `1e-4`. G-C5 must fail.
- **P-C6:** the twin's sum taken in reverse point order. G-C6 must fail.

## 5. Outcomes: exactly one, taken in this order

1. **NOT READ.** A gate is red or a plant is not caught.
2. **TWO.** `|delta_plus - delta_minus| > b`: light's two polarisations have two prices. Both are reported.
3. Otherwise the cell `delta_G` lies in (`X_B = 0.0247356`, the electron's band part):

| cell | name | reading |
|---|---|---|
| below `-b` | **AWAY** | light is sped up under the count |
| `-b` to `b` | **STILL** | light is not slowed under the count; the electron's price stands whole |
| above `b`, below `X_F - b` | **PART** | light takes a share of the price |
| `X_F - b` to `X_F + b` | **ONE-SPEED** | one one-loop deficit for the electron and light, nothing set |
| above `X_F + b`, below `X_B - b` | **BETWEEN** | between the price and its band part |
| `X_B - b` to `X_B + b` | **BAND** | light's deficit is the electron's band part |
| above `X_B + b` | **OVER** | light is slowed more than the electron's band part |

## 6. What each outcome states

- The cell ONE-SPEED states that under the one count the electron's and light's one-loop deficits are one number: the
  term campaign 44 owes, derived with nothing set. The row "one top speed" goes to the research lead with this record.
- The cells STILL, PART, BETWEEN, BAND, OVER and AWAY each state light's price under the count as a number against `X_F`; the
  count stands (it is proved), and what gives one speed is read from the difference, `X_F - delta_G`, as a
  finding about the count's next projection (the cell's per-cone weight, COUNT-2).
- The outcome TWO states that the count splits light's polarisations.
- No outcome changes `ConeCount` or `AxisCopies`, which are proved.

## 7. The count's other projections

- **The electron's price**, reading 2, is on the record: route R under the same first band, with its `ln 3` at the
  origin's axis copies (`AxisCopies.lean`).
- **The beat's per-cone weight for the cell**, reading 3, is COUNT-2, staked separately against the measured `1.08`
  to `1.24` of the step over three.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-LOOP-BLIND, M-BAR-FROM-THE-READ, M-SPINE-UNREAD.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is nonzero in the sector the plant acts on (section 4).
- M-LOOP-BLIND: the one-loop response is HAND-1's integrand, unchanged; only the region is new.
- M-BAR-FROM-THE-READ: `b` is HAND-1's, from `X_F`, fixed before any value of `delta_G` exists.
- M-SPINE-UNREAD: section 0 reads `ConeCount`, `AxisCopies` and the beat's alike axes.

witness: `CIRISHolon.ConeCount.zero_counts`, `CIRISHolon.AxisCopies.six_are_copies`, `CIRISHolon.StraightLine.beat_axes_alike`.
