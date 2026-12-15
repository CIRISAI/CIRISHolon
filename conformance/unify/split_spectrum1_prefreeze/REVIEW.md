# SPLIT-SPECTRUM-1: the one review before freeze (fresh agent, model opus, 2026-12-14)

Reviewed: `SPLIT1_SPECTRUM_STAKE.md` at `a2c21831` (copy: `STAKE_DRAFT_as_reviewed.md`). Verdict: **FIX-THEN-FREEZE**.
No coupling or mass computed at or near the staked point.

1. NOTE: the boundary maps correctly into `spectrum::Soft`; `flow` runs from `Boundary.m_u`; the engine's `d[9]` is
   Lean's `betaTrilinear` (Martin's convention), so `A = -M` holds in it; S starts at zero and stays zero. FIX
   (G-BOUND): plant `a0 = +M` (Lean's own planted `A = M`); check the bottom and tau vertex sums too; say the gate
   reads its inputs back.
2. NOTE plus a gate: the spectrum's running and `flow_off` run the same two-loop MSSM between `Q` and `M_h`; they differ
   by (a) the spectrum keeping the gluino and squarks above `Q` (about `0.6 %` on `M_3(Q)`, reaching only line C near
   the cut edge) and (b) two integrators. Add G-CONS: `spectrum.state.inv` at `Q` against `flow_off` to `Q` (pure
   MSSM since `Q > T_SUSY`), bar `1e-9` relative; plant `two_loop_gauge: false` on the spectrum side. Write (a) into the
   regime. State `delta = 0`; print `delta_b`.
3. FAULT: tan beta 49.29 is HIGGS-1's joint root at `y_U = 1/sqrt 3` in the degenerate spectrum; importing it and
   solving `y_U` mixes regimes. Rule before freeze: (A) `y_U = 1/sqrt 3` fixed, tan beta from the tau on the split
   spectrum, jointly with `M`; or (B) as staked with a reason. Print the other beside; print `M_t`. FAULT: carry G-TAU
   on every solve (plant: the bracket narrowed). NOTE: state the iteration's start; a fixed `q_start` every pass; gate
   that `spectrum_from` converged before its 40-iteration cap (it returns at `it == 39` without error).
4. BLOCKER: at tree level `m_A^2 = c(s) M^2 - M_Z^2`; from the stake's printed `m_A` the CP-odd Higgs is tachyonic
   below about `264` GeV, so `spectrum_from` errs at `M = 200` and the bisection has no defined sign there. Fix: a
   fixed grid of 97 log-spaced points on `[200, 5000]`, each Ok or Err with the residual printed; ROOT-IN (exactly one
   sign change between adjacent Ok points, bisected 60 times inside that cell), ROOT-MANY (more than one; all roots
   printed and the lines read at each), ROOT-NONE (none). Add G-ROOT on the residual at the root, with a plant.
5. FAULT: G-TACHYON is circular (read at line M's output); make it a fixed gate point away from the staked one
   (`s = 1/2`, `M = 1000`) with a sure plant (`mhd2 = -10 M^2`). FAULT: G-TWIN's bar is borrowed from P-SPA, which
   measured something else, and sits at the staked point; make a true twin away from the point with a derived bar.
   FAULT: add G-EQ9 (HIGGS-1's control `109.8255`, `124.3610`; plant `1/6` for `1/12`) and G-CUT (3851, 3440; P-CUT).
6. Line M as in 4; line H: name the `m_t` (Eq. (8)'s from `top_mass_off`'s `M_t`), state the `x` definition
   (HIGGS-1's), print the stop soft splitting and that `ms = sqrt(m_t1 m_t2)` is the geometric-mean reading; H-OUT's
   `x > sqrt 6` cannot fire, harmless. W, S, C: one branch each; extend NOT-READ to ROOT-MANY or read each root.
7. `s`: say `split_free` leaves it underived and `1/3` is the staked convergent boundary; print `1/2`. `mu > 0` staked,
   `mu < 0` printed. Meeting scale `1.353e16` staked, `1.3529e16` printed. Rule tan beta against `y_U`. Finiteness also
   gives `B = -M`, which `PartnerScale.lean` does not carry: state `B` is not used and print the `B(Q)` symmetry
   breaking implies.
