# HAND-8 stake: the adversarial review of the draft at 9604edba

A fresh reviewer (Opus), 2026-12-14, numerical checks off the staked point (no `d`, no price, no zone integral of the
carrier under F3 or F5). Its text, as returned.

**Verdict: FIX THEN FREEZE.** The stake's core is sound on my own checks, but F3's vertex makes the mass non-Hermitian
(item 1), and several HAND-6 gate numbers do not transfer by reference (item 2).

**Verified (with my own calculations)**

- **K_b is forced.** After a width-zero read along `n = (1,1,1)/√3` the kept spin is exactly `|n⟩`, so the next hop on
  any axis has `s^2 = (n·a)^2 = 1/3` and `hop_keep` gives `r_s = 1 - p_s`; each factor is `>= 1/3`, so `K_b ∈ [0,1)`. As
  a number at a mode the product commutes; the time order matters only for the operator with the link (item 1).
- **F4's exclusion is right.** On `beat_list`, each axis has four `tw = 1` hops and one `tw = 2`, so `Σ tw^2 = 8`,
  `G ≈ 4|k|^2`, `K_b ≈ (4/3)|k|^2`; the referee's `filled()` has `cos Φ = s cos m`; HAND-6 records the origin's gap
  `3|k|` a beat. Speed `sqrt(9 + 4/3)/3 = 1.0715` cells a frame.
- **F1, F2 NOT DEFINED.** `K > 1` share is `0.98723` on a midpoint `96^3` grid (`0.98710` endpoint).
- **F5's vertices are exact and reduce to HAND-5's.** On a 1D ring (`L = 48, 64`), a single `tw = 1` and `tw = 2` hop
  with one midpoint phase, `g(H^A)` by eigendecomposition: the stake's `m1` matches with ratio `1.000000` at every
  `(p, l)` tried; `m2` at the constant ratio `2.000000`, the same convention factor HAND-5's linear `m2` carries. The
  link along one hop's orbit is pure gauge. On the linear form both reduce exactly to SPEC_HAND5 §3.3
  (`-mlam Σ tw sin(tw c)`, `mlam Σ tw^2 cos(tw p)`) at every `l`. The E2 structure (`ed2'(m)·m2(l,p) + Σ± ed2·m1·m1`)
  is the second-order Daleckii–Krein formula for any Hermitian mass operator, so it stays right with an `l`-dependent
  `m2`.
- F5 node values, F3 half-gaps, F5 closings `0.906472`, `0.953200` and "none at `λ = 1`" check, except the corner
  (item 3). No forbidden words.

**Items**

1. **BLOCKER: F3's ordered-product vertex is not Hermitian.** With the link across `a`, the axis-`a` factor depends on
   `x_b` through `A` and the axis-`b` factors depend on `p_b`; they do not commute. The stake's `m1_a(l, p)` puts the
   later factors at `p + l`; the reverse vertex `m1_a(-l, p + l)` puts them at `p`. At a random point with
   `l = (0.7, 0.4, -0.3)`: `-2.960e-4` vs `-2.097e-4`; Hermiticity needs them equal. `E = mix(m/2)` is then not
   unitary on the loop; HAND-5's out and back legs stop being adjoints; G-Z7's identity and `beat_contracts` are
   unsupported. P-M3 works only because of this defect. Separately, F3's operator is not `1 - exp(-F5)` (F5 is
   `Σ_s g_s(T_s^A)`, F3 a time-ordered product): two link prescriptions for one read. And the time order is not settled
   (SPEC_HAND5_ELECTRON numbers the list in matrix order, entries `0..5` at time 2; "the first sub-step acting first" is
   ambiguous against `beat_list`). **Fix:** either (a) define `F3^A = 1 - exp(-Γ^A)` with `Γ^A` F5's Hermitian operator;
   vertices by divided differences of `f(x) = 1 - e^{-x}`, no order: `m1^{F3} = f[Γ_p, Γ_{p+l}] · m1^{F5}`,
   `m2^{F3} = f'(Γ_p)·m2^{F5} + Σ± f[Γ_p, Γ_p, Γ_{p±l}] · m1^{F5}(∓l, p±l) · m1^{F5}(±l, p)` (HAND-5's normalisation);
   replace P-M3 with a plant that drops the pair term. Or (b) rule that the forced keep operator is `M†M`,
   `M = Π a_s(T_s^A)`, `a_s = cos θ - i s sin θ`, and take F3 and F5 both as functions of it. State the choice and its
   spine theorem.
2. **MAJOR: HAND-6's gates "by reference" carry F0-specific numbers.** G-Z0 requires the referee to reproduce "the
   survey's `0.11104` and `0.0687`", which are F0's; F3 and F5 have no survey (section 7, "Not seen"). G-Z0's ridge clause
   needs the bound `max(dist(ω,πZ), dist(λG/3,πZ)) >= 0.95`: with the form's mass, on F3 (mass below `1`, at the ridges,
   where `G/3` runs `1.258` to `1.601`, `K_b ∈ [1 - e^{-Σp}, Σp]`, about `0.72` to `0.8`) the bar, and the claim that no
   ridge crosses the grid, fail by construction. G-Z3's forecast (`N = 288/256/224`) and G-Z8's `0.11104`, `4.56`,
   `0.0366`, `r_c` are F0's. **Fix:** a section in which the referee surveys each form first (gap minima, strip, ridge
   bounds with the form's mass) and an amendment committed alone before any carrier integral records them; each bar is
   re-derived from that survey; say what happens if the ridge bound is below `0.95`.
