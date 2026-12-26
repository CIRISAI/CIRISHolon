# S5x results: the kernel forms its whole law of water from pairs of waters

Built in build mode from its brief, `engine/kernel/briefs/CROSSING.md`; no stake. The module
`engine/kernel/kernel_s5x.wasm` (`build_s5x.sh`; 202,095 bytes, 0 imports, 1,354 pages, sha256
`1f973b4a9bf925daeb67baff24e41fd09aa58d93c7fa3e1ff8e23faf21c6534c`) is the law's module with a fork of its water text,
two hand-written fragments, the fit `src_s5x/9w_fit5.wat` and the crossing `src_s5x/9x_cross5.wat`, and the map of the
pairs, `src_s5x/9y_map5x.wat`, which `map5x.rs` writes from the pairs the kernel solved, `map4p.json`.

## The finding

**The kernel forms every number of its law of water from pairs of waters it solved itself.** One call, `x_fit`, reads
64 pairs and 48 readings of the exclusion step, which `kernel_s4p.wasm` solved from the nuclei (`S4P_RESULTS.md`). It
forms three walls, two contacts, the rate and the 60 sites of an electron's crossing from one water to the other, and
the rate that blends a pair's four contacts. None of them is typed. The call files them as record 2 of the law's bank,
and `x_law` lays it. It takes 85 ms, the median of five processes.

**They are the engine's own numbers.** The kernel's pairs stand within 1.6e-10 hartree of the engine's record, where
both solves stop. The law answers with every rate of its grids unmoved, and with no other number of the table below
over 3.0e-6 of itself off the engine's. The crossing stands within 1.6e-10 hartree of the record at the 65 pairs. No
reading of this file that names a bond, a pair or a force moved in the figures printed. On the engine's own record the
same call gives the engine's numbers within 2.9e-9, but for the two contacts' amplitudes, 9.4e-7 and 3.3e-6 off: the
engine halves an interval to 1e-6, and the kernel forms a quotient.

**With the crossing two waters hold a hydrogen bond.** A pair drawn along the line of its oxygens is lowest at
2.862 Å, at −15.62 kJ/mol. Without the crossing it is lowest at 3.597 Å, at −3.96. At 2.862 Å the crossing holds
−27.39 kJ/mol and the other six columns push with 11.77.

**The law stands 5.44 kJ/mol from the exact answer in its basis**, the root mean square over the engine's 65 pairs.
Six columns stand 32.56 from it.

**The force is the energy's slope at every place read.** The law runs on a blend of a pair's four contacts. Where two
of them tie, the shortest contact alone jumps by 0.70 kJ/mol, and the blend has no jump.

**Its step is 0.625 fs, a quarter of the older laws'.** The blend turns the force from one contact to the next over
0.0096 Å, and a hydrogen at 300 K moves 0.029 Å along an axis in 2.5 fs. The brief halves the step while the drift is
over its bar, and two halvings bring it under.

**It is fast.** A step of 1,200 molecules takes 13.5 ms on one thread with all seven columns and 9.4 ms with six. Run
in turn in one process the two stand 1.40 apart. The fork forms a pair's sites two at a time, and six columns take half
of the law module's 18.6 ms for the same bits. At its shorter step a picosecond of record 2 takes 5.6 times one of
record 1.

## The numbers of the law

`node cross5x.mjs` prints these. The last column is the difference over the engine's number.

| number | the kernel's | the engine's | unit | apart |
|---|---|---|---|---|
| wall O-O | 948.0491122335106 | 948.0487358002 | hartree | 4.0e-7 |
| its rate | 2.4000000000000004 | 2.4 | one over bohr | 1.9e-16 |
| wall H-O | 22.5860516927166 | 22.58605362549 | hartree | 8.6e-8 |
| its rate | 2.2 | 2.2 | one over bohr | 0 |
| wall H-H | 1.5250462558914561 | 1.525046249564 | hartree | 4.1e-9 |
| its rate | 1.75 | 1.75 | one over bohr | 0 |
| least O-O of the 48 readings | 4.7243153116 | 4.724315311564 | bohr | 7.6e-12 |
| least H-O | 2.7807414716 | 2.780741471564 | bohr | 1.3e-11 |
| least H-H | 1.3146058755931513 | 1.314605875619 | bohr | 2.0e-11 |
| the crossing's rate, `c0` | 1.4000000000000001 | 1.4 | one over bohr | 1.6e-16 |
| the crossing's sites | 60 | 60 | | 0 |
| the largest spread of a site | 0.0007090642312164164 | 0.0007090642349 | hartree | 5.2e-9 |
| contact H-O | 17.64369557200166 | 17.643681255 | hartree | 8.1e-7 |
| its rate | 2.36 | 2.36 | one over bohr | 0 |
| contact H-H | 0.7451140048646211 | 0.7451162320433 | hartree | 3.0e-6 |
| its rate | 2.34 | 2.34 | one over bohr | 0 |
| the blend's rate, `β` | 55.1635314722819 | 55.16353128 | one over bohr | 3.5e-9 |

