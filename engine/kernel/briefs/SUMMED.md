# Brief 33: the level in the summed pull

Build mode. S4r (`PULLS.md`) lets a water answer one neighbour's pull, or two with the triple's own pull, on ten of
the lone water's states. A water in the liquid has some 56 neighbours under 14 bohr, and all of them pull at once.
This brief adds every neighbour's pull and every triple's own pull of one molecule, lets the water answer the sum on
twenty states, and takes off what S4r's words hold of it. A number "on trial" was computed in
`water_runs/arms/` before the build. This file is edited in place as the build learns.

## 1. What it does
- **It forms a triple's own pull as a pull**: three slopes and three curves of a water's arms and angle, from what
  the three waters gather of each other. S4r holds the own pull as a finished word.
- **It answers the sum on twenty states.** The ten states of S4r leave 0.03 kJ/mol a molecule of the liquid and 0.07
  of ice above the level on all 343.
- **What it hands up**: for a molecule among its neighbours, what the pairs' and the triples' words miss of its
  answer, by `a_level`. **The demo**, `node run4m.mjs molecule`: one molecule of law 7's ice, the sum of what pulls
  it, its answer, and what the words hold and miss.
- **Not in it**: a term of law 7. What the words miss is a molecule's, of all its neighbours at once, and law 7's
  rows are pairs and triples. Two waters' arms moved together. Arms that walk. Part 6 has what is read.

## 2. Basis and justification
On trial, kJ/mol a molecule, on law 7's own places: 207 molecules of 24 frames of the liquid in a bath at 300 K, 200
of 20 frames of ice at 240 K (`water_runs/arms/REPORT.md`).

| what the build stands on | liquid | ice |
|---|---|---|
| the level in the summed pull on all 343 states | -2.686 +- 0.084 | -3.841 +- 0.055 |
| what the words hold, on ten states | -2.615 | -3.640 |
| what they miss | -0.071 +- 0.019 | -0.201 +- 0.016 |
| of that, the states past the ten | -0.034 +- 0.003 | -0.075 +- 0.003 |
| the level on twenty states over the level on 343, 84 molecules | 0.0015 | 0.0028 |
| the own pull left out by the folds, of its size, the two nearest shells: the arms' slopes; the angle's | 0.12, 0.17; 0.41, 0.61 |

The spine: `CIRISHolon/Fast.lean`, the slow motion on the fast motions' lowest level is a floor of the whole.

## 3. Choices made here
1. **The words stay S4r's.** The tier reads what they miss and replaces none. The own pull's form enters the level
   and the words' part alike, so its doubt enters only where the own pull meets other pulls.
2. **Twenty states and turns.** The matrix of twenty rows is taken to its diagonal by ten sweeps of plane turns, in
   a fixed order, with no test of an end. S4r's search of a lowest level stays S4r's, on ten.
3. **The own pull's columns are products of gatherings**, three ways: what the water gathers of each of the two
   others; what it gathers of one times what that one gathers of the other; what each of the others gathers of it
   times what that one gathers of the other. The second way took what the folds leave of the arms' slopes from 0.33
   of their size to 0.14, on trial.
4. **The forming is the host's**, a ridge in its dual form with ten folds of whole triples, on the module's own
   columns of the 482 triples with nineteen places. The record is data, and the referee reads it as it stands.
5. **A neighbour is a water under 14 bohr.** A triple has both others near the molecule, or one near it and the
   other near that one. In the second kind the far water's pull is left out of the triple's part of the words.

## 4. Build, precisely
Bohr and hartree. The order of every operation is in the head of `water5/sum4.rs`.
- **B1, the module.** `kernel_s4m.wasm`, by `build_s4m.sh`: S4r's fragments, `src_s4m/00_memory.wat` in the place
  of S4r's, `9s_summed4.wat` and the record `9m_summed4.wat`. Three pages past S4r's last, 5,068 in all. Exports
  begin with `a_`. S4r's records hold by bits.
