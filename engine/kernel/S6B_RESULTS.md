# S6b results: the pressed sheet, the page's own water to 60,000 atm with ices VI and VII

Built in build mode from its brief, `engine/kernel/briefs/PRESSED.md`, Brief 48; no stake. The law is tier S5a's,
digest `aa5b41eeeec36cc5`. The ices walk on that law laid into S5e's module, sha256
`78f55aabf1a8106720aff1aef6fe1f361145e42d80b8b43edbccbf3484ed6c18`, and every other unit on `kernel_s5a.wasm`. The
builder is `engine/crates/holon-kernel-ref/examples/sheet6b.rs` with `src/water5/fluid6b.rs`. The sheet is a file and
changes no text of the kernel. The cube plays it on `kernel_s6c.wasm`, tier S6c (`S6C_RESULTS.md`).

## The finding

**Pressed between the walk's own two walls, this law's water turns to ice VI and to ice VII, and no measured weight,
heat or push is in it.** At 300 K and 5.07 GPa its ice VII weighs 1.690 ± 0.001 g/cm³, where X-rays read 1.716, and it
melts there at 469 ± 3 K, where measurements have 510. Its liquid stays within 1.0% of the reference equation of real
water up to 1 GPa. So the liquid is right under pressure, ice VII is 1 to 3% too light, and both ices melt too cold:
ice VII by 41 K at that pressure, ice VI by 15 to 22 K.

| | real water, measured | the page's real water | this sheet |
|---|---|---|---|
| the liquid at 300 K and 0.3 GPa, g/cm³ | 1.100 | 1.100 | 1.105 |
| at 300 K and 0.5 GPa | 1.149 | 1.148 | 1.146 |
| at 300 K and 0.7 GPa | 1.188 | 1.188 | 1.181 |
| at 360 K and 1.2 GPa | 1.236 | 1.236 | 1.225 |
| at 440 K and 1.0 GPa | 1.169 | 1.169 | 1.163 |
| at 640 K and 1.0 GPa | 1.072 | 1.072 | 1.077 |
| at 740 K and 0.7 GPa | 0.954 | 0.954 | 0.962 |
| at 440 K and 2.2 GPa | | 1.312 | 1.304 |
| at 540 K and 5.07 GPa | | 1.477 | 1.484 |
| at 640 K and 5.07 GPa | | 1.449 | 1.457 |
| ice VI at 300 K and 1.5 GPa | 1.389 | 1.389 | 1.396 |
| at 300 K and 2.0 GPa | 1.422 | 1.422 | 1.429 ± 0.001 |
| ice VII at 300 K and 3.5 GPa | 1.647 | 1.563 | 1.611 |
| at 300 K and 5.07 GPa | 1.716 | 1.641 | 1.690 ± 0.001 |
| at 300 K and 6.08 GPa | 1.756 | 1.687 | 1.736 |
| at 440 K and 5.07 GPa | 1.685 | 1.595 | 1.656 |
| ice VI melts at 1.0 GPa, K | 300 | 301 | 278 ± 3 |
| at 1.5 GPa | 327 | 327 | 308 ± 3 |
| at 2.0 GPa | 347 | 347 | 332 ± 3 |
| ice VII melts at 3.5 GPa, K | 448 | 457 | 397 |
| at 5.07 GPa | 510 | 539 | 469 ± 3 |
| the liquid turns to ice VI at 305 K, GPa | | 1.07 | 1.44 ± 0.06 |
| ice VI turns to ice VII at 300 K, GPa | | 2.13 | 2.96 ± 0.11 |

**Real water, measured**, is of published fits. The liquid is of the reference equation IAPWS-95 as CoolProp 8.2.0
holds it. Ice VI's melting is of the international equation of 2011, formed here of its own numbers. That library
starts the curve of ice VI at 623.4 MPa, where the release has 632.4, and so reads it 1 K too warm. Ice VI's weight is
of Journaux and others, 2020, which is also the page's. Ice VII at 300 K is the X-ray fit of Frank, Fei and Hu, 2004,
warmed by the heat expansion of Lai and others, 2023, and its melting is the first of these. Both were read as papers
that quote them print them. A cell is empty where no such value was read. **The page's real water** has ice VII by
French and Redmer, 2015. That is a computer model for hot and dense ice. It is 4 to 5% lighter than the X-rays at 300
K, and the melting is its own (`briefs/PHASES.md`).

