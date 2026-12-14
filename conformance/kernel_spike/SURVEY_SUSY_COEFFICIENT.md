# Survey: the supersymmetric flavour damping coefficient `m_SUSY` (campaigns 130 and 136)

Read-only survey, 2026-12-13. It scopes one owed number. It does not compute or estimate it.

**The answer to section 3.** No published supersymmetric value of the coefficient exists, either as a number or as a ratio to the Standard Model's. Every supersymmetric leptogenesis paper read reuses the Standard Model coefficient (`5e-3 y^2 T`) and takes in supersymmetry only through `y_MSSM^2 = (1 + tan^2 beta) y_SM^2`. The leading-order method that exists is the Standard Model one of Garbrecht, Glowna and Schwaller (GGS, arXiv:1303.5498) and of Bödeker and Schröder (arXiv:1902.07220). GGS write their result in closed form in `g1`, `g2` and `h_t` so that it can be carried to other models. The carrying over to the MSSM is owed.

(arith) marks small arithmetic done in a scratch shell.

---

## 1. How the record uses the coefficient

**Definition (stake).** `conformance/omega/FRAME_JOIN1_STAKE.md`, R3 (line 44):
`kappa(M) = Gamma_tau / (H z) = c y_tau^2 M_Pl / (h M)`, constant in `z`. Here `Gamma_tau = c y_tau^2 T`, `H = h T^2 / M_Pl` with `h = 1.66 sqrt(g*)`, and `z = M / T`. With `M = T* = M_Pl / sqrt(h n_M)` this gives `kappa = c y_tau^2 sqrt(n_M / h)`. The stake sets `c = 4.83e-3` and calls it "the Standard Model coefficient" of GGS.

**What the rate does in the walk.** `conformance/omega/READ1_STAKE.md` line 74, row R5: kappa damps the off-diagonal elements of the flavour density matrix, `exp(-kappa h_tick)` with the trace kept (Lindblad `-kappa [I_tau, [I_tau, N]]`). It is implemented at `holon-baryo/src/lib.rs:573-593` and `walk.rs:230`. So the record reads `c` as a **flavour decoherence rate**: the damping of the tau versus not-tau coherence. It is not a chirality-flip rate and not a width.

**The instrument.**
- `engine/kernel/third_join1.mjs:36` (branch `unify/third-join1`, worktree `wt-third`) sets `CC = 4.83e-3, D = 8.92e-3, ETA = 6.1e-10, G = 228.75, S2 = 0.9996, V = 174.0`.
- Line 54, `reader(y, a, g)`, passes `{c: CC*CM, y, h: 1.66 sqrt(g), d: D, eta, scale: a}`. `CM` is amendment 2's multiplier `m`.
- The rate enters at one place. The referee `engine/crates/holon-kernel-ref/src/walkw.rs:162` has `kappa_of_n(n) = c * y * y * (n / h).sqrt()`, and the same formula sits at `holon-baryo/src/two_sector.rs:359`.
- Gate G-MY (`THIRD_JOIN1_AMEND2.md` line 39; results line 42) confirms that `m` sits only on `c y^2`: `m c` with `y` gives the same result as `c` with `y sqrt(m)`, difference `0.000e0`.

**Yukawa convention and `v`.**
- `y` is the unified coupling `y_H = 1/sqrt 3 = 0.57735` (`third_join1.mjs:35`). It enters `kappa_of_n` directly, in "join52.rs's convention" (`THIRD_JOIN1_STAKE.md` lines 103-104).
- It is the superpotential coupling at the join, in the normalisation `m_tau = y_tau v cos beta` with `v = 174` GeV.
- GGS's Yukawa is `-h_ab phi-dagger psi-bar_R P_L psi_l` (their Eq. 1), with `v = 174` GeV (their Appendix A, below Eq. 106, verbatim). The two normalisations agree, `m = h x 174`. No factor of `sqrt 2` lies between the record's `y` and GGS's `h`.

