# S5v results: the machinery that reads the cube's sheet and its flow's numbers from the walk

Built in build mode from its brief, `engine/kernel/briefs/SHEET.md`; no stake. The module
`engine/kernel/kernel_s5v.wasm` (`build_s5v.sh`; 289,129 bytes, 0 imports, 1,388 pages, sha256
`e45f653fe0b78eef0d2f4a51e76068509740f49645c3c098f12dbf34dd761f6f`) is S5y's module with one fragment more, the book
of the push `src_s5v/9v_book5.wat`, and the flow's text with its six numbers handed, `src_s5v/9f_flow5.wat`.

**The runs stand under law 7, and the kernel's own water has its sheet.** The page's cube stands on published water
and on six typed numbers as before. The readings of law 3 below are those of short walks on trial.

## What it does

A chain of four goes from a law to the cube's own sheet. Real water's numbers are printed beside and enter none of it.

1. **`press5v.mjs <unit>`** walks one of the brief's units and reads pressures, the vapour's conduction and ice's
   growth. `v_steps` steps the walk and keeps five sums, from which two gauges read one pressure.
2. **`press5v.mjs readings`** joins the units to the row of `ROW.md` in one file, or names what is missing.
3. **`sheet5v`**, an example of the referee, puts one function of 20 numbers through the readings, ties ice to it, and
   writes `sheet5v.bin` and the water's own numbers, each with its error.
4. **`f_law`** hands the flow three conductivities and three heats. `f_begin` lays no box before it.

It reads any law: `build_s5v.sh --law DIR`. `PINS5V_SHAPE.md` lists what a next law gives.

## The sheet of the kernel's own water

**Law 7's water is a liquid at 300 K and one atmosphere, 1.012 ± 0.001 g/cm³, and real water has 0.997.** It boils at
383.9 ± 0.7 K, real water at 373.1. Its nuclei are classical. `COUNTED_RESULTS.md` holds this sheet beside the counted
one and real water's.

The pass is `press5v.mjs`'s units with the row's of `row5s.mjs` (`S5S_RESULTS.md`), every one on one module, law 7
with the book and the count, sha256 `05f5b9df…`. Fifteen boxes are read at 37 places from 0.03 to 1.07 g/cm³ and 260
to 750 K, four slabs at 420 to 570 K, the vapour between two zones, and ice's cells at 100 to 270 K. The files are
`s5s_runs/press/`. 80 of 81 bars are met. The vapour's conduction has an error of 31%, and its bar is 10%: **missed**.

- **The form.** The 20 numbers do not hold a liquid from under its ice's melting to past twice that. The builder takes
  80 (`SHEET.md`, B6), the ridge 0.005. Of 67 readings 3 stand over 3 errors from it, and a reading left out is missed
  by 2.1 of its errors. 20 of 20 draws stand. The heat of boiling at 486.9 K is 35.0 kJ/mol by Clapeyron's rule from
  the slabs and 36.8 by the function, 5% apart, the bar 15%.
- **The loop between steam and the liquid is held by a rule that came after the readings.** No place lies inside the
  dome. On these readings the form's steam climbed to 776 MPa at 300 K before it fell, and the counted sheet was
  refused there. The rule holds the push under that of a gas at the critical density. Held at 0.3, 1 and 3 times that
  the liquid at 300 K reads 1.013, 1.012 and 1.011 g/cm³, and in counts 0.994, 0.992 and 0.989. At 1 the readings left
  out are missed the least.
- **What the flow is handed**: 1.57 ± 0.14, 0.78 ± 0.09 and 0.032 ± 0.011 W/m/K for ice, liquid and steam, where 2.2,
  0.6 and 0.03 are typed for real water, and 3,068 ± 14, 5,415 ± 36 and 1,855 ± 1 J/kg/K for 2,100, 4,186 and 1,900.
- **The critical point** stands at 691 ± 14 K, 30.3 ± 3.4 MPa and 0.279 ± 0.019 g/cm³. Real water has 647.1, 22.1 and
  0.322. It is the function's own place, between the boxes at 0.226 and 0.397 g/cm³ at 694 K, and the least known.

V4 and V5 are green on this sheet and on the counted one, `sheetgate5v.mjs --water DIR`.

## The tests

`PATH` holds `wasm-tools`. V0 is `cargo test --release -p holon-kernel-ref --test kernel5v_ref`, 5 of 5; S5f's own
test of the referee, `kernel5f_ref`, is 7 of 7. `node gate5v.mjs` holds V1 and V2, 2 of 2 green, and
`node sheetgate5v.mjs` V3 to V5, all green.

