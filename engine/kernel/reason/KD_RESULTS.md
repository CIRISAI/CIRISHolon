# KD and KS: the kernel's process on its own tables, read by the kernel's own calls

**KD: UNDER.** Read by `kernel_rsn.wasm`'s own calls through the host, every one of KD's eight cells is under K0's
byte-pair table (3.3096 bits a character) on ORIGIN-1's 400 scoring windows, by 0.3587 to 0.5989 bits, each at 58 to
63 standard errors of the paired difference a window. The best cell is `k` = 32 in mode 1 with one map at 6,000 steps:
**2.7107 bits a character, 0.5989 under the pair table (standard error 0.0095)**, for 9,216 multiply-adds a byte and
17,728 numbers held. That is part 6.3's line of pursuit "the process alone, by M6 or by KD: under the pair table by
0.3 bits or more", met at all eight cells. The kernel and the Rust twin agree on every cell: the worst window differs by 4.4e-15 against
that window's own bound of 2.4e-13 to 2.5e-13 (at most 1.7 hundredths of it, `kjoin`'s `worst_over_bound`), and the
mean differs by at most 4.4e-16 against the mean's bound of 7.2e-13 to 7.8e-13.

## The process alone, by shape and length

Bits a character on the 400 scoring windows (128 predicted bytes a window, `train::score_starts`, the file
`/home/user/runs/kd/score_windows.u8`, sha256 de937a05...9d29). Kernel: `host_rsn.mjs score --protocol arm` on
`kernel_rsn.wasm` (sha256 e791058e...317ec). Twin: `kproc::Tables::nats`. Pair: K0's byte-pair table counted on
TinyStories-valid, each count plus one half, 3.3095585586 on the same windows. `d` is the pair table's bits less the
kernel's, window by window; SE its standard error. Bytes a second: the kernel's calls with the host's softmax and the
bits of each byte (in parentheses the kernel's calls alone), the median of seven readings of 300,000 bytes in Node
v22.24.0 on one core of the `Intel(R) Xeon(R) Processor @ 2.10GHz` this machine had before the restart of 02:11 UTC
on 2026-12-25 (its model and stepping were not printed then, and that processor is gone), at a load of 10 to 11 on
four cores (KS below); a speed is a shape's, so it is read on the 6,000-step tables. The same seven readings on a
quiet core of the processor the machine has now are printed under KS below.

| shape | steps | bits, kernel | bits, twin | kernel less twin | `d` (SE) | numbers held | multiply-adds a byte | bytes a second with softmax (kernel alone), Xeon 2.10 GHz |
|---|---|---|---|---|---|---|---|---|
| mode 0, k 30, n 1 | 1,500 | 2.7733468355 | 2.7733468355 | 0 | +0.5362 (0.0086) | 20,296 | 8,580 | |
| mode 0, k 30, n 1 | 6,000 | 2.7478171148 | 2.7478171148 | 0 | +0.5617 (0.0091) | 20,296 | 8,580 | 76,954 (100,976) |
| mode 0, k 30, n 5 | 1,500 | 2.8688230857 | 2.8688230857 | -4.4e-16 | +0.4407 (0.0071) | 20,296 | 12,180 | |
| mode 0, k 30, n 5 | 6,000 | 2.8381717671 | 2.8381717671 | 0 | +0.4714 (0.0076) | 20,296 | 12,180 | 54,395 (58,740) |
| mode 0, k 30, n 15 | 1,500 | 2.9508311127 | 2.9508311127 | 0 | +0.3587 (0.0061) | 20,296 | 21,180 | |
| mode 0, k 30, n 15 | 6,000 | 2.9269607642 | 2.9269607642 | 0 | +0.3826 (0.0065) | 20,296 | 21,180 | 34,730 (38,286) |
| mode 1, k 32, P 1, n 1 | 1,500 | 2.7242312346 | 2.7242312346 | -4.4e-16 | +0.5853 (0.0093) | 17,728 | 9,216 | |
| mode 1, k 32, P 1, n 1 | 6,000 | **2.7106818080** | 2.7106818080 | -4.4e-16 | **+0.5989 (0.0095)** | 17,728 | 9,216 | 53,096 (73,734); repeats 54,833 (80,508) and 48,859 (61,839) |

The rate of each shape is the least bits at 300 steps on 400 held-out windows of the training text among the four
rates named before the sweep, 3e-3, 1e-2, 3e-2 and 1e-1 (`/home/user/runs/kd/sweep_*.txt`): 1e-1 for mode 0 at
`n` = 1 (2.8511) and for mode 1 (2.7485), 3e-2 at `n` = 5 (2.9337), 1e-2 at `n` = 15 (3.2577; 1e-1 gave NaN there).
For the two shapes at 1e-1 the chosen rate is the largest named, so their bits are read at the grid's edge and a rate
above 1e-1 is unread. The sweep at 3e-1 on the training text's held-out windows, for those two shapes, is owed for the
pursuit. The bar is untouched: the rates were named before the sweep.

The windows file is checked byte for byte against the trainer's 400 scoring windows by `kjoin`. No call was refused
on any cell (`refusals: step 0, logits 0`). Every one of the 400 windows of every cell is inside its own bound, `e (745 + 518 m)` with `m`
the window's bits and `e = 2^-53`: 1.9e-13 to 2.9e-13 over the 3,200 windows, 2.39e-13 to 2.52e-13 at the eight cells'
mean bits. The worst window of a cell differs by 3.6e-15 to 4.4e-15, and the largest ratio of a window's difference
to its own bound is 0.0137 to 0.0173 by cell (1.4 to 1.7 hundredths; `worst_over_bound` in the eight
`/home/user/runs/kd/join/*.join.json`). The mean differs by 0 or 4.4e-16 against the mean's bound
`e (745 + 518 M + 4 N M)`, 7.20e-13 to 7.77e-13. The
kernel and the twin run the same f64 operations in the same order; the difference is the two libraries' `exp` and
`ln` and the twin's one division by `ln 2` a window against the kernel's one a byte, and the bound counts those
(`examples/kjoin.rs`, head comment).

**Beside it, the frontier** (part 6.3, "KD's and M6's bars stay as written"): the counted table of 2 bytes of context
(KN, lane/kn, 2.4482 bits a character on the same 400 windows, 50,816 bytes held, counted on the first 3,072,000 bytes
of TinyStories-valid) holds fewer bytes than the best cell's 141,824 (17,728 numbers of 8 bytes) and reads 0.2625
lower. The process alone is off the frontier; that fired KG (part 6.3, row KG).

## The bars and their readings

| bar | where written | reading |
|---|---|---|
| KD: at one cell at least, the process alone under K0's pair table by more than three times the SE of the paired difference, by the kernel's own calls | part 6.3, row KD | **met at 8 of 8 cells**; the least is 58.4 SE (mode 0, n 15, 1,500 steps), the most 63.1 SE (mode 1, k 32, 6,000 steps) |
| line of pursuit: the process alone under the pair table by 0.3 bits or more | part 6.3, "The pursuit" | **met at 8 of 8 cells**, 0.3587 to 0.5989. Its pursuit: `k` at 9, 15 and 30 against `n` at 1, 5 and 15, each point scored by the kernel; the orchestrator's to queue |
| KS here: the median on trained tables at `n` = 1 at or over the lowest of seven readings on drawn tables of the same shape | part 6.3, row KS (fd1d9bf3) | Xeon 2.10 GHz (before the restart), load 10 to 11: mode 0, k 30: **met**, 76,954 against 57,035 with the softmax (100,976 against 77,959 alone). Mode 1, k 32, three pairs: first pair **missed**, 53,096 against 58,369 (73,734 against 80,559 alone); the two repeats, drawn and trained interleaved, **met**, 54,833 against 33,494 and 48,859 against 40,917. The drawn medians of the same tables read 69,446, 36,231 and 52,398 across the three pairs: the spread is the machine's load (10 to 11 on four cores, three training runs and other lanes beside it), not the tables. No table holds a zero or a subnormal number (17,728 and 20,296 entries checked). Beside it, replacing nothing: the orchestrator's quiet readings by the same command on the `Intel(R) Xeon(R) Processor @ 2.80GHz`, model 85, stepping 7, load 0.8 to 1.1 (`/home/user/runs/quiet/1225/ks_kd_m1_k32_P1_n1.s9.6000.ks.json`, `ks_drawn_m1_k32_P1_n1.ks.json`, `ks_kd_m0_k30_P5_n1.s9.6000.ks.json`, `ks_drawn_m0_k30_P5_n1.ks.json`): mode 1, k 32 **met**, 64,855 against the drawn tables' lowest 29,483 (drawn median 58,009); mode 0, k 30 **met**, 70,785 against 30,038 (drawn median 52,127) |
| R33's: within a factor of two of 112,486 bytes a second at `n` = 1 (at or over 56,243), with the softmax; 112,486 was read on the Xeon 2.10 GHz | the task's brief | Xeon 2.10 GHz, load 10 to 11: mode 0, k 30: **met**, 76,954. Mode 1, k 32: **not met**, 53,096, 54,833 and 48,859. The bar stands as read there. Beside it, on the Xeon 2.80 GHz (model 85, stepping 7) at load 0.8 to 1.1, the orchestrator's quiet medians read against the same 56,243: mode 1, k 32 64,855 and mode 0, k 30 70,785, both over it (a number read on the other processor, so this is no reading of the bar). At a load of 10 or more one table's medians move by about a factor of two between runs: on the 2.10 GHz the drawn mode-1 medians read 69,446, 36,231 and 52,398 (1.9 times from least to most); on the 2.80 GHz the verifier's three trained mode-1 medians at load 11 to 14 read 24,515, 20,454 and 18,517 and the drawn 21,672 (`/tmp/claude-0/s/395866784658/scratchpad/ver2/ks_m1_*.json`), 2.6 to 3.5 times under the quiet 64,855 |
| the phone: over 20,000 bytes a second steady at `n` = 1, the first 2,000 bytes inside 100 ms from cold | part 6.3, row KS | on this machine's Chromium (HeadlessChrome 159) on the Xeon 2.10 GHz, not a phone: steady 50,382 at a desktop's size and 59,702 under a Pixel 7's emulation, **met**; cold 174 ms and 132 ms, **not met** here, of which compiling the module took 64 and 50 ms and the 2,000 bytes 73 and 62 ms at that load. The research lead's phone reads the page itself |

## Beside it, an arm's forward in WebAssembly (lane/wasmarm, not merged here)

KS's second half is on lane/wasmarm (`engine/crates/holon-reason-wasm`, host `engine/kernel/reason/arm_time.mjs`;
plain build sha256 774fd8dd..., simd128 c5ad94b6...; findings there in `engine/kernel/reason/ARM_WASM_RESULTS.md`).
Its `time` runs whole-window forwards on consecutive 129-byte windows: one forward gives 128 predictions, the
softmax is inside it (the forward returns probabilities), and nothing carries from one window to the next; its rate is
`128 x forwards / seconds`. Read on the Xeon 2.10 GHz at load 2.7 to 4.6, three readings of 20 s each
(`/home/user/targets/wasmarm/out/time.log`), medians: arm (a) 1,590.5 bytes a second with simd128 (1,563.9 to
1,669.0) and 556.7 plain (501.5 to 596.9); arm (b) 1,680.0 with simd128 and 612.4 plain. The kernel with the softmax on
the same processor reads 112,486 (part 6.3, drawn tables, `k` = 30, `n` = 1): arm (a)'s whole-window rate is 71 times
under it with simd128 and 202 times plain. On a stream the arm pays 424,943,616 multiply-adds a byte (part 6.3: a
sliding window keeps nothing), one forward a byte, so a streaming arm (a) in WebAssembly runs at about 1,590.5 / 128 =
12.4 bytes a second with simd128 and 4.3 plain on that processor, about 9,000 times under the kernel. The verifier's
readings of arm (a) with simd128 on the same processor at a higher load read 1,146, 1,436 and 1,346
(`/home/user/sched/logs/ag-verify-kproc-wasm.log`).

