# Brief 11: the molecule's electrons solved in the kernel

Build mode. The research lead's words of 2026-12-25 open it: "Hadron, we already derived everything below and at, now
we work upwards", and "Make sure the kernel does this rapidly and natively". It is the second step up from the hadron.
`NUCLEUS.md` is the first, and hands it each nucleus's charge and electrons. `LAW.md` is the third, and takes from it
water's shape and charge. This file is edited in place as the build learns.

## 1. What it does

The kernel takes nuclei built from closed sets of words, sets them at points in space, and solves for the lowest state
of all their electrons at once. No electron is averaged over another and no term of the repulsion is dropped: in the
basis it is given, the energy is exact. S4 serves one pair curve, hydrogen's, that the Rust engine solved offline.
Here the solve itself is the kernel's text. It holds any molecule of S3's ten nuclei with ten orbitals or fewer.

- **The demo.** `node exact4e.mjs`: water from its three nuclei. The electrons counted from the words, the shape found
  by Newton's steps on the kernel's own energy, the dipole and the charge a site, and the time each took.
- **Exports.** `e_init`, `e_atom`, `e_solve`, `e_bent`; the readings `e_atoms`, `e_electrons`, `e_orbitals`, `e_dets`,
  `e_steps`, `e_energy`, `e_repulsion`, `e_resid`, `e_dipole`, `e_trace`, `e_arm_x`, `e_arm_z`, `e_slope`,
  `e_charge`, `e_solves`, `e_refusals`, `e_why`, `e_stage`.
- **What it hands up.** To the molecule's law: the length of water's arm, the sine and the cosine of its half angle,
  and the charge of a hydrogen.

Not in this capability: two molecules at once. The pair of waters is 14 orbitals and 1,002,001 determinants, and is
this text on a larger page map; the next brief lays it out. Also not here: a basis larger than the declared one,
electrons that move with their nuclei, and an element past neon.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| a nucleus's charge and its electrons are the count's | `Z` and `Z`, whole, from the words | `NUCLEUS.md`; `S3C_RESULTS.md` |
| the basis is STO-3G, declared: three Gaussians a shell | nine contraction numbers for all ten elements, three exponents a shell | `holon-chem/src/elements.rs`, `by_z` |
| the engine's shape of one water in that basis | arm 1.9435738400 bohr, angle 1.6887434037 rad, each slope under 1e-6 hartree a bohr or a radian | `holon-render/src/field.rs`, `WATER_PIN_R_BOHR`; `embed.rs`, `pin_water` |
| the engine's charge of a hydrogen there | 0.2314 e, bits `0x3fcd9ddf3d95dae0` | `field.rs`, `water_charge_at_pin` |
| the engine's H2 curve in that basis | 192 knots, 0.6 to 12 bohr, in hartree over two hydrogen atoms in the same basis | S4's slot 1, `src/98_table4.wat`: the lengths from 0x1E32080, the energies from 0x1E32880 |
| the size of water's problem | 7 orbitals, 5 electrons a spin, 21 strings a spin, 441 determinants | `7!/(5!·2!) = 21`, squared |

**The arithmetic that sizes it.** Water has four shells: oxygen's 1s, its 2s and 2p on one set of exponents, and a 1s
a hydrogen. Ten pairs of shells hold 78 pairs of Gaussians, where a pair on one shell and its exchange are one; their
pairs are 3,357, in 1,806 reads of two. A pass of the Hamiltonian over a vector costs `2·21^3 = 18,522` multiply-adds
for the two spins, each alone, 441 on the diagonal, `21·10·21 = 4,410` for the first spin's moves past the second
spin's electrons where they stand, and `21·21·10·11 = 48,510` for the second spin's moves against the first spin:
71,883 in all. Eighteen passes are 1.3 million, a third of a thousandth of a second at two lanes.

**What it leaves.** The basis is the regime. Its arm is 7.45% over the measured 1.8088 bohr, its angle 96.76° against
104.52°, and its dipole 1.518 D against 1.855. That is what this tier owes upward, and a larger basis pays it.

## 3. Choices made here

1. **The energy does not depend on the orbitals chosen, so they are chosen for speed.** The full space of determinants
   is the same for every orthonormal set. Three sweeps of the mean field give a set in which the answer is nearly one
   determinant. Nothing waits for those sweeps to converge. Three is the cheapest count of one to eight: water takes
   18 passes there and 19 at every other.
