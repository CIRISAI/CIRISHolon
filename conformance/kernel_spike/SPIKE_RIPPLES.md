# SPIKE: heavy run 4, the ripples' device reads (campaigns 117 and 122), and the light pieces of the row (119, 120, 121)

Engineering spike, 2026-12-13. Read only. No device read, GPU job, build or long job was run. No read the record marks unread
is restated. One device-free query: `nvidia-smi --query-gpu=name,memory.total,temperature.gpu` (RTX 4090 Laptop, 16,376 MiB,
77 C idle, no compute process).

Worktree abbreviations: **RR** = `.claude/wt-ripples-reads` (branch `omega/ripples-reads`, HEAD `976ff8db`, newest state; its
uncommitted work is banked at `refs/bank/2026-12-13/omega/ripples-reads` `6123acca`); **RL** = `.claude/wt-ripples-lanes`
(`kernel/ripples-lanes` `4978dce7`); **SP** = `.claude/wt-spike` (main line). Neither `4978dce7` nor `976ff8db` is on
`origin/main` (`git merge-base --is-ancestor`, both false).

## The finding in two lines

The held RIPPLES-1 reads come to `3.0e12` summands with their gates. At the recorded rates the device needs about 34 hours at
full duty. The referee's full replay needs about 280 thread-hours, so **the replay is the largest cost, not the card**. As the
phases are written, line P at `L = 2048` cannot run on this box: it needs 24 GB of RAM in one process and 72 GB of scratch disk.
Splitting the phases fixes that and changes no bit. A fused multi-momentum record cuts the band work on the device and in the
replay by up to about 11 times, and it can be certified bit for bit against the existing `bsum`.

## 1. Inventory

Sources: RR `conformance/omega/RIPPLES_READS_LOG.md` (step 1 table and log), RR `engine/crates/holon-kernel-ref/examples/ripples1_host.rs`
`specs()` lines 79 to 184 and `chain_groups()` lines 1226 to 1260, SP `CAMPAIGNS.md` lines 887 to 946. Summands are `specs x L^3`.
The constants come from the same file: `LS = [512, 1024, 2048]`, `DIRS = (1,0,0), (1,1,0), (1,1,1)`, the read momenta
`m in {L/256 .. L/16}` (5), the carriers frame/beat (2), the vertices n/E (2), and the states C1 plus C2 at two widths (3).

