# Brief 22: the limit of a pair and the third in the three's own functions, by squares

Build mode. `S4B_RESULTS.md` owes "the space's own limit": two waters in aug-cc-pVDZ borrow each other's functions,
3.64 kJ/mol at a bond, and three waters borrow in the same way. This brief pays both. A number "on trial" was computed
outside the tree, and the build reads none but the rule's 3/4 (choice 3).

## 1. What it does
- **It solves a pair both ways in two spaces** by second order, aug-cc-pVDZ and aug-cc-pVTZ, whose oxygen has f
  functions: each water alone in its own functions, then in the pair's. One rule takes the numbers to the limit.
- **It solves a third** by second order in aug-cc-pVDZ, its seven parts in the three's own functions. A water, a pair
  and the three then stand in one space, and nothing is borrowed.
- **It keeps the repulsion as a sum of squares.** 1,054 columns stand for a pair's 17,020 rows in the wider space, and
  743 for a three's 7,626. They are formed once a space and serve every part that stands in those functions, for only
  the attraction and the electrons change.
- **What it hands up**, to the joined law: the shift of each row of its two maps. A pair's is the limit less the pair
  as solved, both by second order. A third's is the third in the three's functions less the third that its row holds.
  `run4l.mjs rows` writes `limit4l.json`, in the form that `map5j.mjs --limit` reads (`JOINED.md`, choice 7). CCSD(T)
  of a pair as solved keeps its word. **`run4l.mjs lay` is the way into the law.** The law's second fit lays what CCSD
  adds, read from 42 thirds, over every third, and the shift holds the correlation already. So `lay` makes a third
  whole in the first fit's words and leaves CCSD's word 0.0.
- **The demo**, `node limit4l.mjs`: one bond, its two ways in both spaces, and where they meet; one three, its third.
  **Not in it**: CCSD(T) in the wider space or in the three's functions, a walk.

## 2. Basis and justification
| a bond at 2.92 Å on trial, second order, kJ/mol | as solved | in the pair's functions | half the gap |
|---|---|---|---|
| aug-cc-pVDZ, 41 functions a water | −21.90 | −18.44 | 1.73 |
| aug-cc-pVTZ, 92 | −21.71 | −19.77 | 0.97 |
| these two carried on by the cube rule, on the middle of the two fields | −21.78 | −20.51 | 0.64 |
| the same as built, each way on its own field | −21.94 | −20.35 | 0.79 |
| aug-cc-pVTZ and the next, 172, carried on | −21.24 | −20.86 | 0.19 |
| **the rule**; with CCSD(T) at its floor, 2.93 Å | **−20.96**; −21.1 | | real water −21.0 at 2.912 Å |

| what the build stands on, on trial | kJ/mol, rms where no other word stands |
|---|---|
| the rule against the next space carried on, 25 pairs | 0.06 at the 20 under 10; 0.92 at the most, on a pair at +169 |
| the rule against the middle of the two cube ways, 142 pairs | 0.13 where bound (−6 and under), 0.26 there at the most |
| half the gap of the two cube ways where bound | 0.73; 1.04 at the most; 0.43 of aug-cc-pVDZ's in the mean, 0.65 at the most |
| the squares against the plain solve, two pairs in aug-cc-pVDZ | at the most 0.004 in the pair's functions, 0.015 as solved; 0.07 by a table of auxiliary functions |

**A draft runs.** It is `wide4.rs` with 120 edits and 230 new lines. In aug-cc-pVTZ it gives a published program's
four numbers of the bond within 0.0006 kJ/mol, and fifteen pairs come to the trial's limit within 0.004 rms, 0.013 at
the most. A pair both ways with its two alone takes 1.0 s of a processor in aug-cc-pVDZ, 82 functions and 504 columns,
and 12.2 in aug-cc-pVTZ, 184 and 1,054: 1.6 the integrals, 3.3 the squares, 6.5 the mean fields. A third's seven parts
take 7.4 s, 123 functions and 743 columns: 1.2 the squares, 5.6 the mean fields, 0.6 second order. Four thirds come to
a published program's within 0.0009 kJ/mol.

| the third in the three's functions less the third as solved, on trial, kJ/mol | middle side of the three, Å | mean | rms |
|---|---|---|---|
| 60 thirds of the walked liquid, the field and second order | under 3.2 | −0.068 | 0.106 |
| 60 | 3.2 to 3.6 | −0.036 | 0.077 |
| 320 | 3.6 to 6.6 | −0.005 | 0.031 |

A molecule of the liquid meets 7 thirds of the first row, 10 of the second and 440 of the third.

