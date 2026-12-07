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
