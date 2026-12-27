# Brief 31: the fine law

Build mode. Law 6's liquid is 3.5% too dense at 300 K (`S5U_RESULTS.md`), and `DELTAS.md` names the wires that carry
it. Law 7 holds them: the pairs' next space, CCSD(T)'s step, the arms' answer formed anew, a finer near third, a finer
pair, and a far third at its own strength. A number "on trial" was computed outside the tree, and the build reads
none. This file is edited in place as the build learns.

## 1. What it does
- **It sees a neighbour finer.** What a molecule gathers of a partner grows from 40 numbers to 68: a second size of
  contact, the field's slopes, the partner's own uneven charge. The near third is 748 numbers for 245.
- **A pair stands on its own.** Every pair's own square comes off the near third, the field's with it. The pair's
  function is 396 numbers for 136, and none of the third's stands in it.
- **The kernel forms it** on rows that a host hands over a room at a time: 28,085 triples and 7,837 pairs. The
  weights, the ridge and the weight of a twin's slope are read from what the rows leave out.
- **The far pull is read where it counts**, at 18 bohr, and its third has a strength of its own.
- **What it hands up.** Law 7, with laws 3 to 6 beside it, for the units of `RUNS.md`, the count (`COUNTED.md`) and
  the cube's sheet. **The demo**, `node grow5s.mjs --slab`: a slab at 300 K under law 6 and law 7.
- **Not in it**: the nuclei's own motion (`COUNT.md`), each oxygen's inner electrons and the speed of light
  (`DELTAS.md`, W15). The space's limit (`NEXT.md`), the step (`NATURAL.md`) and the arms' answer come in as words of
  the rows.

## 2. Basis and justification
On trial, 600 molecules at 300 K in a slab, 75 ps a walk, g/cm³ and kJ/mol a molecule. Real water enters nothing.

| the law | the liquid |
|---|---|
| law 6 as shipped | 1.032 ± 0.002; −45.19 |
| its map and near third formed anew, before the next space | 1.023 ± 0.002; −45.85 |
| the pairs' limit put right | 0.998 ± 0.001; −44.95 |
| every correction, sixteen walks | 1.011 ± 0.001; −45.12 |
| the same rows in the form of this brief, four walks | 1.016 ± 0.002; −45.14 |
| real water | 0.997; −41.5 |

| what the build stands on | number |
|---|---|
| triples left out, by the middle side to 2.9, 3.2, 3.6, 4.0, 4.6, 5.6 Å and past it, 245 numbers | 0.168, 0.133, 0.089, 0.054, 0.034, 0.019, 0.008 kJ/mol rms |
| the same 7,636 rows by 748 numbers | 0.101, 0.074, 0.047, 0.027, 0.017, 0.010, 0.005 |
| what those misses hold of a molecule's energy and of the liquid's push | 0.01 ± 0.07 kJ/mol; 15 ± 14 MPa |
| pairs left out: no square of the field; the third's own; 109 of the pair's own | 0.099; 0.094; 0.073 kJ/mol rms |
| the last, each row weighed by its shell, by the oxygens to 2.6, 2.75, 2.9, 3.1, 3.3, 3.7, 4.2, 4.8, 5.6, 6.4, 7.4 Å | 0.147, 0.135, 0.082, 0.072, 0.047, 0.029, 0.016, 0.007, 0.004, 0.004, 0.007 |
| what those misses hold of a molecule's energy and of the liquid's push | 0.004 ± 0.008 kJ/mol; 1 ± 4 MPa |
| the liquid's pairs from 13 to 17 bohr, without the four sources of B4 and with them | 0.016; 0.004 kJ/mol rms |
| the four sources past 14 bohr, over a liquid | −0.002 kJ/mol a molecule; −0.2 MPa |
| a twin's mean misses by how many times its difference, as squares | 27, triples; 3.3, pairs |
| the near third looked at every 10 fs, and every 5 | gains 293; 0.4 J/mol a molecule a ps |
| the field in the near third ended at 14 bohr, against 26, over a liquid | 0.037 kJ/mol a molecule; 1 ± 2 MPa |
| steam's second virial coefficient by the pair, 400 to 800 K | 1.8 to 2.8% weaker than real steam's |

## 3. Choices made here
1. **The near third stands on law 6's two fields.** Its nine plain numbers are read of the pass's own fields, the near
   one at the near look and the whole one at the far. Ended at 14 bohr, the field leaves a triple with a longer side
   0.02 to 0.03 kJ/mol off, twice what the form leaves there.
