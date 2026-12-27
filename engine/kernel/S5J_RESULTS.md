# S5j results: the law that joins the wider space, on the kernel's own solves

Built in build mode from its brief, `engine/kernel/briefs/JOINED.md`; no stake. The module
`engine/kernel/kernel_s5j.wasm` (`build_s5j.sh`; 533,003 bytes, 0 imports, 1,679 pages, 210 exports, sha256
`364b782ea42089f9c9455dcf7abce6aa32328fe2ae1a3a9e826a262bca9945b6`) is the looks' module with forks of its water text,
the contact's function, the third's term and both fits, one hand-written fragment, `src_s5j/9w_seat5.wat`, and two
maps that `map5j.mjs` writes from what `kernel_s4b.wasm` solved, `map5j.json`. `pins5j.sha256` lists them all.

## The finding

**The ice at rest is real water's within 1%, and it melts far too soon.** Law 5 is formed on 953 pairs and 442 triples
that the kernel solved in aug-cc-pVDZ. No measured number of water is in it. Real water's column is from published
tables.

| reading | law 4 | law 5 | real water | the difference |
|---|---|---|---|---|
| the pair's floor, no cut on its field | 2.784 Å, −21.6 kJ/mol | 2.937 Å, −21.8 | 2.912 Å, −21.0 | +0.025 Å, −0.8 |
| ice at rest, kJ/mol a molecule; g/cm³ | −72.8; 1.210 | −59.45; 0.934 | −58.9; 0.934 | −0.5; 0.000 |
| liquid at 300 K, kJ/mol a molecule; g/cm³ | −50.7; 1.05, and it moves | −43.25; 1.097 | −41.5; 0.997 | −1.7; +0.100 |
| ice at 240 K | stands, −63.4 | melts inside 10 ps | stands, −49.1; 0.920 | the ice does not hold |
| steam over the liquid at 500 K, MPa | none | 1.75 | 2.64 | −0.9 |

**The liquid is where the law is off.** It is 10% too dense and 1.7 kJ/mol a molecule too deep. The column that melts
at 240 K ends at −47.9 kJ/mol a molecule and 1.13 g/cm³. The trial's ice, walked 8 to 20 ps, was read as standing.

**What is known of the miss.** The charges' cloud holds a liquid 29 MPa tighter than the whole sum of the same charges
(J5). Two waters borrow each other's functions in this space, 4.5 kJ/mol a pair under 2.75 Å, and that is in every
solved pair. The nuclei are classical and the molecule is rigid. None of these is corrected here.

## The maps

`map5j.mjs` reads the molecule: arm 1.8264 bohr, 103.94°, 1.858 D, the negative charge on a seat 0.4988 bohr up the
bisector, 0.58358 e a hydrogen. The three charges leave the second moments 6.7% short, and 45.6% with the charge on
the oxygen. `C6` is 57.46 ± 0.56 hartree bohr⁶ by 40 pairs at 18 bohr.

| the fit | rows | rate, ridge | at them, kJ/mol | on each left out |
|---|---|---|---|---|
| pairs by CCSD(T) | 953 | 0.5 a bohr, 1e-6 | 0.213 | 0.303 |
| thirds by the mean field, of 1.88 | 442 | 1.1 a bohr, 1e-5 | 0.170 | 0.242 |
| what CCSD adds, of 0.156 | 42 of them | the same, 1e-2 | 0.040 | 0.147 |

The third fit earns nothing on a triple left out, and it waits for more triples by CCSD. The first map had a false
floor at 2.720 Å and −18.6 kJ/mol, where the kernel solves −17.1. That pair and eleven near it joined, and the floor
is gone.

## The tests

`PATH` holds `wasm-tools`. `node gate5j.mjs`, 4 of 5, J5 red. J3 is `grow5j.mjs --round`, and it is red. The referee
is `cargo test --release -p holon-kernel-ref --test kernel5j_ref`, 6 of 6.