2. **Three vectors and no subspace.** The state, its residual made small by the diagonal, and the last step: the
   lowest state of a 3 × 3 matrix is the next state. It holds six vectors at any size, which the pair of waters needs.
3. **The start breaks every symmetry.** One determinant of lowest diagonal, and a small part of every other in a fixed
   pattern, the engine's own. A start inside one symmetry converges cleanly to the lowest state of that symmetry, and
   that state is not always the ground state (`fci.rs`, on carbon).
4. **A solve is a function of the nuclei alone.** Each solve starts cold. No solve reads the one before it. The
   strings, a function of three counts, are kept while the counts stand.
5. **The shape is found on (x, z), not on a length and an angle.** The two arms end at (±x, 0, z) from the centre.
   The arm is `sqrt(x·x + z·z)` and the half angle's sine and cosine are `x` and `z` over it, so the kernel needs no
   sine and no cosine of its own.
6. **Two lanes.** Fixed-width v128 as S5's modules use it, never relaxed. The lanes run along the vectors. In the
   pass's last part they are the two strings a pair of orbitals joins. Each sum's order is the referee's.
7. **Pages of its own.** The regions start at page 1,792, past the joined kernel's 1,786, so the tier joins later
   without a change of its text.

## 4. Build, precisely

**B1. Module.** `kernel_s4e.wasm`, by `build_s4e.sh [out.wasm] [dir]`, is `src_s4e/00_memory.wat`; S3's
`src/95_nucleus3.wat` and `src/96_table3n.wat`, S3c's `src_s3c/95c_closed3.wat` and S4's `src/98_table4.wat`, all
unchanged; and `src_s4e/97e_exact4.wat` with `src_s4e/98e_table4e.wat`, the second written by `pin4e.rs` from the
engine's `by_z`. `dir` is a planted copy of `src_s4e/`. `build_s4e.sh` calls `build.sh` with its check off and then
validates with fixed-width v128 on and relaxed SIMD, bulk memory, threads and reference types off. The memory's
minimum and maximum are equal. The limits are globals of `00_memory.wat`: 10 orbitals, 10 nuclei, 252 strings a spin
and 63,504 determinants.

**B2. Regions**, each 64-byte aligned, from 0x7000000 on, 91 pages in all with the scratch. `00_memory.wat` names each
with its size and its layout; the head of `exact4.rs` gives every stage's bytes in their order. `e_stage(k)` digests
the region marked stage `k`, from its first byte.

| address | bytes at the limits | name | what stands there |
|---|---|---|---|
| 0x7000000 | 4,096 | `$H4E` | the header: the readings, the sizes of the solve in hand |
| 0x7001000 | 512 | `$NUC4E` | the nuclei: place and charge |
| 0x7001200 | 1,088 | `$TAB4E` | the declared basis and the index tables, `98e_table4e.wat` |
| 0x7001640 | 56,592 | `$BOYS4E` | stage 0: the Boys table, then the shells of the ten elements |
| 0x700F380 | 5,472 | `$SHL4E`, `$PAIR4E` | the shells; the pairs of shells |
| 0x7010900 | 20,400 | `$ROWS4E` | stage 1: the pairs of Gaussians |
| 0x70158C0 | 2,688 | `$ONE4E` | stage 2: the one-electron integrals over the basis |
| 0x7016340 | 24,640 | `$TWO4E` | stage 3: the repulsion over the basis |
| 0x701C380 | 24,640 | `$MEAN4E` | the mean field's matrix |
| 0x70223C0 | 800 | `$ORB4E` | stage 4: the orbitals |
| 0x7022700 | 24,640 | `$HALF4E` | the repulsion, its first pair turned to the orbitals |
| 0x7028740 | 25,088 | `$OVER4E` | stage 5: the integrals over the orbitals |
| 0x702E940 | 1,008 twice | `$MASKA4E`, `$MASKB4E` | the strings of the two spins, their masks |
| 0x702F140 | 50,400 twice | `$MOVEA4E`, `$MOVEB4E` | their moves |
| 0x7047B40 | 50,592 | `$PQ4E`, `$SIDE4E` | the pairs of two orbitals, and the strings each joins |
| 0x7054540 | 112,896 twice | `$FA4E`, `$FB4E` | the field of a string's own electrons, by string |
| 0x708B740 | 221,760 | `$FT4E` | the second spin's field by pair, and with its sign turned |
| 0x70C1980 | 1,524,096 | `$OWN4E` | stage 6: the two same-spin matrices and the diagonal |
| 0x7235B00 | 508,032 | `$X4E` | stage 7: the state |
| 0x72B1D80 | 508,032 each | `$HX4E`, `$W4E`, `$HW4E`, `$P4E`, `$HP4E` | the other five vectors, 508,544 bytes from one to the next |
| 0x751EA00 | 282,240 | `$Z4E` | the columns a pair of orbitals gathers from a vector |
| 0x7563880 | 39,608 | `$SG4E` | a row a pair of orbitals: its repulsion integrals, then the same with their signs turned |
| 0x75A8700 | 448 | `$DENS4E` | stage 8: the density over the basis |
| 0x75A88C0 | 21,968 | `$R4E` and on | scratch, which no call hands to the next |

