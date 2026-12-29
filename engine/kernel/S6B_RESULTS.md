# S6b results: the pressed sheet, the page's own water to 60,000 atm with ices VI and VII

Built in build mode from its brief, `engine/kernel/briefs/PRESSED.md`, Brief 48; no stake. The law is tier S5a's,
digest `aa5b41eeeec36cc5`. The ices walk on that law laid into S5e's module, sha256
`78f55aabf1a8106720aff1aef6fe1f361145e42d80b8b43edbccbf3484ed6c18`, and every other unit on `kernel_s5a.wasm`. The
builder is `engine/crates/holon-kernel-ref/examples/sheet6b.rs` with `src/water5/fluid6b.rs`. The sheet is a file and
changes no text of the kernel. The cube plays it on `kernel_s6c.wasm`, tier S6c (`S6C_RESULTS.md`).

## The finding

**Pressed between the walk's own two walls, this law's water turns to ice VI and to ice VII, and no measured weight,
heat or push is in it.** Under 5.07 GPa its ice VII weighs 1.690 ± 0.001 g/cm³ at 300 K, where X-rays read 1.716, and
it melts at 488 ± 6 K, where measurements have 510. Its ice VI melts at 292 ± 2, 323 ± 2 and 347 ± 3 K at 1.0, 1.5 and
2.0 GPa, where real ice VI does at 300, 327 and 347. Its liquid stays within 1.0% of the reference equation of real
water up to 1 GPa. So the liquid and ice VI come out near the measured ones. Ice VII comes out 1 to 3% too light, and
it melts 22 to 34 K too cold.

| | real water, measured | the page's real water | this sheet |
|---|---|---|---|
| the liquid at 300 K and 0.3 GPa, g/cm³ | 1.100 | 1.100 | 1.105 |
| at 300 K and 0.5 GPa | 1.149 | 1.148 | 1.146 |
| at 300 K and 0.7 GPa | 1.188 | 1.188 | 1.181 |
| at 360 K and 1.2 GPa | 1.236 | 1.236 | 1.225 |
| at 440 K and 1.0 GPa | 1.169 | 1.169 | 1.163 |
| at 640 K and 1.0 GPa | 1.072 | 1.072 | 1.077 |
| at 740 K and 0.7 GPa | 0.954 | 0.954 | 0.962 |
| at 440 K and 2.2 GPa | | 1.312 | 1.305 |
| at 540 K and 5.07 GPa | | 1.477 | 1.484 |
| at 640 K and 5.07 GPa | | 1.449 | 1.457 |
| ice VI at 300 K and 1.5 GPa | 1.389 | 1.389 | 1.396 |
| at 300 K and 2.0 GPa | 1.422 | 1.422 | 1.429 ± 0.001 |
| ice VII at 300 K and 3.5 GPa | 1.647 | 1.563 | 1.611 |
| at 300 K and 5.07 GPa | 1.716 | 1.641 | 1.690 ± 0.001 |
| at 300 K and 6.08 GPa | 1.756 | 1.687 | 1.736 |
| at 440 K and 5.07 GPa | 1.685 | 1.595 | 1.657 |
| ice VI melts at 1.0 GPa, K | 300 | 301 | 292 ± 2 |
| at 1.5 GPa | 327 | 327 | 323 ± 2 |
| at 2.0 GPa | 347 | 347 | 347 ± 3 |
| ice VII melts at 3.5 GPa, K | 448 | 457 | 414 |
| at 5.07 GPa | 510 | 539 | 488 ± 6 |
| the liquid turns to ice VI at 305 K, GPa | | 1.07 | 1.20 ± 0.03 |
| ice VI turns to ice VII at 300 K, GPa | | 2.13 | 2.96 ± 0.17 |

