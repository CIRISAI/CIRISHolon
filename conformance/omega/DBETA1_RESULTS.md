# DBETA-1 results: the double-beta mass is at most 5.9 meV

Stake `DBETA1_STAKE.md`. Run `DBETA1_RUN.txt`
(`cargo run --release -p holon-unify --example dbeta1`). Campaign 97. Branch **B2**: all hold, and
the floor reaches zero. The stake's header records that its reviewer ran the instrument once at the
staked inputs before the freeze.

| | staked | measured |
|---|---|---|
| C1 | the earlier hand band on NuFIT 6.0, `0.065` to `5.32` meV | `0.0650` to `5.3200` |
| D1 | closed form against a scan of both phases | agree; `0.0045` meV at a closed triangle |
| D2 | sums at the three lightest masses, `60.6`, `61.36`, `62.1` meV | `60.600`, `61.366`, `62.124` |
| D3 | the top between `4` and `6` meV at every input | `4.799` to `5.868` |
| D4 | the floor at the join between `0.060` and `0.070` meV | `0.0651` |
| D5 | the top below `8.5` and above `4.7` meV | `5.868` and `4.799` |
| P1 | inverted ordering leaves the window | `18.47` to `49.31` meV; convicted |
| P2 | phases fixed: no width | `0.0000`; convicted |

## What it shows

With the frame's lightest neutrino, `1.63` to `2.81` meV, normal ordering and NuFIT 6.1 with the
Super-Kamiokande atmospheric data, the effective Majorana mass of neutrinoless double-beta decay is
at most `5.87` meV. At the join's best fit the band is `0.0651` to `5.3478` meV. Over the range of
the lightest mass and the 1 sigma box of the mixing data the floor is zero (at central inputs from
a lightest mass of `2.35` meV), so the statement is a ceiling.

The ceiling is mostly the oscillation data's: `3.75` meV with a massless lightest neutrino. The
join's lightest mass adds about `1.6` meV. The newer data move the sum at the join by `+0.0063` meV,
to `61.366`.

## What ends it

A decay whose half-life implies a mass above `5.87` meV at every matrix element in the quoted range,
or an inverted ordering. A null result at any reach ends nothing. The ceiling is below
LEGEND-1000's `9` meV discovery edge and above nEXO's `4.7` meV and the larger CUPID's `4.4` meV
at their most favourable matrix elements, a statement about stated reaches.

It is derived from the neutrino prediction (number 3 in `PREDICTIONS.md`; the stake calls it
prediction 1, its number on the frame page) and is not independent of it.
