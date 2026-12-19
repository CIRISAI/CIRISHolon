# The speed lane's bars, derived from the spine and the record

A proposal for the research lead, at the lead's direction "Derive all of those numbers from the lean". It edits no
stake and no amendment; each section says what in each stake would change, and the lead rules. Branch
`lean/derived-bars` from 1fff8951 (HAND-CARRIER-1 frozen with its amendment 1). The Lean is
`lean/CIRISHolon/DerivedBars.lean`, unchecked here (Lean is not installed on this machine); owed:
`lake env lean CIRISHolon/DerivedBars.lean` from `lean/` on a machine with Lean.

## Summary

`B = (16/3) nu / (2 t_hi) = 6.367e-5` (section 1). `w = B / |d'(lambda*)|`, `1.932e-4` on F0. `x*` solves
`2.4 x^(1/2) e^(-x) = ` the grid's share of light's error.

| # | number | class | derived value or rule | what changes |
|---|---|---|---|---|
| 1 | `b = 2e-5` | REPLACED BY A DERIVED RULE | `B = (16/3) nu / (2 * 21480) = 6.367e-5`, `3.18 b`; cells carried with the read's error `e`; the gate `e <= B/2 = 3.18e-5` | HAND-6/8/9, HAND-CARRIER-1 line B, B1b: one bar for line B and line R; no seen branch moves; error gates looser by `2.4` |
| 2 | `17.5` in `N' = 32 ceil(17.5/(32 delta))` | REPLACED BY A DERIVED RULE | `N'' = 32 ceil(x*/(32 delta))`, `N = N'' + 64`; `x* = 14.54` at `b`, `12.92` at `B` (grid share `B/3`) | HAND-6 at `1`: `288` either way; HAND-9: `640 -> 576` at `b`, `512` at `B` |
| 3 | `0.95`, the ridge bound | REPLACED BY A DERIVED RULE | the ridge points' axis lines in G-Z0's strip family at every form (HAND-8 amendment 2's F3 ruling, made general) | G-Z0's ridge clause; P-Z0b restated as a strip pre-check |
| 4 | `0.1`, the ball cut; G-BALL's `b/(12 n_b)` | NO PHYSICAL CONTENT | cost only, once the exterior's strip takes every unballed node and one gate holds the total error; the cost optimum is `g_n / v_max < delta_ext` | G-BALL's per-ball bar dropped into the total budget |
| 5 | `0.01`, the located bracket | REPLACED BY A DERIVED RULE | two rungs: `D <= (8 |d'| w / |d''|)^(1/2)` (`0.011` on F0); one end a closing: `D <= 2 w` (`3.86e-4` on F0) | L-F0, L-F5, L-F3, B1b's halving end |
| 6 | `0.02` from a weight-0 closing | REPLACED BY A DERIVED RULE | no band: the node ball holds any half-gap above zero; the rung stays off `lambda_c` itself | L-F0, L-F5 PART IN REACH loses that clause; B1b's rung rule |
| 7 | `0.001`, line C's halving | REPLACED BY A DERIVED RULE | `2 w`, `3.86e-4` on F0 | never fired: read 1's three F0 stages all MINUS |
| 8 | F3 rungs `0.9 ... 0.2`; the `0.99` rung | NOT DERIVABLE NOW | owed: a bound on `d_lambda d` on F3 and on `(0.9736, 1]` of F5, or a theorem that `d` rises on F3 | B-F3's NONE stays "on the ladder" |
| A1 | the split `N_gamma <= b/3`, `e_f <= b/3` | NO PHYSICAL CONTENT | the total `e = N_gamma + balls + e_f <= B/2` | HAND-6/8/9, B1b |
| A2 | TWO's `b` | REPLACED BY A DERIVED RULE | `|delta_plus - delta_minus| > 2B + e` | none read: amendment 4's axis mean |
| A3 | RUNS' `b/3`; G-Z2 (iii)'s `b/10`; G-Z5's `b/30` | REPLACED BY A DERIVED RULE | each at light's share of `e` | identities green by `1e3` and more |
| A4 | G-Z8 (i)'s `0.99 g` and its cut's `0.1` | REPLACED; NO PHYSICAL CONTENT | `g - tau_desc`; the cut `2g/3` alone | none |
| A5 | multiples of a floor: G-K1 `10x`, G-M1 `3x`, G-Z1 `1e-7`, G-Z4 `4x` | REPLACED BY A DERIVED RULE | the floor itself (rounding plus truncation) | none read |
| A6 | separators: G-Z8 (ii) `500`, G-Z2 (i) `3`, G-K4 `1e-6`, G-K5 `0.5` | NO PHYSICAL CONTENT | any value strictly between the derived value and its plant's | none |
| A7 | HAND-CARRIER-1 read 6, rungs down to `0.05` | REPLACED BY A DERIVED RULE | no floor: halving in `(0, pi/8)` with node balls | read 6 |
| A8 | `P = 0.4` in G-Z3's forecast | DERIVED (an estimate the record makes) | `8 x (8/3)/(12 pi^2) x` the log of scale over gap | forecast only; the gate measures |
| A9 | the layouts' constants (`0.45`, `0.05`, `0.9`, `R_n <= 0.25`, `r_0 = g/(32 v)`, rule orders) | NO PHYSICAL CONTENT | the resolution gates measure the error | none |

## 1. `b = 2e-5`, the agreement bar

**What it is for.** HAND-6 line 105, from HAND-1 line 68: "`b = 2e-5`, `0.1 %` of `X_F`". It is the inner cell
`|d| <= b` (ONE-SPEED, and a rung reading `0`), the sign cells' edge, and the unit of every error gate (`b/3`,
`2b/9`, `b/10`, `b/30`, `b/(12 n_b)`). **The record shows it set from the instrument:** HAND-1's draft as reviewed,
`hand1_prefreeze/STAKE_DRAFT_as_reviewed.md:89`: "edges below are set from the instrument. `b = 2e-5` is ten times
G-H5's resolution and is `0.1 %` of `X_F`." That is affordability; it is no derivation.

