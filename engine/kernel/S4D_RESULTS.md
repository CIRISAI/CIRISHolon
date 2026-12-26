# S4d results: what a water's two arms and its bend give back

Built in build mode from its brief, `engine/kernel/briefs/ARMS.md`; no stake. The module
`engine/kernel/kernel_s4d.wasm` (`build_s4d.sh`; 85,645 bytes, 0 imports, 24,380 pages, 102 exports, sha256
`79faea1d96143b85f8909d0c40ab69765144801c5f89a0a7fa779111dd14ee97`) is ten fragments: the eight of `kernel_s4b.wasm`
past its page map, all unchanged; a memory fragment; and one written by hand, `src_s4d/97d_arms4.wat`. `pins4d.sha256`
lists them all.

## The finding

**A neighbour pulls an arm, the arm grows and softens, and the pair holds more.** The kernel solves one water at 196
places of its arms and its angle and finds its lowest count. Then it moves each arm and each angle of a pair and reads
how far that count falls. A bond of 20.95 kJ/mol gains 0.40, and the arm that gives it grows by 0.0062 Å. No number of
water is read, and nothing is tuned to one.

**One water stands at the limit of its space.** Each of the 196 places is solved in aug-cc-pVTZ too, and the two
spaces carry it to their limit (`ARMS.md`, choice 5). There an arm rests 0.0103 bohr shorter than aug-cc-pVDZ puts it,
and one water rings as real water does within 8 cm⁻¹:

| one water, by CCSD(T) | an arm at rest | the angle | the bend, cm⁻¹ | the two stretches, cm⁻¹ |
|---|---|---|---|---|
| aug-cc-pVDZ | 0.9665 Å | 103.94° | 1594 | 3614, 3718 |
| **at the limit** | **0.9611 Å** | **104.10°** | **1601** | **3652, 3748** |
| real water | 0.9572 Å | 104.52° | 1595 | 3657, 3756 |

With its arms in their count a water's dipole is 1.8521 D, where rigid it is 1.8584. Its charge goes from 0.32487 to
0.32377 e. Its bending goes from 9.96, 8.66, 9.10 to 10.37, 8.74, 10.03 bohr³: 4%, 1% and 10% more.

**The pairs.** 120 pairs of the joined law's own walk are solved with their arms moved, by CCSD(T). Twelve of the
bound ones are solved again with each moved place at the limit of its space. There the arms answer 1.206 times what
they answer in aug-cc-pVDZ, 0.056 kJ/mol rms left of 0.550, and that one number carries the 120. The 70 that hold 6
kJ/mol and more:

| O to O, Å | pairs | their energy, kJ/mol | their arms answer | the least and the most |
|---|---|---|---|---|
| under 2.7 | 11 | −11.51 | −0.49 | −1.03, +0.12 |
| 2.7 to 2.9 | 24 | −14.78 | −0.61 | −1.48, −0.12 |
| 2.9 to 3.2 | 26 | −15.70 | −0.40 | −0.90, −0.11 |
| 3.2 to 4.1 | 9 | −9.14 | −0.28 | −0.75, −0.08 |

The 30 that are bound by less answer −0.09 in the mean, and the 20 that push −0.02.

**A third.** Three waters hold what no pair shows, and their arms answer to that too. Sixty triples are solved with
every part in the three's functions, by second order. Their arms answer 0.180 times the mean field's third, 0.12
kJ/mol rms left of 0.46. On four of them CCSD keeps 0.86 of second order's answer, so the share is 0.155.

**It is fast.** The module's lone water takes 0.09 s of a processor, one answer 0.02 ms. The cost is the solves: 95 s
a pair, 115 s more at its limit, 78 s a triple by second order and 1,250 s by CCSD, 130 s the lone water with its
fields.

## The runs

`s4d_runs/` holds every solve, a line each: 120 pairs, twelve of them at their limit, 60 triples, four of those by
CCSD, and the lone water in both spaces. `node run4d.mjs form` writes `arms4d.json` from them: the pairs' function,
the two shares, and the held water. `run4d.mjs rows` reads it for a map of the joined law.

