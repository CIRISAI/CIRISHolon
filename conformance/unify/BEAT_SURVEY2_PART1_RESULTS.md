# BEAT-SURVEY-2, Part 1: the cut (results at level 2)

Staked in `BEAT_SURVEY2_STAKE.md` (frozen, af6d6150), "Run in parts". Run outputs in
`beat_survey2/part1/`. The runs were made on the build before the evaluator was generalised;
the committed instrument (0d607710) reproduces P and d6 at level 1 digit for digit.

## The finding

The same beat, cut into more sub-steps, pays a lower price, and the three directions stay alike
in every cut.

| list | sub-steps per frame | `X_0` | `X_1` | `X_2` | `PV_0` |
|---|---|---|---|---|---|
| P | 5 | `0.0204695950` | `0.0204696000` | `0.0204695958` | `-6.1246849596` |
| d6 | 6 | `0.0186185419` | `0.0186185408` | `0.0186185414` | `-5.6655308358` |
| d7 | 7 | `0.0184027312` | `0.0184027358` | `0.0184027294` | `-5.6119989650` |
| d9 | 9 | `0.0181753168` | `0.0181752959` | `0.0181753049` | `-5.5555887622` |

The shifts of `PV` from P are `0.45915`, `0.51269` and `0.56910`. A constant plus a term in
`1/n^2` through the first two gives `0.5713` for the third, `0.4 %` from the run, and a limit near
`0.661`, which is a price near `0.0178`. That fit is a lead from three points.

## Gates

| | P | d6 | d7 | d9 | bar |
|---|---|---|---|---|---|
| G-U, `max |U_d - U_P|` over 1000 `k` | | `7e-16` | `8.95e-16` | `1.58e-15` | `1e-14` |
| G-screw | | `1e-15` | `1.58e-15` | `1.92e-15` | `1e-12` |
| G-Ward | | `1.5e-15` | `1.35e-15` | `1.80e-15` | `1e-12` |
| G-V, least difference at the 20 fixed points | | `0.103` | `0.113` | `0.115` | `> 0.05` |
| G-V at `q = 1e-6` | | `3e-14` | `3.1e-14` | `3.1e-14` | `< 1e-9` |

## Stakes

- **S1 (the gate), level 2:** met. P reproduces the banked `0.0204695950, 0.0204696000,
  0.0204695958` to all ten digits.
- **S5 (the cut):** outcome **O** for d6, d7 and d9. The readings staked for each were A
  (`0.0452506`, `0.0947229`, `0.3915568`) or the B, B', I, C class (`0.0205144`); each run reads
  near `0.0184`, with the axes alike to `1.1e-9` on d6, `6.4e-9` on d7 and `2.1e-8` on d9 (this sentence first read `5e-9` for d6 and d7; the table above is the record).

Owed with the later parts, as the stake says: level 3 for the four lists, and G-L, G-N and E1.

## Level 3 (added 2026-12-04; same build, `l3c_part1`, 60,450,624 points per cut)

| cut | sub-steps | `X_0` | `X_1` | `X_2` | axis spread | PV integral |
|---|---|---|---|---|---|---|
| P | 5 | `0.0205132497` | `0.0205132448` | `0.0205132440` | `5.7e-9` | `-6.1355135` |
| d6 | 6 | `0.0186592860` | `0.0186592852` | `0.0186592855` | `8e-10` | `-5.6756374` |
| d7 | 7 | `0.0184431305` | `0.0184431246` | `0.0184431231` | `7.4e-9` | `-5.6220200` |
| d9 | 9 | `0.0182151547` | `0.0182151523` | `0.0182151420` | `1.3e-8` | `-5.5654706` |

Both cuts rise by the same small step from level 2 (`+4.4e-5` and `+4.1e-5`), so the gap between them
holds: `0.0018511` at level 2 and `0.0018540` at level 3. S1 (axes alike) is met at level 3 for both.
d7 and d9 at level 3 rise by the same kind of step (`+4.04e-5` and `+3.98e-5`), and S1 is met for all four cuts.
The price falls with the number of sub-steps and the steps between cuts are not equal: `-0.0018540` from P to
d6, `-0.0002162` from d6 to d7, `-0.0002280` from d7 to d9. A law `a + b/n^p` through d6 and d7 gives d9 low by
`8.5e-6` at `p = 2` and high by `3.3e-5` at `p = 3`, against an axis spread of `1.3e-8`; a power between the two
carries d6, d7 and d9 and gives P low by `0.0015`. The step from P to d6 is of another kind than the steps after it. Outputs in `beat_survey2/part1/`.