**What the physics asks of `d`.** The record converts one measured bound into a bound on the hand, the ripples':

1. The hand is light's coupling squared times the price difference: `c_e - c_gamma = -X e^2` with the hand that gives
   one speed a turn of that size (`HandEpoch.lean` header, `LORENTZ3C_ROUTE_R.md`), and `e^2 = 3/16` at every scale at
   and above the breaking scale (`EndToEnd.link_hand`, EndToEnd.lean:1678; `light_above`). So the hand is `(3/16) d`.
2. A whole last write at frame `t` asks the hand `eps <= nu / (2t)`, `nu = 0.5129` (PLACE-MOVE-1, run;
   `RipplesEpoch.hand_at_epoch`, RipplesEpoch.lean:148).
3. The ripples' measured size `2.099e-9` puts the last move at `21330 < t < 21480` (`RipplesEpoch.epoch_window`,
   RipplesEpoch.lean:108).
4. The hand at the last move is `share * |d(strength there)|` (`EndToEnd.epochHand`, EndToEnd.lean:1453): the same `d`
   line B reads.

So `(3/16) |d| <= nu / (2t)` at every `t` the window allows exactly when
`|d| <= B = (16/3) nu / (2 * 21480) = 6.36747e-5` (`DerivedBars.hand_meets`, and `hand_fails_edge` at the edge;
`barB_num`: `6.367e-5 < B < 6.368e-5`). At the window's centre `2.140e4` it is `6.391e-5`; with the Lean rounding
`1.21e-5` it is `6.453e-5`. `B` is the strictest: light's share at its measured floor `4 pi / 127.95` gives a wider
bar (`window_every_share`).

**The derived value differs from the hand-set one:** `B = 6.367e-5` against `b = 2e-5`, `3.18` times wider. `b` is
inside `B` (`b_inside`): any ONE-SPEED already read under `b` holds under `B`.