**What misses, and what fits:**

- **Ice VII melts too cold, the largest miss.** The sheet has it 51 K too cold at 3.5 GPa and 41 K at 5.07. The fronts
  alone read 399 ± 4 and 465 ± 4 K there.
- **Ice VI melts too cold as well**, by 22, 19 and 15 K at 1.0, 1.5 and 2.0 GPa. The fronts alone read 294 ± 6, 310 ±
  6 and 324 ± 4 K, which are 6, 17 and 24 K too cold.
- **Ice VI holds too long.** At 300 K it gives way to ice VII at 2.96 GPa, and the page's real water does so at 2.13.
  So at 300 K and 2.5 GPa the sheet still has ice VI, at 1.459 g/cm³, where real water is ice VII at 1.60.
- **Ice VII is too light**, by 3.0, 2.5, 1.1 and 1.2% at 300 K and 2.3, 3.4, 4.9 and 5.9 GPa, each a row of the walks
  beside the X-ray fit.
- **Ice VI's weight fits**, within 0.5% at 300 K.
- **The liquid fits.** From 0.21 to 1.0 GPa and 300 to 740 K it stands within 0.5% of the reference equation in the
  mean square and within 1.0% everywhere. Over 1 GPa it stands within 0.6% of the page's real water.
- **The present sheet's function, carried on far past its walks, was nearly right.** It was fitted under 212.6 MPa.
  Beside the 46 pressed liquids it is 0.7% off in the mean square, and 43 of them stand within 1.5%. The largest miss
  is 2.1%, at 300 K and 0.33 GPa.

**What the misses point at.** In ice VII a water has eight neighbours at one distance, near 2.85 Å, and shares no bond
with four of them. The law's map was formed on pairs and threes of the liquid near one atmosphere, and it carries such
places on. About 1 kJ/mol a molecule between ice VII and its melt would close the gap in its melting. Three parts of
the law were read anew at places of these walks (on trial, not in the tree):

- the pairs and the threes under 4 Å, solved again at 336 places of the pressed walks, bind less than the law by 0.90
  ± 0.28 kJ/mol a molecule in ice VII and by 0.25 ± 0.41 in its melt;
- the answer of a water's own bonds to the push of its neighbours binds less than the law's line by 0.33 ± 0.05 in ice
  VII and by 0.22 ± 0.06 in its melt.

Between ice VII and its melt the first comes to 0.7 ± 0.5 kJ/mol and the second to 0.11 ± 0.07, both the wrong way. So
neither closes the gap. Sets of fifteen waters, the ice's nuclei and the fronts' own reading are not yet read.

## What it does

**It presses the walk.** A slab of 480 to 1,176 waters stands between the two walls that the walk has had since S5.
The walls are springs, 300 kJ/mol/Å² here, and they move until they push with the pressure that is asked, 0.3 to 6.2
GPa. The sides of the box are fixed, and the push on them is read by twins of the box stretched by 0.2%.

**It reads three phases.** 214 walks, 2,702 ps together, give 46 weights of the liquid, 9 weights and 9 energies of
ice VI, and 10 of each of ice VII. An ice's row is the difference of two thicknesses, so no face and no wall is in it.
A liquid's weight is read from the height of its slab, less a thickness that the walls hide, one smooth function over
all walks. It is the smoother reading, for a wall sets the first layers of a liquid in order, and the slab's middle
half still feels them by some 1%.

**It finds the melting by fronts.** The upper half of a crystal is melted, and the two stand side by side. Where the
crystal's order grows and the energy falls the place lies under the melting line. Ice VII has 29 such fronts and ice
VI 34, each at three pressures. One law of growth goes through all fronts of an ice, and its zeros are the melting
places.

| | read by the fronts, K | the sheet, K | errors apart |
|---|---|---|---|
| ice VI at 1.0 GPa | 294.0 ± 6.2 | 278.2 | −2.5 |
| at 1.5 GPa | 310.3 ± 6.1 | 308.0 | −0.4 |
| at 2.0 GPa | 323.5 ± 4.2 | 331.9 | 2.0 |
| ice VII at 2.5 GPa | 351.5 ± 8.0 | 335.5 | −2.0 |
| at 3.5 GPa | 398.6 ± 4.1 | 397.1 | −0.4 |
| at 5.07 GPa | 464.5 ± 3.9 | 469.4 | 1.3 |

