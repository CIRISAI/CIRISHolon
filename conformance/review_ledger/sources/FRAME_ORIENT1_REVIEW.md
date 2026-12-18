<!-- Recovered 2026-12-09 from the session transcript of subagent aorient-review (session 4066a70d), the heredoc write to open2/orient_review/FRAME_ORIENT1_REVIEW.md at 2026-12-07T00:11Z; the original file and its scripts series.py, harm.py, sme.py, mass.py, gates.py were lost with open2/. Text verbatim. -->

# FRAME-ORIENT-1 stake: adversarial review (2026-12-06)

**Verdict: freeze after fixes.** The series, the harmonic structure, the sidereal synthesis and the 4β rest-frame factor all check out. Fixes F1 to F8 must go in before the freeze. They are all text and number edits, and none needs a new derivation. F1, F2 and F3 change what the stake reports.

Scripts are in this folder: `series.py`, `harm.py`, `sme.py`, `mass.py` and `gates.py`. All of them are sympy, numpy or mpmath, run single-threaded, and none touches the campaign's instrument.

## Independent checks (PASS)

- **Series to r⁷.** Re-derived from log cos ω = Σ log cos(r nⱼ), inverted order by order, and reduced on n1² + n2² + n3² = 1. The a3, a5 and a7 of the draft match exactly, with zero residual. PASS.
- **No odd relative order.** cos ω is even in each kⱼ, so ω² = g(r²) and ω = r·h(r²). PASS. The reason is evenness, not Strang's splitting as such. The draft states the evenness argument, so this is fine.
- **No dispersion along the axes.** cos ω = cos k1 gives ω = |k|. PASS.
- **Subluminal.** In 10⁶ random k the maximum |v|² was 0.99999953. This is the CJWW and Lean bound already on the record. Say "luminal on the axes, subluminal elsewhere". PASS.
- **Harmonics.** u0, u4, u6 and u8 are mutually orthogonal, with ⟨u4²⟩ = 4/525, ⟨u6²⟩ = 32/693693 and ⟨u8²⟩ = 64/2370225. Each uₗ is a harmonic polynomial of degree ℓ, checked by the Laplacian of its homogeneous extension. The projections are:
  - a3 = −1/30 u0 − 1/6 u4, with zero residual;
  - a5 = −17/7560, −17/1716, 1/18, −1/72, with zero residual;
  - a7's ℓ ≤ 8 coefficients as in the draft, with a residual (ℓ = 10, 12) of 24559/4471389441250875.

  The powers quoted in the draft are right. There is no ℓ = 2 at any order (the cubic group has no ℓ = 2 invariant). ℓ = 6 and ℓ = 8 first appear at E⁴. PASS.
- **E_QG,2 = E_cell √(3/S).** In the Jacob–Piran form E² = p²(1 − s(E/E_QG)²), the walk's ω² = r² − (S/3)r⁴ gives this, and the group deficit (3/2)(E/E_QG)² = (S/2)(E/E_cell)². The body diagonal gives 3 E_cell and the face diagonal 2√3 E_cell = 4.23e19 GeV. PASS.
- **s\* and ℓ\*.** s* = 8.9e14 and ℓ* = 3 E_Pl/E_bound · ℓ_P. "The same fraction for every source" holds under Haar measure. PASS, but state that the measure is Haar.
- **Sidereal synthesis.** Y_ℓm(b̂) has P_ℓ^m(sin δ_b) e^{im(α₀ + ω_sid T)}. The P₄^m shapes are right, and so is sin δ_b = cos θ sin χ + sin θ cos χ cos A. PASS, apart from the wording point in F11.
- **4β.** Checked two ways: collinear velocity addition, and the m²/2E² analogue. The speed deficit boosts by (1 + 2β·n̂) and E_L² gives another (1 + 2β·n̂), so the product is 1 + 4β·n̂ at first order. Aberration is n_L = n̂ + β − (β·n̂)n̂. The numbers 4.9e-3, 4e-4 and 6e-6 are right. PASS.
- **Neutrino oscillation blind under I3.** A universal ω(k) cancels in every phase difference. PASS.
- **Massive candidate.** Numerically all four eigenphases satisfy cos ω = cos m · c1c2c3. The hand expansion ω² = m² + r² − m²r²/3 − S r⁴/3 is confirmed. PASS as arithmetic, but see F8.
- **Gate feasibility, simulated in f64 against 40-digit exact values (200 directions).** |ω₆₄ − ω_exact| ≤ 4.2e-17. The G1 fit errors are a3 ≤ 1.8e-12 against a bar of 1e-9, and a5 ≤ 2.9e-9 against a bar of 1e-5. The G2 ratio drift at r = 1/8 is 2.3e-3 against a tolerance of 5e-3. G1, G2 and G3 can each turn red only through a real implementation fault. PASS.