**The stake already carries `B`.** HAND-CARRIER-1's line R holds the strength within
`w = 1.21e-5 / ((3/16) |d'(lambda*)|)` of `lambda*`, the ripples' window. On F0 `|d(l)| <= B` and
`|l - lambda*| <= B / slopeD` are one set (`DerivedBars.window_F0`), `w = 1.932e-4` (`1.96e-4` with the rounded
`1.21e-5`). Line B's `b` and line R's `w` are two bars on one quantity; with `B` they are one.

**The cells, carried with the read's error.** A read `r` within `e` of the true `d`, `e = N_gamma + balls + e_f`:

| cell | when | holds for the true `d` by |
|---|---|---|
| ONE-SPEED / rung `0` | `|r| + e <= B` | `one_speed_cell` |
| LIGHT-SLOWER / `+` | `r > e` and not the cell above | `sign_cell` |
| LIGHT-FASTER / `-` | `r < -e` and not the first cell | `sign_cell` |

Every rung then has exactly one reading when `e <= B/2`: `|r| <= e` gives `|r| + e <= 2e <= B`. **The error gate is
`e <= B/2 = 3.18e-5`**, against the stake's `2b/3 = 1.33e-5`. `apart_cell` gives `|d| > B` when `|r| > B + e`, which
HAND-6's outcome statement ("the gap `d` as a number") uses.

**What is not derivable now.** The record converts no laboratory bound on `c_e - c_gamma` into a bound on `d`. That
route is owed as a theorem: the hand `(3/16) d` carried from the cell to the scale of the measurement.

**What changes, and what was seen.** HAND-6's reads (`|d| >= 1.1683e-3` at every strength), HAND-8's (`-0.0597`,
`-0.1151`) and `lambda* = 0.946455` (a sign change) move under no rule here: every seen `|d|` is `18` times `B` or
more. HAND-6 outcome 3, TWO, and outcome 2, RUNS, rescale (A2, A3). HAND-9 unread: its ONE-SPEED cell widens from
`2e-5` to `6.367e-5`, and its error budget from `1.33e-5` to `3.18e-5`, which shrinks its grid (section 2). Line R is
unchanged in form; its `w` moves from `1.96e-4` to `1.932e-4` with `t_hi` in place of the rounded `1.21e-5`.

## 2. `17.5`, the grid constant

**What it is for.** HAND-6 line 127, from `SURVEY_HAND6.md` section 5 (41298a7e): "The stake's rule takes the check
grid `N'` at `delta N' >= 17.5`". The forecast law is `E(x) = 3 * 2P x^(1/2) e^(-x)`, `x = delta N`, `P = 0.4`
(HAND-6 :176-178); HAND-6 amendment 2 (:50) measured the fall from `N = 64` to `128` at `e^(-0.110 DN)`, faster
than the strip's `e^(-0.0686 DN)`, so the strip's law is the slow bound.

**The derivation.** G-Z3 holds `N_gamma = (3/2) max |DD0| <= ` light's budget, so each grid difference is at most
two thirds of it. The largest difference is `|D0(N) - D0(N'')|`, set by the coarsest grid's error `E(delta N'')`.
So the rule is `E(delta N'') <= (2/3)` light's budget:

`N'' = 32 ceil(x* / (32 delta))`, `N' = N'' + 32`, `N = N'' + 64`, `2.4 x*^(1/2) e^(-x*) = (2/3)` light's budget.

At the stake's `2b/9 = 4.44e-6`, `x* = 14.54`; at `B/3 = 2.12e-5` (section 1's `B/2` given to light, the electron's
`e_f` at `1.07e-14`), `x* = 12.92`. The `17.5` fixes `delta N'` and so `delta N'' = 17.5 - 32 delta`: it changes with
`delta` and ties the wrong grid. It equals the derived rule only at `delta = 0.0925`.

