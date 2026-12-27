# Brief 19: the cube's sheet and its flow's numbers from the kernel's own water

Build mode. `ROW.md` reads the six constants of the cube's clock from the walk of the kernel's own molecules. The
cube's phases still stand on a sheet of published water (`PHASES.md`), and its flow on conductivities and heats typed
in its text (`src_s5f/9f_flow5.wat`, lines 2298 to 2312). This brief reads both from the same walk. A number "on
trial" was read in scratch on the committed `kernel_s5y.wasm` under law 3, with 360 molecules.

## 1. What it does

- **It reads the pressure.** One call steps the walk and keeps a book of the push along `z`. Eight boxes read it at 24
  places of volume and temperature. Four slabs read the vapour's own.
- **It makes the sheet.** One function of 20 numbers goes through the readings. Its liquid and its vapour balance on
  it, and ice is tied to it at the row's `T_m`. A Rust program lays the three as `sheet5v.bin`, and `p_boot` takes the
  file with no change to the reader. `f_law` hands the flow its three conductivities and three heats.
- **The region** is ice Ih, the liquid, the vapour and the one fluid, from 200 to 500 K and up to 60 MPa. The pool's
  floor, under 2,105 m of law 3's water and 3 MPa of medium, stands at 18.5 MPa.
- **The demo.** `node press5v.mjs read`: each number beside real water's, with its error and its bar.

Not in this capability: ices II, III, V, VI and VII, whose scenes stay on the published sheet; the page; the flow's
slip, 0.35, which stays declared, for it scales with the flow's cell and not with a molecule; and two numbers that
nothing in the cube reads. The viscosity needs no call and no run: the boxes' shear waves give 0.17 ± 0.03 mPa·s on
trial at 290 K. The surface's tension needs a call of its own, two passes at a strained side.

## 2. Basis and justification

| number | read from | what serves already | added |
|---|---|---|---|
| the pressure, its curve with volume and heat; expansion and compression | 24 places in eight filled boxes, and the function's slopes | `k_column`, `k_bins` | `v_steps`, the book |
| the vapour in balance, the heat of boiling | the function's line, held to account by four slabs | the same, `k_hold` | `v_steps` |
| ice's volume, stiffness, energy | `ROW.md`'s R1 and R2; one column walked to 220 K | the same, `k_steps` | nothing |
| the conductivities of ice, liquid and vapour | `ROW.md`'s R5 and R4, `κ = I/(side²·abs(g))`; a wide gas between two zones | `k_zone`, `k_bins`, `k_heat` | nothing |

| what the build stands on, on trial | number |
|---|---|
| the step's own theorem: `Σ M Z V` moves by the step times `Σ M V² + Σ Z F` | over 400 steps, within 3.8e-9 of the 2,664 kJ/mol·ps that moved |
| the walls' push and the molecules' sum read one pressure, 20 ps at 290 K | 84 ± 4 and 86 ± 2 MPa at 0.80 g/cm³; 141 ± 5 and 145 ± 5 at 0.88 |
| the liquid beside its vapour, the same two gauges, 30 to 60 ps | 0.58 ± 0.20 and 0.70 ± 0.52 MPa at 250 K; 2.1 ± 0.8 and 2.1 ± 1.1 at 265 K; 5.1 ± 0.8 and 5.7 ± 0.6 at 290 K; one fluid at 316 K |
| the vapour conducts | 0.043 W/m/K at 414 K, within 24%, in 60 ps |
| the function on a known fluid, published water at corresponding states, from the 24 places and R3's with their scatter, 20 times | boiling pressure within 7%; from 250 to 290 K the liquid's density 0.3 to 2%, heat of boiling 2 to 8%, the form's own and no scatter's, expansion 5 to 17%, stiffness 10 to 37% |
| the same at published water's own temperatures, the liquid's energies at 240 to 270 K | the critical point at 664 ± 7 K, the liquid boils at 371.4 ± 2.3 K under one atmosphere; a sheet of 52,651 nodes |

**The finding.** Law 3's water has no liquid at one atmosphere. Its ice melts between 245 and 260 K (`ROW.md`, part
2), and there its vapour stands at 0.6 MPa. By the trial's pressures its ice goes to steam at one atmosphere at 217 to
229 K, and a pool under 3 MPa is liquid to 274 K. Its ice, 0.87 to 0.91 g/cm³, sinks in its liquid, 0.74 to 0.82.
`THIRD.md`'s term holds a slab at 0.81 g/cm³ at 300 K on its own trial, where law 3 leaves 0.26.

**The arithmetic that sizes it.** 1.07 million steps: the boxes 504,000, of them 372,000 at 1.2 to 5.2 ms, 86,000 at
7.5 and 46,000 at 10.1; the slabs 368,000 at 5.2; the wide gas 160,000 at 0.8; the ice 36,000 at 4.6.

