# S5s results: the fine law in the kernel

Built in build mode from its brief, `engine/kernel/briefs/FINE.md`; no stake. The module
`engine/kernel/kernel_s5s.wasm` (`build_s5s.sh`; 1,801,682 bytes, 0 imports, 5,058 pages, 245 exports, sha256
`bf46a33742031af46d99c131bca37ef21e55390bc5d9ba161dc0d5324bf70d59`) is S5u's module with five hand-written fragments
more, `src_s5s/9i_fine5.wat`, `9k_field5.wat`, `9o_turn5.wat`, `9l_law7.wat` and `9e_form5.wat`, and the formed
numbers in `9n_numbers5.wat`, digest `0x7f9d1a3a6df4f7e3`. Its file of rows, `map5s.json` with `map5s.bin`, holds
7,837 pairs and 28,085 triples, each solved by the kernel. `pins5s.sha256` lists them all.

## The finding

**Law 7's liquid in a bath at 300 K stands 0.9% over real water, where law 6's stood 3.4% over and law 5's 10%.** The
pairs' next space, CCSD(T)'s step, the arms' answer formed on the liquid's own pairs and triples, a finer near third
and a finer pair are in it. No measured number of water is.

| law 7, the bath | its places at, K | the walks | g/cm³ | kJ/mol a molecule | foretold | real water at the places' |
|---|---|---|---|---|---|---|
| liquid, 260 K | 255.2 | 4 of 600 molecules, 100 ps | 0.998 ± 0.004 | −47.76 ± 0.04 | 1.015 | 0.995 |
| liquid, 300 K | 294.7 | 16 of 600 molecules, 75 ps | 1.007 ± 0.001 | −44.60 ± 0.02 | 1.015; −45.1 | 0.998; −41.5 |
| the same at half the step | 298.7 | 8 of 600 molecules, 75 ps | 1.007 ± 0.001 | −44.47 ± 0.02 | | 0.997; −41.5 |
| the same, a slab twice as thick | 294.7 | 6 of 1,200 molecules, 60 ps | 1.010 ± 0.001 | −45.64 ± 0.01 | | 0.998; −41.5 |
| liquid, 350 K | 344.2 | 4 of 600 molecules, 75 ps | 0.992 ± 0.002 | −40.91 ± 0.01 | 0.990 | 0.977 |
| liquid, 400 K | 393.8 | 4 of 600 molecules, 75 ps | 0.954 ± 0.001 | −37.33 ± 0.04 | 0.945 | 0.942 |
| ice, 240 K | 235 to 238 | 3 of 600 molecules, 50 ps | 0.927 ± 0.001 | −53.54 ± 0.02 | 0.935; −54 | 0.922; −49.1 |
| ice at rest | 0 | columns of 2 and 5 cells | 0.970 | −63.09 | lighter than the liquid | 0.934; −58.9 |

`node walk5s.mjs read` pools the logs in `s5s_runs/walks`, each past its first 20 ps, on this module's bytes. The
liquid's slabs stand in a bath at the kernel's own pick, a whole look at every second step of 5 fs. A bath holds the
motion half a step off the places, and the places are drawn colder (`RUNS.md`, choice 7): real water is told at their
temperature. Half the step takes that gap from 5.3 K to 1.3, and the density stands within 0.0000 ± 0.0014 g/cm³. The
ice is walked at sides of 21.9, 22.1 and 22.3 Å and is told where nothing pushes on them, 22.26 ± 0.02 Å. A column
twice as tall takes off the pull of its free ends, −77 ± 9 MPa. With it the ice reads 0.935 ± 0.001 g/cm³.

**The nuclei are classical in every walk.** By a published rigid water made for it their motion takes 1.0 to 1.5% off
the density. The count of this law's own walks takes 2.0% off at 300 K, and it takes more than path integrals do
(`COUNTED_RESULTS.md`).

**Steam's second virial coefficient by the same pair is 2.7 to 4.8% weaker than real steam's from 400 to 800 K**, the
nuclei's motion counted to first order. The bar was 5% (`node virial5s.mjs`; real steam by IAPWS-95).

