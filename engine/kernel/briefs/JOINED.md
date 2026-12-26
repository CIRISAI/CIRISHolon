# Brief 18: the law that joins the wider space and the third water

Build mode. The machinery of the third water (`THIRD.md`), with a clock for each part of the force (`LOOKS.md`), reads
the molecule, the pairs and the thirds that S4b solves in aug-cc-pVDZ (`WIDE.md`), and law 5 comes out. A number "on
trial" was computed outside the tree, with a published program as a calculator, and the build reads none. This file is
edited in place as the build learns. What the kernel's own solves read stands in `S5J_RESULTS.md`.

## 1. What it does
- **It lays the wider molecule**: arm 1.8264 bohr, 103.94°, 1.858 D, its negative charge on a seat 0.50 bohr up the
  bisector. Three charges then carry the second moments with the dipole. On the oxygen they leave them 45% short.
- **It reads any space's maps.** A map's head carries the shape, the charge, the seat, the bending, the far pull and
  the cut. No text holds a number of water.
- **Its charges reach past the cut.** Each wears a cloud of the opposite charge that ends at 14 bohr. The push that a
  cut field leaves goes across ice, and in part across the liquid (J5).
- **Its far pull goes on past the switch**, as the pull of even sheets.
- **It grows.** The walk under law 5 hands its own pairs and triples to `kernel_s4b.wasm`, and the fits read them.
- **What it hands up.** Law 5, with laws 4 and 3 beside it, for the units of `ROW.md`. **The demo**, `node grow5j.mjs
  --slab`: two slabs at 300 K, under law 4 and law 5.
- **Not in it**: the nuclei's own motion, the flexing, bodies past three, the space's limit.

## 2. Basis and justification
On trial 1,036 pairs and 230 triples solved to second order, 300 and 60 of them from its own walks, form the law. 600
molecules walk at one atmosphere, 8 to 20 ps each. Energies are kJ/mol a molecule, densities g/cm³. Real water enters
nothing.

| on trial | the law before | law 5 | real water |
|---|---|---|---|
| the pair's floor, no cut on its field | law 3: 2.784 Å, −21.7 | 2.929 Å, −21.6; solved −21.9 | 2.912 Å, −21.0 |
| ice at rest | law 3: −40.8; 0.91 | −56.5; 0.927 | −58.9; 0.934 |
| ice at 240 K | 250 K, law 3: −31.8; 0.88; wider thirds: −48.7; 1.00 | −49.6; 0.894 | −49.1; 0.920 |
| liquid at 300 K | law 4: 0.81; law 3, wider thirds: −38.4; 0.97 | −44.2; 1.088 | −41.5; 0.997 |
| liquid at 260, 350, 400 K | law 3: none at one atmosphere | 1.127, 1.045, 1.010 | 400 K: 0.937 |
| steam by a slab at 497 K; one atmosphere at | law 3: 0.65 MPa at 250 K; 222 K | 1.9 MPa; 381 K | 2.5; 373 K |

| what the build stands on | number | where |
|---|---|---|
| law 3 on its own walk's pairs; law 4's term on its triples | 0.267; 0.48 of 8.23 | `S5Y_RESULTS.md`; `THIRD.md` |
| charge on the oxygen, on the seat; cut 8 bohr, 456 pairs | 1.03; 0.57 left out | trial |
| the seat with the far pull, cut 8, 9, 10, 11, all the pairs | 0.38, 0.30, 0.29, 0.28 left out | trial |
| the first round's 120 pairs and 60 triples, solved after | 0.31 of 9.84; 0.25 of 1.80 rms | trial |
| the push off the whole sum's at law 3's charge, liquid; ice, by the shifted force and by the cloud, MPa | 42.7, −0.1; 82.5, −1.9 | trial |
| the far pull past its switch: energy a molecule; push | −0.6 kJ/mol; 76 MPa | trial |

**The finding.** A liquid stands at 260 to 400 K, and its ice floats. The heat of boiling carries the slab's steam
down to 2.3 kPa at 300 K, real water's 3.5. The liquid is 9% too dense at 300 K and does not turn on cooling. Ice
stands 2.1 kJ/mol under the liquid at 260 K, and real ice 5.5. Ice is 3% too light. The table's walks have the shifted
force and no pull past the switch. The cloud adds 0.02 g/cm³ to the liquid and the far pull about 0.03.