| stake | line | what | lane | size | state |
|---|---|---|---|---|---|
| RIPPLES-1 | P, `r-p512` | `P_O(k)` C1, C2 x 2 widths, n/E, frame/beat, 15 momenta | C (`bsum`, device `sxc`) | 180 specs, `2.42e10` | held (device), after the gates |
| RIPPLES-1 | P, `r-p1024` | same | C | 180 specs, `1.93e11` | **held, lead's word 2026-12-09** |
| RIPPLES-1 | P, `r-p2048` | same; the decided slope is `W_R` at `L = 2048` (amend. 3 item 1) | C | 180 specs, `1.546e12` | **held** |
| RIPPLES-1 | P (printed), C-3 `r-slab256`/`r-slab512` | `P(k_m e_z)`, every `m` in `[0, L)`, 12 carrier-states | C | 3,072 + 6,144 specs, `5.15e10 + 8.25e11 = 8.76e11` | **held** |
| RIPPLES-1 | C-4 `r-cap256`/`r-cap512` | capacity, 90 groups per `L` (3 states, 2 carriers, 3 axes, `R` = 4..64), `L^2` chains each | C (`sxc_chain`, Jacobi to `n = 2R`) | `5.9e6 + 2.36e7 = 2.95e7` chains | **held** |
| RIPPLES-1 | F (C6), T on C6 | `eps_j`, 24 series, then G-R6-FIX | C (C-6) | small | owed: `eps_j` committed alone, then G-R6-FIX |
| RIPPLES-1 | R | `A_1`, `A_2`, `g_4` (C-7) | C | small | raw outputs committed alone (`d4a303fd`); host eval owed |
| RIPPLES-1 | F (C7), I, C4 | closed form; record; host | host | none | C4: C4-OWED fires, settled by the lead (log 2026-12-09) |
| RIPPLES-1 | gates on the device | G-C0 (27 specs, `8.82e10`), G-AN-SUM (45 specs, `1.47e11`), slab-c0 (`7.30e10`), slab-c1n-frame (`6.87e10`), G-SUM, G-FS, G-CAP, G-SLAB, G0-P3 | C | `3.77e11` in the summand phases | G-C0 stopped at 9 of 83 chunks (log); `gates/g-c0/` empty; owed |
| RIPPLES-1 | G-C6 sweeps, cube route | W-SHARP sweep on 729 ranges | kernel + referee | | stopped (memory and heat), rerun owed (log) |
| RIPPLES-1 | ruling 5 | G-BIT and G-BIT-P at `b = 2` pins, 1,440 families | C device | 256 records per tree | **waits on the card** (`ripples_card_queue.sh`) |
| RIPPLES-2 | L (five windows) | `p_1 .. p_5`, `p^ctl` | D | raw bits committed alone (`5768bf2f`) | gates green except G-BIT-P (missed at `b = 10`); **reads wait on ruling 5's rerun** |
| RIPPLES-2 | H, A-TILT, A-SIZE | host | host | none | H read from the record (CAMPAIGNS 122); A lines with L |
| RIPPLES-2 | ruling 5 | G-BIT and G-BIT-P at `b = 2`, `j = 3` tree, 28 of 256 groups | D device | 256 records per tree | **waits on the card** |
| RIPPLES-3 | S2, S3, R2, R3 | moments `E_1..E_3` at `f = 1..7` of the doubling recursion | **D-W** | `f = 7` cube; light | **wait on D-W's device step (XW6) and step 4** |
| RIPPLES-3 | R2, R3 (W-SHARP) | `A_W` | C (C-7) | small | with RIPPLES-1's C-7 |
| RIPPLES-3 | host gates | G-H, G-A, G-FOURIER, G-KERNEL, G-MOVER, G-TRIPLE, G-CONE | host/kernel | | GREEN, plants caught (`976ff8db`) |
| RIPPLES-3 | host gates | G-TIERS, G-FIG, G-TONE (a), G-SLOPE | host | | RED, each stopped before its plant; `RIPPLES3_AMEND2.md` drafted, **untracked** (RR), not reviewed or frozen |

"Ruling 5's reruns" are four small device jobs: G-BIT and G-BIT-P on lanes C and D (`RIPPLES_LANES_RULING5.md` `1d9d5e1a`;
pins `b052e89f`). All four are queued in RR `engine/kernel/gate_s1x/ripples_card_queue.sh`, ahead of D-W's XW6.

## 2. The instruments

