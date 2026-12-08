# HADRON3D-G: the pure-gauge stake (carrier, plaquette, Sommer scale)

Status: DRAFT 3, stand-alone, unfrozen. Self-contained: nothing here refers to any other stake. Written without building or running anything; every number marked "computed" was computed by hand or in node for this text. Rust only for the instrument.

## 1. Claim and carrier

**Claim.** On SU(3) links in three space dimensions and one Euclidean time, with the standard Wilson plaquette action updated by Cabibbo-Marinari heat bath and over-relaxation, the instrument (i) is exact where mathematics fixes it, (ii) agrees with an independently written second implementation on deterministic quantities and in ensemble, and (iii) REPLICATES three published gauge-sector results: the plaquette on `16^4` at three couplings (Boyd et al., hep-lat/9602007 Table 4), the plaquette on `32^3 x 56` at `beta = 5.90` (CP-PACS, hep-lat/0206009 Table XXVIII), and the Sommer scale on `16^3 x 32` at `beta = 6.0` and `5.85` (Edwards, Heller, Klassen, hep-lat/9711003 Table 2). The string tension is measured and reported against EHK's value but is not graded (§3). No quark enters. The `32^3 x 56` configurations it stores are the substrate of any later stake that adds quarks.

**Carrier, and why.** Euclidean lattice gauge theory in four dimensions by Monte Carlo, quenched, in a new std-only Rust crate `holon-lqcd`. The alternatives were priced against this machine and ruled out: the engine's Hamiltonian links extended to 3D have `32` (SU(2), `j <= 1/2`) and `243` (SU(3), three irreps) gauge-invariant states on a `2 x 2 x 2` open box and `1.6e10` and `2.3e16` on `3 x 3 x 3`, against `2.0e7` states for the card (the banked resident solver needs `832 B` per state, `holon-gpu/src/lanes.rs:253`); the strong-coupling series `a^2 sigma = -ln(beta/18)` is `7.6` times (`beta = 5.7`) and `22.9` times (`6.0`) too large against EHK Table 2 (`0.3879^2`, `0.2189^2`); a tensor network needs a bond dimension `3^(L^2)` across a cut. The Monte Carlo is a referee for the frame's Hamiltonian dynamics, not the dynamics: it samples `exp(-S)` and has no time evolution; the two meet exactly in two dimensions (gate E7: Euclidean `sigma a^2 = -ln u(beta) -> 4/beta`, the LINKS-1 chain's `(g^2/2) C_F` with `g^2 a^2 = 6/beta`).

**Machine.** NVIDIA GeForce RTX 4090 Laptop GPU, 15,944 MiB, `435.9 GB/s` measured, FP64 `0.372 TFLOP/s` (`engine/SANDBOX_4090.md` §1; FMA `416.1 GFLOP/s`, `conformance/BENCHMARKS.md:900`); host 32 threads, jobs through `~/.local/bin/grace-sched run --owner holon --kind "<what>" --peak <GB> --priority low --timeout 600 --wait 86400 -- <cmd>`, one at a time, never detached, inside `cargo_guard.sh` with `RAYON_NUM_THREADS=1 OMP_NUM_THREADS=1`; stop on the first resource breach. Device arm: kernels as `holon-gpu/kernels/*.cu` compiled to PTX (see Open points); VRAM through `holon-gpu::lease`.

## 2. Lattice, action, algorithm, second implementation

### 2.1 Geometry and action

Sites `n = (n1, n2, n3, n4)`, `n4` the Euclidean time; periodic in all directions; index `n1 + L1 (n2 + L2 (n3 + L3 n4))`; links `U_mu(n)` in SU(3) (18 f64), `mu = 1..4`; parity `p(n) = sum n_i mod 2`. Lattices `16^4`, `16^3 x 32`, `32^3 x 56`; the dimension `d` is a parameter (`d = 2` for E7). `S_G = beta sum_n sum_{mu<nu} [1 - (1/3) Re Tr P_{mu nu}(n)]`, `P_{mu nu}(n) = U_mu(n) U_nu(n+mu) U_mu^dag(n+nu) U_nu^dag(n)`. Plaquette observable: `<(1/3) Re Tr P>` over all `6V` plaquettes.

### 2.2 Update

One iteration is one heat-bath sweep then four over-relaxation sweeps (the CP-PACS mix, hep-lat/0206009 §II.B). A sweep visits `mu = 1..4` and for each `mu` parity `0` then `1` (links of one direction and parity share no plaquette: the sharding unit). For `U = U_mu(n)`: `Sigma` = sum over `nu != mu` of `U_nu(n+mu) U_mu^dag(n+nu) U_nu^dag(n)` and `U_nu^dag(n+mu-nu) U_mu^dag(n-nu) U_nu(n-nu)`; weight `exp[(beta/3) Re Tr (U Sigma)]`. For the subgroups `(1,2), (1,3), (2,3)` in turn: `W = U Sigma`, `b` its `2 x 2` block at rows and columns `(i,j)`, `b = k v` with `k >= 0`, `v` in SU(2) by the quaternion projection (`k = 0`: skip); `U <- X U`, `X` the embedded SU(2) element:
- heat bath: `X = Z v^dag`, `Z` in SU(2) with density `proportional to sqrt(1 - a0^2) exp(alpha a0)`, `alpha = (2 beta/3) k`, by the Kennedy-Pendleton algorithm (Phys. Lett. B156 (1985) 393), the other three components uniform on the sphere of radius `sqrt(1 - a0^2)`;
- over-relaxation: `X = (v^dag)^2` (preserves `Re Tr(X v)`).

After each iteration reunitarise every link (Gram-Schmidt on rows 1, 2; row 3 the conjugate cross product). RNG: xoshiro256++, state from SplitMix64 of a 64-bit hash of (campaign seed, chain, sweep, `mu`, parity, site). Chain A starts cold (`U = 1`), chain B hot (Haar-random links).

### 2.3 Ensembles

- `16^4`, `beta in {5.85, 5.95, 6.00}`: 2 chains x (2000 thermalisation + 12,000 production iterations), the plaquette read after every production iteration.
- `16^3 x 32`, `beta = 6.0`: 2 chains x (2000 + `200 x 200`) iterations, one configuration every 200 iterations: `400` configurations; `beta = 5.85`: 2 chains x (2000 + `400 x 200`): `800` configurations.
- `32^3 x 56`, `beta = 5.90`: 2 chains x (2000 + `50 x 200`) iterations: `100` configurations, the plaquette read after every iteration (CP-PACS Table I: 2000 to 20000 thermalisation, 200 between configurations). Each configuration is stored (`1.06 GB`).

### 2.4 Error estimators

**Plaquette.** The Madras-Sokal windowed integrated autocorrelation estimate (window `W` the first `W >= 6 tau_int`) on each chain's per-iteration readings, the two chains combined. The spacing of stored configurations is valid iff `tau_int <= 40` iterations for the plaquette and for the smeared `1 x 1` Wilson loop; otherwise the cells that read those configurations are UNRESOLVED. **Delete-one jackknife** over `N` configurations: `sigma^2 = (N-1)/N sum_i (x_i - x_bar)^2` (the variance of the `N` delete-one estimates is multiplied by `(N-1)`, not left as a plain variance).

### 2.5 Wilson loops, potential, Sommer scale

APE-smear the spatial links only: `10` steps, staple weight `0.35`, each step projected back to SU(3) by the POLAR projection `X -> X (X^dag X)^{-1/2}` followed by division by `det^{1/3}` (a unique map, covariant under gauge transformations; inverse square root by Newton iteration to `1e-14`); temporal links unsmeared. `W(r,t)` for on-axis `r = 1..8` and `t = 1..8`, averaged over the three spatial axes and all sites. `V_t(r) = ln[W(r,t)/W(r,t+1)]`; `V(r)` is `V_t(r)` at the smallest `t >= 2` such that `|V_t(r) - V_{t+1}(r)| <= 1 sigma` for all `r = 1..8` jointly (jackknife `sigma`); none: UNRESOLVED.

The lattice Coulomb function: `G(r) = int d^3k/(2 pi)^3 e^{i k.r}/(4 sum_i sin^2(k_i/2))` on the infinite lattice, `[1/r] = 4 pi G(r)`. String tension (reported): fit `V(r) = V_0 + sigma r - e [1/r]` over `r = 2..7` (uncorrelated, jackknife error). Sommer scale: force `F(r_I) = V(r) - V(r-1)` at the tree-level-improved distance `r_I` defined by `1/(4 pi r_I^2) = -[G(r) - G(r-1)]` (Guagnelli-Sommer-Wittig hep-lat/9806005 Eq. 2.2, 2.3); `r_0` from `r_I^2 F(r_I) = 1.65` (their Eq. 1.1) by linear interpolation in `r_I` between the two bracketing points.

**Scale rule.** No MeV. `a = 0.5 fm/(r_0/a)` is reported (the declared `r_0 = 0.5 fm`); nothing is fitted to a published value.

### 2.6 The independent second implementation

`holon-lqcd-ref` is a separate crate written from the text of this stake only by an author who has not read `holon-lqcd`'s source. It shares no source, types, RNG, update algorithm, projection code or extraction code with `holon-lqcd`, and depends only on `std`. Its choices differ by construction: SU(3) as nine `(re, im)` pairs in column-major order; a Metropolis update with a SYMMETRIC proposal `X = exp(i eps H)`, `H` traceless hermitian, `eps` tuned for acceptance `0.5`, hit count 10; a 64-bit PCG generator. Configurations are exchanged through a binary file (the three lattice extents as `u32`, then all links in the index order of §2.1, little-endian f64, column-major per site). The reference implements the polar projection, the lattice Coulomb function and the whole extraction of §2.5 from this text. Deterministic comparisons on the same stored configuration, and statistical comparisons of independent ensembles, are gate IMPL-G.

## 3. Bands, derived before any computation

A cell is inside iff `|ours - published| <= 3 sqrt(sigma_pub^2 + ceiling^2)` (plus `delta_def r_0/a` for `r_0`); VALID iff our own error `<= ceiling`; the ceiling is `1.5` times our expected error, the `1.5` covering a different estimator (CP-PACS: jackknife and fit-based errors differ by up to `25 %`).

| cell | published | `sigma_pub` | ceiling | band |
|---|---|---|---|---|
| G1a `16^4`, `beta = 5.85` | `0.575115` (Boyd Table 4, row `5.8500`, `16^4` column) | `3.3e-5` | `6e-5` | `0.574910 .. 0.575320` |
| G1a `16^4`, `5.95` | `0.587977` (row `5.9500`) | `1.9e-5` | `6e-5` | `0.587788 .. 0.588166` |
| G1a `16^4`, `6.00` | `0.593678` (row `6.0000`) | `2.4e-5` | `6e-5` | `0.593484 .. 0.593872` |
| G1b `32^3 x 56`, `5.90` | `0.58184394` (CP-PACS Table XXVIII) | `4.9e-6` (the larger of CP-PACS's `1.09e-6` and Boyd's `32^4` `4.9e-6`, Table 5 row `5.900`: a per-iteration error may omit autocorrelation) | `2.1e-5` | `0.581779 .. 0.581909` |
| G2a `r_0/a`, `16^3 x 32`, `6.0` | `5.369(9)` (EHK Table 2, row `6.0`) | `0.009` | `0.043` | `5.184 .. 5.554` (includes `delta_def = 1 %`) |
| G2a `r_0/a`, `5.85` | `4.103(12)` (row `5.85`) | `0.012` | `0.057` | `3.888 .. 4.319` |

Reported, not graded: `a sqrt(sigma)` `0.2189(9)` (`6.0`) and `0.2874(7)` (`5.85`) (EHK Table 2). EHK's string-tension ansatz (their Eq. 2.1, with off-axis separations, a fit-range scan and smearing `epsilon n ~ 4`) is not ours (on-axis, one lattice-Coulomb term, `10 x 0.35 = 3.5` against their `~4`), and there is no derived allowance for the difference: the first run fits both the continuum `1/r` and the lattice `[1/r]` form on the same stored data and reports the difference; grading it needs an amendment, committed alone, that fixes that allowance.

**Derivations.** G1a: CP-PACS's `1.09e-6` on `11.0e6` plaquettes per reading and `1.6e5` readings implies `4.4e-4` per reading; `16^4` has `3.9e5` plaquettes so `2.3e-3` per reading, `1.6e-5 sqrt(2 tau)` over `24,000` readings: `4e-5` at `tau = 3`; ceiling `6e-5`; band `3 sqrt(sigma_pub^2 + 6e-5^2)`. G1b: `2.83 x 1.09e-6 = 3.1e-6` if CP-PACS's error is honest, `1.4e-5` if Boyd's level is the truth (their `100` against our `100` configurations at `32^3 x 56`: the pessimistic case scales Boyd's `4.9e-6` by `2.83`); the ceiling is `1.5 x 1.4e-5 = 2.1e-5`. G2a: EHK's `4000` (`6.0`) and `8000` (`5.85`) configurations of `16^3 x 32` (EHK Table 1) against our `400` and `800`: `sqrt(10) = 3.16` times their statistical error; ceiling `1.5 x 3.16 = 4.74 sigma_pub`; band `14.5 sigma_pub + delta_def r_0/a`. `delta_def`: Guagnelli et al. (hep-lat/9806005 lines 99 to 106) state their `r_0` differs from EHK's by `0.9 +- 0.5 %` at `5.85` and `-1.2 +- 0.6 %` at `6.2`; `1 %` is a bound for both couplings.

