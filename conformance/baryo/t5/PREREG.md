# T5 PREREG — the reader rule in flavoured leptogenesis: where does the flavour crossover sit?

Frozen before any staked intermediate-κ trajectory of the real model is integrated (two
disclosed exceptions below). Expected grade, stated in advance: **convergent-credited at best**.
The framework supplies no CP source and no B or L violation; the only thing it can sharpen is
WHERE flavour decoherence changes the final asymmetry.

## Model (the literature's own equations)

Two-flavour (τ, τ⊥) density-matrix equation, N1-dominated, thermal initial N1:
dN_N/dz = −D(N_N − N_eq);  dN/dz = E·D(N_N − N_eq) − (W/2){P, N} − κ[I_τ,[I_τ,N]].
Washout operator: Blanchet–Di Bari–Jones–Marzola arXiv:1112.4528 eq. (65); dephasing term: BDJM
eq. (52)–(55), Blanchet–Di Bari–Raffelt hep-ph/0611337. N_eq = z²K₂/2, D = K z K₁/K₂,
W = K z³K₁/4 (inverse decays only; ΔL=2 scatterings, spectators, thermal masses omitted; the
Re Λ_τ oscillation commutator omitted by design — this is the PURE-READER model).
P = |p⟩⟨p|, p_τ = cos²θ. E: tree-level-basis CP matrix [[ε1, Δε],[Δε, 0]] rotated to the τ basis;
ε1 = 1 (results scale linearly). κ = ImΛ_τ/(Hz), constant in z; κ ≈ 5.9×10¹¹ GeV / M1 for
f_τ = 0.0102, g* = 106.75 (O(1) prefactor uncertainty, cf. arXiv:1007.4783 §4).
Final quantity: Tr N at z = 60. f(κ) ≡ (Tr N(κ) − Tr N(0))/(Tr N(∞) − Tr N(0)).

## Framework derivation (done before any intermediate run; `predict.py`)

1. Reading does not write (DephasingReader rule, in the dephase worktree): [I_τ,[I_τ,·]] is
   traceless, so with W = 0 the trace is κ-independent (gauge G3, exact to 4e-15).
2. The washout has a protected direction: P⊥ = |⊥⟩⟨⊥| is a zero mode of (W/2){P,·}. The
   τ-reader does not commute with P, and writes the protected population at the golden-rule
   rate 2κ|⟨p|I_τ|⊥⟩|² = 2κ cos²θ sin²θ. Constant-coefficient analysis: det of the rate matrix
   = W²C²S²κ, so λ_min → 2κC²S² as κ/W → 0 — the leak is **independent of W** (Zeno regime);
   λ_min is monotone in κ and stays below the flavoured slow rate W·min(C²,S²); the quasi-static
   solution N ∝ 1 is κ-independent for every κ > 0 (sympy, Tr = 2 for all κ). Hence the
   crossover is set by the leak against the production window, not by κ ≈ W.
3. First-order slope (exact consequence of 2): dTrN_f/dκ|₀ = S1 = ∫ s(z)(1 − e^{−∫_z^∞W}) dz,
   s = −⟨⊥|[I_τ,[I_τ,N₀]]|⊥⟩, from the κ = 0 trajectory alone.
4. Single-slow-mode closure: f(κ) ≈ 1 − exp(−κ/κ0), κ0 = (Tr∞ − Tr0)/S1, giving
   κ½,pred = ln2·κ0, κ90,pred = ln10·κ0, and a NEGATIVE K-slope (longer washout era → more leak).
5. Competitor (BDR hep-ph/0611337 eq. 22, "fastest term sets the basis"): fully flavoured needs
   κ ≳ 2W_ID(z_B(pK)). Our derivation says κ90 sits ≥ 3× below that edge.

## Staked arms

