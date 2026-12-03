# JOIN-UNCERT-1 stake: J1 with its input uncertainty

Frozen 2026-12-02, before any number below is computed by machine. An adversarial reader reviewed the draft (compile check and hand arithmetic only, nothing run); its fixes, made before the run, are: U3 is staked against the nonlinear paper fraction 0.505 (0.524 is the linear figure, printed), the reading of the fraction is printed in every branch with its standard error, the 15 % widths are labelled placeholders and swept, and the Planck uncertainties of H0 and Omega_Lambda from `conformance/sources/SOURCES1.md` enter the draws. Campaign 56. Instrument: `engine/crates/holon-closure/examples/join_uncert1.rs`. The paper results below are hand arithmetic from the joining relation's powers; the run prints each staked quantity beside them.

## The question

FRAME-JOIN-1 (`FRAME_JOIN1_RESULTS.md`) reads `r = N_pred / N_meas = 1.929` at its staked inputs, `3.6 %` inside the upper edge of the band `[1/2, 2]`. The stake of that campaign calls the band narrower than the propagated input uncertainty (a factor `1.6` at one sigma). The question is what fraction of draws lands in `[1/2, 2]` when every input is drawn from its recorded uncertainty, and what the distribution of `r` is.

## The model, by reference to existing code

`r = K_join / (n* N_meas)`. `K_join = joining_constant(228.75, 174.0)` and `N_meas = Universe::new(67.4, 0.685).n_final()` are the functions of `engine/crates/holon-closure/src/frame.rs`. `n*` is the fixed point of `FRAME_JOIN1_STAKE.md` R3: `n = (d / eta) |A(kappa)|`, `kappa = c y^2 sqrt(n / h)`, with the walk's local scaling `|A| ~ kappa^p`, `p = 0.85` (`FRAME_JOIN1_STAKE.md`, "the band": table (b), washout 10 and 46, kappa 0.03 to 0.1). The sampled model is this power law about the banked fixed point `n0 = 1.68561e4` (`FRAME_JOIN1_RUN.txt`, primary row, `r0 = 1.92861`); the walk is not re-run per draw. The power law is the same one that stake used for its band.

With `p = 0.85` the fixed point scales as `n* ~ (c y^2)^a (d / eta)^b h^(-q)` with `b = 1 / (1 - p/2) = 1.739130`, `a = p b = 1.478261`, `q = (p/2) b = 0.739130`. Then `r` scales as

`r = r0 (y/y0)^(-2a) (d/d0)^(-b) (eta/eta0)^(+b) (c/c0)^(-a)`.

The joining constant carries `1/h`, so `r ~ h^(-1) h^(+q) = h^(-0.260870)`; `h`, `g*`, `v`, `K` and the exponent `p` are fixed and do not enter the draws.

## The input list (each value and uncertainty as the records give them)

