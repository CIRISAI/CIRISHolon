# SPEC_L2, amendment 2: two campaigns run on the GPU kernel although its speed gate was missed

2026-12-07, after one adversarial review (applied). To be committed alone, before any campaign job runs on the GPU kernel
and before either campaign's L2 amendment (section 8). `SPEC_L2.md`, its rulings, amendment R7 and amendment 1 stand in
every line this file does not replace.

**The research lead's ruling, 2026-12-07:** run WORLDS-CENSUS-1 (levels 2 and 3) and PRICE-FORM on the GPU kernel, by a
disclosed amendment. This amendment carries that ruling for **WORLDS-CENSUS-1 stages 2C, 2R, 3C, 3R** and **PRICE-FORM-1
levels 5 and 6**, each with the reproduction rows its own gate G-L2 (ii) needs. PRICE-FORM-2 is not carried (section 8.3).

## 1. What was read

`L2GPU_RESULTS.md` (kernel/l2-build, 75832e54) reads **(c-GPU)** under amendment 1 section 8. The GPU kernel
(`gpu/translate.mjs` from `kernel.wasm`
`1a79f3223fec90affcb58b007554afff2ab07952b20e08edd3b5f022be78b2a3`; GPU binary
`b07e254d6f74c3b1bbf470c38ff92894e6a08f5db60e2ddef55f9ef80b80290e`) matches the WASM kernel's bits wherever the two were
compared, and misses its speed gate:

| gate or plant | read |
|---|---|
| L2G4-GPU (i) to (v) | green |
| L2G6 bits, scripts | green: 13,835 calls bit-equal (trig 8,205, sigma 1,408, point 1,562, fold 836, dir 912, vol_dir 912) |
| L2G6 bits, integrals | green: 24 of 24 totals on all six rows the WASM kernel made (P L2, L3, L4; d6, d7, d9 L2) |
| L2G3, the GPU's nine rows (R7) | green |
| L2G7 audit | green on every production run |
| L2G8 mesh | green: 13 of 13 configurations on P L1, P L2, d9 L2 |
| L2G9 saturation | green: filled at 131,072 resident points (P), 65,536 (d9) |
| GP1 to GP7, LP14, LP15 | every one caught |
| **L2G5-GPU speed** | **missed**: P `184,848` points/s against `736,507` (**0.251**); d9 `82,850` against `185,563` (**0.446**) |

The bound is memory traffic (memory controller 79 % and 87 % busy; the f64 pipe about 22 %). P's bar needs 87 % of the
pipe's peak at the 2,355 MHz clock `U` was measured at, and exceeds the pipe's ceiling at the about 1,070 MHz the card
held under this load.

**The WASM tier's outcome is not yet read.** (c-GPU) is "not (d), and ...". (d) turns on L2G1, L2G2, L2G3 under R7,
L2G4 and plants LP1 to LP13, LP16, LP18. At 75832e54, `l2_runs/` holds green records for L2G1, L2G2 (a) to (d), L2G3
under R7, LP1 to LP9, LP12, LP16 to LP18 and L2G4's kernel side (imports 0, pages 499); it holds **no record** of L2G4's
earlier-tier sweep (`l2g4.sh`: every earlier pin byte-identical, every earlier gate script green on the joined kernel),
of LP10 and LP11 (`gatel2_record.mjs`) or of LP13 (`gatel2_speed.mjs`). Until those are run and `L2_RESULTS.md` reads
not (d), the outcome is not (c-GPU) and nothing in this amendment applies (section 6, item 1).

## 2. What changes

Amendment 1 section 8 reads, for this outcome:

> - **(c-GPU) the WASM kernel certified, the GPU kernel not.** Not (d), and L2G4-GPU, L2G6, L2G8, L2G9 red, or GP1 to GP7,
>   LP14 or LP15 missed, or L2G5-GPU missed. The campaigns do not move; the WASM kernel's L2G5 is reported as it reads.

The sentence **"The campaigns do not move; the WASM kernel's L2G5 is reported as it reads."** is replaced by:

