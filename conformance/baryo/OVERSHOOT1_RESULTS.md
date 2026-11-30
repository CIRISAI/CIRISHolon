# OVERSHOOT-1 — RESULTS of run 1 (2026-11-29)

**Caveat first (T5's, unchanged).** The overshoot belongs to a two-flavour pure-reader toy; a fuller published calculation (Beneke et al.'s CTP equations) shows
about a 4 % bump. Nothing here bears on the size of the real matter/antimatter asymmetry or on leptogenesis in nature; this is a test of which integration clock
reproduces ONE model's own curves at few ticks.

**Outcome, by the frozen first-match order (`OVERSHOOT1_PREREG.md`, frozen at `d8572ff`, code `9da0b52`): `partial`.** The gate passed. S1, S2, S3, S5, S6 and S7 are MET;
S4 is BETWEEN (2 pairs not won, both against the unit-z walk). No stake is KILL. The washout-clock walk was NOT killed. It was also not shown to be the clock: the unit-z walk (60 ticks whatever K)
is as close to the instrument in the ratio as the clock walk, or closer, at seven of nine points (but it calls no overshoot at three of the four overshoot points, so the same S2 and S3 would KILL it). And S3's MET rests on a threshold: at `K = 6.4` and `8.2` the instrument has overshoots of 0.60 % and 0.95 %
(walk: none), called "monotone" by both only because the call threshold is 1 %. Run once, `run1.log`, instrument output `run/instrument_fresh.jsonl`, scored by the frozen `score.py`
(SHA-256 of the four frozen files in the header of the prereg). No amendment.

## The gates (read before any staked number)

| gate | reading | bar | |
|---|---|---|---|
| (a) own estimate `|T4 - T2|/|T|` on every trace except the two check points | worst `4.1e-14` | `1e-9` | pass |
| (b) instrument `Tr(0)` against the walk's quadrature, primary and spread | worst `1.77e-3` relative | `3e-3` | pass |
| (c) washout-off plant at `(6.4, 0.34)`, `(38, 0.19)` | `Tr(kappa)/Tr(0) - 1` exactly 0 | `1e-8` | pass |
| (d) the runner reproduces T5's banked peak at `(10, 0.5)`: `Tr_peak/Tr0` | `2.73339` against banked `2.73361` (-0.008 %); kappa `1.378` against `1.407`; `Tr(0)` `-4.2e-14` | 1.0 %, x1.25, `1e-8` | pass |
| (d) the same at `(30, 0.3)` | `2.84713` against `2.84768` (-0.019 %); kappa `0.8316` against `0.8352`; `Tr(0)` `-1.7e-13` | same | pass |
| (e) every point present | 19 curves | | pass |

The check points' own estimates, reported not gated: `8.5e-13` at `K = 190`, `8.0e-11` at `K = 2300`.

## The fresh points: instrument against the four walks

`Tr_peak/Tr0` (instrument: refined peak on the 121-point grid) and, in brackets after each walk, its error against the instrument. Band: +/- 6.4 % in the ratio, a factor 2.15 in `kappa_peak`.
"Mono" = peak at the edge `kappa = 1e4`.