**The scale at which the join evaluates the rate.**
- `T* = M = M_Pl / sqrt(h n')`. The read points of `THIRD_JOIN1_RESULTS.md` (table, line 28 onward) are:
  - `1.77904e16` GeV at a cell of 1;
  - `1.60671e16` GeV at 1.08333;
  - `1.38755e16` GeV at 1.23667.
- Amendment results line 32: the join's temperature is `1.4e16` to `1.8e16` GeV.
- GGS renormalise their couplings at `2 pi T` (caption of their Fig. 9). At the join that is `8.7e16` to `1.12e17` GeV (arith).
- The record's own MSSM unification scale is `M_U = 1.04e16` GeV at partners of 3 TeV. It moves through `[1.25e16, 1.85e16]` for partners of 522 to 1724 GeV (`conformance/unify/RUNNING1_RESULTS.md` lines 7 and 11). So the join's `T` lies at or above the meeting point, and `2 pi T` lies above it.
- At `M_U` (tan beta 50, 3 TeV) the record has `y_t = 0.610`, `y_b = 0.676`, `y_tau = 0.597` (RUNNING1 line 21).
- The unified gauge coupling, from `1/alpha_G = 23.297` (`PRIOR_ART.md` C23), is `g_U = 0.734` (arith).

**Where `d` comes from.**
- `FRAME_JOIN1_STAKE.md` R1 table (line 28): `d = 8.92e-3`. It is the supersymmetric conversion, the excess per unit of net per decay per frame count. N and the sneutrino both decay. The equilibrium abundance is `135 zeta(3) / (4 pi^4 g*) = 1.8207e-3` at `g* = 228.75`, times the sphaleron factor `8/23` times `7.04`.
- `d` depends on the content through `g*` and the sphaleron factor, and it is already taken at its supersymmetric value. Its Standard Model value is `9.6e-3`.
- The row marks the sphaleron factor `8/23` as "memory for the MSSM". It is a separate check, outside this number.
- `d` does not depend on the flavour damping rate. Plant P-MD (`THIRD_JOIN1_AMEND2.md` line 48; results line 42) shows the instrument tells the two apart: `m` placed on `d` instead gives `r_c` off by `8.99e-2`.

**Two consequences for the stake.**
- (i) **The rate's regime.** The record's `c` is GGS's coefficient at `T = 1e13` GeV with Standard Model couplings. The join reads it at `1.4e16` to `1.8e16` GeV in an MSSM plasma at or above unification. The owed number is therefore `m_SUSY = gamma_fl^MSSM(T*) / (4.83e-3 T)`. It differs from 1 for two separate reasons: (a) the content, and (b) the couplings at `2 pi T*`. The stake has to print both factors, and the Standard Model formula carried to `T*`, as separate rows.
- (ii) **The normalisation inside GGS.** GGS's Eq. (21) reads `-dq_l/dt = (gamma_fl_dl / 2)(h-dagger h q_l + h.c.) + (gamma_fl_dR / 2)(h-dagger q_R h + h.c.)`. Their quoted number `gamma_fl / T = 4.83e-3` multiplies `h_tau^2` acting on the diagonal tau charge. The off-diagonal element `q_tau,e` is damped by `(gamma_fl / 2)(h_tau^2 + h_e^2)`, which is about `gamma_fl h_tau^2 / 2` before the `q_R` feedback.
  - The record sets Lindblad `kappa = c y^2` on the off-diagonal. That is GGS's reduced rate used as the off-diagonal damping with no `1/2`.
  - This factor is common to the Standard Model and to supersymmetry, so it cancels in `m_SUSY` provided the supersymmetric number is defined as the same reduced rate, `gamma^{fl, delta-l}` of Eq. (21).
  - The convention is fixed and the ratio is untouched by it. Whether the Lindblad `kappa` should carry the `1/2` is a different owed check, on the reader, outside `m_SUSY`. It is named once here and staked separately.

## 2. What Garbrecht, Glowna and Schwaller computed

