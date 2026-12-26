# Brief 12: a pair of molecules solved in the kernel

Build mode. It is the fourth step up from the hadron. `EXACT.md` solves one molecule's electrons in the kernel.
`LAW.md` gives molecules a law with six of its seven columns, and takes the walls and the contacts from the engine's
record of 65 pairs of waters. This brief has the kernel solve the pairs itself, so that the law's numbers are read off
the tier below in the kernel. This file is edited in place as the build learns.

## 1. What it does

The kernel takes two molecules at rest beside each other and solves the electrons of both at once. It finds four
states of the pair, each allowed one thing more than the one before, and the four steps are the four kinds of column
in the molecule's law:

| state | what the electrons are allowed | the step from the one before | the law's column |
|---|---|---|---|
| each alone, and the two clouds as they stand | nothing: one cloud feels the other through Coulomb's law | `E_es` | the field |
| the product, made antisymmetric | nothing: no two of one spin stand in one place | `E_HL − E_A − E_B − E_es` | the walls |
| the lowest with each molecule's own electrons | each cloud bends to the other | `E_no − E_HL` | the contacts |
| the lowest of all | an electron crosses from one molecule to the other | `E − E_no` | the seventh, charge transfer |

No number of water's enters. The pair is two sets of nuclei from `NUCLEUS.md`, in the basis `EXACT.md` declares.

- **The demo.** `node exact4p.mjs`: two waters at one hydrogen bond, or any two molecules within the limits: the
  energies, the four steps in thousandths of a hartree, and the time each took. `node map4p.mjs`: all 65 pairs of the
  engine's record at depth 3, and the 48 geometries its walls were read at, at depth 1, solved by the kernel into
  `map4p.json`.
- **Exports.** `p_init`, `p_atom`, `p_solve`; the readings `p_atoms`, `p_electrons`, `p_strings`, `p_dets`,
  `p_energy`, `p_step`, `p_passes`, `p_resid`, `p_norm`, `p_refusals`, `p_why`, `p_stage`.
- **What it hands up.** To the law, for each pair: the four steps. The walls are fitted on the second, the contacts on
  what the first three leave, and the seventh column's table is the fourth.

Not in this capability: three molecules at once, a pair with an unpaired electron, and the fits themselves, which are
`CROSSING.md`'s.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| one molecule solved in the kernel: integrals, orbitals, state, density | tests X0 to X9 | `EXACT.md`; `S4E_RESULTS.md` |
| the engine's four states of 65 pairs of waters | each with its energies, 1,002,001 determinants, 194,481 with no crossing | `conformance/water_observatory/ct1/`, `ct2/`, `ct3/` |
| the four states are ordered | `E ≤ E_no ≤ E_HL` at every pair | `CT1_RESULTS.md`, T0 |
| the product and the state with no crossing do not depend on the orthonormal set they are written in | the span is the molecules' own determinants | `heitler_london.rs`, `fci_block_localised` |
| the engine's cost for one pair | 2,653 to 5,151 processor-seconds for `E_no` and `E`, 65 pairs, 24 threads | `ct1/`, `ct2/` and `ct3/`, `cpu_seconds` |
| the shears, on trial | 70 of 220 strings each at 1,001 strings; against the minors within 3e-16, the transpose within 4e-15 | `s4p_runs/trial/shears.txt` |
| the pass in WebAssembly, on trial | 1,002,001 determinants in 0.36 to 0.38 s, one thread, 2.1 GHz Xeon; against a dense build at 5 orbitals within 1.4e-15 | `s4p_runs/trial/pass.txt` |
| the whole solve on trial, one hydrogen bond, `linear_R2.9` | `E_HL`, `E_no` and `E` are the engine's record within 1e-10 hartree in 22 passes, 1 and 9 and 12 | `s4p_runs/trial/solve.txt` |