**Real water, measured**, is of published fits. The liquid is of the reference equation IAPWS-95 as CoolProp 8.2.0
holds it. Ice VI's melting is of the international equation of 2011, formed here of its own numbers. That library
starts the curve of ice VI at 623.4 MPa, where the release has 632.4, and so reads it 1 K too warm. Ice VI's weight is
of Journaux and others, 2020, which is also the page's. Ice VII at 300 K is the X-ray fit of Frank, Fei and Hu, 2004,
warmed by the heat expansion of Lai and others, 2023, and its melting is the first of these. Both were read as papers
that quote them print them. A cell is empty where no such value was read. **The page's real water** has ice VII by
French and Redmer, 2015. That is a computer model for hot and dense ice. It is 4 to 5% lighter than the X-rays at 300
K, and the melting is its own (`briefs/PHASES.md`).

**What misses, and what fits:**

- **Ice VII melts too cold, the largest miss.** The sheet has it 34 K too cold at 3.5 GPa and 22 K at 5.07. Its ties
  (below) stand at 409 ± 10 and 490 ± 6 K there, where measurements have 448 and 510, and the thick cores by
  themselves read 402 ± 7 and 486 ± 2. At 2.5 GPa, where measurements have 386, the cores show no place: up to 352 K
  they stand still, and from 355 K on they melt.
- **Ice VI melts near where real ice VI does.** The sheet has its melting within 8 K of the measured one at 1.0, 1.5
  and 2.0 GPa. The cores alone read 298 ± 13, 324 ± 5 and 346 ± 4 K, where measurements have 300, 327 and 347.
- **Ice VI holds too long.** At 300 K it gives way to ice VII at 2.96 GPa, and the page's real water does so at 2.13.
  So at 300 K and 2.5 GPa the sheet still has ice VI, at 1.459 g/cm³, where real water is ice VII at 1.60. That is the
  first miss again: this law holds ice VII too loosely beside its liquid and beside its ice VI.
- **Ice VII is too light**, by 3.0, 2.5, 1.1 and 1.2% at 300 K and 2.3, 3.4, 4.9 and 5.9 GPa, each a row of the walks
  beside the X-ray fit.
- **Ice VI's weight fits**, within 0.5% at 300 K.
- **The liquid fits.** From 0.21 to 1.0 GPa and 300 to 740 K it stands within 0.5% of the reference equation in the
  mean square and within 1.0% everywhere. Over 1 GPa it stands within 0.6% of the page's real water.
- **The present sheet's function, carried on far past its walks, was nearly right.** It was fitted under 212.6 MPa.
  Beside the 46 pressed liquids it is 0.7% off in the mean square, and 43 of them stand within 1.5%. The largest miss
  is 2.1%, at 300 K and 0.33 GPa.

**What the misses point at.** The liquid and ice VI stand near the measured ones, so what is missing sits in ice VII.
There a water has eight neighbours at one distance, near 2.85 Å, and shares no bond with four of them. The law's map
was formed on pairs and threes of the liquid near one atmosphere, and it carries such places on. Some 0.6 kJ/mol a
molecule more between ice VII and its melt would close the gap in its melting at 5.07 GPa, and some 0.8 at 3.5. Each
part below is ice VII's less its melt's, near 5 GPa, and is on trial, not in the tree. One under zero binds the ice
more and lifts its melting:

| read anew | solved less the law, kJ/mol a molecule |
|---|---|
| the pairs and the threes under 4 Å, solved again at 576 places of these walks | +0.12 ± 0.19 |
| the answer of a water's own bonds to the push of its neighbours | +0.11 ± 0.07 |
| the sets of four waters and more, in crowds of fifteen, a quarter of a middle water's | −0.27 ± 0.04 |
| the hydrogens, had the crystal its own choice of them | −0.23 ± 0.04 |

Together they come to −0.3 ± 0.2 kJ/mol, where 0.6 are missing at 5.07 GPa and 0.8 at 3.5. A quarter is the most that
a crowd's part can count, and a crowd past fifteen waters is not read. The nuclei's own motion, as the spread walk
holds it, is not the cause. Other fronts were walked on trial at 5.07 GPa and read by the melt's side alone. By rings
of four copies, a method that comes to the exact one as the copies grow in number, they melt at 489 ± 3 K, and by the
spread walk at 481 ± 3 and 486 ± 4 K. So a part of ice VII's miss has a name, and the rest has none yet.

