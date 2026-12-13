# Survey: the contact's rate in one variable, across the record

Read only, 2026-12-13. No build, no run. Arithmetic is on printed numbers only and is marked "(arith)". HAND-5's
reads and CELL-BEAT-3's sums are being taken; nothing at their staked points is computed here and no row file of
CELL-BEAT-3 was opened.

## The answer

**No single value serves every place.** At the one regime two places share, the turn equal to the read, the wall
asks a contact of `0.80` of the turn for a cell of one and `0.94` or more for campaign 38's interval. The closed
set's mass allows at most `0.749` at two sigma and `0.197` at one sigma. Those two are incompatible at the measured
band's two-sigma edge (arith). Across regimes, `1/sqrt 3` of the turn satisfies three places (the wall's cell of one
at the turn `1.5` of the read, the join, the closed set at two sigma). `1/3` satisfies three places (HAND-5's staked
value, the join, the closed set at two sigma). No place on the record forces either. The rank-one ratio is a constraint
on the read's absolute rate on a box, and it does not convert into this variable without the box's scale (T5).

## The common variable

`x` = the contact's rate per beat over the turn per unit of the walk's own hop turn `Phi(k) = G(k)`
(`StraightLine.Phi_eq` equals `ReadLaw.G` term for term).

- In the pump models (RENT-CUT-1, WORD-COST-4, CELL-BEAT-2 and -3) the contact is the pump `a`
  (`WordCost.pump_is_contact`, `lean/CIRISHolon/WordCost.lean:326`), the turn is `delta Phi(k)`, and `x = a / delta`.
  A second number stands beside it there: the read's damping `h`, with `h / delta = 1` (RENT-CUT-1, WORD-COST-4) or
  `2/3` (ABSORB-1's ramp means; CELL-BEAT-3).
- In HAND-5 the contact and the read are one object: the read's leak read as a mass, `m(k) = lambda G(k) / 3`, with
  the turn the hop itself (`delta = 1`). There `x = lambda / 3`.
- **A step the record does not have, needed for every comparison between the two kinds:** the pump models take `a`
  uniform in the momentum; the leak `G(k) / 3` follows the momentum (zero at the origin, `8` at `(pi, pi, pi)`). That a
  uniform contact of rate `a` and a momentum-following leak are the same contact at `x = a / delta` is not proved and
  not read.

## Each place

### 1. The hand (campaign 44): HAND-5

- **Definition.** `m(k) = lambda G(k) / 3`, read once a beat, the leak of `ReadLeak.beat_leak`
  (`lean/CIRISHolon/ReadLeak.lean:38`) read as a mass (`conformance/unify/HAND5_STAKE.md:51`); `lambda = 1` staked, the
  ladder `1/4, 1/16, 1/64` (`:55`).
- **Conversion.** Turn per unit of `G` is `1` (the hop's own, `StraightLine.gturn`, `HAND5_NOTE.md:73-76`); the read's
  rate per unit of `G` is `lambda / 3`. `x = lambda / 3`.
- **Value.** `x = 1/3` at the staked point; the ladder `1/12, 1/48, 1/192`. It is the staked strength, with no band:
  the read decides whether it gives one speed.
- **Regime.** One four-band beat, the mass read once a beat; `G / 3 > pi` on 12 of the 35 nodes, the beat carries
  `dist (m, 2 pi Z)` (`HAND5_STAKE.md:58-61`).
- **Steps owed on the record itself** (`HAND5_STAKE.md:177-180`): that the record's read is one read along colour
  after each hop (floor 4 takes one a beat); R-ONE, a read's leak is a mass, with `m = G / 3` one of four forms
  (`sin^2 mu = K`, `mu = K`, `Gamma = -ln (1 - K)`). The width `e = 0` is derived (`HAND5_NOTE.md:49-55`,
  `ReadWidth.one_bit_iff`).

### 2. The wall's pump (campaign 38): CELL-BEAT-2's pilots

- **Definition.** Arm P's beat, the read before the turn, then `f <- f + a (n_R - f)`; `a` uniform
  (`conformance/unify/CELL_BEAT2_STAKE.md` section 2, branch `unify/cell-beat1`).
- **Conversion.** `x = a / delta` directly. The cell under arm C is `sqrt(k_on / (3/64))`; arm C was chosen with the
  pilot in view (`CELL_BEAT3_STAKE.md` header).
- **Values** (pilot grid 32, chains to 48; `cell_beat2/pilot_pump/pilot_ratio_g32_means.txt:13-15`; the interval edges
  by a straight line in `k_on` between printed rows, arith):

| target | `h / delta = 2/3`, turn `0.015` | turn `0.03` | `h = delta = 0.01` |
|---|---|---|---|
| cell of one | `0.590` | `0.579` | `0.800` |
| `1.08333` | `0.698` (arith) | `0.684` (arith) | `0.937` (arith) |
| `1.23667` | `0.953` (arith) | `0.931` (arith) | `1.22`, past the last row (arith) |

- **Band.** The pilot's scale dependence, `1.6 %` to `2.0 %` in the share when every strength doubles
  (`CELL_BEAT2_AMEND1_RESULTS.md`); the staked grid stands `0.2 %` above the pilot.
- **Regime.** Grid 32, the beat read from its start, the state `P_w`, arm C's count.

### 3. A closed set's mass (campaign 139): WORD-COST-4

- **Definition.** The pump `a` after each beat at `delta = h = 0.02`; `x = a / delta`
  (`conformance/unify/WORD_COST4_RESULTS.md:16`).
- **Value read.** `R4 = 5.2613` at `x = 0.5`, pull `-1.58` against `5.364 +- 0.065`; the ladder `5.3089`, `5.2917`,
  `5.2613`, `5.2054` at `x = 0.125, 0.25, 0.5, 1`; `16/3 - R4` as `x^0.796` (`:16-18`); `16/3` at first order
  (`WordCost.weak_hold_limit`).
- **What the measured value asks.** `R4 <= 16/3 = 5.3333` at every pump, and the measured centre `5.364` lies above
  it, so the centre asks `x = 0`. One sigma (`5.299`): `x <= 0.197` (arith, from `0.0720 / 0.5^0.796`, and the same
  from the printed rows `0.125` and `0.25`). Two sigma (`5.234`): `x <= 0.749` (arith), the record's `0.74`
  (`:74`).
- **Regime.** Each word held over its corner's part of the zone, 512 states; `delta = h`.

### 4. The join's reader (campaigns 130, 136): JOIN-RATE-1

- **Definition.** The reader damps the tau's flavour coherence at `kappa = c y^2 T`, `c = 4.83e-3`, the Standard
  Model's coefficient (`JOIN_RATE1_RESULTS.md` on `origin/main`, "The two lines", item 1); at the join
  `y_H = 0.57735`, so `y^2 = 1/3` sits inside the rate (`:37`), the share `ThirdShare.copy_holds_third` gives a copy.
- **Value read.** The paper's Eq. (21) damps at half the record's rate (`F_half = 0.5`, `:9`); the unified couplings
  raise the paper's rate by `F_coup = 1.53446`; a cell of one asks the coefficient `1.34026` times the record's, so
  the remaining factors are asked for `X_1 = 1.747 +- 1.077` (lo `0.670`, hi `2.824`) (`:18`, `:83`). At the cell
  `1.26919` the same is `1.303 +- 0.804` (`:110`).
- **Conversion to a share.** With `c` and the half and the couplings held, the factor `X` falls on the share: the
  share the join asks is `y^2_eff = X / 3` (arith): `0.582` (`0.223` to `0.941`) at a cell of one; `0.434` (`0.167` to
  `0.702`) at `1.26919`; `0.527` at `1.08333`; `0.448` at `1.23667`.
- **The step the record does not have.** The reader's rate is a plasma rate per temperature, `gamma / T`. Nothing on
  the record maps it to a per-beat contact over the hop's turn. The reading above takes the reader's `y^2` share and
  the walk's contact share as one object; that identification is the step owed.
- **Regime.** The Standard Model's diagrams at the unified coupling held flat, `1/alpha_U = 25.179`,
  `T* = 1.351e16` GeV, the paper's leading order at `G_l = 0.898`, past its validity condition (the band says so).

### 5. The rank-one ratio (campaign 131): SURVEY_RANK_ONE section 5

- **Definition.** The read's rate on the box of 21, `Gamma_b = 0.1423, 0.08179, 0.03688` at strengths `3/4, 1/2, 1/4`
  (`conformance/unify/MIRROR1_RESULTS.md:25`, branch `core/2026-12-13`); `R = (m_1/m_3)/(m_2/m_3)^2` goes as about
  `Gamma^-2.2` and does not depend on the turn at leading order (`conformance/kernel_spike/SURVEY_RANK_ONE.md:213-215`).
- **Rate asked** (arith, `Gamma = 0.08179 (R_printed / R_measured)^(1/2.2)`, turn `1/512`):

| pairing | up `0.606` | down `2.358` | leptons `0.0806` |
|---|---|---|---|
| `e_3 / o_2` (`94.5`) | `0.81` | `0.44` | `2.03` |
| `e_3 / o_1` (`1521`) | `2.87` | `1.55` | `7.18` |
| `e_2 / o_2` (`794`) | `2.14` | `1.15` | `5.34` |
| `e_2 / o_1` (`12770`) | `7.55` | `4.07` | `18.9` |

  Every entry lies above the largest read rate, `0.142`; the smallest asks three times it. The exponent `-2.2` is
  printed as "about"; the extrapolation carries it past the grid.
- **Conversion.** None. `R` drops the turn, so it fixes `Gamma` itself, not `Gamma / delta`; and `Gamma` carries the
  box as `1/(2L)` (`MOVING_READ1_STAKE.md:127`, `:182`, T5). The step owed is the box's scale on the world, the R-SCALES
  branch of section 5.

### 6. The read's absolute rate elsewhere

| place | definition (file:line) | `x` or what it fixes | regime |
|---|---|---|---|
| RENT-CUT-1 | `a = 0.01`, `delta = h = 0.02` (`conformance/omega/RENT_CUT1_STAKE.md:14-16`) | `x = 0.5`, a setting with no stated ground; `7.873 %` is `rent / rho = a (1 - rho) / ((1 - a) rho)` at `rho = 0.1137`, a consequence of it (arith) | 4,096 modes |
| ABSORB-1 | ramps `delta_t = (2/T)(1 + t/T)`, `h_t = (2/T)(1.5 - t/T)`, `T = 512` (`ABSORB1_STAKE.md:19`) | no pump; means `delta = 3/512`, `h = 2/512`, `h / delta = 2/3`; moment by moment `4` to `2/3` | DIAL-1's model |
| NODES-READ-1 | loss `1.25 h` a beat at the 35 nodes (`NODES_READ1_RESULTS.md:22-23`) | the read's rate at the nodes is `1.25 h`, independent of the turn there | standing strengths |
| MOVING-READ-1 T5 | every first-order rate `prop. f = 1/(2L)` (`MOVING_READ1_STAKE.md:182`) | an absolute rate carries the box | the plane read |
| `Contact.beat` | turn `phi` then `Read.read n e` (`lean/CIRISHolon/Contact.lean:44`) | holds for every `e`, `phi`: fixes no strength | all |
| `WordCost.pump_is_contact` | `a` is the chance of a contact a beat (`WordCost.lean:326`); `rent_per_pump` (`:84`) | identifies the pump with the contact; fixes no value | all |
| `ThirdShare` | `copy_holds_third` (a rate: `Gamma / 3`), `third_coupling` (`ThirdShare.lean:106`: a coupling `y / sqrt 3`) | as a rate one copy takes `1/3`; `1/sqrt 3` is the coupling whose square is that rate | three copies, one read |
| `HeldRatio` | `first_order_ratio` (`HeldRatio.lean:69`, branch `unify/cell-beat1`) | at first order only `(1 - a) epsilon / a` enters: `x` is the variable | a beat `1 - epsilon G` |
| the price `0.0205` | light's one-loop price per unit of coupling, `X_F = 0.0205139` | a target for the hand's strength `h*`, first order in the contact (`CLOSED_SET_MASS.md:51-53`); not a rate | the beat, one loop |

## One table in the common variable

| place | `x` asked | band | regime |
|---|---|---|---|
| hand, HAND-5 | `1/3` (staked; ladder to `1/192`) | none until read | `delta = 1`, leak as mass |
| wall, cell of one | `0.590`, `0.579` | `1.6` to `2.0 %` scale | `h / delta = 2/3` |
| wall, cell of one | `0.800` | as above | `h = delta` |
| wall, campaign 38's interval | `0.68` to `0.95` (arith) | as above | `h / delta = 2/3` |
| wall, campaign 38's interval | `0.94` to `1.22` (arith) | as above | `h = delta` |
| closed set, one sigma | `<= 0.197` (arith) | measured `+- 0.065` | `h = delta` |
| closed set, two sigma | `<= 0.749` (arith) | measured `+- 0.130` | `h = delta` |
| join, cell of one | share `0.582` (`0.223` to `0.941`) (arith) | the paper's next order | plasma rate; conversion owed |
| join, cell `1.26919` | share `0.434` (`0.167` to `0.702`) (arith) | as above | as above |
| rank one | `Gamma = 0.44` to `18.9` on the box of 21, absolute (arith) | exponent "about" `-2.2` | box; conversion owed (T5) |
| RENT-CUT-1, WORD-COST-4 settings | `0.5` | none (settings) | `h = delta` |

## Which pairs agree

- **Wall (one) and closed set, at `h = delta`: incompatible.** The wall asks `0.800`; the closed set allows at most
  `0.749` at two sigma (arith: `R4` at `x = 0.8` is `5.229`, pull `-2.08`, from the `x^0.796` law fitted to the
  record's `0.5` point). The interval asks `0.94` or more, a pull of `-2.3` or worse (the printed `x = 1` row: `5.2054`,
  pull `-2.44`).
- **Wall (one) and closed set, across regimes: compatible at two sigma.** The wall at `h / delta = 2/3` asks `0.58` to
  `0.59`; the closed set at that `x` (read at `h = delta`) gives `5.251`, pull `-1.74` (arith). Carrying `x` from one
  read ratio to the other is the step `HeldRatio` covers at first order only, with `h` and `delta` entering separately.
- **Wall and closed set at one sigma: incompatible in both regimes.** One sigma allows `x <= 0.197`; the wall asks
  `0.58` or more.
- **Join and wall:** the join's band, `0.223` to `0.941`, holds the wall's `0.58`, `0.59` and `0.80`, given the
  identification owed in section 4.
- **Join and closed set:** the join's band holds every `x` the closed set allows at two sigma above `0.223`.
- **Hand and the rest:** HAND-5 is staked at `1/3` and unread. At `1/3` the closed set gives `5.281`, pull `-1.27`
  (arith); the wall gives cells of `0.734` to `0.740` (`h / delta = 2/3`) and `0.601` (`h = delta`), under both
  campaign 38's interval and one; the join holds it.
- **Rank one:** converts to none of the others without the box's scale.

## How many places each value satisfies

Places counted: hand (its staked value), wall (cell of one, either regime), wall (campaign 38's interval, either
regime), closed set (two sigma), closed set (one sigma), join (cell of one). Rank one is not counted: it does not
convert.

| `x` | hand | wall, one | wall, interval | closed set 2 sigma | closed set 1 sigma | join | count |
|---|---|---|---|---|---|---|---|
| `1/3` | yes (staked) | no (`0.73`) | no | yes (`-1.27`) | no | yes | 3 of 6 |
| `1/2` | no | no (`0.92`, `0.93`) | no | yes (`-1.58`) | no | yes | 2 of 6 |
| `1/sqrt 3 = 0.5774` | no | yes at `h / delta = 2/3` (`0.990`, `0.999`, arith) | no | yes (`-1.71`) | no | yes | 3 of 6 |
| `0.80` | no | yes at `h = delta` | no | no (`-2.08`) | no | yes | 2 of 6 |
| `1` | no | no | yes at `h = delta` (`1.119`) | no (`-2.44`) | no | no (`X = 3 > 2.824`) | 1 of 6 |
| `0` | no | no | no | yes | yes | no (below `0.223`) | 2 of 6 |

No value satisfies the closed set at one sigma together with any place but itself.

## The smallest statement that would force the value

**A Lean theorem: the colour read after each hop is the contact.** `WordCost.contactBeat M n a` renews the thing
along `n` with chance `a`; `ReadLeak.colour_leak` takes `(1 - cos (w k_a)) / 3` of the weight at each hop with
nothing set. The statement owed: one hop followed by a width-zero read along colour equals, in the mean,
`contactBeat` with `M` the hop and `a(k)` the hop's leak, so that summed over the beat the contact's rate is
`G(k) / 3` and `x = 1/3`, forced. It joins HAND-5's mass, the pump of `pump_is_contact` and ReadLeak's read into one
object. It does not settle the uniform-against-momentum step by itself; with it, that step becomes a staked read: the
wall and the closed set taken again with `a(k) = G(k) / 3` and the turn the hop itself, which tier CELL's and tier
WC's kernels do not carry today (both take one uniform `a`).

What it would state against the record: at `x = 1/3` the closed set sits at pull `-1.27`, within two sigma, and the
wall's cell under arm C is under one in both pilot regimes. The wall's count (arm C) was chosen; the closed set's
law is read.
