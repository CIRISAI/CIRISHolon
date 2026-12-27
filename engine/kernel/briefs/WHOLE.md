# Brief 26: the whole liquid answers

Build mode. Law 5 lets each molecule bend toward its pairs one at a time, and its liquid is 14% too dense at 300 K
(`S5J_RESULTS.md`, `S5V_RESULTS.md`). Law 6 lets every molecule bend once, in the field of all the others. The third
water comes out of that one answer, near and far. A number "on trial" was computed outside the tree, and the build
reads none. This file is edited in place as the build learns.

## 1. What it does
- **It answers whole.** Each molecule has one field, that of every charge around it, and bends once, at its seat. The
  bent ones bend each other twice over. No pair's part is taken off.
- **It carries the field to its end**, the charges' and the bent seats'. Clouds end at 18 bohr, and waves carry what
  they leave.
- **Its near third is one square form** in what a molecule gathers: its contacts and its field, 245 numbers.
- **Its far pull has its own third**, whose strength is the bending's times the pull's. That third is also what
  CCSD(T) adds past second order to three close waters.
- **It has a wall.** Pairs at an approach of 0.7 to 1.7 Å, found where the law itself is least, are solved and join.
- **It names the next solve.** The formed numbers carry their own doubt. The kernel reads how much of the liquid's
  energy and push stands on it, and which third takes the most of it off.
- **What it hands up.** Law 6, with laws 3 to 5 beside it, for the units of `RUNS.md` and the cube's sheet. **The
  demo**, `node grow5u.mjs --slab`: a slab at 300 K under law 5 and law 6.
- **Not in it**: the nuclei's own motion (`COUNT.md`). What the arms answer (`ARMS.md`) and the space's limit
  (`LIMIT.md`) come in as words of the maps' rows.

## 2. Basis and justification
On trial, 600 molecules at one atmosphere, 24 to 30 ps each, g/cm³ and kJ/mol a molecule. Real water enters nothing.

| | law 5 | law 6 | real water |
|---|---|---|---|
| liquid at 260 K | 1.13 | 1.030 ± 0.004; −43.5 | 0.997 |
| at 300 K | 1.151 ± 0.002; −44.3 | 1.017 ± 0.002; −40.8 | 0.997; −41.5 |
| at 350 K | 1.05 | 0.986 ± 0.004; −37.5 | 0.974 |
| at 400 K | 1.01 | 0.938 ± 0.004; −34.4 | 0.937 |
| ice at 240 K | melts | 0.930 ± 0.008; −45.8 | 0.920; −49.1 |

| what the build stands on | number |
|---|---|
| the near third, 479 triples and their twins, 2,888 rows, a molecule's shells together | 0.54 of 2.88 left out |
| 160 solved fours less the law's own fours, a molecule | −0.16 ± 0.26 kJ/mol; −13 ± 45 MPa |
| 35 near thirds by CCSD(T) less second order, before and after the far pull's third | 0.081; 0.028 rms |
| the strength they ask for, over `¾·α·C6` | 0.97 at the seats |
| pairs, 2,013 and 71 of the wall | 0.158 left out; law 5's form 0.218 |
| the bending with no waves; with 87; with 241 | 0.91 kJ/mol and 24 MPa short; 0.012 and 0.5; 0.001 and 0.0 |
| third looks of 600 molecules: near at 5 fs; far at 10, near clouds of 10 and 11 bohr | 12.4; 7.9, 5.6 J/mol |
| the law's least pair at an approach of 0.9 and 1.25 Å before the wall; after; solved | −1452, −90; 127, 25; 136, 27 |
| thirds chosen by the doubt that do the work of 1,500 to 2,900 at random | 300 to 600 |

**What carried the miss.** Three wires, in the order of their push at 300 K. The space's limit in the pairs took 1.151
to 1.060 (`LIMIT.md`). The far pull's third at its own strength took 1.051 to 1.017: every earlier trial had damped it
at 1.2 a bohr, and the solved thirds ask for 2.3 or none. The whole bending and the richer near third did the rest.

**The arithmetic that sizes it.** In plain C, one lane, a near look at 600 molecules is 11.0 ms and a whole one 30.1,
9.6 of it the 91 waves and 3.9 the far third. A beat of 10 fs has one of each: 4.1 s a ps, and 8.2 at 1,200.