## What it does

**It presses the walk.** A slab of 480 to 1,176 waters stands between the two walls that the walk has had since S5.
The walls are springs, 300 kJ/mol/Å² here, and they move until they push with the pressure that is asked, 0.3 to 6.2
GPa. The sides of the box are fixed, and the push on them is read by twins of the box stretched by 0.2%.

**It reads three phases.** 650 walks, 14,065 ps together, give 46 weights of the liquid, 9 weights and 9 energies of
ice VI, 10 of each of ice VII, and five melting places. An ice's row is the difference of two thicknesses, so no face
and no wall is in it. A liquid's weight is read from the height of its slab, less a thickness that the walls hide, one
smooth function over all walks. It is the smoother reading, for a wall sets the first layers of a liquid in order, and
the slab's middle half still feels them by some 1%.

**It finds the melting by an ice between two layers of its melt.** The middle waters of a crystal are held at their
places while the others melt at 1,500 K, and then all are let go: a core. Its ice touches no wall, and both of its
faces are fronts. Where the order grows and the energy falls, the place lies under the melting line. The ice is ten
layers of ice VII or three cells of ice VI, some 17 Å of either. Each of its two melts is some 19 Å thick beside ice
VII and 17 Å beside ice VI. There are 38 such cores of ice VII and 24 of ice VI, at three pressures each and at 8 to
15 temperatures a pressure. Each walks 16 ps for ice VII and 40 ps for ice VI, and where ice is left it goes on from
its last places, 24 ps and 60 ps. One law of growth goes through all cores of an ice, and its zeros are the melting
places.

| melting, K | the fronts of the first edition | the thin cores | the thick cores | the tie | the sheet | errors off the tie |
|---|---|---|---|---|---|---|
| ice VI at 1.0 GPa | 294.0 ± 6.2 | 294.3 ± 11.7 | 298.0 ± 13.1 | 298.0 ± 13.1 | 292.0 | −0.5 |
| at 1.5 GPa | 310.3 ± 6.1 | 324.2 ± 4.4 | 323.8 ± 5.4 | 323.8 ± 5.4 | 322.8 | −0.2 |
| at 2.0 GPa | 323.5 ± 4.2 | 349.9 ± 3.3 | 346.5 ± 3.8 | 346.5 ± 3.8 | 347.5 | 0.3 |
| ice VII at 2.5 GPa | 351.5 ± 8.0 | 339.7 ± 11.7 | none | none | 351.7 | |
| at 3.5 GPa | 398.6 ± 4.1 | 394.7 ± 4.5 | 401.6 ± 6.7 | 409.2 ± 9.8 | 414.1 | 0.5 |
| at 5.07 GPa | 464.5 ± 3.9 | 476.5 ± 3.7 | 486.4 ± 1.8 | 489.8 ± 5.5 | 488.4 | −0.2 |

**At 2.5 GPa ice VII's cores show no melting place, and no tie is laid there.** The law of growth puts it at 297 ± 64
K, outside the 335 to 402 K that were walked, and a place that is only carried on is none. The five cores from 335 to
352 K stand still within two of their errors, and eight of the ten from 355 K on melt by more. None grows. The sheet's
own line there, tied at 3.5 and 5.07 GPa, stands at 351.7 K. No core that melts lies under it, and none that stands
still lies over it by more than 20 K.

**Two readings stood before this one, and their numbers had been seen.** This file's first edition, commit
`1ca4778303`, read 63 fronts: the lower half of a crystal on a wall under its own melt, by the drifts of the whole
slab's order and energy. A wall takes order from the crystal on it at every temperature, and that loss was read as
melting ("What the build learned"). So 48 cores were walked next. Their ice was the same, but their melts were thin,
some 12 Å each. In ice VII they missed the third bar below: the fronts, read by their melt's side alone, stood 2.2,
2.1 and 2.4 joint errors warmer at 2.5, 3.5 and 5.07 GPa. The thick cores were walked to find the cause. At like
temperatures a face of the thick cores of ice VII melts slower by 0.05 ± 0.02, 0.11 ± 0.03 and 0.14 ± 0.03 Å a ps at
the three pressures. One law of growth does not hold both sets: its chi2 is 190 for 111. In ice VI a face of the two
sets moves alike, within 0.5 joint errors, and one law holds both: chi2 19 for 88. The thin cores lay no tie.

