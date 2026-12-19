# ARRAY-DRIVE-1 stake (FROZEN 2026-12-06, nothing run): does a driven region of a GPU change how a response crosses it, as the walk's slab does in kind?

**FROZEN 2026-12-06** as V8, on the research lead's word after the review's "Last check on V7": F1 to F4 and its minor line applied exactly. Nothing below changes after this freeze except by an amendment committed alone. V7: the review's "Second read on V5" applied in full (it supersedes the read of V4): K1, K2, N3, N4, N5, the energy-counter check, V5-1 to V5-6, the omnibus void test, both nulls in the plants; with the research lead's ruling on V5-4 (minimum cluster sizes, else L1). V6: K1 to K3 and N1 to N5 applied on V5. V5: the review's addendum A1 to A4 applied, with the research lead's rulings on it (R-REF is a report; floors also cleared by a within-campaign label permutation; the clock rule read as treated and as kept; Q6: both non-root inferences of the layout count as readable). V4: the adversarial review (`array_review/ARRAY_DRIVE1_REVIEW.md`, 6 critical, 13 major, 13 minor) applied in full, with the research lead's rulings on C1 (arm W maps to the construction W0 of DRIFT-2 amendment 2), M1 (a power-matched slab arm S4) and C2 (constant-fraction timing, per-sensor pre-pulse thresholds as the fallback). Section 17 lists where each finding went. V7 is kept as `array_review/ARRAY_DRIVE1_STAKE_V7.md`, V6 as `array_review/ARRAY_DRIVE1_STAKE_V6.md`, V5 as `array_review/ARRAY_DRIVE1_STAKE_V5.md`, V4 as `array_review/ARRAY_DRIVE1_STAKE_V4.md`, V3 as `array_review/ARRAY_DRIVE1_STAKE_V3.md`. No run has been made and no GPU kernel has been launched for this draft. The only device reads were `nvidia-smi --query-gpu=name,memory.total` (one `NVIDIA GeForce RTX 4090 Laptop GPU, 16376 MiB`) and `nvidia-smi --query-gpu=display_active` (`Disabled`).

## 0. In plain words

The walk proves that a region of one lattice can carry signals twice as fast as its surroundings, by an exact rearrangement of the sites: inside the region the step is the plain step doubled, outside it is the plain step, and at the two walls a fixed spin-flip rule moves the one clashing site of each sector into the other sector's hole (`Drive.lean`, `slab_perm`, `slab_front_twice`). Momentum is conserved in each bulk, and the walls take the difference (`bulk_translation_invariant`, `wall_breaks_translation`). How much a wall reflects is not in the Lean file; it is DRIFT-2's staked run. DRIFT-2 section 17 adds that a time boundary couples the two bands at the gap frequency `Omega = 2 omega`, twice the pattern's own frequency.

CIRISArray is an instrument that reads physical common causes in a GPU (supply rail, clock control, scheduler, shared cache, heat) through the timing jitter of small software oscillators. This stake uses the GPU as a medium and asks three questions of it:

1. **Speed.** When a known step of load is switched on at one end of the chip, does the sensors' response to it arrive later the farther they are, and if so, does it cross a block of SMs at a different pace when the block is driven as the slab is (interior and walls together), compared with the same block undriven, with a drive of its walls alone, with a drive of its interior alone, and with the same drive far away?
2. **Reflection.** When the block is driven as the slab is, does part of that step come back toward the source from the block's near edge? Does a drive of the walls alone do it?
3. **Build-up.** When the slab drive repeats at twice one of the array's own measured frequencies, does a response at that frequency grow from cycle to cycle and lock in phase to the drive, where the same drive off resonance does not?

The GPU is a medium. Nothing in this stake concerns the vacuum, light, or any claim about what the universe is made of. Each line ends in one of three kinds of answer. **YES**: the chip, as a medium, shows the slab's behaviour in kind. **NO**: there is a response front to read, and the driven block does not change it (SAME, NONE). **NOT READ**: there is no response front to read at all (NOWAVE), so the line says nothing about the slab either way. None of the three touches a theorem of `Drive.lean`; those are proved on the lattice and stay proved. Under the coupling layout (section 5), a YES is a pace per coupling rank, not per distance on the die.

**The expected outcome, stated before the run (section 12):** NOT READ on speed and reflection (no response front in the undriven chip that survives the position-shuffle null; SPEED-NOWAVE, REFLECT-NOWAVE), and BUILD-NONE. The reasons are the instrument's own record.

## 1. What the walk side says, with sources

From `origin/main:lean/CIRISHolon/Drive.lean` and `origin/omega/drift2:conformance/omega/DRIFT2_STAKE.md` and `DRIFT2_AMEND1.md`.

