# NU-PASS-2 stake review (one adversarial review, a fresh agent, model opus, 2026-12-14)

Draft reviewed: `NU_PASS2_STAKE.md` at b1b6eac5 (copied here as `STAKE_DRAFT_before_review.md`). The reviewer's numerical
checks were made off the staked point (other line lengths, centres, widths `s = pi/6, 0.5236`, strengths `h = 0.3, 0.01,
0.003`, momentum `q* = 0.817`) in its own model of lane L. Verdict: **do not freeze**, ten findings.

1. DL's normalisation off by 2: `D` already carries the sublattice `1/2` and `sum_t w_t = D`, so `N = Q/(2D) = p` at first
   order and DL would fire NOT-G-LAW on a correct instrument (off point `N/2p = 0.490` at `h = 0.01`). Fix: `N = Q / D`;
   P3N's bar `z_Q (1/D_w + 1/D_a) = 3.9248 z_Q`.
2. G-EDGE and G-TRACE go red on the first orbit's with member: `s_n` (`n_y = 0`) anticommutes with `sigma_y`, so K1 turns the
   comoving member's read share into left-movers at exactly `-1`, which reach the left end within 144 frames (off point
   `5e-3` within 8 cells, `Tr rho_T = 0.860` at `h = 0.3`). The left end cannot move any read (light cone). Fix: G-EDGE's
   left end exempt for that member with the light-cone argument written; its G-TRACE at `h = 0` only.
3. P1 reads the packet width and the window, and its outcome is computable: the with member's comoving site gives
   `Q_with = w_0 (1 - (1 - 2p)^T)`, `w_0 = 0.1108` at `s = pi/8`; the against member's K1 output turns to `+1` and rides the
   plane, roughly doubling its pass. At the staked point: P1-W `0.111` against about `0.25` (AGAINST), P1-R `0.0477` against
   about `9.8e-4` (WITH). Fix: disclose and drop the forecast, or redesign.
4. P3-R is in effect already seen (its deviation from first order is inside DL's scale, and the disclosed free sums fix its
   sign). Fix: label it a check of the instrument beside DL.
5. DL's bar is not a bound (K0's change has trace norm about `2c w^(1/2)`); off point the deviation is `0.41` of the bar's
   formula at `h = 0.01` and `0.003`. Fix: restate the bar as the first-order depletion scale with that support.
6. G-RING's bar is lane R's; lane L's `F` sums `n^2` entries of a flat plane wave: `z_G,L = 1.9243 n^2 eps / F_min =
   3.50e-12`. Fix: bar `z_G,L + z_G,R = 3.56e-12`; `Delta_3` against A4's `-8.442279e-11` within twice that plus the printed
   precision.
7. The band rule's degeneracy test needs a tolerance: at `m = 160, 320, 480` on block `(0, 0)` `B` is the identity only to
   `1e-16`. Fix: `|B - (tr B / 2) 1|_max <= 16 eps` copies the neighbour; pin the index (`mod 640`).
8. Geometry correct as staked (plane's last site 558; read pieces cannot reach the right end).
9. The other bars and plants recompute and convict.
10. Missing for the open question: P3N is a dwell-normalised take, not a per-frame rate comparable with A4's periodic `G`.
    Fix: print beside each member's `-ln(1 - W)` over its frames of contact, and the plane weight in the flipped spin sector.

Every finding is applied in the frozen stake in one pass.