**B3. The calls.** Lengths are in bohr and energies in hartree.

- `e_init()`: the header and the nuclei ← 0; the Boys table and the shells built.
- `e_atom(z, a, x, y, z') → i32`: `$c_sum(z, a)` gives the charge and the electrons. Refused with code 1 when it is
  −1; 2 when the nucleus has no row in the basis table; 3 when ten stand already; 4 when a coordinate is not finite
  or a nucleus stands within 0.01 bohr of another. The result is the nucleus's index, or −1.
- `e_solve() → i32`: refused with code 5 with no electron; 6 past the limits; 7 when the overlap has a pivot under
  1e-8; 8 when 200 passes do not bring the residual under the stop. Else 1, and every reading stands.
- `e_bent(za, aa, zb, ab, x0, z0) → i32`: B8. Refused with `e_atom`'s codes 1, 2 and 4 before anything is set, 4 also
  where the two arms' ends stand within 0.01 bohr of each other. From there on its three nuclei stand in place of
  those before. Refused with code 9 when a step finds no minimum or 12 steps do not settle; with a solve's own code,
  counted once, when a solve is refused.
- A refused call adds 1 to `e_refusals`, stores its code in `e_why`, and leaves the readings of the last solve that
  stood; past its first solve, `e_bent` leaves those of its own last one. `e_stage(k)` is the FNV-1a 64 of stage `k`'s
  bytes: 0 the Boys table and the shells, 1 the pairs of Gaussians, 2 the one-electron integrals, 3 the two-electron
  integrals, 4 the orbitals, 5 the integrals over the orbitals, 6 the two same-spin matrices and the diagonal, 7 the
  state, 8 the density over the basis. A stage that the last solve did not reach has no bytes, and its digest is the
  FNV's start.

**B4. The Boys function.** `F_m(T)` for `m` = 0 to 11 at `T = k/16`, `k` = 0 to 576: at `m = 11` by the series `e^-T Σ
(2T)^i / ((2m + 1)(2m + 3)...(2m + 2i + 1))`, then down by `F_(m-1) = (2T·F_m + e^-T)/(2m − 1)`. A read at `T < 36`
takes the nearest knot and, for each order it needs, seven terms of Taylor's series, `Σ F_(m+k)(T_k)·(T_k − T)^k/k!`,
so it takes no exponential. From 36 on, `F_0 = sqrt(π/T)/2` and up by `F_(m+1) = (2m + 1)·F_m/(2T)`. The exponential
is S4's `$a_exp` line for line on `$EXP4`, under this tier's name.

**B5. The integrals.** A shell is s, or s and p on one set of exponents. Coefficients are the table's times the
Gaussian's norm, and a shell is scaled to unit overlap with itself. A pair of Gaussians is one row: `p = a + b`, its
centre, and the Hermite coefficients of every pair of functions it serves, in a fixed sparse pattern (1 number for s
with s, 7 for sp with s, 13 for one sp shell, 46 for two), the factors `e^(−ab|AB|²/p)` and `sqrt(2π^(5/2))/p` in
them. Two rows stand side by side, one a lane. A pair on one shell sums `(a, b)` and `(b, a)` into the row. The
overlap, the kinetic energy and the three moments come from a row's coefficients of order 0, 1 and 2; the attraction
to each nucleus and the repulsion from the Hermite integrals `R` to order 4, their 35 members written out in closed
form from `(−2α)^m F_m` and the powers of the distance. The repulsion runs over the pairs of shell pairs, 55 in water,
first contracted over the second pair, then over the first.

**B6. The orbitals.** Cholesky's factor of the overlap gives an orthonormal set. Then three sweeps. The first takes
the density of every atom's own electrons on its own functions; each other takes that of the lowest orbitals, two
electrons in each to the smaller spin's count and one in each to the larger's. The mean field over the orbitals;
Jacobi's rotations bring it to its diagonal, until the squares off it sum to `2^-44`; the orbitals sorted by it,
lowest first, the lower index first where two are equal. Each orbital's sign makes its largest member positive.

