# Counted results: the cube's sheet in counts

Built in build mode from its brief, `engine/kernel/briefs/COUNTED.md`; no stake. No kernel text is written and no
module is shipped. `build_s5n.sh` lays the count past the last page of a law and its book. `hear5v.mjs` hears a walk
while a program of the sheet or the row makes it. `count5v.mjs` forms the two functions and moves the readings. The
heard walks are law 7's whole pass (`S5V_RESULTS.md`), in `s5s_runs/`.

## The finding

**In counts the kernel's own water stands at 0.992 ± 0.001 g/cm³ at 300 K and one atmosphere, and real water at
0.997.** Its classical walk stands at 1.012 ± 0.001. The counted water boils at 365.8 ± 0.6 K and the classical one at
383.9 ± 0.7, real water at 373.1. Both are law 7's, and no measured number of water is in either.

| | classical | counted | real water |
|---|---|---|---|
| the liquid at 280 K and one atmosphere, g/cm³ | 1.015 ± 0.002 | 0.996 ± 0.002 | 1.000 |
| at 300 K | 1.012 ± 0.001 | 0.992 ± 0.001 | 0.997 |
| at 350 K | 0.9888 ± 0.0005 | 0.9645 ± 0.0009 | 0.9737 |
| at 300 K and 600 atm | 1.037 ± 0.001 | 1.024 ± 0.001 | 1.022 |
| it boils at one atmosphere, K | 383.9 ± 0.7 | 365.8 ± 0.6 | 373.1 |
| its heat of boiling at 300 K, kJ/mol | 49.15 ± 0.04 | 41.03 ± 0.04 | 43.91 |
| the same where it boils at one atmosphere | 43.71 ± 0.06 | 38.70 ± 0.04 | 40.65 |
| its steam at 300 K, kPa | 1.67 ± 0.04 | 5.53 ± 0.12 | 3.54 |
| its heat at 300 K, J/kg/K | 5,567 ± 51 | 3,486 ± 53 | 4,181 |
| its expansion at 300 K, 1e-4 a K | 2.6 ± 0.3 | 3.7 ± 0.2 | 2.7 |
| its stiffness at 300 K, GPa | 2.33 ± 0.10 | 1.69 ± 0.09 | 2.22 |
| the critical point, K | 691 ± 14 | 680 ± 13 | 647.1 |
| its pressure, MPa | 30.3 ± 3.4 | 30.1 ± 3.1 | 22.1 |
| ice melts, K | 284 ± 4 | 253 ± 4 | 273.2 |
| the heat of melting, kJ/mol | 7.14 ± 0.21 | 5.58 ± 0.18 | 6.01 |
| ice where it melts, g/cm³ | 0.919 ± 0.002 | 0.886 ± 0.004 | 0.917 |
| ice's heat, 157 to 216 K, J/kg/K | 3,068 ± 14 | 2,050 ± 72 | 1,476 |
| ice's expansion, 99 to 265 K, 1e-4 a K | 2.38 ± 0.02 | 1.62 ± 0.07 | 0.99 |

`node count5v.mjs read` prints the whole. Real water is IAPWS-95 and IAPWS's ice. The errors are the draws' scatter.
The functions miss the heard rows by 2.2 of their errors, so the counted column's own errors are read twice too small.

**The count takes too much, and a published water shows by how much.** TIP4PQ/2005 is a rigid model made to be walked
by path integrals. The same programs walked and counted it on trial. At 240 K the count takes 3.7% off the density of
its ice where nothing pushes. Published path integrals of that model take 2.8 ± 0.4% off, and a ring of eight copies
on trial 2.76 ± 0.15%. Of its liquid the count takes 0.6 ± 0.7% at 300 K and 1.8 ± 0.3% at 350 K. The count is of
springs at the classical walk's own spectrum, and the structure's own answer to it is left out. A ring of copies reads
that answer, and it is not built. Until it is, the counted column is neither a match with real water nor a miss.

**The counted ice is light**, 0.886 ± 0.004 g/cm³ where it melts, and real ice has 0.920 there. The count pushes it
outward with 393 MPa. With the control's share of that push, 2.8 of 3.7, it stands at 0.895, 2.6% under real ice, and
that much is open. At 59 K the same share leaves it 0.8% under real ice. So what is open grows with heat, as the ice
does: from 99 to 265 K it grows by 2.38 ± 0.02 in 1e-4 a K classical and by 1.62 ± 0.07 in counts, and real ice by
0.99.

## Foretold and read

| number | said before any run | its bar | read |
|---|---|---|---|
| FD1 the free energy added at 300 K beside its steam, kJ/mol | 2.8 to 3.1 | its error 0.03 | 2.985 ± 0.002: met |
| FD2 the liquid's density at 300 K and one atmosphere | 0.8 to 1.3% less | its error 0.3% | 2.00 ± 0.13% less: **missed** |
| FD3 the heat of boiling at 300 K, kJ/mol | 5 to 6 less | its error 0.3 | 8.12 ± 0.04 less: **missed** |
| FD4 `T_m` | 15 to 30 K lower | its error 4 K | 31.4 ± 4.2 K lower: **missed**, by a third of its error, and the bar on its error too |
| FD5 the liquid's heat, kJ/mol/K | 0.02 to 0.03 less | its error 0.004 | 0.0375 ± 0.0010 less: **missed** |

**Why four were missed.** FD4 stands a third of its error past its range. The trial behind FD2 stood on a liquid of
3.5 GPa. Law 7's liquid has 2.3, as real water has, and in counts 1.7: the push is the foretold one, and the liquid
gives way by more. FD3 and FD5 were said with the spectrum held. The liquid's springs soften with heat, and that puts
2.6 kJ/mol more on its energy at 300 K.