3. **MAJOR: G-M2's corner value is wrong.** `3(4 ln(3/2) + ln 3) = 8.1614182`, not `8.1613576` (off by `6.1e-5` against
   a `1e-13` bar, so G-M2 is red as written). Section 7's `8.161358` and half-gap `1.263420` carry the same slip; the
   half-gap is `1.263360`.
4. **SHOULD-FIX: P-M1's failing number is wrong.** At `(π, π, π)` every `sin(tw π) = 0`, so the scaling moves `12 ln 3`
   at second order only: `-3.95e-11`, not `2.6e-6`. It still fails `1e-13`, so the plant works, but the number is
   wrong; the same zero first order at `π e_a` (`-1.3e-11`) and `(π, π, 0)` (`-2.6e-11`). **Fix:** cite a node with a
   nonzero first order: `(2π/3) e_a` moves `2.42e-6`, `(π/3) e_a` `2.66e-6`, the corners `9.42e-6`.
5. **SHOULD-FIX: G-M1 is internally inconsistent and its second-order bar is thin.** It says "amplitude `ε = 1e-4`" and
   then "symmetric pairs at `1e-3` and `5e-4`". On one hop at `L = 64`, Richardson at `1e-3`, `5e-4` left a worst
   relative `m2` error of `3.4e-9`, against the bar `1e-8 (1 + |m2|)`, with five axis-`a` hops summed. The
   eigendecomposition's rounding (about `1e-14`) over `ε^2` gives about `4e-8`; that is the real floor, not
   `1e-16/ε^2`. **Fix:** `ε = 1e-2, 5e-3, 2.5e-3` with two Richardson stages (truncation `O(ε^6)`); derive the bar from
   `n·u·max|g|/ε^2`; state that `p, l` are lattice momenta `2πn/64` (the LCG draws integers), that the `L^3` lattice is
   never built as one matrix (each hop diagonalised line by line, `64 x 64`), that the lattice unit is the `tw = 1` hop,
   and that "across `a`" means `l_a = 0`.
6. **SHOULD-FIX: section 5 is not exhaustive.** No line for mixed outcomes: F3 LIGHT-SLOWER with F5 LIGHT-FASTER (which
   brackets one speed between the forms), or NOT READ on one and read on the other. Add one sentence each.
7. **NOTE: the link's convention.** `dress_pow` says a power of a hop takes the link on each segment; the stake, like
   HAND-5, puts one midpoint phase on the `tw = 2` hop. They differ by `cos(l/2)`, `O(l^2)`. Say this is the frozen
   HAND-5 convention, or cite `turnOp_dress` alone.
8. **NOTE: P-Z0 on F3** at `λ = 3.141599`, three times the read's strength: within the kernel's `λ <= 4` but far from the
   read; say it is a gate check only.
9. **NOTE: the origin.** F3 and F5 leave `C_O`, `C_long`, G-Z5 and G-Z4 unchanged; `g''(0) = tw^2/3` matches F0's `m2`.
   G-Z0's gap-law window (`0.30003` to `0.30012` at `|k| = 0.1`) moves by about `6e-6`, inside the window.