Source: B. Garbrecht, F. Glowna, P. Schwaller, "Scattering Rates For Leptogenesis: Damping of Lepton Flavour Coherence and Production of Singlet Neutrinos", arXiv:1303.5498, Nucl. Phys. B 877 (2013) 1 (DOI 10.1016/j.nuclphysb.2013.08.020). The full text was read from the arXiv PDF with `pdftotext`. Equation numbers below are the PDF's.

**Definition.**
- Eqs. (16a,b): `dq_l/dt = -{W_l, q_l} + 2 S_l - Gamma_fl_l` and `dq_R/dt = -Gamma_fl_R`.
- Eq. (17) defines `Gamma_fl_l` from the flavour-sensitive part of the lepton-doublet collision term, at least `O(h^2)`.
- Eq. (21) expands to linear order in the chemical potentials, `delta f = 6 beta^3 e^{beta k0} / (e^{beta k0} + 1)^2 q`. This gives `Gamma_fl_l = (gamma_fl_dl / 2)(h-dagger h q_l + h.c.) + (gamma_fl_dR / 2)(h-dagger q_R h + h.c.)`, with `gamma_fl_dl = -gamma_fl_dR`, verified in the paper.
- Abstract: "the relaxation rate of flavour correlations of left-handed Standard Model leptons".
- Kinetic equilibrium is held by fast gauge interactions. Masses of external particles are set to zero, since `O(gT)` masses enter at NLO (Conclusions).

**Processes, leading order `g^2 h^2`.**
- The tree-level `1 <-> 2` rate is zero in this range: thermal masses close the phase space (Sec. 6.1).
- **Self-energy terms with resummed propagators (Sec. 3):**
  - (phi) The Higgs self-energy insertion, from gauge and top loops (Eq. 43): `gamma_fl(phi) = 7.71e-4 (3/2 g2^2 + 1/2 g1^2) T + 1.32e-3 h_t^2 T`. This is the only top-Yukawa term.
  - (l), (R) t-channel fermion exchange (Sec. 3.3). This needs the fully resummed lepton propagators with their widths (Sec. 2.3). The semi-analytic result is Eq. (58). The numerical fit, Eq. (60), is `3.72e-3 G T - 8.31e-4 G T log G`, with `G = 1/2 (3 g2^2 + g1^2)`, valid for `G` from 0.01 to 0.6.
- **Vertex-type two-loop diagrams with tree propagators (Sec. 4).**
- **Collinear `1 <-> 2` with resummed multiple soft gauge-boson emission (Sec. 5, after Anisimov, Besak, Bödeker).**
- **The total, Eq. (97), verbatim in form:**
  `gamma_fl = 1.32e-3 h_t^2 T + 3.72e-3 G T + 8.31e-4 G (log G^-1) T + 4.74e-3 g1^2 T + 1.67e-3 g1^2 (log g1^-2) T + 1.7e-3 G T`.
  The last term is the collinear `1 <-> 2`.
- The `g1^2` terms carry the hypercharge assignments of `l`, `R` and `phi`. The paper says the dependencies on "the temperature, gauge-coupling evolution and hypercharge assignment are given explicitly" (Conclusions) so that the result carries to other models.
- **Gauge part and top part.** The rate "is largely dominated by the terms linear in G, which in turn receive their dominant contribution from the t-channel fermion exchange" (Sec. 6.1). The top part is only `1.32e-3 h_t^2 T`.

**How `4.83e-3` and `5.19e-3` arise.**
- Eq. (97) is evaluated with SM one-loop couplings renormalised at `2 pi T` (Fig. 9 caption). The rate "varies between 5.19e-3 T and 4.83e-3 T (depending on the renormalisation scale)" over `T = 1e7` to `1e13` GeV (Sec. 6.1; abstract: `5.19e-3` at `1e7`, `4.83e-3` at `1e13`).
- The running is one loop: Eqs. (103)-(106), with `b1 = 41/10`, `b2 = -19/6`, `b3 = -7`.
- The inputs at `M_Z` are `alpha1 = 0.0169`, `alpha2 = 0.0338`, `alpha3 = 0.1184`, `h_t = 0.998`, and `m_h = 125` GeV through `lambda = (m_h / v)^2 / 2` with `v = 174` (Appendix A).
- Table 1 gives the couplings at `1e9` GeV (`g1 0.394, g2 0.577, g3 0.689, h_t 0.600, lambda -0.049`) and at `1e12` GeV (`0.414, 0.552, 0.606, 0.526, -0.082`).
- The two abstract numbers appear in no table. They are the endpoints of the total curve in Fig. 9.