| tier / lane | spec | where it computes | certification | digests |
|---|---|---|---|---|
| S1X base, lanes M, R | RL/RR `engine/kernel/SPEC_S1X.md`, amend. 1 to 6 | kernel; device `sxm`, `sxr` | certified (a) with the device (amend. 5, 6; SP `CAMPAIGNS` via `docs/campaigns-s1x-a5/a6`) | (on `kernel/s1x-build`, 525 pages) |
| TS (two-sector walk) | `SPEC_TS.md`, `SPEC_TS_AMEND1.md`; `src/e0_two_sector.wat`, pages 525 to 909 | kernel | `TS_RESULTS.md`; TSG1's five digests re-checked on the joined kernel (XW0) | |
| **Lane C** (correlator: band, `term`, `bsum`, `pairsum`, `slab`, `chain`, C-6, C-7) | `SPEC_S1X_AMEND7.md` sections 2, 5 (rulings 1, 3) | kernel pages 910 to 941; device `sxc` | step 1 `000be707`, step 2 `60a46681`, step 3 `4978dce7`: XC6 green on 144,052 records, 0 differ, 5 of 5 device plants; **(a)** | kernel `60a46681...` (950 pages, 227,674 B, 0 imports); `sxc` PTX `364f20c5...`, leaves `5b5faeb1...`; the rebuilt unit is PTX-equal up to nvcc's path hash (`5f322d18...`), and XC6 was re-run on it green (RR log) |
| **Lane D** (digit lane: `KTAB`, `dsum`, `coh`, `pctl`, `spec`, `draw`) | `SPEC_S1X_AMEND7.md` section 3 (rulings 1, 2, 4) | kernel pages 942 to 949; device `sxd` | XD6 green on 13,897 records (13,701 bit for bit, 196 refused by both); ruling 4's plants 3 of 3 (`eb87a895`); **(a)** | `sxd` PTX `b5a66e70...` |
| **Lane D-W** (doubling recursion W-1, moments W-2) | RR `engine/kernel/SPEC_S1X_AMEND9.md` (frozen `71f3c7ad`) | kernel pages 1785 to 5787 (`$HEADDW = 0x6F90000`); device `sxdw` | step 1 `16edcdfc` (referee `holon_unify::ripples_dw`, `pinsdw.json` 11 runs, XW2); step 2 `abca08f7` (XW0, XW1, XW-P1, P2, P3a, P3b); step 3 built, not run on the card | joined kernel `4134a5bc...` (5788 pages, 231,795 B); `sxdw` PTX `c60a3694...` gate GREEN; XW-P4's PTX gate RED (4 `fma.rn.f64`) |
| Referee | `holon-kernel-ref` `walkc::eval_c` (kernel mode), `ripples_ref.rs`, `ripples3_ref.rs`, `holon-unify::ripples_dw` | CPU | bit for bit by construction (replay EQUAL is the gate) | |
| Hosts | `ripples1_host.rs`, `ripples2_host.rs`, `ripples3_host.rs`; drivers `ripples_po.mjs`, `ripples_chain.mjs`, `ripples_eps.mjs`, `ripples_dev.mjs`, `ripples_run.mjs`, `ripples3_run.mjs` | CPU (Rust, Node) | the drivers accept both kernel digests (`CERTS` in `ripples_po.mjs` line 33) | |

**Throughputs on the record**, all at one point off every staked read: lane C `bsum`, C1's E vertex on the beat, `L = 2046`,
`Delta = (9,0,0)`, `b = 10` (RR `RIPPLES1_AMEND3.md`, "What was already seen"; RR log 2026-12-09):

| route | summands per second |
|---|---|
| device `sxc` | `2.5e7` (`6.7e7` in `2.67 s`) |
| WebAssembly kernel | `1.65e6` per thread |
| Rust referee, kernel mode | `3.0e6` per thread |

Lane S1X's saturation point is 8,192 records in flight, then flat (RR `engine/kernel/S1X_RESULTS.md` line 165, XG5). The record
has **no chain throughput** for `sxc_chain`: XC6 ran 147 chains up to `n = 128` for bits, untimed
(RR `engine/kernel/ripples_runs/step3/xc6.log` line 14).

## 3. The cost of the held reads

### Per phase, at the recorded rates

The device figure is summands / `2.5e7` at full duty. The audit recomputes every 1009th record on the kernel. The replay recomputes
every record on the referee (`RIPPLES1_AMEND3.md` item 9). Blocks are summands / 1024. RAM and disk are what RR `ripples_po.mjs` and
`ripples1_host replay` hold as the phases are written: `res` at 16 B per block, `chunk_*.bin` at 32 B per block, `blocks.bin` at
16 B per block, and the replay reads all of `blocks.bin` into one `Vec`.

| phase | summands | device (full duty) | audit (kernel thread-s) | replay (referee thread-h) | blocks | driver RAM | scratch disk at peak |
|---|---|---|---|---|---|---|---|
| `r-p2048` | `1.546e12` | `6.18e4 s` (17.2 h) | `9.3e2` | **143** | `1.51e9` | **24.2 GB** | **72.5 GB** (chunks 48.3 + `blocks.bin` 24.2) |
| `r-p1024` | `1.93e11` | `7.7e3 s` (2.1 h) | `1.2e2` | 17.9 | `1.89e8` | 3.0 GB | 9.1 GB |
| `r-p512` | `2.42e10` | `9.7e2 s` | 15 | 2.2 | `2.4e7` | 0.4 GB | 1.1 GB |
| `r-slab512` | `8.25e11` | `3.30e4 s` (9.2 h) | `5.0e2` | 76 | `8.05e8` | 12.9 GB | 38.7 GB |
| `r-slab256` | `5.15e10` | `2.1e3 s` | 31 | 4.8 | `5.0e7` | 0.8 GB | 2.4 GB |
| gates (G-C0, G-AN-SUM, slab-c0, slab-c1n) | `3.77e11` | `1.51e4 s` (4.2 h) | `2.3e2` | 35 | | | |
| **total, two-point phases** | **`3.02e12`** | **`1.21e5 s` (33.5 h)** | `1.8e3` | **279** | | | |
| C-4 chains | `2.95e7` chains | not on the record | | | | | |

