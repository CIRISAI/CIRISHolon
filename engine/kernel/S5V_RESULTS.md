# S5v results: the machinery that reads the cube's sheet and its flow's numbers from the walk

Built in build mode from its brief, `engine/kernel/briefs/SHEET.md`; no stake. The module
`engine/kernel/kernel_s5v.wasm` (`build_s5v.sh`; 289,129 bytes, 0 imports, 1,388 pages, sha256
`e45f653fe0b78eef0d2f4a51e76068509740f49645c3c098f12dbf34dd761f6f`) is S5y's module with one fragment more, the book
of the push `src_s5v/9v_book5.wat`, and the flow's text with its six numbers handed, `src_s5v/9f_flow5.wat`.

**No number of the cube is handed up by it until the runs stand.** W1 to W4 are not run. The page's cube stands on
published water and on six typed numbers as before. The readings of law 3 below are those of short walks on trial.

## What it does

A chain of four goes from a law to the cube's own sheet. Real water's numbers are printed beside and enter none of it.

1. **`press5v.mjs <unit>`** walks one of 14 units and reads pressures, the vapour's conduction and ice's growth.
   `v_steps` steps the walk and keeps five sums, from which two gauges read one pressure.
2. **`press5v.mjs readings`** joins the units to the row of `ROW.md` in one file, or names what is missing.
3. **`sheet5v`**, an example of the referee, puts one function of 20 numbers through the readings, ties ice to it, and
   writes `sheet5v.bin` and the water's own numbers, each with its error.
4. **`f_law`** hands the flow three conductivities and three heats. `f_begin` lays no box before it.

It reads any law: `build_s5v.sh --law DIR`. `PINS5V_SHAPE.md` lists what a next law gives.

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
| V3 the join | the runs' and the row's numbers of a known water give its readings back within 1e-9 |
| V4 the sheet | six waters; `kernel_s5p.wasm` and `kernel_s5f.wasm` take each file as it is and answer at every element's middle with its own phases; fluid nodes within 8.1e-16 of the function, ties within 3.4e-14 `RT`, middles within 0.112 K, and 0.164 K at twice the `T0` |
| V5 the flow on it | below |

**The flow runs on an own sheet.** Law 3's trial readings make the sheet, 31,852 nodes, and the six: 0.859, 1.147 and
0.043 W/m/K, 2,986, 8,596 and 2,313 J/kg/K. A pool at 265 K half fills a box of 5 composites a side under 3 MPa.

- In the cube's box five faces at 230 K turn the pool to ice, all of it at 127 s. Where ice and liquid stand together
  under the medium they stand within 0.01 K of the functions' 250.15 K.
- In the same box a floor at 300 K makes the pool boil at its top at 448 s, within 0.01 K of the line, 287.67 K at
  3 MPa. Its floor does not boil: it stands under 9.8 MPa, over the critical 6.2. Steam beside liquid is looked for at
  every record, as ice beside liquid is.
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

`v_steps` takes 1.007 of `k_steps` (bar 1.02), the median of five processes, 0.994 to 1.009, at 600 molecules and
5.2 ms a step. A sheet takes 0.03 s of processor, V5 2.3 s with V4. W1 to W4 are 1.07 million steps.

## The planted faults

`node plants5v.mjs`, 13 of 13 caught: six in the book, five in the handing, law 3 not laid and a box's density over
its whole length. `node sheetgate5v.mjs --plants`, 13 of 13, at the sheet and its builder. Four of those are
caught by the builder, which refuses to lay the water, and by no bar of the gate. V5's scenes catch none alone.

## Owed

- **The runs.** W1 to W4 under the joined law, after the row's R1 to R7 under the same law, and then the sheet.
- **The dense ices.** II, III, V, VI and VII. The sheet ends at 60 MPa, and their scenes stay on the published one.
- **The slip.** The flow's 0.35 stays declared. It scales with the flow's cell and not with a molecule.
- **R3's pressure.** The row's liquid stands between walls that no gauge read. The builder takes it at 1 MPa.

## Not claimed

Nothing of real water. Between the readings stands a function of a declared form, and its line near the critical point
is the least known: V3's vapour at 290 K is within 8.1%. No box's size is varied, the molecule is rigid and its atoms
are classical. The flow's box, its medium and its factor on heat are declared.
