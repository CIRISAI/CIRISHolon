# UNCERT-TABLE-1 stake: one table of propagated uncertainty

Frozen 2026-12-02, before any number below is computed by machine. An adversarial reader reviewed the draft (compile check and hand arithmetic only, nothing run); its fixes, made before the run, are: the partner-scale edges and the lifetime are tested for symmetry in their logarithms, published uncertainties from `conformance/sources/SOURCES1.md` replace most "to be opened" entries, `y_tau` and `d` are labelled placeholders, and the row 12 bar is the record's own 0.0005. Campaign 93. Instrument: `engine/crates/holon-unify/examples/uncert_table1.rs` (std only; calls `running::unification_scale`, `proton::lifetime_years`, `order_limit::c_max`, `links::nonrelativistic_meson`, `cell::species_total`, `cell::cell_length`, `units` constants). Constants taken from other crates carry their file paths in comments (`frame.rs` lines 40 to 57; `FRAME_SUMMARY.txt`; `FRAME_JOIN1_STAKE.md`; `units.rs`).

## The question

Every numerical prediction of `PREDICTIONS.md` is recomputed from one common parameter set, with the inputs' recorded uncertainties propagated, measurement uncertainty and model uncertainty in separate columns. This stake fixes the table's design and stakes its internal consistency: each recomputed central value reproduces the prediction's published figure to its printed digits. It stakes no agreement with nature.

## The common parameter set

`H0 = 67.4` km/s/Mpc, `Omega_Lambda = 0.685` (`FRAME_SUMMARY.txt`); PDG 2024 inputs at `M_Z`: `1/alpha_em = 127.951`, `sin^2 theta_W = 0.23122`, `alpha_s = 0.1179` (`units.rs`); tan beta `50`, superpartner scale `3 TeV` and `1 TeV` as the predictions print them, DR-bar, two loops with Yukawa terms (`running.rs` `Config::stake`); NuFIT 6.0 splittings `7.49e-5`, `2.513e-3` (normal), `2.484e-3` (inverted) eV^2 (`FRAME_JOIN1_STAKE.md` R2); `eta_B = 6.1e-10`, `g* = 106.75` and `228.75`, `v = 174` GeV; the walk's `n* = 1.68561e4` (`FRAME_JOIN1_RUN.txt`, carried).

## The table's design

One row per prediction `1` to `15`. Columns:

1. **value**: the recomputed central value, printed beside the published figure.
2. **inputs used**, each with its source record.
3. **measurement uncertainty, propagated**: linear, central differences at one sigma, independent inputs, from uncertainties a record states. The inputs with a stated uncertainty are `1/alpha_em` (`+-0.009`), `sin^2 theta_W` (`+-0.00004`) and `alpha_s` (`+-0.0009`) (`units.rs`, PDG 2024; PDG 2026 in SOURCES1.md gives `sin^2 theta_W +- 0.00006` and `alpha_s = 0.1180 +- 0.0009`, printed beside), `eta_B` (`6.12 +- 0.04` e-10, `conformance/baryo/t5/RESULTS.md`), `H0 = 67.36 +- 0.54` and `Omega_Lambda = 0.6847 +- 0.0073` (Planck 2018, `conformance/sources/SOURCES1.md`; the record centres `67.4` and `0.685` are kept), NuFIT 6.0 (`dm21 +- 0.19e-5`, `dm31 +0.021/-0.019 e-3`, inverted `|dm32| +- 0.020e-3`, SOURCES1.md), the walk's `k1` (`4e-5` relative, `CELL1_RESULTS.md`). The Planck `H0` and `Omega_Lambda` are positively correlated (about 0.9); the table propagates them as independent and prints the correlated width beside (about 1.3 % on row 11). No other correlation is in any record; the PDG correlation between `1/alpha_em` and `sin^2 theta_W` is to be opened.
4. **model uncertainty**: the spread a record already gives: across tan beta `45` to `55` and partner scale `1` to `3` TeV (rows 4, 5, 7), the ordering (row 3), the two runs' content (row 8), the species rule (row 14), the formula error (row 12), the staked bar (row 13), `y_tau` and `d` through the local scaling `|A| ~ kappa^0.85` (row 11), printed as "PLACEHOLDER (bracket, not a measurement)": `y_tau +-15 %` and `d +-15 %` are not measurements (`FRAME_JOIN1_STAKE.md`, the band paragraph). The measured inputs of `y_tau` are the tau mass (`0.005 %`), the top (`0.16 %`) and `m_b` (`0.14 %`) (SOURCES1.md), so the `15 %` is entirely model uncertainty.
5. **measured value** where one exists, with its record.

