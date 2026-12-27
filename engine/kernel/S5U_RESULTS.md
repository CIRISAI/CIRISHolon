# S5u results: the whole liquid answers, near and far

Built in build mode from its brief, `engine/kernel/briefs/WHOLE.md`; no stake. The module
`engine/kernel/kernel_s5u.wasm` (`build_s5u.sh`; 1,691,018 bytes, 0 imports, 2,806 pages, 227 exports, sha256
`79950139b21c4c1eb0d79cc9692df44ad2665f3504026668899993f773f35807`) is S5j's module with three hand-written fragments
more, `src_s5u/9g_whole5.wat`, `9h_answer5.wat` and `9f_fit5u.wat`. Its map `map5u.json` holds 3,358 pairs and 3,040
triples, each solved by the kernel. `pins5u.sha256` lists them all.

## The finding

**Law 6's liquid at 300 K stands 3.5% over real water, where law 5's stood 10% over.** Every molecule bends once, in
the field of all the others. The charges and the far pull reach their end, and the map holds the pairs and the triples
that the liquid itself visits. No measured number of water is in it.

| law 6 | the walk | g/cm³ | kJ/mol a molecule | real water |
|---|---|---|---|---|
| liquid at 300 K | 600 molecules, 200 ps | 1.032 ± 0.002 | −45.19 ± 0.02 | 0.997; −41.5 |
| ice at 240 K | 600 molecules, 50 ps | 0.928 ± 0.001 | −53.56 ± 0.02 | 0.920; −49.1 |
| ice at rest | columns of 2 and 5 cells | 0.965 | −63.10 | 0.934; −58.9 |

The ice stands at a side of 22.3 Å, and its density is by the rise of its cells. A window on its heights cuts between
two planes and reads 0.941.

**The energies hold what the arms answer and not the nuclei's motion.** A molecule in a neighbour's field lengthens
and softens, and that binds each pair and each triple harder. The rigid molecules' own motion adds back 5.9 kJ/mol a
molecule of the liquid at 300 K, by the count (`COUNT.md`) of the next law's liquid on trial, and no walk here has it.

**The walk is sound.** A published rigid water, TIP4P/2005, takes the place of every solve on the same places
(`map5u.mjs --known`) and goes through the same fits, clocks and slab. It reads 0.996 ± 0.004 g/cm³ under law 6 at 300
K over 100 ps, and its published density is 0.997. The 3.5% is the law's.

## What is left, by name

The wires in the order of their push at 300 K: the space's limit in the pairs (`LIMIT.md`), the far pull's own third,
the whole bending, the richer near third. What is left:

| what is not in law 6 | its size at 300 K, % of the density |
|---|---|
| the pairs' limit put right: `LIMIT.md`'s rule binds them too hard (`DELTAS.md`, W11) | −2.4 ± 0.2 on trial |
| what the arms answer at the liquid's own close pairs | −0.4 and +0.5 on trial, by the form it takes |
| what the arms answer among three | −2.3 ± 2.5 on 168 fresh twins of triples |
| the nuclei's own motion, by the count (`COUNTED.md`) | −0.8 to −1.3 |
| four waters past the law's own answer, ten clusters of the liquid | −0.2 |
| the triples in a wider space (`DEEP.md`) | +1.2 ± 0.6 on 141 fresh twins of triples |

**What the arms answer is the least tested. With the pairs' limit it is the next edition of the map.** A pair's word
of the arms comes from S4d's function, formed on 120 pairs of law 5's walk. 52 fresh pairs of the liquid are solved
with their arms moved, and the 25 of them under 3.2 Å miss it by 0.54 kJ/mol rms, of 0.62 asked
(`s5u_runs/arms_fresh.json`). A close bent pair at 2.84 Å answers −0.67, and its word is −1.83. Formed anew on those
pairs too, in two forms, the words move the liquid of trial walks of 75 ps from 1.029 to 1.025 and to 1.034 g/cm³,
each ± 0.003. A triple's word is one share of its third, and 336 fresh triples miss it by 0.14 kJ/mol rms, of 0.36.

## The tests

`PATH` holds `wasm-tools`. `node gate5u.mjs`, 9 of 9. The referee is
`cargo test --release -p holon-kernel-ref --test kernel5u_ref`, 5 of 5, and `kernel5j_ref` is 6 of 6 beside it.

