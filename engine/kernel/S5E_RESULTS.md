# S5e results: the kept sheet, a page's water read from walks with the nuclei's width in them

Built in build mode from its brief, `engine/kernel/briefs/KEPT.md`, Brief 38; no stake. The module
`engine/kernel/kernel_s5e.wasm` (`build_s5e.sh`; 1,819,488 bytes, 0 imports, 5,300 pages, sha256
`7d24537050d45dbf8b93b9bd1a1e344610d3f84c9af41baf36639ae0323f0cb3`) is the spread walk's fourth edition,
`kernel_s5g.wasm`, with 17 words that it keeps and gives. The pass walks on `water_runs/sheet/kernel_row5e.wasm`, the
same fork with the book of the walls laid over it. The law is tier S5a's, digest `aa5b41eeeec36cc5`.

## The finding

**Walked with the nuclei's width in it, this law's water stands at 1.012 ± 0.001 g/cm³ at 300 K and one atmosphere,
boils at 374.3 ± 0.7 K, and its ice melts at 269 ± 4 K.** Real water stands at 0.997, boils at 373.1 and melts at
273.2. No measured number of water is in the sheet. The density is good to some 0.004 g/cm³, for the ± 0.001 is the
function's own error alone. Three readings of it stand at 300 K: the first sheet, by another walk of its ten dense
boxes, had 1.0083, this one has 1.0120, and the same law's walks in slabs read 1.0070 ± 0.0022.

| one atmosphere where nothing else is said | real water | law 7, classical | law 7, counted | this sheet |
|---|---|---|---|---|
| the liquid at 280 K, g/cm³ | 1.000 | 1.015 ± 0.002 | 0.996 ± 0.002 | 1.019 ± 0.001 |
| at 300 K | 0.997 | 1.012 ± 0.001 | 0.992 ± 0.001 | 1.012 ± 0.001 |
| at 350 K | 0.9737 | 0.9888 ± 0.0005 | 0.9645 ± 0.0009 | 0.9826 ± 0.0012 |
| at 300 K and 600 atm | 1.022 | 1.037 ± 0.001 | 1.024 ± 0.001 | 1.036 ± 0.001 |
| it boils, K | 373.1 | 383.9 ± 0.7 | 365.8 ± 0.6 | 374.3 ± 0.7 |
| its heat of boiling there, kJ/mol | 40.65 | 43.71 ± 0.06 | 38.70 ± 0.04 | 40.35 ± 0.06 |
| the same at 300 K | 43.91 | 49.15 ± 0.04 | 41.03 ± 0.04 | 43.35 ± 0.04 |
| its steam at 300 K, kPa | 3.54 | 1.67 ± 0.04 | 5.53 ± 0.12 | 3.51 ± 0.09 |
| its heat at 300 K, J/kg/K | 4,181 | 5,567 ± 51 | 3,486 ± 53 | 3,837 ± 64 |
| its expansion at 300 K, 1e-4 a K | 2.7 | 2.6 ± 0.3 | 3.7 ± 0.2 | 4.4 ± 0.2 |
| its stiffness at 300 K, GPa | 2.22 | 2.33 ± 0.10 | 1.69 ± 0.09 | 2.26 ± 0.20 |
| sound in it at 300 K, m/s | 1,502 | 1,523 ± 35 | 1,319 ± 37 | 1,521 ± 67 |
| the critical point, K | 647.1 | 691 ± 14 | 680 ± 13 | 649 ± 9 |
| its pressure, MPa | 22.1 | 30.3 ± 3.4 | 30.1 ± 3.1 | 20.2 ± 2.1 |
| its density, g/cm³ | 0.322 | 0.279 ± 0.019 | 0.276 ± 0.019 | 0.241 ± 0.045 |
| ice melts, K | 273.2 | 284 ± 4 | 253 ± 4 | 269 ± 4 |
| the heat of melting, kJ/mol | 6.01 | 7.14 ± 0.21 | 5.58 ± 0.18 | 5.65 ± 0.17 |
| ice where it melts, g/cm³ | 0.917 | 0.919 ± 0.002 | 0.886 ± 0.004 | 0.914 ± 0.001 |
| ice's heat, 157 to 216 K, J/kg/K | 1,476 | 3,068 ± 14 | 2,050 ± 72 | |
| ice's heat, 240 to 260 K, J/kg/K | 1,927 | | | 2,191 ± 194 |
| ice's expansion, 99 to 265 K, 1e-4 a K | 0.99 | 2.38 ± 0.02 | 1.62 ± 0.07 | |
| ice's expansion, 200 to 265 K, 1e-4 a K | 1.37 | | | 1.05 ± 0.19 |
| conduction of the liquid at 320 K, W/m/K | 0.637 | 0.78 ± 0.09 | the same | 0.79 ± 0.07 |
| of ice | | 1.57 ± 0.14 | the same | 1.55 ± 0.11 |
| of steam at 634 K and 4.5 MPa | 0.057 | 0.032 ± 0.011 | the same | 0.042 ± 0.010 |