## Findings, by severity

### HIGH

**F1. The SME coefficients are 3× too large: they use the group deficit, and the SME uses the phase deficit.**
- The SME photon convention (Kostelecký–Mewes, as quoted in Kislat–Krawczynski arXiv:1505.02669, eqs. 2–3) is E ≃ (1 − ς⁰)p, with ς⁰ = Σ p^{d−4} Y_jm(n̂) c^{(d)}_{(I)jm} and n̂ toward the source. ς⁰ is the phase deficit, which for the walk is (S/6)(Eℓ)², not (S/2)(Eℓ)².
- Numerical projection confirms the draft's numbers are exactly the S/2 projection.
- **Fix:**
  - c00 = (√π/15) ℓ²;
  - c40 = −(√π/45) ℓ²;
  - c4,±4 = −(√70 √π/630) ℓ² (the ratio √(5/14) is unchanged);
  - Σ_m |c4m|² = (4π/4725) ℓ⁴;
  - at ℓ_P: c00 = 7.93e-40 GeV⁻² and |c4| = 3.46e-40 GeV⁻².
- Rewrite the defining sentence as "phase deficit 1 − ω/p = Σ ...; group deficit is (d − 3) times this".
- The Kislat–Krawczynski delay formula as fetched shows no (d − 3) factor. Reconcile their convention from the paper body before converting any of their bounds to the walk.

**F2. Line (e) reads weaker than it is: the excepted region of Maccione et al. still has a ceiling, and the walk at the Planck cell exceeds it.**
- The arXiv:0902.1756 abstract says that inside the narrow region where η_p and η_π are both negative and nearly equal, the proton coefficient "must only be below 10⁻³ M_Planck⁻²". Its convention is E² = p² + m² + η p⁴/M_Pl², with M_Pl = 1.22e19 GeV (not reduced).
- The walk's η = −S(n)/3 reaches −1/9 on the body diagonal. It is below 1e-3 in magnitude only where S < 3e-3, that is within about 0.055 rad of an axis: 6 caps, about 4.5e-3 of the sphere.
- If the proton's η is built from its partons (η_p ≈ η Σ xᵢ⁴, with about 1/27 for three valence quarks and about 1/8 for the pion's two), η_p and η_π are no longer nearly equal, and the 1e-6 bound applies.
- Either way, "the walk's η sits in their excepted region" is not a safe reading. Under I1 and I3 this sector very likely **excludes** most of the walk's direction values at ℓ_P.
- **Fix:**
  - Rewrite (e) to state the 1e-3 ceiling, the walk's range 0 ≤ |η| ≤ 1/9, and the axis-cap fraction.
  - Note that η = −S/3 follows from the massless walk's ω² = r² − (S/3)r⁴ alone, so the candidate is not needed.
  - Rename L6 to "joint over (a), (b) and (c); (e) not included", with its expectation unchanged.
  - L7 may stay NOT READ in this stake, since the composite proton and the signed allowed region are not read yet. Its "why" text must say the expected outcome is EXCLUDED or CONSTRAINED, not merely "within reach".
  - Read the signed (η_p, η_π) region from the paper's figure, not from the abstract.