| read | `delta` | staked `N` | `delta N''` staked | `E` at staked `N''` | `N` at `x* = 14.54` | `N` at `x* = 12.92` |
|---|---|---|---|---|---|---|
| HAND-6 `1` | `0.0687` | 288 | 15.39 | `1.95e-6` | 288 | 256 |
| HAND-6 `0.82` | `0.1387` | 160 | 13.32 | `1.44e-5` | 192 | 160 |
| HAND-6 `0.86` | `0.1908` | 128 | 12.21 | `4.17e-5` | 160 | 160 |
| HAND-6 `0.90` | `0.1702` | 160 | 16.34 | `7.8e-7` | 160 | 160 |
| HAND-6 `0.95` | `0.1497` | 160 | 14.37 | `5.2e-6` | 192 | 160 |
| HAND-8 F3 | `0.26806` | 128 | 17.16 | `3.5e-7` | 128 | 128 |
| HAND-8 F5 | `0.09440` | 224 | 15.10 | `2.6e-6` | 224 | 224 |
| HAND-9 survey | `0.02888` | 640 | 16.63 | `5.8e-7` | 576 | 512 |

**What was seen.** At HAND-6's `0.82`, `0.86` and `0.95` the staked coarse grid sat below `x* = 14.54`: the forecast
exceeded G-Z3's share. The measured `N_gamma` there, `2.9e-7`, `2.5e-6`, `2.4e-7`, was green against `b/3 = 6.7e-6`
(`HAND6_RESULTS.md`:80-86), and at `lambda = 1` the measured `4.1e-9` sits `6.6` times under the forecast `2.7e-8`:
the law is conservative, the gate measures, and no read moves. HAND-9, unread: the derived rule takes its exterior
from `2.62e8` points to `1.91e8` (`x* = 14.54`) or `1.34e8` (`12.92`).

## 3. `0.95`, the ridge bound

**What it is for.** HAND-6 line 155. HAND-1's ridges, the slow cones' valleys at `lambda = 0`, are high and long; the
bound `max(dist(omega, pi Z), dist(m, pi Z))` lower-bounds the half-gap on them (HAND-6 section 5), and `0.95` asserts
they are far from the grid's strip. The grid's error is set by the strip, the distance to the nearest complex zero
(item 3 of the review). A ridge matters through its strip alone.

**The derived rule.** Put the three axis lines through each ridge point into G-Z0's line family at every form, so
`delta` covers the ridges whatever their gap. HAND-8 amendment 2 already rules this for F3, whose bound `0.7737` fell
under `0.95`: "the ridges are held by the strip instead ... `0.30345`, above `delta_f = 0.26806`, so `delta_f` covers
them". The rule holds on F0 and F5 as well; `0.95` then has no work. HAND-9's survey reads the ridge lines' strip
`0.04789` against `delta = 0.02888`: the ridges do not set its grid.

**What changes.** G-Z0's ridge clause becomes a strip clause. Its plant P-Z0b (`lambda = 0.082`, bound `0.103`
against `0.95`) is restated: at `0.082` the ridge lines' strip must be the family's least, pre-checked, so the grid
follows the ridges as they return.

## 4. `0.1`, the half-gap below which a node gets a ball; G-BALL's `b/(12 n_b)`

**What it is for.** `HAND9_STAKE.md`:109-110: a node whose least half-gap `g_n` is below `0.1` is integrated in its
own ball; HAND-9's survey balls 27 of 35 nodes. G-BALL holds each ball to `b/(12 n_b)`, `6.2e-8` at `n_b = 27`.