**Real water** is of the reference equations, IAPWS-95, as CoolProp 8.2.0 holds them. Real ice is of the equation of
Feistel and Wagner, 2006, by a program of that equation that gives its published check values. Ice's heat and its
expansion are read over other temperatures here than in the older sheets, so each has two rows, and a cell is empty
where a sheet has no such reading. For ice's conduction no published value was read.

**What misses, and what fits:**

- **It expands too much with heat, the largest miss at one atmosphere.** Its expansion at 300 K is 4.4 ± 0.2 in 1e-4 a
  K beside 2.7, 7.7 errors over and 62% too large. The function's expansion is 2.4 ± 0.3 at 280 K and −2.1 ± 1.6 at
  260 K, 1.4 errors from none, so a densest place is not settled here.
- **The liquid is too dense, most in the cold**: by 1.9% at 280 K, 1.5% at 300 K and 0.9% at 350 K. That and the
  expansion are one miss. The same law's walks in slabs have it too (`FINAL_WALKS_RESULTS.md`). Curves through them
  have their tops near 259 K, and real water is densest near 277 K (`PAST_THREE_RESULTS.md`).
- **It boils 1.1 ± 0.7 K too hot**, and its heat of boiling there is 0.7% low. Its steam at 300 K pushes with 3.51 ±
  0.09 kPa beside 3.54, 0.2 errors low.
- **Its ice melts 4.6 K too cold**, 1.1 errors. The heat of melting is 6% low, 2.0 errors. Where it melts the ice
  stands at 0.9136 ± 0.0011 g/cm³, and real ice at the same 268.6 K at 0.9174: it is 0.4% light, 3.4 errors.
- **Its heat at 300 K is 8% low**, 5.4 errors. Its stiffness and its sound stand inside their errors.
- **The critical temperature stands inside its error.** The pressure is 0.8 errors low. The density, 0.24 ± 0.05 g/cm³
  beside 0.322, is 1.8 errors low, and it is the least sure number of the sheet: between 0.11 and 0.65 g/cm³ no box is
  walked under 670 K. The first sheet had 641 ± 14 K, 17.7 ± 3.6 MPa and 0.18 ± 0.07 g/cm³. Ten dense boxes far from
  the place, walked anew, moved it, so it is still the function's place and no reading of it. Hot slabs near the place
  read all three numbers over real water's (`PAST_THREE_RESULTS.md`).
- **The liquid conducts too well**, 0.79 ± 0.07 W/m/K beside 0.64, 2.3 errors over. That walk is classical.

**The errors are the function's own.** The walls' and the molecules' pushes on a box are two readings of one number.
In the 23 rows of the boxes from 0.65 g/cm³ up they part by a mean square of 0.39 of their own errors, where whole
errors give 1. So no error is widened (`widen.json`).

**A second reading of the dense boxes moved the liquid.** A first sheet had the ten boxes from 0.65 g/cm³ up at a bath
of 1 a ps, and their two pushes parted by more than their errors. Here they stand at 0.1 a ps.

| the reading | first sheet, errors widened by 1.38 | this sheet | the move, joint errors |
|---|---|---|---|
| density at 280 K, g/cm³ | 1.014 ± 0.001 | 1.019 ± 0.001 | 3.5 |
| density at 300 K | 1.008 ± 0.001 | 1.012 ± 0.001 | 2.3 |
| density at 350 K | 0.9803 ± 0.0014 | 0.9826 ± 0.0012 | 1.3 |
| expansion at 300 K, 1e-4 a K | 4.0 ± 0.3 | 4.4 ± 0.2 | 1.3 |
| boiling, K | 375.0 ± 0.8 | 374.3 ± 0.7 | 0.7 |