## 3. Choices made here

1. **The push is a sum over molecules.** No force crosses an edge along the open `z`, so `Σ Z F` over the molecules is
   the whole virial, of the pairs and of `THIRD.md`'s term alike. No pass of the forces is turned.
2. **Two gauges read each pressure**: the walls' push, the quieter in vapour, and the molecules' sum, in a full box.
3. **A box gives its pressure and its middle half's density.** The energy is R3's, 10 cells less 5, with no end in it.
4. **No place lies inside the dome.** The function crosses it, and the slabs read the same line with no function.
5. **Passed over**: a virial in a new pair pass, a wall that holds a pressure, the sums of Green and Kubo, which add
   to 0 on an open column, and the lattices of the dense ices.

## 4. Build, precisely

- **B1, the module.** `kernel_s5v.wasm`, by `build_s5v.sh [out.wasm] [dir] [--law DIR]`: the newest law's fragments,
  S5y's or `THIRD.md`'s, with `src_s5v/9v_book5.wat` and a fork of the flow's text. One page past the law's last
  region, at 0x56B0000 on S5y's, holds the book, a count and five sums, and the flow's six numbers. Its address is one
  global, which the build writes from the law's own count of pages, and `v_base()` tells it.
- **B2, the book.** `v_steps(n) → i32` is `k_steps(1)` `n` times, and returns −1 at the first that does. After each
  step, over the molecules in their order: `Z`, from the middle between the walls, and `V` are the height and speed of
  the centre of mass by MOLTYPE5's masses; `F` is its sites' force along `z`, and `w` the wall's part, as the pass
  forms it. The sums gain `M·V²/100`, `Z·(F − w)`, `w` at the floor, `−w` at the ceiling, and `Z·w`. `v_reset`,
  `v_sum(i)`, `v_count` and `v_digest` clear and read them. With no molecule nothing is stepped and nothing booked.
  The walls' pressure is `(s2 + s3)/(2·side²·count)`, the molecules' `(s0 + s1)/(side²·a·count)`, its arm
  `a = −2·s4/(s2 + s3)`.
- **B3, the handing.** `f_law(kIce, kLiq, kVap, cIce, cLiq, cVap) → i32`, W/m/K and J/kg/K. Code 6 refuses it unless
  each is above 0.0 and under 1.0e6, and code 7 `f_begin` before it, after code 1, no sheet. A refused call leaves the
  six as they stood, and `f_begin` keeps them. No typed one is left; the guards' heat is `cLiq`. The conductivities
  are R5's, R4's and W3's. The heats are the slopes of R2 and R3 and, for the vapour, the function's at constant
  pressure on its line at `T_m`.
- **B4, the referee** is `water5/press.rs` and `water5/flow.rs`; `pin5v.rs` writes `pins5v.json`. The scripts: a gas,
  a dense box and a slab, 200 steps each with the bath off and 40 with it on, the first two with the walls drawn in on
  the molecules at rest, so that both are leaned on; molecules of three, two and one site; four of S5f's on six
  numbers that no text types; every refusal. The gate runs all of S5f's with `f_law` first.
- **B5, the runs.** `press5v.mjs <unit>` lays the law by `row5y.mjs`'s own class, or by that of the program `--law`
  names, on `--module`. Means are over blocks of 800 steps, errors over parts of 10 ps. `T0`, 310 K on trial, is where
  a slab goes to one fluid. All temperatures here scale with it.
- **W1, the places.** `k_column(cells, side, rise, 10.0)`, by g/cm³: 0.03 is 5, 80, 14.68; 0.10 is 5, 46, 12.95; 0.22
  is 5, 36, 8.58; 0.38 is 5, 28, 8.04; 0.55 is 5, 24, 7.32; 0.70 is 5, 21.3, 7.29; 0.80 is 8, 21.1, 7.57; 0.88 is 10,
  20.9, 7.33. In turn 500, 400, 290 K at 0.03; 500, 400, 330 from 0.10 to 0.55; 400, 330, 290 at 0.70; the same and
  250 at 0.80; 330, 250 at 0.88. Waits: 15 ps, then 10, 20 at 250; 40 read, the middle half by `k_bins`.
- **W2, the slabs**: `k_column(5, side*, rise*, 25.0)`, 10 ps at 330 K, 20 at 250, 265, 280 or 295 K, 200 read.
- **W3, the vapour's `κ`**: `k_column(3, 60.0, 40.0, 20.0)`, 15 ps under the bath at 410 K, which boils the column,
  then R4's zones, 25 Å deep, at 500 and 320 K, 25 ps, 360 read.
- **W4, ice's growth**: R1's column at `side*`, 100, 160 and 220 K, 10 ps and 20 read, the cells' spacing. A law whose
  ice melts far over 220 K names two places more, `ice.warm`: the unit `W4:warm`, read with these three.