## Rows whose inputs' uncertainties are in no record (these print "to be opened")

- Rows `1`, `2`, `3`, `11`: `H0` and `Omega_Lambda` now carry Planck 2018 uncertainties from SOURCES1.md (row 1: `1.9 %` on `Lambda`; row 2: `0.96 %` on the final Hubble rate; row 3: `0.48 %` on `m_light`; row 11: `0.96 %` on `r`, independent). The times to a share of `0.81` and `0.98` in row 2 follow `N` and are to be opened.
- Row `3` and row `11`: NuFIT 6.0 (SOURCES1.md) is the centre; the NuFIT 6.1 centres (`7.537e-5`, `2.511e-3`, `2.483e-3`) are printed as a shifted line.
- Row `6`: the map from `y_tau` to tan beta; the row carries the record's range only.
- Row `8`: the walk's numerical precision on `n*` (the `eta_B` part is propagated; in the staked run `n*` goes as `eta^(-1.739)`, so `T*` goes as `eta^(0.870)`: `0.57 %`).
- Row `11`: the reader's coefficient `c`, the exponent `0.85`, `K`, `g*`; `v = 174` is rounded (`246.2197 / sqrt 2 = 174.10` shifts `r` by `-0.23 %`, printed). The `eta_B` and `N_meas` parts are propagated; `y_tau` and `d` are placeholders.
- Rows `4`, `5`, `7`: the PDG correlations, the high-scale threshold, the prefactor `k` and the hadronic matrix element of the proton lifetime.
- Rows `9`, `10`, `15`: no uncertainty applies (exact statements); the measurement columns print "none".
- Rows `13`, `12`: no measured input with an uncertainty enters; the model column carries the record's bar.

Rows `6`, `9`, `10`, `15` are carried from their records and are not recomputed; no statement below covers them.

## Paper results (before the run)

- Row `11`: `N_pred = K_join / n* = 3.3355e65 / 1.68561e4 = 1.979e61`; `r = 1.929`. With `p = 0.85`, `b = 1 / (1 - p/2) = 1.739130`, `a = p b = 1.478261`: the model width of `ln r` is `sqrt((2a x 0.15)^2 + (b x 0.15)^2) = 0.5145` (a factor `1.67` at one sigma) and the measurement width is `b x 0.04 / 6.12 = 0.01137`.
- Row `8`: `T = M_Pl / sqrt(1.66 sqrt(g*) n)`; `n = 5.56e4`, `2.55e4` at `g* = 106.75` give `1.25e16` and `1.85e16` GeV; `n = 1.68561e4` at `g* = 228.75` gives `1.88e16` GeV. `n` goes as `1 / eta_B`, so `T` goes as `eta_B^(1/2)` and the `eta_B` uncertainty gives `0.33 %` on `T`.
- Row `3`: `m = 2.2404` meV; normal sum `61.360`; inverted sum `101.264` meV.

## Staked

Each recomputed value rounded half away from zero to the stated digits equals the published figure.

