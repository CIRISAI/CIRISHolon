# JOIN-RATE-2, the one adversarial review of the draft `5513e0cb`

Reviewer: a fresh agent (model opus), read-only; numerical checks at the gate points only. Its findings, condensed by
the drafter; each is answered in the frozen stake's "What the review changed".

1. "Complete leading order with no expansion in `G`" contradicts itself: the leading order is the `G -> 0` coefficient
   (Eq. 58); the direct integral behind (60) holds "a partial inclusion of higher order effects". The object's choices
   (full `Sigma^A`, gauge-dependent, Feynman gauge unnamed; HTL `Sigma^H` at hard `k`; massless external lines; Eq. 40
   without `Pi^H`; tree vertex) each move the rate by order one at `G ~ 6`. Fix: name the object as what it is.
2. The collinear piece is GGS's estimate (Eqs. 92 to 96: the factors 1/2 and 1/4, 15 %), not a complete leading order;
   the multiplicity factor changes with `H_d`, the higgsino and the mirror. Fix: call it GGS's Eq. (94) estimate; rule
   its factors.
3. Double counting: the timelike pole region of (44) holds `R <-> l phi` with a massive `R`; the LPM piece counts 1<->2
   again. Fix: subtract, or rule it kept and say so.
4. `e = m_D / (pi T)` is chosen, not derived; the `pi` has no source; GGS's own estimator `0.2 G / 0.3` passes 1 for
   `G > 1.5`; under `m_D / T` the lower multiplier is negative; no rule for `e >= 1`; the width came after JOIN-PRODUCT-1's
   read. Fix: state `e` as a ruling; print line P under `m_D / (pi T)`, `m_D / T` and the `G`-rule; a branch for `e >= 1`.
5. Exactly one branch needs (a) `m(y) y^2` increasing, (b) `m_t` monotone in tan beta, (c) a rule for the closure's
   `Err`. Fix: gates with plants; route each `Err`.
6. Line B dropped: the rulings move the multiplier by more than `e`. Fix: carry line B or rename the branches "decided
   under" the rulings.
7. `V` calls `fe` internally (`join_product1.rs:17`): replacing `fe` everywhere collapses `fe_full(G_R) + V` back to the
   fit. Fix: `V := -2 x 7.72e-4 g1^2` (Eq. 80) explicitly.
8. One `kappa_phi` for every S-term channel: the mirrors exchange a higgsino, not `H_d`; `hc` unruled; `c_B` garbled.
   Fix: `kappa_phi` on the `H_d` channel only; mirrors and `hc` at (41). R-PI's content checks: `a_F` from the
   gaugino-higgsino loop is `2 g^2 C2 = G_l`.
9. R-COLL: the counts `4.5`, `5.5` and `m_Hd` are right; the heavy states enter `m_l`, `m_Hd` but not `m_D`, `m'_D` or
   `e`; with `m_D = 1.5 T` and `M_U = 1.105 T*` the heavy vectors are lighter than the screening scale and R-HEAVY's
   reason fails at that scale. Fix: a ruling for each.
10. The LPM core checks (Riccati exact for `z = g' / (b g)`, `g = b^2 h`; `int Re p.f = Im z(0) / (pi beta)`); `M_eff^2`
    follows ABB (A.5) with `+ k p m_phi^2`, GGS Eq. (87) prints `-`. Missing: the definition of `z`, the start at
    `b = 30`, the `p_parallel` range and continuation, the `k` range of `Phi`.
11. P-LPM's failing number is wrong (with `K = 0`, `Im z = 0` where `M_eff^2 > 0`). Fix: a plant with a computable
    number.
12. Tolerances: G-LPM's `0.3e-4` is not derived (two printed figures and interpolation give about `0.06e-4`; BB's
    couplings are not GGS's Table 1); G-FE's half-spread (`7.9` to `8.8 %`) cannot catch a wrong `Sigma^H` or a dropped
    `I0`. Fix: about `0.5 %`; plants `I0 := 0`, `Sigma^H := 0`; breakpoints at `k0 = +-K`.
13. Labels: `G T^2 / 16` is the HTL mass, `m_inf^2 = G T^2 / 8`; the calculation page and JOIN-PRODUCT-1 line 48 mislabel.
14. The transcription of Eq. (44) checks factor by factor: `1 / (32 pi^4)`, `4 N.p / D`, the `k0` intervals, the sign.
15. Regimes to state: `4.83e-3`, `F_coup`, `7.71e-4`, `1.32e-3`, `e`; "decided with the ruled error" in every row.

Verdict: do not freeze; freeze after fixes to items 1 to 7, 10 and 12, in one pass.
