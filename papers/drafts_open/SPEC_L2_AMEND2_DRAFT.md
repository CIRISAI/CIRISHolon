# SPEC_L2, amendment 2: the campaigns run on the GPU kernel, its speed gate missed

DRAFT 2026-12-07. To be committed alone, after one adversarial review, before any campaign job runs on the GPU kernel
and before any per-campaign amendment of section 8. `SPEC_L2.md`, its rulings, amendment R7 and amendment 1 stand in
every line this file does not replace.

**The research lead's ruling, 2026-12-07:** run the campaigns (WORLDS-CENSUS-1 at levels 2 and 3, and PRICE-FORM) on
the GPU kernel, by a disclosed amendment.

## 1. What was read, and the outcome it changes

`L2GPU_RESULTS.md` (kernel/l2-build, 75832e54) reads outcome **(c-GPU)** under amendment 1 section 8. The GPU kernel
(`gpu/translate.mjs`: `kernel.wasm` `1a79f322...`, one C statement per WebAssembly instruction; final GPU build
`b07e254d...`) carries the WASM kernel's bits everywhere it was asked, and misses its speed gate:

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
| **L2G5-GPU speed** | **missed**: P `184,848` points/s against `736,507` (0.251); d9 `82,850` against `185,563` (0.446) |

The bound is memory traffic (memory controller 79 % and 87 % busy; the f64 pipe about 22 %). On this card the pipe
alone caps P at `U / F = 8.5e5` points/s, so P's bar is not reachable here by any layout.

## 2. What changes

Amendment 1 section 8 reads, in full for this outcome:

> - **(c-GPU) the WASM kernel certified, the GPU kernel not.** Not (d), and L2G4-GPU, L2G6, L2G8, L2G9 red, or GP1 to GP7,
>   LP14 or LP15 missed, or L2G5-GPU missed. The campaigns do not move; the WASM kernel's L2G5 is reported as it reads.

The sentence **"The campaigns do not move; the WASM kernel's L2G5 is reported as it reads."** is replaced by:

> **Where L2G5-GPU is the only red of (c-GPU) (L2G4-GPU, L2G6, L2G8 and L2G9 green; GP1 to GP7, LP14 and LP15 caught),
> the campaigns may run on the GPU kernel under `SPEC_L2_AMEND2.md`; where any other condition of (c-GPU) holds, the
> campaigns do not move. The WASM kernel's L2G5 is reported as it reads.**

Exactly that, and nothing more:

- **The miss stays a miss.** The outcome read is (c-GPU) and stays (c-GPU). It is not relabelled (a-GPU), the GPU
  kernel is not called certified for speed, and L2G5-GPU's bars are not changed or re-read against other numbers.
  Every record that names this kernel's speed names the miss: P `0.251`, d9 `0.446` of the binding bar.
- **Why the campaigns may run.** Their numbers depend on the bits, not on the rate. Every bit gate and every GPU plant
  is green, and L2G7's audit runs in every production job, so a campaign value from the GPU kernel is the WASM kernel's
  value to the last bit.
- **Not restored:** SPEC_L2 section 11 (b), withdrawn by amendment 1, stays withdrawn. No campaign's long run uses the
  WASM kernel on sixteen threads. The WASM kernel stays the bit reference.
