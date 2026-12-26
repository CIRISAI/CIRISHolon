# Brief 25: the runs under law 5

Build mode. `ROW.md` reads the six constants of the cube's clock from the walk of the kernel's molecules, and
`SHEET.md` its sheet. Both stand on law 3, whose water has no liquid at one atmosphere. Law 5 is the joined law
(`JOINED.md`), and its water is liquid from under 260 K to a critical point past 600 K. This brief reads the same
numbers from law 5. A number "on trial" was computed outside the tree. This file is edited in place as the runs
teach.

## 1. What it does
- **It reads the row under law 5**, by a program of its own, `row5j.mjs`. `row5y.mjs` stays as law 3's row is read.
- **It reads the push, the slabs, the steam's conduction and ice's growth** by `press5v.mjs`, at places laid for
  this water in one file. The program's own table stands for law 3.
- **It walks by the law's clocks.** Every span is whole beats, and every mean is over whole beats.
- **What it hands up.** `readings.json`, which `sheet5v.rs` takes once `R7` is a number. `row5j.mjs read` is the demo.
- **Not in it**: the sheet, the cube, the nuclei's own motion. No number of water's enters a program.

## 2. Basis and justification

| what the runs stand on | number | where |
|---|---|---|
| the liquid at 260, 300, 350, 400 K and no push | 1.127, 1.088, 1.045, 1.010 g/cm³ | trial, `JOINED.md` |
| the slab's steam at 497 K; it boils at one atmosphere at | 1.9 MPa; 381 K | trial, `JOINED.md` |
| the ice at 240 K; the ice under the liquid at 260 K | 0.894 g/cm³; 2.1 kJ/mol | trial, `JOINED.md` |
| the clouds' own energy, which steam lacks | −1.12 kJ/mol a molecule | `j_own` |
| the far pairs' third look at 10 fs and its bar, J/mol a molecule: ice at 40 K | 0.92 and 0.80 | `clock` |
| the same, the liquid at 250 K; at 500 K | 3.34 and 5.5; 4.39 and 10.7 | `clock` |
| a picosecond of 600 molecules at 2.5 fs, at 5, at a beat of 10 in two steps | 4.8, 2.6, 2.3 s | a full machine |

**The finding.** The liquid takes a beat of 10 fs in two steps, and ice at 40 K takes 5 fs in one. The shorter clock
costs an eighth more than the longer one here, and one clock then serves every unit.

**The arithmetic that sizes it.** At full scale, two layings: 1,900 ps of 600 molecules in the liquid's energies,
1,000 in the boxes, 660 in the slabs, 470 in ice's energies, 900 in the fronts, 600 in the two conductions, 200 in
the lattice: 5,700 ps, four hours of one processor.

## 3. Choices made here
1. **One module has all.** `build_s5v.sh` lays the book over the joined law's fragments. Its walk is
   `kernel_s5j.wasm`'s by bits.
2. **The energy is the whole's potential at a common look and the motion's half a step before it.** For a leapfrog
   the half step's motion is the one that a temperature sets, and `o_level`'s is under it.
3. **The energies of ice and liquid hold the clouds' own energy; a slab's steam is divided by `exp(−own/kT)`**
   (`JOINED.md`, choice 5). A box's push stands as it is read, with `own` beside it.
4. **The fronts are read by the molecules that have four neighbours**, all of ice's and a fifth of the liquid's, and
   the energy's slope stands beside. `T_m` is a number only between a front that grows and one that melts. Else the
   coldest that melts is its bound, `R7` stands open, and the free energies of ice and liquid stand beside.
5. **`c_l` is the slope of a parabola** through six temperatures, at 300 K, and at a conduction's own temperature
   there.
6. **Fewer layings before shorter spans.** An error is the larger of the blocks' and the layings'.
7. **A temperature is the walk's own.** A bath holds the motion between two looks at its `T`, and the walk stands a
   third of the way from there to the motion at the looks. At 5 fs that is `c` of the bath's: 0.9844 ± 0.0003 at 40 K,
   0.9861 ± 0.0001 at 253 K, 0.9924 ± 0.0001 at 746 K, by lines between (`row5j.mjs warm`). The readings hold it, and
   an energy gives up `6k(1 − c)T`.

## 4. Build, precisely
- **B1, the module.** `node row5j.mjs fold DIR`, then `bash build_s5v.sh s5j_runs/row/kernel_row5j.wasm --law DIR`.
- **B2, the clocks.** `row5j.mjs clock` warms four scenes, takes 400 looks at 1.25 fs and `o_pick`'s answer in each:
  ice at 40 K, the liquid at 250 and at 500 K, the one fluid at 750 K. `clock.json` holds the least step and the
  shortest beat. `lay` hands them to `o_beat` before the hold. A block is 2 ps, and a reading ends each second beat,
  or 8 steps.
