# SPEC_READER amendment 1: G-RD12's bar derived from counted lines, and the family's pulses at Lean's strata (the research lead's ruling)

Written 2026-12-21, on the research lead's ruling of that day. It is committed alone, before item 2's code change, before any rerun of item 3, and before any fragment, reference, host or pin of the tier is in the repository. It amends `SPEC_READER.md` (frozen `9c0d833d`, draft `b523fe77`) without modifying it. The relational SIMD family has no SPEC of its own (`GANTT.md` A14). This contract's section 3.2 and Appendix R are the only text that states the family's hop and pulse, so the family's change is bound here. **Item 1 moves G-RD12's bar and how it is read. Item 2 moves where the family pulses, and every gate, plant and pin that follows from that. Item 3 names the records made on the old schedule and the reruns owed. No other gate, bar, plant, export or operation of the contract moves.** One adversarial review was applied before the commit; "The review", at the end, says what was done with each of its items.

Three scratch directories are cited, all under `/tmp/claude-0/s/139123152730/scratchpad/work/`:
- `W/` = `tier-and-stake/`, this contract's prototype directory, as the frozen text names it;
- `P/` = `rd-review-apply/runs/`, the prototype's run records after the review;
- `A/` = `amend1/`, this amendment's work. In it, `A/rev_adv/` is the adversarial review's work and `A/apply1/` holds the reruns made in applying the review.

Every file cited from them is pinned by sha256 in "Files", at the end, which also names its committed copy where one exists. None of them binds anything.

## The ruling

The frozen contract put two questions to the research lead:

- G-RD12 (section 8): "1.24 is a placed bar, not a derived one: the geometric middle of 1 and 1.537, the lowest ratio the plant P-RD12 showed on the prototype before the review. It is put to the research lead as a ruling with this freeze."
- Section 3.2: "The offset between the family's field walk and Lean's strata is put to the research lead as a question on the family's `fd_beat`, outside this contract."

The research lead answered both (relayed 2026-12-21): **"Derive and amend".** G-RD12's bar is derived (item 1). The family's field walk is amended so that its pulses fall at Lean's strata (item 2).

## What was already seen

**Every G-RD12 read taken so far.** A read is a best of 5 (reads 1 to 3), or, by the protocol of item 1.5, a process's median of nine pairs or the gate's median of three process reads (reads 4 to 7). Every read of reads 1 to 3 and 5 to 7 has the same verdict under 1.24 and under the derived 1.4507. Read 4's outputs were not kept; read 7 makes four of its instruments again with their outputs kept, and items 1.4 and 1.5 cite read 7. A single pair, a median of pairs at one placement, or a single stack placement is not a read; reads 4 and 7 show how far one spreads.

1. The prototype before the review, best of 5 (sections 8 and 9). Control: 0.939, 0.953, 0.995, 0.978. P-RD12: 1.537, 1.594, 1.626, 1.649, 1.736, 1.795.
2. The review (`SPEC_READER_REVIEW.md`; 4 cores, load average 0.24, nice 19). Control: 1.079 and 1.013. P-RD12: 1.590.
3. The prototype after the review, best of 5.
   - Control: 0.925, 1.178, 1.074, 1.035, 0.951, and one RED read of 1.950.
   - P-RD12: 2.334 and 1.739.
   - Two of these 21 reads stand apart:
     - 1.950: `fd_beat(20)` took 149.27 ms and `rd_hop(300)` took 291.06 ms, at load average 0.19 (`conformance/unify/reader_tier/prototype/build/gates_review_first.txt`, line 15);
     - 2.334: 1.425 times the median of the other eight plant reads (1.6375).
   - The other 19 spread with a log standard deviation of 0.0733 for the control (11 reads, 0.925 to 1.178) and 0.0536 for the plant (8 reads, 1.537 to 1.795).
4. The derivation run in `A/bar/` (2026-12-21; Node v22.23.5, a 4-core Xeon 2.30 GHz virtual machine, nice 19, load average 0.17 to 1.57). Its instruments are `protocol.mjs` and the diagnostics `pairs.mjs`, `diag.mjs` and `diag2.mjs` to `diag8.mjs`, all pinned in "Files".
   - Control: 12 processes, read by the protocol of item 1.5, gave 0.957 to 1.013 of `R_c`. Four runs of the premise (time per counted line) gave 0.997, 1.000, 1.024 and 1.032 of `R_c`.
   - A pulse line, run bare, takes 0.49 to 0.62 of a shift line's time: 0.0427 to 0.0848 ns against 0.0815 to 0.1361 ns, over six runs.
   - P-RD12 adds only pulse lines, so its `rd_hop` runs at 0.759 to 0.881 of `fd_beat`'s time per line, and it reads 1.597 to 1.854 against the 2.1045 counted. The two classes' times predict 1.608 to 1.751. Its lowest protocol read was 1.648.
   - The first two pairs of a process read 0.874 and 0.881; the pairs after them read 0.93 to 1.12.
   - With address randomisation off (`setarch -R`) and a pad of 3,392 bytes in the environment, in 4 of 4 processes `rd_hop(300)` took 295 to 368 ms against 152 to 236 ms for `fd_beat(20)`. These are the ranges of the two times; which time went with which in a process was not kept, so the four ratios are not known. Read 7 makes the four processes again.
   - The run's single process reads were printed in its report and not kept in a file; the ranges above are the report's.
5. The protocol on the committed family (`A/write/protocol_old_family.out`, 2026-12-21T18:18:34Z, Node v22.23.5, 4 cores).
   - Machine: load average 0.00 0.32 0.55 before and 0.34 0.37 0.56 after. Busy 25.5 to 26.3 % and stolen 0.05 to 0.40 % of all cores' time.
   - Control: 0.984 GREEN (processes 0.897, 1.018, 0.984).
   - P-RD12: 1.643 RED (processes 1.643, 1.672, 1.620).
6. The protocol on the amended family (`A/write/protocol_amended_family.out`, 2026-12-21T18:54:23Z, the same machine).
   - Machine: load average 0.37 0.25 0.20 before and 0.58 0.31 0.23 after. Busy 26.0 to 28.0 % and stolen 0.11 to 0.35 %.
   - Control: 1.000 GREEN (processes 1.000, 0.998, 1.000).
   - P-RD12: 1.686 RED (processes 1.690, 1.645, 1.686).
