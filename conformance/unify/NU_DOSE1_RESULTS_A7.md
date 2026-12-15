# NU-DOSE-1 results under amendment 7, and the derivation: does a share set the read's strength?

Amendment `NU_DOSE1_AMEND7.md` (alone dd76e32e; frozen 5397596f after one review, `nu_dose1_amend7_review.txt`); host stage
`amend7` and driver `run7.sh` (470d49e2); logs `nu_dose1_run/logs_a7/`. Derivation: `lean/CIRISHolon/NuShareStrength.lean`
(7 theorems, zero errors, no `sorry`; two plants refused: `share_of_weight` with `2 s`, `share_of_angle` with `s`).

## The read: ALL-WITH (the forecast)

Seven gates green, each plant convicted; the replay equal (`-8.442279e-11`, `+1.770637e-11`); no point refused.

| point | `lambda` | `h` | `Delta_3` | bar `2 z_G` | class | `Delta_1` |
|---|---|---|---|---|---|---|
| S1, light's `3/16` | `0.1875` | `0.0984401` | `-3.119764e-6` | `9.39e-14` | WITH | `+7.523806e-4` |
| S2, the family's `1/3` | `0.3333333` | `0.1823216` | `-5.579014e-6` | `9.64e-14` | WITH | `+4.879304e-4` |
| S3, a force's `1/2` | `0.5` | `0.2876821` | `-3.447455e-6` | `9.66e-14` | WITH | `+2.538968e-4` |

At all three the walk takes more from the third orbit's member moving with the read: the rule's assignment
(`12 + 6 sqrt 3`, gap ratio `33.361`). The largest take difference read anywhere on NU-DOSE-1 is at S2, `|Delta_3| =
5.58e-6`, above every rung and octave point of amendment 5 (`4.63e-6` at `lambda = 0.442`). C1 holds at each.

## The derivation

1. **The map from a share to `lambda`.** The read is a turn `theta` on a fresh bath bit; `lambda = 1 - cos 2 theta =
   2 sin^2 theta`, twice the marked Kraus weight (`strength_is_twice_marked`); the whole bit is `lambda = 1`, marked weight
   `1/2` (`whole_bit`). If a share `s` is a share of the marked weight (the read's rate per read: `ThirdShare`'s "a rate is
   a squared coupling"), then `lambda = s` (`share_of_weight`). If it is a share of the turn, `lambda = 1 - cos (s pi / 2)`
   (`share_of_angle`). The two agree at `0` and `1` and differ inside (`maps_differ`: `1/2` against `1 - sqrt 2 / 2` at
   `s = 1/2`). **The record's read does not fix the map by itself**; the weight map is the one `ThirdShare` supports.
2. **Which act.** The moving read of NU-DOSE-1's reading is not the charge read (a whole bit): it is the act that couples
   the pattern to the heavy state, its dose setting that coupling (`TABLE_ROWS1_NOTE.md`, section 2; the row: the
   charge-free word's Dirac coupling is the top's). **No theorem on the record gives that act's share for the third
   orbit's pattern.**
3. **The read cannot choose.** `3/16`, `1/3`, `1/2` all lie inside the window (`shares_in_window`) and all read WITH.

**The answer.** No theorem on the record ties the read's strength on the third orbit's pattern to a share. The one
statement that would: *the moving read's strength on a pattern is the share of the heavy-state coupling that pattern
holds, as a share of the read's marked weight* (`lambda = s`), with that share named; the family's `1/3`
(`ThirdShare.copy_holds_third`, one copy's take of one read) is the record's nearest candidate, and at it the walk takes
the member with the read at its largest margin.

## Proposed owed clause (row "neutrino mass values"; for the research lead)

> owed: the strength of the read the third orbit sees: the walk takes the third pattern with the read for `lambda` from
> `0.0057` to `0.6242` (NU-DOSE-1, amendments 4, 5) and at each of the record's shares `3/16`, `1/3`, `1/2` (amendment 7),
> against it at `0.946` and `1`; owed is the statement that the moving read's strength on a pattern is its share of the
> heavy-state coupling, and that share (campaign 118)
