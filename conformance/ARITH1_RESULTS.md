# ARITH-1, UNCERT-TABLE-1 and JOIN-UNCERT-1 results

Run 2026-12-02 on stakes frozen the same day (`ARITH1_STAKE.md`, `UNCERT_TABLE1_STAKE.md`,
`omega/JOIN_UNCERT1_STAKE.md`); outputs `ARITH1_RUN.txt`, `UNCERT_TABLE1_RUN.txt`,
`omega/JOIN_UNCERT1_RUN.txt`; instruments `arith1.rs` and `uncert_table1.rs` in `holon-unify/examples`
and `join_uncert1.rs` in `holon-closure/examples`. Campaigns 68, 93 and 56.

## The horizon ratio with its inputs drawn (campaign 56)

Branch B4, every check holding. With the tau coupling and the dilution each drawn at `15 %`, a bracket
from `FRAME_JOIN1_STAKE.md` and not a measurement, the ratio `r = N_pred / N_meas` has median `1.975`
and a 16-to-84 range of `1.208` to `3.410`. It lies in `[1/2, 2]` in `0.5085 ± 0.0016` of 100,000
draws, and above 2 in `0.4904`. At `10 %` the fraction is `0.530`; at `20 %`, `0.487`.

**The horizon result holds in about half of the draws.** `r = 1.929` sits `3.6 %` inside the band's
edge, and the inputs' bracket is a factor `1.67`. The measured inputs (the matter excess, `H0`,
`Omega_Lambda`) contribute `1 %`; the spread is the model's.

## One table of propagated uncertainty (campaign 93)

Branch B3: one recomputed figure does not read as published (below). Every other row reproduces its
published digits, and every response is linear as staked. The table is `UNCERT_TABLE1_RUN.txt`.

| prediction | value | from measured inputs | from the model |
|---|---|---|---|
| 1, `Lambda = 3/N^2` | `2.849723e-122` per cell squared | `1.9 %` | none |
| 3, neutrino sum | `61.36` meV | lightest mass `0.48 %`; sum `±0.23` meV | ordering: `101.26` meV inverted |
| 4, partner window (as first published) | `522` to `1724` GeV | each edge a factor `1.03` | tan beta 45 to 55: `491` to `1796` |
| 5, unified coupling | `1/26.025` | `±0.008` | tan beta: `25.984` to `26.105` |
| 7, proton lifetime | `2.305e35` yr at 3 TeV | a factor `1.04` | partner scale: to `9.05e35` |
| 8, epoch of matter | `1.88e16` GeV | `0.57 %` | `1.25e16` to `1.88e16` between runs |
| 11, final horizon | `r = 1.9286` | `1.0 %` | a factor `1.67` (placeholder bracket) |
| 14, cell width | `3.25` to `3.71` Planck lengths | `2e-5` | the species rule: `±0.23` |

## Figures corrected in the record

Each was a last-digit rounding in a published figure, found by recomputing from the stated inputs.

| was | is | where |
|---|---|---|
| SU(3) meson `3.8648`, SU(2) `3.6529`, ratio `0.96351`, centre `3.7238` | `3.8647`, `3.6530`, `0.96349`, `3.7236` | prediction 13; a cube root rounded to `0.6525` before use |
| order coefficient at washout 60, `0.3537` | `0.3536` (`0.353646`) | prediction 12; rounded twice |
| loop coefficient's lower end `3.5e-4` | `3.3e-4` at `alpha = 1/105` | `LORENTZ1_STAKE.md`; `3.5e-4` is `alpha = 1/100` |
| "30 algebras of rank at most 8" | 30 listed; E8, also of rank 8, is the thirty-first and was not searched | GROUP-1 |

## The critics' arithmetic (campaign 68)

Branch B2: every other figure holds to its quoted digits: GROUP-1's `30`, `29`, `132`, E7's `56`; the
cell length `3.25`, `3.53`, `3.71` and the band `0.4343`; `kappa alpha/pi = -1.99e-2`; the joining
constant `4.883e65` and `3.336e65`; `3/N^2`; the horizon `17.5` and the Hubble radius `14.5` billion
light-years. Five plants caught.
