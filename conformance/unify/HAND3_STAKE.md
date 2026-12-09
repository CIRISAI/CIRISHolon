# HAND-3: light's response on the beat with the read in the loop

DRAFT 2026-12-09, committed alone before any integral of it is taken. It is not frozen: one adversarial review by
a fresh reader is owed first. Campaigns 44, 38 and 100 (the hand; which fields count on the wall; the read at the
36 nodes). Records will be `conformance/unify/hand3_runs/`. `HAND1_STAKE.md` with its amendments 1 and 2 is used by
reference where named.

## 0. The spine and the record, read first

- `Contact.kept_iff`, `Contact.pair_kept_iff`, `Contact.beat_beat_contracts` (new, `lean/CIRISHolon/Contact.lean`): one
  beat of a thing is a turn of its flavour vector about `z` and then a read; the beat leaves the read's axis alone
  exactly when the turn is a whole number of revolutions; the two things a contact makes are both left alone
  exactly when both turns are whole; beat after beat the length never grows.
- `Forced.origin_no_turn`, `StraightLine.Phi_eq_zero_iff`: the turn over a beat is zero at the origin of the zone
  and nowhere else. `ForcedThree.kick_proportional_is_turn`: a contact is a kick from one mode to another.
- NODES-READ-1 (campaign 100, met): at each of the beat's 35 nodes off the origin the read removes flavour at
  `1.25 h` a beat. CELL1: the wall counts one cone for each field.
- `HAND1_AMEND1.md`: with the read off, the 36 cones give light's response a logarithm `L = -1.845477`, all of it
  from the 35; the origin's cone gives `+1` and `+1`, which cancel.
- `LORENTZ3C_ROUTE_R.md`: the electron's band price `X_F = 0.0205139`.

**What has been seen before this stake:** the referee's pointwise checks of the read in the loop
(`hand2_runs/read_in_loop_pointwise.txt`: read off equals HAND-1's integrand to `3e-16`; a pair at one of the 35
nodes lasts `0.27 / h` to `0.35 / h` beats in all) and the count of `HAND2_NOTE.md`. No integral over the zone
exists with the read on or off; no value of `Z_E`, `Z_B`, `Delta` or `delta_gamma` exists.

## 1. The question

**With the read in the loop, is light's logarithm gone, does what is left move with the read's strength as the
35 cones say it must, and at what read strength do the electron and light have one speed?**

## 2. Definitions

- **The contact.** A vertex kicks a thing from mode `k` to `k +- q`. It makes two things: a hole at `k` and a
  particle at `k +- q`. Each beat, each thing's flavour vector is turned about `z` by `delta G` of its own mode,
  `G(k) = sum over the beat's 15 sub-steps of 1 - cos(2 alpha k_axis)` (`StraightLine.Phi`), and read about the
  record's axis `n`, 60 degrees from `z`, with keep `exp(-h)` (`Contact.beat`).
- **What a pair keeps.** `c(t) = n . M^t n`, the share of a thing still along `n` after `t` beats, `M` its beat. A
  pair counts at beat `t` by `c_hole(t) c_particle(t)`.
- **The integrand.** HAND-1's, with each between-band sum `1 / (lambda_l(k) - lambda_u(k +- q))` replaced by
  `S(z) / lambda_l(k)`, `z = lambda_u(k +- q) / lambda_l(k)`, `S(z) = sum over t >= 0 of c_hole(t) c_particle(t) z^t`
  in closed form (`lorentz3.rs`, `pair_kept_sum`, `pol_integrand_read`). The within-band term is not a pair and is
  unchanged. With `delta = 0` it is HAND-1's integrand.
- **`Z_E^(j)(q) = -E2[phi, q e_j] / (N_f q^2)`** as HAND-1. **`Z_B^(c)(q) = (E2[A_a, q e_j] - E2[A_a, 0]) / (N_f q^2)`**:
  the uniform-link term is taken off. It is zero with the read off; with the read on the pair's share varies with
  the mode and the read as written here does not move with the link. **`M_a = E2[A_a, 0]`** is reported at each
  read strength.
- **The read strengths.** `h = 0.02, 0.04, 0.08`, each with `delta = 1.5 h`, the record's standing ratio.
- **`Delta(q; j, a) = Z_E^(a) - Z_B^(c)`** at the 5 points `q = 0.05, 0.025, 0.0125, 0.00625, 0.003125`, fitted by
  `D0 + D2 q^2 + D2l q^2 ln q + L ln(1 / q)` on all 5 and by the same without `D2l` on the smallest 4.
  `L_on(h)` is the 5-point `L`, its mean over the 6 pairs `(j, a)`; `D_on(h)` the 5-point `D0`, likewise.
- **The noise.** Each `Z` is taken to `1e-3` absolute and again at half that tolerance. `N_L(h)` is the largest over
  the 6 pairs of `|L(5 points) - L(4 points)|` and `|L(tolerance) - L(half)|`; `N_D(h)` the same for `D0`.
- **The slope.** `R = 2 (D_on(0.04) - D_on(0.02)) - (D_on(0.08) - D_on(0.04))`.
- **One speed.** `delta_gamma_on(h) = D_on(h) / 2`. `h*` is where the line through the 3 values of `delta_gamma_on`
  against `ln h`, by least squares, meets `X_F`.

## 3. Instrument and gates (a red gate means no staked read is taken)