**What carries the miss.** Two waters borrow each other's functions: 4.5 kJ/mol a pair under 2.75 Å, 3.2 to 3.1, 1.7
to 3.6, 0.7 to 4.5. The law formed on 517 pairs with that gain taken off is the other end of the space's error. Its
liquid reads −30.0 and 0.848 at 300 K, its ice −39.7 and 0.782 at 240 K, its pair −18.4. Real water's liquid and pair
stand between the two ends, a fifth to two fifths of the way. Its ice does not: no law here has 0.920. Part 6 sizes
the other wires.

**The arithmetic that sizes it.** In plain C a pass takes 9.0 ms under law 3, 12.6 under 4, 15.5 under 5.

## 3. Choices made here
1. **The pairs' cut is 10 bohr, and `−C6/R⁶` between oxygens is a row of its own.** Without it ice's pairs move by 3.8
   kJ/mol a molecule from 8 to 10 bohr, with it by 2.3, and by 0.7 from 10 to 11.
2. **The pair by CCSD(T) as solved, the third by CCSD**, as `WIDE.md` has them. CCSD(T) stands 0.38 and 0.19 kJ/mol
   under the trial's second order in the mean of 8 and 16 pairs. No plain trend shows, and the trial corrects nothing.
3. **Nothing is turned to a measured number of water.** The left-out error alone picks the rates and the ridges.
4. **The cloud `(1 − x²)²`, not a wider cut.** The shifted force at 12 Å meets 4.2 times the pairs and leaves 26 MPa
   in the ice. The first power of `(1 − x²)` leaves 11, the third the same push with more of the force off. The choice
   is made against the whole sum of the same charges alone. At the wider charges the cloud holds a liquid 29 to 36 MPa
   too tightly, and every power from 1 to 6 leaves 20 to 38. Even sheets of the rest take 15 to 25 of it off and put
   10 on the ice. Waves of the rest to 0.8 an Å, 217 of them, leave 7 to 9: they are the next wire. A lone pair keeps
   a field with no cut in the map's fit.
5. **A steam's reading takes the clouds' own energy out.** Among neighbours a molecule's three clouds are filled, and
   in steam they are not, so the walk's steam is too dense by `exp(−own/kT)`: 1.3 at 500 K, `own` = −1.12 kJ/mol.
   `j_own` gives the number, and the host's reading of a steam divides by it.
6. **The third is formed twice.** The mean field carries it: over 230 triples on trial the third is 2.14 kJ/mol rms,
   and what the electrons' avoidance adds is 0.18, which the same form reads within 0.08 of a triple left out. The
   error on a mean field's third falls from 0.45 at 80 triples to 0.24 at 200. So the walk's triples are solved by the
   mean field in hundreds and one in five by CCSD, and two fits at one rate add to one matrix.
7. **A map's energy is a sum, and each part keeps its name**: as solved, what the space's limit adds, what the arms
   answer (`ARMS.md`). A part that is not solved is 0.0. The law reads the sum, and no line of it knows the parts.
8. **The far pull past its switch is a sum over sheets.** Past 12 bohr the oxygens at one height are taken as even
   across the column. The switch is a polynomial in `1/R²`, so the sheet's energy and push are polynomials too.

## 4. Build, precisely
- **B1, the module.** `kernel_s5j.wasm`, by `build_s5j.sh`: S5o's fragments, the edits below in `src_s5j/`, the maps
  `9r_map5j.wat` and `9u_map5j.wat`, which `map5j.mjs --lay` writes from `map5j.json`, their regions in fresh pages
  past S5o's last.
- **B2, the head**, 128 bytes, one form for both maps, rows after it: `n`, `source` i32 @0; f64 the charge `q` @8, the
  bending x, y, z @16 to @32, the arm @40, the half angle's sine and cosine @48 and @56, the seat `d` @64, `C6` @72,
  the cut @80. Bohr and hartree. A pair's row is 176 bytes, its energy in three words, the parts of choice 7. A
  triple's is 256: the mean field's third, then what CCSD adds with a flag where it is solved, then the other two
  parts. The pairs' map holds 2,048 rows, the triples' 1,536, and the fits' work grows with them.