## 3. Choices made here
1. **One site bends.** Three sites, or the field shared among them, leave as much of the thirds (0.589, 0.597) and of
   the fours. One seat is one tensor a pair, not nine.
2. **Two rounds.** One leaves the fours' push at −34 ± 60 MPa, two at −13 ± 45, the end at +1 ± 43.
3. **The seat's own square is not among the 245.** The solved bending is already right in an even field, so the
   squares of the seat's three field numbers are left out of the form.
4. **A pair's own part comes off for the contacts alone.** Field on field stays whole, and the pair's function is
   formed last, on what the whole law leaves of a pair. Two waters then read their solve, whatever the answer is.
5. **Each charge is a small cloud to a near water**, `(1 − x²)²` of 3.8 bohr, a point outside. A point charge under a
   crossing water bends it without end. Of 0, 3.4, 3.8, 4.4 and 5.0 bohr the thirds pick 3.8.
6. **Few waves, and clouds of 18 bohr.** The energy and the push stand on the longest waves. Clouds of 14 bohr leave
   the push 5 MPa off the whole sum, and more waves do not mend it: a cloud's edge is felt at water's own peak, 1.6 a
   bohr. At 18 bohr with waves to 0.36 it is 1.7 ± 0.7 MPa off in a liquid and 1.2 ± 0.2 in an ice, eight frames each.
