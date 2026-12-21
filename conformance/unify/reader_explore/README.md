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

## Every file

The 200 files of this directory besides this README, directory by directory. A program's row is its own opening comment, shortened; an output's row names the program that printed it. The 55 files of `shear-exact/out/` are the explorer's kernel runs: for each run a JSON result and, for the longer runs, its progress log, named by kind (`echo`, `on`, `off`, `free`), walker count `N`, box `L` and sampling (`enum`, every partner state; `phase`, random-phase samples), with `ANALYSIS.txt`, `RUNLOG.txt` and the two batch progress files.

### `shear-exact/` (67 files)

| file | what it is |
|---|---|
| `shear-exact/REPORT.md` | The explorer's report: the question, the runs with their regime, the findings with their numbers (sha256 as written and as banked in the table above) |
| `shear-exact/analyse.mjs` | Tables from the out/*.json runs. Every number printed here comes from those kernel runs. |
| `shear-exact/batch1.sh` | The first batch of heavy runs, one at a time under nice 19 with at most 2 worker threads; it writes out/batch1.progress |
| `shear-exact/batch2.sh` | The second batch; it waits for "BATCH1 DONE" in out/batch1.progress, then runs its list and writes out/batch2.progress |
| `shear-exact/cmp.mjs` | Compare a sampled run with the exact enumeration (same N, L): contact-added self part, modes q0 and y1. |
| `shear-exact/kickcheck.mjs` | The link pulse equals a local spin rotation: nw_shift with link angle phi on a hop along a equals exp(i phi sigma_a) applied to the free hop (kernel_walkers_simd.wasm, N=1, L=6, random field). |
| `shear-exact/linkcheck.mjs` | One walk Theorem 4.5 on the kernel's own hop (nw_shift of kernel_walkers_simd.wasm, N = 1, full coordinates): the local law rho_after(x) - rho_before(x) = -(J_a(x) - J_a(x - e_a)), and the transverse mode of the link current against n times the spin-current mode |
| `shear-exact/linkjet.mjs` | The record's own instrument (engine/kernel/channels.mjs `current`): the unitary link kick A_x = s cos(2 pi y / L) held on all labels, on the record's aligned uniform state (every label in k = 0, spin up z), full coordinates, s-jets carried by the kernel. Contact on against contact off, beat by beat. |
| `shear-exact/out/ANALYSIS.txt` | analyse.mjs's tables from the out/*.json runs: A, the free one-walker curve C_off(t); B, the rate constant read from the ratio of the contact-on curve to C_off(t); C, the echo's loss R(T); D, the contact-added decay of the tagged walker's current mode per beat against density; E, the ratios and checks REPORT.md quotes |
| `shear-exact/out/RUNLOG.txt` | runlog.mjs's log: one line per out/*.json run (N, L, volume, class, sampling with its seed, theta, times, inverse or norm error, wall time) |
| `shear-exact/out/batch1.progress` | batch1.sh's progress file: each run's name, exit status and finishing time |
| `shear-exact/out/batch2.progress` | batch2.sh's progress file: each run's name, exit status and finishing time |
| `shear-exact/out/echo_N2_L10_phase.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 10, partner states sampled with random phases |
| `shear-exact/out/echo_N2_L10_phase.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 10, partner states sampled with random phases |
| `shear-exact/out/echo_N2_L12_phase.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 12, partner states sampled with random phases |
| `shear-exact/out/echo_N2_L12_phase.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 12, partner states sampled with random phases |
| `shear-exact/out/echo_N2_L16_phase.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 16, partner states sampled with random phases |
| `shear-exact/out/echo_N2_L16_phase.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 16, partner states sampled with random phases |
| `shear-exact/out/echo_N2_L20_phase.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 20, partner states sampled with random phases |
| `shear-exact/out/echo_N2_L20_phase.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 20, partner states sampled with random phases |
| `shear-exact/out/echo_N2_L4_enum.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 4, partner states enumerated (exact) |
| `shear-exact/out/echo_N2_L4_enum.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 4, partner states enumerated (exact) |
| `shear-exact/out/echo_N2_L6_enum.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 6, partner states enumerated (exact) |
| `shear-exact/out/echo_N2_L6_enum.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 6, partner states enumerated (exact) |
| `shear-exact/out/echo_N2_L8_enum.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 8, partner states enumerated (exact) |
| `shear-exact/out/echo_N2_L8_enum.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 2, L = 8, partner states enumerated (exact) |
| `shear-exact/out/echo_N3_L4_phase.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 3, L = 4, partner states sampled with random phases |
| `shear-exact/out/echo_N3_L4_phase.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 3, L = 4, partner states sampled with random phases |
| `shear-exact/out/echo_N3_L6_phase.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 3, L = 6, partner states sampled with random phases |
| `shear-exact/out/echo_N3_L6_phase.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 3, L = 6, partner states sampled with random phases |
| `shear-exact/out/echo_N3_L8_phase.json` | Run result (JSON): the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 3, L = 8, partner states sampled with random phases |
| `shear-exact/out/echo_N3_L8_phase.log` | Progress log of the run: the echo of walker 0's current mode when walker 0 alone is reversed (shear.mjs echo), N = 3, L = 8, partner states sampled with random phases |
| `shear-exact/out/free_N1_L10.json` | Run result (JSON): the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 10 |
| `shear-exact/out/free_N1_L10.log` | Progress log of the run: the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 10 |
| `shear-exact/out/free_N1_L12.json` | Run result (JSON): the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 12 |
| `shear-exact/out/free_N1_L12.log` | Progress log of the run: the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 12 |
| `shear-exact/out/free_N1_L16.json` | Run result (JSON): the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 16 |
| `shear-exact/out/free_N1_L16.log` | Progress log of the run: the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 16 |
| `shear-exact/out/free_N1_L4.json` | Run result (JSON): the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 4 |
| `shear-exact/out/free_N1_L4_fullbox.json` | Run result (JSON): the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 4, full box |
| `shear-exact/out/free_N1_L6.json` | Run result (JSON): the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 6 |
| `shear-exact/out/free_N1_L8.json` | Run result (JSON): the free curve C_off(t) of one walker, contact off (shear.mjs corr), L = 8 |
| `shear-exact/out/off_N2_L6_enum.json` | Run result (JSON): the transverse current-mode correlator with contact off (shear.mjs corr), N = 2, L = 6, partner states enumerated (exact) |
| `shear-exact/out/on_N2_L10_phase.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 10, partner states sampled with random phases |
| `shear-exact/out/on_N2_L10_phase.log` | Progress log of the run: the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 10, partner states sampled with random phases |
| `shear-exact/out/on_N2_L12_phase.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 12, partner states sampled with random phases |
| `shear-exact/out/on_N2_L12_phase.log` | Progress log of the run: the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 12, partner states sampled with random phases |
| `shear-exact/out/on_N2_L4_enum.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 4, partner states enumerated (exact) |
| `shear-exact/out/on_N2_L4_fullbox_enum.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 4, full box, partner states enumerated (exact) |
| `shear-exact/out/on_N2_L6_enum.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 6, partner states enumerated (exact) |
| `shear-exact/out/on_N2_L8_enum.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 8, partner states enumerated (exact) |
| `shear-exact/out/on_N2_L8_phase.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 8, partner states sampled with random phases |
| `shear-exact/out/on_N2_L8_phase.log` | Progress log of the run: the transverse current-mode correlator with contact on (shear.mjs corr), N = 2, L = 8, partner states sampled with random phases |
| `shear-exact/out/on_N3_L4_enum.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 3, L = 4, partner states enumerated (exact) |
| `shear-exact/out/on_N3_L4_enum.log` | Progress log of the run: the transverse current-mode correlator with contact on (shear.mjs corr), N = 3, L = 4, partner states enumerated (exact) |
| `shear-exact/out/on_N3_L6_phase.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 3, L = 6, partner states sampled with random phases |
| `shear-exact/out/on_N3_L6_phase.log` | Progress log of the run: the transverse current-mode correlator with contact on (shear.mjs corr), N = 3, L = 6, partner states sampled with random phases |
| `shear-exact/out/on_N3_L8_phase.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 3, L = 8, partner states sampled with random phases |
| `shear-exact/out/on_N3_L8_phase.log` | Progress log of the run: the transverse current-mode correlator with contact on (shear.mjs corr), N = 3, L = 8, partner states sampled with random phases |
| `shear-exact/out/on_N4_L4_phase.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 4, L = 4, partner states sampled with random phases |
| `shear-exact/out/on_N4_L4_phase.log` | Progress log of the run: the transverse current-mode correlator with contact on (shear.mjs corr), N = 4, L = 4, partner states sampled with random phases |
| `shear-exact/out/on_N4_L6_phase.json` | Run result (JSON): the transverse current-mode correlator with contact on (shear.mjs corr), N = 4, L = 6, partner states sampled with random phases |
| `shear-exact/out/on_N4_L6_phase.log` | Progress log of the run: the transverse current-mode correlator with contact on (shear.mjs corr), N = 4, L = 6, partner states sampled with random phases |
| `shear-exact/pulse.mjs` | One contact pulse on a coincident pair (kernel collide(), N=2, even class L=4), partner spin fully mixed: what one pulse does to walker 0's x spin-current, self and transferred. Exact enumeration of the 2 partner spins. |
| `shear-exact/runlog.mjs` | Writes out/RUNLOG.txt: one line per out/*.json run with its N, L, volume, class, sampling, seed, theta, times, inverse or norm error and wall time |
| `shear-exact/shear.mjs` | Explorer "shear-exact": transverse current mode on the exact N-walker kernel. Host only: every beat is kernel_walkers_simd.wasm through engine/kernel/walkers.mjs. Nothing is written in the repository. State: N labelled spin-1/2 walkers, even parity class (walkers.mjs evenSector), side S=L/2. |
| `shear-exact/show.mjs` | Prints one mode of a contact-on run beside its contact-off run, beat by beat (modes q0, y1, y2, z1, x1, y1sin) |

### `kinetic/` (25 files)

| file | what it is |
|---|---|
| `kinetic/REPORT.md` | The explorer's report: the question, the runs with their regime, the findings with their numbers (sha256 as written and as banked in the table above) |
| `kinetic/k1_reproduce.mjs` | k1: drive kernel_contact_simd.wasm with an own host; reproduce numbers of its record (conformance/unify/rca_gauge_cone1/contact.out, RCA_CONTACT_TIER_RESULTS.md). |
| `kinetic/k2_free.mjs` | k2: the free walk. (a) fd_beat with theta=0 on plane waves against the hop product; (b) frame identity cos w = cos p1 cos p2 cos p3; (c) zone averages of the group velocity. |
| `kinetic/k3_collide.mjs` | k3: two walkers on the cell sublattice (relative coordinate even), kernel_contact_simd.wasm relative mode, theta=pi/24, q=-1/3, PAIR_B six pulses a beat. One partner in M^3 cells, M=L/2. Initial state: plane wave of relative momentum kappa at total momentum K, band pair (s1,s2). |
| `kinetic/k3_debug.mjs` | Debug probe for k3_collide.mjs: the one-walker beat algebra of walk.mjs against the kernel |
| `kinetic/k3_record.mjs` | k3_record: the record's uniform-mode loss (conformance/unify/rca_gauge_cone1/uniform.out, N=2, L=12) reproduced on kernel_contact_simd.wasm relative mode: K=0, kappa=0, lane 00, even class. |
| `kinetic/k3b_fixedk.mjs` | k3b: out-scattering of a walker at a FIXED momentum k1 by one partner whose momentum runs over the whole grid of the box (k2 = k1 - 2 kappa, all M^3 kappa), spins maximally mixed (4 lane states). kernel_contact_simd.wasm relative mode, theta=pi/24, q=-1/3. usage: node k3b_fixedk.mjs L tmax |
| `kinetic/k3c_multibeat.mjs` | k3c: as k3_collide.mjs, with the final-state analysis at every beat (cumulative moments). k3: two walkers on the cell sublattice (relative coordinate even), kernel_contact_simd.wasm relative mode, theta=pi/24, q=-1/3, PAIR_B six pulses a beat. One partner in M^3 cells, M=L/2. |
| `kinetic/k4_closure.mjs` | k4: closure and reader arithmetic. Inputs: this directory's kernel-run outputs (out_k3_L24.json one-beat constants; out_k3c_L24.txt stationary window beats 4..8) and zone quadrature. |
| `kinetic/k5_tiers.mjs` | k5: integer tiers. nu_phys(j,n) = (A/n) * 3^j * cell^2/frame; density n at which tier j reads water's nu. |
| `kinetic/out_derived.txt` | Rates read from the k3 and k3c runs at L = 24 (seeds 777 and 4242): the stationary out-scattering over beats 4 to 8, and the one-beat rates per frame (out, v, J, P, eta) |
| `kinetic/out_k1.txt` | Printed output of k1_reproduce.mjs |
| `kinetic/out_k2.txt` | Printed output of k2_free.mjs |
| `kinetic/out_k3_L12.json` | Result (JSON) of k3_collide.mjs at L = 12: one beat's out-scattering constants |
| `kinetic/out_k3_L16.json` | Result (JSON) of k3_collide.mjs at L = 16: one beat's out-scattering constants |
| `kinetic/out_k3_L20.json` | Result (JSON) of k3_collide.mjs at L = 20: one beat's out-scattering constants |
| `kinetic/out_k3_L24.json` | Result (JSON) of k3_collide.mjs at L = 24: one beat's out-scattering constants |
| `kinetic/out_k3_L6.json` | Result (JSON) of k3_collide.mjs at L = 6: one beat's out-scattering constants |
| `kinetic/out_k3_L8.json` | Result (JSON) of k3_collide.mjs at L = 8: one beat's out-scattering constants |
| `kinetic/out_k3_record.txt` | Printed output of k3_record.mjs |
| `kinetic/out_k3b_L12.txt` | Printed output of k3b_fixedk.mjs |
| `kinetic/out_k3c_L24.txt` | Printed output of k3c_multibeat.mjs |
| `kinetic/out_k4.txt` | Printed output of k4_closure.mjs |
| `kinetic/out_k5.txt` | Printed output of k5_tiers.mjs |
| `kinetic/walk.mjs` | Shared host algebra: the one-walker free beat on a plane wave, k in radians per kernel site (kernel site = half a cell), p = 2k in radians per cell. Hops: S = exp(-i w k_a sigma_a). |

### `collective-kubo/` (22 files)

| file | what it is |
|---|---|
| `collective-kubo/REPORT.md` | The explorer's report: the question, the runs with their regime, the findings with their numbers (sha256 as written and as banked in the table above) |
| `collective-kubo/bounds.mjs` | Where do the committed truncation bounds pass (ok:true at the 1e-6 gate) and fail? One beat, theta=pi/24, q=-1/3 (the hosts' defaults). workers <= 2. |
| `collective-kubo/boundsA.out` | Printed output of bounds.mjs, run A |
| `collective-kubo/boundsB.out` | Printed output of bounds.mjs, run B |
| `collective-kubo/boundsC.out` | Printed output of bounds.mjs, run C |
| `collective-kubo/corr.mjs` | Time-resolved transverse velocity-current correlator on the exact labelled tensor (walkers.mjs), read host-side:  C(t) = <psi0\| U^-t J U^t J \|psi0>,  J = sum_j sigma_axis^(j) cos(2 pi x_b^(j) / L), psi0 = every label in the uniform mode, spins up along z (the state of every committed read). |
| `collective-kubo/corr_a.out` | Printed output of corr.mjs, run a |
| `collective-kubo/corr_b.out` | Printed output of corr.mjs, run b |
| `collective-kubo/corr_c.out` | Printed output of corr.mjs, run c |
| `collective-kubo/corr_d.out` | Printed output of corr.mjs, run d |
| `collective-kubo/corr_e.out` | Printed output of corr.mjs, run e |
| `collective-kubo/corr_f.out` | Printed output of corr.mjs, run f |
| `collective-kubo/knudsen.mjs` | Arithmetic on the run numbers: what the measured short-time loss coefficient would imply IF it were a rate. kappa in site^3 per beat (loss per beat per unit partner density); a label moves 6 sites per beat per axis. |
| `collective-kubo/knudsen.out` | Printed output of knudsen.mjs |
| `collective-kubo/post.mjs` | Derived tables from the printed runs (arithmetic on the .out files only). |
| `collective-kubo/post.out` | Printed output of post.mjs |
| `collective-kubo/reproduce.mjs` | Reproduce one number of each committed record with the committed hosts. Run: nice -n 19 taskset -c 0-1 node reproduce.mjs     (workers <= 2) |
| `collective-kubo/reproduce.out` | Printed output of reproduce.mjs |
| `collective-kubo/transverse.mjs` | Transverse link response of the committed hosts against density and box size. Defaults of the hosts: theta=pi/24, q=-1/3. Free reference = N x (one label), from the same kernel. |
| `collective-kubo/transverse1.out` | Printed output of transverse.mjs, run 1 |
| `collective-kubo/transverse2.out` | Printed output of transverse.mjs, run 2 |
| `collective-kubo/transverse3.out` | Printed output of transverse.mjs, run 3 |

### `triple-cell/` (24 files)

| file | what it is |
|---|---|
| `triple-cell/REPORT.md` | The explorer's report: the question, the runs with their regime, the findings with their numbers (sha256 as written and as banked in the table above) |
| `triple-cell/bind.mjs` | Binding read: three exact walkers started in one cell, relative coordinates + even sector (total momentum zero; offsets in cells = 2 kernel sites), odd walker = walker 2 (the anchor), alike pair = walkers 0 and 1. Contact ON against OFF on the same box. |
| `triple-cell/free1.mjs` | Free reference in a box the walk has not filled: ONE walker (N=1, even sector, full coordinates) from one site, spin up along n (the q32 sector's spinor) or along z. |
| `triple-cell/gate.mjs` | Gate: the scratch host equals the committed host (uniform q, PAIR_B), and reverses. |
| `triple-cell/hop.mjs` | Hop-level read inside the first beat: three-coincidence and pair-coincidence weights after each of the 15 sub-steps, contact ON against OFF. usage: node hop.mjs L schedule sector |
| `triple-cell/longavg.mjs` | Finite-size scaling of the time-averaged coincidence weights: a bound state holds a weight that does not fall with the box; scattering states hold the uniform value 1/V (pair) and 1/V^2 (triple). usage: node longavg.mjs L t1 t2 schedule sector [q] [thetaMult] |
| `triple-cell/out_bind_L12_B.txt` | Printed output of bind.mjs (L12, B) |
| `triple-cell/out_bind_L16_B.txt` | Printed output of bind.mjs (L16, B) |
| `triple-cell/out_bind_L16_theta_controls.txt` | Printed output of bind.mjs (L16, theta, controls) |
| `triple-cell/out_bind_L16_variants.txt` | Printed output of bind.mjs (L16, variants) |
| `triple-cell/out_bind_L20_B.txt` | Printed output of bind.mjs (L20, B) |
| `triple-cell/out_bind_L24_B.txt` | Printed output of bind.mjs (L24, B) |
| `triple-cell/out_free1_L240.txt` | Printed output of free1.mjs (L240) |
| `triple-cell/out_gate.txt` | Printed output of gate.mjs |
| `triple-cell/out_hop_L16.txt` | Printed output of hop.mjs (L16) |
| `triple-cell/out_hop_L16_SA.txt` | Printed output of hop.mjs (L16, SA) |
| `triple-cell/out_longavg.txt` | Printed output of longavg.mjs |
| `triple-cell/out_pair2_L144_B.txt` | Printed output of pair2.mjs (L144, B) |
| `triple-cell/out_thirds_L3.txt` | Printed output of thirds.mjs (L3) |
| `triple-cell/out_thirds_L5.txt` | Printed output of thirds.mjs (L5) |
| `triple-cell/out_thirds_perwalker.txt` | Printed output of thirds.mjs (perwalker) |
| `triple-cell/pair2.mjs` | Two exact walkers from one site, relative coordinate + even sector (total momentum zero), contact ON against OFF. usage: node pair2.mjs L beats schedule q [theta/(pi/24)] |
| `triple-cell/thirds.mjs` | DISC-04 on a run: three walkers in plane waves of momenta k, sigma k, sigma^2 k (the closed triple), full coordinates, exact walkers kernel. |
| `triple-cell/tri.mjs` | Scratch host for kernel_walkers_simd.wasm (committed binary, read-only, digest checked). |

### `tier-reader/` (22 files)

| file | what it is |
|---|---|
| `tier-reader/01_check_kernel.mjs` | Item 1: the hop-level Node reference against kernel_relational_simd.wasm at beat ends, random states. Two variants of the reference's coefficients: (a) Math.cos / Math.sin; (b) the kernel's own tables ($ROT, $TW). |
| `tier-reader/01b_sanity.mjs` | Sanity of the item-1 check: it is not vacuous. |
| `tier-reader/02F_encounter.mjs` | Item 2, part F: the fd_* encounter under the tier map. reduce commutes with the encounter (same rotation at every site); the fine beat holds six pulses (schedule 0 or 1) and the coarse frame two, so the coarse angle is a question. |
| `tier-reader/02_tier_closure.mjs` | Item 2: closure of the tier map on the lattice. reduce(U_fine^(1 beat) psi) against U_coarse^(1 frame c)(reduce psi), c = 0, 1, 2. Fine beats and coarse beats: the kernel (fd_beat). Coarse frames and hops: the Node reference (bit-equal at beat ends). |
| `tier-reader/03_price.mjs` | Item 3: the price of the view. P = R^dagger R (retained), Q = 1 - P (discarded), T = one fine beat. (a) a witness pair: two fine states with one coarse reading (a, W, D) that the beat sends to different readings. |
| `tier-reader/04_phase.mjs` | Item 4: the reader's phase on the tier map, and the tiers the paper names. |
| `tier-reader/05_lowest_modes.mjs` | The lowest untwisted modes of the kernel's boxes: tier defect and discarded fraction, free walk, plane-wave algebra (equal to the lattice measurement to 5.3e-15, out_02A.txt), with one lattice confirmation on the kernel at L = 18 and 24. |
| `tier-reader/06_turn_limit.mjs` | Plane-wave algebra only (equal to the lattice to 5.3e-15 where both were run): the small-r limit of the three-beat defects. |
| `tier-reader/REPORT.md` | The explorer's report: the question, the runs with their regime, the findings with their numbers (sha256 as written and as banked in the table above) |
| `tier-reader/fdref.mjs` | fdref.mjs: hop-level Node reference of the fd_* field walk of kernel_relational_simd.wasm. 0-based schedule, as fd_* reads it: hop h (0..14) is shift(axis,w) then the encounter if bit h of the mask is set. |
| `tier-reader/out_01_check_kernel.txt` | Printed output of 01_check_kernel.mjs |
| `tier-reader/out_01b_sanity.txt` | Printed output of 01b_sanity.mjs |
| `tier-reader/out_02A.txt` | Printed output of 02_tier_closure.mjs, part A |
| `tier-reader/out_02B.txt` | Printed output of 02_tier_closure.mjs, part B |
| `tier-reader/out_02C.txt` | Printed output of 02_tier_closure.mjs, part C |
| `tier-reader/out_02D.txt` | Printed output of 02_tier_closure.mjs, part D |
| `tier-reader/out_02E.txt` | Printed output of 02_tier_closure.mjs, part E |
| `tier-reader/out_02F.txt` | Printed output of 02F_encounter.mjs |
| `tier-reader/out_03.txt` | Printed output of 03_price.mjs |
| `tier-reader/out_04.txt` | Printed output of 04_phase.mjs |
| `tier-reader/out_05.txt` | Printed output of 05_lowest_modes.mjs |
| `tier-reader/out_06.txt` | Printed output of 06_turn_limit.mjs |

### `read-walk/` (33 files)

| file | what it is |
|---|---|
| `read-walk/REPORT.md` | The explorer's report: the question, the runs with their regime, the findings with their numbers (sha256 as written and as banked in the table above) |
| `read-walk/chain.mjs` | chain.mjs -- the hand chain: a whole bit read after every step, with the position made incoherent at every step. Branch s = +1, -1 (A = s). |
| `read-walk/diffusion.mjs` | diffusion.mjs -- mean square displacement of one walker under the paper's read, exact mode channel. usage: node diffusion.mjs <N points per 2 pi per axis> <T beats> [case,case,...] [gamma] A walker starts on one cell with a mixed spin. |
| `read-walk/doubling.mjs` | doubling.mjs -- from a saved diffusion.mjs output: the slope's gain per doubling of time, per reader. usage: node doubling.mjs <out file> A walk with <r^2> ~ t ln t gains a fixed amount per doubling; a power law t^alpha gains a fixed factor 2^(alpha-1). |
| `read-walk/eight.mjs` | eight.mjs -- the gap of the beat's map on the spin's Bloch vector, sigma_min(1 - T), at the eight momenta with every k_a equal to 0 or pi, for each reader. |
| `read-walk/extrap.mjs` | extrap.mjs -- Richardson in 1/N on the Green-Kubo sums printed by gk.mjs (values copied from out_gk*.txt, this session). |
| `read-walk/field_reader.mjs` | field_reader.mjs -- second instrument, in position space: the field walk with a kept two-state reader record. Definition 1.3 on a periodic box of L half-cells a side (L = 28: nothing wraps within two beats), spin in C^2, U_a = (1 + sigma_a)/2 rides forward, D_a = (1 - sigma_a)/2 rides back. |
| `read-walk/gk.mjs` | gk.mjs -- the long-time diffusion constant of the mode channel, mode by mode (Green-Kubo on the beat's map). |
| `read-walk/kept_axis.mjs` | kept_axis.mjs -- the kept reader's beat is an even mixture of two walks, W+ and W- (the reader's sigma_x = +1, -1): W_eps(k) = prod_s exp(-i eps theta_s A) U_s(k). The beat's map on the spin's Bloch vector, T = (R(W+) + R(W-)) / 2, keeps a vector exactly when W+ and W- turn about one axis. |
| `read-walk/out_chain.txt` | Printed output of chain.mjs |
| `read-walk/out_diff16.txt` | Printed output of diffusion.mjs (16 points per 2 pi per axis) |
| `read-walk/out_diff28.txt` | Printed output of diffusion.mjs (28 points per 2 pi per axis) |
| `read-walk/out_diff32.txt` | Printed output of diffusion.mjs (32 points per 2 pi per axis) |
| `read-walk/out_diff32_offset.txt` | Printed output of diffusion.mjs (32 points per 2 pi per axis, offset grid) |
| `read-walk/out_diff4.txt` | Printed output of diffusion.mjs (4 points per 2 pi per axis) |
| `read-walk/out_diff64.txt` | Printed output of diffusion.mjs (64 points per 2 pi per axis) |
| `read-walk/out_diff64_offset.txt` | Printed output of diffusion.mjs (64 points per 2 pi per axis, offset grid) |
| `read-walk/out_doubling.txt` | Printed output of doubling.mjs |
| `read-walk/out_eight.txt` | Printed output of eight.mjs |
| `read-walk/out_extrap.txt` | Printed output of extrap.mjs |
| `read-walk/out_field_reader.txt` | Printed output of field_reader.mjs |
| `read-walk/out_gk48.txt` | Printed output of gk.mjs (N = 48) |
| `read-walk/out_gk64.txt` | Printed output of gk.mjs (N = 64) |
| `read-walk/out_gk_mid.txt` | Printed output of gk.mjs (middle grid) |
| `read-walk/out_gk_offset.txt` | Printed output of gk.mjs (offset grid) |
| `read-walk/out_kept_axis.txt` | Printed output of kept_axis.mjs |
| `read-walk/out_phase.txt` | Printed output of phase.mjs |
| `read-walk/out_reversal.txt` | Printed output of reversal.mjs |
| `read-walk/out_thirds.txt` | Printed output of thirds.mjs |
| `read-walk/phase.mjs` | phase.mjs -- the reader's phase: one number per part, on one object. Object 1: one walker started on one cell with a mixed spin; numbers: <x^2>, <y^2>, <z^2> in cells^2 after 1 and 3 beats. |
| `read-walk/reversal.mjs` | reversal.mjs -- light and matter: how often the walker turns around, against the read's strength, and the compounded leak K_lambda(k) of Theorem 2.24.  Written from Defs 1.7-1.11, Lemma 2.8, Theorem 2.24. The branch of the walker is the read's eigenvalue: A = n.sigma = +1 or -1, n = (1,1,1)/sqrt 3. |
| `read-walk/rw_lib.mjs` | rw_lib.mjs -- one walker's spin at momentum k under the paper's read, written from papers/one_walk/one_walk.tex Definitions 1.3, 1.5, 1.7, 1.8, 1.10, 1.11 (not from the lead's probe). Units. k is in radians per cell. |
| `read-walk/thirds.mjs` | thirds.mjs -- Theorem 2.7 (thirds of the beat's turn) and Theorem 2.6 (thirds of the bit on a kept reader), from one_walk.tex Definitions 1.7, 1.8, 1.10, 1.11 and the Lean observable StraightLine.gturn / cum / Phi / share. |

### `lead/` (7 files)

| file | what it is |
|---|---|
| `lead/axis_cells.mjs` | Cells of the AXIS line: one pulse (angle theta) and a held pair (six pulses, angle 6 theta), q = -1/3. |
| `lead/fd_probe.mjs` | The relational kernel's fd_* runs at L = 24: second moment of the density, copy norms and charge current, free and under the A, B and every-hop schedules, with and without copy mixing; the fd_beat_inv round trip |
| `lead/pulse_keep.mjs` | One contact pulse exp[-i theta (P_singlet + q A(x)A)] on two spin-1/2 walkers at one site. Partner spin mixed. Reads: how much of walker 0's current along axis u stays on walker 0, how much is handed to the partner, how much the pair loses. Plain 4x4 complex algebra. |
| `lead/read_diffusion.mjs` | Exact diffusion of one walker under the paper's read (Def 1.8-1.11), reader traced at the beat's end (kept) or after every step (fresh). Mode channel: rho_q(k) -> sum_r K_r(k+q/2) rho_q(k) K_r(k-q/2)^dagger. k in radians per cell; a step of n half-cells along a turns the spin by n k_a / 2 about a. |
| `lead/tier_closure.mjs` | Does the walk close under the tier map? One fine beat (3 frames, axes turned) at momentum kappa per site, against one coarse frame (sites 3x as wide) at momentum 3 kappa. 2x2 algebra per plane wave; no encounter. |
| `lead/triple_probe.mjs` | Probe: three exact labelled walkers on the committed walkers kernel (read-only use of the repo host). Start all three at one site, evolve beats, read coincidence probabilities and separations host-side. |
| `lead/triple_rel.mjs` | Three exact walkers, relative coordinates (total momentum zero), committed walkers kernel. |