- I recommend opening (e) as the very next campaign. It is the only line in the stake that can turn red at ℓ_P.

**F3. L3 (lab photons and clocks) cannot read UNCONSTRAINED from the listed searches: they are structurally blind to the walk's j = 0, 4.**
- Parker, Mewes, Stanwix and Tobar (arXiv:1102.0081) bound only j = 2 "camouflage" d = 6 coefficients (c_220, c_221, c_222). The walk has no j = 2, and its coefficients are vacuum (non-camouflage) ones.
- Michimura et al. (arXiv:1310.1952) and Parker et al. (arXiv:1508.02490) are parity-odd d = 6 and d = 8 analyses. The walk has no odd j in the lattice frame.
- The clock rows are rank-2, so they too cannot see j = 4.
- "7e-57 vs 1e-18" compares unlike quantities.
- **Fix:**
  - L3 expected becomes NOT READ, because no lab bound on even-j nonbirefringent vacuum c^{(6)} with j = 4, or on k = 4 nonrelativistic matter coefficients, is in hand.
  - Add a column "j or rank fitted" to the sidereal table.
  - Extend the table from the SME Data Tables (Kostelecký & Russell, arXiv:0801.0287, current edition).
- The statement "no cavity search fitted 3ω" is **wrong**: 1310.1952 fits 0 ≤ m′ ≤ 3, and 1508.02490 fits ω, 2ω and 3ω. Correct it to "no search fitted 4ω outside short-range gravity". 4ω is the cube's own signature, which ℓ = 3 cannot produce.

### MEDIUM

**F4. Plant P2 as written fails on f64 rounding and has no fit model.**
- G1's fit (ω − r)/r³ = a3 + a5 r² + a7 r⁴ has no odd powers, so it cannot recover 2d.
- Simulated with the model (ω − r)/r² = b2 + b3 r + b4 r² + b5 r³ on G1's radii, b2/(n1n2n3) recovers 2d = 0.1 to 5e-9 relative. That passes the 1e-6 bar.
- At d = 0, the same fit's |b2| reached 9.3e-14 over only 200 directions. Over 2²⁰ directions the bar "≤ 1e-14" will fail on rounding alone.
- **Fix:** put the model above in P2, and set the d = 0 bar to |b2| ≤ 1e-11. That is still 10⁹ below the planted signal.

**F5. I2 is leaned on by more lines than (a), and it is not innocent at O(1).**
- L3 (photons), L5 and L6 also use the walk's dispersion for photons, but only line (a) is tagged with I2.
- Published photon constructions from Weyl walks do not inherit the walk's coefficient. In the quantum-cellular-automaton photon of Bisio, D'Ariano and Perinotti (arXiv:1601.04832, to be confirmed by the author), the photon dispersion is built from pairs of Weyl walks at k/2. If it is ω_γ(k) = 2ω_W(k/2), the r³ coefficient is −S/24, a quarter of the walk's, and E_QG,2 doubles.
- **Fix:**
  - Tag every line with the identifications it uses.
  - Add to I2: "the photon's coefficient may differ from the walk's by an O(1) factor; every photon number scales as that factor". The 5e7 margin is unaffected.
  - The stake's answer to question 8.2 should be that the record needs its own three-axis photon before any photon line is read as more than a scale estimate.

**F6. A cosmological identification is missing for line (a).**
- The Jacob–Piran delay integral assumes a fixed physical E_QG. If the lattice cell is comoving, E_cell scales as (1 + z) and the integrand changes, by an O(z) factor at z = 0.151 for GRB 221009A.
- **Fix:** add "I6: the cell is a fixed physical length over the source's light-travel time". This does not change any verdict.

