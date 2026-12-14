# Spike: PRICE-FORM-2's grid on the GPU (heavy run 3)

2026-12-13. An engineering spike: read, measure, design. Nothing was run on the GPU, nothing in `wt-pf2run` was
changed, the STOP file stands, no queue was started. Paths below without a prefix are in
`/home/emoore/CIRISHolon/.claude/wt-pf2run` (branch `unify/price-form2-run`). "(scratch)" marks a number this spike
computed from the cited records.

## 1. The state

**The branch.** `unify/price-form2-run` at `2aab315d`, 0 commits ahead of `origin/unify/price-form2-run` (the queue
pushes after each group). Two untracked paths: `conformance/unify/price_form2/runs/P/W10_18.therm.txt` and
`engine/kernel/gpu/STOP` (empty, written 2026-12-09 19:21). Every bank ref holds exactly those two files:
`refs/bank/2026-12-09/unify/price-form2-run` (`01d5a0f2`), `-12-11` (`342b1edd`), `-12-12` (`08e96f39`), `-12-13`
(`66dea809`). The banks hold nothing else.

**The order of the record.** PRICE-FORM-1's L2 amendment `0cf508a3` and its results `561d2e57` reached `origin/main` at
`72a1159b` (2026-12-07 16:51), before the first grid cell (2026-12-09 14:30). Amendment 2 (`1156e055`, committed alone,
2026-12-09 14:30:10) precedes the first cell (`1ad67b9d`, 14:30:43). G-ORDER's sequence is met in the commit log.

**The grid** (`conformance/unify/PRICE_FORM2_STAKE.md`, "The ladder"). A cell is one rule
`(m_dir, ng_dir, panel, ng_in, m_w, ng_w, rmin_k, fac_k)` on world P, every direction, the 24 partials per direction
summed on the host; it is one record (`*.json`, `*.meta.json`, `*.therm.txt`) and one commit. Three joint rungs A, B, C
at depths 9 to 21, eleven single-axis arms (base, CORE x3, ST, IN, DIR, W, SPLIT), G-OLD's nine cells, a calibration
pass per cell, and the controls d6, d7, d9. `9,000,459,840` points on P plus G-OLD's `373,149,888`; controls
`12,683,907,072`.

**Done: 75 records, every one `ok`, none void.**

| group | records | where |
|---|---|---|
| G-OLD | 9 (levels 2, 3, 4; `l2_rule2` at 2, 3, 4; the three PRICE-FORM-1 arms) | `price_form2/gates/gold/` |
| calibration | 32, every cal cell of the stake including row C | `price_form2/cal/P/` |
| band cells | 34: A9; As12, As15, As18; B9 to B21; CORE1 x2, CORE4 x3, CORE4b x3; ST2, ST4, ST8; IN x5; DIR8 x3, DIR10 x2; W8 x3, W10_15 | `price_form2/runs/P/` |

Row A at 12, 15, 18, 21 is the record of route R levels 3, 4 and PRICE-FORM-1's levels 5, 6 (stake, "The ladder").
Instrument-gate records: LJ1 on the rebuilt native binary, the chunk check, the pause gates at P levels 2 and 3, and
the estimator's synthetic plants P6 to P10, P13, P15 to P18, 0 missed (`price_form2/gates/`, `price_form2/plants/synthetic.txt`).

**Remaining on P, as staked:** W10_18; row C's band cells C12, C15, C18, C21; SPLIT18_15 and SPLIT15_18. Then the
device plants (P1 to P4, P5, P11, P12, P14, P19; no runner group exists for them) and the controls.

