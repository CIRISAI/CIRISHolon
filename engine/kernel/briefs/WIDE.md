# Brief 17: water in a wider space, one, two and three at a time

Build mode. `EXACT.md`, `PAIR.md` and `THIRD.md` solve water in STO-3G, and that space owes the molecule's arm, angle,
dipole and bending (`S4E_RESULTS.md`, "What this tier owes upward"). This brief pays the debt: the kernel solves one,
two and three waters in aug-cc-pVDZ by coupled cluster with singles, doubles and the perturbative triples, CCSD(T).
The law that reads these numbers is the next brief's. This file is edited in place as the build learns.

## 1. What it does

- **It solves a molecule** from its nuclei: its shape, dipole, bending in a field and second moments.
- **It solves a pair**: its energy less the two alone, and what the two gain by standing in each other's functions.
- **It solves three**: what the third adds to the pairs.
- **What it hands up.** The molecule, the 456 pairs of `map5y.json` and the triples of `map5z.json`, laid at the new
  shape and solved. Every number is the kernel's.
- **The demo**, `node wide4b.mjs`: water beside S4e's and real water's, one hydrogen bond, a ring of three, the times.
- **Not in it**: the law, a fourth molecule, an unpaired electron, f functions, forces on the nuclei.

## 2. Basis and justification

A number with no file named is a trial's, by a published program outside the tree, oxygen's 1s frozen but in STO-3G, a
pair's waters rigid at their space's CCSD(T) shape. No part of the build reads one. Real water is `S4E_RESULTS.md`'s,
its bending Zeiss and Meath's and Russell and Spackman's, its pair Klopper's (Phys. Chem. Chem. Phys. 2, 2227, 2000).

| space, functions a water, method | arm, bohr | angle | dipole, D | bending, bohr³ | bond: Å, kJ/mol | in its own functions |
|---|---|---|---|---|---|---|
| real water | 1.8088 | 104.52° | 1.855 | 9.63, 9.83 | 2.912, −21.0 | |
| STO-3G, 7, exact; the bond CCSD(T) | 1.9436 | 96.76° | 1.519 | 2.82 | 2.81, −20.2 | 3.3, −5.2 |
| 6-31G, 13, exact; the bond CCSD(T) | 1.8468 | 108.98° | 2.441 | 4.41 | 2.90, −33.8 | 2.95, −25.9 |
| 6-31G**, 24, CCSD(T) | 1.8181 | 103.99° | 2.084 | 5.12 | 2.93, −27.5 | 3.00, −20.1 |
| cc-pVDZ, 24, CCSD(T) | 1.8260 | 101.91° | 1.972 | 5.25 | 2.92, −29.1 | 3.06, −16.6 |
| aug-cc-pVDZ, 41, second order | 1.8253 | 103.87° | 1.879 | 9.31 | 2.92, −21.9 | 2.98, −18.6 |
| **aug-cc-pVDZ, 41, CCSD(T)** | **1.8264** | **103.94°** | **1.858** | **9.24** | **2.93, −22.0** | **2.99, −18.5** |

| what the build stands on | kJ/mol, rms where no other word stands | where |
|---|---|---|
| the kernel's exact pairs hold CCSD(T), and hold neither second order nor CCSD | 0.11 at the 65 that have an exact energy, against 3.53 and 0.69; 0.35, 12.6 and 2.2 at the most; 0.05, 2.94 and 0.37 at the 37 bound | `map4p.json`, whose 48 walls stop at `E_HL` |
| the exact third of HF in a row holds CCSD | 0.078, 0.037, 0.018 and 0.004 off −7.220, −2.730, −1.073 and −0.163 | `SEAM_RESULTS.md` |
| the triples move a third little | 0.07 over 20 triples of 5.01 | STO-3G |
| the wider space is most of what is left | the 456 pairs, laid again, move by several kJ/mol; a third by 0.80 of 3.35 | `S5Y_RESULTS.md`, `THIRD.md` |
| the referee has the ground | s to f shells of three Gaussians and the five d functions; an exact solve to 64 orbitals; a mean field settled by halves; functions without a nucleus | `md.rs`, 475, 302; `fci.rs`, 1403, 547; `pair.rs`, 224 |

