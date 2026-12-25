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

- **The demo.** `node exact4p.mjs`: two waters at one hydrogen bond, the five energies, the four steps in thousandths
  of a hartree, and the time each took. `node map4p.mjs`: all 65 pairs of the engine's record at depth 3, and
  the 48 geometries its walls were read at, at depth 1, solved by the kernel.
- **Exports.** `p_init`, `p_atom`, `p_solve`; the readings `p_atoms`, `p_electrons`, `p_strings`, `p_dets`,
  `p_energy`, `p_step`, `p_passes`, `p_resid`, `p_norm`, `p_refusals`, `p_why`, `p_stage`.
- **What it hands up.** To the law, for each pair: the four steps. The walls are fitted on the second, the contacts on
  what the first three leave, and the seventh column's table is the fourth.

Not in this capability: three molecules at once, a pair with an unpaired electron, and the fits themselves, which are
the next brief's.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| one molecule solved in the kernel: integrals, orbitals, state, density | tests X0 to X9 | `EXACT.md`; `S4E_RESULTS.md` |
| the engine's four states of 65 pairs of waters | each with its energies, 1,002,001 determinants, 194,481 with no crossing | `conformance/water_observatory/ct1/`, `ct2/`, `ct3/` |
| the four states are ordered | `E ≤ E_no ≤ E_HL` at every pair | `CT1_RESULTS.md`, T0 |
| the product and the state with no crossing do not depend on the orthonormal set they are written in | the span is the molecules' own determinants | `heitler_london.rs`, `fci_block_localised` |
| the engine's cost for one pair | 1,033 to 2,515 processor-seconds for the state with no crossing, 15 pairs, 24 threads | `ct1/` and `ct2/sector_*.json`, `cpu_seconds` |
| the shears, on trial | 70 of 220 strings each at 1,001 strings; against the minors within 3e-16, the transpose within 4e-15 | `s4p_runs/trial/shears.txt` |
| the pass in WebAssembly, on trial | 1,002,001 determinants in 0.36 to 0.38 s, one thread, 2.1 GHz Xeon; against a dense build at 5 orbitals within 1.4e-15 | `s4p_runs/trial/pass.txt` |
| the whole solve on trial, one hydrogen bond, `linear_R2.9` | `E_HL`, `E_no` and `E` are the engine's record within 1e-10 hartree in 22 passes, 1 and 9 and 12 | `s4p_runs/trial/solve.txt` |

**The arithmetic that sizes it.** Two waters have 14 orbitals and 10 electrons a spin: `14!/(10!·4!) = 1,001` strings.
A string has 40 one-electron moves and 311 entries in the one-spin matrix. The state is a symmetric table, so a pass
is `311·1,001²` multiply-adds for one spin and `½·1,001²·40·42` for the two against each other: 0.31 and 0.84
thousand million. At 22 passes a pair and 0.37 s a pass the energies of a pair cost 8 s in one thread; the shears and
the sums over the vectors add 1 to 2.

## 3. Choices made here

1. **The orbitals of the first molecule stand as they are, and the second's are made orthogonal to them.** Cholesky's
   factor does it, and no energy moves. The change back to the molecules' own orbitals is then one triangle.
2. **A change of orbitals acts on a state as shears.** Column by column, the triangle moves one electron at a time:
   70 shears of 220 strings each, and 14 scalings, where the minors of order 10 would be 441,441. The product, the
   space with no crossing and its metric all come from those shears.
3. **A state of two closed molecules is a symmetric table**, one spin along each side, and every table here is
   symmetric to the last bit: the half under the diagonal is formed and mirrored. The pass forms that half alone. On
   trial a difference of 6e-12 between the halves grew a thousandfold a pass and the solve left the state. A molecule
   whose own state is not symmetric within 1e-9 is refused.
4. **One reading of the state serves forty moves.** For each string on one side its 41 slots are gathered into one row
   of 336 bytes, and every move of the other spin takes that row against its pair's weights. The trial measured this
   against the order that reads 40 rows a string: 0.29 s against 0.35 for the two-spin part.
5. **Each solve begins at the state above it.** The product is the start with no crossing, and that state is the start
   of the lowest. All three are functions of the nuclei alone.
