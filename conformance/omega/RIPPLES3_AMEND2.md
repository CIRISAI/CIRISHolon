# RIPPLES-3 amendment 2: four gate faults seen at step 5 (i), each fixed as its bar is derived, before any plant of them or read

Committed alone, 2026-12-09, on branch `omega/ripples-reads`, after amendment 1 (`3cb7b9a8`) and the step 5 (i) gate records
(`976ff8db`), before the four gates below are run again with their plants and before any read. No branch, edge, bar of a line,
carrier, read set or prediction moves.

## What was already seen

Step 5 (i) under amendment 1 (`conformance/omega/ripples3_runs/gates/`, host `ripples3_host.rs` at `976ff8db`): G-H, G-A,
G-FOURIER, G-KERNEL, G-MOVER, G-TRIPLE and G-CONE green with their plants caught. Four gates red, each stopped before its plant:

- In G-TIERS's record: the stake's table prints `s_57 = 0.789`; `s_57 = 2^(-phi_57)`, `phi_57 = frac(57 log2 3) = 0.342863`, is
  `0.788475`, `0.788` at three places. The table's own `phi_57 = 0.343` reproduces. Every other figure reproduces.
- In G-FIG's record: the TSV regenerates byte for byte from the committed raster; the raster, the render, nesting and spikes are green.
  The frozen bar "`0.0034` at `log10 omega = 0.757` (`0.00343`)" read at the printed `0.757` brackets columns `556, 557`:
  `0.003365`, `1.02` px from `0.00343`. At the ring's exact `log10(2 pi / ln 3) = 0.757335` the bracket is `557, 558`: `0.003429`,
  `0.02` px. The `0.456` bar is `0.003683` at both readings (`0.04` px).
- In G-TONE's record, check (a) (added by amendment 1 on its review's suggestion): C-7's W-SHARP `M_W(0)` is `19.4536` on the `100 x 200`
  rule and `19.5420` on the `200 x 400` rule, against `2 pi^2 = 19.7392` (Parseval for the unit cube, less the Porod tail
  `1.7e-3`): the direction rules sit `1.45 %` and `1.00 %` low and close slowly. Amendment 1's bar (the Porod tail plus the two
  rules' difference, `0.090`) is not derived: the difference of two rules is not a bound on either rule's error. Every staked part
  of G-TONE is green: the four Hann projections within `2.9e-4` relative of `0.05 A_W` (bar `1e-2`), the Gamma closed forms at
  three figures, check (b) (C-7's factor-3 `A_1 = 2.858971e-1` at seven figures; the tier-sum route within `9.8e-5`, bar `1e-4`).
- In G-SLOPE's record: two W-GAUSS factor-3 constant-`Q` cells miss `1e-6` absolute (`2.809160e-4` against `2.785e-4`, `-5.790310e-4`
  against `-5.772e-4`); every other gated cell is within its bar and the sawtooth row equals its printed figures. Amendment 1 item
  2 bound the fit ends to their printed roundings, `-5.849` and `+1.282`. The stake defines them: `ell = 2` to `2500` at
  `chi_* = 13,873` Mpc, `k = ell / chi_*`, `k* = 0.05 Mpc^-1` (the stake's line S2 and its `A_s` line), so the ends are
  `ln(2 / 693.65) = -5.848820` and `ln(2500 / 693.65) = +1.282079`. A diagnostic run of the host with those ends (not a gate, not
  the bound fit) gives every Gamma-window cell within `4e-8` of its printed figure (W-GAUSS factor 3: `2.785376e-4`,
  `-5.772281e-4`), the sawtooth row unchanged at its printed figures.

## 1. G-TIERS

`s_57 = 0.788` at three places. Every other figure of the table as printed.

## 2. G-FIG's frozen bars

The frozen bars are RIPPLES-1's bars at its rings, `omega = 2 pi / ln 3` and `2 pi / ln 9`; the stake's `0.757` and `0.456` are
their `log10` printed to three places. G-FIG reads each frozen bar by the stake's bar rule at the ring's exact frequency
(`log10 = 0.757335`, `0.456305`), and holds it to the printed `0.00343` and `0.00368` within one pixel, as staked. The readings at
the printed roundings are printed beside.

## 3. G-TONE's check (a)

Check (a) is printed (C-7's `M_W(0)` on both rules, `2 pi^2`, each rule's error), not gated: amendment 1 gave it no derived bar,
and `A_W = 2 |M(Omega)| / M(0)` is a ratio whose route check (b) gates. Everything else in G-TONE is as amendment 1 binds.

## 4. G-SLOPE's fit ends

The fit's ends are the stake's definition: `ln(ell / (chi_* k*))` at `ell = 2` and `2500`, `chi_* = 13,873` Mpc,
`k* = 0.05 Mpc^-1`, the 400 points equally spaced between them, ends included. Everything else in G-SLOPE is as amendment 1 item 2
binds, the bar included.

## The record after this amendment

| item | amendment 1 | after amendment 2 |
|---|---|---|
| G-TIERS | the table as printed | `s_57 = 0.788` |
| G-FIG's frozen bars | at the printed `0.757`, `0.456` | at the rings' exact frequencies; the printed roundings beside |
| G-TONE check (a) | gated, bar `0.090` | printed |
| G-SLOPE's fit ends | `-5.849`, `+1.282` | `ln(2 / 693.65)`, `ln(2500 / 693.65)`, the stake's definition |
| branches, edges, bars of the lines, read set, predictions | as frozen | as frozen |

witness: none (the four items are a printed figure, a bar's frequency, a check's status and a fit's ends; no Lean statement names
them)

misfits: M-PLANT-OBS (every plant fires on lane D-W or the host, the carrier of record, unchanged), M-BAR-FROM-THE-READ (each fix follows from the stake's own definitions and arithmetic; no bar is moved toward a read, and
no line has been read), M-REFEREE-FIT-FORM (the fit's ends are the stake's definition), M-FIRST-VIOLATION-ONLY (every red row of the
four gates is printed above), M-PLANT-SECTOR (each plant keeps its stake's sector, nonzero in it), M-CONTROL-CANNOT-FAIL (each
plant's failing outcome is the stake's), M-PROVENANCE-OVERREACH (the numbers above are the gate records of `976ff8db` and one
diagnostic host run; no read of the walk), M-OPTIMUM-AS-VALUE (every cell and bar is reported).
