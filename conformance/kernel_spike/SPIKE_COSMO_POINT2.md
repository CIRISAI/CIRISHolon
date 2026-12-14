# SPIKE: COSMO-POINT-2 (campaign 141), what the read needs

2026-12-13. Engineering spike: read, design, report. Nothing was built, run, downloaded, frozen or committed. The
frame's chi-squared has NOT been computed against any of the new data, and no pull, residual or distance at point F
against the CMB or a supernova sample exists. No sealed or blind record was opened.

**Checkout note.** The main checkout is 77 commits behind `origin/main`; campaigns 141 and 142 are only on
`origin/main` (`CAMPAIGNS.md` lines 628 to 641 there). Everything below was read from `origin/main`.

## 1. COSMO-POINT-1, as built

| piece | where (on `origin/main`) |
|---|---|
| stake, frozen `85f375c5` after one review | `conformance/unify/COSMO_POINT1_STAKE.md`; draft and review in `cosmo_point1_prefreeze/` |
| amendment 1 (G-C6 compared at the printed figures) | `COSMO_POINT1_AMEND1.md` |
| amendment 2 (critical density = `1.05371e-5 GeV cm^-3 x (hbar c)^3 = 8.0961867e-11 eV^4`) | `COSMO_POINT1_AMEND2.md` |
| referee (Rust) | `engine/crates/holon-unify/examples/cosmo_point1.rs` (311 lines; `holon-unify` is std-only, zero dependencies; quadrature from `holon_unify::lorentz::gauss_legendre`) |
| host (Node) | `conformance/unify/cosmo_point1_runs/host.mjs`, output `host_values.txt` |
| runs | `RUN1.txt` (gates only, G-C6 red), `RUN2.txt` (all green, the read) |
| data | `conformance/sources/desi_dr2/desi_gaussian_bao_ALL_GCcomb_mean.txt` (sha256 `9ac154ab...640585`), `..._cov.txt` (sha256 `252a1432...86e509`), downloaded 2026-12-09 from the DESI DR2 public release |
| result | `COSMO_POINT1_RESULTS.md`: FITS, `Dchi2 = 3.753`, `p = 0.153`, 8 gates green, 8 plants caught |

**The calculation.** Flat background; `E(z)^2 = [omega_L a^{3(1+w)} + omega_bc a^3 + omega_gamma a^4 + omega_nu(z)] / h^2`.
Photons at `T0 = 2.7255` K; each neutrino by the exact Fermi-Dirac integral
`T^4/pi^2 int_0^60 x^2 sqrt(x^2 + (m/T)^2)/(e^x+1) dx` at `T_nu = (4/11)^{1/3} T0 (3.044/3)^{1/4}` (Gauss-Legendre,
200 points in the host). `D_M = c/H0 int_0^z dz/E` by Gauss-Legendre at 64 and 128 points; `D_H = c/H`;
`D_V = (z D_M^2 D_H)^{1/3}`. Point F: `omega_b = 0.02232`, `omega_c = (16/3) omega_b`, `m1 = M_Pl (3/8pi)^{1/4}/sqrt N`
with `N = 1.026028e61`, masses `m1, 4 m1, (12 + 6 sqrt 3) m1`, `rho_Lambda = m1^4`, `h^2` by closure. The sound
horizon is the DESI DR2 fitting formula `r_d = 147.05 Mpc (omega_b/0.02236)^-0.13 (omega_bc/0.1432)^-0.23 (N_eff/3.04)^-0.1`
with `sigma_rd = 0.1 %`; no recombination is computed anywhere. The graded covariance is
`C = C_D + J S J^T + sigma_rd^2 m m^T`, `S = diag(0.00015^2, 0.0267^2)` on `(omega_b, ln rho_Lambda)`, `J` by
central differences. Family G (flat LCDM, one 0.06 eV neutrino, `Omega_m` by golden section, `h r_d` analytic) gives
`Dchi2 = chi2_F - chi2_G,min` on 2 degrees of freedom. Inversion is Gauss-Jordan on `Vec<Vec<f64>>`; the tail is the
regularised incomplete gamma.

