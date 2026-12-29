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
- **It finds where they change into each other.** An ice stands between two layers of its own melt, ice VII at 2.5,
  3.5 and 5.07 GPa and ice VI at 1.0, 1.5 and 2.0 GPa, each at eight temperatures or more. Whether the ice grows or
  melts tells on which side of the melting line the place lies. Those melting places set each ice's free energy
  against the liquid's, and so against each other's.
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
| ice VII between its melt, by the drifts of its order and its energy | none at 2.5 GPa, 401.6 ± 6.7 K at 3.5, 486.4 ± 1.8 at 5.07; its ties stand at 409.2 ± 9.8 and 489.8 ± 5.5 (part 8) | `readings6b.mjs` |
| ice VI between its melt | 298.0 ± 13.1 K at 1.0 GPa, 323.8 ± 5.4 at 1.5, 346.5 ± 3.8 at 2.0 | `readings6b.mjs` |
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
6. **An ice between two layers of its melt, for both ices.** An error of 10 K in a melting place is one of some 0.2
   kJ/mol between the phases. The middle ten layers of ice VII, or three cells of ice VI, are held while the rest
   melts, and then let go: a core. It touches no wall, and both of its faces are fronts. Its two melts are 17 to 19 Å
   thick. All thick cores of one ice are read together, by the drift of the crystal's order and by the drift of the
   energy, with one law of growth: the order moves by `A(p)·exp(−Q(1/T − 1/Tm))·(1 − exp(s(T − Tm)/T))` a ps, and the
   energy by `−C` times that. `Tm` and `A` are a number a pressure, `Q` and `C` one number an ice, and `s` is set at 2
   and moved to 1.5 and 3 to see what it carries. Part 8 has the whole rule. The first form of this choice read
   fronts, a crystal on a wall under its own melt, and the second read cores with melts of 12 Å. Both read ice VII too
   cold. Part 8 says why, and what was changed after which numbers had been seen.
7. **A count of the free energies was tried first and is too coarse.** It is
   `F = U₀ + F_springs − T∫(U − U₀ − U_springs)/T² dT`, the integral over classical walks at 75, 150, 225 and 300 K
   between the same held walls, with the nuclei's share of `KEPT.md`. At 300 K and 2.3 GPa it leaves ice VI less ice
   VII at −1.0 ± 1.2 kJ/mol: walks of 5 ps between held walls still drift, for a slab's faces settle slowly. It stands
   as a check of the cores, no more.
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
  liquids are kept as starts and give no reading. Ice VI's fronts and all cores have the gentler steering in both
  stages. It holds a core of ice VII some 0.07 GPa over the push that is asked, and part 8 says how that is read.

| unit | what | sizes | read over |
|---|---|---|---|
| `front:T:p:seed` | ice VII with its upper half molten | 7 × 7 × 12 cells, 1,176 waters | 12 to 14 ps |
| `liquid:T:p:n` | the crystal molten at 1,500 K, settled 3 ps, 6 ps at 360 K and under | 588 and 1,176 waters | 8 to 12 ps |
| `ice:vii:T:p:n` | ice VII, `n` = 1 or 2 stacks of 5 layers of 7 × 7 cells | 490 and 980 waters | 6 ps |
| `ice:vi:T:p:n` | ice VI, `n` = 1 or 2 stacks of 3 layers of 4 × 4 cells | 480 and 960 waters | 6 ps |
| `front6:T:p:seed` | ice VI with its upper half molten | 4 × 4 × 6 cells, 960 waters | 10 to 16 ps, or 30 to 36 ps at once |
| `on:T:p:n` | a liquid further, from its own places | as its first stage | 6 ps, the first 0.7 left out |
| `on6:T:p:seed` | a front of ice VI further, fresh speeds | as its first stage | 30 ps, the first 0.3 left out |
| `core:T:p:seed` | ice VII between two layers of its melt | 7 × 7 × 12 cells, 1,176 waters | 16 ps |
| `core6:T:p:seed` | ice VI between two layers of its melt | 4 × 4 × 7 cells, 1,120 waters | 40 ps |
| `oncore:T:p:seed` | a core of ice VII further, fresh speeds | as its first stage | 24 ps, the first 0.6 left out |
| `oncore6:T:p:seed` | a core of ice VI further, fresh speeds | as its first stage | 60 ps, the first 0.6 left out |
| `thick:T:p:seed` | ice VII between two thicker layers of its melt | 6 × 6 × 16 cells, 1,152 waters | 16 ps |
| `thick6:T:p:seed` | ice VI the same, its cells turned in the box | 13 × 9 cells, 1,170 waters | 40 ps |
| `onthick:T:p:seed`, `onthick6:…` | a thick core further, fresh speeds | as its first stage | 24 and 60 ps, the first 0.6 left out |
| `size:T:p:seed` | 8 to 18 layers of ice VII between melts of 8 to 29 Å; its line has the part that is held | 6, 7 or 8 cells wide, 648 to 1,152 waters | 16 ps |
| `onsize:T:p:seed` | such a core further, fresh speeds | as its first stage | 24 ps, the first 0.6 left out |

