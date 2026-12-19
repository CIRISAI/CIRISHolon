# PRICE-FORM-2 run 2: the committed cells replayed on the WASM kernel

**Finding.** Every cell replayed here equals its committed record in every bit: all 32 calibration cells of P
(`cal/P`, 7,769,062,848 points, the 8 totals each) and 5 band cells of P (`runs/P` A9, As12, ST2, ST4, ST8: 244,477,440
points, the 24 totals each, and every direction's 24 partials and count through the lane digest). 37 of 37 bit-equal,
none differing. Run on 2026-12-19 on the CIRISHolon Mac (Apple M4, darwin/arm64, Node 26), with no GPU.

## What run 2 is

The stake defines no run numbered 2. Its order of work (`PRICE_FORM2_STAKE.md`, "Order of work") and amendment 2
("Order of work, unchanged") name the grid's cells, smallest first, then the controls. The replay is `CLAUDE.md`,
"How a campaign runs", step 7: "**Run it again.** A read on a certified kernel is a replay. Where its order or its
instrument is in question, make it again in order and compare the bytes." Run 2 is that replay of the committed
cells. The rest of the grid (row C at depths 12 to 21, W10_18, the two SPLIT cells) and the controls are not
computed here. They wait on the research lead's word to resume the queue (`CAMPAIGNS.md`, campaign 128: "Owed: the
research lead's word to resume the queue") and on the stake's tier, the GPU-native lane.

## How it ran

- Kernel: the certified WASM kernel `f48c20f7` (`engine/kernel/certified/f48c20f7...wasm`, `L2J_RESULTS.md`), the
  digest every committed record names. `engine/kernel/kernel.wasm` on main is `ce5ead1d`, a later join, and was not used.
  The Rust referee was not used: on this Mac its pins differ from main's own because of the platform libm.
- Host: `engine/kernel/gpu/pf2_replay.mjs`. It runs the same world (`l2_world(0, 0, 0)`), the same rule (`l2_rule2`
  with the record's eight settings), every direction by the kernel's own `l2_dir` (band) or `l2_cal_dir`
  (calibration) in 4 worker threads, and sums in rising `d` by the lane's Neumaier rule. For a band cell it hashes the
  200-byte direction words (24 partials, the count as i64) exactly as `l2gpu_run.mjs` hashes the device's output.
- Queue: `engine/kernel/gpu/pf2_run2.sh`, one cell at a time under `nice -n 19`, smallest first, a log committed
  after each cell. Free disk stayed above 5.1 GB (5.38 GB at the start, 17.45 GB later).
- Compared, field by field: band cells: `ndir`, `nrad`, `header_rule` (the eight settings read back), `dirs`,
  `points`, `dirs_with_wrong_count`, the 24 totals `tot` in hex, `lane_digest`, `kernel_digest`. Calibration cells:
  `ndir`, `nrad`, `points`, `dirs_with_wrong_count`, `cal_hex`, `cal`, `kernel_digest`. The device's own fields (`gpu`,
  `gpu_digest`, `secs`, the thermal record) have no CPU counterpart and are not compared.

Logs: `run2/cal/P/<cell>.run2.json` and `run2/runs/P/<cell>.run2.json`, each with its comparison table; `.run2.txt`
holds the one-line result.

## Rate on this Mac, and what is left

The WASM kernel band pass runs at about 75,000 to 88,000 points a second on 4 threads; the calibration pass at
30 to 80 million a second. The 29 band cells not yet replayed, smallest first, with their time at that rate:

| cells | points | time on this Mac |
|---|---|---|
| W8_12, IN025_8, CORE4b_3, As15, W8_15, IN0125_6, CORE1_3, CORE4_3, DIR8_12, IN025_12, W10_15, CORE4b_4, B9 | 56 to 99 million each | 12 to 22 minutes each, about 3.8 hours together |
| CORE1_4, CORE4_4, CORE4b_5, IN025_16, As18, W8_18, CORE4_5, IN0125_10, DIR8_15 | 119 to 149 million | 25 to 33 minutes each, about 4.5 hours |
| B12, DIR8_18, DIR10_15, B15, DIR10_18, B18 | 173 to 397 million | 37 minutes to 1.5 hours each, about 6 hours |
| B21 | 550 million | about 2 hours, over this session's two-hour bound per cell |

They can run here: `engine/kernel/gpu/pf2_run2.sh run 4` resumes, skipping the cells whose logs are on disk
(`PF2_MAXPTS` raises the per-cell bound). Row A at depths 12 to 21 is PRICE-FORM-1's record (levels, `l2_level`) and
is replayed under that stake, not here.

## What needs the 4090

Nothing in run 2 does: the replay is on the certified WASM kernel, bit-equal to the lane. The new cells do: row C
(429,936,000 to 1,335,840,000 points a cell; 1.5 to 4.5 hours each on this Mac's 4 threads, and the stake's tier is the
GPU-native lane through `grace-sched`), W10_18, SPLIT18_15 and SPLIT15_18, then the controls (`1.27e10` points). They
are computed only on the research lead's word.
