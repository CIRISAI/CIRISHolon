The stake should not be frozen as drafted. Four blockers (R1 to R4) and a choice of statistic (R5) need fixing first. The biggest problem is that point F's measured numbers, not the frame, decide the outcome. At a Planck-like point, moving the dark-energy share by Planck's own ±1σ swings the staked line from FITS to EXCLUDED.

REPORT.md was not written: the harness refused the file and told me to return the text here instead. My scripts are review.py, bao.py, plants.py and sens.py in the session scratch space, . Everything ran on CPU at nice 19, and nothing in the repository was touched.

**What I computed, and with what data**
- At point F I computed only h, m1 and the densities, which question 2 allows. I computed no BAO distance or chi-square at F, Z or F1.
- All BAO numbers below are at published cosmologies:
  - the survey's own fixed-dark-energy fit;
  - the Planck 2018 TT,TE,EE+lowE+lensing point: omega_b 0.02237, omega_c 0.1200, h 0.6736, one 0.06 eV neutrino, r_drag 147.09;
  - that Planck point shifted within its own published 1σ.
- The DESI DR2 table I used comes from memory and from secondary sources found by search. Its values:

  | bin | z | value(s) | correlation |
  |---|---|---|---|
  | BGS | 0.295 | D_V/r_d 7.942 ± 0.075 | — |
  | LRG1 | 0.510 | 13.588 ± 0.167, 21.863 ± 0.425 | -0.459 |
  | LRG2 | 0.706 | 17.351 ± 0.177, 19.455 ± 0.330 | -0.404 |
  | LRG3+ELG1 | 0.934 | 21.576 ± 0.152, 17.641 ± 0.193 | -0.416 |
  | ELG2 | 1.321 | 27.601 ± 0.318, 14.176 ± 0.221 | -0.434 |
  | QSO | 1.484 | 30.512 ± 0.760, 12.817 ± 0.516 | -0.500 |
  | Lyman-alpha | 2.330 | 38.988 ± 0.531, 8.632 ± 0.101 | -0.431 |

  It reproduces the published fit to 0.05σ, so it is good enough for these illustrations. It is not a checked data vector.

## Findings

**R1. Blocker. The measured numbers' errors decide the outcome (sections 2 and 6).**
- **What is wrong:** omega_b and the share are measured, with errors as large as the data's power to tell points apart. The stake treats point F as exact.
- **Evidence:** I read the Planck point the way the stake reads F: share fixed, h from closure.
  - At the central share, chi2 on D is 32.31 (13-dof p = 0.0022).
  - Moving the share by Planck's own ±0.0073 gives chi2 = 15.34 (p = 0.29, FITS) and 61.20 (p = 3.2e-8, EXCLUDED).
  - Moving omega_b by ±0.00015 with r_d held fixed moves chi2 between 30.7 and 34.0.
- **Replacement (section 2, "The read"):** "The covariance graded is `C = C_D + J S J^T`. `S` is the diagonal of the measured errors of the point's measured numbers (`omega_b`: `0.00015`; the share or `N`: the error that goes with the named source). `J` is the central-difference derivative of the 13 model values with respect to them. The chi2 with `C_D` alone is reported and not graded."

**R2. Blocker. Point F is not one point on the record, and its definition contradicts the stake's own numbers (sections 0 and 2).**
- **The share against N:**
  - The stake fixes the share at 0.6849 and takes rho_Lambda from the closure's h. That gives a unique root (the residual falls steadily, with one sign change on [0.3, 1.5]): h = 0.672158, m1 = 2.23722 meV, sum 61.283 meV, with T_nu scaled by (3.044/3)^(1/4).
  - Section 0 cites 2.2404 and 61.37 meV. Those come from the record's `m1 = M_Pl (3/8 pi)^(1/4) / sqrt N` at N = 1.026028e61 (I get 2.240357), which does not depend on h.
  - If F is defined by N, the spine's object (`lambda_cell_area`), then h = 0.673451, the share comes out as 0.68611, Omega_m = 0.31384, and m1 = 2.2404 exactly.
  - The two definitions differ by 0.0012 in the share, which is about 4 units of chi2 at the slope in R1.