- **B3, the record.** `z_fit` writes record 5 after record 4: the count's masses, the head's shape and charges, `d`,
  `C6` and the cut in the free words @280, @288 and @296. `z_law(5, off, fnv)` lays it; `off` has 512 for the seat,
  1,024 for the far pull, 2,048 for the cloud, 128 for the pairs' function and 256 for the third. Code 9 refuses
  triples whose head is not the pairs'. Laws 3 and 4 stand on S5z's own head alone, and codes 8 and 10 refuse them on
  another.
- **B4, the pass.** `S = (1 − 2w)·O + w·H1 + w·H2`, `w = d/(2·arm·cos)`, once a molecule in `$SEAT5`, 1,440 rows. The
  nine site pairs keep kind 1 on two hydrogens alone, the seat's five go after them, and the walls keep the oxygen. A
  pair's push `F` on a seat goes to that molecule's sites as `(1 − 2w)·F`, `w·F`, `w·F` before the pair is weighed, so
  the clocks and the booking stand. `lean/CIRISHolon/Seat.lean` proves that for weights that add to 1 the three pushes
  have the sum, the turning and the work of the one.
- **B5, the cloud.** TERM5's row 0 takes at `p2` the word 0.0 for the shifted force and 3.0 for the cloud, read once a
  pass. `irc = 1/RC`, `irc2 = 1/(RC·RC)`, `irc3 = irc·irc2`, `u = r2·irc2`, `inv = 1/sqrt(r2)`, and

```
e = qq·(inv − irc·(2.1875 − u·(2.1875 − u·(1.3125 − u·0.3125))))
k = qq·(inv·(inv·inv) − irc3·(4.375 − u·(5.25 − u·1.875)))
```
  in each of kind 1's texts: the two lanes, the scalar line, the two hydrogens of one molecule, the seat's five.
  `j_own() → f64`, kJ/mol a molecule, is −`p0` times the sum of `½·q_a²·g(0)` over the three charges and
  `q_a·q_b·g(r_ab)` over their three pairs, `g(r) = irc·(2.1875 − …)`. `lean/CIRISHolon/FieldCloud.lean` proves both
  (`cloud_near`, `cloud_sum`).
- **B6, the far pull**, a row of kind 9 in `$JROW5`, beside the seat's of kind 10, for TERM5 keeps its one row of kind
  2 and kind 8 is the third's. Oxygens alone: `p0` the unit times `C6`, `v = 1/R²`, `t = (v1 − v)/(v1 − v0)`, `v1` at
  12 bohr and `v0` at 14, `S = t³(10 − 15t + 6t²)`; the energy is `−p0·v³·(1 − S)`, `S` 0 where `v ≥ v1`. What the
  switch leaves out is `w = −p0·v³·S`, and an even sheet of it at the height `h` has the energy `(2π/A)·J(h)`, `J =
  −(p0/2)·∫₀^{1/h²} v·S dv`: `−(p0/4)/h⁴` past 14 bohr, a constant under 12, and between them a polynomial in `t`. In
  `k_column`'s scene the oxygens' numbers on a grid along z, a step of 0.25 Å, 4,096 points at the most and three
  points a molecule by the quadratic spline, are summed against `J`'s table, which `z_law` lays, and the push is the
  slope of that sum. It belongs to the far part and keeps its clock.
- **B7, the cut and the pairs' fit.** `$yf_remainder` reads the field from the seats and takes the far pull off, with
  no switch. The function's typed 8 and 6 become the head's cut and the cut less 2. `$y_term` stands.
- **B8, the third.** `9s_sum5.wat` and `9t_fit5z.wat` take charge 0's lines from the seats and the shape and the
  bending from the head. Its slope goes to the three sites inside the pair, and a distance of two oxygens stays
  theirs. `z_fit` forms the matrix on every row's first word with the bending, then on the flagged rows' second
  without it at the same rate and by a ridge of its own, and adds the two; with no flagged row it is S5z's. The
  ridges, the term's own cuts and its own field's switch stand.