**Gates and plants.** G-C1 the survey's fit recovered (P-C1 a bin's ratios exchanged; P-C2 `w = -0.9`); G-C2 two
quadrature orders (P-C3 4 points); G-C3 host against referee (P-C4 massless neutrinos); G-C4 neutrino integrals
(P-C8 momentum dropped); G-C5a/b the `r_d` formula's transcription and accuracy at Planck 2018 (P-C5 sign flip);
G-C6 point F's hand values (P-C7 `5.364`); G-C7 point F on family G's surface; P-C6 synthetic data, `chi2 = 0` and
`1/(1 - r^2)`.

**What carries over.** The background, the neutrino integral, point F's construction, the host/referee pair, the
gate layout and the tail function carry over unchanged. What is new: a recombination calculation for `z*` (the
`r_d` formula has no analogue for `theta*` at the needed precision), a supernova likelihood with `M` marginalised,
a linear-algebra path for `~1700 x 1700` matrices, and readers for the supernova file formats.

## 2. The data

### 2a. What the reference combination actually is

arXiv:2606.20036 (v3, ApJ 1012, 172; Section III.1 read verbatim by a fetch agent): the CMB is **CMB-SPA**, full
likelihoods, not compressed: Planck 2018 Commander low-l TT; Planck 2018 high-l TT (l < 1000) and TE, EE (l < 600);
ACT DR6 TT, EE for `600 < l < 6500`; SPT-3G D1 TT (`400-3000`), TE, EE (`400-4000`) via `candl`; lensing from
Planck PR4 NPIPE, ACT DR6 and SPT-3G D1 (MUSE); `tau ~ N(0.051, 0.006)`. Supernovae: Pantheon+ (PP) **or**
DES-Dovekie (DD), never both. BAO: DESI DR2. Modified CLASS (`class_qcd`) with Cobaya Metropolis-Hastings. No
compressed CMB prior is cited. No neutrino mass sum is stated in the part read.

Its combinations (Section III.2): PP+DESI, DD+DESI, CMB-SPA, CMB-SPA+PP+DESI, CMB-SPA+DD+DESI. **Every combined fit
in that paper includes DESI DR2.** "CMB with the supernovae, without DESI" is not one of its combinations; it is
the combination this campaign needs for independence (section 3). Table 2, verbatim: QCD-DE on CMB-SPA+PP+DESI,
`H0 = 67.74 +- 0.58`, `Omega_m = 0.3109 +- 0.0054`; on CMB-SPA+DD+DESI, `67.74 +- 0.52`, `0.3109 +- 0.0049` (the
figures PRIOR_ART C61 quotes are the DD row). LCDM on the same: `68.15 +- 0.25`, `0.3046 +- 0.0033` (PP);
`68.14 +- 0.24`, `0.3049 +- 0.0033` (DD).

### 2b. Table

