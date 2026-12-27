# Brief 15: the cube's constants from the kernel's own water

Build mode for the program; the runs are a campaign, on the research lead's word of 2026-12-26. It is the seventh step
up from the hadron. `GROWN.md` gives the kernel a law of water fitted on pairs that it solved itself. `BENCH.md` gives
it a bench that reads the six constants of the cube's clock from ice and liquid of its own molecules, and has read
TIP3P's. This brief reads the kernel's own. This file is edited in place as the runs teach. `ROW_RESULTS.md` holds the
readings.

## 1. What it does

- **It reads the row.** `α_s`, `α_l`, `ℓ`, `c_s`, `c_l` and `T_m`, each with its error and a bar that stands in part 6
  before its run. No number of water's enters. Under the row stand the hadron's count, the nuclei, the electrons, the
  pair, the law and the bench.
- **It runs the cube's clock on the row.** The front between ice and water then moves by remainders of the walk below.
- **The demo.** `node row5y.mjs read`: the row beside real water's, and the clock's front against Neumann's.

Not in this capability: three bodies, a larger basis, pressure, steam, and the page.

## 2. Basis and justification

| what the runs stand on | number | where |
|---|---|---|
| the law, on pairs that its walks visited after its fit | within 0.29 kJ/mol rms | `S5Y_RESULTS.md` |
| the bench by bits, and its measuring program | 110 records; TIP3P's row but for `ℓ` and `T_m` | `S5K_RESULTS.md` |
| the ice at rest | −38.5 kJ/mol a molecule, 0.887 g/cm³, a side of 22.7 Å | `s5y_runs/trial/form.txt` |
| the ice stands, two free ends, 60 ps | every molecule of the middle half within 1 Å of its place up to 240 K; at 260 K 0.29 of them, at 280 K 0.02 after 40 ps | `s5y_runs/trial/phases.txt` |
| ice whose two ends were melted grows back | −29.82 to −30.30 kJ/mol a molecule in 120 ps at 245 K, −30.27 to −31.42 in 100 ps at 230 K | the same |
| the liquid holds together | 0.74 g/cm³ at 260 K, 0.79 at 240 K; at 285 K it boils off its two ends | the same |
| a zone reset at every step gives heat that the column does not keep | two zones and the column between them, all at 150 K for 40 ps: 16.64 ± 0.06 kJ/mol a ps with a reset over one step, 0.26 ± 0.03 over 0.05 ps, −0.01 ± 0.02 over 0.2, 0.02 ± 0.02 over 0.5 | the same |
| TIP3P's ice does the same | 14.68 ± 0.05 kJ/mol a ps with a reset over one step, 0.01 ± 0.01 over 0.2 ps | the same |

**The last two lines are the cause of a finding.** On TIP3P the two zones' heats did not balance, by 12 to 23 kJ/mol a
ps (`S5K_RESULTS.md`, R4 and R5), and those zones were reset at every step. The step keeps a molecule's energy when it
is left alone and loses a share of what a reset puts in.

**The arithmetic that sizes it.** The columns are `BENCH.md`'s. The 24 units are 2.5 to 2.7 million steps: 0.98 at 600
molecules, 0.58 at 960 and 0.93 to 1.17 at 1,200, at 5.2, 7.5 and 10.2 ms a step.

## 3. Choices made here

1. **The bench's program is reused, not turned.** `row5y.mjs` imports its calls and its arithmetic, and `row5k.mjs`
   stays as TIP3P's row was read with it.
2. **A zone is reset over 0.2 ps**, and the column then keeps all that the zones give. A zone's temperature floats by
   a few kelvin about the one it is set to. The conduction reads the bins' own slope, so nothing is lost. What is not
   kept is read with every energy: the slope in time of the two heats less the column's energy.
3. **`T_m` is where the front stands still.** TIP3P's ice let its molecules go before a front could be read. This ice
   holds them, and its front moves both ways within 200 ps. The rate is read at five temperatures from the energy of a
   column with two melted ends, and its zero is `T_m`.
4. **The liquid stands close between its walls.** A molecule that leaves the liquid meets a spring and comes back.
   With 40 Å of room a tenth of the column boils off at the melt, so the liquid's columns have 10 Å at 5 cells and 13
   at 10, the same room once the ice has swelled into water.
5. **Four layings a point** for the ice and for the liquid, and the error is from their spread.
6. **The temperatures** are this water's: ice from 40 to 200 K, liquid from 230 to 270 K, fronts from 235 to 275 K.

## 4. Build, precisely