- **P2, the readings.** `readings6b.mjs [DIR] --out FILE` forms `pressed.json` of the kept units: the liquid's rows,
  by `liquid6b.mjs`, the ices' rows by the difference of two thicknesses, and the ties: the melting places of each ice
  by its thick cores, with their errors. The fronts and all other cores are read beside them, as checks, and ice VII's
  cores of eighteen layers say whether its ties stand over that (part 8). No number of it is laid by hand.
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

**P7 stands red** on two readings. The gate holds them by name and size, so that another, or a worse one, is told
apart: `S6B_RESULTS.md` says which and why. No bar was moved for them.

**Planted faults**, one edit each: the join's slope left out; `y` in place of `y²`; the join's pressure left out of
`y`; the correction without the volume at the join; an ice's work without its pressure's start; an ice's entropy from
the wrong side of its tie; two ices exchanged; a triangle's corners exchanged; one meeting not made a row; an ice's
warmth with its sign turned; ice VII written as ice VI; no row laid for a triangle's middle; a line's table that ends
early.

## 6. First measurements

| number | bar | if it is missed |
|---|---|---|
| FP1 ice VII's density at 300 K and 5.07 GPa beside X-rays' fit | none; it is told | |
| FP2 ice VII's melting at 2.5 and 5.07 GPa beside the measured line | an error of 10 K | more cores |
| FP3 one tie of ice VII against the other: tied at one pressure alone, the functions give the melting place at the other | 20 K | the liquid's function is read again, for it carries the difference |
| FP4 ice VI's melting at 1.0, 1.5 and 2.0 GPa | an error of 10 K | more cores |
| FP5 the cube's scenes, both ices | P9 | the sheet's rows and columns |

**What is not claimed.** The law was formed on pairs and threes of waters as the liquid and ice Ih hold them. In ice
VII a water has eight neighbours at one distance, and four of them share no bond with it. The law's error on such
pairs is not read here. Ice VI hardly grows or melts under 300 K, so its place at 1.0 GPa rests on the warmer cores
and on the law of growth. Every walk is some tens of picoseconds long and holds a thousand waters. No measured number
of a pressed water enters a walk, a fit or a bar.

## 7. Tasks

Task 1: the units' host and the lists. 2: the walks. 3: the builder and its gate. 4: the readings, FP1 to FP4. 5: the
sheet and P1 to P7. 6: the page, P9, P10, the pictures. 7: the results, the register, the statements.

## 8. How the melting places are read, and what was changed

**What was wrong first.** The first reading took the melting places from 63 fronts whose crystal half stands on a wall
of the walk, by the drift of the order of the whole slab and of the energy. But a wall takes order from the crystal's
lowest layers at every temperature. In all 63 the order falls in the four slices on the wall, under the melting line
too, where the face to the melt grows. So both ices' places came out too cold. This was found after the numbers had
been set beside the measured ones, while the cause of the cold melting was looked for. No measured number enters the
new reading.

**What was wrong next.** The cores that took the fronts' place had two thin melts, of some 12 Å each. Their ice VII
melted sooner than ice VII between melts of 19 Å. This was found by a check of size. The older fronts, read by their
melt's side alone, stood warmer than those cores, and the check was set for that reason.

**The rule**, written down before a row of the cores was read:

- The places come from the cores alone, since the check of size below from the thick ones. The fronts stay in the
  tree. Four of them still give rows of the liquid, and all are read as a check.
- The order of a row is ten times the mean of its 24 slices over the row's twenty looks. A crystal as laid has 1 a
  slice in ice VII and 0.74 in ice VI.
- The order is read from 2 ps on. The drifts of the order and of the energy go through one fit, each by its own error,
  with a scatter of 0.07 a walk between two walks of one place.