**The arithmetic that sizes it.** Work is in thousand millions of multiply-adds, and S4p's blocks run at 6.9 a second
(`S4P_RESULTS.md`: 0.97 in 0.14 s).

| | functions; filled, empty | integrals | the turn | a cycle | the triples | foretold, one thread |
|---|---|---|---|---|---|---|
| a pair | 82; 8, 72 | 5,791,906 | 5.3 | 1.7 | 20.1 | 10 s, with its two alone |
| three | 123; 12, 108 | 29,081,751 | 40 | 19 | 319 | 75 s, with its pairs and ones, without the triples |

## 3. Choices made here

1. **CCSD(T) for the molecule and the pair, CCSD for the third.** The kernel's own exact answers hold them there and
   do not hold second order. A third by CCSD(T) costs twice as much and moves by 0.07.
2. **aug-cc-pVDZ**, declared as STO-3G is (Kendall, Dunning, Harrison, J. Chem. Phys. 96, 6796, 1992). Without its
   diffuse functions the bending is 5; on the oxygen alone they give 8.1 and a dipole 6% high. The space is a
   method, not a number of water; functions handed up by the kernel's own atoms are owed.
3. **The pair takes the energy as solved.** What the two gain in each other's functions is 3.7 kJ/mol at the bond, and
   the space leaves 2.5 of the bond unfound. Both errors go as the space widens. Both are printed.
4. **Passed over.** 6-31G exact: a water is 1,656,369 determinants, its dipole 32% high, a pair 2.8e13. Kept states:
   32 a water hold an exact pair within 0.001 kJ/mol; a water's own here is 33 GB.

## 4. Build, precisely

- **B1. The module.** `kernel_s4b.wasm`, by `build_s4b.sh`, nine fragments and no imports: `src_s4b/00_memory.wat` and
  `01_amps.wat`, the regions of the two halves; S3's, S3c's and S4's fragments as S4e takes them; `97b_wide4.wat`, the
  calls, the integrals, the mean field and the turn; `97c_amps4.wat`, the amplitudes and the triples;
  `98b_table4b.wat`, both spaces of H and O, by `pin4b.rs`. The first half's regions stand from 0x7000000 to
  0x3CAAE080, the second's from 0x40000000 to 0x5F27FD40. The memory is 24,360 pages, 1,596,456,960 bytes, and does
  not grow. The limits: three sides, 30 nuclei, 123 functions, 15 filled, 108 empty, 120 not frozen.
- **B2. The calls.** `b_basis(k)`: 1, the start's, is aug-cc-pVDZ with each oxygen's 1s frozen; 0 is STO-3G with none
  frozen; it takes the nuclei away as an `init` does. S4e's, S4p's and S4t's calls keep their contracts and codes on
  one body of code and one set of nuclei, so `map4p.mjs`, `grow5y.mjs --pair` and `grow5z.mjs --triple` read the
  module: `p_energy(k)` is `E_A`, `E_B`, `E` at `k` = 0, 1, 5, and `p_solve(4)` adds each water in the pair's
  functions at 6 and 7; `t_energy(k)` is A, B, C, AB, AC, BC, ABC. `b_reach(k)` says how far a solve goes: 0 the mean
  field, 1 second order, 2 CCSD, 3 CCSD(T); it starts at 3, and `t_solve` and `t_bend` stop at 2. `b_level(j, k)` is
  solve `j` of the last call by the same four, 0 past the reach. `b_field(Fx, Fy, Fz, Gx, Gy, Gz)` lays `−F·r −
  ½Σ G_k r_k²` on every charge until an `init`, `e_bent` or `t_bend`. `e_bent` takes S4e's steps to one under
  `2^-20`, ends with ten solves at `±2^-8` in `F` and `G` and one at rest, and `b_response(k)` reads the dipole along
  z, the bending along x, y, z and the second moments; `e_charge` is the dipole over twice the arm's z. `b_steps(k)`
  is the last solve's steps, 0 the mean field's and 1 the amplitudes'. `b_stage(k)` digests a stage. New codes: 11
  past a limit or with an odd electron, 12 and 13 for a mean field or amplitudes not settled in 100 steps.
