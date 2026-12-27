# S4m results: the level in the summed pull

Built in build mode from its brief, `engine/kernel/briefs/SUMMED.md`; no stake. The module
`engine/kernel/kernel_s4m.wasm` (`build_s4m.sh`; 2,026,424 bytes, 0 imports, 5,068 pages, 267 exports, sha256
`4c1d68b17684c5202f5e0db6ed965827522a0d784a1db4002f60b8e1f4fbbda3`) is S4r's fragments with the memory's map forked
and two new ones, `src_s4m/9s_summed4.wat` and its record `9m_summed4.wat`, digest 0xb3b738803346f98d.

## The finding

**The kernel lets a water answer all of its neighbours at once, and reads what the pairs' and the triples' words
miss of that answer.** It adds the pull of every neighbour under 14 bohr and the own pull of every triple of one
molecule, six numbers each, answers the sum on twenty of the lone water's states, and takes off what S4r's words
hold. On law 7's own places, kJ/mol a molecule:

| | the liquid, bath at 300 K | ice at 240 K |
|---|---|---|
| molecules, frames | 216, 24 | 200, 20 |
| neighbours and triples a molecule | 55.7, 3,054 | 49.1, 2,504 |
| the answer to the sum, twenty states | -2.635 +- 0.084 | -3.843 +- 0.050 |
| what the words hold of it | -2.600 +- 0.069 | -3.645 +- 0.043 |
| **what the words miss** | **-0.036 +- 0.021** | **-0.198 +- 0.015** |
| the form's own doubt of that | 0.047 | 0.058 |
| its push at 1 g/cm3, at places that stand still, MPa | -13.5 +- 5.3 | -64.9 +- 4.4 |

An error is that of the mean over the frames' molecules. The form's own doubt is the jackknife of ten forms that
each leave a tenth of the solved triples out: the ten read -0.024 to -0.074 in the liquid and -0.154 to -0.225 in
ice. In ice the words miss a fifth of a kJ/mol, three of the form's doubts from 0. In the liquid what they miss is
under the form's doubt.

The push is a third of the difference of two readings of each frame, its waters carried whole from the origin by
e^-0.015 and e^+0.015, over 0.03, with its sign turned, times 55.51. Ice's push at its own density is 0.93 of the
row's. Places walked at two densities are not read.

## The tests

`node gate4m.mjs`, 13 s of a processor: 7 of 7.

| test | bar | reading | |
|---|---|---|---|
| M0 bits | the pins', and S4r's R0 on this module | two molecules' 1,302 calls, eight triples' columns, six answers, eight numbers and the record are the referee's by bits; R0 green | pass |
| M1 the level | 1e-13 hartree; 1e-13; 1e-9 kJ/mol | 200 pulls: 5.6e-17 from the gate's own levels; twenty states over ten by 0; the first ten states 9.1e-14 kJ/mol from S4r's answer | pass |
| M2 the columns | by bits; 1e-15 | 30 triples: no column off; the own pull 0 off | pass |
| M3 a molecule | 1e-9 kJ/mol; 1e-9 | the gate's own sums 1.1e-13 off; the others exchanged 2.5e-18 | pass |
| M4 alone | 1e-3 kJ/mol, moved from 0 | 14 triples with the third water 60 bohr off: the own pull 9.1e-5 kJ/mol a bohr, the part 1.2e-6 | pass |
| M5 the forming | under what the folds leave out | 1,446 rows: 0.79 of it at the most | pass |
| M6 the rest | the pins' refusals, no import, 5,068 pages | 13 calls as the pins have them | pass |

M4's first bar was 0. The module read 1.2e-6 kJ/mol, since a gathering's plain words do not end at a distance, and
the bar is S4r's R5's now. No other bar moved.

The referee's own checks, `cargo test --release -p holon-kernel-ref --test kernel4m_ref`: 4 of 4. The pins are what
it computes; the turns' lowest level leaves a pivot under 1e-12 and a level a millionth off leaves none; a triple
with its others exchanged keeps its own pull; `a_level` is the answer to the sum less the calls' own answers.

**Planted faults**, `node plants4m.mjs`: 12 of 12 caught. Each is one edit of `9s_summed4.wat`.

| fault | red |
|---|---|
| the curve without its half; the rest's move left out of the slope; one sweep; the turn of a negative angle with the other sign; the highest of the diagonal | M0, M1, M3 |
| a column without its second product; the two neighbours' gatherings exchanged | M0, M2, M3, M5 |
| the difference of the arms with the sign of the sum | M0, M2, M3 |
| the own pull left out of the sum; a triple's part without one of its singles; the far water's pull kept; what the words hold added | M0, M3 |

## First measurements

| number | on trial | read |
|---|---|---|
| FM1 what the words miss, the liquid; its push | -0.071 +- 0.019; -29 +- 5 MPa | -0.036 +- 0.021, the form's doubt 0.047; -13.5 +- 5.3 MPa |
| FM2 the same of ice | -0.201 +- 0.016; -91 +- 4 MPa | -0.198 +- 0.015, the form's doubt 0.058; -64.9 +- 4.4 MPa |
| FM3 a molecule of 52 pairs and 600 triples | none | 29 ms of a processor, the median of five |
| FM4 the forming | 57 s | 58 s with five ridges, 95 s with seven |

The trial stood on the host's gatherings, whose plain words are switched off from 12 to 14 bohr, and on all 343
states. The module's gatherings have the plain words whole, and it has twenty states.

**The own pull as the module forms it**, 482 solved triples, 1,446 rows, kJ/mol a bohr, a radian and their squares,
by the shells of the middle side to 2.9, 3.2, 3.6, 4.0, 4.6, 5.6 angstrom and past it:

| target | ridge | its size | left out by the folds |
|---|---|---|---|
| the arms' slopes, half their sum | 0.003 | 2.636 1.527 0.743 0.396 0.291 0.153 0.094 | 0.220 0.216 0.097 0.074 0.043 0.019 0.010 |
| the angle's slope | 0.001 | 1.257 0.852 0.498 0.379 0.276 0.121 0.074 | 0.565 0.518 0.289 0.169 0.111 0.036 0.025 |
| the arms' curves, half their sum | 0.01 | 4.596 2.670 1.261 0.673 0.492 0.255 0.153 | 0.467 0.441 0.227 0.158 0.085 0.044 0.023 |
| the angle's curve | 0.1 | 1.942 1.053 0.602 0.280 0.192 0.107 0.057 | 0.498 0.347 0.204 0.151 0.093 0.035 0.023 |
| the arms' slopes, half their difference | 0.3 | 2.581 1.506 0.742 0.386 0.289 0.151 0.087 | 0.349 0.314 0.191 0.133 0.088 0.058 0.025 |
| the arms' curves, half their difference | 0.1 | 4.294 2.565 1.248 0.674 0.494 0.255 0.151 | 0.596 0.565 0.318 0.207 0.154 0.086 0.030 |

The angle's slope is the least known: the folds leave 0.45 and 0.61 of its size in the two nearest shells.

## What is not done

- No term of law 7 takes what the words miss. It is a molecule's, of all its neighbours at once.
- The own pull stands on 482 triples. Its doubt, 0.047 kJ/mol a molecule of the liquid, is over what the words miss
  there. Twins of triples with nineteen places take it down, and none is solved here.
- The register's statement, `CAMPAIGNS.md` and the CI block are the research lead's to word.
- The hosts' own lines have no planted fault: every fault is in the module's text.
