# Brief 16: what a third water adds

Build mode. It pays the debt that `S5Y_RESULTS.md` names "Three bodies": law 3 adds pairs, and a slab under it thins
at 300 K. The kernel solves three waters at once, and the law of the step carries what the third adds. A number "on
trial" was computed outside the tree, with a published program as a calculator, and the build reads none. This file is
edited in place as the build learns.

## 1. What it does

- **It solves three.** The energy of three waters at rest, from their nuclei, less its pairs', plus its ones': what is
  left is the third's, and no sum of pairs holds it.
- **It forms the term.** `z_fit` forms 57 numbers from some hundreds of solved triples. Three more, how far one water
  bends along its axes, come from one water solved in a field. No number is typed.
- **The step carries it.** A molecule gathers 18 numbers from its neighbours. The term is a quadratic form of their
  sums less each neighbour's own part: the sum over all triples, at the cost of pairs. Nothing is iterated.
- **What it hands up.** Law 4, law 3 and the third water. The units of `ROW.md` read the constants again under it.
- **The demo.** `node grow5z.mjs --slab`: two slabs at 300 K side by side, one under law 3 and one under law 4.
- **Not in it.** A fourth body by itself, a larger basis, a flexible molecule, and the bench's own runs.

## 2. Basis and justification

| what the build stands on | number | where |
|---|---|---|
| law 3 on pairs of its own walk; its step at 1,200 molecules | 0.267 kJ/mol rms; 10.1 ms | `S5Y_RESULTS.md` |
| three waters solved exactly | 2,944,581,696 determinants, 2,281.6 GiB: refused | `ct1/sizing/SIZING.md` |
| the exact third of HF in a row at 2.6, 2.8, 3.0, 3.5 Å | −7.220, −2.730, −1.073, −0.163 kJ/mol | `SEAM_RESULTS.md` |
| coupled cluster, singles and doubles, on those four | 0.078, 0.037, 0.018, 0.004 kJ/mol off | `S4T_RESULTS.md` |
| the third in 20 triples of near waters | 5.01 kJ/mol rms, −8.9 to +7.5; a ring's −7.89 | trial |
| one water bent by its neighbours' clouds, solved exactly | −0.51 of that ring's −7.89 | trial |
| the term on a triple left out of its fit | 0.26 kJ/mol rms of 3.53; in aug-cc-pVDZ 0.39 of 3.35 | trial |
| the term on 60 triples of its own walk, solved after | 0.48 of 8.23, −0.04 in the mean | trial |
| the middle of a slab of 600, 10 ps at 300 K after 4 at 500 K | 0.26 g/cm³ under law 3, 0.81 with the term | trial |
| past the third, in fives and in ice's ring of six | 0.02 to 0.13, and 0.38 kJ/mol a molecule | trial |

**The basis does not come first.** One water bends by 0.42 Å³ in STO-3G, 0.85 in 6-31G* and 1.50 in aug-cc-pVDZ, on
trial at the kernel's shape, and by 1.45 as measured. A far third is that bending, and STO-3G has 0.29 of it. A near
third is not: on the same 100 triples STO-3G and aug-cc-pVDZ stand 0.80 kJ/mol rms apart, and the term forms in both.
With the larger basis's third on law 3's pairs the trial's slab reads 0.97 g/cm³. So the build takes the basis of law
3's pairs, and the same calls make its numbers again when the pair's solve has a larger one.

**The arithmetic that sizes it.** Three waters have 15 filled orbitals and 6 empty. A turn of the amplitudes is 6.4
million multiply-adds, and 30 turns are 0.03 s at the rate of the pair's pass, 1.28 thousand million in 0.20 s. The
term in plain C, its distances its own, takes 2.7 to 3.1 ms at the trial's 600 molecules: 5.3 to 6.1 at 1,200, beside
10.1. From 120, 240 and 360 triples the 57 numbers miss 60 others by 0.39, 0.30 and 0.26 kJ/mol. The trial's fits
stand on the mean field's thirds, 0.38 kJ/mol rms from coupled cluster's over the 20. On the first map's 360 triples
solved by coupled cluster, 3.51 kJ/mol rms, the fit misses one left out by 0.25.

## 3. Choices made here

1. **Coupled cluster with singles and doubles, all seven energies by it.** What it misses in a pair leaves with the
   difference. Triple excitations move a third by 0.07 kJ/mol rms on trial, and double a larger basis's work. One
   water solved in its neighbours' clouds gives a tenth of a near third, and states kept from each need operators on
   three.
