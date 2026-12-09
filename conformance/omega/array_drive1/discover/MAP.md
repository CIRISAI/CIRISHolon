# Discovery: the chip's map, from P0's correlations

2026-12-07. A discovery read under amendment 2 (it counts as zero and decides nothing), made after P0's commit, on
P0's committed correlation matrix (`../p0/p0_correlation.json`, odd and even blocks averaged, surrogate mean
subtracted). `map.mjs`, output `map.txt`.

- **Two SMs to a pair.** SMs `2k` and `2k + 1` correlate at `1.000` (median; lowest `0.982`). Across a pair boundary,
  `2k + 1` with `2k + 2`, the median is `0.719`.
- **A period of fourteen.** Median correlation against separation in SM number: `0.72` at 2 to 8, **`0.967` at 14**,
  `0.913` at 28, `0.865` at 42, `0.867` at 56, `0.935` at 70. A pair's most correlated pairs are the ones fourteen SMs
  on: `8, 22, 36, 50, 64` at `0.98` to `0.99`; `42, 56, 70`; `10, 24, 38`; `46, 60, 74`; with a few steps of 12, 16 or
  22 where the numbering is uneven (`4, 18, 30`; `12, 34, 48, 62`; `16, 28`).
- **So the 38 pairs form a lattice of two directions:** a slot within the fourteen, and which fourteen. Pairs in the
  same slot of different fourteens share almost all their timing; pairs in the same fourteen but different slots
  share about seven tenths.
- **Three pairs stand apart** from everything: `26-27` (mean `0.42`), `54-55` (`0.58`), `68-69` (`0.34`).

This is the layout amendment 4's medium can couple along: neighbours by slot and by fourteen, not by SM number.

## Correction, the same day: what the map is a map of

Asked why three pairs stand apart, the stored series were compared directly (`pairs.mjs` and a byte comparison):

- **The two SMs of a pair are one sensor.** In 36 of 38 pairs the stored series of SM `2k` and SM `2k + 1` are
  byte-identical over all 42,000 bins. Two free-running loops cannot agree to the last bin by chance: the two SMs of a
  pair run in exact lockstep. The array has 38 independent sensors, not 76. "Correlation `1.000`" was this.
- **A sample is 12 or 13 steps of the wall timer, and nothing else.** The bin value takes a handful of discrete
  values. The share of 13-step reads is the fractional part of the loop's period in timer steps: `12.38`, `12.45`
  and `12.58` steps give `38 %`, `45 %` and `58 %` long reads, which is what three groups of SMs show.
- **So the classes are classes of loop period.** SMs whose loops have the same period beat against the timer's step in
  the same pattern and correlate; SMs with another period do not. The class of four pairs (`12, 34, 48, 62`) runs
  its cycle counter `0.55 %` slower against the wall timer than the rest (`-5,515 ppm`, the same in all eight SMs).
  The three lone pairs (`26, 54, 68`) have the bulk's period and clock (`0`, `-41`, `+10 ppm`); they stand apart
  because their beat pattern is out of step with the others'.
- **What is real and what is the read.** Real: the lockstep in pairs, and a per-SM loop period that differs by up to
  about `1.6 %` in a pattern with period fourteen. Made by the read: the high correlations themselves, which are
  the beat of each loop against a `1,024 ns` step, not shared noise. P0's commit (`ARRAY_DRIVE1_P0.md`) reports the
  clusters as printed; its sentence that the shared timing "follows the chip's own grouping" should be read with
  this correction. The same beat is most of the "common mode" seen in the looks.

For the medium this settles two things: one ossicle per pair (38), and the cycle counter, not the wall timer, as the
chip's way in.

**Numbers corrected again** (`../../ARRAY_DRIVE1_AMEND5_CORRECTION.md`): the periods are `12.067`, `12.092` and
`12.140` timer steps (long-read shares `0.067`, `0.092`, `0.140`), and the spread across the chip is `0.60 %`, not
`1.6 %`. The figures in the correction above were read off one trial's histogram of bins, not of samples.