**F7. "Best bound" is inconsistent.**
- LHAASO's 6e-8 E_Pl is tighter than Piran–Ofengeim's 5.8e-8. The abstract does not give LHAASO's sign split.
- **Fix:** either name Piran–Ofengeim's subluminal 5.8e-8 (arXiv:2308.03031) as "the adopted subluminal bound" (which keeps 5.2e7 and 8.4e-28 m), or use 6e-8, which gives 5.0e7 and ℓ* = 8.1e-28 m. Do not call 5.8e-8 the best bound.
- Confirm the PRD citation "109, L081501"; the arXiv page only says "accepted in PRD".

**F8. Massive candidate: strike it from this stake (recommend strike).**
- No branch needs it:
  - L4 rests on I3 alone;
  - L7 is NOT READ;
  - (e)'s η = −S/3 comes from the massless r⁴ term.
- It is a new construction off the record. G1m is a conditional gate with no line to serve.
- Four-component three-dimensional Dirac walks are in the literature, so if it is kept a credit check is owed.
- **Fix:** delete the candidate paragraph, G1m and the "−m²r²/3" sentence in (b). Move them to a separate note to be its own campaign. That campaign would also be the one to own (e)'s mass terms.

### LOW

- **F9. Table entries.**
  - MAGIC GRB 190114C, 95%: E_QG,2 > 6.3e10 GeV (subluminal) and 5.6e10 GeV (superluminal).
  - H.E.S.S. Mrk 501 (8.5e10 and 7.3e10 GeV): cite the H.E.S.S. paper itself, not MAGIC's quotation of it.
  - Vasileiou 1.3e11 GeV is subluminal, from GRB 090510 alone, with no intrinsic-lag correction. The superluminal value is not in the abstract.
  - Kislat–Krawczynski 1505.02669 used Fermi-LAT data on 25 AGN plus 9 earlier constraints, and bounds all 25 c^{(6)}_{(I)jm}. Read the Table 4 numbers verbatim; the fetched values were not verbatim.
  - **1608.03631 is a proceedings paper with no numerical bounds.** Drop it as a bound source.
- **F10. Lab magnitudes use mixed conventions.** The 7e-57 (cavity) and 4e-40 (clock) figures omit the S/2 factor, while the neutrino row includes it. With S = 1/3 they are 1.1e-57 and 7e-41. State which convention is used.
- **F11. Wording.** "A beam along the Earth's axis sees nothing" should read "sees no sidereal modulation (only the m = 0 constant)".
- **F12. Lines fixed by arithmetic, not by the run.** L2, L5 and L6 at ℓ_P are settled by the hand numbers with a margin of about 5e7, and L4 is NOT READ by construction. The GPU gates cannot move any of them. Say so plainly: the run's content is G1 to G3, the plants and the ℓ* values; the line outcomes are computed. L4 should be marked as stated by construction rather than read.
- **F13. Odd ℓ in (c).** Once the boost brings in ℓ = 1, 3 and 5, the sign of n̂ matters. Use the SME's toward-the-source n̂ when (c) is expressed in c_jm.
- **F14.** State Haar measure on SO(3) as the measure for F.

## On the eight questions

1. **Series and SME.** PASS, except F1.
2. **Massive candidate.** Strike it (F8).
3. **Bounds.** See F7 and F9. The conversion is right. The figure 5.2e7 is right for 5.8e-8, but that is not the best bound.
4. **Sidereal.** The synthesis formula PASSES. "Neutrinos blind under I3" PASSES. The load-bearing items are the photon and clock rows behind L3 (F3). The neutrino "to confirm" items are not load-bearing, since L4 is NOT READ by I3 regardless.
5. **4β.** PASS.
6. **I2.** It is stated for (a) only; tag it on L3, L5 and L6, and it carries an O(1) factor (F5).
7. **(e).** The excepted-region claim is wrong as stated (F2). NOT READ is acceptable only with the corrected expectation and with L6 rescoped.
8. **Gates and plants.** G1, G2, G3, P1 and P3 can each turn red and pass in simulation. P2 needs F4. One branch per line holds. Things that read wrong: L6 reads stronger than it is (F2), L3 reads stronger than the data allow (F3), and (e) reads weaker (F2).