2. **A sum a molecule, not dipoles solved each step.** On trial in aug-cc-pVDZ dipoles that bend each other leave 1.98
   kJ/mol of 3.35, dipoles in one field 2.27, and the term 0.39.
3. **The bending is handed up, not fitted.** The field meets the field with `−α`, and the fit has the near part.
4. **Law 3 stands by bits.** Its pairs hold each pair's own bending, so the term takes each neighbour's own part off.

## 4. Build, precisely

- **B1, the modules.** `kernel_s4t.wasm`: `src_s4t/00_memory.wat`, S4e's fragments after its memory unchanged, and
  `97t_triple4.wat`. Its limits: three sides, 21 orbitals, 9 nuclei, 12 shells. `kernel_s5z.wasm`: S5y's fragments
  with `src_s5z/00_memory.wat`, 1,587 pages, the fork `99_water5.wat`, the term `9s_sum5.wat`, the fit `9t_fit5z.wat`
  and 1,024 triples, `9u_map5z.wat`. Its regions stand past 0x56B0000, and the heads of `sum5.rs` and `fit5z.rs` lay
  out their bytes. The lists hold 57,600 pairs, 112 bytes each, and 23,040 with a contact, 192 more. Past either the
  pass stops at `unreachable`. The map is a head of 64 bytes, with the count, the source, the charge and the three
  bendings, then rows of 256: 27 coordinates in bohr, the third in hartree, the kind. `map5z.json` holds the same.
  `kernel_s4t.wasm` has 2,048 pages, its minimum and its maximum. S4e's regions stand before these, from 0x7000000
  on; `src_s4t/00_memory.wat` has every layout. The regions of `kernel_s4t.wasm`:

| base | bytes | global | what it holds |
|---|---|---|---|
| 0x7021300 | 428,736 | `$TWO4E`, S4e's | stage 1: the repulsion over the functions of all sides |
| 0x761C000 | 512 | `$H4T` | the header: the readings, the sizes of the part in hand, the bytes of the stages |
| 0x761C200 | 960 | `$SIDE4T` | each molecule's counts and its nuclei |
| 0x761D180 | 14,848 | `$ONE4T` | stage 0: overlap, kinetic energy, the attraction a side, the moments |
| 0x7622580 | 3,872 | `$ORB4T` | stage 2: the part's orbitals, then their levels |
| 0x762B000 | 857,536 | `$TWO4T`, `$MEAN4T` | the part's repulsion over its functions, the mean field's matrix |
| 0x7765100 | 428,736 | `$OVER4T` | stage 3: the repulsion over the orbitals, a row a pair `rs` |
| 0x795D700 | 2,765,584 | `$K4T` to `$DEN4T` | the integrals in the orders a turn reads, the levels' differences |
| 0x7C00CC0 | 97,680 | `$T4T` | stages 4 and 5: the singles, a row, then the doubles |
| 0x7C18AC0 | 97,680 | `$R4T` | stage 6: the residuals, the same way |
| 0x7C30C40 | 484,800 | `$Q4T` to `$TAU4T` | the amplitudes in the orders a turn reads |
| 0x7CA7300 | 387,200 | `$Y4T`, `$X4T`, `$Z4T`, `$S4T` | stages 7 to 10 |
| 0x7D05C80 | 2,068,672 | `$AD4T` to `$NC4T` | what a turn forms before the ladders |
| 0x7EFEE00 | 672,000 | `$W4T` | stage 11 |
| 0x7FEDFC0 | 53,680 | `$LA4T` | stage 12: the two ladders |

