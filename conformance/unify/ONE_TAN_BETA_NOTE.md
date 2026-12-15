# ONE-TAN-BETA note: with the join's factor `sqrt 3` and the cell `4 sqrt(ln 2) / 3`, the join closes at tan beta `48.08`, where the top is `170.77` GeV; the top's own tan beta is `48.93`

Campaigns 136 and 130. A derivation's arithmetic on the record's instruments; no bar, gate or frozen file changed.
Instrument `engine/crates/holon-unify/examples/one_tan_beta.rs` (`15228cd0`, bracket `0bcfbd5a`, both committed
before their runs); output `one_tan_beta/RUN.txt`.

## The finding

**With the join's factor at `sqrt 3` as the product JOIN-RATE-1 owes, the cell at `4 sqrt(ln 2) / 3 = 1.110` Planck
lengths, and JOIN-RATE-1's half and `1.53446`, the join closes at tan beta `48.082` (partners at 1 TeV), where the
masses engine puts the top at `170.772` GeV, `-1.80` GeV (`-1.04 %`) from the measured `172.57 +- 0.29`.** The top
itself sits at tan beta `48.926`. The two differ by **`0.844` in tan beta and `1.80` GeV in the top**. Under MASSES-1's
bar (the engine's `3 %`), the bar THIRD-JOIN-1's T-MET was read under, the top at the join's tan beta meets:
`[165.65, 175.90]` GeV holds `172.57`. Under the top's measured error alone it is `6.2` of its `0.29`.

The difference sits in one number, the product `F_y F_susy F_U` of the reader's rate (JOIN-RATE-1 line C). At the
cell and the top's own tan beta that product is asked for **`1.588`** (`1.565` to `1.611` across the top's measured
error); `sqrt 3 = 1.732` is `9.1 %` above it, and the other two factors with `sqrt 3` as one would have to give
**`0.917`** (`0.904` to `0.930`). JOIN-RATE-1's band on the product, `+- 1.077` at a cell of one, is `+- 0.98` here;
both `sqrt 3` and `1.588` lie inside it.

## The computation, smallest piece first

1. **The reader's rate is `c m y^2 T`, and nothing else in the loop carries `m` or `y`.** THIRD-JOIN-1's G-MY: the
   multiplier on the coefficient and the same factor on the coupling's square give one horizon, difference `0.000e0`
   (`third_join1_runs/LOCM4.txt`). So the loop closes on one value of `m y^2`.
2. **At the cell `4 sqrt(ln 2) / 3` that value is known.** THIRD-JOIN-1 amendment 4 located it: at `y_H = 1 / sqrt 3`
   the loop lands on the measured horizon, `1.026e61` cells, at `m_c = 1.17630 +- 2.53e-4`
   (`THIRD_JOIN1_AMEND4_RESULTS.md`). The join closes wherever `m y^2 = m_c y_H^2`.
3. **The reader's multiplier with the paid numbers.** `m = F_half F_coup X = 0.5 x 1.53446 x sqrt 3 = 1.328881`.
4. **The coupling at which the join closes.** `y_J = y_H sqrt(m_c / m) = 0.57735 x 0.94084 = 0.543194 +- 5.8e-5`.
5. **The tan beta of that coupling and the top there.** The masses engine (`holon-unify` `predict`, as THIRD-JOIN-1's
   `third_top.rs` calls it) gives the tan beta at which the unified coupling is `y_J`, and the top pole mass there.
6. **Check.** The same steps with `X = X_c = 1.53318` return `y_J = y_H` and THIRD-JOIN-1's line T to every printed
   figure: tan beta `49.2588`, top `173.266` GeV at 1 TeV.

| the product `F_y F_susy F_U` | `m` | `y_J` | partners (GeV) | tan beta | top (GeV) | minus `172.57` |
|---|---|---|---|---|---|---|
| **`sqrt 3`** | `1.328881` | `0.543194` | 833 | `48.030` | `170.900` | `-1.670` |
| | | | **1000** | **`48.082`** | **`170.772`** | **`-1.798` (`-1.04 %`)** |
| | | | 2764 | `48.345` | `169.993` | `-2.577` |
| `X_c = 1.53318` (check) | `1.176300` | `0.577350` | 1000 | `49.259` | `173.266` | `+0.696` |
| `1` | `0.767230` | `0.714884` | 1000 | `53.040` | `180.600` | `+8.030` |

