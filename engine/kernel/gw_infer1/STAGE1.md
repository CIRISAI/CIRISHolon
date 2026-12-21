# GW-INFER-1: the instrument's first stage

The first stage is eight of the packages in `README.md` section 12, with the Rust referee's runner
`engine/crates/holon-kernel-ref/examples/gwrun.rs`. Commit `0c950635e` holds its 95 files, each equal by sha256 to
the file its package delivered. The session lead ran the eight tests again on 2026-12-21, one at a time under
`nice -n 19`:

| package | files | test | checks | FAIL |
|---|---|---|---:|---:|
| L | `lib/names.mjs`, `sha.mjs`, `paths.mjs`, `guard.mjs`, `gate.mjs`, `plant.mjs`, `procfs.mjs` | `test/lib.mjs` | 215 | 0 |
| A1 | `cores.mjs`, `kernel_host.mjs`, `arms/kernel.mjs`, `arms/rw.mjs`, `arms/neutral.mjs`, `node/produce.mjs`, `node/rn.mjs`, `build_ratchet.sh`, `gwrun.rs` | `test/a1.mjs` | 109 | 0 |
| A2a | `cmp.mjs`, `normalise.mjs` | `test/a2.mjs` | 126 | 0 |
| B | `page/server.mjs`, `page/driver.mjs`, `page/host.html`, `page/host.js` | `test/b.mjs` | 260 | 0 |
| C1 | `onnx_gen.mjs`, `arms/ort.mjs`, `arms/rt.mjs`, `node/ortnode.mjs`, `fetch_ort.sh`, `build_rten.sh` | `test/c1.mjs` | 165 | 0 |
| C2a | `ks_write.mjs`, `arms/ks.mjs`, `fetch_ks.sh` | `test/c2.mjs` | 137 | 0 |
| D1a | `timing/core.mjs`, `timing/seal.mjs`, `lib/tie.mjs` | `test/d1.mjs` | 194 | 0 |
| E | `gates/g0.mjs`, `gates/g11.mjs`, `provenance.mjs`, `lib/readcells.mjs`, a hand-written fixture record | `test/e.mjs` | 110 | 0 |
| all | | | 1,316 | 0 |

## What the tests show

- **Equality on the pins.** The 16 logits pins (cores S16, S32, S64 and S32P on sequences T1 to T4) equal
  `pinsgw.json` on five producers, 80 of 80 files: K-S (`gw.wasm` in Node), K-J (`kernel.wasm` in Node), R-W
  (RATCHET's `trace_engine.wasm`), R-N (RATCHET's trace engine, native) and H-R (`gwrun`). Every record holds
  `"seconds": null`.
- **The page.** In Chromium, K-S/C, K-J/C and R-W/C on the four pinned cores and T1 to T4 give the pin files by
  sha256, and G6's page digest equals the host's on all 60 writes.
- **The graphs.** `onnx_gen.mjs` writes and decodes its own protobuf, and every round trip is equal by sha256. Its
  unit codes equal `pinsgw.json` on S32 and S32P, 9,216 of 9,216. The ONNX project's checker (onnx 1.24.0) reports
  ok on all 22 generated graphs: the batch and past graphs of the four pinned cores and 14 S32 plant graphs.
- **The dense file.** `ks_write.mjs`'s header is byte-equal to the header of RATCHET's `model.safetensors`, and its
  tensors are bit-equal to an independent float64 computation on S16Z, S32Z, S64Z and S32PZ.
- **The gates.** G0 is green on a scratch commit and convicts P0. G11 is green (`gw.wasm` imports 0 and memory 126,
  `kernel.wasm` memory 1786) and convicts P11.
- **The guard.** It stayed closed (`GW_INFER1_INSTRUMENT_COMMIT` unset): no tolerance arm started, no engine read a
  core outside the four pinned, and no staked cell ran. The timing core ran only its own checks, on the neutral
  module and on `gw.wasm` against a copy of itself.

## Seen during development

`STAGE1_DEV_SEEN.tsv` holds every row the eight tests printed as `DEV_SEEN`, from the packages' own runs and the
session lead's rerun: 177 rows, in section 11's columns `date package program quantity cell value where-printed`.
Eleven rows differ between the two runs: development times of the neutral module and of `gw.wasm` against itself,
and G11's row for the ORT module, which was fetched between the runs. These rows go into
`conformance/omega/gw_infer1_runs/DEV_SEEN.tsv` when the session lead builds it.

## The second stage

Owed, as section 12 lists it: C1w (`test/onnx_walk.mjs`), D2 (`timing/cold.mjs`), the timing harnesses
(`timing/node.mjs`, `timing/page.mjs`, `timing/beside.mjs`), `equality.mjs` and `equality_page.mjs`, gates G1 to
G10 and G12, `score.mjs`, `run.sh` and the integrator's `test/chain.mjs`; then the instrument commit and the three
sessions. Its work in progress when the question moved to Plato's Key's period (KEY-BEAT-1) is banked at
`refs/bank/2026-12-21/forward/gw-infer1` (`f290e829c`).

## Rerun

From the worktree root, in the table's order (later tests read the cores and pin files A1's test writes under
`$S/dev/`):

    export GW_INFER1_SCRATCH=<scratch directory> GW_INFER1_RATCHET=<RATCHET checkout> NODE_PATH=<global node modules holding playwright>
    nice -n 19 node engine/kernel/gw_infer1/test/<package>.mjs
