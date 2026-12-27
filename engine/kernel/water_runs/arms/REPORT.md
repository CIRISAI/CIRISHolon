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
| `runs/` | the kept frames, every molecule's line, the logs, the variant of law 7 of task 3 |

## The checks, each with its bar written before the run

| check | bar | reading | |
|---|---|---|---|
| the ten lowest of the 343 levels against S4d's own `v_level` | equal by bits | equal by bits | pass |
| the answer on the ten states against `r_answer` of S4r | 1e-9 hartree | under 1e-12 | pass |
| the liquid's pairs' words a molecule against S4r's record, -1.290 +- 0.052 | inside two errors | -1.324 +- 0.028 | pass |
| the pairs' push against S4r's record, -98 +- 4 MPa | inside two errors | -97.8 +- 3.0 | pass |
| the pair pulls alone, past second order, against the lead's -0.0042 +- 0.0002 | inside two errors | -0.0040 +- 0.0008 | pass |
| the lone water's colours on 60, 120 and 343 states | agree within 0.5 cm^-1 | within 0.1 | pass |
| the own pull's form, left out by the folds, of the size | under a quarter in each of the two nearest shells | 0.12, 0.17 of the arms' slopes; 0.41, 0.41 of the angle's slope | miss on the angle |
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

One thing stands open beside it. The own word of `own6`'s form pushes 19 MPa more than S4r's built form in the
liquid and 58 MPa more in ice. S4r's form is formed on twins' slopes and `own6`'s is not. The level whole needs the
own pull as slopes and curves, which S4r's form does not hold, so the tier forms it anew on twins.

## Task 4. The measured band positions: the bars, written before the look

The walked numbers are final. An uncoupled OH stretch is one arm's own, so the walked number beside it is the mean
of the water's two stretches. A band is met where the walked number stands within 25 cm^-1 of the measured one, and
missed else, of either sign.

| band | walked, cm^-1 |
|---|---|
| the bonded pair's bonded stretch | 3546.1 |
| the liquid's uncoupled OH stretch at 300 K | 3469.2 +- 6.4 |
| ice's uncoupled OH stretch at 240 K | 3365.9 +- 4.2 |
