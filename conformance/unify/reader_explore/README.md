# The reader explorers' reports, 2026-12-21

Six reports, each with the Node programs it names and what those programs printed. They were written before any stake
of this campaign was drafted. They are the record of what had been seen when
`conformance/unify/TAGGED_RETURN1_STAKE.md` and `conformance/unify/TRIPLE_CELL1_STAKE.md` were written, and both
stakes cite them by path.

The question the six were given: which run of the relational kernel family reads a water molecule and water's
viscosity, and how does an object scale to its reader's acuity and phase. Every number in a report carries its
regime: the kernel, the box, the schedule, the contact angle and charge, the count of walkers, the beats.

| directory | kernel | what it read |
|---|---|---|
| `shear-exact/` | `engine/kernel/kernel_walkers_simd.wasm` through `walkers.mjs` | the echo of one walker's current mode when that walker alone is reversed, N = 2 and 3, seven boxes |
| `kinetic/` | the same kernel, two walkers | the pair's scattering rate, the share of it that is Umklapp, and the constants a kinetic closure gives |
| `collective-kubo/` | `kernel_collective_simd.wasm`, `kernel_walkers_simd.wasm`, `kernel_contact_simd.wasm` | the transverse response the family computes, against what a Kubo viscosity needs |
| `triple-cell/` | `kernel_walkers_simd.wasm`, three walkers in relative coordinates | three walkers started at one cell, in every typed sector of the record's settings; the thirds of a closed triple |
| `tier-reader/` | `engine/kernel/kernel_relational_simd.wasm` (`fd_*`) | the 27-to-1 view of a field, the tier map for the driven frame and the free beat, the price of a view |
| `read-walk/` | none; the paper's definitions in `rw_lib.mjs` | one walker under the read: kept reader, fresh reader, thirds, the mirror, diffusion under a fresh read |
| `lead/` | none; 4 x 4 algebra | one contact pulse on a coincident pair, on four axes at three charges (`pulse_keep.mjs`); the cells of the axis line (`axis_cells.mjs`) |

## How the files were banked

Each directory is the session's own, copied whole. One change was made: every absolute path of the session's scratch
directory and of its worktree is replaced by the path of the same file in this repository (in the reports' text, in
the programs' imports and file reads, and in two shell files). No number was changed. The programs run from where
they stand: `node conformance/unify/reader_explore/<directory>/<program>.mjs` from the repository root.

sha256 of each report as its explorer wrote it, and as banked here:

| report | as written | as banked |
|---|---|---|
| `collective-kubo/REPORT.md` | `ae1daab9e2c2e8a2bb83b20da080dedaf7bb0d458c6a205ee6436b6e0df31a53` | `90536865f59015b2025c9015b008386e007abf9a5b5ae053778085316bc8c096` |
| `kinetic/REPORT.md` | `76e6e2b2dae5aeb3475e8142a26ddc116ff9e5f3ca1f390c0e79c69936723620` | `b073efac7fb02cf05b3668e939c660fc2c8b01da7daec8e0c6dab3155f055b5e` |
| `read-walk/REPORT.md` | `b9bfe3c60074ff65a575c42ceab90f83367067c73a72692ada1604c2f491f57a` | `dbc8ca0d269f3220e39a58b61e93d9469adcedaf48798072a0d2585172e50022` |
| `shear-exact/REPORT.md` | `e3f37bb3fd7354dae630aef5e28c567893e673ee9eb650f4d04d0d06956231e8` | `49a48a83955a923206fc3e40305e75cdb042f09d1faaa4617bb6136850286d8f` |
| `tier-reader/REPORT.md` | `745e2340c620666685db88d9436799a94d6a4d18b5166b7a24cb05a0185ae864` | `b2a46ac5983e09c1d34aceb25ecd1193dcb8686758d8344a1c118ccf48b24940` |
| `triple-cell/REPORT.md` | `0fe5a6df24904814a8f407ed81266bb35362c53a77af8b0a70245a7807c177de` | `a375af4b36516c6ac97faf7a7a1abd20ec4276df6aabf83ed9288b02cca27d78` |

Run again from the banked place on 2026-12-21, each printing what its report holds: `shear-exact/pulse.mjs`
(one pulse keeps 0.9894043786; six pulses on a held pair lose 3.4053e-1), `triple-cell/gate.mjs`,
`tier-reader/01b_sanity.mjs`, `kinetic/k1_reproduce.mjs`, `collective-kubo/reproduce.mjs`, `lead/pulse_keep.mjs`.

## What the reports are and are not

They are explorations: reads taken to find the run worth staking. None is a staked read. The runs they led to are
staked in the two files named above, at parameter points no report holds.