At 280 and 300 K the density moved by 0.0049 and 0.0037 g/cm³. The function's own error of 0.001 there does not tell
such a move, so the density is good to some 0.004 g/cm³. The miss is larger: it stands 0.019 and 0.015 g/cm³ over real
water's.

**Two causes part the columns.** The classical column is `S5V_RESULTS.md`'s and the counted one
`COUNTED_RESULTS.md`'s. Both are law 7. This sheet has another law and another way of giving the nuclei their width,
and the table does not part the two. The three conductivities are classical walks in all three sheets.

**The same law's walks in slabs stand beside it** (`FINAL_WALKS_RESULTS.md`). At 300 K they read 1.0070 ± 0.0022
g/cm³, and the sheet's 1.0120 ± 0.0010 stands 0.0050 ± 0.0024 over them, 2.1 errors. At 280 K they read 1.0193 ±
0.0020, and the sheet's 1.0191 ± 0.0010 stands 0.0002 ± 0.0022 under them, 0.1 of an error. Their heat of leaving the
liquid at 300 K is 43.38 ± 0.07 kJ/mol, and the sheet's heat of boiling there 43.35 ± 0.04. Ice at 240 K reads 0.9149
± 0.0008 there with no faces, and 0.9163 ± 0.0008 here where nothing pushes on its sides.

**The page of this tree runs on a sheet that goes on from this one.** `docs/water-cube/` shows this water beside real
water, each on its own table, `sheet6b.bin` and `sheet5.bin` (`PAGE_RESULTS.md`, "The page now"). Under 213 MPa its
table is built from this sheet's own readings, and over that from walks under more pressure (`S6B_RESULTS.md`). Every
value that the page prints under 1 atm is this sheet's, and no number is moved for the page.

## What it does

**It walks with the width, and does not add it afterwards.** The counted sheet walks classical molecules and moves the
readings by what a count of the motion says. Here every box, slab, column and front of the sheet walks as S5g walks:
each molecule is laid to both sides of its place by its own width, and the law is asked twice.

**It hands on the whole energy.** The energy of a row is `3NkT + <V_s> + K`. `K` is the motion that the widths hold,
half the sum over the four kinds of `w dV_s/dw`, and the fork's 17 words carry its sums. No place, velocity or push
moves by them.

**It melts by the free energies.** Ice and liquid are read at 250 and 270 K, and law 7's classical melting at 284 ± 4
K is the root. What the spread adds is read under law 7, and what this law adds to law 7 is read from both ends. In
kJ/mol a molecule:

| what is added | to ice, 250 K | to the liquid, 250 K | to ice, 270 K | to the liquid, 270 K |
|---|---|---|---|---|
| by the spread, under law 7 | 4.139 ± 0.005 | 3.441 ± 0.005 | 3.781 ± 0.005 | 3.093 ± 0.003 |
| by this law over law 7, under the spread | −0.963 ± 0.002 | −0.706 ± 0.002 | −0.929 ± 0.002 | −0.661 ± 0.002 |

The spread adds more to the ice, so law 7's ice melts at 257.6 K under it. This law lowers the ice more than the
liquid, and the melting stands at 268.6 K. That is a move of −15.4 ± 0.2 K from the root, and the root's own 4 K is
the error.

**The sheet is formed as before.** The builder is the referee's `sheet5v`, unchanged. Of its forms with one dome
between steam and liquid it takes the one that misses the readings left out of the fit the least. Here that is a
function of 80 numbers, as in law 7's classical sheet. The second virial is this law's own, with the molecules' own
widths in the pair.

**Another law's sheet takes three commands**: `begin.sh`, `walk.sh` on as many machines as there are, `finish.sh`. The
law is a record of 25,376 bytes. A folder refuses the units and the records of another law, edition or scale.

**The units.** 59, by the list 54 processor hours. The fronts take 100 minutes and the ice's conduction 105; neither
is cut. Ten machines of four processors end as soon as sixteen.

## The tests