| input | central | uncertainty drawn | source |
|---|---|---|---|
| `y_tau` at 1e16 GeV, tan beta 50 | `0.535` | `15 %` PLACEHOLDER (a bracket, not a measurement; one sigma, Gaussian) | `FRAME_JOIN1_STAKE.md` R3 and the band paragraph: "+-15 %"; R3 also writes "10 to 20 %" |
| `d`, excess per unit net per frame count | `8.92e-3` | `15 %` PLACEHOLDER (a bracket, not a measurement; one sigma, Gaussian) | `FRAME_JOIN1_STAKE.md` the band paragraph: "+-15 %"; the sphaleron factor `8/23` inside `d` is from memory in that stake |
| `eta_obs` | `6.1e-10` | `0.04 / 6.12` of the central, i.e. `0.6536 %` (one sigma, Gaussian) | `conformance/baryo/t5/RESULTS.md`: "Planck 6.12+-0.04 x 1e-10"; the central `6.1e-10` is the stake's own |
| `c`, the reader's coefficient | `4.83e-3` | uncertainty to be opened at its source (Garbrecht, Glowna, Schwaller, arXiv:1303.5498); held fixed | `FRAME_JOIN1_STAKE.md` R3; the supersymmetric `c` is unretrieved and gives the row `2c` there, outside this campaign |
| `H0`, `Omega_Lambda` (in `N_meas`) | `67.4`, `0.685` (the record centres are kept; Planck 2018 gives `67.36`, `0.6847`) | `0.54 / 67.36 = 0.80 %` and `0.0073 / 0.6847 = 1.07 %` (one sigma, Gaussian, independent) | `conformance/sources/SOURCES1.md`, Planck 2018 (arXiv:1807.06209 Table 2). `N_meas = c / (H0 l_P sqrt(Omega_Lambda))` (`frame.rs` `horizon_cells`, `final_horizon_cells`), so `r` goes as `H0 Omega_Lambda^(1/2)`. Planck's two are positively correlated (about 0.9); the draws do not apply it |
| exponent `p` | `0.85` | uncertainty to be opened (unmeasured at washout 2.864); held fixed | `FRAME_JOIN1_STAKE.md`, "the band" |
| `K`, `v`, `g*`, `h`, the walk's coefficient | `2.864`, `174`, `228.75`, `25.1067` | uncertainty to be opened at its source; held fixed | `FRAME_JOIN1_STAKE.md` R1, R2 |

Every result below is conditional on the placeholder `sigma_y = sigma_d = 15 %` (a bracket from `FRAME_JOIN1_STAKE.md`, not a measurement). `c` is held fixed, so the spread is a lower bound: with `c` at `15 %` the linear width would be `0.56`. `v = 174` GeV is rounded: `246.2197 / sqrt 2 = 174.10` shifts `r` by `-0.23 %`. The draws are independent; no correlation among them is applied.

## The sampler

SplitMix64 with seed `2026120201` (the state starts at the seed; each call adds `0x9E3779B97F4A7C15` and mixes). A uniform is `((x >> 11) + 1) / 2^53`, in `(0, 1]`. Box-Muller returns the cosine value first and keeps the sine value as the spare, carried across draws. Normals by Box-Muller from two uniforms, both outputs used. `100000` draws; each draws five normals `z_y, z_d, z_eta, z_H, z_O` in that order and sets `y = 0.535 (1 + 0.15 z_y)`, `d = 8.92e-3 (1 + 0.15 z_d)`, `eta = 6.1e-10 (1 + 0.006536 z_eta)`, `H0` and `Omega_Lambda` as relative factors `1 + 0.0080 z_H` and `1 + 0.0107 z_O`, and multiplies `r` by `(1 + 0.0080 z_H)(1 + 0.0107 z_O)^(1/2)`. A draw with a non-positive input is discarded and counted; the expected count is zero. The percentile `p` of the sorted sample is the element at index `floor(p (n - 1) + 0.5)`. Band edges are inclusive.

## Paper results (before the run)

- **The log-derivatives of `r`**: `d ln r / d ln y = -2a = -2.956522`; `d ln r / d ln d = -b = -1.739130`; `d ln r / d ln eta = +b = +1.739130`; `d ln r / d ln c = -a = -1.478261`; `d ln r / d ln H0 = +1`, `d ln r / d ln Omega_Lambda = +1/2`.
- **The linear width**: `sigma_lin = sqrt((2a x 0.15)^2 + (b x 0.15)^2 + (b x 0.006536)^2 + 0.0080^2 + (0.0107 / 2)^2) = sqrt(0.196672 + 0.068053 + 0.000129 + 0.000064 + 0.000028) = 0.5147` in `ln r`. The terms are `0.4435`, `0.2609`, `0.0114`, `0.0080`, `0.0053`.
- **The fraction in band from the width**: with `ln r0 = 0.656800`, the upper edge is `ln 2 - ln r0 = 0.036347` above the centre and the lower edge is `ln r0 - ln(1/2) = 1.349947` below it. A normal in `ln r` of median `r0` and width `0.5146` (without the cosmology terms) puts `Phi(0.07063) - Phi(-2.6231) = 0.5282 - 0.0044 = 0.524` in the band. This linear figure omits the skew and the median `2.7 %` above `r0`; U3 is staked on the nonlinear figure `0.505`.

