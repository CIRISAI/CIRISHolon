# Brief: law 7 at ice's own places (the line of machine 9, issues #548 and #551)

Build mode. Law 7's ice is 2.5 to 2.7% too light from 10 to 265 K, and closing it takes 260 ± 60 MPa inward
(`water_runs/notes/ICE.md`). This build reads one of the three places that can hold the offset: the law's own
electrons at ice's places. It forms no law and changes no module. This file is edited in place as the build learns.

## 1. What it does
- **It draws ice's own pairs and triples** from law 7's ice at rest and from its walk at 240 K, and the liquid's from
  its walk at 300 K as the control.
- **It solves each fresh**, by the modules and at the levels that law 7's map is formed at, and reads law 7's own
  pair part and three-water part at the same places.
- **It sums the difference over ice's lattice**: the energy a molecule that law 7 misses in ice, and, from the same
  places with the lattice strained by −2% and +2% in volume, the push that the miss makes.
- **The demo**: `node water_runs/ice/ice9.mjs read`, the tables of `water_runs/ice/REPORT.md`.
- **Not in it**: a new law, a new module, the nuclei's motion, the arms' level in the summed pull (machine 6).

## 2. Basis
| what the build stands on | number | where |
|---|---|---|
| a pair's line is `h_pair`'s limit, `d_pair`'s step and the arms' word | the map's limit word on 600 kept lines within 6e-8 kJ/mol; its step word on 156 within 1e-8 | `map5s.json`, `s4h_runs`, `s4n_runs` |
| a triple's line is `w_third`'s limit and the arms' word | the map's third word on 383 kept lines within 1e-4 kJ/mol | `s4w_runs` |
| the arms' word of a place by `r_words` | 400 map rows within 6e-8 kJ/mol; it does not read the pair's energy | `kernel_s4r.wasm` |
| law 7's reading of a row: `s_two`, `s_three` | the gate's S5 reads fresh twins by them | `gate5s.mjs` |
| what the folds leave of a pair to 2.75, 2.9 Å and from 4.2 to 4.8 Å | 0.072, 0.043, 0.005 kJ/mol rms | `S5S_RESULTS.md` |
| what the folds leave of a triple to 2.9 Å by its middle side | 0.111 kJ/mol rms | `S5S_RESULTS.md` |
| ice at rest under law 7 | side 21.85 Å, 0.970 g/cm³, −63.09 kJ/mol | `S5S_RESULTS.md` |
| ice at 240 K with nothing pushing on its sides | side 22.26 ± 0.02 Å | `S5S_RESULTS.md` |

Modules, by the first 16 digits of their sha-256, as the map's head names them: `kernel_s4h.wasm` 1668df6cf2fc7d8e,
`kernel_s4n.wasm` 682cf5048c3d038b, `kernel_s4w.wasm` 828ac96200e38f11, `kernel_s4c.wasm` ca9ebba448c3ec7a,
`kernel_s4r.wasm` 276b868fbdc43cbc, `kernel_s5s.wasm` bf46a33742031af4.

## 3. Choices made here
1. **The triples' level is the map's**: second order in the three's own functions with the wider space's shift
   (`kernel_s4w.wasm`, `w_third`). `kernel_s4t.wasm` solves a third in STO-3G, and no row of law 7 is formed there.
2. **A bond** joins two waters whose oxygens stand under 3.2 Å with a hydrogen of one under 2.4 Å of the other's
   oxygen. **Second neighbours** share a bonded neighbour and no bond. **A triple** is a water with two of its bonded
   neighbours, in three classes by the bonds its centre gives to the two: both, none, one.
3. **A strain** moves each water whole: the oxygens' places are scaled about the first by `(1 ± 0.02)^(1/3)`, and
   every water keeps its turning. The slope is `(miss(+2%) − miss(−2%)) / (ln 1.02 − ln 0.98)`.
4. **The miss is the solve less the law.** The push it makes inward is `d miss / dV`, MPa; a positive number presses
   the ice together.
5. **A molecule of ice meets** 2 bonds, 6 second neighbours and 6 such triples: 1 where it gives both, 1 where it
   takes both and 4 where it gives one. The classes are drawn 20 each and weighed 1, 1, 4. The liquid's counts are
   read of its frames by the same rule.
6. **Free ends stay out**: a centre stands in the middle three of a column's five cells.
7. **One process a solve**, at most four at once, under 13 GB together: `d_pair` takes 3.3 GB.