| K | 400 | 450 | 500 | 600 | 700 | 800 |
|---|---|---|---|---|---|---|
| law 7, cm³/mol | −332.2 ± 1.6 | −226.5 ± 1.0 | −164.3 ± 0.8 | −97.2 ± 0.5 | −62.9 ± 0.4 | −42.7 ± 0.4 |
| real steam | −348.8 | −234.7 | −169.6 | −100.1 | −64.7 | −43.8 |
| weaker by, % | 4.8 | 3.5 | 3.1 | 2.8 | 2.7 | 2.7 |

## The row and the melting

The six numbers of the cube's clock and ice's own, by `row5s.mjs`, `s5s_runs/row`. Real water's are printed beside and
enter none of it.

| reading | law 7, classical nuclei | its bar | real water, 273 to 300 K |
|---|---|---|---|
| R1 ice at rest at 60 K, its side and its cells' rise | 21.8593 ± 0.0006 and 7.7542 ± 0.0117 Å | the least lies inside the sides tried: met | |
| R2 ice's heat, 160 to 220 K | 0.05521 ± 0.00027 kJ/mol/K | its error under 5%: met | 0.0375; 0.0270 from 160 to 220 K |
| R3 the liquid's heat at 300 K | 0.10003 ± 0.00141 kJ/mol/K | its error under 10%: met | 0.075 |
| R4 heat spreads in the liquid at 309 K | 14.0 ± 1.8 Å²/ps, 0.78 ± 0.09 W/m/K | its error 13%, the bar 10%: **missed**; its halves 11% apart, the bar 10%: **missed** | 14; 0.61 |
| R5 heat spreads in ice at 192 K | 53.9 ± 3.9 Å²/ps, 1.57 ± 0.14 W/m/K | its error under 10%: met | 115 |
| R6 fronts between ice and liquid | 0.10 ± 0.06, 0.09 ± 0.04, −0.05 ± 0.05, −0.76 ± 0.04, −2.20 ± 0.08 molecules a ps at 260, 275, 290, 305 and 320 K | one grows by over 3 errors: **missed**; one melts: met | |
| R9 the heat of melting | 7.08 ± 0.20 kJ/mol | its error under 10%: met | 6.0 |
| R10 the clock's own ice on this row | 0.0556 composites from Neumann's | 0.5: met | |

**Ice melts at 284 ± 4 K, and real ice at 273.** The number is taken from two readings. The fronts give 282 ± 5 K.
Their melting side is sure and their growing side is not: at 260 and 275 K the ice gains 1.7 and 2.2 of its errors.
The free energies give 287 ± 6 K on trial. Ice's is that of its springs at rest and of its walked energies, the
liquid's that of the sheet's own function from steam up, and the two cross there.

**Ice near its melting is as stiff as real ice.** Ten columns at 240 K, held at five sides in two heights (`FINE.md`,
B14), read ice with nothing pushing on its sides: 22.22 ± 0.02 Å, 0.929 ± 0.001 g/cm³ and 9.4 ± 0.7 GPa at 235 K,
where real ice has 0.922 g/cm³ and 9.0 GPa. At 60 K law 7's has 12.7 ± 0.5 GPa, and real ice 10.6. The five short
columns alone read 7.1 ± 0.2 GPa at 235 K, for their free ends give way: twice the taller one's push less the shorter
one's takes the ends off at each side.

The sheet laid from this row and the boxes is `S5V_RESULTS.md`'s, and in counts `COUNTED_RESULTS.md`'s.

## What it is formed of

What ten folds leave out, kJ/mol rms. A pair's shell ends at a distance of the oxygens, a triple's at its middle side.

| a pair, to Å | 2.6 | 2.75 | 2.9 | 3.1 | 3.3 | 3.7 | 4.2 | 4.8 | 5.6 | 6.4 | 7.4 | past |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| rows | 634 | 926 | 717 | 604 | 446 | 616 | 542 | 703 | 732 | 583 | 523 | 113 |
| left out | 0.148 | 0.072 | 0.043 | 0.042 | 0.034 | 0.026 | 0.013 | 0.005 | 0.004 | 0.002 | 0.003 | 0.004 |

