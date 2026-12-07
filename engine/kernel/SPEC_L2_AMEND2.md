# SPEC_L2, amendment 2: the native layout is the GPU lane, and the speed gates are recorded, not deciding

2026-12-07. Committed alone, before any campaign job runs on the GPU kernel and before either campaign's L2
amendment (section 8). `SPEC_L2.md`, its rulings, amendment R7 and amendment 1 stand in every line this file does
not replace. Its base text (the earlier draft for the first port) had one adversarial review, applied; the two changes
made since, the native layout and the ruling on speed, have had no second reader, by the research lead's direction to
work without sub-agents.

**The research lead's rulings, 2026-12-07.** (1) Run WORLDS-CENSUS-1 (levels 2 and 3) and PRICE-FORM on the GPU
kernel, by a disclosed amendment. (2) "Forget performance targets those were arbitrary." (3) The drive has the card
first: no job under this amendment starts while an ARRAY-DRIVE-1 phase is running or waiting.

This amendment carries (1) for **WORLDS-CENSUS-1 stages 2C, 2R, 3C, 3R** and **PRICE-FORM-1 levels 5 and 6**, each
with the reproduction rows its own gate G-L2 (ii) needs. PRICE-FORM-2 is not carried (section 8.3).

## 1. What was read

| build | what it is | bits | speed, as read |
|---|---|---|---|
| the WASM kernel, `kernel.wasm` `1a79f3223fec90affcb58b007554afff2ab07952b20e08edd3b5f022be78b2a3` | amendment 1's definition | L2G1 green on the final kernel (13,957 calls); L2G2 (a) to (d) green; L2G3's rows green under R7; L2G4 green (every earlier pin byte-identical, every earlier gate in its recorded state, no import, no `memory.grow`); plants LP1 to LP12 and LP16 caught, LP17 reported as staked, LP18 caught | L2G5 and its plant LP13 not run |
| the GPU port (`gpu/translate.mjs`, one statement an instruction) | amendment 1's GPU kernel | every bit gate green, every plant caught (`L2GPU_RESULTS.md`) | L2G5-GPU missed: P `0.25`, d9 `0.45` of its bar |
| **the GPU native layout** (`gpu/native.cuh`, built with `L2GPU_NATIVE=1`; binary `8061f9d3f4fc67a09d36d8b7f588f33d52a56a59a5f8c3b32b26078f1616d411`) | the point and the sigma export hand-written with a point's chains in registers and each step matrix held once; every other routine the port's translation | L2G6 scripts 13,835 of 13,835 equal to the referee's pin and to the WASM kernel; L2G4-GPU (i) to (v) green; L2G8 13 of 13 on P L1, P L2, d9 L2; L2G9 filled; the four level-2 rows (P, d6, d7, d9) equal in every result field to the port's committed records, L2G7 green; GP1 to GP7, LP14, LP15 caught, 9 of 9 (`L2GPU_NATIVE_RESULTS.md`) | P `599,497`, d6 `491,431`, d7 `391,926`, d9 `256,499` points a second; against L2G5-GPU's bar in the same job P `0.63`, d9 `1.07` |

## 2. What changes

**(a) The lane.** Amendment 1 defines the GPU kernel as the translation of `kernel.wasm`. From this amendment the
production lane is the **native layout**: the same operations on the same operand bits in the same order, with the
port kept in the tree as its cross-check. The native layout is held to every gate and plant amendment 1 holds the
port to, read against the WASM kernel's bits, and to nothing weaker. A change to `gpu/native.cuh` is a new build: its
digest changes and section 6 runs again in full.

**(b) Speed.** Amendment 1 section 8's outcomes (d), (c-GPU) and (a-GPU) each turn in part on a speed gate (L2G5 with
its plant LP13; L2G5-GPU). By ruling (2), **the speed gates and LP13 no longer decide whether a campaign runs.** They
are run when the machine is quiet and reported as they read, and every record that names a build's speed gives the
read numbers of section 1. The sentence of amendment 1 section 8, "The campaigns do not move; the WASM kernel's L2G5
is reported as it reads.", is replaced by:

> **Where the WASM kernel's bit gates are green and its plants other than LP13 are caught (L2G1, L2G2, L2G3 under R7,
> L2G4; LP1 to LP12, LP16, LP18), and the lane's bit gates are green and its plants caught (L2G4-GPU, L2G6, L2G8,
> L2G9's fill; GP1 to GP7, LP14, LP15), WORLDS-CENSUS-1's stages 2C, 2R, 3C and 3R and PRICE-FORM-1's levels 5 and 6
> run on the lane under `SPEC_L2_AMEND2.md`. Where any of those is red or missed, they do not. The speed gates are
> reported as they read.**

Why the campaigns may run: their values depend on the bits, not on the rate. The lane has matched the WASM kernel in
every bit wherever compared, and every production job audits itself (L2G7).

**Not restored:** SPEC_L2 section 11 (b), withdrawn by amendment 1, stays withdrawn. No long run uses the WASM kernel
on sixteen threads. The WASM kernel stays the bit reference.

## 3. What does not change

No campaign's physics, question, gate, threshold, bar, branch, family, plant, test set, stage, stage order, level
definition, point set or point count. Every campaign runs at its frozen size. The arithmetic, the operation order,
the mesh rule and the memory budget are amendment 1's.

## 4. Disclosure: what was seen when this was written

Every L2 gate result and rate named in section 1. The values of P, d6, d7 and d9 at levels 2 to 4 that `SPEC_L2.md`
and R7 already quote (they are the reference rows; four of stage 3C's 27 worlds are among them, all on record before
the census froze). No census value at level 2 or 3 and no PRICE-FORM value at level 5 or 6: none has been computed.

## 5. The cost at the frozen sizes, from the rates of section 1