`node gate5e.mjs` from `engine/kernel`: 22 of 22 lines of nineteen tests are met, 21 in one run of 13 minutes beside
other work of the machine, and the cost S8 by itself on a quiet one. `PATH` holds `wasm-tools`. The referee's own test
is `cargo test --release -p holon-kernel-ref --test kernel5e_ref`, 4 of 4.

| test | bar | reading |
|---|---|---|
| E0 bits | the referee's pins | 632 records of 8 scripts |
| E0 digests | the earlier tiers' files keep their bytes | equal |
| S1 a spring's energy | within 1% of the closed form | 0.030% at most |
| S2 a spring's free energy | within 1% of the closed form | under 0.001% |
| S3 one function | the energy within 1% of the free energy's slope | 0.024% |
| S4 zero | widths of zero are the classical walk by bits | equal, on the fork and the pass's module, and a unit |
| S4g the fork | S5g's bits over 40 steps | equal |
| S5 the thin end | `K` under 1% of `kT` at 0.03 g/cm³ and 750 K | 0.00435 kT |
| S6 the book | the fork's bits; two gauges within three joint errors | equal; 82.8 ± 8.5 and 88.6 ± 8.3 MPa |
| S7 the widths | within 0.01 of 1 on the springs' scene | 1.00000 |
| H1 a refusal | a slab under one width for all is refused | refused |
| S8 the cost | at most 2.2 of a step of S5s | 75.2 against 44.5 ms, 1.69; read again, 71.9 against 38.2 ms, 1.88 |
| N1 the record | another law's record: its digest, and 40 steps by bits | equal; 13,654 bytes move |
| N2 a refusal | another law, edition or scale | refused, each |
| N3 the shares | every unit in one share | 59 units, by 1 to 13 machines |
| N4 a law heard | the walk's own potential within 1e-9 kJ/mol; law 7 of itself 0 | equal; 0 |
| N5 the melting | by hand within 1e-6 K from planted ends | 277.4397 K |
| N6 the settling | five planted boxes told rightly; the steps before a spread; the records that stand | 5 of 5; 80 of 80; as asked |
| N7 the energies | no box hands its energy to the builder; the columns do at six temperatures | 0 of 37; 6 of 6 |
| N8 the errors | the factor by hand from planted pushes, never under 1 | 2.24 and 1 |

S6's box is 4 ps at a travel's rate of 10 a ps. It reads the same by itself and in the whole gate. An earlier run, in
parts, read 112.8 ± 8.8 and 112.3 ± 5.2 MPa there (`water_runs/sheet/REPORT.md`). So the two gauges agree in each run,
and the runs part by more than their errors. What that rate does stands below.

**The bars on the pass itself.** Met: the widths within 0.05 of 1 on 56 of 56 rows; the thinnest box on its own second
virial, 0.66 joint errors at most where three are allowed; the melting's move, whose error is 0.2 K where 3 are
allowed; the slope of the liquid's energy, its error 2.3% where 10% is allowed; the heat of melting, 2.1% where 10%
is; the conduction of ice and of the liquid, 6 and 9% where 10% is. **Missed**, and told as misses:

- The fronts do not find the melting. At 260 K the ice grows by 0.08 ± 0.03 molecules a ps, and three errors are
  asked. At 290 K it melts by 0.52 ± 0.06. The free energies' melting stands instead.
- The slope of ice's energy from 240 to 260 K has an error of 5.6% where 5% is asked. From 200 to 220 K it is 0.0268 ±
  0.0034 kJ/mol/K, and the bar asks for the classical 0.0499 within 6%. That bar is written for ice from 40 to 80 K,
  and no ice is walked under 200 K here.
- The conduction of steam has an error of 22% where 10% is asked.
- 41 of 56 rows hold each kind's heat within 1 K of the bath's. The other 15 are eight rows of thin boxes and seven of
  dense ones, all walked at 0.1 a ps, off in the travel alone, by 5.1 K at the most. A bath of 0.1 a ps holds the
  travel's heat loosely: over the boxes' 37 rows it stands off by a mean square of 1.0 of its own errors. The places
  hold the bath's heat at any rate (`Bath.lean`).

