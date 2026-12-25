# Scratch runs for brief 8 (the bench)

Work in progress, banked on the research lead's word to bank at every stop. These programs sized
`engine/kernel/briefs/BENCH.md`. They run the committed `kernel_s5f.wasm` through its exports. Where a program lays
ice, the host writes the kernel's header and arrays itself (`ice.mjs`, with the page's lattice builder
`docs/water-cube/cube-atoms.js`); the build does that work in the kernel. Nothing here is a test and nothing reads
these files. A program runs from this folder as `node <name> <arguments>`.

| program | what it reads | log in `out/` |
|---|---|---|
| `klib.mjs`, `ice.mjs` | helpers: the module opened on scene 1 or 6; an ice slab or column written into the arrays | |
| `s1_probe.mjs <scene> <T> <bath steps> <free steps>` | cost a step and the energies of scenes 1 and 6 | `probe1.txt`, `probe6.txt` |
| `s2_transient.mjs <T> <A> <bath steps> <free steps>` | a wave of temperature along x on the film of 1,296 and its decay: time (ps), the wave's kinetic part along x, along y, the density's part, the mean (K) | `wave.txt` |
| `s3_cold.mjs <T> <ps of bath> <ps measured>` | the film of 144 cooled: energy a molecule and travel in the plane | `c300.txt`, `c250.txt`, `c200.txt`, `c150.txt` |
| `s4_lattice.mjs <T> <ps> <cells> <a ...>` | an ice slab's energy against the lattice's `a` | `l1.txt`, `l2.txt`, `l3.txt` |
| `s5_look.mjs <a> <cells> <T list> <ps>` | neighbours within 3.3 A and order, layer by layer | `look.txt` |
| `s6_steady.mjs <T hot> <T cold> <half width> <ps to settle> <ps measured>` | two strips of the film held at two temperatures by the host, the heat counted | `st1.txt`, `st2.txt` |
| `s7_drift.mjs <scene> <T> <ps> <dt ...>` | the slope of the energy with the bath off, against the step | `d1.txt` to `d4.txt` |
| `s8_column.mjs <a> <cells up> <T list> <ps>` | the ice column of 5 by 3 cells across, held cold | `col.txt` |
| `s9_heat.mjs <a> <cells up> <T to settle> <T> <ps> <every ps>` | the column at a temperature: the share with four neighbours by height over time | `h160.txt`, `h200.txt`, `h240.txt`, `h350.txt` |
| `s10_bulk.mjs <kernel folder> <T> <ps to settle> <ps read> <side ...>` | written after the build and after R1's reading, and the one program here on the bench module (`kernel_s5k.wasm`, through `scripts5k.mjs`): columns of 5 and of 10 cells at each side, their energy a molecule, the rise each takes, the share with four neighbours inside, and the two columns' difference over 600 molecules, the part without the two ends. Run as `node s10_bulk.mjs ../.. 60 6 6 21.3 21.6 21.9 22.2 22.5 22.8` | `bulk60.txt` |
| `s10_stay.mjs <T> <side> <rise>` | the ice column of 5 cells on `kernel_s5k.wasm` by its exports (the measuring program's column, no write by the host): the inner cells' spread about their mean places, the share past 1.0 A after a lag, the share with four neighbours | `stay100.txt`, `stay140.txt`, `stay172.txt`, `stay188.txt` |
| `s11_creep.mjs <side> <ps> [T] [rise]` | the ice column of 5 cells on `kernel_s5k.wasm` settling at a side: energy, the spacing of the cells inside, the share with four neighbours, 2 ps a line | `creep_21.0.txt` to `creep_22.5.txt`, `creep_21.7_laid7.99.txt`, `creep_21.7_laid7.99_40K.txt` |
| `s12_anneal.mjs <nz> <side> <rise> <T:ps> ...` | the ice column through a list of temperatures: with and without a warm spell first; columns of 10 cells by R1's lines (`bulk10_*`); columns of 5 and 10 cells laid at their own spacing and held at 10 K (`cold5_*`, `cold10_*`) | `anneal_none.txt`, `anneal_100first.txt`, `anneal_140first.txt`, `bulk10_21.3.txt` to `bulk10_22.2.txt`, `cold5_21.3.txt` to `cold5_22.8.txt`, `cold10_21.3.txt` to `cold10_22.8.txt` |

`look.txt`'s first line prints an energy of -59.779: the film's energy from the scene's init over the slab's count,
read before any step of the slab. It is no reading of the ice.
