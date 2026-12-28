# S4g results: the electrons' lag behind the nuclei

Built in build mode from its brief, `engine/kernel/briefs/LAG.md`, Brief 37; no stake. One module with 0 imports:

| module | built by | bytes | pages | exports | sha256 |
|---|---|---|---|---|---|
| `kernel_s4g.wasm` | `build_s4g.sh` | 87,585 | 12,710 | 98 | `05517e7d56c52c630a7694f8d04f75766dec225cf0ce10580f658f09677b0825` |

The regime of every number here: the mean field, with no part past it; aug-cc-pVDZ unless a line names
aug-cc-pVTZ; the count's masses, 1, 2 and 16 u; a nucleus moved `2^-7` bohr to each side; the squares' bar `2^-17`
hartree; a place without charge moved with the mass of the nucleus that stands there. Every water of the pairs, the
triples and the walks has the liquid's shape, arms of 0.9665 Å at 103.94°. The gate's lone water has S4e's shape,
arms of 1.0285 Å at 96.76°.

## The finding

**The electrons' lag binds the liquid by 0.119 kJ/mol a molecule and ice by 0.147, and it halves with deuterium.**
A moving nucleus drags its electrons. To first order the cost is the sum over the nuclei of the square of the
state's slope over twice the mass. The kernel moves each nucleus to each side along each axis, solves the mean field
at both places, and reads the slope's square from the determinant of the filled orbitals' overlap between them. A
lone water costs 7.0757 kJ/mol at the gate's shape and 7.0874 at the liquid's, and 6.5929 and 6.5973 with deuterium.
Two waters cost less than twice that, and the difference is the pair's part. What three waters add to their pairs is
3.2% of the pairs' sum at the most.

| heard on law 7's walked places, kJ/mol a molecule | hydrogen | deuterium |
|---|---|---|
| the liquid, a bath of 300 K, 1.017 g/cm³ where nothing pushes | −0.119 ± 0.005 | −0.058 ± 0.002 |
| ice, a bath of 240 K, 0.944 g/cm³ | −0.147 ± 0.004 | −0.071 ± 0.002 |
| ice over the liquid | 1.24 | 1.23 |
| the liquid's slope in the logarithm of its density, kJ/mol | −0.050 ± 0.004 | −0.023 ± 0.002 |
| the liquid's push, MPa, toward a denser liquid | −2.9 ± 0.2 | −1.3 ± 0.1 |
| ice's push, MPa | −0.7 ± 3.0 | 0.0 ± 1.4 |

The error of a molecule's number is the form's doubt. The walks' own errors are 0.0001 to 0.0010. The slope's
error is the walks'.

## The pair's part

`node run4g.mjs pairs`, `read`. 24 pairs of S4h's liquid list, the oxygens 2.50 to 3.40 Å apart and even in the
distance, each water in the pair's functions, in two spaces:

| the pair's part, kJ/mol | hydrogen | deuterium |
|---|---|---|
| at 2.50 Å, the nearest | −0.0912 | −0.0425 |
| at 2.85 Å | −0.0629 | −0.0311 |
| at 2.93 Å, with no bond between the two | −0.0071 | −0.0028 |
| the mean of the 24, aug-cc-pVDZ | −0.0481 | −0.0232 |
| the mean of the 24, aug-cc-pVTZ | −0.0486 | −0.0237 |
| the two spaces differ: the mean, the rms, the most | −0.0005, 0.0009, 0.0020 | −0.0004, 0.0006 |
| each water in its own functions, less the above: the mean, the rms | +0.0014, 0.0015 | |

The space's doubt is 1% of the mean. The trial's two pairs stand beside these: −0.063 at 2.83 Å and −0.086 at
2.58 Å. Deuterium's part is 0.484 of hydrogen's and not a half, for the oxygens' squares stay.

The turnings move the part more than the distance does. Two pairs 2.9 Å apart hold −0.052 and −0.007. Past 3.4 Å
the part falls slowly and takes both signs: over 41 pairs from 4 to 5 Å it is 0.0064 rms, and its mean is −0.0012.

## Three waters

`node run4g.mjs triples`. Ten solved triples of law 7's rows, four rings and six bonded chains, each of the seven
parts in the three's functions:

| | the three's own part, kJ/mol | the pairs' sum | the ratio |
|---|---|---|---|
| a ring, sides 2.80, 2.88, 2.82 Å | −0.0014 | −0.1605 | 0.009 |
| a chain, sides 2.77, 2.84, 4.52 Å | −0.0019 | −0.1316 | 0.015 |
| a chain, sides 2.87, 3.26, 6.12 Å | +0.0018 | −0.0576 | −0.032 |
| the most of the ten | 0.0019 | | 0.032 |

**Pairs hold the lag within 10%: the three's own part is 3.2% of the pairs' sum at the most, and under 1.6% on
nine of the ten.** The hearing takes pairs alone.

## The form