- **Where 0.6849 comes from:** it is the measured share restated, not derived by the frame.
  - FRAME_DERIVE1_RESULTS.md B2: "`0.8276^2 = 0.6849`", with R and l both measured.
  - TIERS.md: "Where the present frame sits against the end is an input".
  - archive/2026-12-02/OBJECT.md: "from `H0 = 67.4` km/s/Mpc and `Omega_Lambda = 0.685`".
  - Recomputed: at H0 = 67.4, (n/N)^2 = 0.68499.
  - The record holds other shares too: 0.6876 (TIERS.md), 0.689 (TABLE_ROWS1_NOTE.md section 5) and 0.687 (section 5b).
- **omega_b:** 0.02237 is the Planck 2018 CMB posterior mean (SOURCES1.md). The record's own line from the baryon count is eta = 6.10e-10, which gives 0.02232 (TABLE_ROWS1_NOTE.md, 5b item 1).
- **Replacement (point F):**
  - "omega_b = [0.02237, Planck 2018 TT,TE,EE+lowE+lensing] or [0.02232, from eta = 6.10e-10 and T0], measured."
  - "omega_c = (16/3) omega_b. Dark energy by N = 1.026028e61, measured. m1 = 2.24036 meV, 4 m1, (12 + 6 sqrt 3) m1."
  - "h^2 = rho_Lambda/rho_c100 + omega_b + omega_c + omega_nu + omega_gamma. Hand values: h = 0.673451, Omega_Lambda = 0.68611, Omega_m = 0.31384."
  - Or keep the share-fixed definition with h = 0.672158 and m1 = 2.23722 meV, and stop citing 2.2404 and 61.37 for it. Stake exactly one.

**R3. Blocker. G-C4 fails a correct instrument (section 3).**
- **Evidence:** with the exact Fermi-Dirac integral, omega_nu / (sum / 93.14 eV) - 1 is +0.273% with T_nu scaled by (N_eff/3)^(1/4), and -0.817% without the scaling. Both are outside 0.1%.
  - The +0.27% has two parts. A 1 eV mass gives 93.04 eV, not 93.14. The lightest state still carries kinetic energy (m1/T_nu0 = 13.3), which adds 0.17%.
  - The z = 1e4 half of the gate holds (2.2e-5).
- **Replacement:** "G-C4. State the T_nu convention.
  - (a) A 1 eV test mass at z = 0 gives `m n_nu` within 1e-5, with `n_nu = 3 zeta(3) T_nu^3 / (2 pi^2)`.
  - (b) At z = 1e4 the three masses equal the massless density within 1e-4.
  - (c) Print the ratio to sum/93.14 eV (hand value 1.00273).
  - Plant: drop the lightest state's momentum; (c) must fail."

**R4. Blocker. The sound-horizon gate and its plant do not do their job (sections 2 to 4).**
- **P-C5 is caught in only one of four readings of the formula** (gate passes when |r_d - 147.09| < 0.26):

  | omega_bc read as | N_eff in formula | formula gives | plant gives | plant caught |
  |---|---|---|---|---|
  | omega_b + omega_c | 3.044 | 147.219 | 146.826 | yes, by 0.004 |
  | omega_b + omega_c | 3.04 | 147.238 | 146.845 | no |
  | omega_m with neutrino (0.1430) | 3.044 | 147.069 | 146.975 | no |
  | omega_m with neutrino (0.1430) | 3.04 | 147.089 | 146.994 | no |