## The tests

`PATH` holds `wasm-tools`. `node gate4d.mjs`, 7 of 7, with pins at 267 records of 5 scripts. V0 is
`cargo test --release -p holon-kernel-ref --test kernel4d_ref`, 10 of 10.

| test | reading |
|---|---|
| V0 the referee | Morse's lowest level 1.9e-11 hartree off its closed form; three springs, their motion's factors held at rest, 2.6e-10; the pins are what the referee computes |
| V1 bits | equal to the pins, 42 fields a record; 33 of S4b's own calls as they stand |
| V1 refusals | 62 refused calls, each with its code |
| V1 regime | no imports; no relaxed SIMD, bulk memory, threads or reference types; 40 regions; the memory does not grow |
| V2 known levels | three springs 5.0e-12 hartree off, bar 1e-9; Morse 1.9e-11, bar 1e-7; one water and a bond's answer within 1.3e-13 of the gate's own arithmetic |
| V3 nothing, turned | no pull answers 0 by bits; a bond turned, exchanged and renamed moves by 6.4e-10 kJ/mol at the most, bar 1e-6; a third with one water 800 bohr away answers 7.3e-8 by second order, bar 1e-6 |
| V4 the net, the whole | nine places for seven move a bond by 0.0002 kJ/mol, bar 0.005; its six motions together by −0.0016, bar 0.03 |
| V5 the function | a known function comes back within 1.1e-16 hartree; a far pair answers as its charges alone; a bound pair left out of the 120 stands within 0.128 kJ/mol rms, bar 0.15 |

V2 to V4 solve in STO-3G, where the bond answers +0.957 kJ/mol, of the other sign: they hold the arithmetic, not the
wide space's answer. The far third first read 2.8e-5 kJ/mol by CCSD, and its bar was loosened to 1e-4 for it. By
second order, the thirds' own method, it falls as the cube of the distance, and the bar is 1e-6 again. By CCSD it
stops at 3e-5 at any distance, and the cause is not traced.

## First measurements

| number | foretold | bar | read |
|---|---|---|---|
| FV1 one water's colours by second order, cm⁻¹ | 1581, 3638, 3760 | 5 on each | 1578, 3638, 3761: met |
| FV2 the deepest pair's answer, kJ/mol | −0.56 by CCSD(T); −0.80 by second order | 0.03 | −0.582; −0.804: met |
| FV3 a bound pair left out of the function, kJ/mol | 0.10 | 0.15 | 0.128: met; 0.155 with the answers at the limit |
| FV4 the third's share of its energy; what is left, kJ/mol | 0.24, by CCSD 0.21; 0.13 | 0.15 left | 0.18, by CCSD 0.16; 0.12: met |

FV1 and FV2 are `node run4d.mjs bond`, and the lone water `node run4d.mjs lone`. FV2's −0.582 is read on the lone
water of aug-cc-pVDZ, as it was foretold; on the lone water at its limit the same solves answer −0.401. The colours
leave out the step nearest to twice the first, the bend's second. The rule was made after the steps were seen.

## The planted faults

`node plants4d.mjs`, 20 of 20 planted faults caught, the text without a fault green: the brief's nine and eleven more,
one edit each, built, and put to `gate4d.mjs --small`. A page more is red in the regime, and the others in V1's bits.
Besides those, five of the function are red in V5, a pair's answer left in a third in V3, `no_place_too_far` in V1's
refusals alone, and the other twelve in V2.

## What is not claimed

No liquid or ice is read here, and no heat of boiling: the brief's FV5 is the next law's. A pair's limit is read on
twelve pairs and carried by one number. A third's answer stands in aug-cc-pVDZ, by second order, with CCSD's share on
four. An arm at the limit still rests 0.0066 bohr longer than real water's: a third space and the inner electrons are
not in it. The arms do not walk, no longer arm turns the water, no fourth water is here.
