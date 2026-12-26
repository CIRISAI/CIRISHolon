# S4p results: two molecules' electrons, solved together in the kernel

Built in build mode from its brief, `engine/kernel/briefs/PAIR.md`; no stake. The module
`engine/kernel/kernel_s4p.wasm` (`build_s4p.sh`; 73,821 bytes, 0 imports, 2,857 pages, 66 exports, sha256
`4e93ac2886b476d05152daccd8af4430db718025a204145b0453370ba3409601`) is eight fragments: the six that `kernel_s4e.wasm`
has after its memory, all unchanged; a memory fragment; and one written by hand, `src_s4p/97p_pair4.wat`, of 63
functions. `pins4p.sha256` lists them all.

## The finding

**The kernel solves pairs of waters exactly.** It takes the nuclei of two molecules and finds the lowest state of all
their electrons at once. Two waters have twenty electrons, and their state runs over 1,002,001 determinants. No
electron is averaged over another. In the basis it is given, STO-3G, the energy is exact.

**It is the engine's answer.** The engine's record holds 65 pairs of waters, and 48 more geometries for the law's
walls. The kernel solves all 113, and no energy is further than 1.5e-10 hartree from the record, which keeps ten
decimals of a pair's. The kernel's law of water is formed from its own solves (`S5X_RESULTS.md`).

**It takes a thousandth of the engine's processor time.** The 113 solves take 213 s of the processors, 79 s by the
clock on four processes. The engine's record gives 230,043 s, 63.9 hours. One pair takes 2.9 s in one thread, and the
engine's two solves of it took 2,860 s. The engine ran on another machine and stops at a residual of 1e-8 hartree, the
kernel at 3.8e-6. The stop is the small part: the engine takes 28 iterations there and the kernel 20 passes.

**A hydrogen bond is four steps, and the last one holds it.** After the first three the two waters below stand 10.1
kJ/mol over two waters far apart. An electron let across takes 24.5 off, and the pair stands 14.4 under. Of the 65
pairs 37 stand under, and 8 do without the last step. That step carries a debt of the basis, named below.

## The four steps of one hydrogen bond

`node exact4p.mjs` prints this for `linear_R2.9` of the record: two oxygens 2.9 Å apart, a hydrogen of the first on
the line between them. A mhartree is a thousandth of a hartree.

| the pair | hartree | the step, mhartree | kJ/mol | the law's column | time |
|---|---|---|---|---|---|
| the two alone, added | −150.046583063 | | | | 0.8 ms |
| the two clouds as they stand | −150.053510245 | −6.927 | −18.19 | the field | with the next |
| their product, made antisymmetric | −150.041414824 | +12.095 | +31.76 | the walls | 0.10 s |
| each cloud bent to the other | −150.042726295 | −1.311 | −3.44 | the contacts | 0.68 s |
| an electron let across | −150.052063075 | −9.337 | −24.51 | charge transfer | 2.2 s |
| all four steps | | −5.480 | −14.39 | | 2.9 s |

The same bond with its oxygens nearer and farther, in mhartree but for the last column:

| O to O, Å | field | walls | contacts | charge transfer | all four | all four, kJ/mol |
|---|---|---|---|---|---|---|
| 2.3 | −47.582 | +123.945 | −12.978 | −40.074 | +23.310 | +61.20 |
| 2.5 | −23.596 | +58.331 | −5.760 | −26.468 | +2.507 | +6.58 |
| 2.7 | −12.258 | +26.886 | −2.659 | −16.288 | −4.320 | −11.34 |
| 2.9 | −6.927 | +12.095 | −1.311 | −9.337 | −5.480 | −14.39 |
| 3.1 | −4.337 | +5.307 | −0.704 | −5.024 | −4.757 | −12.49 |
| 3.4 | −2.573 | +1.477 | −0.323 | −1.798 | −3.217 | −8.45 |
| 3.7 | −1.782 | +0.392 | −0.171 | −0.581 | −2.141 | −5.62 |

At all 65 pairs the walls are over 0 and the last two steps under. The lowest, `tilt_R2.9_t60`, is at −18.60 kJ/mol.

## The tests

`PATH` holds `wasm-tools`. `node gate4p.mjs`, 9 of 9 in three runs on 2026-12-25. P0 is
`cargo test --release -p holon-kernel-ref --test kernel4p_ref`, 5 of 5.