## The tests

`PATH` holds `wasm-tools`. `node gate5x.mjs`, 9 of 9. T0 is
`cargo test --release -p holon-kernel-ref --test kernel5x_ref`, 4 of 4.

| test | reading |
|---|---|
| T0 the referee | the numbers above from the map's bytes; its term is the engine's own `ct_coords` and spline; the pins are what it computes |
| T1 bits | equal to the referee's pins at 894 records of seven scripts, and at every byte the fit writes |
| T2 nothing moved | the fragments are the listed bytes; the fork leaves the code of 114 of the law's 116 forms as it is; the law's gate on this module is green but for L8, which holds the law's own memory and exports |
| T3 the reprint | the crossing as above, in its call and in the pass; the seven columns' total within 1.6e-10 hartree of the record with the field's cut and the amplitudes taken out, and within 1.6e-4 with them in |
| T4 the force | at 638 pairs the eighteen forces are the slope of the kernel's energy within 1.1e-7 kJ/mol an Å, at most 0.50 of the bar, and sum to 2.3e-13 at most |
| T5 the tie | over 97 places through a tie the blend's energy leaves its slope's work by 2.8e-4 kJ/mol at most, and the shortest contact's by 0.70 |
| T6 the sites | the gate solves the 65 equations itself: its weights are the kernel's within 1.9e-12 of the largest, and each site's value comes back within 3.3e-15 hartree |
| T7 the bond | as above, −5.95 thousandths of a hartree under record 2 and −1.51 under record 1 |
| T8 refusals and regime | 29 of 36 calls are refused as listed and move no digest; no import, 174 exports, memory `1354 1354`, no relaxed or fused instruction |
| T9 cost | under the bars of FX1, FX2 and FX5 |

## The first measurements

`node cross5x.mjs --step --bond --drift`. The times are seconds of processor on a quiet machine, the medians of five
processes, and stand in `s5x_runs/out/step.txt`. Eight such readings give FX1 from 1.40 to 1.49.

| number | before any run | its bar | reading |
|---|---|---|---|
| FX1 the step of record 2 over record 1's | 1.3 to 1.8 | 2 | 1.40 |
| FX2 `x_fit` | 0.5 to 0.9 s | 1.5 s | 0.085 s |
| FX3 the drift of record 2 | within twice record 1's | record 0's | 17.7 of the bar at 2.5 fs, 0.3 of it at 0.625 fs |
| FX4 the bond | −5 thousandths of a hartree at 2.8 Å | none | −5.95 at 2.862 Å |
| FX5 the step of record 1 over the law module's | 0.7 to 0.85 | 0.9 | 0.50 |

A step of record 0, TIP3P, takes 5.0 ms. FX3 is the slope of the energy a molecule over 10 ps free, 600 molecules
near 300 K after 5 ps in a bath; a slope inside its error counts as its error.

| record | step, fs | slope, kJ/mol a molecule a ps | its error |
|---|---|---|---|
| 0 | 2.5 | −2.7e-4 | 1.0e-3 |
| 1 | 2.5 | −2.2e-4 | 2.2e-4 |
| 2 | 2.5 | 1.84e-2 | 1.1e-3 |
| 2 | 1.25 | 1.48e-3 | 5.5e-4 |
| 2 | 0.625 | 1.5e-4 | 2.9e-4 |

## The planted faults

`node plants5x.mjs`, 41 of 41 caught: 14 in the fit, 15 in the term, 10 in the law's row and the fork and 2 in the
files. The comparison of bits is red at 39. It is alone at five: the last rate not tried, the shift not taken, a
pair's sum in another order, a block's molecules taken again, and the places past the last molecule. The force alone
finds the Out pair that writes forces, and the regime alone finds one page more.

## Open

- The places of the 65 pairs and of the 48 readings are the engine's record's. `briefs/GROWN.md` fits a law on pairs
  that its own walk visits.
- FX3 is one run an arm, and record 0's slope in it is inside its error. A longer run gives the bar a slope.
- The bench under record 2: the heat capacities, the diffusivities and the front.

## Not claimed

Nothing of real water. The basis is minimal and declared. The molecule is rigid, and two molecules act at a time. At
the pair held out the law reads −13.77 kJ/mol where the exact answer in the basis is −7.21. The rules of the fit are
the engine's, and so are its declared choices: the grids of rates, the weights' floor, the cuts with their bands, and
the 293 K whose `kT` a walk rises by. No constant of ice or of the liquid is read here.