| K | p | ticks | instrument | its overshoot / `kappa_peak` | clock walk (overshoot, `kappa_peak`) | Hubble tick | unit-z | equal-count `ln z` (plant) | equal-count g clock (plant) |
|---|---|---|---|---|---|---|---|---|---|
| 3.3 | 0.19 | 4 | 1.871 | mono | 1.720 (-8.1 %; mono) | 1.588 (-15.1 %) | 1.742 (-6.9 %) | 1.091 (-41.7 %) | 1.768 (-5.5 %) |
| 4.6 | 0.08 | 6 | 1.693 | mono | 1.565 (-7.5 %; mono) | 1.403 (-17.1 %) | 1.553 (-8.3 %) | 1.303 (-23.0 %) | 1.609 (-4.9 %) |
| 6.4 | 0.34 | 8 | 2.633 | 0.60 %, 5.54 | 2.699 (+2.5 %; none) | 2.446 (-7.1 %) | 2.587 (-1.7 %) | 2.478 (-5.9 %) | 2.954 (+12.2 %) |
| 8.2 | 0.27 | 10 | 2.695 | 0.95 %, 4.76 | 2.772 (+2.9 %; none) | 2.487 (-7.7 %) | 2.642 (-1.9 %) | 2.692 (-0.1 %) | 3.037 (+12.7 %) |
| 11.5 | 0.44 | 14 | 2.745 | 10.6 %, 1.22 | 2.807 (+2.3 %; 3.9 %, 1.40) | 3.030 (+10.4 %) | 2.741 (-0.2 %) | 3.220 (+17.3 %) | 3.061 (+11.5 %) |
| 14 | 0.36 | 17 | 2.769 | 11.7 %, 1.18 | 2.826 (+2.1 %; 5.4 %, 1.30) | 3.146 (+13.6 %) | 2.767 (-0.1 %) | 3.269 (+18.0 %) | 3.058 (+10.4 %) |
| 17 | 0.11 | 21 | 2.923 | 0.06 %, mono | 2.958 (+1.2 %; mono) | 2.392 (-18.2 %) | 2.649 (-9.4 %) | 2.935 (+0.4 %) | 3.180 (+8.8 %) |
| 24 | 0.34 | 29 | 2.815 | 18.7 %, 0.841 | 2.860 (+1.6 %; 13.6 %, 0.868) | 3.693 (+31.2 %) | 2.845 (+1.0 %) | 3.035 (+7.8 %) | 3.020 (+7.3 %) |
| 38 | 0.19 | 45 | 2.936 | 18.3 %, 1.231 | 2.989 (+1.8 %; 13.4 %, 1.290) | 3.753 (+27.8 %) | 2.973 (+1.3 %) | 3.126 (+6.5 %) | 3.172 (+8.0 %) |

## Each stake

| stake | count / reading | bar | verdict |
|---|---|---|---|
| S1 peak at the four overshoot points | 0 misses (errors +2.3, +2.1, +1.6, +1.8 %) | MET 0, KILL 2 or more | **MET** |
| S2 peak position (overshoot present and `kappa_peak` within x2.15) | 0 misses (ratios walk/instrument 1.14, 1.10, 1.03, 1.05; all four overshoots at least 10 %) | same | **MET** |
| S3 the call, nine points | 0 wrong (threshold 1 %; see the next section) | same | **MET** |
| S4 clock against Hubble and unit-z, twelve pairs | 2 not won: `(6.4, 0.34)` and `(8.2, 0.27)` against unit-z (clock error 2.5 % and 2.9 %, unit-z 1.7 % and 1.9 %). All nine Hubble pairs won; unit-z won at `(17, 0.11)` (clock 1.2 %, unit-z 9.4 %) | MET 0, KILL 3 or more | **BETWEEN** |
| S5 count, not clock: `ln z` plant 6 of 9 points missed, g-clock plant 7 of 9; smaller count 6 | | MET 3 or more | **MET** |
| S6 spread at `K = 22`: instrument 7.91 %, walk 7.21 %, `d6 = 0.70` points | | MET up to 7.88 | **MET** |
| S7 phase (paper check) | 0 of 9 | | **MET** |

Plants, as they landed on the instrument: the Hubble walk misses S1 at 4 of 4 points (+10.4, +13.6, +31.2, +27.8 %), makes four wrong calls (it has no peak; the instrument has an overshoot of 10.6 to 18.7 % at those four), and its spread
is 34.1 points away; the `ln z` plant misses S1 at all four; the phase shifts of the Hubble tick (paper) are over the band at 6 of 9 points. Every plant reached KILL where the prereg said it must.

**Outcome branch: `partial`** (no KILL; S4 is BETWEEN, so `pass` is not entered).

## What S3's MET rests on