**What stopped the queue.** W10_18 started 18:40:01. The wrapper paused it once at 82 C (18:43:12) and resumed it at
72 C (18:51:04). The laptop suspended at 18:52:18 (`journalctl`, systemd-logind "Suspending...") and resumed at 19:09:10.
The therm record shows the 1,016 s gap at its line 105; after it the card sat at 21 W with no work for 3 h 07 min, and the
job exited `rc 1` at 22:18:15 (`W10_18.therm.txt`, last line). `pf2_cell.sh` deleted the `.json.tmp`, and
`pf2_queue.sh` halts on a failed cell. The STOP file was written at 19:21, during that hang. No committed record spans a
suspend: across all 75 committed therm records no sampling gap exceeds 30 s (scratch; the only gap is W10_18's).

**How it resumes** (`engine/kernel/gpu/pf2_queue.sh`, `pf2_cell.sh`, `pf2_job.sh`). The queue takes groups
(`gold rowA cal arms12 rowB dirw rowC split ctl_<world>`), checks STOP before every cell, and runs each cell as its
own `grace-sched` job (`--peak 2 --priority low --timeout 14400 --wait 86400`). `pf2_cell.sh` skips a cell whose
`.json` is on disk and resubmits on exit 75. So `pf2_queue.sh dirw rowC split` skips the eleven dirw cells on disk,
reruns W10_18 (its `therm.txt` is rewritten from the first line; the failed one survives only in the bank refs), then
row C and the split. The queue runs `git push` after each group.

## 2. The instrument

**Code.** The WebAssembly kernel `engine/kernel/src/c0_beat2.wat` (header page `0x1F10000`, constants
`c1_table_l2.wat`), using L1's `$l1_mmul`, `$l1_madd`, `$l1_msub`, `$l1_mcs`, `$l1_mcopy`, `$l1_mzero`, `$l1_cmul`,
`$l1_sincos` unchanged. The referee is `engine/crates/holon-kernel-ref/src/beat2.rs`; the estimator and the synthetic
plants are `engine/crates/holon-unify/src/price_form2.rs`. On the GPU: `gpu/translate.mjs` translates `kernel.wasm` to
CUDA; `gpu/native.cuh` is the hand-laid native point (chains in registers, each step matrix held once, `gpu/NATIVE.md`);
`gpu/l2gpu.cu` holds the kernels `kfold` (one thread a direction), `kpoint` (one thread a point), `ksum` (one thread a
direction); `gpu/l2gpu_run.mjs` is the host (Neumaier sum in rising direction order, on the device host and again in
Node, which must agree bit for bit) and runs L2G7's audit on every cell. None of L2 is on `origin/main`: it lives on
`kernel/l2-build` and this branch.

**f64 on the device** (`gpu/build.sh`): `nvcc -O3 -arch=sm_89 -fmad=false -prec-div=true -prec-sqrt=true -ftz=false
-Xcompiler -fno-fast-math,-ffp-contract=off`; no CUDA math library in the arithmetic (`sincos`, `atan2`, `asin`,
`expi` are the kernel's own routines translated, `NATIVE.md` item 5).

**Certification.** `engine/kernel/L2J_RESULTS.md`, outcome (g), `676ec4e1`: `kernel.wasm` `f48c20f7...`; LJ1 on the
WASM kernel 11,800 calls; LJ1 on the GPU native layout point 852, dir 3,424, vol_dir 3,424, cal 3,652, all bit-equal
to the pin and to the WASM kernel; the totals check on P level 2 and at `(9,10,0.125,10,9,10,5,2)` (247,200,000
points); LJ2 to LJ7 green; 15 of 15 plants caught. The binary the grid uses was rebuilt and re-passed LJ1 (gpu digest
`e63d7020...`, `price_form2/gates/LJ1_gpu_native_rebuilt.txt`), and every cell's meta names kernel `f48c20f7...`,
lane `e54264c0...`, gpu `e63d7020...` and the four stake commits.

**Throughput** (the records' `points`/`secs`, scratch table over all 34 band cells): `5.25e5` to `5.81e5` points a
second, median `5.53e5`, independent of the rule (DIR10 cells `5.34e5`, `5.45e5`). B21: 550,133,760 points in 994.6 s;
of that `secs_fold` 0.67 s and `secs_points` 992.76 s (`runs/P/B21.json`, field `gpu`). Calibration cells run at
`0.8e8` to `4.4e8` points a second (0 to 3 s a cell). Every therm record shows the card on its software power cap
(throttle reason `0x4`) at about 55 W and 1,316 to 1,539 MHz (scratch over A9, B21, DIR10_18, W8_18).

## 3. The cost of what remains

At the logged median `5.53e5` points a second (the controls at the native layout's level-2 rates of
`engine/kernel/L2GPU_NATIVE_RESULTS.md`: d6 `491,431`, d7 `391,926`, d9 `256,499`). Device seconds are a cost, not a
schedule.

| what | points | device seconds |
|---|---|---|
| W10_18, C12, C15, C18, C21, SPLIT18_15, SPLIT15_18 | 3,758,547,264 | 6,797 |
| device plants on whole cells: P3 (B18 at `ng_w 6`, 554,496 x 678), P4 (C21 at `fac 1/2`), P14 (level 3 at `ng_w 8`, 146,016 x 440) | 1,776,035,328 | 3,212 |
| controls d6, d7, d9 (4,227,969,024 each) | 12,683,907,072 | 8,603 + 10,788 + 16,483 = 35,874 |

The largest single job is C21 (1,335,840,000 points, about 2,416 s), inside the 14,400 s timeout. P1, P2, P11, P12, P19
and the calibration plant P5 are count, bit or calibration reads and cost seconds.

**Thermal rules as the runner applies them** (`pf2_job.sh`): waits outside the lock until the card reads at or below
75 C; takes `flock -w 86400 /home/emoore/CIRISHolon/.claude/gpu.lock`; exits 75 if any compute process is on the card
or the card is above 75 C after the lock; samples every 5 s; with `PF2_PAUSE=82:72` (the default in `pf2_cell.sh`)
SIGSTOPs every process of the job by exact PID at 82 C and continues at 72 C (stricter than the 83 C stop); kills every
process of the job at 85 C and exits 86. The pause gates certify that a SIGSTOP leaves every total's bits unchanged
(`gates/pause_gate_P_L3.txt`: 24 totals equal PRICE-FORM-1's record after 300 s stopped). Over the 76 therm records
the peak temperature was 82 C once (W10_18, one pause) and 61 to 80 C otherwise.

**Gap in the runner, found here.** It does not see a host suspend or a device that has stopped working: W10_18 sat
idle for 3 h 07 min. Proposal (runner only, no arithmetic): hold `systemd-inhibit --what=sleep:idle` for the job; in
`pf2_job.sh`, treat a sampling gap over 60 s, or power below 30 W for over 120 s while the job runs, as a fault (kill,
exit 75, resubmit).

## 4. The convergence problem

**The setting that carries the slow approach is the depth itself, at fixed orders.** Along row A every setting but
depth is held (`ng_dir = ng_w = 6`, inner `(0.25, 6)`, `rmin 1e-6`, `fac 1`), so by D3 to D5 of the stake the inner rule,
the cutoff and the stencil cancel from every row-A difference; only `m = m_dir = m_w` moves. From the published row A
(`PRICE_FORM1_RESULTS.md`: `I` = `-6.1355126372`, `-6.1356486230`, `-6.1356612647`, `-6.1356708506` at depths 12, 15, 18,
21) the steps are `-1.35986e-4`, `-1.26417e-5`, `-9.5859e-6` (scratch). D1's law predicts each step one eighth of the
last. What is left after removing the `1/8` mode is `+4.36e-6` at the second step and `-8.01e-6` at the third
(scratch): it changes sign and grows. Read as a second geometric mode it has ratio `-1.84` (scratch), so no second
convergent mode of ratio in `(0, 1)` produces it, and no depth extrapolation (Richardson at `1/8` or Aitken) can remove
it. It is a term of about `5e-6` in `I` that the depth rule carries and that D1 does not model.

Within the stake's own reading, two of its findings name such a term, both at the deepest cells: the photon's
`1 - s s` losing the distance to the fold (the depth cap, estimated at `1.5e-8` at depth 21, about 500 times smaller
than this residual), and rounding noise from the smallest radii and the stencil's step `h = 0.01 rho` (finding 3). Row A
alone does not separate the direction depth from the wedge depth. The cells that do are on the queue: SPLIT18_15 and
SPLIT15_18 (`(m_dir, m_w) = (18, 15)` and `(15, 18)`, reported only, 205,488,576 points). The grid's rows B and C and its
DIR and W arms at depths 12, 15, 18 read whether the term moves with the Gauss orders. This spike does not read
those cells: they are the staked model gates.

**What the grid is designed to show.** Every setting but `R_IN`, the stencil's order, the fold search and the `1 - s s`
formula taken to its limit, each by its own law, with the estimator held to exact integrals (G-CAL2). By amendment 2
(section "What was seen"), row A's M-ORDER is red before the grid is read (`q = 0.093` and `0.758` against
`|q - 1/8| <= 0.0125`), and a red model gate is NOT-PINNED. The frozen grid therefore reads which setting carries the
slow approach; deciding `32/9` at `1e-6` needs a design the stake does not hold, staked by amendment or as a new stake.

**Cheaper designs that reach `1e-6` (each a proposal; each needs an amendment or a new stake, and the lead's word):**

1. **Name the term first, cheaply.** The two SPLIT cells, plus a read of the inner and outer partials the records
   already carry (`pv_in`, `pv_out` per axis on every cell). 205,488,576 points.
2. **Remove the depth ladder at the face points.** Replace the dyadic refinement toward the six face points with a
   rule adapted to the point: a Duffy (pyramid-to-cube) map about each face point, under which the degree `-2`
   homogeneous term times the Jacobian is analytic, so Gauss–Legendre converges exponentially and `c1 2^-m` is gone.
   A new kernel function and a new certified tier.
3. **Subtract the known leading term.** The band's exact leading form at a face point, integrated in closed form (owed
   as a derivation by the stake's ruling 4), subtracted point by point; the remainder's depth error starts at `4^-m`
   (`c2 4^-15` at depth 15). The calibrators C1 and C3 already show the kernel integrates such terms to their exact
   values (LJ7: relative `2.7e-11` and `3.1e-11`).
4. **Take the rounding out of the photon's phase.** Form `1 - s s` as `(1 - s)(1 + s)`, with `1 - s` taken from the
   distance to the fold, at the deepest cells. The stake excludes this formula from its refinement (its title), so this
   is a new instrument: a new tier, its own bit gates against a new referee, and a new G-OLD.
5. **The origin's logarithm.** D5 treats any `ln rmin` part as a stencil artifact `~ fac^4`; subtracting the
   quadrupole analytically on the inner ball would replace the CORE arm's polynomial extrapolation. Smaller gain: the
   CORE arm is already in the record.

Richardson in the depth alone does not reach `1e-6`, because the residual is not geometric. The cheapest decisive
order is 1, then 3 or 2 (with 4 if 1 names the rounding), staked as one design.

## 5. The misfits amendment

`python3 Audit/prereg_audit.py conformance/unify/PRICE_FORM2_STAKE.md` (run read-only here) prints:

```
REFUSED  PRICE_FORM2_STAKE.md
    - no `witness:` lines — every gate needs its Lean name or `none (reason)`
    - cites unregistered misfit id: M-ADD
    - cites unregistered misfit id: M-CORE
    - cites unregistered misfit id: M-MODE
    - cites unregistered misfit id: M-ORDER
    - cites unregistered misfit id: M-ROW
    - cites unregistered misfit id: M-ST
    - cites unregistered misfit id: M-TRIPLE
    - no `misfits:` line — the freeze must state which registered misfits it contacts
    - keyword contact 'plant' -> M-PLANT-OBS without citing it  [misfit carries no registration date; precedence unverifiable]
    - keyword contact 'local' -> M-HOMOG without citing it  [misfit carries no registration date; precedence unverifiable]
    - keyword contact 'gpu' -> M-DEVICE-CLASS without citing it
```

**That amendment exists.** `PRICE_FORM2_AMEND2.md` (`1156e055`, committed alone before the first cell) answers every
line: a `witness:` line (`none`, the integral is not in Lean; the cut is `StraightLine` step 12), a `misfits:` line
(`M-PLANT-OBS, M-PLANT-SECTOR, M-HOMOG, M-DEVICE-CLASS`), the seven gate names declared as the stake's own and not
registry ids, and each keyword contact answered. The audit prints `ADMITTED` for both `PRICE_FORM2_AMEND1.md` and
`PRICE_FORM2_AMEND2.md`. The stake file itself stays REFUSED because it is frozen and the audit reads one file.
Amendment 2 is on the branch and not on `origin/main`; `CAMPAIGNS.md` 128 on main still says "Owed before the grid:
the stake's misfits amendment". What is owed is the landing of amendment 2 on main and that line of CAMPAIGNS changed.

## 6. Optimisations

- **Launch size.** `--budget 365000000` gives `maxpts = budget / 73 = 5,000,000` points per `kpoint` launch, 128
  threads a block (`l2gpu.cu`, `Opt`, chunking). That is 610 times WORKLOADS-1's floor of 8,192 records a launch.
  Nothing to gain.
- **Host.** 0.12 % of B21 is outside `kpoint` (fold 0.67 s, the rest under 1 s). Nothing to gain.
- **Occupancy.** The native point at the gate: 255 registers, 60,728 bytes local a thread, 2 blocks of 128 a
  multiprocessor, occupancy 0.167, FP64 pipe utilisation 0.624 at 1,692 MHz and 72.7 W, 533,283 points a second
  (`engine/kernel/l2_runs/L2GPU_NATIVE_gates_and_plants.txt`). The grid runs at 55 W on the power cap and still
  reads 5.5e5. The FP64 pipe bounds the bit-exact kernel at about `1 / 0.624 = 1.6` times the gate's rate.
- **A faster device kernel that stays bit for bit** has to keep every operation, operand and order of `c0_beat2.wat`,
  no FMA, no fast math. Room inside that: the step store's 60 KB of local memory per thread moved to shared memory or
  registers (fewer threads, less local traffic); points ordered so a warp takes one branch of the inner and outer
  paths; values that depend only on the direction formed once per direction. Each change is certified the way the
  native layout was: LJ1-GPU per direction (852, 3,424, 3,424, 3,652 calls), the totals check, L2G9's saturation, and the
  plants GP1 to GP7, LP14, LP15.
- **The large lever is the rule, not the device.** Row C is 3.4e9 points because the depth ladder needs depths to 21.
  Section 4's proposal 2 or 3 removes most of those points.

## 7. Consolidating into one final kernel

L2 (`c0_beat2.wat`, header page `0x1F10000`, a 499-page memory per LJ6), HAND-1 (`engine/kernel/src/d0_hand1.wat`,
page 499, on main) and HAND-5 (`engine/kernel/h5/e0_hand5.wat`, page 500 of the fork `kernel_h5.wasm`, in wt-spike)
all build the one-loop integrand on the beat from L1's matrix and trig routines. What one kernel needs:

1. L2 merged onto main: `c0_beat2.wat`, `c1_table_l2.wat`, `beat2.rs`, the GPU host and translator, the pins
   `pinsl2.json` and `pinsl2j.json`, joined by digest.
2. One memory: pages 0 to 498 for L2 and the earlier tiers, 499 for HAND-1, 500 for HAND-5; a regime gate that no
   tier writes another's page; every tier's pins byte-identical in the joined `kernel.wasm`.
3. One copy of each shared routine: L1's `$l1_*` are already shared. `atan2` exists twice (L2's translated one and
   HAND-1's `$h1_atan2`, fdlibm against `bk_trig::atan2_k`); a gate shows them equal in bits on both pin sets, or
   both stay.
4. One GPU path: `translate.mjs` extended to HAND-1 and HAND-5's functions (today they run on the CPU in WebAssembly
   with worker threads, `hand1_drive*.mjs`, `hand5_drive.mjs`), a native layout for their integrand, and their
   LJ1-style per-call bit gates on the device.
5. One runner: `pf2_job.sh`'s lock, thermal and pause rules (with section 3's suspend fault) shared by the three
   campaigns.

## 8. Ordered tasks

1. Commit W10_18's failed therm record to the conformance record (it lives only in the bank refs).
2. Land amendment 2 on main and change CAMPAIGNS 128's "owed" line (the lead's word for both).
3. Add the suspend and stalled-device fault to `pf2_job.sh` and hold a sleep inhibitor during a job; ask the lead
   whether the queue keeps its automatic `git push` after each group.
4. On the lead's word, remove STOP and run `pf2_queue.sh dirw rowC split` (reruns W10_18, then C12 to C21, then the
   two SPLIT cells).
5. Write a runner group for the device plants P1 to P4, P5, P11, P12, P14, P19 and run it.
6. Run the estimator (`price_form2.rs`) over P's grid and record every branch and gate as it reads.
7. Stake the design that decides `32/9` at `1e-6` from section 4 (the split read first, then the face-point
   subtraction or adapted rule, with the phase reformulation if the split names rounding), reviewed once and frozen
   before any cell.
8. The controls `ctl_d6`, `ctl_d7`, `ctl_d9`, in the stake's order, last.
9. The consolidation tasks of section 7.