The slowest and fastest measured worlds bracket the cost; the rates for `m = 8` and for kind R are measured by G-FIT
before the stage that needs them.

| part | points | card time |
|---|---|---|
| census 2C | `8.99e9` | 4.2 to 9.7 h |
| census 2R | `7.87e9` | 3.6 to 8.5 h |
| census 3C and 3R | `3.02e9` | 1.4 to 3.3 h |
| PRICE-FORM-1 levels 5 and 6 (P) | `3.36e8` | 0.2 h |

Nothing is shrunk to fit.

## 6. Gates before the first campaign job, and in every job

Before the first campaign job, on the build that runs it (its digests named in every job's record):

1. **`L2_RESULTS.md`** on the branch, reading the WASM tier's bit gates green and its plants caught as section 2 (b)
   lists them.
2. **The lane's five rows above level 2** (P at levels 3 and 4; d6, d7, d9 at level 3), each equal in every result
   field to the port's committed record, L2G7 green.
3. **G-COTENANT.** One job: P at level 2 run end to end on the lane while `engine/kernel/opcount/dp.cu` runs on the
   card for the whole run. Green: the 24 totals bit-equal to `l2_runs/L2G3_gpunative_P_L2.json`, L2G7 green, no error
   flag, no CUDA error. Red: any job that sees another process mid-run is void.
4. **G-FIT**, with no integral formed and no census or price value read: (a) the rate at level 2 on the first 6,000
   directions of the first `m = 8` kind C world in G-COUNT order, the out file deleted unread, before 2C; (b) the same
   on the first kind R world of each `m`, after the census's G-WRAP is green, before 2R; (c) the device-memory peak of
   P at level 3 on the lane, before 3C and before PRICE-FORM-1's level 5. Red where a projected whole-world job passes
   `3,600 s` or a peak passes `12 GB`; a red cuts no world: the jobs run as direction slices or with `--budget`
   lowered, which changes no bit (L2G8).

Per campaign, before its first band integral on the lane: that campaign's own G-L2 and plants as its L2 amendment
sets them. Stage 3C computes all 27 of its worlds, the four on record included, and compares those four in bits with
the lane's rows of item 2; a difference voids the stage.

In every production job: L2G7's audit in bits (coverage, every direction's volume, the quadrupole integrals below
`1e-10`, the 1009-stride sample), every instance's error flag, every CUDA call's return. A red audit, a raised flag
or a CUDA error voids the job; it writes no record line and is run again.

Launch shapes: one world at one level (or a slice of its directions) a launch, block size 32, 64, 128 or 256, one of
L2G8's three grid shapes, 1, 3 or 7 shards.

## 7. Running on the card

A job starts only when no other compute process is on the card and no ARRAY-DRIVE-1 or LOCK-ENTROPY GPU phase is
running or waiting in the scheduler; otherwise it exits without touching the device and is resubmitted. Each job is
its own scheduler job:

```
~/.local/bin/grace-sched run --owner holon --kind "l2gpu <CAMPAIGN> <stage> <world> L<k> slice <i>" \
  --peak 1 --priority low --timeout 7200 --wait 86400 -- <cmd>
```

No two GPU jobs run at once. The job logs `nvidia-smi` once a minute. Another process appearing mid-job is recorded;
with G-COTENANT green the job stands if its audit is green, with G-COTENANT red it is void.

## 8. The amendments that follow, each committed alone after this one

Reading rule for both: where a campaign draft says "the lane", "`l2gpu`" or "the lane's build", read the native
layout of this amendment and its binary; where it names L2G7's tolerances, the audit is read in bits, which meets
them. Where it says "on `origin/main`", read "committed on the branch the campaign runs from": pushing is the research
lead's.

1. **WORLDS-CENSUS-1, its L2 amendment.** Its opening condition: "To be committed alone, before any band integral of
   the census is computed through L2, once `L2_RESULTS.md` and `SPEC_L2_AMEND2.md` are committed." Its source
   sentence: "The band integrals of stages 2C, 2R, 3C and 3R (levels 2 and 3) are computed by the GPU kernel's native
   layout under `SPEC_L2_AMEND2.md`. Stages 1C, 1R and NU (level 1) run on the instrument, as frozen." Its G-L2 (i):
   "`L2_RESULTS.md` and `L2GPU_NATIVE_RESULTS.md` read every bit gate green and every plant caught, the gates of
   `SPEC_L2_AMEND2.md` section 6 are green on the build that runs, and every `B` line's source record names the
   digests of `kernel.wasm` and of the GPU binary." Its plant L2b reads "the native layout built with LP14".
2. **PRICE-FORM-1, its L2 amendment.** The same three replacements, with "run record" for "`B` line" and its plant
   M13 reading "the native layout built with LP14"; G-SUB runs on the lane's generator; its memory sentence reads the
   device peak G-FIT (c) measures. Its levels 5 and 6 are PRICE-FORM-2's row-A cells at depths 18 and 21, and
   PRICE-FORM-2's G-ORDER requires its stake frozen before either is computed: **PRICE-FORM-1's level-5 and level-6
   jobs do not start until PRICE-FORM-2's stake is committed alone**, and their record names both stakes. Its G-L2 (ii)
   rows (levels 2, 3, 4) may run first.
3. **PRICE-FORM-2.** Not carried. Every one of its cells uses the joint point rule, which the lane does not yet hold.
   It runs on the lane only under its own amendment, after the joint rule is built and gated.

**The order.** This amendment alone. Then `L2_RESULTS.md`. Then each campaign amendment alone. Then section 6. Then
the runs: census 2C, 2R, 3C, 3R in the stake's order; PRICE-FORM-1's levels 5 and 6 after PRICE-FORM-2's freeze.