**Three sizes stand behind a thick core: its box, its melts and its ice.** Its box is 6 cells of ice VII wide, 20 Å,
and the thin ones' is 7, for the module lays 1,200 waters at the most. So 112 more cores of ice VII were walked, in
boxes of 6, 7 and 8 cells, with melts of 8, 12 and 29 Å and with ices of 8, 10 and 18 layers. None of them lays a tie
by itself. Each row is read at the two upper pressures alone, by a law of growth of its own, so the thin and the thick
cores stand a little off their places above:

| cores of ice VII | cells wide | layers of ice | melt beside a face, Å | cores | melting at 3.5 GPa, K | at 5.07 GPa, K |
|---|---|---|---|---|---|---|
| thinner melts | 6 | 10 | 8 | 16 | 386.6 ± 4.8 | 468.7 ± 4.2 |
| the same in a wider box | 7 | 10 | 8 | 16 | 401.1 ± 12.4 | 469.7 ± 9.4 |
| thinner melts and a thinner ice | 6 | 8 | 8 | 16 | 383.7 ± 6.0 | 456.0 ± 2.5 |
| the same in a wider box | 8 | 8 | 8 | 16 | 383.6 ± 5.0 | 459.4 ± 4.7 |
| the thin cores' melts in the thick ones' box | 6 | 10 | 12 | 16 | 397.6 ± 5.5 | 476.3 ± 3.8 |
| the thin cores | 7 | 10 | 12 | 16 | 394.5 ± 5.5 | 476.8 ± 3.3 |
| the same melts and a thicker ice | 6 | 18 | 12 | 16 | 405.2 ± 4.5 | 479.6 ± 3.5 |
| the thick cores | 6 | 10 | 19 | 23 | 401.3 ± 11.7 | 486.7 ± 2.0 |
| an ice set low in its box, its lower face | 6 | 10 | 8 | 16 | none | 473.3 ± 10.7 |
| its upper face | 6 | 10 | 29 | 16 | 402.1 ± 10.2 | 483.1 ± 5.2 |

**The box's width is cleared.** A face's speed is counted over nought where the ice grows, and every step is the mean
over pairs of like temperature. Between boxes of 6 and of 7 cells it was read twice, and the two sets of a pair differ
in nothing else. The speed stands 0.002 ± 0.007 Å a ps lower in the narrower one, over 32 pairs: 0.019 ± 0.013 higher
under 12 Å of melt and 0.011 ± 0.009 lower under 8. Each of these steps is within two of its errors. Between 6 and 8
cells, with an ice of eight layers in both, it stands 0.001 ± 0.009 Å a ps lower in the narrower one, over 16 pairs.
That step is within two of its errors too.

**A melt of 19 Å is thick enough.** A core whose ice is set low in its box has 8 Å of melt under it and 29 over it.
Its upper face's speed stands 0.026 ± 0.025 Å a ps lower than that of a face of a thick core, over 16 pairs. Its lower
face's stands 0.003 ± 0.041 Å a ps lower than that of the other cores with 8 Å, over 4. So what parts the thin cores
from the thick ones is the thickness of their melts, and 19 Å are enough for a tie.

The boxes of 8 cells had been set beside those of 7 to read the width alone. But they have room for an ice of eight
layers and not of ten. A face's speed in them stands 0.044 ± 0.009 Å a ps lower than in the boxes of 7, 5.1 errors
over 16 pairs. The step sits in their warmest cores, whose ice melted through: over the 12 pairs with ice left in both
it is 0.011 ± 0.010. So two sets more were walked, to read what the ice's own thickness does. An ice of eight layers
beside one of ten, each between 8 Å of melt: the speed of a face of the thicker one stands 0.029 ± 0.009 Å a ps
higher, 3.4 errors over 16 pairs, and 0.013 ± 0.009 higher over the 12 with ice left in both. An ice of eighteen
beside one of ten, each between 12 Å: the thicker one's stands 0.040 ± 0.014 Å a ps higher, 2.8 errors over 16 pairs,
and 0.004 ± 0.017 higher over the 8 with ice left in both. So these steps come of the cores that melt through. While
an ice stands, its thickness shows no step past two errors.