`node run4g.mjs fit` writes `s4g_runs/form.json` from 213 pairs of the same list, 2.50 to 7.50 Å, aug-cc-pVDZ.
The pair's part is a sum over the nine site pairs of the two waters. A kind of site pair, oxygen with oxygen,
oxygen with hydrogen, hydrogen with hydrogen, has a falling term `a exp(−k (r − 2 Å))` and a far term `b / r`. The
oxygens' squares and the hydrogens' are formed apart, so a mass weighs them after the forming.

| | rates `k`, 1/Å | strengths `a`, kJ/mol | far `b`, kJ/mol Å | ten folds leave, of an rms |
|---|---|---|---|---|
| the oxygens' squares | 4.250, 3.000, 4.250 | 0.01997, 0.00170, 0.00041 | 0.07164, −0.03582, 0.01791 | 0.00015 of 0.00127 |
| the hydrogens' squares | 6.125, 2.563, 5.438 | 1.1186, −0.0252, −0.0043 | 1.2379, −0.6230, 0.3136 | 0.0027 of 0.0300 |

**The far terms come out as charges.** Their three strengths stand as 4 to −2 to 1 within 1.3%, which is an oxygen
of −2 beside two hydrogens of +1, and nothing in the forming asks for it. The far part of the lag is that of two
bodies without charge, and it falls as the cube of the distance.

By shell of the oxygens' distance the folds leave of the hydrogens' squares, mean and rms: 2.4 to 3.4 Å, 0.00002
and 0.0044 over 63 pairs; 3.4 to 4 Å, −0.0015 and 0.0034 over 13; 4 to 5 Å, 0.0001 and 0.0018 over 41; 5 to 6 Å,
0.0005 and 0.0008 over 45; 6 to 7.5 Å, 0.0001 and 0.0004 over 51. The form's doubt on a molecule is each shell's
count of pairs, halved, times what the folds leave of the shell's mean, the shells together.

## The hearing

`node walk4g.mjs` walks law 7 by `kernel_s5s.wasm` and keeps a frame a ps of 20 ps, after 10 ps at the bath.
`node hear4g.mjs` gives a molecule half of each of its pairs' parts under 7.4 Å, over the middle molecules by height.
The liquid is law 7's own filled box of 1,200 waters, 22.9 Å wide between a floor and a top, at five of its rises.
Ice is a column of 600 with free ends at three sides. A density is the frames' own: the liquid's over the middle
half of the heights, ice's by the rise of its cells.

| place | g/cm³ | hydrogen | deuterium | under 3.4 Å | 3.4 to 5 Å | 5 to 7.4 Å |
|---|---|---|---|---|---|---|
| the liquid, the box of 0.88, which it does not fill | 1.0172 | −0.1187 ± 0.0002 | −0.0578 ± 0.0001 | −0.1058 | −0.0105 | −0.0023 |
| the box of 0.96 | 1.0107 | −0.1189 ± 0.0001 | −0.0579 ± 0.0001 | −0.1064 | −0.0106 | −0.0019 |
| the box of 1.00 | 1.0249 | −0.1193 ± 0.0004 | −0.0580 ± 0.0002 | −0.1065 | −0.0107 | −0.0021 |
| the box of 1.04 | 1.0449 | −0.1206 ± 0.0002 | −0.0587 ± 0.0001 | −0.1076 | −0.0109 | −0.0021 |
| the box of 1.07 | 1.0708 | −0.1214 ± 0.0002 | −0.0590 ± 0.0001 | −0.1083 | −0.0112 | −0.0020 |
| ice, the side 21.7 Å | 0.9519 | −0.1452 ± 0.0010 | −0.0705 ± 0.0005 | −0.1326 | −0.0110 | −0.0016 |
| ice, 21.9 Å | 0.9438 | −0.1468 ± 0.0003 | −0.0713 ± 0.0002 | −0.1344 | −0.0109 | −0.0016 |
| ice, 22.1 Å | 0.9345 | −0.1450 ± 0.0002 | −0.0705 ± 0.0001 | −0.1329 | −0.0107 | −0.0015 |

The errors are those of four blocks of frames, and the shells are hydrogen's. The baths stand at 300 K and 240 K, and
the places some 5 K under them (`RUNS.md`, choice 7). The form's doubt is 0.0047 to 0.0051 on a molecule of the
liquid and 0.0035 to 0.0036 on one of ice. The slope is a line through the five liquids, −0.0499 ± 0.0043 kJ/mol,
and the push is the density in molecules times it, −2.87 ± 0.24 MPa at 1.033 g/cm³. Ice's three sides give −0.014 ±
0.056 kJ/mol and −0.7 ± 3.0 MPa: its lag does not move with its density within the walks' errors.

A box of 240 waters has no room at this width: it is 13.7 Å tall at 1 g/cm³ and the two heads take 20. The boxes
of 0.88 and 0.96 are not filled, and their liquid stands at its own density.

## The gate

`node gate4g.mjs` reads 6 of 6: `S4g kernel gates: 6/6 (120 records)`. With `--no-cost` it leaves the time out and
reads 5 of 5. The module equals the referee's pins at 120 records of eight scripts. G0 is the referee's,
`cargo test --release -p holon-kernel-ref --test kernel4g_ref`, 4 of 4.