**To reproduce them**, evaluate Eq. (97) with those RGEs and inputs at `mu = 2 pi x 1e7` and `2 pi x 1e13` GeV, where `g1` is the SM normalisation `sqrt(3/5) g1_GUT` (Fig. 11). This is a closed-form gate and needs no new integrals.

**A second-level gate.** Reproduce the separate coefficients by recomputing the phase-space integrals: Eq. (43), giving `7.71e-4` and `1.32e-3`; Eq. (60), giving `3.72e-3` and `-8.31e-4`; and the vertex and collinear pieces. The supersymmetric computation needs those integrals with new particles inside, so its code has to pass this gate.

**Accuracy stated by GGS.**
- About 15 %, from the gap between the semi-analytic (58) and the numerical fit (60), "an indication for the magnitude of higher order effects" (Conclusions).
- "about 20 %" as a crude estimate of the accuracy of the leading order (text before Eq. 60).
- NLO is not known.

**Supersymmetry in GGS.** None, except the title of their reference [14] (Giudice et al., "... in the SM and MSSM"). Sec. 6.1, verbatim: "In many extensions of the SM, the running of the gauge couplings is modified, such that the charged lepton Yukawa interactions will equilibrate at different temperature scales. A detailed phenomenological study of such variants of flavoured Leptogenesis will be presented elsewhere." No such study was found (section 3).

## 3. Whether a supersymmetric evaluation exists

Thirteen web searches were made with different phrasings. Sources were read in full or in part as marked.