| test | reading |
|---|---|
| V0 the referee | the sum over molecules is its own sum over pairs within 7.5e-16 of the pairs' size, at a gas, a box, a slab and molecules of three, two and one site; the pins are what it computes |
| V1 bits | equal to the referee's pins at 165 records of nine scripts, 116 of the walk and 49 of the flow on six numbers that no text types, and at 50 calls of the handing; the law's own 2,369 records and S5f's 348 come out as those tiers pinned them |
| V2 the book | over 400 steps the sum of `M Z V` moves by the book's sums, but for 1.1e-11 of what moved in the gas and 1.3e-12 in the box (bar 1e-10); no import; 191 exports, the law's 184 and 7 more |
| V3 the builder | from exact readings of a declared water its boiling pressure comes back within 0.30%, vapour 0.41%, liquid 0.044%, heat of boiling 0.17% (bar 1%); from 20 sets with their scatter within 5.2, 6.1, 2.4 and 1.7% rms from 230 to 290 K (bar 7%) |
| V3 the loop | a form of 50 numbers, from places read as a law's whole pass reads them, gives the line from 325 to 550 K back within 0.55% (bar 2%), and between steam and the liquid it holds 2.8% of a gas's push at 300 kg/m³ |
| V3 the join | the runs' and the row's numbers of a known water give its readings back within 1e-9, and once more with an ice walked near its melting |
| V4 the sheet | six waters; `kernel_s5p.wasm` and `kernel_s5f.wasm` take each file as it is and answer at every element's middle with its own phases; fluid nodes within 8.1e-16 of the function, ties within 3.4e-14 `RT`, middles within 0.112 K, and 0.164 K at twice the `T0` |
| V5 the flow on it | below |

**The flow runs on an own sheet.** Law 3's trial readings make the sheet, 31,852 nodes, and the six: 0.859, 1.147 and
0.043 W/m/K, 2,986, 8,596 and 2,313 J/kg/K. A pool at 265 K half fills a box of 5 composites a side under 3 MPa.

- In the cube's box five faces at 230 K turn the pool to ice, all of it at 127 s. Where ice and liquid stand together
  under the medium they stand within 0.01 K of the functions' 250.15 K.
- In the same box a floor at 300 K makes the pool boil at its top at 448 s, within 0.01 K of the line, 287.67 K at 3
  MPa. Its floor does not boil: it stands under 9.8 MPa, over the critical 6.2. Steam beside liquid is looked for at
  every record, as ice beside liquid is, by the cell's own pressure and not by the one with the flow's shock term.
- In a box a fiftieth as large the floor's layer boils, 13% of it steam at 2.3 s.
- At each of 205 records no read is off the sheet, no amount is refused, and the five ledgers are 0.
- Heat conducts at `f_heat`'s 2.0e10, and at 4.0e8 in the small box, so the seconds are the scene's and not water's.

## `sheet5v` on law 3's trial readings, which no run of this brief holds

| number | law 3 on trial | real water |
|---|---|---|
| critical point | 310.6 ± 2.3 K, 6.2 ± 0.4 MPa | 647.1 K, 22.1 MPa |
| triple point | 250 ± 4 K, 0.53 ± 0.12 MPa | 273.16 K, 0.0006 MPa |
| heat of boiling and of melting there, kJ/mol | 25.9 ± 0.6, 9.1 ± 0.4 | 45.1, 6.0 |
| ice and liquid there, g/cm³ | 0.879 ± 0.004, 0.793 ± 0.010 | 0.917, 1.000 |
| at one atmosphere | ice goes to steam at 228.9 ± 1.0 K, and there is no liquid | the liquid boils at 373.1 K |

Six of its 42 readings stand over 3 errors from the function, four of them of three slabs: the trial's own water is
not of the function's form near its critical point.

**The form also holds a water like the real one.** From the fluid's places read on published water, with the runs'
errors, the critical point is 664 ± 7 K, and the liquid boils at 371.4 ± 2.3 K at one atmosphere. That sheet has
52,651 nodes of the 65,536 that the reader holds, and V4 and V5 are green on it. No committed file holds it.

## The cost

`v_steps` takes 1.007 of `k_steps` (bar 1.02), the median of five processes, 0.994 to 1.009, at 600 molecules and 5.2
ms a step. A sheet takes 0.03 s of processor, V5 2.3 s with V4. W1 to W4 are 1.07 million steps.

## The planted faults

`node plants5v.mjs`, 13 of 13 caught: six in the book, five in the handing, law 3 not laid and a box's density over
its whole length. `node sheetgate5v.mjs --plants`, 15 of 15, at the sheet and its builder. Four of those are caught by
the builder, which refuses to lay the water, and by no bar of the gate. V5's scenes catch none alone.

## Owed

- **The dense ices.** II, III, V, VI and VII. The sheet ends at 60 MPa, and their scenes stay on the published one.
- **The slip.** The flow's 0.35 stays declared. It scales with the flow's cell and not with a molecule.
- **The vapour's conduction**, W3, to a tenth: a longer walk of its column.
- **R3's pressure.** The row's liquid stands between walls that no gauge read. The builder takes it at 1 MPa.

## Not claimed

No match with real water. Between the readings stands a function of a declared form, and its line near the critical
point is the least known: V3's vapour at 290 K is within 8.1%. No box's size is varied, the molecule is rigid and its
atoms are classical. The flow's box, its medium and its factor on heat are declared.