- **B2, the record**, 133,528 bytes: what stands; the rest's move; twenty levels; `X` and `XX` of the three
  coordinates between the twenty states; the own pull's numbers, 2,969 for each of four even targets and 1,195 for
  each of two odd ones; the digest. `run4m.mjs head` writes the head from `kernel_s4d.wasm`'s 343 states and S4r's
  rest, and `run4m.mjs form` the numbers.
- **B3, the columns** of the own pull of water 0 of a triple, `sum4.rs` part 2.
- **B4, the own pull**: the six targets of `PULLS.md` B3, each the sum of its numbers times its parity's columns.
- **B5, the answer**, `a_answer(g, c)`: the least of the diagonal after the turns, less `L_0`, and the constant of
  the moved rest, as `PULLS.md` B6.
- **B6, a molecule.** `a_open`; `a_pair(i)` for each neighbour, the molecule water 0 of the row; `a_triple(i, far)`
  for each triple; `a_level` is `A20(S) - acc`. `a_said` reads the sum, the level, what the words hold, the count
  and the last own pull.
- **B7, the hosts.** `run4m.mjs head|form|script|molecule|read|tell`. `read` takes kept frames and writes a line a
  molecule.
- **B8, the referee** is `water5/sum4.rs`; `examples/pin4m.rs` writes `pins4m.json` and has its shape;
  `tests/kernel4m_ref.rs` are its own checks.

## 5. Done when
| test | green iff |
|---|---|
| M0 bits | the module is its pins on two molecules' calls, eight triples' columns, six answers and the record; S4r's R0 is green on it |
| M1 the level | on 200 pulls the turns give the gate's own lowest level within 1e-13 hartree; twenty states stand at or under ten; the record's first ten states give S4r's answer within 1e-9 kJ/mol |
| M2 the columns | 30 triples' columns are the gate's own products of the module's gatherings by bits, and the own pull is the gate's within 1e-15 |
| M3 a molecule | `a_level` is the gate's own sums within 1e-9 kJ/mol; a triple with its others exchanged keeps its part within 1e-9 |
| M4 alone | a triple whose third water is 60 bohr off has an own pull and a part under 1e-3 kJ/mol |
| M5 the forming | what the record's own pull misses of a shell's solved rows is under what the folds leave out, every target |
| M6 the rest | the refusals; no imports; memory's minimum its maximum |

M4's bar was 0 at first, and the module read 1.2e-6 kJ/mol: a gathering's plain words do not end at a distance. The
bar is S4r's R5's now.

**Planted faults**, one edit each: the curve without its half; the rest's move left out of the slope; one sweep; the
turn of a negative angle with the other sign; the highest of the diagonal; a column without its second product; the
two neighbours' gatherings exchanged; the difference of the arms with the sign of the sum; the own pull left out of
the sum; a triple's part without one of its singles; the far water's pull kept; what the words hold added.

## 6. First measurements
| number | on trial | as the build reads it |
|---|---|---|
| FM1 what the words miss, the liquid at 300 K, kJ/mol a molecule; its push at 1 g/cm3 | -0.071 +- 0.019; -29 +- 5 MPa | `S4M_RESULTS.md` |
| FM2 the same of ice at 240 K | -0.201 +- 0.016; -91 +- 4 MPa | `S4M_RESULTS.md` |
| FM3 a molecule of 52 pairs and 600 triples, ms of a processor | none | reported as read |
| FM4 the forming, s of a processor | 57 | reported as read |

The trial's own pull stood on the host's gatherings with the plain words switched off from 12 to 14 bohr. The
module's gatherings have them whole, so FM1 and FM2 are other numbers than the trial's and are reported as read.

## 7. Tasks
1. The referee and its pins. 2. The text. 3. The hosts and the forming. 4. The gate and its faults. 5. The readings
on the kept frames, and the form's own doubt by forms that each leave a fold out. 6. The results.