- **B3, the row.** R1: sides 21.8 to 23.0 Å by 0.3, the parabola through all of them. R2: 40, 80, 160 and 220 K. R3:
  a melt at 500 K, then 500, 440, 380, 320, 280 and 250 K. R4: zones at 345 and 285 K. R5: 225 and 165 K. R6: the
  ends melted at 450 K, then the temperatures of `--fronts`. Two layings; `--layings` names more.
- **B4, the places**, `s5j_runs/press/places5j.json`, by `press5v.mjs --places FILE --law row5j.mjs`. A place's
  temperatures stand as written. `T0` is 650 K. The full pass reads the table of `s5j_runs/press/full`, below. The
  first pass went to 660 K at 0.22 to 0.50 g/cm³, where the walk parts into two fluids.

| g/cm³ | K, in turn | g/cm³ | K, in turn |
|---|---|---|---|
| 0.03 | 750, 660, 580 | 0.65 | 720, 650 |
| 0.10 | 750, 690, 640 | 0.80 | 620, 570 |
| 0.22 | 750, 715, 690 | 0.92 | 560, 500 |
| 0.35 | 750, 715, 690 | 1.02 | 500, 440, 400 |
| 0.50 | 750, 690 | 1.10 | 450, 350, 300 |

  W2: 450, 520, 570 and 610 K. W3: zones at 720 and 560 K. W4: 100, 160 and 220 K. The region goes to 750 K and 100
  MPa, for the cube asks for 600 atm.
- **B5, a pass.** `node row5j.mjs pass [--scale S] [--layings N] [--workers N]` runs every unit, each a process, in
  the order that the sheet needs them. A unit whose file stands is passed over, so a pass that stops goes on.
- **B6, the readings.** `row5j.mjs read`, then `press5v.mjs readings --row DIR --places FILE --law row5j.mjs`.

## 5. Done when

| test, `node row5j.mjs test` | green iff |
|---|---|
| N1 bits | 240 molecules under the book leave the digests that `kernel_s5j.wasm` leaves |
| N2 the clocks | 600 molecules, 1.0 g/cm³, 350 K: the energy and the pressure within 3 errors of clocks of one's |

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| R1 `side*` | 22.2 to 22.6 Å | inside the sides tried | a side is added on that side |
| R2 `c_s` | 0.052 to 0.060 kJ/mol/K | 40 to 80 K within 6% of `6·K_B`; its error under 5% | two more layings |
| R3 `c_l`, 300 K | 0.075 to 0.11 kJ/mol/K | its error under 10% | the same |
| R4 `α_l`; R5 `α_s` | 12 to 20; 60 to 120 Å²/ps | the heats, the halves, the error within a tenth | on to 300 ps |
| R6, R7 `T_m` | 200 to 290 K | growth at one, melting at a higher one; 5 K | a temperature is added on that side |
| R9 `ℓ` | 1.5 to 4 kJ/mol | its error under a tenth | reported as read |
| W1 a push | 60 to 100 MPa at 1.10 g/cm³, 350 K | 4% at 0.03; 1.5 MPa to 0.6, 3 to 0.9, 6 past it | 30 ps more |
| W2 the steam, `own` out | 0.6, 2.5, 6, 11 MPa | the function's line within three errors | they join the fit |
| W3 steam's `κ`; W4 | 0.04 to 0.08 W/m/K; 1 to 2% | a tenth; the spacing in 0.3% | 200 ps more; as read |

**The first pass on `T_m`.** The front melts at 230 K and at 200 K, and at 140, 160 and 180 K none grows past three
errors. The ice's free energy stands 0.9 ± 0.6 kJ/mol over the liquid's at 200 K. `R7` stands open.

**What is not claimed.** A steam between thin and dense lacks a part of the clouds' own energy, and W1's pushes from
0.03 to 0.5 g/cm³ hold that miss: at 0.10 g/cm³ and 690 K it is of the size of `own`'s part in `kT`, 0.2, times the
part of the field that the neighbours fill. Real water's numbers stand beside the results alone.

**The first pass's sheet and cube**, a quarter of each span and one laying: `DELTAS.md` holds them beside real water.
`s5j_runs/press/readings.json` holds the 46 readings. `readings_tied.json` is the same with the ice tied at the bound
of `T_m`, 197.4 K, and the region from 195 K. `sheet5v` lays the sheet from it, 44,645 nodes, and `node cube5.mjs
--water DIR` runs the two cubes on the beats of `kernel_s5h.wasm`.

## 7. Tasks
1. The module, `row5j.mjs`, the test. 2. The first pass. 3. The full pass. 4. The sheet and the cube.