- **Why:** at Planck's point omega_bc sits only 0.6% from the formula's reference, so the exponent moves r_d by just 0.13%.
- **Sensitivity:** at the Planck point, r_d × 1.001 changes chi2 by -3.05 and × 0.999 by +3.35. A 0.1% error in r_d is about 3 units of chi2, roughly the width of the bands around p = 0.0027.
- **Accuracy:** read with omega_b + omega_c, the formula is 0.09% off Planck's own 147.09 at Planck's own point.
  - From memory, not checked: Planck TT,TE,EE+lowE has Omega_m h^2 = 0.1432 and r_drag 147.05. If so, the formula's reference 0.1432 is omega_m including the neutrino, and putting omega_b + omega_c into that slot biases r_d up by 0.10%.
  - Section 7 asks for 3e-4 precision on the acoustic angle; r_d needs the same here.
- **Replacement:**
  - State in section 2 which density the formula's slot means and which N_eff it uses, each quoted from the source at the freeze.
  - Add the formula's accuracy sigma_rd to the graded covariance as a coherent term, `C += sigma_rd^2 m m^T`.
  - G-C5a (transcription): the formula reproduces its own reference to 1e-10, and at omega_bc = 0.1300 equals 147.05 × (0.13/0.1432)^-0.23 to 1e-10. P-C5 fails this by 4.5%.
  - G-C5b (accuracy): residuals against published Boltzmann-code r_drag at three published points, each within sigma_rd.

**R5. Should-fix. The 13-dof statistic dilutes a tension that lives in two directions.**
- **Evidence:** in flat fixed-dark-energy cosmology the distances depend on two combinations, Omega_m and h r_d.
  - The Planck point reads chi2 = 32.22 on 13 dof (3.06σ).
  - The survey's own fit has chi2_min = 10.55 on 11 dof, so the Planck point's Δchi2 = 21.67 on 2 dof gives p = 2.0e-5 (4.27σ).
- **Replacement:**
  - Grade `Delta chi2_F = chi2_F - chi2_G,min` on 2 dof, both on the covariance of R1 and R4.
  - Add G-C7: F's 13 values lie on family G's surface to 1e-4.
  - Report chi2_F on 13 dof as goodness of fit, not graded.

**R6. Should-fix. The forecast does not match the statistic (section 5).** The survey's 2.3σ compares two posteriors, each with its own error. A point with no error at the CMB's point reads p = 0.0022 on the stake's own line: AGAINST, on the 3σ edge. Rewrite the forecast once R1, R4 and R5 are settled.

**R7. Should-fix. "16/3 of the baryons" is a squared-charge result on the record, not a mass-density theorem.**
- `dark_to_baryon` is arithmetic: 16/3 = 16 × (1/3), between 5.299 and 5.429.
- `dark_ratio_and_neutron` is 192/36, labelled "as squared charge".
- The STEELMAN dark-matter row reads "partly: a candidate ... owed: the mass of a closed set (campaign 139); one sixteen for each baryon is campaign 136's".
- **Replacement:** "Point F reads it as `omega_c/omega_b = 16/3`, the mass reading whose derivation is owed to campaigns 139 and 136."

**R8. Should-fix. Section 7 claims more than the run gives.**
- Campaign 58's deliverable includes "the frame's perturbations computed"; so does STEELMAN public question 11. This run is background only.
- "has no bound on its neutrino sum to quote" can be read as setting aside the 2026-12-09 R1/R2 reading after the data was seen. With omega_cb fixed, the distances barely see the neutrino sum.
- **Replacement:** "It gives the background half of campaign 58. The bound recomputed with the frame's own perturbations stays campaign 58's. The STEELMAN clause and its reading of 2026-12-09 are unchanged by any outcome."

**R9. Should-fix. Add the Planck point as a control.** The read is not circular on D, because Planck TT,TE,EE+lowE+lensing uses no BAO. It does re-read the published CMB-versus-DESI offset. Add point P (Planck 2018) through the same instrument and report chi2_F - chi2_P, not graded.

