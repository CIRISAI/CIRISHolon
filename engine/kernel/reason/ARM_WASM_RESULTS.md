# An arm's forward in WebAssembly beside the kernel (R33, KS's second half)

The crate `engine/crates/holon-reason-wasm` compiles the trainer's `beat::Net::forward` to WebAssembly (plain build
sha256 774fd8dde15e1dcf..., simd128 build c5ad94b682e51223...); `engine/kernel/reason/arm_time.mjs` checks it against
the native build and times it.

**What the timing reads.** `arm_time.mjs time` runs whole-window forwards on consecutive 129-byte windows of the
scoring text. One forward gives 128 predictions, the softmax is inside it (the forward returns probabilities), and
nothing carries from one window to the next. Its rate is `128 x forwards / seconds`: a whole-window rate.

**Readings**, on the `Intel(R) Xeon(R) Processor @ 2.10GHz` this machine had before the restart of 02:11 UTC on
2026-12-25, at load 2.7 to 4.6, three readings of 20 s each (`/home/user/targets/wasmarm/out/time.log`), medians:

| arm | simd128 | plain |
|---|---:|---:|
| (a) | 1,590.5 (1,563.9 to 1,669.0) | 556.7 (501.5 to 596.9) |
| (b) | 1,680.0 (1,647.9 to 1,906.5) | 612.4 (590.3 to 700.7) |

**Against the kernel.** Both sides with the softmax, on the same processor: the kernel's process reads 112,486 bytes
a second (REASON.md part 6.3, drawn tables, `k` = 30, `n` = 1). Arm (a)'s whole-window rate is 71 times under it with
simd128 and 202 times plain. The kernel's 156,722 is its rate without the softmax and is not the comparison for a
forward that returns probabilities.

**On a stream.** Past its window the arm pays 424,943,616 multiply-adds a byte (part 6.3: the arms add a learned row
a place, so a sliding window keeps nothing): one forward a byte. A streaming arm (a) in WebAssembly on that processor
runs at about 1,590.5 / 128 = 12.4 bytes a second with simd128 and 4.3 plain, about 9,000 times under the kernel.

**Checks.** The verifier rebuilt both modules to the same two digests; `check` on arm (a) plain reads a largest
probability difference of 9.537e-7 against a tolerance of 3.576e-6, and on arm (b) simd128 7.153e-7 against 4.292e-6,
both green; `arm_time_plants.sh` caught 4 of 4 (`/home/user/targets/wasmarm/out/plants.log`). The verifier's timing
of arm (a) simd128 on the 2.10 GHz at a higher load read 1,146, 1,436 and 1,346 (`/home/user/sched/logs/ag-verify-kproc-wasm.log`).

**Owed.** A reading on the `Intel(R) Xeon(R) Processor @ 2.80GHz` (model 85, stepping 7) the machine has now, by
KS's procedure (100,000 bytes thrown away, seven readings), whole-window and streaming.