**Why it carries no physical content.** Every node is integrated either way: in a ball, measured by G-BALL's
step-halved rule, or in the exterior, whose strip G-Z0 takes over every unballed node and whose grid section 2's
rule then sets. The cut moves points between the two quadratures; the value read moves within the error the gates
hold. What would make this false: a node left in the exterior while the strip search skips it (the second HAND-9
survey's search, withdrawn in HAND-9 amendment 2), or the ball's two rules sharing an error, which P-BALL tests.

**The cost optimum, for the lead.** A node lowers the exterior's strip when its own, about `g_n / v_max`, is below the
strip the rest of the exterior sets. Ball exactly those nodes. On HAND-9's survey the unballed nodes have
`g_n / v_max >= 0.1077` against `delta = 0.02888`, and 18 of the 27 balled nodes have `g_n / v_max` above
`0.0289` (all of `(pi/3) e_a`, `(2 pi/3) e_a` and `pi e_a` that are balled, five of `(pi/2)^3`, three of `theta eps`,
one of `(pi - theta) eps`, two of `(pi, pi, 0)`); and the exterior's least half-gap sits on the cores' own spheres, so the
cut and the strip are one fixed point. Evaluating it is a survey on the referee, owed.

**`b/(12 n_b)`**: a split of one budget between balls; the derived gate is the total (A1). The `12` carries no physical
content.

## 5. `0.01`, the bracket that ends a ladder's halving

**What it is for.** HAND-CARRIER-1 section 5: a zero is located when its bracket is at most `0.01` wide; its `lambda*`
is the linear interpolate between two rungs, or the bracket's middle when one end is a closing. Line R then asks
`|1 - lambda*| <= w`, and line C is read at `lambda*`.

**The derivation.** Every strength within `w` of the zero is one speed to the ripples (section 1), so `lambda*` is
located when its error is at most `w`.
- A closing at one end, the middle taken: `D <= 2 w` (`DerivedBars.mid_within`). On F0 `2 w = 3.86e-4`.
- Two rungs, the linear interpolate: the interpolate errs by at most `|d''| D^2 / (8 |d'|)`, so
  `D <= (8 |d'| w / |d''|)^(1/2)`, `d'` and `d''` from the rungs (three rungs give `d''`). On F0, from HAND-6's
  ladder: `d' = 0.3295`, `d'' = -4.22` on `0.86 ... 0.95` and `-1.95` on `0.90 ... 1`, so `D <= 0.0110` and `0.0162`.

**Derived against hand-set.** For two-rung brackets on F0 the rule gives `0.011`, beside the `0.01`. For a bracket
ended by a closing it gives `3.86e-4`, `26` times finer. HAND-6's own `lambda* = 0.946455` stands on a `0.05`
bracket, which the rule does not meet (`0.9457 +- 6e-4`, `LAMBDA_STAR_PREDICTIONS.md`, is `3` times `w`); amendment 6's
bracket `0.9400` to `0.95` meets it. F0's line R reads NOT BY THE WHOLE BIT either way: `1 - 0.946455 = 0.0535`.
B1b's table "rungs to a bracket at most `0.01` wide" moves to this rule; the closing-ended pieces cost about five more
halvings each.

## 6. `0.02`, the band about a weight-0 closing

**What it is for.** HAND-CARRIER-1 section 5, L-F0 and L-F5, and section 9 read 4: no F5 rung within `0.02` of `0.466`
or `0.828`; a zero there is PART IN REACH. Near a closing the node's half-gap goes as `|d_lambda m| |lambda - lambda_c|`
and the exterior's strip with it; at weight `0` no infinity forces a sign about the closing.

**The derived rule.** The node balls hold any half-gap above zero: HAND-9's survey balls `(pi, pi, pi)` at
`g_n = 3.6e-5` in `17` shells. The ball's shells grow as `log2(R_n v / g_n)`, so a rung at `1e-4` from `lambda_c`
takes about `13` shells. So no band is needed for reach. What the closing forbids is a rung at `lambda_c` itself, where
line A fails; four-decimal rung literals miss the transcendental `lambda_c`. A bracket's ends lie on one side of
`lambda_c`, as `zero_between` needs a closing-free interval; a weight-0 closing gives no sign, so it ends no bracket.

**What changes.** L-F0's and L-F5's PART IN REACH loses "within `0.02` of a weight-0 closing"; B1b's rule "a middle
there moves to the nearer edge of that band" goes. Every rung near a closing is a rung with a ball.

## 7. `0.001`, line C's halving when its stages differ

**What it is for.** HAND-CARRIER-1 section 6: where line C's three stages differ, the bracket is halved to `0.001` and
line C read again at the new `lambda*`. It resolves which member the walk takes at the one-speed strength.

**The derivation.** The one-speed strengths are the window `|lambda - lambda*| <= w` (section 1). The halving ends at
`2 w`, `3.86e-4` on F0. `0.001` is `2.6` times too wide on F0.

**What was seen.** Read 1 took line C at `0.946455`, `0.90`, `0.95` and `0.9457`, all MINUS (`Delta` from
`+1.195e-4` to `+1.266e-4` against `2 z_G = 6.65e-12`). The stages agree; the halving does not fire on F0.

## 8. The F3 rungs `0.9, 0.8, 0.6, 0.4, 0.2`, and the rung at `0.99`

**What they are for.** On F3 no zero is forced (`no_closing`, `d(0+) = -infinity`, `d(1) = -0.0597`), and on F5's
`(0.9736, 1]` none is (`w = -2.6667` at `0.9736`, `d(1) = -0.1151`). A zero needs a rung reading `+`.

**They steer an outcome.** B-F3 is FOUND or NONE ON THE LADDER by them: a `+` region narrower than the spacing is
missed. So they are not schedule alone.

**Not derivable now.** A ladder that covers `(a, 1]` with certainty needs a bound `K >= |d_lambda d|` there: from a rung
reading `d_i < -e`, `d < 0` on `(lambda_i - (|d_i| - e)/K, lambda_i]`, and the next rung stands at that edge. The spine
has no such bound. What closes it, either one:
- a theorem bounding `d_lambda d` by the least half-gap on a closing-free interval (the integrand's `lambda`
  derivative has one more power of the gap's inverse, and `d_lambda K_b = sum_s p_s prod_{t != s}(1 - lambda p_t)` is
  closed form in `CompoundKeep`);
- or a theorem that `d` rises on F3 over `(0, 1]` (it is `-infinity` at `0+` and `-0.0597` at `1`), which settles B-F3
  as NONE with no rung.
Near `0` the record gives the slope already: `D0 ~ -1.845477 ln(1/lambda)`, so `d_lambda d -> 0.9227 / lambda`, and
there the derived ladder is geometric in `lambda`. Until then B-F3's NONE ON THE LADDER states exactly what was read,
its rungs named.

## 9. Further bare numbers in the stakes and specs

**A1. `N_gamma <= b/3`, `e_f <= b/3`** (HAND-6 section 6 ladder line; HAND-9 section 3; HAND-CARRIER-1 section 5;
B1b section 3). The split between light and the electron carries no physical content: section 1's cells need the
total `e <= B/2`. The record's `e_f = 1.07e-14` leaves the budget to light.

**A2. TWO, `|delta_plus - delta_minus| > b`.** One hand puts both polarisations within `B` of the electron only if
they lie within `2B` of each other: TWO is `|delta_plus - delta_minus| > 2B + e`. Light's axis mean (HAND-6 amendment
4) gives `delta_plus = delta_minus`; it fires under neither bar.