The error on `m_c` moves tan beta by `+- 0.002` and the top by `+- 0.005` GeV.

At the join's tan beta the horizon is the measured one, `1.026e61` cells, to the loop's margin `2.1e-4`: that is the
located point of step 2 carried by step 1.

**The three tan betas side by side** (partners at 1 TeV): the join with `sqrt 3`, `48.08`; the top, `48.93`; the third's
coupling fixed by the tau, `49.26`; the record's horizon loop, `51.9` (top `178.5` GeV).

**What the join asks at the top's tan beta** (`RUN.txt`, last block):

| top (GeV) | tan beta | `y_u` | `m` the join asks there | `X` asked | `X / sqrt 3` |
|---|---|---|---|---|---|
| `172.28` | `48.788` | `0.563295` | `1.23574` | `1.61065` | `0.92991` |
| `172.57` | `48.926` | `0.567349` | `1.21814` | `1.58771` | `0.91666` |
| `172.86` | `49.064` | `0.571468` | `1.20064` | `1.56490` | `0.90350` |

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

The join's factor already stands once in the instrument: its unit Dirac coupling is `sqrt 3 x (1 / sqrt 3)`, the whole's
coupling over the copy's times the copy's. Read with `sqrt 3` there only and the owed product at one, the join closes
at tan beta `53.04`, top `180.60` GeV (the last table row).

## Owed, once

The product `F_y F_susy F_U` at the join's temperature, on its own instrument (campaign 136, JOIN-RATE-1 section 5):
asked `1.588` at the top's tan beta, `0.917` of `sqrt 3`. Its first factor of record is the rate at the join's `G` at
next order, the term that carries JOIN-RATE-1's band (`dNLO = 0.599`).

## Proposed text (for the research lead; root documents untouched)

**STEELMAN.md, row "matter over antimatter"**, the owed clause:
> owed: the size from the first frame (campaign 117). With the join's factor `sqrt 3` and the cell `4 sqrt(ln 2) / 3`,
> the join closes at tan beta `48.08`, top `170.77` GeV, inside MASSES-1's `3 %` of the measured `172.57`; the top's own
> tan beta is `48.93`, `0.84` away, and the reader's product `F_y F_susy F_U` it asks there is `1.588`, `0.917` of
> `sqrt 3` (campaign 136, `ONE_TAN_BETA_NOTE.md`)

**STEELMAN.md, row "dark energy"**, the clause on the count from the join:
> The count from the join lands on the measured horizon, `1.026e61` cells, at the cell `4 sqrt(ln 2) / 3` and tan beta
> `48.08`, with the join's factor `sqrt 3` (`ONE_TAN_BETA_NOTE.md`); the top there is `170.77` GeV

**STEELMAN.md, owed edge "the heavy spectrum"**, the last clause:
> The join's factor is the three copies' `sqrt 3` (ruled 2026-12-14). With it and the cell, one tan beta, `48.08`, serves
> the join and the top under MASSES-1's bar (top `170.77` GeV); the top's own tan beta, `48.93`, asks the reader's
> product `1.588`, `0.917` of `sqrt 3`, owed as campaign 136's rate at the join

**CAMPAIGNS.md, campaign 136:**
> ONE-TAN-BETA (`unify/one-tan-beta`, `ONE_TAN_BETA_NOTE.md`): with `sqrt 3` and the cell `4 sqrt(ln 2) / 3`, the join
> closes at tan beta `48.08`, top `170.77` GeV (`-1.04 %`, inside MASSES-1's `3 %`); the top's own tan beta `48.93`;
> the difference, `0.84` in tan beta and `1.80` GeV, sits in `F_y F_susy F_U`, asked `1.588` (`0.917` of `sqrt 3`).
> Owed: that product on its own instrument.

**CAMPAIGNS.md, campaign 130:**
> The join's factor `sqrt 3` (ruled 2026-12-14) carried to the join with the cell: one tan beta `48.08` for the join,
> the top at `170.77` GeV there (`ONE_TAN_BETA_NOTE.md`, campaign 136).