**The arithmetic that sizes it.** Two waters have 14 orbitals and 10 electrons a spin: `14!/(10!·4!) = 1,001` strings.
A string has 311 entries in the one-spin matrix, and there are 364 strings of 11 electrons. The state is a symmetric
table, so a pass is `311·1,001²` multiply-adds for one spin and `½·364²·11⁴` for the two against each other: 0.31 and
0.97 thousand million. With no crossing it runs on 721 of the strings. The trial's 22 passes of 0.37 s cost 8 s a pair
in one thread, and the shears and the sums over the vectors add 1 to 2. Part 6 gives what the build reads.

## 3. Choices made here

1. **The orbitals of the first molecule stand as they are, and the second's are made orthogonal to them.** Cholesky's
   factor does it, and no energy moves. The change back to the molecules' own orbitals is then one triangle.
2. **A change of orbitals acts on a state as shears.** Column by column, the triangle moves one electron at a time:
   70 shears of 220 strings each, and 7 scalings, where the minors of order 10 would be 441,441. The product, the
   space with no crossing and its metric all come from those shears. They carry electrons from the second molecule's
   orbitals to the first's and never back, so with no crossing a pass runs on 721 strings of the 1,001.
3. **A state of two closed molecules is a symmetric table**, one spin along each side, and it is kept as the half
   under the diagonal alone, its numbers off the diagonal times √2, so that a sum over the half is the sum over the
   table. On trial a difference of 6e-12 between two halves grew a thousandfold a pass and the solve left the state.
   A molecule whose own state is not symmetric within 1e-9 is refused.
4. **The two spins meet over the strings of one electron more.** One electron leaves each of two such strings and one
   comes back, so a pair of them is a small dense block of the state against a block of the integrals, 11 × 11 at two
   waters, and the inner loop reads no list. In the module the two-spin part takes 0.14 s so, against 0.28 to 0.30 for
   the trial's order, which gathers 41 slots a string and takes the other spin's moves one by one.
5. **Each solve begins at the state above it.** The product is the start with no crossing, and that state is the start
   of the lowest. All three are functions of the nuclei alone. The product's energy comes from the first pass of the
   solve it starts, and no fresh pass ends a solve.
6. **`EXACT.md`'s text is not touched, and its limits stand.** `e_solve` serves one molecule at a time, of ten
   orbitals and ten nuclei at the most. This module's memory makes longer only the regions that hold the integrals
   over both molecules. The pair's limits, 14 orbitals and 1,001 strings, are this tier's own.

## 4. Build, precisely

**B1. Module.** `kernel_s4p.wasm`, by `build_s4p.sh [out.wasm] [dir]`, is `src_s4p/00_memory.wat`; the fragments of
`kernel_s4e.wasm` after its memory, unchanged; and `src_s4p/97p_pair4.wat`. `src_s4p/00_memory.wat` defines every
global `src_s4e/00_memory.wat` does, its four limits as they are and the regions of the integrals as long as 14
orbitals and 20 nuclei take, and this tier's own after them. The build validates as S4e's does. The memory's minimum
and maximum are equal.

**B2. Regions**, each 64-byte aligned, past S4e's, 2,857 pages in all with the scratch. `src_s4p/00_memory.wat` names
each with its size and its layout; the head of `pair4.rs` gives every stage's bytes in their order. `p_stage(k)`
digests the region marked stage `k`, from its first byte. S4e's own regions stand before these, from 0x7000000 on. The
same file lays them out again, longer where they hold the integrals over both molecules: 14 orbitals, 20 nuclei and
14 shells.