- **B2, the triple's calls.** `t_init()`. `t_atom(side, z, a, x, y, z')`, `p_atom`'s rules on sides 0 to 2, code 3 at
  a tenth nucleus of the three together. `t_solve() → i32`, the seven parts; a part with an empty side is the part
  without it, and nothing is 0. `t_energy(k)` is A, B, C, AB, AC, BC, ABC, `t_mean(k)` the mean field's of the same,
  and `t_third` is `ABC − AB − AC − BC + A + B + C`, left to right. `t_bend() → i32` solves side 0 in fields of 0 and
  ±2^-7 atomic units along each axis, and `t_alpha(k)` is `−(E₊ + E₋ − 2E₀)·2^14`. Refused: 5 with no nucleus, 6 past
  21 orbitals, 7 as `p_solve`, 8 at 100 sweeps or 100 turns of a part, 10 where a side has an electron without its
  pair. The readings: atoms, electrons, orbitals, sweeps, turns, refusals, why, resid, `t_stage(0..12)`.
- **B3, one solve.** The integrals over all functions stand once, the attraction a side at a time, and a part reads
  its own. The mean field sweeps as `EXACT.md`'s B6 until the squares between filled and empty sum under 2^-60; an
  orbital keeps the sign it gets. The repulsion turns to its orbitals a quarter at a time. The amplitudes start at
  `(ia|jb)` over the four levels' difference and turn by the closed-shell equations of Scuseria, Janssen and Schaefer
  (1988), all electrons in them, to a residual under 2^-30. The head of `triple4.rs` writes them out. Four products
  over a filled and an empty orbital and two ladders are four fifths of a turn's work.
- **B4, what molecule `i` gathers from `j`**, `φ_ij`, in `i`'s frame: x across its arms, y out of its plane, z along
  its bisector. A contact has `s = sw(r)·e^(−a·r)`, switched off from 6 to 8 bohr, `GROWN.md`'s `c` and `p`, and its
  unit line `n` away from `i`. The field is that of `j`'s three charges at `i`'s oxygen, off from 12 to 14. A charge
  is law 3's own, 0.231380 e. A pair without a contact has numbers 6, 7, 12 and 15 alone.

| kind | the numbers | count |
|---|---|---|
| even | sums of `s`, `s·c`, `s·p`, given and taken; `e^(−1.4(R − 5))` of the oxygens, off from 8 to 10; field z | 8 |
| odd across the arms | the first arm's `s`, `s·c`, `s·p` less the second's; the sum of `s·n_x` taken; field x | 5 |
| odd out of the plane | the sums of `s·n_y`, taken and given; field y | 3 |
| odd in both | the sum of `s·n_x·n_y` taken; the first arm's `s·n_y` less the second's | 2 |

- **B5, the term.** `E = Σ_i ½(Φ_iᵀ C Φ_i − Σ_j φ_ijᵀ C φ_ij)`, `Φ_i = Σ_j φ_ij`. Water's two mirrors forbid a number
  that joins two kinds, so `C` has 36, 15, 6 and 3: three of them are `−α`, and 57 are formed.
- **B6, `z_fit(n, fnv)`** is `y_fit` on triples: the remainder is the third less the bending, each triple weighs 1,
  the ridge adds `λ·n`, the rates are 0.7 to 1.5 by 0.2 a bohr and `λ` 1e-6 to 1e-2 by tens. It takes 58 to 1,024
  rows, stands after `x_fit` and `y_fit`, and writes a table, record 4 and eight digests. The readings: `z_triple(i)`
  the term on row `i`, `z_left(i)` the error on the triple left out, `z_doubt(i)`, `z_number(j)` word `j` of the 102
  that hold `C` in full blocks, `z_const(k)`, `z_energy()`, `z_kept(k)`, `z_hash()`, `z_refusals()`, `z_why()`. The
  codes: 1 a live scene, 2 the hash, 3 the count, 4 no pivot, 5 no record 3, 6 a reading out of its range or without a
  fit, 7 the mask, 8 a row `z_lay` finds bad.
- **B7, the pass.** Law 3's pass keeps each pair under 14 bohr. The term runs after the pass's pairs and walls: the
  pairs' `φ` go to the sums, `C·Φ` is formed once a molecule, and one more run over the pairs sets `C(Φ_i − φ_ij)`
  against the slopes of `φ_ij`, on the sites and on `i`'s frame. An Out pair gathers nothing. What the In and the Out
  pairs change of the term joins the pass's own on the ledger's row of kind 3. `z_law(4, off, fnv)` lays record 4 at
  law 3's step in time, and the term's row, kind 8, in `$ZROW5`, since TERM5's eight are taken. Bit 256 of `off`
  leaves the term out and bit 128 the contact's function. Under laws 0 to 3 no bit moves. `z_lay(i)` lays the map's
  row `i` as a scene of three.
- **B8, the referee** is `triple4.rs`, `water5/sum5.rs` and `water5/fit5z.rs`. The triple's
  scripts: three H2; two HF and H2, as laid and turned; the four rows of HF; waters in a ring, a row, of ice, 16 bohr
  apart; one bent; each code. The term's, in `pins5z.json`: `fit`, the fits and every reading; `lay`, every fourth
  triple with the term and without; `box`, S5x's 120 waters, 2 ps; `back`, laws 4 to 0; `refuse`, each code. A record
  is S5y's 29 fields, eight of this tier, and the eight of a frame.
- **B9, the loop, `grow5z.mjs`.** The first map is 300 triples of law 3's liquid at 280 K and 60 of its ice at 200 K.
  A round: the fit; 600 molecules under law 4, 10 ps at 500 K and 10 at 300 K; 60 triples of ten frames, 30 with the
  longer arm under 3.0 Å, 15 to 3.4, 15 to 4.6; `t_solve` on each; the term's miss on them; the rows added. A walk
  whose energy falls to −65 kJ/mol a molecule, or that brings two oxygens under 2.2 Å, ends there. Its triples are the
  last frame's before the fall, the one of most `z_doubt` in each twenty drawn, and FZ3 is not read on it.
- **The map that stands** has 540 rows: the first map, one walk's 60 before its fall, and two rounds' 60 each. The
  first map alone makes a law that falls at 500 K, so no pins stand on it. The third round's 60 stand in
  `walk5z.json`, outside every fit.

## 5. Done when

| test | green iff |
|---|---|
| T0, Z0 the referees | the spin-orbital equations give the energies, and a QR the fit, within 1e-9 hartree |
| T1, Z1 bits | each module equals its pins at every record; S5y's gate is green on the second but for its regime |
| T2 the exact third | three H2, two HF and H2: `kernel_s4p`'s within 0.02 kJ/mol; HF's rows: the record's, 0.1 |
| T3 far, and turned | at 16 bohr the bending gives the third in a fifth; turned or moved, the same in 1e-9 hartree |
| Z2 the walk's triples | the module's numbers read `walk5z.json`'s 60 within 0.61 kJ/mol, a quarter of `kT` |
| Z3 the sum | over 120 waters the term is the gate's own sum over every triple, moved pairs too; the force its slope |
| Z4 no hole | 12 seeded descents of three waters and 4 of eight end with no two oxygens under 2.4 Å |
| T4, Z5 the rest | refusals as B2 and B6 say; no imports; memory's minimum its maximum; part 6's bars of time |

**Planted faults**, one edit each: an exchange left out of a ring; a ladder twice; the stop at 2^-10; AB read for AC;
a one's sign; `α` left in the remainder; the second arm's sign; the ridge left out; a neighbour's own part left on;
the frame's turning left out; a switch's slope; an Out pair that gathers; the term left under law 3; one page more.

`plants4t.mjs` has the six of these that are the triple's, and nine more: the pull of one side's nuclei, the repulsion
between two sides' nuclei, the product of two singles and the doubles' mirror, each left out; a step's sign; one field
twice; the energy at rest once; an electron without its pair taken; a refusal not counted. `plants5z.mjs` has 36.

## 6. First measurements

| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FT1 the seven energies of three waters | 0.05 to 0.15 s, one thread | 0.5 s | the costliest part is written again |
| FT2 one water's bending, x, y, z | 0.81, 0.007, 0.44 Å³ | x and z within 3% | a finding, stage by stage |
| FZ1 the step over law 3's, 1,200 molecules | 1.3 to 1.6 | 1.6 | the field's reach is cut to 11 bohr |
| FZ2 the drift at 2.5 fs | inside its error | law 0's, as FY3 | the switches' bands are widened |
| FZ3 the miss on 60 triples of law 4's walk | 0.4 to 0.5 kJ/mol | 0.61 | they join the map and a round runs again |
| FZ4 the middle of a slab of 1,200, 200 ps at 300 K | 0.8 to 0.9 g/cm³ | over 0.7, and level | reported as read |
| FZ5 the ice at rest | −51 to −53 kJ/mol a molecule | it stands at 240 K | `ROW.md` keeps law 3 |

**Read.** FT1 is 0.052 s, the thread's processor time, the median of five processes. FT2 is 0.8054, 0.0066 and 0.4390
Å³. T0 to T4 are green, and all 15 of the triple's faults are caught (`S4T_RESULTS.md`). FZ1 is 1.42. FZ2 is 10.7 and
red: the step in time sets the drift, not the switches, so their bands stand. FZ3 is 0.684, 0.705 and 0.636 in three
rounds and red. FZ4 is 0.801 and level. FZ5 is −72.82, and the ice stands. Z0 to Z6 are green, Z7 is FZ3's, and all 36
of the term's faults are caught (`S5Z_RESULTS.md`).

**What is not claimed.** Nothing of real water: the bodies past three, the basis, the rigid molecule and the classical
atoms are owed. The term's kinds, its cuts and its grid are declared.

## 7. Tasks

1. The triple's referee, its text, its gate with its faults, FT1 and FT2. 2. The first map. 3. The term's and the
fit's, the same way. 4. The rounds, FZ1 to FZ5. 5. The results. Tasks 1 to 5 are done but for FZ2 and FZ3. 6. The
research lead's word on `ROW.md` under law 4.