- **The join.** `press5v.mjs readings` takes these files, the row's `row.json` and its `R1.json`, and writes the one
  file of readings that the builder takes. It refuses where a unit or a number of the row is missing, or where the row
  was read under another law. `--join 250,265` names the slabs that join the fit.
- **B6, the fluid.** `a/RT = ln ρ − 3 ln T + Σ n_ij δ^i τ^j`, `δ = ρ/0.30 g/cm³`, `τ = T0/T`, `i` = 1 to 5, `j` = 0 to
  3. The first two terms are a rigid molecule's six motions. The 20 numbers are least squares over W1's pressures,
  R3's five energies and its five densities at 1 MPa, each over its error, a density's as the pressure it moves. A
  ridge stands on the 20 columns, each of length 1. It is the least of nine from 1e-4 to 1e-2 that leaves the fluid
  one dome: from `T_m` to the critical point no density between the vapour and the liquid stands better than the two.
  The line is where two densities have one pressure and one Gibbs energy. A slab marked `join` adds its pressure at
  its liquid's density and the equal Gibbs energies. The builder draws the readings again within their errors 20
  times, and the spread is each number's error. A liquid that reaches from under its ice's melting to past twice that
  needs more: law 5's does. Then `fit_wide` tries three wider forms, of 50, 55 and 80 terms `n_ijc δ^i τ^j exp(−δ^c)`,
  each with sixteen ridges and four smoothings over the critical point, and takes the one that gives each reading best
  from all the others. No reading stands between steam and the liquid, and there a form of many numbers goes where its
  two ends send it: on law 7's readings the best one's steam climbs to 776 MPa at 300 K before it falls. So the
  smoothing's rows, the fourth difference of `p/(ρ_1 R T)` on steps of 0.2 of `δ` from 0.4 to 2.4, stand under the
  critical point too, at eight temperatures by equal ratios from `T0` to the coldest reading's, each 0 within 1, the
  push of a gas at `ρ_1`. The loop is bounded and its shape is free. A form is turned away where steam's branch ends
  over the critical pressure, or where one of the sheet's own numbers cannot be formed. Where the readings hold what
  the nuclei's counts add (`COUNTED.md`), those terms stand in the fluid with their own numbers, the form's are fitted
  to what they leave of each reading, and the form that the readings name is tried first.
- **B7, ice.** `g = e + c·(T − T_m) − T·(s + c·ln(T/T_m)) + v·(1 + b·(T − 60))·(p − p²/2K)`. R2's two warmest give `e`
  and `c`. R1 gives `v` and `K`, 0.909 g/cm³ at 60 K and 13.4 ± 0.9 GPa by its finished file. Its spacings fall by
  `r`, 0.95, of what its sides are strained by; its energies' curve `M` a volume then gives `K = 2M/(3(2 − r))`. W4
  gives `b`, for at a held side the rise takes `1 + r` of the free growth. A crystal near its melting is softer than
  one at 60 K. Where the row holds an ice walked at 240 K (`FINE.md`, `R1w`), its density with nothing pushing on its
  sides sets the part of a free growth that the rises take, and `K` is the one read there. The tie gives `s`: at `T_m`
  ice has the Gibbs energy of the fluid's line, so the triple point is `T_m` and the line's pressure there.
- **B8, the sheet.** `sheet5v.rs`, an example of the referee, takes one JSON of readings, whose shape stands at its
  head, and writes `sheet5v.bin` in HSHEET05 and `sheet5v.json`, the water's own numbers and the flow's six in
  `f_law`'s order. `water5/fluid5v.rs` holds B6 to B8. It stands on the standard library alone and has its own `ln`,
  so the bytes are one machine's as another's. Between two rows a band holds steam, liquid and ice in the order of
  rising pressure, and every slot has one count of columns on every row, so the sides close. The melting line has
  either slope, and it turns back where ice and the liquid cross in density.
- **The rows** stand 2.5 K apart to 30 K under the critical point, 1.25 K to 25 K over it, then 5 K to 500 K. They
  stand closer at the critical point, and where the liquid beside its vapour thins by over 16 kg/m³ from one to the
  next. The triple and the critical point's, and the melting line's ends, are rows. The vapour stands on equal ratios
  of 1.09 from 1e-8 g/cm³, from 0.03 g/cm³ on steps of half the density's root (kg/m³), the liquid and the one fluid
  on steps of 0.0055 g/cm³, ice on 4 columns. Over 310 K of `T0` the steps of density shrink as its root. Between the
  readings lies the function. Between the nodes lies the reader's own element, and under the dome the lever's rule. A
  sheet has 29,000 to 53,000 nodes of the 65,536 the memory holds; its elements' middles are within 0.12 K, and within
  0.17 K at twice the `T0`.