## The phone page

`engine/kernel/reason/page/kernel_speed.html` (799,975 bytes, one file, made by `page/make_page.mjs` from
`kernel_speed.tpl.html`). It holds `kernel_rsn.wasm` in base64 and checks its sha256 against e791058e...317ec before it
compiles it (by `crypto.subtle` where the browser gives it, else by its own sha256); KD's 6,000-step tables at
`n` = 1 (mode 1, k 32), 5 and 15 (mode 0, k 30); and the first 39,868 bytes of the English of `/home/user/data/u1`
(`u1_held.txt`, the King James text of John; sha256 e3a3b7a6...437b). Its Content-Security-Policy refuses every load
that is not inline, and the page says that nothing leaves the device. On load it times the first 2,000 bytes from the
module's bytes, then runs the kernel half a second unread and two seconds counted at each `n`, `r_logits`, softmax,
bits and `r_step` a byte, and prints the three rates, the bar of 20,000, the cold time, the bits a character over the
whole text from reset (3.3630 at `n` = 1: the tables were trained on children's stories, and this is Bible English)
and the browser's description of the device. A text box shows the five most likely next bytes and the bits of every
byte typed, computed on the device. Screenshots: `/home/user/runs/kd/page/desktop.png`, `pixel7.png`.

## Tests and plants

| test | what it checks | green |
|---|---|---|
| `tests/kproc.rs` (KD's, merged) | 8 tests: gradients in every mode and `n`, the turn's reverse, the beat at `n` = 15, a planted process recovered, the file, K0, spans, the pin | 8 of 8, 134.8 s |
| `host_rsn_test.mjs` a to d (the host's, merged) | the sheet protocol against the reader's m6 (66 of 66 equal); 789 of 789 calls against the referee's pins; the arm protocol's causality; 6 of 6 refusals | 4 of 4 |
| `kjoin read` | the windows are the trainer's; the kernel's bits of every window within the derived bound of the twin's, and the mean within its bound | 8 of 8 cells |
| `ks_test.mjs` | three readings; each reading's bits equal `time`'s on the same bytes to the last bit; the median and range are the readings'; each reading's host time is its time with the softmax less its time alone, and its host share that over the time with the softmax, to the last bit, a finite number (the share is not held to [0, 1): from two runs under load it read down to -0.509) | green (after the mend, 07:18 UTC on 2026-12-25, Xeon 2.80 GHz; `/home/user/runs/kd/mend/ks_test.out`) |
| `page/page_test.mjs` | at a desktop's size and a Pixel 7's: no request leaves the file; the page refuses nothing and prints three rates and the cold time; its bits on the text equal the host's to the last bit (400ae750971f6aa8); 56 typed bytes give the host's mean bits to the last bit (400039a95d89b0d3) and five next bytes | 2 of 2 sizes |

`plants_join.sh` takes the slot once for each plant (`ONLY=<plant>` runs one), and a plant is caught only when the one
check it aims at is red. After the mend it holds 13 plants: j1, j2, j3 (a windows file one record shifted: kjoin's
windows assert), k1, k2 (one reading fewer: `three`), k3 (the mean printed as the median: `median_range`), k4 (the share
as host over alone: `host_share`), p1, p2, p3, p4 (the typed loop steps before it reads: `typed_equal_host`), p5 (four
next bytes shown: `five_next`), p6 (`n` = 15 left untimed: `rates`). Read after the mend (`/home/user/runs/kd/mend/`):
k2, k3, k4 caught, each by its own check. The run stopped at 08:29 UTC with j3 waiting for a slot, because the disk
stood at 28 GB free, under the floor of 30; j3, p4, p5, p6 and the page test are owed, and j1, j2, k1, p1, p2, p3 are
owed under the narrower catch rule. Before the mend, 6 of 6 caught (1,380 s with the slot waits): j1 the host scores byte `t - 1` (kjoin red); j2 the host writes
a window's sum, not its mean (kjoin red); k1 `ks` reads from `--start` and not after the bytes thrown away (ks_test
red); p1 the page's digest off by one hex digit (the page refuses the module); p2 the page steps each byte before it
reads the logits (bits differ from the host's); p3 the page's policy removed and an image from another host added (a
request leaves the page). KD's `plants_kd.sh` (8 of 8) and the host's `plants_host.sh` (4 of 4) are the merged lanes'.
A first form of p2, `log1p(se - 1)` in place of `log(se)`, was not caught: both are correctly rounded and agree on
every input here, so it is no fault, and it was replaced.

## Commands

```
cd /home/user/wt/kproc/engine
SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kd CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo test --release -p holon-reason-train --test kproc -- --test-threads=1
SLOTS=2 /home/user/sched/bin/slot env RUSTC_WRAPPER= CARGO_TARGET_DIR=/home/user/targets/kd CARGO_BUILD_JOBS=2 CARGO_INCREMENTAL=0 cargo build --release -p holon-reason-train --example kjoin
/home/user/runs/kd/join/join.sh        # each cell, one slot: host_rsn.mjs score --protocol arm --per, then kjoin read
/home/user/runs/kd/ks/ks.sh            # KS: ks --warm 100000 --bytes 300000 --reps 7, trained and drawn, one slot each
/home/user/runs/kd/join/p2_and_ks.sh   # the mode-1 pair twice more, interleaved
SLOTS=2 /home/user/sched/bin/slot node kernel/reason/ks_test.mjs
SLOTS=2 /home/user/sched/bin/slot node kernel/reason/page/page_test.mjs --shots /home/user/runs/kd/page
bash kernel/reason/plants_join.sh <scratch dir>
node kernel/reason/page/make_page.mjs --wasm kernel/kernel_rsn.wasm --text /home/user/data/u1/u1_held.txt --text-bytes 40000 --out kernel/reason/page/kernel_speed.html --tables /home/user/runs/kd/kd_m1_k32_P1_n1.s9.6000.tables --tables /home/user/runs/kd/kd_m0_k30_P5_n5.s9.6000.tables --tables /home/user/runs/kd/kd_m0_k30_P5_n15.s9.6000.tables
```

Outputs: `/home/user/runs/kd/join/*.host.json`, `*.join.json`, `*.kernel.f64`; `/home/user/runs/kd/ks/*.ks.json`.

## Not claimed

- No speed on a phone: the page's numbers here are this machine's Chromium, at a desktop's size and under a Pixel 7's
  emulation. The phone's reading is the research lead's, from the page itself.
- Every speed of this lane was read on the Xeon 2.10 GHz at a load of 10 to 11 on four cores. Quiet readings exist on
  the 2.80 GHz processor alone (the orchestrator's, printed under KS); a quiet reading on the 2.10 GHz is not possible,
  since that processor is gone.
- One seed (9). The tables of seeds 1 to 5 do not exist, and the confirming read on seeds 1 to 5 is owed.
- The pursuit's sweep (`k` at 9, 15, 30 against `n` at 1, 5, 15, scored by the kernel) is not run.
- An arm's forward compiled to WebAssembly (KS's second half) is built and timed on lane/wasmarm, not merged here; its
  readings are whole-window and on the Xeon 2.10 GHz alone. A reading on the 2.80 GHz processor is owed.