**The theorems.** In `KeptSpace.lean` `bond_split` and `bond_le` make the two ways one number and two gains, the pair
as solved the lower, and `bond_error` gives a finite space's bond no side. They hold for the mean field. Second order
has no floor, and L4 holds its two ways together. Two things are missing; both compile in the draft. `gain_le_debt`,
`gain E K L ≤ debt E K`, joins that file, and by `lowest_reaches` the two ways go to one limit. `Squares.lean` is new,
on a symmetric form with `0 ≤ B x x`: by `rest_push` `B x y − B x e · B y e / B e e` is one again, and by `rest_small`
`B x x ≤ t` and `B y y ≤ t` give `|B x y| ≤ t`. So the diagonal's bar bounds all that is left out.

## 3. Choices made here
1. **Columns of the four-place integrals.** They take S4b's recursion to order 12, 144 MB and no table. Passed over:
   every such integral, 2.3 GB a pair and five times the mean field's work; a table of auxiliary functions, 314 more
   numbers and shells of order 4; no f functions, three constants; functions midway on the bond, 0.34 off.
2. **Every pair under 14 bohr is solved, and no function carries the shift.** One of 16 numbers from 136 pairs leaves
   0.052 on trial and asks a second fit. Past 14 bohr the shift is 0.04 at the most, and it is laid as 0.0. Every
   third of the map is solved.
3. **The rule**: the field is `(T_s + T_c)/2`, the correlation `T_c + ¾·(T_c − D_c)`, `D` and `T` the two spaces, `s`
   as solved, `c` in the pair's functions. The 3/4 is declared: the trial read it on 18 pairs against the next space,
   and no walk was read. The kernel's own check is the cube rule, 8/19 in its place, on `s` and on `c`. On 69 other
   pairs the rule less the next space, in kJ/mol, is +0.10 ± 0.03 from 2.6 to 2.9 Å, 0.01 ± 0.05 to 3.1, −0.10 ± 0.03
   to 3.35, −0.04 ± 0.01 to 4.0 and −0.01 past it.
4. **CCSD(T) less second order of a pair is S4b's**, as solved. At a pair at 2.82 Å it is −0.11, and in aug-cc-pVTZ
   −0.10 as solved and −0.14 in the pair's functions. At one at 3.35 Å the three are −0.53, −0.51, −0.52.
5. **A third takes one space, aug-cc-pVDZ, and no rule.** In the three's functions nothing is borrowed, and the wider
   space moves a third by 0.05 of 1.85 rms.

## 4. Build, precisely
- **B1, the module.** `kernel_s4l.wasm`, by `build_s4l.sh`, no imports: S3's, S3c's and S4's fragments as S4b takes
  them; `src_s4l/00_memory.wat`; `97b_wide4.wat`, S4b's text with B3's edits; `97l_squares4.wat`, new;
  `98b_table4l.wat`, three spaces, by `pin4l.rs`; no amplitudes. The limits: three sides, 184 functions, 12 filled,
  179 empty, 1,536 columns of 17,112 numbers. The memory is under 5,900 pages and does not grow.
- **B2, the calls.** S4b's keep their contracts, but three waters in STO-3G pass 12 filled, code 11. `b_basis(2)` is
  aug-cc-pVTZ, and `b_reach` stops at 1. `l_pair() → i32` runs `p_solve(4)` in space 1, then in space 2, by second
  order. `l_third() → i32`, on `t_atom`'s nuclei, solves each water alone for the starts, then A, B, C, AB, AC, BC and
  ABC in the three's functions in space 1. Both leave the space as it was. `l_part(k) → f64`, hartree. After a pair: 0
  the shift, 1 the limit, 2 and 3 the two cube ways, each on its own field, 4 to 11 the field and the correlation, as
  solved and in the pair's functions, a space after a space. After a three: 0 the third, 1 the field's, 2 the
  correlation's. `l_squares(k)`: the columns, and the members looked at for them. New code: 14 past 1,536 columns.
- **B3, the integrals.** An f shell has seven functions of up to three terms, their factors in `1/√15`, `1/√40`,
  `1/2`, `1`, `1/√24`. Five kinds join the ten: ff, fd, fp, fs with two functions along the radius and with one. The
  Hermite places go from 165 to 455, their steps and sums from a byte to 16 bits, the Boys table from `F_14` to
  `F_18`. A pair of shells has up to 49 functions on 84 places, and the places of order 5 turn their sign with those
  of 1 and 3. `$b_lay_push`, `$b_exchange`, `$b_lay_turn` and what they alone call leave the text, 340 lines.
- **B4, the columns.** `d` is the diagonal `(ij|ij)`. While its largest number is over `2^-17` hartree, that pair of
  shells is taken, and `low` is the larger of `2^-17` and a hundredth of the number. The square of its members over
  `low`, less the earlier squares, says which stay over it as the largest are taken first. `$b_meet` forms those
  columns alone, 1,048 where 1,595 were looked at, and the earlier squares are taken off. Then, in that order, a
  column is divided by the root of its `d`, and its square is taken off `d`, never under 0, and off the pair's others.
