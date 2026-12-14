# The L2 GPU kernel, native layout: results

2026-12-07. The native layout (`gpu/native.cuh`, design in `gpu/NATIVE.md`) keeps a point's chains and temporaries in
registers and holds each step matrix once. It runs the same operations on the same operands in the same order as the
WASM kernel. The port stays in the tree (`gpu/build.sh` without `L2GPU_NATIVE=1`).

## Bit for bit

| gate | native layout | record |
|---|---|---|
| L2G6 scripts | 13,835 of 13,835 calls equal to the referee's pin and to the WASM kernel | `l2_runs/L2GPU_NATIVE_rates_and_G6.txt`, `L2GPU_NATIVE_gates_and_plants.txt` |
| L2G4-GPU regime | PASS, clauses (i) to (v) | `L2GPU_NATIVE_gates_and_plants.txt` |
| L2G8 mesh rule | 13 of 13 configurations, the same 24 totals, on P L1, P L2, d9 L2; 304 of 304 other-world partials equal | same |
| L2G9 saturation | filled at 8,192 resident points on P and on d9 | same |
| L2G3 rows at level 2: P, d6, d7, d9, with L2G7's audit | every result field equal to the committed port record on all four; audit green; none void | `L2G3_gpunative_P_L2.json`, `_d6_`, `_d7_`, `_d9_` |
| plants GP1 to GP7, LP14, LP15 | 9 of 9 caught | `L2GPU_NATIVE_gates_and_plants.txt` |

Two faults were found and fixed on the way, neither in the arithmetic: a profiling counter in `l2gpu.cu` named a CUDA
atomic under an `#ifdef`, which the regime gate reads as source and refused (it now lives in `gpu/l2count.cuh`, copied
only into counting builds); and the plant script planted LP14 in the WASM fragment, which the native contact does not
use (it now builds LP14 with the native switch). The first pass, with both faults, is kept in the record.

Not yet rerun on the native layout: the five L2G3 rows above level 2 (P at levels 3 and 4; d6, d7, d9 at level 3) and
L2G6's integrals on them. Rates read on the level-2 rows: P `599,497`, d6 `491,431`, d7 `391,926`, d9 `256,499`
points a second.

## Speed

Full level 2 end to end, port and native timed in one job (`L2G5GPUN_*`):

| world | port | native | native over port |
|---|---|---|---|
| P | 199,588 points/s | 599,497 | 3.00 |
| d9 | 82,430 | 256,499 | 3.11 |

Against L2G5-GPU's bar as staked (100 times the same job's single-thread instrument): P 0.63, d9 1.07. By the research
lead's ruling of 2026-12-07 the speed bars no longer decide whether a campaign runs; the numbers are recorded as read.
The card ran at about 1,000 MHz during P and 1,500 MHz during d9.
