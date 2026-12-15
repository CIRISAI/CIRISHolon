# ONE-TAN-BETA note: at the cell `4 sqrt(ln 2) / 3`, with the reader at leading order, the join closes at tan beta `53.04`, where the top is `180.60` GeV; the top's own tan beta is `48.93`, and the reader's product it asks is `1.588`

Campaigns 136 and 130. A derivation's arithmetic on the record's instruments; no bar, gate or frozen file changed.
Instrument `engine/crates/holon-unify/examples/one_tan_beta.rs` (`15228cd0`, bracket `0bcfbd5a`, the bar's interval
`d4c3ac51`, each committed before its run); output `one_tan_beta/RUN.txt`.

## The finding

**At the cell the walk gives, `4 sqrt(ln 2) / 3 = 1.110` Planck lengths, with the join's factor `sqrt 3` in the Dirac
coupling (RANK-JOIN-1's factor, ruled paid 2026-12-14, held by the instrument as its unit Dirac coupling
`sqrt 3 x (1 / sqrt 3)`) and the reader at JOIN-RATE-1's half and `1.53446` with the owed product at one, the join
closes at tan beta `53.040` (partners at 1 TeV), where the masses engine puts the top at `180.600` GeV, `+8.03` GeV
(`+4.65 %`) from the measured `172.57 +- 0.29`.** Under MASSES-1's bar (the engine's `3 %` band against the measured
value, the bar THIRD-JOIN-1's T-MET was read under) that top reads high: its band `[175.18, 186.02]` GeV lies above
`172.86`. The top itself sits at tan beta `48.926`; the two differ by **`4.11` in tan beta and `8.03` GeV in the top**.

