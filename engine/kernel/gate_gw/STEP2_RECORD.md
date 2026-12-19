# Lane GW, step 2: RATCHET's engine as producers R-N and R-W; GW3 on R-N, R-W, H-R (SPEC_GOLDWORM section 17)

Run 2026-12-09 through the scheduler (job `105244-fafef2`, `bash kernel/gate_gw/step2_producers.sh`, rc 0, 48 s, peak
1.07 GB). rustc `1.95.0`, node `v20.20.2`. Logs: `logs/step2.out` and the files it names. GW0 EXACT before the producers
(`logs/gw0_step2.log`, under ruling 1).

## The finding

RATCHET's engine, built from `git archive` of `d60123e7` native (R-N) and as WebAssembly (R-W), and Holon's referee (H-R) write
the same logits, bit for bit, on all 16 `gw-logits` pins: 4 cores x 4 sequences, 3,817,472 logits in all (12 runs of 256 steps
and 4 of 200, 256 logits each). RATCHET's own `wasm_vs_native.mjs`, unchanged, prints `"bit_differences":0` on 20 of 20 runs
(T1 to T3 at 256 steps and T4's two halves of 100, on each core). On each producer and each core, `T4`'s steps 100 to 199
equal `T1`'s steps 0 to 99. RATCHET's independently posted native digest of `S32`/`T2` (`2a134f2d`),
`be3b9838cefe0f21565f5bb796a945d22c75852e61275a9c3f80f7b895cb3c41`, equals all three.

| core | T1 | T2 | T3 | T4 |
|---|---|---|---|---|
| S32 | `0d516a67...0836` | `be3b9838...3c41` | `5c3e5bc3...c279` | `3f519cf2...4204` |
| S16 | `bd09dfea...0053` | `a2ed1c8f...ca43` | `611b51b9...8fa0` | `cc2e8820...ff97` |
| S64 | `74586116...6bc5` | `127cc265...8742` | `151fc543...94e4` | `d724ebfc...64c6` |
| S32P | `54afbb8f...622d` | `d84e28d3...0ea8` | `6ff602f8...47e` | `c3b784fd...e743` |

Full digests: `logs/step2.out` (GW3 rows) and `../pinsgw.sha256` (H-R's files).

## The inputs, written once by the referee (`gwcore`)

Cores (sha256): `S32` `3068d47c...a755` (RATCHET's independent numpy build gave the same, `2a134f2d`); `S16` `cded2338...643c`;
`S64` `58874f3a...75e9`; `S32P` `f7074912...b144`; the overflow core `6950332a...c0fd`. Sequences: `T1` `40aff2e9...4880`;
`T2` `79fda864...5edf` (RATCHET's own `T2` digest, `2a134f2d`); `T3` `e936cbec...e27b`. Full digests in `logs/gwcore.log`.
Built: R-N binary `91bb0658...9374`, R-W module `8ef7581e...e4f`.

## H-R's pins

`pingw` wrote `../pinsgw.json` (every pin of section 9 from the referee) and `../pinsgw.sha256` (its logit and state files and
`gwdraws.bin`); 10.1 s, 77 MB. The overflow core refuses at step 65, as section 9 states. These are the pins GW1 holds the
kernel to at step 3. Data files: `/home/emoore/CIRISHolon/.claude/gw-scratch/data/` (`hr`, `rn`, `rw`, `cores`), 55 MB,
uncommitted.

## The plant

| plant | gate | caught |
|---|---|---|
| GWP10 (`sum_dot` reversed in the vendored `lib.rs`, H-R rebuilt; R-N from the untouched archive) | GW3 (H-R against R-N) | yes: 16 of 16 `gw-logits` pins differ; the vendored `lib.rs` restored to `ce888a5e...` after the build |

## Speed (decides nothing)

`S32` on `T2`, one thread: R-N 256 bytes in 0.285 s (1.11 ms per byte); R-W 437 ms (1.71 ms per byte, node v20). The run's
printed speed line took S32/T1's native time (0.288 s) under the S32/T2 label; the script's grep is corrected after the run.

## The S32 core for RATCHET

`S32`'s sha256 and `gwcore.rs` were with RATCHET before this step: RATCHET built `S32` independently and posted the same
sha256, and its native S32/T2 digest is the one GW3 matched above.
