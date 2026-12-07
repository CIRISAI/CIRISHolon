# DRIFT-2 amendment 2: the paper read, the sign of the strength, the colour of the reflection, bench targets 4 and 5

FROZEN 2026-12-06 (committed alone at eb95c2a2). Reviewed once by a fresh reviewer (`drift_a2_review/DRIFT2_AMEND2_REVIEW.md`). Every finding of that review is applied here in one pass. The draft before the review is kept beside the review as `DRIFT2_AMEND2_DRAFT_prereview.md`. To be committed alone, before any code of its arms and before any read of DRIFT-2's run.

**What of the running run has been seen.** DRIFT-2's run started under the frozen stake. The lead confirms (2026-12-06) that nothing of it has been seen, gate output included. This amendment acts before any read of the run.

This amendment replaces the news report's figures in section 17 of the stake with the paper's. It corrects the sign of the bench strength and bench item 6. It records the paper's ramp description beside the stake's predictions, and it adds bench targets 4 and 5. One frozen plant's convicting check is changed, by ruling: plant 28 is now convicted by `G-SHIFT (d)` (section 4, "Correction to a frozen plant's check"). No other definition, gate, plant, prediction, bar or branch of the stake or of amendment 1 is edited.

The amendment adds, numbered apart from the stake's:
- strengths `+0.4`, `+0.6`;
- two reads, SHIFT and W0;
- the line BENCH-POS;
- the predictions PB1 and PB2;
- the gate `G-SHIFT`, with plant 75 and the moved plant 28;
- the train (section 8): theorems T-TRAIN and TS1, gates `G-TRAIN` and `G-TRAIN-S2T`, plants 70 to 72, line TRAIN;
- the read W0 (section 7, the flip defect on S2's origin sites before the shift): gate `G-W0`, plants 73 and 74.

Corrections to sentences of section 17 are stated in sections 2 and 4, in the form of amendment 1's section 11. Where this text says "the stake" it means `DRIFT2_STAKE.md` as frozen.

**Scope.** A model computation on the engine's walk, set beside a published experiment. No number here is a prediction for a material. Section 18 of the stake stands.

## 0. The idea, in plain words

The stake took its bench figures from a news report. The paper is now read. Most figures stand. Two things change:
- **The sign.** The film's index falls, so the wave speeds up, and the strength is positive.
- **The colour.** The reflected light comes back bluer, not at the incident colour.

The walk predicts that change of colour from its own band, and the instrument prints the number before the run. Two further bench targets are added: a quantum-walk platform that builds the stake's doubled-hop slab (target 4), and a long-wave bench with a resonant train of time boundaries (target 5).

## 1. The paper, and what was read

Segal, O., Konforty, N., Schiller, O., Tolchin, M. J., Yasniger, T., Birk, M., Palatnik, A., Saha, S., Sidorenko, P., Maria, J.-P., Plotnik, Y., Segev, M. "About time: Observation of time reflection at optical frequencies." *Science* (2026), eaek6411, online 2026-12-03, DOI 10.1126/science.aek6411. Preprint: arXiv:2605.15632v1 (2026-05-15).

- **Read:** the arXiv v1 main text and Figs 1 to 5. Fig 3a and Fig 4 were digitised from the embedded images by pixel calibration on the axis ticks. Every page number below is arXiv v1's.
- **Not read:** the *Science* full text (the publisher page refused automated access; only the abstract was read). Also not read: the supplementary material, which v1 cites as a placeholder, so its sections S1 (index profile), S2 (polarisation), S4 (the exponential law) and S5 are unread.

Where the *Science* version or the supplement differs from v1, they govern, and this section is revised before any read of the run that uses the number.

**Ruling recorded (stake section 19).** Stake section 19 asks the research lead to rule on whether a read of the paper replaces the news report's figures. Ruled by the lead on 2026-12-06: the paper's figures replace the report's, as set out in section 2. The ruling was given before any read of DRIFT-2's run.

## 2. Section 17's figures, corrected

| figure in section 17 (news report) | paper (arXiv v1) | status |
|---|---|---|
| CdO:In film, 3 um | 3 um, ENZ point about 4.3 um, on sapphire (p.5) | MATCH |
| probe period 13 fs | "13fs" per field oscillation; probe 4 um, 120 fs FWHM (p.5) | MATCH |
| pump 8 fs | 8 fs FWHM, 0.8 um (p.5) | MATCH |
| index change above 0.6 | "negative and of magnitude exceeding 0.6" (p.6); `Delta n ≈ −0.65` (Fig 1); plateau 0.65 (Fig 3a, computed from the pump's FROG, not measured) | MATCH in size; **sign negative** (section 3) |
| in about 7 fs | about 60 % of the probe cycle (p.5, S1 unread); "nearly half a cycle" (Fig 1); "shorter than 8fs" (p.8). Digitised Fig 3a: 10–90 % rise 6.6–7.0 fs. Shape ERF-like (inferred: two-photon absorption following the pump instantly, p.5; the paper names no shape) | DIFFERS: "7 fs" is not the paper's figure |
| everywhere in the film at once | pump spot about 2 mm over a probe of about 0.1 mm, "to maximize the spatial homogeneity" (p.6) | NOT IN PAPER: uniform across the probe; depth not discussed |
| reflected power about `1e-7`, retracing | "~10^-7 times weaker than our incident probe intensity" (p.11); Fig 3c peak `1.7e-7`; the smallness is put down to the thin film and the partial overlap of the 120 fs probe (p.11); retraces (p.7) | MATCH. A ratio to the incident probe, not the stake's band-weight fraction |
| signal gone when the flash is stretched by a few fs | Fig 4: six points against pump FWHM (section 5) | MATCH in substance |
| five fingerprints | direction, polarisation, time window, "exponential scaling", frequency shift (p.12) | MATCH; "rotation direction" is helicity (section 6) |

**Correction to the dictionary's ramp row.** The bench entry "about `7/13 = 0.54`" with its three readings is replaced by: "about 60 % of the probe cycle; digitised 10–90 % rise 6.6–7.0 fs, `x_{10-90} = 0.51–0.54`; shape ERF-like (inferred)". The stake's ERF shape takes `tau` as the 10-to-90 rise time (section 13), so the film's point sits on the ERF curve at `x ≈ 0.5`. Two values of the film's `x` are printed:
- `0.51–0.54`, digitised from Fig 3a;
- `0.47`, converted from the 8 fs FWHM by section 5's factor `0.770`.

Section 5 uses `0.47` so that its whole table rests on one conversion. Section 8 (a) quotes the range. The LIN and SIN2 conversions are not the film's. They remain the stake's model shapes, unchanged.

**Correction to sections 17 and 18.** "Everywhere in the film at once" and "everywhere at once" read: "uniform across the probe spot; uniformity through the film's depth is not discussed in the paper".

## 3. The sign of the strength, and the bench strengths

**Correction.** The paper's index change is negative: `dn ≈ −0.65`, the index falls, and the wave speeds up. With the stake's definition `eps = dv/v = −dn/(n + dn)`:

`eps = +|dn|/(n − |dn|) > 0`, which needs `n > |dn|`.

The stake's sentence "The report's `dn > 0.6` at an unknown `n` gives `eps = −0.6/(n + 0.6)`", and its illustrative values `−0.545, −0.375, −0.231, −0.167` at `n = 0.5, 1, 2, 3`, describe an index that rises. That is the mirror of the paper. They stand as the mirror and are not the film. Under the paper's sign, `n = 0.5` is excluded. `n = 1, 2, 3` give `eps = +1.86, +0.48, +0.28` at `|dn| = 0.65`.

**n is not reported**, so the film's `eps` is a range, not a number. Each bench strength corresponds to a background index `n = |dn| (1 + eps)/eps`:

| `eps` | `n` at `|dn| = 0.60` | `n` at `|dn| = 0.65` | mirror `−eps`: `n` with `dn = +0.65` |
|---|---|---|---|
| 0.1 | 6.60 | 7.15 | 5.85 |
| 0.2 | 3.60 | 3.90 | 2.60 |
| 0.4 | 2.10 | 2.28 | 0.98 |
| 0.6 | 1.60 | 1.73 | 0.43 |

A film with `n < 1.73` (at `|dn| = 0.65`) has `eps > 0.6`, beyond every strength run here. That is recorded, not run.

**Added strengths.** `eps = +0.4` and `+0.6` are added to `+0.1` and `+0.2`. The staked negatives `−0.1, −0.2, −0.4, −0.6` are kept unchanged, as the mirror.
- The reads at the new points are the same as at the stake's bench strengths: mode level only, the exact product of beats, no packet, no line, no new box.
- The gates read there are G-T1, G-ORB, G-HAND, G-TEXT and G-RAMP1 with the exact-product-against-exact-textbook bar of section 17, as at the stake's bench strengths.
- Plant 28 is convicted by `G-SHIFT (d)` (section 4), not by G-TEXT's sudden value.

**Bench item 3, a sentence added.** "The sudden `R_text` is exactly even in `ln rho_n`, so the sign of `dn` is not visible in `R(0)`; it is visible in the colour and the chirp."

**Line BENCH reads exactly its six frozen strengths:** `−0.1, −0.2, −0.4, −0.6, +0.1, +0.2`. Its wording "all strengths up to `|eps| = 0.6`" does not take in the added `+0.4` and `+0.6`.

**Line BENCH-POS** (exactly one fires). It is read on the four shapes at the added strengths `eps = +0.4, +0.6` only, on the continuum-regime patterns, under M2. `+0.1` and `+0.2` belong to line BENCH. It has the same bar `bar_B(x)`, the same grid and the same reading rule at a dip as line BENCH. Its branches are BENCH-POS-SAME, BENCH-POS-DIFFERS and BENCH-POS-UNREACHED, worded as BENCH's. Line BENCH is read as frozen. Both lines are printed side by side.

**PB1 (blind; P14 at the added positive strengths).** P14 (ii) and (iii) are staked at `eps = +0.4` and `+0.6`, with their windows unchanged:
- (ii) `rho_min(walk)/rho_min(text)` in `[2, 5.5]`;
- (iii) the relative difference away from the dip exceeds `bar_B` in `x` in `[0.3, 1.0]`.

P14 (i) and (ii) at `|eps| = 0.1` already include the frozen `+0.1`. That read is the same read and is scored once, under P14.

*Calibration sign, recorded.* The stake's review ran at positive strength: `drift2_prefreeze/REVIEW_V1.md`, line 126 ("eps = 0.002 to 0.6", `kappa = 0.03`, one off-stake direction) and line 142 (the dip ratios and the differences at `x = 0.39`, quoted at `+0.1, +0.4, +0.6`). The same table gives `−7e-4` at `x = 0.39`, `eps = −0.4`, against `4.0e-3` at `+0.4`. So P14's windows were calibrated at positive strength. PB1 is P14 at its own calibration sign, on untouched `kappa` and directions. It is a blind bet on the same footing as P14, not a second independent one. If both hold, the result is reported as one bet met on both signs.

Arithmetic: section 17's chirp example is also a positive-strength number. `x_0 = 1/2 (1 + 0.4 x 0.3/2)^{-1} = 0.472` and `1/2 (1 + 0.4/2)^{-1} = 0.417` are the values at `eps = +0.4`. At `−0.4` the same formulas give `0.532` and `0.625`.

## 4. Bench item 6, corrected: the colour of the reflection

**Correction.** Bench item 6 reads "The reflected wave sits at the incident `k` and the incident frequency to first order". That is wrong. The time wall conserves `k`, so both the refracted and the reflected wave take the new band's frequency at the same `k`, and the shift is first order in the strength. The sentence reads: "The reflected wave sits at the incident `k` and at the new band's frequency `omega(k; eps)`. Its fractional shift is first order in `eps`. The paper measures a blue shift (p.11–12, Fig 5)."

**Read SHIFT (staked before the run as a number the instrument computes).** For each continuum-regime pattern `k`, each drive axis `a` and each bench strength (`±0.1, ±0.2, ±0.4, ±0.6`), the instrument prints:
- `f_walk(k, a, eps) = omega(k; eps)/omega(k; 0) − 1`. Here `omega(k; eps)` is the quasi-energy of the beat driven at full strength `eps` on axis `a`: the band that the exact-chirp M2 already uses. The reflected part is the other band at the same `k`, so it has the same `|omega|` and the same shift.
- `f_text = eps` beside it: the textbook film at fixed `k`, `omega'/omega = n_1/n_2 = 1 + eps` under M1. Under M2 the textbook's index follows the walk's quasi-energy, so `f_text(M2) = f_walk` by construction.
- the first-order arithmetic `eps v_a^2` beside both (section 14's chirp).

These numbers are written to the record before any BENCH or BENCH-POS read. Arithmetic anchors, first order: with `v_a^2` in `{0, 0.04, 0.09, 0.23, 0.36, 0.41, 0.64, 0.87}` over the three directions and three axes, `eps v_a^2` at `+0.4` runs from `0` to `0.35`, and at `+0.6` from `0` to `0.52`. Under M1 the walk's shift is `v_a^2` times the textbook's **to first order**. The long-wave exact value is `sqrt(1 + ((1 + eps)^2 − 1) v_a^2) − 1`, which equals `eps` only at `v_a^2 = 1`. At `eps = 0.6`, `v_a^2 = 0.36` it is `0.250` against the first-order `0.216`.

**Gate G-SHIFT** (any red: B0).
- (a) The band value `f_walk` equals the phase rate of the evolved `u_+(k; eps)` over 64 beats of the driven beat to `1e-9`. The phase is unwrapped beat by beat (`64 omega` reaches about 12 rad).
- (b) At `eps = 0.0125`, `f_walk − eps v_a^2` is printed. It is a second-order residual and is not barred.
- (c) The sign of `f_walk` equals the sign of `eps` wherever `v_a^2 > 0.01` (a check at first order).
- (d) The textbook solver's phase rate of `d_+` after a sudden step at M1 equals `omega_0 (1 + eps)` to `1e-12` relative, at every bench strength.
- Fails on zero reads.

**Plants convicted by G-SHIFT.**
- **28 (the stake's plant):** the strength mirrored in sign for the textbook only (`rho_n = 1 + eps` for `1/(1 + eps)`). It is convicted by (d): under the plant the phase rate gives `−eps/(1 + eps)`, a red shift at every `eps ≠ 0`.
- **75:** `band_shift` returns the textbook value `eps` in place of the walk's band. It is convicted by (a) wherever `v_a^2 < 1`, because there the phase rate gives about `eps v_a^2`.

**Correction to a frozen plant's check, by ruling (in the form of amendment 1's section 11).** The stake names G-TEXT as plant 28's convicting check, "by the sudden value at `eps = −0.4`". That check cannot convict the plant at any strength. The sudden textbook value `(1 − rho)^2/(2 (1 + rho^2))` is exactly invariant under `rho -> 1/rho`, and plant 28 swaps `1/(1 + eps)` for `1 + eps`, which is exactly that reciprocal.
- At `−0.4` both give `0.0588235`; at `+0.4` both give `0.0270270` (review, `text.py`).
- G-TEXT's other clauses (the first-order law and the energy sum) are blind to the swap too.
- As frozen, plant 28 would survive its named check, and the stake's B0 rule would fire on correct code.

Ruled by the lead on 2026-12-06: plant 28's convicting check is `G-SHIFT (d)`. This changes a frozen plant's check column. It is stated here openly and is ruled before plant 28's result is read in any run. The earlier draft's line "Plant 28 is read at `+0.4` as well as `−0.4`" is dropped.

*Owed to the lead before the run's plant table is read:* how the running instrument coded plant 28, and what its G-TEXT printed for it.

**Beside the paper, without a bar.** The paper reports a blue shift and no value. The time reflection passes a 3.25 um band-pass filter (window 0.5 um) with a loss of about a factor 2, and the probe loses more than 97 % (p.11, Fig 5). Read at the filter's edges against the 4 um probe, the film's fractional shift is about `+0.14` to `+0.33`. This is arithmetic on the filter's FWHM edges, not the paper's figure. The filter is 500 nm FWHM, and the factor-2 loss says the reflected spectrum is not wholly inside it. That range is printed beside `f_walk` and `f_text` at the positive strengths. It has no bar, no branch and no line. The paper gives no value, and the film is dispersive (stake section 20 item 6). For the record: a nondispersive reading of that range at `|dn| = 0.65` would need `n` from 2.6 to 5.2. That sits poorly with a probe 0.3 um from the ENZ point, and it is the reason the dispersive model is the next stake, not this one.

## 5. Bench item 1: the paper's ramp description beside the stake's

**Recorded, not tested.** The paper stretches the pump from 8 to 40 fs and describes "the exponential relation between the time-reflection intensity and the duration of the modulator pulse" (p.11). It contrasts this with power laws, which it says belong to ordinary nonlinear processes (S4, unread). Fig 4 has six points, no error bars, and three points above the noise. Digitised (arbitrary units), the pump FWHM values 8.0, 10.0, 11.5, 13.8, 20.6 and 37.0 fs give 3.88, 1.62, 1.07, 0.26, −0.23 and 0.08.

The stake's P11 predictions stand as written: LIN and SIN2 fall as powers, EXP as a Lorentzian (a power `−2` in the fit), ERF as a Gaussian. Bench item 1's "a smooth ramp a power fall" refers to SIN2. The ERF shape, which is the film's (section 2), is predicted to fall as a Gaussian, not as a power. The predictions are compared with the textbook model (line BENCH), not with the film.

**Set beside, no bar.** The conversion below is assumption-laden. It assumes the index step is the running integral of the squared Gaussian pump, so `x_{10-90} = 0.770 FWHM/13 fs`. It also assumes the stretched pulses stay Gaussian; the paper does not say.

| pump FWHM (fs) | `x_{10-90}` | Fig 4, relative to 8 fs | P11 ERF continuum law, `exp(−24.04 (x^2 − x_1^2))` |
|---|---|---|---|
| 8.0 | 0.47 | 1 | 1 |
| 10.0 | 0.59 | 0.42 | 0.048 |
| 11.5 | 0.68 | 0.28 | 3.2e-3 |
| 13.8 | 0.82 | 0.07 | 2.4e-5 |
| 20.6 | 1.22 | at noise | 6e-14 |
| 37.0 | 2.19 | at noise | 2e-48 |

The film falls far more slowly than the continuum ERF law at the converted `x`. This is printed in the results beside line BENCH and decides nothing. A non-Gaussian stretched pump, the film's dispersion, the partial overlap of a 120 fs probe and the conversion itself can each move it.

## 6. The dictionary's "field rotation direction" means helicity

The dictionary row "field rotation direction | helicity `s . v^` (A10)" reads: "helicity (the rotation sense relative to the wave's own direction of travel) | helicity `s . v^` (A10)".
- The paper says the time reflection keeps "the handedness of the circular polarization state in the lab frame", while Fresnel reflection flips it (p.7).
- Its Fig 2a draws the time reflection with "reversed propagation direction and reversed rotating arrow" (p.7). So the kept quantity is helicity, and the rotation sense about a fixed lab axis reverses.

A10 (same helicity) and bench item 5 are consistent with the paper on this reading. The paper reports a pass through a polariser, not a ratio. No number is compared.

## 7. Bench target 4: the walk's slab on a walk platform

Bench targets follow `CAMPAIGNS.md`: 1 is the faster region (campaign 110), 2 is reflection against ramp at a time boundary (campaign 111, on which the film is one point), and 3 is the echo (campaign 112). This amendment adds target 4 (this section) and target 5 (section 8).

A quantum-walk platform builds the walk's own shift and coin directly. Examples are atoms moved by spin-dependent optical lattices, and photonic walks in fibre loops or waveguide arrays. On such a platform the stake's slab is a configuration, not a dictionary.

The doubled-hop slab is the stake's arm S2:
- hop 2 inside a region, hop 1 outside;
- at each wall the clashing state is moved into the hole of the other spin sector.

What the Lean proofs cover (`lean/CIRISHolon/Drive.lean`):
- `slab_perm` proves the support bijection for the `z = 1` sub-step only. S2's `z = 2` sub-step is not in Lean.
- `slab_front_twice` is a support bound. Attainment of exactly `2N` is A1's.
- `m_tick_slab_perm` proves the support bijection for the `m`-tick slab with one hop `z` per tick (the stake's S2T and amendment 1's `U_m`).

DRIFT-2's slab arms are its predictions:
- **Front inside twice the front outside.** P15 and line S-FRONT: exactly `2N` inside and `N` outside, decided by A1 and A9a. `slab_front_twice` in Lean gives the support bound.
- **The wall's reflection.** P19 and line WR: `R_near`, `R_far` in `[1/12, 1/2]` for the plain rule, a bet. Line WALL covers the search for a lower-reflecting rule in the stated family.
- **The echo.** Amendment 1's E2 (exact inside the stated margin; `reverse_slab_undoes` in Lean) and PE1 (how the echo falls once the cone reaches a wall).

A platform with one spatial axis reads the line reduction directly, at one transverse momentum per configuration.
- P15's front is the transverse sum, the mean over the line runs. A single line's front is `2N` only where the extreme path's amplitude is nonzero at that momentum.
- Mode-level reads need a wide array of sites, not only rows. The run's numbers become this target's predictions once read. Nothing here says that any platform has built the slab, or that the stake's slab sizes fit on one.

**Not claimed:** any statement about vacuum. A slab of doubled hops is a rule of the walk, run on a platform that implements the walk. It says nothing about light in empty space or about the speed of light.

**Read W0: an on-site flip defect (computed, printed before any read).** This gives the walls-only arm of the ARRAY-DRIVE-1 bench a number on the walk's side.

*Definition* (the reviewer's ruling, appended to the review; it replaces finding 5(d)). `W0` is the plain walk (hop length 1 inside and outside) with an on-site `sigma_x` defect at S2's origin sites. It is the walk's model of a bench that flips polarisation at the block's edges. **Before** each sub-step's line-axis shift of size `z`, the spin flip `X` (in the `sigma_a` basis) is applied on the `z` sites at each wall from which the stake's S2 rule moves its states:
- entry `[x0, x0 + z)`;
- exit `[x1 − z, x1)`.

*Assumed.* `W0` keeps `slab_perm`'s images of the moved states with an interior hop of 1: `(x0, −) -> (x0 + 1, +)` and `(x1 − 1, +) -> (x1 − 2, −)` at `z = 1`. But the flip also turns the unmoved component at those sites, so `W0` is **not** `slab_perm`'s wall rule (`Drive.lean`).

Everything else is the plain sub-step. `W0` is a product of unitaries. A switch `w` in `{0, 1}` turns the flips on (`1`) or off (`0`). The interior is plain, so the defects are the only thing that reflects.

*What is read.* The reflected weights `R_near` and `R_far` of `W0`, at the stake's P19 points:
- the nine pairs (3 patterns x 3 axes);
- both walls;
- the slab of 1280 half-cells in the ring of 4096;
- the packet prepared as in the stake's wall run;
- the stake's reflected-weight window (`G-WR-WINDOW`).

Beside each value the instrument prints S2's plain-rule `R_near` and `R_far` (line WR). The two walls are different operators, so no decomposition of S2's reflection into "walls" and "hop" is claimed. The values are written to the record before any WR or WALL read. They carry no prediction, no bar and no branch.

*Gate G-W0* (any red: B0).
- (a) With `w = 0`, `W0` equals the plain walk bit for bit, and the reflected weight is `0` to the WR window's `1e-9`.
- (b) On a 16-cell line (32 half-cells), the one-tick matrix of `W0` (`w = 1`) equals an independent dense build to `1e-12` and is unitary to `1e-13`. The dense build is an explicit loop over states that places the flip on the origin sites listed above, before the shift.
- (c) The norm after the wall run is `1` to the stake's norm bar.
- Fails on zero reads.

*Plants.*
- **73:** the switch ignored, so the flips stay on at `w = 0`. Convicted by G-W0 (a).
- **74:** the flip placed after the shift on S2's landing sites (`[x0 + z, x0 + 2z)` and `[x1 − 2z, x1 − z)`) instead of before it on the origin sites. Convicted by G-W0 (b): the origin and landing sites are disjoint.

**No platform needs a femtosecond switch.** The walk has no clock of its own. Every prediction in the stake and in this amendment is counted in beats and cells: fronts in cells per frame, ramps in `tau/T`, trains in whole beats. A platform chooses what a beat is.
- In the film, a beat is tied to light's own 13 fs cycle in a continuous medium. That is why the film needs a femtosecond switch.
- On a switched line, a beat is the line's nanosecond period.
- On a static lattice, a beat is a set of rows of optical elements, and nothing switches at all.
- On a fibre loop, a beat is a set of round trips. The loop's EOMs switch between time slots, at nanoseconds, not femtoseconds.

**The tabletop for target 4, listed first: a static beam-splitter lattice.** This is prose only; no bars are set. *Reads targets 1 (front, wall) and 3 (echo), once its wall rule is built (owed, below). Reads target 2 only through the drive realisation of the "time wall" row (A).*

*Precedent.*
- Broome, M. A., Fedrizzi, A., Lanyon, B. P., Kassal, I., Aspuru-Guzik, A., White, A. G., "Discrete single-photon quantum walks with tunable decoherence", *Phys. Rev. Lett.* **104**, 153602 (2010), arXiv:1002.4923. Checked on arXiv; the preprint's setup was read. The coin is a half-wave plate on the polarisation. The shift is a calcite beam displacer that moves one polarisation sideways by one site. The walk is six steps of static bulk optics, with one coin and one displacer per step. It also has absorbing boundaries.
- Integrated version: Sansoni, L., Sciarrino, F., Vallone, G., Mataloni, P., Crespi, A., Ramponi, R., Osellame, R., "Two-particle bosonic-fermionic quantum walk via integrated photonics", *Phys. Rev. Lett.* **108**, 010502 (2012). The citation was checked on Crossref; the paper was not read, so its design is not described here.

*The build.*
- One walk sub-step per row of elements: a beam displacer, which is the conditional shift, and a waveplate, which is the on-site rotation.
- The doubled-hop slab is a block of transverse positions where the displacer moves the beam two sites instead of one: a displacer of twice the length cut to the block, or a second displacer over the block only. Inside the block the size-2 sub-step needs a 4-unit displacement.
- **A polarisation flip at the block's edges is not `slab_perm`'s wall rule.** The rule moves one spin component at one site per wall per sub-step: `(b − 1, +) -> (b − 2, −)` and `(a, −) -> (a + 1, +)`. The other component at those same sites moves by the plain inside rule. A flip acts on both components at a site. Combined with the doubled displacer, an edge flip before or after the shift, at the origin sites or at the landing sites, is not even a bijection (review, `wall.py`: all four variants fail). The wall rule needs a polarisation-selective reroute of one component at one site per wall per sub-step. **Its realisation on a beam-splitter platform is owed:** the review names what the rule does, not an optical element that does it.
- The reversed region of amendment 1 is a block with the inverse elements in reverse row order. Its S2T mirror (`(2 x1 − 1 − (y + z), −)`) is also component-selective, and is owed in the same way.

Classical light suffices, as for the fibre loop below.

*The mapping:*

| walk | static lattice | status |
|---|---|---|
| site `y` | transverse beam position, in units of the displacer's offset | D |
| spin `±` (`sigma_a` basis) | polarisation at the displacer's axes | D |
| conditional shift of size `z` | a displacer of `z` units | D |
| on-site rotations (transverse momentum at fixed `(k_b, k_c)`) | waveplates, row by row | D; angle accuracy is A |
| one beat | 15 rows: 5 displacers in the order `1, 1, 2, 1, 1` (the frame form), with 10 waveplates between them | D |
| slab S2 | block with doubled displacement (4 units for the size-2 sub-step) | D; the cut edge's sharpness is A |
| wall rule of `slab_perm` | a polarisation-selective reroute of one component at one site per wall per sub-step (not a flip of the site) | unbuilt; A; realisation owed |
| `m = −1` region (amendment 1) | the inverse elements in reverse row order, with the component-selective mirror at the walls | unbuilt; A; realisation owed |
| time wall (strength switched at beat `t_0`) | the drive is the N family: the axis hop made `(1 + eps)` times as long, `exp(−i beta k_a)` in the `sigma_a` basis. On a discrete-site lattice that is the full sinc row, so it is nonlocal. Bulk optics can do it only with displacers `(1 + eps)` times as long, read with wide beams at fixed transverse momentum, which loses the site grid. It is not a change of waveplate settings. | A |
| train of `N` boundaries, spacing `Delta` | the drive realisation above, switched at rows `15 (t_0 + j Delta)`, `Delta` in whole beats | D for the timing; A for the drive |
| weight | detected intensity per output position and polarisation, divided by the transmitted total | A: loss is uniform across positions |

*Reads.*
- The front inside against outside (P15).
- The wall's reflection (P19, line WR).
- The echo (E2, PE1).
- The time wall, the ramp and the train (section 8 (b)), only through the drive realisation of the "time wall" row (A).

*Reach.* One beat is 15 rows. A bulk-optics lattice of the 2010 kind has six displacer rows, which is about one beat (5 displacers). That reaches P15's first read, `N = 3` frames, at one transverse momentum. The stake's continuum-regime patterns (`T = 52` or `105` beats) need hundreds of beats, and so thousands of rows, for a ramp or a train. The lattice-regime patterns (`T = 3`, `6` beats, 45 or 90 rows per period) are the reachable ones on a static platform. Their curve is the stake's lattice-regime read (P10's `T = 3, 6` comparison).

**Not claimed:** anything about vacuum. The lattice's light carries the walk's rule.

**The tabletop for target 4, second: a time-multiplexed fibre-loop walk.** This is prose only; no bars are set. *Reads targets 1 (front, wall) and 3 (echo), once its wall rule is built (owed, below).*

*Precedent.* Schreiber, A., Cassemiro, K. N., Potoček, V., Gábris, A., Mosley, P. J., Andersson, E., Jex, I., Silberhorn, Ch., "Photons walking the line: a quantum walk with adjustable coin operations", *Phys. Rev. Lett.* **104**, 050502 (2010), arXiv:0910.2197. Checked on Crossref; the preprint was read. Their setup:
- pulses from a pulsed laser at 805 nm, attenuated with neutral-density filters;
- the coin is a half-wave plate on the polarisation;
- the step is a polarisation-maintaining fibre network in which the two polarisations travel paths that differ by 5 ns (40 ns against 45 ns) and are then recombined;
- each round trip of the loop is one step.

The preprint itself states that "the properties of the quantum walk can be simulated by using an intense coherent field". A single walker's walk is wave interference, so classical light suffices for every read below. Single photons add nothing to these reads.

*The build.*
- An attenuated pulsed laser.
- Two fibre loops of different length, joined by polarising beam splitters. The length difference sets the hop.
- A waveplate or EOM coin.
- Steppers of 1, 2 and 4 units of delay difference (or two passes), with a fast EOM that routes a block of time slots through the doubled ones. That block is the doubled-hop slab. The size-2 sub-step needs 4 units inside the block.
- The wall rule: **a polarisation flip on the block's edge slots is not `slab_perm`'s wall rule** (see the static lattice above). The rule needs a polarisation-selective reroute of one component at one slot per wall per sub-step. Its realisation on a fibre loop is owed.

*The mapping* (D = a definition, A = an assumption to be tested, as in the stake's dictionary):

| walk | fibre loop | status |
|---|---|---|
| site `y` (half-cell) | time slot, in units of the loop's delay difference | D |
| spin `±` in the `sigma_a` basis | polarisation H/V at the polarising beam splitter | D |
| conditional shift of size `z` | one round trip through a stepper with delay difference `z` units | D |
| on-site rotations of the transverse axes (`rot(a_s, z_s kh_{a_s})`) | the coin (waveplate or EOM) after each round trip, set by the transverse momentum of the pattern; the line reduction at fixed `(k_b, k_c)` | D; coin-angle accuracy is A |
| one beat (15 sub-steps) | 5 round trips (shift sizes in the order `1, 1, 2, 1, 1`) with the 10 coins between them | D |
| the slab `[x0, x1)` (S2: hop 2 inside) | the block of time slots routed through steppers of doubled delay difference (2 and 4 units) | D; the EOM switching cleanly inside the gap between slots is A |
| `slab_perm`'s wall rule (clashing state moved to the other sector's hole) | a polarisation-selective reroute of one component at one slot per wall per sub-step (not a flip of the slot) | unbuilt; A; realisation owed |
| `m = −1` region (amendment 1) | on the block: the inverse coins in reverse order, the H/V delays swapped, and the component-selective mirror at the walls | unbuilt; A; realisation owed |
| time wall | the drive (N family) as a fractional extra delay `(1 + eps)` on the axis hop | A |
| weight | detected pulse energy per time slot, normalised by the round-trip loss | A: loss is the same for H and V and for both steppers |

*Reads.*
- **Front inside against front outside** (P15, line S-FRONT). Launch a single slot and record the hard front per round trip inside and outside the block: `2N` against `N`. The first frames, `N = 3, 6, 9, ...`, need 5 round trips per beat. 21 beats would need 105 round trips, just beyond the 100 steps the 2010 paper estimates for an optimised loop.
- **The wall's reflection** (P19, line WR). Prepare a packet across many slots with the pattern's coin, send it at the block's edge, and read the weight returned outside.
- **The echo** (amendment 1's E2 and PE1). Run `n` beats forward, then `n` ticks with the block reversed, and read the return fidelity on the start slot against the start's distance from the block's edge.

**Not claimed:** any statement about vacuum, or about light in free space. The fibre loop implements the walk's rule; its light is the carrier of the walk, not a test of the walk as physics of light.

## 8. Bench target 5: the long-wave bench, the switched line and the resonant train

**(a) One curve, many benches.**
- The stake's ramp curve `rho(x) = R(tau)/R(0)` depends on the rise time only through `x = tau/T`. P10 (the collapse) stakes that.
- If P10 holds, a switch a million times slower acting on a wave a million times longer gives the same `rho`, and the same `R` at the same strength.
- The femtosecond film (section 2, `x` from `0.47` to `0.54` on the ERF curve) is then one point on a curve that a microwave or radio bench can trace with ordinary switches, by sweeping `tau/T` from `0.2` to `2.5`.
- P10 is staked at the ladder strengths `0.0125` to `0.05`. At the bench strengths the collapse is a read, not a stake.

*Credit:* a long-wave bench exists. Moussa, H., Xu, G., Yin, S., Galiffi, E., Ra'di, Y., Alù, A., "Observation of temporal reflection and broadband frequency translation at photonic time interfaces", *Nature Physics* **19**, 863–868 (2023), DOI 10.1038/s41567-023-01975-y. The citation was checked on Crossref; the arXiv abstract (2208.07236) was read, the full text was not. They switch the effective capacitance of a transmission-line metamaterial "homogeneously and abruptly ... via a synchronized array of switches". They observe time reflection, and they combine two time interfaces into a temporal Fabry-Perot cavity. That pair is this section's `N = 2`.

**(b) The resonant train.**

*Definition.* A train of `N` sudden time boundaries alternates: on (strength `0 -> eps`), off (`eps -> 0`), on, and so on. Consecutive boundaries are `Delta` beats apart. The read is `R_N`, the weight in `u_-` of the band in force after boundary `N` (strength `eps` for odd `N`, `0` for even). It is read at the bench strengths `±0.1, ±0.2, ±0.4, ±0.6`, on the continuum-regime patterns, at `N = 1, 2, 4, 8`.

*The three spacings.* All are rounded to whole beats, and the actual `Delta` is printed.
- **Resonant, `Delta = T/4`.** Boundaries of the same kind are `T/2` apart, so the drive has period `T/2`: the gap frequency `Omega = 2 omega`, which is already in the dictionary. Read and printed.
- **Off-resonant, `Delta = T/6`.** Same-kind boundaries are `T/3` apart. Read and printed.
- **Tuned, `Delta = T_bar/4`, the decisive spacing for line TRAIN.** Here `T_bar = 2 pi/omega_bar`, with `omega_bar` the mean of `omega(k; 0)` and `omega(k; eps)`. The on-intervals run at `omega (1 + f)`, `f ≈ eps v_a^2`. That shifts the phase by about `pi f` per pair, against a coupling of about `Delta theta`, so the untuned `T/4` train flops only where `v_a^2 ≲ 0.3`. A bench would tune to resonance.

The continuum periods are `T = 104.72` and `52.36` beats. Rounded, `T/4` is 26 and 13 beats, and `T/6` is 17 and 9.

*Why `T/4` and not `T/2` (ideal spacing).* At first order the reflected amplitude after `N` boundaries is `R_1^{1/2}` times `|sum_j s_j e^{i Omega t_j}|`, where `s_j = ±1` is on or off. With `Omega = 4 pi/T`:
- `Delta = T/4` gives each term the same phase, so the sum is `N` and `R_N/R_1 = N^2`: `1, 4, 16, 64`.
- `Delta = T/6` turns the phasor by `-pi/3` per boundary, so `|sum| = 2 |sin(N pi/6)|` and `R_N/R_1 = 1, 3, 3, 3`.
- Alternating boundaries at `Delta = T/2` cancel in pairs: `R_N/R_1 = 1, 0, 0, 0`.

These are ideal values only. The rounded spacing moves them, so the instrument prints the phasor anchor at the rounded `Delta`. At `T = 52.36`, `Delta = 9`, the anchor is `1, 3.1, 3.9, 2.2`, not `1, 3, 3, 3`. At `T = 104.72`, `Delta = 26`, the phase error is `0.03` rad per boundary, about `1.9` rad over 64 boundaries (review).

"Spaced by half a period" is right for boundaries of the same kind.

**T-TRAIN (two bounds, proved).**
- (i) *The walk.* At fixed `k` the train is a product of unitaries on the two bands, so `0 <= R_N <= 1`, and nothing forbids `R_N > 1/2`. A resonant train rotates the state from `u_+` toward `u_-` and back, like Rabi flopping.
- (ii) *The textbook (A13).* A sudden step of ratio `rho_n` maps `(d_+, d_-)` by `d_+ + d_- -> d_+ + d_-` and `d_+ − d_- -> rho_n (d_+ − d_-)`. Since `|d_+|^2 − |d_-|^2 = Re[(d_+ + d_-) conj(d_+ − d_-)]`, that quantity is multiplied by `rho_n > 0`, and free evolution keeps both moduli. A start in `d_+` alone therefore keeps `|d_-| < |d_+|`, and `R_text,N < 1/2` for every `N` and every spacing. The same holds for ramps, which are products of steps. The invariant is the conserved number of forward-minus-backward photons (`|d|^2/n` per wave). The resonant textbook train grows both waves while its fraction stays below one half: the momentum-gap amplification of a medium modulated in time.

"Differ in kind" means SU(2) against SU(1,1). The walk conserves `|c_+|^2 + |c_-|^2`; the textbook conserves `|d_+|^2 − |d_-|^2` (per `n`). The two agree at first order (`N^2 R_1`) and part at order one. What a bench measures is reflected power over incident power (the film's `1e-7` is that ratio). In the textbook that grows like `sinh^2`; in the walk the band weight is bounded like `sin^2`.

*Prior art, credited:* momentum gaps and their exponential amplification in photonic time crystals. Galiffi, E., Tirole, R., Yin, S., Li, H., Vezzoli, S., Huidobro, P. A., Silveirinha, M. G., Sapienza, R., Alù, A., Pendry, J. B., "Photonics of time-varying media", *Advanced Photonics* **4**, 014002 (2022), DOI 10.1117/1.AP.4.1.014002 (checked on Crossref; not read here).

So the walk and the textbook differ here in kind, not in degree:
- the textbook amplifies and stays below one half;
- the walk keeps its norm and may pass one half.

This is a statement between two models. T-TRAIN (ii) is proved for a lossless, nondispersive Maxwell medium, which is exactly the physics of the switched line of (d) (charge and flux continuous at the switch) and of the textbook film. No such bench can show a reflected fraction above one half: its own physics fixes that outcome. The dictionary's "reflected fraction ↔ power fraction" row is the assumption under test.

**Computed, recorded whatever the lines say (Part B style).** The instrument prints all of the following, all before any BENCH, BENCH-POS or TRAIN read:
- `R_N` (walk, exact product of beats) for every pattern, axis, strength, spacing and `N`;
- `R_text,N` under M1 and M2;
- the first-order anchor `R_1 |sum|^2` at the rounded `Delta` (and the ideal `N^2` or `1, 3, 3, 3` beside it);
- the first `N <= 64` at which the walk's `R_N > 1/2`, at each point (or "none").

**Gate G-TRAIN** (any red: B0).
- (a) With the first boundary at `t = 0` and no free evolution before it, `N = 1` equals the stake's sudden `R(0)` bit for bit.
- (b) At `eps = 0.0125`, the walk's amplitude into `u_-` (complex, as G-RAMP1 compares) equals the first-order phasor amplitude `R_1^{1/2} sum_j s_j e^{i Phi_j}` within the amplitude residual `1.3 M2 N^2 eps^2/2`. `Phi_j` is the accumulated gap phase at the staked whole-beat `t_j`, with the walk's own `omega` in each interval. This is G-RAMP1's bound with `sum |Delta s| = N`.
- (c) For `N <= 8`, the textbook invariant `|d_+|^2 − |d_-|^2` equals the product of the step factors of T-TRAIN (ii) to `1e-12` relative to `|d_+|^2 + |d_-|^2`, and `R_text,N < 1/2`. Beyond `N = 8` the amplification (about `1e19` by `N = 64` at the tuned `−0.6` point) rounds `R_text` to `1/2`, so the gate is not read there.
- (d) The walk's norm is 1 to the rounding bar.
- Fails on zero reads.

**Plants.**
- **70:** alternating boundaries placed at `T/2` where `T/4` is staked. G-TRAIN (b) convicts it: the resonant sum is about `0`, not `N`.
- **71:** the textbook fraction taken as `|d_-|^2/|d_+|^2`. G-TRAIN (c) convicts it wherever the true fraction is above `1/3`. The named conviction point is the tuned spacing at `|eps| >= 0.4`, M1, `N = 8`. At the `T/4` spacing it is convicted only at `−0.6`, and only just (`0.514`), because there the textbook is detuned by its own colour (review).

**Line TRAIN** (exactly one fires; read at the tuned spacing, `N <= 64`, the bench strengths). The `T/4` and `T/6` trains are read and printed, not branched.
- **TRAIN-ABOVE-HALF:** at some point the walk's `R_N > 1/2`, which T-TRAIN (ii) forbids the textbook. Then the dictionary's "reflected fraction ↔ power fraction" row fails for trains at these points. A lossless nondispersive bench reads the textbook's side (T-TRAIN (ii)). The only bench that reads the walk's side is a platform that implements the walk (section 7).
- **TRAIN-BELOW-HALF:** every walk `R_N <= 1/2`. There the two models differ only in degree, and the table is the comparison.

**PB2 (blind; the tuned train flops).** At the tuned spacing, at `|eps| >= 0.2`, at every continuum point with `v_a^2 > 0`, the walk's `R_N > 1/2` at some `N <= 64`.

Arithmetic: a tuned SU(2) drive flops with amplitude `sin(N Delta theta/2)`, `Delta theta = |eps| v_a sqrt(1 − v_a^2)` (A11's angle at first order). So `R_N > 1/2` from `N_half ≈ pi/(2 Delta theta)`. Over `v_a^2` in `{0.04, 0.09, 0.23, 0.36, 0.41, 0.64, 0.87}`, `N_half` is:
- `16.0` to `40.1` at `|eps| = 0.2` (the largest at `v_a^2 = 0.04`);
- `8.0` to `20.0` at `0.4`;
- `5.3` to `13.4` at `0.6`.

At `|eps| = 0.1`, `N_half` runs from `31.9` to `80.2`; it is printed and not staked. The hardest staked point has a margin of `64/40.1 = 1.6`. This is a bet: A11's second-order factor `(1 − 2 v_a^2 eps)` and the tuned train's residual detuning can each lower the coupling. Points with `v_a = 0` are printed and not staked. PB2 fails if any staked point stays at or below `1/2` through `N = 64`.

**(c) The slab switched on and off at `2 omega`.** The bulk only: a pattern deep inside the slab, beyond E1b's margin, with the region toggled on and off by the train of (b).
The toggles have no strength axis. Their grid is spacing × `N` × pattern.
- **TS1 (proved).** For the two-tick slab S2T the bulk tick is `W^2` when on (E1b) and `W` when off. `W` and `W^2` have the same eigenvectors, so a switch changes no band weight: `R_N = 0` for every train, to rounding. This holds for the continuum patterns, where `2 omega < pi`. Bands are labelled by eigenvector, not by sorted quasi-energy, because at `omega = 2 pi/3` the square folds the labels. A region that runs extra ticks does not time-reflect in its bulk; it only shifts the phase.
  - Gate `G-TRAIN-S2T`: `R_N <= 1e-13` over the toggle grid.
  - Plant **72**: the toggled region's on-tick built as the driven beat `W(eps_sw)` once, in place of `W` twice, with `eps_sw = 0.1` for the plant only. Convicted by `G-TRAIN-S2T`: `R_1` is then the sudden `R(0)`, above `1e-13` on every pair with `0 < v_a^2 < 1`. Amendment 1's plant 56 (the tick order near a wall) is not re-counted here.
- **The doubled-hop slab S2** (`slab_perm`, bench target 4). The bulk beat is the walk with its axis shift doubled, which is a different eigenbasis. A switch reflects with `R_1 = |<u_-^{S2}(k) | u_+(k)>|^2`. Switching S2's bulk is the integer drive `lambda = 1` (the stake's `D_2`), with no small-strength member. First-order addition fails there, and `T/4` is far off resonance: at long wave `omega_on/omega_off = sqrt(1 + 3 v_a^2)`, up to 2. So:
  - only G-TRAIN (a) and (d) are read on S2;
  - the spacing is tuned from `omega_on` and `omega_off`;
  - `R_N` is printed at `N = 1, 2, 4, 8`, with no first-order claim;
  - the walls are not read here.

On a quantum-walk platform the doubled hop can be switched in time. So the S2 train, and the S2T null beside it, are what such a bench would read.

**(d) The tabletop for target 5: a switched transmission line.** This is prose only; no bars are set. *Reads target 2 (reflection against ramp, the colour) and this section's train.* The static lattice of section 7 can run this section's time wall and train only through the drive realisation of its "time wall" row (A), with no switch in time.

*The build.*
- A microwave coax or microstrip line, loaded along a section with fast switches (switched capacitors, as in Moussa et al.) or with varactors.
- A signal generator gives a probe tone or burst at frequency `f`, so `T = 1/f`.
- A pulse generator drives the switches. It sets the rise time and the edge train.
- A directional coupler at the input port separates the reflected wave.
- A fast oscilloscope records the waveforms, and its spectrum is read for the frequency.

*The mapping* (D or A as in the dictionary):

| walk | switched line | status |
|---|---|---|
| period `T` | `1/f` of the probe | D |
| ramp `tau/T` | the switch's measured rise time over `T`. The shape is measured on the oscilloscope, so the LIN, SIN2, EXP and ERF fits can be made against the shape the line actually sees. | D for the ratio; A that the line's capacitance follows the drive edge with no lag |
| strength `eps` | fractional change of phase speed `v = 1/sqrt(LC)`: a capacitance switch `C -> C'` gives `eps = sqrt(C/C') − 1` | A, as for the film: the switch changes the impedance with the speed, as the nonmagnetic textbook does |
| reflected fraction | reflected power at the coupler over incident power, with the probe burst wholly inside the switched section at the switch | A: power fraction maps to band weight. The line's loss and the burst's overlap with the section enter as they do for the film's `1e-7`. |
| frequency shift | centre frequency of the reflected burst against `f` | D: `k` is fixed by the line section, so `f'/f = 1 + eps` for the textbook |
| a train of `N` boundaries | `N` alternating edges from the pulse generator | D |
| helicity | no counterpart on a single-mode line | not read |

*Reads.*
- **Reflection against rise time over period.** P10's collapse, and P14 and PB1's depth and position of the first minimum: sweep the edge's rise time at fixed `f`, then sweep `f` at a fixed edge. At `f = 100 MHz` (`T = 10 ns`), the stake's reachable `x` from `0.2` to `2.5` is a rise time of 2 to 25 ns, which ordinary pulse generators and switches reach (arithmetic here).
- **The frequency shift** (read SHIFT): blue for a capacitance that falls, red for one that rises.
- **Reflection after `N` boundaries**, read against the walk's `R_N` and the textbook's `R_text,N` of (b). The trains are: same-kind edges spaced `T/2` (alternation every `T/4`, resonant) against same-kind edges spaced `T/3` (alternation every `T/6`), at `N = 1, 2, 4, 8`. The line reads the textbook's growth. It tests the line's loss and dispersion against T-TRAIN (ii), not the walk.

**Not claimed:** any statement about vacuum. The line is a medium, and its switch is a change of that medium.

**No bars against any bench.** No bench has read a train. Every number in this section is the walk's or the textbook's, printed as the prediction a bench would test.

## 9. Added to cost, in tasks

- The strengths `+0.4`, `+0.6` in the existing bench loop (mode level).
- `band_shift(k, a, eps)` and its phase-rate check (`G-SHIFT`).
- The print of `f_walk`, `f_text` and `eps v_a^2` before the BENCH reads.
- Line BENCH-POS and PB1 in the branch printer.
- The paper's figures (section 2 table, section 5 table, section 4 range) as a fixed record in the results header.
- G-SHIFT (d) on the textbook solver's phase rate; plant 28 moved to it; plant 75.
- The train runner: `time_train(k, a, eps, Delta, N)` on the walk and on the textbook (M1, M2), at the three spacings with the rounded-`Delta` phasor anchors; the first-`N` read to 64; PB2's `N_half` list; the S2T and S2 bulk toggles (S2 at its tuned spacing); gates `G-TRAIN`, `G-TRAIN-S2T`; plants 70 to 72; line TRAIN.
- Read W0: the on-site flip defect at S2's origin sites, before each line-axis shift, with a switch `w`; its wall runs at the P19 points; the dense build for G-W0 (b); gate G-W0; plants 73, 74.
- Reviewer: one round on this draft before it is committed alone.

## 10. Not decided from the code, and assumed

1. `omega(k; eps)` at full strength is available from the band function the exact-chirp M2 uses. If it is only available per beat inside `ramp_curve`, `band_shift` is new code.
2. The ERF reading of the film's step (section 2) and the FWHM-to-rise conversion (section 5) are inferences from the paper's statement that the index follows the two-photon absorption of the pump instantly. The paper gives no shape. S1 (unread) may.
3. The filter-edge range `+0.14` to `+0.33` takes the reflected spectrum as lying inside 3.0 to 3.5 um ("almost entirely", p.12). It is arithmetic on the filter, not a measured shift.
4. Fig 3a and Fig 4 values are digitised to about 1 % of full scale. Fig 4 has no error bars; "at noise" means within the scatter of the off-modulator points of Fig 3c.
5. The sign of P14's calibration is recorded: `drift2_prefreeze/REVIEW_V1.md`, lines 126 and 142 (positive strength; section 3).
6. The S2 bulk beat is taken as `W` with the axis shift doubled and the rotations unchanged (the stake's S2 definition). Its eigenbasis is computed, not assumed.
7. T-TRAIN (ii) assumes A13's sudden step is the map stated in section 8 (`D`, `B` continuous). The gate checks the invariant numerically.
8. The train's boundaries are sudden (`tau = 0`) at whole beats. Ramped boundaries are not staked here.
9. The platform realisation of `slab_perm`'s wall rule, and of amendment 1's component-selective mirror, is owed on both walk platforms (section 7).

## 11. Disclosure: the points the review touched

The review ran small scripts of its own (`open2/drift_a2_review/`: `train.py`, `train2.py`, `text.py`, `text2.py`, `wall.py`). Each is a 2 x 2 calculation, a textbook-step calculation or a site-map check. Nothing was run on this instrument or in a repository.
- **Touched:** `train2.py` ran a long-wave Weyl surrogate (`U = exp(−i 3 k . sigma)`, drive `k_a -> (1 + eps) k_a`) at the staked `kappa` and directions. It is not the walk and not the instrument. The review quotes no per-point numbers from it, and none is used here.
- **Quoted from the review and used here as anchors:**
  - plant 28's sudden values `0.0588235` and `0.0270270` (`text.py`);
  - the `T/6` anchor `1, 3.1, 3.9, 2.2` at the rounded spacing;
  - the `0.03` rad per boundary phase error;
  - plant 71's `0.514` at `T/4`, `−0.6`;
  - the `wall.py` verdict that no edge flip combined with the doubled displacer is a bijection.