7. **The far third's damping is formed by the kernel's own thirds**, 2.3 a bohr. 72 near triples of a walk, by CCSD(T)
   less second order in the three's functions, ask for 0.99 ± 0.06 of `¾·ᾱ·C6'` at that damping. At 2.0 they ask for
   1.12 ± 0.06, and with none for 0.92 ± 0.05. 0.027 kJ/mol rms is left of their 0.064. No liquid is asked.
8. **The rows' weights are read, not typed.** A shell's weight is its own error with a row left out.
9. **Two clocks.** The near field, through clouds of 14 bohr, is looked at with the near pairs. The whole less the
   near, the waves and the far third are looked at with the far pairs. The far look's bar is 6.3 J/mol at 600
   molecules. With near clouds of 10 or 11 bohr the pick halves the beat to 5 fs, and every look is then a whole one.
   With 12 the look stands at its bar, 5.8 to 6.3, the pick goes from one beat to the other, and the walk gains 9 to
   10 J/mol a molecule a ps. With 14 it is 3.9 to 4.4 and the beat stays at 10 fs. A picosecond costs the same.
10. **The contacts' function ends at 12 bohr**, two past law 5's. At 10 the pairs from 4.8 to 6.6 Å were read too
    shallow, by 0.4 kJ/mol a molecule of the liquid in all. A contact under 12 has its oxygens inside the 14 bohr of
    the pass, so the reach is a word of the head and no text of the kernel.
11. **The liquid's own pairs join the map**, 687 of them, drawn from the law's own walk as they stand in it. Weighing
    the rows by distance in their place leaves the liquid where it is, 1.026 to 1.038 g/cm³ against 1.029.

## 4. Build, precisely
All of the answer is in bohr and hartree; `$u_spread` turns the slopes to the kernel's units.
- **B1, the module.** `kernel_s5u.wasm`, by `build_s5u.sh`: S5j's fragments, the edits of B2, B3 and B11 in
  `src_s5u/`, the new `9g_whole5.wat` (sites, fields, waves, back), `9h_answer5.wat` (the answer, the near third, the
  far third), `9f_fit5u.wat` (the fits, the doubt) and the maps `9r_map5u.wat`, `9u_map5u.wat`, written by
  `map5u.mjs --lay` from `map5u.json`. Its regions stand in fresh pages past S5j's last, 2,806 pages in all. Exports
  begin with `u_`.
- **B2, the head and the rows** are `JOINED.md` B2's, with two more words in the head: the small cloud's radius `r_s`
  @88 and the far third's damping `b` @96. The contacts' cut @80 is 12. The room is 4,096 pairs and 3,072 triples. Law
  5's own fits have room for 2,048 and 1,536, so where they are made on this map they are made on its first rows.
- **B3, the law.** `u_fit() → i32` forms both maps (B9) and writes record 6 after record 5. `u_law(k, off, fnv) → i32`
  lays law 6, or for `k` under 6 is `z_law`. Under law 6 the pass leaves the charges' lines out, and after the walls
  and the sheets it calls `$u_run(n, wn, wf)`. `off` has 256 for the near third, 128 for the contacts' function, 1,024
  for the far pull with its third, 4,096 for the waves, 8,192 for the second round. The pass's reaches are words of
  the head `$WU5`, where a test lays others: `RC` 18, `R1` 14, `kmax` 0.36. `j_own` is 0.0 under law 6 in the column's
  scene, and `m_set_frame` is refused under it. A column's side stands over `2·(RC + 2·arm)`, 22.9 Å: under it a pair
  of sites past `side/2 − 2·arm` is lost. At the ice's 22.3 Å what is lost is under 2e-4 kJ/mol a pair.
- **B4, the sites.** `w0 = d/(2·arm·cos)`; site 0 the seat `(1 − 2w0)·O + w0·(H1 + H2)`, 1 and 2 the hydrogens;
  charges `(−2q, q, q)`. The axes `x = (H1 − H2)/(2·arm·sin)`, `z = (H1 + H2 − 2O)/(2·arm·cos)`, `y = z × x`. The
  bending is `A = Σ α_c e_c e_cᵀ`.
- **B5, the fields**, over the pairs of molecules whose oxygens stand within `R + 2·ext5`, `R` = `R1` for a near look
  and `RC` for a whole one. With `r` the separation of two sites and `cloud(R) = (b1, b2)`, `u = r²/R²`,

```
cloud(R):  b1 = (4.375 − u·(5.25 − 1.875u))/R³      b2 = (10.5 − 7.5u)/R⁵
near:      cloud(r_s) under r_s, else b1 = 1/r³, b2 = 3/r⁵
F1_a = Σ q_b·(near.b1 − cloud(R1).b1)·r  under R1       Fc_a = Σ q_b·(near.b1 − cloud(RC).b1)·r  under RC
```
  and the charges' energy is `Σ q_a·q_b·(p(r) − p_RC(r))`, `p_R = (2.1875 − u(2.1875 − u(1.3125 − 0.3125u)))/R`, `p`
  the small cloud's under `r_s` and `1/r` outside. The pass keeps two lists: the seats' pairs under `R`, with `b1`,
  `b2` and `b3`, each the near's less the cloud's, `b3 = 5·b2/r²` of a point and `15/R⁷` of a cloud; and the pairs
  with a contact (B7).
- **B6, the waves**, in `k_column`'s scene alone. The column's height for them is `H = side·(1.25 + ⌈4·span/side⌉/4)`,
  `span` that of the seats along z. Half of the waves `k = 2π(l/side, u/side, v/H)` under `kmax`, `l`, `u`, `v`
  ascending, 2,048 at the most; `g = (4π/(V·k²))·105·j₃(k·RC)/(k·RC)³`; `S = Σ q·e^{ikx}`; the energy `Σ g·|S|²`,
  `+ 2πM_z²/V`, less each molecule's own three clouds; the field at a site is its slope, and the own clouds' field
  comes off site by site. Dipoles `m` at the seats make the waves `S_m = Σ i(k·m)·e^{ikx}`, whose slope is their
  field, less the own cloud's `−(4.375/RC³)·m`; `M_z` counts them.
- **B7, the answer**, for the whole field and for the near one. The bending, with `T·m = b2·(m·r)·r − b1·m` over the
  seats' pairs, and for the whole field the dipoles' waves:

```
m0 = A·F_0    G0 = T·m0    m1 = A·G0    G1 = T·m1    m2 = A·G1    E = −½Σ (F_0·m0 + m0·G0 + m0·G1)
```
  The seats' slope is that of `−½(u·T·u − m1·T·m1)`, `u = m0 + m1`, pair by pair and wave by wave. The near third:
  `E = Σ_i ½ v_iᵀC v_i − Σ_pairs Σ_ends (½ φᵀC_cc φ + φᵀC_cf f)`, `v_i` what molecule `i` gathers, `φ` and `f` what it
  gathers of contacts and of plain field from the one partner. A contact O···H at `L` weighs `s = e^(−L)` switched off
  from 6 to 8 bohr; `c` is minus its line on the giver's arm, `p`, `nx`, `ny` its line on the taker's `z`, `x`, `y`,
  `e` minus its line on the giver's `y`; Δ is hydrogen 1 less hydrogen 2; `R` two oxygens', `h = e^(−1.4(R−5))` and
  `w = e^(−(R−5))` switched off from 8 to 10; `ux, uy, uz` the partner's oxygen on the axes.

| kind | contacts given, summed or Δ | contacts taken, summed | the partner's oxygen | the field |
|---|---|---|---|---|
| even, 16 | s, sc, sp | s, sc, sp, sp², s·nx², scp | h, w·uz, w·uz², w·ux² | Ez0, Ez1+Ez2−2Ez0, Ex1−Ex2 |
| across, 11 | Δs, Δsc, Δsp | s·nx, s·nx·p, s·nx·c | w·ux, w·ux·uz | Ex0, Ex1+Ex2−2Ex0, Ez1−Ez2 |
| out, 8 | s·e | s·ny, s·ny·p, s·ny·c | w·uy, w·uy·uz | Ey0, Ey1+Ey2−2Ey0 |
| both, 4 | Δ(s·e) | s·nx·ny | w·ux·uy | Ey1−Ey2 |

  `C` is one symmetric square a kind, 248 numbers less choice 3's three. The order within a kind is the head of
  `whole5.rs`.
- **B8, the back pass and the far third.** `P_a = −∂E/∂F_a`, the bending's `m0 + m1 + m2` at the seat less the near
  third's slope; `P` and `S` push each other through the waves as dipoles and charges. Over the pairs of sites
  `v = q_b·P_a − q_a·P_b`, and the push on `a` is `b1·v − b2·(v·r)·r`, minus it on `b`, `b1` and `b2` those of B5. The
  charges' own push is the field on them. The axes' slopes are gathered a molecule and turned to the atoms. The far
  third is `C9·(1 + 3·cos·cos·cos)/(r₁r₂r₃)³·f(r₁)f(r₂)f(r₃)` over the seats under 14 bohr, `C9 = ¾·ᾱ·C6'`, `ᾱ` the
  mean bending, `C6' = C6 − 2ᾱμ²` for the bending brings its share of the pull, `f = 1 − e^(−br)·Σ_{0..6}(br)^m/m!`,
  switched off from 12.1 to 14, from a table in `r²` that `u_law` lays. At 14 and past it a look is 0.0.