| address | bytes at the limits | name | what stands there |
|---|---|---|---|
| 0x704EC80 | 89,888 | `$OVER4E`, S4e's | stage 1: the integrals over the pair's orbitals |
| 0x75AA900 | 256 | `$H4P` | the header: the readings, the sizes of the solve in hand |
| 0x75AAA00 | 128 | `$SIDE4P` | each molecule's counts and its energy |
| 0x75AAA80 | 640 | `$NUC4P` | each molecule's nuclei: place and charge |
| 0x75AAD00 | 896 | `$PULL4P` | each molecule's attraction to its own nuclei |
| 0x75AB080 | 1,600 | `$ORB4P` | each molecule's orbitals |
| 0x75AB6C0 | 896 | `$DENS4P` | each molecule's density |
| 0x75ABA40 | 1,016,064 | `$STATE4P` | each molecule's state |
| 0x76A3B40 | 1,568 | `$LOW4P` | stage 0: the triangle |
| 0x76A4180 | 4,004 | `$MASK4P` | the strings, their masks |
| 0x76A5140 | 65,536 | `$AT4P` | a string's index by its mask |
| 0x76B5140 | 80,080 | `$LEFT4P` | the strings of one electron more: at each place the string it leaves, and its orbital |
| 0x76C8A40 | 2,490,488 | `$OWN4P` | stage 2: the one-spin matrix by its entries |
| 0x7928AC0 | 1,245,244 | `$WHO4P` | the string each entry stands at |
| 0x7A58B00 | 4,004 | `$CUT4P` | where a row's strings leave the first two parts (B6) |
| 0x7A59AC0 | 458,496 | `$FORTH4P` | the shears, a list of steps |
| 0x7AC99C0 | 412,800 | `$BACK4P` | their transposes, in reverse order |
| 0x7B2E640 | 96,096 | `$PAN4P` | the twelve columns a turn of the one-spin part and of the shears, side by side |
| 0x7B45DC0 | 144,288 | `$G4P` | the rows a string of one more gathers |
| 0x7B69180 | 144,288 | `$Z4P` | what its blocks give back |
| 0x7B8C540 | 211,680 | `$U4P` | its integrals |
| 0x7BC0040 | 4,016,016 | `$X4P` | stage 5: the lowest state of all |
| 0x7F952C0 | 4,016,016 each | `$HX4P`, `$W4P`, `$HW4P`, `$P4P`, `$HP4P`, `$DIAG4P` | the other five vectors and the diagonal, 4,018,816 bytes from one to the next |
| 0x9693700 | 1,020,096 each | `$MX4P`, `$MW4P`, `$MP4P` | what the metric makes of three of them, 1,020,544 bytes from one to the next |
| 0x997ECC0 | 1,020,096 | `$PROD4P` | stage 3: the product |
| 0x9A77D80 | 1,020,096 | `$STAY4P` | stage 4: the lowest state with no crossing |
| 0x9B70E40 | 8,072,064 | `$TC4P` | a state as a table, 1,001 rows of 1,008 |
| 0xA3239C0 | 8,072,064 | `$TX4P` | what a pass makes of it |
| 0xAAD6540 | 8,072,064 | `$TY4P` | the table that another is written across into |
| 0xB2890C0 | 18,928 | `$BC4P` and on | scratch, which no call hands to the next |

**B3. The calls.** `p_init()` clears. `p_atom(side, z, a, x, y, z') → i32` adds a nucleus to molecule 0 or 1 under
`e_atom`'s rules and returns its index in that molecule, or −1: codes 1 and 2 by its words; 3 at ten a side, or on a
side that is neither 0 nor 1; 4 when a coordinate is not finite or a nucleus of either molecule stands within 0.01
bohr. `p_solve(depth) → i32`: depth 1 gives `E_A`, `E_B`, `E_es` and `E_HL`; depth 2 adds `E_no`; depth 3 adds `E`.
Under 1 it is 1, past 3 it is 3, and what is past the depth reads 0. It is refused, in this order: 5 when a molecule
has no electron, 6 when one is past `EXACT.md`'s ten orbitals; 10 when one has an electron without its pair; 9 past
the pair's 14 orbitals or 1,001 strings; with `e_solve`'s code when a molecule alone is refused, 10 when its state is
not symmetric within 1e-9, the first molecule before the second; 7 when the pair's overlap has a pivot under 1e-8; 8
when 100 passes do not bring a residual under the stop. A refused call counts 1, stores its code and leaves the last
readings that stood; `PINS4P_SHAPE.md` says which stages it leaves. `p_energy(k)` is `E_A`, `E_B`, `E_es`, `E_HL`,
`E_no`, `E` for `k` = 0 to 5; `p_step(k)` is part 1's four steps; `p_passes` counts the passes over the pair's states;
`p_resid` is the length of the residual that ended the last solve, 0 at depth 1; `p_stage(k)` is the FNV-1a 64 of
stage `k`'s bytes, the triangle, the integrals, the one-spin matrix, the product, and the two states. Any other `k`
reads 0, and any other stage the FNV's start.