| set | what the point test needs | what is public | source | size | status |
|---|---|---|---|---|---|
| Planck 2018 distance priors | `(R, l_A, omega_b)` with correlations; `n_s` row dropped (Gaussian marginalisation = deleting the row) | Table 1, LCDM, TT,TE,EE+lowE: `R = 1.7502 +- 0.0046`, `l_A = 301.471 +0.089/-0.090`, `omega_b = 0.02236 +- 0.00015`, `n_s = 0.9649 +- 0.0043`; correlations `(R,l_A) 0.46`, `(R,omega_b) -0.66`, `(R,n_s) -0.74`, `(l_A,omega_b) -0.33`, `(l_A,n_s) -0.35`, `(omega_b,n_s) 0.46` | Chen, Huang, Wang, arXiv:1808.05724, Table 1, Eqs 1, 2, 7; `z*` fit Eqs 8 to 10 | 3 x 3 | opened (HTML v1, Table 1 verbatim) |
| DESI DR2's compressed CMB | `(theta*, omega_b, omega_bc)` Gaussian | `100 theta* = 1.04110 +- 0.00053` (Eq 16, width enlarged ~75 %); means of `omega_b`, `omega_bc` and the covariance are in its ref. 111 (Planck PR4 CamSpec, early-universe, lensing and late ISW marginalised); no ACT, no SPT | arXiv:2503.14738 v3, Sec. IV.2, App. A; Lemos and Lewis arXiv:2302.12911 (PRD 107, 103505); chains `github.com/cmbant/planckearlylcdm` | 3 x 3 | partly opened (Sec. IV.2 through a summary; ref. 111 not opened; repo seen only in a search result) |
| CMB-SPA (Planck + ACT DR6 + SPT-3G D1) | `(theta*, omega_b, omega_bc)` mean and 3 x 3 covariance | **No compressed prior or covariance is published.** SPT-3G D1 Table I gives marginals only: CMB-SPA `100 theta*_s = 1.04161 +- 0.00023`, `100 omega_b = 2.2398 +- 0.0095`, `100 omega_c = 12.028 +- 0.094`; also Planck, SPT-3G D1, ACT DR6, SPT+ACT columns. LAMBDA serves band powers, the `candl` likelihood (and SPT-lite) and MCMC chains; erratum of 2026-04-01: CMB-SPA runs multi-counted Planck nuisance priors, shifts `0.2-0.3 sigma`, corrected chains `CMB_SPA_DESI_Fixed.zip` | arXiv:2506.20707 v2, Table I; `lambda.gsfc.nasa.gov/product/spt/spt3g_d1_bandp_likelihood_info.html` | chains: not sized | Table I through a summary (values must be checked against the PDF); LAMBDA page opened in full. Whether Table I predates the fix is not stated |
| ACT DR6 (P-ACT) | as above | parameter table not reached | arXiv:2503.14452 v2 | | not opened at the table |
| Pantheon+ | `m_b_corr`, `zHD`, `zHEL`, full STAT+SYS covariance; cut `zHD > 0.01` without SH0ES calibrators | `Pantheon+SH0ES.dat` (47 columns, documented in the README), `Pantheon+SH0ES_STAT+SYS.cov` (first line `N = 1701`, then `N^2 = 2,893,401` values, one per line), `_STATONLY.cov`, `sytematic_groupings/` | `github.com/PantheonPlusSH0ES/DataRelease`, `Pantheon+_Data/4_DISTANCES_AND_COVAR`; Brout et al. arXiv:2202.04077 | text, not sized; 2.9 M doubles = 23 MB in memory | listing and README opened; the `.dat` header and Brout et al. not opened. The `zHD > 0.01` cut and its count are from memory and must be read at the source |
| DES-Dovekie | `zHD`, `zHEL`, `MU` (at `H0 = 70`), `MUERR`, and the STAT+SYS matrix | `4_DISTANCES_COVMAT/DES-Dovekie_HD.csv` (`CID, IDSURVEY, zHD, zHEL, MU, MUERR`), `STAT+SYS.npz`, `STATONLY.npz`, both **inverse** covariances, 1820 x 1820; 1820 SNe (about 1635 DES and about 200 low-z); `DES-Dovekie-SN_Likelihood.py`; `DES-Dovekie_Metadata.csv` is ordered differently and must not be paired with the matrix. README names are inconsistent (`DES-SN5YR_HD.csv`, `DES-SN55YR_HD.csv`). Flat LCDM `Omega_m = 0.330 +- 0.015` | `github.com/des-science/DES-SN5YR`; Popovic et al. arXiv:2511.07517 (MNRAS 2026; abstract opened) | 1820^2 doubles = 26.5 MB | listing, README and abstract opened; `.npz` internals not opened |

### 2c. The acoustic angle: what precision, and what a Rust calculation needs

- **The target.** CMB-SPA's `100 theta* = 1.04161 +- 0.00023` is `2.2e-4` relative; Planck 2018 with lensing is
  `1.04110 +- 0.00031` (`3.0e-4`, Planck 2018 Table 2, from memory, not reopened). The instrument must give
  `theta*` at point F to a tenth of that: **`2e-5` relative**.
