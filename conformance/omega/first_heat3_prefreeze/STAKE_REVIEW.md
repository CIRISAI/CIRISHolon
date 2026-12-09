**FIRST-HEAT-3: freeze after these fixes.** **E2: not ready.** It has two arithmetic errors and one premise that contradicts KEYSTONE-1.

## FIRST-HEAT-3 (FH3)

I could reproduce from the stated inputs: Q 7.1009e-82, Q0, Q_bar 5.3502e-11, ratio 1.327e-71, r 4.78e-73, n_crit 1.4255e97, the band maximum 5.681e-81, T_re 5.444 eV, 6π/a², T_1, T_max, both ΔN_eff values, 1.07e-27, and the phase offset (2+ζ(1/2))p1 − p1², whose direct sums match. I found one figure I could not reproduce and four other problems.

- **MUST-FIX L151.** `sqrt(8π³g*/90)` gives 25.109, not 25.1067. Change the text to "`h = 1.66 sqrt(g*) = 25.1067` (`frame.rs` HUBBLE_COEFF)".
- **MUST-FIX L52–57 and G-H2.** The formula 0.7519/√a counts a quarter nat per Planck area. Counting per cell area, as OBJECT.md item 7 says ("A over four cell areas"), gives 0.7519·a^(3/2). That is 4.99 at a = 3.53, and the bath then fits only for a < 1.21. Add: "S_max counted in Planck areas; per cell area S/S_max = 0.7519 a^(3/2), exceeding 1 above a = 1.21; G-H2 prints both." Also add a branch row for capacity exceeded.
- **MUST-FIX L67–68 and L70.** T-W is a premise, not a consequence. Jacobson's route gives the classical equation of state. Quantising its transverse-traceless part (the "1" and the thermal n in 1+2n) is a further assumption. G-T1 only tests a Riemann sum (one fixed step per frame) against an integral. Add: "**Premise P-TW:** the linear TT part is a quantised free field, one walker per mode and helicity; no gate here tests it; its test is owed." Also state the step convention: p_n is applied on the step from n to n+1.
- **MUST-FIX L250 (by construction).** H0 is built with no accelerating interval, so B-ACCEL cannot fire. B-HOT-QUIET then follows from H0 and S-TH alone. Add: "B-HOT-QUIET is true by construction of H0 and S-TH; it is not a hit. The run checks the walk's discreteness only."
- **MUST-FIX L246.** "The thermal start is the walk's own first frame" is FIRST-HEAT-2's A-STANDS wording, which FH2 reserves for B-ESCAPE. Use FH2's A-HOT-OWED text, and add: "FH2's recorded B-BLOCKED / A-BLOCKED stand on its record."
- NOTE L38: "no superhorizon epoch" reads as the opposite of what is meant. Say "no horizon-exit epoch".
- NOTE: Q_bar applies a scale-invariant likelihood to a random-phase k³ spectrum. It is a heuristic and only harmless because of the 70-order margin.
- NOTE: SPEC_S1X has four lanes, so W would be a fifth lane, not an amendment inside the existing ones.
- NOTE, prior art: credit Gasperini, Giovannini and Veneziano, PRD 48 R439 (1993), for thermal tensor states and the 1+2n factor. Credit Bhattacharya, Mohanty and Nautiyal, PRL 97 251301 (2006), for the blue spectrum from thermal gravitons. Both are from memory.

## FIRST-HEAT-2 E2

I could reproduce m*, 1.9545e-3, 75.63, 13.47, 75.55, the K values 64.1 and 11.47, the whole breaking table, 0.0339, 0.583 meV and K = 0.745.

- **MUST-FIX L158–161, overlap limits.** The draft's own formula on L29 gives E2 = (1−p) + p·e^(−x). The limits 3e-5 and 1.7e-4 come from linearising, which is wrong at large K. The correct limit is p ≤ 2.30e-3 for both states, and overlap ½ gives E2 ≈ 0.5, not 4e-17 (0.25 for both states together). Replace the text with "Protection needs p ≤ 2.30e-3 (either state); at overlap ½, E2 = 0.50." Reword the stated prediction to match.
- **MUST-FIX L39.** "Sum p K" is valid only at p = 1. Change it to "with p = 1: Sum K_j ≤ 1.9545e-3".
- **MUST-FIX L61–63, C-M contradicts KEYSTONE-1.** Line N of KEYSTONE-1 calls the read's class relative to the self-paired class "a physical two-way choice, not a label". It also says a Majorana term local in position "is not covariant under F_d at all". C-M uses the label freedom of point 4 to make that choice for you. Replace with: "**Premise P-CM:** the Majorana mass sits on the read's class, which is KEYSTONE-1's self-paired case, chosen; the two other singlets are massless. No gate tests it; its test is owed." The construction also lacks an operational definition of a read that produces a Majorana (ΔL = 2) mass.
- **MUST-FIX L150, by construction.** Add: "E2 = 1 follows from P-CM by construction; it is not a hit. The run decides only whether the two neutral words share one class."
- **MUST-FIX, a silent pick on question 5.** Point 3 and L205 take KEYSTONE's side: the excess-maker's light state is the read's state, not m1. Yet every K value (m*, R-GENERIC, the breaking table) uses FRAME-JOIN-1's K = 2.864. Either print a K1 = 0.745 column beside every number, or write "numbers use K1 = 2.864 as a label; the research lead decides".
- NOTE: KEYSTONE gives 0.667 meV, while m_D²/M gives 0.583 meV. Under C-M these should be identical; the draft should account for the gap.
- NOTE, prior art: add Nardi, Nir, Roulet and Racker (hep-ph/0601084), Abada et al. (hep-ph/0601083) and Vives (hep-ph/0512160).

Nothing was edited, built or run.