| test | bar | reading |
|---|---|---|
| G0 the referee | the overlap of a place with itself is stage 2's within `2^-40`; the older pins stand | 4.4e-16; they stand |
| G1 bits, refusals, regime | the module is its pins at every record; codes 5, 11, 15; no import | 120 of 120 records, 22 fields a record |
| G2 one place | 92 functions with f shells: overlaps and `det` within `2^-40`, 9.1e-13 | 4.4e-16 and 4.2e-13; two orbitals exchanged give −0.977452 |
| G3 the exact answer | H2 moved whole: the axes sum to twice the kinetic energy within `2^-20` of it | 2.191937591 against 2.191937592, 3.4e-10 of it |
| G4 the step | halved, it moves a water's lag by under 0.5% | 0.32% |
| G5 the masses | the gate's own sum by bits; twice the mass halves a term by bits | by bits |
| G6 moved and turned | moved whole within `2^-20`; turned whole within G4's difference | 2.3e-11; 0.002% |
| G7 the sides | a hydrogen pair 200 bohr off adds under `2^-20` of a water's lag | 9.3e-10 |

The kernel's text equalled the referee at its first run. The exact answer is hydrogen's pair and not helium's atom,
which the tables do not hold: a body moved whole carries its electrons, and the squares of the three axes sum to
twice their kinetic energy.

## First measurements

| number | before any run | its bar | read |
|---|---|---|---|
| FG1 the lone water, aug-cc-pVDZ | 7.064 kJ/mol, the trial's | within 1% | 7.0757, 0.17% over: met |
| FG2 a pair's lag, 108 solves, one thread, five processes | 32 s | 64 s | 21.5 s, 21.4 to 22.0: met |
| FG3 the pair's part at 2.8 to 2.9 Å, bonded | −0.063 kJ/mol | none | −0.046 to −0.063 on five of the 24 pairs |
| FG4 three waters' own part | under 10% of the pairs' sum | none | 3.2% at the most: pairs hold it |
| FG5 the liquid at 300 K | −0.12 ± 0.04 kJ/mol a molecule | none | −0.119 ± 0.005: as foretold |
| FG6 ice at 240 K | more than the liquid by a tenth to a third | none | more by 24%: as foretold |

FG1's 0.17% has two known parts. The trial's step is 0.01 bohr and this one is `2^-7`, and one halving moves the
lag by 0.32%. The trial's masses are the measured ones and these are the count's. The shape of the trial's water is
not on record. The gate's water is read here, and at the liquid's shape, `node run4g.mjs show`, the kernel stands
0.33% over the trial. FG2's cost is a processor's on a quiet machine of 4 processors. A pair in aug-cc-pVTZ with its
five parts costs 485 s, and a triple's seven parts in aug-cc-pVDZ 426 s.

## The planted faults

`node plants4g.mjs`. **Every planted fault is caught**: 18 of 18, the text without a fault green.

| faults | red |
|---|---|
| `pa`'s sign; the root left out of `cc`; a page less | G1, G2, G3, G4, G7 |
| a power from another axis | G1, G2, G4, G7 |
| a coefficient of the wrong Gaussian | G1, G2, G3, G4 |
| the kept orbitals from the solve in hand | G1, G2, G4 |
| the first power's count; an exchange that keeps its sign | G1, G2 |
| the second place at `x0 + h` | G1, G3, G4 |
| `det` for its square; `h²` for `2h²` | G1, G3 |
| a kind's mass for another's; `g_one` not read | G1, G4 |
| the end at 24; the frozen left out; the pivot's first row; a place not put back; a side's start left out | G1 alone |

Five faults are red in G1 alone: the pins hold them, and no test of a known answer does.

## The files

The texts are `src_s4g/`, `00_memory.wat` and `97g_lag4.wat`, on S4w's eight fragments unchanged. The referee is
`holon-kernel-ref`'s `src/lim4/lag4.rs`. `pin4g.rs` writes `pins4g.json` (`PINS4G_SHAPE.md`), and `pins4g.sha256`
lists the pins, the module and the fragments. `run4g.mjs`, `walk4g.mjs` and `hear4g.mjs` are the hosts, and
`s4g_runs/` holds the lines, the form, the frames and what was heard.

## What this tier owes upward

- **To the law**: the form of `form.json` as a term of the nuclei's tier, weighed by one over the hydrogen's mass. The
  final law lays it on its pairs, over the masses that its head declares (S5a, `S5A_RESULTS.md`).
- **The lag past the mean field.** The states here are single determinants.
- **The far part past 7.4 Å**, by the charges the form found. The shell from 5 to 7.4 Å gives −0.002 kJ/mol.
- **The turnings in the form.** What the folds leave under 3.4 Å is 0.0044 kJ/mol a pair, 8% of a pair's part.

## What is not claimed

The lag past the mean field and a limit of spaces are not here. The step's own error, 0.32% of a lone water's lag
in the oxygen's inner shell, is not taken off. No number is tuned to measured water, and no constant of measured
water is read.