These match the record: the log gives "about 17 GPU hours" for line P at `L = 2048` and "about 10 more" for C-3, and CAMPAIGNS
gives `1.7e12`, `8.8e11` and 29.5 million.

**What dominates.** `r-p2048` is 51 % of all summands and `r-slab512` is 27 %. On the device the two take 26 of the 33.5 hours.
The full replay is 279 thread-hours. At the 2 threads `ripples1_lane2.sh` uses, that is 140 hours of wall time, four times the
device's full-duty figure. The replay, not the card, sets the length of the run.

**The box's limits.** The box has 31 GB of RAM (16 GB available at the time of reading) and 84 GB of disk free, against the house
floor of 30 GB, so 54 GB is usable. `r-p2048` as one phase breaks the rules three ways. The driver holds 24.2 GB. The replay holds
another 24.2 GB while the scheduler is told `--peak 4`. The peak disk is 72.5 GB. That is a resource breach before the first chunk.
`r-slab512` fits only narrowly: 12.9 GB of RAM and 38.7 GB of disk.

### The thermal rules and how the runners apply them

| rule (CLAUDE.md "Building and running") | where applied |
|---|---|
| start at or below 75 C | RR `gate_s1x/gpu_run.sh`: waits while any compute process is present or the card reads above `LIM` (75 for `bit`, 70 for `timed`/`timed1`) |
| stop at 83 C | `gpu_run.sh` watchdog, 1 s poll: `kill -TERM` to the run's whole process group (`setsid`; fixed at `7de0167d`) |
| kill at 85 C | same watchdog, `kill -KILL` to the group; a run whose sampled maximum reached 85 C returns 99 |
| one job, the lock | `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`, inside `grace-sched run ... --peak 6` |
| pacing between chunks | `ripples_po.mjs`: at 81 C or above, wait until the card is at 78 C before the next chunk of `2^18` records |
| card queue (lead's rule, 2026-12-09) | `ripples_card_queue.sh`: a job starts only when the lock tests free and the card is under 60 C |
| CPU beside the device | `SPEC_S1X_AMEND9.md` section 10: at most 4 threads, at most 2 while a device run holds or waits on the lock |

The log records that the card idles at 80 to 81 C under the box's CPU load and reaches 83 C after about two minutes of full load.
It read 77 C idle with no compute process at this spike. Real device duty is therefore well below full, and the log calls the
read set "days of device time". `ripples1_queue.sh` and `ripples1_queue2.sh` start each phase's replay in the background while the
next phase runs on the card. That CPU load is the load the log names as raising the card's idle temperature.

## 4. Optimisations (each a proposal)

**O1. Split the read phases by carrier (proposal; engineering, no change to any record).** Cut `r-p2048` into 12 sub-phases of 15
specs, one per (state-width, vertex, carrier). Each sub-phase has `1.26e8` blocks: 2.0 GB of RAM, 6.0 GB of disk at peak, and a
replay of 2.0 GB. Do the same for `r-slab512` (12 sub-phases of 512 specs, 1.1 GB each). Every record, block, tree and digest is
unchanged, because a tree belongs to one spec. Amendment 3 binds the lane, the replay, the audit and the record. It does not bind
how specs are grouped into phases. The split is a filter in `ripples1_host specs`, recorded in the reads log before the run and
shown to the lead first. It is required before `r-p2048` can run within the house limits.

**O2. Keep the replay off the card's running time (proposal; scheduling).** Run each phase's replay when no device job holds or
waits on the lock, at 4 threads, and run device phases back to back with the CPU quiet. This lowers the card's idle temperature,
cuts the 83 C stops, and doubles the replay rate against the 2 threads allowed beside the device. It needs edits to
`ripples1_queue*.sh` only.

**O3. A fused multi-momentum record, `bsum` over many `k` at one `q` (proposal; lane amendment).** Each summand computes the
band twice, at `q` and at `q + k`: `$sx_beat`, `$sx_omega_of`, `$sx_eig` (`SPEC_S1X_AMEND7.md` sections 2.1 and 2.2). Within one
carrier, the band at `q` serves all 15 momenta, both vertices and all three state-widths: 90 sums. A fused record forms the band
once at `q` and once at each of the 15 points `q + k`. That is 16 band evaluations per `q` in place of 180, about 11 times fewer.
Each `k`'s block tree keeps its summands, leaf and order, so **every block sum is bit-identical to fn 3's** by construction.
Certification is equality: fn 3's existing `c-term` pins, XC6 at five shapes, and a plant that swaps two `k` outputs. The same
sharing applies to the referee in kernel mode, so the 279 thread-hour replay falls with it. It needs:
- a SPEC_S1X amendment (a new export or record function and its `sxc` device mode), with one review;
- a RIPPLES-1 amendment, because amendment 3 item 9 names "lane C's `bsum` records", and that amendment states the equality gate;
- a measurement first, off every staked point: the band's share of one summand's time. It is not on the record, and the gain is
  `1 / (1 - share x (1 - 16/180))`.

**O4. A band table for the slab spectra (proposal; lane amendment).** At `L <= 512`, store the band per `q` once per carrier:
`P+` as 4 f64 plus `omega`, 40 B. That is 5.4 GB at `L = 512` and 0.67 GB at `L = 256`, which fits the card's 16 GB. Every
slab summand then becomes a gather plus the state's `C` and the vertex products. Band evaluations fall from `2 x L^3` per spec to
`L^3` per carrier, about 1,000 times fewer at `L = 512`. Bits are unchanged as long as `C` and `h` are formed from the stored bits
by the same leaves. It needs the same two amendments and the same equality certification as O3. The same idea does not fit line
P: at `L = 2048` the table is 344 GB.

**O5. Lattice symmetry (proposal; stake amendment; lowest priority).** The pairing `q <-> -q - k`, the reflections in the little
group of `d`, and on the beat the cyclic turn of `(1,1,1)` could cut summands by 2 to 16 times, but only where the summand is
invariant in bits. On a frame the three directions differ (straight line step 2), so the frame carrier's group is smaller than the
beat's. Any reduction changes the bound tree, and ruling 5 shows that re-association rounds differently (28 of 256 groups in
RIPPLES-2; 1,197 of 1,440 families in RIPPLES-1). It therefore needs a RIPPLES-1 amendment that redefines the tree, new pins, a new
referee path, device recertification, and first a census at an off-point `L` showing bit invariance under each operation.

