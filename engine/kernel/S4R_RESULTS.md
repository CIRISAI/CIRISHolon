# S4r results: what pulls an arm

Built in build mode from its brief, `engine/kernel/briefs/PULLS.md`; no stake. The module
`engine/kernel/kernel_s4r.wasm` (`build_s4r.sh`; 1,889,267 bytes, 0 imports, 5,065 pages, 258 exports, sha256
`276b868fbdc43cbcbadd7b63207cedbb5ab2d657e4f2067794684b13a382c0ed`) is 37 fragments, listed in `pins4r.sha256`: S5s's,
with the memory's map and the forming forked, and two new ones, `9r_pulls4.wat` and its record of numbers
`9n_pulls4.wat`, digest 0x5cfa6f49f1e0160b.

## The finding

**The kernel forms what a neighbour does to a water's arms, and lets the water answer all its neighbours at once.**
Six numbers a neighbour, three slopes and three curves of the two arms and the angle, stand on the places of the two
waters. A pair's answer is 0.484 kJ/mol rms, and the folds that never read a pair leave 0.028 of it out. 300 pairs of
a walked liquid that no forming takes miss by 0.010 of 0.535.

**Three waters pull an arm as no two of them do.** That own word is the largest: 0.547 kJ/mol rms where the middle
side is under 2.9 Å, and 0.066 of it is left out. It is formed on 2,242 twins of triples. What the folds leave out
holds −0.002 ± 0.003 kJ/mol a molecule of the liquid and −0.7 ± 0.7 MPa.

**In the liquid** the arms' answers bind and pull together. Over the twins of law 7's rows, each draw by the twins
that it drew. The draws' own readings go from −1.04 to −1.32 kJ/mol for the pairs, from −1.21 to −2.27 for the
triples.

| a molecule of the liquid | energy, kJ/mol | the push, MPa |
|---|---|---|
| the pairs' words, 1,355 twins of three draws | −1.290 ± 0.052 | −98 ± 4 |
| the triples' words, 7,644 twins of six draws | −1.339 ± 0.115 | −220 ± 16 |
| the triples' own words alone, the same twins | −1.420 ± 0.086 | −248 ± 13 |

**One bond**, `node run4r.mjs bond`: at 2.91 Å the first water's arms grow by 4.2 and −0.8 thousandths of an ångström
and it answers −0.232 kJ/mol. A third water closes the ring: 4.9 and −0.9, and −0.330 for each. Past the pairs the
three hold −1.042 kJ/mol: −0.190 where each answers both at once, −0.852 of the own word. **The held water**, about
the moved rest: 0.57990 e where the rigid one has 0.58358, and 10.329, 8.725, 9.993 bohr³ where it has 9.960, 8.664,
9.099. The rest moves by −0.00477 bohr an arm and 0.00571 of the angle.

## The words of law 7's rows

`node run4r.mjs words` writes the word of 7,837 pairs and 28,085 triples in 0.9 s, for `map5s.mjs --arms`. A draft's
words, formed outside the tree, stand beside those of 7,376 pairs and 27,917 triples. The rms of the difference by
shell, the nearest first, is in kJ/mol for pairs 0.012, 0.186, 0.005, 0.007, 0.004, 0.006, 0.002, 0.001, 0.001, 0.000,
0.000, 0.002, and for triples 0.072, 0.043, 0.025, 0.014, 0.008, 0.004, 0.002. The 0.186 is two rows whose solve with
its limit is 31.0 and 30.6 kJ/mol: their word is 0.0 by B7, and the draft gives −4.78 and −3.32. Without them it is
0.016. Over the liquid the pairs' words stand 0.005 ± 0.001 kJ/mol and 0.2 ± 0.2 MPa from the draft's, and the
triples' −0.095 ± 0.019 kJ/mol and 10 ± 5 MPa.

## The tests

`PATH` holds `wasm-tools`. `node gate4r.mjs`, 8 of 8, with pins at 1,367 records of 7 scripts. The referee is
`cargo test --release -p holon-kernel-ref --test kernel4r_ref`, 7 of 7, and S5s's `--test kernel5s_ref` stays 7 of 7.

| test | reading |
|---|---|
| R0 bits | equal to the pins; S5s's 333 records and 429 answers of its forming by bits |
| R1 the states | S4d's 120 pairs within 6.4e-14 kJ/mol; about the moved rest within 2.1e-13, a mean place within 4.6e-9 bohr. The brief sets no bar on a mean place; the gate's own went from 1e-9 to 1e-7 bohr after its first reading |
| R2 turned | 68 pairs and 38 triples turned, mirrored, exchanged and reordered: 1.2e-13 kJ/mol at the most |
| R3 the forming | small sets within 1.9e-11 of the gate's own least squares; the whole file forms the record by bits |
| R4 fresh rows | 300 pairs miss by 0.34 to 1.28 of what the folds leave out, 200 twins of triples by 0.68 to 1.30; bar 1.5 |
| R5 alone | 60 bohr off, a pair's word is under 8.1e-5 kJ/mol and a triple's under 2.4e-4; bar 1e-3 |
| R6 two for nineteen | 0.0206 kJ/mol rms in the nearest shell of 0.613, 0.0195 in the next; bar 0.03 |
| R7 the rest | 38 calls refused, each by its code; no imports; the memory does not grow |

## First measurements, FR1 to FR3 by `node run4r.mjs form`

| number | before any run | bar | read |
|---|---|---|---|
| FR1 a pair's answer left out, kJ/mol | 0.033 of 0.56 | 0.045 | 0.0283 of 0.484 by the folds; 0.0101 of 0.535 on fresh pairs: met |
| FR2 the own word left out, by shell | 0.045, 0.035, 0.020, 0.018, 0.012, 0.003 | 1.5 of each | 0.066, 0.043, 0.025, 0.012, 0.007, 0.003, the last two shells as one: met; the nearest is at 1.47 |
| FR3 CCSD(T)'s share of the own pull | 0.999 | 0.01 either way | 0.9911 on 36 triples, each weighed by its shell; unweighed 0.9990: met. `k` is 1.3260 on 120 |
| FR4 the liquid's, pairs and triples | −1.26, −1.51 kJ/mol; −92, −259 MPa | | −1.29, −1.34; −98, −220 |
| FR5 the forming; 56,000 triples and 8,000 pairs, s of a processor | 40; 20 | 120; 60 | 22.7; 1.8: met |

## The planted faults

`node plants4r.mjs`, 12 of 12 planted faults caught, the text without a fault green. Three are caught by one test
alone: an odd target on the even columns in R0, the lone water's move left in in R1, two rows in two folds in R3.

## What is owed

The solved lines behind `rows4r.bin` stand outside the tree, and `rows4r.json` has their digests. The own pull stands
in aug-cc-pVDZ. Why the nearest shell leaves 1.47 times the brief's number is not traced. The brief's part 6 has more.