| source | model | what it gives for the charged-lepton flavour rate | read |
|---|---|---|---|
| GGS, arXiv:1303.5498 | SM | the leading-order coefficient, Eq. (97); no MSSM | full text |
| Bödeker and Schröder, "Equilibration of right-handed electrons", arXiv:1902.07220, JCAP 05 (2019) 010 | SM symmetric phase | the leading-order rate for `e_R` through a Kubo formula, `Gamma = lim (1/omega) Im Pi^ret` (Eq. 2.7), `gamma = chi^-1 Gamma` (Eqs. 2.21-2.22); 2 to 2, `1 <-> 2` and LPM-resummed `1+n <-> 2+n`; "at leading order in the Standard Model couplings"; no supersymmetry | verbatim to Sec. 3.2 |
| follow-up citing Bödeker and Schröder (arXiv:2501.07634) | SM | uses `T_e ~ 85` TeV from Bödeker and Schröder | search snippet |
| Garbrecht and Schwaller, "Spectator effects during leptogenesis in the strong washout regime", arXiv:1404.2915, JCAP 10 (2014) 012 | SM | spectator dynamics with SM rates; no MSSM rate | abstract |
| Garbrecht, Klose and Tamarit, arXiv:1904.09956 | SM | spectator effects, relativistic; no MSSM rate | abstract |
| Beneke, Garbrecht, Fidler, Herranen and Schwaller, "Flavoured leptogenesis in the CTP formalism", arXiv:1007.4783 | SM | the flavour kinetic equations GGS's rate enters; uses `1.75e-2 T` (GGS ref. [11]) | GGS's account of it |
| Fong, Gonzalez-Garcia, Nardi and Racker, "Supersymmetric leptogenesis", arXiv:1009.0003 | MSSM | chemical-equilibrium conditions; Yukawa regimes as thresholds, e.g. `T <~ 1e5 (1 + tan^2 beta)` GeV for `e` (Eq. 2.10); superequilibration rates `Gamma_gaugino ~ m_gaugino^2 / T`, `Gamma_mu ~ mu^2 / T` (Eq. 2.14); **no Yukawa rate coefficient** | verbatim to Sec. 2.2.2 |
| Antusch, King and Riotto, "Flavour-dependent leptogenesis with sequential dominance", hep-ph/0609038, JCAP 11 (2006) 011 | SM and MSSM | `Gamma ~ 5e-3 y_alpha^2 T` (Sec. 2.1, the SM estimate, cited); the MSSM regimes `(1 + tan^2 beta) x 1e5` to `x 1e9` GeV "since the squared charged lepton Yukawa couplings in the MSSM are multiplied by this factor"; **the SM coefficient reused** | verbatim to Eq. 33 |
| Davidson, Nardi and Nir, "Leptogenesis", arXiv:0802.2962 | review, SM and MSSM | no MSSM coefficient found in the parts read | partial |
| Nardi, Nir, Roulet and Racker, hep-ph/0601084 | SM | thresholds `1e12`, `1e9` GeV; no rate coefficient | partial |
| Abada et al., "Flavour matters in leptogenesis", hep-ph/0605281 | SM, with an MSSM remark | the source of the `5e-3 Y^2 T` estimate (cited by arXiv:2603.20863 as its ref. [20]) | not opened |
| Giudice, Notari, Raidal, Riotto and Strumia, hep-ph/0310123, Nucl. Phys. B 685 (2004) 89 | SM and MSSM | thermal masses and rates for N production and washout in the MSSM; a source for MSSM thermal masses; not a flavour decoherence rate | abstract and contents only |
| Maekawa, Shibata and Yamanaka, arXiv:2511.11100 (SUSY SO(10) x U(1)_A) | SUSY GUT | "At temperature `T >~ (1 + tan^2 beta) x 1e12` GeV, charged-lepton Yukawa interactions are out of thermal equilibrium"; threshold only | verbatim to Sec. 3 |
| Roshan, arXiv:2603.20863 (reheating and Yukawa equilibration) | SM | `5e-3 Y^2 T`, and the 2 to 2 part as GGS's `(5.19 - 4.83)e-3` | verbatim Secs. 1-3 |
| Chung, Garbrecht and Tulin, arXiv:0807.2283; Chung, Garbrecht, Ramsey-Musolf and Tulin, arXiv:0908.2187 | MSSM | supergauge (gaugino) rates and superequilibration; numerical, for electroweak baryogenesis; no lepton-Yukawa flavour coefficient | snippets |
| Domcke, Kamada, Mukaida, Schmitz and Yamada, "Wash-in leptogenesis", arXiv:2011.09347 | SM | Yukawa regimes from SM rates; no MSSM table | snippet |

**Finding.** No published supersymmetric value exists for the charged-lepton flavour relaxation coefficient: not the coefficient, not a ratio to the Standard Model, not a leading-order evaluation.
- The supersymmetric literature carries only the scaling with `tan beta`: `y^2 -> (1 + tan^2 beta) y_SM^2` at the SM coefficient, which shifts the equilibration temperatures by `(1 + tan^2 beta)`.
- This is the 2026-12-13 record's finding (`THIRD_JOIN1_AMEND_RESULTS.md`, Prior art), now read against the sources above.
- In the record's convention `y` is the MSSM coupling already, so the `tan beta` factor is inside `y`. The owed piece is the coefficient alone.
- A search of the MSSM thermal-rate literature after 2026 and of INSPIRE's citations of 1303.5498 and 1902.07220, which this survey did not reach, settles the "new" question before any page calls the calculation new. That is the CLAUDE.md `PRIOR_ART.md` step.

## 4. What a computation needs

**The object.** `gamma_fl^MSSM` is the reduced rate of GGS Eq. (21) for the lepton-doublet **superfield** flavour matrix, in an MSSM plasma at `T*`.
- Gaugino interactions superequilibrate the lepton `l` and the slepton `l~` (Fong et al., Eq. 2.14, `Gamma ~ m_gaugino^2 / T`). They share one flavour matrix. Whether superequilibration holds at `T* ~ 1.5e16` GeV with soft masses of 1 TeV is part of the computation, since `m_gaugino^2 / T` is tiny there. If it fails, `l` and `l~` carry separate flavour matrices and the reader has two damping rates.
- The rate has to be defined by the Kubo and susceptibility route of Bödeker and Schröder, `gamma = chi^-1 Gamma`, so that the fermion and boson members of the supermultiplet enter with their own susceptibilities. A scalar carries twice a Weyl fermion's charge susceptibility per degree of freedom.