- **What it takes.** `theta* = r_s(z*) / D_M(z*)`, `z*` where the Thomson optical depth is 1 (Planck's
  definition; `r_s` with `c_s = c / sqrt(3 (1 + 3 rho_b / 4 rho_gamma))`). From the background above:
  `d ln theta* / d ln (1+z*) = -0.67` (`r_s` contributes `-0.655`, `D_M` `+0.015`; my estimate from the background
  at `omega_m = 0.143`, not from a source). So `2e-5` in `theta*` needs `z*` to `3e-5`, about `0.03` in redshift.
- **Fitting formulae do not reach it.** The Hu-Sugiyama `z*` (as Eqs 8 to 10 of arXiv:1808.05724 print it) has no
  stated accuracy in the source opened; its known accuracy is at the `1e-3` level against a recombination code
  (from memory), which is `7e-4` in `theta*`, three CMB-SPA errors. Aizpuru, Arjona and Nesseris
  (arXiv:2106.00428) give `r_s(z_d)` to `0.003 %` within 10 sigma of Planck 2018 and list a `z*` fit in Appendix A
  whose accuracy was not shown in the search extract; their fits are calibrated to LCDM with one 0.06 eV
  neutrino. Using either would put a fitted formula's calibration inside the read.
- **The route that reaches it.** A recombination calculation in Rust: the RECFAST equations (three-level hydrogen
  atom with the Peebles C factor, the fudge `1.125`, helium with its double-Gaussian correction, matter temperature
  coupled by Compton), integrated with an implicit stiff step from `z = 3000` down, then `tau(z)` and `z*` by root.
  Inputs: `omega_b`, the background `H(z)` of section 1 with the three masses, `Y_p` (BBN-consistent, e.g. from the
  PArthENoPE table CAMB uses; a stated value for the stake), `T0`. This is a few thousand implicit steps: light.
  RECFAST against HyRec/CosmoRec differs below Planck's sensitivity in `theta*` (Planck's statement, from memory,
  to be read at the source). The calibration gate: at a published LCDM point whose `100 theta*` is printed to 6
  figures, the instrument returns it to the printed figure.
- **An alternative definition.** Planck also prints `100 theta_MC`, a definition by formula (CosmoMC's
  `CMBToTheta`, Hu-Sugiyama `z*` and an approximate `r_s`). Computing `theta_MC` at point F by the same formula is
  exact to the definition and needs no recombination. Its source code was not opened; it is the only read that
  uses a fitting formula without carrying its error, and only Planck and ACT print `theta_MC` (SPT-3G Table I prints
  `theta*_s`).

### 2d. What a background-only point loses with compressed priors

- **Lensing, A_lens.** Chen et al.'s priors come from TT,TE,EE+lowE LCDM chains, in which lensing smoothing is
  tied to LCDM; their table also has a `+A_L` column. The Lemos-Lewis/DESI compression marginalises lensing and late
  ISW and is the cleaner one for a point that differs only late. For CMB-SPA there is no published compression, so
  either one is made from public chains (section 6, risk 3) or the read uses Planck-only compressions.
- **The neutrinos.** In the CMB, the masses act through the background at `z*` and through lensing suppression.
  A compression marginalises the second away; the first is carried exactly by the instrument. The priors assume
  LCDM with one 0.06 eV neutrino; point F has `61.37` meV in three. The validity of the compressed Gaussian at point
  F rests on the point lying inside the region where the compression holds (G-K7 below).
- **Full high-l likelihoods** (Planck plik/CamSpec, ACT DR6 MFLike, SPT `candl`) carry foreground and calibration
  nuisance parameters that must be profiled or marginalised, and they need a Boltzmann code. A background point test
  does not need them; the perturbation read does (section 4).

### 2e. Supernovae: `M` marginalised analytically