**Sharpness.** Boyd's `dP/d beta = (0.587977 - 0.575115)/0.1 = 0.1286`; the `16^4` half-widths `1.9e-4 .. 2.1e-4` resolve `beta` to `1.5e-3`, the `32^3 x 56` half-width `6.5e-5` to `5.0e-4`. The `32^3 x 56` band applies at that volume only: Boyd's `16^4` at `5.90` is `0.581792(21)`, `5.2e-5` below CP-PACS's `32^3 x 56` value (and `3.8e-5` below the old band edge), and Boyd's `32^4` is `0.5818383(49)`; at `5.95` and `6.00` Boyd's `32^4` values (`0.5879738(40)`, `0.5936846(39)`) agree with the `16^4` values within errors. Resolving power: the `r_0` cells check to `3.4 %` and `5.3 %`, the plaquette cells to `3e-4 .. 1e-4` relative: this stake verifies the gauge instrument and nothing finer.

## 4. Gates

- **E1 closure.** After every iteration `max|U^dag U - 1| <= 1e-13` and `|det U - 1| <= 1e-13`.
- **E2g translation and covariance.** Under a Haar-random gauge transformation the plaquette average and `W(r,t)` are unchanged to `1e-13`; translating the field by one site by an independently written shift leaves them unchanged to `1e-13`; the polar-projected APE links transform covariantly, `S(U^g) = g S(U) g^dag`, to `1e-13`.
- **E3 staple identity.** Replace one random link by a random SU(3) matrix; the change of `S_G` by brute force over all `6V` plaquettes equals `-(beta/3) Re Tr[(U' - U) Sigma]` to `1e-12`, for `100` random links per direction on `4^4` and `8^3 x 16`.
- **E6 one-link distribution.** With all other links cold, `Sigma = 6 x 1` and the weight is the one-plaquette weight at `beta_eff = 6 beta`. Each draw starts from a fresh Haar-random link and applies `n_pass = 4` successive three-subgroup heat-bath passes (one pass is not equilibrium: a correct Kennedy-Pendleton pass from a Haar start reads `0.73` against `0.80` at `beta_eff = 20`; after two passes the mean is within noise), reading after the fourth. `10^6` draws at `beta = 5.9` (`beta_eff = 35.4`): the mean of `(1/3) Re Tr U` within `3 x 0.0560087/10^3 = 1.7e-4` of `0.887914893286`; four heat-bath passes followed by one over-relaxation step: the same.
- **E6b the heat-bath law across couplings.** The same procedure at `beta_eff in {1, 3, 6, 12, 35.4}`: exact means `0.060126554834, 0.203075050030, 0.422531739650, 0.677672037375, 0.887914893286`; per-draw standard deviations `0.254117, 0.276074, 0.254716, 0.159261, 0.056009`; bands `3 sigma/10^3`: `7.6e-4, 8.3e-4, 7.6e-4, 4.8e-4, 1.7e-4`. The exact values are trapezoid integrals over the two independent SU(3) eigenphases with the Haar weight `prod |e^{i theta_j} - e^{i theta_k}|^2`, identical to 12 digits at 800 and 1600 points.
- **E7 two dimensions, exact.** The same code at `d = 2`, `16 x 16`, `beta = 6.0`: `u = 0.422531739650` (plaquettes are independent in 2D; per-plaquette standard deviation `0.254716`; `sigma a^2 = -ln u = 0.8614907116`); `20,000` iterations, readings every iteration; the error is the Madras-Sokal estimate of §2.4 and the band is `3` times it (independent plaquettes would give `0.254716/sqrt(256 x 20000) = 1.1e-4`). At `beta = 2.5`: `u = 0.165323724255`, per-plaquette `0.273153`, the same rule.
- **E9g determinism.** Fixed seed: gauge field and plaquette sum bit-identical for 1, 2, 8 host threads. Device against host: after ONE iteration from a fixed Haar start the plaquette sum agrees to `1e-13` relative; over long runs the two chains are statistically, not bitwise, equal (data-dependent accept/reject and transcendental last bits differ) and the gate is G1 on both.
- **E10 estimators.** Two synthetic families, each `10^3` ensembles. (i) `N = 100` independent configurations, an exact exponential plus Gaussian noise of known covariance, fitted by the potential-type fit; the reference error is the standard deviation of the fitted parameter over the `10^3` ensembles and the mean reported (jackknife) error must match it within `10 %`. (ii) An AR(1) series of length `20,000` with `tau_int = 10` known exactly: the windowed error must equal `sigma sqrt(2 tau_int/n)` within `10 %`.
- **E11 lattice Green function.** `G(0,0,0) = 0.252731` (half of Watson's `(1/pi^3) int_0^pi d^3k/(3 - sum cos) = 0.505462`) and `G(1,0,0) = G(0,0,0) - 1/6 = 0.086064` (the lattice Poisson equation `6 G(0) - 6 G(e_1) = 1`) to `1e-8`; `4 pi r G(r) -> 1` at large `r` to `1e-3` at `r = 8`; `r_I(1)` from these values.
- **IMPL-G second implementation.** On the same stored configuration (`4^4`, `8^3 x 16`, `16^4`, `16^3 x 32`): plaquette sum, `W(r,t)` for all `r, t`, and the polar-projected APE links agree to `1e-11`; and from the same stored `W(r,t)`: `V(r)`, `r_I`, `F(r_I)`, `r_0` and `sigma` agree to `1e-9`. Independent ensembles at `8^4` and `16^4`, `beta = 5.85, 5.95, 6.0` (Metropolis against heat bath): plaquettes agree within `3` combined sigmas; the reference passes E7.
- **G1a, G1b, G2a** as §3; the two chains' means (after thermalisation) differ by `<= 3 sqrt(2) sigma`.

## 5. Plants (each must fire its first-named gate; a silent plant voids what it guards)

| plant | first red | also may |
|---|---|---|
| PL1 `beta x 1.01` in the updates only | E6 (`du/d beta_eff ~ 4/beta_eff^2 = 3.2e-3`, times `0.354`: `1.1e-3` against `1.7e-4`) | E6b, G1a, G1b (`0.1286 x 0.059 = 7.6e-3`), G2a |
| PL2 one staple with `U` for `U^dag` (plane `(1,4)`) | E3 | G1, G2a |
| PL3 Kennedy-Pendleton accept/reject omitted | E6b at `beta_eff = 12` (mean shift about `-0.016`, `33` band widths) and `20` (`-0.005`, `17`); at `beta_eff <= 3` the unaccepted draw leaves `[-1,1]` and E1 or a non-finite value fires first | E6, G1 |
| PL4 over-relaxation `X = v^dag` for `(v^dag)^2` | E6 (the link goes to its exact maximiser: mean `0.8879 -> 1`, `0.11`, `650` band widths) | G1 |
| PL5 temporal links never updated | IMPL-G (ensemble comparison at `8^4`) | G1a, G2a |
| PL6 spatial neighbour of `n_1 = L - 1` wrapped to `L - 2` in the shared neighbour table | E2g (translation); if the error is only in the update's staple, E3 | G1 |
| PL12 reunitarisation removed and a `1e-6` perturbation added per sweep | E1 | G1 |
| PL13 APE smearing without the SU(3) projection | IMPL-G (smeared links differ from the reference's polar projection) | G2a (E2g stays green: an unprojected staple sum is still covariant) |
| PL14 the jackknife variance computed as the plain variance of the `N` delete-one estimates (`(N-1)` dropped; error too small by `sqrt(N-1) = 9.95`) | E10 (i) | every VALID test |
| PL17 autocorrelation window `W = 1` | E10 (ii) | G1b |
| PL20 `[1/r]` replaced by `1/r` in the improved distance | E11 | G2a |

## 6. Kills

K1 any E or IMPL gate not MET: no physics cell is read. K2 any plant silent. K3 a resource breach: stop on the first breach; the cell is UNRESOLVED. K4 the constants of this stake (`beta`, lattices, iteration counts, smearing, fit rule, `delta_def`, ceilings) are not moved after a reading; a reading that wants others is an amendment, committed alone, dated. K5 each published number is transcribed from its table by a second reader before the freeze (§10).

## 7. Branches (exactly one per outcome, first match; a MISS is reported even when another cell is UNRESOLVED)

- (e) any E or IMPL gate not MET, or any plant silent: fix and rerun; nothing physical is read.
- (c) E and IMPL MET, and a G1 cell MISS (VALID), or the two chains' means differ: the exact instrument disagrees with the published plaquette; equilibration and the update law are the suspects.
- (c2) E and IMPL MET, no VALID G1 MISS, and a G2a cell MISS (VALID): the length scale disagrees with the published value; the Wilson-loop and `r_0` extractions are examined with equal weight.
- (d) E and IMPL MET, no VALID MISS, some cell UNRESOLVED: more configurations or a longer spacing are owed.
- (a) everything MET: REPLICATION of Boyd et al. Table 4, CP-PACS Table XXVIII and Edwards-Heller-Klassen Table 2 (`r_0/a`) by an independently cross-checked implementation.

## 8. Cost and resources

**Operations.** A link update costs about `4.3e3` flops (from CP-PACS's Table III: `4310, 4098, 3940, 3463` at `beta = 5.9, 6.1, 6.25, 6.47`, taking their sustained fraction `0.40` of the `614 GFLOPS` peak, `237.5` and `264.6 GFLOPS` for heat bath and over-relaxation; a matrix-product count agrees). Per sweep: `16^4` `1.1e9`, `16^3 x 32` `2.3e9`, `32^3 x 56` `3.2e10`. Sweep counts: `16^4`: `3` couplings x `2` chains x `14,000` iterations (thermalisation included) x `5` sweeps = `4.2e5` sweeps (`3.6e5` production only), `4.6e14` flops; `16^3 x 32`: `1.24e6` sweeps, `2.8e15`; `32^3 x 56`: `1.2e5` sweeps, `3.8e15`. Total about `7.1e15` flops (`7.0e15` counting production sweeps only). The FP64 FMA lower bound at `0.372 TFLOP/s` is `1.9e4` s. These are CP-PACS-derived counts at a sustained fraction of a different machine; no banked timing of this kernel on this card exists (no lattice-gauge kernel is in `engine/crates/`).

**First deliverable of the crate: the measured rate.** The measured sweeps per second of `32^3 x 56`, `16^3 x 32` and `16^4` on the card and on one host thread, in `data/`, before any physics cell is run; the run plan and every duration in a campaign record are that number times the sweep counts above. The FMA bound is a bound, not an estimate.

**Memory and disk.** `32^3 x 56` on the card: gauge `1.06 GB`, plaquette partial sums `< 0.01 GB`, nothing else (no quark vectors; no smeared copy, since the Wilson loops are measured on `16^3 x 32`). `16^3 x 32` on the card: gauge `0.075 GB`, two smeared copies `0.15 GB`, `W(r,t)` scratch `< 0.1 GB`. Host `--peak 3`. Disk: `1.06 GB` per stored `32^3 x 56` configuration, `106 GB` for the 100 (later stakes read them); `16^3 x 32` configurations `0.075 GB` each, `60 GB` for the `800`; not reserved anywhere yet. The resumable unit is one configuration (its 200 iterations are 1000 sweeps); each writes its result before the next starts.

## 9. Not claimed

Anything with quarks; a continuum limit; the string tension (reported, not graded); a statement about other lattices than those staked; that the Euclidean ensemble is the frame's dynamics; any replacement of an entry of the kernel's nucleus table. The cells verify the gauge instrument to the resolving power of §3, nothing finer.

## 10. Sources: table and row of every published number

| number | source |
|---|---|
| `0.575115(33)`, `0.587977(19)`, `0.593678(24)` | Boyd et al., Nucl. Phys. B469 (1996) 419, hep-lat/9602007, Table 4 (`16^3 x 4` and `16^4`), rows `5.8500`, `5.9500`, `6.0000`, the `16^4` column (headed "1 - P0" in the PDF; the values are the plaquette itself, checked against CP-PACS) |
| `0.581792(21)` (`16^4`, `5.9000`), `0.5818383(49)` (`32^4`, `5.900`), `0.5879738(40)`, `0.5936846(39)` (`32^4`, `5.950`, `6.000`) | Boyd Table 4 and Table 5, same rows, last column |
| `0.58184394(109)` | CP-PACS, Aoki et al., Phys. Rev. D 67, 034503, hep-lat/0206009, Table XXVIII, `beta = 5.90`, lattice `32^3 x 56` (Table I) |
| `r_0/a = 5.369(9)`, `4.103(12)`; `a sqrt(sigma) = 0.2189(9)`, `0.2874(7)`; `16^3 x 32`, `4000` and `8000` configurations | Edwards, Heller, Klassen, Nucl. Phys. B517 (1998) 377, hep-lat/9711003, Table 2 rows `6.0`, `5.85`; Table 1 |
| `delta_def` (`0.9 +- 0.5 %` at `5.85`, `-1.2 +- 0.6 %` at `6.2`); `G` and `r_I` (Eq. 2.2, 2.3), `r_0^2 F = 1.65` (Eq. 1.1) | Guagnelli, Sommer, Wittig, Nucl. Phys. B535 (1998) 389, hep-lat/9806005, lines 99-106; Eq. 1.1, 2.2, 2.3 |
| CP-PACS's iteration mix, thermalisation `2000 - 20000`, spacing `200`; timing `0.28` h on `256` nodes at `32^3 x 56`; `237.5` / `264.6` GFLOPS of `614` | hep-lat/0206009 §II.B, Table I, Table III, §I |
| Watson integral `0.505462` | standard value; the author confirms it numerically (E11) |
| exact one-link and 2D plaquette integrals | computed for this draft (trapezoid on the SU(3) eigenphases, 12 digits at two resolutions); the second implementation recomputes them |

## 11. Open points

1. Rust only against CUDA: the device arm needs kernels, the precedent is `holon-gpu/kernels/*.cu`; if that is not "Rust only", the `32^3 x 56` ensemble has no device arm and the CPU arm carries `16^4` and `16^3 x 32` only.
2. The second implementation's independence rests on its author not reading the first; this cannot be enforced.
3. The Watson integral and the `G` values are stated from memory of the standard result and verified by hand only for the Poisson relation; E11 is the confirmation.