- **B9, the referee** is `water5/seat5.rs`, whose head has the order of the operations and the addresses, with
  `poly5.rs`, `fit5y.rs`, `sum5.rs` and `fit5z.rs` reading the head. `PINS5J_SHAPE.md` has the scripts: S5z's own, its
  maps in the new head, against `pins5z.json`; the same under law 5; the module's own maps; two wide maps, 300 pairs
  and 100 triples; a pair turned; slabs apart; the refusals. A map that has grown asks for `pin5j` again. A fit takes
  137 pairs and 58 triples at the least.
- **B10, the maps, `map5j.mjs`**, from `map4b.json` and a folder of places solved one by one, those that stand. `d` is
  the length whose three charges stand nearest the solved second moments. `kernel_s4b.wasm` adds 40 pairs at 18 bohr,
  which form `C6`, and 180 nearer. Each of the 40 is taken less what its two waters gain in each other's functions, a
  third of the pull there. What the charges miss of the quadrupole and of the octupole is taken out by least squares,
  for over all turns it averages to nothing. Where a descent of J4 ends in a floor of its own, the pair there and
  eleven near it are solved and join the map.
- **B11, the loop, `grow5j.mjs`.** A round: both fits; 600 molecules, 2 ps at 450 K, 5 at 300, and ice, 4 at 240; 120
  pairs, twenty a shell to 2.75, 3.1, 3.6, 4.5, 6.0, 7.4 Å; 200 triples by the mean field, 40 of them by CCSD; the
  solves; the miss in the mean and rms, a shell at a time, times what a molecule meets of each; the rows added.

## 5. Done when
| test | green iff |
|---|---|
| J0 bits, refusals | the module is its pins; the force is the slope within 1e-9; B3's codes; no imports |
| J1 law 4 back | S5z's maps in the new head, `d` 0, `C6` 0, cut 8, no cloud, give S5z's records by bits |
| J2 the molecule, and far | the charges give the solve's dipole; the 40 far pairs stand within 0.01 kJ/mol rms |
| J3 the walk's own | a round's 120 pairs, solved after, stand within 0.40 kJ/mol rms, its triples within 0.25, and the mean miss times what a molecule meets is under 1 kJ/mol |
| J4 no hole | the least of 4,000 pairs at 2.2 Å is over 0 kJ/mol; 12 descents end in one place |
| J5 the reach | the push on both columns is under 6 MPa off the gate's own whole sum of the charges; the sheet's push is its energy's slope within 1e-9, and two even slabs feel the integral's pull within 1% |

As built, J0, J1, J2 and J4 are green, and J3 and J5 are red: a triple misses by 0.305, the liquid's
push by 29 MPa.

**Planted faults**, one edit each: the seat on the other side; `w` for `2w`; the push left on the seat; the walls read
at the seat; the oxygen's field left in a fit; the far pull's sign; the 8 left in the fit; one of the texts left
shifted; 5.25 made 5.0; `j_own` without its pairs; the sheet's own molecule left out; the sheet at the near clock.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FJ1 the step over law 4's, 1,200 molecules | 1.2 to 1.35 | 1.5 | the cut goes to 9 bohr |
| FJ2 the drift at 2.5 fs | inside its error | law 0's, as FY3 | the bands are widened |
| FJ3 the liquid at 300 K, 200 ps | 1.09 to 1.16, −45 to −48 | it stands | reported as read |
| FJ4 the ice at 240 K | 0.89 to 0.92, −50 to −52 | lighter than FJ3 | reported as read |
| FJ5 steam over a slab at 500 K, `j_own` taken out | 1.0 to 2.0 MPa | a liquid beside it | four times the walk |

**What is not claimed**, with its size on trial. The space's limit: part 2's two ends. The nuclei's motion: +10 kJ/mol
at 250 K. The flexing: −0.4 to −1.1 kJ/mol. Bodies past three: 0.02 to 0.38 kJ/mol.

Read on the kernel's own solves, FJ1 is 1.29, FJ2 inside its error and over its bar, FJ3 1.097 g/cm³ at −43.25,
and FJ5 1.75 MPa. FJ4 is missed: the ice melts at 240 K inside 10 ps. At rest it reads −59.45 at 0.934.

## 7. Tasks
1. The referee, J1. 2. The texts, the gate, its faults, `Seat.lean`, `Sheet.lean`. 3. The maps from S4b's runs. 4. The
   rounds, FJ1 to FJ5. 5. `S5J_RESULTS.md`, the statements. 6. The research lead's word on `ROW.md` under law 5.
