# VI. The whole: unified coupling, the first frame and the observable universe

[Part III · Unification and cosmology](README.md) · [Previous: the physical spectrum](V.md)

**Question.** Can the same spectrum and the same rule for counting a complete record account for the cell, the first heat, the matter that survives and the sky we observe?

## Argument

Start with the sixteen. One word, told apart from the other fifteen, carries $\ln 16=4\ln 2$ nats (`ClosedGroup.log_card_sixteen`). Under the research lead's ruling of 2026-12-13, that the step holds one word counted whole, the step width is $2\sqrt{\ln 16}=4\sqrt{\ln 2}$ Planck lengths. Lean checks the width law (`StraightLine.step11_cell_and_two_portions`, link 17 of the short chain) and the value (`ClosedGroup.cell_of_sixteen`). The area quantum $4\ln k$, here at $k=16$, is Bekenstein and Mukhanov's (PRIOR_ART C95). Three cells span that step (`ForcedThree.frame_spans_three_cells`), so the cell is $4\sqrt{\ln 2}/3=1.110$ Planck lengths (`ClosedGroup.cell_sixteen_third`). Carry this length and one clock through every conversion below.

## Manuscript order

1. **From the word to the coupling.** Given the ruling that the act writes the step whole, $4\pi/g^2=8\pi$ at the cell follows in Lean (`EndToEnd.force_coupling`), and `GaugeCarryPaid.carry_paid` carries it unchanged to $M_*$. Reading it as $1/\alpha_U$ is an identification (`shareIsUnifiedCoupling`), whose test is the conversion to the meeting scale (B21, B22). The whole-to-copy factor $\sqrt3$ is ruled (2026-12-14). RANK-JOIN-1's 1.7307 holds $\sqrt3$ inside the rounding of its three-figure coupling; at the six-figure coupling the factor is 1.7317 (`Paid1.root3_inside_rounding`, `root3_error_asked`), and the join's own error is campaign 130's. $1/\alpha_{GUT}=8\pi$ at the unification scale is Pronin and Stepanyantz's value (PRIOR_ART C68). A unified coupling that does not run above the meeting is the finite-unification condition of Kapetanakis, Mondragon and Zoupanos (C69). Match that act to the physical gauge normalization from V, including the light-theory loop, scheme conversion, thresholds and running.
2. **One heavy spectrum.** Join the wall, proton protection, symmetry breaking and partner spectrum. Require a common $\tan\beta$ for the join and third family. Use that same spectrum for the Higgs, neutrino scale and reaction rates.
3. **The first frame and the excess.** The walk's CPT map turns travel-then-read into read-then-travel (`WalkCPT.antiparticle_frame_walk`, link 9 of the short chain). That the reversed frame is antimatter is proved and identified (`readFirstIsAntimatter`), and its test is the CPT witness on the interacting walk (A12). Carry it into the first-fill calculation, whose fill $1,2/3,1/3$ rests on the ruled occupation (`EndToEnd.fill_ruled`; holonomics on occupation, ruled 2026-12-14). Construct physical baryon number, show which channels change it, and compute the CP-paired charge-weighted source, inverse reactions, three-flavour washout, freeze-out and entropy conversion. Compare the surviving baryon-to-photon ratio with $6.1\times10^{-10}$.
4. **The dark sector and the horizon.** A closed set's mass is derived from its contacts at first order: when every share is zero, sixteen words cost $16/3$ of three (`WordCost.sixteen_over_three`). WORD-COST-4, sealed before its run, reads the law $R_4=(16/3)(1-\rho_{\rm all})/(1-\rho_{ud})$. The next order, 0.072 under the count, is campaigns 139 and 44's. Distinguish the first-order mass ratio from II's exact squared-charge identity. Check one sixteen per baryon. Relate the horizon count to dark energy and test the absolute neutrino scale against V's neutral spectrum.
5. **From ripples to observations.** Derive the effective metric, stress response, expansion and temperature history. Use the same thermal history as the washout calculation. Propagate scalar and tensor perturbations to temperature and polarization spectra, then test the joint prediction against independent observations with covariance and cosmic variance.

## Which results depend on the spectrum?

Given the ruling that the step holds one word counted whole, the word count fixes a length. Lean checks its arithmetic with no pole calculation (`StraightLine.step11_cell_and_two_portions`, link 17 of the short chain; `ClosedGroup.cell_of_sixteen`, `cell_sixteen_third`). To use it as a physical scale, carry the same units and
normalized currents from V through three comparisons.

| Comparison | Shared quantity | What would break the connection |
|---|---|---|
| Unified coupling and masses | One partner spectrum and one $\tan\beta$ | The thresholds needed for the three couplings disagree with the third-family or Higgs calculation. |
| First fill and surviving excess | One charge-changing evolution and temperature history | The physical update conserves baryon number, or the surviving excess has the wrong sign or size. |
| Horizon and sky | One expansion history and neutral mass scale | The horizon solution fails the independent CMB and supernova comparison in the same units (campaign 141). On record, the frame's background as one point fits the survey's 13 distances at $p=0.153$ (COSMO-POINT-1). |