**It lays one sheet.** `sheet6b.bin` has 62,268 nodes and 62,050 elements, 4,226,392 bytes, from 182 to 750 K and to
7.5 GPa. Under 212.6 MPa it is the present sheet's function. Over that stands the same function with one number more,
0.00153, on the square of `ln(1 + (p − p_j)/1 GPa)`, so it begins with no step in volume, stiffness, energy or
entropy. An ice's free energy is a function of its own, tied to the liquid's by the melting places. It is fitted to
that ice's weights and energies at once. On every row the least free energy has the place.

| three phases meet | temperature, K | pressure |
|---|---|---|
| steam, the liquid and ice Ih | 268.57 ± 4.17 | 447 ± 132 Pa |
| the liquid, ice Ih and ice VI | 221.94 ± 1.55 | 0.335 ± 0.009 GPa |
| the liquid, ice VI and ice VII | 366.2 ± 7.9 | 2.96 ± 0.15 GPa |

Ice VII's melting line leaves the sheet by its top, at 556.3 ± 3.7 K. The heat of melting is 5.7 kJ/mol at 1 GPa, 7.2
at 2, 10.7 at 4 and 13.5 at 6.

**The cube plays it.** The page's engine takes this sheet on `kernel_s6c.wasm`. At 300 K the air is pressed to 50,000
atm, and the cube is then warmed to 440 K: all of its water is ice VII, at 9, 15, 18 and 27 cells a side. At 305 K
this water turns to ice VI at 14,300 atm, where real water does at 10,600. So its Ice VI scene presses to 16,000 atm.
All of it is ice VI after 120 s at 9 and at 15 a side, 95% after 90 s at 18, and 74% after 60 s at 27. Under 12,000
atm, the push of real water's scene, it stays a liquid. The triple point, the freeze, the boil and the one fluid play
on it too. In all 29 runs, real water's beside this one's, nothing is refused, no read leaves the sheet and the five
ledgers stand at 0. The same holds for ten trials of hard handling under 60,000 atm: the air let go in two steps over
faces of 205 to 220 K, ten steps of tilt, shove and heat, and presses over hot faces.

## The tests

`node sheetgate6b.mjs` from `engine/kernel` compiles the builder and reads P1 to P7 on seven declared waters, whose
functions are known: 7 of 7, in about a minute. With `--water` it reads the seven on this sheet, in 2 s: 6 of 7. P1 to
P6 are green, and P7 is red on three readings, as declared.

| test | bar | this sheet | the worst of seven declared waters |
|---|---|---|---|
| P1 the functions: `v`, `s` and `u` by slopes of the free energy, at 500 places a phase | 1e-6 of themselves | 1.7e-7 | 2.0e-7 |
| P2 the join: volume, energy and entropy; stiffness | 1e-9; 1e-6 | 5.1e-14; 1.3e-8 | the same |
| P3 the older water stands, 4,000 places | 0.24 K; twice the present sheet's own distance in pressure | 0.10 K; 0.34 of the bar; 3,932 by the same bits; 0 of another phase | 0.10 K; 0.36; 3,892 at least |
| P4 the lines: two free energies, in RT; the slope | 1e-9; 1e-6 | 8.7e-11; 2.6e-9 | 8.7e-11; 1.4e-7 |
| P5 the file: the middle of every element | 0.24 K; 0.5% of the pressure or 0.2 MPa | 0.21 K; 0.79 of the bar; no hole, no fold | the same |
| P6 the phases, 2,000 places, 452 of them under 200 K | the least free energy | 0 wrong | 0 wrong |
| P7 the readings | 3 errors; 2 for a tie | 3.75; 2.55: red on three | 2.26; 0.86 |
| P8 a unit again | the bits of its kept rows | one unit of each of seven kinds | |
| P9 the cube at 15 a side | nothing refused, no read off the sheet, the ice it is named for | 0, 0; ice VII 100%, ice VI 100% | |
| P10 60,000 atm let go in the cold, 9 a side | nothing refused, no read off the sheet | 0, 0 at 205 K and at 220 K | |

**The three readings that P7 names:**