- **Superseded for these campaigns:** SPEC_L2 section 11 (c)'s rule that neither campaign uses L2 until a speed stake is
  met. The measured comparison the rule asked for, for the record: the GPU kernel against the instrument on sixteen
  threads (route R's logged `58,800` points/s on P, `58,800 / 4.9 = 12,000` on d9) is **3.1 times on P and 6.9 times on
  d9**; against the instrument single-threaded in the same job (`135,776` and `538,901` ns a point), 25 and 45 times.

## 3. What does not change

No campaign's physics, question, hypothesis, gate, threshold, bar, branch, family, test set, stage, stage order,
level definition, point set or point count changes. Every campaign runs at its frozen size (section 5). The GPU kernel's
arithmetic, operation order, mesh rule and memory budget are amendment 1's, unchanged. The GPU-sharing rule of
SPEC_L2 section 12 and amendment 1 section 7 stands and is tightened in section 7 below.

## 4. Disclosure: what was seen when this was written

- **Seen:** every L2 gate and plant result above and in `L2GPU_RESULTS.md`, the per-row production rates, the L2G9
  counters, `L2G5GPU_read.txt`, and `L2G3_gpu_record.txt`, whose `X` values are SPEC_L2 L2G3's banked reference rows
  (P at levels 2, 3, 4; d6, d7, d9 at levels 2 and 3; all banked on `origin/main` and quoted in SPEC_L2's L2G3 table).
  d6, d7 and d9 at offset 0 are the census worlds `Cc08o0`, `Cc14o0`, `Cc55o0`; their level-3 values were banked
  before this draft and are three of stage 3C's 27 worlds.
- **Not seen: any census value at level 2 or 3 for any other world, and any PRICE-FORM-1 level-5 or level-6 value, or
  any PRICE-FORM-2 cell.** Checked by file names and line counts only, no census value file opened: no `bands_L3.txt`
  exists on any branch or in the scratch copies searched; the `bands_L2.txt` copies hold 1 and 4 `B` lines (4 is
  G-Part1's count of level-2 worlds); `bands_L1.txt` (stage 1, the instrument) holds 808 lines; the 2,048
  `census_<world>.txt` files on `worlds/census-run` are stage 0's cheap reads and were not opened. PRICE-FORM-1's
  status commit (db68ef3e) says levels 5 and 6 wait for the kernel; its run records and status file were not opened.
- **Read for the counts:** `WORLDS_CENSUS1_STAKE.md` ("Staging and cost"), `STAGE0_RUN.txt`'s G-COUNT line (kind C by
  number of cut bits, cumulative `5, 47, 194, 474, 789`; kind R `4, 39, 165, 410, 690`), `PRICE_FORM1_STAKE.md`,
  amendments 1 and 2, `PRICE_FORM2_STAKE.md` (unify/price-form2-reviewed), and the two campaign L2 drafts in `open2/`.

## 5. The cost at the frozen sizes, from the measured rates

Rates are the GPU's own production rates, end to end with L2G7's audit (`L2GPU_RESULTS.md`), one world a run:
level 2, `m = 5` (P) `184,848`, `m = 6` (d6) `161,732`, `m = 7` (d7) `129,168`, `m = 9` (d9) `82,850`; level 3,
`189,556`, `158,149`, `128,557`, `83,607`; levels 4 to 6 on P at the level-4 rate `189,196`. **`m = 8` has no
measured rate**; its cost is bounded by d7's and d9's and the table carries the range. **No kind R world has a measured
rate**; its lists have the same length `3m` as kind C's and the table uses kind C's rate for the same `m`. The first
`m = 8` world and the first kind R world each print their own rate.

Points by `m` (G-COUNT): stage 2C `5, 42, 147, 280, 315` worlds at `m = 5 ... 9` (789); 2R `4, 35, 126, 245, 280`
(690); 3C the test set `5, 6, 7, 9` classes of P, d6, d7, d9 (27); 3R `4, 5, 6, 8` (23).

| campaign, part | points (frozen) | card-exclusive wall-clock | longest single job | fits |
|---|---|---|---|---|
| Census G-L2(ii): G-Part1 on the GPU (P, d6, d7, d9 L2; P L3) | `106,050,624` | `677 s` | P L3, `319 s` | yes |
| Census 2C, level 2, kind C | `8,994,600,000` | `84,300` to `98,100 s` (23.4 to 27.3 h) | a d9-class world, `138 s` | yes |
| Census 2R, level 2, kind R | `7,866,000,000` | `74,000` to `86,100 s` (20.6 to 23.9 h) | `138 s` | yes |
| Census 3C, level 3, test set C | `1,632,166,848` | `13,700 s` (3.8 h) | d9 class, `723 s` | yes |
| Census 3R, level 3, test set R | `1,390,364,352` | `11,800 s` (3.3 h) | `723 s` | yes |
| PRICE-FORM-1 G-L2(ii): P at levels 2, 3, 4 | `167,402,112` | `886 s` | P L4, `505 s` | yes |
| PRICE-FORM-1 level 5 (P) | `140,356,800` | `742 s` | `742 s` | yes |
| PRICE-FORM-1 level 6 (P) | `195,706,368` | `1,034 s` | `1,034 s` | yes |
| **all of the above, one after another** | `20.5e9` | **`187,100` to `213,000 s` (52 to 59 h) of the card held alone** | | |

**Fits**, read on three counts, each met by every row: (i) device memory inside amendment 1's `12 GB` budget: a level-2
run holds `7.6 GB` (measured), almost all the fixed local-memory reservation of the resident instances; points are
written in chunks of whole directions under `l2gpu`'s `--budget` (4 GB by default), so the level does not raise it;
level 6 adds `82 MB` of direction partials (computed, not measured: no GPU integral at level 5 or 6 has been formed);
(ii) every job, one world at one level, ends well inside a `7,200 s` scheduler timeout (the longest, P at level 6,
`1,034 s`); (iii) no campaign has a wall-clock limit in its stake, so its size is not cut. **No campaign is shrunk.**

**PRICE-FORM-2, for the record and not run under this amendment.** Its cells beyond row A need the joint point-rule
amendment (`open2/SPEC_L2_AMEND_JOINT_DRAFT.md`) built and certified on the GPU kernel, which this amendment does not
give. At the measured rates its frozen size would cost: the grid on P with G-OLD's cells, `9,373,609,728` points,
`49,500 s` (13.8 h); the three controls, `4,227,969,024` points each, `26,700 s` (d6), `32,900 s` (d7), `50,600 s` (d9),
`110,200 s` (30.6 h) together; the top cell `1.34e9` points, `7,060 s`, which must be cut into direction slices to sit
inside a `7,200 s` timeout. Its rows B and C use other radial and direction rules than the rates above were measured
on; per point the integrand is the same evaluation.

## 6. Gates rerun before each campaign starts

**Before the first campaign job, on the build that will run it** (the digests of `kernel.wasm` and of the GPU binary
named in the job's record):
1. the WASM tier's results file (`L2_RESULTS.md`, not yet written at 75832e54) on the branch, reading **not (d)**
   (L2G1, L2G2, L2G3 under R7 and L2G4 green; LP1 to LP13, LP16, LP18 caught). Without it, nothing runs;
2. L2G4-GPU (i) to (v);
3. L2G6, the scripts (13,835 calls) and the integrals (the six rows' 24 totals);
4. if either digest differs from `1a79f322...` and `b07e254d...`: also L2G8 (13 configurations on each of P L1, P L2,
   d9 L2) and GP1 to GP7, LP14, LP15 on the new build. If both digests are the same, the recorded L2G8 and plant
   results stand.

L2G9 and L2G5-GPU are not rerun. Each job prints its own points a second (`npts / secs`), reported beside the miss.

**Per campaign, before its first band integral on the GPU:**
- **WORLDS-CENSUS-1, before 2C:** its G-L2(ii) (G-Part1 reproduced by the GPU within L2G3's bars: `X_j` to `1e-10` of
  P, d6, d7, d9 at level 2 and P at level 3, `PV_0` to `1e-8`), and its plants L2a and L2b. **Before 2R, 3C and 3R:**
  items 2 and 3 above again if either digest changed since 2C; else nothing new.
- **PRICE-FORM-1, before level 5:** its G-L2(ii) (P at levels 2, 3, 4 by the GPU within L2G3's bars, the counts read
  as returned), G-COUNT5 on the returned counts, G-SUB on the producing generator, and its plants M12 and M13.
  **Before level 6:** the same digests as level 5, or items 2 and 3 again.

**In every production job:** L2G7's audit (coverage, every direction's volume against `l2_vol_dir`, the 1009-stride
sample in bits) and every instance's error flag. A job with a red audit or a raised flag is void, writes no record
line, and is run again.

**Launch shapes.** A campaign job uses only configurations L2G8 read: block size 32, 64, 128 or 256; one of its three
grid shapes; one, two or eight worlds a launch; 1, 3 or 7 shards. Any other shape is used only after L2G8 is rerun at
it on P and d9 under L2G8's blindness rule.

## 7. Running on the card

A campaign job **starts only when no other compute process is on the card**. Every job, one world at one level (or a
slice of its directions), is its own scheduler job:

```
~/.local/bin/grace-sched run --owner holon --kind "l2gpu <CAMPAIGN> <stage> <world> L<k> slice <i>" \
  --peak <GB> --priority low --timeout 7200 --wait 86400 -- <cmd>
```

with `--peak 1` (host memory; the scheduler's history may raise it), exit 75 resubmitted. The job's first act, before
the CUDA context opens, is SPEC_L2 section 12's check: `nvidia-smi --query-compute-apps=pid --format=csv,noheader`
lists no process, and `grace-sched status` shows no running or waiting job whose kind names a LOCK-ENTROPY or
ARRAY-DRIVE-1 GPU phase; otherwise it exits without touching the device and is resubmitted. No two GPU jobs run at
once. The job logs `nvidia-smi` once a minute; another process appearing mid-job is recorded and does not void the
job, since no bit depends on what else runs (L2G8), only its rate. SPEC_L2 section 12's statement of what this check
cannot guarantee (the race, the shared `holon` owner) stands.

## 8. The amendments that follow, each committed alone after this one

1. **WORLDS-CENSUS-1, its L2 amendment** (`open2/WORLDS_CENSUS1_AMEND_L2_DRAFT.md`). Its opening condition and the
   first paragraph of its section 1 are replaced by:
   > "The band integrals of stages 2C, 2R, 3C and 3R are computed by the GPU kernel (`SPEC_L2_AMEND1.md`'s `l2gpu`)
   > under `SPEC_L2_AMEND2.md`, which runs it although its speed gate L2G5-GPU was missed; stages 1C, 1R and NU finish
   > on the source that began them."

   and its G-L2 (i) by:
   > "(i) `L2GPU_RESULTS.md` reads (c-GPU) with L2G5-GPU its only red, `L2_RESULTS.md` reads not (d), the gates of
   > `SPEC_L2_AMEND2.md` section 6 are green on the build that runs, and every `B` line's source record names the
   > digests of `kernel.wasm` and of the GPU binary."

   Its plant L2b reads "the GPU kernel built from a copy with LP14" in place of "the lane"; `--peak 2` in its section 3
   becomes `--peak 1 --timeout 7200`. Nothing else in it changes.
2. **PRICE-FORM-1, its L2 amendment** (`open2/PRICE_FORM1_AMEND_L2_DRAFT.md`). Its opening condition and the first
   paragraph of its section 1 are replaced by:
   > "Levels 5 and 6 of the main test are computed by the GPU kernel (`SPEC_L2_AMEND1.md`'s `l2gpu`) under
   > `SPEC_L2_AMEND2.md`, which runs it although its speed gate L2G5-GPU was missed; `I3` and `I4` for Aitken's rule
   > and G-MODE are the same build's, made for G-L2 (ii)."

   and its G-L2 (i) by the same sentence as the census's (with "run record" for "`B` line"). Its plant M13 reads "the
   GPU kernel built from a copy with LP14" in place of "the lane". Nothing else in it changes.
3. **PRICE-FORM-2.** No amendment follows from this one. Its gate G-ORDER (i) is met when PRICE-FORM-1's L2 amendment
   above is on `origin/main`; its cells beyond row A wait on the joint point-rule amendment's own certification on the
   GPU kernel.

The order of commits: this amendment alone; then the WASM tier's `L2_RESULTS.md`; then each campaign amendment alone;
then section 6's gates; then the runs.
