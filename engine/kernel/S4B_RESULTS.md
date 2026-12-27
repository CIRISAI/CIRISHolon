# S4b results: one, two and three waters in a space wide enough for them

Built in build mode from its brief, `engine/kernel/briefs/WIDE.md`; no stake. The module
`engine/kernel/kernel_s4b.wasm` (`build_s4b.sh`; 71,323 bytes, 0 imports, 24,360 pages, 76 exports, sha256
`321653d3aa75d3be51faaaa2a4925ccab7810cdc66c9fa96cb69d217a31162b9`) is nine fragments: S3's two, S3c's one and S4's
table, all four unchanged; two memory fragments; two written by hand, `src_s4b/97b_wide4.wat` of 101 functions and
`97c_amps4.wat` of 48; and the two spaces, `98b_table4b.wat`, which `pin4b.rs` writes. `pins4b.sha256` lists them all.

## The finding

**The molecule comes out of its three nuclei as real water stands.** The kernel takes one oxygen and two hydrogens in
aug-cc-pVDZ, 41 functions, and Newton's steps on its own energy find the shape. No number of water is read, and
nothing is tuned to one. The solve is coupled cluster with single and double excitations and the triples by
perturbation, CCSD(T). `node wide4b.mjs` prints this:

| one water | S4e, STO-3G | S4b, aug-cc-pVDZ | real water | S4b less the real |
|---|---|---|---|---|
| the arm, bohr | 1.9436 | 1.8264 | 1.8088 | +0.97% |
| the angle | 96.76° | 103.94° | 104.52° | −0.58° |
| the dipole, D | 1.518 | 1.858 | 1.855 | +0.2% |
| the bending in a field, bohr³ | 2.82 | 9.24 | 9.63, 9.83 | −4%, −6% |
| across the arms, out of the plane, along the bisector | 5.45, 0.04, 2.97 | 9.96, 8.66, 9.10 | | |
| the charge of a hydrogen, e | 0.2314 | 0.3249 | | |

The arm's debt of 7.45% falls to 0.97%, the angle's of 7.76° to 0.58°, the dipole's of 18% to 0.2%. The bending was
under a third of the real one and stands within 6%.

**The pair stands on its own feet.** What two waters gain alone, by standing in each other's functions, is an error of
the space. At one hydrogen bond, the record's `linear_R2.9`, it is 17.39 kJ/mol in STO-3G, more than the bond. Here
it is 3.64. The same bond with its oxygens nearer and farther, in kJ/mol:

| O to O, Å | STO-3G, exact | its gain | aug-cc-pVDZ, CCSD(T) | its gain | less the gain |
|---|---|---|---|---|---|
| 2.3 | +61.20 | 52.99 | +47.96 | 9.57 | +57.53 |
| 2.5 | +6.58 | 40.27 | +3.89 | 6.88 | +10.77 |
| 2.7 | −11.34 | 27.82 | −13.12 | 4.97 | −8.15 |
| 2.9 | −14.39 | 17.39 | −18.04 | 3.64 | −14.40 |
| 3.1 | −12.49 | 9.94 | −17.95 | 2.72 | −15.24 |
| 3.4 | −8.45 | 3.74 | −14.81 | 1.78 | −13.03 |
| 3.7 | −5.62 | 1.24 | −11.26 | 1.14 | −10.12 |

Of the record's 65 pairs 39 stand under 0, and 36 do with their gain taken off. In STO-3G 37 do, and 15 of them so.
The gain is 4.34 kJ/mol rms over the 65, against 19.75.

All 456 pairs of the law's map, laid at the new shape and solved, move by 12.18 kJ/mol rms from their exact answers in
STO-3G, 9.29 where the oxygens stand 2.75 to 3.1 Å apart and 0.66 past 4.5. The lowest stands at −20.95, its oxygens
2.99 Å apart. No solve is refused, and they take 3,920 s of a processor in all.

**The third pulls.** Three waters in a ring, their oxygens 2.91 Å apart, hold −46.44 kJ/mol in their pairs and −5.74
more as three, by CCSD. The mean field has −6.28 and second order −5.90. A liquid's three waters, row 3
of the law's map of triples, hold −2.19 as three at the new shape, where STO-3G at its own has −3.83.

**It is fast.** A pair with its two molecules alone takes 7.0 s of one thread, and the molecule's whole shape, 55
solves, 9.4 s. Three waters with their pairs and ones by CCSD take 58.6 s. An exact solve of one water in a space of
13 functions has 1,656,369 determinants, and this space has 41.

## The exact answers it stands against

The kernel's own exact pairs stand in STO-3G, and the module solves the same pairs there. The gate reads this, each
method's pair less the exact one, in kJ/mol:

| | pairs | CCSD(T), rms | at the most | CCSD | second order | the mean field |
|---|---|---|---|---|---|---|
| the law's map, `map5y.json` | 456 | **0.067** | 0.352 | 0.428 | 2.457 | 1.673 |
| the engine's record in it, `map4p.json` | 65 | 0.111 | 0.352 | | | |

No tuning stands between the two: the method is the same in both spaces. Two electrons are solved exactly by it, and
H2 in aug-cc-pVDZ is its exact energy within 2.1e-11 hartree. The thirds are `kernel_s4t.wasm`'s within 5.8e-9
hartree, and those hold the exact thirds of four rows of HF within 0.078 kJ/mol (`S4T_RESULTS.md`). No exact answer
of a water in the wide space exists to stand against.

## The tests

`PATH` holds `wasm-tools`. `node gate4b.mjs`, 7 of 7. Z0 is `cargo test --release -p holon-kernel-ref --test
kernel4b_ref --test kernel4b_amps`, 7 of 7 and 3 of 3.

| test | reading |
|---|---|
| Z0 the referee | one water's integrals are the engine's within 1.4e-14 hartree; the amplitudes laid on 441 determinants leave no single and no double over 2.9e-11; the triples are their sum spin by spin within 1e-18 hartree; the pins are what the referee computes |
| Z1 bits | equal to the referee's pins at 227 records of eight scripts, 79 fields a record, twelve of them digests of whole stages |
| Z1 refusals | 78 refused calls, each with its code, one more counted and no reading moved |
| Z1 regime | no imports; no relaxed SIMD, bulk memory, threads or reference types; 98 regions, none over another; the memory does not grow |
| Z2 the kernel's exact answers | the table above, bars 0.15 rms and 0.40 at the most; four thirds 5.8e-9 hartree off at the most, bar 1e-8 |
| Z3 known answers | H2 2.1e-11 hartree off its exact energy, bar 1e-9; three H2 200 bohr apart 6.2e-11 off the three alone; a pair turned and moved 9.9e-14 off itself, its sides exchanged 4.0e-13 |
| Z4 the molecule | two starts end 2.7e-10 bohr apart, bar 3.8e-6; in STO-3G the shape is S4e's within 3.2e-4 bohr and 0.013° |

The referee's own test reads the script `shape` by the shape it ends in and not by its bits, for its length.

## First measurements

| number | foretold | bar | read |
|---|---|---|---|
| FB1 a pair with its two alone, one thread, the median of five processes | 10 s | 20 s | 7.0 s, 6.8 to 7.2 |
| FB2 the molecule | 1.8264 bohr, 103.94°, 1.858 D, 9.24 bohr³ | 1 in each last digit | the same four numbers |
| FB3 three waters by CCSD, with their pairs and ones | 75 s | 150 s | 58.6 s, one process |
| FB4 the gain in each other's functions at the bond | 3.5 kJ/mol | none | 3.64; 1.07 of it the mean field's |

Times are a processor's, at 2.1 GHz, on 4 processors under other work at a load of 17 to 27, this tier's own runs
halted. By the clock a pair took 30 to 41 s there. No reading on an idle machine exists. Stage by stage, read apart
from these: a pair's integrals take 0.25 s, its mean field 0.35, the turn to orbitals 0.7 to 0.9, and its amplitudes
and triples together 5.6 to 6.6.

## The planted faults

`node plants4b.mjs`, 28 of 28 caught, the text without a fault green: one edit each, built, and put to `gate4b.mjs
--small`.

| faults | red, besides Z1's bits |
|---|---|
| a shell's second function read as its first; the d's sixth product kept | Z3 |
| one Hermite order | Z2, Z3, Z4 |
| a one's sign in the third | Z2, Z3 |
| the tilde's sign; each of the eighteen products of the amplitudes left out in turn | Z2 and Z3 in each, Z4 in all but two |
| two of the triples' six orders exchanged | Z4 |
| the table's `F_14`; a frozen pair counted among the filled; `W` for `V` | no other |
| one page more | the regime, and not the bits |

## What this tier owes upward

- **The space's own limit.** The bond still gains 3.64 kJ/mol from its neighbour's functions, the arm is 0.97% long
  and the bending 4 to 6% short. A wider space pays these, or a rule that carries this one to its limit.
- **Functions of the kernel's own.** aug-cc-pVDZ is declared, as STO-3G is. The kernel's atoms hand up none.
- **The law that reads these numbers.** `run4b.mjs join` writes them as `map4b.json`, with the thirds of `map5z.json`.

## What is not claimed

No answer here is exact in this space, and no limit of spaces is taken. CCSD(T) holds the exact pairs in STO-3G; that
it holds them here is not measured. The nuclei stand still. Four waters at once are not here, and three waters are not
a liquid. No constant of liquid water or ice is read.