The only number fitted is the absolute magnitude `M` (degenerate with `H0`). With residuals `Delta_i = mu_obs,i -
mu_model,i(M = 0)` and inverse covariance `W`: `A = Delta^T W Delta`, `B = sum_ij W_ij Delta_j`, `E = sum_ij W_ij`;
`chi2_marg = A - B^2 / E` (flat prior on `M`; `+ ln(E / 2 pi)`, a constant, cancels in `Dchi2`). Goliath et al.
2001, Conley et al. 2011 (from memory; not opened). `mu_model = 5 log10[(1 + zHEL) D_M(zHD) / 10 pc]` with
`D_M` from `zHD` and the `(1 + zHEL)` factor, as the Pantheon+ and DES likelihoods do (to be checked against
`DES-Dovekie-SN_Likelihood.py` and the Pantheon+ cosmology module). After `M` is gone, flat LCDM supernovae
constrain one number, the shape set by `Omega_m`; point F's prediction is its `Omega_m = 0.313367`, `w = -1`, and
its three neutrinos in `E(z)`.

## 3. Independence under ruling R1

R1: two combinations are independent when a data set differs on at least one side.

- **DESI DR2 (COSMO-POINT-1) against CMB + SN, no DESI.** No set in common: independent under R1 in the strongest
  sense. This is the combination the campaign should read.