- the liquid at 300 K and 0.33 GPa: read 1.088 ± 0.007 g/cm³, the function 1.111, 3.3 errors;
- the liquid at 300 K and 0.72 GPa: read 1.196 ± 0.003 g/cm³, the function 1.185, −3.7 errors;
- ice VI's melting at 1.0 GPa: read 294.0 ± 6.2 K, the function 278.2, −2.5 errors.

No bar is moved for them. The four rows of the liquid at 300 K lie 2.6 of their errors off in the mean square, and the
other 42 rows 0.9. Two walks there, 7 MPa apart, part by 3.0 of their joint errors, and twelve such pairs at warmer
places by 1.4 at the most. So the slow slabs at 300 K tell their errors too small. The fronts of ice VI rise by 30 ± 8
K from 1 to 2 GPa, and its line, whose slope the weights and the heats give, by 54.

The crate's tests are 352 passed, 0 failed and 1 ignored, an older one of time alone. The older builder still makes
`sheet5v.bin` and `sheet5v.json` byte for byte.

**The numbers told by the brief's part 6.** FP1: ice VII at 300 K and 5.07 GPa is 1.5% lighter than the X-ray fit. FP2
and FP4: the melting places have errors of 3.9 to 8.0 K, under the 10 K asked. **FP3 is missed.** Tied to the liquid
at one pressure alone, ice VII's function gives the melting at the two others, and 20 K from the fronts were allowed.
Tied at 2.5 GPa it melts 15 K over them at 3.5 GPa and 24 K over at 5.07. Tied at 3.5 it is 15 K under at 2.5 and 7 K
over at 5.07. Tied at 5.07 it is 21 K under at 2.5 and 6 K under at 3.5. The farthest is 2.4 joint errors, for the
place at 2.5 GPa has an error of 8 K. The brief then asks for the liquid's function to be read again, and that is not
done. By hand, 24 K need 2% of the liquid's volume over the whole way from 2.5 to 5.07 GPa, and its rows lie 0.7% off
the function in the mean square. So the fronts at 2.5 GPa are the likelier cause. FP5 is P9.

## The planted faults

`node sheetgate6b.mjs --plants`: 13 of 13 caught on a declared water in 195 s, and with `--water` 13 of 13 on this
sheet's own readings in 260 s. Each is one edit of the builder's text: the join's slope left out; `y` in place of
`y²`; the join's pressure left out of `y`; the correction without the volume at the join; an ice's work without its
pressure's start; an entropy from the wrong side of its tie; the two ices exchanged; a triangle's corners exchanged;
one meeting place not made a row; an ice's warmth with its sign turned; ice VII written as ice VI; no row laid for a
triangle's middle; a line's table that ends early. The builder refuses five of them itself, and a sixth on the
declared water.

## What the build learned

**The liquid's rows lean on the form taken.** Among the forms that are sound, those within 5% of the least left-out
error are taken as equal, and the one with the fewest numbers has the place. It leaves out 1.144 where the present
function carried on leaves 1.545. For the thickness that the walls hide the same rule holds. The other forms under its
bar move a row by up to 0.017 g/cm³, at 740 K and 5.13 GPa, and by up to 2.8 of its errors, at 360 K and 2.2 GPa. No
row's error holds this.

**A sheet needs a colder end than any face.** The first sheet began at 200 K, as the older one does, and the page's
faces end at 205 K. Where 60,000 atm of air are let go over cold ice, ice VII turns to ice VI and swells by a tenth
within a fraction of a second, and thin spray flies up and cools by several kelvins in a tick. The read then has no
answer, and the cube stopped at 205 to 240 K. So the rows go on to 182 K, the coldest at which the liquid's function
is sound. No walk stands under 200 K. The colder rows are for spray alone.

**The sheet was not the whole cause.** Published water's cube breaks under fast rising air too, on the sheet that the
page has had since S5h. Two causes are in the kernel's read, and tier S6c mends both. Its first form, with one of the
two, still stopped on the sheet from 200 K where the air was let go over faces at 220 K. On the module as it stands
the same scenes run to their end on a sheet from 200 K too, but 5 to 18,663 reads leave that sheet. None leaves this
one, so the colder rows stay.

**Published water's sheet ends too near its slider's end.** It ends at 6.5 GPa and the slider at 60,000 atm, 6.08 GPa.
Water that closes on a wall there adds up to some 1.4 GPa of its own. A hard slosh at 15 a side stops that cube at 61
s, on the mended kernel too. Under 50,000 atm the same slosh runs whole, with no read off the sheet.

