# WEAK-1B stake: the two readings the first arms showed to need a different instrument setting

Frozen before any run of the arms named here. `WEAK1_STAKE.md` and its two amendments are unchanged and their arms were run as staked (`WEAK1_RESULTS.md` reports their verdicts). Two things in those runs were the instrument's, not the weak force's, and are re-asked here with the setting stated first and the bars written before the new arms run.

What the first runs showed (the numbers are in `weak1_runs/`): (a) the first gap at `v = 3`, `g = 1`, `L = 4` falls with the truncation, `jmax2 = 3, 4, 5, 6`: `2.00729, 1.86241, 1.81522, 1.79820`, ratio of successive differences `0.32, 0.36`; the staked V1 pair (`jmax = 5/2` against `2`) differs by `2.5 %`, over the `2 %` bar. (b) The probe arms at charges `(1/2, 1/2)` and `(1, -1)` on `L = 5`, `jmax = 3/2`: the photon steps fall from `0.228` to `0.200` and the Z energy rises linearly with slope `~ 0.85`, against a saturating harmonic energy. A unit charge on a field whose screening charge is supplied by a rotor of `j <= 3/2` is not in linear response: the induced rotor momentum `p = M j_src` reaches `~ 2`.

## B1. W1 at a converged truncation

`L = 4`; the five W1 cells `(v, g) in {(2.5,1), (3,1), (3.5,1), (3,0.75), (3,1.5)}`, `g' = 0`, `q = 0`; the first gap `D(jmax2)` at `jmax2 = 4, 5, 6`. Reading: `a(jmax2) = D / harmonic_gap`, and the Aitken extrapolation in `jmax2`, `D_inf = D6 - (D6 - D5)^2 / ((D5 - D4) - (D6 - D5))`, `a_inf = D_inf / harmonic_gap`. VALID iff `|D6/D5 - 1| <= 0.02` in the cell. Bar (as W1): `|a - 1| <= max(0.08, eps2)`, `eps2 = 4/(g v^3)`, applied to `a(6)` and `a_inf`. MET iff in every VALID cell both readings are inside; MISS if a VALID cell has one outside; UNRESOLVED for a cell that is not VALID. Scaling (as W1): `D_inf/(g v/2)` varies by at most `0.15` over the three `g` at `v = 3` and over the three `v` at `g = 1`.

## B2. The probes in linear response

`L = 4`, `jmax2 = 4` and `5`, `g = g' = 1`, `v = 3`, `q = 0`, probes from `s1 = 0` to `s2 = r`, `r = 1, 2, 3`, charges scaled by `s = 0.2`: photon `(t, y) = s (1/2, 1/2)`, Z `(t, y) = s (1, -1)`. Energies are divided by `s^2` (the harmonic probe energy is quadratic in the charge); `E(0) = 0`. (i) photon: each step `E(r) - E(r-1)` within `max(0.10, eps2)` of `e^2 Q^2 / 2 = 1/4` (per unit `Q`, `Q = 1`); (ii) Z: the steps for `r = 2, 3` each at most `0.2` of `1/4`, and each `E(r)` within `max(0.10, eps2)` of the harmonic probe energy (computed for the same scaled charge). MET iff both at the larger `jmax2` and at the smaller the same two statements hold or the readings move toward the bar with `jmax2`; MISS if (i) or (ii) is outside at `jmax2 = 5` (named); a `jmax2 = 4` against `5` difference over `10 %` in any `E(r)` makes the cell UNRESOLVED. Also read, not staked: the same at `s = 0.1`, to show the quadratic scaling.

## B3. Plant

**PB** the unscaled probes of the first runs (`s = 1`, the staked charges) at `L = 4`, `jmax2 = 5`, `s1 = 0`, `r = 1..3`: the Z energy per unit `s^2` must differ from the `s = 0.2` reading by `>= 0.2` relative at `r = 3` (the nonlinear regime exists). FIRES iff so; silent otherwise voids B2's reading that the first arms' failure was the charge size.

## Expectations typed before the data (not stakes)

`a_inf` near `1.05 - 1.07` at `(3, 1)` (the zero-point anharmonic shift `~ eps2/2`); the photon step flat at `0.25` to `3 %` at `s = 0.2`; the Z energy within `10 %` of the harmonic probe energy.