**Processes beyond the Standard Model's, at order `g^2 y_tau^2` and `y_b^2 y_tau^2`.** From the superpotential `y_tau H_d L E`:
- The vertices are `H_d l tau_R`, `H~_d l tau~_R`, `H~_d l~ tau_R`, and the F-term quartics `|y_tau|^2 |l~ tau~_R|^2` and `|y_tau H_d|^2 (|l~|^2 + |tau~_R|^2)`. There are also the mixed F-terms from `y_b H_d Q D` (`y_tau y_b` quartics `H_d`-free: `(l~ tau~_R)(Q~ b~)*`).
- (a) The superpartner analogue of each GGS class. The resummed Higgs self-energy now runs on `H_d` and the higgsino `H~_d`. t-channel exchange of `l`, `tau_R`, `l~`, `tau~_R` and `H~_d` comes with gauge and gaugino emission. The vertex-type two-loop diagrams include gaugino lines. The collinear `1 <-> 2` comes with soft gauge-boson emission off scalar and fermion lines.
- (b) Gaugino exchange. This is a new t-channel class at order `g^2 y^2`: `l + gaugino <-> l~` combined with a Yukawa vertex, for example `l~ + H~_d -> tau_R + gaugino`.
- (c) **The second Higgs doublet.** The tau couples to `H_d`, not to the SM `phi`. GGS's top term `1.32e-3 h_t^2 T` is the top loop in `phi`'s self-energy. In the MSSM, `H_d`'s self-energy is driven by `y_b` (colour 3) and `y_tau`, and `y_t` enters only through `H_u` and the higgsino mixing. At the join, `y_b ~ y_t ~ y_tau ~ 0.6` (RUNNING1 line 21; `y_H = 0.577`).
- (d) **The tau Yukawa is not small.** GGS keep only `O(h^2)`, treating `h` as small against `g`. At the join, `y_tau = 0.577` and `g_U = 0.734` are comparable. The `y_tau^2` and `y_b^2` contributions to the thermal masses and widths of `l`, `tau_R` and `H_d`, and the resummation regulators, therefore enter at the same order as the `G` terms. The rate per `y_tau^2` picks up its own `y_tau^2` and `y_b^2` dependence. A staked computation carries these terms or gives a ruled reason to drop them.

**Thermal masses at the join.**
- At leading order they are the MSSM's in the symmetric phase: `m^2 / T^2` for `l`, `l~`, `tau_R`, `tau~_R`, `H_d`, `H~_d` and the gauginos, in `g1`, `g2`, `g3`, `y_t`, `y_b` and `y_tau`.
- Gauge Debye masses use the MSSM content (fermions and scalars of every supermultiplet, and the gauginos). The published supersymmetric thermal masses are in Giudice et al., hep-ph/0310123; the stake opens that paper and copies its table with equation numbers before use.
- The published SM forms GGS use (Sec. 5) are `m_l^2 = (3 g2^2 + g1^2) T^2 / 16`, `m_phi^2 = (3 g2^2 + g1^2 + 4 h_t^2 + 8 lambda) T^2 / 16`, and `m_D^2 = (11/6) g^2 T^2`.
- Couplings at `2 pi T*`, about `1e17` GeV, lie above the record's `M_U`. The computation needs a ruled content above `M_U` (MSSM continued, or the unified theory's). That is a regime statement the stake writes down.

**Available in published form.**
- GGS's integrals and their coupling-split formula (SM).
- Bödeker and Schröder's Kubo framework and LPM treatment (SM).
- The `1 <-> 2` collinear method of Anisimov, Besak and Bödeker (GGS ref. [31]).
- MSSM thermal masses (Giudice et al.).
- Superequilibration rates (Fong et al.; Chung, Garbrecht and Tulin).
- The record's own MSSM couplings at `M_U` (RUNNING1).
- Not published: the supersymmetric diagrams of (a) to (d) assembled into the coefficient.

