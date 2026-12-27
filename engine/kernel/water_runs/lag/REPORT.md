# Line lag (machine 11): report

Tier S4g, brief 37 (`engine/kernel/briefs/LAG.md`): the electrons' lag behind the nuclei, issue #551.

## What is built

- The brief, `engine/kernel/briefs/LAG.md`.
- The referee, `engine/crates/holon-kernel-ref/src/lim4/lag4.rs` (`Lag4`), on `Lim4` within S4w's limits, its pins'
  writer `examples/pin4g.rs` and its tests `tests/kernel4g_ref.rs`.
- The kernel, `engine/kernel/src_s4g/` (two fragments of its own on S4w's eight, `build_s4g.sh`):
  `kernel_s4g.wasm`, 87,585 bytes, 12,710 pages, no import, sha256 `05517e7d56c5...`. S4w's module builds again to
  its committed digest with the same tool.
- The pins, `pins4g.json`: 8 scripts, 120 records of 22 fields (`PINS4G_SHAPE.md`).
- The gate `gate4g.mjs`, the planted faults `plants4g.mjs`, the runs' host `run4g.mjs`.

The regime of every number below: the mean field, count masses (1, 2 and 16 u), the step `2^-7` bohr to each side,
the squares' bar `2^-17` hartree, a nucleus without charge moved with the mass of the nucleus that stands there.

## The tests

| test | bar | reading | |
|---|---|---|---|
| G0 the referee's own tests | 4 of 4 | 4 of 4: the overlap of a place with itself is stage 2's within 4.4e-16 | pass |
| G1 bits, refusals, regime | 120 records equal, codes 5, 11, 15, no import | 120 of 120, at the kernel's first run | pass |
| G2 one place | overlaps and `det` within `2^-40` (9.1e-13) | 4.4e-16 and 4.2e-13; two orbitals exchanged give `det` −0.977 | pass |
| G3 H2 moved whole | twice the kinetic energy within `2^-20` of it | off by 3.4e-10 of it | pass |
| G4 the step halved | under 0.5% | 0.32% (7.0757 to 7.0980 kJ/mol) | pass |
| G5 the masses | the gate's own sum by bits; twice the mass halves a term by bits | by bits; with deuterium 6.5929 kJ/mol | pass |
| G6 moved and turned | moved within `2^-20`; turned within G4's difference | 2.3e-11; 0.002% | pass |
| G7 the sides | a hydrogen pair 200 bohr off adds under `2^-20` | 9.3e-10 | pass |
| planted faults | 18 of 18 caught, the text without a fault green | 18 of 18, green | pass |
| FG1 the lone water, aug-cc-pVDZ | 7.064 kJ/mol within 1% | 7.0757 kJ/mol, 0.17% over | met |
| FG2 a pair's lag, one thread | 64 s | see below | |

FG1's difference of 0.17% has two known parts: the trial's step is 0.01 bohr and this one is `2^-7` (G4 reads
0.32% from one halving), and the trial's masses are the measured ones where these are the count's.

## Readings of the referee, before the kernel's text

| reading | number | how |
|---|---|---|
| a lone water, aug-cc-pVDZ | 7.0757 kJ/mol | 18 solves, 0.65 s |
| the same at the bar `2^-27` | 7.0759 kJ/mol | 0.0001 more |
| a lone water, aug-cc-pVTZ | 7.0731 kJ/mol | 18 solves, 8.5 s |
| the bond `linear_R2.9`, aug-cc-pVDZ, each water in the pair's functions | −0.0737 kJ/mol | 108 solves, 32 s |
| the same, each water in its own functions | −0.0722 kJ/mol | |
| the same at the bar `2^-27` | −0.0738 kJ/mol | |

## Running

`run4g.mjs pairs`: 24 pairs of S4h's liquid list, the oxygens 2.50 to 3.40 Å apart, even in the distance, in
aug-cc-pVDZ and aug-cc-pVTZ; then 189 pairs more of the list, 2.4 to 7.4 Å, in aug-cc-pVDZ, for the form.
`run4g.mjs triples`: four rings and six bonded chains of law 7's solved triples, aug-cc-pVDZ.
Lines stand in `engine/kernel/s4g_runs/`.

## Not done

FG2's time on a quiet machine (the solves hold every processor now). Tasks 4 to 6's numbers. The tier's papers.
