# Brief 48: the kernel's own water to 60,000 atm, with ices VI and VII

Build mode. The page's own water ends at 691 atm of air. Its scenes "Ice VI" and "Ice VII" show a liquid there, and
real water's cube beside it shows ice. This brief presses the same law's walk to 6.2 GPa, reads the liquid, ice VI and
ice VII, and lays them on the page's sheet. A number "on trial" was computed outside the tree. This file is edited in
place as the build learns.

## 1. What it does

- **It presses the walk.** A slab of the kernel's own waters stands between the walk's two walls. The walls move until
  they push with the pressure that is asked, 0.3 to 6.2 GPa. The law is the page's, digest `0xaa5b41eeeec36cc5`, and
  the walk is the spread one, which holds the nuclei's own motion.
- **It reads three phases.** The liquid gives its density. Ice VI and ice VII give their density and their energy,
  each from two thicknesses, so that the walls' share drops out.
- **It finds where they change into each other.** Ice VII stands beside its own melt at 2.5, 3.5 and 5.07 GPa, and ice
  VI beside its own at 1.0, 1.5 and 2.0 GPa, each at six or more heats. The side that grows tells on which side of the
  melting line the place lies. Those melting places set each ice's free energy against the liquid's, and so against
  each other's.
- **It lays one sheet**, `sheet6b.bin`, from 182 to 750 K and to 7.5 GPa. Under 212.6 MPa the present water stands.
- **What it hands up.** The page's own water takes 60,000 atm of air, and its scenes "Ice VI" and "Ice VII" show those
  ices. The sheet is a file and no text of the kernel changes for it. The cube plays on `kernel_s6c.wasm`, tier S6c
  (`OPEN.md`), whose read lets pressed air into a full cell, for S6a's cube breaks under such air whatever the sheet.
- **Not in it.** Ices II, III and V: their waters are not walked, and the sheet goes from ice Ih or the liquid
  straight to ice VI. Ice VIII, the ordered form that real ice VII takes under some 278 K. The conductivities and
  heats that the flow is handed for ice and liquid stay those of ice Ih and of the liquid at one atmosphere.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| the law: pairs, threes and the field solved in the kernel, no measured number of water in it | digest `0xaa5b41eeeec36cc5` | `S5A_RESULTS.md` |
| the spread walk and its whole energy, `E = V + 3RT + K` | | `KEPT.md`, B7 |
| the present sheet of the same law | walked to 212.6 MPa, 200 to 750 K | `S5E_RESULTS.md` |
| the reader takes ice VI and ice VII | phases 4 and 5 | `PHASES.md`, B3 |
| the walls' energy is in the module's potential | 8.080 kJ/mol against 8.082 by the springs | on trial |
| the module's force is its energy's slope | within 1e-5 of itself on four pushes | on trial |
| ice VII holds under the law from 240 to 430 K, 2.3 to 6.0 GPa | ten rows, 1.541 to 1.729 g/cm³ | `readings6b.mjs` |
| ice VI holds from 240 to 350 K, 0.93 to 2.7 GPa | nine rows, 1.372 to 1.471 g/cm³ | `readings6b.mjs` |
| ice VII beside its melt, by the drift of the energy and of the order | 351.5 ± 8.0 K at 2.5 GPa, 398.6 ± 4.1 at 3.5, 464.5 ± 3.9 at 5.07 | `readings6b.mjs` |
| ice VI beside its melt | 294.0 ± 6.2 K at 1.0 GPa, 310.3 ± 6.1 at 1.5, 323.5 ± 4.2 at 2.0 | `readings6b.mjs` |
| the walled liquid and the present sheet's function carried on, 0.32 to 0.34 GPa | at 360, 440, 540 and 640 K within 1.5% and 1.7 errors; at 300 K the walk is 2.1% lighter, 3.3 of its errors | `readings6b.mjs` |

**On trial before the build.** A first sheet, from 200 K up, played both scenes at 9 and 15 cells a side with nothing
refused. It broke where its air was let go in the cold. Two causes were found, and each has its cure: choice 10 here,
and the read of tier S6c.

## 3. Choices made here

1. **The walls press, the sides are chosen.** The box is periodic to the sides and its sides are fixed for a walk. A
   crystal's sides are set beforehand by a guess of its density. The push on the sides is read as well, and a row
   stands at the mean of its three pushes. What the two pushes differ by moves the volume in second order only.
2. **Two thicknesses.** A crystal of three or five layers of cells and the same crystal stacked twice carry the same
   hydrogens. The difference of the two holds no wall and no face. The liquid too is walked thin and thick.
3. **The hydrogens are drawn by the ice rules** with no net dipole, and a walk of some picoseconds keeps them. Real
   ices VI and VII are disordered in the same way. Ice VII's slabs of five layers cannot be drawn without one: they
   keep the dipole of some 10 waters in 490. It bears at most 0.06 kJ/mol a water, and the two thicknesses do not
   drop it.