| test | reading |
|---|---|
| J0 bits, refusals | equal to the referee's pins at 885 records of six scripts; 23 forces are the energy's slope within 4.1e-12 of the largest; code 9 for each of the head's 8 words; the cloud's three texts give one field within 1.4e-15 |
| J1 law 4 back | 2,374 records are S5z's by bits, on the older maps in the new head |
| J2 the molecule, and far | the charges give the solve's 1.858 D; 40 pairs at 18 bohr within 0.0049 kJ/mol rms, the bar 0.01 |
| J3 the walk's own | **red**: 120 pairs of the first round, solved after, stand within 0.237 kJ/mol rms, the bar 0.40; 200 triples within 0.305, the bar 0.25; the mean misses times what a molecule meets 0.453 kJ/mol, the bar 1 |
| J4 no hole | the least of 4,000 pairs at 2.2 Å is 24.1 kJ/mol; 12 descents end in one place |
| J5 the reach | **red**: −28.9 MPa off the whole sum across a liquid, the bar 6; −2.5 across an ice; the sheets' push is their energy's slope within 1.8e-11, and two even slabs feel 1.0032 of the integral's pull |

**J3 is red by its nearest triples.** Those whose middle side is under 3.0 Å miss by 0.42 of 2.72, 70 of the 200, and
the next shell by 0.30 of 1.39. No shell of pairs misses by more than 0.40.

**J5 is the cloud's, not the text's.** Each molecule's push is the gate's own sum of the clouds within 2.5e-14. The
form was chosen at law 3's charge, 0.23 e, and left 0.1 MPa there. The seat's charge is 0.58 e. Read outside the tree
on three frames of a liquid, the powers 1, 2, 3, 4 and 6 of `(1 − x²)` leave 20 to 38 MPa. The rest by 217 waves to
0.8 an Å brings 25 to 31 down to 7 to 9, and the ice stays inside 6. That sum is the next wire.

## The first measurements

`node step_time5j.mjs`, and with `--picks`; `node grow5j.mjs --drift --walks 6 --ps 20`, `--slab --count 600`,
`--ice`, `--steam`. Times are of the processor, the medians of five processes, 4 processors at a load near 30.

| number | before any run | its bar | reading |
|---|---|---|---|
| FJ1 the step over law 4's, 1,200 molecules | 1.2 to 1.35 | 1.5 | 1.29, 1.29 and 1.31: 21.2 ms against 16.3 |
| FJ1 at the clocks that `o_pick` sets | none | none | 1.28: 3.55 s a picosecond against 2.78; clocks of one 8.31 and 6.55 |
| FJ2 the drift at 2.5 fs | inside its error | law 0's | 2.4e-4 ± 3.2e-4 kJ/mol a molecule a ps, inside its error; **3.35 of law 0's bar**; law 4 reads 12.2e-4 ± 2.9e-4 |
| FJ3 the liquid at 300 K, 200 ps, 600 molecules | 1.09 to 1.16, −45 to −48 | it stands | it stands: 1.097 ± 0.001, and the energy is less deep, −43.25 ± 0.01, from 100 ps on |
| FJ4 the ice at 240 K, 60 ps | 0.89 to 0.92, −50 to −52 | lighter than FJ3 | **missed**: it melts, 0.08 of its places held at 10 ps and 0.01 at 60 |
| FJ5 the steam at 500 K, `j_own` taken out | 1.0 to 2.0 MPa | a liquid beside it | 1.75 MPa, one walk of 50 ps, beside 0.925 g/cm³ |

Both laws pick 10 fs in 2 steps with 2 looks of the third water. The fits take 68 and 10 ms. FJ3's error is the spread
of eleven means of 10 ps; the brief has 1,200 molecules, and law 4 beside it still moves.

**The planted faults**, `node plants5j.mjs`: 12 of 12 caught. J0 is red at every one, and alone at nine. The walls
read at the seat, the oxygen's field left in a fit and the 8 left in the fit turn J4 red too. J5 is red with no fault,
and it catches none.

## Owed upward

- **The waves past the cloud**, for J5, and **the borrowed functions**, whose word is 0.0 in every row today.
- **The rounds.** The first adds 120 pairs and 200 triples: 1,073 and 642 leave out 0.289 and 0.226. The second was
  stopped at 114 of its 320 rows, for the next law takes the place of this law's map. A round is `node grow5j.mjs
  --round --map <maps> --keep --solver kernel_s4b.wasm --workers 2 --seed 19 --out <dir>`, and `map5j.mjs --lay`,
  `build_s5j.sh` and `pin5j` make the module of the grown maps.

## Not claimed

No melting point. The space's limit, the nuclei's motion, the flexing and bodies past three are out of the law. FJ3
to FJ5 are one walk each. J3's round walks on the first map, 871 pairs and 438 triples, not the one that ships.