**The ties of ice VII at 3.5 and 5.07 GPa are laid over the thick cores' own places.** The law of growth goes through
the cores that melt through as well, so an ice of ten layers may set its place too low. Each tie is laid higher by
what the place of the ice of eighteen layers stands over that of the ice of ten, +7.6 ± 7.2 and +3.4 ± 5.2 K, and the
three errors are joined. So the ties are 409.2 ± 9.8 and 489.8 ± 5.5 K. The shift may be more than the thick cores
need: they hold to their one law of growth, with a chi2 of 66 for 68, and the ice of ten layers under 12 Å does not,
with 76 for 24.

**A core is read by the push that its walls gave.** The walls are steered by the waters that touch them, and in ice
VII's cores that holds them some 0.07 GPa over the push that is asked, and near the melting places some 0.04. So each
walk has the melting place of its own mean push, along a line of 45 K a GPa in ice VII and 55 in ice VI. It lowers ice
VII's places by some 2 K and ice VI's by 1.

How the cores are read, with five bars, was written down before a row of them was read. What was to follow from the
check of size was written down before a row of the thick ones was. `briefs/PRESSED.md` has the rule whole, and each
change to it with its hour, its reason and what had been seen by then. By the rule as it was first written the thick
cores read 344 ± 22, 416 ± 6 and 494 ± 2 K for ice VII at 2.5, 3.5 and 5.07 GPa and 309 ± 9, 330 ± 5 and 347 ± 5 K for
ice VI at 1.0, 1.5 and 2.0. By another law of growth, whose units are several waters and whose slowing is the melt's
own, they read 402 ± 4 and 486 ± 1 K for ice VII at 3.5 and 5.07 GPa and 298 ± 14, 323 ± 6 and 346 ± 4 K for ice VI at
1.0, 1.5 and 2.0.

| bar of the new reading | allowed | the thick cores and the ties | the thin cores |
|---|---|---|---|
| a melting place, and its error | one each; 10 K | 3.8 to 13.1 K: **missed**, none at 2.5 GPa of ice VII, 13.1 K at 1 GPa of ice VI | 3.3 to 11.7 K: **missed** at 1 GPa of ice VI, 2.5 GPa of ice VII |
| the lower and the upper half of the slab, each by itself, in joint errors | 2 | 0.7 at the most: green | 0.4 at the most: green |
| the 63 fronts by the order of their melt's side alone, beside the cores, in joint errors | 2 | 1.3 at the most: green | 2.4 at the most: **missed** by ice VII (2.2, 2.1, 2.4 at 2.5, 3.5 and 5.07 GPa) |
| ice VII tied at one pressure alone gives its melting at the other (FP3) | 20 K | 6.9 K at the most: green | |
| the ties on the sheet (P7), in errors | 2 | 0.5 at the most: green | |

**It lays one sheet.** `sheet6b.bin` has 62,360 nodes and 62,142 elements, 4,232,648 bytes, from 182 to 750 K and to
7.5 GPa. Under 212.6 MPa it is the present sheet's function. Over that stands the same function with one number more,
0.00153, on the square of `ln(1 + (p − p_j)/1 GPa)`, so it begins with no step in volume, stiffness, energy or
entropy. An ice's free energy is a function of its own, tied to the liquid's by the melting places. It is fitted to
that ice's weights and energies at once. On every row the least free energy has the place.

| three phases meet | temperature, K | pressure |
|---|---|---|
| steam, the liquid and ice Ih | 268.57 ± 4.17 | 447 ± 132 Pa |
| the liquid, ice Ih and ice VI | 229.02 ± 1.48 | 0.292 ± 0.009 GPa |
| the liquid, ice VI and ice VII | 383.8 ± 9.3 | 2.98 ± 0.21 GPa |

