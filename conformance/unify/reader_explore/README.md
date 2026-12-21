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
| `lead/` | none for `pulse_keep.mjs`, `axis_cells.mjs`, `read_diffusion.mjs` and `tier_closure.mjs` (4 x 4 and 2 x 2 algebra); `engine/kernel/kernel_relational_simd.wasm` (`fd_*`) for `fd_probe.mjs`; `kernel_walkers_simd.wasm` through `walkers.mjs` for `triple_probe.mjs` and `triple_rel.mjs` | one contact pulse on a coincident pair, on four axes at three charges (`pulse_keep.mjs`); the cells of the axis line (`axis_cells.mjs`); the spread, copies and charge current of `fd_*` runs, free and under three contact schedules, and the `fd_beat_inv` round trip (`fd_probe.mjs`); three walkers started at one site, in full and in relative coordinates (`triple_probe.mjs`, `triple_rel.mjs`); one walker's diffusion under a kept, a fresh and a once-a-frame reader (`read_diffusion.mjs`); one fine beat against one coarse frame, the tier map's defect (`tier_closure.mjs`) |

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

## The lead's five probes, added on 2026-12-21

The session's working files of 2026-12-21, banked from the session's scratch at 2026-12-21 18:10 UTC so that they are
pushed with the branch, add five files to `lead/`. They are the lead's probes of 03:59 to 04:27 UTC, made before the
six explorers were sent. The brief every agent read names them
(`conformance/water_observatory/cube_port/design/BRIEF.md`, with what each returned), and `read-walk/REPORT.md` cites
`read_diffusion.mjs`. They stood in the scratch folder's `explore/` beside the explorers' directories and are not in
e7a1ef73. They were copied with `cp -p` at 18:42 UTC, and this directory's rule was applied to them: three of them
read the main checkout's `engine/kernel/` by absolute path, and each such path is replaced by the repository path of
the same file, relative to the program (the import `'../../../../engine/kernel/walkers.mjs'` in `triple_probe.mjs`
and `triple_rel.mjs`, line 3 and line 2; the read of
`new URL('../../../../engine/kernel/kernel_relational_simd.wasm', import.meta.url).pathname` in `fd_probe.mjs`,
line 2). No number was changed. The main checkout's `walkers.mjs`, `kernel_relational_simd.wasm` and
`kernel_walkers_simd.wasm` are byte-identical to this branch's.

| file | what it is | state | sha256 as written | sha256 as banked |
|---|---|---|---|---|
| `lead/fd_probe.mjs` | the relational kernel's `fd_*` runs at L = 24: second moment of the density, copy norms and charge current, free and under the A, B and every-hop schedules, with and without copy mixing; the `fd_beat_inv` round trip | final | `71d1908195f12a06f3afc3f26c59ea02347f47780ed27011084d6860024ea0b0` | `012468f8e6774501b945774b525adbfa577908cee153e0e2d2b2550e7fdf8266` |
| `lead/triple_probe.mjs` | three exact labelled walkers started at one site on the committed walkers kernel: coincidences and separations, free and with contact | final | `1b9a8682c4939fa4b848024a42208ec35fb71a1216d1a41f0f0e4817bff7efcb` | `81903d2661ace27c96043a0795d702de623e5cc0581681d80f8c69cf8c890dda` |
| `lead/triple_rel.mjs` | three exact walkers in relative coordinates (total momentum zero) on the committed walkers kernel | final | `13eec75d00db2752923f1ab417ced0289a02a25d0bb8c761daaebf95cfbc9c85` | `566e15da0ba5b803f0f88299766c1ec56a3d4e7d24581c007643229cd6e3b636` |
| `lead/read_diffusion.mjs` | exact diffusion of one walker under the paper's read (definitions 1.8 to 1.11), kept, fresh and frame readers, by the mode channel | final | `2576d90198383558739aa111e01b2f7658ec86e335b599f690778a428deb5c5e` | the same |
| `lead/tier_closure.mjs` | the walk under the tier map: one fine beat against one coarse frame by 2 x 2 plane-wave algebra, a defect of order r^3 | final | `ae236a53ec21d0aedb7963123037afc8e9d2ab9bd217a3db2f18454bd05935c8` | the same |

Run again from the banked place on 2026-12-21, each against its scratch original: `read_diffusion.mjs` and
`tier_closure.mjs` print the same bytes; `fd_probe.mjs`, `triple_probe.mjs` and `triple_rel.mjs` print the same
numbers on every line and differ only in their wall-clock lines (`ms/beat`, `ms`).

Not copied from the scratch folder for this directory:

| scratch item | class | why | where it is |
|---|---|---|---|
| `lead/axis_cells.mjs` (1,308 bytes) | in_repo | the lead's arithmetic of the AXIS line's cells | committed here as `lead/axis_cells.mjs` (e7a1ef73), sha256 `2fdedaa2080264d117e8186e3b3932536ff2938c047eb12636f1ceabe3edbba7`, the same bytes |
| `explore/lead/` (1 file) | in_repo | `pulse_keep.mjs` | committed here as `lead/pulse_keep.mjs` (e7a1ef73), the same bytes |
| `explore/collective-kubo/` (22 files) | in_repo | the explorer's report, programs and outputs | committed here (e7a1ef73): 17 files byte-identical, 5 with only the paths rewritten |
| `explore/kinetic/` (25 files) | in_repo | the same | committed here (e7a1ef73): 17 byte-identical, 8 with only the paths rewritten |
| `explore/read-walk/` (33 files) | in_repo | the same | committed here (e7a1ef73): 32 byte-identical, `REPORT.md` with only the paths rewritten |
| `explore/shear-exact/` (67 files) | in_repo | the same | committed here (e7a1ef73): 59 byte-identical, 8 with only the paths rewritten |
| `explore/tier-reader/` (22 files) | in_repo | the same | committed here (e7a1ef73): 20 byte-identical, 2 with only the paths rewritten |
| `explore/triple-cell/` (24 files) | in_repo | the same | committed here (e7a1ef73): 21 byte-identical, 3 with only the paths rewritten |

## What the reports are and are not

They are explorations: reads taken to find the run worth staking. None is a staked read. The runs they led to are
staked in the two files named above, at parameter points no report holds.