## How the function came to its form

**It is made anew twice, the second time after the whole pass was read.** The first form was nine numbers over gas and
liquid at once. On the 57 fluid rows of a short pass of law 7's draft it missed by 3.0 of their errors, and a row left
out by 13.4. In the gas it was given the wrong rows. At 0.03 g/cm³ the heard free energy reads 0.0004, 0.0025 and
0.0089 of `RT` at 745, 653 and 574 K, where steam's second virial coefficient with its count has 0.0053, 0.0084 and
0.014. The coefficient holds the gas since, and a row's error is the scatter of its neighbours in density. The second
form was 18 powers. On the whole pass its slope turned under the coldest row, and the counted front stood just there.
Nine of the 13 numbers now stand on springs' own counts, which are known at every temperature. They miss the pass's
108 heard rows by 2.2 of their errors, and a row left out by 2.6.

**The liquid's zero was wrong.** `sheet5v.json` holds the fluid with the density's logarithm in kg/m³. The program
read it in g/cm³ and moved the front by 29 K. No sheet had been read with it but on trial. The tests had laid their
water by the program's own rule and could not see it. They lay it by the builder's now, and a planted fault stands for
it.

**Ice is counted where it meets water.** A crystal at 240 K is wider and softer than one at rest, and its springs give
way by more as it grows. From sides strained at 60 K alone the count's push on the declared ice of D2 is 31% off at
240 K. Ten columns of law 7's ice at 240 K, held at five sides, give the push there (`S5S_RESULTS.md`).

## The tests

`node count5v.mjs test` reads D0 to D4 with no walk. With `--module` it walks D0's box, and with `--counted` it reads
D4 on the heard rows and D5 on the counted sheet: with both, 7 of 7.

| test | reading |
|---|---|
| D0 the ear | it names from 6 Å off the walls every 5 ps, takes every 5 fs, counts at the walk's own temperature |
| D0 the walk | 120 molecules, 1,600 steps: under law 5 the state `0x6726e2bd7ada9450` and the bench `0x422b7c096df99670`, under law 7 `0xf4c880b003de1c7f` and `0xbd9d2020acea1e5a`; they and the book are the unheard walk's; so are law 5's R1 at 22.4 Å over 3,200 steps |
| D1 a known water | exact rows: `d` within 1.2e-14 (bar 1e-9), the pushes within 2.0e-9 MPa, the energies within 3.8e-12 kJ/mol; ten sets with 0.3% of scatter and a wild row: 0.31 MPa and 0.005 kJ/mol, root mean square (bars 2 and 0.05); a liquid of springs at 184 K, a fifth under its rows, within 0.06% and its energy within 0.40% (bars 1 and 3) |
| D2 a spring | `p_q` is `γ·ΔE/v` within 9.3e-9 (bar 1e-6), and at 240 K within 0.1% where the spring softens with heat (bar 2%); ice's energy is its free energy's slope within 3.2e-12 kJ/mol |
| D3 the tie | within 2.7e-12 K of the functions' crossing, 18.3 K under the classical front (bar 1e-6 K) |
| D4 the push | on law 7's heard rows 12 pairs of boxes, 1.7 errors apart at the most (bar 3) |
| D5 the sheet | V4 and V5 green on the counted sheet: steam and liquid stand together within 0.02 K of the functions' line (bar 0.2 K) |
| the faults | `node count5v.mjs faults`: 13 of 13 caught |

`build_s5n.sh` with no argument gives `kernel_s5n.wasm` by bytes, sha256 `886fa8ee…`. Without `--count` a unit of
`press5v.mjs` under law 3 and one of `row5j.mjs` under law 5 print the lines and write the bytes of the programs
before this build. The takes and the counts cost 0.4 to 0.6 ms of processor a step of 9.7 to 9.9 ms, at 600 molecules
under law 5.

**The count had stood on the law's pages under any law but S5y's.** The line of `build_s5n.sh` that moves the count's
address met no line of `src_s5n/00_memory.wat`, for it asked for one bracket too many. Under law 5 the count then
wrote over the law's memory, and the walk moved. D0 read it on its first run. The line is mended, and the script now
stops where the count does not stand past the law's last page. `S5N_RESULTS.md`'s own module is untouched: it is laid
on S5y, where the address needs no move, and its bytes are the same.

**D5 was red twice, and both times by the gate's own reading.** `sheetgate5v.mjs` looked for steam beside liquid at
the scene's last record alone, and by then the top's water was all steam. It looks at every record now. Then it took
the flow's pressure with its shock term for the cell's own, and 450 cells stood 0.70 K off the line. By the cell's own
pressure they stand within 0.02 K. The bar of 0.2 K stands as it was set.

## The cube on it

`cube5.mjs --water` runs six scenes on the counted sheet. No read leaves the sheet, no guard acts and every ledger
stays at 0. `DELTAS.md` holds them beside the classical sheet's and published water's.

## Its limits

- The structure's own answer to the count is not in it. The ring's copies read that.
- The gas's column is not heard, and the flow's conductivities are the classical ones.
- Ice keeps its classical stiffness, 9.4 ± 0.7 GPa. A crystal in counts is softer, and it would stand lighter by more.
- Three powers of `τ` hold ice's count from 0.4 of its hottest place up. Under that the heard energy itself stands.
- The inner electrons and the speed of light are not in law 7 (`DELTAS.md`, W15).