Ice VII's melting line leaves the sheet by its top, at 579.2 ± 7.3 K. The heat of melting is 6.0 kJ/mol at 1 GPa, 7.4
at 2, 11.0 at 4 and 13.6 at 6.

**The cube plays it.** The page's engine takes this sheet on `kernel_s6c.wasm`. At 300 K the air is pressed to 50,000
atm, and the cube is then warmed to 440 K: all of its water is ice VII, at 9, 15, 18 and 27 cells a side. At 305 K
this water turns to ice VI at 11,800 atm, where the page's real water does at 10,600. So its Ice VI scene presses to
14,000 atm. All of the water is ice VI there after 120 s at 9 and 15 cells a side, 99.9% of it after 90 s at 18, and
85.5% after 60 s at 27. Under 12,000 atm, the push of real water's scene, only 32% of it is, after 90 s at 15 a side.
The triple point, the freeze, the boil and the one fluid play on it too. In all 29 runs, real water's beside this
one's, nothing is refused, no read leaves the sheet and the five ledgers stand at 0. The same holds for 23 trials of
hard handling, 13 of this water under up to 60,000 atm and ten of real water under up to 50,000: the air let go over
cold ice, over ice at 300 K and over the hot liquid at 640 K, ten steps of tilt, shove and heat, and a hard shove of a
tilted cube under three times its weight.

## The tests

`node sheetgate6b.mjs` from `engine/kernel` compiles the builder and reads P1 to P7 on seven declared waters, whose
functions are known: 7 of 7, in about a minute. With `--water` it reads the seven on this sheet, in 3 s: 6 of 7. P1 to
P6 are green, and P7 is red on two readings, as declared.

| test | bar | this sheet | the worst of seven declared waters |
|---|---|---|---|
| P1 the functions: `v`, `s` and `u` by slopes of the free energy, at 500 places a phase | 1e-6 of themselves | 1.7e-7 | 2.0e-7 |
| P2 the join: volume, energy and entropy; stiffness | 1e-9; 1e-6 | 5.1e-14; 1.3e-8 | the same |
| P3 the older water stands, 4,000 places | 0.24 K; twice the present sheet's own distance in pressure | 0.10 K; 0.39 of the bar; 3,920 by the same bits; 0 of another phase | 0.10 K; 0.36; 3,892 at least |
| P4 the lines: two free energies, in RT; the slope | 1e-9; 1e-6 | 8.7e-11; 2.5e-9 | 8.7e-11; 1.4e-7 |
| P5 the file: the middle of every element | 0.24 K; 0.5% of the pressure or 0.2 MPa | 0.21 K; 0.79 of the bar; no hole, no fold | the same |
| P6 the phases, 2,000 places, 452 of them under 200 K | the least free energy | 0 wrong | 0 wrong |
| P7 the readings | 3 errors; 2 for a tie | 3.75; 0.50: red on two | 2.26; 0.86 |
| P8 a unit again | the bits of its kept rows | 26 units, of all 16 kinds: one or two rows of each, and two of them whole: the same bits | |
| P9 the cube at 15 a side | nothing refused, no read off the sheet, the ice it is named for | 0, 0; ice VII 100%, ice VI 100% | |
| P10 60,000 atm let go in the cold, 9 a side | nothing refused, no read off the sheet | 0, 0 at 205 K and at 220 K | |

**The two readings that P7 names:**

- the liquid at 300 K and 0.33 GPa: read 1.088 ± 0.007 g/cm³, the function 1.111, 3.3 errors;
- the liquid at 300 K and 0.72 GPa: read 1.196 ± 0.003 g/cm³, the function 1.185, −3.7 errors.

No bar is moved for them. The four rows of the liquid at 300 K lie 2.6 of their errors off in the mean square, and the
other 42 rows 0.9. Two walks there, 7 MPa apart, part by 3.0 of their joint errors, and twelve such pairs at warmer
places by 1.4 at the most. So the slow slabs at 300 K tell their errors too small.