7. Four of read 4's instruments made again with their outputs kept: `protocol.mjs` mode `premise`, `pairs.mjs`, `diag.mjs` and `diag7.mjs` (`A/apply1/runs/`, 2026-12-21T20:27:40Z to 20:31:25Z, Node v22.23.5, the same machine, nice 19), and the review's premise run (`A/rev_adv/prem/premise_run1.out`, written 2026-12-21T20:09Z). Every run is on G-RD12(a)'s fixture: side 24, one tier, encmask 1, schedule 1, `theta = pi/24`, `q = -1/3`, mix 0.25, the random state of seed 5.
   - Machine: load average 0.86 to 1.70 before and after each run. During the premise runs, busy 50.6 to 54.2 % of all cores' time, 2.0 to 2.2 of the four cores (the run's own and another session's job), and stolen 0.00 to 0.63 %.
   - The premise, `protocol.mjs` mode `premise 9`, in four fresh processes (`A/apply1/prem_amended/`, `A/apply1/prem_committed/`). Each prints a read of the control and of P-RD12, each the median of nine pairs by item 1.5's steps 2 to 4; f, the time of a bare pulse line (`rd_encounter`) over a bare shift line (`rd_shift`); and P-RD12's ratio predicted from those two classes' times.

     | run | family | f | control | P-RD12 | P-RD12 predicted |
     |---|---|---|---|---|---|
     | `A/apply1/runs/premise_amended_1.out`, 20:27:40Z | amended | 0.4994 | 0.9448 | 1.6315 | 1.6202 |
     | `A/apply1/runs/premise_amended_2.out`, 20:27:55Z | amended | 0.4824 | 1.0178 | 1.5908 | 1.6016 |
     | `A/rev_adv/prem/premise_run1.out` (the review's) | amended | 0.5345 | 0.9877 | 1.6459 | 1.6580 |
     | `A/apply1/runs/premise_committed_1.out`, 20:28:11Z | committed | 0.4753 | 1.0008 | 1.5940 | 1.5938 |

   - `pairs.mjs`, 16 pairs at one call site, in three control processes and one plant process on each family:
     - single control pairs 0.621 to 1.518, and each process's median of 16 at 0.9805 to 1.0040;
     - single plant pairs 1.358 to 2.218, and the medians 1.6450 (committed) and 1.6815 (amended);
     - the first control pairs 0.750, 1.087 and 0.982 (committed) and 0.902, 1.011 and 0.810 (amended), and the first plant pairs 1.504 and 1.597.
   - `diag.mjs`, two control processes on each family: the first `fd_beat(20)` took 167 to 172 ms and the first `rd_hop(300)` 153 to 167 ms; the 136 calls after them took 146 to 259 ms.
   - `diag7.mjs` on the committed family's control (`f0658d0d`), run in place in `A/bar/`, with address randomisation off (`setarch -R`), one warm call of each and three pairs a process, the ratio being the median `rd_hop(300)` time over the median `fd_beat(20)` time:
     - at a pad of 3,392 bytes, in 4 of 4 processes `fd_beat(20)` took 160 to 170 ms and `rd_hop(300)` 296 to 313 ms; the four ratios are 1.832, 1.853, 1.861 and 1.847, RED under both bars;
     - at pads of 3,296 to 3,488 bytes in steps of 16, one process each, the ratio runs from 0.544 to 1.833. At 16 bytes either side of 3,392 it is 0.996 and 1.270. The 1.270 is RED under 1.24 and GREEN under 1.4507; it is one placement's three pairs, not a read.

**The counts.** Item 1.2 gives them: `A/bar/` on the committed family's builds and `A/write/` on the amended family's. In every function of every build, the static count equals the instrumented count. `A/write/bar_amended.out` prints "at Appendix R's digest" and "the prototype's pin" on its build line. That wording is left over from the template; the digests printed on that line are the amended family's.

**Where the family pulses** (`A/paths/out/paths.txt`, 2026-12-21T17:27:02Z, Node v22.23.5, load average 0.93 at the start and 1.02 at the end).

The fault (sections 6 to 10 of `paths.txt`):
- `fd_beat`, `fd_beat_inv` and the tier's `rd_hop` and `rd_hop_inv` shift hop `h` and then read bit `h` of the mask. The pulse therefore lands after `h + 1` sub-steps.
  - Schedule 0 pulses after sub-steps 2, 5, 7, 10, 12 and 15, at frame positions 2 and 5 (face middles and corners).
  - Schedule 1 pulses after 3, 4, 8, 9, 13 and 14, at positions 3 and 4 (a face middle and an edge middle).
- The same late placement of PAIR_B (pulses after 3, 4, 8, 9, 13, 14) is also in:
  - the contact tier's `pair_beat`, relative and full, and `pair_ports` (`$pair_run`);
  - the hosts `walkers.mjs`, `clusters.mjs` and `collective.mjs`;
  - the gauge-cone referee algebra `legacy.mjs` and the contact referee `contact.mjs` (`conformance/unify/rca_gauge_cone1/`);
  - the tier-reader explorer's `fdref.mjs`;
  - the triple-cell explorer's `tri.mjs` (its PAIR_A after 2, 5, 7, 10, 12 and 15);
  - the kinetic explorer's `walk.mjs` `PULSE`, which is declared and used nowhere.
- These paths read bit `n` as a pulse after `n` sub-steps, which is Lean's count: the family's `rs_step`, `$build_geometry`'s `HITS`, `rs_prefix_pulses`, the ladder's scene 14 and `holon-draw-ladder`'s `encounter.rs`. On them PAIR_A falls after 1, 4, 6, 9, 11 and 14, and PAIR_B after 2, 3, 7, 8, 12 and 13.
- The committed `fd_beat(1)`, tested as a black box against each composition built in JS (`theta = pi/24`, `q = -1/3`, mix 0.25):
  - side 6, twist `(0.3, -0.7, 1.1)`: equal to the late composition, with 0 of 2,592 doubles differing. Against Lean's composition 2,592 of 2,592 differ: largest difference 1.274e-1 under schedule 0 and 1.201e-1 under schedule 1;
  - side 12, twist `(1.9, 0.4, -2.2)`: against Lean's composition 20,736 of 20,736 differ;
  - schedule 2 pulses after every sub-step and equals Lean's composition (0 differing).

Item 2's change, on scratch builds (section 11 of `paths.txt`):
- `fd_beat(1)` equals Lean's composition with 0 doubles differing, at sides 6 and 12 and on schedules 0, 1 and 2.
- Schedule 2's walk equals the committed one (0 differing).
- The round trip `fd_beat_inv(fd_beat(f)) - f`, one beat, at side 6, twist `(0.3, -0.7, 1.1)`, `theta = pi/24`, `q = -1/3`, mix 0.25. The state is 2,592 numbers `g() - 0.5` of mulberry32 seed 20261221, not normalised (2-norm 14.6638, largest entry 0.4999).
  - As a largest component it is 4.441e-16, 5.274e-16 and 6.106e-16 on schedules 0, 1 and 2. On the committed family it is 4.163e-16, 3.886e-16 and 6.106e-16.
  - As a 2-norm it is 5.749e-15, 5.786e-15 and 6.454e-15, against 5.633e-15, 5.863e-15 and 6.454e-15 on the committed family. Over the state's 2-norm, that is 3.92e-16, 3.95e-16 and 4.40e-16, against 3.84e-16, 4.00e-16 and 4.40e-16.
  - On section 8's random state, scaled to unit 2-norm, at sides 8, 12 and 24, schedules 0 to 2 and twists `(0, 0, 0)` and `(0.3, -0.7, 1.1)`, the one-beat round trip on the amended family is at most 2.082e-17 as a largest component (side 8) and at most 4.174e-16 as a 2-norm (the review, `A/rev_adv/places.out`).
- The contact tier's `pair_beat`, relative and full, pulses after 2, 3, 7, 8, 12 and 13. Its regime: `theta = pi/24`, `q = -1/3`, no mix and no twist; the state is 512 numbers `g() - 0.5` of mulberry32 seed 7, not normalised (2-norm 6.4604), on 64 pair sites; the relative sector at side 4 with pair momentum `(0.4, 0.7, 1.0)`, the full sector at side 2.
  - One beat differs from the committed tier's in 64 (relative) and 51 (full) of the 512 doubles.
  - The round trip, one beat forward and one back, is 7.772e-16 (relative) and 5.551e-16 (full) as a largest component, against 7.772e-16 and 4.441e-16 on the committed tier. As a 2-norm it is 4.639e-15 and 1.453e-15, against 4.594e-15 and 1.286e-15.
- The regimes of these two round trips are remade by `A/apply1/regime/rt_regime.mjs` from `paths.mjs`'s construction (`A/apply1/regime/rt_regime.out`, 2026-12-21T20:26:01Z, Node v22.23.5). Its largest components have the same digits as `paths.txt`; its 2-norms are new.
- `rd_hop(15)` equals `fd_beat(1)` (0 differing) on each schedule.
- Copies of `walkers.mjs`, `clusters.mjs` and `collective.mjs` carrying item 2.2's edits pulse at Lean's PAIR_B places.
- The walk of `docs/water-cube/cube.mjs` (`rd_init(L, tiers, 0, 1, 0, -1/3, 0)`, encmask 0) takes 0 pulses on either family.

**The gates on the amended family** (`A/write/gates/`, 2026-12-21T18:52Z to 18:54Z, load average 0.25 to 0.52).
- Setup: the prototype's checks were run with the hop reference and the twin reading bit `h + 1`, with `FAMILY` set to the amended `kernel_relational_simd.wasm` (`c6195249`).
- Result: the gates the run takes, G-RD1 to G-RD11 and G-RD13, are GREEN on the control (`15ff7152`). The run catches 22 of the 23 plants, P-RD2c among them: P-RD0 by the build's exit, the others by their gates. P-RD12 is left to the protocol, which read it RED (read 6 above).
- The numbers that moved are in item 2.7.
- The frozen P-RD2 text, built on the amended family, reads bit `h + 2`. Schedule 0 then pulses five times a beat, after sub-steps 3, 5, 8, 10 and 13. G-RD2 catches it: 10,751,502 bytes forward, 10,715,606 backward, 24,153,319 against the reference.

**Section 10's tier-map numbers at Lean's places** (`A/write/f2e/`, 2026-12-21T19:17:09Z, Node v22.23.5, load average 0.63 0.83 0.68, nice 19).
- The replay: the tier-reader explorer's `02F_encounter.mjs`, run as committed, prints `out_02F.txt` byte for byte.
- The rerun: a copy that reads bit `h + 1` (`02F_places_amend.mjs` with `fdref_f2e_amend.mjs`), run on the amended kernel `c6195249`. One fine beat, side 18 to 6, `theta = pi/24`, `q = -1/3`, `d0` per unit of kept norm.
- The uniform state at mix 0.25, schedules 0 and 1: 2.207e-1 with the coarse pulse at the same angle and 1.203e-2 with it tripled, the same digits as before.
- At mix 0 with the angle tripled, the uniform state closes: 7.739e-16 (8.167e-16 before).
- A plane wave, schedule 1, mix 0, angle tripled, at r = 0.1, 0.05, 0.025 and 0.0125:
  - along (0.36, 0.48, 0.8), `d0 / r` is 0.1689, 0.0718, 0.0606 and 0.0629. It was 1.1743, 1.0981, 1.0881 and 1.0906;
  - along x, `d0 / r` is 0.1987, 0.1497, 0.1343 and 0.1301. It was 0.3433, 0.3080, 0.2982 and 0.2957;
  - along y, `d0` is 4.195e-16 at r = 0.0125. It was 3.648e-16.
  - The price is still first order in r off the y axis, with a coefficient 17 times smaller along (0.36, 0.48, 0.8) and 2.3 times smaller along x.
- Schedule 2's rows print the same digits as before.

**The referee algebra at Lean's places** (`A/write/bands/`). This is the 6 x 6 algebra of `conformance/unify/rca_gauge_cone1/legacy.mjs` with schedule 1, `theta = pi/24`, `q = -1/3` and `mix = 0.25`, run once with each pulse read at bit `h + 1` and once as committed.
- What does not change:
  - the bands at `k = 0` (0 difference);
  - the equal-copy middle pair along y: ±5.449846949787e-3 at `k_y = 0.01` (difference 2.08e-17), and 0 at `k_y = pi/288` on both. The zero at `k_y = pi/288` is the same zero.
- The other bands move by up to 6.589e-6:
  - along x at 0.01: 0.427146 → 0.427151, 0.376376 → 0.376382, 0.088786 → 0.088787;
  - along z at 0.01: 0.403661 → 0.403667, 0.401448 → 0.401455;
  - along y: 0.344796 → 0.344798 at 0.01, and 0.340065 → 0.340067 at `pi/288`.
- At `k_x = pi/2`, `k_z = 0`:
  - The six PAIR_B rotations, in the travel interaction picture, carry the sign of the number of weight-one x hops (hops 0, 4, 11, 13) before them. They were `--++-+` and cancelled; at Lean's places they are `--++--` and do not cancel.
  - The equal-copy pair sits at ±3.119776038 = ±(pi − pi/144) at `(pi/2, 0, 0)`; it was at ±pi. At `(pi/2, pi/2, 0)` it sits at ±0.021816616 = ±pi/144; it was at 0. Each is pi/144 off its cut.
- The node check's identities:
  - At those two points they fail, by 1.259e-2 on each spin; on the committed places the residuals were 3.331e-16 to 4.441e-16.
  - At `(0, pi/288, 0)` the identity holds: residuals 3.331e-16 and 4.441e-16 on the two spins, against 2.220e-16 and 3.331e-16 on the committed places.

**Gates and plants run on the old places.** Every number that sections 8 and 9 print as "Prototype" was taken on the committed family with the hit of section 3.2 as frozen. These were taken the same way:
- Appendix R's evidence;
- the twin `W/t_twin.mjs`, whose hit comes from the tier-reader explorer's `fdref.mjs` and reads bit `h`;
- the prototype's last run records (`P/gates_final.txt`, `P/plants_final.txt`).

**The six explorers** (`conformance/unify/reader_explore/`, 2026-12-21). Every one that takes a pulse took it at the old places:
- `shear-exact`: `shear.mjs` and `pulse.mjs` through `walkers.mjs`, "contact after 0-based hops 2, 3, 7, 8, 12, 13"; and `linkjet.mjs`, through `engine/kernel/channels.mjs`'s `current` (its line 4), which runs `walkers.mjs` with the contact on at `theta = pi/24` (`channels.mjs` lines 1 and 39 to 41). `linkjet.mjs`'s numbers are `REPORT.md` section 6 (lines 149 to 151), indexed at `conformance/unify/reader_explore/README.md` line 104. `shear-exact`'s `kickcheck.mjs` and `linkcheck.mjs` take travel alone;
- `kinetic`: `k1_reproduce.mjs`, `k3_collide.mjs`, `k3_debug.mjs`, `k3_record.mjs`, `k3b_fixedk.mjs` and `k3c_multibeat.mjs` drive `kernel_contact_simd.wasm` (`a426bb25`, PAIR_B). `k4_closure.mjs` reads their outputs and `k5_tiers.mjs` takes two constants from them. `k2_free.mjs` runs at `theta = 0` and takes no pulse;
- `collective-kubo`: the collective, walker and contact kernels through the engine hosts;
- `triple-cell`: `tri.mjs`, with its own pin `474fa987` (line 13) and `rs_hit(·, h)` after hop `h` (line 137);
- `tier-reader`: `kernel_relational_simd.wasm` `9bbe340a` and `fdref.mjs`, bit `h` after hop `h`;
- `read-walk`: runs the paper's definitions and no kernel.

The lead's probes in `lead/` (banked by `69fe3b5e`, outputs not kept): `axis_cells.mjs`, `pulse_keep.mjs`, `read_diffusion.mjs` and `tier_closure.mjs` are closed forms and 2 x 2 or 4 x 4 algebra with no walk. `fd_probe.mjs` drives `fd_beat` of `kernel_relational_simd.wasm` at side 24 under schedules 0, 1 and 2, and `triple_probe.mjs` and `triple_rel.mjs` run three walkers through `walkers.mjs` with the contact on; all three took their pulses at the old places.

**The stakes' replays.** `TAGGED_RETURN1_STAKE.md` (draft 3, commit `74b4d690`) and `TRIPLE_CELL1_STAKE.md` (draft 3, commit `a1e2dd82`) are not frozen. Both pin `kernel_walkers_simd.wasm` `474fa987` and `walkers.mjs` `91c78695`. Every number they replay from a run with the contact on was made on the old places:
- TAGGED-RETURN-1:
  - G-TR4's `R = 8.79615370829812e-4` (N = 2, L = 8, T = 1, q = -1/3, mode q0);
  - its PAIR_A plant at 9.3646003e-4;
  - line 50: "A pulse follows the shift of 0-based hop h in {2, 3, 7, 8, 12, 13}".
- TRIPLE-CELL-1:
  - G-TC4's W3 = 2.63128894699568e-3 with the contact on (q32, L = 16, 1 beat), and the alike pair's coincidence beside it (2.99997322672823e-2);
  - its PAIR_A plant at 2.26192006896689e-3, and G-TC6's plant landing at 3.6937e-4;
  - line 56: "The first pulse comes after sub-step 3".

These do not move, because no pulse falls in a walk:
- TAGGED-RETURN-1's `keep` values (0.9894043786329 at q = -1/3, and the others), section 6's closed form;
- TRIPLE-CELL-1's runs with the contact off: G-TC4's W3 = 2.35421489924192e-3 and its coincidence 2.94266541798909e-2, and G-TC8's plant at 3.18834278732538e-3 and 3.00773978233337e-2;
- G-TC7 (a), the six pulses with every hop left out.

witness: `CIRISHolon.RelationalEndToEnd.six_pulse_geometry`
witness: `CIRISHolon.RelationalEndToEnd.interior_strata`
witness: `CIRISHolon.RelationalEndToEnd.interior_exhaustive`
witness: `CIRISHolon.CubeWalk.frame_in_cell`

The places of item 2 are the places these theorems name:
- `schedule pairA = [1, 4, 6, 9, 11, 14]` and `schedule pairB = [2, 3, 7, 8, 12, 13]`, counted as sub-steps taken (`CubeWalk.pos n` is the place after the first `n`);
- `pairA` falls at edge middles (`oddCount` 1) and `pairB` at face middles (`oddCount` 2), in every frame;
- these are the only interior places of each kind.

This amendment adds no claim about the object.

misfits: M-BAR-FROM-THE-READ, M-PLACEMENT-LOTTERY, M-IDLE-CALIBRATED-TIMEOUT, M-PLANT-OBS, M-PLANT-SECTOR, M-CONTROL-CANNOT-FAIL, M-STALE-INSTRUMENT, M-REGIME, M-SPINE-UNREAD

How each is met:
- **M-BAR-FROM-THE-READ:** the bar is a ratio of counted lines of the staked builds. No timed read enters it.
- **M-PLACEMENT-LOTTERY:** a read is a median over nine stack placements spread over one 4,096-byte period, in three fresh processes. It is never a minimum over repeats.
- **M-IDLE-CALIBRATED-TIMEOUT:** every read prints the load average and the busy and stolen shares of its machine.
- **M-PLANT-OBS:** each plant's landing is printed below, from a scratch build, before the gate's own run.
- **M-PLANT-SECTOR:** P-RD2 and P-RD2c act on schedules 0 and 1, where the places differ.
- **M-CONTROL-CANNOT-FAIL:** the failing outcome is reachable. P-RD2c is the committed family itself, and it turns G-RD2 red.
- **M-STALE-INSTRUMENT:** every scratch instrument is pinned in "Files".
- **M-REGIME:** every number carries its side, schedule, angle, charge, mix and machine.
- **M-SPINE-UNREAD:** the spine's statement of the places is read and named above.

## What is bound

### 1. G-RD12's bar, derived

**1.1 What is counted.** A line is one executed instruction of the printed module (`wasm-tools print`, one instruction to a line), callees included, in one call. The count is taken on G-RD12(a)'s fixture:
- side 24;
- `fd_init(24, 1, pi/24, -1/3, 0.25)` and `rd_init(24, 1, 1, 1, pi/24, -1/3, 0.25)`, with the random state of seed 5 in both fields;
- the calls `fd_beat(20)` and `rd_hop(300)`.

The count is static: each straight segment's instructions, times the number of times the segment runs. It is checked against an instrumented copy that adds a counter to every segment. On every build named here the two agree in every function (134 functions, 68 loops), and a second call counts the same. The regime is one tier, encmask 1 and schedule 1, which pulses six times a beat.

**1.2 The counts.** On the amended family of item 2: control build `15ff7152`, P-RD12 build `ac615ea1`.

| call | lines | ratio to `fd_beat(20)` |
|---|---|---|
| `fd_beat(20)` | 2,087,750,951 | 1 |
| `rd_hop(300)`, control | 2,087,783,010 | `R_c` = 1.0000153558 |
| `rd_hop(300)`, P-RD12 | 4,393,693,410 | `R_p` = 2.1045103143 |

On the committed family (`f0658d0d`, `17fd29fa`) every count is 600 lines fewer: two lines of `$fd_hit` on each of its 300 calls. There `R_c` = 1.0000153558 and `R_p` = 2.1045106317.

Per site, at any side:
- a shift takes 381, 486 and 288 lines along axes 0, 1 and 2;
- a wrapped gather adds 72;
- a pulse takes 278 (two layers of 139).

At side 24 (V = 13,824):
- the fifteen shifts of a beat take 81,327,407 lines = 5V(381 + 486 + 288) + 144 x 18 L^2 + 815;
- a pulse takes 3,843,175 lines forward (278V + 103) and 3,843,189 inverse (278V + 117);
- one beat of `fd_beat` takes 104,387,558 lines;
- `rd_hop(15)` takes 104,389,198, which is 1,640 more: the clock, the tier record, bind and unbind;
- P-RD12's `rd_hop(15)` takes 219,684,718, which is 115,295,520 more: fifteen forward pulses, fifteen inverse pulses and 60 lines.

**1.3 The rule.** The bar is the geometric middle of the control's counted ratio and the plant's:

bar = sqrt(`R_c` x `R_p`) = 1.4507041844, pinned as **1.4507**.

It sits at equal distance in the logarithm from both counts: ln(bar / `R_c`) = ln(`R_p` / bar) = ln(`R_p` / `R_c`) / 2 = 0.3720.

With the per-call lines left out, the bar has a closed form for side L and m pulses a beat:

bar = sqrt(1 + 8340 L / ((5775 + 278 m) L + 2592))

At L = 24 this is within 1.9e-5 of the counted bar. With m = 6 it gives 1.43494, 1.44531, 1.44888, 1.45069 and 1.45373 at L = 6, 12, 18, 24 and 54. With m = 15 (schedule 2) it gives 1.35263 at L = 24.

The bar depends on how many pulses a beat takes, not on where they fall. Item 2 moves it by 1.1e-7: on the committed family it is 1.4507042938.

The counts are taken on the bytes that G-RD0 pins. If the tier's fragments or the family's change before the tier enters the repository, the counts are made again and the bar is derived again by this rule. That is committed before any read.

**The premises.** The counted bar convicts P-RD12 in time on two premises, both checked at side 24 under schedule 1 on G-RD12(a)'s fixture:
1. **The line convention of item 1.1**, one line for every executed instruction of the printed module. Two other conventions, counted on the same builds and fixture, give other ends (the review, `A/rev_adv/count_alt.out`, replayed with the same digits in `A/apply1/count_alt/count_alt.out`):
   - leaving out `block`, `loop`, `end`, `else`, `br`, `br_if`, `br_table`, `nop` and `unreachable`: `R_c` = 1.0000148, `R_p` = 2.1218213, geometric middle 1.45666;
   - counting only v128 and f64 operations, constants left out: `R_c` = 1.0000000, `R_p` = 3.1333478, geometric middle 1.77013. That middle is above every protocol read of P-RD12 (gate reads 1.686 and 1.643; process reads 1.5908 to 1.690): under that convention the gate does not convict the plant.

   Of the three, item 1.1's `R_p`, 2.1045, is the nearest to P-RD12's time reads (1.5908 to 1.690, reads 5 to 7).
2. **f > 0.349404**, where f is the time of a line inside `$fd_encounter` (a pulse line) over the time of a line outside it. P-RD12's `rd_hop(300)` runs 2,767,090,200 lines inside `$fd_encounter` and 1,626,603,210 outside it; `fd_beat(20)` runs 461,181,000 and 1,626,569,951. Against `fd_beat(20)`, P-RD12's call runs 2,305,909,200 more pulse lines and 33,259 more other lines. So P-RD12 reads

   (1,626,603,210 + 2,767,090,200 f) / (1,626,569,951 + 461,181,000 f),

   which is above 1.4507 exactly when f > 0.349404, on both families. At f ≤ 0.349404 it is at most the bar, and the plant goes uncaught. The control reads 1.0000154 to 1.0000197 for every f from 0 to 1. Read 7 measured f, as a bare `rd_encounter` line over a bare `rd_shift` line, at 0.4753 to 0.5345 in four runs (its table; outputs kept in `A/apply1/runs/` and `A/rev_adv/prem/`). At those f the formula gives 1.5938 to 1.6580, the classes' own prediction to four digits, and P-RD12 read 1.5908 to 1.6459 (`A/apply1/calc.out` holds the arithmetic).

The G-RD12 harness prints f beside each gate read (item 1.5).

**1.4 Time against count.** For the control, time follows the count: its process reads are 0.897 to 1.018 in reads 5 and 6 and 0.9448 to 1.0178 in read 7, against `R_c` = 1.0000154.

P-RD12 adds 2,305,909,200 pulse lines to the control's call, and 1,200 others. A pulse line runs at 0.4753 to 0.5345 of a shift line's time (read 7). So its time ratio sits below its count of 2.1045: its process reads are 1.620 to 1.690 in reads 5 and 6 and 1.5908 to 1.6459 in read 7, where the classes' times predict 1.5938 to 1.6580.

The bar sits below every plant read and above every control read of reads 1 to 3 and 5 to 7, except the slow control read of 1.950. The margins, in the logarithm:

| side of the bar | read | margin |
|---|---|---|
| below the plant | lowest best-of-5 plant read, 1.537 | 0.0578 |
| below the plant | lowest P-RD12 process read of read 7, 1.5908 | 0.0922 |
| below the plant | lowest process read of reads 5 and 6, 1.620 | 0.1104 |
| below the plant | lowest gate read of reads 5 and 6, 1.643 | 0.1245 |
| above the control | highest best-of-5 control read other than 1.950, 1.178 | 0.2082 |
| above the control | highest process read of reads 5 and 6, 1.018 | 0.3542 |
| above the control | highest control process read of read 7, 1.0178 | 0.3544 |

A single pair or a single placement is not a read; in read 7 they fall on both sides of the bar (item 1.5).

**1.5 The protocol.** Three fresh Node processes run one after another, each under `nice -n 19`. In each process:

1. Set up G-RD12(a)'s fixture.
2. Take two pairs and drop them, at placements of 28 and 85 pushed arguments.
3. Take nine pairs, `i` = 0 to 8.
   - Pair `i` times `fd_beat(20)` then `rd_hop(300)` when `i` is even, and the other order when `i` is odd.
   - Both calls of the pair run below `round(512 i / 9)` pushed arguments of 8 bytes each. Neighbouring pairs therefore sit 448 or 456 bytes apart, over one 4,096-byte period of the stack.
   - The pair's ratio is `t(rd_hop(300)) / t(fd_beat(20))`, each call timed by `process.hrtime`.
4. The process's read is the median of its nine ratios.

The gate's read is the median of the three process reads. It is GREEN when it is at most the bar.

Printed with each process's read: its nine ratios, the median times of the two calls, the load average before the process, and the share of all cores' time busy and stolen by the host during it (`/proc/stat`).

Printed beside the gate's read: f, from one more fresh process after the three, `protocol.mjs` mode `premise 9`, with that process's control and P-RD12 reads and the classes' prediction of P-RD12 (item 1.3, the second premise).

The instrument is `A/bar/protocol.mjs`, modes `gate 3 9` and `premise 9`. The tier's G-RD12 harness carries it as written.

Why each step is there, in read 7's kept outputs:
- The two dropped pairs: the first pair of a process read below its process's median of 16 in 6 of 8 processes (control 0.750, 0.982, 0.902 and 0.810 below, 1.087 and 1.011 above; plant 1.504 and 1.597 below 1.6450 and 1.6815). The first calls themselves fall inside the range of the calls after them: the first `fd_beat(20)` took 167 to 172 ms and the first `rd_hop(300)` 153 to 167 ms, against 146 to 259 ms for the 136 calls after them.
- The spread placements: with address randomisation off, the stack placement alone put the control's ratio at 1.832, 1.853, 1.861 and 1.847 in 4 of 4 processes at a pad of 3,392 bytes, RED under both bars, and at 0.996 and 1.270 at 16 bytes either side. A read taken at one placement is that placement's read.
- The medians: they replace "best of 5", which picks the luckiest placement. Single pairs ran from 0.621 to 1.518 for the control and from 1.358 to 2.218 for the plant, on both sides of the bar, while each process's median of 16 held at 0.9805 to 1.0040 for the control and at 1.6450 and 1.6815 for the plant.

**1.6 G-RD12, as amended.** The text of G-RD12 from its start up to "(b) The staked benchmark" becomes:

"**G-RD12, the cost.** Left out of CI by `--no-cost`. (a) At side 24, `fd_init(24, 1, pi/24, -1/3, 0.25)` and `rd_init(24, 1, 1, 1, pi/24, -1/3, 0.25)` with the random state of seed 5 in both fields. One call `rd_hop(300)` (300 fine hops) is timed against one call `fd_beat(20)` (twenty beats) by the protocol of amendment 1, item 1.5. The two calls are the same shifts and pulses. The read is at most 1.4507, the geometric middle of the two counted ratios, `R_c` = 1.0000154 for the control and `R_p` = 2.1045 for P-RD12 (amendment 1, items 1.2 and 1.3). Beside the read is printed f, the time of a pulse line over a shift line (amendment 1, item 1.5); the bar convicts P-RD12 while f > 0.3494 (amendment 1, item 1.3)."

Part (b) is unchanged. The prototype reads that follow it in the frozen text stand as the record of best-of-5.

**1.7 P-RD12.** Its text is unchanged. Its "shown" column becomes the protocol's read: 1.686 on the amended family, and 1.643 on the committed family. The best-of-5 ratios stand as the prototype's record.

### 2. The family's pulses at Lean's strata

**2.1 The fault.**
- `fd_beat` shifts hop `h` and then asks `$fd_hit(h)`, which reads bit `h` of the mask (`20_encounter_simd.wat`, `$fd_hit` at lines 1149 to 1158, called at lines 1178 and 1197). The pulse therefore lands after `h + 1` sub-steps.
- The masks are written in Lean's count: bit `n` is a pulse after `n` sub-steps, which is how `rs_hit`, `rs_step`, `HITS`, `rs_prefix_pulses`, scene 14 and `encounter.rs` read them.
- The contact tier's `$pair_run` reads `rs_hit(1, h)` after the shift of hop `h`. It is late by the same one sub-step.

**2.2 The change.** Two lines of WebAssembly text and four hosts, committed together and alone, after this amendment and before any rerun.

`engine/kernel/src_relational_simd/20_encounter_simd.wat` (`a9a15fa32324b5ff606a79086b8ec6f9ff3ffb3baee04c138a2b2520af14e1f0` → `4b7f40b5d0e4429334f4b76150555f64ba3a3e37a8a4bcf792060758e7eb603f`), in `$fd_hit`, line 1157, the shift count of the mask:

```diff
-          (local.get $h))
+          (i32.add (local.get $h) (i32.const 1)))
```

`engine/kernel/src_contact_simd/contact.wat` (`78b22f31887d6fe250fbdf00d7b0c67e63ee1b0c386722b2a43411e3be3bc61c` → `0fa565e7b93f77281c6787ca9e612625340310f2a764c2561c7f231122909eb9`), in `$pair_run`, line 205:

```diff
-    (local.set $hit (call $hit (i32.const 1) (local.get $h)))
+    (local.set $hit (call $hit (i32.const 1) (i32.add (local.get $h) (i32.const 1))))
```

What follows from these two lines:
- `$fd_hit(h)` reads bit `h + 1`. The pulse after hop `h` is the pulse after `h + 1` sub-steps, in the mask's own count.
- Hop 14 reads bit 15, which is 0 in both masks.
- `fd_beat_inv` asks `$fd_hit(h)` before undoing hop `h`, and the contact tier's inverse contact comes before its shifts. The inverse pulses therefore mirror the forward ones: under schedule 0 the inverse undoes the pulse after sub-step 14 first, then 11, 9, 6, 4 and 1.
- The tier's fragments do not change (`60_reader_simd.wat` `772f56fd`, `70_reader_marks_simd.wat` `555f3e6d`). Its `rd_hop` and `rd_hop_inv` call the family's `$fd_hit(h)` and follow it.
- `rs_hit` itself does not change. `$hit` reads bit `h` and refuses only `h > 15`. No `rs_*` path changes either.

Four hosts place PAIR_B themselves, one sub-step late:
- `engine/kernel/walkers.mjs` (`91c786955df064c2670d06bc8ca1afa57975af3c11fa77013d0e8fbdd60fcb4a` → `d3b29aa5c7f74afe2c4621cac3ac3b26f151bd9de246fe4cc368be1b141195d1`):
  - line 153, in `walkers()`: the pin `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583` becomes `40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8`;
  - line 186, in `execute(contactOnly,inv)`: `const hit=w.rs_hit(1,step);` becomes `const hit=w.rs_hit(1,step+1);`.
- `engine/kernel/collective.mjs` (`7f8d3d964e507982f113776435eba9dabf7d47f5059e9f512b7a0f7b5889855f` → `6a0e767418254c284ffd98d0df3ca990c4a774b24ab4d66cc8609e48a4bc6d55`): line 286, in `evolve()`: `if(r===2||r===3) {` becomes `if(r===1||r===2) {`. Here `r = step % 5`. Its pin of the collective kernel (line 9) does not change.
- `engine/kernel/clusters.mjs` (`778370aac65dd512086f1ae461626bb1d0a4dc3d8983bdc48ccaf6e7793a27ce` → `bc910995271fff4746fd1311775177b5e9173e369b1a3754afe45b6d9747dd76`), lines 120 and 121, in `cluster()`:
  - `// has at most 6t-1 remaining units (PAIR_B starts after X1 Y1 Z2).` becomes `// has at most 6t remaining units (PAIR_B starts after X1 Y1).`;
  - `const kernelL=causal?Math.min(L,12*beats):L;` becomes `const kernelL=causal?Math.min(L,12*beats+2):L;`.
- `engine/kernel/collective_boxes.mjs` (`66327e04eed26dadff3a2d0e703a56092336b5a26d387116f6f86b34aa845934` → `a6021439be471149f9a4f2583a324d10e5b8c59e00b76d2725ec82369c2e98e8`): line 43, in `boxes()`: `Math.min(L,12*beats)` becomes `Math.min(L,12*beats+2)`.

Why the causal box grows by 2:
- The first PAIR_B pulse now comes after X1 Y1, at place (1,1,0).
- After `t` beats, the remaining travel is 6t − 1, 6t − 1 and 6t units on x, y and z.
- The support at fixed parity is 6t x 6t x (6t + 1).
- The least even box is 12t + 2: 14, 26 and 38 at t = 1 to 3. It was 12t (`A/paths/out/paths.txt` section 12).

`channels.mjs`, `pair_depth.mjs` and `collective_spin.mjs` place no pulse and do not change.

**2.3 The rebuilt kernels.** `build_relational_simd.sh` is unchanged. The digests are for wasm-tools 1.264.0; that build reproduces the committed bytes from the committed fragments (`A/paths/out/paths.txt` section 4).

| module | committed | amended |
|---|---|---|
| `kernel_relational_simd.wasm` | `9bbe340a49d157726bc330b8048853184c7800e49d3f0d778b4538d0f39d6cdd`, 10,870 B | `c6195249a74e9d5a015b1837699f9e89bf76a647cb8d125647cbe3707d022aa4`, 10,873 B |
| `kernel_contact_simd.wasm` | `a426bb25c184e72cb7ef8ba1d5461177dbea5c932bc476deb026c683f5ebb3f1`, 13,807 B | `26966504a62faf486788de648bb19aa145920b11e4be2e14b46d5f2742fe77df`, 13,813 B |
| `kernel_walkers_simd.wasm` | `474fa987e25e1bdf9dc4681726a558501db76f5f5ab8bd3e8732deedd6841583`, 15,279 B | `40908bcdb86fd179636f23b6d7d721f62f225104c64c478dae768202aecb63a8`, 15,285 B |
| `kernel_collective_simd.wasm` | `5c09dbb3b1619957961a4ea5439a5c115852f98f960de0141b0e3d492efb4bdd`, 1,430 B | unchanged: built from `collective.wat` alone, which has no schedule |
| the tier, on the prototype's fragments | `f0658d0d011637152c122e763d02efa593190ece98805bf3c3187a4846db076a`, 18,362 B | `15ff71522b1cd04a8d9b4a5cba68b568059f0f580c74017ea0777867d22dd9bf`, 18,365 B |

`docs/ladder/kernel_relational_simd.wasm` is the live page's copy (`9bbe340a`). `live_simd.html` offers "PAIR_A (edge middles)", "PAIR_B (face middles)" and "STEP (all 15 hops)", and on the amended bytes its pulses fall where those labels say. The copy takes the amended bytes in a commit of its own, shown to the research lead with the push, because a page is the research lead's.

The water-cube page serves the tier. `docs/water-cube/cube.mjs` (untracked, the cube port's file) fetches `../holon-draw/kernel_reader_simd.wasm` and pins it at lines 28 to 32: sha256 `7d533471be16e6a563337011d69937889fe387995317643620cd26c57e3325d9`, 18,362 B, the prototype tier as reviewed (`conformance/unify/reader_tier/README.md` lines 126 and 133). The file on disk, `docs/holon-draw/kernel_reader_simd.wasm` (untracked), is `f0658d0d`, 18,362 B, the prototype tier on the committed family. On the amended family the tier is `15ff7152`, 18,365 B. The page's picture takes no turning pulse: its walk is `rd_init(L, tiers, 0, 1, 0, -1/3, 0)`, encmask 0, and its smoke check W-06 runs `fd_init(18, 1, 0, -1/3, 0)` at `theta = 0` (`docs/water-cube/smoke.mjs` line 253). Its served copy and its pin take the tier's bytes as the tier's fragments enter, in a commit of their own, on the research lead's word, because a page is the research lead's.

**2.4 Schedule 2** is the walk with a pulse after every hop: after sub-steps 1 to 15, at every place of the beat (in each frame an edge middle, two face middles, an edge middle and a corner). It names no stratum. `$fd_hit` answers 1 for it before it reads a mask, so its bytes and its walk do not change (0 differing doubles, `A/paths/out/paths.txt` section 11). G-RD10's count for it stays `30 x (10 x 2 + 15 x 8) = 4200 u`. Its G-RD12 bar by the closed form of item 1.3 is 1.35263 at side 24.

**2.5 Section 3.2, restated.** The hop table gains the rows that place each pulse:

| p | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| axis | 0 | 1 | 2 | 1 | 0 | 1 | 2 | 0 | 2 | 1 | 2 | 0 | 1 | 0 | 2 |
| weight | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 1 | 1 | 1 | 2 | 1 | 1 |
| code `4*axis + weight` | 1 | 5 | 10 | 5 | 1 | 5 | 9 | 2 | 9 | 5 | 9 | 1 | 6 | 1 | 9 |
| sub-steps taken after hop `p` | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 |
| place, `CubeWalk.pos (p + 1)`, in sites | 1,0,0 | 1,1,0 | 1,1,2 | 1,2,2 | 2,2,2 | 2,3,2 | 2,3,3 | 4,3,3 | 4,3,4 | 4,4,4 | 4,4,5 | 5,4,5 | 5,6,5 | 6,6,5 | 6,6,6 |
| `oddCount` of the place | 1 | 2 | 2 | 1 | 0 | 1 | 2 | 2 | 1 | 0 | 1 | 2 | 2 | 1 | 0 |
| frame position | 1 | 2 | 3 | 4 | 5 | 1 | 2 | 3 | 4 | 5 | 1 | 2 | 3 | 4 | 5 |
| schedule 0: bit `p + 1` of `0x4a52` | 1 | 0 | 0 | 1 | 0 | 1 | 0 | 0 | 1 | 0 | 1 | 0 | 0 | 1 | 0 |
| schedule 1: bit `p + 1` of `0x318c` | 0 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 | 0 | 1 | 1 | 0 | 0 |

The two paragraphs of 3.2 that begin "`hit(schedule, p)`:" and "The pulse follows hop `p`" are replaced by:

"`hit(schedule, p)` is the pulse that follows hop `p` (0 to 14). Schedule 2: every hop. Schedule 0: bit `p + 1` of `0x4a52`. Schedule 1: bit `p + 1` of `0x318c`. Bit `n` of a mask is a pulse after `n` sub-steps of the beat, which is Lean's count (`CubeWalk.pos n` is the place after the first `n` sub-steps; `RelationalEndToEnd.six_pulse_geometry`).

Within a frame, position `i` is the place after `i` of its five hops: 0 a corner, 1 an edge middle, 2 and 3 face middles, 4 an edge middle, 5 the far corner.

Schedule 0 pulses after hops 0, 3, 5, 8, 10 and 13, at frame positions 1 and 4: the edge middles (`pairA`). Schedule 1 pulses after hops 1, 2, 6, 7, 11 and 12, at positions 2 and 3: the face middles (`pairB`). In every frame these are the interior places of their kind, and the only ones (`RelationalEndToEnd.interior_strata`, `interior_exhaustive`).

Hop 14 reads bit 15, which is 0 in both masks. G-RD2 pins these places on bits against a reference written from this text."

The words of 3.4's `step(j)` and `unstep(j)` are unchanged; they call `hit(schedule, h)` as restated.

**2.6 G-RD2 and its plants, re-made on the amended family.** G-RD2's text becomes:

"**G-RD2, fifteen hops are one beat, at Lean's places.** EXACT. For sides 6, 12, 18, 24, schedules 0, 1, 2 and twists `(0, 0, 0)`, `(0.3, -0.7, 1.1)`, `(1.9, 0.4, -2.2)` (36 cases): `fd_init(L, s, pi/24, -1/3, 0.25)`, `rd_init(L, 1, 1, s, pi/24, -1/3, 0.25)`, the twist, and the random state of seed `100 + case` in both fields.

(a) Fifteen `rd_hop(1)`, each returning `(h + 1) mod 15`; then `fd_beat(1)`; the two fields are the same bytes. Then `fd_beat_inv(1)` and `rd_hop_inv(15)`; the same bytes again. `fd_side`, `fd_volume` and `fd_field_bytes` are as before.

(b) The hop reference. A host program written from Appendix R and section 3.2 takes the same start through `shift` and then, when `hit(s, h)`, `pulse`, for `h = 0` to 14. Of the kernel it reads only `TW` and `ROT`. Tier 0's field equals the reference's bytes after every `rd_hop(1)` at sides 6 and 12, and after the fifteenth at all four sides.

(a) holds the tier to the family. (b) holds both to Lean's places, which (a) cannot do: a fault in the family's `$fd_hit` moves the tier and the family together (P-RD2c)."

Seen on the amended scratch family (`A/write/gates/plants_amend.out`): 0 forward, 0 backward, 0 against the reference, 0 family globals moved.

In section 9's table, P-RD2 is replaced and P-RD2c is added. `F` is the family's `20_encounter_simd.wat` as amended. A plant on `F` is built from a copy of the family's three fragments. Section 9's matching rule, one exact replacement of once-occurring text with white space free, holds for both.

| plant | fragment | the text | becomes | gate | shown on the scratch build |
|---|---|---|---|---|---|
| P-RD2 | A | `(if (call $fd_hit (local.get $h)) (then (call $fd_encounter (i32.const 0))))` | `(if (call $fd_hit (i32.sub (local.get $h) (i32.const 1))) (then (call $fd_encounter (i32.const 0))))` | G-RD2 | `9da4f00b`: 10,755,248 bytes forward, 10,719,161 backward, 23,665,660 against the reference |
| P-RD2c | F | `(i32.eq (global.get $SCHEDULE) (i32.const 1))) (i32.add (local.get $h) (i32.const 1)))` | `(i32.eq (global.get $SCHEDULE) (i32.const 1))) (local.get $h))` | G-RD2 (b) | `f0658d0d`, the prototype's own bytes: 0 forward, 0 backward, 23,665,660 against the reference. G-RD1 turns red too (291,577 bytes, 4 returns), since its committed family is built from the unplanted fragment |

Section 9's sentence on P-RD2 becomes:

"P-RD2 is the schedule one sub-step late: the family's places before amendment 1. Under schedule 0 its pulses follow hops 1, 4, 6, 9, 11 and 14, at frame positions 2 and 5. At hop 0 it reads bit 0, which is 0, and under schedule 2 it is the control. P-RD2c is the family's own `$fd_hit` before amendment 1."

The frozen P-RD2 put Lean's places into the tier (under schedule 0, pulses after sub-steps 1, 4, 6, 9, 11 and 14 on the committed family, `A/paths/out/paths.txt` section 11). On the amended family it reads bit `h + 2`, which does not model the fault this ruling removes, so it is replaced.

**2.7 Every other number that moves, and how each is re-pinned.** "Seen" is the amended scratch family (`A/write/gates/plants_amend.out`, `A/write/gates/g12.out`, `A/write/f2e/`). Each re-pin is made by group 3 (item 3.4) on the fragments as they enter.

| where | frozen | why it moves | seen | re-pinned as |
|---|---|---|---|---|
| G-RD0 | 18,362 B, `f0658d0d` | the family's fragment | 18,365 B, `15ff7152` | `pins_reader_simd.sha256` written from the build of the fragments as they enter |
| G-RD1 | against `kernel_relational_simd.wasm` `9bbe340a` | the committed family is rebuilt | 0 bytes, 0 returns against `c6195249` | rerun against the rebuilt family |
| G-RD2 | item 2.6 | the places | 0, 0, 0, 0 | item 2.6 |
| G-RD3 | the twin's hit reads bit `p` (`W/t_twin.mjs`), and the reference is written from 3.2 as frozen | the places | the twin reading bit `p + 1`: 0 differing bytes at every step and 0 differing returns on the four stacks | the reference written from the amended text; the twin's hit re-made |
| P-RD3 | 6,082,647 bytes | the fields its views are taken of | 6,083,484 | the new total. G-RD3's script takes its first `rd_view` before any hop, so the 36,216 bytes there do not move |
| G-RD4 | largest `d` 4.417e-16; `kappa` 5.695; 0.0073 of its bar | `hit(1, h)` as restated: pulses after hops `5c + 1` and `5c + 2`, still two a frame, so the bar `(95 kappa + 41) u` stands | 4.112e-16; 5.695; 0.0069 | the new values |
| P-RD4 | `d` = 1.501 | the same | 1.501 | unchanged at four digits |
| G-RD9 | no pinned number | pulses on tier 0 | GREEN: 0 calls moved something; the two walks are equal | rerun |
| G-RD10 | 1.437e-15 in 2-norm, 2.342e-17 largest component | the places | 1.436e-15, 2.776e-17 | the new values. The bar `2040 u` stands (six pulses a beat) |
| P-RD10 | 691 clock words, 1.416 | the same | 691, 1.415 | the new values |
| P-RD1 | 181,883 bytes, 5 returns | the fields | 181,563 bytes, 5 returns | the new values |
| P-RD2b | 0 forward, 16,392,581 backward | the fields | 0, 16,391,034 | the new values |
| G-RD12, P-RD12 | items 1.6, 1.7 | | | |
| section 7 | "`kernel_relational_simd.wasm` (sha256 `9bbe340a...`)" | the rebuild | | `c6195249a74e9d5a015b1837699f9e89bf76a647cb8d125647cbe3707d022aa4`. The 42 names, their order and their signatures do not change |
| Appendix R | `20_encounter_simd.wat` `a9a15fa3...`; evidence: the prototype's G-RD2 | the family's fragment | G-RD2 (a) and (b): 0, 0, 0 on the 36 cases | `4b7f40b5d0e4429334f4b76150555f64ba3a3e37a8a4bcf792060758e7eb603f`. The evidence is G-RD2 (a) and (b). R.1 to R.3 do not change: neither operation reads the schedule, and R.3 quotes only `shift` and `encounter`. R.3's `fdref.mjs` digest, `b192783f`, is the explorer's file before its kernel path (line 7) was rewritten for the repository; the committed copy, `a1f604de`, differs on that line alone |
| section 9, last paragraph | "control all GREEN; 22 of 22 caught" | P-RD2 replaced, P-RD2c added | G-RD1 to G-RD11 and G-RD13 GREEN on the control; 22 plants caught by the gates' run and P-RD12 RED by the protocol, 23 of 23 | group 3's control and its count of the 23 plants caught |
| section 10, "It states" 1 | G-RD2 on bits, forward and back | (b) | | adds: "and its pulses fall at Lean's strata, edge middles under schedule 0 and face middles under schedule 1 (G-RD2 (b))" |
| section 10, "does not state" 2 | 0.2207, 1.203e-2, 8.167e-16; `d / r` 1.0906 along (0.36, 0.48, 0.8) and 0.2957 along x at r = 0.0125; 4e-16 along y | the explorer read them on the old places | 0.2207 and 1.203e-2, the same digits; 7.739e-16; `d / r` 0.0629 and 0.1301; 4.195e-16 along y | the numbers of group 1's rerun of `02F_encounter.mjs`. The sentence's finding stands at Lean's places: the coarse pulse fails at zeroth order at mix 0.25, the uniform state closes at mix 0 tripled, and a plane wave pays at first order off the y axis |

These do not change on bits, and were seen equal: G-RD5 with all its pinned decimals, G-RD6, G-RD7, G-RD8, G-RD11 and G-RD13, and the plants P-RD0, P-RD5, P-RD6, P-RD6b, P-RD7, P-RD7b, P-RD8 to P-RD8e, P-RD9, P-RD11, P-RD11b and P-RD13. On their paths encmask is 0 or no hop is taken, so no pulse is placed. G-RD6 (a) is checked inside G-RD3; it is an identity on bits, and it holds on whatever field the walk leaves.

**2.8 The other amendment, rejected.** Moving the pulse before the shift also puts schedules 0 and 1 at Lean's places (0 doubles differ from item 2.2's walk). But it makes schedule 2 pulse after sub-steps 0 to 14: a pulse at the beat's start and none at its end. That walk differs from today's schedule 2 in 2,592 doubles forward and 2,370 after the inverse. It also changes 8 lines of `20_encounter_simd.wat`, 6 of `contact.wat` and 20 of `60_reader_simd.wat`, against 2, 2 and 0 for item 2.2.

### 3. The records made on the old schedule

**3.1 How they stand.** Every record listed here was made on the family as committed before item 2's code commit. Each stands as the record of that schedule:
- its file is not edited and its numbers are not replaced;
- it replays from the commit before the code change;
- a rerun on the amended family writes beside it:
  - a program that holds the old places or an old pin runs from a copy, `<name>_places_amend.mjs`, beside it;
  - every output goes to `<name>_places_amend.out`, beside the old output.

On the new schedule, a record's verdict is the rerun's, on one condition. Where a frozen stake or contract fixes the places in its own text or pins a committed kernel, its verdict on the new schedule is decided only under an amendment of its own, committed alone before the rerun that decides it and saying what was already seen. A rerun made before that amendment is a record beside the old one and decides no verdict. Three are named here: RCA-GAUGE-CONE-1, under its amendment 3 (item 3.2); A5, under an amendment of its own (item 3.3); and this contract, under this amendment. TAGGED-RETURN-1 and TRIPLE-CELL-1 are drafts, and re-make their text before either freezes (item 3.3).

**3.2 Group 1: the field walk (`fd_*`) and its referee algebra.** Group 1 runs before any stake that reads `fd_*` or the tier freezes. TAGGED-RETURN-1's draft 3 withdrew its reader-tier gate G-TR6 (its section 4) and reads the walker kernel, which is group 2's.

- **RCA-GAUGE-CONE-1's amendment 3.** The stake's amendment 1 writes the old places into its own operator. `RCA_GAUGE_CONE1_AMENDMENT1.md` line 10 reads "`U(k) = step_14 ... step_0`, `step_h = E S_h` on hops 2, 3, 7, 8, 12, 13 (`PAIR_B`)": the encounter after hop `h`, so pulses after sub-steps 3, 4, 8, 9, 13 and 14, with one of each frame's two at an edge middle (frame position 4). Its A7 (line 47) pins `kernel_relational_simd.wasm` `9bbe340a`. The stake (`RCA_GAUGE_CONE1_STAKE.md`, frozen at commit `f349de5c`) witnesses the kernel at commit `0fd14532` (line 5) and names "`PAIR_B` (face middles, hops 2 & 3 per frame, 6 pulses/beat)" (line 13), which are Lean's places. `RCA_GAUGE_CONE1_AMENDMENT2.md` is on record, so the next is amendment 3. It is committed alone, before the reruns `legacy_places_amend.mjs` and `nodes_places_amend.mjs` that decide the stake's verdict and the node check's on Lean's places. It:
  - restates amendment 1's line 10 at Lean's places: `step_h = E S_h` on hops 1, 2, 6, 7, 11 and 12;
  - pins `c6195249a74e9d5a015b1837699f9e89bf76a647cb8d125647cbe3707d022aa4` in A7, and as the kernel that the stake's witness line (line 5, commit `0fd14532`) names;
  - states what the node check reads at `(pi/2, pi/2, 0)` and `(pi/2, 0, 0)`, where the identities of `RCA_GAUGE_CONE1_NODE_CHECK.md` (lines 10 to 17) fail on Lean's places;
  - names as already seen `A/write/bands/` (the equal-copy pair at ±3.119776038 at `(pi/2, 0, 0)` and at ±0.021816616 at `(pi/2, pi/2, 0)`; the node identities there failing by 1.259e-2 on each spin) and this amendment's "What was already seen".

  A run made before amendment 3, `A/write/bands/` among them, is a record and decides no verdict.
- **The gauge-cone referee algebra.** `conformance/unify/rca_gauge_cone1/legacy.mjs` holds the old places: `MASK` at line 10, pulse tests at lines 141 and 309. `run.mjs` reaches it in the modes `all`, `gates` and `census`.
  - Rerun: `legacy_places_amend.mjs`, which reads bit `h + 1` after hop `h`, in the modes `all` and `census`, beside `run_2026-12-15.out` and `census_2026-12-15.out`.
  - It re-reads `conformance/unify/RCA_GAUGE_CONE1_RESULTS.md`: G-GC0 (1.414e-14), P-GC0, G-GC3, G-GC1a, G-GC1, G-GC1b, G-GC2 (`Z_B`), the band table and the `48^3` census.
  - Under amendment 3 it decides the stake's verdict on Lean's places. NOT-READ fires on any red gate or uncaught plant (`RCA_GAUGE_CONE1_STAKE.md` line 45). The old schedule's NOT-READ stands as that schedule's record.
- **The node check.** `conformance/unify/rca_gauge_cone1/nodes.mjs` holds the old pin at lines 7 and 8.
  - Rerun: `nodes_places_amend.mjs`, with the pin `c6195249...`, beside `nodes.out`. It records the kernel's residuals.
  - The verdict under `conformance/unify/RCA_GAUGE_CONE1_NODE_CHECK.md`, IDENTITIES-VERIFIED (`nodes.out`: worst component error 9.512e-15 on 24 waves, least missing-layer residual 0.11263544 on eight plants, quoted in `RCA_GAUGE_CONE1_OBSTRUCTION.md` lines 28 to 30), is the old schedule's record.
  - On Lean's places the identity at `(0, pi/288, 0)` holds, and those at `(pi/2, pi/2, 0)` and `(pi/2, 0, 0)` fail (1.259e-2 in the referee algebra). The node check's verdict on Lean's places is decided under amendment 3 too.
- **The obstruction** (`conformance/unify/RCA_GAUGE_CONE1_OBSTRUCTION.md`).
  - These parts hold for any timing within the `pi/4` budget and stand: its opening statement (a zero inside `|k| < 1/4`), "Bound for arbitrary pulse axes", "Why a zero must remain" (the winding 3), and the first paragraph of "Exact identities for the shipped kernel" (the equal-copy zero at `k_y = pi/288`, where every operator turns spin about y and the order of the hops does not enter).
  - The second paragraph of "Exact identities for the shipped kernel" is the old schedule's record: "signs `--++-+` and cancel ... The equal-copy pair lies exactly on the pi and zero cuts".
- **The tier-reader explorer** (`conformance/unify/reader_explore/tier-reader/`).
  - Every program that imports `fdref.mjs` runs from a copy that imports `fdref_places_amend.mjs`: `fdref.mjs` with `fdHit` reading bit `h + 1`. These are `01_check_kernel.mjs`, `01b_sanity.mjs`, `02_tier_closure.mjs`, `02F_encounter.mjs` and `03` to `06`.
  - `fdref.mjs` itself stays; Appendix R.3 quotes it.
  - The rerun re-reads `01_check_kernel` and the section 2 tables of `REPORT.md`. `02F_encounter.mjs`'s rerun is already seen in scratch (above); group 1 makes it in the repository.

**3.3 Group 2: the contact tier and the walker, collective and cluster hosts.** Group 2 runs before TAGGED-RETURN-1 or TRIPLE-CELL-1 freezes, and before A5 is read again. The host `conformance/unify/rca_gauge_cone1/run.mjs` gives every mode below.

- **The contact tier.** `conformance/unify/rca_gauge_cone1/contact.mjs` holds the old pin at lines 8 and 9. Its referee loop takes the five hops of a frame and tests `if(h===2||h===3)` at line 84.
  - Rerun: `contact_places_amend.mjs`, with the pin `26966504...` and the test `h===1||h===2`, run the way `run.mjs --bench` runs `contact.mjs`, beside `contact.out`.
  - It re-reads `conformance/unify/RCA_CONTACT_TIER_RESULTS.md`: 1.44e-17 at L = 6, 4.74e-17 at L = 3, and the spin minor 0.0218073 at L = 4.
- **The programs that run through the amended engine hosts.** These run unchanged, with outputs to `*_places_amend.out`. The hosts in `rca_gauge_cone1/` import the engine hosts or load the contact kernel with no pin of their own.

  | run | record |
  |---|---|
  | `run.mjs channels --bench` and `uniform.mjs` | `conformance/unify/RCA_CAUSAL_RESULTS.md` |
  | `run.mjs clusters` and `run.mjs clusters --bench` | `conformance/unify/RCA_CLUSTER_RESULTS.md` |
  | `run.mjs collective --bench` | `conformance/unify/RCA_COLLECTIVE1_RESULTS.md` |
  | `run.mjs pairs --bench` | `conformance/unify/RCA_PAIR_RETURN1_RESULTS.md` |
  | `conformance/unify/rca_gauge_cone1/walkers.mjs --bench` | `conformance/unify/RCA_N_WALKER_RESULTS.md` |

- **The causal window** is 12t + 2 on Lean's places. At density 1/72 the population tails P[Bin(N − 1, (side/L)^3/8) >= 3] are:
  - L = 12: 0.561903 (side 12 either way);
  - L = 18: 0.856313 at side 14 (0.572587 at side 12);
  - L = 24: 0.854942 at side 14 (0.575047 at side 12).

  The truncation gate reads NOT-READ either way.
- **A5** (`conformance/unify/A5_OMITTED_BOUND_STAKE.md`, read under its amendment 3).
  - Its line 47 (rule DSTAR) fixes "causal side 12 (S = 6, V = 216)", the side that `collective_boxes.mjs`'s `min(L, 12 beats)` gives at one beat. On Lean's places the window is side 14 (S = 7, V = 343).
  - A5 is read again only after an amendment of its own moves the window, together with every program line that fixes it, all under `conformance/unify/a5_runs/`:
    - `a4a_profile.mjs` line 27 (`side=12, S=6, V=216, limit=20, m=12*beats`);
    - `a5_heldout.mjs` line 21 (`m=12*beats`);
    - `a5_gates.mjs` line 109 (G-COST, `n=19,S=6,V=216`), line 140 (G-SET19, `n=19,S=6`) and line 164 (`box:{n,S,V:216}`);
    - `profile_second.mjs` line 2 (`V = 216, side = 12`) and line 3 (`m = 12`);
    - `plants/count_plant.mjs` lines 12 and 15 (the planted throws `'2,6,1'` and `'10,6,1'`, at S = 6) and lines 13 and 16 (their labels, "S=6").

    `A5_OMITTED_BOUND_RESULTS.md` names `profile_second.mjs` at line 224, pins it (`dba5f8ba`) at line 322, and pins `a5_gates.mjs` (`cfa17532`) at line 342.
  - Its records stand as the old schedule's: `A5_OMITTED_BOUND_RESULTS.md` with its depths 15, 17 and 17 and its 216-site window, `conformance/unify/a5_runs/logs/`, `study/forward/kernel.a5.omitted_bound/records/` and `study/forward/found.a5.omitted_bound/`.
- **The explorers.**
  - These run unchanged through the amended kernels and hosts: `shear-exact`'s `shear.mjs`, `pulse.mjs` and `linkjet.mjs`, `collective-kubo`, and `kinetic`'s `k1_reproduce.mjs`, `k3_collide.mjs`, `k3_debug.mjs`, `k3_record.mjs`, `k3b_fixedk.mjs` and `k3c_multibeat.mjs`, and the lead's `fd_probe.mjs`, `triple_probe.mjs` and `triple_rel.mjs`. `k4_closure.mjs` and `k5_tiers.mjs` follow them on their new outputs. So do `shear-exact`'s readers of its run files: `analyse.mjs` and `runlog.mjs`, which read `out/*.json`, and `cmp.mjs` and `show.mjs`, which read the run files named on their command line.
  - `triple-cell`'s `tri.mjs` runs from `tri_places_amend.mjs`, with the pin `40908bcd...` and `rs_hit(·, h + 1)`. The programs that import it (`bind.mjs`, `free1.mjs`, `gate.mjs`, `hop.mjs`, `longavg.mjs`, `pair2.mjs`, `thirds.mjs`) run from copies that import the copy.
  - These are not rerun, because they take no pulse: `kinetic/k2_free.mjs` (`theta = 0`), `read-walk`, the lead's `axis_cells.mjs`, `pulse_keep.mjs`, `read_diffusion.mjs` and `tier_closure.mjs`, and `shear-exact`'s `kickcheck.mjs` and `linkcheck.mjs` (travel only).
  - Each explorer's `REPORT.md` and outputs, and the explorers' index `conformance/unify/reader_explore/README.md`, stand as the old schedule's record.
- **The stakes.** TAGGED-RETURN-1 and TRIPLE-CELL-1 re-make, in their own mends and before either freezes, their replayed numbers, their pins (`40908bcd...`, `walkers.mjs` `d3b29aa5...`) and their sentences on the places. Their files and their reviews (`study/forward/kernel.g9.tagged_return/reviews/`, `study/forward/kernel.c148.triple_cell/reviews/`) are not this amendment's.

**3.4 Group 3: the tier.** Group 3 runs before any fragment of the tier enters the repository:
- every gate and plant of this contract on the amended family;
- the second author's reference, written from the amended text;
- the twin's hit, re-made;
- G-RD12, read by the protocol, with f printed beside it;
- Appendix R's evidence;
- 23 plants.

**3.5 Numbers in root documents.** Each moving number is decided by the run named for it here. The rows decided by group 1's gauge-cone reruns are decided under RCA-GAUGE-CONE-1's amendment 3 (item 3.2). A root document changes only on the research lead's word.

| where | the number or the words | record | the run that decides it |
|---|---|---|---|
| `GANTT.md:131` (A4) | "At depth one the bounds on L = 12, 18, 24 are 0.111 to 0.124 against `1e-6` (NOT-READ)" | `RCA_PAIR_RETURN1_RESULTS.md` (0.11094, 0.12121, 0.123791) | group 2, `run.mjs pairs --bench` |
| `GANTT.md:136` (A14) | "The kernel equals `U(k)` to `1.414e-14` on 16 plane waves" | `RCA_GAUGE_CONE1_RESULTS.md`, G-GC0 | group 1, `legacy_places_amend.mjs all` |
| `GANTT.md:162` (B6) | "derive the occupations and limit order at the zero and π cuts" | `RCA_GAUGE_CONE1_OBSTRUCTION.md`, `RCA_GAUGE_CONE1_NODE_CHECK.md` | group 1, `nodes_places_amend.mjs` and `legacy_places_amend.mjs census`. In the referee algebra the equal-copy pair sits pi/144 off both cuts. The same line's "the shifted minimum at `k_y = π/288`" stands |
| `GANTT.md:167` (B8, B10) | "`Z_B` negative on y at L = 18, moving 8.6 % with `q`" | G-GC2 | group 1, `legacy_places_amend.mjs all` |
| `CAMPAIGNS.md:1152` | "`NOT-READ`" | `RCA_GAUGE_CONE1_RESULTS.md` | group 1, `legacy_places_amend.mjs all`. The same line's "retains a zero inside `\|k\| < 1/4`" stands |
| `CAMPAIGNS.md:1153` | `1.44e-17` at L=6; `4.74e-17` at L=3 | `RCA_CONTACT_TIER_RESULTS.md` | group 2, `contact_places_amend.mjs --bench` |
| `CAMPAIGNS.md:1155` | `1.14e-13` | `RCA_CLUSTER_RESULTS.md` | group 2, `run.mjs clusters` |
| `CAMPAIGNS.md:1156` | `48.375 MiB` at L=24, order three | `RCA_CAUSAL_RESULTS.md` | group 2, `run.mjs channels --bench` (box side 14) |
| `CAMPAIGNS.md:1157` | L=24 population tail `3.58e-11`; "rank-one excitation bound above budget" | `RCA_COLLECTIVE1_RESULTS.md` | group 2, `run.mjs collective --bench` |
| `CAMPAIGNS.md:1158` | `0.123791`; `2.27e-14` | `RCA_PAIR_RETURN1_RESULTS.md` | group 2, `run.mjs pairs --bench` |
| `STEELMAN.md:57` | `2.85e-14`, `3.41e-13`, `2.27e-14`; depths 15, 17 and 17; "the 216-site window" | causal, collective and pair-return records; A5 | group 2: `channels --bench`, `collective --bench`, `pairs --bench`; A5 after its own amendment |
| `papers/IV.md:37` (C.1) | `$1.44\times10^{-17}$` at `$L=6$` | contact tier | group 2, contact |
| `papers/IV.md:44` (C.2) | "use side `$\ell=\min(L,12t)$`" (`min(L, 12t + 2)` on Lean's places); `$2.85\times10^{-14}$` | `RCA_CAUSAL_RESULTS.md` | group 2, `channels --bench` |
| `papers/IV.md:45` (C.3) | `$3.41\times10^{-13}$` | `RCA_COLLECTIVE1_RESULTS.md` | group 2, `collective --bench` |
| `papers/IV.md:46` (C.4) | depths 15, 17 and 17; "the 216-site window" | A5 | A5, after its own amendment |
| `papers/IV.md:101` (C.7) | spin minor 0.0218073 at L = 4 | contact tier | group 2, contact |
| `papers/IV.md:102` (C.8) | `$1.14\times10^{-13}$`; 0.123791 | `RCA_PAIR_RETURN1_RESULTS.md` | group 2, `pairs --bench` |
| `papers/IV.md:188` | `contact.wat` (`78b22f31887d`) | | the code commit (`0fa565e7b93f`) |
| `papers/V.md:114` | "returns NOT-READ" | `RCA_GAUGE_CONE1_RESULTS.md` | group 1, `legacy_places_amend.mjs all`. The same line's `k_y=\pi/288` stands |
| `papers/V.md:117` (C.4) | `$3.41\times10^{-13}$` through six walkers; `$3.577\times10^{-11}$` of probability outside at `$L=24$`; "excitation rank one fails its `$10^{-6}$` gate" | `RCA_COLLECTIVE1_RESULTS.md` | group 2, `run.mjs collective --bench` |
| `papers/CLAIMS.tsv` lines 43, 44, 46, 49, 51, 83, 84 | the quotes of IV lines 37, 44, 45, 102, 46, 101 and 102 | | change with IV |

No line of `papers/CLAIMS.tsv` quotes `papers/V.md` line 114 or 117; line 54 quotes line 104, whose `pi/288` stands.

**3.6 Other documents that quote the old schedule.** These are records and are not edited:
- `conformance/unify/RCA_KERNEL_BRIDGES.md`: C1's plane-wave comparison to `1.414e-14`.
- `conformance/unify/RCA_GAUGE_CONE1_AMENDMENT1.md:47`: `9bbe340a`, and its line 10's hops 2, 3, 7, 8, 12, 13; amendment 3 restates both in a file of its own (item 3.2). `RCA_GAUGE_CONE1_AMENDMENT2.md:7`: "remains `NOT-READ`".
- `conformance/unify/END_TO_END_AUDIT_M4.md:258`: `Z_B` −6542, −5982.
- `conformance/m1/M1_STANDING.md`, lines 86 to 94: CONTACT-EQUIV-1, `contact.wat` built as `a426bb25`. The referee it owes is written against the amended contact tier.
- `conformance/unify/A9A_LOCAL_STATE_STAKE.md` (draft 1), lines 383 and 411: 0.0218073.
- `engine/kernel/SPEC_READER_REVIEW.md`: the review's reads on the old places.
- The digests of the kernels on disk on their dates. A remake after the code commit finds the amended bytes where these name the committed digests:
  - `study/forward/cone.b16a.quantitative/soundness_checks.mjs` lines 266 to 276, and its `SOUNDNESS.tsv` rows 693, 703 and 704;
  - `study/forward/found.a9a.local_state/SOUNDNESS.tsv` rows 701, 704, 707, 708, 714, 716, 717 and 719;
  - `study/forward/found.a9a.local_state_2/SOUNDNESS.tsv` rows 1186, 1189, 1192, 1193, 1199, 1201, 1202 and 1204.
- The archived root documents under `archive/`, and the banked working files under `conformance/unify/reader_tier/` and `conformance/water_observatory/cube_port/`, stay as the records of their dates.

**3.7 The order of work.**
1. This amendment, committed alone.
2. Item 2.2's change, committed alone: the two lines of text, the three rebuilt kernels and the four hosts.
3. `docs/ladder/kernel_relational_simd.wasm`, in a commit of its own, on the research lead's word.
4. Group 1, with RCA-GAUGE-CONE-1's amendment 3 committed alone before the reruns that decide its verdict; then group 2, with A5's own amendment before A5's read; then group 3. Each rerun is committed with its outputs beside the old ones.
5. The tier's fragments, reference, hosts and pins, once group 3 is GREEN with 23 of 23 plants caught.
6. The water-cube page's served copy and its pin (item 2.3), in a commit of their own, on the research lead's word.
7. The root documents, on the research lead's word, each number from the run named for it in item 3.5.

## What does not move

In this contract:
- every gate, bar and plant not named in items 1 and 2;
- every export's name, order and signature;
- Appendix R's R.1 to R.3;
- the hop table and the hop codes;
- schedule 2's walk, on bits.

In the family and its pages:
- `rs_hit` and every `rs_*` path, the ladder's scene 14 and `holon-draw-ladder`'s `encounter.rs`, which already pulse at Lean's places;
- `kernel_collective_simd.wasm` (`5c09dbb3`), and its pins in `engine/kernel/collective.mjs` line 9 and `docs/ladder/encounter.mjs` line 6;
- `channels.mjs`, `pair_depth.mjs` and `collective_spin.mjs`.

Records whose numbers do not depend on where a pulse falls:
- `RCA_CLUSTER_RESULTS.md`'s truncation masses 0.56190315, 0.99823529 and 0.9999999967, and "only `L=6`". These come from the parity replay (`causal:false`), which uses the whole box.
- The obstruction's opening statement, its bound for arbitrary pulse axes, its winding-3 argument and its equal-copy zero (item 3.2).
- The zero at `k_y = pi/288`, and with it `CAMPAIGNS.md:1152`'s "retains a zero inside `|k| < 1/4`", `GANTT.md` lines 135, 142, 162 and 166, and `papers/V.md`'s `pi/288` at lines 104 and 114.
- ASTRA-SCREEN-1's 141x lift, which `CLAUDE.md` cites. Its `kept_nodes.mjs` weights the frame's positions: (1/2, 0, 0, 1/2, 0) for PAIR_A and (0, 1/2, 1/2, 0, 0) for PAIR_B, which are Lean's places.
- Section 10's 0.2207 and 1.203e-2, which print the same digits at Lean's places.
- The stakes' closed forms and contact-off runs, named under "The stakes' replays".
- The explorers' runs that take no pulse.

## Files

`A/` = `/tmp/claude-0/s/139123152730/scratchpad/work/amend1/`; `W/` = `.../work/tier-and-stake/`; `P/` = `.../work/rd-review-apply/runs/`. `RT/` = `conformance/unify/reader_tier/`, where commits `27433b88` and `c52da7da` banked copies of these directories. The last column names the committed copy with the same bytes (sha256 compared), or says the file is in the scratch folder alone.

| file | sha256 | committed copy |
|---|---|---|
| `A/bar/bar.mjs` | `808e43b825b019329330958039610d7b0d56a16c498931a1c2787c1a9b993540` | `RT/amend1_snapshot/bar/bar.mjs` |
| `A/bar/count.mjs` | `cf9d819527b2e0c2e11dec13238ecd81714b77dddce35603c63ead76fb5dee41` | `RT/amend1_snapshot/bar/count.mjs` |
| `A/bar/protocol.mjs` (= `A/write/protocol.mjs`) | `127c7c8957ce240830b2fe4f6b59112867d8f260d39a72d88efaad8cd031a143` | `RT/amend1_snapshot/bar/protocol.mjs` |
| `A/bar/state.mjs` (= `A/write/state.mjs`) | `6bf0134d78071253ac2b18decd072e176352f870518e10e6de69947b79722e51` | `RT/amend1_snapshot/bar/state.mjs` |
| `A/bar/wat.mjs` (= `A/write/wat.mjs`) | `73da406ea5391999d5d9b4510223f0e7f9bc2d039a9bbdb535da395f60d4bcc1` | `RT/amend1_snapshot/bar/wat.mjs` |
| `A/bar/counts.json` (committed family) | `1732a8aae751cfa0e9ea026bbeb984021d4f9f8a5edb9d7d10db4fcf46be8b5b` | `RT/amend1_snapshot/bar/counts.json` |
| `A/bar/pairs.mjs` | `afb9e7b85abded9172f24417f15f31795630c0f376d2ef99927440618db40144` | `RT/amend1_snapshot/bar/pairs.mjs` |
| `A/bar/diag.mjs` | `5ac1c497600b330102e32bc905405c36b6f13b2c9a388c791819c7a078d8766e` | `RT/amend1_snapshot/bar/diag.mjs` |
| `A/bar/diag2.mjs` | `7876a91868e298b2d1fbebfdbfa636d5ff931696b7002cdb6e280a5042fd77be` | `RT/amend1_snapshot/bar/diag2.mjs` |
| `A/bar/diag3.mjs` | `f294bedf0ef5cc5178b8a16a245a6bce729db033f26d0bac3515329bcb97cfe6` | `RT/amend1_snapshot/bar/diag3.mjs` |
| `A/bar/diag4.mjs` | `f850db40f37eeae83aca4b3d69ba145c9491fbda4e2830389867d31466aedf14` | `RT/amend1_snapshot/bar/diag4.mjs` |
| `A/bar/diag5.mjs` | `4c05ea678ea33e0650471ef4b3a38eb11ee4b134b5d461cc0d1f6825d33fc754` | `RT/amend1_snapshot/bar/diag5.mjs` |
| `A/bar/diag6.mjs` | `dd9bd8c9abc7af3b3235b7aa5a3305be3521bc5ba17e871ffcfc35d45c2452c4` | `RT/amend1_snapshot/bar/diag6.mjs` |
| `A/bar/diag7.mjs` | `df4ea9044e8fc8b12244e798ab7a99ed179145d01e965976babf6e3d7836157a` | `RT/amend1_snapshot/bar/diag7.mjs` |
| `A/bar/diag8.mjs` | `2838c1ab7632f9cbbabad811cb543cfecf22d6cb3cba614c4b06aec11c4b1fb7` | `RT/amend1_snapshot/bar/diag8.mjs` |
| `A/bar/build_reader_simd.sh` (= `A/write/build_reader_simd.sh` = `W/build_reader_simd.sh`) | `2cc6750e05e4ca13ff37aebb7673b8bea9c4d31826ea4c368250d26bb0290041` | `RT/prototype/build_reader_simd.sh` |
| `A/write/bar.mjs` | `d2854a71debb93df861a67ad1940c3b2951ca3a7f4c42462b410fe2640189b22` | `RT/amend1_snapshot/write/bar.mjs` |
| `A/write/count.mjs` | `d5e7b931a82f96717cb082fbd3f12a9c3db3dd18eae044ea73a2a6d4a52e2328` | `RT/amend1_snapshot/write/count.mjs` |
| `A/write/counts.json` (amended family) | `ee5206713c2e414b29aa4aeb3fc92aa96e190d21ca6f347614d2e9a9f274c912` | `RT/amend1_snapshot/write/counts.json` |
| `A/write/bar_amended.out` | `8557ea91784b8df7e82f158f916f183cd0051ee7ba47e3a323801bd8fc0e14ab` | `RT/amend1_snapshot/write/bar_amended.out` |
| `A/write/protocol_old_family.out` | `0237cad1702e2f01192042be8aa5973fdf05ddf992719476785967c7b496002d` | `RT/amend1_snapshot/write/protocol_old_family.out` |
| `A/write/protocol_amended_family.out` | `906645e392411be5fb3a7aa8ff27d30b362466681135bfa503334456c52fb7a8` | `RT/amend1_snapshot/write/protocol_amended_family.out` |
| `A/write/fam_a/00_memory_simd.wat` | `15c574f77cef339cebb82ede8cb444f9073475d7f8cf33b2ce41d12c5aaa4ae4` | `engine/kernel/src_relational_simd/00_memory_simd.wat` |
| `A/write/fam_a/20_encounter_simd.wat` | `4b7f40b5d0e4429334f4b76150555f64ba3a3e37a8a4bcf792060758e7eb603f` | `RT/amend1_snapshot/write/fam_a/20_encounter_simd.wat` |
| `A/write/fam_a/50_marks_simd.wat` | `8ec34e43b19e119fedcd29587234b97d96540eebdbb69b4f8182a07ebac3d8cb` | `engine/kernel/src_relational_simd/50_marks_simd.wat` |
| `A/write/plant2c/fam/20_encounter_simd.wat` (P-RD2c's planted fragment: the committed `a9a15fa3` with one line break taken out, lines 1156 and 1157) | `9d369792a49b8ab08bd79f78bc2bd180528646cc642a5857f67d18c5bfe4aab4` | `RT/amend1_snapshot/write/plant2c/fam/20_encounter_simd.wat` |
| `A/write/gates/fdref_amend.mjs` | `1e4462e9d758cadd463f88b78c15bdd632a04e1dc938e597abfc32df75d4a2c5` | `RT/amend1_snapshot/write/gates/fdref_amend.mjs` |
| `A/write/gates/t_reader_amend.mjs` | `2c3b73a4f726c87b626f6817fcb5e084bed07ddfb46819f67a7aaece360f31a4` | `RT/amend1_snapshot/write/gates/t_reader_amend.mjs` |
| `A/write/gates/t_twin_amend.mjs` | `c7b104e85a7230b443723980521251708fcf963fab5a04d868a679feaa3644de` | `RT/amend1_snapshot/write/gates/t_twin_amend.mjs` |
| `A/write/gates/mkplants.mjs` | `28ced4d6fe48008f50b89758d457e4720850075ed82b1b94cf90e75396221c38` | `RT/amend1_snapshot/write/gates/mkplants.mjs` |
| `A/write/gates/plants_amend.mjs` | `1ef460878aa471419b103c2062c04dc0e8ad5c56cf3d196db963c8d5ef91fcd9` | `RT/amend1_snapshot/write/gates/plants_amend.mjs` |
| `A/write/gates/g12.out` | `141136a1c3e168f4de0ff359ba2afdea8844bf7fa0b7c50a11171a2507d7b1c8` | `RT/amend1_snapshot/write/gates/g12.out` |
| `A/write/gates/plants_amend.out` | `54e31dbc8722fa2753d65b21d44654309823305619d8b2cd1cb611c99c22ede3` | `RT/amend1_snapshot/write/gates/plants_amend.out` |
| `A/write/bands/bands.mjs` | `69778919c056947c6e8287a45ad28d6fefdf7e08c83d5ec83b70ace312ecc354` | `RT/amend1_snapshot/write/bands/bands.mjs` |
| `A/write/bands/nodes_check.mjs` | `d3ccc5d1d790c67c2bccb32e82de87168b62972abc821123817c3f3753c57a3e` | `RT/amend1_snapshot/write/bands/nodes_check.mjs` |
| `A/write/bands/cuts.mjs` | `584429575ed3367a5b4c20db63ef655e0ed23366a720da24c503bcd8c95ac928` | `RT/amend1_snapshot/write/bands/cuts.mjs` |
| `A/write/bands/bands.out` | `c43ca5f08bdf67ebcb6e3d24f24bb01066672f93504bf4721795a1fb67b318b3` | `RT/amend1_snapshot/write/bands/bands.out` |
| `A/write/bands/nodes_check.out` | `2002104e4a4ad233bb8a5e40c9cc19499821a97e9f658409ccb700cd73d27400` | `RT/amend1_snapshot/write/bands/nodes_check.out` |
| `A/write/bands/cuts.out` | `d0f0f2b92d9bcff3d4a100407c0012d74abb45e53fd1f28b85c167e19ef38f74` | `RT/amend1_snapshot/write/bands/cuts.out` |
| `A/write/hosts/collective_boxes.mjs` | `a6021439be471149f9a4f2583a324d10e5b8c59e00b76d2725ec82369c2e98e8` | `RT/amend1_snapshot/write/hosts/collective_boxes.mjs` |
| `A/write/f2e/02F_places_amend.mjs` | `d79080fa4716aa058673c10e63a078543ae936b0756a9bb3f1e1ee123c5b6420` | scratch alone |
| `A/write/f2e/fdref_f2e_amend.mjs` | `b7763a872d854a9b1f4f65ca174bed2e521299208d0464cd36a1f0824fe1712a` | scratch alone |
| `A/write/f2e/out_02F_replay.txt` | `3704b085b87feba1f696716a921b3010818461100115166a75b2be9aa00106e6` | equal to `conformance/unify/reader_explore/tier-reader/out_02F.txt` |
| `A/write/f2e/out_02F_places_amend.txt` | `b3c477c580500368f9708f3b05459600bbebb25d8e73a387c8b7f3b1e7771e1d` | scratch alone |
| `A/paths/paths.mjs` | `f31faddba86fb0a5dd7a9f0f1018a5ec19ed9255210defd7d1fdf230f4526221` | `RT/amend1_snapshot/paths/paths.mjs` |
| `A/paths/edits.mjs` | `b514cda2b54155d1b9bf35aaff70282c550f2290fcff28441f8e28061ef15c1d` | `RT/amend1_snapshot/paths/edits.mjs` |
| `A/paths/build.mjs` | `78e6c154f3ab684acf1464e7a03d31f90db39656ec013f58caf2d4afa269f5fd` | `RT/amend1_snapshot/paths/build.mjs` |
| `A/paths/lean.mjs` | `979f8457ab665645a0c0e73d78767e023192757539e448509205197ffae27215` | `RT/amend1_snapshot/paths/lean.mjs` |
| `A/paths/out/paths.txt` | `3de3d9ea3f0d038001a57bf98e58868d73295510c47f6913b4fa9f776f6b78a9` | `RT/amend1_snapshot/paths/out/paths.txt` |
| `A/paths/mirror/walkers.mjs` | `d3b29aa5c7f74afe2c4621cac3ac3b26f151bd9de246fe4cc368be1b141195d1` | `RT/amend1_snapshot/paths/mirror/walkers.mjs` |
| `A/paths/mirror/collective.mjs` | `6a0e767418254c284ffd98d0df3ca990c4a774b24ab4d66cc8609e48a4bc6d55` | `RT/amend1_snapshot/paths/mirror/collective.mjs` |
| `A/paths/mirror/clusters.mjs` | `bc910995271fff4746fd1311775177b5e9173e369b1a3754afe45b6d9747dd76` | `RT/amend1_snapshot/paths/mirror/clusters.mjs` |
| `A/apply1/timed.sh` (the wrapper of read 7's runs: time, load average before and after, Node, cores, nice 19) | `4b6a2341d6770c9a6a15a574f90a1b4d26704479b4cd056fcfb39df0cf660c8e` | scratch alone |
| `A/apply1/runs/premise_amended_1.out` | `636f51654af6aeb1ad38c2713a464afe547a790675194a7b3088cb314952d8a4` | scratch alone |
| `A/apply1/runs/premise_amended_2.out` | `3b9a9d8c640c13e9c986465dbb6e14d25d2478482bb77485872832d964fbb3d9` | scratch alone |
| `A/apply1/runs/premise_committed_1.out` | `c506fcaaf5f14a4134c7c9cde205512b466b74e523a64804360f5d5e773a1a64` | scratch alone |
| `A/apply1/runs/pairs_committed.out` | `eb0a6ad72da5bfade16a05d84cb668df6476d793b5abe2bb77988b3bb7fb1cf1` | scratch alone |
| `A/apply1/runs/pairs_amended.out` | `a39f233676015d8b657eb56207468d92d5c32eb33b2e0939e47bddd8e885890e` | scratch alone |
| `A/apply1/runs/diag_firstcalls.out` | `5831957b9cb485c17825b0efc99f64d4bfd1f1b16879ee60402ab7bfa756b85d` | scratch alone |
| `A/apply1/runs/diag7_pad3392.out` | `65eda89de245353bdb2826f6657e32f602f062292cc0298f815b842f2efde96b` | scratch alone |
| `A/apply1/runs/diag7_sweep_3296_3488.out` | `40e9bd0c2c3d78d7c11c071f702c05318bd67b0bacc1b011fd33eb786a6db7b7` | scratch alone |
| `A/apply1/regime/rt_regime.mjs` | `7925287f0896e4e9f84195d50fc2777e03a89aa074ca86c026879ab4d138317c` | scratch alone |
| `A/apply1/regime/rt_regime.out` | `c02fef70d74a99b7c329ccd2a9459bb8abfd8606e200793906c7b80df3f37113` | scratch alone |
| `A/apply1/calc.mjs` | `6c7b405f7c1877071de554de0946760a499cb70b06a14aabe37430e13a590e82` | scratch alone |
| `A/apply1/calc.out` | `038171e0a64b590297a3cdabaadafccadb312c12802b1078ff838097faaf29ea` | scratch alone |
| `A/apply1/count_alt/count_alt.mjs` (`A/rev_adv/count_alt.mjs` with its output folder alone changed, line 8) | `91ecfaf361ccd1a70f1477d0ee0aa17b1396a3f7dd706f12d293c4dbf53028f2` | scratch alone |
| `A/apply1/count_alt/count_alt.out` | `cf17e72ac78f85ee0c0c7faae7b6418bee76cacbd9fbd4d1c7315c32d990cffa` | scratch alone |
| `A/rev_adv/count_alt.mjs` | `97f4cf1840d55a3fba47abdb8ab813ad514ecbbfe89a64badf8738c570bba36e` | scratch alone |
| `A/rev_adv/count_alt.out` | `f528a72c7b7da5dadd9fb57247fb6e0f5d73c9d7413ea990fc50719d2ca723d4` | scratch alone |
| `A/rev_adv/lib.mjs` (= `A/apply1/count_alt/lib.mjs`) | `72ab3e0424de4f46fb8fbf2fcfb1f2c142b4676edce1480645ffd2797baa3fc4` | scratch alone |
| `A/rev_adv/places.out` | `564a636d932e62fe48c5f5b8778cc0746348d4586179bf7bf738d4753f786031` | scratch alone |
| `A/rev_adv/prem/premise_run1.out` | `61162297620292d5026639ef1e6946fd8c125aa7b010fbbe87b09fd1052ea1fd` | scratch alone |
| `/tmp/claude-0/s/139123152730/scratchpad/review/amend1_review.txt` (the adversarial review) | `a4104fbb9c631423473fe8db03e2cd8ca90ee543dccf6127a746b3f29aafcd03` | scratch alone |
| `W/src_reader_simd/60_reader_simd.wat` | `772f56fd9a9d6ce5ba904e03fba24b8ff117a5b4dce17ee4c8ff0bcafb0ea42b` | `RT/prototype/src_reader_simd/60_reader_simd.wat` |
| `W/src_reader_simd/70_reader_marks_simd.wat` | `555f3e6de0a486fdba7f1dd055f5769255611eb1902466183df2951c7b8044a1` | `RT/prototype/src_reader_simd/70_reader_marks_simd.wat` |
| `W/t_reader.mjs` | `74f14856f51b763016f3b7d6c5b4fee7fb1738b5c385acf168a6b6f6dcdf02c7` | `RT/prototype/t_reader.mjs` |
| `W/t_twin.mjs` | `dc9dd7ebd92ff70c43572f5cef9839894c08a055c312eea13675c51b1ef57da0` | `RT/prototype/t_twin.mjs` |
| `W/plants_reader_proto.mjs` | `ecd34442d006ca643a78f7fa8daab58f74e304694ab7e5d7fbf357eb6567a9bd` | `RT/prototype/plants_reader_proto.mjs` |
| `P/gates_final.txt` | `c0f96144d19d1fa28b6da1750b9d4e5b21039eb6f01439acada98a81fed3af01` | `RT/prototype/build/gates_final.txt` |
| `P/plants_final.txt` | `d378eaf7439b37eb30fbe36afc0c51e74bc265a201f8fb497d0afcfdc372339b` | `RT/prototype/build/plants_final.txt` |

The builds named above are rebuilt from these files: `A/bar/build/` holds `f0658d0d` and `17fd29fa`, `A/write/build/` holds `15ff7152` and `ac615ea1`, `A/write/plant2c/reader_p2c.wasm` is `f0658d0d` (also committed as `RT/prototype/kernel_reader_simd.wasm`), and `A/paths/build/` holds `c6195249`, `26966504`, `40908bcd`, `9da4f00b` and `64ed6dc9`.

Read 7 ran from copies with the same bytes (sha256 compared): `A/apply1/prem_amended/` holds `A/write/`'s `protocol.mjs`, `state.mjs`, `count.mjs`, `wat.mjs`, `counts.json` and `build/` (`15ff7152`, `ac615ea1` and their counted copies `e81fed43` and `6a4fd3ae`), with `A/bar/pairs.mjs` and `A/bar/diag.mjs`; `A/apply1/prem_committed/` holds `A/bar/`'s `protocol.mjs`, `state.mjs`, `count.mjs`, `wat.mjs`, `counts.json`, `pairs.mjs`, `diag.mjs`, `diag7.mjs` and `build/` (`f0658d0d`, `17fd29fa` and their counted copies `a989f59e` and `c0c98582`). `diag7.mjs` ran in place in `A/bar/`.

## The review

One adversarial review was applied in one pass before this commit: `/tmp/claude-0/s/139123152730/scratchpad/review/amend1_review.txt` (sha256 `a4104fbb9c631423473fe8db03e2cd8ca90ee543dccf6127a746b3f29aafcd03`), verdict FIX-THEN-COMMIT, on the draft of 596 lines (sha256 `e1df1acc671798152fb0b4a899ccb0e90599a2cd2266ab2583376b0b5e113c1b`). The reviewer's scratch is `A/rev_adv/`. One line per item:

1. RCA-GAUGE-CONE-1 re-decided with no amendment of its own: applied. Item 3.2 names its amendment 3, what it restates and pins and what it names as seen; item 3.1 gains the condition for every frozen stake or contract whose text fixes the places or pins a committed kernel; items 3.5, 3.6 and 3.7 follow it.
2. The counted bar's two premises: applied. Item 1.3 states item 1.1's line convention, with the other two conventions' ends, and f > 0.349404, with the lines inside and outside `$fd_encounter` and read 7's f; item 1.5 prints f beside each gate read, and item 1.6's text names it. The review's counts, threshold and alternative ends were replayed with the same digits.
3. Read 4's numbers with no kept output: applied by rerunning. Read 7 makes `protocol.mjs premise`, `pairs.mjs`, `diag.mjs` and `diag7.mjs` again with their outputs kept and prints the four setarch ratios, 1.832, 1.853, 1.861 and 1.847; items 1.4 and 1.5 no longer cite read 4; the nine programs are pinned in "Files" with their committed copies; the opening of "What was already seen" says which reads keep their verdict under both bars.
4. `shear-exact/linkjet.mjs`: applied, in "The six explorers" and in item 3.3, with the four readers `analyse.mjs`, `runlog.mjs`, `cmp.mjs` and `show.mjs`.
5. A5's program lines: applied in item 3.3, with `plants/count_plant.mjs` lines 12 and 15 added to the review's lines 13 and 16, and the results file's lines 224, 322 and 342.
6. Two root-document lines: applied as the rows `GANTT.md:131` and `papers/V.md:117` of item 3.5, with the sentence on `papers/CLAIMS.tsv`.
7. The round trips' regimes: applied. Each now gives its side, its state's construction and scale, its measure, angle, charge, mix and twist, remade by `A/apply1/regime/rt_regime.mjs`, with the review's unit-norm figures beside them. One correction to the draft: `paths.mjs` runs `pair_beat`'s full sector at side 2, not 4, and its relative sector with pair momentum (0.4, 0.7, 1.0); the review's own `pair_beat` state is another state, as it says.
8. The water-cube page: applied in item 2.3 and as item 3.7's step 6.
9. The pulses at Lean's places: held by the review; no change.
10. The inverse stays exact: held; no change beyond item 7's quote of its figures.
11. The bar from its counts: held; no change.
12. No bar widened by hand: held; no change.
13. No record relabelled or erased: held; no change.
14. Root-document numbers left to the research lead's word: held; item 6's two rows are under the same word.
15. Files and citations: held; "Files" gains the rows of items 3 and 7 and the review's own records.
