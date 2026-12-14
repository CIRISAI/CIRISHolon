# HAND-5, the electron's side: results

Stake `conformance/unify/HAND5_STAKE.md` (frozen 2026-12-13) with `HAND5_AMEND1.md`; contract
`engine/kernel/SPEC_HAND5_ELECTRON.md` (acdf883a) with its review and amendments 1 (85909b69) and 2 (152d4d98). Branch
`hand1/h5-electron`. Records `conformance/unify/hand5_runs/ELECTRON_*`.

## The finding

At `lambda = 1` the electron's one-loop deficit on the four-band carrier, by Route R with the readout `Q`, read on
the device at levels 3 and 4 (60,450,624 and 95,551,488 points):

| level | `X_0` | `X_1` | `X_2` | axis mean `delta_f(1)` |
|---|---|---|---|---|
| 3 | `0.021411882388726` | `0.020993026489495` | `0.021704879734893` | `0.021369929537705` |
| 4 | `0.021411882388726` | `0.020993026489482` | `0.021704879734873` | `0.021369929537694` |

The level-3-to-4 step of the mean is `1.07e-14` (per axis `1.4e-17`, `-1.23e-14`, `-1.97e-14`). The three axes differ by
`7.119e-4` at both levels, `107` times the bar `b / 3 = 6.667e-6`. At `lambda = 0` the same instrument gives the three
axes within `5.72e-9` (level 3). Both staked runs: error flags 0; L2G7's audit green (coverage, every direction's volume
against `l2_vol_dir` in bits, quadrupole channels `1.4e-15`, `145` and `219` resampled directions recomputed by the WASM
kernel equal in bits); kernel `fce15ab3...`, device `b5a641c9...`.

## The outcome by section 6

Gate G-W7's electron clause is red, so outcome 1 fires: **NOT READ.** No `d` is formed.

## Gates and plants, each with its number

| gate | number | result |
|---|---|---|
| H5E-G1(a) kernel = bit referee | 8,303 pinned calls, 0 differing | green |
| H5E-G1(b) regime | 0 imports, 502 pages | green |
| H5E-G1(c) L2's pins on the fork | 13,957 calls, 0 differing | green |
| H5E-G1(d) platform referee vs instrument | `Sigma` `5.1e-15`; `g` `0.194` of its bar at `lambda = 0` (points inside `F`, as L2G2(b)) | green |
| H5E-G1 on the device | 8,262 pins, 0 differing, no flags | green |
| H5E-G2(a), the thing block vs Route R | `Sigma` `1.29e-14`; `g` `5.0e-2` of its bar | green |
| H5E-G2(b), the mirror vs Route R reversed | `9.48e-4` of its arithmetic bar (`n = 218`) | green |
| H5E-G3, frame Ward | `7.9e-16` (P), `1.4e-15` (reversed) | green |
| H5E-G4, closed form vs time domain | `5.2e-15` | green |
| H5E-G5, the origin | slope `-1.0009` (green at `>= -1.5`) | green |
| H5E-G6, the partner | scalar `0.9456` of `3 q`; plus sign `>= 1.996 |V|`; links `1.3e-13` | green |
| H5E-G7w, second-order Ward | `7.7e-15` | green |
| launch shapes on the device | 24 of 24 totals equal in bits | green |
| G-W1, the electron clause | `|delta_f(0) - 0.0205139| = 6.54e-7` against `6.67e-6` (level 3); every axis within `4.8e-11` of Route R's level-3 record | green |
| level 2 at `lambda = 0` | every axis within `4.45e-11` of Route R's level-2 record | reproduced |
| **G-W7, the axes, `lambda = 1`** | **`7.119e-4` against `6.667e-6`, levels 3 and 4** | **red** |
| G-W5, the electron's resolution, `lambda = 1` | `|X_4 - X_3| = 1.07e-14` against `6.67e-6` | green |

| plant | gate | number | result |
|---|---|---|---|
| NOE | G3 | `0.118` | caught |
| P-W2 | G3 | `0.118` | caught |
| LEFTE0, SWAPB, NOEPAIR | G4 | `0.46`, `4.6`, `0.19` | caught |
| NOE2 | G7w | `0.51` | caught |
| MIRORD | G2(b) | `3.95e8` of the bar | caught |
| P-W8 | G6 | `5.998` at both `q` | caught |
| GP2 (`-fmad=true`) | G1 on the device | every call differs | caught |
| GP7 (trap flag) | the run | flag at instance 1234, run void, exit 9 | caught |
| copies of the fragment | G1(a) | not run | owed |
| P-W9a | G-W1 electron | `0.1764` (`26,466 b/3`) | caught |
| P-W9b | G-W1 electron | `0.4705` (`70,578 b/3`); shift `0.470518`, its expected number written before the run `0.470518` | caught |

## Departures from the stake

- The readout `Q`, P-W9's two forms and the place of `E` were settled by the stake's amendment 1, before any code.
- The contract's own amendments: 1 (the review's eleven items), 2 (G6's scalar line as the derived bound `3 q`;
  MIRORD's gate G2(b) alone; G2(b)'s bar from the arithmetic; G1(d) on points inside `F`, as L2G2(b)).
- A level-1 production run at the staked `lambda = 1` was made before gate G-W1 (the launch-shape check); only its
  bits were compared.
- The copies of the fragment with one change each (contract section 7) were not run.
- Builds used `.claude/target-h5e`; two short reads and one build ran outside the scheduler (logged).
- The read at `lambda = 1/4, 1/16, 1/64` (the stake's ladder) and HAND-6's `lambda = 0.82` to `0.95` were not taken:
  NOT READ stops them.

## Addendum: the outcome under amendment 3 (2026-12-14)

By the research lead's ruling of 2026-12-14 (`HAND5_AMEND3.md`, 204678e2), G-W7's electron clause no longer bars the
read. **The electron's read at `lambda = 1` is `delta_f(1) = 0.0213699295377`**, the axis mean at level 4, its error the
level step under G-W5, `1.07e-14`. Reported with it as a finding: the three axes `0.0214118824, 0.0209930265,
0.0217048797` and their spread `7.119e-4` (`5.72e-9` at `lambda = 0`). Its run: the read's place in the beat (the
electron's addendum 1: the carrier on the beat started at its second or third frame is the first with its axes turned,
`2.4e-13`) and the read on every frame (HAND-7, draft). Section 6 of the stake is taken with this `delta_f(1)` when
light's number lands; no `d` is formed here.
