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
  near `0.0184`, with the axes alike to `5e-9` on d6 and d7 and `2.1e-8` on d9.

Owed with the later parts, as the stake says: level 3 for the four lists, and G-L, G-N and E1.