- **B5, the fields and second order.** `R` is the density's own factor, the largest first, to `2^-46`. A column `L`
  adds `L·(L D)` to the repulsion and `(L R)(L R)ᵀ` to the exchange, 24 columns to a product. S4b's steps stand. In
  `l_third` a pair starts from its two waters' settled matrices in the three's functions, and the three from the sum
  of its pairs' less that of its waters', the one-electron numbers apart: 93 steps for 141. Then each column turns to
  `b_ia`, filled and empty, whose products over the columns are second order's `(ia|jb)`.
- **B6, the referee** is `lim4.rs`, the same operations in the same order; `examples/pin4l.rs`, `pins4l.json`. The
  scripts: a water in three spaces, a bond in two, `l_pair` of it and of two H2 moved and turned, two threes by
  `l_third`, every code but 14. **The runs, `run4l.mjs`**: `pairs a/b` and `thirds a/b` solve a slice of a map's rows,
  or of `--places FILE`, and keep a line a place as `run4b.mjs` keeps them. `rows` writes `{"pairs": [[hartree, x 18],
  …], "thirds": [[hartree, x 27], …]}`. It hands `pair(x)` and `third(x)` to a host that grows a map.

## 5. Done when
| test | green iff |
|---|---|
| L0 the referee | an f shell's integrals are `md.rs`'s within 1e-12; for one water no sum of squares is over `2^-17` hartree off its integral |
| L1 bits, regime | the module equals its pins at every record; B2's codes; no imports; no relaxed instruction; regions disjoint |
| L2 S4b's own | the overlap and the motion are S4b's by bits; 24 pairs, evenly over its map's under 30 kJ/mol, are met by second order as solved within 0.01 rms, the two modules side by side |
| L3 known answers | a pair turned is itself within 0.03 kJ/mol, its sides exchanged within 1e-4 in aug-cc-pVDZ and 1e-3 in aug-cc-pVTZ; two waters 200 bohr apart have none, within 1e-3 |
| L4 the two ways | on every pair the field as solved is the lower, within 0.01; where bound, the cube ways' gap is under 0.7 of aug-cc-pVDZ's, and the rule is within 0.30 kJ/mol of their middle |
| L5 a third | three waters 200 bohr apart have none, within 1e-3 kJ/mol; its waters in another order give it within 1e-3; as solved, by S4b's `t_solve` on this module, 6 thirds of S4b's map are met within 0.01 |

The exchange had one bar before any run, 1e-4, and aug-cc-pVTZ reads 1.9e-4 at the bond. Mirrored pairs of shells tie
but for their rounding, so an exchange turns the order in which they are taken, and the squares leave out other
numbers under `2^-17`. They hold a pair to some 0.004 kJ/mol, and 1e-4 asks more than they give.

**Planted faults**, one edit each: an f factor's sign; order 5 left unturned; `F_18`; a place read as a byte; the bar
at `2^-7`; a square left on the diagonal; the columns kept for other functions; a ghost's charge left on; `R` a column
short; `(ib|ja)` for `(ia|jb)`; the 3/4 laid on `s`; a water of the three solved in its own functions; a page more.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FL1 a pair in both spaces, both ways, one thread | 10 s; the draft 13.2 | 20 s | a pair of shells picks its members before their columns are formed: 1,054 for 1,600 |
| FL2 the bond at 2.92 Å at its limit | −20.96 kJ/mol | 0.03 | a finding, stage by stage |
| FL3 over the map's bound pairs: the shift, the mean; half the cube ways' gap | +0.58; 0.73 kJ/mol rms | 0.10; 1.1 at the most | reported by shell |
| FL4 a third, seven parts, one thread | 8 s; the draft 7.4 | 12 s | a pair of the three starts from its two waters in the three's functions |
| FL5 over the map's thirds: the shift, the mean and rms by the middle side | the table of part 2 | twice its rms | reported by shell |
| FL6 the joined law with both: left out; liquid at 300 K; ice at rest | 0.28 kJ/mol; −40, 1.06 g/cm³; −57 | 0.40, J3's; it stands | reported as read |

As read, FL1, FL2, FL4 and FL6's left-out error, 0.280 a pair, stand. FL3's shift is +0.55, and half the gap is 1.13
at the most, past its bar. FL5 stands on the rows with CCSD. On those without it reads 0.251 under 3.2 Å, past its
bar, for the shift lays the correlation there too. The liquid and the ice of FL6 are walked with the joined law.

**What is not claimed**, with its size on trial: CCSD(T)'s own limit, 0.3 kJ/mol at a bond; what CCSD(T) adds past
second order to a third of near waters, up to 0.25; the wider space's shorter arm, 0.27 there; a pair over 30 kJ/mol,
where the rule lies up to 0.9 low and serves as a wall.

## 7. Tasks
1. The referee from the draft, L0, the two Lean files, the pins. 2. The table, the text, the gate, its faults. 3. FL1,
   FL2, FL4. 4. The map's pairs and thirds, FL3, FL5. 5. `run4l.mjs lay`, the joined law on it, FL6. 6. The
   results, the register, CI, the statements.