**O6. Chains (proposal).** Within one (carrier, axis, state), share the band line along `a` across the five `R`, and across the
three widths for its eigen-part. The Jacobi dominates: `n = 2R`, cost about `n^3` per sweep, and `R = 64` carries 87.5 % of
`sum R^3`. A timed off-point chain run is owed before any chain cost can be stated.

**The batching rule of WORKLOADS-1 is met.** Launches of at least 8,192 records keep the card fed, and splitting below that loses
49 % to 94 % (SP `conformance/omega/WORKLOADS1_RESULTS.md` line 23). `ripples_po.mjs` launches `2^18 = 262,144` records per
chunk, and `ripples_chain.mjs` launches 65,536 chains. One open item: each chunk starts a fresh device process and writes 35 MB
in and 103 MB out through files. That per-chunk overhead is not measured. A timed off-point run would price it before any change
to it is proposed.

**Not proposed.** Replaying a sample in place of every call would weaken amendment 3 item 9 and the SPEC_S1X section 9 protocol.
That choice belongs to the lead.

## 5. Lane D-W: what remains, in order

Done: step 1 (`16edcdfc`), step 2 (`abca08f7`). Step 3's device text is written and uncommitted in RR: `engine/crates/holon-gpu/s1x/sxdw.cu`
(200 lines), the `build.sh` unit (+7/-3), `engine/kernel/gate_s1x/xw6dw.mjs` and `xw6dw.sh`. It is banked at `6123acca`. Its PTX
gate is green at `c60a3694...`, XW-P4's PTX gate is red (4 fused instructions), and XW-P5 is built (RR log, last line).

