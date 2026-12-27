# S4n results: CCSD(T)'s step of a pair in the wider space

Built in build mode from its brief, `engine/kernel/briefs/NATURAL.md`; no stake. The module
`engine/kernel/kernel_s4n.wasm` (`build_s4n.sh`; 104,455 bytes, 0 imports, 56,623 pages, 84 exports) has the sha256
`682cf5048c3d038b40d495c5368a0f8961ed5321e5d553fd6c631a8c84288d46`.

## The finding

**The kernel solves a pair of waters by CCSD(T) in aug-cc-pVTZ on every one of its 174 empty orbitals, and the two
ways of counting what it adds then meet.** The step is what CCSD(T) adds to second order. One way takes each water in
its own functions, the other in the pair's. Over 12 pairs of the walked liquid the two ways stand 0.047 kJ/mol apart
at the most in aug-cc-pVTZ, and 0.064 to 0.363 in aug-cc-pVDZ. `node run4n.mjs read` and `held` give the table, in
kJ/mol:

| oxygens, Å | aug-cc-pVDZ, as solved, the map's word | in the pair's functions | aug-cc-pVTZ, as solved | in the pair's functions | the step, the middle | the shift |
|---|---|---|---|---|---|---|
| 2.60 | +0.558 | +0.916 | +0.453 | +0.406 | **+0.430** | −0.128 |
| 2.73 | +0.166 | +0.446 | +0.101 | +0.073 | **+0.087** | −0.080 |
| 2.80 | −0.199 | +0.152 | −0.238 | −0.241 | **−0.239** | −0.040 |
| 2.80 | −0.484 | −0.121 | −0.548 | −0.544 | **−0.546** | −0.062 |
| 3.02 | −0.691 | −0.397 | −0.708 | −0.695 | **−0.702** | −0.011 |
| 3.04 | −0.270 | −0.008 | −0.259 | −0.243 | **−0.251** | +0.019 |
| 3.11 | −0.373 | −0.116 | −0.332 | −0.319 | **−0.326** | +0.047 |
| 3.31 | −0.335 | −0.234 | −0.307 | −0.296 | **−0.302** | +0.033 |
| 3.38 | −0.629 | −0.511 | −0.593 | −0.607 | **−0.600** | +0.029 |
| 3.67 | −0.167 | −0.090 | −0.164 | −0.160 | **−0.162** | +0.005 |
| 3.75 | −0.176 | −0.112 | −0.177 | −0.182 | **−0.179** | −0.003 |
| 3.93 | −0.458 | −0.311 | −0.367 | −0.356 | **−0.362** | +0.096 |

**The map's word binds by 0.128 kJ/mol too little at 2.60 Å and by 0.096 too much at 3.93 Å, 0.059 rms over the 12.**
The law's map holds the first column. The shift is the step less it: under 2.9 Å a pair is bound harder, past 3 Å less
hard. `LIMIT.md`, choice 4, took the first column on the word of two pairs, and the shift is what that choice cost.

**156 more pairs of the liquid carry the shift to every distance, and three numbers hold it to 0.025 kJ/mol.** Over
the 168 the two ways stand 0.058 apart at the most. `node run4n.mjs read` gives the middle columns, with `--held` and
the two held files, and `node run4n.mjs rule --held s4n_runs/held_deep.json` the last, in kJ/mol:

| oxygens, Å | pairs | the step | the shift | its error | left by the three numbers, of the 156 |
|---|---|---|---|---|---|
| under 2.6 | 12 | +0.226 | **−0.185** | 0.016 | −0.010 ± 0.013 |
| 2.6 to 2.75 | 22 | +0.051 | **−0.094** | 0.012 | +0.011 ± 0.007 |
| 2.75 to 2.9 | 22 | −0.215 | **−0.032** | 0.006 | +0.011 ± 0.006 |
| 2.9 to 3.1 | 22 | −0.456 | **−0.001** | 0.005 | −0.006 ± 0.005 |
| 3.1 to 3.35 | 18 | −0.345 | **+0.019** | 0.008 | −0.013 ± 0.006 |
| 3.35 to 3.7 | 22 | −0.263 | **+0.012** | 0.005 | −0.015 ± 0.005 |
| 3.7 to 4.2 | 22 | −0.169 | **+0.032** | 0.008 | +0.004 ± 0.004 |
| 4.2 to 4.8 | 16 | −0.047 | **+0.014** | 0.007 | 0.000 ± 0.003 |
| 4.8 to 5.6 | 8 | −0.030 | **+0.011** | 0.004 | +0.001 ± 0.003 |
| 5.6 to 7.4 | 4 | −0.007 | **+0.002** | 0.001 | −0.001 ± 0.001 |

The three numbers stand on solves that the map's pairs already have. They are −0.112 of what each water borrows in
aug-cc-pVTZ, 0.141 of what the correlation gains from aug-cc-pVDZ, and −0.084 of the step there as solved. Each pair
is read with the three formed on the other 155, and 0.0251 rms are left of 0.0724.

**A cut on the orbitals takes as much as the wider space brings.** Over 2^-17 of an electron stand 128 to 129 of the
174 empty orbitals, and the step on them alone is 0.030 to 0.102 kJ/mol off. `d_bar` lays such a bar, for readings;
`node run4n.mjs cut` prints them:

| oxygens, Å | orbitals over `2^-17` | the step less the one on all 174 | over `2^-18` | the step less |
|---|---|---|---|---|
| 2.73 | 129 | +0.102 | 143 | +0.057 |
| 2.80 | 128 | +0.093 | 142 | +0.053 |
| 3.93 | 128 | +0.030 | 142 | +0.012 |

In aug-cc-pVDZ the bar at 2^-17 moves the same three by 0.002, 0.005 and 0.021 (`held --bar 17`). A bar that is tried
in the narrower space alone says nothing of the wider one.

## The tests

`PATH` holds `wasm-tools`. `node gate4n.mjs`, 8 of 8, pins at 152 records of 7 scripts. N0 is
`cargo test --release -p holon-kernel-ref --test kernel4n_ref`, 5 of 5.

| test | reading, kJ/mol where no unit stands |
|---|---|
| N0 the referee | S4l's, S4w's and S4b's records are what they were; the kept orbitals are orthonormal within 3.6e-13; the electrons kept and left out are second order's own within 2.8e-17 |
| N1 bits | the module is its pins, 114 fields a record; S4l's pins hold at 250 records of 9 scripts |
| N1 refusals, regime | 7 refused calls, each with its code; no imports, no relaxed SIMD, 119 regions apart, a memory that does not grow |
| N2 two ways | the bond 1.7e-3 at the most, its triples 1.5e-4; two H2 1.1e-3 at the most; bar 2e-3 a part |
| N3 known answers | two waters 200 bohr apart hold a step of 7.1e-7; their sides exchanged 7.0e-4 off, bar 1e-3, and a way 1.4e-3, bar 2e-3; turned 3.5e-4 off, bar 5e-3 |
| N4 the gap | half of what the two ways stand apart: 0.0166 at the most in 144 pairs from 2.7 Å, bar 0.02; 0.0290 in 24 under it, bar 0.04 |
| N5 the runs | 174 lines are their module's; two pairs solved again to their bits |

## First measurements

| number | before any run | bar | read |
|---|---|---|---|
| FN1 a pair by `d_pair`, the median of five processes | 350 s | 500 s | 331 s, 315 to 335 |
| FN2 the bond at 2.80 Å | −0.239 kJ/mol | 0.01 | −0.239 |
| FN3 the shift, by shell | −0.08 to 2.75 Å, −0.05 to 2.9, +0.01 to 3.1, +0.04 to 3.4, +0.05 to 3.7, +0.07 to 4.2 | twice its error | −0.126, −0.032, −0.001, +0.018, +0.011, +0.032: **missed** at each |
| FN4 a function for the shift, each pair left out | 0.02 kJ/mol | 0.04 | 0.025 rms over 156 pairs |
| FN5 half the two ways' gap | 0.03 at the most | 0.05 | 0.029 at the most |

FN2 and FN3 were foretold from eight pairs that a published program had solved on trial. The kernel's own eight are
within 0.002 of them. **Eight pairs were too few to foretell FN3**: over 168 the shift is deeper than foretold under
2.75 Å and less than half as large from 3.1 to 4.2. Times are a processor's, on 4 processors under other work at a
load of 4 to 5.

## The planted faults

`node plants4n.mjs`. **Every planted fault is caught**: 12 of 12, the text without a fault green. N1's bits are red on
ten; N2 and N3 as well on orbitals unturned, a column turned on one side and the mirror left out, N3 on a water in its
own functions. The codes are red on a limit one short, the regime on a region moved and on a page more.

## What the build changed in the brief

The first build kept the orbitals over `2^-17` alone, and its own gate read N4 red: that bar cost what the shift is.
Two smarter cuts failed on trial, and the brief was laid anew with every orbital kept. N4 is now the gap of the two
ways, and the bar stands as `d_bar`. `run4n.mjs held` is new: it solves the map's own word by this module.

The gate first held a pair's two ways to the step's bar in N3, and read the exchange red. The step moves by 0.0007
kJ/mol and its way as solved by 0.0014, for there a water alone and the pair stand on columns of their own. The
brief's bar is the step's, and a way now has N2's, 2e-3.

## The files

`97n_natural4.wat` of `src_s4n/` is new, and `nat4.rs` is its referee. `pin4n.rs` writes `pins4n.json`
(`PINS4N_SHAPE.md`), and `pins4n.sha256` lists the pins, the modules and the fragments. `s4n_runs/` holds the lines:
`pairs_1of1.jsonl` the first 12, `pairs_deep.jsonl` the 156, and `held.json` and `held_deep.json` the map's words.

## What this tier owes upward

- **To the law's map**, the shift of every row by the three numbers, beside its limit's: the law's next edition takes
  it. From 3.1 to 3.7 Å the three numbers leave 0.014 of it.
- **The costs** by five processes on a quiet machine, and a test that meets code 13.

## What is not claimed

The step past aug-cc-pVTZ, quadruples and a third's step in the wider space. No liquid is walked here. The module
holds the factor of the motion between two f shells that `S4L_RESULTS.md` names, and the step's share of it is not
sized.