| a triple, to Å | 2.9 | 3.2 | 3.6 | 4.0 | 4.6 | 5.6 | past |
|---|---|---|---|---|---|---|---|
| rows | 5,240 | 4,163 | 3,928 | 3,294 | 3,689 | 3,402 | 4,369 |
| the third itself | 1.887 | 1.092 | 0.446 | 0.239 | 0.146 | 0.079 | 0.032 |
| left out | 0.111 | 0.082 | 0.053 | 0.029 | 0.018 | 0.010 | 0.004 |

| what the folds leave of the liquid | kJ/mol a molecule | MPa |
|---|---|---|
| the pairs, 1,355 twins | 0.004 ± 0.007 | −0.2 ± 2.4 |
| the triples, 7,644 twins | 0.057 ± 0.043 | 13.4 ± 8.8 |
| the triples' shift in the wider space, 222 twins | 0.000 ± 0.002 | 0.1 ± 0.3 |

`C6` is 57.66 hartree bohr⁶, 47.44 less the bending's, and `C9` 319.5 ± 8.7 hartree bohr⁹ on 274 deep triples, where
law 6 had 368.4. The held water has 0.57990 e a hydrogen (`PULLS.md`).

**The wall is solved.** On law 6's own rows law 7 fell to −113,110 kJ/mol at an approach of 0.7 Å. 461 pairs that no
liquid meets close it: the law's own least pairs, solved and formed again, and close pairs at random turns. Its least
pairs then stand at 402, 284, 135, 58 and 25 kJ/mol at approaches of 0.6, 0.7, 0.9, 1.1 and 1.25 Å.

## The tests

`PATH` holds `wasm-tools`. `node gate5s.mjs`, 9 of 9. The referee is
`cargo test --release -p holon-kernel-ref --test kernel5s_ref`, 7 of 7.

| test | reading |
|---|---|
| S0 bits | pins at 333 records of 6 scripts, equal by bits; 429 answers of the forming; 1,195 records of S5u and S5j under laws 3 to 6, equal by bits |
| S1 slope | 18 forces and turnings are the energy's slope within 5.3e-11 of the largest force, near ones within 2.1e-11; the bar 1e-9 |
| S2 the solves | the pass is the forming's reading of 60 pairs within 5.0e-12 kJ/mol and of 40 triples within 6.3e-14; the bar 1e-9 |
| S3 the forming | a small set is the gate's own least squares within 1.2e-7 kJ/mol a pair and 1.5e-11 a third, the bar 1e-6; the whole file forms the record by bits |
| S4 the wall | the least of a descent is 283.8, 135.5, 57.7 and 25.0 kJ/mol at 0.7, 0.9, 1.1 and 1.25 Å; the bars 40, 40, 30, 10 |
| S5 fresh twins | 168 pair twins and 297 triple twins of the law's own walk, solved after it, miss each of eighteen shells by 0.67 to 1.41 of what the folds leave out; the bar 1.5 |
| S6 it stands | forty beats turn back within 5.9e-10 Å; over 24 ps free on law 7's clock the energy goes 0.4 J/mol a molecule a ps, its noise 10.6; the bar 8 |
| S7 the reach | waves to 0.62 move the liquid by −0.0071 kJ/mol a molecule and 0.01 MPa, the ice by −0.0050 and −0.17; the bars 0.03 and 2 |
| S8 the rest | 22 calls refused by seven codes; 15 regions in their places; no import |

The first 120 pair twins alone read 1.59 and 1.70 in two far shells, on 22 and 12 rows. 48 more were drawn there by
another seed, and alone they read 1.09, 1.35 and 1.04 in the last three shells. The two misses were 0.006 kJ/mol, and
the bar stands as it was set. Every pair carries its own solves of the next space, and the triples carry none.

**The planted faults**, `node plants5s.mjs`: 13 of 13 planted faults caught. The last of them is the clock's: a whole
look at every second step turns S6 red.

## The cost