1. Commit step 3's device text on `omega/ripples-reads`.
2. Card release: the lead's word, or the lock free with the card under 60 C (RR log; `ripples_card_queue.sh`).
3. On the card, in queue order: ruling 5's G-BIT and G-BIT-P for RIPPLES-2 (lane D), then for RIPPLES-1 (lane C).
4. **XW6**: every `pinsdw.json` pin from `sxdw` against the kernel, at three launch shapes (blocks of 64, 256 and 1024; grids of 1,
   127 and the largest), `mom` split over 1, 2 and 5 launches with blocks of mixed `b`, run twice; zero guard flags; the PTX gate
   (`SPEC_S1X_AMEND9.md` section 8).
5. **XW-P4** recorded as caught at the PTX gate. **XW-P5** (step reads the next buffer) must turn XW6 red at every `f >= 2`.
6. The letter in `engine/kernel/S1X_RESULTS.md`: (a) if every gate is green and every plant caught; (c) if XW6 or G-BIT is red, in
   which case the kernel holds `f <= 6` and `f = 7` waits (section 9).
7. RIPPLES-3 amendment 2 (`conformance/omega/RIPPLES3_AMEND2.md`, untracked): commit it alone, give it one blind review, apply
   the fixes in one pass, freeze it. Then rerun G-TIERS, G-FIG, G-TONE (a) and G-SLOPE with their plants.
8. Step 4, the stake's lane gates (section 7): G-UNITAL (`F = 6` on the kernel, 7 on the device), G-SYM, G-CONV and G-BIT, the
   last with ruling 5's `b = 2` pins at `f = 5` over the two ranges (index 0, and index 124,928, which holds the centre 125,023).
   The referee's per-tree counts are printed before the plant. Plants: G-UNITAL-P, G-SYM-P, G-CONV-P, G-BIT-P (on TL). Commit
   to `conformance/omega/ripples3_runs/gates/`.
9. The read: the moments at `f = 1 .. 7` as raw bits, with `f = 7` audited at `r = s0 + 1009 i` by `sxdw_mom_next` on `A_6`,
   committed alone. Then the host once, every branch in `RIPPLES3_RESULTS.md`.

Cost: D-W's production is one `f = 7` cube, `s_6^3 <= 2,049,024` entries per buffer, with sites of `A_7` formed on the fly. Its
device work is light next to lane C's. The card's availability is the constraint, not the arithmetic.

## 6. The light pieces of the row

A shared constraint: `holon-baryo/src/two_sector.rs` and `holon-closure/src/frame.rs` are pinned by `standard/registry/cosmos.frame_join.json`
and `cosmos.frame_walk.json`. New terms go into new modules, or the declarations are updated with them. Every campaign names its
kernel tier. The two-sector walk's tier is TS (`src/e0_two_sector.wat`, `SPEC_TS.md`, certified, pages 525 to 909).

### 119, thermalisation frame by frame

- **Deliverable** (SP `CAMPAIGNS.md` line 872): the walk's rates against the expansion, frame by frame from the first frame; the
  heavy abundance and the read rate with no equilibrium assumed; the heavy Yukawa `0.7` to `2` carried through.
