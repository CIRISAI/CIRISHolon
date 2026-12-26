# S4t results: three waters, solved together in the kernel

Built in build mode from its brief, `engine/kernel/briefs/THIRD.md`; no stake. The module
`engine/kernel/kernel_s4t.wasm` (`build_s4t.sh`; 73,899 bytes, 0 imports, 2,048 pages, 68 exports, sha256
`212b6a62e32fee256536f3d227c24a5fb00d861082aeeb483c4ad244467b17ca`) is eight fragments: the six that `kernel_s4e.wasm`
has after its memory, all unchanged; a memory fragment; and one written by hand, `src_s4t/97t_triple4.wat`, of 50
functions. `pins4t.sha256` lists them all.

## The finding

**The kernel solves three waters at once.** It takes the nuclei of three molecules and finds seven energies: of each
alone, of each two and of the three. From the three it takes every pair away and gives every one back. What is left is
the third's, and no sum of pairs holds it.

**The third pulls in a ring, in a row and in ice.** `node exact4t.mjs` prints this, in kJ/mol. Neighbours in the ring
and in the row have their oxygens 2.90 Å apart, in ice 2.79 Å.

| three waters | the three pairs, added | what the third adds | by the mean field | the whole, over the three alone |
|---|---|---|---|---|
| in a ring | +47.611 | −7.834 | −8.146 | +39.778 |
| in a row | −30.015 | −3.419 | −3.703 | −33.434 |
| as ice holds them | −32.519 | −6.409 | −6.272 | −38.928 |

In ice the third is a fifth of what the pairs hold, in the row a ninth. A law of pairs has none of it. The ring is
flat, and each of its three pairs stands 15.870 over two waters alone: this ring is not bound, and its third pulls.

**It takes a twentieth of a second.** The seven energies take 0.052 s of one thread, and the referee, native, 0.068 s.
An exact solve of three waters has 2,944,581,696 determinants and 2,281.6 GiB, and this machine refuses it. Coupled
cluster with single and double excitations takes its place, every electron in it.

## The exact answers it stands against

| three molecules | the exact third, kJ/mol | the kernel's, less the exact | the exact one's source |
|---|---|---|---|
| three H2 | −2.9644 | −0.0006 | `kernel_s4p.wasm`, solved in the gate |
| two HF and H2 | −0.0431 | −0.0018 | `kernel_s4p.wasm`, solved in the gate |
| HF in a row, 2.6 Å from one to the next | −7.220 | +0.078 | `SEAM_RESULTS.md` |
| the same, 2.8 Å | −2.730 | +0.037 | `SEAM_RESULTS.md` |
| the same, 3.0 Å | −1.073 | +0.018 | `SEAM_RESULTS.md` |
| the same, 3.5 Å | −0.163 | +0.004 | `SEAM_RESULTS.md` |

The nearest row is 1.1% off its third and the farthest 2.5%. Two HF and H2, the smallest third of the six, are 4% off.
Three waters have no exact third to stand against.

## The tests

`PATH` holds `wasm-tools`. `node gate4t.mjs`, 4 of 4. T0 is
`cargo test --release -p holon-kernel-ref --test kernel4t_ref`, 7 of 7.

| test | reading |
|---|---|
| T0 the referee | a second form of the equations, every spin its own and no symmetry used, gives the energies 6.6e-11 hartree off at the most: three H2, two HF and H2, one water, two waters, three in a row; the pins are what the referee computes |
| T1 bits | equal to the referee's pins at 154 records of six scripts, 40 fields a record, 13 of them digests of whole stages |
| T2 the exact third | the table above; bars 0.02 kJ/mol for the two triples solved in the gate and 0.1 for the rows; each H2 alone is its exact energy within 1e-9 hartree |
| T3 far, and turned | waters 16 bohr from one to the next: −3.034e-7 hartree, and −3.077e-7 from one water's bending and dipole, 1.4% apart, bar a fifth; turned, moved, and with its sides one place on, two HF and H2 keep every energy within 2.7e-13 hartree; each part as one molecule is 5.7e-14 off |
| T4 the rest | 73 refused calls, each with its code, one more counted and no reading moved; no imports; 119 regions, none over another but the two the page map lays inside others; the memory does not grow; S4e's own gate on this module is green but for its count of exports; the time is under its bar |

## The cost, FT1, and the bending, FT2

A time is the processor time of one thread, the median of five processes in turn. The machine has 4 processors and
other work on it, at a load of 12.

| | foretold | read | bar |
|---|---|---|---|
| FT1 the seven energies of three waters in a ring | 0.05 to 0.15 s | 0.052 s | 0.5 s |
| FT2 one water's bending across its arms, x | 0.81 Å³ | 0.8054 | within 3% |
| out of its plane, y | 0.007 Å³ | 0.0066 | none |
| along its bisector, z | 0.44 Å³ | 0.4390 | within 3% |

Four runs of the gate read 0.049 to 0.053 s for FT1. The ring takes 145 sweeps of the mean field and 207
turns of the amplitudes, its seven parts together. The bending is seven solves of one water, 1.6 ms.

## The planted faults

`node plants4t.mjs`, 15 of 15 caught: one edit of the text each, built, and put to `gate4t.mjs --small`.

| faults | red, besides T1 |
|---|---|
| a ladder twice; the stop at 2^-10; AB read for AC; a one's sign; the pull of one side's nuclei left out; a step's sign | T2, T3, T4 |
| the doubles' residual without its mirror | T2, T4 |
| the nuclei of two sides without their repulsion; the bending with one field twice; its energy at rest once | T3 |
| an electron without its pair taken; a refusal not counted | T4 |
| one page more | T4, and not T1 |
| the exchange left out of a ring; the product of two singles left out | no other: only the bits hold these two |

## What the build changed in its brief

- The module has no table fragment of its own. S4e's tables hold everything it reads.
- `t_mean(k)` gives the mean field's seven energies beside the solved ones.
- The attraction to one side is summed over that side's nuclei alone. The bits are those of the sum over all.

## What this tier owes upward

**The basis.** One water bends by 0.417 Å³ here, the mean of its three axes, and by 1.45 as measured: 0.29 of it. A
far third is made of that bending, so it is too small here. A near third is not made of it alone. The brief
gives the trial's comparison with a larger basis.

**The borrowed functions.** Each part is solved in its own functions alone. What a molecule gains by using another's
functions stands in the pairs and in the third, and it is not split off.

**The excitations past the second.** They are the 0.078 kJ/mol of HF's nearest row. The brief gives their size for
waters from the trial, 0.07 kJ/mol, the root mean square.

## What is not claimed

The thirds are those of STO-3G by coupled cluster, not of real water and not exact. Three places of three waters are
in the table, not a map of them. The nuclei stand still. The step does not carry the third here: the term and its fit
are the module `kernel_s5z.wasm`'s. A fourth body is not here. Three molecules are not a liquid.
