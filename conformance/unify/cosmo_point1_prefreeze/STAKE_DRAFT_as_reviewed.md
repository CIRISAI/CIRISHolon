# COSMO-POINT-1: the frame's background as one point against the survey's distances

DRAFT 2026-12-09, committed alone before any code for it exists and before any distance of it is computed. It is
not frozen: one adversarial review by a fresh reader is owed first, and the data vector is checked figure by figure
against its source at the freeze. Campaign 58, whose deliverable is "the bound the prediction is read against
stated with its reason". Records will be `conformance/unify/cosmo_point1_runs/`.

## 0. The spine and the record, read first

- `StraightLine.lambda_cell_area`, `StraightLine.step11_cell_and_two_portions`: dark energy as a count of frames,
  `Lambda x cell area = 3 / N^2`, share `(n / N)^2`, and `w = -1`.
- `Locks.dark_to_baryon`, `Forced.dark_ratio_and_neutron`: dark matter is `16/3` of the baryons.
- `NU_GAPS1_STAKE.md`: the lightest neutrino is the dark-energy scale, `m1 = rho_Lambda^(1/4)`, `2.2404` meV at the
  measured horizon; the second and third are `4 m1` and `(12 + 6 sqrt 3) m1`.
- `FRAME_DERIVE1_RESULTS.md`: the dark-energy share `0.6849`.
- `COSMOLOGY_THRESHOLDS_RULINGS.md` (2026-12-09): the steelman's neutrino clause, read as written against the
  collaboration's bounds of `59.2` and `56.5` meV, is met; the frame's sum is `61.37` meV.

**What has been seen before this stake:** the published statements that the survey's distances sit `2.3` sigma from
the CMB's fixed-dark-energy fit (arXiv:2503.14738) and `2.2` sigma with the Lyman-alpha full shape added
(arXiv:2607.27410), and the bounds above. No distance has been computed at the frame's point by anyone here.

## 1. The question

The published bounds on the neutrino sum come from a model with free background numbers, in which the data trade
the neutrinos against the dark matter and the Hubble rate. The frame has nothing to trade: the baryons come from
the baryon count, the dark matter is `16/3` of them, the neutrinos are the dark-energy scale and its two multiples,
and `w = -1`. **So the frame's background is one point. How far is that point from the survey's distance table,
with nothing fitted?**

## 2. Definitions

- **The model.** A flat universe of photons (`2.7255` K), three neutrinos (`N_eff = 3.044`, each mass's density
  by the exact Fermi-Dirac integral), baryons, cold dark matter and a constant dark energy.