6. **`EXACT.md`'s text is not touched.** Its limits are globals, and this module's memory names larger ones.

## 4. Build, precisely

**B1. Module.** `kernel_s4p.wasm`, by `build_s4p.sh [out.wasm] [dir]`, is `src_s4p/00_memory.wat`; the fragments of
`kernel_s4e.wasm` after its memory, unchanged; and `src_s4p/97p_pair4.wat`. `src_s4p/00_memory.wat` defines every
global `src_s4e/00_memory.wat` does, at limits of 14 orbitals and 20 nuclei for the integrals, and this tier's own
after them. The build validates as S4e's does. The memory's minimum and maximum are equal.

**B2. Regions**, each 64-byte aligned, past S4e's, in this order: the header `$H4P`; the two molecules' nuclei; for
each molecule its orbitals, its state and its density; the pair's overlap over the orbitals, its triangle; the
integrals over the 14; the strings, their index, the 40 moves of each in rising order of the string reached; the
one-spin matrix by its entries, a multiple of four a row; the weights, the slots; the shears; nine tables of 1,002 ×
1,002 for the three vectors and their images, and one for the one-spin part.

**B3. The calls.** `p_init()` clears. `p_atom(side, z, a, x, y, z') → i32` adds a nucleus to molecule 0 or 1 under
`e_atom`'s rules, with code 3 at ten a side. `p_solve(depth) → i32`: depth 1 gives `E_A`, `E_B`, `E_es` and `E_HL`;
depth 2 adds `E_no`; depth 3 adds `E`. Refused with `e_solve`'s code when either molecule is, and with code 9 past
the limits, 10 when a molecule's state is not symmetric within 1e-9, 7 when the pair's overlap has a pivot under
1e-8, 8 when 100 passes do not bring a residual under the stop. A refused call counts 1, stores its code and leaves
the last readings that stood. `p_energy(k)` is `E_A`, `E_B`, `E_es`, `E_HL`, `E_no`, `E` for `k` = 0 to 5; `p_step(k)`
is part 1's four steps; `p_stage(k)` is the FNV-1a 64 of stage `k`'s bytes, the triangle, the integrals, the one-spin
matrix, the product, and the two states.