2. **Every own square comes off, and a pair has squares of its own.** Law 6 leaves the third's field squares in each
   pair, up to 4 kJ/mol, and the pair's function mends them. The pair's own 109 leave less, cost nothing in the walk,
   and free the pair's function from the third's numbers.
3. **The partner's uneven charge is four sources at its seat**, two quadrupoles and two octupoles. Their fields enter
   the near third, and their potentials at the three charges enter the pair. A row reads the potentials whole, and the
   walk ends them at 14 bohr.
4. **One rule weighs pairs and triples.** A row weighs one over what its shell leaves out. The two spreads of a twin
   miss together, so their difference is surer than their mean, and it weighs by the ratio of the two misses' squares.
   Both are read at each pass.
5. **The pairs' sums over the liquid are held to the solves'**, a draw's push and its energy, each by its own noise.
   The solves say them, and no liquid is asked.
6. **`C6` is read at 18 bohr, where the charges cancel.** Past 14 bohr the pull is a sheet's, and there `∫R⁻⁶dR` over
   `∫R⁻⁴dR` weighs the next term as 18.1 bohr does. The pull is 0.005 kJ/mol a pair there and the charges at a turn
   drawn at random are 0.2, so the least error of a charge falls into the pull. 36 pairs are laid instead, each
   water's axis along ±x, ±y and ±z: over the six places of a water its dipole and its quadrupole sum to nothing.
   Inside 14 the pair's finer pull takes what one coefficient misses.
7. **`C9` is a word of the head**, formed by the 274 triples that `DEEP.md` solves past second order. Three quarters
   of the bending times the pull over-reads it by 7 to 13%.
8. **The step is the kernel's pick, and every look is whole.** The near third stands on the near look. `o_pick` reads
   noise, and it sets 10 fs in 2 steps at every scene. There a free walk gains 5 to 9 J/mol a molecule a ps: the far
   look's kick at every second step feeds the fastest turnings. With a whole look at each step of 5 fs it gains 0.4,
   and at steps of 2.5 fs nothing. The hosts take the pick's step and look whole at each.
9. **The rows stand in a file and the numbers in the module.** 28,085 triples and 7,837 pairs are 9 MB as laid; as
   rigid bodies and their words, in 32-bit numbers, 2.7 MB. A place is off by 1e-6 bohr for it, and an energy by under
   1e-4 kJ/mol.
10. **Law 6's answer stays**: one site that bends, two rounds, clouds of 14 and 18 bohr, waves to 0.36.

## 4. Build, precisely
Bohr and hartree, as in `WHOLE.md` part 4, whose signs stand here too.
- **B1, the module.** `kernel_s5s.wasm`, by `build_s5s.sh`: S5u's fragments, the edits of B3 and B8 in `src_s5s/`, and
  five new ones: `9i_fine5.wat` (what a molecule gathers of contacts, the squares, the loop, the way back),
  `9k_field5.wat` (the field's slopes and the four sources, there and back, and the pair's moments), `9o_turn5.wat`
  (the turnings and the finer pull), `9l_law7.wat` (the law laid of the record), `9e_form5.wat` (the forming), with
  the formed numbers as data in `9n_numbers5.wat`. Fresh pages past S5u's last. Exports begin with `s_`. Laws 3 to 6
  give S5u's records by bits.
- **B2, the head** is `WHOLE.md` B2's with `C9` @104. `C6` @72 is read of the 36 pairs at 18 bohr, `h_pair`'s limit
  with the step and the arms' word, less the charges, the four sources, the bending and what B5 leaves a pair there.
  Where the file has no deep triple, `C9` is three quarters of the bending times `C6'`. The held water, its charge
  and its three bendings, is `PULLS.md`'s: 0.57990 e, the lone water at the next space's rest.
  `b` @96 is 2.8, from which on the deep triples' misses are the least.
- **B3, the law.** `s_law(k, off, fnv) → i32` lays law 7 of the numbers that stand, `fnv` their digest, or for `k`
  under 7 is `u_law`. The pass is S5u's; under law 7 `$u_answer` makes the bending alone and then calls
  `$s_answer(n, wn, wf)`, and the pairs' pass reads the table of B6. `off` keeps S5u's bits and has 16,384 for the
  pair's own squares and 32,768 for the finer charges and the finer pull. The three walls are S5u's, record 1's own:
  the law reads no fit. The refusals are S5u's, and 13 for a digest that is not the numbers'.