| test | reading |
|---|---|
| P0 the referee | on seven small pairs its energies are the engine's own solves', 5.9e-12 hartree off at the most; at `linear_R2.9` they are the engine's record, 3.7e-11 off at the most; the pins are what the referee computes |
| P1 bits | equal to the referee's pins at 155 records of five scripts, 26 fields a record, six of them digests of whole stages |
| P2 the gate's own table | the gate forms the whole matrix of H2 with H2, 36 by 36, and of HF with H2, 784 by 784, by its own rules, and the members' overlaps by minors: the six energies 1.9e-12 hartree off at the most |
| P3 the order | `E ≤ E_no ≤ E_HL` at 17 solves, and the four steps are the energies' differences by bits |
| P4 far apart | H2 and HF 40 bohr apart: the field is 6.8670e-8 hartree, 0.13% under the two dipoles' and quadrupoles'; the other three steps are 3.1e-14, 0 and −2.8e-14 |
| P5 the frame | HF with H2, its sides exchanged, moved, and turned: the energies 1.2e-12 hartree off at the most |
| P6 the engine's record | the most off at the 65 pairs, in hartree: `E_A` 1.5e-12, `E_B` 1.6e-12, `E_HL` 1.3e-10, `E_no` 1.4e-10, `E` 1.0e-10; at the 48 geometries of the walls: `E_A` 1.4e-12, `E_B` 1.6e-12, `E_es` 1.7e-12, `E_HL` 1.5e-10; the bar is 2e-9; four rows of `map4p.json`, which `map4p.mjs` writes, solved again give the same bits |
| P7 the refusals | 51 refused calls, all ten codes: each returns what the brief says, counts one, keeps its code and moves no reading |
| P8 regime | no imports; no relaxed SIMD, bulk memory, threads or reference types; 94 regions, none over another but the two the page map lays inside others; the memory does not grow; S4e's own gate on this module reads X1 to X7 green, and X8 wants its own exports |
| P9 cost | a pass 0.205, 0.195 and 0.209 s in the three runs, bar 0.5; a pair of waters 3.1, 2.9 and 3.2 s, bar 14 |

## The cost

Two waters in one thread, five processes of each in turn, on 4 processors at 2.1 GHz shared with other work at a load
of 2.0 to 3.5. At a load of 1 the whole pair takes 2.9 s in the kernel and 3.9 s in the referee.

| | the kernel, median | least | the referee, native, median | least |
|---|---|---|---|---|
| to the product, 1 pass | 0.105 s | 0.105 s | 0.242 s | 0.144 s |
| with no crossing, 9 passes | 0.88 s | 0.84 s | 1.31 s | 1.18 s |
| all, 20 passes | 3.20 s | 3.15 s | 4.33 s | 4.11 s |

A pass over every string is 0.19 s: 0.14 s for the two spins against each other, in 66,430 blocks of 11 by 11, and
0.05 s for one spin. A pass with no crossing is 0.08 s. A pair of the 65 takes 16 to 34 passes, 20 at the median.

## The planted faults

`node plants4p.mjs`, 29 of 29 caught, in two runs: one edit of the text each, built, and put to `gate4p.mjs --small`.

| faults | red, besides P1 |
|---|---|
| five of the changes of orbitals: a shear's sign; the shears to one orbital left out; the forward order on the way back; a scaling left out; the triangle read by its columns | P5 in each, P2 in four |
| the metric as the identity; the second molecule's orbitals not made orthogonal | P2 in each |
| ten of the pass and its tables: a place's sign; the one-electron numbers without what the pass owes; half of the sum of sums left; a string against itself counted whole, and left out; a pair to one of its rows; the √2 left out; a state on one side of its table; one spin on one side; an exchange term's sign | P2 and P4 in each |
| a row's entries kept past the first two parts with no crossing | P5, P7 |
| three of the readings: the nuclei of the two against each other; `E_es` without one of its four terms; the walls' step with `E_es` left in | P4 in each |
| the stop at `2^-10`; the second lane of a sum not taken | P2 and P5 in each |
| the lowest state begun at the product; the last step not kept | no other: they change the path and not the answer |
| a state that is not symmetric taken; a refusal not counted | P7 in each |
| a refused solve that writes; one page more | P7; P8; and not P1 |

## What the build changed in its brief

- The two spins meet over the 364 strings of eleven electrons in small dense blocks, where the brief took each spin's
  forty moves one by one: 0.14 s a pass, against 0.28 to 0.30 on trial.
- With no crossing a pass runs on 721 of the 1,001 strings: the changes of orbitals carry electrons one way only.
- A state is kept as one half of its table, with √2 off the diagonal, where the brief had whole tables, mirrored.
- The product's energy comes from the first pass of the solve that begins at it: 20 passes where the trial took 22.

## What this tier owes upward

The solve is exact in its basis, and the basis is what it owes. Each of these waters has its arm 7.45% longer than the
measured one, its angle 7.76 degrees narrower and its dipole 18.1% smaller (`S4E_RESULTS.md`).

Charge transfer carries a debt of its own. The states before it are made of each molecule's own orbitals, so all that
one molecule gains by using the other's functions is in this step. In this basis that gain is comparable to the
binding itself (`conformance/water_observatory/DIMER_PREREG.md`). It is not split off here: that takes a molecule
solved with the other's functions and none of its nuclei, and `p_atom` takes no nucleus without a charge.

A larger basis is not this text at larger limits. With two shapes an outer orbital two waters have 26 orbitals and
2.8e13 determinants, and one state is 113 TB as this text keeps it.

## What is not claimed

The energies are exact in STO-3G and nowhere else, and STO-3G's numbers are declared. The nuclei stand still at the
places of the engine's record. The four steps are this decomposition's, and another draws the line between the
contacts and charge transfer elsewhere. Three molecules at once are not here. Two molecules are not a liquid.