**A3. RUNS' `b/3`, G-Z2 (iii)'s `b/10`, G-Z5's `b/30`.** Each reads a term that the read's own layout must hold at
light's error: the origin's logarithm over the ball, and two identities' residuals on the same lines. Each bar is
light's share of `e`; the `10` and `30` have no derivation. Seen: G-Z5 at most `3.0e-10`, RUNS at most `1.2e-11`
(`HAND6_RESULTS.md`:78), green under either.

**A4. G-Z8 (i), `0.99 g_lambda` and `r_c = max(0.1, 2g/3)`.** The gap bar is `g_lambda - tau_desc`, the descent's
own convergence tolerance; `0.99` is a hand margin. The cut's floor `0.1` carries no physical content: for
`|k| >= 2g/3` the origin's gap law (`3|k|`, checked to `4e-4` out to `0.27`) gives the gap `>= 2g`.

**A5. Multiples of a derived floor.** HAND-9's G-K1 "ten times the floor"; HAND-8's G-M1 "about three times its
floor"; HAND-6's G-Z1 `1e-7 (1 + |S|)` against the Richardson pair's derived `1.5e-8` relative and `1e-8` absolute;
G-Z4's `3e-6`, "four times the table's rounding". The derived bar is the floor itself, rounding plus truncation, as
G-IN1's (`SPEC_HAND9_MASS_AMEND1.md` section 5) and G-RESET-F's are.