**B4. The two alone, and the clouds.** `e_solve` runs on each molecule. Its orbitals, state and density are copied
out. The pair's integrals over the 14 functions are formed once, over the shells `$p_lay_shells` lays, for
`$e_lay_shells` lays ten at the most. `E_es` is `Σ D_A·V_B + Σ D_B·V_A + ΣΣ D_A D_B (aa'|bb') + Σ Z_A Z_B/R`, from the
two densities and those integrals.

**B5. The pass.** `σ = X + Xᵀ` on a symmetric `C`. One spin: `X = A·C`, twelve columns of `C` a turn, laid side by
side first, the entries of a row of `A` in their order. The two spins against each other: for each string `a` of one
electron more, the rows of `C` that `a` names, less one electron each, are laid side by side with their signs, and so
are the integrals over its orbitals, a block a pair `rs`. For each such `b ≤ a` the block `t[r][q] = ±C[b−r][a−q]`
gives `y[s][p] = Σ_r Σ_q (rs|pq)·t[r][q]`, the pair `r < s` reading its block once for both of its rows; `±y[s][p]`
goes to `X[a−p][b−s]`, half of it where `b` is `a`. This order counts `p = q` over the empty orbitals. What it owes,
`Σ_r (pq|rr)` over every orbital, stands in the one-electron numbers of `A`, and `½ ΣΣ (pp|rr)` is taken off its
diagonal. The head of `pair4.rs` says where this leaves the trial's text and why.

**B6. The product and the space with no crossing.** A member is a pair of strings of the first molecule and a pair of
the second. Laid into the pair's table, with the second's orbitals after the first's, it is the table's row and
column, mirrored. The strings stand in three parts: the members, those with more electrons in the first molecule's
orbitals, those with fewer. The shears on both sides turn a state on the members into the state over the orthonormal
set, and they reach the first two parts alone: on the rows, a transpose, on the rows again, the mirror. Their
transposes, in reverse order, read a state back onto the members the same way. The product's energy is
`⟨v|H|v⟩/⟨v|v⟩` plus the nuclei, and `p_norm` is `⟨v|v⟩^(1/2)`.

**B7. The two lowest states.** Three vectors, as `EXACT.md`'s B7: the state, its residual over `diagonal − E`, no
closer to 0 than 0.01, and the last step; the lowest state of their 3 × 3. With no crossing the metric is the shears'
own, `Λᵀ·Λ`, and the diagonal is the pair's at the same strings; `Λ·w` is formed once a pass and serves both. The
diagonal is a packed half too. Each stops when its residual's length is under `2^-18`, which holds the energy within
`2^-36` over the gap, 4e-11 hartree.

**B8. The referee.** `holon-kernel-ref/src/pair4.rs`, the same operations in the same order, on `exact4.rs`;
`examples/pin4p.rs` writes `pins4p.json`; `tests/kernel4p_ref.rs` is P0.

**B9. The scripts**, each on a fresh module, each pair from `p_init`, a record after every call. `pins4p.json` holds
the calls too, under `calls`, and `PINS4P_SHAPE.md` names the fields. Places are in bohr, the first molecule before
the second, each pair at depth 3.

