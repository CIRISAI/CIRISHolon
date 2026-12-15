# Lane L, the open line: certified

Contract `SPEC_OPENL.md` (29ba80f7, committed alone before any code). Module `openl/out/lanel.wasm`, sha256
`df62b7af84ad037168b6ee6295e9653a2e86ca21d353d38de01e249204a03f92`, built by `openl/build_openl.sh` from lane R's certified
source at `53116cda` (rebuilt to `6e83934a...`), NU-DOSE-1's `e0_blockm.wat` (fork rebuilt to `3920bcb8...`) and
`openl/f0_openl.wat` (`d456ea66...`), the memory line raised to 1326 pages. Referee: `holon-kernel-ref`'s `openl` module and
example `openl_ref`. Gates `openl/gate_openl.mjs` through `openl/run_gates.sh`, on the processor through the scheduler; log
`openl/logs/gates.log`; digests `openl/SHA256`.

| gate | read | plant |
|---|---|---|
| OL-FORK | the fork's 366 function bodies byte-equal at their indices in lane L (382); `sxr_blockm` bit-equal on NU-DOSE-1's three blocks at `L = 16` | `$r_beat`'s `2.0` moved one ulp: bodies and blocks differ |
| OL-BIT | kernel and referee RHO byte-equal at every dump: ring `np = 32` at `h = 2/512` and `ln 2` (16 frames), open `np = 128` at `ln 2` (24 frames), open `np = 640` at `2/512` (3 frames); returns and refusal counts equal | the shift's `0.5` before the sum in one entry: differs on `np = 640` |
| OL-WALK | 192 starts (3 blocks, 32 momenta, 2 spins), one frame on a ring of 32 half-cells against lane R's `B_m`: largest entry deviation `5.0e-17`, bar `8 n eps = 1.1e-13` | `P+` and `P-` exchanged (`B` at `-q_m`): `3.1e-2` |
| OL-OPEN | the first orbit's member against the read leaves the open line whole: `Tr rho = 0` after 64 frames (bar `1e-20`); on a ring `|Tr - 1| = 0` | the open run made on a ring: `Tr = 1` |
| OL-REFUSE | seven refusals, each counted once, kernel and referee equal | the expectation without the open line's `sigma2` check: differs |

Every gate green, every plant convicted. On the ring the position walk is lane R's block to `5e-17`; on the open line what
reaches an end is gone. NU-PASS-2 names this tier by the module's sha256.
