# SPLIT-SPECTRUM-2 draft 3 review (fresh agent, model opus, 2026-12-15), of `ac35c9b2`

Verbatim in substance, as returned; the reviewer's checks were off the staked points. Verdict FIX-THEN-FREEZE; no blockers.

Source checks: Martin (6.5.25), (6.5.32) with `B = b/mu` give the stake's `dB/dt` exactly; (8.1.8) + (8.1.9) give `b_EW`;
`build` uses `m_t (A_t - mu/tb)`; G-BTWIN's closed form is right; `0.0253 = C_A / (4 pi x 8 pi)` is right.

1. [M] Line H's band never propagates to `M`, and the forecast contradicts the stake's own numbers: `r` moves by at least
   `0.097 ln 25 ~ 0.31` across the grid, monotonically, with `r(690)` near zero; a sign change is the expected outcome
   (ROOT-IN). The factor-2 band (`~0.067`) equals `d`'s change over a factor 2 in `M`, so a root fixes `M` only to about a
   factor 2 and outputs read there are unpriced (`1/alpha_em` moves `~0.9` per factor 2 against a 1 % bar of `1.28`). Fix:
   the root interval `{M : |d| <= delta_r}`; every output at both ends; correct the forecast.
2. [M] `delta_r` underspecified (what is held at `Q'`) and has no Err rule; the first review's two-loop and `Delta_b` parts
   dropped without a word. Fix: hold tan beta and offsets, re-evaluate `m_H^2`, `mu`, `B_run` at `Q'`; a refusing band is
   Err for WITHIN/FAR only; state the band is the scale variation alone.
3. [M] Line E is not "exactly as SPLIT-1 reads it" under the stake's words (`roots()` pairs consecutive Ok points across Err
   gaps; an Err midpoint still pushes a root); no replay gate. Fix: line E's rule verbatim as the code's; G-EREPLAY against
   `SCALE.txt` strings; plant `8 pi - Delta`; a DIFFERS branch; "replayed; reproduction, not a prediction".
4. [M] G-ROOT runs only after the read; no branch for a red G-ROOT. Fix: run G-ROOT/P-ROOT before the reads on line E's
   `Delta = 0` root; ROOT-UNRESOLVED at a red G-ROOT or a bisection meeting Err.
5. [M] Section 0 overstates `wall_symmetry`: it proves `10 10` forbidden at `s = 0` and allowed with some power of a
   charge-2 breaking (`∃ k`), not that its size is the breaking's; it says nothing about `b`; with `r10 = 0` the bilinear
   `H_u H_d` carries R-charge 0 and is allowed by unbroken `Z_4^R` like `m_H^2`. Fix: cite what the theorem gives; state
   `b`'s R-charge; reword sections 0 and 8 or name the derivation owed (87).
6. [S] G-QB's continuity clause has no plant of its own; closure must be an extra pass's residual; the `10^3` underived.
7. [S] tan beta still solved through `spectrum_from` (stopped at `1e-3`); state the path and bound; G-SPLIT1 on SPLIT-1's
   unchanged path.
8. [S] Row E has no branch at line E roots: add NOT-READ (line E solves it).
9. [S] G-BSTEP's, G-BMU's `1e-6 M`: tie to the target (`~1e-3 x b_EW/mu = 1.4e-6 M`); say why `1e-12 M` for G-ROOT.
10. [S] Known outcomes missing from the forecast: T-MISS (`M_t = 161.13`, `-6.6 %`), S near `+3.3 %`; move T's parenthetical.
11. [S] `M_h` clashes with the meeting scale: write `m_h`.
12. [N] Disclose that the factor-2 band was chosen knowing it swamps the target (HIGGS-2's convention mitigates).
13. [N] Line H's equivalence holds (a solution, up to tan beta and cot beta); all-Err falls to FAR, say so; print interior
    Err gaps across which `d` changes sign.
14. [N] The first review's fixes mostly landed (items 1, 2 not fully: see 1, 2, 4); the plants convict; cite the source's
    equation for `B = -M` in C80's source.

FIX-THEN-FREEZE