The difference sits in one number, the product `F_y F_susy F_U` of the reader's rate (JOIN-RATE-1 line C, "What is
owed beside it"): three ratios of rates, which no ruling pays. At the cell and the top's own tan beta the product is
asked for **`1.588`** (`1.565` to `1.611` across the top's measured error). **Under MASSES-1's bar one tan beta serves
the join and the top exactly when the product lies in `[1.1663, 2.0290]`**: at its edges the top at the join's tan beta
is `178.206` GeV (tan beta `51.743`) and `167.262` GeV (tan beta `46.496`). JOIN-RATE-1's band on the product, `+- 1.077`
at a cell of one, is `+- 0.98` here.

## The computation, smallest piece first

1. **The reader's rate is `c m y^2 T`, and nothing else in the loop carries `m` or `y`.** THIRD-JOIN-1's G-MY: the
   multiplier on the coefficient and the same factor on the coupling's square give one horizon, difference `0.000e0`
   (`third_join1_runs/LOCM4.txt`). So the loop closes on one value of `m y^2`.
2. **At the cell `4 sqrt(ln 2) / 3` that value is known.** THIRD-JOIN-1 amendment 4 located it: at `y_H = 1 / sqrt 3`
   the loop lands on the measured horizon, `1.026e61` cells, at `m_c = 1.17630 +- 2.53e-4`
   (`THIRD_JOIN1_AMEND4_RESULTS.md`). The join closes wherever `m y^2 = m_c y_H^2`.
3. **The reader's multiplier.** `m = F_half F_coup X`, with `F_half = 1/2` (H-HALF), `F_coup = 1.53446` (line C) and
   `X = F_y F_susy F_U`. At leading order `X = 1` and `m = 0.767230`.
4. **The coupling at which the join closes.** `y_J = y_H sqrt(m_c / m) = 0.714884 +- 7.7e-5`.
5. **The tan beta of that coupling and the top there.** The masses engine (`holon-unify` `predict`, as THIRD-JOIN-1's
   `third_top.rs` calls it) gives the tan beta at which the unified coupling is `y_J`, and the top pole mass there.
6. **Check.** The same steps with `X = X_c = 1.53318` return `y_J = y_H` and THIRD-JOIN-1's line T to every printed
   figure: tan beta `49.2588`, top `173.266` GeV at 1 TeV.
7. **The bar.** MASSES-1's rule at 1 TeV: the top meets when `1.03 m_t >= 172.28` and `0.97 m_t <= 172.86`, so
   `m_t` in `[167.262, 178.206]` GeV. The tan beta of each edge, its `y_u`, and `X = m_c (y_H / y_u)^2 / (F_half F_coup)`
   give the product's interval.

| the product `F_y F_susy F_U` | `m` | `y_J` | partners (GeV) | tan beta | top (GeV) | minus `172.57` |
|---|---|---|---|---|---|---|
| **`1`, leading order (the record's row)** | `0.767230` | `0.714884` | 833 | `52.956` | `180.602` | `+8.032` |
| | | | **1000** | **`53.040`** | **`180.600`** | **`+8.030` (`+4.65 %`)** |
| | | | 2764 | `53.476` | `180.485` | `+7.915` |
| `X_c = 1.53318` (check) | `1.176300` | `0.577350` | 1000 | `49.259` | `173.266` | `+0.696` |
| `sqrt 3`, beside | `1.328881` | `0.543194` | 1000 | `48.082` | `170.772` | `-1.798` |

The error on `m_c` moves tan beta by `+- 0.002` and the top by `+- 0.005` GeV.

The `sqrt 3` row is printed beside and is not the record's. The `sqrt 3` ruled paid is RANK-JOIN-1's factor on the
Dirac coupling, the whole's coupling over one copy's, and the instrument already holds it once there. Read a second time
as the reader's product it puts the join at `48.08` with the top at `170.77`; the product is three ratios of rates,
and nothing on the record sets it to `sqrt 3`.

At the join's tan beta the horizon is the measured one, `1.026e61` cells, to the loop's margin `2.1e-4`: that is the
located point of step 2 carried by step 1.

**The tan betas side by side** (partners at 1 TeV): the join at leading order, `53.04`; the top, `48.93`; the third's
coupling fixed by the tau, `49.26`; the record's horizon loop, `51.9` (top `178.5` GeV).

**What the join asks at the top's tan beta, and the bar's edges** (`RUN.txt`, last blocks):

| top (GeV) | tan beta | `y_u` | `m` the join asks there | `X` asked |
|---|---|---|---|---|
| `167.262` (bar's low edge) | `46.496` | `0.501876` | | `2.02898` |
| `172.28` | `48.788` | `0.563295` | `1.23574` | `1.61065` |
| `172.57` | `48.926` | `0.567349` | `1.21814` | `1.58771` |
| `172.86` | `49.064` | `0.571468` | `1.20064` | `1.56490` |
| `178.206` (bar's high edge) | `51.743` | `0.661965` | | `1.16628` |

## The commands

From `engine/`, through the scheduler:

```
~/.local/bin/grace-sched run --owner holon --kind "build holon-unify one_tan_beta" --peak 1 --priority low --wait 86400 --timeout 3600 -- \
  nice -n 19 env RUSTC_WRAPPER= CARGO_TARGET_DIR=<target dir> CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 \
  cargo build --release -p holon-unify --example one_tan_beta
~/.local/bin/grace-sched run --owner holon --kind "one_tan_beta run" --peak 1 --priority low --wait 86400 --timeout 1800 -- \
  nice -n 19 <target dir>/release/examples/one_tan_beta > ../conformance/unify/one_tan_beta/RUN.txt
```

Every number above is a line of `RUN.txt`, apart from `m_c`, its error and the margin, which are `LOCM4.txt`'s, and the
band `+- 0.98`, which is JOIN-RATE-1's `1.077 x 1.588 / 1.747`.

## The regime

The reader at THIRD-JOIN-1 amendment 2's convention with amendment 4's cell; the unit Dirac coupling held at `v = 174`
GeV, as the instrument holds it, while `y` moves in the reader; `g* = 228.75`, `eta = 6.1e-10`. `F_coup = 1.53446` at
the unified coupling held flat at tan beta 50 (JOIN-RATE-1). The masses engine at tree-level matching at one partner
scale, `Delta_b = 0`, two-loop QCD pole mass, its budget `3 %`.

## Owed, once

The product `F_y F_susy F_U` at the join's temperature, on its own instrument (campaign 136, JOIN-RATE-1 section 5):
asked `1.588` at the top's tan beta, and inside `[1.1663, 2.0290]` for one tan beta under MASSES-1's bar. Staked as
JOIN-PRODUCT-1 (`JOIN_PRODUCT1_STAKE.md`).

## Proposed text (for the research lead; root documents untouched)

**STEELMAN.md, row "matter over antimatter"**, the owed clause:
> owed: the size from the first frame (campaign 117). At the cell `4 sqrt(ln 2) / 3`, with the reader at leading
> order, the join closes at tan beta `53.04`, top `180.60` GeV; the top's own tan beta is `48.93`; one tan beta serves
> both under MASSES-1's bar when the reader's product `F_y F_susy F_U` lies in `[1.17, 2.03]`, asked `1.588` at the top
> (campaign 136, `ONE_TAN_BETA_NOTE.md`)

**STEELMAN.md, row "dark energy"**, the clause on the count from the join:
> The count from the join lands on the measured horizon, `1.026e61` cells, at the cell `4 sqrt(ln 2) / 3` and tan beta
> `53.04` at leading order, `48.93` when the reader's product is `1.588` (`ONE_TAN_BETA_NOTE.md`)

**STEELMAN.md, owed edge "the heavy spectrum"**, the last clause:
> The join's factor is the three copies' `sqrt 3` (ruled 2026-12-14). With it and the cell, one tan beta for the join
> and the top asks the reader's product `F_y F_susy F_U` in `[1.17, 2.03]`, `1.588` at the top's own tan beta, owed as
> campaign 136's rate at the join

**CAMPAIGNS.md, campaign 136:**
> ONE-TAN-BETA (`unify/one-tan-beta`, `ONE_TAN_BETA_NOTE.md`): at the cell `4 sqrt(ln 2) / 3`, reader at leading order,
> the join closes at tan beta `53.04`, top `180.60` GeV; the top's own `48.93`; one tan beta under MASSES-1's bar for
> `F_y F_susy F_U` in `[1.1663, 2.0290]`, asked `1.588`. Owed: that product on its own instrument (JOIN-PRODUCT-1).

**CAMPAIGNS.md, campaign 130:**
> The join's factor `sqrt 3` (ruled 2026-12-14) stands in the join's Dirac coupling; with the cell, one tan beta for
> the join and the top waits on campaign 136's reader product (`ONE_TAN_BETA_NOTE.md`).