witness: none — no Lean theorem in this tree instantiates these arms (the reader rule is
mechanized only in the dephase worktree, `reader_preserves_iff_same_fibre`, not resolvable here);
each stake carries its derivation above.
defects: none — the chain is a noise-free stiff ODE integration (Radau, rtol 1e-10) with no
hardware, engine, index identity or in-sample bound; the registry keyword grep was checked.
gauge: scratchpad/lockdown/t5_baryo/gauge_summary.log

Gauges (before freeze): κ=0 equals the unflavoured BE to 5e-14; κ=1e6 equals the fully
flavoured BE to 5e-7; no-washout trace κ-independent to 4e-15; efficiency vs BDR eq. (12)
0.93–0.98; tolerance 1e-12 vs 1e-10 agree to 2e-13. Planted defects FIRE: 2× reader channel
(A1 ratio 2.0), W-scaled reader (A2 ratio 4.4), K-scaled reader (A2s slope +0.49), bump curve
(A4 checker), projective washout PNP (trace shift 13×).
Disclosed seen values: A1 at (K=30, p=0.3, Δε=0) ratio 0.9999999; κ½ at (p=0.5, K=10) = 0.1418
and (p=0.5, K=100) = 0.04406 (via the K-scaled plant, an exact reparametrisation). Not staked.

Family-wise: verdicts are tolerance comparisons on a noise-free integrator, so no
Bonferroni/FDR correction applies; the rule is CONJUNCTIVE per arm (an arm passes only if every
row passes). Arm count: 5 (A1, A2, A2s, A3, A4).

### A1 — golden-rule first-order slope (12 rows)
Rows: K ∈ {10, 100, 1000} × p ∈ {0.5, 0.15} × Δε ∈ {0, 0.3}. Measured slope: Richardson
(4(T(h)−T0) − (T(2h)−T0))/(2h), h = 1e-4.
| A1 each row | slope/S1 | 0.995 ≤ ratio ≤ 1.005 |
Kill: the reader writes the trace through some channel other than the non-commuting golden-rule
leak (or the derivation is wrong).

### A2 — crossover midpoint from the limits (Δε = 0)
κ½ by grid (61 log points 1e-4…1e4) + brentq on f = 0.5.
| row | prediction | band |
|---|---|---|
| A2 p=0.5 K=10 | κ½,pred = 0.14622 | SEEN before freeze (plant reparametrisation) — reported, NOT staked |
| A2 p=0.5 K=30 | κ½,pred = 0.08011 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.5 K=100 | κ½,pred = 0.05227 | SEEN before freeze (plant reparametrisation) — reported, NOT staked |
| A2 p=0.5 K=300 | κ½,pred = 0.03855 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.5 K=1000 | κ½,pred = 0.02920 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.3 K=10 | κ½,pred = 0.18820 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.3 K=30 | κ½,pred = 0.10098 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.3 K=100 | κ½,pred = 0.06445 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.3 K=300 | κ½,pred = 0.04715 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.3 K=1000 | κ½,pred = 0.03553 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.15 K=10 | κ½,pred = 0.32531 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.15 K=30 | κ½,pred = 0.20351 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.15 K=100 | κ½,pred = 0.11857 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.15 K=300 | κ½,pred = 0.08428 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
| A2 p=0.15 K=1000 | κ½,pred = 0.06244 | 0.5 ≤ κ½/κ½,pred ≤ 2.0 |
Kill: any staked row out of band — the single-slow-mode Zeno-leak closure does not locate the crossover.

### A2s — K-dependence of the midpoint (fit ln κ½ vs ln K over the 5 K values, all rows incl. seen)
| row | prediction | band |
|---|---|---|
| A2s p=0.5 | slope_pred = -0.3429 | -0.4929 ≤ slope ≤ -0.1929 |
| A2s p=0.3 | slope_pred = -0.3553 | -0.5053 ≤ slope ≤ -0.2053 |
| A2s p=0.15 | slope_pred = -0.3631 | -0.5131 ≤ slope ≤ -0.2131 |
Kill: slope ≥ −0.19 (in particular ≥ 0, the BDR/Hubble readings) or below band.