- **The coldest row** is 200 K under law 3 and four fifths of `T_m` under another. It stands higher where steam on its
  line is thinner than 1e-7 kg/m³: the reader holds a place within 1e-14 of an element's width, and there it takes ice
  for steam with ice. A water whose liquid stands better than its ice under `T_m` is refused by name.
- **Its gate** is `sheetgate5v.mjs`: V3, the join, and V4 on six waters, ice denser, lighter, and denser then lighter
  under pressure, a liquid with a place at one atmosphere, a water of twice the `T0`, and law 3's by its readings on
  trial; V5 on the last; `--water DIR` holds a sheet of the walk to V4 and V5; `--plants` runs fifteen faults.

## 5. Done when

| test | green iff |
|---|---|
| V0, V1 the referee, bits | the sum over molecules is the referee's own sum over pairs within 1e-10; the module equals the pins at every record; the law's scripts leave their own pins here, and with the six typed numbers handed the flow's leave S5f's |
| V2 the book | over 400 steps with no bath the gate's own `Σ M Z V` moves by the step times the book's sums, within 1e-10 of what moved; every refusal; no imports; `v_steps` at most 1.02 of `k_steps`, the median of five processes |
| V3 the builder | from the exact readings of a function of B6's form it gives that function's line back within 1%, and with the readings' scatter within 7% rms over 20 sets and the line; the join gives a known water's readings back within 1e-9, and once more with an ice walked near its melting; a wider form, from places read as a law's whole pass reads them, gives the line back within 2% and holds under a gas's push at `ρ_1` between steam and the liquid |
| V4 the sheet | `p_boot` returns the count of elements; `PHASES.md`'s P3 (b) and (c) on this file; each fluid node is the function's within 1e-12; a line's two Gibbs energies equal within 1e-9 `RT`; the elements' middles within 0.12 K, as the published sheet's are, the bar with `T0` over 310 K |
| V5 the flow on it | in the cube's box, 5 composites a side, a pool of law 3's water at 265 K under 3 MPa turns all to ice from five faces 20 K under `T_m`, and over a floor at 300 K its top boils; in a box a fiftieth as large the floor's layer boils; composites that hold two phases stand within 0.2 K of the functions' lines; no read leaves the sheet; the five ledgers are 0 at every record |

**Planted faults**, one edit each: the speeds left out; the oxygen's height for the centre of mass's; one wall
dropped; the walls' part left in the second sum; the book not cleared; the sums before the step; `kIce` for `kLiq`;
law 3 not laid; a box's density over its whole length; a node 1% off in pressure; a line's two Gibbs energies apart;
the loop held by nothing; warm ice's growth and stiffness by the cold crystal's. `plants5v.mjs` holds the first nine
and four more, `sheetgate5v.mjs --plants` the last four and eleven more.

## 6. First measurements

| number | before any run, its error scaled from the trial's or R1's | its bar | if it is missed |
|---|---|---|---|
| W1 a place's pressure | 85 MPa at 0.80 g/cm³ and 290 K; within 1.7 MPa from 0.55 g/cm³ up, 0.8 from 0.10, 1.5% at 0.03 | its error 2 MPa, 1 MPa, 2%; the two gauges within 3 errors | 40 ps more |
| W2 the slabs | 0.6, 2.1, 3.8 and 6.3 MPa, within 0.1 to 0.3 | the function's line within 3 errors of each | their pressures and densities join the fit, and a slab at 272 K holds it to account |
| W3 the vapour's `κ`; R4's; R5's | 0.03 to 0.06, within 6 to 10%; 0.3 to 1.5; 0.6 to 1.8 W/m/K, 1.4 ± 0.2 by its first 100 ps | its error under a tenth; the two heats within a tenth of the flow | 200 ps more |
| W4 ice's growth, 100 to 220 K | 1 to 2% of its volume, the spacing within 0.2% | the spacing's error under 0.3% | reported as read |
| the fluid | critical at 300 to 320 K; 22 to 28 kJ/mol to boil at 250 K; 0.4 to 1.0 MPa at the triple point | every reading within 3 errors; one dome; the heat of boiling within 15% of Clapeyron's from the slabs | two places are added where the miss is largest |

**What is not claimed.** Nothing of real water. The numbers are the law's: its two bodies, its basis, its rigid
molecule, its classical atoms. No box's size is varied. 5 K in `T_m` are three tenths of the triple point's pressure.

## 7. Tasks

1. The referee, the fragment, the fork, the gate with its faults. 2. The builder, the join, the sheet and the flow on
   it. These two are built, and `S5V_RESULTS.md` holds what their tests read. 3. W1 to W4 under the joined law, after
   the row's R1 to R7 under it. 4. The sheet from them, its numbers in `S5V_RESULTS.md`, the credits in
   `PRIOR_ART.md`, the statements. 5. The research lead's choice: which sheet the page's cube stands on, and under
   what medium.