**B7. The lowest state.** A string is a mask of occupied orbitals, and strings stand in rising order. For each string
the entries `(pair, string, sign)` of every move of one electron to an empty orbital, `occupied·empty` of them, and
for each pair of orbitals the strings it joins, two by two. The one-spin matrix `H1 = Σ h' + ½ΣΣ (pq|rs)` over two
moves, with `h'_pq = h_pq − ½Σ_r (pr|rq)`. The diagonal is `H1a + H1b + Σ (pp|rr)`. A pass is `H1a·C + C·H1b + Σ_pq
A_pq·C·(Σ_rs (pq|rs) B_rs)`: the diagonal, `C·H1b`, `H1a·C`, then the first spin's moves in the field of the second
spin's electrons where they stand, then the second spin's moves by lists, a pair of orbitals at a time: gather the
columns the pair joins, take the first spin's field and its moves along them, scatter back. The kernel's two lanes
there are the two strings the pair joins. The referee takes two pairs at once, one a lane. The iteration is choice
2's: the residual over `diagonal − E`, no closer to 0 than 0.01, less the part this brings in along the state (Olsen's
correction) and along the last step, is the new direction. What couples the state to it is read from the residual, and
`E` is `x·Hx` over `x·x`. It stops when the residual's length is under `2^-36`. Then one fresh pass gives the energy
and the residual that are read; where that residual is over the stop, the iteration goes on from there. The start is
choice 3's: 1 at the lowest diagonal, and `1e-3` times the engine's fixed pattern at every determinant.

**B8. The density, the charge and the shape.** The one-electron density comes from the entries; `e_dipole(k)` is
`Σ Z·R − Σ density·moment`. `e_bent` sets one centre at the origin and two equal arms at (±x, 0, z). At `h = 2^-8` it
solves at x ± h, x ± 2h, z ± h, z ± 2h, at the point, and at (x + h, z + h) and (x − h, z − h): the slopes to fourth
order, the curvatures, and the cross term. It steps by Newton until a step is under `2^-28`, then solves once at the
end. `e_slope(k)` is the last slope. `e_charge` is `μ_z/(2z)`: the charge a site, `q` on each arm and `−2q` on the
centre, whose dipole is the solve's.

**B9. The referee.** `holon-kernel-ref/src/exact4.rs`, the same operations in the same order;
`examples/pin4e.rs` writes `pins4e.json` and `98e_table4e.wat`; `tests/kernel4e_ref.rs` is X0.

**B10. The scripts**, each on a fresh module, each molecule from `e_init`, a record after every call: the return, the
readings by bits, the nine stages. `pins4e.json` holds the calls too, under `calls`: the export, then its arguments,
an f64 by its bits. `atoms`: the ten elements alone. `pairs`: hydrogen at S4's 192 knots, then LiH at 3 bohr, HF at
1.75, N2 at 2.0625 and C2 at 2.375. `many`: BeH2, straight, its arms 2.5; CH2 and NH2, their hydrogens at (±1.5, 0,
1.25); NH3, at (1.75, 0, 0.75) and (−0.875, ±1.5, 0.75); CH4, at four corners of the cube of half edge 1.1875; and
water at the engine's pin. `turned`: that water four times: as it is; moved by (1.25, −0.5, 3.0); turned about z by
the angle of cosine 3/5, then about x by the angle of cosine 4/5; and with its hydrogens exchanged. `bent`: water from
(1.5, 1.0) and from (1.4, 1.3), and NH2 from (1.5, 1.0). `refuse`: each code of B3, by `e_bent` too, and ten hydrogens
1.5 bohr apart, which fill every limit.

## 5. Done when