**Did the liquid stand still**: `final/out/settled.txt`, 46 of 47 rows. The four slabs and the columns at all six
temperatures do; tall and short columns agree within 0.011 g/cm³ where 0.02 is allowed. The misses:

| box and row | what missed |
|---|---|
| 0.22 g/cm³, 700 K | the outer half's share moves from 0.415 to 0.494, 3.5 joint errors; the pushes agree |

**Does the sheet hold its readings**: 2 of 67 lie over 3 errors from the function, and one left out is missed by 1.74
errors; law 7's classical sheet has 3 of 67 and 2.13. They are:

| reading | read | the function |
|---|---|---|
| a box's push, 0.999 g/cm³ at 350 K, MPa | 31.2 | 39.6 |
| a slab's push at 530 K, MPa | 3.1 | 4.1 |

**The heat of boiling at 493 K is 29.9 ± 2.6 kJ/mol by the slabs and 34.0 by the function, and real water has 33.4
there.** The first is Clapeyron's rule on a weighted line through the four slabs' pushes. The four do not lie well on
one line: its chi square is 7.9 with 2 degrees of freedom. The function stands 1.5 errors over. Law 7's sheet has 35.0
and 36.8 at 487 K.

| the slab at | its push, MPa | the function's line | real water | its liquid, g/cm³ | real water |
|---|---|---|---|---|---|
| 420 K | 0.68 ± 0.19 | 0.42 | 0.44 | 0.9292 ± 0.0017 | 0.9199 |
| 480 K | 1.95 ± 0.31 | 1.68 | 1.79 | 0.8620 ± 0.0029 | 0.8565 |
| 530 K | 3.08 ± 0.34 | 4.14 | 4.46 | 0.7888 ± 0.0049 | 0.7885 |
| 570 K | 7.40 ± 0.50 | 7.54 | 8.21 | 0.7277 ± 0.0046 | 0.7185 |

The slab at 530 K stood still. Its walls and its molecules read 3.08 ± 0.34 and 3.04 ± 1.18 MPa. Its steam is 0.0165 ±
0.0017 g/cm³, the same in both halves, where real steam has 0.0225. The function's line stands 3.1 errors over its
push.

## The planted faults

`node plants5e.mjs`: 25 of 25 caught, in two processes side by side. The eight that touch the pass's program or its
records were planted again on this sheet, and all are caught.

| fault | red |
|---|---|
| the kept sums forget | E0, S1 |
| the kept sums under `g_own` alone | E0, S1 |
| one side only | E0, S4g |
| the moment not sent back | E0, S4g |
| the push with the spread stretched | E0 |
| the count gained at every molecule | E0 |
| `K` left out | S1, S3 |
| `K` whole, its half left out | S1, S3 |
| the count's part left out | S2 |
| the half of `k a` left out of the count's part | S2 |
| the term of `M` left out | S3 |
| the host's spring in the place of the walk's own | S3 |
| one width for all in a slab is taken | H1 |
| the mode left off in a unit | S5 |
| a law is heard on one side only | N4 |
| the last numbers of the record are not laid | N1 |
| a record of another law is taken | N2 |
| a share loses its short units | N3 |
| the two ends of a law are added with one sign | N5 |
| the walls and the molecules are not compared | N6 |
| a box that fills is taken | N6 |
| the liquid does not settle first | N6 |
| a record of the first bath stands | N6 |
| a box's energy goes to the builder | N7 |
| the errors are never widened | N8 |

S4, S6, S7 and the cost S8 have no fault of their own in this list.

## What the build learned

**A bath that draws is a drag on every flow.** The first pass drew the travel's noise at 10 a ps with the classical
pass's waits. The boxes, slabs and columns of the liquid were read before they had settled, and the rehearsal at 3% of
the spans had errors too wide to show it. The liquid's 25 units are walked again.

| travel's rate, a ps | what it does |
|---|---|
| 10 | a thin box fills for over 100 ps, by hand; in a dense one the walls and the molecules part by a noise of 27 MPa a block |
| 1 | the four slabs and the columns stand still; boxes at 0.10 and 0.22 g/cm³ still creep; from 0.65 up the two pushes part by a mean square of 1.91 |
| 0.1 | 0.10 g/cm³ at 690 K reads 21.1 ± 0.6 and 21.0 ± 0.2 MPa, where 1 a ps read 15.9 ± 2.7 and 21.4 ± 0.2; from 0.65 up the two pushes part by a mean square of 0.39 |