```
b_  basis reach field level response steps stage
e_  init atom solve bent atoms electrons orbitals steps solves refusals why energy repulsion resid dipole trace
    arm_x arm_z slope charge
p_  init atom solve atoms electrons passes refusals why energy resid
t_  init atom solve bend energy third alpha passes refusals why
```
- **B3. The integrals.** S4e's B5 for s, p and d shells of up to eight Gaussians, read by one or two functions. The
  Hermite numbers and the 165 integrals `R` to order 8 come by recurrence, on S4e's Boys read from a table to `F_14`,
  769 knots to 48. Two Gaussians whose overlap falls past `e^-48` are left out. A d shell's six products turn to five
  functions. A nucleus without its charge keeps its functions. Two pairs of shells of one kind stand side by side, one
  a lane, a row a pair of Gaussians.
- **B4. The mean field.** Cholesky's factor; S4e's start for a molecule, the ones alone for a pair and for three;
  eight steps combined (DIIS) until the filled-empty block is under `2^-30`; Jacobi's rotations; S4e's order and
  signs. A frozen pair stays in the mean field, and its part of an orbital's energy stands in the level.
- **B5. The seam between the halves.** `o` filled orbitals that are not frozen, then `v` empty, `m = o + v`; the
  levels `eps`, `m` numbers, filled first; and the square `G`, `np = m (m + 1) / 2` rows of `np` rounded up to even,
  `(pq|rs)` at row `p (p + 1) / 2 + q`, `p ≥ q`, both halves of it filled and 0 past the end. The second half answers
  with second order's energy, CCSD's, the triples' and a code, each energy without the mean field's.
- **B6. The amplitudes**, from second order's doubles, eight cycles combined with the newest as the first pivot.
  `i j k l` are filled, `a b c d` empty, repeated letters summed; `u = 2t_ij^ab − t_ij^ba`;
  `F_pq = h_pq~ + 2(pq|kk)~ − (pk|kq)~`. A tilde turns an integral by the singles: an empty `a` in a pair's first
  place takes `−t_k^a·k`, a filled `i` in its second `+t_i^c·c`. A step is `R` over the filled levels less the empty,
  and the cycles end when its length, the root of its squares' sum with a pair `i > j` once, is under `2^-24` (`2^-34`
  in a lone molecule).
```
R_i^a    F_ai + F_kc u_ik^ac + u_ki^cd (ad|kc)~ − u_kl^ac (ki|lc)~
R_ij^ab  (ai|bj)~ + t_ij^cd (ac|bd)~ + t_kl^ab [(ki|lj)~ + t_ij^cd (kc|ld)] + S_ij^ab + S_ji^ba
S_ij^ab  −½ t_kj^bc X_iakc − t_ki^bc X_jakc + ½ u_jk^bc Y_iakc + t_ij^ac P_bc − t_ik^ab Q_kj
X_iakc   (ki|ac)~ − ½ t_li^ad (kd|lc)      Y_iakc  2(ai|kc)~ − (ac|ki)~ + ½ u_il^ad [2(ld|kc) − (lc|kd)]
P_bc     F_bc − u_kl^bd (ld|kc)            Q_kj    F_kj + u_lj^cd (kd|lc)
energy   the mean field's + (t_ij^ab + t_i^a t_j^b) [2(ia|jb) − (ib|ja)]
```
- **B7. The triples.** `W_ijk^abc` is `(ai|bd) t_kj^cd − (ck|jl) t_il^ab` over the six orders of `ai`, `bj`, `ck`; `V
  = W + t_i^a (bj|ck) + t_j^b (ai|ck) + t_k^c (ai|bj)`. The energy is a third of `(4W^abc + W^bca + W^cab)(V^abc −
  V^cba)` over the filled levels less the empty, a set `i ≥ j ≥ k` for all its orders. On trial a published program's
  amplitudes of a 6-31G water leave `R` under 6e-11, and its triples are these within 2e-15.
