# HAND-3: light's response on the beat with the read in the loop

FROZEN 2026-12-09 after one adversarial review by a fresh reader, its fixes applied in one pass. The draft as
reviewed and the review are `hand3_prefreeze/STAKE_DRAFT_as_reviewed.md` and `hand3_prefreeze/REVIEW.md`; the review
found 8 blockers and 10 further points, each answered in section 8. No integral over the zone has been taken, with
the read on or off. Campaigns 44, 38 and 100. Records will be `conformance/unify/hand3_runs/`.

## 0. The spine and the record, read first

- `Contact.kept_iff`, `Contact.pair_kept_iff`, `Contact.beat_beat_contracts` (`lean/CIRISHolon/Contact.lean`): one beat
  of a thing is a turn of its flavour vector about `z` and then a read; the beat leaves the read's axis alone exactly
  when the turn is a whole number of revolutions; the two things a contact makes are both left alone exactly when
  both turns are whole; beat after beat the length never grows.
- `Forced.origin_no_turn`, `StraightLine.Phi_eq_zero_iff`: the turn over a beat is zero at the origin of the zone
  and nowhere else. `ForcedThree.kick_proportional_is_turn`: a contact is a kick from one mode to another.
- NODES-READ-1 (campaign 100, met): at each of the beat's 35 nodes off the origin the read removes flavour at
  `1.25 h` a beat. CELL1: the wall counts one cone for each field.
- `HAND1_AMEND1.md` (derived; no integral of HAND-1 exists): with the read off, the 36 cones give light's response a
  logarithm `L = -1.845477`, all of it from the 35; the origin's cone gives `+1` and `+1` in units of
  `1 / (12 pi^2)`, which cancel.

**What has been seen before this freeze:** the referee's pointwise checks (`hand2_runs/read_in_loop_pointwise.txt`)
and the reviewer's, all on single cones in the continuum with this stake's own pair sum and `HAND1_AMEND1.md`'s
weights, none an integral over the zone: the logarithm goes as `h` goes to zero; `R` of section 2 is `1.27908` at
`h = 0.0002, 0.0004, 0.0008` and `1.26327` to `1.24673` at this stake's three strengths; a longitudinal link's
response goes to `+1.2695`, and `Z_B` carries a shift of `+0.1362` that does not depend on `h`. No value of `Z_E`,
`Z_B`, `Delta` or `delta_gamma` exists on any list.

## 1. The question

**With the read in the loop, counted as section 2 counts it, is light's logarithm gone on the beat, and does what
is left move with the read's strength as the 35 cones say it must?**

## 2. Definitions

- **The contact.** A vertex kicks a thing from mode `k` to `k +- q`. It makes two things: a hole at `k` and a
  particle at `k +- q`. Each beat, each thing's flavour vector is turned about `z` by `delta G` of its own mode,
  `G(k) = sum over the beat's 15 sub-steps of 1 - cos(2 alpha k_axis)` (`StraightLine.Phi`), and read about the
  record's axis `n`, 60 degrees from `z`, with keep `exp(-h)` (`Contact.beat`).
- **What a pair keeps: this stake's choice.** `c(t) = n . M^t n`, the share of a thing still along `n` after `t`
  beats, `M` its beat. A pair counts at beat `t` by `c_hole(t) c_particle(t)`. `Contact.lean` fixes only that a beat
  never lengthens a vector and that `M n = n` exactly when the turn is whole; neither it nor NODES-READ-1 fixes how
  the read weights a pair in light's loop. Other weights the Lean allows (the lengths `|M^t n|`, their squares, the
  rate `exp(-1.25 h t)` alone) give the same lines A and B and move the constant of line C by factors of 2 to 3.5.
- **The integrand.** HAND-1's, with each between-band sum `1 / (lambda_l(k) - lambda_u(k +- q))` replaced by
  `S(z) / lambda_l(k)`, `z = lambda_u(k +- q) / lambda_l(k)`, `S(z) = sum over t >= 0 of c_hole(t) c_particle(t) z^t`
  in closed form (`lorentz3.rs`, `pair_kept_sum`, `pol_integrand_read`). `E2` is the real part of the zone's
  integral; its imaginary part does not vanish with the read on and is reported. The within-band term is not a pair
  and is unchanged, so a uniform scalar field still gives `E2[phi, 0] = 0`. For `h > 0`, `S` exists on the whole unit
  circle unless both turns are whole; `delta = 0` recovers HAND-1. `c(t)` takes both signs. The point `k = 0` at
  `q = 0` is removable and no quadrature point sits on it.
- **The read strengths.** `h = 0.005, 0.01, 0.02`, each with `delta = 1.5 h`, the record's standing ratio; all are
  below `h = 2 pi / 45 = 0.1396`, where `delta G` first reaches a whole turn off the origin.