**Kernel tier.** The forked L2 kernel's HAND-1 fragment (`engine/kernel/SPEC_HAND1.md`, stage A: 65,536 points bit
for bit, 4 plants caught), given the pair's sum as a second export, certified bit for bit against a Rust bit
referee, with its native GPU form. Rust is the referee.

- **G-R1, read off.** With `delta = 0` the kernel's value equals HAND-1's fragment bit for bit at 4,096 fixed points.
- **G-R2, two unturned things.** `|S - 1 / (1 - z)| <= 1e-12` at 20 fixed `z` and read strengths with both turns 0.
- **G-R3, the closed form.** `S` equals 4,000 beats summed within `1e-9` at 10 fixed cases.
- **G-R4, a uniform scalar field moves nothing.** `|E2[phi, 0]| <= 1e-9` at each of the 3 read strengths.
- **G-R5, resolution.** `N_L(h) <= 0.0369` at each of the 3 strengths, which is `2 %` of `1.845477`.
- **G-R6, the axes.** At each strength the 3 values of `L` over `j`, within each polarisation, agree within `N_L`.

## 4. Plants (each must turn its gate red; each is nonzero in the sector the plant acts on)

- **P-R1:** the hole's turn used for both things. G-R1 stays green and the pair's sum at a fixed point with
  `q = 0.4` must differ from the referee's by more than `1e-6`.
- **P-R2:** the read's axis put along `z`. Every `S` is then `1 / (1 - z)` at any turn, and the kernel must differ
  from the referee's read-on value at each of 20 fixed points off the origin.
- **P-R3:** the sum cut at 1,000 beats with `h = 0.0002`. G-R3 must fail.
- **P-R4:** the uniform-link term not taken off. `Z_B` at `q = 0.003125` must differ from the staked form by more
  than `1e-3` at `h = 0.08`.
- **P-R5:** the half tolerance replaced by `3e-1 q^2`. G-R5 must fail.
- **P-R6:** a synthetic `0.2 ln(1 / q)` added to `Z_E`. Line A must read RUNS.

## 5. Forecasts, before the run

- **Line A: GONE.** By `Contact.pair_kept_iff` a pair at any of the 35 nodes loses every beat, and by the pointwise
  check it lasts at most `0.35 / h` beats, so each of the 35 cones stops adding to the logarithm below a scale set
  by `h`. The origin's cone is untouched and its two logarithms cancel.
- **Line B: AS DERIVED.** What the 35 cones gave as `L ln(1 / q)` they now give as `L ln(1 / h)` and a constant, at
  a fixed ratio of `delta` to `h`. So doubling `h` raises `Delta` by `-L ln 2 = 1.2792`, with a correction that
  grows as `h`; `R` removes its first order. `R = 1.2792`.
- **Line C: no forecast.** The record holds no value of the constant.

## 6. Outcomes: one per line, in this order

**Line A, the logarithm.** At each of the 3 strengths:

1. **NOT READ.** A gate of section 3 is red or a plant is not caught.
2. **RUNS.** `|L_on(h)| > 10 N_L(h)` at 1 or more strengths: the read as written does not take the logarithm away.
3. **GONE.** `|L_on(h)| <= 2 N_L(h)` at all 3.
4. **UNDECIDED.** Otherwise.

**Line B, the slope** (read only when line A is GONE; its noise is `N_R = 2 (N_D(0.02) + N_D(0.04)) + N_D(0.04) + N_D(0.08)`):

1. **AS DERIVED.** `|R - 1.2792| <= 0.064 + N_R`, and `N_R <= 0.064`.
2. **OFF.** `|R - 1.2792| > 0.064 + N_R`. `R` is reported against the 35 cones' weights.
3. **UNDECIDED.** `N_R > 0.064`.

**Line C, one speed** (read only when line B is AS DERIVED):

1. **STANDING.** `h*` within `5 %` of `2 / 512 = 0.00390625`, the record's standing read.
2. **RENT.** `h*` within `5 %` of `0.02`, the strength of the record's rent runs.
3. **OTHER.** Otherwise; `h*` is reported.

## 7. What each outcome states, and what none does

- GONE with AS DERIVED: the read that leaves one momentum alone is what holds light's speed still, and the size of
  what it leaves is set by the 35 cones it reads away.
- `h*` is the read strength at which the electron and light have one speed at one loop. STANDING or RENT says it is
  a strength the record already uses. OTHER gives the hand's size as a read strength, a number the walk then owes.
- `M_a` is what the read, written this way, does to a uniform link. A value that does not vanish says the read's
  contact with a link is not yet whole; it is reported and decides no line.
- The read's axis, its ratio of turn to keep and the form `1 - cos` of the turn are the record's
  (`NODES_READ1_STAKE.md`), stated there and not derived.
- No outcome moves a row of the fair table.

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS, M-SPINE-UNREAD, M-LOOP-BLIND.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is built for this instrument and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: every bar comes from `HAND1_AMEND1.md`'s derived `L`, from the record's two read strengths
  and from the instrument's own noise, with no integral taken.
- M-DEVICE-CLASS: every staked value is read on the certified kernel, with its digests in the record.
- M-SPINE-UNREAD: section 0 reads the contact, the origin's theorem and the kick; the run reads light's response
  with the read on, which no theorem of the spine fixes.
- M-LOOP-BLIND: as `HAND1_STAKE.md`.

witness: `CIRISHolon.Contact.kept_iff`, `CIRISHolon.Contact.pair_kept_iff`, `CIRISHolon.Forced.origin_no_turn`,
`CIRISHolon.ForcedThree.kick_proportional_is_turn`.