- **Already in the engine:** `holon_closure::frame::{frames_per_hubble_time_at, epoch_temperature_gev, washout_k}` (frame.rs lines
  241, 248, 483). `two_sector::sector_walk` evolves source and washout per frame on the walk's ladder, with `N^eq = 1/2` per flavour
  held fixed (`N_EQ_PER_FLAVOUR`, two_sector.rs line 50); that fixed `N^eq` is the equilibrium assumption 119 replaces.
  `first_heat2.rs` has `Start::Abundance(N_i)`, including the empty start, and `late_source`. `first_heat2_a2.rs` has
  `z_first = sqrt(2a/n')` on `frames_per_hubble_time_at`. The record: the first frame at `1.72e18` and `9.2e17` GeV, and the walk
  started there gives the record's excess (FIRST-HEAT-2 A1, A2; SP `conformance/omega/FIRST_HEAT2_RESULTS_PART2.md`).
- **Missing:** a rate model per frame (gauge 2-to-2 at order `alpha^2 T`, Yukawa production at `y` = `0.7` to `2`, inverse decays)
  against `H`, and an equation for the heavy abundance `N_N(z)` driven by those rates from the first frame in place of `N^eq`.
- **Tasks:** (1) read the spine (StraightLine step 5, `Forced.lean`, `Locks.lean`) and FIRST-HEAT-2's stake and rulings; (2) stake
  it, with the carrier (per-frame rate table), views (`Gamma/H` per frame, `N_N(z)`, the excess), a gate that reproduces A2 in the
  fast-rate limit, a plant (rates times zero reproduces the empty start), and kills and branches on cell edges; (3) one blind review,
  then freeze; (4) a SPEC_TS amendment, a kind with `N_N` evolved, its referee in `holon-kernel-ref` and its pins; (5) gates, then
  the read.

### 120, gravitinos

- **Deliverable** (SP `CAMPAIGNS.md` line 878): the gravitino yield of the walk's history for the surviving spectra, and the range
  of gravitino mass that passes the bounds of Khlopov and Linde (1984) and Kawasaki, Kohri and Moroi (2005), with campaign 73.
- **Already in the engine:** no gravitino code in `engine/crates` (grep, case-insensitive). On the record: CAMPAIGNS 73 (the
  superpartner table), STEELMAN row 8 (the gravitino bound in the joint scan, campaigns 59 and 73), FIRST-HEAT-1's stake text.