The crate's tests are 352 passed, 0 failed and 1 ignored, an older one of time alone. The older builder still makes
`sheet5v.bin` and `sheet5v.json` byte for byte.

**The numbers told by the brief's part 6.** FP1: ice VII at 300 K and 5.07 GPa is 1.5% lighter than the X-ray fit. FP2
and FP4: the five melting places have errors of 3.8 to 13.1 K, where 10 K were asked, and ice VII has none at 2.5 GPa.
FP3 holds: tied to the liquid at 3.5 or at 5.07 GPa alone, ice VII's function gives the melting at the other within
6.9 K of the tie there, where 20 K were allowed. With the first edition's places it stood up to 24 K off. The gate
does not form FP3: it is two runs of the builder, each with one of ice VII's two ties given an error of 100,000 K. FP5
is P9.

## The planted faults

`node sheetgate6b.mjs --plants`: 13 of 13 caught on a declared water in 307 s, and with `--water` 13 of 13 on this
sheet's own readings in 247 s. Each is one edit of the builder's text: the join's slope left out; `y` in place of
`y²`; the join's pressure left out of `y`; the correction without the volume at the join; an ice's work without its
pressure's start; an entropy from the wrong side of its tie; the two ices exchanged; a triangle's corners exchanged;
one meeting place not made a row; an ice's warmth with its sign turned; ice VII written as ice VI; no row laid for a
triangle's middle; a line's table that ends early. The builder refuses seven of them itself on each water, and six of
the seven are the same.

## What the build learned

**The liquid's rows lean on the form taken.** Among the forms that are sound, those within 5% of the least left-out
error are taken as equal, and the one with the fewest numbers has the place. It leaves out 1.144 where the present
function carried on leaves 1.545. For the thickness that the walls hide the same rule holds. The other forms under its
bar move a row by up to 0.017 g/cm³, at 740 K and 5.13 GPa, and by up to 2.8 of its errors, at 740 K and 2.25 GPa. No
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

**An ice that stands on a wall loses order there at every temperature.** The fronts were read by the order of all ten
slices of the slab. Read apart, the four slices on the wall lose order in all 63 of them, on both sides of the melting
line. In ice VII the wall's side falls by 0.018 ± 0.004 a ps under the melting places and by 0.083 ± 0.024 over them,
and the melt's side moves by +0.034 ± 0.006 and −0.025 ± 0.008. Its fronts at 2.5 GPa are in none of these means, for
no place is read there. In ice VI the wall's side falls by 0.006 ± 0.001 and 0.021 ± 0.003, and the melt's side moves
by +0.004 ± 0.001 and −0.005 ± 0.002. So a front whose face to its melt stood still was read as melting, and its place
came out too cold. Five more fronts of ice VII have molten whole and are not among the 63. Where no crystal touches a
wall, both faces of the ice are its own fronts.

**A thin melt between ice VII and a wall melts the ice too soon.** The thick cores of ice VII, with 19 Å of melt on
either side, stand 7 ± 8 and 10 ± 4 K over the thin ones, with 12 Å, at 3.5 and 5.07 GPa, and ice VI's stand 4 ± 18, 0
± 7 and −3 ± 5 K over at 1.0, 1.5 and 2.0.

**An ice that grows slowly needs longer walks.** By the laws of growth, 20 K under its melting, a face of ice VI grows
by some 0.007, 0.02 and 0.035 Å a ps at 1.0, 1.5 and 2.0 GPa, and one of ice VII by some 0.02 and 0.09 at 3.5 and
5.07. At 1.0 GPa ice VI's cores under 300 K neither grow nor melt in 100 ps. In the first picoseconds a melt still
settles after its 1,500 K, for up to 10 ps at 300 to 360 K, and its energy reads that as growth. So an energy counts
from the eleventh ps on, and an order from the second.