## 4. Build, precisely
- `water_runs/ice/ice9.mjs frames` walks and keeps the frames: ice at rest (5 cells at the side 21.85 Å, 6 ps in a
  bath at 1 K), ice at 240 K (side 22.26 Å, 25 ps on law 7's clock, a frame every 5 ps from 10 ps), the liquid at
  300 K (4 ps at 500 K, 45 ps, a frame every 5 ps from 30 ps).
- `draw` writes `places.json` by a seeded draw: of ice 60 bonds, 60 second neighbours and 60 triples, half from the
  rest and half from the walk, each at three volumes; of the liquid 30 of each. Each water is the head's rigid one.
- `solve` runs the list, a line a solve in `runs/solves.jsonl`: `h` (`h_pair`), `n` (`d_pair`), `w` (`w_third`),
  and `c` (`w_solve` to CCSD(T), the ice's unstrained triples alone). A stopped list goes on where it stood.
- `read` prints the tables. An error is the scatter of the places of a kind over the root of their count; a strain's
  slope is read place by place.
- `check` is the one check, and `plants` its planted faults.

## 5. Done when
| test | green iff |
|---|---|
| C1 the line | on the map's own rows with kept lines, the host's pair words and triple words are the map's within 1e-6 and 2e-4 kJ/mol |
| C2 the places | every place is the head's rigid water within 2e-6 bohr; a bond, a second neighbour and a class are what choice 2 says, read again from the place alone |
| C3 the strain | the oxygens' distances of a strained place are the unstrained ones times `(1 ± 0.02)^(1/3)` within 1e-9, and each water's turning is kept |
| C4 the lattice | in the frame of ice at rest every middle molecule has 4 bonds, 12 second neighbours and 6 triples in classes 1, 1, 4 |
| C5 the law | `s_two` and `s_three` say the map's own rows within 3 of what the folds leave out, a shell |

**Planted faults**, one edit each: the step with the other sign; the limit as solved in place of the pair's
functions; a strain of every nucleus about the first oxygen; the classes of "both" and "none" changed over; a
second neighbour taken where a bond stands; the law's reading in hartree left unconverted.

## 6. First measurements
Written before any solve of this build.

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| I1 the miss of a bond in ice, the solve less the law | 0.00 ± 0.05 kJ/mol | its error under 0.03 | more bonds are drawn |
| I2 the miss summed over ice's lattice | within ± 0.15 kJ/mol a molecule | its error under 0.10 | reported as read |
| I3 the push of the miss in ice | within ± 50 MPa: the offset does not sit here | its error under 25 MPa | more places at three volumes |
| I4 the liquid's miss beside it | 0.06 ± 0.04 kJ/mol a molecule, as the folds leave | its error under 0.10 | reported as read |
| I5 a solve's cost here, s of a processor | `h` 67, `n` 300, `w` 55, `c` 253 | | reported as read |

## 7. Tasks
1. What the map holds of ice, one table. 2. The frames, the draw, the solves, the miss by kind and summed.
3. The strained places and the push. 4. The liquid's control. 5. Past triples. 6. Ice at rest laid apart.
7. The published values, looked at once. 8. The rows for the map's next edition, if I3 reads over 50 MPa.

## 8. The turning's spring (a task of the leading session, 27 December 2026)
Written before any of its solves. On trial on the leading machine, law 7's ice at 0 K with no count in it stands
2.4 kJ/mol a molecule short, and its lattice at rest without the arms' zero-point part within 0.5. Its rigid motions
hold 18.05 kJ/mol a molecule as half quanta, 14.7 of them in the three turnings, 584 to 1,113 cm⁻¹. A turning's
spring 10% too stiff is 1.4 kJ/mol. This part reads that spring against fresh solves.

- **The places** (`water_runs/ice/spring.mjs draw`, seed 551): five middle waters of ice at rest whose proton
  surroundings differ. Each is turned as a rigid body about its own three axes through its centre of mass by −20,
  −10, +10 and +20°, and moved along each by −0.15 and +0.15 Å, its four bonded neighbours standing still. `x` runs
  from the second hydrogen to the first, `z` is the bisector, `y` is `z × x`. A place is one of the four pairs or of
  the six triples that hold the central water: 950 places.
- **The solves** are the twins' own: `h_pair` of every pair and `w_third` of every triple at the rest and the 18
  moves; `d_pair` at the rest and at ±20°, so the step's second slope is read of three points. The travels' steps
  come last in the list.
- **The readings** (`spring.mjs read`): the second slope at the rest, of five points for a turning and of three for
  a travel, solved and by law 7, part by part: the pairs, the three-water part (`s_three`), the far third, and the
  arms' words apart. The ratio is the law's slope over the solved one, with its error over the waters.
- **What is not in it**: neighbours past the four, which a turning also moves against; the whole answer among four
  and more, for which no module solves (part 5 of the report).

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| I6 the solved slopes of the five waters, an axis | they agree | within 10% of their mean, an axis | waters are added |
| I7 the law's turning spring over the solved one | 1.10 to 1.25 if ice's offset sits here; 1.00 ± 0.05 clears the turnings | its error under 0.05 | reported as read |
| I8 the same for a travel, the control | 1.00 ± 0.10 | | reported as read |

**Planted fault**: law 7 read with its three-water part left out moves the ratio by more than its error; the reading
prints that ratio beside the whole one.