- A core whose crystal melts whole is read up to the row that keeps less than a quarter of its first surplus of order.
- An error is the larger of two: the slopes', widened by the root of chi2 over its count where that is over 1, and the
  one of 200 drawings of the walks again.

**What was changed while they walked**, each change written down with its hour, 2026-12-29 UTC, and with what had been
seen:

- 14:29, after one look at the first 4 to 13 ps of 32 walks. A melt settles for up to 10 ps after its 1,500 K, and its
  energy reads that as growth: the kept liquids say so with no ice in them. The energy counts from the eleventh ps on.
  The two halves of a slab and the older fronts are read by their order alone, at the cores' own `Q`.
- 14:50, with 13 walks ended. Their errors were still over the bar of 10 K at two places. Every core with ice left is
  walked on from its last places, whatever it says: 24 ps for ice VII, 60 for ice VI. A walk's drift is the mean of
  its two stretches', each by its own error. The first row's energy of a second stage is left out, for the spread
  begins anew there: in the 66 older second stages it lies 0.13 to 0.15 kJ/mol low, and the next row no more.
- 14:56, with 14 walks ended. "Molten whole" had been an order under 1.5, from places drawn at random. A pressed melt
  beside an ice has 1.4 to 1.7 at the ice's own wave. The bound is 2 for both ices.
- 15:10, with 40 first stages ended. The speed of growth at 1.0 GPa stood at the fit's lower bound, and its place had
  no error by the slopes. The bound of `ln A` went from −6 to −9, and a number that stands at its bound is held there
  and left out of the inverse.
- 15:21, with 41 ended. Three cores at 5.07 GPa and 490, 500 and 510 K had stopped after 12, 15 and 14 ps of 16: a
  molecule of the melt had more than the 320 partners that the pass has room for. They are units of that length, and
  those with ice left are walked on. A second stage that stops so is read where it has 10 rows or more, as the one at
  460 K has, with 18 of 24.
- 15:47, with all first stages ended and 30 of 44 second ones. The fronts by their melt's side alone stood warmer than
  the cores of ice VII at every pressure, by 2.2, 2.0 and 1.8 joint errors. So a check of size was set: cores of ice
  VII with eleven layers of melt on either side in place of seven. What was to follow was written down with it. Within
  two joint errors at all three pressures, and with faces no slower, the thin cores stay. Warmer by more than two at a
  pressure, no tie is laid from the thin cores, and thick cores of both ices take their place at all six places, by
  the same rule and under the same bars. In between, the thick ones are walked further.
- 16:01 and 16:15, after a look at the first 3 to 8 ps of 18 thick cores, and then at their whole first stages: 20
  more of ice VII, 24 of ice VI, and a second stage for each that has ice left. Ice VI's box is turned by its crystal,
  three cells along one axis and two along the other, for the module lays 1,200 waters at the most, and no box as
  narrow as three cells of ice VI.
- 16:32, before a row of ice VI's thick cores was fetched. A third of their height is ice at the start, where the thin
  ones have 0.42, so their order begins at 2.6. "Molten whole" is an order under 1.65 for them.
- 16:40, with 18 thick cores of ice VII whole and 16 more in their second stage. They read some 13 K warmer than the
  thin ones at the two upper pressures. So 16 cores with melts of 8 Å were set, to say what a melt of 19 Å still takes
  off. They lay no tie.
- 17:03, the check of size, read once, on 34 thick cores and the 24 thin ones. Thick less thin stood at −0.7, 1.3 and
  2.6 joint errors at 2.5, 3.5 and 5.07 GPa, and a thick core's face melted slower by 0.06 ± 0.02, 0.11 ± 0.03 and
  0.14 ± 0.03 Å a ps. So no tie is laid from the thin cores, and the thick ones of both ices take their place. The
  check had a fault of its own: the thin cores' box is 7 cells wide and the thick ones' is 6, so it had changed two
  things at once. Two sets were ordered to part them, with what was to follow: 16 cores with the thin cores' melts in
  the thick ones' box, and 16 whose ice is set low in its box, with 8 Å of melt under it and 29 over it. A step of the
  width past two of its errors comes off the thick cores' places. A face that melts slower under 29 Å than under 19 Å,
  by more than two errors, moves ice VII's ties to a law of the melt's thickness.