**A pass has room for 320 partners a molecule.** The kernel stops where a molecule of the melt has more, and it leaves
no force out. Six walks ended so, all of cores of ice VII at 5.07 GPa. Three thin ones, at 490, 500 and 510 K, ended
after 12, 15 and 14 of their 16 ps, and the second stage of the one at 460 K after 18 of its 24. In boxes 8 cells wide
the second stage at 455 K ended after 12 of 24 ps and the one at 435 K after 6. The rows of the first five stand up to
that place, and they are units of that length. Six rows are too few to be read, and the last is no unit.

**Walls that are steered by the waters that touch them push too hard.** The gap opens by the miss of the push over the
number of waters on the walls. More of them touch while the push is high, so the walls yield less to a push that is
too high than they close on one that is too low. The first edition's fronts of ice VII were steered by the stiffness
of the whole slab, and their walls held the push that was asked in the mean.

**The count of free energies is too coarse here.** Each crystal's springs were counted, and walks between held walls
at 75 to 300 K gave the rest. At 300 K and 2.3 GPa ice VI less ice VII came out at −1.0 ± 1.2 kJ/mol. The walks of 5
ps still drifted, for a slab's faces settle slowly. 10 K in a melting place are some 0.2 kJ/mol, so walks of an ice
beside its melt took its place.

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
- **The whole cause of ice VII's cold melting is not found.** The parts that are read come to −0.3 ± 0.2 kJ/mol a
  molecule, where 0.6 are missing at 5.07 GPa.
- **From 6.2 GPa to the sheet's end, over 640 K at high pressure and under 200 K the functions are carried on.** Three
  walks stand at 740 K.
- **The pressed numbers' errors hold no part of the present function's**, which was fitted before them and is not
  moved.
- **A core's melts end at a wall.** Beside ice VII they are 19 Å thick, and ice under 29 Å melts no later within the
  errors. A law by which the wall lowers the place less and less with the melt's thickness, through the seven sets
  with ten layers of ice, would still leave 12 ± 9 K to the thick cores (on trial). Ice VI has no such walks: its
  cores with 12 Å and with 17 Å agree.
- **How thick an ice has to be was read for ice VII alone.** By the brief's rule ten layers are too few, and that
  eighteen are enough is not shown. Ice VI's cores hold some 17 Å of ice too, and no thicker ones were walked.
- **The cores stand on the law's own sides**, 3.39, 3.355 and 3.31 Å for ice VII at 2.5, 3.5 and 5.07 GPa, at every
  temperature. The fronts of ice VII before them stood on sides up to 0.04 Å too narrow.
- **The conductivities and heats that the flow takes for ice and for the liquid are those of ice Ih and of the liquid
  at one atmosphere.**
- **A walk is some picoseconds long and holds about a thousand waters.** The thick cores scatter about their laws of
  growth by 1.0 and 0.5 of their own errors. A place's error is widened by that where it is over 1.
- **The hydrogens of both ices stand as they were drawn.** No walk here is long enough to move them. By 84 other draws
  of ice VII and 96 of ice VI (on trial), a crystal that takes its own choice lies lower by 0.23 ± 0.04 kJ/mol a water
  at 480 K, and by 0.15 ± 0.02 in ice VI at 300 K. Its melting would stand some 9 K higher in ice VII and 6 to 8 K in
  ice VI. Ice VII's slabs of five layers keep the dipole of some 10 waters in 490, at most 0.06 kJ/mol a water.

## Where the units stand

`water_runs/pressed/` holds 650 units with their rows and the digest of their last places, 9,857 kB, and
`units6b.json` lists them. The first edition's fronts and the thin cores stand among them, read as checks.
`readings6b.mjs` with `liquid6b.mjs` forms `pressed.json` of them in 12 s, and no number of that file is laid by hand.
The builder makes `sheet6b.bin` of it in 11 s, byte for byte the committed one. `pressed.json` and `sheet6b.json`
stand in `live5h/own/`, and the sheet itself is `docs/water-cube/sheet6b.bin`. `press6b.mjs UNIT` walks one from the
start, and `press6b.mjs --again FILE` walks a kept one and compares its rows by their bits. A unit takes 5 to 90
minutes of one core.