**B4. The two alone, and the clouds.** `e_solve` runs on each molecule. Its orbitals, state and density are copied
out. The pair's integrals over the 14 functions are formed once. `E_es` is `Σ D_A·V_B + Σ D_B·V_A + ΣΣ D_A D_B
(aa'|bb') + Σ Z_A Z_B/R`, from the two densities and those integrals.

**B5. The pass.** `σ = H1·C + (H1·C)ᵀ + Σ_pq Σ_rs (pq|rs)·E_pq·C·E_rsᵀ`, on a symmetric `C`. For string `k`: slot 0 is
`k` with weights `Σ_(r in k) (pq|rr)`; slot `m` is its `m`-th move with weights `±(pq|rs)`; the rows of `C` those
slots name are laid side by side. Then each string `j` takes its slot row against the weight row of each of its moves
that end at `i ≤ k`, and against the sum of the weights of the orbitals it holds where `j ≤ k`. The one-spin part
takes four entries at a time. The trial's text is the start of this fragment.

**B6. The product and the space with no crossing.** A member is a pair of strings of the first molecule and a pair of
the second. Laid into the pair's table, with the second's orbitals after the first's, it is the table's row and
column, mirrored. The shears on both sides turn it into the state over the orthonormal set: on the rows, a transpose,
on the rows again, the mirror. Their transposes, in reverse order, read a state back onto the members the same way.
The product's energy is `⟨v|H|v⟩/⟨v|v⟩` plus the nuclei, and `p_norm` is `⟨v|v⟩^(1/2)`.

**B7. The two lowest states.** Three vectors, as `EXACT.md`'s B7: the state, its residual over `diagonal − E`, no
closer to 0 than 0.01, and the last step; the lowest state of their 3 × 3. With no crossing the metric is the shears'
own, `Λᵀ·Λ`, and the diagonal is the pair's at the same strings; `Λ·w` is formed once a pass and serves both. The
diagonal is formed on one side and mirrored too. Each stops when its residual's length is under `2^-18`, which holds
the energy within `2^-36` over the gap, 4e-11 hartree.

**B8. The referee.** `holon-kernel-ref/src/pair4.rs`, the same operations in the same order, on `exact4.rs`;
`examples/pin4p.rs` writes `pins4p.json`; `tests/kernel4p_ref.rs` is P0.

**B9. The scripts**, a record after every call. `small`: H2 with H2 at three distances and turned, HF with H2, two HF,
and water with H2, each at depth 3. `waters`: one hydrogen bond, `linear_R2.9`, at depth 3. `far`: H2 with HF at 40
bohr. `swapped`: HF with H2 with its sides exchanged, moved and turned. `refuse`: each code.

## 5. Done when

| test | green iff |
|---|---|
| P0 the referee | against the engine's `fci_block_localised`, `heitler_london_undeformed` and its full solve on `small`, the five energies agree within 1e-9 hartree; `pins4p.json` is what the referee computes |
| P1 bits | the module equals the pins at every record of every script |
| P2 the gate's own table | for two H2 and for HF with H2 the gate forms the whole Hamiltonian by the rules for determinants, and the members' overlaps by minors, in its own arithmetic: the product's energy, the lowest state of the space with no crossing and the lowest of all are the module's within 1e-10 |
| P3 the order | `E ≤ E_no ≤ E_HL` at every record |
| P4 far apart | at 40 bohr the walls', the contacts' and the seventh step are under 1e-9, and `E_es` is the two dipoles' and quadrupoles' within 1% |
| P5 the frame | sides exchanged, moved and turned: every energy within 1e-10 |
| P6 the engine's record | at the 65 pairs of waters each of the five energies is the record's within 2e-9 hartree, and at the 48 geometries of the walls (`CROSSING.md`, B2) `E_HL` is, by `map4p.mjs`, which writes `map4p.json` |
| P7 the refusals | as B3 says, and no reading moves |
| P8 regime | no imports; the flags; memory; regions disjoint; S4e's own pins hold on this module |
| P9 cost | a pass and a pair of waters, each the median of five processes, under the bars of part 6 |

**Planted faults** (`plants4p.mjs`), one edit each: a shear's sign; a shear left out; the shears in the forward order
on the way back; a scaling left out; the triangle's transpose; the metric as the identity; the second molecule's
orbitals not made orthogonal; a slot's sign; slot 0 without its sum; the empty orbitals' weights not taken off; the
diagonal string left out; one move past `i = k` kept and one before it dropped; the half not mirrored; the product not
mirrored; the one-spin part on one side only; an exchange term's sign in the one-spin matrix; the nuclei of the two
against each other left out; `E_es` without one of its four terms; the wall's step without `E_es`; the exact solve
begun at the product; the stop at `2^-10`; the last step not kept; a lane's second half not taken; a state that is not
symmetric taken; a refusal not counted; a refused solve that writes; one page more.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FP1 one pass over 1,002,001 determinants | 0.35 to 0.45 s, one thread | 0.5 s | the part that costs most is written again |
| FP2 the five energies of one pair of waters | 9 to 11 s, 20 to 26 passes | 14 s | as above |
| FP3 the 65 pairs and the 48 of the walls, four processes | 3 to 4 minutes | 6 minutes | as above |
| FP4 the largest miss of the engine's record | under 1e-9 hartree | P6 | a finding, set side by side stage by stage |

**What is not claimed.** The energies are exact in the declared basis and nowhere else. The four steps are this
decomposition's; another draws the line between the contacts and the crossing elsewhere, and its basis moves it
(`heitler_london.rs`, "Prior art"). Two molecules are not a liquid.

## 7. Tasks

1. The referee, its pins and P0. 2. The kernel's text by hand from the trial's pass, the module, `PINS4P_SHAPE.md`.
3. `gate4p.mjs`, `plants4p.mjs`, `exact4p.mjs`, `map4p.mjs`. 4. The 65 pairs, `map4p.json`, `S4P_RESULTS.md`, the
register's statement, the CI block, the Study statements. 5. The next brief: the seventh column in the law, and the
law's walls, contacts and table fitted by the kernel on this map.