- **`Z_E^(j)(q) = -E2[phi, q e_j] / (N_f q^2)`** as HAND-1. **`Z_B^(c)(q) = (E2[A_a, q e_j] - E2[A_a, 0]) / (N_f q^2)`**.
  **`M_a = E2[A_a, 0]`** and the longitudinal response **`Pi_L^(a)(q) = (E2[A_a, q e_a] - E2[A_a, 0]) / (N_f q^2)`** are
  reported at every strength and `q`. Taking off `M_a` removes the term of order `q^0` only: the read as written
  does not move with the link, and a longitudinal link is not pure gauge at order `q^2` (check C-R7).
- **`Delta(q; j, a) = Z_E^(a) - Z_B^(c)`** at the 5 points `q = h x {0.25, 0.125, 0.0625, 0.03125, 0.015625}`, so that
  `3 q <= 0.75 h` sits below the pair's rate `1.25 h` at every node; fitted by
  `D0 + D2 q^2 + D2l q^2 ln q + L ln(1 / q)` on all 5 and by the same without `D2l` on the smallest 4.
- **The two polarisations**, as `HAND1_STAKE.md`: plus with `a = j + 1`, minus with `a = j + 2`. `L_on(h)` and
  `D_on(h)` are the means of the 5-point `L` and `D0` over the 6 pairs; `D_plus`, `D_minus` and their difference are
  reported.
- **The tolerances.** Each `Z(q)` to `1e-4` absolute (`3e-4 q^2` on `E2[field, q]`, and `3e-4 q_min^2` on
  `E2[A_a, 0]`), and again at half that.
- **The noise.** `N_L(h)` is the largest over the 6 pairs of `|L(5 points) - L(4 points)|` and
  `|L(tolerance) - L(half)|`; `N_D(h)` the same for `D0`.
- **The slope.** `R = 2 (D_on(0.01) - D_on(0.005)) - (D_on(0.02) - D_on(0.01))`, with noise
  `N_R = 2 N_D(0.005) + 3 N_D(0.01) + N_D(0.02)`.

## 3. Instrument, gates and checks (a red gate means no staked read is taken)

**Kernel tier.** The forked L2 kernel on branch `hand1/kernel-lane`: HAND-1's fragment (`engine/kernel/SPEC_HAND1.md`,
stage A closed at `ca1dc06a`: 65,536 points bit for bit, 4 plants caught), given the pair's sum as a second export
under a specification committed alone before its fragment, certified bit for bit against a Rust bit referee before
any staked value is read, with its native GPU form. Rust is the referee. The reversed beat is not read here; its
static response equals the forward beat's (`HAND1_STAKE.md`, G-H6).

- **G-R1, read off.** With `delta = 0`, at `h = 0` and at `h = 0.02`, the kernel equals the Rust referee
  `pol_integrand_read` bit for bit and HAND-1's fragment within `1e-13` relative to `1 + |value|`, at 4,096 fixed
  points (seed 1, `q` from `0.001` to `0.4`, the 4 fields).
- **G-R2, two unturned things.** `|S - 1 / (1 - z)| <= 1e-12` at the 20 cases of `hand3_checks.rs`
  (`z = exp(i (0.1 + 0.3 m))`, `h = 0.02 (1 + m)`).
- **G-R3, the closed form.** `S` equals 4,000 beats summed within `1e-9` at the 10 cases of `hand3_checks.rs`
  (`h = 0.05`).
- **G-R4, a uniform scalar field moves nothing.** `|E2[phi, 0]| <= 1e-9` at each of the 3 strengths. It checks that
  the scalar field's second-order term and the within-band term still cancel; it does not test `S`.
- **G-R5, the logarithm's resolution.** `N_L(h) <= 0.0369` at each of the 3 strengths, `2 %` of `1.845477`.
- **G-R5b, the slope's resolution.** `N_R <= 0.032`, half the band of line B.
- **G-R6, the axes.** At each strength and within each polarisation, the 3 values of `L` over `j` agree within
  `max(N_L, 1e-3)` and the 3 values of `D0` within `max(N_D, 1e-3)`.
- **C-R7, a check, not a gate: the longitudinal link.** `Pi_L^(a)` at the smallest `q` of each strength, reported
  against the cones' `+1.2695`.

## 4. Plants (each must turn its gate red; each is nonzero in the sector the plant acts on)

- **P-R1:** `c(0)` scaled by `0.99` in the pair's sum. G-R1 must fail (`> 1e-3`). **P-R1b:** the hole's turn used for
  both things; at `k = (0.3, -0.7, 1.1)`, `q = (0.4, 0, 0)`, `h = 0.02`, `delta = 0.03`, `S` must differ from the
  referee's by more than `1e-4`.
- **P-R2:** the keep applied along `n` as well. G-R2 must fail (`> 1e-2`). **P-R2b:** the read's axis put along `z`;
  at 20 fixed points off the origin with `q` not zero the kernel must differ from the referee by more than `1e-4`.
- **P-R3:** the sum cut at 10 beats, on G-R3's own 10 cases. G-R3 must fail (`> 1e-2`).
- **P-R4:** the pairs across frames left out of the scalar field's second-order term. G-R4 must fail (`> 1e-1`).
  **P-R4b:** `E2[A_a, 0]` not taken off; `Z_B` at the smallest `q` of `h = 0.02` must differ by more than `1e-3`.