| number | before any run | its bar | reading |
|---|---|---|---|
| FS1 a ps of 1,200 molecules on its clock, s | 14; law 6's is 8.2 | 18 | 18.5 beside law 6's 10.9: **missed** |
| FS2 the liquid at 300 K | 1.015 g/cm³, −45.1 kJ/mol | 0.01; 0.3 | 1.007 and −44.60: the density met, **the energy missed** |
| FS3 at 260, 350, 400 K, g/cm³ | 1.015, 0.990, 0.945 | 0.015 | 0.998, 0.992, 0.954: **missed at 260 K** |
| FS4 ice at 240 K | 0.935, −54 | 0.01; it stands | 0.927 and −53.5, and it stands: met |
| FS5 ice at rest | lighter than the liquid | | 0.970 beside 1.007: met |
| FS6 steam's second virial coefficient, 400 to 800 K | 1 to 3% weaker | 5% | 2.7 to 4.8% weaker: met, and past the foretold from 400 to 500 K |
| FS7 the whole forming, s of a processor | 60 | 180 | 9.4 on 35,922 rows: met |

**Where FS1 stands.** It is the median of five processes with no other work in the container. The same processes read
law 6 at 10.9 s, and at its own ship law 6 read 8.2 (`S5U_RESULTS.md`): the host ran a third slower. Five processes
before them read 19.2 and 10.7. Law 7 costs 1.7 to 1.8 times law 6. A whole look of 1,200 molecules is 91 ms of a
processor and a near one 57.

**Every look of law 7 is whole.** What a walk of 600 molecules gains with no bath, over 24 ps:

| the step, fs | steps to a whole look | J/mol a molecule a ps |
|---|---|---|
| 5 | 2, the kernel's pick | 5.8, 5.3 and 9.2 |
| 2.5 | 4 | 1.0 |
| 5 | 1, law 7's clock | 0.4 and 0.4 |
| 2.5 | 2 | 0.0 |

## What the build learned

- **The four sources weigh as a pair's walls do.** Looked at whole every 10 fs they leave a third look of 19 J/mol at
  600 molecules, where the far look's whole bar is 6.3.
- **At the first pass every shell weighs by one size.** From each shell's own size the pairs under 2.6 Å are left at
  0.254 kJ/mol after three passes, and from one size at 0.150.
- **A finer pair asks for its own rows of the wall**, at every turn, the least pairs of its own descents and the rows
  over 1,500 kJ/mol with them. Without those last it falls again.
- **`LIMIT.md`'s rule is no limit where two oxygens stand under 1.9 Å.** The mean field in its wider space breaks
  there and comes back unrefused, −12,513 kJ/mol beside +671. Such a pair carries no word of the limit here.
- **`o_pick` reads noise and no heat.** The far look's kick at every second step of 5 fs stands under its bars and
  feeds the fastest turnings. S6 was red on it, 8.7 over 12 ps and 9.2 over 24, its bar 8. The bar stands, and the
  hosts look whole at each step. A bath hides such heat.
- **A crystal is not read by a window on heights.** The window cuts between two planes and reads the ice 1 to 3% too
  dense. The rise of its cells reads it, and `S5U_RESULTS.md`'s ice at 240 K is put right by it.

## What is left, by name

| what is not in law 7 | its size at 300 K |
|---|---|
| the nuclei's own motion (`COUNTED_RESULTS.md`) | −1.0 to −1.5% of the density by path integrals of a published water, −2.0% by this law's own count |
| the inner electrons and the speed of light (`DELTAS.md`, W15) | +0.6 ± 0.2% of the density and −0.41 ± 0.03 kJ/mol a molecule: eight walks on trial, by two numbers read from 156 pairs |
| the arms' answer to three neighbours and more at once | −11 ± 3 MPa |
| two waters' arms moved together | −7 ± 2 MPa in the pairs |
| what CCSD(T) adds near among three, past the far third | 0.03 ± 0.02 kJ/mol a molecule, 6 ± 4 MPa, on 50 twins |
| four waters past the law's own answer, ten clusters | −7 ± 3 MPa |
| the triples' own doubt | ± 9 MPa |

1 MPa at places that stand still is some 0.007 to 0.036% of the density as walked, by the part it stands in.

## Owed upward

- A pick that reads heat as well as noise, so that `o_pick` sets a whole look at each step by itself.
- The rest of the drawn triples, for the triples' doubt.

## Not claimed

A walk with the nuclei's motion in it. A melting point surer than 4 K. A match with real water.