The walk is monotone at `(6.4, 0.34)` and `(8.2, 0.27)`; the instrument's overshoot above its `kappa = 1e4` value there is 0.60 % and 0.95 %, with `kappa_peak` 5.5 and 4.8 where the walk has its maximum at the edge or near 65 to 84.
The frozen call threshold is 1 %, set from banked curves, none of which lay between 0 and 3.9 %. At 0.95 % the call survives by 0.05 points; at a threshold of 0.9 % or lower, two of nine calls would be wrong and S3 would be KILL
(`walk_killed_S3`), as the author expected. The result stands as frozen; what it does not say is that the walk finds the onset of the overshoot: it does not. It also under-predicts the overshoot where it has one, by 6.7, 6.3, 5.1 and 4.9 points
at the four overshoot points (3.9, 5.4, 13.6, 13.4 % against 10.6, 11.7, 18.7, 18.3 %), as the draft said it would. `Tr_peak/Tr0` is right to 1.2 to 2.9 % at the seven points K >= 6.4 (not at `K = 3.3`, `4.6`, where the walk's plateau is below the exact
flavoured limit: -8.1 and -7.5 %, not staked on the ratio). Those two errors cancelling is the review's finding 4 and it was again the case here.

## UNSTAKED readings, labelled so (no bar was set for any of them)

**The K = 22 spread set (the peak against the wave limit at a fresh `K`).** Instrument `Tr_peak/Tr0`: `p = 0.08` 3.016 (monotone, plateau); `p = 0.19` 2.891 (overshoot 9.3 %, `kappa_peak` 1.905); `p = 0.34` 2.808 (17.6 %, 0.888); `p = 0.47` 2.789
(19.6 %, 0.738). Over the three overshooting values the peak moves 3.6 %; including the monotone `p = 0.08` point the spread (max-min over mean) is 7.9 %, which is the staked S6 number. So at a fresh `K` the peak is
nearly but not exactly independent of the flavour mix in the model: the 8 % is a property of the flavoured plateau rising as `p` falls, and the overshoot above the plateau falls from about 20 % to nothing. T5's banked spreads at fixed `K` were 0.8 to 5.2 %.

**The real-world range of K (8 to 38).** Instrument `Tr_peak/Tr0`, overshoot above the `kappa = 1e4` value, `kappa_peak`: `(8.2, 0.27)` 2.695, 0.95 %, 4.76; `(11.5, 0.44)` 2.745, 10.6 %, 1.22; `(14, 0.36)` 2.769, 11.7 %, 1.18; `(17, 0.11)` 2.923, 0.06 %, 32.2;
`(22, 0.08/0.19/0.34/0.47)` as above; `(24, 0.34)` 2.815, 18.7 %, 0.841; `(38, 0.19)` 2.936, 18.3 %, 1.23. In this toy the intermediate-reader maximum is 2.69 to 3.02 times the wave limit across the range, and rises above the strong-reader plateau by up to about 19 %.

**The check points (no verdict).** `K = 190, p = 0.26`: instrument 3.053, clock walk 3.026 (-0.9 %), unit-z 2.863 (-6.2 %). `K = 2300, p = 0.18`: instrument 3.398, clock walk 3.410 (+0.4 %), unit-z 3.018 (-11.2 %). The clock walk is a converged
integrator there (224 and 2,710 ticks) and the unit-z walk, whose count is fixed at 60, is not.

## What stands, in three plain sentences

**The washout clock:** at fresh points with 14 to 45 ticks a walk that reads once per unit of integrated washout reproduced `Tr_peak/Tr0` to 1.2 to 2.9 % (at the seven points with K from 6.4), the peak position to within 14 %, and every monotone-or-overshoot call (the last by a margin of
0.05 points), against T5-fitted bands that were met without being tuned, but it is not shown to be THE clock, since the unit-z walk is as close or closer in the ratio at seven of nine points (though it misses the overshoot call at three of four, which the clock does not), and the call at `K = 8.2` is a threshold artefact; the walk under-predicts the
overshoot by 5 to 7 points everywhere and sees none at `K = 6.4`, `8.2` where the instrument has about 1 %. **The Hubble tick:** one read per Hubble time is dead in this model, wrong by 7 to 31 % at all nine points, predicting no peak where the instrument has overshoots of 10 to 19 %,
and moving up to 6 % under a half-tick shift; the banked finding that it fails is now a fresh-point result. **"One read per tick of the stronger reader" is not shown to be more than adaptive step size:** what separates good walks from bad is placing the reads where the washout and the source act (the `ln z` and source-clock plants miss at 6 and 7 of nine points, the unit-z walk at the large `K` check points, where its
60 ticks are far fewer than the washout units), and at 14 to 45 ticks a fixed unit-`z` grid matches the washout clock in the ratio (not in the overshoot call); the one point that separated them in the clock's favour, `(17, 0.11)`, is a single point.

