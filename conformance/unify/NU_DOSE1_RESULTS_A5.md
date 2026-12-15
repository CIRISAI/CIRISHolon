# NU-DOSE-1 results under amendment 5: the window's upper edge at `lambda = 0.6242`

Amendment `NU_DOSE1_AMEND5.md` (committed alone at 6f4a8607; review fixed and frozen at 82aaf723); host stages `time5`,
`amend5a`, `amend5b` and driver `nu_dose1_run/run5.sh` (1b9126fd, after the freeze, before any read; `HOST_SHA256`
`929c1752...`). Logs in `nu_dose1_run/logs_a5/`. One timed point first (`time5`, the record's `h`, already read: 2 s a
point). Each gate and each stage one scheduler job on the processor.

## The branch

**EDGE.** All seven gates green, each plant convicted (G-FORK, G-REPLAY, G-REF, G-CPT, G-MODE, G-ZERO, G-RANGE). The
replay gate equal: `Delta_3` at `h = 2/512` `-8.442279e-11`, at `h/2` `+1.770637e-11`. No point refused (least `F_min`
`0.566319`, at `h = 0.5`). Stage two's ladder equals stage one's byte for byte; the octave's endpoints equal the ladder's
rungs bit for bit.

**The upper edge: `h = 0.3741313`, `lambda = 0.6242268`**, by linear interpolation in `h` between `j = 4`
(`h = 0.3535534`, `lambda = 0.5956230`, `Delta_3 = -8.707329e-7`, WITH, bar `9.656e-14`) and `j = 5` (`h = 0.3855527`,
`lambda = 0.6398507`, `Delta_3 = +4.832874e-7`, AGAINST, bar `9.656e-14`), in the octave `[0.25, 0.5]` (`k* = 7`). One
change of sign in the octave; no TIE anywhere.

**The window.** The walk takes more from the third orbit's member moving with the read, the rule's assignment
(`12 + 6 sqrt 3`, gap ratio `33.361`), for `lambda` from `0.0056998` (amendment 4) to `0.6242268`; outside it, the member
against the read (`12 - 6 sqrt 3`, `0.106`). In the regime of the stake: the periodic block, 512 frames, `G` the slope of
`-ln F` over frames 64 to 512.

## The ladder and the octave

| point | `h` | `lambda` | `Delta_3` | class | `Delta_1` |
|---|---|---|---|---|---|
| rung 0 (the record's) | `3.906250e-3` | `0.0077973` | `-8.442279e-11` | WITH | `+4.186681e-5` |
| rung 1 | `7.812500e-3` | `0.0155641` | `-1.715855e-9` | WITH | `+1.269803e-4` |
| rung 2 | `1.562500e-2` | `0.0310071` | `-1.925278e-8` | WITH | `+3.122187e-4` |
| rung 3 | `3.125000e-2` | `0.0615335` | `-1.776375e-7` | WITH | `+5.817598e-4` |
| rung 4 | `6.250000e-2` | `0.1211739` | `-1.217480e-6` | WITH | `+7.804201e-4` |
| rung 5 | `0.125` | `0.2350062` | `-4.376573e-6` | WITH | `+6.735048e-4` |
| rung 6 = oct 0 | `0.25` | `0.4423984` | `-4.629697e-6` | WITH | `+3.207021e-4` |
| oct 1 | `0.2726269` | `0.4772464` | `-3.956667e-6` | WITH | `+2.786374e-4` |
| oct 2 | `0.2973018` | `0.5143604` | `-3.101722e-6` | WITH | `+2.393214e-4` |
| oct 3 | `0.3242099` | `0.5538031` | `-2.070058e-6` | WITH | `+2.031206e-4` |
| oct 4 | `0.3535534` | `0.5956230` | `-8.707329e-7` | WITH | `+1.702725e-4` |
| oct 5 | `0.3855527` | `0.6398507` | `+4.832874e-7` | AGAINST | `+1.408961e-4` |
| oct 6 | `0.4204482` | `0.6864952` | `+1.974669e-6` | AGAINST | `+1.150051e-4` |
| oct 7 | `0.4585020` | `0.7355400` | `+3.580996e-6` | AGAINST | `+9.252297e-5` |
| rung 7 = oct 8 | `0.5` | `0.7869387` | `+5.274102e-6` | AGAINST | `+7.329851e-5` |

Bars `2 z_G(h)` from `5.80e-14` to `9.66e-14`, `F_min` from `0.9425` to `0.5663`. C1 (the first orbit's member against the
read, the rule's lightest, taken more) holds at every point, `Delta_1` above its own bar by eight orders or more. The
member with the read is taken most strongly near `lambda = 0.44` (`|Delta_3| = 4.63e-6`).

## The record's derived strengths against the window

The window is `lambda` from `0.0056998` to `0.6242268`. The read's strengths derived on the record: `lambda = 1` (`h = ln 2`,
one bit written whole, `ReadWidth.one_bit_iff`; `NU_DOSE1_AMEND4.md`, line 16) and `lambda* = 0.946455` (HAND-6's
one-price strength; `conformance/unify/end_to_end_hand/hand_diff.txt`, line 2). Both lie above the upper edge. The
record's `h = 2/512` (`lambda = 0.0077973`) lies inside and is the model's setting (`NU_DOSE1_RESULTS_A4.md`, line 10).
The other strengths found in `conformance/unify`, `conformance/omega` and `lean/CIRISHolon` are ladders and illustrations
of other runs (DRIFT-2, BELL-1, ABSORB-1, `CLOSED_GROUP.md` item 18, PARTNER-READ-1's checks at `0.6`, `0.7346`, `0.8`,
`0.99`), not derivations of the read's strength. **Nothing derived lies inside the window.**

## The owed clause, proposed (row "neutrino mass values"; for the research lead)

> owed: the strength of the read the third orbit sees: the walk takes the third pattern with the read for `lambda` from
> `0.0057` to `0.6242` (NU-DOSE-1, amendments 4 and 5) and against it at the derived strengths `0.946` and `1`; the
> derivation owed is a strength inside that window (campaign 118)

## Prior art

As in `NU_DOSE1_RESULTS.md`; no further source was read for this note.