- **T1 (row 1).** `3 / N^2 = 2.849723e-122` per cell squared (7 digits).
- **T2 (row 2).** (The share today is an identity, an instrument check.) `H0 sqrt(Omega_Lambda) = 55.78` (4); the time to a share of `0.81` is `3.41` Gyr (3); to `0.98` is `17.13` Gyr (4); the share today `0.685` (3).
- **T3 (row 3).** `m_light = 2.24` meV (3); `m2 = 8.94` (3); `m3 = 50.18` (4); normal sum `61.36` (4); inverted sum `101.26` (5), PDG convention `m2^2 = m3^2 + |dm32|`, `m1^2 = m2^2 - dm21`.
- **T4 (row 4).** The partner scale at which `M_U = 1.85e16` GeV is `522` GeV (3 digits) and at `1.25e16` GeV is `1724` GeV (4), by bisection in `ln m_S`, tan beta 50.
- **T5 (row 5).** `1/alpha_U = 26.025` at 3 TeV (5 digits) and `25.18` at 1 TeV (4); the mismatch `|D| / (1/alpha_U)` at 3 TeV is `0.49 %` (2).
- **T7 (row 7).** The proton lifetime, bare formula `k = 1`: `2.31e35` yr at 3 TeV and `9.05e35` yr at 1 TeV (3 digits each).
- **T8 (rows 8 and 11).** `T` at `n = 5.56e4`, `g* = 106.75`: `1.25e16` GeV; at `n = 2.55e4`: `1.85e16`; at `n = 1.68561e4`, `g* = 228.75`: `1.88e16` (3 digits each).
- **T11 (row 11).** `N_pred = 1.979e61` (4); `r = 1.929` (4); the margin `(2 - r) / 2 = 0.036` (2); the model width of `ln r` `0.5145` (4) and the measurement width `0.01137` (4).
- **T12 (row 12).** `c_max` at washout `50`, `55`, `60`, `p = 0.5`: `0.3508`, `0.3523`, `0.3537` (4 digits), each, rounded to four digits, within `0.0005` (the record's own formula error) of the measured `0.35040`, `0.35195`, `0.35335`.
- **T13 (row 13).** The SU(3) meson centre `3.7238` to a relative `5e-4`. The digits are staked in `ARITH1_STAKE.md`, where the last digit of the chain is the question.
- **T14 (row 14).** `l = 2 sqrt(k)` from `species_total(0.434303)`: `3.25`, `3.53`, `3.71` (3 digits).
- **TL (propagation is symmetric).** The partner-scale edges and the lifetime respond exponentially to `alpha_s`, so for them the test is on `ln(m_S edge)` and `ln(tau)` and their widths are printed as factors. The linear test stays for `1/alpha_U` and `M_U` at 3 TeV. For each propagated quantity (the two partner-scale edges, `1/alpha_U`, `M_U` at 3 TeV, the proton lifetime at 3 TeV) and each of the three PDG inputs, the response (in the logarithm for the edges and the lifetime) to `+sigma` and to `-sigma` have sums of magnitudes within `10 %` of each other (`|up + down| <= 0.1 (|up| + |down|)`), or both are below `1e-6` of the central value.

## Plants (all must be caught)

- **P-ml.** A lightest mass of `20` meV in row 3 gives a normal sum that does not round to `61.36`.
- **P-v.** `v = 246` GeV in the joining relation gives `r = 1.929 / 3.9952 = 0.4827`, outside `[1/2, 2]`.
- **P-k.** `l = 2 k` in row 14 does not round to `3.25`.
- **P-set.** The earlier parameter set (`units.rs` `ALPHA_EM_INV_MZ = 127.930`, `ALPHA_S_MZ = 0.1180`; this `alpha_s` is also the PDG 2026 value, so the plant differs by its `1/alpha_em`) gives a `1/alpha_U` at 3 TeV that does not round to `26.025`.

## Branches (the first that applies)

- **B1.** A plant is not caught: instrument fault; the table is not read.
- **B2.** T1 to T14 and TL all hold: the table's central values are internally consistent with the published figures, and its propagated columns are the linear propagation of the stated uncertainties.
- **B3.** Any of T1 to T14 or TL fails: the lines marked `FAILS` name the row; the table is printed with that row marked and the published figure is checked against its record.

## What it decides, and what it does not

It decides whether the predictions' published figures follow from one parameter set and which uncertainties a record already supplies. It does not open any uncertainty marked "to be opened", does not rerun the walk, the lattice or the stabilizer search, and does not compare any row with a measurement.

## Figures the record must correct

- `PREDICTIONS.md` item 11 says "factor `1.6` at one sigma"; `exp(0.5145) = 1.673`, so the figure is `1.7`. The width itself carries the placeholder `15 %` on `y_tau` and `d`.