**Gates before the number is believed.**
1. **G-SM-PIN.** The same code, with the superpartners removed and the SM content, reproduces GGS's `5.19e-3` at `1e7` GeV and `4.83e-3` at `1e13` GeV from their RGEs and inputs. The tolerance is derived from their printed digits, half a unit in the third significant figure.
2. **G-SM-PARTS.** The same code reproduces the partial coefficients `7.71e-4`, `1.32e-3` (Eq. 43), `3.72e-3` and `-8.31e-4` (Eq. 60, `G` in `[0.01, 0.6]`), `1.7e-3 G` (collinear), and the `g1^2` terms of Eq. (97).
3. **G-KMS.** `gamma_dl = -gamma_dR` in the supersymmetric run, as GGS verify for the SM.
4. **G-SUSY-DECOUPLE.** With every superpartner mass sent above `T` (Boltzmann-suppressed) and the second doublet reduced to one, the supersymmetric code returns the SM number at the same couplings.
5. **G-SUPERFIELD.** In the limit of exact superequilibration, the rate on `l` and the rate on `l~` agree through the supermultiplet susceptibility weights.
6. **G-SCALE.** The renormalisation-scale band: `mu = pi T` to `4 pi T` around `2 pi T`, printed as the rate's scale uncertainty.
7. **G-EQ60-58.** GGS's semi-analytic (58) against the numerical fit (60), redone in the supersymmetric t-channel. Their 15 % is the measure of higher orders, re-derived in the new content.

**Reachable accuracy.** It is set by the leading order itself: GGS give 15 % (analytic against numerical) and about 20 % (crude). On top of that come the `O(y^2 / g^2)` terms of (d), which are order one at the join unless carried, and the content above `M_U`. NLO is not published for the SM, and its absence is what limits any leading-order number.

Against the record's cells, adjacent cells are separated by:

| the step | ratio (arith) |
|---|---|
| `m = 1` to `1.03155` | `3.2 %` |
| `1.03155` to `1.21224` | `17.5 %` |
| `1.21224` to `1.34026` | `10.6 %` |
| `1.34026` to `1.41992` | `5.9 %` |

A leading-order number with a 15 % to 20 % band therefore separates "inside campaign 38's interval, `[1.03155, 1.21224]`" from "the frame's cell, `1.34026`" only marginally. The located errors on `m` (`2e-4` to `3e-4`) are negligible beside it. The stake places its thresholds with that band stated.

## 5. The smallest staked computation (`m_SUSY`), in the repository's terms

**Spine first** (CLAUDE.md, "How a campaign runs", step 0). The `witness:` line names step 5 of `StraightLine.lean` (the matter excess) and the reader of FRAME-JOIN-1 R3. The stake reads the object the record names: the reduced rate `gamma^{fl, delta-l}` of GGS Eq. (21), for the lepton-doublet superfield, at `T*` from `THIRD_JOIN1_RESULTS.md`.

**Carrier.** The number `m_SUSY = gamma_fl^MSSM(T*, couplings at 2 pi T*) / (4.83e-3 T)`. Three rows are printed:
- (A) the SM formula, Eq. (97), carried to `T*` with SM running. This is a labelled secondary row and isolates the coupling factor.
- (B) the MSSM at `O(g^2 y^2)`, as in GGS's order. This is the primary row.
- (C) (B) plus the `y_tau^2` and `y_b^2` terms of section 4(d).

Each row is printed at `T* = 1.38755e16`, `1.60671e16` and `1.77904e16` GeV. The stake names its primary, because `T*` moves along the curve: either the self-consistent point where `m_SUSY(T*(m))` meets the curve `(m, a)`, or a fixed `T*`.