### A3 — upper edge vs the BDR criterion (Δε = 0)
| row | prediction | band |
|---|---|---|
| A3 p=0.5 K=10 | κ90,pred = 0.48573; BDR edge 2W(z_B(pK)) = 2.540 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 0.8466 |
| A3 p=0.5 K=30 | κ90,pred = 0.26611; BDR edge 2W(z_B(pK)) = 2.633 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 0.8778 |
| A3 p=0.5 K=100 | κ90,pred = 0.17364; BDR edge 2W(z_B(pK)) = 3.165 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 1.0549 |
| A3 p=0.5 K=300 | κ90,pred = 0.12807; BDR edge 2W(z_B(pK)) = 3.928 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 1.3094 |
| A3 p=0.5 K=1000 | κ90,pred = 0.09701; BDR edge 2W(z_B(pK)) = 4.589 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 1.5295 |
| A3 p=0.3 K=10 | κ90,pred = 0.62519; BDR edge 2W(z_B(pK)) = 3.986 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 1.3288 |
| A3 p=0.3 K=30 | κ90,pred = 0.33546; BDR edge 2W(z_B(pK)) = 4.273 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 1.4245 |
| A3 p=0.3 K=100 | κ90,pred = 0.21410; BDR edge 2W(z_B(pK)) = 4.800 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 1.6000 |
| A3 p=0.3 K=300 | κ90,pred = 0.15662; BDR edge 2W(z_B(pK)) = 5.938 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 1.9792 |
| A3 p=0.3 K=1000 | κ90,pred = 0.11801; BDR edge 2W(z_B(pK)) = 7.281 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 2.4271 |
| A3 p=0.15 K=10 | κ90,pred = 1.08066; BDR edge 2W(z_B(pK)) = 5.613 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 1.8710 |
| A3 p=0.15 K=30 | κ90,pred = 0.67605; BDR edge 2W(z_B(pK)) = 8.425 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 2.8082 |
| A3 p=0.15 K=100 | κ90,pred = 0.39386; BDR edge 2W(z_B(pK)) = 8.778 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 2.9260 |
| A3 p=0.15 K=300 | κ90,pred = 0.27997; BDR edge 2W(z_B(pK)) = 10.333 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 3.4445 |
| A3 p=0.15 K=1000 | κ90,pred = 0.20741; BDR edge 2W(z_B(pK)) = 13.094 | 0.4 ≤ κ90/κ90,pred ≤ 2.5 AND κ90 ≤ 4.3646 |
Kill: any row out of band; κ90 above the BDR/3 line fires the "crossover far below κ≈W" reading.

### A4 — monotone interpolation (Δε = 0, all 15 curves)
| A4 each curve | min step of f on grid; range of f | min Δf ≥ −1e-6 AND −0.01 ≤ f ≤ 1.01 |
Kill: an interior overshoot or dip beyond tolerance.

### Unstaked (exploratory, reported only)
Δε = 0.3 (phantom) curves at p ∈ {0.15, 0.5}, K ∈ {30, 300}: shape and κ½ reported, no band.

## What each answer means
- A1 PASS: the reader rule's golden-rule translation is exact for this equation (calibration).
  KILL: translation wrong.
- A2/A2s/A3 PASS: the flavour crossover in strong washout is set by the W-independent Zeno leak
  2κC²S², at κ ~ 0.03–0.3 (M1 ~ 2×10¹²–2×10¹³ GeV), an order of magnitude above the BDR mass
  scale, falling slowly with K. KILL (A2s slope ≥ 0 or A3 above BDR/3): the BDR "κ ≈ W" reading
  is right and ours is wrong.
- A4 KILL: the Zeno-leak single-mode picture misses a non-monotone feature.
- No outcome bears on the size of ε1, η_B, or any CP source: those are inputs.