- **B8. The referee.** `holon-kernel-ref/src/wide4.rs` and `src/amps4.rs`, the same operations in the same order,
  their heads every stage's bytes; `examples/pin4b.rs`, `pins4b.json` with its calls; `tests/kernel4b_ref.rs` and
  `kernel4b_amps.rs`. The scripts: H2 and water at every reach and in a field, water with H2 and `linear_R2.9` in both
  spaces, a pair turned, three H2 and three waters in STO-3G, three H2 in aug-cc-pVDZ, `e_bent` from two starts in
  both spaces, every code but 13.
- **B9. The runs**, `run4b.mjs`, a slice of a list a process: the molecule; each pair of `map5y.json` and each triple
  of `map5z.json`, a water keeping its oxygen, its bisector and its plane and taking the new arm and angle; the 65
  pairs with each water in the pair's functions. The triples begin with every second one of the two liquids whose
  middle distance between oxygens is under 3.5 Å. A line is kept by its row's coordinates, so a map that grows keeps
  its solves. They end in `map4b.json`: the molecule, the pairs, the thirds.

## 5. Done when

| test | green iff |
|---|---|
| Z0 the referee | one water's integrals are `md.rs`'s, three Gaussians a shell, within 1e-12; the amplitudes laid on STO-3G water's determinants leave no single and no double over 1e-9 under `fci.rs`'s pass; the triples are their sum spin by spin within 1e-12; the pins are what it computes |
| Z1 bits, refusals, regime | the module equals its pins at every record; B2's codes; no imports; no relaxed instruction; regions disjoint |
| Z2 the kernel's exact answers | in STO-3G the 65 pairs of `map4p.json` and the 456 of `map5y.json` stand within 0.15 kJ/mol rms, 0.40 at the most; the thirds are `kernel_s4t.wasm`'s within 1e-8 hartree |
| Z3 known answers | H2 in aug-cc-pVDZ is `fci.rs`'s within 1e-9 hartree; three H2 200 bohr apart are the three alone, and a turned pair is itself, within 1e-8 |
| Z4 the molecule | two starts end in one shape within `2^-18` bohr; in STO-3G it is S4e's within 4e-4 bohr and 0.02° |

**Planted faults**, one edit each: a shell's second function read as its first; the table's `F_14`; one Hermite order;
the d's sixth product kept; a frozen pair counted among the filled; the tilde's sign; each product of B6 left
out in turn; two of the six orders exchanged; `W` for `V`; a one's sign in the third; a page more.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FB1 a pair, one thread, five processes | 10 s | 20 s | the stage that costs most is written again |
| FB2 the molecule | 1.8264 bohr, 103.94°, 1.858 D, 9.24 bohr³ | 1 in each last digit | the solves are set side by side by stage |
| FB3 three waters by CCSD, their pairs and ones with them | 75 s | 150 s | the stage that costs most is written again |
| FB4 the gain in each other's functions at the bond | 3.5 kJ/mol | none | reported as read |

**What is not claimed.** No exact answer in this space, no limit of spaces, no constant of liquid or ice.

## 7. Tasks

1. The two halves of the referee, Z0, the pins. 2. The two halves of the text, the gate and its faults. 3. The runs:
the molecule, the 456 pairs, the 65 pairs' gain, the thirds. 4. `S4B_RESULTS.md`, the register, CI, the Study
statements.