- **Point F, the frame's.** `omega_b = 0.02237` (the baryon count; `sources/SOURCES1.md`); `omega_c = (16/3)
  omega_b`; share `Omega_Lambda = 0.6849`; masses `m1 = rho_Lambda^(1/4)`, `4 m1`, `(12 + 6 sqrt 3) m1`. The Hubble
  rate `h` is the root of `Omega_Lambda + (omega_b + omega_c + omega_nu(h) + omega_r) / h^2 = 1` with
  `rho_Lambda = Omega_Lambda x 3 H0^2 / (8 pi G)`. No number is fitted.
- **Point Z.** Point F with massless neutrinos.
- **Family F1.** Point F with the share free: 1 number fitted.
- **Family G.** The survey's own fixed-dark-energy fit of its distances: 2 numbers fitted, `Omega_m` and `h r_d`.
- **The sound horizon.** `r_d` by the survey's formula (arXiv:2503.14738, its equation for `r_d` with `147.05` Mpc
  at `omega_b = 0.02236`, `omega_bc = 0.1432`, `N_eff = 3.04`).
- **Data D.** The 13 distance ratios of the survey's second release in 7 redshift bins with their correlations
  (arXiv:2503.14738, Table IV). **Data D2.** D with the Lyman-alpha bin replaced by the joint values of
  arXiv:2607.27410 (`D_H / r_d = 8.600 +- 0.066`, `D_M / r_d = 39.32 +- 0.33`, with that paper's correlation).
- **The read.** `chi2 = (d - m)^T C^-1 (d - m)` and its tail probability `p` for 13 degrees of freedom at a point,
  12 for F1 and 11 for G. Reported for F, Z, F1 and G on D and on D2; the staked line is `p_F` on D.

## 3. Instrument and gates (a red gate means no staked read is taken)

**Kernel tier.** No kernel lane carries a one-variable distance integral. As RANK-JOIN-1's closed forms: the
lane's host (Node) and a Rust referee in `holon-unify`, which agree to every printed figure. Rust is the referee.

- **G-C1, the survey's own fit.** On D, family G returns `Omega_m = 0.2975` and `h r_d = 101.54` Mpc, each within
  `0.1` of the published error (`0.0086` and `0.73`).
- **G-C2, the integral.** Each distance at 2 quadrature orders agrees to `1e-8` relative, at all 7 redshifts.
- **G-C3, two instruments.** Host and referee agree to `1e-10` relative on all 13 model values at point F.
- **G-C4, the neutrinos.** At redshift 0 the three masses' density equals `sum / 93.14 eV` within `0.1 %`, and at
  redshift `1e4` equals the massless density within `0.1 %`.
- **G-C5, the sound horizon.** At the CMB's 2018 point (`omega_b = 0.02237`, `omega_c = 0.1200`) the formula
  returns `147.09` Mpc within `0.26`, the published error.

## 4. Plants (each must turn its gate red; each is nonzero in the sector the plant acts on)

- **P-C1:** the two ratios of 1 bin exchanged in the data. G-C1 must fail.
- **P-C2:** `w = -0.9` in the model. G-C1 must fail.
- **P-C3:** 1 quadrature order cut to 4 points. G-C2 must fail.
- **P-C4:** the referee's neutrinos made massless. G-C3 must fail.
- **P-C5:** the exponent of `omega_bc` in the sound horizon given the opposite sign. G-C5 must fail.
- **P-C6:** a synthetic data vector equal to point F's model values. The outcome must read FITS with `chi2 = 0`.

## 5. Forecast, before the run

TENSION. The survey reports its distances `2.3` sigma from the CMB's fit, and the frame's point lies beside that
fit: the same baryons, dark matter `0.6 %` lower, the same share.

## 6. Outcomes: exactly one, on `p_F` for data D

1. **NOT READ.** A gate of section 3 is red or a plant is not caught.
2. **FITS.** `p_F >= 0.0455` (inside 2 sigma).
3. **TENSION.** `0.0027 <= p_F < 0.0455` (2 to 3 sigma).
4. **AGAINST.** `5.7e-7 <= p_F < 0.0027` (3 to 5 sigma).
5. **EXCLUDED.** `p_F < 5.7e-7` (beyond 5 sigma).

## 7. What the outcome states, and what it does not

- It states campaign 58's deliverable: what the frame's cosmology is read against, with its reason. A model with
  no free background number has no bound on its neutrino sum to quote; it has one distance table and one `chi2`.
- `chi2_F - chi2_Z` is what the frame's neutrinos cost in the distances, in the frame's own model.
- It does not change the steelman's clause or its reading of 2026-12-09, and it moves no row of the fair table.
- The CMB's acoustic angle at point F is a second read and its own stake: it needs a recombination calculation at
  `3e-4`, which the formula of this stake does not give.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS, M-SPINE-UNREAD.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is built for this instrument and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: the edges are the tail probabilities of 2, 3 and 5 sigma, fixed before any distance is
  computed at point F.
- M-DEVICE-CLASS: two instruments, host and referee, compared in G-C3; no device-specific value enters.
- M-SPINE-UNREAD: section 0 reads step 11 and the locks; the run reads the point they name against a table of
  distances, which no theorem of the spine fixes.

witness: `CIRISHolon.StraightLine.lambda_cell_area`, `CIRISHolon.StraightLine.step11_cell_and_two_portions`,
`CIRISHolon.Locks.dark_to_baryon`, `CIRISHolon.Forced.dark_ratio_and_neutron`.