**R10. Should-fix. No gate checks point F's construction.** Add G-C6: point F's h, share, Omega_m, m1 and omega_nu match the section 2 hand values to 1e-6. Plant P-C7: `omega_c = 5.364 omega_b` must fail it.

**R11. Should-fix. Write the data and the fit settings into the stake.**
- The 13 numbers: D_V for BGS, the (D_M, D_H) pairs for the other six bins, the values, the correlations, and that bins are uncorrelated with one another.
- Family G's settings: one 0.06 eV neutrino, N_eff 3.044, the h used for radiation, and Omega_m including the neutrino.
- The closure root tolerance, at most 1e-13 in h.

**R12. Should-fix. P-C6 is too weak.** Data equal to the model gives chi2 = 0 even if the instrument uses C where C^-1 belongs. Add P-C6b: the model plus one published σ on the Lyman-alpha D_H alone must give chi2 = 1/(1 - r^2) = 1.22814 (r = -0.431) to 1e-8.

**R13. Note. G-C1 can be met.**
- My fit gives Omega_m = 0.29709 and h r_d = 101.558: -0.048 and +0.024 of the published errors.
- Fisher errors are 0.00852 and 0.722 with correlation -0.93 (published -0.92).
- The published figures are posterior means and the gate compares them with a minimum, so the margin is about half the tolerance. Say so in the gate.

**R14. Note. The other plants are caught.**
- P-C1: each of the six swaps moves the fit by at least 3.1σ. Name the bin.
- P-C2: h r_d moves -2.8σ.
- P-C3: four-point Gauss-Legendre errs by 4.7e-9 to 2.1e-5, so G-C2 fails at six of seven redshifts. Name the rule.
- P-C4: h moves by about 0.2%, far above 1e-10.

**R15. Note. The outcomes.** They are exclusive and exhaustive, and the edges are right: 0.0455003, 0.0026998, 5.733e-7. Add "NOT READ takes precedence".

**R16. Note. D2.** Search confirms 8.600 ± 0.066 and 39.32 ± 0.33. The stake does not write the correlation. A secondary source gives +0.225, which I have not verified, and its sign is opposite to the BAO-only -0.431. Write the paper's figure into the stake, state the replaced bin is uncorrelated with the galaxy bins, and mark D2 as reported, not graded.

**R17. Note. House rules.** The literal scheduler line is missing (RANK-JOIN-1 has `grace-sched run ...`). T0 (2.7255 K, FIRAS) and the source of omega_b are both outside the distance data, so neither is circular on D.

## Verdict
The stake can be frozen once R1 to R4 are fixed and R5 is decided. Each is a matter of definitions and gates and needs no new data. The weakest point is that the measured numbers decide the outcome:
- Planck's own ±1σ in the share sweeps the staked line from FITS to EXCLUDED.
- A 0.1% convention in r_d is worth 3 units of chi2.
- The record holds four candidate shares: 0.6849, 0.6861 (by N), 0.6876 and 0.689.

Until F is fixed once (N or the share, and which omega_b) and the input and r_d errors are carried in the covariance, the read measures those choices.

**Not checked:**
- the DESI DR2 table at the paper itself (secondary sources and memory only);
- the formula's stated accuracy, and which density its 0.1432 names;
- Planck 2018's TT,TE,EE+lowE column (from memory);
- the D2 correlation.

Sources: [arXiv:2503.14738](https://arxiv.org/pdf/2503.14738), [arXiv:2503.14739](https://arxiv.org/pdf/2503.14739), [arXiv:2607.27410](https://arxiv.org/abs/2607.27410), [arXiv:2602.11936](https://arxiv.org/pdf/2602.11936), [arXiv:2512.06454](https://arxiv.org/pdf/2512.06454), [arXiv:2506.17926](https://arxiv.org/pdf/2506.17926), [arXiv:1807.06209](https://arxiv.org/pdf/1807.06209) (no table text retrieved).