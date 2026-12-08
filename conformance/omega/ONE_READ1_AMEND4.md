# ONE-READ-1, amendment 4: four places where the stake's text does not decide, and G0 (iii) at the floor's own size

Frozen 2026-12-07, committed alone on main before any tier read of ONE-READ-1. The stake (`ONE_READ1_STAKE.md`) and amendments 1,
2 (`025662c4`) and 3 (`e82d8d6b`) stand in every line this file does not replace. Each item says what the stake's text says, what
is fixed here, and why. **No value at a staked point was computed with any choice below.** Nothing else changes: no branch, no grid
point, no bar already read.

witness: one_class_read (`OneClass.lean`, for item 2: T1 and T2 hold for every member of the class whose Kraus operators are
diagonal in position and lie on one class of sites); read_mixture (Read: A3, the dilation in G0 (iii), for item 4)

misfits: M-PROVENANCE-OVERREACH, M-PLANT-OBS, M-PLANT-SECTOR. Each plant below is read on its gate's own carrier and is nonzero
there (its row says where). The file and line citations name bytes at a commit, not which build ran.

## What was seen when this was written

- The run plan's referee harnesses (`one_read1/RUN_PLAN.md`, `0672a4f6`) were run off the staked grid only
  (`one_read1/runplan_offgrid.txt`): `excess 17 0.4 0.7` with a three-point Richardson on `n x net` at 128, 256, 512 (item 3 replaces
  it); `share 50 1` on places 1 to 14; four `lane4` points at `h = 3/512`, 24 modes, among them a turn of `eps = 0.003` about
  `(1, -1, 0)/sqrt 2`. None of these points is on the stake's grid or a section 8 point.
- G0 (iii) as read: `L = 2` to `4`, worst `8.3e-17` against `1e-15` (`one_read1/g0.txt`). It has not been read at `L = 12`.
- The blind review of SPEC_S1X amendment 5 (`engine/kernel/s1x_amend5_prefreeze/REVIEW.md` on `kernel/s1x-build`), whose findings
  items 4 and the erratum below take up.

## 1. G6 (e): fourteen places

**The stake says** (section 6, G6 (e)): "`F_k(p) = cum_k(p)/Phi_k` at the 108 held modes and 13 places to G-THM's derived
`bar = 10 rem`". It names no list of 13.

**Fixed:** places 1 to 14, fourteen places. G6 (e) reproduces HELD-CHARGE-1's G-THM, whose frozen text reads "equals
`cum_k(p)/Phi_k` to `bar` at every place `1..14`" (`HELD_CHARGE1_STAKE.md`, line 134). "13 places" is a miscount: 13 is MS-1's count
in that record's results (`HELD_CHARGE1_RESULTS.md`, line 41). The source record governs. G-THM's bar is `max(2e-6, 10 rem)`
(`held_charge1.rs`, `bar_of`), and the harness (`one_read1 share`) reads it so.

## 2. Campaign 131 (i) and (ii): the window and the direction of the turn

**The stake says** (section 8): "(i) a width ramp `h_t = h (1 + eta t/T_b)`, `eta` in `{0.1, 0.5}`; (ii) a spin axis turned off the
diagonal by `epsilon t` per beat, `epsilon` in `{1e-3, 1e-2}`". It names neither `T_b` nor the direction of the turn.

**Fixed:**
- `T_b = 512`, the record's fit window (`moving_read::rates`: 512 beats, `rate_fit` over 64 to 512).
- The axis turns about `w = (1, -1, 0)/sqrt 2`, a direction across the diagonal: `n_t = R_w(epsilon t) (1, 1, 1)/sqrt 3`.
- **A reported control:** the same run with the turn about the second direction across the diagonal, `(1, 1, -2)/sqrt 6`, at
  `epsilon = 1e-2`. It is printed beside (ii) and decides no branch. The control fails if either untouched class reads above
  `3.543e-13` on the referee (`z_R` on the kernel and device) on any mode: that would contradict the hand reading below, and it is
  reported so.

**Why the direction cannot matter to the hand reading.** T1 and T2 need only that the read's Kraus operators are diagonal in
position and lie on one class of sites (`one_class_read`). Channel (a)'s Kraus operators are `P_on (x) f(s_n)`: the site factor
`P_on = |phi><phi|` carries the position, and the spin axis enters only the `2 x 2` factor. Turning `n` in any direction changes the
spin factor and leaves the site factor, so the operators stay diagonal in position and on the read's class of sites at every beat.
So (ii) leaves `Gamma_2 = Gamma_3 = 0` about any direction. The control makes that statement read and not assumed.

## 3. Section 8's excess: the record's own extrapolation

**The stake says** (section 8): "The excess per decay (floor 3) at every `(p, kappa, K)`, Richardson over the frame ladder". It
names no function.