Keep a horizon-loop value separate from an independent measurement of a pole. M5 joins
the calculations when [B18 to B27, C1 to C28, D1 to D14, E1 to E17, F1, F2, F4 to F7, F11 and F12](../GANTT.md) use the same physical quantities.

## Quantitative ledger

| Result | Regime and test |
|---|---|
| $16/3$ | First-order closed-set mass ratio, derived when every share is zero (`WordCost.sixteen_over_three`). WORD-COST-4, sealed before its run, gives 5.2613 at contact rate half the read's turn, $z=-1.58$ against the measured $5.364\pm0.065$. |
| 2.24, 8.96, 50.17 meV | The rule's values $1$, $4$, $12+6\sqrt3$ (proved, `Locks.rule_lightest`, `rule_second`, `rule_third`; link 16 of the short chain), at a lightest mass of 2.2404 meV, which the link $m_1=\rho_\Lambda^{1/4}$ sets to the measured dark-energy scale (C21, campaign 118); sum 61.37 meV. That these are the neutrinos' masses is proved and identified (`ruleIsNeutrinoMasses`). The form $m_1^4=3/(8\pi N^2)$, with N the horizon in cells, is proved on the record's definition (`Paid1.m1_fourth`); test the link. The coincidence and the scaling are Fardon, Nelson and Weiner's (PRIOR_ART C19). |
| 0.99832 | FILL-WRITE-1 fraction of the filled-start excess retained. The final abundance requires the physical reaction and washout calculation. |
| $r=4.8\times10^{-73}$, 0.70 K | FIRST-HEAT-3 tensor ratio and thermal gravitons in the first-frame regime. |
| $n_s=0.9688$ | Whole-write tilt at W-SHARP's centroid $\mu=1.6255$ on the count $N=62.41$ (`RipplesTilt.window_ns`), inside the measured $0.9649\pm0.0042$. Within that band the bare form allows $N+\mu$ from 50.9 to 64.7, and the record's 64.02 to 64.05 lies inside it (`Paid1.tilt_band_iff`, `pivot_in_band`). The $1-2/N$ class is Mukhanov and Chibisov's, Starobinsky's and Roest's (PRIOR_ART C63). Test what holds the read's strength at the one-price strength from the last move on, at one bit a beat on one reader kept across the beat (E1; campaigns 117, 44, 133), and the full transfer to the sky. |
| $w=-1$ | Horizon-count law for the fixed component. Test the organized component's scaling independently (campaign 142). Dark energy set by the horizon with no new field is Van Waerbeke and Zhitnitsky's as well as ours (PRIOR_ART C61). |

**Decision.** Close the paper with one table linking every conversion, state and observable back to the same microscopic rule. Give the joint prediction and its independent tests. The [scorecard](../STEELMAN.md) counts explanatory reach row by row: a row derived, or proved and identified, counts 1, and partly counts 1/2.

**Sources.** [6: first heat and matter excess](../archive/2026-12-15f/papers/6/read_order.tex), [7: matching](../archive/2026-12-15f/papers/7/three_copies_one_read.tex), [whole draft](../archive/2026-12-15f/papers/drafts/9_whole/the_whole.tex). [Cell](../lean/CIRISHolon/ClosedGroup.lean) · [coupling](../lean/CIRISHolon/GaugeCarryPaid.lean) · [first fill](../lean/CIRISHolon/FirstFillRate.lean) · [tilt](../lean/CIRISHolon/RipplesTilt.lean) · [first-order cost](../lean/CIRISHolon/WordCost.lean) · [three cells a frame](../lean/CIRISHolon/ForcedThree.lean) · [whole-to-copy factor](../lean/CIRISHolon/ThirdShare.lean) · [neutrino rule](../lean/CIRISHolon/Locks.lean) · [CPT order](../lean/CIRISHolon/WalkCPT.lean) · [the short chain](../lean/CIRISHolon/ShortChain2.lean) · [shared obligations](../GANTT.md). Prior art: the area quantum $4\ln k$, Bekenstein and Mukhanov (C95); $1/\alpha_{GUT}=8\pi$ at the unification scale, Pronin and Stepanyantz (C68), and no running above the meeting, Kapetanakis, Mondragon and Zoupanos (C69); $m_\nu\sim\rho_\Lambda^{1/4}$, Fardon, Nelson and Weiner (C19); dark energy set by the horizon, Van Waerbeke and Zhitnitsky (C61); $n_s=1-2/N$, Mukhanov and Chibisov, Starobinsky and Roest (C63); an excess with no CP phase in the decays, Cohen and Kaplan, and Bertolami, Colladay, Kostelecky and Potting (C16b); leptogenesis, Fukugita and Yanagida.