| test | green iff |
|---|---|
| X0 the referee | against the engine's own solve the energies of `atoms`, LiH, HF, N2 and `many` agree within 1e-9 hartree and water's charge at the pin within 1e-9 e; `pins4e.json` and `98e_table4e.wat` are what the referee computes |
| X1 bits | the module equals the pins at every record of every script |
| X2 whole numbers | the electrons are the words'; the strings and determinants are the binomials; the density's trace is the electrons within 1e-12 |
| X3 the gate's own matrix | for water, LiH, HF, NH2 and CH2 the gate forms every element of the Hamiltonian by the rules for determinants that differ in 0, 1 or 2 places, from the module's integrals over its orbitals; the module's state gives the module's energy and a residual under the stop, each within the rounding; and no state lies lower by 1e-9: the matrix less that energy has no negative pivot |
| X4 the served curve | at S4's 192 knots the kernel's energy of H2, less twice its energy of one hydrogen atom, is the curve's within 1e-11 hartree |
| X5 the frame | under `turned` the energy moves by less than 1e-11 hartree and the dipole turns with the molecule within 1e-10 |
| X6 the shape | both starts give the same arm and half angle within `2^-26`; the gate's own slopes at that point, at a step of `2^-7`, are under 1e-8; the arm and the angle stand within the engine's stop, 1e-6 over the curvature, of its pin; the charge at the engine's own pin is the engine's within 1e-9 e |
| X7 the refusals | every refused call returns what B3 says, counts 1, stores its code and moves no reading but those B3 names |
| X8 regime | no imports; the validator's flags pass; the memory's minimum is its maximum; the regions are disjoint; the exports are S3's, S3c's and B3's; S3's, S3c's and S4's fragments are the committed bytes |
| X9 cost | one solve of water and the whole shape, each the median of five processes, under the bars of part 6 |

**Planted faults** (`plants4e.mjs`; a plant that nothing catches is a missing test), 39 of one edit each: a Boys knot
one off; a Taylor term left out; the step at 36 at 20; the pair's factor `e^(−ab|AB|²/p)` dropped; `1/2p` as `1/p`;
the sign of the first pair's odd orders dropped; one of the 35 members with a wrong power; `1/sqrt(p + q)` dropped;
`(a, b)` and `(b, a)` counted once; the kinetic energy's sign; a moment about the centre in place of the origin; the
attraction by `A` in place of `Z`; the electrons from `A`; the repulsion of the nuclei left out; the overlap's factor
not used; two sweeps; an orbital's sign left; a move's sign by one place; the first spin's moves without the second
spin's field; `h'` without its half; the two moves without their half; the pass without the second spin; the pass
without the two spins against each other; `(pq|rs)` read as `(pr|qs)`; the start without its pattern; the part along
the state left in; the stop at `2^-20`; the last step not kept; the density of one spin; the dipole without the
nuclei; the charge without its 2; the cross term left out; the fourth order as the second; a lane's second half not
taken; a refusal not counted; a code not stored; a refused solve that writes; one bit of the basis turned; one page
more.

## 6. First measurements

| number | before any run | its bar | if it is missed | read |
|---|---|---|---|---|
| FM1 one solve of water from its nuclei | 1 to 2 ms | 3 ms | the stage that costs most is written again | 0.35 ms |
| FM2 the shape of water from (1.5, 1.0) | 60 to 120 ms, 5 steps of 11 solves and one more | 200 ms | as above | 22.5 ms, 56 solves |
| FM3 the kernel's time over the referee's native time, one solve | 1.0 to 1.6 | none | reported as read | 0.70 |
| FM4 water's shape and charge | the engine's: 1.94357 bohr, 96.758°, 0.2314 e | X6 | a finding, and the two solves are set side by side stage by stage | 1.943574 bohr, 96.758°, 0.231380 e |

`S4E_RESULTS.md` holds the readings, and both bars hold. The kernel's least time for one solve is 0.31 ms: the state's
18 passes 0.24, the repulsion 0.04, the rest 0.03. The referee's, native, is 0.43. The passes of a solve: the ten
elements 1 to 20; hydrogen's knots 3 to 6; LiH 17, HF 14, N2 26, C2 69; BeH2 18, CH2 31, NH2 18, NH3 18, CH4 19, water
18; ten hydrogens 28. Where the lowest states nearly coincide the count grows: oxygen with two hydrogens 4 bohr off
takes more than 200 and is refused.

**What is not claimed.** The energy is exact in the declared basis and nowhere else. The basis's numbers are declared.
The shape and the charge are that basis's and stand off the measured molecule's by what part 2 says. Nothing here is a
property of liquid water.

## 7. Tasks

Built: the referee, its pins and X0; the kernel's text by hand, the module, `PINS4E_SHAPE.md`; `gate4e.mjs`,
`plants4e.mjs`, `exact4e.mjs`; `S4E_RESULTS.md` and `pins4e.sha256`.

1. The register's statement, the CI block, the Study statements. 2. `LAW.md`'s record 1 on this shape and this
charge. 3. The pair of waters: this text at 14 orbitals.