**A wall that is moved too hard lies about its push.** The first walks moved the walls every 25 fs by a tenth of what
the push missed, over a stiffness of the whole slab. In a slab of 1,176 waters that move is more than twice what the
touching waters give back at once. The push swung from one look to the next, and every second look alone was read. At
540 K the walls printed 7.38 GPa where 6.2 was asked, and the push on the sides read 6.19. The liquids are walked 6 ps
further with a gentler move, and every look is read. Fronts and ices printed what was asked, and theirs stand.

**An ice that grows slowly needs longer fronts.** In the first picoseconds the melt beside ice VI still settles, and
the energy reads that as growth. So each of its fronts is walked 30 to 36 ps further with fresh speeds. Its growth is
still seen in the energy alone: in the 13 fronts that lie 4 K or more under the melting places the crystal's order
moves by −0.0015 ± 0.0031 a ps, where the law of growth asks for +0.0049. Ice VII's growth is seen in both.

**The count of free energies is too coarse here.** Each crystal's springs were counted, and walks between held walls
at 75 to 300 K gave the rest. At 300 K and 2.3 GPa ice VI less ice VII came out at −1.0 ± 1.2 kJ/mol. The walks of 5
ps still drifted, for a slab's faces settle slowly. 10 K in a melting place are some 0.2 kJ/mol, so fronts took its
place for both ices.

**A form can fit every reading and be no water.** The first form of the pressed liquid took its stiffness from the
walks and gave a heat capacity under zero from 600 K up. So a form is taken only where its heats stand over zero over
the whole sheet and where the liquid never comes back over an ice. Two forms fall by the second rule.

**A module may keep no energy of the motion.** On `kernel_s5a.wasm` the sums behind an energy under the spread read
zero, for S5e's module alone keeps them. The ices were walked again on it.

## Not done, and not claimed

- **Ices II, III, V and VIII are not walked.** The sheet goes from ice Ih or the liquid straight to ice VI. Real water
  has ices II, III and V between, from 0.2 to 0.6 GPa, and under 278 K ice VIII where the sheet has ice VII.
- **Ice VI's crystal is taken as published**: where its ten waters stand in the cell, and the cell's proportion,
  0.921. The walk's push on the sides says what that proportion misses, and a row stands at the mean of its three
  pushes.
- **The cause of the cold melting is not found.**
- **From 6.2 GPa to the sheet's end, over 640 K at high pressure and under 200 K the functions are carried on.** Three
  walks stand at 740 K.
- **The pressed numbers' errors hold no part of the present function's**, which was fitted before them and is not
  moved.
- **Ice VII's fronts stood on sides a little too narrow**, 3.27 Å at 5.07 GPa and 3.32 Å at 3.5, where this law's own
  crystal has 3.32 and 3.35 Å at its melting. By hand, from the pushes of two walks near 435 K, that strain costs the
  crystal 0.13 kJ/mol and lowers the reading by some 5 K at 5.07 GPa, some 2 K at 3.5 and none at 2.5. It is not laid
  in. Ice VI's fronts stood on its own sides.
- **The conductivities and heats that the flow takes for ice and for the liquid are those of ice Ih and of the liquid
  at one atmosphere.**
- **A walk is some picoseconds long and holds about a thousand waters.** Two fronts of one place part by some 0.02
  kJ/mol a ps, and that scatter is in the errors.
- **The hydrogens of both ices stand as they were drawn.** No walk here is long enough to move them. Ice VII's slabs
  of five layers keep the dipole of some 10 waters in 490, at most 0.06 kJ/mol a water.

## Where the units stand

`water_runs/pressed/` holds 214 units with their rows and the digest of their last places, 957 kB, and `units6b.json`
lists them. `readings6b.mjs` with `liquid6b.mjs` forms `pressed.json` of them in 5 s, and no number of that file is
laid by hand. The builder makes `sheet6b.bin` of it in 3 s, byte for byte the committed one. `pressed.json` and
`sheet6b.json` stand in `live5h/own/`, and the sheet itself is `docs/water-cube/sheet6b.bin`. `press6b.mjs UNIT` walks
one from the start, and `press6b.mjs --again FILE` walks a kept one and compares its rows by their bits. A unit takes
5 to 40 minutes of one core.
