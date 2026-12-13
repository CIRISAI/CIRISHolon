# BREAK-RANK-ONE-3 stake: adversarial review

Reviewed: `conformance/unify/BREAK_RANK_ONE3_STAKE.md` at b59e9b70 and its two scripts `turn.mjs`, `three.mjs` at
9e8275ab (branch `unify/break-rank-one3`), against BREAK-RANK-ONE-1 (stake, amendments, results), KEYSTONE-1,
`FORCED_THREE.md`, the Lean files named in the witness lines, and the instrument at `kernel/s1x-build`
(`moving_read.rs` `Block`, `read`, `walk`, `Plane::sigma`, `rate_fit`; `held_reads.rs` `beat_from_n`, `SUBS`;
`br1ref.rs` request language). Every numerical check is off the staked point: `L = 9` and `L = 15`, one mode or a
grid, `h = 0.0058`, and reduced forms at `Gamma = 6e-4` or `Gamma = 1`. No kernel lane, no cargo, no GPU.

Counts: 6 blocking, 11 minor.

## Blocking

**B1. The carrier has six copies, not three.**
Clause: "**Copies.** `r = 0, 1, 2` at `q = 4 pi r / 3` on the block's diagonal" and the three-level form on them.
What is wrong: on V-C the beat at `k + (2 pi / 3)(1,1,1)` equals the beat at `k` exactly. Each sub-step of size `3 s`
has its half-angle moved by `pi s`, so its rotor takes the sign `(-1)^s`; beat P has twelve sub-steps of size 1 and
three of size 2, so the beat takes `(-1)^12 = +1`. The block runs `q` over `[0, 4 pi)`, so it holds six identical
copies, at `m = 0, 4, 8, 12, 16, 20` for `L = 12` (`m = 0, 3, ..., 15` at `L = 9`, checked in the port). Positions
are half-cells, and a whole beat keeps `Sigma n mod 6` (class and parity), since its twelve 3-half-cell hops flip
parity an even number of times. C3's plane has `2 sigma = 6 b mod 24`, so it reads only the sector
`Sigma n = 0 mod 6`. The stake's class vector `v` on `m = 0, 8, 16` is half in that sector and half in the sector
`Sigma n = 3 mod 6`, which no read touches. Port at `L = 9`, `eps = 0`: the weight of `v` in the unread sector is
`0.500000` at beats 1, 64, 256 and 512. The turn splits all six copies in a straight line. Port at `L = 9`,
`eps = 2e-5`: `E_j - E_0 = 0, 1.866e-5, 3.727e-5, 5.582e-5, 7.431e-5, 9.275e-5`. The reduced form is six levels
`j D / 2`, read on `b6 = (1,...,1)/sqrt 6` at rate `2 Gamma`. Its five light rates fall in the pattern
`(a, a, b, b, c)` with `a : b : c = 0.785 : 0.952 : 1`, each `0.19` to `0.24` of `(4/3) x^2 Gamma` (exact roots at
`x = 1/32, 1/16, 1/8`). The stake's three-level starts are not eigenstates of the carrier. Their fitted rates come
from the heavy admixture and land at `0.925 (4/3) x^2`: the six-level form gives `1.2064e-3` against the three-level
`1.3038e-3` at `x = 1/32`, and the walk port gives `2.0569e-3` against `2.2249e-3` at `x = 0.041`, a ratio of
`0.924`. So S-SECOND and F-ALIKE would fire and the forecast would read as met, while the carrier's own light masses
are four to five times smaller and not equal. G-ZERO cannot see this: AS1's `a(h)` is a first-order coefficient,
and at first order the half-dark `v` loses `3f` per read exactly as a whole-bright vector would.
Fix, in the stake's wording: "**Copies.** `j = 0..5` at `q = 2 pi j / 3` on the block's diagonal (block indices
`m = j L / 3`), with `u_j` band `+` of T(eps)'s own period at copy `j` and `E_j` its eigenphase for a beat. **The
form.** `H = diag(E_j) - (i Gamma_b / 2) b b^T`, `b = (1,...,1)/sqrt 6` in the basis `|j, u_j>`, where `Gamma_b` is
the rate of `b` read on T(0) at `h`. The starts are its right eigenvectors: one heavy and five light." Line F then
reads the five light rates (their pattern, and `rho` as the smallest over the largest). Add **G-ONE-EXP**: for each
start, the largest residual of `ln F` from its fitted line over beats 64 to 512 is at most a bar derived from the
form's own next term. Its plant: the three-copy start must turn G-ONE-EXP red. Print beside the eps = 0 read the
weight of AS1's `psi_0` left in the unread sector after 512 beats. The same fact bears on KEYSTONE-1's reading of
`psi_l`, and it goes to the research lead as a finding.