4. **The liquid's density is read from the slab's height.** A slab of `N` waters on an area `A` stands `N/(A·density)`
   high, less a thickness that the walls hide. That thickness is one smooth function of pressure and heat over all
   liquid walks, thin and thick, and it is fitted together with the liquid's volume. The density in the slab's middle
   half is read beside it, with an error of 1.2% for the layers that a wall sets up.
5. **The liquid's energy is a check.** Its volume sets the function, and the energy follows from it.
6. **Fronts for both ices.** An error of 10 K in a melting place is one of some 0.2 kJ/mol between the phases. All
   fronts of one ice are read together, by the drift of the crystal's order and by the drift of the energy, with one
   law of growth: `rate = −A(p)·exp(−Q(1/T − 1/Tm))·(1 − exp(s(T − Tm)/T))`, `Tm` a number a pressure, `Q` one number,
   `s` set at 2 and moved to 1.5 and 3 to see what it carries. Ice VI grows slowly beside its melt, and in the first
   picoseconds the melt itself still settles, which the energy reads as growth. So each of its fronts is walked 30 to
   36 ps further with fresh speeds, and a place is read from both stretches together.
7. **A count of the free energies was tried first and is too coarse.** It is
   `F = U₀ + F_springs − T∫(U − U₀ − U_springs)/T² dT`, the integral over classical walks at 75, 150, 225 and 300 K
   between the same held walls, with the nuclei's share of `KEPT.md`. At 300 K and 2.3 GPa it leaves ice VI less ice
   VII at −1.0 ± 1.2 kJ/mol: walks of 5 ps between held walls still drift, for a slab's faces settle slowly. It stands
   as a check of the fronts, no more.
8. **The page's own water keeps its present function under 212.6 MPa** to the bit in what its reader reads there, but
   for the rows and nodes that the new lines move.
9. **What is laid past the walks is said.** From 6.2 to 7.5 GPa and from 640 to 750 K at high pressure the functions
   are carried on. The slider ends at 60,000 atm, 6.08 GPa.
10. **The sheet begins colder than any face.** The slider ends at 205 K, and the rows go on to 182 K, the coldest at
   which the liquid's function is sound. No walk stands under 200 K, and the functions are carried on there as well.
   The rows are for spray. Where 60,000 atm of air are let go over cold ice, ice VII turns to ice VI and swells by a
   tenth within a fraction of a second. Thin spray flies up at 100 m/s and cools in a tick by more than the page's
   cold guard gives back. On trial, a sheet that ends at 200 K leaves that read without an answer, and the cube stops,
   on S6c's kernel as on S6a's.
11. **The slider ends 1.4 GPa under the sheet's end.** Water that closes on a wall under 6.08 GPa of air adds up to
   some 1.4 GPa of its own. Published water's sheet ends at 6.5 GPa, 0.4 GPa over 60,000 atm, and its cube breaks in a
   hard slosh there. So the page's published water ends at 50,000 atm.

## 4. Build, precisely

- **P1, the units.** `press6b.mjs UNIT [--out DIR]` walks one unit and writes `UNIT.json`. The module is
  `kernel_s5a.wasm`'s law laid into `water_runs/sheet/kernel_row5e.wasm` by `law5e.mjs lay`, whose sha256 is
  `78f55aabf1a8106720aff1aef6fe1f361145e42d80b8b43edbccbf3484ed6c18`. The walls are springs of 300 kJ/mol/Å² on a
  water's centre of mass; every 25 fs the gap closes or opens by a tenth of what the push misses, over a stiffness of
  the phase. A crystal is warmed at 1 fs through 50, 150 and 300 K, then settles. The spread walk goes at 5 fs. Only
  that module keeps the sums behind an ice's energy, so the ices walk on it and every other unit on `kernel_s5a.wasm`.
  A liquid is walked in two stages: 6 ps more with a gentler steering, for the first one's moved the walls of a thick
  slab by more than its touching waters give back, and its push swung from one look to the next. The first stage's
  liquids are kept as starts and give no reading. Ice VI's fronts have the gentler steering in both stages.

| unit | what | sizes | read over |
|---|---|---|---|
| `front:T:p:seed` | ice VII with its upper half molten | 7 × 7 × 12 cells, 1,176 waters | 12 to 14 ps |
| `liquid:T:p:n` | the crystal molten at 1,500 K, settled 3 ps, 6 ps at 360 K and under | 588 and 1,176 waters | 8 to 12 ps |
| `ice:vii:T:p:n` | ice VII, `n` = 1 or 2 stacks of 5 layers of 7 × 7 cells | 490 and 980 waters | 6 ps |
| `ice:vi:T:p:n` | ice VI, `n` = 1 or 2 stacks of 3 layers of 4 × 4 cells | 480 and 960 waters | 6 ps |
| `front6:T:p:seed` | ice VI with its upper half molten | 4 × 4 × 6 cells, 960 waters | 10 to 16 ps, or 30 to 36 ps at once |
| `on:T:p:n` | a liquid further, from its own places | as its first stage | 6 ps, the first 0.7 left out |
| `on6:T:p:seed` | a front of ice VI further, fresh speeds | as its first stage | 30 ps, the first 0.3 left out |