- **B9, the fits.** A triple's line is its third by second order in the three's own functions (`l_third`) and the
  arms' word, less the bending's third. The far pull's third is past second order and stands beside it. The first pass
  weighs a shell by the size of its lines, the next two by its own error with a row left out; the ridge is the best of
  `1e-5` to `1e-2`. Shells end at a middle side of 2.9, 3.2, 3.6, 4.0, 4.6 and 5.6 Å. A pair's line is its solve and
  its words less the charges, the pull `−C6'/R⁶`, the pair's own bending and `½fᵀC_ff f` of both waters. `y_fit` forms
  it as it stands.
- **B10, the doubt.** `u_watch() → i32` adds the present frame's slopes of the near third's energy, and of its push by
  a spread of 0.4% each way, on the 245 numbers. `u_doubt(p) → f64` is the doubt of the watched energy (`p` 0, kJ/mol)
  or push (1, MPa) under the fit's own inverse. `u_gain(at) → f64` is what a third laid at `at` takes off the sum of
  the two squares, 0.2 kJ/mol and 10 MPa weighing the same, and `u_enter(at)` enters it as solved.
- **B11, the clocks.** `$u_run` takes `wn` and `wf` as the pairs do: `wf` times the whole and `wn − wf` times the
  near. With `wf` 0 the far lines, the waves and the far third are not made. There is no third part, so `w3` moves
  nothing and `o_pick` gives one look of it. The potential is the whole's.
- **B12, the referee** is `water5/whole5.rs` and `water5/fit5u.rs`, whose heads have the order of the operations, the
  lanes and the addresses. `PINS5U_SHAPE.md` has the scripts: S5j's own under laws 3 to 5; law 6 on 120 and 600
  waters, near, whole, weighed, each `off`; 60 pairs and 40 triples; both fits on small maps; the doubt; the refusals.