> **Where L2G5-GPU is the only red of (c-GPU) (L2G4-GPU, L2G6, L2G8 and L2G9 green; GP1 to GP7, LP14 and LP15 caught),
> WORLDS-CENSUS-1's stages 2C, 2R, 3C and 3R and PRICE-FORM-1's levels 5 and 6 may run on the GPU kernel under
> `SPEC_L2_AMEND2.md`, by the research lead's ruling of 2026-12-07; no other campaign moves. Where any other condition
> of (c-GPU) holds, the campaigns do not move. The WASM kernel's L2G5 is reported as it reads.**

Exactly that, and nothing more:

- **The miss stays a miss.** The outcome is (c-GPU) and stays (c-GPU). It is not relabelled (a-GPU); the GPU kernel is
  not called certified for speed; L2G5-GPU's bars are not changed or re-read against other numbers. Every record that
  names this kernel's speed names the miss: P `0.251`, d9 `0.446` of the binding bar.
- **The research lead's standing rule is set aside here, by exception, and stays owed.** The rule that the kernel
  outperforms Rust significantly before finer resolution is computed on it was SPEC_L2 section 11 (c); amendment 1
  section 8 replaced section 11 and carries the rule as L2G5-GPU's bars (100 times the instrument single-threaded and
  10 times it on sixteen threads) with "the campaigns do not move". **This amendment lets two campaigns run without that
  bar met. It is an exception for those two campaigns only.** As measured: the GPU kernel against the instrument on
  sixteen threads (route R's logged `58,800` points/s on P, `58,800 / 4.9 = 12,000` on d9) is **3.1 times on P and 6.9
  times on d9**, against the staked 10; against the instrument single-threaded in the same job (`135,776` and `538,901`
  ns a point), **25 and 45 times**, against the staked 100. **L2G5-GPU stays owed**: any other campaign, and any finer
  resolution beyond these two campaigns' frozen sizes, waits on L2G5-GPU met or on its own ruling.
- **Why these campaigns may run.** Their values depend on the bits, not on the rate. The GPU build has matched the WASM
  kernel in every bit wherever compared (13,835 script calls, the six rows' 24 totals, every audited direction of nine
  production rows), and every production job audits itself (L2G7: every direction's volume and one direction in 1009 in
  bits). The values are as right as the WASM kernel is, which is what not (d) certifies.
- **Not restored:** SPEC_L2 section 11 (b), withdrawn by amendment 1, stays withdrawn. No campaign's long run uses the
  WASM kernel on sixteen threads. The WASM kernel stays the bit reference.

## 3. What does not change

No campaign's physics, question, hypothesis, gate, threshold, bar, branch, family, plant, test set, stage, stage order,
level definition, point set or point count changes. Every campaign runs at its frozen size (section 5). The GPU kernel's
arithmetic, operation order, mesh rule and memory budget are amendment 1's. SPEC_L2 section 12 and amendment 1 section 7
stand and are tightened in section 7 below.

## 4. Disclosure: what was seen when this was written

- **Seen:** every L2 gate and plant result above and in `L2GPU_RESULTS.md`, the production rates, the L2G9 counters,
  `L2G5GPU_read.txt`, `L2GPU_memory_P_L2.log`, the GPU binary's allocation code (`gpu/l2gpu.cu`), and
  `L2G3_gpu_record.txt`, whose `X` values are SPEC_L2 L2G3's banked reference rows (P at levels 2, 3, 4; d6, d7, d9 at
  levels 2 and 3; all on `origin/main` and quoted in SPEC_L2's L2G3 table).
- **Census worlds whose level-3 values are on record: four of stage 3C's 27.** P, d6, d7 and d9 at offset 0 are the
  census worlds `Cc00o0`, `Cc08o0`, `Cc14o0`, `Cc55o0`. P's level 3 is the census's own gate G-Part1, written in its
  stake; d6, d7 and d9 at level 3 were banked by BEAT-SURVEY-2 Part 1 on 2026-12-04, before the census stake was frozen
  (2026-12-06, f37a8e26). They were in view when the stake was written and are not a breach of its blindness. They are
  computed again inside stage 3C (section 6); none is copied in.
- **Not seen: any census value at level 2 or 3 for any other world, any PRICE-FORM-1 level-5 or level-6 value, and any
  PRICE-FORM-2 cell.** Checked by file names and line counts only: no `bands_L3.txt` exists on any branch or scratch copy
  searched; the `bands_L2.txt` copies hold 1 and 4 `B` lines (4 is G-Part1's count of level-2 worlds); `bands_L1.txt`
  holds 808 lines; the 2,048 `census_<world>.txt` files on `worlds/census-run` are stage 0's cheap reads and were not
  opened. PRICE-FORM-1's status commit (db68ef3e) says levels 5 and 6 wait for the kernel; its run records were not
  opened.
- **Read for the counts:** `WORLDS_CENSUS1_STAKE.md` ("Staging and cost", G-COUNT), `STAGE0_RUN.txt`'s G-COUNT line
  (kind C cumulative by `m = 5..9`: `5, 47, 194, 474, 789`; kind R `4, 39, 165, 410, 690`), `PRICE_FORM1_STAKE.md`,
  its amendments 1 and 2, `PRICE_FORM2_STAKE.md` (unify/price-form2-reviewed), and the two campaign L2 drafts in `open2/`.

## 5. The cost at the frozen sizes, from the measured rates

Rates are the GPU's recorded production rates (`L2GPU_RESULTS.md`), one world a job: level 2, `m = 5` (P) `184,848`,
`m = 6` (d6) `161,732`, `m = 7` (d7) `129,168`, `m = 9` (d9) `82,850`; level 3, `189,556`, `158,149`, `128,557`,
`83,607`; levels 4 to 6 on P at the level-4 rate `189,196`.

**Assumptions, each measured by G-FIT (section 6) before the stage it concerns:** `m = 8` has no measured rate (the
table carries the range between d7's and d9's); no kind R world has a measured rate (its list has the same length `3m`
as kind C's, and kind C's rate for the same `m` is used); levels 5 and 6 are taken at P's level-4 rate; device memory
is measured only at level 2 (below).

Worlds by `m` (G-COUNT): 2C at most `5, 42, 147, 280, 315` at `m = 5 ... 9` (789, the survivors of 1C); 2R at most
`4, 35, 126, 245, 280` (690); 3C the test set, `5, 6, 7, 9` worlds in the classes of P, d6, d7, d9 (27); 3R `4, 5, 6, 8`
(23). Every world has `11,400,000` points at level 2 and `60,450,624` at level 3.

| campaign, part | points (frozen) | card-exclusive wall-clock | longest single job |
|---|---|---|---|
| Census G-L2 (ii): G-Part1 on the GPU (P, d6, d7, d9 L2; P L3) | `106,050,624` | `677 s` | P L3, `319 s` |
| Census 2C, level 2, kind C | at most `8,994,600,000` | `84,300` to `98,100 s` (23.4 to 27.3 h) | an `m = 9` world, `138 s` |
| Census 2R, level 2, kind R | at most `7,866,000,000` | `74,000` to `86,100 s` (20.6 to 23.9 h) | `138 s` |
| Census 3C, level 3, test set C | `1,632,166,848` | `13,700 s` (3.8 h) | `m = 9`, `723 s` |
| Census 3R, level 3, test set R | `1,390,364,352` | `11,800 s` (3.3 h) | `723 s` |
| PRICE-FORM-1 G-L2 (ii): P at levels 2, 3, 4 | `167,402,112` | `886 s` | P L4, `505 s` |
| PRICE-FORM-1 level 5 (P) | `140,356,800` | `742 s` | `742 s` |
| PRICE-FORM-1 level 6 (P) | `195,706,368` | `1,034 s` | `1,034 s` |
| **all of the above, one after another** | at most `20.5e9` | **`187,100` to `213,000 s` (52 to 59 h) of the card held alone** | |

**Fits**, read on three counts:
(i) **Device memory, inside amendment 1's `12 GB` budget.** Level 2 measured `7,598 MiB` (P). The binary allocates its
point buffer at the smaller of the level's points and `--budget / 73` points (`--budget` 4 GB by default), 66 bytes a
point: `0.75 GB` at level 2, `3.62 GB` from level 3 on. So levels 3 to 6 hold about **`10.9 GB`** (computed from the
level-2 measurement: `7.21 GB` fixed, the `3.62 GB` buffer, and under `0.1 GB` of per-direction arrays at level 6), inside
the budget by about `1 GB`, **not measured**: the GPU's L3 and L4 rows ran but their memory was not logged. G-FIT (c)
measures it. A lower `--budget` changes no bit (L2G8, the mesh rule).
(ii) Every job, one world at one level, ends well inside a `7,200 s` scheduler timeout (the longest, P at level 6,
`1,034 s`).
(iii) No campaign has a wall-clock limit in its stake. **No campaign is shrunk.**

## 6. Gates before the first campaign job, and in every job

**Before the first campaign job, on the build that will run it** (the two digests of section 1, named in every job's record):

1. **The WASM tier read: `L2_RESULTS.md` on the branch, reading not (d).** Run first, on CPU, through the scheduler:
   `l2g4.sh` (L2G4's earlier tiers), LP10 and LP11 (`gatel2_record.mjs`), LP13 and L2G5 (`gatel2_speed.mjs`, L2G5 read
   and reported as it reads, whatever it reads). Then `L2_RESULTS.md` reads (d) from these and the records of section 1,
   with R7's two readings of L2G3. **Why this is needed, not paperwork:** the GPU kernel's values are the WASM kernel's
   bits, so they are only as right as the WASM kernel, and L2G1 to L2G3 are what certify those bits against the referee,
   the instrument and the record; and amendment 1 section 8 defines (c-GPU) as "not (d), and ...", so without this read
   the replaced sentence has no outcome to apply to. L2G5 (WASM) and LP13 bear on speed only; they are in (d) as frozen
   and are run, not dropped. If `L2_RESULTS.md` reads (d), nothing runs.
2. **L2G4-GPU (i) to (v).**
3. **L2G6**, the scripts (13,835 calls) and the integrals (the six rows' 24 totals).
4. If either digest differs from section 1's: also L2G8 (13 configurations on each of P L1, P L2, d9 L2), GP1 to GP7,
   LP14, LP15, and (if `kernel.wasm` changed) the whole WASM tier of item 1. If both are the same, the recorded L2G8 and
   plant results stand.
5. **G-COTENANT (new).** No run on record had another process on the card, so the claim that a co-tenant changes rate
   and not bits is checked, not assumed. One scheduler job, after section 7's check: P at level 2 run end to end while
   `engine/kernel/opcount/dp.cu` runs on the card for the whole run (the job starts both). **Green:** the 24 totals
   bit-equal to `l2_runs/L2G3_gpu_P_L2.json`, L2G7 green, no error flag, no CUDA error. **Red:** a job that sees another
   process mid-run is void (section 7).
6. **G-FIT (new), the unmeasured rates and memory.** No integral is formed and no census or price value is read:
   (a) **`m = 8`:** the GPU binary run directly at level 2 on the first 6,000 directions (as L2G9) of the first `m = 8`
   kind C world in G-COUNT order; the out file deleted unread (L2G8's blindness rule); points/s from the binary's own
   `secs_total` and the nvidia-smi peak read. Before 2C.
   (b) **kind R:** the same on the first kind R world of each `m`, after the census's G-WRAP is green. Before 2R.
   (c) **memory from level 3 on:** the nvidia-smi peak, logged once a second, of the census G-L2 (ii) run of P at level 3
   (a banked value); the level-6 peak is that plus the computed per-direction difference (under `0.1 GB`). Before 3C and
   before PRICE-FORM-1's level 5.
   **Red** where a projected whole-world job exceeds `3,600 s` or a peak exceeds `12 GB`. A red G-FIT cuts no world: the
   jobs then run as direction slices (SPEC_L2 section 12) sized to `3,600 s`, or with `--budget` lowered, which changes
   no bit (L2G8 (b), (d)). Each rate is reported beside the miss.

L2G9 and L2G5-GPU are not rerun. Each job prints its own points a second (`npts / secs`), reported beside the miss.

**Per campaign, before its first band integral on the GPU:** that campaign's own G-L2 and plants as its L2 amendment
sets them (section 8), unchanged. In particular stage 3C computes all 27 of its worlds, the four on record included;
its four offset-0 runs are compared in bits with `L2G3_gpu_P_L3.json` and the d6, d7, d9 L3 rows of the same build (the
comparison prints equal or not); a difference voids the stage.

**In every production job:** L2G7's audit as amendment 1 holds it, in bits: (i) coverage, (ii) every direction's
volume against `l2_vol_dir`, (iii) the quadrupole integrals below `1e-10`, (iv) the 1009-stride sample; every
instance's error flag; and every CUDA call's return. A red audit, a raised flag or a CUDA error voids the job: it writes
no record line and is run again.

**Launch shapes.** A campaign job carries one world at one level (or a slice of its directions) in each launch, with a
block size of 32, 64, 128 or 256, one of L2G8's three grid shapes, and 1, 3 or 7 shards, all read by L2G8. Any other
shape is used only after L2G8 is rerun at it on P and d9 under L2G8's blindness rule.

## 7. Running on the card

A campaign job **starts only when no other compute process is on the card**. Every job, one world at one level (or a
slice of its directions), is its own scheduler job:

```
~/.local/bin/grace-sched run --owner holon --kind "l2gpu <CAMPAIGN> <stage> <world> L<k> slice <i>" \
  --peak 1 --priority low --timeout 7200 --wait 86400 -- <cmd>
```

(`--peak` is host memory; the scheduler's history may raise it), exit 75 resubmitted. The job's first act, before the
CUDA context opens, is SPEC_L2 section 12's check: `nvidia-smi --query-compute-apps=pid --format=csv,noheader` lists no
process, and `grace-sched status` shows no running or waiting job whose kind names a LOCK-ENTROPY or ARRAY-DRIVE-1 GPU
phase; otherwise it exits without touching the device and is resubmitted. No two GPU jobs run at once. The job logs
`nvidia-smi` once a minute. **Another process appearing mid-job** is recorded in the job's log; with G-COTENANT green the
job stands if its audit is green; with G-COTENANT red it is void. SPEC_L2 section 12's statement of what this check
cannot guarantee (the race, the shared `holon` owner) stands.

## 8. The amendments that follow, each committed alone after this one

**Reading rule for both drafts.** Where either says "the lane", "`l2gpu`" or "the lane's build", read the GPU kernel of
`SPEC_L2_AMEND1.md` and its binary; where either names L2G7's tolerances (`1e-13` relative, `1e-12`), the audit is read
in bits as amendment 1 holds it, which meets them.

1. **WORLDS-CENSUS-1, its L2 amendment** (`open2/WORLDS_CENSUS1_AMEND_L2_DRAFT.md`).
   - Its opening condition is replaced by: "To be committed alone, before any band integral of the census is computed
     through L2, once `L2_RESULTS.md` reads not (d) and `SPEC_L2_AMEND2.md` is on `origin/main`."
   - In its section 1, first paragraph, the words "Every band integral of stage 1 (levels 1, 2, 3; kinds C and R; the
     NU lists) not yet printed in `bands_L<lev>.txt` when this amendment is committed may be computed by the lane
     `l2gpu` where L2 read outcome (a), or by the kernel through `l2run.mjs` where it read (a) or (b)." are replaced by:
     > "The band integrals of stages 2C, 2R, 3C and 3R (levels 2 and 3) are computed by the GPU kernel
     > (`SPEC_L2_AMEND1.md`'s `l2gpu`) under `SPEC_L2_AMEND2.md`, which runs it although its speed gate L2G5-GPU was
     > missed. Stages 1C, 1R and NU (level 1) run on the instrument, as frozen."

     Its next sentence (every census world in L2's scope, `R_IN = 1.0`, P's first band) stands.
   - Its G-L2 (i) is replaced by:
     > "(i) `L2GPU_RESULTS.md` reads (c-GPU) with L2G5-GPU its only red, `L2_RESULTS.md` reads not (d), the gates of
     > `SPEC_L2_AMEND2.md` section 6 are green on the build that runs, and every `B` line's source record names the
     > digests of `kernel.wasm` and of the GPU binary."
   - Its plant L2b reads "the GPU kernel built from a copy with LP14" in place of "the lane"; `--peak 2` in its section 3
     becomes `--peak 1`, and `--timeout <s>` becomes `--timeout 7200`. Nothing else in it changes.
2. **PRICE-FORM-1, its L2 amendment** (`open2/PRICE_FORM1_AMEND_L2_DRAFT.md`).
   - Its opening condition is replaced by: "To be committed alone, before any level-5 or level-6 value is computed
     through L2, once `L2_RESULTS.md` reads not (d) and `SPEC_L2_AMEND2.md` is on `origin/main`."
   - In its section 1, first paragraph, the words "by the lane `l2gpu` where L2 read outcome (a), or by the kernel through
     `l2run.mjs` where it read (a) or (b)" are replaced by "by the GPU kernel (`SPEC_L2_AMEND1.md`'s `l2gpu`) under
     `SPEC_L2_AMEND2.md`, which runs it although its speed gate L2G5-GPU was missed". The rest of the paragraph (P at
     offset 0, `Cc00o0`, levels 5 and 6 as the stake's definitions; the source and digests in the run record) stands.
   - Its G-L2 (i) is replaced by the census's sentence above, with "run record" for "`B` line".
   - Its plant M13 reads "the GPU kernel built from a copy with LP14" in place of "the lane"; G-SUB runs on the GPU
     kernel's generator. In "The memory clauses", the sentence "An L2 run holds a fixed memory (the kernel's 32.7 MB per
     instance; the lane's direction partials)." reads "An L2 run on the GPU holds a fixed device memory (`7.6 GB`
     measured at level 2, about `10.9 GB` from level 3 on, measured by G-FIT (c), inside amendment 1's `12 GB` budget)
     and under `1 GB` of host memory." Nothing else in it changes.
   - **Order against PRICE-FORM-2 (its G-ORDER).** Levels 5 and 6 are PRICE-FORM-2's row-A cells at depths 18 and 21.
     PRICE-FORM-2's G-ORDER (ii) requires its stake frozen before either cell is computed, and (iii) that their record
     carry both stakes' names. So **PRICE-FORM-1's level-5 and level-6 jobs do not start until PRICE-FORM-2's stake is
     committed alone on `origin/main`**, and their record names both stakes. PRICE-FORM-1's G-L2 (ii) rows (levels 2, 3,
     4) are not those cells and may run first. PRICE-FORM-2's own text lists the joint-rule amendment's certification as
     owed before its freeze, and that amendment is written for outcome (a) or (b); how those two are reconciled under
     (c-GPU) is for the research lead, not for this amendment.
3. **PRICE-FORM-2.** Not carried by this amendment. Every one of its cells, row A included, uses the joint rule
   (`open2/SPEC_L2_AMEND_JOINT_DRAFT.md`, `l2_rule2`), and its G-TIER needs the tier "certified with the amendment",
   which (c-GPU) does not give. It runs on the GPU kernel only under its own disclosed amendment. For the record, at the
   measured rates its frozen size would cost: P's grid with G-OLD's cells, `9,373,609,728` points, `49,500 s` (13.8 h);
   the three controls, `4,227,969,024` points each, `26,700 s` (d6), `32,900 s` (d7), `50,600 s` (d9), `110,200 s`
   (30.6 h) together; the top cell `1,335,840,000` points, `7,061 s`, which must be cut into direction slices to sit
   inside a `7,200 s` timeout. Its rows B and C use other radial and direction rules than these rates were measured on.

**The order of commits and runs.** This amendment alone. Section 6 item 1's runs, then `L2_RESULTS.md`. Then
`kernel/l2-build`'s spec files and results (`SPEC_L2_AMEND1.md`, `SPEC_L2_RULINGS.md`, `SPEC_L2_AMEND_R7.md`, this
amendment, `L2GPU_RESULTS.md`, `L2_RESULTS.md`) on `origin/main`, since both campaign amendments and PRICE-FORM-2's
G-ORDER read `origin/main`. Then each campaign amendment alone. Then section 6's items 2 to 6 and each campaign's G-L2.
Then the runs: census 2C, 2R, 3C, 3R in the stake's order; PRICE-FORM-1's levels 5 and 6 after PRICE-FORM-2's freeze.
