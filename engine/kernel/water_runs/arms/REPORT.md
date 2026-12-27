# The arms: the level in the summed pull of all neighbours, and ice's offset

The line of machine 6 (`../notes/ARMS.md`, issue #551). Everything here is on the kernel's own modules of main:
`kernel_s4d.wasm` (the lone water on 7 x 7 x 7 places), `kernel_s4r.wasm` (a neighbour's pull as three slopes and
three curves, the answer on ten states), `kernel_s5s.wasm` (law 7). No file of main is changed. Nothing is tuned to
measured water. No measured band position is looked at before task 4.

Units: kJ/mol a molecule; cm^-1 for a colour; MPa for a push, formed as kJ/mol a unit of ln density times 55.51,
the count at 1 g/cm3. An error is the spread of the frames' own means over the root of their count.

## What is built

| file | what it does |
|---|---|
| `places6.mjs` | walks one slab of 600 molecules under law 7 by `walk5s.mjs`'s own protocol and keeps frames |
| `lone6.mjs` | reads the lone water's 343 states out of S4d; a water's levels and colours under a pull |
| `own6.mjs` | the gathers and the columns of a triple's own pull, as three slopes and three curves a water |
| `form6.mjs` | forms the own pull on S4r's 482 solved triples, ten folds by group: `own6.json`, `own6.bin` |
| `whole6.mjs` | the level whole of a molecule among all neighbours under 14 bohr, beside the words as built |
| `pair6.mjs` | the bonded pair let down law 7 to rest, and its colours |
| `rest6.mjs` | every row's word of the arms with the rest energy alone (task 3) |
| `states6.mjs` | how many of the lone water's states an answer to a summed pull needs |
| `runs/` | the kept frames, every molecule's line, the logs, the variant of law 7 of task 3 |

## The checks of tasks 1 and 2

A bar here stands with its reading. None was written in the tree before its run, and none was moved.


| check | bar | reading | |
|---|---|---|---|
| the ten lowest of the 343 levels against S4d's own `v_level` | equal by bits | equal by bits | pass |
| the answer on the ten states against `r_answer` of S4r | 1e-9 hartree | under 1e-12 | pass |
| the liquid's pairs' words a molecule against S4r's record, -1.290 +- 0.052 | inside two errors | -1.324 +- 0.028 | pass |
| the pairs' push against S4r's record, -98 +- 4 MPa | inside two errors | -97.8 +- 3.0 | pass |
| the pair pulls alone, past second order, against the lead's -0.0042 +- 0.0002 | inside two errors | -0.0040 +- 0.0008 | pass |
| the lone water's colours on 60, 120 and 343 states | agree within 0.5 cm^-1 | within 0.1 | pass |
| the own pull's form, left out by the folds, of the size | under a quarter in each of the two nearest shells | 0.12, 0.17 of the arms' slopes; 0.41, 0.61 of the angle's slope | miss on the angle |
| the own word of my form against S4r's built form, liquid | inside 0.1 | -1.270 against -1.338 | pass |

The planted fault of these readings: `whole6.mjs` formed with the first reading of a colour (the overlap with the
lone states) gave ice's stretches above the pair pulls' alone, the wrong sign; the reading by the moved
coordinate's own weights took its place and every run was made again. The gate with planted faults proper is the
tier's (task 5).

## Task 1. The arms' own colours

A colour is read on the water's own states under its summed pull: the bend is the mean step weighed by the angle's
weights from the lowest state, and the two stretches are the two roots of the two arms' first moments. The lone
water reads 1600.5, 3649.8 and 3747.9 cm^-1.

**(a) The bonded pair at law 7's rest**, -21.536 kJ/mol, the oxygens 2.9083 angstrom apart.

| water | bend | low stretch | high stretch | answer |
|---|---|---|---|---|
| the giving one | 1615.9 | 3546.1 | 3721.8 | -0.536 |
| the taking one | 1600.5 | 3641.2 | 3742.2 | -0.050 |

The giving water's bonded arm stands 17.5 mA past the rigid one. Its low stretch is the bonded arm's, 103.7 cm^-1
under the lone water's low stretch.

**(b) Law 7's liquid in a bath at 300 K**, 207 molecules of 24 frames, 55.7 neighbours and 3,054 triples a molecule.

| colour | mean | spread over molecules | by the pair pulls alone |
|---|---|---|---|
| bend | 1619.9 +- 2.5 | 36.1 | 1613.0 |
| low stretch | 3385.0 +- 7.0 | 100.6 | 3511.7 |
| high stretch | 3553.3 +- 5.8 | 83.9 | 3633.4 |

**(c) Law 7's ice at 240 K**, side 22.26 angstrom, 200 molecules of 20 frames, 49.1 neighbours, 2,504 triples.

| colour | mean | spread over molecules | by the pair pulls alone |
|---|---|---|---|
| bend | 1640.1 +- 1.8 | 25.6 | 1629.6 |
| low stretch | 3291.7 +- 4.2 | 59.0 | 3476.8 |
| high stretch | 3440.1 +- 4.2 | 59.2 | 3590.2 |

The colours here are of one water's two arms and angle in its neighbours' pull held still. An arm's motion against
a neighbour's arm, which splits ice's band, is in none of them.

**Which orders the words on main hold.** A pair's word is the answer to one neighbour's pull, to all orders in that
pull on ten states. A triple's word holds the cross of two neighbours' pulls on one water, to all orders in the two,
and the triple's own pull against its own two pair pulls. The words hold nothing of: one triple's own pull against
another neighbour's pull or another triple's own pull; three and more pair pulls together; the states past the ten.

## Task 2. The level whole, beside the words as built

The level whole is the lowest level of the water's states under the sum of every neighbour's pull under 14 bohr and
of every triple's own pull, on the 343 states, less the lone water's. The words as built are the pairs' answers,
the crosses of two and the own word, on ten states. "past" is the level on ten states less those three sums.
"short" is the level on 343 states less the level on ten.

| part | liquid, 300 K | its push, MPa | ice, 240 K | its push, MPa |
|---|---|---|---|---|
| the level whole, 343 states | -2.686 +- 0.084 | -365 +- 13 | -3.841 +- 0.055 | -596 +- 9 |
| the level whole, ten states | -2.652 +- 0.082 | -352 +- 13 | -3.766 +- 0.053 | -566 +- 9 |
| the pairs' answers | -1.324 +- 0.028 | -97.8 +- 3.0 | -1.471 +- 0.019 | -98.9 +- 2.3 |
| the crosses of two | -0.021 +- 0.022 | 7.3 +- 3.2 | -0.203 +- 0.015 | -20.1 +- 2.5 |
| the own word, by `own6` | -1.270 +- 0.038 | -245.0 +- 6.8 | -1.965 +- 0.028 | -385.0 +- 4.4 |
| the own word, S4r's built form | -1.338 +- 0.027 | -225.8 +- 4.5 | -1.941 +- 0.019 | -326.8 +- 2.9 |
| past | -0.037 +- 0.019 | -16.4 +- 5.3 | -0.126 +- 0.016 | -61.4 +- 4.0 |
| short | -0.034 +- 0.003 | -12.8 +- 1.2 | -0.075 +- 0.003 | -30.0 +- 1.2 |
| **the level whole less the words** | **-0.071 +- 0.019** | **-29 +- 5** | **-0.201 +- 0.016** | **-91 +- 4** |

The pushes are at 1 g/cm3; ice's at its own density are 0.93 of them. A slope in ln density is read at still
places: each frame is read at its spread times e^-0.015 and e^+0.015, the molecules rigid, and the slope is a third
of the difference over 0.03, with its sign turned. Places walked at two densities are not read.

Three molecules were read with every answer on 60 states. Of "short", -0.050 there, the pairs take -0.002, the
crosses -0.0005, the own word -0.012 and "past" -0.035: the states past the ten matter where pulls sum, and not in a
pair's word.

The difference in the liquid, -0.071 +- 0.019 kJ/mol a molecule, is over the note's 0.05. Task 5 stands.

## Task 3. Ice's offset

`rest6.mjs` forms every row's word of the arms with the rest energy alone. The rest energy of a water under a pull
is the least of the kernel's own lone-molecule surface with the pull, S4d's 343 places joined by the one polynomial
of degree six a coordinate through them, less the lone water's own least. The zero-point part of an answer is S4r's
answer on ten states less that. A pair's word loses the zero-point part of its two answers. A triple's loses that of
each water's answer to both others with the own pull of `own6.mjs`, less that of its answers to each alone. The
head's charge and bendings stay law 7's. `map5s.mjs --arms` and `--lay` form the variant of law 7 on a copy of the
rows and of the text, and `build_s5s.sh` builds `runs/rest/kernel_rest.wasm`. Law 7's files keep their bytes.

In the liquid's draws the pairs' words, -1.31 kJ/mol a molecule, are their zero-point part within 0.02: the rest
energy alone holds -0.005 to -0.023 of them. Of the triples' words of the fifth liquid's twins, -1.265, the
zero-point part is -1.142.

| ice | law 7 | the rest energy alone | the zero-point part takes off |
|---|---|---|---|
| at rest, 1 K: the least energy, kJ/mol | -63.09 | -58.93 | 4.16 |
| at rest: its side, angstrom; its density, g/cm3 | 21.85; 0.970 | 22.11; 0.937 | 3.4% of the volume |
| 240 K with free ends: side; density | 22.11; 0.9346 +- 0.0004 | 22.31; 0.9060 +- 0.0003 | 3.06 +- 0.05% |
| 240 K inside: side; density | 22.26; 0.9275 +- 0.0009 | 22.55; 0.8962 +- 0.0007 | 3.37 +- 0.12% |

How each was got: at rest by `grow5s.mjs --cold`, columns of 2 and of 5 cells at five sides, 6 ps in a bath at 1 K;
at 240 K by `walk5s.mjs`, 600 molecules, 50 ps, at the sides 22.3, 22.6 and 22.9 angstrom, read past 20 ps where
nothing pushes on the sides, and one walk of 1,200 molecules at 22.3 for the free ends, as law 7's own reading
(`s5s_runs/walks/i240w*`). Law 7's column is its own record.

**The arms' zero-point part takes 3.4% off ice's volume, at rest and at 240 K.** The leading machine foretold 6 +-
1.5% if the arms are held rightly and near 3.5% if the offset sits there. The reading is the second.

## Task 4. The measured band positions: the bars, written before the look

The walked numbers are final. An uncoupled OH stretch is one arm's own, so the walked number beside it is the mean
of the water's two stretches. A band is met where the walked number stands within 25 cm^-1 of the measured one, and
missed else, of either sign.

| band | walked, cm^-1 |
|---|---|
| the bonded pair's bonded stretch | 3546.1 |
| the liquid's uncoupled OH stretch at 300 K | 3469.2 +- 6.4 |
| ice's uncoupled OH stretch at 240 K | 3365.9 +- 4.2 |

## Task 4. The look, made once, after the bars above were pushed

Three web searches; arxiv.org and nist.gov are not reachable, and every measured number here is read in a search's
summary and is said to be so.

| band | walked | measured, as the summaries have it | |
|---|---|---|---|
| the bonded pair's bonded stretch | 3546.1 | 3601, and 3597.4 in helium droplets | missed, 55 under |
| the liquid's uncoupled OH stretch, 300 K | 3469.2 +- 6.4 | 3415 to 3425, HOD in D2O | missed, 44 to 54 over |
| ice's uncoupled OH stretch, 240 K | 3365.9 +- 4.2 | 3279 at 123 K, HOD in ice Ih, rising with temperature | missed, 87 over the 123 K band |

The pair's band has a second assignment in the summaries, 3537 and 3549 cm^-1 for the bonded stretch with 3601 the
taking water's; against that one the walked 3546.1 is met. The field's accepted one is 3601. No measured ice band
at 240 K came back; the summaries give no slope, and no slope of a size that a band has between 123 K and 240 K
brings 3279 within 25 of 3365.9.

The walked colours are of one water in its neighbours' pull held still, on S4r's forms. In the liquid and in ice
they stand too high: the arms give back too little. In the pair the bonded arm gives back too much.

Sources: [the water dimer's bonded stretch](https://www.researchgate.net/publication/6553416_Hydrogen_Bonded_OH-Stretching_Vibration_in_the_Water_Dimer),
[the dimer in jets](https://pmc.ncbi.nlm.nih.gov/articles/PMC9157493/),
[a table of OH bands](https://pubs.rsc.org/en/content/articlepdf/2018/cp/c8cp06281a),
[HOD in ice Ih at 123 K](https://arxiv.org/pdf/2502.15557).

## Task 5. The tier S4m

Brief 33, `engine/kernel/briefs/SUMMED.md`; results, `engine/kernel/S4M_RESULTS.md`. The referee is
`water5/sum4.rs`, the kernel `src_s4m/9s_summed4.wat` in `kernel_s4m.wasm`, a fork of S4r whose records hold by
bits. It forms a triple's own pull as slopes and curves, answers the summed pull of all neighbours on twenty
states, and reads what S4r's words miss of a molecule. The gate is 7 of 7 and the planted faults 12 of 12; the
referee's own checks 4 of 4; the module is its pins by bits.

| what the words miss, kJ/mol a molecule | the liquid, 300 K | ice, 240 K |
|---|---|---|
| on trial, `whole6.mjs`: the host's own pull, 343 states | -0.071 +- 0.019 | -0.201 +- 0.016 |
| the tier: the module's own pull, twenty states | -0.036 +- 0.021 | -0.198 +- 0.015 |
| the own pull's form's doubt, ten forms each a tenth short | 0.047 | 0.058 |
| the tier's push at 1 g/cm3, places that stand still, MPa | -13.5 +- 5.3 | -64.9 +- 4.4 |

The trial's reading crossed the note's 0.05 in the liquid, and the tier was built on it. The tier's own reading in
the liquid is under 0.05 and under its form's doubt. In ice the words miss 0.2 kJ/mol a molecule by both.

## What is not done, and why

- **Places walked at two densities.** Every slope in ln density here is at places that stand still. A second walk
  of each phase at another density was not made.
- **The own pull on twins.** Both forms of the own pull stand on the 482 triples with nineteen places. Its doubt is
  the largest of every number of tasks 2 and 5. More such triples need S4b's, S4l's and S4c's solves, which this
  line did not run.
- **Task 3 with the head.** The variant keeps law 7's charge and bendings. The head with the rest shape's own was
  not formed.
- **Arms moved together.** A colour here is one water's. Two waters' arms that ring together are in none.
- **`CAMPAIGNS.md`, the register and the CI block** for S4m are the research lead's to word. None is changed.
- **A pull request.** None is opened.

## The arms in a crowd: the bar, written before the solves

A message of the leading session, read after the tasks above were pushed, asks for one more reading. One water
stands among one, two, three and four of its bonded neighbours at ice's places, the oxygens 2.65, 2.70, 2.76, 2.83
and 2.90 angstrom apart. Its arms' lowest level under the neighbours' pull is read on the kernel's own surface of
the lone molecule, beside the arms' word as law 7 holds it for the same places: the size, and the slope with the
oxygens' distance, for each number of neighbours.

Foretold on the leading machine if ice's offset sits here: the solved slope is 1.3 to 1.6 times the word's at four
neighbours and near 1.0 at one. If it is 1.0 +- 0.1 at four, the arms are cleared and the turnings are next.

## The arms in a crowd: the reading

`crowd6.mjs`. The water stands rigid, and its neighbours stand along the four lines of a regular tetrahedron: D1
and D2 take a bond from it, A1 and A2 give it one. One neighbour is D1; two D1, A1; three D1, A1, D2; four all.
The kernel's own solves reach every pair and every triple of the crowd: 260 solves of pairs by second order in
aug-cc-pVDZ (`p_solve` of `kernel_s4b.wasm`), 570 of triples (`l_third` of `kernel_s4l.wasm`), each at rest and at
the moves of every water. No module solves four waters or five, so what three and four neighbours do that no two
of them do is left out of every column.

- **solved**: the water's lowest level on all 343 states under the sum of the solved pulls: each pair's gain at the
  water's six moves, with what S4r's forms say of CCSD(T)'s step and of the limit's part, and each triple's third.
- **summed**: the answer to the law's summed pull, by `kernel_s4m.wasm` on twenty states.
- **word**: what S4r's words of the crowd's pairs and triples hold, as law 7's rows have them.

The level, kJ/mol, at 2.65, 2.70, 2.76, 2.83 and 2.90 angstrom, and the slope of the least line through the five,
kJ/mol an angstrom:

| neighbours | | 2.65 | 2.70 | 2.76 | 2.83 | 2.90 | slope | over the word's |
|---|---|---|---|---|---|---|---|---|
| one | solved | -0.805 | -0.763 | -0.718 | -0.668 | -0.617 | 0.744 | 0.92 |
| | summed | -0.812 | -0.771 | -0.721 | -0.663 | -0.609 | 0.815 | 1.01 |
| | word | -0.809 | -0.768 | -0.719 | -0.662 | -0.608 | 0.806 | |
| two | solved | -1.518 | -1.395 | -1.263 | -1.125 | -0.999 | 2.068 | 0.98 |
| | summed | -1.499 | -1.381 | -1.244 | -1.097 | -0.968 | 2.130 | 1.01 |
| | word | -1.491 | -1.374 | -1.240 | -1.093 | -0.966 | 2.104 | |
| three | solved | -2.070 | -1.915 | -1.761 | -1.605 | -1.461 | 2.410 | 0.78 |
| | summed | -1.914 | -1.794 | -1.661 | -1.512 | -1.377 | 2.146 | 0.69 |
| | word | -2.246 | -2.049 | -1.846 | -1.640 | -1.466 | 3.106 | |
| four | solved | -3.320 | -3.038 | -2.738 | -2.428 | -2.147 | 4.669 | 0.82 |
| | summed | -3.085 | -2.851 | -2.578 | -2.279 | -2.016 | 4.292 | 0.75 |
| | word | -3.571 | -3.224 | -2.849 | -2.466 | -2.145 | 5.701 | |

**Against the bar: neither foretold case.** At one neighbour the solved slope is 0.92 of the word's and at two
0.98. At four it is 0.82 of the word's, not 1.3 to 1.6 and not 1.0 +- 0.1. The word is the steeper: in a bare
crowd of four the words hold 0.25 kJ/mol more than the level whole at 2.65 angstrom, 0.11 at 2.76 and nothing at
2.90. The words add a term a pair and a term a triple, and from three neighbours on those terms hold more than the
one answer to all the pulls at once. The law's summed pull says the same with its own forms, 0.75.

The arms' words do not hold ice too loosely at its first shell. They hold it more tightly than the level whole
does, by a fifth of the slope. In the walked ice of task 2, with all 49 neighbours, the level whole stands under
the words by 0.20 kJ/mol: the words' surplus of the first shell is there, and the farther neighbours turn the sum.