## Staked

- **U0, the centre (instrument check).** `joining_constant(228.75, 174.0) / (1.68561e4 x N_meas)` reads `1.9286 +- 0.0001`, and `N_meas` reads `1.026028e61` to its printed digits.
- **U1, the exponents (instrument check).** A numerical solution of the fixed point `n = (d/eta) a0 (c y^2 sqrt(n/h))^p` (bisection in `ln n`, `a0` set so the root is `n0` at the central inputs), differentiated by central differences of `+-1 %` in each input, gives `d ln r / d ln y`, `d ln r / d ln d`, `d ln r / d ln eta`, `d ln r / d ln c` within `1e-3` of `-2.956522`, `-1.739130`, `+1.739130`, `-1.478261`.
- **U2, the linear width.** `(ln p84 - ln p16) / 2` of the `100000` sampled `r` lies within `10 %` of `0.5147`, in `[0.4632, 0.5662]`.
- **U3, the fraction in band.** The sampled fraction of draws in `[1/2, 2]` is within `0.02` of `0.505`, the nonlinear paper value (third-order cumulants of `ln(1 + 0.15 z)`: skew of `ln r` about `+0.32`, standard deviation about `0.529`, median about `1.027 r0`). `0.524` is the linear normal figure; it is printed and not staked.
- **U4, the median.** The sampled median of `r` over `r0` lies in `[0.95, 1.10]`.
- **U2 and U3 check the sampler against the paper formula; the finding is the reading of the fraction `f` (the branches below).**
- **Reported, not staked.** The sweep of the placeholder width at `10 %`, `15 %`, `20 %` (same seed): half-width, median and fraction; the linear normal fraction `0.524`; The median and the 16th and 84th percentiles of `r`; the fractions below `1/2` and above `2`; the mean of `ln r`; the discard count.
- **Plants.** P1 (an instrument check): the numerical exponent in U1 for `y` compared against `+2.956522` (the sign of one power reversed) must fail the U1 test. P2: the linear width computed with the feedback sign wrong, `b = 1 / (1 + p/2) = 0.701754` and `a = p b = 0.596491`, is `0.2079` with the cosmology terms; U2 evaluated against it must fail, and U3 evaluated against the fraction that width predicts (`0.5695`, bar `0.02`) must fail. A single sign flip in an independent product leaves the linear width unchanged, so P1 acts on U1 and P2 acts on U2 and U3.

## Branches (the first that applies)

- **B1.** U0, U1 or a plant fails: instrument fault; nothing below is read.
- **B2.** U2 fails: the sampled width and the propagated width disagree; the nonlinearity of the power law is larger than the paper figure carries; report both widths.
- **B3.** U3 or U4 fails: the nonlinear paper fraction does not describe the sample; the sampled fraction is the number.
- **B4.** All hold. The reading of the fraction `f`, printed in every branch with its standard error `sqrt(f (1 - f) / 100000)`: **R1** `f >= 0.51`: the band holds in more than half of the draws; **R-half** `0.49 <= f < 0.51`: about half; **R2** `0.25 <= f < 0.49`: a minority; **R3** `f < 0.25`: few. Every reading is conditional on the placeholder widths.

## What it decides, and what it does not

It decides how much of J1's `MET` is the margin and how much is the input spread, for the three inputs whose uncertainty a record gives. It does not open `c`, `H0`, `Omega_Lambda`, the exponent or the walk's own coefficient, and it does not re-run the walk per draw. A fraction near one half is the reading `FRAME_JOIN1_STAKE.md` anticipated: the band is narrower than the input spread.
