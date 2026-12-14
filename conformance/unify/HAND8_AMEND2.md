# HAND-8 amendment 2: the surveys of F3 and F5, and the bars they give

Committed alone, before any integral of the carrier on F3 or F5. It records the survey that `HAND8_STAKE.md` section 3
("The survey of each form, before any carrier integral") requires, and applies the stake's rules to it; it changes no
rule, gate, plant or branch. Referee: `holon_unify::hand6` with the form selector, `hand8_survey`
(`unify/hand8-referee` at c22710fe; records `conformance/unify/hand8_runs/SURVEY_F0.txt`, `SURVEY_F3.txt`,
`SURVEY_F5.txt` there), HAND-6's G-Z0 procedure with the form's mass, at `λ = 1`.

## 1. Seen when this was written

Everything the stake and amendment 1 list, and the three surveys. No integral of the carrier, no value of the point, of
`S` or of the electron's integrand on F3 or F5.

**The referee's check on F0:** the survey reproduces HAND-6's `g = 0.11104` and `δ = 0.06864`, `N = 288, 256, 224`,
G-Z3's forecast `1.98e-6, 2.35e-7, 2.77e-8`, the denominator bound `4.5574`, the ridges' smallest bound `1.2578`
(HAND-6 records `0.11104`, `0.0687`, `288, 256, 224`, `2e-6, 2.3e-7, 2.7e-8`, `4.56`, `1.258`).

## 2. The surveys at `λ = 1`

| quantity | F3 (`μ = K_b`) | F5 (`Γ = -ln (1 - K_b)`) |
|---|---|---|
| smallest half-gap off the origin `g_f` | `0.73792` (x 6, at `(0.3123, 0, 0) π` and its images) | `0.24369` (x 4, at `(0.8639, 0.8639, 0.8639) π` and its images) |
| next minima | `0.96864` (6), `0.98765` (3), `0.99971` (8) | `0.30195` (6), `0.32838` (4), `0.36709` (4) |
| strip through the minima | `0.26806` | `0.09440` |
| the `3 x 48^2` family: smallest, 1 %, median | `0.27049`, `0.3018`, `1.1961` | `0.09917`, `0.1751`, `0.3772` |
| through the 20 ridge points | `0.30345` | Newton does not converge on these lines (60 of 60); the ridges are held by the bound |
| `δ_f` | `0.26806` | `0.09440` |
| grid `N, N', N''` | `128, 96, 64` | `224, 192, 160` |
| exterior points `N^3, N'^3, N''^3` | `2.0972e6, 8.8474e5, 2.6214e5` | `1.1239e7, 7.0779e6, 4.0960e6` |
| G-Z3 forecast at `N'', N', N` | `3.52e-7, 8.12e-11, 1.76e-14` | `2.57e-6, 1.37e-7, 7.23e-9` |
| G-Z8 cut `r_c = max (0.1, 2 g_f / 3)` | `0.4919` | `0.1625` |
| G-Z8 gap bar `0.99 g_f` | `0.73054` | `0.24126` |
| denominator bound `1 / (2 sin (0.99 g_f))` | `0.7493` | `2.0927` |
| ridges: smallest half-gap, smallest bound | `0.7754`, `0.7737` | `1.3943`, `1.3942` |
| ridges: half-gap minus bound (`>= -1e-12`) | `1.053e-4` | `1.836e-5` |
| G-Z0 bar `g_f >= 0.05` | green | green |

The node masses (G-M2) at the ten orbits equal the stake's section 7 values: F3 `0`, `0.7588734568`, `0.96875`,
`0.9876543210`, `0.9998475842`, `0.9999981183`, `0.9997145427` (two orbits), `0.8295124410`, `0.9999920272`; F5 `0`,
`1.4224334077`, `3.4657359028`, `4.3944491547`, `8.7888983093`, `13.1833474640`, `8.1614181633` (two orbits),
`1.7690929529`, `11.7394755635`. The smallest half-gaps agree with h5-electron's matrix check (COMPOUND_KEEP_CHECK:
`0.738` and `0.2437` at `λ = 1`).

## 3. The stake's rules applied

- **F3's ridges.** The smallest bound is `0.7737`, below `0.95`, so the ridges are held by the strip, as the stake's
  ruling states: the three axis lines through each of the 20 ridge points give `0.30345`, above `δ_f = 0.26806`, so `δ_f`
  covers them, and the ridges' half-gap `0.7754` is above `g_f`.
- **F5's ridges.** The smallest bound is `1.3942`, above `0.95`: the ridge clause holds by the bound, as on F0.
- **The grids.** F3: the read at `N = 128` with the ball, the checks at `N' = 96` and `N'' = 64`. F5: `N = 224`, `192`,
  `160`. The ball, the step rule, the 52 calls a point and the step-halved line are HAND-6's. The count of calls follows
  from `N` as HAND-6 section 3 states it, and the driver prints it beside every value.
- **G-Z8.** The cut, gap bar and denominator bound of the table, at every point the read evaluates with
  `|k|_T >= r_c`.
- **P-Z0** (carrier: each form at its closing; nonzero in the gap at the closing node, the sector the plant acts on). F5: `λ = 4π / (12 ln 3) = 0.953200` with every bar kept from `λ = 1`; F3: `λ = π / (1 - 3^-12) = 3.141599`
  (stake section 3).

misfits: M-PLANT-SECTOR (P-Z0 keeps the stake's carrier and sector), M-BAR-FROM-THE-READ (every bar here is the stake's rule applied to a band-structure survey; no value of the
read exists), M-CHEAPER-THAN-ITS-PRICE (the grid's count follows from `N` before the read), M-PLANT-OBS (no plant
changes)

witness: `CIRISHolon.NoLogAtOne.orbitM_eq`, `CIRISHolon.WilsonRead.gap_iff`, `CIRISHolon.ReadLeak.hop_keep`