**A6. Separators.** G-Z8 (ii) `500` (a bounded `S` falls `1000`, a massless cone `1`); G-Z2 (i) `3` (the law falls
`4`); G-K4 `1e-6` (least corner `3.604e-5`, plant `1.6e-32`); G-K5 `0.5` (`0.151` against the plant's `0.7589`). Any
value strictly between the two gives the same branch: no physical content. G-Z8 (ii)'s `ρ` scale with `g_n`, so the
fall stays near `1000` for every gapped node.

**A7. HAND-CARRIER-1 read 6, "rungs down to `0.05`".** Its stated ground is G-Z0's `0.05` (node half-gaps at least
`0.0583` there), which the lead dropped. `lambda_1` is forced in `(0, pi/8)` with `d(0+) = -infinity` and the closing
at `pi/8` of weight `+2.6667`; halving converges in it, with node balls for the small gaps and section 2's grid for the
returning ridges (section 3). No floor.

**A8. `P = 0.4`** (HAND-6 :176-178): the eight corner regions at `(8/3)/(12 pi^2)` times the log of scale over gap,
`0.05` each, no cancellation counted (`SURVEY_HAND6.md` section 5). An estimate the record derives; it sets a forecast
and no branch.

**A9. Layout constants.** `psi` at `0.45` with width `0.05`, the origin's ball `0.9`, `R_n <= 0.25`,
`r_0 = g_n/(32 v_max)`, the rules' orders, the step `min(|k|/64, 2^-10)`, HAND-6's ladder strengths. Each is a
quadrature or schedule choice measured by a resolution gate (G-Z3, G-BALL, G-Z2's step halving); no physical content.
What would make one false: two rules of a gate sharing an error, which each gate's plant tests.

**Pattern, as the lead ruled it.** NU-DOSE-1's `0.5` was derived as the bar's `F_min`; its `0.25` was not and is
dropped. Here `B`, `x*`, `2w`, the strip clause and the floors of A5 are derived; `0.95`, `0.02`, the `0.1` floor of
A4, the `12` of G-BALL and the separators of A6 drop with no number in their place.

## 10. Lean

`lean/CIRISHolon/DerivedBars.lean`, registered in `lean/CIRISHolon.lean` after `EndToEnd`. Unchecked here; owed:
`lake env lean CIRISHolon/DerivedBars.lean`. Theorems: `barB_num`, `share_barB`, `hand_meets`, `hand_fails_edge`,
`b_inside`, `one_speed_cell`, `sign_cell`, `apart_cell`, `window_F0`, `mid_within`.

Stated, not proved (no `sorry` written):
- **Grid rule.** For `x >= 14.54`, `2.4 x^(1/2) e^(-x) <= 4.45e-6`; for `x >= 12.92`, `<= 2.13e-5`. Needs a bound on
  `Real.exp` at these points; the numbers above are from double arithmetic.
- **Interpolation.** For `d` twice differentiable on `[a, a + D]` with `|d''| <= M`, `|d'| >= s > 0` and a zero inside,
  the linear interpolate's root lies within `M D^2 / (8 s)` of it.
- **Owed for section 8.** A bound on `d_lambda d` on F3 over a closing-free interval, or `d` increasing there.

The regime of every number here: the beat of `beat_list()`; HAND-5's four-band carrier on forms F0, F3, F5 and K9 at
the strengths named; `d` at zero external momentum as HAND-6 reads it; light's share `3/16` at and above the breaking
scale; PLACE-MOVE-1's `nu = 0.5129`; the last move's window `21330 < t < 21480` from the ripples' `2.099e-9`.