- **P2, the readings.** `readings6b.mjs [DIR] --out FILE` forms `pressed.json` of the kept units: the liquid's rows,
  by `liquid6b.mjs`, the ices' rows by the difference of two thicknesses, and the ties: the melting places of each ice
  by its fronts, with their errors. No number of it is laid by hand.
- **P3, the functions.** Over the join `pj` = 212.6 MPa the liquid stands by
  `v(p, T) = v5(p, T) − vj(T)·(C2 y² + C3 y³)`, `y = ln(1 + (p − pj)/1 GPa)`. `v5` is the present function's own
  volume, carried on over the join, `vj` its volume there, and `C2`, `C3` are short polynomials in `T0/T` that may be
  none. So the volume, its slope, the energy and the entropy pass the join by themselves. An ice stands about its own
  middle `(Tr, pr)` by a volume, a growth, a stiffness that rises with pressure, an energy and a heat. The forms stand
  in `fluid6b.rs`' head.
- **P4, the sheet.** `sheet6b READINGS.json PRESSED.json [--out DIR]` lays on every row the phase of the least free
  energy, in the order steam, ice Ih, liquid, ice VI, ice VII. Every place where three phases meet, and every line
  that leaves by the top, is a row. `pressed.json` names the coldest row that may be asked, and the rows begin at the
  coldest sound one from there. The file is `HSHEET05`, and `p_boot` takes it.
- **P5, the gate.** `sheetgate6b.mjs [--plants]`, part 5's P1 to P7 in its own arithmetic.
- **P6, the page.** `live5h/waters.mjs` reads the new sheet; `own-scenes.js` plays Ice VI and Ice VII in the own
  water; the numbers side by side gain the pressed rows; the smoke test, the browser test and the falls stand on both
  waters.

## 5. Done when

| test | green iff |
|---|---|
| P1 the functions | the gate forms each phase's free energy from `sheet6b.json`'s numbers; its slopes equal the nodes' and the lines' `v`, `s` and `u` within 1e-6 of themselves at 500 places a phase |
| P2 the join | volume, energy and entropy have no step at the join: 1e-9 of themselves; the stiffness 1e-6; at 40 temperatures |
| P3 the older water stands | at 4,000 places under the join the reader gives on the new sheet what it gives on the present one: 0.24 K, twice the present sheet's own distance in pressure, the same phase but within a hair of a line |
| P4 the lines | on each line the two free energies are equal and its slope is the steps' ratio; where three phases meet three are equal |
| P5 the file | `p_boot` takes it; no hole, no fold; in the middle of every element 0.24 K and 0.5% of the pressure or 0.2 MPa |
| P6 the phases | at 2,000 places the reader's phase is the one of the least free energy, but within a hair of a line |
| P7 the readings | every row within 3 of its errors, the ties within 2 |
| P8 a unit again | `press6b.mjs` gives one unit of each kind by the bits of its kept file |
| P9 the cube, on S6c's module | the own water at 15 a side plays the page's Ice VI and Ice VII past their last step with nothing refused and no read off the sheet, and ends with the ice it is named for |
| P10 let go in the cold, on S6c's module | every face at 205 K, and again at 220 K, under 60,000 atm for 40 s of the cube's time, then under 25,000 atm for 12 s, then under 1 atm for 16 s, at 9 a side: nothing refused, no read off the sheet |

**P7 stands red** on three readings. The gate holds them by name and size, so that a fourth, or a worse one, is told
apart: `S6B_RESULTS.md` says which and why. No bar was moved for them.

**Planted faults**, one edit each: the join's slope left out; an ice's entropy from the wrong side of its tie; two
ices exchanged; a triangle's corners exchanged; one meeting not made a row; the join's pressure left out of `y`; an
ice's warmth with its sign turned; ice VII written as ice VI.

## 6. First measurements

| number | bar | if it is missed |
|---|---|---|
| FP1 ice VII's density at 300 K and 5.07 GPa beside X-rays' fit | none; it is told | |
| FP2 ice VII's melting at 2.5 and 5.07 GPa beside the measured line | an error of 10 K | more fronts |
| FP3 one tie of ice VII against the others: tied at one pressure alone, the functions give the melting place at the two others | 20 K | the liquid's function is read again, for it carries the difference |
| FP4 ice VI's melting at 1.0, 1.5 and 2.0 GPa | an error of 10 K | more fronts |
| FP5 the cube's scenes, both ices | P9 | the sheet's rows and columns |

**What is not claimed.** The law was formed on pairs and threes of waters as the liquid and ice Ih hold them. In ice
VII a water has eight neighbours at one distance, and four of them share no bond with it. The law's error on such
pairs is not read here. Ice VI's growth beside its melt shows in the energy and not in the order, so the cold side of
its melting places rests on the energy and on the law of growth. Every walk is some picoseconds long and holds a
thousand waters. No measured number of a pressed water enters a walk, a fit or a bar.

## 7. Tasks

Task 1: the units' host and the lists. 2: the walks. 3: the builder and its gate. 4: the readings, FP1 to FP4. 5: the
sheet and P1 to P7. 6: the page, P9, P10, the pictures. 7: the results, the register, the statements.
