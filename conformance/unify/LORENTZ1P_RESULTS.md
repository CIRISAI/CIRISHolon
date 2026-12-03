# LORENTZ-1P results: outcome Z1, no reading

Run 2026-12-02 against `LORENTZ1P_STAKE.md` (frozen at `87d7cb94`). Records: `lorentz1p_runs/`.
Instrument: `engine/crates/holon-unify/examples/lorentz1p.rs`.

## Outcome

**Z1.** Two gates fail, so no value below is graded.

- **PG4.** The four-term and three-term intercepts differ by `1.499e-3` on axis 0 and `1.487e-3` on axis 1
  (tolerance `3e-6`; `1.228e-3` and `1.216e-3` at `1e-5`), against a bar of `1e-3`. Axis 2 passes (`5.0e-5`).
- **PG5.** One piece, `B_0` at `mu = 0.025` and tolerance `3e-6`, capped `2,443,579` boxes against a bar of
  `48`. Its value agrees with the `1e-5` value to `5.2e-10`. Every other piece capped `32` or fewer.

## Gates and plants

| gate | value | bar | |
|---|---|---|---|
| PG1 one image against LORENTZ1's sixteen stored pieces | `5.0e-14` | `1e-7` | pass |
| PG2 period of the image mean | `1.3e-14` | `1e-12` | pass |
| PG2 one image is not periodic, axes 0, 1, 2 | `0.199, 0.179, 3e-16` | `> 1e-3` on 0 and 1 | pass |
| PG3 shell ratio | `0.0038624 / 0.0267406 = 0.144` | `0.19` | pass |
| PG4 fit agreement, axes 0, 1, 2 | `1.499e-3, 1.487e-3, 5.0e-5` | `1e-3` | **fail** |
| PG5 capped boxes | `2,443,579` on one piece | `48` | **fail** |
| PG6 direct period integral against the image form | `6.4e-8` | `1e-3` | pass |
| PG7 gauge identity on every image | `1.2e-15` (wrong variant `5.4e-3`) | | pass |
| PP1 seven images | `2.8e-2` | convicted | |
| PP2 contact dropped from the images | `0.128` | convicted | |
| PP3 shifts of `pi` | `0.37` | convicted | |

## The pieces (tolerance `3e-6`)

| mu | A | B_0 | B_1 | B_2 |
|---|---|---|---|---|
| 0.2 | 0.1475186614 | 0.0713523182 | 0.0562030988 | 0.0499291147 |
| 0.1 | 0.1495709715 | 0.0735399658 | 0.0578603138 | 0.0467863228 |
| 0.05 | 0.1525998326 | 0.0786792985 | 0.0627731021 | 0.0470214996 |
| 0.025 | 0.1562336369 | 0.0855141933 | 0.0695048390 | 0.0491981831 |

## Reported, not graded

Intercepts of `delta_f,j = A - B_j` at tolerance `3e-6`:

| axis | four-term | three-term | difference |
|---|---|---|---|
| 0 | 0.0617274 | 0.0632266 | 1.499e-3 |
| 1 | 0.0778320 | 0.0793189 | 1.487e-3 |
| 2 | 0.1085627 | 0.1086131 | 5.0e-5 |
| mean | 0.0827074 | 0.0837195 | |

On axes 0 and 1 `delta_f,j` rises and then falls across the four regulators
(`0.0762, 0.0760, 0.0739, 0.0707` on axis 0 from `mu = 0.2` to `0.025`). Four points do not fix an intercept
of a curve that turns inside them. On axis 2 the curve is monotonic and the two fits agree.

## Finding: one stored piece of LORENTZ1 is not converged

`A` at `mu = 0.025` moves by `2.03e-4` between tolerance `1e-5` and `3e-6`, and not again at `1e-6`:

| form | `1e-5` | `3e-6` | `1e-6` |
|---|---|---|---|
| eight images | 0.15643694431 | 0.15623363692 | 0.15623363701 |
| one image (LORENTZ1's own integrand) | 0.17866484703 (stored) | 0.17846153937 | 0.17846153954 |

The offset is the same in both forms, so it is one feature the integration misses at `1e-5`, not the zone.
The other fifteen eight-image pieces agree between `1e-5` and `3e-6` to `5.2e-10` or better.

LORENTZ1's banked `D_1 = 0.0775832` uses the stored `1e-5` piece on every axis. Refit with the
`3e-6` value of that one piece and the stored fifteen (not a staked run):

| axis | banked four-term | refit four-term | refit three-term | difference |
|---|---|---|---|---|
| 0 | 0.0708418 | 0.0697575 | 0.0698151 | 5.8e-5 |
| 1 | 0.0896293 | 0.0885450 | 0.0885900 | 4.5e-5 |
| 2 | 0.0722783 | 0.0711940 | 0.0712759 | 8.2e-5 |
| mean | 0.0775832 | 0.0764988 | 0.0765603 | |

The centred-cut figure moves by `-1.08e-3` (`1.4 %`), and its two fits then agree four times better than
before. LORENTZ1's `B` pieces at `mu = 0.025` have not been rerun at a tighter tolerance.

## What this leaves

- On either cut the one-loop electron on the single frame is slower than light by `0.076` to `0.084`. The
  periodic zone does not remove the slowing. That statement is a report, not a graded reading.
- The split between axes changes with the cut: on the centred cut axis 1 is slowest, on the periodic zone
  the whole-cell axis 2 is.
- Owed, to be staked before it is run: the periodic-zone frame with every piece at three tolerances and
  regulators below `0.025`, so that the fit on axes 0 and 1 is fixed past the turn; LORENTZ1's sixteen
  pieces at the same three tolerances; then the dependents listed in the stake.