## Not verified, and what was not done

The walk's per-point numbers are the frozen prediction table (`fresh_predictions.json`, SHA-256 in the prereg header); the instrument is the BARYO-REPRO-0 instrument at its frozen commit; no n-ladder was run at the fresh points beyond the instrument's own three-grid estimate (at most `4.1e-14`
away from the primary points). The second plant (g-clock), the ninth point, the kappa band and the branches are the review's changes, made before the run and recorded in `OVERSHOOT1_REVIEW.md`. The unstaked readings come from `overshoot1/unstaked_reading.py` (`unstaked_reading.log`), run after the score and
changing nothing. T5's claim that the overshoot is physical is not tested here and the 4 % published bump is not reproduced by anything in this study.


---

## Scoring of record: the Rust port (added after run 1; the lead's rule, "No python, only rust on our dry engine")

Run 1 above was scored by the frozen Python (`score.py`, predictions from `predict_v2.py` and `fresh_predictions.py`); that stays on the record as run 1 and as the earlier form. The walk and the scorer are now also Rust inside the
engine, `engine/crates/holon-baryo/src/walk.rs` (predictor) and `walk_score.rs` (scorer, S1 to S7, the gates, the first-match branches), with `json.rs`; the command line is the example `overshoot1_rust` (`predict`, `bands`, `score FILE`).
**No re-run of the reference instrument was made**; the Rust scorer read the same `run/instrument_fresh.jsonl`. This is not an amendment: no prediction, bar, plant or branch changed.

- **The Rust walk reproduces the frozen Python prediction table.** Unit test `rust_walk_reproduces_the_frozen_python_prediction_table`: all 15 points, every walk (clock, Hubble, unit-z, `ln z`, g-clock), `Tr_peak/Tr0`, `Tr0`, `Tinf`, the edge value, the tick count, `Wtot`, the half-tick shift,
  the read-off and washout-off identities, the monotone and interior flags: worst relative difference **3.4e-13** (bar 1e-9; for `overshoot` and `shift_effect`, which vanish on monotone curves, the bar is absolute 1e-9).
  One exception, said plainly: `kappa_peak` is compared where the top is curved (overshoot at least 1 %, the only place S2 stakes it) and agrees there to the same 3.4e-13; on flat tops (monotone readings, where the parabola's vertex moves under 1e-15 changes in a
  curve flat to 1e-12) the position differs by up to 41 % between the two programs and is not used by any stake. The Python table is the earlier form (SHA-256 `14c2cc8a...1100fe`, in the freeze); the Rust table as produced by `overshoot1_rust predict`
  is `overshoot1/fresh_predictions_rust.json`, SHA-256 `bfdaceb1eb2b8fdef76c6480be3a6897ec72e14758028873eebb4a77c5f3959a`.
- **The Rust bands equal the frozen bands.** `overshoot1_rust bands` recomputes them from T5's banked curves by the rule: ratio 0.064074150267, kappa factor 2.152228310494, shift 0.029350728373, spread 7.875005473898 points; identical to `tables.json` to the twelve digits printed.
- **The Rust scorer gives the identical result on the run-1 file.** Gates pass (the same five rows); counts line identical to `run1.log` character for character (S1 0, S2 0, S3 0 of 9, S4 2 of 12, S5 6/7/min 6, S6 d6 0.70, S7 0); verdicts S1 MET, S2 MET, S3 MET, S4 BETWEEN, S5 MET, S6 MET, S7 MET;
  **BRANCH `partial`**, no KILL present; every per-point line identical. Output: `overshoot1/run1_rust_score.log`.
- Unit tests (`cargo test --release -p holon-baryo --lib -- walk json`, 13 tests, pass): the edges, the interp, the peak finder on an exact parabola, the tick count `ceil(Wtot)` (12 at `K = 10`) with one washout unit per tick, the equal-count plants, the read-off and washout-off identities, a banked-point sanity check,
  the class edges, the branch order over all 3^7 outcomes (no KILL ever enters `pass` or `partial`), and a walk file scored `pass` while a Hubble-tick file is KILL on S1, S2, S3, S4, S6.