- **DESI against CMB-SPA + SN + DESI** (the reference paper's combinations): differ by the CMB and SN sets, so
  independent under R1 as written, but they share the whole of D.
- **Pantheon+ against DES-Dovekie.** They share low-redshift samples and DES-3yr objects, so they are alternatives,
  never combined (the reference paper uses one or the other). CMB + PP and CMB + DD differ in their SN side and count
  as two under R1.
- **The two combinations R3 would count, and the ones to read:** (i) DESI DR2 alone (read, COSMO-POINT-1), and
  (ii) CMB + DES-Dovekie, with CMB + Pantheon+ as the sibling read on the same instrument. The strictest pair for a
  reader outside the record is (i) and (ii), since they share no data at all.
- **A circularity to rule (said once).** Point F's two measured numbers are Planck 2018's: `omega_b = 0.02232` via
  `eta` with its Planck error `0.00015`, and `N` taken from Planck 2018's `H0` and share (COSMO-POINT-1 section 2).
  Every CMB combination contains Planck. Carrying `S` as COSMO-POINT-1 did counts Planck's information twice in the
  CMB block. The stake has to say whether `S` is carried, carried on the supernova block only, or replaced by the
  CMB block's own constraint on `omega_b` and `H0`; that is the research lead's ruling before freeze.

## 4. Compute cost

- **CMB compressed block.** One background, one recombination (a few thousand implicit steps), `D_M(z*)` (a
  quadrature to `z ~ 1100` with radiation and the neutrino integral; Gauss-Legendre in `ln a` holds `1e-10` at 128
  to 256 points), `r_s(z*)`. A 3 x 3 inverse. Microseconds to milliseconds.
- **Supernovae.** `D_M` at 1590 to 1820 redshifts: one ODE pass or a dense `ln a` grid with cubic interpolation,
  gated against direct quadrature. The matrices: 1701 (Pantheon+, before cut) and 1820 (DES-Dovekie, given
  inverted). The cut on Pantheon+ requires slicing the covariance and then one Cholesky, `n^3/3 = 1.6e9` flops;
  DES-Dovekie needs no inversion for the read (it is the inverse), and the paper's note that subsets need the
  covariance applies only if a cut is staked. The present Gauss-Jordan on `Vec<Vec>` (`2 n^3 = 1e10` flops) also
  works; a flat-array Cholesky is the right addition. Family G2's fit is a three-variable minimisation of these, a
  few hundred evaluations. **Light: one CPU core, well under a gigabyte.** No GPU is needed.
- **File readers in a std-only crate.** Pantheon+ is plain text. DES-Dovekie's `.npz` is a zip of `.npy`;
  a STORED zip and the `.npy` header can be read in std Rust; a DEFLATED one cannot without a dependency. The Node
  host (allowed for harnesses) has `zlib`; the host can convert the `.npz` to a raw little-endian file whose sha256
  is recorded, and the referee reads that.
- **The heavy option: the full Boltzmann solve** (campaign 58's owed half; also what CMB-SPA's full likelihoods
  need). In Rust: the linearised Einstein-Boltzmann hierarchy in synchronous or Newtonian gauge (photon
  temperature and polarisation multipoles, baryons with tight coupling, CDM, massless neutrinos, and three massive
  neutrino hierarchies with momentum bins), a stiff integrator, the line-of-sight integral with Bessel functions,
  about `1e3` to `1e4` wavenumbers times `1e3` to `1e4` time steps, then lensing of the spectra, then ports of
  three likelihoods (Planck plik or CamSpec, ACT DR6, SPT-3G `candl`) with their foreground nuisances. The
  wavenumbers are independent and map onto the GPU lanes. The bulk of the work is the likelihood ports and their
  validation against CLASS or CAMB spectra at stated points; this is a campaign of its own.

## 5. The stake, in outline (for the research lead to rule on; nothing frozen)

**Carrier.** Point F of COSMO-POINT-1 as amended (amendment 2's critical density), unchanged; `Y_p` and the
recombination constants stated in the stake. Point Z (massless neutrinos) and point P (Planck 2018) as controls.
Family G2: flat LCDM with one 0.06 eV neutrino, `(omega_b, omega_c, h)` free, `M` marginalised.

**Kernel tier.** As COSMO-POINT-1 section 3: no kernel lane carries a one-variable distance integral or a
recombination ODE, so the lane's host (Node) and the Rust referee in `holon-unify`, agreeing to every printed
figure; the stake says so by name. Scheduler line:
`~/.local/bin/grace-sched run --owner holon --kind "COSMO-POINT-2" --peak 1 --priority low --wait 86400 -- nice -n 19 <cmd>`.

**Data, by file and digest, two blocks.**
- K: the CMB compressed vector and covariance. Options, ruled before freeze: K1, Planck 2018 distance priors
  `(R, l_A, omega_b)` (arXiv:1808.05724 Table 1, `n_s` dropped); K2, the PR4 CamSpec early-universe compression
  `(theta*, omega_b, omega_bc)` (arXiv:2302.12911, as DESI DR2 uses it); K3, a CMB-SPA compression made from the
  corrected public chains (see risk 3). K2 is the one that marginalises lensing.
- N: one supernova sample, DES-Dovekie (primary) and Pantheon+ (sibling), each read as its own line.

**Views.** `chi2_F` on K alone (3 degrees of freedom, nothing fitted, since K is itself the posterior Gaussian);
`Dchi2_F,N = chi2_F,N - chi2_G2,N,min` on N alone (1 degree of freedom, `Omega_m`); and the graded joint read
`Dchi2_F = chi2_F,K+N - chi2_G2,K+N,min` on 3 degrees of freedom. Reported, not graded: the three CMB pulls, point
Z, point P, the joint with `S` carried and not carried (whichever is not graded).

**Gates (a red gate means no read).**
- G-K1, recombination calibrated: at a published LCDM point with `100 theta*` printed to 6 figures, the instrument
  returns it to the printed figure (amendment 1's rule).
- G-K2, `z*` converged: two step sizes agree to `3e-6` in `z*` (a tenth of the `theta*` budget).
- G-K3, `D_M(z*)`, `r_s(z*)` at two quadrature orders to `1e-8`.
- G-K4, host and referee to `1e-10` on `theta*`, `R`, `l_A` and the 1820 model moduli.
- G-K5, the compression transcribed: the stored K vector and correlations reproduce the source table's printed
  figures exactly.
- G-N1, the sample's own fit: on N alone, family G2 (here only `Omega_m`) returns the collaboration's flat-LCDM
  `Omega_m` (DES-Dovekie `0.330`, error `0.015`; Pantheon+ from Brout et al., read at the source) within `0.1` of its
  published error.
- G-N2, the matrix is the right one: `W C = 1` to `1e-8` on the Pantheon+ cut matrix; for DES-Dovekie, `W` is
  symmetric positive definite and `W` diagonal is consistent with `MUERR` within the stated systematics.
- G-K6, point F's construction, as G-C6.
- G-K7, the compression holds at point F: point F's `(omega_b, omega_bc)` lies inside the box where the source
  states the compression valid (a condition read from the source, not from the data's residual).
- G-N3, the marginalisation: a synthetic data vector equal to point F's moduli plus a constant `dM` gives
  `chi2_marg = 0` for every `dM`.

**Plants (each turns its gate red, each nonzero in its sector).** RECFAST fudge `1.14` for `1.125` (G-K1);
`Y_p` set to 0 (G-K1); one step size cut by 100 (G-K2); 4-point quadrature (G-K3); referee neutrinos massless
(G-K4); one correlation's sign flipped in K (G-K5); two SN moduli exchanged between redshifts (G-N1); DES-Dovekie's
`W` read as a covariance (G-N1 and G-N2); `zHEL` for `zHD` in `D_M` (G-N1); `omega_c = 5.364 omega_b` (G-K6);
`M` fixed at `-19.3` instead of marginalised (G-N3).

**Kills and branches, on `p_F` of the graded read; exactly one fires; NOT READ takes precedence.**
1. NOT READ: a gate red or a plant not caught.
2. FITS: `p_F >= 0.0455003`.
3. TENSION: `0.0026998 <= p_F < 0.0455003`.
4. AGAINST: `5.733e-7 <= p_F < 0.0026998`.
5. EXCLUDED: `p_F < 5.733e-7`.
The same cells as COSMO-POINT-1, the 2, 3 and 5 sigma tail edges, fixed before any value at point F exists. Each SN
sibling line and the K-alone line take the same five cells on their own degrees of freedom, reported and not
graded, unless the lead grades them.

**The bar.** Under R1 and R3 the frame's background is read in two independent combinations: DESI (FITS, `p =
0.153`) and CMB + DES-Dovekie. The outcome moves no row of the fair table; it states the background against the
second combination.

**Records.** `conformance/unify/COSMO_POINT2_STAKE.md`, `cosmo_point2_prefreeze/`, `cosmo_point2_runs/`; data
under `conformance/sources/` with sha256 in the stake (Pantheon+ at about 30 MB of text and the DES matrices at
about 27 MB each are large for the repository: store digests and a fetch script, or ask the lead).

**Witness.** As COSMO-POINT-1 (`StraightLine.lambda_cell_area`, `step11_cell_and_two_portions`,
`Locks.dark_to_baryon`, `Forced.dark_ratio_and_neutron`).

## 6. Risks to the read

1. **Circularity** (section 3): point F's measured numbers are Planck 2018's, and every CMB block contains Planck.
   The ruling on `S` decides how much of the CMB read is a test of the forced relations (`16/3`, the neutrinos,
   `Lambda`) and how much is Planck against Planck.
2. **No published CMB-SPA compression.** SPT-3G D1 prints marginals only. A compression made from the public
   chains is a mean and covariance of three columns: light, but it is our product, made from chains that assume
   LCDM with 0.06 eV, and the CMB-SPA chains carry the erratum of 2026-04-01 (use the corrected chains; read
   whether a CMB-SPA-alone corrected set exists, since the named file is `CMB_SPA_DESI_Fixed.zip`). Planck-only
   compressions (K1, K2) avoid this but drop ACT and SPT.
3. **Versions.** DES-Dovekie had three arXiv versions (v3 2026-03-27) and the repository's file names disagree
   with its README; Pantheon+ has an erratum history on its covariance (from memory; read the repository's issues);
   arXiv:2607.24443 reports "corrected Pantheon+" and notes the DES product is an inverse covariance. Pin a commit
   hash and sha256 for every file.
4. **Neutrinos.** The compressions assume one 0.06 eV neutrino; point F has three summing to `61.37` meV. The
   background effect is computed exactly by the instrument; the lensing effect is marginalised (K2) or tied to LCDM
   (K1). G-K7 states the condition.
5. **`theta*` definitions.** `theta*` (optical depth 1), `theta_MC` (formula) and `theta_s` differ at the
   `1e-3` level; the stake names one and the data's own definition (SPT Table I prints `theta*_s`).
6. **Recombination physics.** RECFAST's fudge and helium corrections are calibrated to the full codes; HyRec or
   CosmoRec differ slightly. G-K1 calibrates at a published point; the residual difference is carried as a stated
   `sigma_theta` (as `sigma_rd` was), derived from the gate's own figure.
7. **The sound horizon of the drag epoch** is not needed: no BAO enters this combination. If DESI is added (the
   reference paper's combinations), COSMO-POINT-1's `r_d` formula and its `0.1 %` come back.
8. **Values quoted through summaries.** SPT-3G D1 Table I and arXiv:2606.20036 Tables 3 and 4 came through
   model summaries; each number the stake uses is read again at the PDF before freeze.

## 7. Ordered tasks

1. The research lead rules: the CMB block (K1, K2 or K3); the SN primary (DES-Dovekie) and sibling; the treatment
   of `S` (risk 1); whether the data files go into the repository or by digest.
2. Read at the sources the numbers the stake will use: Brout et al. arXiv:2202.04077 (cut, count, `Omega_m`);
   arXiv:2302.12911 and the `planckearlylcdm` repository (K2's means and covariance); arXiv:2506.20707 PDF Table I and
   the LAMBDA chains list; Planck 2018 Table 2 (`theta*` at its best fit, for G-K1); CAMB's `CosmomcTheta` and
   RECFAST source; `DES-Dovekie-SN_Likelihood.py`.
3. Draft `COSMO_POINT2_STAKE.md` from section 5; read the Lean spine's step 11 and the locks (M-SPINE-UNREAD).
4. One adversarial review by a fresh agent, its numerical checks off point F; apply fixes in one pass; freeze;
   commit the stake alone.
5. Fetch the data, record sha256 and the repository commit for each file.
6. Build in `holon-unify` (std-only): `examples/cosmo_point2.rs` reusing COSMO-POINT-1's background; a
   recombination module; a flat-array Cholesky; the SN likelihood with `M` marginalised; the Node host twin
   (and the `.npz` conversion).
7. Run the gates and plants; a red gate stops the run; a fault goes to an amendment committed alone.
8. Take the read; write `COSMO_POINT2_RESULTS.md`; update `CAMPAIGNS.md` (141 and 58) and GANTT3 in the same batch.
9. The perturbation read (campaign 58's owed half) is its own stake.

## Sources opened and not opened

Opened (by me): on `origin/main`, `CAMPAIGNS.md` (58, 141, 142), `COSMO_POINT1_STAKE.md`, amendments 1 and 2,
`COSMO_POINT1_RESULTS.md`, `COSMOLOGY_THRESHOLDS_RULINGS.md`, `cosmo_point1.rs` (first half and its file reads),
`host.mjs` (head), `RUN2.txt`, `PRIOR_ART.md` row C61, `SOURCES1.md` (head), `TABLE_ROWS1_NOTE.md` (grep).
Opened through fetch agents: arXiv:2606.20036 v3 (Section III.1 to IV.1 verbatim; Tables 3, 4 by summary);
arXiv:1808.05724 HTML v1 (Table 1 verbatim); arXiv:2503.14738 v3 (Sec. IV.2 by summary); arXiv:2506.20707 v2
(Table I by summary); the SPT-3G LAMBDA page (full); arXiv:2503.14452 (abstract, partial); the Pantheon+
repository listing and README; the DES-SN5YR repository listing and `4_DISTANCES_COVMAT` README;
arXiv:2511.07517 (abstract). Search results only: arXiv:2106.00428, arXiv:2302.12911, arXiv:2607.24443.
Not opened: arXiv:2202.04077; the K2 means and covariance; any data file; Planck 2018 Table 2 (quoted from memory);
CAMB and RECFAST source; the cosmo_point1 prefreeze review.