A box's own sound rings and averages out where the rate is under twice its frequency, `4 pi c / L`. That bound is 0.12
to 0.86 a ps for the boxes up to 0.50 g/cm³ and 1.3 or more from 0.65 up. So the thin ones took 0.1 at once, and the
dense ones after a second reading. The slabs and the columns stay at 1. The ice, the fronts and the free energies keep
10. The turnings' rate is 40 throughout.

**The ten dense boxes were walked twice.** At 1 a ps their two pushes parted by a mean square of 1.91 of their own
errors, and three of their rows missed the test. At 0.1 the mean square is 0.39, and no row misses it. By a rule
written before any of the ten was whole they take the first ten's place, all together. The first ten are kept in
`water_runs/sheet/dense/at1`.

**The liquid settles first with no spread**, 20 to 60 ps, for that walk drags on nothing.

**A box's energy is not the liquid's.** The first forming handed the builder each box's energy over all its molecules.
Those at the two walls lack neighbours, and at 300 K the box stood 0.5 kJ/mol over the columns, whose ends fall out.
The sheet's own gate was red. The energies come from the columns alone now, as in law 7's classical sheet.

**No bar of the brief was moved after it was read.** Three things changed in what is tested:

- `settled5e.mjs`, its bars and the columns' bar of 0.02 g/cm³ came after the first pass was read, and before the
  walks they judge. Law 7's classical pass meets them in 45 of 47 rows.
- S4's comparison of two records sets the word `walk` aside, for a record names its walk since part 8 of the brief.
- The cost of a pass is 109 minutes at the longest, where 75 were asked.

## Not done, and not claimed

- **Each molecule draws its own spread** (issue #556), as in `S5G_RESULTS.md`. The spread walk's own error is read
  beside a ring of copies, on this law's own water (`PAST_THREE_RESULTS.md`) and on another
  (`FINAL_WALKS_RESULTS.md`).
- **The conductivities are classical walks** of this law.
- **No ice under 200 K is in this sheet**, so it has no reading beside the older sheets' two rows of colder ice. Slabs
  of this law's ice at 120 and 50 K stand in `PAST_THREE_RESULTS.md`.
- **The free energies drift.** The ends that this law adds move by up to 0.013 kJ/mol between a reading's halves, and
  the gaps that the spread opens by up to 0.033, 6.3 joint errors at the most. By the first halves alone the ice melts
  at 268.6 K and by the second at 268.5, beside an error of 4 K.
- **No slab near the critical point is in this sheet.** Slabs at 590, 610, 625 and 635 K, with a wider head and longer
  reads, are the better reading of the line of boiling and of that point. They are walked apart from this sheet, and
  they put the point at 649.6 ± 1.5 K, 24.3 ± 0.9 MPa and 0.341 ± 0.005 g/cm³ (`PAST_THREE_RESULTS.md`).
- **The baths' rate was not walked against the ice's and the free energies' readings at whole spans.** One column of
  ice at 0.4 of the span reads the same energy at 1 as at 10 a ps at 200, 220 and 240 K, and 2.0 joint errors lower at
  260 K.

## Where the units stand

Every record is gathered into `water_runs/sheet/final/` on `claude/water-runs-53` at commit `a36fc36f67`. The machines
are named by their branches, `claude/water-runs-N`.

| units | machine |
|---|---|
| the build, the gate, the folder, W1:0.10, 0.78, 0.88, 0.98, R1w:21.7, R4, L:ice:250:n | 53 |
| W1:0.03, 0.22, 0.35, 0.50 | 35 |
| W1:0.65, 0.96, 1.04 | 45 |
| W1:1.00, 1.07, 1.071 | 39 |
| W1:0.981, W2:530, W2:570, R3:10:0:b | 33 |
| W2:480, R3:10:1:b | 37 |
| W2:420, R3:5:0 | 23 |
| R3:5:1 | 44 |
| R3:10:0:a, R3:10:1:a | 42 |
| the rest of the first list | 23, 24, 39, 42, 44, 45, 49 |
| the free energies of law 7, `root7/` | 37 |