- **Tasks:** (1) read `PRIOR_ART.md` for the thermal yield (Bolz, Brandenburg and Buchmüller; Pradler and Steffen) and its range
  of validity in `T`; (2) stake it, with the carrier (the walk's temperature history from the first frame, FIRST-HEAT-2 A1), the
  view (`Y_3/2(m_3/2)` per surviving spectrum from 73), the bars (the published bounds, cited), a gate (the published yield
  reproduced at a staked `T_R` off the walk's points), a plant, and branches; (3) one review, then freeze; (4) a kernel tier
  (a new kind on TS, or a small tier of its own) with its referee and pins; (5) gates, then the read.

### 121, the `Delta L = 2` washout

- **Deliverable** (SP `CAMPAIGNS.md` line 882): the term added to the two-sector walk and the excess read with it on, the bar
  written first; the two exponents restated from one stated `z_B`; the masses against `1e14` to `1e15` GeV.
- **Already on the record:** the restatement. SP `conformance/ERRATA_2026-12-07.md` row 1 gives, at `z_B = 4`, `exp(-78)` at
  `6.4268e15` GeV and `exp(-227)` at `1.8767e16` GeV, and at `z_B = 3.916`, 79.5 and 232.0. The form is
  `(0.186 / z_B)(M / 1e10)(m-bar^2)` (`first_heat_prefreeze/NOTES.md` line 134). The FIRST-HEAT-2 prefreeze review gives the
  protected direction's scaling `m_1^2 / m-bar^2 = 1.9e-3` (`first_heat2_prefreeze/REVIEW.md` around line 64), which the run
  reads. In the engine, `two_sector.rs` carries the `Delta L = 1` washout `W` (inverse decays) and has no `Delta L = 2` term.
- **Tasks:** (1) read the spine and FIRST-HEAT-1's and FIRST-HEAT-2's stakes; (2) stake it, with the term's form (BDP Eq. 136,
  single flavour, and the flavour-projected form on the never-washed direction), the bar first, a gate (term off equals the
  current walk in bits), plants (the term doubled; the projector dropped), and branches; (3) one review, then freeze; (4) the term
  as a new module beside the pinned `two_sector.rs`, and a SPEC_TS amendment adding the kind with its referee and pins; (5) gates,
  then the read.

## 7. Consolidating into one kernel

**Page map across the forks** (each fork's `engine/kernel/src/00_memory.wat` and specs):

| pages | lane | fork |
|---|---|---|
| 0 to 496 | the base lanes | main and every fork (`omega/barrington-kernel` 497) |
| 497 to 498 | L2 (`c0_beat2.wat`, `$HEADL2 = 0x1F10000`) | `hand1/kernel-lane`; `SPEC_S1X.md` line 184 leaves it "directly above L2's region" |
| **499** | **HAND-1 (`d0_hand1.wat`, `$HEADH1 = 0x1F30000`)** | **`origin/main` (500 pages)** |
| **499 to 524** | **S1X lanes M and R (`d0_modex.wat`, `$HEADX = 0x1F30000`; `d1_blockx.wat`, `$HEADR = 0x1FC0000`)** | `kernel/s1x-build` (525) |
| 525 to 909 | TS (`e0_two_sector.wat`) | S1X line |
| 910 to 949 | lanes C, D | `kernel/ripples-lanes` (950) |
| 950 to 962 (within 950 to 1077, reserved by SPEC_GOLDWORM); GW at 1078 | TR (`SPEC_TRACE.md` on main, `$HEADTR = 0x3B60000`) | main (spec) |
| 1206 to 1783 | lane W (`d8_walkw.wat`) | `kernel/lane-w` (1784) |
| 1784 | BARRINGTON X2 | (assigned, `SPEC_S1X_AMEND9.md` header) |
| 1785 to 5787 | D-W (`d9_doublex.wat`) | `omega/ripples-reads` (5788) |

**Collision found.** Main's HAND-1 fragment sits at page 499 (`0x1F30000`), the same address as S1X lane M's `$HEADX`, and both
files are named with the `d0_` prefix (`d0_hand1.wat` and `d0_modex.wat`). Joining main's kernel line with the S1X line therefore
needs HAND-1 moved to a free page, or S1X rebased, plus new HAND-1 pins and gates under that page assert. `kernel/s1x-br3` adds no
kernel source over `kernel/s1x-build` (`git diff --stat`), so it does not collide. The self-contained HAND-1 kernel on main
(`a16d6d74`) is a separate module, and nothing joins it.

**Size.** D-W's two buffers take 4,003 pages: 379 MB of linear memory for every instance of the joined kernel, against 62 MB at
950 pages. Every RIPPLES driver instantiates the kernel, so parallel kernel instances cost 379 MB each.

**Tasks to one kernel, in order:**
1. A page ledger across all forks (main, `hand1/*`, `kernel/s1x-build`, `kernel/ripples-lanes`, `kernel/lane-w`,
   `omega/ripples-reads`, `omega/barrington-kernel`, SPEC_TRACE/GOLDWORM), including every file-prefix and export-name prefix
   (`sxc_`, `sxd_`, `sxdw_`, `ts`, `tr`, `gw`, `hand1`), each checked for duplicates.
2. Resolve HAND-1 against `$HEADX` at page 499, as a ruling or amendment committed alone, and shown to the lead.
3. Join by concatenation in page order. `(memory N N)` is the largest region's end, every page assertion is moved, and there is no
   import and no `memory.grow`.
4. A join gate of XW0's form: every earlier pin and table of every lane regenerated byte-identical on the joined kernel (XC4, XD4,
   TS, lanes M, R, W, D-W, HAND-1, TR), with a plant (an import; a `memory.grow`).
5. Record the joined digest. Add it to every driver's `CERTS` list beside the lane's own certified digest. Certified reads already
   taken stay bound to their own digests.
6. Device units are unaffected by the join, since each `.cu` takes its slot by `--slot-base`. Re-run each unit's PTX gate against
   the leaves translated from the joined source, and check the leaves' digests are equal.
7. Land `kernel/ripples-lanes` and `omega/ripples-reads` on main in one batch, on the lead's word.
