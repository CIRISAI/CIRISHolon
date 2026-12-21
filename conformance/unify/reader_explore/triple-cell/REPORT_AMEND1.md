# triple-cell, rerun on the amended family (SPEC_READER amendment 1)

Made under `engine/kernel/SPEC_READER_AMEND1.md` (commit `baa0639e`), item 2.2: the pulse of PAIR_B falls after sub-steps 2, 3, 7, 8, 12 and 13 of the beat (Lean's `pairB`, the face middles), PAIR_A after 1, 4, 6, 9, 11 and 14 (the edge middles). Before the amendment the pulses fell one sub-step later: PAIR_B after 3, 4, 8, 9, 13 and 14, PAIR_A after 2, 5, 7, 10, 12 and 15. Instrument: `engine/kernel/kernel_walkers_simd.wasm` `40908bcd...` (before: `474fa987...`) through `engine/kernel/walkers.mjs` `d3b29aa5...` (before: `91c78695...`), as they stand uncommitted in the worktree, and the explorer's host copied to `tri_places_amend.mjs`. `REPORT.md` and every `out_*.txt` without the suffix stay the record of the old places.

## The finding, before and after

Regime of every row unless it says otherwise: N = 3, relative coordinates, even sector, total momentum zero, all three walkers started at one site, PAIR_B, theta = pi/24, q = -1/3, L = 16 (beat 1 is the same on L = 16, 20 and 24 to every printed digit, before and after).

| quantity | old places | Lean's places | contact off (both) |
|---|---|---|---|
| three-coincidence weight after beat 1, q32 | 2.6313e-3 | 2.3297e-3 | 2.3542e-3 |
| the same, q12a and q12s | 2.0857e-5 | 1.6027e-5 | 1.2317e-5 |
| the same, w32 | 2.8951e-3 | 2.4062e-3 | 2.3542e-3 |
| ratio on/off of the three-coincidence, q32, beats 1, 2, 3 (L = 24) | 1.1177, 0.9374, 0.9299 | 0.9896, 0.9761, 0.9476 | 1 |
| ratio on/off, q12a, beats 1, 2, 3 (L = 24) | 1.6934, 0.9994, 0.9783 | 1.3012, 0.9991, 0.9755 | 1 |
| alike pair's coincidence after beat 1, q32 | 3.0000e-2 | 2.9181e-2 | 2.9427e-2 |
| the first pulse | after sub-step 3 | after sub-step 2 | |
| three-coincidence after sub-steps 1, 2, 3, q32 (hop-level) | 5.0000e-1, 1.2500e-1, 3.1250e-2 | 5.0000e-1, 1.2500e-1, 2.8592e-2 | 5.0000e-1, 1.2500e-1, 3.1250e-2 |
| G-TR4's R(q0), N = 2, L = 8, T = 1 (TAGGED-RETURN-1) | 8.79615370829812e-4 | 8.6583617850843897e-4 | |

The answer of `REPORT.md` stands on Lean's places: no typed sector of three walkers holds together. More than 99.7 % of the weight leaves the three-coincidence in one beat in every sector and setting, on and off. With the pulses at the face middles the contact lowers the q32 three-coincidence already at beat 1 (on/off 0.9896), where at the old places it raised it (1.1177). Every contact-off number is the same to the byte: no pulse falls in a free walk.

## 1. Gate: the copied host against `walkers.mjs`

`out_gate_places_amend.txt` (`gate_places_amend.mjs`, both at the amended places): the scratch host equals `walkers.mjs` to 6.29e-18 (N = 3, L = 3 full), 3.90e-18 (L = 12 even relative, 1 and 2 workers), 4.23e-18 (L = 6 relative full), 7.63e-17 (N = 2, L = 8 relative even), 7.37e-18 with a link on walker 0; reversal 4.34e-18 to 8.33e-17. Before: 6.29e-18, 3.69e-18, 3.58e-18, 8.33e-17, 6.94e-18. The per-pair table (alike 2/3, unlike -1/3) differs from the one-q state by 1.06e-3 after one beat (before 1.41e-3), norm 1.000000000000000, reversal 4.77e-18. These differences are the host's Taylor-series tables against the kernel's eigenphases; with `walkers.mjs`'s own tables the hop-by-hop path is byte-equal (section 5, G-TC1).

The banked scripts run as they are: `node gate.mjs` stops at `tri.mjs` line 122, "walker kernel digest mismatch" (`out_gate_asis_places_amend.txt`): `tri.mjs` pins `474fa987...` (line 13) and reads `rs_hit(., h)` after hop h (line 137). Hence the copy: `tri_places_amend.mjs` pins `40908bcd...` and reads `rs_hit(., h + 1)` after hop h, which is the pulse after h + 1 sub-steps in the mask's own count. It adds two options used only by the stake replays: `hitFn(step, inv)` to place a planted schedule, and `kernelTables` to write the contact tables as `walkers.mjs` writes them (its `block` and `prepare`, copied). `bind`, `free1`, `gate`, `hop`, `longavg`, `pair2` and `thirds` run from `*_places_amend.mjs` copies that differ from the banked scripts in their import line alone.

## 2. Binding, three walkers

`out_bind_L24_B_places_amend.txt` (L = 24, side 12 cells), on / off:

| beat | sector | three-coincidence | pair odd-alike | pair alike | r02^2 cells^2 | mean angle at odd walker | weight in [100,110) |
|---|---|---|---|---|---|---|---|
| 1 | q32 | 2.3297e-3 / 2.3542e-3 | 2.9181e-2 / 2.9427e-2 | 2.9181e-2 / 2.9427e-2 | 9.175 / 9.154 | 58.42 / 58.41 | 0.0402 / 0.0403 |
| 2 | q32 | 6.3345e-3 / 6.4892e-3 | 4.9759e-2 / 5.0337e-2 | 4.9759e-2 / 5.0337e-2 | 18.414 / 18.364 | 65.92 / 65.84 | |
| 3 | q32 | 4.4911e-4 / 4.7393e-4 | 6.6285e-3 / 6.6912e-3 | 6.6285e-3 / 6.6912e-3 | 27.032 / 26.980 | 75.77 / 75.70 | 0.0652 / 0.0652 |
| 1 | q12a | 1.6027e-5 / 1.2317e-5 | 2.7400e-2 / 2.7540e-2 | 2.1809e-2 / 2.1882e-2 | 9.251 / 9.242 | 59.60 / 59.64 | 0.0415 / 0.0414 |
| 2 | q12a | 7.5807e-3 / 7.5874e-3 | | 4.8930e-2 / 4.8954e-2 | 18.454 / 18.438 | 66.53 / 66.52 | |
| 3 | q12a | 5.9366e-4 / 6.0859e-4 | 6.4267e-3 / 6.4590e-3 | 5.7276e-3 / 5.7624e-3 | 27.049 / 27.036 | 76.32 / 76.33 | 0.0666 / 0.0666 |

Old-place values of the same rows: `REPORT.md` section 2. The angle histogram at beat 3 is the same on and off to three decimals. Norm 1.000000000000 in every row; the swap of walkers 0 and 1 ends at +1.000000000000 (q32, w32, q12s) and -1.000000000000 (q12a), on and off, in every file.

Other boxes (`out_bind_L12_B_places_amend.txt`, `out_bind_L16_B_places_amend.txt`, `out_bind_L20_B_places_amend.txt`), three-coincidence on, old -> Lean's:
- L = 12, beat 1 (the first beat wraps; off 2.1762e-3, 4.2402e-5): q32 2.4429e-3 -> 2.1543e-3; w32 2.6916e-3 -> 2.2306e-3; q12s and q12a 5.5543e-5 -> 4.8649e-5.
- L = 16, beat 8, q32: 3.5154e-4 -> 3.2698e-4 (off 3.4666e-4).
- From beat 3 on, these boxes are filled and on and off move together, as before.

Settings at L = 16, beat 1, three-coincidence on (`out_bind_L16_variants_places_amend.txt`; off 2.3542e-3 for q32 and 1.2317e-5 for q12s and q12a), old -> Lean's:

| setting | q32 | q12s | q12a |
|---|---|---|---|
| PAIR_B, q = -1/3 | 2.6313e-3 -> 2.3297e-3 | 2.0857e-5 -> 1.6027e-5 | 2.0857e-5 -> 1.6027e-5 |
| PAIR_A, q = -1/3 | 2.2619e-3 -> 2.3418e-3 | 4.3381e-5 -> 8.0164e-6 | 4.3381e-5 -> 8.0164e-6 |
| STEP, q = -1/3 | 2.3623e-3 -> 2.3623e-3 | 5.1815e-5 -> 5.1815e-5 | 5.1815e-5 -> 5.1815e-5 |
| PAIR_B, q = 0 | 2.3542e-3 -> 2.3542e-3 | 1.2317e-5 -> 1.2317e-5 | 1.2317e-5 -> 1.2317e-5 |
| PAIR_B, q = 2/3 | 2.0581e-3 -> 2.1177e-3 | 1.2348e-5 -> 8.2775e-6 | 1.2348e-5 -> 8.2775e-6 |
| PAIR_B, alike 2/3, unlike -1/3 | 2.3057e-3 -> 2.3020e-3 | 1.3884e-5 -> 1.0227e-5 | 2.0864e-5 -> 1.6046e-5 |
| PAIR_B, alike -1/3, unlike 2/3 | 2.1190e-3 -> 2.2296e-3 | 1.7074e-5 -> 1.2843e-5 | 1.2348e-5 -> 8.2990e-6 |
| PAIR_B, alike 1/9, unlike -2/9 | 2.4308e-3 -> 2.3513e-3 | 1.2842e-5 -> 1.2352e-5 | 1.7448e-5 -> 1.4691e-5 |
| PAIR_B, alike 4/9, unlike -2/9 | 2.3323e-3 -> 2.3308e-3 | 1.1708e-5 -> 1.0644e-5 | 1.7450e-5 -> 1.4695e-5 |

STEP (a pulse after every sub-step) has no places to move and is identical to the byte, which checks the copy. q32 at q = 0 still equals the free run in every printed digit.

Theta controls, L = 16, beat 1, three-coincidence on (`out_bind_L16_theta_controls_places_amend.txt`), old -> Lean's: six times pi/24, q32 4.9063e-3 -> 1.2063e-3, q12a 1.1234e-4 -> 3.9029e-5; twenty-four times, q32 6.1982e-4 -> 5.7166e-4, q12a 1.8709e-4 -> 6.0543e-5.

## 3. Hop by hop, two walkers, the time average, thirds

Hop-level first beat, L = 16 (`out_hop_L16_places_amend.txt`), q32 on / off after sub-steps 1 to 5: 5.0000e-1 / 5.0000e-1, 1.2500e-1 / 1.2500e-1, 2.8592e-2 / 3.1250e-2, 7.3450e-3 / 7.8125e-3, 1.8362e-3 / 1.9531e-3; at sub-step 15, 2.3297e-3 / 2.3542e-3. The pulses after sub-steps 2 and 3 lower the weight at once. q12a: 0 / 0 after sub-steps 1 to 4, and the alike pair's coincidence 0.0000e+0 after sub-step 1, as before. `out_hop_L16_SA_places_amend.txt`: STEP equals the old file to the byte (q32 and q12a); PAIR_A at its edge middles reads 5.0000e-1, 1.1437e-1, 2.8592e-2, 7.1479e-3, 1.8362e-3 after sub-steps 1 to 5 (old places: 5.0000e-1, 1.2500e-1, 2.8592e-2, 7.1876e-3, 2.2151e-3).

Two walkers, L = 144, 11 beats (`out_pair2_L144_B_places_amend.txt`): the singlet's coincidence on/off lies in 0.9991 to 1.0007 (old 1.0000 to 1.0107), 2.1294e-2 / 2.1311e-2 at beat 11; triplet M_n = 1 in 0.9483 to 0.9988 (old 0.9238 to 0.9809); triplet M_n = 0 in 0.7544 to 0.9910 (old 0.8263 to 0.9974). Mean squared separation at beat 11, on / off: 349.482 / 349.491, 344.198 / 344.129, 344.573 / 344.129 cells^2. Off columns identical.

Time averages (`out_longavg_places_amend.txt`), triple on / off: L = 12, beats 20 to 60: q32 2.7116e-3 / 3.2947e-3 (old on 2.5537e-3), q12a and q12s 2.7282e-3 / 3.1461e-3 (old 2.6246e-3); L = 16, beats 12 to 30: q32 1.9611e-2 / 2.0558e-2 (old 1.9439e-2), q12a 1.9959e-2 / 2.0494e-2 (old 1.9841e-2). On stays below off in all five runs.

Free reference (`out_free1_L240_places_amend.txt`, N = 1, L = 240, 19 beats): identical to `out_free1_L240.txt` row for row; the banked file ends with a shell timing the rerun does not print.

Thirds (`out_thirds_L3_places_amend.txt`, `out_thirds_L5_places_amend.txt`): every contact-off row is identical. The banked script prints one line the banked outputs lack (per-walker shares; `out_thirds_perwalker.txt` holds it for L = 5 and is reproduced), and the L = 3 link row's z_link prints 0.000000000000 where the banked file has -0.000000000000. With the contact on, the triple's frame shares leave 1/3 by -3.991e-4, -1.966e-5, +4.187e-4 at L = 3 (old -4.075e-4, -5.827e-6, +4.134e-4) and by -1.697e-5, +7.147e-6, +9.821e-6 at L = 5 (old -2.168e-5, +1.315e-6, +2.037e-5). Exact thirds still belong to free waves.

## 4. Hand-over to TRIPLE-CELL-1 (draft 3, its owners)

`stakes_tc_places_amend.mjs` -> `out_stakes_tc_places_amend.txt`. N = 3, even class, relative coordinates, theta = pi/24, q = -1/3; rows at 17 significant digits. No run in d32 with the walk, no run at a negative angle, no point of the reserve (the stake's section 9).

- **G-TC1** (L = 12, 1 beat, seeded random state: LCG seed 7, 746,496 doubles, none zero). The hop-by-hop path with `walkers.mjs`'s tables against `walkers.mjs` `beat()`, both at Lean's places: 0 of 5,971,968 bytes differ, norm 1.0000000000000060. The plant as written, "the pulse taken before the hop it follows", is the amended schedule itself: it lands at 0 bytes, so the gate cannot convict it. Two replacements, landed: the pulse one sub-step late (the old places) at 4,881,630 bytes, largest component 5.696e-4; one sub-step early (after sub-steps 1, 2, 6, 7, 11, 12) at 4,883,339 bytes, 4.202e-4. With the explorer host's Taylor tables the path differs at 660,929 bytes, by at most 2.602e-18: a table difference, not a place difference.
- **G-TC2** (q12a, L = 12, 2 beats out and 2 back through `walkers.mjs`): largest component error 5.551e-17. The plant as written, hop 13's pulse left out of both inverse beats, lands at 5.551e-17: no PAIR_B pulse follows hop 13 any longer (the pulse after hop 13 reads bit 14 of 0x318c, which is 0). The amended last pulse (after 13 sub-steps, hop 12) left out of both inverse beats lands at 5.334e-4, of one at 2.126e-4. Seen on this box at beat 1 (section 2): q12a 4.8649e-5 on, 4.2402e-5 off; q32 2.1543e-3, 2.1762e-3.
- **G-TC3** (q12a, L = 12, beat 1): at (theta, -1/3) W3 = 4.8649075487467651e-5, alike pair 2.1941873276087057e-2. The plant at (theta, +1/3): W3 = 3.6760262719689801e-5, alike pair 2.2039854610939623e-2; it lands at 1.1888812767777850e-5 in W3 (old 2.1150e-5). The image run at -theta was not made: the stake makes its one negative-angle run after its freeze.
- **G-TC4** (q32, L = 16, beat 1, `walkers.mjs`): W3 = 2.3297125135813375e-3 on (old 2.63128894699568e-3) and 2.3542148992419247e-3 off (unchanged); the alike pair's coincidence 2.9180525937302308e-2 on (old 2.99997322672823e-2) and 2.9426654179890991e-2 off. The hop-by-hop host reads the on value to 0. The plant PAIR_A, at its edge middles: W3 = 2.3418168731295388e-3, 1.2104359548201302e-5 from the replay (old landing 3.6937e-4). Control on the rebuilt binary at the old places: PAIR_B 2.6312889469956835e-3 and PAIR_A 2.2619200689668897e-3, the stake's values to the last digit.
- **G-TC8**: (a) the d32 start's expectation of sigma . n is -0.99999999999999989, -0.99999999999999989, -1.0000000000000000 on walkers 0, 1, 2, norm 0.99999999999999989; the planted z-down start -0.57735026918962584 on each walker. The plant with the contact off (L = 16, beat 1) reads W3 = 3.1883427873253822e-3 and the alike pair 3.0077397823333740e-2, 8.3412788808345751e-4 and 6.5074364344274924e-4 from q32 off: the stake's values, unchanged. (b) was not made: d32 with the contact off at L = 16, beat 1, is one of the two staked runs.
- **The q32 curve** F(t) = W3(q32, on) - W3(q32, off), L = 16, beat 1, theta q = t pi/72, at the record's seen points (old -> Lean's): F(-24) -1.7344e-3 -> -1.7825583765894932e-3; F(-6) +2.5521e-3 -> -1.1479622900681776e-3; F(-1) +2.7710e-4 -> -2.4502385660587263e-5; F(0) 0 -> 0; F(+2) -2.9610e-4 -> -2.3654958277407896e-4. The section-6 interpolants, as arithmetic on these rows: chord through 0 and 2, F(+1) = -1.183e-4, m = 4.827, W3 = 2.236e-3; quadratic through -1, 0, 2, -7.068e-5, m = 2.885, W3 = 2.284e-3; cubic through -6, -1, 0, 2, -6.713e-5, m = 2.740, W3 = 2.287e-3; quartic through all five, -6.710e-5, m = 2.739, W3 = 2.287e-3.
- What the numbers do to the draft's text, for its owners: the denominator D of MIRROR and G-TC6 is now -2.4502e-5 (old +2.771e-4), 11.3 times smaller and of the other sign. G-TC6's derivation, m moved by at most 2 eps (1 + |m|) / |D|, gives 2.04e-6 at eps = 1e-11 and |m| = 1.5, and 3.05e-6 at m = 2.74, above MIRROR's margin 1e-6. Every interpolant puts m between 2.739 and 4.827, in SAME's region (m >= 0.5), where draft 3 forecast MIRROR (-0.786 to -0.534). CELL's interpolated reads (2.236e-3 to 2.287e-3) stay in DISSOLVES (edge 0.0485). The carrier's sentence "The first pulse comes after sub-step 3" reads, at Lean's places, after sub-step 2, at `CubeWalk` pos 2 = (1,1,0) and pos 3 = (1,1,2), both face middles.

## 5. Hand-over to TAGGED-RETURN-1 (draft 3, its owners)

`stakes_tr_places_amend.mjs` -> `out_stakes_tr_places_amend.txt`. N = 2, even class, full coordinates, L = 8 (V_class = 64), T = 1, q = -1/3, theta = pi/24, the tagged spin and the read along x, every chi (128 partner states); out with the contact on, back by the free inverse on a theta = 0 copy.

| read | old places (stake and mend 1) | Lean's places |
|---|---|---|
| R(q0) | 8.79615370829812e-4 | 8.6583617850843897e-4 |
| R(y1) | 8.81073211922101e-4 | 8.6480295323276835e-4 |
| R(y2) | 8.83219857374717e-4 | 8.6688116892230660e-4 |
| R(z1) | 8.42649630925951e-4 | 8.5943826504952803e-4 |
| R(x1) | 7.30104770037099e-4 | 7.1260236973147428e-4 |
| g = R(q0) V_class / T | 0.0562953837331079 | 0.055413515424540094 |
| E_1(q0), E_1(y1) | 4.51352413201951e-5, 4.73580684463407e-5 | 1.1540715121873444e-5, 1.1510200984580956e-5 |
| 1 - (E_self + E_1), q0 and y1 | 8.34480129508375e-4, 8.33715143475300e-4 | 8.5429546338656548e-4, 8.5329275224818742e-4 |
| plant PAIR_A, R(q0) | 9.3646003e-4 (landing 5.684e-5) | 9.9099469305730103e-4 (landing 1.2515851454886207e-4) |

The replay moves by -1.3779192321373025e-5, past G-TR4's `1e-10`. The joint out-and-back error is 1.110e-16. The hop-by-hop host reads the replay to 0. Controls on the rebuilt binary at the old places: PAIR_B 8.7961537082981156e-4 (4.3e-19 from the stake's value) and PAIR_A 9.3646003027780811e-4. 1 - (E_self + E_1) is the summed field's read, not G-TR7's one-pass E_pair; C_b was not computed. The stake's `keep` values (one pulse, no walk) do not move.