- **P-R5:** the half-tolerance `Z_E` moved by `0.05 (-1)^i` over the 5 points. G-R5 and G-R5b must fail.
- **P-R6:** a synthetic `0.5 ln(1 / q)` added to `Z_E`. Line A must read RUNS.
- **P-R7:** `L` and `D0` on axis 0 moved by `0.1`. G-R6 must fail.

## 5. Forecasts, before the run

- **Line A: GONE.** By `Contact.pair_kept_iff` a pair at any of the 35 nodes loses every beat and lasts at most
  `0.35 / h` beats. Near the origin `G = 4 |k|^2`, so a pair's loss, `54 h |k|^4` a beat, falls away far faster than
  its cone's gap `6 |k|`: the origin's cone is never cut, `Z_E` and `Z_B` each keep their `ln(1 / q)` there, and the
  two stay equal and cancel in `Delta`.
- **Line B: AS DERIVED.** What the 35 cones gave as `L ln(1 / q)` they give as `L ln(1 / h)` and a constant, at a
  fixed ratio of `delta` to `h`. Doubling `h` raises `Delta` by `-L ln 2 = 1.2792`, with a correction of first order
  in `h` that `R` removes and one of second order in the turn. On single cones `R` is `1.247` to `1.263` at these
  strengths.

## 6. Outcomes: one per line

**Line A, the logarithm.**

1. **NOT READ.** A gate of section 3 is red or a plant is not caught.
2. **GONE.** `|L_on(h)| <= 0.0738` at each of the 3 strengths, `4 %` of the logarithm with the read off.
3. **RUNS.** `|L_on(h)| > 0.0738` at 1 or more strengths.

**Line B, the slope.**

1. **NOT READ.** Line A is NOT READ or RUNS.
2. **AS DERIVED.** `|R - 1.2792| <= 0.064`.
3. **OFF.** `|R - 1.2792| > 0.064`. `R` is reported against the 35 cones' weights.

## 7. What each outcome states, and what none does

- GONE with AS DERIVED: counted this way, the read that leaves one momentum alone takes the logarithm out of
  light's response on the beat, and what it leaves moves with its strength by the 35 cones' own weight.
- **Reported, not graded: the strength for one speed.** With `C = D_on(0.005) - L ln(1 / 0.005) - a_1 0.005`,
  `a_1 = (D_on(0.01) - D_on(0.005) + L ln 2) / 0.005` and `L = -1.845477`, `h* = exp((2 X - C) / (-L))` for
  `X = X_F = 0.0205139` and for the band part `X_B = 0.0247356`. It is where this model's deficit for light crosses
  the electron's price read with the read off. It is not a measure of one speed: the read as written breaks the
  link's invariance at order `q^0` (`M_a`) and at order `q^2` (`Pi_L`), which moves `Z_B` by `0.1362` and `h*` by
  `7.7 %`, and the pair's weight is this stake's choice, which moves `h*` by factors of 2 to 3.5.
- **Owed after this stake:** the read's contact with a link written so that a longitudinal link is pure gauge, and
  the pair's weight forced by the walk. Those two are the hand.
- The read's axis, its ratio of turn to keep and the form `1 - cos` of the turn are the record's
  (`NODES_READ1_STAKE.md`), stated there and not derived.
- No outcome moves a row of the fair table.

## 8. The review's findings and where each is answered

B1 the `q` points scaled with `h` (section 2); B2 the strengths lowered (section 2, section 5); B3 the tolerances and
G-R5b; B4 the link's invariance (`Pi_L`, C-R7, section 7, line C taken out of the grading); B5 G-R1; B6 the plants,
one or more to a gate; B7 the strength for one speed by the corrected intercept, reported only; B8 the kernel's
specification named with its branch and commit; S1 the integrand's statement; S2 the pair's weight as this stake's
choice; S3 the outcomes; S4 the polarisations and G-R6; S5 forecast A; S6 section 7; N1 to N4 (section 0, section 2,
section 3).

misfits: M-PLANT-OBS, M-PLANT-SECTOR, M-BAR-FROM-THE-READ, M-DEVICE-CLASS, M-SPINE-UNREAD, M-LOOP-BLIND.

- M-PLANT-OBS, M-PLANT-SECTOR: each plant is built for this instrument and is nonzero in the sector the plant acts on.
- M-BAR-FROM-THE-READ: every bar comes from `HAND1_AMEND1.md`'s derived `L` and from the fit's own conditioning, with
  no integral over the zone taken.
- M-DEVICE-CLASS: every staked value is read on the certified kernel, with its digests in the record.
- M-SPINE-UNREAD: section 0 reads the contact, the origin's theorem and the kick; the run reads light's response
  with the read on, which no theorem of the spine fixes.
- M-LOOP-BLIND: as `HAND1_STAKE.md`.

witness: `CIRISHolon.Contact.kept_iff`, `CIRISHolon.Contact.pair_kept_iff`, `CIRISHolon.Forced.origin_no_turn`,
`CIRISHolon.ForcedThree.kick_proportional_is_turn`.
