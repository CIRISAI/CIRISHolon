# NU-DOSE-1 results under amendment 4: at the read's derived strength the walk takes more from the member against it

Amendment `NU_DOSE1_AMEND4.md` (31376045), committed alone before these reads; host stage `amend4` (67254a24), driver
`nu_dose1_run/run4.sh`; logs in `nu_dose1_run/logs_a4/`. The stake's seven gates were rerun first, in order: each green,
each plant convicted. The replay gate: `Delta_3` at `h` and `h/2` equal to the results' values (`-8.442279e-11`,
`+1.770637e-11`) to the seven figures printed there.

## The finding

**The strength the record derives.** The record's `h = 2/512` is a setting of the model (`HAND5_NOTE.md`). The record
derives the read's width: one bit written whole, `e = 0` (`ReadWidth.one_bit_iff`, holonomics ruled 2026-12-13), which on
this read is `lambda = 2 (1 - e^-h) = 1`, `h = ln 2`. In the same units the record's `h = 2/512` is `lambda = 0.0077973`, and
HAND-6's one-price strength `lambda* = 0.946455` is `h = 0.640986`.

**M3-ONE fired DOSE-AGAINST.** At `h = ln 2`: `G_with = 1.473561249e-5`, `G_against = 2.651737450e-5`,
`Delta_3 = +1.178176e-5`, against the bar `2 z_G = 9.673e-14` (`F_min = 0.565410`). At the derived strength the walk takes
more from the third orbit's member moving against the read. Under the reading fixed before the run, the third orbit then
carries the mass of the member against the read, `12 - 6 sqrt 3 = 1.608` times the lightest, gap ratio `0.106`; the rule
takes `22.392`, `33.361`. At `lambda*`: `Delta_3 = +1.028e-5`, the same side.

**C1 holds at every strength read.** `Delta_1 > 0` at all nine grid points, at `lambda*` (`+3.417e-5`) and at `ln 2`
(`+2.601e-5`): the read takes more from the first orbit's member against it, the rule's lightest, at every strength.

## The crossover

| `h` | `lambda` | `Delta_3` | `Delta_1` |
|---|---|---|---|
| `3.906250e-3` (the record's) | `0.0077973` | `-8.442279e-11` | `+4.186681e-5` |
| `3.582047e-3` | `0.0071513` | `-4.857732e-11` | `+3.605905e-5` |
| `3.284752e-3` | `0.0065587` | `-2.377619e-11` | `+3.099906e-5` |
| `3.012131e-3` | `0.0060152` | `-6.981595e-12` | `+2.660297e-5` |
| `2.762136e-3` | `0.0055166` | `+4.052087e-12` | `+2.279365e-5` |
| `2.532890e-3` | `0.0050594` | `+1.097925e-11` | `+1.950074e-5` |
| `2.322670e-3` | `0.0046399` | `+1.501369e-11` | `+1.666058e-5` |
| `2.129898e-3` | `0.0042553` | `+1.704165e-11` | `+1.421596e-5` |
| `1.953125e-3` | `0.0039024` | `+1.770637e-11` | `+1.211578e-5` |
| `0.640986` (`lambda*`) | `0.946455` | `+1.027813e-5` | `+3.417493e-5` |
| `0.693147` (`ln 2`, derived) | `1` | `+1.178176e-5` | `+2.600795e-5` |

`Delta_3` crosses zero at `h = 2.853946e-3` (`lambda = 0.0056998`), by linear interpolation; the record's strength sits at
`1.3687` times that, on the rule's side. Between the record's strength and `lambda*` the sign turns back: a second crossover
lies in `0.0039 < h < 0.64`, not located by these reads. `Delta_1` has no crossover anywhere read.

## What this gives the row

On the periodic block, the sign the rule needs (the third pattern with the read) is the walk's in a window of weak reads,
`lambda` from `0.0057` to at least `0.0078`. At the strength the record derives, and at HAND-6's one-price strength, the walk
takes more from the third pattern against the read. The first orbit's sign is the rule's at every strength. The single pass,
where the dose carries `1 / g`, is the run that reads the take at `lambda = 1` on a carrier where a pattern meets the read
once: campaign 118, `NU_PASS1` (staked next on lane R with a packet start).

## Prior art

As in `NU_DOSE1_RESULTS.md`. The width as the overlap of two records is the record's (`ReadWidth.lean`, on the dilation of
`ONE_READ1_STAKE.md`); no further source was read for this note.
