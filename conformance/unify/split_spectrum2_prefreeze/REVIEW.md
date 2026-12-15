# SPLIT-SPECTRUM-2 stake review (one fresh agent, model opus, 2026-12-15), of the draft at `b4e94ec4`

Verbatim in substance, as returned (numbered findings; the reviewer's checks were off the staked point: `y_U = 0.5` and
`0.45`, `1/alpha_U = 25`, `M_U = 2e16` GeV, `Q = 1300` GeV).

Checks against source: Martin's (6.5.32) is beta_b, (6.5.25) beta_mu; with `B = b/mu` they give exactly the stake's
`16 pi^2 dB/dt = 6 y_t^2 A_t + 6 y_b^2 A_b + 2 y_tau^2 A_tau + 6 g2^2 M2 + (6/5) g1^2 M1` (GUT-normalised `g1`, matching
the engine's `inv`). The engine's `d[9]` is (6.5.29) divided by `y_t` term for term. Martin's (8.1.8)-(8.1.9) use
`-b cot beta`, so `b > 0` and sign `B` = sign `mu`, matching `F_sigma`; `b_EW = (m_Hu^2 + m_Hd^2 + 2 mu^2) sin 2beta / 2`
is right. Boundary sign: in Martin's convention `A = -M` makes `dA_t/dt` vanish when the one-loop beta of `y_t` vanishes;
`B = -M` likewise solves `dB/dt = 0` when `gamma_Hu + gamma_Hd = 0`. G-BTWIN's formula is correct.

1. [B] Line M's outcome is decided by pieces the instrument omits. A root needs `B_run(Q)/M ~ 1.4e-3` (0.967/690); the B
   run nearly cancels the boundary (off-point: `Delta B = +1.08 M`, `+0.97 M`), so the read is a cancellation to `1e-3`.
   `dB/d ln q ~ -0.097 M` per e-fold at the low end: `Q` by a factor 2 moves `B` by `0.067 M` (about 46 GeV), against a
   target of about 1 GeV. Two-loop soft terms, one-loop tadpoles and Coleman-Weinberg, `Delta_b ~ 0.20` in `y_b`, the
   gluino kept in the running, `Delta = 0` each exceed `1.4e-3 M`. Fix: derive a band on `B_run(Q)/M` before the read
   (the `Q x {1/2, 2}` spread, the omitted two-loop size, `Delta_b`); branch on whether the target falls inside it, or
   restate line M as a read of `B_run(Q)/M` against its band; print `F` at `Q/2`, `2Q`.
2. [B] `F` is discontinuous in `M`: the `Q` fixed point stops at `|qn/q - 1| < 1e-3` and `build` runs at the stopped `q`,
   so `Q` jumps by up to `1e-3` in `ln Q`, moving `B` by about `1e-4 M` (7 % of the target); `integrate`'s step count is
   an integer. Bisection can land on a jump; G-ROOT's `1e-6` then fails with no outcome named; false sign changes are
   possible. Fix: settle `Q` to about `1e-12` or define `F` at a `Q` continuous in `M`; take `B` and `b_EW` at that `Q`;
   gate continuity; name the branch for a red G-ROOT.
3. [M] Both signs of `mu` on one line make ROOT-IN close to unreachable: one zero crossing of `B(Q)/M` gives a root of
   each sign, ROOT-MANY. Fix: a ROOT-PAIR branch, or stake one sign and print the other.
4. [M] No gate tests the new `B` code's Yukawa-trilinear terms; G-CONV certifies only `d[9]` against itself; G-BTWIN has
   Yukawas off. Fix: a twin of `B` from Martin's (6.5.25) and (6.5.32) coded literally as `mu` and `b`, Yukawas on, gate
   `b/mu` against `B`, plant `6 y_t^2 A_t -> 3 y_t^2 A_t`; a written convention table for `A`, `M_a`, `mu`, `b`, `B`
   citing (8.1.8) and the stop off-diagonal `m_t (A_t - mu cot beta)`, with a gate (plant `+mu/tan beta`).
5. [M] Bars underived: G-CONV's `1e-4`; G-BSTEP's relative bar on a near-zero `B(Q)` (bound `|Delta B| <= eps M`);
   G-ROOT's `1e-6 b_EW` (tie to continuity).
6. [M] The forecast's arithmetic is off by about five: the rate grows to about `-15 M / 16 pi^2` at low scales; off-point
   `Delta B ~ +1.0 M`, so `B(Q) ~ 0`, not `-0.8 M`. Fix: correct or drop.
7. [M] The ruling leaves a matching gap: the light doublet's `B` and `mu` come from doublet-triplet splitting; holding the
   light doublet's `B` at `-M` at `M_h` with no threshold is a matching statement. Fix: state the regime; print
   `B_0 = -M (1 +- delta)` with `delta` from the `C_A / 2 pi` scale.
8. [S] The B integration scheme is underspecified (`flow` uses `h = Delta t / n`). Fix: integrate `B` in the same RK4 or
   state the node grid.
9. [S] The Err rule: count sign changes only between grid neighbours both Ok; a bisection that meets Err ends the cell as a
   named non-root.
10. [S] Line T's 1 % bar is not derived and T does not read `M` (`M_t = 161.1334` at every `M` in SPLIT-1); line E's 1 %
    is wide against `1/alpha_em`'s spread. Fix: derive or cite; say T does not depend on `M`.
11. [N] G-BEW is self-consistent by construction (a regression gate). 12. [N] The other plants convict; conventions agree.

FIX-THEN-FREEZE