**B2. The read's plane is not fixed on T(eps).**
Clause: "one read a beat on C3's plane (AS1's schedule)".
What is wrong: `Plane::sigma` computes `sigma = (c + (d/3) S) mod L` from `front_period(subs)`. On T(eps) the front
is `27 + 9 eps` cells a beat. A host that builds C3's plane from T(eps)'s own sub-steps gets a plane that drifts by
`9 eps` cells a beat with `2 sigma` not an integer, so `phi(sigma)` is no longer a plane on one class. The stake does
not say which schedule it means. Port at `L = 9`: the fitted light rates over `Gamma` are `2.06e-3` with V-C's
schedule and `7.44e-3` with T(eps)'s front at `eps = 2e-5`, and `7.6e-2` against `1.6e-1` at `x = 0.24`.
Fix: "The read's plane is V-C's at every rung: `sigma_b = (27 b) mod L`, `2 sigma_b` an integer. G-TURN rebuilds every
request's read tokens from that schedule as well as its 15 sizes; 0 may differ. Plant P3b: the tokens built from
T(eps)'s own front must turn G-TURN red."

**B3. Line S fires on analyticity alone, and its rows state a mechanism it does not read.**
Clause: "**S-SECOND** ... the frozen side of the crossover, on the walk"; "**S-FIRST** ... the three-level form fails
on the walk".
What is wrong: at `eps = 0` a light rate is zero at every order (T2). Rates are non-negative and smooth in `eps`, so
no rate has a term linear in `eps`, and `p = 2` follows for any mechanism. Two examples: direct decay through the
tilt of the copies' spinors, `Gamma theta^2`, which grows with `h`; and B1's contaminated fit. S-FIRST can then fire
only on an artefact, and its row names the wrong cause. `p` is taken at one `h`, so it cannot tell `D^2 / Gamma` (the
frozen side) from a rate that grows with the read.
Fix: either relabel line S "a check of paper arithmetic: a light rate is even in the turn" and drop "the frozen side"
from S-SECOND, or add the exponent in the read. Let `q` be the slope of `ln G` against `ln h` at fixed `eps_j` over
`h, h/2, h/4`. Branches: **S-FROZEN** `-1.5 < q < -0.5` (the frozen side: the rate goes as one over the read);
**S-DIRECT** `0.5 < q < 1.5` (the read takes the light state straight on); **S-OTHER** otherwise. S-FIRST's row
becomes "an artefact or a fault of the instrument; an amendment names it".

**B4. P7 cannot convict line S.**
Clause: "**P7 (line S):** the rungs taken at `eps_* 2^(j/2)` and read as `eps_* 2^j`. Line S must leave S-SECOND."
What is wrong: `x = |D| / Gamma` is measured mode by mode from `E_r` (section 2), so relabelling the rungs does not
change any `(x, G)` pair, and `p` stays at 2. G-RUNG also turns red under P7 first.
Fix: "**P7 (line S):** each light rate multiplied by `Gamma / |D|`, mode by mode, before the fit (`p` near 1). Line S
must leave S-SECOND."

**B5. F-ALIKE's edge is borrowed and lets "one mass" be stated at a ratio of 0.3.**
Clause: "**F-ALIKE** | `rho >= 0.299` at every mode and rung | a turn gives the two light families one mass".
What is wrong: `0.299` belongs to a different pattern, `(0, D, 3D)`, in the form. It is not derived for this carrier
or for "alike". With it, `rho = 0.31` at every mode fires a row that says "one mass, `(1, r, r)`".
Fix: "**F-ALIKE**: at every mode and staked rung, `1 - rho <= 3.4 |eta| + r_rho`, with `eta` the mode's own bend and
`r_rho` the fit bar derived from the rounding bar per rate." F-BETWEEN takes everything between that and F-WORLD.
Under B1, `rho` and its bend prediction are re-derived for the six-level form, where the form already predicts
`rho = 0.785`.

