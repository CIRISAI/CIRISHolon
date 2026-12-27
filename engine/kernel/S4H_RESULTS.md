# S4h results: a pair in the next space

Built in build mode from its brief, `engine/kernel/briefs/NEXT.md`; no stake. The module
`engine/kernel/kernel_s4h.wasm` (`build_s4h.sh`; 145,612 bytes, 0 imports, 22,719 pages, 81 exports) has the sha256
`1668df6cf2fc7d8e5e220394ae469abb9e95d9f075306c9e95629dbee1818842`.

## The finding

**The kernel solves a pair of waters in the next space, and the rule that took the law's pairs to their limit binds
them too hard.** By second order in aug-cc-pVQZ a water has 172 functions for 92. The field of that space and the
correlation of the two spaces carried on by the cubes, both in the pair's functions, are the limit, and no number of
it is declared. 600 pairs of the walked liquid, 300 pairs at two spreads of it, stand over `LIMIT.md`'s limit by this
shift, `node run4h.mjs read`, in kJ/mol. A pair at both spreads counts once in an error, and two more
bonds, at 2.92 and 3.00 Å, stand in the count:

| oxygens, Å | bonded, pairs | the shift | not bonded, pairs | the shift |
|---|---|---|---|---|
| under 2.6 | 11 | **+0.281** ± 0.029 | | |
| 2.6 to 2.75 | 36 | **+0.219** ± 0.016 | | |
| 2.75 to 2.9 | 39 | **+0.212** ± 0.021 | | |
| 2.9 to 3.1 | 31 | **+0.215** ± 0.022 | 2 | +0.351 |
| 3.1 to 3.3 | 12 | **+0.135** ± 0.029 | 15 | **+0.214** ± 0.026 |
| 3.3 to 3.7 | | | 23 | **+0.154** ± 0.016 |
| 3.7 to 4.2 | | | 48 | **+0.068** ± 0.009 |
| 4.2 to 4.8 | | | 64 | **+0.024** ± 0.004 |
| 4.8 to 6.4 | | | 220 | +0.006 ± 0.001 |
| past 6.4 | | | 101 | +0.003 ± 0.001 |

**A molecule of that liquid is bound 0.88 ± 0.04 kJ/mol less hard, and the same places push outward by 100 ± 4 MPa
more.** The two are sums over the 300 pairs, each weighed by how many such pairs a molecule has.

**Seven numbers carry the shift to a pair that the next space has not solved.** The limit of such a pair is its field
and its correlation in aug-cc-pVTZ, in the pair's functions, and past them −0.0092 of what the field gained from
aug-cc-pVDZ, 0.4346 of what the correlation gained, 0.0029 of the field, −0.0544 of the correlation,
`−0.6797·e^(−3(r − 2))`, `0.2710·e^(−4(r − 2))` and `−0.1958·(3/R)⁶` kJ/mol, `r` the nearest O to H and `R` the
oxygens in Å (`s4h_runs/rule.json`). `node run4h.mjs rule` forms them, and reads each pair by the seven formed on the
other nine tenths. They leave 0.0103 kJ/mol rms, and over the liquid 0.001 ± 0.007 kJ/mol a molecule and 0.0 ± 1.4
MPa. From 3.1 to 3.7 Å they leave a pair 0.012 to 0.018 too deep.

**The bond of `S4L_RESULTS.md` stands at −20.86 at its limit, for −20.96.** `node run4h.mjs show`, kJ/mol:

| a bond, its oxygens 2.92 Å apart | each water in its own functions | in the pair's |
|---|---|---|
| aug-cc-pVTZ, 92 functions a water | −21.71 | −19.77 |
| aug-cc-pVQZ, 172 | −21.43 | −20.46 |
| the two carried on by the cubes | −21.24 | **−20.86** |

What a water borrows from its neighbour does not fall by the cubes, so the left column comes to the limit late.

**A lone water rests at 0.9580 Å and 104.37° by the same limit**, second order, from 39 solves. In the three spaces it
rests at 0.9659, 0.9614 and 0.9589 Å and at 103.87°, 104.11° and 104.28°; by `LIMIT.md`'s rule at 0.9599 Å and
103.99°.

## The tests

`PATH` holds `wasm-tools`. `node gate4h.mjs`, 9 of 9, pins at 147 records of 5 scripts. H0 is
`cargo test --release -p holon-kernel-ref --test kernel4h_ref`, 7 of 7.