- **B4, what molecule `i` gathers of a partner `j`** whose oxygen stands under 14 bohr, 68 numbers in four kinds. A
  contact O···H at `L` weighs `s = e^(−(L−3.6))` and `t = e^(−1.5(L−3.6))`, both switched off from 6 to 8 bohr. `h`,
  `w`, `c`, `p`, `x`, `y`, `e`, Δ and the oxygens' line are `WHOLE.md` B7's, `h` and `w` switched off from 8 to 10.
  `g_ab = Σ q·(b2·d_a·d_b − b1·δ_ab)` at the seat over `j`'s three charges, `b1`, `b2` the near clouds'. `K1` to `K4`
  are the fields at `i`'s seat of four sources at `j`'s: `100(3a² − r²)/r⁵`, `100(b² − d²)/r⁵`, `300(5a³ − 3ar²)/r⁷`
  and `300a(b² − d²)/r⁷`, with `a`, `b`, `d` the line on `j`'s `z`, `x`, `y`. `g` and `K` are switched off from 12 to
  14 bohr by the oxygens.

| kind | contacts given | contacts taken, summed | the oxygens' line | given; taken, at `t` | the field | its slopes | the sources |
|---|---|---|---|---|---|---|---|
| even, 28 | s, sc, sp | s, sc, sp, sp², sx², scp | h, wuz, wuz², wux² | t, tc, tp; t, tc, tp | Ez0, Ez1+Ez2−2Ez0, Ex1−Ex2 | g_zz, g_xx | K1..4 along z |
| across, 20 | Δs, Δsc, Δsp | sx, sxp, sxc | wux, wux·uz | Δt, Δtc, Δtp; tx | Ex0, Ex1+Ex2−2Ex0, Ez1−Ez2 | g_xz | K1..4 along x |
| out, 15 | (taken) sy; (given) se | syp, syc | wuy, wuy·uz | ty; te | Ey0, Ey1+Ey2−2Ey0 | g_yz | K1..4 along y |
| both, 5 | (taken) sxy; (given) Δse | | wux·uy | | Ey1−Ey2 | g_xy | |

- **B5, the near third.** `φ_ij` holds the 68 of one partner, its nine plain ones with the switch from 12 to 14. `F_i`
  is their sum over the partners, but for the nine, which are the pass's field at `i`'s three charges, near or whole:

```
E = ½ Σ_i [ F_iᵀ C F_i − Σ_j φ_ijᵀ (C − D) φ_ij ]
```
  `C` is one symmetric square a kind, 751 numbers less the three squares of the seat's field. `D` is the pair's own,
  109 numbers on the field's columns: the plain, the slopes and the sources. The looks weigh as in S5u: `wf` times the
  whole and `wn − wf` times the near; the own squares weigh `wn`. The slopes on the nine go into the pass's `P`, so
  the waves carry them back. A partner with no contact and its oxygen past 10 bohr has the field's columns alone.
- **B6, the pair's function**, `kJ/mol`, 396 numbers with `D`'s:
  - the contacts O···H under 12 bohr, switched off from 10: `e^(−0.6L)` to the powers 1 to 6 times `JOINED.md`'s 34
    shapes, 204 numbers;
  - the oxygens' line under 14 bohr, switched off from 12: `e^(−0.6R)` to the powers 1 to 4 times 19 shapes of the two
    waters' turnings, 76. With `u` the line from one oxygen to the other, `z`, `y` the axes, `a = u·z_i`,
    `b = −u·z_j`, `g = z_i·z_j`, `p = (u·y_i)²`, `q = (u·y_j)²`: 1, a+b, a²+b², ab, g, g², g(a+b), p+q, pa+qb, pb+qa,
    pq, a³+b³, ab(a+b), gab, g(a²+b²), g²(a+b), a⁴+b⁴, a²b², g(p+q);
  - the four sources: `Σ k_m V_m` over the three charges of each water, `V_m` the potential of source `m` at the
    other's seat, times `1/(1 + (4/R)⁸)`, switched off from 12 to 14 in the walk and whole in a row;
  - the finer pull, `Σ a_n·d_n(R)·(9/R)ⁿ` for `n` 6, 8 and 10, `d_n = 1 − e^(−R)·Σ_{0..n} R^m/m!`, switched off from
    12 to 14.
  The own squares stand on the near look. Everything else of a pair weighs as its walls do, by S5o's `W` of the
  oxygens: near under 4.5 Å and far past 5.5. The sources looked at whole every 10 fs leave a third look of 19 J/mol
  at 600 molecules, where the far look's whole bar is 6.3.
- **B7, a row's line.** A pair's: its solve and its words less the charges, the walls, `−C6'/R⁶` whole, its own
  bending, and past 12 bohr what B5 leaves two waters. A triple's: its third by second order and the arms' word,
  less the bending's third. The far third stands beside it. Two waters then read their solve
  and three their three solves and the form's third.