**B6. Zero, negative and undefined rates, and modes with no first-order split, have no rule.**
Clauses: the exponent `p` ("over every mode"); `rho` ("the smaller of `G_+`, `G_-` over the larger"); F-WORLD.
What is wrong: a fitted `G <= 0` makes `ln(G / Gamma)` undefined, and a negative `rho` is `<= 0.042`, so F-WORLD
would fire on a fit artefact. A mode whose first-order split vanishes has `x` near 0, `ln x` running off, and a rate
set by the bend. Off the point at `L = 15`, 216 of 3,348 modes have `|dD/d eps|` under one hundredth of the median
(minimum `2.27e-4` against a median of `6.64`); at `L = 9` there are none.
Fix: "Before any read the referee lists every mode whose `x` at rung 0 is under the bar `z_x` (derived from the
bisection's resolution); those modes are counted and left out of `p` and `rho`. A fitted light rate at an included
mode at or under the rounding bar per rate (`n eps` a beat, `1.07e-14`) fires **S-NOT-READ** and **F-NOT-READ**,
named, not F-WORLD."

## Minor

- **m1. Representatives.** "every sub-step along direction 1 at its size times `1 + eps`". A size off a whole hop is
  not periodic in `k`, so T(eps) is defined only with a fixed representative: it is the step that reaches across
  cells of step 10. State that `q` runs over `[0, 4 pi)` as `Block::new` builds it, and `k` as `mode_k` gives it.
  At first order the copies split as their `q` representatives (equal spacing holds in that convention), and the
  bend depends on `k`'s representative.
- **m2.** "a hop that is not three cells": write "a hop that is not a multiple of three half-cells". Per beat the
  kept label is class and parity (`Sigma n mod 6`), not the class alone (B1).
- **m3.** "`Gamma = Gamma_1 h`": `Gamma_1` is `a(h)`, a first-order coefficient, not the rate per beat at `h`. Use
  the rate measured on T(0) at `h` (with B1, `Gamma_b`).
- **m4. G-TWO.** "On paper it is `x` to leading order, at most `1/8` at the median": the form gives
  `|<R_+|R_->| = (2/sqrt 3) x`, which is `0.144` at `x = 1/8`. The modes spread around the median (largest over
  median `5.7` at `L = 15`), so the `1/2` bar goes red near `x = 0.43` on a sound carrier. Derive the bar from the
  form at the rung's largest `x`.
- **m5. G-EIG.** The `1e-12` is not derived. The `E_r` enter as order-one eigenphases, so eigensolver rounding on
  `Im lambda` is about `||H|| eps = 3.5e-16` each. Three of them against `Gamma` near `5e-4` give about `2e-12 Gamma`,
  and the sum check can go red on rounding alone. Subtract the mean `E_r` before solving and use the bar
  `3 n eps ||H|| / Gamma`.
- **m6. G-RUNG.** "within one part in a thousand, the bisection's stop" is the bisection checking itself. Say it
  is a consistency check; P6 convicts it.
- **m7.** "`0.042` is the largest measured first mass over second": the measured down-sector ratio is
  `m_d / m_s = 0.050` (from `m_s / m_d = 17` to `22`: `0.045` to `0.059`). `1.9e-2` to the power `0.8` is a
  construction from KEYSTONE-1's line Q. Name it as that, or use the measured value.
- **m8.** The header cites `c131b/turn.mjs` and `c131b/three.mjs`; the files are in `break_rank_one3_prefreeze/`.
- **m9. Section 7 and "Printed beside".** "The second family's mass is a turn's, at `x = 0.052`, `0.116`, `0.194`"
  reads as a result, but it is three-level arithmetic, and those numbers change under B1. "S-FIRST or S-OTHER ...
  ends the three-level form ... and the record's reading of the crossover": S-OTHER also catches artefacts, so
  route it through an amendment before it ends a record reading. F-WORLD's "a hit for the hierarchy" rests on a
  single rung; tie it to B6's rule.