g at T = 1 (`out_tr_g1_N2_L*_places_amend.json`, `../shear-exact/shear.mjs echo 2 L 1`, the banked runs' modes, samples, seeds and workers), old -> Lean's: L = 4 (exact) 0.0673 -> 0.1102; L = 6 (exact) 0.0611 -> 0.0575; L = 8 (exact) 0.0563 -> 0.0554; L = 10 (16 samples) 0.0554 +- 0.0013 -> 0.0561 +- 0.0012; L = 12 (16 samples) 0.0573 +- 0.0015 -> 0.0549 +- 0.0011; L = 16 (8 samples) 0.0555 +- 0.0018 -> 0.0549 +- 0.0016; L = 20 (4 samples) 0.0547 +- 0.0010 -> 0.0537 +- 0.0020. R(y1)/R(q0): 1.0743, 1.0149, 1.0017, 1.0028, 0.9998, 1.0006, 1.0018 -> 1.0120, 1.0113, 0.9988, 1.0026, 1.0014, 1.0002, 1.0002. The bracket of RATE and WAVE at L = 14 is now L = 12 and L = 16 at 0.0549 and 0.0549, ratios 1.0014 and 1.0002. These are the explorer's runs repeated at T = 1 alone; the sampled rows use the same samples as the banked ones. Group 4's rerun of `shear-exact` (`../shear-exact/out_places_amend/`, its own T lists) reads the same T = 1 losses: R = 8.6583617850866101e-4 at L = 8 (2.2e-16 from this file), 1.3775618976447523e-2 at L = 4 and 2.5399287276295368e-4 at L = 12.

## Files and cost

New files in this directory, none committed: `REPORT_AMEND1.md`; `tri_places_amend.mjs` and the seven `*_places_amend.mjs` copies; `stakes_tc_places_amend.mjs`, `stakes_tr_places_amend.mjs`; outputs `out_gate_places_amend.txt`, `out_gate_asis_places_amend.txt`, `out_bind_{L12_B,L16_B,L20_B,L24_B,L16_variants,L16_theta_controls}_places_amend.txt`, `out_hop_L16_places_amend.txt`, `out_hop_L16_SA_places_amend.txt`, `out_pair2_L144_B_places_amend.txt`, `out_free1_L240_places_amend.txt`, `out_thirds_L3_places_amend.txt`, `out_thirds_L5_places_amend.txt`, `out_longavg_places_amend.txt`, `out_stakes_tc_places_amend.txt`, `out_stakes_tr_places_amend.txt`, `out_tr_g1_N2_L{4,6,8}_enum_places_amend.json`, `out_tr_g1_N2_L{10,12,16,20}_phase_places_amend.json`, `out_timings_places_amend.txt` (every run's wall time with the load average at its start and end). Under nice -n 19, one job at a time, 2 workers for the bind and time-average runs, on a shared 4-core machine whose load average was 3.2 to 9.6 during the runs: L = 24, two sectors, three beats on and off, 110.0 s (load 8.09 at start); L = 16, four sectors, eight beats, 70.3 s (load 7.65); the TRIPLE-CELL-1 replays 17.9 s (load 3.41); G-TR4's five paths 17 s (load 3.36).