**Kernel tier.**
- The phase-space integrals are hand-written WebAssembly, a fork of the latest certified lanes kernel onto its own pages, and run native on the GPU.
- The Rust referee carries the same integrals bit for bit. The Rust is new code in an engine crate: there is no Python, and the host and harness are Node `.mjs`.
- The coupling running reuses the record's RUNNING1 RGE engine for the MSSM and GGS's one-loop SM equations for the gates.

**Gates.** G-SM-PIN, G-SM-PARTS, G-KMS, G-SUSY-DECOUPLE, G-SUPERFIELD, G-SCALE, G-EQ60-58 (section 4), plus kernel against referee bit for bit (G-BIT). A red gate means no read is taken.

**Plants, one per gate, each to be convicted:**

| plant | the fault | the gate it targets |
|---|---|---|
| P-HT | the top term put on the tau's Higgs (`y_t` in place of `y_b` in `H_d`'s self-energy) | caught by a check on the `H_d` self-energy against its closed form |
| P-G1 | `g1` in GUT normalisation where the SM one is wanted | G-SM-PIN |
| P-WIDTH | lepton widths dropped from the t-channel resummation | G-SM-PARTS, Eq. (60) |
| P-HALF | the off-diagonal `1/2` of Eq. (21) inserted into the ratio's numerator only | caught by a check that the ratio is convention-free |
| P-DECOUPLE | a superpartner left massless in the decoupling limit | G-SUSY-DECOUPLE |
| P-CHI | the scalar susceptibility set equal to the fermion's | G-SUPERFIELD |

**Kills.** Any gate red, or `gamma_dl + gamma_dR` not zero within the integration tolerance. In either case no read is taken.

**Branches, one firing per row, with thresholds on the record's cell edges.** `e` is the row's own staked leading-order band, derived from G-SCALE and G-EQ60-58 and never widened by hand.

| branch | fires when | the record's reading |
|---|---|---|
| **M-BELOW** | `m_SUSY < 1.03155` | the closing cell is above campaign 38's interval (above `1.23667`) |
| **M-CELL38** | `1.03155 <= m_SUSY < 1.21224` | inside campaign 38's interval |
| **M-BETWEEN** | `1.21224 <= m_SUSY < 1.34026 - e` | between the interval and the cell of one |
| **M-ONE** | `|m_SUSY - 1.34026| <= e` | the cell of one Planck length |
| **M-ABOVE** | `m_SUSY > 1.34026 + e` | below one; CELL-BEAT-2's `0.9559` at `1.41992` is named |

- M-ONE is the window around `1.34026`, so it overlaps M-BETWEEN and M-ABOVE. The stake orders them to keep exactly one branch firing: M-ONE is tested first, and then the edges of the remaining two are cut at `1.34026 +/- e`.
- The located errors `+/- 2.15e-4`, `2.63e-4` and `2.98e-4` are carried on each edge.
- The band `e` is printed, and every edge within `e` of `m_SUSY` is named.

**Tasks** (no durations):
1. Read `StraightLine.lean` step 5 and `FRAME_JOIN1_STAKE.md` R3. Write the witness line.
2. Write the stake: the carrier, rows A to C, the primary `T*` rule, the content above `M_U`, the gates, plants, kills and branches. Commit it alone.
3. One adversarial review by a fresh agent, with its numerical checks off `T*`. Apply the fixes in one pass and freeze.
4. Write the Rust referee for GGS's SM integrals (Eqs. 43, 58/60, vertex, collinear). Pass G-SM-PARTS and G-SM-PIN.
5. Write the WAT kernel tier for the same integrals. Pass G-BIT against the referee.
6. Add the MSSM content: `H_d`, `H~_d`, the sleptons, the gauginos, the F-term quartics, and the MSSM thermal masses. Pass G-SUSY-DECOUPLE, G-KMS and G-SUPERFIELD.
7. Run the plants, each convicted.
8. Take the reads: rows A, B and C at the three `T*`, with G-SCALE's band. Report the branch that fires in each row.
9. Rerun on the certified kernel in order and compare the bytes. Change `CAMPAIGNS.md` (130, 136) in the same batch.
10. Search again before any page calls the result new: `PRIOR_ART.md` and the citations of 1303.5498 and 1902.07220.