| script | pair | first molecule | second molecule |
|---|---|---|---|
| `small` | H2 with H2, `d` = 3, 4 and 6 | H (0, 0, 0), (0, 0, 1.4) | H (d, 0, 0), (d, 0, 1.4) |
| | H2 with H2, turned | H (0, 0, 0), (0, 0, 1.4) | H (4, 0, 0.7), (5.4, 0, 0.7) |
| | HF with H2 | F (0, 0, 0), H (0, 0, 1.75) | H (±0.7, 0, 5.25) |
| | two HF | F (0, 0, 0), H (0, 0, 1.75) | F (0, 0, 5.25), H (1.5, 0, 6.125) |
| | water with H2 | O (0, 0, 0), H (±1.5, 0, 1.25) | H (0, 0, −4.5), (0, 0, −5.9) |
| `waters` | `linear_R2.9` | O (0, 0, 0), H (0, 0, 1.94357384), (1.9300704789, 0, −0.2287077129) | O (0, 0, 5.4802057614), H (±1.4529262884, 0, 6.7711296445) |
| `far` | H2 with HF, 40 bohr | H (±0.7, 0, 0) | F (0, 0, 40), H (0, 0, 41.75) |

`far` lays H2 across the line to HF: along it, HF's dipole bends H2 and the contacts' step is 1.1e-9 hartree.
`swapped` is `small`'s HF with H2 four times: as it is; its sides exchanged; moved by (1.25, −0.5, 3.0); turned as
`EXACT.md`'s water is.

`refuse` holds every code of B3. Code 5: no nucleus, then none on the second side. Two H2 3 bohr apart are solved at
depths 0, 2 and 9, and what is refused before the next `p_init` leaves their readings standing. Codes 1 to 4: by
`p_atom`. Code 10: a third hydrogen on a side, and later CH2, whose lowest state is a triplet. Code 6: three oxygens
on a side. Code 9: two N2, 20 orbitals; two BeH2, 14 orbitals and 3,003 strings. Code 7: two H2 across each other in
1/64 of a bohr. Code 8: `EXACT.md`'s oxygen with its hydrogens 4 bohr off. At the end ten hydrogens stand 1.5 bohr
apart on one side, an eleventh is refused, and H2 beside them is solved at depth 1: 924 strings, 504 of them members,
the most the limits hold.

## 5. Done when

| test | green iff |
|---|---|
| P0 the referee | against the engine's `fci_block_localised`, `heitler_london_undeformed` and its full solve on `small`, the five energies agree within 1e-9 hartree; `pins4p.json` is what the referee computes |
| P1 bits | the module equals the pins at every record of every script |
| P2 the gate's own table | for two H2 and for HF with H2 the gate forms the whole Hamiltonian by the rules for determinants, and the members' overlaps by minors, in its own arithmetic: all six energies and the product's length are the module's within 1e-10, and `E` is `e_solve`'s of the pair's nuclei taken as one molecule |
| P3 the order | `E ≤ E_no ≤ E_HL` at every record; the four steps are the energies' differences by bits; what is past the depth reads 0 |
| P4 far apart | at 40 bohr the walls', the contacts' and the seventh step are under 1e-9, and `E_es` is the two dipoles' and quadrupoles' within 1% |
| P5 the frame | HF with H2, its sides exchanged, moved and turned: every energy within 1e-10 |
| P6 the engine's record | by `map4p.mjs`, which writes `map4p.json`: at the 65 pairs of waters `E_A`, `E_B`, `E_HL`, `E_no` and `E` are the record's within 2e-9 hartree, and at the 48 geometries of the walls (`CROSSING.md`, B2) `E_A`, `E_B`, `E_es` and `E_HL` are; four of its rows solved again are the same bits |
| P7 the refusals | as B3 says, and no reading moves: 51 calls of the gate's own, among them a pair that 100 passes do not settle, and the readers past their places |
| P8 regime | no imports; the validator's flags pass; the memory's minimum is its maximum and ends with the last region; the regions are disjoint; the exports are S4e's and B3's fifteen; `gate4e.mjs` on this module is red at X8 alone, which wants S4e's own exports |
| P9 cost | a pass and a pair of waters, each the median of five processes, under the bars of part 6 |