`row5y.mjs <unit>` runs on `kernel_s5y.wasm`. A unit boots, calls `x_fit`, `y_fit` on the whole map and `y_law(3, 0)`,
and then the bench's calls alone. Its file names the module, the law's hash, the FNV-1a 64 of every call's text and
the kernel's two digests at its end. A mean is over blocks of 800 steps. `rowgate5y.mjs` holds the tests of part 5.

- **R1, the lattice.** Columns of 5 cells at sides 22.0 to 23.5 Å by 0.3, `rise = side·√3/5`: 40 ps at 100 K, 10 at 60
  K, 20 read. `side*` is the lowest point of the parabola through the three lowest, and `rise*` the spacing of the
  cells inside at `side*` over a further 6 ps.
- **R2, `c_s`.** Columns of 5 and 10 cells, laying `k` = 0 to 3 at `side*·(1 + k·10⁻⁴)`: 40 ps at 100 K, then 40, 80,
  160 and 200 K, 10 ps and 20 read. A molecule inside has `(E_10 − E_5)/600`. The slope from 40 to 80 K checks the
  method, and `c_s` is the slope from 160 to 200 K.
- **R3, `c_l`.** The same columns and layings, melted at 290 K for 20 ps and on by 10 while a layer of 16 has a share
  of four neighbours over 0.45; then 270, 260, 250, 240 and 230 K, 20 ps and 40 read. `c_l` is the least-squares
  slope.
- **R4 and R5, `α_l` and `α_s`.** A column of 10 cells, a zone of 8 Å at each end: the liquid at 270 and 235 K, the
  ice at 220 and 180 K. 40 ps, then 100 read, on by 100 to 400 while a bar is missed. `α = I/(side²·|g|·ρ·c)`.
- **R6, the fronts.** A column of 8 cells after 40 ps at 100 K: its two ends of 14 Å at 300 K for 20 ps with the
  middle at 100 K, all at `T` for 10 ps, the bath at `T` for 20, then 200 ps read, `T` = 235, 245, 255, 265 and 275 K.
  The rate is the slope of the energy through ten parts of the read, over `e_l(T) − e_s(T)`.
- **R7, `T_m`**: the zero of the line through the five rates, each rate's error carried. **R9, `ℓ`**: `e_l − e_s`
  there.
- **R10.** `c_law` on the row and the clock gate's front, 20 K under and 4 K over, against Neumann's root for the row.

## 5. Done when

| test | green iff |
|---|---|
| Q1 the program | a unit run twice writes one and the same file; its law is record 3, by the hash of its numbers; with law 0 laid in its place the unit's calls leave the digests that `row5k.mjs`'s calls leave |
| Q2 the zones | two zones and a column at one temperature: what the column does not keep is under 0.2 kJ/mol a ps over 40 ps |
| Q3 the row | from files made of a known row the reader gives that row and its errors back; every bar of part 6 is formed; `read` run twice prints one text |

**Planted faults** (`rowgate5y.mjs --plants`), one edit each: law 3 not laid; the zones reset at every step; `e_l` and
`e_s` exchanged; a laying read twice.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| R1 `side*` | 22.6 to 22.9 Å | the lowest point lies inside the sides tried | two sides are added on that side |
| R2 `c_s` | 0.050 to 0.058 kJ/mol/K | the check within 4% of `6·K_B`; its error under 5% | 20 K is added and the ends are read by themselves |
| R3 `c_l` | 0.10 to 0.17 kJ/mol/K | its error under 10% | four more layings |
| R4 `α_l` | 8 to 20 Å²/ps | the column keeps the zones' heats within a tenth of the flow; the halves agree within a tenth; its error under a tenth | on to 400 ps, and reported as read |
| R5 `α_s` | 25 to 60 Å²/ps | the same | the same; it is the column's own path's, a lower bound |
| R6 the fronts | growth at 235 K, melting at 265 and 275 K | growth at one and melting at a higher one, each over three of its errors | a temperature is added on the side that lacks it |
| R7 `T_m` | 245 to 260 K | its error 5 K or less, between the two | 200 ps more at each temperature |
| R9 `ℓ` | 6 to 9 kJ/mol | its error under a tenth | reported as read |
| R10 the clock | Neumann's root, by the program | the ice within 0.5 composites at every read | the result says which of the two it is |

**What is not claimed.** The row is the declared basis's water at no pressure, two bodies at a time, its molecules
rigid and its atoms classical. A classical molecule holds the heat of all six of its motions, so `c_s` and `c_l` stand
over real water's. Each distance of the row from real water's is owed by one of these four.

## 7. Tasks

1. `row5y.mjs`, `rowgate5y.mjs` and its four faults. 2. The research lead's word on the runs. 3. R1; R2; R3; R4 and
   R5; R6; `read`. 4. `ROW_RESULTS.md`, the register's statement, the Study statements. 5. The research lead's choice:
   which row the page shows.