- **B13, the hosts.** `map5u.mjs` builds the map from S4b's and S4l's lines. `grow5u.mjs` is the loop: form, walk a
  liquid at 300 K, a cold one and ice, watch, take the thirds the doubt names and the wall's least places, solve, read
  the miss, add. Its `--slab` walks a column in a bath, and its `--cold` reads ice at rest from columns of 2 and 5
  cells at five sides. `row5u.mjs` is `row5j.mjs` under law 6, and `press5v.mjs`, `virial` and the rest of `RUNS.md`
  take it by `--law`. No host holds a number of water in the law's way. The one published water stands apart:
  `map5u.mjs --known` lays TIP4P/2005 in the place of every solve, on the same places and with a wall of its own, to a
  file that is no map of the law. It is the control of the walk.

## 5. Done when
| test | green iff |
|---|---|
| U0 bits | the module is its pins at every record; laws 3 to 5 give S5j's records by bits |
| U1 slope | the force and the turning are the energy's slope within 1e-9, near, whole and weighed, by eight places 2^-12 apart |
| U2 the solves | with the field plain, the pass on two waters is the fit's own reading of a pair's line, and on three its reading of the third's, within 1e-9 kJ/mol |
| U3 the reach | with waves to 0.62 the answer moves under 0.03 kJ/mol and 2 MPa, and the charges' push on both columns is within 3 MPa of the gate's own whole sum |
| U4 the wall | the least of a descent at an approach of 0.7, 0.9, 1.1, 1.25 Å is over 40, 40, 30, 10 kJ/mol |
| U5 the walk's own | the thirds of a round, solved after, miss a shell by under 1.5 of its own error, and the mean miss times what a molecule meets is under 0.5 kJ/mol and 30 MPa |
| U6 it stands | forty beats turn back within 1e-6 Å; 12 ps at the pick drift under 8 J/mol a molecule a ps |
| U7 the doubt | `u_doubt` and `u_gain` are the gate's own inverse within 1e-6, and a third taken in takes off what was said |
| U8 the rest | the refusals of `z_law` and codes 11 and 12, a map with no room; no imports; memory's minimum its maximum |

**Planted faults**, one edit each: the own part of the contacts left in; field on field taken off; the seat's square
left in; one round; the bent seats without waves; the small cloud a point; `b3` of the point inside `r_s`; the own
clouds left in the waves; the waves without the answer's; the near less the whole; a damping of 1.2; `C6` for `C6'`;
the weights typed; the push of the doubt by one spread.

## 6. First measurements
| number | before any run | its bar | if it is missed |
|---|---|---|---|
| FU1 a ps of 1,200 molecules at the picked clocks, s | 4.5 to 6; law 5's is 3.55 | 7 | reported as read: near clouds under 12 bohr halve the beat |
| FU2 the liquid at 300 K, 200 ps | 1.00 to 1.04, −39.5 to −42 | it stands | reported as read |
| FU3 at 260, 350, 400 K | 1.03, 0.985, 0.94 | ±0.015 | reported as read |
| FU4 ice at 240 K, 50 ps | 0.92 to 0.94, −45 to −47 | it stands | reported as read |
| FU5 ice at rest | −56 to −59 | lighter than the liquid | reported as read |
| FU6 steam over the liquid at 450 K | 0.5 to 1.5 MPa | a liquid beside it | four times the walk |
| FU7 near thirds by CCSD(T) in the three's functions, by the kernel (`DEEP.md`), less second order and the far third | 0.03 rms | 0.05 | the damping is formed again |

**What is not claimed**, with its size on trial. The nuclei's motion: it takes 0.8 to 1.3% off the density at 300 K
(`COUNTED.md`), and this walk is classical. The triples stand in 41 functions a molecule, and a wider space moves them
by some 0.02 kJ/mol each (`DEEP.md`). No fresh solve is read against the arms' words. The thirds' own doubt: 21 MPa,
0.6% of the density.

## 7. Tasks
1. The referee, its pins, `FarThird.lean`, `WholeWater.lean`. 2. The texts. 3. The gate and its faults. 4. The hosts,
   the map from S4b's and S4l's solves. 5. The rounds, FU1 to FU7. 6. `S5U_RESULTS.md`, the register, the statements.
   7. The units of `RUNS.md` under law 6, the sheet, the cube.