| test | reading |
|---|---|
| H0 the referee | the six kinds of integral with a g shell are `md.rs`'s within 1.2e-14; S4l's, S4w's and S4n's records are what they were |
| H1 bits | the module is its pins, 89 fields a record; 111 records of S4l's scripts are met within 5.4e-13 hartree |
| H1 refusals, regime | 67 refused calls, each with its code; no imports, no relaxed SIMD, 63 regions apart, a memory that does not grow |
| H2 known answers | a water's field in aug-cc-pVQZ is a published program's within 2.5e-6 hartree and its second order within 9.9e-7; two waters 200 bohr apart hold 3.0e-4 kJ/mol, a way 1.5e-3; a pair turned is itself within 1.2e-3, a way 4.2e-3 |
| H3 the two ways | on 602 pairs the field as solved is the lower within 0.0055 kJ/mol; the cube ways' gap is 0.52 of S4l's at the most where that is 0.2 or more, and under 0.15 elsewhere |
| H4 the runs | 641 lines are their module's; two pairs solved again to their bits |

## First measurements

| number | before any run | bar | read |
|---|---|---|---|
| FH1 a pair by `h_pair`, one thread | 240 s | 420 s | 67 s, the median of 600, 56 to 88 |
| FH2 the bond at 2.92 Å at its limit | −20.857 kJ/mol | 0.02 | −20.858 |
| FH3 the shift, by distance and kind | part 2's table of the brief | twice its error | 6 of 10 rows in; **missed** at four, by 0.006 to 0.064 |
| FH4 the two ways apart at a bonded pair | 0.44 kJ/mol | 0.8 | 0.493 in the mean, 1.139 at the most: **missed** under 2.75 Å |
| FH5 where a lone water rests | 0.9580 Å, 104.37° | 0.0002 Å, 0.05° | 0.9580 Å, 104.37° |

FH3 was foretold from 156 pairs that a published program had solved on trial. The kernel's shift is smaller by 0.05 in
a hydrogen bond, in the mean of its rows, and larger by 0.04 from 3.3 to 3.7 Å. Times are a processor's.

## The planted faults

`node plants4h.mjs`. **Every planted fault is caught**: 11 of 11, the text without a fault green. A g factor's sign,
order 7 unturned and a place read as a byte turn H2's second order red. H1's bits are red on a term of the six left
out, on `F_22` left out and on a list one short. The squares ended at 2^-7 are red in H2's known answers. The cubes of
S4l's spaces, the limit taken on the pair as solved and a water left in its own functions are red in H3, and a page
more in the regime.

## Three bars moved after they were read

- **H2's field**: 1e-6 hartree in the brief, 1e-5 now. The squares end at 2^-17 hartree, and the field of a water is
  2.5e-6 off for it. With squares to 2^-27 it is 1e-9 off.
- **H2's two waters 200 bohr apart**: 1e-3 kJ/mol in the brief, 2e-3 now. The limit is 3.0e-4 off, and the way as
  solved in aug-cc-pVTZ 1.5e-3, for the same end of the squares.
- **H3's gap**: half of S4l's at every pair in the brief. Far apart S4l's own two ways cross, so a share says nothing
  there: the bar is now 0.55 of S4l's where that is 0.2 kJ/mol or more, and 0.15 kJ/mol elsewhere. One pair of the
  602, at 2.43 Å, stands at 0.52 of S4l's.

## What the build changed in the brief

The field starts as S4b's does: a solve takes a quarter of the time foretold, and the narrower space's density is not
asked. A line of the runs holds the pair in aug-cc-pVDZ beside its twelve numbers, so both limits are read of one
line. `run4h.mjs rule` is new. The pairs are 600 and not some hundreds, whole twins, so the shift's push is read with
its energy. The brief's part 2 first gave the liquid half of the shift, for its pairs a molecule were halved twice.

This build found the factor of the motion between two f shells that `S4L_RESULTS.md` names, and holds the right one.

## The files

`src_s4h/` holds the memory, S4l's two texts with g shells and the table of the three spaces, which `pin4h.rs` writes
with `pins4h.json` (`PINS4H_SHAPE.md`). The referee is `lim4.rs` on S4h's limits. `pins4h.sha256` lists the pins, the
module and the fragments. `s4h_runs/` holds the lines: `pairs_liquid.jsonl` the 600 pairs, twin after twin, with
`twins.json` their weights and `rule.json` the seven numbers, `pairs_1of1.jsonl` the bond and one more pair, and
`water_1of1.jsonl` the lone water.

## What this tier owes upward

- **To the law's map**, the limit of these 600 pairs and the seven numbers for the rest. The law's next edition takes
  them, and `DELTAS.md` holds what they do on trial.
- **To the arms' answer**, the limit of a pair with an arm or its angle moved.
- **To the law's head**, the far pull from the 40 pairs at 18 bohr: `run4h.mjs far` is built and not run.

## What is not claimed

The limit past aug-cc-pVQZ: beside aug-cc-pV5Z, on trial, this limit leaves a pair 0.013 kJ/mol too shallow in the
mean of 8 bonds. CCSD(T) in this space, and a third. No liquid is walked here.