- 17:19, before either of those sets was read. The walls push the cores of ice VII some 0.05 GPa harder than is asked,
  and the places had been told as if the asked push were kept. A walk now has the place of its own mean push, along 45
  K a GPa in ice VII and 55 in ice VI, the slopes of the sheet's lines. It lowers ice VII's places by some 2 K and ice
  VI's by 1, away from the measured ones.
- 17:25 and 17:27, after a look at the first 11 to 15 ps of the cores with the thin melts in the narrower box. They
  melted later than the thin cores, by 3.9 errors, as if the box's width had made the whole step. So 32 cores more
  were ordered, 7 and 8 cells wide with melts of 8 Å, and the step of the width is read as the mean over both melts.
- 17:29, after a look at the thick cores at 2.5 GPa. They stand still up to 350 K and melt from 355 K on, and none
  grows. The law of growth carried their place to 268 K, 67 K under the coldest that was walked. A place that the law
  puts more than 10 K outside the temperatures walked at its push is none, and no tie is laid there. FP3 then goes
  between the two places of ice VII that are left. The sheet's own line is held against the cores at 2.5 GPa: each
  that melts by more than two of its errors lies over it, and none that lies over it by more than 20 K stands still.
- 17:54, 17:59 and 19:00, each of those sets read whole. The step seen at 17:25 was gone. A face's speed is counted
  over nought where the ice grows, and every step is the mean over pairs of like temperature. Between boxes of 6 and
  of 7 cells it was read twice, and the two sets of a pair differ in nothing else. The speed stands 0.002 ± 0.007 Å a
  ps lower in the narrower one, over 32 pairs: 0.019 ± 0.013 higher under 12 Å of melt and 0.011 ± 0.009 lower under
  8. Each of these steps is within two of its errors. Under 29 Å of melt a face stands 0.026 ± 0.025 Å a ps lower than
  under 19 Å, over 16 pairs. So the width is cleared between 6 and 7 cells, and 19 Å of melt are enough.
- 18:31, with all but four of those cores whole. The boxes of 8 cells stood apart from those of 7, by 0.043 ± 0.009 Å
  a ps, 4.6 errors. The step sat in the four warmest of sixteen places, whose ice had melted through. A box of 8 cells
  has room for eight layers of ice and not for ten, so this set too had changed two things at once. 32 cores more were
  ordered, with what was to follow: 16 of eight layers in a box of 6 cells, and 16 of eighteen layers between the thin
  cores' melts. If an ice of eighteen layers melts later than one of ten by more than two errors, the thick cores'
  places at 3.5 and 5.07 GPa are laid higher, by what its places stand over those of ten layers. Any other outcome is
  told and moves nothing.
- 19:34, both sets read whole. Between 6 and 8 cells, with an ice of eight layers in both, a face's speed stands 0.001
  ± 0.009 Å a ps lower in the narrower one, over 16 pairs. That step is within two of its errors too. An ice of eight
  layers beside one of ten, each between 8 Å of melt: the speed of a face of the thicker one stands 0.029 ± 0.009 Å a
  ps higher, 3.4 errors over 16 pairs, and 0.013 ± 0.009 higher over the 12 with ice left in both. An ice of eighteen
  beside one of ten, each between 12 Å: the thicker one's stands 0.040 ± 0.014 Å a ps higher, 2.8 errors over 16
  pairs, and 0.004 ± 0.017 higher over the 8 with ice left in both. So these steps come of the cores that melt
  through. While an ice stands, its thickness shows no step past two errors. The ties of ice VII at 3.5 and 5.07 GPa
  are laid over the thick cores' own places. The law of growth goes through the cores that melt through as well, so an
  ice of ten layers may set its place too low. Each tie is laid higher by what the place of the ice of eighteen layers
  stands over that of the ice of ten, +7.6 ± 7.2 and +3.4 ± 5.2 K, and the three errors are joined. So the ties are
  409.2 ± 9.8 and 489.8 ± 5.5 K. The shift may be more than the thick cores need: they hold to their one law of
  growth, with a chi2 of 66 for 68, and the ice of ten layers under 12 Å does not, with 76 for 24.

**Five bars**, set with the rule: an error of 10 K or less at every place; the lower and the upper half of the slab,
each by itself, within two joint errors; the fronts by their melt's side alone (slices 4 to 9) within two joint errors
of the cores; FP3; P7. None was moved. `S6B_RESULTS.md` says how each came out, and what the rule gives as it was
first written.