**Planted faults** (`plants4p.mjs`; a plant that nothing catches is a missing test), 29 of one edit each: the shears
without their sign on the way forth; the shears to the first orbital left out there; the second molecule's orbitals in
the forward order on the way back; a scaling left out; the triangle read by its columns; the metric as the identity;
the second molecule's orbitals not made orthogonal; a place's sign in a string of one more; the one-electron numbers
without what the pass owes; half of the sum of sums left on the diagonal; a string of one more against itself counted
whole; that pair left out; the pair `r < s` for one of its rows only; a row's entries past the first two parts of the
strings kept with no crossing; the product packed without its √2; a state laid on one side of its table only; the
one-spin part on one side only; the exchange's sign in the one-spin matrix; the nuclei of the two against each other
left out; `E_es` without the first cloud in the field of the second's nuclei; the walls' step with `E_es` left in it;
the lowest state of all begun at the product; the stop at `2^-10`; the last step not kept; the second lane of a sum
not taken; a molecule whose state is not symmetric taken; a refusal not counted; a solve whose passes run out that
writes; one page more.

## 6. First measurements

| number | before any run | its bar | if it is missed | read |
|---|---|---|---|---|
| FP1 one pass over 1,002,001 determinants | 0.35 to 0.45 s, one thread | 0.5 s | the part that costs most is written again | 0.20 s |
| FP2 the five energies of one pair of waters | 9 to 11 s, 20 to 26 passes | 14 s | as above | 2.9 to 3.2 s, 20 passes |
| FP3 the 65 pairs and the 48 of the walls, four processes | 3 to 4 minutes | 6 minutes | as above | 79 s at a load of 2, 247 s at 7 |
| FP4 the largest miss of the engine's record | under 1e-9 hartree | P6 | a finding, set side by side stage by stage | 1.5e-10 hartree |

`S4P_RESULTS.md` holds the readings, and every bar holds. The module's pass is 0.14 s for the two spins against each
other and 0.05 s for one spin; with no crossing a pass is 0.08 s. The referee, native, takes 0.24 s a pass and 3.9 s
for the pair. At `linear_R2.9` the 20 passes are the product's, 8 more with no crossing and 11 of all. There the five
energies are the engine's record within 4e-11 hartree, and on `small` they are the engine's own within 6e-12. The
passes of the other pairs, with no crossing, the product's among them, and of all: H2 with H2 5 and 6 at 3 bohr, 4 and
5 at 4, 3 and 3 at 6, 4 and 5 turned; HF with H2 5 and 7; two HF 7 and 9; water with H2 7 and 8; at 40 bohr 1 and 1.
The 65 pairs take 16 to 34 each.

**What is not claimed.** The energies are exact in the declared basis and nowhere else. The four steps are this
decomposition's; another draws the line between the contacts and the crossing elsewhere, and its basis moves it
(`heitler_london.rs`, "Prior art"). Two molecules are not a liquid.

## 7. Tasks

Built: the referee, its pins and P0; the kernel's text by hand, the module, `PINS4P_SHAPE.md`; `gate4p.mjs`,
`plants4p.mjs`, `exact4p.mjs`, `map4p.mjs`; the 65 pairs and the 48, `map4p.json`; `S4P_RESULTS.md` and
`pins4p.sha256`. `CROSSING.md` is the next brief: the seventh column in the law, and the law's numbers formed by the
kernel on this map.

1. The register's statement, the CI block, the Study statements.