- **m10.** "the read's returns within the three copies, `3f = 0.125` of a rate, the same at every rung": a return
  lands on the bright vector, whose overlap with a light start is order `x^2`. So returns enter a light rate at
  about `3f x^2` of itself, not `0.125` of it. Correct the sentence, or print the measured size.
- **m11. The window and the heavy start.** The heavy lifetime (about 2,100 beats in three levels, about 1,070 in
  six) is longer than the 448-beat window, and with B1 the heavy start is not one exponential. Port, `x = 0.04`:
  fitted heavy `G = 0.85 Gamma`. Use the measured rate on T(0) as the denominator of "light over heavy".
  In the three-level form alone the window does no harm: the starts are exact eigenvectors, and the discrete beat
  mixes heavy into light by about `D`, which moves a light slope by about `Gamma = 5e-4` of itself, the same at every
  `x`. That moves neither `p` nor `rho`.

## Checked and found sound

- Line S covers every outcome as written (NaN goes to S-OTHER). F-ALIKE, F-WORLD and F-BETWEEN exclude each other
  (all modes at `<= 0.042` at one rung rules out `>= 0.299` at every rung).
- P1 (diluted read: classes 1 and 2 take rates), P2, P3, P4 (residual near `Gamma / 2`, far over the bar), P5
  (overlap 1), P6 and P8 each reach their own gate or line.
- The witness theorems exist: `ForcedThree.tripled_is_driven` (line 60), `step_three_keeps_class` (81),
  `kick_proportional_is_turn` (118), `OneClass.one_class_read` (81), `DriveProgram.driven_frame_scaled_mode` (110),
  `WordCost.pump_is_contact` (326). No line reads what they prove; G-ZERO holds the instrument to them at
  `eps = 0`.
- A kick is diagonal in position and keeps every class and parity sector at every order. That part of section 0
  stands.
- The source: step 10's turn is a record object with the same reach across cells that T(eps) has. That separates it
  from carrier X, which had no record source. The stake reads no size of the turn, and says so.
- The straight line at first order within `Block::new`'s convention. The `L = 15` mode of `turn.mjs` reruns to its
  printed numbers (`D = -0.851 eps`, ratio `1.986` at `1e-4`, going to 2), and the six copies at `L = 9` space
  evenly.
- `three.mjs`'s arithmetic reruns: the light rates are equal by the mirror, the three sum to `Gamma`, the slope is
  `2.010`, a bend of `0.01` gives a ratio of `0.966` (`3.4 eta`), and `x = 0.0524`, `0.1161`, `0.1940`.
- No hedge words ("may" appears twice, as permission).

## Commands run

All are in `/tmp/claude-1000/s/251638134553/scratchpad/br3rev/` unless named; each ran in under a few seconds, so no
scheduler job was needed.

- `node turn.mjs`, `node three.mjs` in `conformance/unify/break_rank_one3_prefreeze/` (the stake's own).
- `blk.mjs`: a Node port of `Block` (walk diagonal in `q`, channel (a) Kraus pair, read then walk, `rate_fit`).
- `node six.mjs 6 0.0058`, `node six.mjs 9 0.0058`: the copies with the beat of `q = 0`, the unread sector's weight.
- `node ah.mjs`, `node ah2.mjs`: the three-copy and six-copy vectors at `eps = 0`, and `G / h` at `h` down to `h/8`.
- `node six_level.mjs`, `node roots.mjs`: the three- and six-level forms, the fitted rates of the three-copy starts
  under six levels, and exact roots.
- `node turnrun.mjs 0` (it runs the default `eps = 2e-5`), `node turnrun.mjs 3e-5`, `node turnrun.mjs 1.2e-4`:
  T(eps) on the `L = 9` block, six eigenphases, the three-level starts, and V-C's schedule against T(eps)'s front.
- `node dgrid.mjs`: `|dD/d eps|` over the `L = 9` and `L = 15` grids.
- `node ovl.mjs`: the overlaps of the three-level right eigenvectors.
- `grep` of the Lean files for the witness names, and of the stake for hedge words.