| test | reading |
|---|---|
| U0 bits | pins at 651 records of 8 scripts, equal by bits; S5j's 826 records under laws 3 to 5, equal by bits |
| U1 slope | 18 forces and turnings are the energy's slope within 6.7e-11 of the largest force, near ones within 1.8e-11; the bar 1e-9 |
| U2 the solves | 60 pairs are the fit's reading within 9.1e-13 kJ/mol, 40 triples within 6.4e-14; the bar 1e-9 |
| U3 the reach | waves to 0.62 move the liquid by −0.0081 kJ/mol a molecule and 0.32 MPa, the ice by −0.0054 and −0.11, the bars 0.03 and 2; the charges' push is off the whole sum by 0.29 MPa in the liquid and 1.87 in the ice, the bar 3 |
| U4 the wall | the least of a descent is 167.6, 131.3, 54.0 and 22.1 kJ/mol at 0.7, 0.9, 1.1 and 1.25 Å; the bars 40, 40, 30, 10 |
| U5 the walk's own | 299 triples of a walk, solved after it, miss each shell by 0.72 to 1.23 of the shell's own error, the bar 1.5; in the mean −0.37 kJ/mol a molecule and −2 MPa, the bars 0.5 and 30 |
| U6 it stands | forty beats turn back within 1.1e-9 Å; 12 ps at the pick go 3.1 J/mol a molecule a ps, the bar 8, the noise 12.0 |
| U7 the doubt | 0.135 kJ/mol and 21.5 MPa, the gate's own inverse within 2.2e-12; a third taken in takes off what was said within 2.0e-10 |
| U8 the rest | 21 calls refused by seven codes; 39 regions in their places; no import |

**The planted faults**, `node plants5u.mjs`: 14 of 14 caught.

**The first round was red.** Law 6 on 2,742 triples read 299 of its own walk's next ones, and the nearest shell missed
by 1.6 times its own error, the bar 1.5. They joined, and the round after it is U5's.

## What the build learned

- **The contacts' function ends at 12 bohr**, not 10. The liquid's own pairs, 687 of them solved after a walk, showed
  it: from 4.8 to 6.6 Å they were read too shallow. The mended reach makes the liquid 0.6% denser.
- **The near clouds reach 14 bohr**, not 12. At 12 the far look stood at the clock's bar and the walk gained 9 J/mol a
  molecule a ps, over U6's bar. At 14 the look is 4.2 of 6.3 J/mol, and a picosecond costs the same.
- **Pairs over 800 kJ/mol carry no word of the space's limit**, 29 of the wall's. At 1.60 Å between two oxygens the
  wider space's second order runs away, by as much as −2,094 kJ/mol on a pair at 884.
- **Three faults were in the tests and the texts, and all are mended.** U1's step was so long that a contact crossed
  the end of its switch inside it. U2 laid three pairs across an edge of its box. The kernel passed over a pair whose
  `b1` rounds to 0.0, and the referee did not.

## The first measurements

| number | before any run | its bar | reading |
|---|---|---|---|
| FU1 a ps of 1,200 molecules at the picked clocks, s | 4.5 to 6; law 5's is 3.55 | 7 | **missed**: 8.24 beside law 5's 3.75 |
| FU2 the liquid at 300 K, 200 ps | 1.00 to 1.04, −39.5 to −42 | it stands | 1.032 ± 0.002 and −45.19 ± 0.02: the density inside, the energy 3.2 deeper |
| FU3 at 260, 350, 400 K | 1.03, 0.985, 0.94 | ±0.015 | not read: they wait for the map's next edition |
| FU4 ice at 240 K, 50 ps | 0.92 to 0.94, −45 to −47 | it stands | it stands: 0.928 ± 0.001 and −53.56 ± 0.02, the energy 6.6 deeper |
| FU5 ice at rest | −56 to −59 | lighter than the liquid | −63.10, 0.965 g/cm³ at a side of 21.87 Å: lighter, and 4.1 deeper |
| FU6 steam over the liquid at 450 K | 0.5 to 1.5 MPa | a liquid beside it | not read: it waits for the map's next edition |
| FU7 near thirds by CCSD(T) less second order and the far third | 0.03 rms | 0.05 | 0.027 on 72 triples: met |

The energies of FU2, FU4 and FU5 were foretold for rigid arms, and the walks hold the arms' words. **Where FU1 goes.**
A whole look is 48.7 ms with 145 waves, a near one 24.6, and a beat of 10 fs has one of each. In a beat the pairs'
walls take 13%, the contacts' function 9, the near third's square 7, the seats' push 7, the far third 6 and the fields
6. No one of them brings it under the bar.

## Owed upward

- **The arms' answers of the liquid's own pairs and triples**, 360 chosen pairs and 592 twins, being solved, and the
  wider space's word on the triples (`DEEP.md`): the second edition of the map, and FU2 to FU6 on it.
- **The row of `RUNS.md` under law 6 with the count**, the cube's sheet from it, and the cube.

## Not claimed

Real water's liquid: law 6's is 3.5% too dense. A melting point or a critical point: the row reads them. The nuclei
are classical. A column's side has to stand over 22.9 Å for no pair of sites to be lost; at the ice's 22.3 Å what is
lost is under 2e-4 kJ/mol a pair. Each slab is one walk.