**Fixed:** the banked record's own extrapolation, not a new one. The two-sector record extrapolates `lim n x net` with `bias_scan`'s
`a_lim` (`engine/crates/holon-baryo/src/two_sector.rs`, blob `e5435ed1`, line 197 for the field and line 229 for the arithmetic):
`f = n x net` on the last three rungs of `FRAME_LADDER` (128, 256, 512), `R = 2 f(n) - f(n/2)`, the value `R(512) = 2 f(512) -
f(256)`, its error `|R(512) - R(256)|`. This is the two-point form, the one TABLE 3 of `two_sector_walk.rs` reports ("A = lim n *
(final net asymmetry per decay) (Richardson, ladder 16..512)"). The harness's three-point form is replaced by it: `one_read1_baryo
excess` now prints `a_lim` from `bias_scan` itself and the same `R(512)` for the operator form and the dilated walk.

**A5 is not an extrapolation.** FRAME-DERIVE-1's A5 (`-4.390388e-9` against `+3.602721e-5`) is the net per decay at one rung,
`edges_tau(64)`, read by `two_sector_ticks` (`engine/crates/holon-baryo/examples/frame_derive.rs`, lines 86, 107 and 114). The harness
reproducing A5's banked values through the instrument order is G3's row, and it holds by construction: the carrier form
`apply_sector` is the instrument's order (amendment 1, 2a; `one_read1/records_sector.txt`).

## 4. G0 (iii) at the floor's own size, `L = 12`

**The stake says** (section 6, G0 (iii)): "`Channel::A` on a plane site equals `kraus(P_on s_n, 2 exp(-h) - 1)` within `1e-15`". It
names no `L`. The referee read it at `L = 2` to `4` and met it at `8.3e-17`. Amendment 2 (d1) cites G0 (iii) as floor 4's evidence;
floor 4 reads at `L = 12`, where `1e-15` is not derived.

**At `L = 2` to `4`, the frozen `1e-15` stands and stays.** It was read and met at `8.3e-17`. It was met there and not derived: the
derived bound below is `52 u = 5.8e-15` at `L = 4`. No change is made to a bar already read.

**Added: G0 (iii) at `L = 12`, a gate on the referee, read before any floor 4 read.**
- **The carrier.** `L = 12` (`n = 48`, `24` sites), V-C, place 0, the diagonal spin axis; `k` drawn uniform in `[0, 2 pi)^3`, the
  plane's `sigma` drawn uniform in `[0, 3L)`; `rho = G G^dag / tr` with `G`'s parts drawn uniform in `[-1/2, 1/2)`. 200 drawn states
  from the harness's generator (`Rng`, `one_read1.rs`), seed `0x0e_0e_ad_12`. Widths: draws `0, 4, 8, ...` at the record's
  `h = 2/512` exactly; the others drawn uniform in `[1/512, 4/512]`. None of it is a stake row's headline number.
- **The read.** One application of `Channel::A` (`Block::read`) against `one_read::apply(&kraus(P_on s_n, 2 exp(-h) - 1), rho)` on the
  same `rho`; `|difference|_F / |rho|_F` against the bar `B(n, h)` below; the largest ratio printed, with its median and the count of
  draws at the record's `h`.
- **The bar, derived.** Frobenius norm, per unit `|rho|_F`. `u = 2^-53`; `gamma_m = sqrt 2 (m + 2) u` (a complex inner product of
  length `m` rounds by at most `gamma_m` times the product of the absolute values); `c0 = 1 - sqrt(exp(-h))`,
  `s1 = sqrt(1 - exp(-h))` (by SPEC_S1X amendment 5's finding, `kraus`'s weights and `Block::read`'s `c`, `sqrt(2p)` in every bit for
  `h <= ln 2`); `sigma_n = |n_2| + (n_0^2 + n_1^2)^(1/2)`, the 2-norm bound of `|s_n|` (`1.394` on the diagonal); `|P| = |phi||phi|^T`
  with `| |phi| | = 1`, so `| |P| |_2 = 1`, and `| |A| |_2 <= sigma_n` for `A = P_on s_n`.
  - **`kraus`'s `apply` against exact arithmetic**, `E_K(n, h)`: `Y = K0 rho K0^dag` is two `n x n` products, each within
    `gamma_n |X| |Y|` entrywise, and `| |X| |Y| |_F <= | |X| |_2 |Y|_F`, so `2 gamma_n | |K0| |_2^2` with `| |K0| |_2 <= 1 + c0 sigma_n^2`;
    `Z = K1 rho K1^dag` gives `2 gamma_n s1^2 sigma_n^2`; `K0 = I - c0 A A` carries `A A`'s product and `A`'s and `K0`'s entry
    rounding, `c0 sigma_n^2 (gamma_n + 12 u)` in `K0`, entering `Y` twice through `| |K0| |_2`: `2 c0 sigma_n^2 (gamma_n + 12 u)(1 + c0
    sigma_n^2)`; `K1`'s entries and the final sum `Y + Z`, `20 u`.
    `E_K(n, h) = 2 gamma_n (1 + c0 sigma_n^2)^2 + 2 gamma_n s1^2 sigma_n^2 + 2 c0 sigma_n^2 (gamma_n + 12 u)(1 + c0 sigma_n^2) + 20 u`.
  - **`Block::read`'s Channel::A against exact arithmetic**, `B_I(n, h)`: its contractions `a = (phi^dag (x) I) rho` and
    `bm = rho (phi (x) I)` are inner products of length `n/2`, each within `gamma_{n/2} |rho|_F`; `M = a (phi (x) I)` adds
    `gamma_{n/2}`; `s M s` two `2 x 2` products, `2 gamma_2 sigma_n^2`; the update `rho - c (P rho + rho P) + P (c^2 M + 2p s M s) P` has
    one complex product per term (`sqrt 5 u` each) and two sums. With `tp = 2p = 1 - exp(-h)`:
    `B_I = 2 c (gamma_{n/2} + sqrt 5 u + u) + 2 c^2 gamma_{n/2} + tp (2 gamma_{n/2} + 2 gamma_2 sigma_n^2 + 2 u) + 2 sqrt 5 u (c^2 + tp
    sigma_n^2) + 2 u (1 + 2 c + c^2 + tp sigma_n^2)`. At `n = 48` and `h <= 4/512` it is at most `3.19 u` (`2.59 u` at `2/512`), so
    `B_I <= 4 u` on the gate's widths; this is SPEC_S1X amendment 5's `4 u` for `Block::read`, here derived.
  - **The bar:** `B(n, h) = E_K(n, h) + 4 u`, for `h` in `[0, 4/512]`. It is the reviewer's `E_R(n, h)` with the walk's `32 u`
    taken out (one application, no walk). At `L = 12`, `h = 2/512`: `B = 168 u = 1.87e-14`. At `h = 1/512`: `166.8 u`; at `4/512`:
    `171.0 u`. At `L = 4` (`n = 16`): `76 u`; at `L = 2` (`n = 8`): `52.9 u = 5.87e-15`.
- **The plant, A4-P1:** `kraus`'s weight `c0` taken as `c0 + 1e-9` in the `kraus` copy only (the instrument unchanged). It moves the
  result by `1e-9 (A A rho + rho A A)` to first order, and `A A = P_on` (`s_n^2 = I`), so the change is `1e-9 |P_on rho + rho P_on|_F
  >= 1e-9 sqrt 2 tr(P_on rho)` (derived: `|P_on rho + rho P_on|_F >= 2 |P_on rho P_on|_F >= sqrt 2 tr(P_on rho)` for `rho >= 0` and a
  rank-2 projector). For a drawn state `tr(P_on rho)` is of order `2/48`, so the landing is of order `6e-11` per unit, about `3,000`
  times `B`. It is stated here as derived and confirmed when the gate runs, every draw printed with its ratio. The plant fails if the
  gate stays green (largest ratio at most `1`); then G0 is FAULT. It is nonzero in the read's site sector on every drawn state:
  `tr(P_on rho) > 0` for a drawn full-rank `rho`, and the carrier is the 200 drawn states themselves.

**Amendment 2 (d1), corrected.** Where (d1) reads "The evidence for one read on floor 4 is G0 (iii) (Channel::A on a plane site
equals `kraus(P_on s_n, 2 e^-h - 1)` within `1e-15`) and the operator-form row G4-op below", it now reads: **the evidence for one
read on floor 4 at `L = 12` is G0 (iii) at `L = 12` within `B(n, h)` (this item), G4-op, and, on the lane, SPEC_S1X amendment 5's
XK6 within `E_R(n, h)`.** The "within `1e-15`" there is replaced by the derived bar.

## 5. The branches

G0 (iii) at `L = 12` is a gate of G0: red is FAULT, as every G0 row. Items 1 to 3 fix the harness of rows already in the stake and
add no gate. Item 2's control decides nothing.

## 6. Disclosure

- **An erratum in amendment 2 (d2), the bar unchanged.** (d2) takes `| |P| |_2 = (sum |phi_i|)^2 = 24`; that is the sum of `|P|`'s
  entries, and `| |P| |_2 = 1`. Its `| |K1| |_2 <= 2.09` and `K1` term `0.26 gamma` do not agree with each other. With the right norm
  the terms are `2 gamma (1 + c0 sigma^2)^2 = 2.015 gamma` and `2 gamma s1^2 sigma^2 = 0.015 gamma`, and one period's total is
  `200 u` at `n = 48`, `h = 2/512`, below the committed `E_R = 256 u`, which stands. The corrected derivation is item 4's `E_K`
  plus `4 u + 32 u`, and SPEC_S1X amendment 5, section 5. Found by that amendment's blind review.
- G9 under amendment 1's bar was put to the scheduler as this file was written; its value was not seen before this file was frozen.
- Nothing in this file was computed at a staked point. The values quoted are the record's and the derivation's.