- **B8, the far third** is S5u's with the head's `C9`. The sheets past 14 bohr take `C6'`.
- **B9, the rows** come by a room of 2,048 rows of 256 bytes, `s_room() → ptr`: the coordinates, the line's solve and
  words in hartree @216, a second word @224 (a triple's shift in the wider space), how many such a molecule meets
  @232, the draw i32 @240, a flag i32 @244: 0 a row alone, 1 and 2 the two spreads of a twin, which stand together,
  and 4 more where the second word stands; and `ln`, the logarithm of a twin's two spreads, @248. The record's
  head comes the same way: its 128 bytes at the room, then `s_head()`.
- **B10, the forming**, the same for the pairs (396) and the triples (748), and for the wider space's shift by the
  second word, whose form is added to `C`. The kinds are 0 the triples, 1 the shift, 2 the deep triples, 3 the pairs.
  A stream of rooms is read twice a pass, at passes 0 to 3; pass 0 reads the lines' own sizes and `C6`. `s_open(kind,
  pass)`, `s_sum(n)`, `s_close()`, `s_read(n)`, and after pass 3 `s_form() → i32`:
  - a twin enters as `(z₀+z₁)/√2` with weight `w` and as `(z₁−z₀)/√2` with weight `w√μ`, a row alone with `w`;
  - ten folds, a twin whole in one, by its place in the stream; a sum of squares a fold, the upper half, by blocks;
  - `w` is one over the shell's rms of what is left out, at passes 2 and 3; at pass 1 every shell has one size, the
    rms of all the lines. (From each shell's own lines the pairs under 2.6 Å are left at 0.254 kJ/mol after three
    passes and at 0.161 after eight; from one size at 0.150 after three.) A triple's shells are
    `WHOLE.md` B9's; a pair's end at 2.6, 2.75, 2.9, 3.1, 3.3, 3.7, 4.2, 4.8, 5.6, 6.4 and 7.4 Å between the oxygens,
    and its `w` has the factor `1/(1 + max(0, e)/(4kT))`, `kT` at 293 K;
  - `μ` is 1 at pass 1, and then the ratio of choice 4;
  - for the pairs, each draw of twins has two rows more: its push `−19.6·Σ c(z₁−z₀)/ln` and its energy `Σ c(z₀+z₁)/2`,
    each over its own noise and ten times the rms left out;
  - the columns are scaled by their weighed rms; the ridge, times the rows, is the best of 1e-7 to 1e-4 for a triple,
    1e-10 to 1e-7 for a pair and 1e-4 to 1e-2 for the shift, by what the folds leave out.
  `s_sixth() → f64` reads `C6` at each pass, by one line through the rows past 17 bohr with the sources of the pass
  before. `s_ninth(b) → f64` forms `C9` by one line through the deep triples' rows.
- **B11, the numbers** stand in one record, `$SNUM5`: the head, `C`, `D`, the pair's 287, and their digest.
  `s_number(i)`, `s_hash()`, `s_left(i)` read them. `9n_numbers5.wat` is that record as data, written by
  `map5s.mjs --lay` after the forming, and the gate forms it again from the rows' file by the same bits.
- **B12, the referee** is `water5/fine5.rs` and `water5/form5.rs`, whose heads have the order of the operations and
  the lanes. `PINS5S_SHAPE.md` has the scripts: S5u's own under laws 3 to 6; law 7 on 120 and 600 waters, near, whole,
  weighed, each `off`; 60 pairs and 40 triples; the forming on 400 pairs and 1,000 triples; the refusals.
- **B13, the wall's rows.** On law 6's own rows law 7 falls to −113,110 kJ/mol at an approach of 0.7 Å: the liquid
  never goes there, and 396 numbers are free where no row stands. So the file holds the wall as a draw of its own, 461
  pairs that no liquid meets: the least pairs of the law's own descents at approaches of 0.45 to 1.7 Å, solved and
  formed again until the descents stay over S4's bars, and close pairs at random turns. Only pairs over 40 kJ/mol
  enter. `LIMIT.md`'s rule gives no limit where the oxygens stand under 1.9 Å, for the mean field in its wider space
  breaks there: a pair whose field differs by over 40 kJ/mol between the two spaces has no word of the limit, nor one
  over 100 kJ/mol whose limit is not solved, nor any over 800.
- **B14, the hosts.** `map5s.mjs` builds `map5s.bin` and its head `map5s.json` from the kernel's lines, a file a draw,
  takes the arms' words by `--arms` from `PULLS.md`'s module, forms and lays. `grow5s.mjs` opens law 7 and has
  `--slab`, `--cold`, `--wall`. `walk5s.mjs` walks one slab in a bath and pools the walks of a group. `virial5s.mjs`
  reads steam's second virial coefficient. `row5s.mjs` is `row5u.mjs` under law 7 with the same verbs, `fold DIR`
  among them, so that `press5v.mjs`, `build_s5n.sh` and the rest of `RUNS.md` take it by `--law`; `pass --only u,u`
  runs the named units alone. Its boxes are `s5s_runs/press/places5s.json`. `R1w` is ice where it meets water: a
  column of 5 cells and one of 10 at each of the sides 21.9, 22.2, 22.5, 22.8 and 23.1 Å, 10 ps at 100 K, 10 at 240 K
  and 40 read. A block's push on the sides is `(2·R·T − dE/dln(side))/2v` a molecule, by the pass on two columns whose
  sides are 0.2% off, `T` the places' own. The two heights' free ends hold as many molecules, so twice the taller
  one's push less the other's is the inside's. The verb `R1w` puts the ten together: the side where nothing pushes,
  the density and the stiffness there. A box whose cells rise under 0.33 of its side, where ice's rows touch, is laid
  at that, and its walls are let in to its height over 4 ps at 500 K.

## 5. Done when
| test | green iff |
|---|---|
| S0 bits | the module is its pins at every record; laws 3 to 6 give S5u's records by bits |
| S1 slope | the force and the turning are the energy's slope within 1e-9, near, whole and weighed, by eight places 2^-12 apart |
| S2 the solves | with the field plain, the pass on two waters under 12 bohr is the forming's own reading of a pair, and on three its reading of the third, within 1e-9 kJ/mol |
| S3 the forming | a small set's form says every row as the gate's own least squares within 1e-6 kJ/mol, and the whole file's numbers are the record's bits |
| S4 the wall | the least of a descent at an approach of 0.7, 0.9, 1.1, 1.25 Å is over 40, 40, 30, 10 kJ/mol |
| S5 fresh twins | twins of the law's own walk that no fold holds miss a shell by under 1.5 of what the folds leave out |
| S6 it stands | forty beats turn back within 1e-6 Å; 24 ps free on law 7's clock drift under 8 J/mol a molecule a ps |
| S7 the reach | with waves to 0.62 the answer moves under 0.03 kJ/mol and 2 MPa |
| S8 the rest | the refusals, a room past its rows, a digest that is not the numbers'; no imports; memory's minimum its maximum |

**Planted faults**, one edit each: an own square left in; `D` with the third's sign; the field's nine of the near look
at the far one; the switch of the nine left out of the own square; a source's field with the potential's sign; the
second size with the first one's slope; a turning's `b` without its sign; the finer pull undamped; the slope row by
`w`; the folds by the row and not the twin; the liquid's rows left out; `C9` by the bending times the pull; a whole
look at every second step, which S6 reads.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FS1 a ps of 1,200 molecules on its clock, s | 14, at the kernel's pick; law 6's is 8.2 | 18 | reported as read |
| FS2 the liquid at 300 K, 200 ps | 1.015 g/cm³, −45.1 kJ/mol | 0.01; 0.3 | reported as read |
| FS3 at 260, 350, 400 K, g/cm³ | 1.015, 0.990, 0.945 | 0.015 | reported as read |
| FS4 ice at 240 K, 50 ps, by the rise of its cells where nothing pushes on its sides | 0.935, −54 | 0.01; it stands | reported as read |
| FS5 ice at rest | lighter than the liquid | | reported as read |
| FS6 steam's second virial coefficient at 400 to 800 K, the nuclei's motion to first order | 1 to 3% weaker than real steam's | 5% | reported as read |
| FS7 the whole forming, s of a processor | 60 | 180 | reported as read |

**What is not claimed**, with its size on trial. The nuclei's motion takes 1.0 to 1.5% off the density (`COUNTED.md`),
and this walk is classical. A slab of 600 reads 0.3 to 0.6% under the bulk. The inner electrons and the speed of light
bind a molecule 0.26 kJ/mol harder. The triples' own doubt is 9 MPa, 0.2 to 0.3% of the density.

## 7. Tasks
1. The referee and its pins. 2. The texts. 3. The forming. 4. The gate and its faults, the hosts. 5. The file of rows
   from the kernel's lines with the arms' words of `PULLS.md`, the wall's rows, the forming whole. 6. The walks, FS1
   to FS7. 7. `S5S_RESULTS.md`, the register, the statements. 8. The units of `RUNS.md` under law 7 with `--count`,
   the sheet, the cube.
