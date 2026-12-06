# NU-GAPS-1 stake (draft, not frozen): the three neutrino masses from the speeds of the returning patterns

The second of the two open questions (`STEELMAN.md`, "The tower"). Written 2026-12-06. Not yet
reviewed. To be committed alone, after one adversarial review, before any instrument.

## What was already seen, in order (this is why the stake is weak today, and how it becomes strong)

The rule below was found AFTER looking at the measured mass gaps. Nothing here earns anything
from the gaps already measured. The record of the order, with times, is kept by the research
lead. In order:

1. With the frame's lightest mass `m1 = 2.2404` meV (`FRAME_JOIN1_STAKE.md`, R2: from the measured
   horizon through the dark-energy scale; no neutrino gap enters it) and the measured smaller gap
   `7.537e-5 eV^2`, the second mass is `8.966` meV: `4.002 +- 0.047` times the lightest.
2. With the measured larger gap `2.511e-3 eV^2`, the third is `50.16` meV. The square roots of the
   three masses stand as `1 : 2.0005 : 4.7317 +- 0.012`.
3. `3 + 3^(1/2) = 4.73205` was found by scanning 468 small forms `a + b c^(1/2)`; it was the only
   one inside one standard error, where about 0.3 were expected by chance.
4. Only then was a rule looked for in the record. The one found is below.

## The rule

Paper 2 of the tower proves that, on lattices whose size is a power of two, the patterns that
return move in exactly three ways: the long returns (8, 16, 32 frames) at speed 1 along an axis;
the patterns at rest (4 frames) at speed 0; the returns of 3 and 6 frames with component
`3^(-1/2)` along each axis they move on.

Let a read move at the speed of light along a line, and let `g = 1 - v` be the rate at which it
gains on a pattern whose speed along that line is `v`. For the three kinds:

| pattern | `v` along the read | `g` | `1/g` |
|---|---|---|---|
| light speed, against the read | `-1` | `2` | `1/2` |
| at rest | `0` | `1` | `1` |
| returns of 3 or 6, with the read | `3^(-1/2)` | `1 - 3^(-1/2)` | `(3 + 3^(1/2))/2` |

**Rule:** a neutral state's mass goes as `1/g^2`. So the masses stand as
`1 : 4 : (3 + 3^(1/2))^2 = 1 : 4 : 12 + 6 * 3^(1/2)`.

## What the rule predicts, with no input but its own ratios

- **R1 (no mass input).** The ratio of the larger gap to the smaller:
  `((12 + 6 * 3^(1/2))^2 - 1) / 15 = 33.3610`. Today's measurement: `33.32 +- 0.90` (NuFIT 6.1).
- **R2 (with the frame's `m1`).** Smaller gap `15 m1^2 = 7.5291e-5 eV^2`; larger gap
  `500.415 m1^2 = 2.5118e-3 eV^2`; normal ordering; sum `61.370` meV.
- **R3 (the open point, stated as a prediction).** The rule as written also assigns a mass to a
  3-or-6 pattern moving AGAINST the read: `g = 1 + 3^(-1/2)`, so its mass is
  `4 / (1 + 3^(-1/2))^2 = 1.6077` times the lightest, `3.602` meV with the frame's `m1`. Either a
  fourth light neutral state exists there, or a selection rule is missing that removes it. This
  stake does not choose, and records the point as the rule's first owed question.
- The pattern moving WITH the read at light speed has `g = 0`: it is never gained on, and the rule
  assigns it no mass. The record already says light is the path that is not read.

## The test that can fail, written before it is read

The rule earns standing only from a measurement made after this stake is frozen.

- **Read:** the first published global fit or experiment result, after the freeze date, that
  states the ratio of the two gaps (or both gaps) with a combined relative uncertainty smaller than
  today's 2.7 %.
- **Bar (derived):** the prediction `33.361` is taken as tested at `3 sigma` of that result's own
  stated uncertainty on the ratio, combining the two gaps' uncertainties in quadrature if only the
  gaps are given and no correlation is stated.
- **Branches, one fires:**
  - **H (hit):** `|33.361 - measured| <= 3 sigma`.
  - **K (killed):** `|33.361 - measured| > 3 sigma`. The rule is dead and goes to the record.
  - **N (not read):** no such result exists yet.
- **R2 is tested the same way**, each gap separately, with the frame's `m1` band `1.63` to `2.81` meV
  carried into the bar, and only after R1 is read.

## What it does not claim

That the rule is derived from the walk. It names three speeds the walk does fix, and a form
(`1/g^2`) that is chosen, not derived. That the read moves at light speed along a line, and in
which direction, is an assumption. What would derive it: the mass of a neutral state from the
one-loop self-energy of a returning pattern under a read on the walk, which is not attempted here.