- `slab_perm`: a slab `[a, b)` with doubled hops inside, single hops outside, and the wall rule `(b - 1, +) -> (b - 2, -)`, `(a, -) -> (a + 1, +)` is a bijection of the sites with displacement at most 2. `naive_slab_not_injective` / `_surjective`: without the wall rule, position-dependent hop length is not a step.
- The wall rule is tied to the doubled interior. Applied to a plain (hop-1) interior it is not a bijection: with `a = 10, b = 20`, `(10,+)` and `(10,-)` both go to `(11,+)`, `(19,+)` and `(19,-)` both go to `(18,-)`, and `(9,-)` and `(20,+)` have no preimage (the review's `w.py`). No theorem of `Drive.lean` covers a wall on a plain interior.
- `slab_front_inside`, `slab_front_outside_*`, `slab_front_twice`: deep inside, a site moves `2n` half-cells in `n` steps; deep outside, `n`. The front inside is twice the front outside.
- `net_flux_const`, `slab_flux_zero`: the net flux through every cut is the same (zero for the slab); the crossing count per direction is 1 outside and 2 inside.
- `bulk_translation_invariant`, `wall_breaks_translation`: momentum is conserved in each bulk; the walls take the difference.
- `m_tick_slab_perm`, `reverse_slab_undoes`: the region can tick `m` times per outside tick for every integer `m`; DRIFT-2 amendment 1 stakes the echo (campaign 112).
- Not in the Lean file: amplitudes, the on-site rotations, the reflection at the wall. DRIFT-2 measures what the wall reflects; DRIFT-2 sections 13 to 18 stake reflection against ramp length at a time boundary and name `Omega = 2 omega` as the gap frequency.
- **W0, outside `Drive.lean`.** DRIFT-2 amendment 2's reviewer defines W0: a spin flip on the origin sites `[x0, x0 + z)` and `[x1 - z, x1)` before each hop. That reviewer states that it is bijective and reproduces `slab_perm`'s images for the states that move, and that it also turns the component that does not move, so it is not `Drive.lean`'s wall rule. These properties are defined in DRIFT-2 amendment 2; they are not proved in Lean and not checked here. W0 is a construction of that amendment, and its reflection is read there.

The walk is unitary and reversible; the GPU is dissipative and classical. Every comparison here is in kind, never in number. No walk number is carried to the bench as a prediction for the chip.

## 2. The question

On one RTX 4090 Laptop GPU, read by a placed, simultaneous-sampling array, with a block of SMs chosen before any data, and beyond the bars of section 9 (family-wise 5 % per line):

(i) Does a known step of load at the source produce a response front ordered by distance in the undriven chip (pilot P0)? If it does: does the slab drive at matched power (arm S4: injectors interleaved through the block's interior and on its two boundary pairs) change the pace of that front across the block, or return part of it from the block's near edge; does a drive of the boundary pairs alone (arm W) or of the interior alone (arm N) do either; and does none of this happen with the same drive far away (F4, F8) or absent (C0)?

(ii) Does the slab drive repeated at twice a natural frequency grow a phase-locked response at that frequency, where the same drive off resonance does not?

## 3. The dictionary

D is a definition, made here; A is an assumption, to be tested or carried. The research lead rules on every A before the freeze.

| walk | bench | status | note |
|---|---|---|---|
| site `y` | one SM, identified by the hardware register `%smid` | D | the smallest unit at which a sensor or an injector can be placed and verified |
| position along the driven axis | the layout of section 5: either the measured coupling layout (if the clustering rule of section 5 passes on P0), with distance the rank of an SM's coupling to the source, or layout L1, with distance the SM index | D for the label; under L1, **A-ORDER**, named as an assumption: SM index order is a spatial order on the die | NVIDIA does not publish the floorplan; no driver query reports the SM-to-GPC map (section 16, Q6). The two non-root inferences of section 5 are measurements of the geometry, not readouts |
| distance | SM-index steps; millimetres are not used in any branch | D | |
| slab `[a, b)` | the block, SM indices 28 to 51 | D | |
| wall | the block's two boundary SM pairs, 28, 29 and 50, 51 | D | |
| the slab's doubled hop in the bulk | injectors interleaved through the block's interior (SMs 32, 36, 40, 44), with sensors between them | **A-BULK** | the read region (all 16 inside sensors) contains the driven SMs |
| the wall rule | injectors on the boundary pairs | **A-WALL** | |
| the slab (`slab_perm`) | arm S4: both injector groups at once, power-matched to W, N and F4 (arm S, the same SMs at full occupancy, is printed as the full-dose read) | D, given A-BULK and A-WALL | the walk's object |
| W0 | arm W: boundary pairs only | **a construction outside `Drive.lean` (DRIFT-2 amendment 2, read W0)** | its walk-side speed and reflection are owed from that read; until it is frozen and run, W is read against no walk number |
| the naive slab (doubled interior, no wall rule) | arm N: interior injectors only | **not mappable** | see the note below |
| the sign of the change | a compute load maps to a longer hop (faster inside), not a shorter one | **A-SIGN** | the ordinary-GPU column predicts the opposite sign (local slowing); section 10 splits every speed branch by sign |
| the front of a support | the response front: for each sensor, the time after the source step's onset at which its trial-averaged response first reaches 50 % of its own step amplitude (constant fraction), or, under the fallback of section 8, crosses its own pre-pulse threshold | **A-FRONT**: that a constant-fraction arrival of a response to a known step is a front in the walk's sense | the walk's front is a hard cone; the bench's is a timing on a noisy response |
| `slab_front_twice` | inside pace (ms per SM index) half the outside pace | D on the walk; the bench value is a read, not a prediction | |
| reflection at the wall (DRIFT-2) | part of the step returning toward the source from the block's near edge, at the round-trip lag | **A-REFL** | |
| gap frequency `Omega = 2 omega` | twice a natural frequency `f0` of the array, measured in CHAR | D on the walk (DRIFT-2 section 13); **A-GAP**: a peak of the array's spectrum is a natural mode of the medium, not a driven periodicity | |
| repeated time boundaries at `Omega` building up in phase | growth of the response at `f0` under a drive at `2 f0`, phase-locked to the drive | **A-PARAM**: the medium has two bands at `+-f0` that the drive at `2 f0` couples, as DRIFT-2's gap couples two bands | without the two bands, growth at `f0` under a `2 f0` drive is ordinary parametric resonance with no counterpart of a gap. Walk-side kind: DRIFT-2 amendment 2's resonant train (T-TRAIN), once frozen; until then no walk number |
| momentum conserved in each bulk; the walls take the difference | not read | none | |
| the echo (`m = -1`) | not attempted | none | a chip region cannot be run backward |
| "far" (F4, F8) | under L1, SMs 68 to 75; under the coupling layout, SMs of the cluster least coupled to the source and the block | under L1, an assumption (**A-FAR**), resting on A-ORDER; under the coupling layout, D on a measured coupling | G-WAVE does not test that these SMs are far |

**Note on A-BULK and A-WALL.** In the walk the region is faster because every interior hop is doubled (`slab_front_inside`, `slab_front_twice`); the wall rule makes the doubled interior a bijection (`slab_perm`), and the wall is where reflection happens (DRIFT-2). So the slab on the bench is the interior drive and the wall drive together (arm S4), and its in-kind expectation is a pace change inside and a reflection at the walls. The interior injectors sit among the inside sensors, so the region whose pace is read is the region that is driven.

**Note on arms W and N.** Arm W is the wall drive without the interior drive. The Lean wall rule on a plain interior is not a bijection (section 1), so arm W is mapped to DRIFT-2 amendment 2's W0, a different construction outside `Drive.lean`; its walk-side kind is owed from that read. Arm N is the interior drive without the walls. `naive_slab_not_injective` and `naive_slab_not_surjective` prove it is not a step of the walk, so the walk makes no statement about it. On the chip both placements are physically realisable (a dissipative medium does not have to be a bijection of anything), so both run. N separates whether the medium needs anything at the block's boundary to carry an interior pace change.

## 4. The instrument

**What CIRISArray is today.** A sensor is a small CUDA kernel (`timing_kernel` in `src/strain_gauge.py`) launched on the default stream; its execution time is read on the host around launch and synchronise. Sensors are read one after another (round-robin). A later layer passes the timing through a Lorenz oscillator to a `k_eff` statistic.

**What this stake changes, and why.**

1. **Placement by `%smid`.** The current sensors are not placed: the hardware block scheduler decides where each runs, and expC2's positions are index labels with an assumed spacing. Exp36's "SM-pinned" ossicles use one CUDA stream each, and a stream does not select an SM. The instrument here launches one persistent kernel with enough blocks to cover every SM; each block reads `%smid`, claims its SM with an atomic flag, and either becomes the sensor or injector assigned to that SM or exits. Every sample carries the `%smid` of the block that took it.
2. **Free-running sensors on a common grid.** Every sensor block runs its own loop on its own SM: read `%globaltimer` and `clock64`, do a fixed inner work unit (sized in the build so that, in P0, the median sample duration is at most `G / 4` and the 99.9th percentile under `G`; both printed), read both again, write `(t_start, duration, clock64 difference, smid)` to a ring buffer in mapped host memory. No host timing enters any read. The loops are not synchronised, so there are no sampling rounds: every read is taken on a **common grid** of `%globaltimer` bins of fixed width `G = 100 us` (stated before P0), each bin holding the mean duration of the samples of each sensor that start in it. The host's drain order of the ring buffer and each sample's phase within its bin are recorded.
3. **Raw timing only.** Every read is on the binned raw durations. No read uses `k_eff`, the Lorenz output, or any statistic computed by a shared algorithm across sensors (section 7).
4. **The source is a known step.** Outside its burst, each source SM runs the sensor loop like every other sensor SM, in every phase; its samples from the burst's onset to 2 ms after its off stamp are flagged and excluded from every read, so the source SMs have pre-pulse series (which the coupling layout's distance needs) and never time their own load. The source pulse runs on the source SMs (0 to 3) as one 100 ms on-burst of the confined compute kernel. Its own on and off `%globaltimer` stamps are recorded; they are the reference of every speed and reflection read. No sensor series is used as the reference. The pulse onset's phase against the drive's square wave is drawn uniformly over the drive period from the committed seed and recorded.
5. **Injectors placed the same way.** The injector is exp119's frozen square wave in form (50 % duty, 10 ms on, 10 ms off), rebuilt as a compute-bound kernel whose blocks run only on the injector's assigned SMs (exp119's was a cuBLAS matmul, which cannot be confined). The off phase uses `__nanosleep`, not a spin on `%globaltimer` (a spin is itself load). The drive starts at the start of each trial's pre-settle and runs through the pre-settle and the capture, so the clock's response to the drive's onset falls outside the capture. Arm S4 runs the same kernel on S's 8 SMs at a reduced per-SM occupancy chosen in INJ-CAL (section 6) so its power matches W, N and F4.
6. **The clock, in blocks, without polling.** The SM clock is estimated from the ratio of summed `clock64` differences to summed `%globaltimer` differences over fixed 10 ms blocks, so the globaltimer's quantisation error on each estimate is below 0.1 % (the resolution is measured at G-SIM; the block is lengthened before P0 if needed to keep the error below 0.1 %, and both are printed). Before and after each trial (never during a capture) NVML records the SM and memory clocks, the performance state, the clock-event (throttle) reasons, and the cumulative energy counter (`nvmlDeviceGetTotalEnergyConsumption`). There is no root and no clock pinning. **A trial in which any sensor's 10 ms clock estimate (over non-source sensors, and over each source SM outside its exclusion window only) moves by more than 1 % from that sensor's median over the trial, or in which the performance state differs before and after, is a clock void.** The throttle bits are logged and are not part of the rule (on a laptop they flip for reasons unrelated to the trial). A clock void does not hide the trial: the clock or DVFS state is the ordinary-GPU column's own mechanism and the drive can move it, so every line is read twice, as treated (the first attempt of each trial, clock voids included) and as kept (the first unvoided attempt), and a non-null branch needs both (section 10, the CLOCK branches). Section 6 says how a clock void is rerun.
7. **The display.** `display_active` read on 2026-12-06 returns `Disabled`: the display watchdog does not bound kernel length. It is read again before each block and written into the log. If it reads `Enabled`, the persistent sensor kernel is relaunched in chunks of at most 1 s (at least a factor of 2 under the usual 2 s watchdog), and G-SIM covers the seams.

**Where the code lives.** The instrument and analysis are Rust in `engine/crates/holon-gpu` (outside the workspace, on `cudarc` with `nvcc`, holding the GPU through `holon-resource` leases), with the PTX for the sensor and injector kernels built there. No new Python is written. CIRISArray's existing Python runs once, unmodified, for the R-REF printout of section 8.

**The scheduler.** The unit of reservation is the interleaved block of section 6. For each block:

1. `~/.local/bin/grace-sched reserve --minutes <M> holon`, `M` the block's scheduled length (its trials' pre-settle plus capture) times 1.5, rounded up;
2. `~/.local/bin/grace-sched run --owner holon --kind "array-drive1 <phase> block <n>" --peak <GB> --priority low --timeout <60 M> --wait 86400 -- <cmd>`, one at a time, never detached; exit 75 means resubmit;
3. `~/.local/bin/grace-sched unreserve`, run whether the block ends cleanly or not.

The commands, their exit codes and timestamps, and `grace-sched status` before and after go into the block's log. The reservation is plain `reserve`, not `--exclusive`: the box is shared with other owners, and their light jobs are not held. The reservation guards the scheduler's heavy slot only; G-GPU-IDLE catches any other GPU user. A block whose reservation was not granted, or lapsed before the block ended, is void.

## 5. The layout

**Two non-root inferences of the geometry (research lead's ruling on Q6, after the review's addendum A4).**

(i) **Dispatch pattern, before the freeze.** As part of the instrument build, one short launch of one wave of blocks records `%smid` against `blockIdx` (read only, printed). If the map shows a periodic stride in `%smid` (the hardware dispatching consecutive blocks across GPCs), the stride and the groups it implies are printed. Nothing else uses them: no rule of this stake reads the dispatch groups. The launch and its printout are committed before the freeze.

(ii) **Coupling clusters from P0, committed alone before any driven arm.** In P0 a sensor runs on every SM (76 for `N_SM = 76`; the source SMs outside their burst). The SM-by-SM correlation matrix of P0's pre-pulse windows (on the common grid, after the baseline of section 8, minus the mean of 100 circular-shift surrogates) is clustered hierarchically (average linkage on `1 - rho`). The criterion, staked now: cut the tree at 6 and at 7 clusters; the cut passes if every cluster has at least 4 SMs, the mean within-cluster `rho` exceeds twice the mean between-cluster `rho`, every cluster's mean within-cluster `rho` exceeds its surrogate floor at `z > 5`, and the clustering reproduces between P0's odd and even blocks (adjusted Rand index at least 0.8). If both cuts pass, 6 is used. **To keep distance and timing apart, the clustering and the distance `d_i` are computed on P0's odd blocks only; G-WAVE's front times under the coupling layout are read on P0's even blocks only.**

**If the criterion passes, the layout is restaged on the clusters, by these rules in order:**
1. The source cluster is the cluster holding most of SMs 0 to 3 (the source stays on SMs 0 to 3). Distance `d_i` is the rank of SM `i` by its mean surrogate-floored `rho` with the source SMs' pre-pulse series (rank 1 most coupled).
2. The far cluster is the cluster, other than the source cluster, least coupled (lowest mean `rho`) to the source SMs; if two tie, the one with the larger median `d_i`.
3. The block is the median of the remaining clusters ordered by median `d_i`. If their number is even, it is the nearer (smaller median `d_i`) of the two middle clusters.
4. **Sizes (research lead's ruling on V5-4):** the block cluster must hold at least 14 SMs (8 injectors and at least 6 inside sensors) and the far cluster at least 8. If either fails, L1 stands.
5. Outside-left sensors: every SM that is not a source SM and not in the block or the far cluster, with `d_i` below the block's minimum `d_i`. Their count is printed; if it is below 12, L1 stands. Outside-right sensors: every such SM with `d_i` above the block's maximum `d_i`. Any other SM is spare.
6. Walls: the 2 near walls are the block SMs most coupled (mean `rho`) to the outside-left sensors; the 2 far walls are the block SMs, other than those, most coupled to the outside-right sensors and the far cluster.
7. Interior injectors: the 4 remaining block SMs least coupled to every SM outside the block. The block's other SMs are the inside sensors.
8. F8: the 8 far-cluster SMs least coupled to the block; F4: the 4 least coupled of those.

Under the coupling layout the counts of L1 scale: the minimums of G-WAVE and of the NOREAD branches become half the outside sensors (G-WAVE: 60 %) and three eighths of the inside sensors, rounded up; the echo lag of R-REFL uses the rank distance from the sensor to the block's smallest `d_i` in place of `28 - s_i`; and every use of distance (the pace fits, G-WAVE, the synthetic front of section 13) uses `d_i`. The new layout, the G-WAVE read and the floors under it are committed alone before any driven arm. P0's full SM-by-SM correlation matrix and its surrogate floor are printed whichever layout stands. **If the criterion fails, layout L1 below stands**, with A-ORDER and A-FAR named as assumptions (section 3). Either way G-WAVE carries the step-amplitude term and reads the extrapolated onset `t0_i`, so neither an amplitude gradient nor a rise-time gradient can pass as a front, while a real front that broadens with distance still reads as a front; this matters most under the coupling layout, where distance is itself a coupling rank (plants P-SNR, P-RISE, P-DIFFUSE). The pace fits keep `t_i` at 50 %.

### Layout L1 (the fallback, fixed before any data)

The SM count is read from the device at G-PLACE and printed; the published figure for this part is 76. If it differs, the layout is scaled by the rule below and printed before P0.

| role | SM indices (for `N_SM = 76`) | count |
|---|---|---|
| source | 0 to 3 | 4 |
| outside-left sensors | 6 to 25 | 20 |
| block `[28, 52)`: left wall pair (arms S, S4, W) | 28, 29 | 2 |
| block: interior injectors (arms S, S4, N), interleaved | 32, 36, 40, 44 | 4 |
| block: inside sensors | 30, 31, 33, 34, 35, 37, 38, 39, 41, 42, 43, 45, 46, 47, 48, 49 | 16 |
| block: right wall pair (arms S, S4, W) | 50, 51 | 2 |
| outside-right sensors | 54 to 65 | 12 |
| far injectors: F4 uses 72 to 75; F8 uses 68 to 75 | 68 to 75 | 8 |
| spare, unused | 4, 5, 26, 27, 52, 53, 66, 67 | 8 |

Power groups: S4, W, N and F4 (matched in INJ-CAL and checked by G-CONF); S and F8 (8 SMs at full occupancy). Equal kernel and duty everywhere. Scaling rule for another `N_SM`: keep the counts of the injector and source groups, keep the block at the middle third with the interior injectors every fourth SM, split the remaining sensors in proportion. Sensors run on every sensor SM in every arm. Injector SMs carry no sensor; the source SMs run the sensor loop outside their burst (section 4, item 4) and enter no front fit. In P0 only, every SM carries a sensor (the source SMs outside their burst), for the clustering of (ii); P0's G-WAVE and floors are read on the sensor SMs of the layout that the rule selects.

## 6. Phases, arms and protocol

**Trials.** Each trial: a 10 s pre-settle (exp119: at least 10 s pins the clock and removes the zero-injection swings; the drive, where there is one, runs through it), of which the first 2 s are discarded; then 2 s of capture, the source pulse (100 ms on) at a seeded phase against the drive, and 2 s more. The trials of BUILD have no pulse and are 60 s.

**Blocks.** The unit of interleaving and reservation is a block. A block holds one trial of each arm of its phase, in an order drawn from the committed seed.
- **A clock void** (section 4, item 6) is rerun inside its block: the voided trial is repeated at the end of the same block, at most twice. **As treated** is the first attempt of each trial, voided or not (intention to treat); **as kept** is the first unvoided attempt; a trial with no unvoided attempt after two reruns is absent from the as-kept read. Each kept trial's position in its block and the arm that ran before it are recorded, and the rerun count per arm is printed. The within-block label permutation of section 9 treats an absent kept trial as absent (it permutes the labels that are present).
- **A G-GPU-IDLE void or a lapsed reservation** voids the whole block (another process, or no reservation, contaminates the block's time). The block is kept on the record, not read in either form, and rerun in place with the next seeded order. Cap, per phase, as a fraction: if the voided blocks of a phase exceed one third of its kept blocks (counted when the phase ends, or earlier as soon as the count passes one third of the phase's planned blocks), the phase stops and the lines it feeds fire B0.
- The void counts per block and per arm, by kind, are printed.

**P0's void rates, and the projection.** P0 measures its per-trial clock-void rate `q` and its per-trial block-void rate `b` (G-GPU-IDLE voids and lapsed reservations, per trial attempted) and commits both with its floors. From them it projects MAIN: the expected number of voided blocks behind 30 kept 7-trial blocks, `30 (1/(1 - b)^7 - 1)`, and the expected number of trials missing from the as-kept read, `210 q^3`. If `q` exceeds 10 %, or the projected voided blocks exceed the cap (one third of 30, that is 10), the void rule returns to the research lead before INJ-CAL.

**Phases, in order.** Each phase's commit is made alone, before the next phase runs.

| phase | blocks | arms in each block | commit at its end |
|---|---|---|---|
| P0, the pilot | 10 | 6 trials of C0 (a sensor on every SM; the source SMs outside their burst) | the clustering decision of section 5 (ii) and the layout it selects; then, under that layout, G-WAVE on P0, the SPEED and REFLECT floors with their bootstrap intervals, the front-timing method (constant fraction or fallback); P0's clock-void rate |
| NULL | 233 valid trials (run until it has them; the count printed) | one 60 s trial, no drive, no pulse (the same pre-settle and clock rule) | nothing; the record only. Its use is fixed now, by run order of valid trials: 1 to 30 give the BUILD floors (section 9) and P-BUILD's floors; 31 to 90 give P-BUILD's first draw (30 S-RES, 30 S-OFF) and 91 to 150 its second draw; 151 to 233 are cut into 1.2 s front-shaped pieces (1.0 s before a phantom onset, 0.2 s after; 4 150 pieces), from which every front plant's arms and the plant floors of both draws are drawn, disjointly (section 13) |
| REF | 1 | the referee run (R-REF, section 8) | the R-REF printout |
| INJ-CAL | 10, then 5 check blocks | one trial each of C0, S, W, N, F4, F8 and S at per-SM occupancies 1/4, 3/8, 1/2, 5/8, 3/4; the check blocks: one trial each of C0, W, N, F4 and S4 at the committed occupancy | S4's occupancy, interpolated linearly in `Delta P` (the energy-counter power increment over C0) between the two settings that bracket the mean `Delta P` of W, N and F4 (the nearer end setting if none brackets); each injector's G-INJ amplitude (used by P-DRIVE-CM). Then the check: S4's `Delta P` within 5 % of the mean of W, N and F4 in the check blocks. A miss returns to the research lead before MAIN; it is not B0 |
| MAIN | 30 | one trial each of C0, S, S4, W, N, F4, F8 | (the reads) |
| CHAR | 2 | one 180 s capture, no drive, no pulse; between the two blocks a reset without root: the capture process exits, its CUDA context is torn down, and the GPU idles 60 s before the second process starts | the candidate list, the staked `f0` and `f_off`, the BUILD floors |
| BUILD | 30 | one trial each of S-RES and S-OFF | (the reads) |
| BUSY | 2 plant phases | section 13, P-GPU-BUSY; run before CHAR and again after BUILD | |

If G-WAVE is red on P0, lines SPEED and REFLECT fire NOWAVE, their floors are not computed, and MAIN is not run; NULL, REF, INJ-CAL (for S's power in BUILD), CHAR and BUILD still run.

| arm | drive | lines |
|---|---|---|
| C0 | none | SPEED, REFLECT (null) |
| S | the slab at full occupancy: interior injectors and wall pairs | printed (full dose), against F8 |
| S4 | the slab at the INJ-CAL occupancy, power-matched to W, N, F4 | SPEED, REFLECT |
| W | wall pairs only (maps to W0) | SPEED, REFLECT |
| N | interior injectors only (the naive slab) | SPEED, REFLECT |
| F8 | far control for S: 68 to 75 | SPEED, REFLECT |
| F4 | far control for S4, W, N: 72 to 75 | SPEED, REFLECT |
| S-RES | the slab drive (full occupancy) at `2 f0`, no pulse | BUILD |
| S-OFF | the same at `f_off`, the off-resonance control | BUILD |
| NOISE | the pipeline fed synthetic series (section 7) | gate G-ALG |

**The natural frequencies (CHAR).** The spectrum of each sensor's series on the common grid, averaged over sensors, against the surrogate floor (per-sensor circular shifts, exp119's method). A candidate is a peak above 10 times the median of the floor within plus or minus 20 % of it, in both CHAR captures, at the same frequency to one bin. The staked `f0` is the highest candidate in 5 to 50 Hz that passes the alias rule. **Alias rule:** `f0` is rejected if `2 f0` is itself a candidate (within one bin), or if for any `k` in 1 to 9 and any integer `m`, `|k (2 f0) - m / G|` lies within one bin of `f0`. (exp117's 15 and 30 Hz peaks are such a pair.) If none passes, BUILD fires BUILD-NOFREQ and BUILD is not run. **Off resonance:** `f_off` is the frequency in `[2.6 f0, 3.2 f0]` whose half lies farthest from every candidate; same duty, same SMs. The square wave's harmonics are odd multiples of its fundamental, so a drive at `2 f0` has no linear content at `f0`.

## 7. The artifact class this stake must not repeat

CIRISArray's record holds one falsified claim of exactly this shape: a cross-device correlation of `r = 0.97` read as external sensing was produced by the `k_eff` algorithm itself (local, same `eps`: `0.9999`; local, different `eps`: `0.9735`; cross-device: `0.9710`). A second (cross-device transmission, "90x") was a startup transient. A third, the 60 Hz and 1 to 2 Hz peaks, did not reproduce across runs. The controls:

1. **Raw timing only**, binned on the common grid (section 4).
2. **Arm NOISE, gate G-ALG.** The full pipeline is run on three synthetic inputs with the real grid and pulse stamps of a P0 trial: (a) independent Student-t series, `df = 1.3` (expA9); (b) one shared Student-t series copied to every sensor; (c) each sensor's P0 series circularly shifted by an independent random offset. Every read must return its null.
3. **Startup transient.** The first 2 s of every pre-settle are discarded; the drive's onset is in the pre-settle.
4. **Reproduction.** Every non-null branch must hold in the odd and the even MAIN (or BUILD) blocks separately: the SPLIT branch of each line (section 10).
5. **The drive's own common mode.** The pulse onset's phase against the drive is random, so drive-locked structure averages out of the trial-averaged response; each arm's own pre-pulse window carries its drive, so the per-sensor baseline and threshold absorb it; plant P-DRIVE-CM tests this.

## 8. Reads

**Baseline.** For speed and reflection: each sensor's binned series minus its mean over the 1.0 s before the pulse onset, per trial (no centred running mean, which would leave lobes on both sides of a step). For BUILD: a causal running mean of 1.0 s.

**R-FRONT.** For each arm, align every trial on its pulse-onset stamp and average the baselined series over the arm's trials. For each sensor `i`: the step amplitude `A_i` is the mean response over the last 50 ms of the on-pulse; the pre-pulse noise `sigma_i` is the standard deviation of the trial-averaged series over the 1.0 s before onset. **Constant fraction (primary):** the front time `t_i` is the first bin after onset at which the trial-averaged response reaches `0.5 A_i` and stays there for `k = 3` bins; defined when `|A_i| > 5 sigma_i`. **Fallback:** the first bin after onset at which the response exceeds the sensor's own level whose false-crossing probability over the search window (onset to onset plus 100 ms), measured on its pre-pulse 1.0 s, is at most 1 %, held for `k = 3` bins. **The method is chosen once, on P0, for the whole campaign:** constant fraction if at least 10 of the 20 outside-left and 6 of the 16 inside sensors have `|A_i| > 5 sigma_i` in P0; otherwise the fallback. The choice is committed with P0's floors.

**R-SPEED.** Fit `t_i` against SM-index distance from SM 3 by least squares, separately on the outside-left sensors (pace `p_out`, ms per SM index, the slope) and on all 16 inside sensors (`p_in`). Reads: `D = p_in - p_out`; per arm, `Delta D(arm) = D(arm) - D(C0)` and `Delta p_out(arm) = p_out(arm) - p_out(C0)`. A pace is a slope, continuous through zero; faster inside is `Delta D < 0`. A sensor with no defined `t_i` is left out of the fit; the count is printed.

**R-REFL.** For each outside-left sensor `i` at index `s_i`: the extra round-trip lag `l_i = 2 (28 - s_i) p_out(C0)` (C0's pace, the same lags in every arm). The echo is read on the time derivative of the trial-averaged response, where a step is a pulse and a reflected step a second pulse: `E_i` is the integral of the derivative over `[t_i + l_i - w_i, t_i + l_i + w_i]` minus its integral over the mirrored window `[t_i - l_i - w_i, t_i - l_i + w_i]`, divided by `A_i`, with `w_i = 0.1 l_i`: a reflected fraction. A sensor is read only if `l_i - w_i` exceeds the C0 10-to-90 rise time of its own direct response plus `w_i`, and neither window touches the pulse's off edge (onset plus 100 ms, plus or minus the rise time). The number of sensors read is printed. `E(arm)` is the mean of `E_i` over the read sensors; `Delta E(arm) = E(arm) - E(C0)`.

**R-BUILD.** In S-RES and S-OFF: per trial, the complex amplitude at half the drive frequency (`f0`, `f_off / 2`) of the mean of the 16 inside sensors' series, in consecutive windows of 8 drive cycles from the capture's start (the drive having run through the pre-settle). Growth `g` = slope of `ln |A|` against window number over the first 16 windows, per trial, averaged over trials. Lock: the Rayleigh statistic `Z` of the doubled phase `2 phi` (against the drive's phase), one value per trial, over the 30 trials. The outside sensors are printed, not read.

**R-REF (printed; no branch reads it).** CIRISArray's `experiments/expC2_propagation_velocity.py` runs once, unmodified, in phase REF, after P0, under its own reservation and G-GPU-IDLE (its corner matmul makes it a heavy job). Its velocity, per-sensor arrival times and run log are printed beside P0's G-WAVE read and pace, under the sentence: "different units, different sensors, different statistic; not comparable as a number". The pipeline's correctness rests on arm NOISE and the plants of section 13.

**R-CONF (printed).** Per arm: `Delta P` from the energy counter (mean power over the trial minus C0's), the 10 ms clock estimates against C0, temperature; `rho_bar` of the whole array against the surrogate floor.

## 9. Bars

**Floors from the pilot P0 (SPEED, REFLECT).** P0's 60 trials are split at random into two pseudo-arms of 30, 2000 times; for each split the reads of section 8 are recomputed on each pseudo-arm and differenced. A contrast "moves" only when it clears two nulls at the Bonferroni percentile of its line (family-wise false-positive rate 5 % per line), both fixed before the data: (1) **the pilot floor**, the percentile of the absolute pseudo-arm difference over P0's splits; and (2) **the within-campaign label permutation**: the arm's and C0's MAIN trials have their labels swapped within blocks at random, 1000 times, and the observed contrast must exceed the same percentile of the permuted contrasts. The permutation null carries what the pilot lacks (drive noise, carryover from the preceding driven trial in the block). The splits of P0 all reuse the same 60 trials, so each pilot floor's own uncertainty is set by 60 trials: its 95 % bootstrap interval (P0's trials resampled, 1000 times) is printed beside it. The percentiles:

- SPEED: 7 contrasts (`Delta D` of S4, W, N, F4, F8; `Delta p_out` of F4, F8): floor at the 99.29th percentile (`1 - 0.05/7`) of the absolute pseudo-arm difference of `D` and of `p_out`. S's full-dose `Delta D` and `Delta p_out` against C0, and S against F8, are printed at the same floor and feed no branch.
- REFLECT: 5 contrasts (`Delta E` of S4, W, N, F4, F8): the 99th percentile.
- Split halves: the same two nulls, from P0 split into pseudo-halves of 15 and from the label permutation within the odd or even blocks.
- Every contrast is computed as treated and as kept (section 4, item 6); each form is tested against its own nulls.
- If G-WAVE is red on P0, no SPEED or REFLECT floor is computed and both lines fire NOWAVE.

**Floors from NULL (BUILD).** NULL's trials 1 to 30 are read as BUILD trials at `f0` and at `f_off / 2` (known after CHAR), with a phantom drive phase from the committed schedule; the floors are percentiles of the 30-trial statistics over 2000 bootstrap resamples of those 30 trials. Four tests (growth and lock in S-RES and S-OFF): growth floor at the 98.75th percentile (`1 - 0.05/4`) of the segment `g`; lock at Rayleigh `p < 0.0125` (`Z > ln 80 = 4.38` for `n = 30`) and above the 98.75th percentile of the phantom `Z`. The within-campaign null for BUILD: growth and lock must also exceed the same percentile with each BUILD trial's drive phase replaced by a random phase and its windows taken in a random order (1000 times). The BUILD floors' 95 % bootstrap intervals are printed. Committed alone after CHAR, before BUILD.

**Inherited figures, printed beside and governing nothing** ("different statistic, different regime"): expC2's `0.5 +- 0.4` m/s (10 trials; the spread is over per-sensor, per-trial values of distance over threshold time, from an unplaced round-robin array with a correlation threshold); expE2's `Delta rho = 0.317 +- 0.125` (a `k_eff`-layer statistic, the change in mean off-diagonal correlation of a 10-sample window under a ramping matmul; whether `0.125` is a standard deviation or a 95 % half-width is not recorded, and as a bar on a difference it would be `0.063` or `0.177`). Neither the pilot's nor the CHAR floors are widened after the run.

## 10. Predictions and branches (exactly one branch fires per line)

Each line's branches are checked in the order written; the first whose condition holds fires. "Moves" and "reflects" are against the floors of section 9.

**Line SPEED** (C0, S4, W, N, F4, F8).
1. **SPEED-NOWAVE.** G-WAVE is red on P0: no response front ordered by distance in the undriven chip. NOT READ.
2. **SPEED-INJ.** G-INJ is red in any of S, S4, W, N, F4, F8.
3. **SPEED-CLOCK.** The branch that the items after it would fire differs between the as-treated and the as-kept read: the clock or DVFS state mediates the result. Both branches are printed.
4. **SPEED-NOREAD.** In any of C0, S4, W, N, F4, F8, fewer than 10 of the 20 outside-left sensors or fewer than 6 of the 16 inside sensors have a defined `t_i`.
5. **SPEED-SPLIT.** The branch that the items after it would fire is not SPEED-SAME, and one of the contrasts it rests on fails in either half (odd or even MAIN blocks): opposite sign, or not beyond the half-floor.
6. **SPEED-UNSPECIFIC.** F4 or F8 moves `Delta D` or `Delta p_out`: a drive anywhere changes the front, so the change is not a property of the block.
7. **SPEED-WALLS.** W moves `Delta D`. Sign reported.
8. **SPEED-SLAB-ONLY+.** S4 moves with `Delta D < 0` (faster inside); W and N do not.
9. **SPEED-SLAB-ONLY-.** S4 moves with `Delta D > 0` (slower inside); W and N do not.
10. **SPEED-INTERIOR+.** S4 and N move, W does not, S4's `Delta D < 0`.
11. **SPEED-INTERIOR-.** S4 and N move, W does not, S4's `Delta D > 0`.
12. **SPEED-NAIVE-ONLY.** N moves, S4 and W do not. Sign reported.
13. **SPEED-SAME.** None of S4, W, N moves. NO.

In-kind expectation from the walk (A-BULK, A-WALL, A-SIGN): SPEED-SLAB-ONLY+ or SPEED-INTERIOR+. The walk does not choose between them, because N has no walk counterpart. W has no walk-side expectation until DRIFT-2 amendment 2's W0 read. The `-` branches are the ordinary-GPU column's sign (section 14). This is the walk's kind, not the prediction for the chip (section 12).

**Line REFLECT** (C0, S4, W, N, F4, F8). "Reflects" means `Delta E` beyond the floor, positive.
1. **REFLECT-NOWAVE.** G-WAVE red on P0. NOT READ.
2. **REFLECT-INJ.** G-INJ red in any of S, S4, W, N, F4, F8.
3. **REFLECT-CLOCK.** As SPEED-CLOCK.
4. **REFLECT-NOREAD.** Fewer than 5 outside-left sensors pass the lag condition of R-REFL, or, in any arm, fewer than 5 of them have a defined `t_i`.
5. **REFLECT-SPLIT.** As SPEED-SPLIT, for the branch the items after it would fire, if it is not REFLECT-NONE.
6. **REFLECT-UNSPECIFIC.** `|Delta E|` of F4 or F8 beyond the floor.
7. **REFLECT-SLAB-AND-WALLS.** S4 and W reflect.
8. **REFLECT-SLAB-ONLY.** S4 reflects, W does not.
9. **REFLECT-WALLS-ONLY.** W reflects, S4 does not.
10. **REFLECT-NAIVE-ONLY.** N reflects, S4 and W do not.
11. **REFLECT-NONE.** None of S4, W, N reflects. NO.
`Delta E` of N and of S (full dose) are printed under every branch.

In-kind expectation from the walk: S4 reflects, so REFLECT-SLAB-AND-WALLS or REFLECT-SLAB-ONLY. W's walk-side reflection is owed from DRIFT-2 amendment 2's W0 read; until then W is read against no walk number.

**Line BUILD** (CHAR, S-RES, S-OFF).
1. **BUILD-NOFREQ.** No candidate passes CHAR and the alias rule.
2. **BUILD-INJ.** G-INJ red in S-RES or S-OFF.
3. **BUILD-CLOCK.** As SPEED-CLOCK.
4. **BUILD-SPLIT.** As SPEED-SPLIT, for the branch the items after it would fire, if it is not BUILD-NONE (halves: odd and even BUILD blocks).
5. **BUILD-BOTH.** Growth and lock in both S-RES and S-OFF: the medium responds at half of any drive, not at a resonance.
6. **BUILD-RES.** Growth and lock in S-RES, and S-OFF not both. S-OFF's growth and lock are printed.
7. **BUILD-LOCK-RES.** Lock without growth in S-RES, and no lock in S-OFF.
8. **BUILD-LOCK-BOTH.** Lock without growth in S-RES, and lock in S-OFF.
9. **BUILD-NONE.** None of the above. NO.

In-kind expectation from the walk (A-GAP, A-PARAM): BUILD-RES. Walk-side numbers: DRIFT-2 amendment 2's T-TRAIN, once frozen; until then BUILD is reported without a walk number.

## 11. Gates

Any red gate is B0 for the whole campaign and nothing is read, with three exceptions (the referee run R-REF is a printout, section 8, not a gate): G-WAVE is line-level (NOWAVE); G-INJ is line-level (the INJ branches); G-GPU-IDLE voids one block and is B0 only if its plant fails.

- **G-PLACE.** Every sample and every injector cycle carries an `%smid`; at least 99 % of samples in every trial are from the SM the layout assigns. `N_SM` printed. The dispatch-pattern launch of section 5 (i) is part of the build, before the freeze.
- **G-SIM.** At least 99 % of the common-grid bins of every trial hold a sample from every sensor. G-SIM and the clock rule are evaluated over non-source sensors, and over each source SM outside its exclusion window only. In P0, the median sample duration is at most `G / 4` and the 99.9th percentile under `G`; both printed. If P0 fails this, the inner work unit is shortened, the change recorded, and P0 rerun from its first block before anything else. The `%globaltimer` resolution and the clock block length are printed; the resolution must be at most `G / 10`.
- **G-INJ.** In each driven arm, the injector SMs' neighbouring sensors show a common mode at the drive frequency above the surrogate floor at `z > 5` (exp119's cuBLAS square wave reached `z = 58.7` at `k = 16`; a confined kernel may be weaker). Red in an arm: the INJ branch of every line that reads that arm.
- **G-CONF.** Within each matched group (S4, W, N, F4; S, F8; S-RES, S-OFF): `Delta P` over C0 within 5 %; the mean 10 ms clock estimates within 2 %, each printed against C0; the voids are homogeneous across the group's arms: one exact test per group of the counts of clock voids caused by each arm's trials against equal rates (exact multinomial, conditional on the group's total, or the exact binomial test for a group of two), red only at `p < 0.01`; a group with no voids passes. (This replaces the pairwise 99 % tests of V5: one test per group at `p < 0.01` is the stricter against a false red, since six pairwise tests in the four-arm group would together go red by chance about 6 % of the time.) The `Delta P` and clock conditions red: B0, since an arm difference would then be a power or clock difference. The void test red: B0, since the kept arms would then be selected differently.
- **G-ALG.** Arm NOISE: every read null on all three synthetic inputs (an undefined statistic, such as a Spearman correlation over all-tied front times, counts as null for G-WAVE, that is G-WAVE red); and every gate-feeding plant of section 13 returns its committed branch in at least one of its two disjoint draws (red only if a plant misses in both). P-GPU-BUSY is a physical plant and keeps its own rule.
- **G-GPU-IDLE (per block; a red trial voids its block).** The GPU is shared with FRAME-ORIENT-1 compute and LOCK-ENTROPY harvests, and any other job on it is a common cause of exactly the kind this array reads (a concurrent matmul shifts mean timing by about `+250 %`, exp117). Before and after each trial: `grace-sched status`, and `nvidia-smi --query-compute-apps=pid,process_name,used_memory --format=csv` with the graphics process list, record every process holding the device; the only one allowed is the capture binary. Inside a trial, without polling during the capture: after the trial the binary reads NVML's per-process utilisation samples since the trial's start (`nvmlDeviceGetProcessUtilization`); a sample from another PID is a concurrent job. Before the freeze the build checks that this call, and the cumulative energy counter `nvmlDeviceGetTotalEnergyConsumption` (which G-CONF and INJ-CAL need), are supported on this GeForce laptop part; if the energy counter is not, the support check returns to the research lead before the freeze. If it is not, the in-trial check is the fallback: any 100 ms window whose median sample duration exceeds the trial's own pre-pulse median by a factor set from P0 (the 99.9th percentile of that ratio over P0's windows) flags a concurrent job; plant P-GPU-BUSY (b) must then be caught by the fallback, and if neither check catches it the campaign is B0. All lists go into the record per trial. A trial with another process voids its block.
- **G-WAVE (line-level, read on P0).** With the source step (under the coupling layout, on P0's even blocks only, `d_i` having come from the odd blocks): G-WAVE tests distance ordering on each sensor's extrapolated onset `t0_i = t10_i - (t90_i - t10_i)/8` (the zero crossing of the linear rise through the 10 % and 90 % times of its own step `A_i`), not on the 50 % time; under the fallback of section 8, where `A_i` is not resolved, it uses the fallback `t_i`. The Spearman correlation of `t0_i` against distance (SM index under L1, coupling rank under the coupling layout), over all sensors with a defined `t0_i`, exceeds the 99th percentile of the same statistic with sensor positions randomly permuted (1000 permutations); a regression of `t0_i` on distance, on the sensor's step amplitude `A_i`, on its mean sample phase within a grid bin, and on its mean position in the host's drain order keeps the distance coefficient at `p < 0.01`; and at least 12 of the 20 outside-left sensors have a defined `t_i`. A Spearman correlation that is undefined (all ties) is red. Red: lines SPEED and REFLECT fire NOWAVE.

## 12. The expected outcome, and why

**Expected: SPEED-NOWAVE, REFLECT-NOWAVE (NOT READ), BUILD-NONE.**

1. **The response on this chip is a common cause, not a propagating front.** exp118 found that after load release the correlation stock is already at its idle value within the first 0.5 s window, and states that correlation is "an instantaneous common cause, not a propagating/relaxing quantity", with an electrical time constant near 2 ms (exp79). A shared rail, a shared clock controller and a shared scheduler reach every SM together, so the step's arrival should not depend on SM index beyond the grid's resolution.
2. **The earlier speed was not read on placed sensors.** expC2's 0.5 m/s divides an assumed 5 mm per sensor index by the threshold-crossing time of a 10-sample running correlation on a round-robin array. On independent noise such a correlation exceeds 0.3 in 17 to 20 % of windows (the review's `r.py`), so the crossing time is largely the first chance crossing. expE3 found the speed was not thermal; expF1 found no model that fits (R² below 0.02).
3. **No SM-distance dependence has been found.** exp36 reports none (its pinning was by stream and did not place, so this is weak evidence).
4. **A bounded common cause moves the whole array alike.** exp119: `lambda_max` constant at about 1.55 across `k = 4` to 32, a fixed excess eigenvalue spread over the array. Such an effect moves the inside and the outside pace together: it cancels in `Delta D` and shows in `Delta p_out`. So if a front does exist, the expected reading of such an effect is SPEED-UNSPECIFIC through `Delta p_out`, and a placed drive has no spatial signature.
5. **The spectral peaks are likely driven periodicities.** exp117 lists its 12 to 20 Hz peaks with attribution open between mains and DVFS or scheduler periodicity, and its 15 and 30 Hz peaks are a harmonic pair, which the alias rule removes. A candidate is expected to pass CHAR (the record shows strong periodic structure), and a driven periodicity is not expected to be pumped by a drive at twice its frequency: BUILD-NONE.

**What would move the expectation.** A response front ordered by distance on P0 (G-WAVE green), under placed, simultaneous sampling with constant-fraction timing, would already be a new instrument result: the first placed front on this chip. The in-kind expectations of section 10 then become the live predictions: SPEED-SLAB-ONLY+ or SPEED-INTERIOR+, and REFLECT-SLAB-AND-WALLS or REFLECT-SLAB-ONLY.

## 13. Plants

Each runs through the full pipeline, blind to the analyst running the reads, with its expected branch committed before it is generated. **Plant data.** Every plant that reads a front is built on NULL's front-shaped pieces (no drive, no real source step), so the chip's own response to the step cannot hide a planted one; each plant arm takes 30 pieces, drawn without replacement from the committed seed, and no piece is used by two arms or two plants. **Two draws.** Each gate-feeding plant runs on two disjoint draws, each with its own plant floors; G-ALG goes red only if a plant misses its committed branch in both. A real fault fails both; a chance miss in both is at most 0.25 % per plant. The arithmetic, per draw: the committed front plants use 1 470 pieces (P-DELAY three times, P-REFL-ALL, P-REFL-SLAB, P-DRIVE-CM, P-FAR, 7 arms of 30 each), P-SNR, P-ORDER, P-RISE and P-DIFFUSE 30 each, the plant floors 60: 1 650 per draw, 3 300 for two. The sensitivity plants (first draw only, feeding no gate): the `6 sigma` plants 420 and the two-floor plants 420. In all 4 140 of NULL's 4 150 pieces. P-BUILD's two draws use NULL trials 31 to 90 and 91 to 150; within a draw its RES and BOTH variants read the same trials.

**The synthetic front**, written into the stake: a step added to every sensor's piece at the phantom onset plus `p_base x d_i`, with `d_i` the layout's distance (`s_i - 3` under L1, the coupling rank under the coupling layout) and `p_base = 0.2` ms per unit of distance (two grid bins per unit), 10-to-90 rise time 1 ms, amplitude `10 sigma`, where `sigma` is each sensor's pre-onset noise in the plant arm's own trial average (30 pieces), well above the `5 sigma` the constant-fraction method needs. It is planted in every arm's data unless stated. **Sensitivity plants**, reported and feeding no gate: P-DELAY (a) and P-REFL-SLAB repeated at `6 sigma`, and again at two plant floors (`Delta = max(2 F_D, 0.1)`, fraction `max(2 F_E, 0.1)`).

**Plant floors:** the floors of section 9 recomputed on 60 further NULL pieces with the synthetic front added (split 30 and 30, as P0), and the BUILD plant floors on NULL trials 1 to 30 at 15 Hz. They are always computed, also when G-WAVE is red on the real P0, so every plant runs under the expected outcome. The plants test the pipeline's logic at the plant floor, not the real floor's power.

**Both nulls run in the plants.** Each plant arm's 30 pieces are numbered 1 to 30 by draw order, and piece `k` of every arm in a plant forms pseudo-block `k`; the within-block label permutation of section 9 runs on these pseudo-blocks, exactly as on MAIN's blocks, alongside the plant floor. A plant's committed branch must be reached with both nulls applied. In particular P-DELAY (a) and P-FAR must clear both the plant floor and the permutation null, and P-REFL-ALL must fail the permutation null (the echo is in every arm, so swapping labels cannot change it). This tests the permutation code, so a permutation that always fails cannot turn real results into SAME or NONE unseen.

1. **P-DELAY (a synthetic delay must be read as a pace change).** With the synthetic front, the inside sensors' front is planted at pace `p_base - Delta`, `Delta = max(4 F_D, 0.1)` ms per unit of distance (`F_D` the plant floor on `D`; four floors so that each half of the SPLIT check clears its half-floor; `0.1` is a halving of the pace, the slab's `ln 2`, reported as sensitivity only); if `Delta >= p_base`, `p_base` is raised to `Delta + 0.1` for this plant. Three plants: (a) on S4 only: SPEED-SLAB-ONLY+; (b) on S4 and N: SPEED-INTERIOR+; (c) on W: SPEED-WALLS.
2. **P-REFL-ALL (a spoofed reflection must be caught by the control).** With the synthetic front, add to every outside-left sensor a reflected step of fraction `max(4 F_E, 0.1)` (`F_E` the plant floor on `E`) at `t_i + l_i`, in every arm including C0. Expected: `E` rises in every arm, `Delta E` stays below the floor: REFLECT-NONE.
3. **P-REFL-SLAB.** The same reflected step in S4 only. Expected: REFLECT-SLAB-ONLY.
4. **P-BUILD.** At a fixed synthetic `f0 = 15` Hz (exp117's top candidate), whatever the real `f0`, on NULL trials 31 to 90 in the first draw and 91 to 150 in the second (30 labelled S-RES, 30 labelled S-OFF in each) with a phantom drive phase from the committed schedule, and floors computed from NULL trials 1 to 30 at 15 Hz and at its `f_off / 2` as in section 9: a component at 15 Hz on the inside sensors, amplitude rising 10 % per window, doubled phase fixed to the phantom drive, in segments labelled S-RES only. Expected: BUILD-RES. The same in both labels (each at its half-frequency): BUILD-BOTH.
5. **P-ORDER (the drain-order and bin-phase artifact).** On 30 NULL pieces, a synthetic front at `10 sigma` whose arrival time is set by the sensor's position in the host's drain order (and, separately, by its sample phase within a bin), not by SM index. Expected: G-WAVE red.
6. **P-ALG (the algorithmic common mode).** NOISE input (b), one series copied to every sensor, with a common step. Expected: all front times tie, the Spearman correlation is undefined, G-WAVE red.
7. **P-GPU-BUSY (a deliberate concurrent job must void its block).** Two plant phases of 6 blocks of C0 trials, run under G-GPU-IDLE, before CHAR and again after BUILD: (a) a cuBLAS matmul (dim 4096) started by a separate process before the block's third trial and stopped after it; (b) the same matmul started 0.5 s into a trial's capture and stopped 0.5 s later, invisible at every before-or-after check. Expected: the block holding each planted trial is void, with the trial and PID named. Either read as valid: G-GPU-IDLE red, B0.
8. **P-ALIAS.** On NULL trials, a synthetic drive at `2 f0` on a grid where `2 f0` aliases onto `f0`. Expected: the alias rule rejects `f0`, BUILD-NOFREQ.
9. **P-SNR (a coupling gradient must not pass for a delay).** On 30 NULL pieces, a synthetic step at the same time on every sensor, no delay, amplitude rising linearly with SM index from `6` to `30 sigma` (every sensor above the `5 sigma` the constant-fraction method needs, so G-WAVE is tested on defined front times, not on missing ones). Expected: G-WAVE red (constant-fraction timing removes the amplitude; under the fallback, the amplitude covariate of G-WAVE removes it).
10. **P-DRIVE-CM (the drive's own common mode must not pass for a pace change).** With the synthetic front in every arm, add to the data labelled S4 a square wave locked to S4's drive, at the G-INJ amplitude measured in INJ-CAL, on the sensors next to S4's injectors, with no delay, at the seeded onset phases. Expected: SPEED-SAME and REFLECT-NONE.
11. **P-FAR.** P-DELAY's inside delay on data labelled F8 only. Expected: SPEED-UNSPECIFIC.
12. **P-RISE (a rise-time gradient must not pass for a delay).** On 30 NULL pieces, a synthetic step at the same onset on every sensor at `10 sigma`, no delay, with its 10-to-90 rise time falling linearly with distance rank (from 3 ms at the largest `d_i` to 0.3 ms at the smallest, so the sensors most coupled to the source cross 50 % first). Expected: G-WAVE red (the extrapolated onsets `t0_i` are flat).
13. **P-DIFFUSE (a real front that broadens with distance must still read as a front).** On 30 NULL pieces, the synthetic front at `10 sigma` with its delay at `p_base x d_i` and its 10-to-90 rise time growing linearly with `d_i` (from 0.3 ms at the smallest to 3 ms at the largest). Expected: G-WAVE green.

## 14. Count fairly: what each column says

| | the walk, in kind | ordinary physics of a GPU (PDN, clock control, scheduler, heat) |
|---|---|---|
| a placed response front exists | no statement (the walk says nothing about chips) | heat diffuses (slow; expE3's thermal estimate 0.01 m/s); electrical common modes arrive everywhere at once at this grid: no front |
| driven block, pace | the slab (interior and walls) is faster inside (A-SIGN); W: owed from the W0 read; N: no walk counterpart | a local load slows its own SMs: slower inside (the `-` branches), and a load anywhere moves the shared rail and clock (UNSPECIFIC) |
| reflection at the block's edge | the slab's wall reflects (DRIFT-2 measures how much); W: owed from the W0 read | no echo in a common-cause medium; heat does not reflect at a load boundary |
| build-up at `2 f0` | repeated boundaries at the gap frequency add in phase (A-PARAM; T-TRAIN owed) | parametric pumping needs a low-loss resonator; the candidate peaks are likely driven periodicities |

A YES on SPEED (the `+` branches) and on REFLECT is content the walk shares with textbook wave physics in general (a waveguide with a faster section and a reflecting boundary), which is not a column of this table: it gives the walk no credit over textbook wave physics, and it is a miss for the ordinary-GPU column, which predicts no front and no echo. BUILD-RES is ordinary classical parametric resonance (the Mathieu equation), also shared content with every oscillator theory; it gives the walk no credit beyond A-PARAM's two bands. Nothing here tests the walk against the textbook. What the stake reads is whether this chip, as a medium, behaves like a slab at all.

## 15. Not claimed

- Nothing about vacuum, light, the speed of light, or the physical universe. The GPU is a medium.
- No walk number is a prediction for the chip. The comparison is in kind.
- NOT READ (NOWAVE) says only that the chip offers no front to read. NO (SAME, NONE) says the chip has a front and the driven block does not change it. Neither says anything about the theorems of `Drive.lean` or about DRIFT-2's runs.
- A YES does not say the chip is a walk, or that the walk describes silicon.
- Arm W is not the Lean wall rule; it maps to W0, a construction of DRIFT-2 amendment 2.
- Millimetres are not claimed; SM index order as a spatial order is A-ORDER.
- Under the coupling layout, a YES is a pace per coupling rank, not per distance on the die.
- The echo (campaign 112) and the momentum book-keeping are not read.
- The as-kept read holds only for trials in which no sensor's clock moved; an effect that runs through the clock (the ordinary-GPU column's mechanism) is excluded from it by design. It is not excluded from the campaign: the as-treated read carries it, and a disagreement fires the CLOCK branch.
- W0's properties are as defined in DRIFT-2 amendment 2, not proved in Lean or checked here.

## 16. Rulings (research lead, 2026-12-06)

- **Q1.** Arms: the slab (S4 for the branches, S printed at full dose), W, N, F8, F4, C0, and off resonance. **C1 ruling:** arm W maps to W0, "a construction outside Drive.lean (DRIFT-2 amendment 2, read W0)", and its walk-side reflection is owed from that read; W is not the Lean wall rule and not a legal step of the walk.
- **Q2.** A pilot of C0 only (P0, 60 trials) sets the SPEED and REFLECT floors, committed alone before any driven arm, at Bonferroni percentiles, with their bootstrap intervals printed; a branch fires only if a contrast also clears the within-campaign label permutation at the same percentile (section 9). BUILD's floors come from the no-drive NULL phase at the frequencies CHAR stakes, committed alone before BUILD. Inherited figures are printed beside and govern nothing.
- **Q3.** No new Python. CIRISArray's existing Python runs once, unmodified, for R-REF (section 8), which no branch reads; everything else is Rust in `engine/crates/holon-gpu`.
- **Q4.** No root and no clock pinning. The clock rule runs on 10 ms block estimates and the performance state; throttle bits are logged, not used. A clock void is rerun inside its block; every line is read as treated and as kept, and a disagreement fires the CLOCK branch. P0 commits its clock-void rate; above 10 % the rule returns to the research lead before any driven arm.
- **Q5.** BUILD takes DRIFT-2 amendment 2's T-TRAIN as its walk-side kind once frozen; until then no walk number.
- **Q6.** (Ruled again after the addendum, 2026-12-06.) Both non-root inferences count as readable: (i) the `%smid`-against-`blockIdx` dispatch pattern, launched as part of the instrument build before the freeze; (ii) the clustering of P0's correlation matrix under the criterion staked in section 5, the layout restaged on the clusters if it passes and committed alone before any driven arm. If it fails, L1 stands with A-ORDER and A-FAR named as assumptions.
- **Q7.** `display_active`: `Disabled` on 2026-12-06; re-read before each block, with the chunking rule if it changes.
- **Q8.** Plain `grace-sched reserve`, now per block (the unit of interleaving), not `--exclusive`; G-GPU-IDLE catches GPU users.
- **M1 ruling.** Arm S4, the slab at a per-SM occupancy matched in power to W, N and F4, carries the slab's branches.
- **C2 ruling.** Front timing by constant fraction at 50 % of each sensor's own step; per-sensor pre-pulse thresholds as the fallback, the method chosen once on P0.

## 17. The review applied (V3 to V8, frozen)

| finding | where |
|---|---|
| C1 W not a legal step | sections 1, 3, 10, 15, 16 (W maps to W0; W's in-kind speed expectation struck) |
| C2 inherited front statistic | section 8 R-FRONT (constant fraction; fallback thresholds held 3 bins); section 3 A-FRONT; plant P-SNR |
| C3 reference undefined | section 4 item 4 (the pulse's own stamps are the step) |
| C4 drive common mode | section 4 item 4 (random onset phase), section 7 item 5, plant P-DRIVE-CM |
| C5 plants need a real front or `f0` | section 13 (the synthetic front; P-BUILD at a fixed 15 Hz) |
| C6 interleaving broken by voids | section 6 (blocks), section 4 (reservation per block), G-GPU-IDLE |
| M1 dose | arm S4, INJ-CAL, power group |
| M2 driven interior outside the read | layout L1 (interleaved injectors), R-SPEED fits all 16 inside sensors |
| M3 UNSPECIFIC unreachable | `Delta p_out`; section 12 item 4 corrected |
| M4 undefined reads | paces as slopes; NOREAD and INJ branches |
| M5 multiple comparisons | Bonferroni floors, section 9 |
| M6 BUILD floor | from NULL (V6; CHAR in V4), phantom phase; NOWAVE on P0 skips MAIN |
| M7 echo overlaps the direct arrival | R-REFL (derivative, mirrored window, lag condition, count printed) |
| M8 clock void rule | 10 ms clock blocks |
| M9 power matching blind | energy counter, `Delta P` over C0, clocks within groups |
| M10 sample pairing | common grid; G-SIM redefined; P-ORDER redefined |
| M11 sign | A-SIGN; `+` and `-` branches; section 14 |
| M12 BUILD gaps | branches reordered; one Rayleigh value per trial; alias rule widened |
| M13 line ART | dropped; SPLIT branch in each line; NOISE under G-ALG |
| m1 inherited floors | section 9, labelled and governing nothing, arithmetic corrected |
| m2 P-DELAY size | `max(2 F_D, 0.1)` in V4, `max(4 F_D, 0.1)` from V8; ln 2 as sensitivity |
| m3 P-FAR | plant 11 |
| m4 drive timing | section 4 item 5 |
| m5 per-process utilisation support | G-GPU-IDLE (check before freeze; fallback detector) |
| m6 ties | G-ALG, G-WAVE (undefined is red) |
| m7 "far" | section 3 row |
| m8 wording; NO against NOWAVE | sections 0, 12, 15 |
| m9 one expected BUILD branch | section 12 (BUILD-NONE) |
| m10 fair count | section 14 |
| m11 G-REF | R-REF, section 8, a printout no branch reads |
| A1 G-REF as a report | R-REF in section 8, with "not comparable as a number" |
| A2 pilot floors | section 9: Bonferroni, the label permutation as a second null, the floors' bootstrap intervals, NOWAVE without floors |
| A3 clock void as post-treatment selection | section 4 item 6, section 6 (reruns in block; P0's void rate, 10 % back to the research lead), section 9, the CLOCK branches, G-CONF (99 % binomial bound) |
| second read K1 synthetic front unreadable | section 13 (NULL pieces, `10 sigma` of the plant arm's own noise, `6 sigma` sensitivity plants, P-SNR `6` to `30 sigma`) |
| K2 noise pool too small | NULL phase (section 6), BUILD floors and P-BUILD from NULL (sections 9, 13), disjoint draws with the count |
| K3 factor-of-2 void rule | G-CONF: one exact homogeneity test per group at `p < 0.01` |
| N1 void cap | section 6, one third of kept blocks |
| N2 P0's void rates and the MAIN projection | section 6 |
| N3 device reset needs root | CHAR: process exit, context teardown, 60 s idle |
| N4 INJ-CAL may miss 5 % | interpolated occupancy, check blocks, a miss returns to the research lead |
| N5 grid and sample length | section 4 item 2, G-SIM |
| M9 energy counter support | G-GPU-IDLE's pre-freeze support check |
| the two calls: plant floors | section 13, one line |
| C1 note: W0 defined, not proved | sections 1 and 15 |
| V5-1 no source series | section 4 item 4 (source SMs run the sensor loop outside the burst), section 5 |
| V5-2 median tie | section 5 (ii) rule 3 |
| V5-3 treated and kept | section 6 (first attempt; first unvoided; position and preceding arm recorded; permutation over present labels) |
| V5-4 cluster sizes | section 5 (ii) rule 4, by ruling |
| V5-5 walls, outside set, rise time | section 5 (ii) rules 5 and 6, odd and even split, plant P-RISE (the rise-time term of V7 replaced in V8 by `t0_i`, F4) |
| V5-6 dispatch prior | section 5 (i), the stride printed only |
| the plants' nulls | section 13 (pseudo-blocks; P-DELAY (a) and P-FAR clear both; P-REFL-ALL fails the permutation) |
| last check F1 G-SIM counts the source SMs | G-SIM and the clock rule over non-source sensors and source SMs outside their window |
| F2 plant sizes fail SPLIT | `max(4 F_D, 0.1)`, `max(4 F_E, 0.1)`; two floors as sensitivity plants |
| F3 plant battery fails by chance | two disjoint draws per gate-feeding plant; NULL enlarged to 233 trials; G-ALG red only on a miss in both |
| F4 rise-time covariate absorbs a real front | G-WAVE on `t0_i`; rise-time covariate dropped; plant P-DIFFUSE; pace fits on `t_i` |
| minor: pace per coupling rank | sections 0 and 15 |
| A4 layout and A-ORDER | section 5 (dispatch pattern before the freeze; P0 clustering criterion and restaging rule), section 3 (A-ORDER, A-FAR), G-WAVE amplitude term |
| m12 detrend | section 8 baseline |
| m13 A-PARAM | section 3 |

## 18. Cost, in tasks

- `holon-gpu`: the placement kernel (`%smid` claim and exit); the free-running sensor loop with `%globaltimer`, `clock64` and a mapped ring buffer; the confined square-wave injector with `__nanosleep` off-phase and an occupancy setting; the source step with its stamps; tests that a block lands on its assigned SM.
- The capture binary: layout L1, phases and blocks from a committed seed, seeded pulse phases, pre-settle with the drive running, NVML and energy-counter reads before and after each trial, display check per block, the reserve, run, unreserve bracket per block with its log.
- The analysis in Rust: the common grid, baselines, R-FRONT (both methods), the pace fits, R-REFL, the spectral read with surrogate floor, R-BUILD, the pilot and CHAR floors at the Bonferroni percentiles, the split halves, the branch tables.
- Arm NOISE and plants 1 to 13, the gate-feeding ones on two disjoint draws, each with its committed expected branch; the NULL phase and the disjoint draw of plant pieces; the 6 sigma sensitivity plants.
- INJ-CAL's interpolation and check blocks.
- G-GPU-IDLE with the NVML per-process read, its support check before the freeze and the fallback detector; the void-and-rerun logic per block.
- The dispatch-pattern launch (`%smid` against `blockIdx`) before the freeze; the P0 clustering, the criterion and the restaging rule (section 5).
- The label-permutation nulls, the bootstrap intervals of the floors, the as-treated and as-kept reads.
- The referee run (R-REF).
- A second read of this draft; the research lead's rulings on the A rows of section 3; freeze committed alone; then P0 (with the sample-length check of G-SIM), with the layout decision, the floors and method under it, and its clock-void rate, committed alone (above 10 % clock voids, or projected MAIN block voids above the cap, back to the research lead); NULL; REF; INJ-CAL and S4's occupancy committed alone; MAIN; CHAR and the BUILD floors committed alone; BUILD; the BUSY plant phases before CHAR and after BUILD.
