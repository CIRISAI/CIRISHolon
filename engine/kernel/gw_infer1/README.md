# GW-INFER-1: the instrument's interface

This file is the seam between the eight authors of the instrument of GW-INFER-1. The specification is the frozen stake
`conformance/omega/GW_INFER1_STAKE.md` (frozen 2026-12-21, commit `a028d0a7e`) and its sheet
`conformance/omega/GW_INFER1_SHEET.md`. Where this file and the stake differ, the stake holds and the difference is a
fault in this file: report it, do not repair it in code. "Stake §n" names a section of the stake; "sheet §n" a section
of the sheet. Section 14 lists every choice this file makes that the stake does not fix.

**Conventions every author follows.**

- `$S` is the scratch root, read from the environment variable `GW_INFER1_SCRATCH` (required; a program refuses to start
  without it, exit 2). No file under the worktree holds a scratch path string. Every path a program prints, or writes
  into a file that is committed, is written relative to `$S` with the literal prefix `$S/`, or relative to the
  repository root. `lib/paths.mjs` gives `rel(p)` for this.
- `$R` is a session's record directory under `conformance/omega/gw_infer1_runs/` (the `--out` argument). `$RUN` is
  `$S/runs/s<n>` for session `n`.
- Node v22.23.5, built-in modules only. Playwright is required only by `page/driver.mjs`. No npm install into the
  repository. No Python. Shell deletions with variables use `"${VAR:?}"`.
- Files importable in a page (marked **U**, universal, in section 1) use only ECMAScript and Web APIs available in both
  Node 22 and Chromium 158 (`globalThis.crypto.subtle`, `globalThis.performance`, `WebAssembly`, `TextDecoder`,
  `fetch` only where stated). They import no `node:` module.
- Every program that runs an engine calls `lib/guard.mjs` before it opens a core (section 12).
- Every program: exit 0 when done and green, 1 when a gate is red or a part stopped, 2 on an error of its own. Part
  programs add 3 (EQ DIFFERS found: stop and return to the research lead, stake §11) and 4 (stopped by the hour bound).
- Times are never printed by a program that holds a sealed line (section 8).
- Numbers in printed rows: integers in full; f32 values in hex (8 lowercase digits) beside decimal to 9 significant
  digits (stake §14, M-FORMAT-FLOOR); times in raw files at the timer's resolution as JSON numbers.

## 1. The directory tree and its owners

Paths are under `engine/kernel/gw_infer1/` unless a full path is given. **U** marks a file that loads in Node and in a
page. Files marked *added* are not named by the stake; each closes a seam named beside it.

| path | owner | U | what |
|---|---|---|---|
| `README.md` | architect | | this file |
| `INSTRUMENT.sha256` | E | | *added*: `sha256sum` format list of every instrument file except itself, written by `provenance.mjs --instrument` and committed in the instrument commit (stake §18 item 3, "listed by sha256") |
| `run.sh` | E | | sessions, parts, gate order, load gate, disk probe, hour-bound stop, build part, final step |
| `provenance.mjs` | E | | the committed lists (section 3.8), `INSTRUMENT.sha256`, the size table |
| `score.mjs` | E | | one answer per unsealed rule; `conformance/omega/GW_INFER1_RESULTS.md` |
| `score_sealed.mjs` | E | | rules 4 and 7 from the packs; `run.sh` never calls it |
| `lib/guard.mjs` | E | | *added*: the development guard (section 12) |
| `lib/plant.mjs` | E | | *added*: copies the instrument tree (or one file) into `$RUN/plants/<plant>/` and applies a marker edit (section 9.0) |
| `lib/gate.mjs` | E | | *added*: row printing, the gate JSON, exit codes (section 9.0) |
| `lib/paths.mjs` | E | | *added*: `$S`, `$RUN`, record paths, `rel()` |
| `lib/readcells.mjs` | E | | *added*: which cells are read, with reasons (section 10.3); used by `gates/g10.mjs` and the scorers |
| `gates/g0.mjs`, `gates/g1.mjs`, `gates/g11.mjs` | E | | G0, G1, G11 with P0, P1, P11 |
| `lib/names.mjs` | A1 | U | the tables of section 2: cores, sequences, producers, arms, cells, groups, parts, gate cores, engine keys, layout |
| `lib/sha.mjs` | A1 | U | *added*: `sha256hex(bytes) -> Promise<string>` by `crypto.subtle` (Node and page alike) |
| `cores.mjs` | A1 | | the 27 cores and 7 sequences, their digests, the ZEROS counts, plant P3 |
| `kernel_host.mjs` | A1 | U | *added*: the stake's name for the K-S host (stake §3): the adapter over `gw.wasm` and `kernel.wasm` (section 4) |
| `arms/kernel.mjs` | A1 | U | `export * from '../kernel_host.mjs'`: one import path for every caller |
| `arms/rw.mjs` | A1 | U | R-W and R-W/C over `trace_engine.wasm` |
| `arms/neutral.mjs` | A1 | U | the neutral add-and-xor module (development only); its 120 bytes held as hex in the file, sha256 checked at load |
| `node/produce.mjs` | A1 | | Node producer for K-S, K-J, R-W; 13-state dump |
| `node/rn.mjs` | A1 | | R-N wrapper (the native `trace` binary; T4 and T7 as two processes) |
| `build_ratchet.sh` | A1 | | *added*: R-N and R-W rebuilt from `git archive` of RATCHET's trace engine; `gwrun` and `pingw` built by name |
| `engine/crates/holon-kernel-ref/examples/gwrun.rs` | A1 | | H-R (section 5.3) |
| `cmp.mjs` | A2 | | the instrument's comparer: `logits` and `timing` commands, the sheet's §8 and §9 output schemas |
| `normalise.mjs` | A2 | | the refusal reading per producer and the normalised files (stake §6) |
| `equality.mjs` | A2 | | part E in Node, parts J1 to J3: it launches every Node and native producer as a child process with the argv of section 11.1 and makes every output directory; the first-run sweep; the rule 1 and rule 2 tables (exports `compareRule2`); the rerun of a DIFFERS (section 9.1); the cross-session compare |
| `gates/g2.mjs`, `g3.mjs`, `g4.mjs`, `g5.mjs`, `g7.mjs`, `g12.mjs` | A2 | | G2, G3, G4, G5, G7, G12 with P2, P3, P5, P7, P7b, P12 |
| `page/server.mjs` | B | | static server: isolation headers, no-store, fetch log, put log, `/steal`; plant markers P9, P10c |
| `page/driver.mjs` | B | | Playwright: launch, placement, process keys, CDP cache switch, the command call; one CLI mode, `--regime`, that writes `$R/regime.json` (section 11.1) |
| `page/host.html`, `page/host.js` | B | U | the one page host (section 6.4); plant marker P6 in `host.js` |
| `equality_page.mjs` | B | | part E in the page (rule 2) |
| `gates/g6.mjs` | B | | G6 with P6 |
| `onnx_gen.mjs` | C1 | | protobuf encoder and decoder, batch and with-past graphs, plants a to d, counts |
| `arms/ort.mjs`, `arms/rt.mjs` | C1 | U | ORT and RT adapters |
| `node/ortnode.mjs` | C1 | | *added*: onnxruntime-node 1.31.1 run, reported beside (stake §3) |
| `fetch_ort.sh`, `build_rten.sh` | C1 | | ORT web and node packages into `$S`; the rten build of stake §3 |
| `ks_write.mjs` | C2 | | the dense safetensors writer, plants a, b, c, counts |
| `arms/ks.mjs` | C2 | U | KS adapter over RATCHET's `engine.js` |
| `fetch_ks.sh` | C2 | | *added*: copies `engine.wasm`, `engine.js` from RATCHET's checkout into `$S/build/ks/`, checks sha256 |
| `gates/g8.mjs` | C2 | | G8, parts F1 and F2 |
| `timing/core.mjs` | D1 | U | the block design, the pass variants, the timed window |
| `timing/node.mjs` | D1 | | parts G and A |
| `timing/page.mjs` | D1 | | parts GC, B, C1, C2, D1, D2; the P10c regime probe |
| `timing/seal.mjs` | D1 | | the sealed writer (`openLines`), `pack`, `bank` |
| `timing/beside.mjs` | D1 | | *added*: the reported-beside times of stake §3 (ORT at two threads, onnxruntime-node), in part C1 after its read |
| `lib/procfs.mjs` | D1 | | *added*: steal, processor, loadavg, CPU model, process tree, process keys, `Cpus_allowed_list` |
| `lib/tie.mjs` | D1 | | *added*: the expected record of every pass and `digest_ok` (section 7.6) |
| `gates/g10.mjs` | D1 | | G10a and G10b, plants P2-doubled, P14, P10b, P10c |
| `timing/cold.mjs` | D2 | | part H |
| `gates/g9.mjs` | D2 | | G9 with P9, P9b |
| `test/a1.mjs`, `a2.mjs`, `b.mjs`, `c1.mjs`, `c2.mjs`, `d1.mjs`, `d2.mjs`, `e.mjs` | each package its own | | *added*: development tests (section 12) |

Outside the instrument, written by the session lead: `conformance/omega/gw_infer1_blind/` (the blind author's six
returned files, `gen.mjs`, `eval.mjs`, `cmp.mjs`, `gen.sha256`, `SCRIPTS.sha256`, `LOG.md`, byte for byte as returned;
and two files the session lead writes, `g7.recipe.json`, section 9.8, and `TRANSFER.md`, how the files travelled and
their digests), `conformance/omega/gw_infer1_runs/` (section 11), `conformance/omega/GW_INFER1_RESULTS.md`. The returned
`gen.sha256` is the author's own run: 30 lines (21 cores, the six K cores absent since the author held no skeleton
file; 7 sequences; 2 reset files). The blind generator is run here by `gates/g3.mjs` into `$S/blind/gen/`, which then
holds the 27 `.core` files, the 7 `.seq` files, `S4.reset`, `S7.reset`, `gen.counts.json` and this run's `gen.sha256`
(section 9.6). No package author reads the blind directory or any `refs/bank/` ref: every program that touches the
blind files is written against the sheet (`conformance/omega/GW_INFER1_SHEET.md`) and tested on stand-ins.

**Instrument files** (G0's list, `INSTRUMENT.sha256`): every file under `engine/kernel/gw_infer1/` except
`INSTRUMENT.sha256` itself, and `engine/crates/holon-kernel-ref/examples/gwrun.rs`. **Timed-path files** (a change after
the instrument commit voids sessions already taken, stake §18 item 4): `kernel_host.mjs`, `arms/*.mjs`,
`timing/core.mjs`, `timing/node.mjs`, `timing/page.mjs`, `timing/cold.mjs`, `lib/tie.mjs`, `lib/procfs.mjs`,
`page/*`, `run.sh`.

## 2. Names

`lib/names.mjs` exports every table below as frozen arrays of plain objects (identifiers and fields in section 2.7); no
other file spells a core, sequence, producer, arm, cell, group or part name.

### 2.1 Cores (27)

`nfloats(q, atoms) = 988,032 + 4,608 q + 12 atoms q`; bytes = 4 nfloats. File: `$S/data/cores/<name>.core`. Draw rule,
seeds and families as stake §4: `SEED_GW = 0x474F4C44574F524D`, `SEED_GI = 0x4757494E46455231`, ZEROS seed
`0x47575A45524F5331`. "pinned" cores must equal `engine/kernel/pinsgw.json`'s `cores[].sha256`.

| # | name | sheet | family | q | atoms | floats | gated | rule |
|---|---|---|---|---|---|---|---|---|
| 1 | S16 | A16 | pinned | 16 | 192 | 1,098,624 | yes | DRAW(SEED_GW) |
| 2 | S32 | A32 | pinned | 32 | 192 | 1,209,216 | yes | DRAW(SEED_GW) |
| 3 | S64 | A64 | pinned | 64 | 192 | 1,430,400 | yes | DRAW(SEED_GW) |
| 4 | S32P | A32P | pinned | 32 | 61 | 1,158,912 | yes | DRAW(SEED_GW) |
| 5 | GI_1_1 | B_1_1 | sweep | 1 | 1 | 992,652 | yes | DRAW(SEED_GI) |
| 6 | GI_1_192 | B_1_192 | sweep | 1 | 192 | 994,944 | yes | DRAW(SEED_GI) |
| 7 | GI_64_1 | B_64_1 | sweep | 64 | 1 | 1,283,712 | yes | DRAW(SEED_GI) |
| 8 | GI_2_3 | B_2_3 | sweep | 2 | 3 | 997,320 | yes | DRAW(SEED_GI) |
| 9 | GI_7_61 | B_7_61 | sweep | 7 | 61 | 1,025,412 | yes | DRAW(SEED_GI) |
| 10 | GI_31_127 | B_31_127 | sweep | 31 | 127 | 1,178,124 | yes | DRAW(SEED_GI) |
| 11 | GI_33_129 | B_33_129 | sweep | 33 | 129 | 1,191,180 | yes | DRAW(SEED_GI) |
| 12 | GI_48_100 | B_48_100 | sweep | 48 | 100 | 1,266,816 | yes | DRAW(SEED_GI) |
| 13 | GI_63_191 | B_63_191 | sweep | 63 | 191 | 1,422,732 | yes | DRAW(SEED_GI) |
| 14 | GI_64_192 | B_64_192 | sweep | 64 | 192 | 1,430,400 | yes | DRAW(SEED_GI) |
| 15 | HOT | H | hot | 32 | 192 | 1,209,216 | yes | GI(32,192), `wpe` row 131 all `0x7F61B1E6` |
| 16 | COLD | C | cold | 32 | 192 | 1,209,216 | yes | GI(32,192), `ut`, `az` x `2^-64`, `v` x `2^120` every block |
| 17 | ZEROS | Z | zeros | 32 | 192 | 1,209,216 | yes | GI(32,192), signed zeros by the ZEROS seed |
| 18 | S16Z | A16U | ungated | 16 | 192 | 1,098,624 | no | S16, `s`, `s2` = `+0.0` |
| 19 | S32Z | A32U | ungated | 32 | 192 | 1,209,216 | no | S32, `s`, `s2` = `+0.0` |
| 20 | S64Z | A64U | ungated | 64 | 192 | 1,430,400 | no | S64, `s`, `s2` = `+0.0` |
| 21 | S32PZ | A32PU | ungated | 32 | 61 | 1,158,912 | no | S32P, `s`, `s2` = `+0.0` |
| 22 | V6Q16 | K16 | skeleton | 16 | 192 | 1,098,624 | yes | v6 skeleton + DRAW(SEED_GI) object |
| 23 | V6Q32 | K32 | skeleton | 32 | 192 | 1,209,216 | yes | as above |
| 24 | V6Q64 | K64 | skeleton | 64 | 192 | 1,430,400 | yes | as above |
| 25 | V6Q16Z | K16U | skeleton, ungated | 16 | 192 | 1,098,624 | no | V6Q16, `s`, `s2` = `+0.0` |
| 26 | V6Q32Z | K32U | skeleton, ungated | 32 | 192 | 1,209,216 | no | V6Q32, `s`, `s2` = `+0.0` |
| 27 | V6Q64Z | K64U | skeleton, ungated | 64 | 192 | 1,430,400 | no | V6Q64, `s`, `s2` = `+0.0` |

The skeleton is RATCHET's `docs/kindscope/workbench/model.safetensors` (sha256 `31729a9d...3521`, read-only, path from
`$GW_INFER1_RATCHET`), mapped per sheet §4. `names.mjs` exports `layout(q, atoms)`: 76 entries `{k, name, block, rows,
cols, offset, n}` (offsets in floats), the order of sheet §3. Rows 1 to 27 are the core order everywhere (equality runs,
tables, J1 = cores 1 to 9, J2 = 10 to 18, J3 = 19 to 27).

### 2.2 Sequences (7)

File `$S/data/seq/<name>.seq`; reset side file `$S/data/seq/<name>.reset` holding the ASCII decimal step and one LF
(`100\n`, `173\n`). Steps are counted from 0 straight through a reset.

| name | sheet | steps | reset before step | bytes |
|---|---|---|---|---|
| T1 | S1 | 256 | | `0 .. 255` |
| T2 | S2 | 256 | | the ASCII text of SPEC_GOLDWORM §9 repeated, cut at 256 |
| T3 | S3 | 256 | | `at(0x47575F5445585433, t) >>u 56` |
| T4 | S4 | 200 | 100 | T2's first 100, then T1's first 100 |
| T5 | S5 | 256 | | `at(0x4757494E46534535, t) >>u 56` |
| T6 | S6 | 256 | | 256 x `0xFF` |
| T7 | S7 | 256 | 173 | T5's first 173, then T2's first 83 |

### 2.3 Producers (rule 1 and rule 2)

| id | dir | class | host | engine key | reset | what is read as a refusal (stake §6) |
|---|---|---|---|---|---|---|
| K-S | `K-S` | bit | Node | `gw.wasm` | yes | `gw_step` returns 0 with `gw_why` 5 |
| K-J | `K-J` | bit | Node | `kernel.wasm` | yes | as K-S |
| H-R | `H-R` | bit | native | `gwrun` | yes | `gwrun`'s `.json`, `why` 5 |
| R-N | `R-N` | bit | native | `trace` | no (two processes) | first step of the segment with a non-finite logit (exponent field `0xFF`) |
| R-W | `R-W` | bit | Node | `trace_engine.wasm` | yes | as R-N |
| B-JS | `B-JS` | bit | Node | `blind/eval.mjs` | yes | first index of the segment in its `.json`'s `refused` |
| K-S/C | `K-S_C` | bit | Chromium | `gw.wasm` | yes | as K-S |
| K-J/C | `K-J_C` | bit | Chromium | `kernel.wasm` | yes | as K-S |
| R-W/C | `R-W_C` | bit | Chromium | `trace_engine.wasm` | yes | as R-N |

Equality order of producers: sessions 1 and 3 `K-S, K-J, H-R, R-N, R-W`, then the page `K-S/C, K-J/C, R-W/C`; session
2 the reverse of each list (`R-W, R-N, H-R, K-J, K-S`; `R-W/C, K-J/C, K-S/C`). B-JS runs in G7 (every session) and in
parts J1 to J3 (session 3).

### 2.4 Engine keys and files (G1's list)

| key | file | sha256 the stake binds |
|---|---|---|
| `gw.wasm` | `engine/kernel/gw.wasm` (repository) | `319939cf24901a455ad4d87ce4cda6444ae80c9194be1417806e786475e2a9c6`, 5,518 B, 126 pages |
| `kernel.wasm` | `engine/kernel/kernel.wasm` (repository) | `ce5ead1d0b121d3c5351a825c99e1a3970541ad2377969e153b81969bdf657d8`, 279,697 B, 1786 pages |
| `trace` | `$S/target/ratchet/release/trace` | `91bb0658...9374`, 518,736 B |
| `trace_engine.wasm` | `$S/target/ratchet/wasm32-unknown-unknown/release/trace_engine.wasm` | `8ef7581e...0e4f`, 43,659 B |
| `gwrun`, `pingw` | `$S/target/release/examples/{gwrun,pingw}` | taken at the build |
| `ks/engine.wasm`, `ks/engine.js` | `$S/build/ks/` | `84e8f9557a20023118f063b45f46b9188167623444776b0aa31d7540fc86b34d`, 77,911 B; `engine.js` at the build |
| `ort/ort.wasm.min.mjs`, `ort/ort-wasm-simd-threaded.mjs`, `ort/ort-wasm-simd-threaded.wasm` | `$S/build/ort/` | the wasm `4b884c203b0fa48d057be3332c65513ff85aa3c5bddd6946acc0fab7ecda001d`, 14,848,852 B; the others at the build |
| `rt/rten.js`, `rt/rten_bg.wasm` | `$S/build/rten-opt/` (the optimised arm, with a copy of `rten.js`) | at the build |
| `rt-unopt/rten_bg.wasm` | `$S/build/rten-dist/` | at the build; never timed |
| `ortnode/*` | `$S/dl/ortnode/` | `onnxruntime_binding.node`, `libonnxruntime.so.1`; reported beside only |
| `blind/gen.mjs`, `blind/eval.mjs`, `blind/cmp.mjs` | `conformance/omega/gw_infer1_blind/` | `SCRIPTS.sha256` |
| `core/<NAME>` | `$S/data/cores/<NAME>.core` | `lists/cores.sha256` |
| `seq/<T>`, `reset/<T>` | `$S/data/seq/` | `lists/cores.sha256` |
| `graph/<CORE>.batch`, `graph/<CORE>.past` | `$S/data/graphs/<CORE>.{batch,past}.onnx` | `lists/build.tsv` |
| `dense/<CORE>` | `$S/data/dense/<CORE>.safetensors` | `lists/build.tsv` |

Graphs exist for S16, S32, S64, S32P, COLD, V6Q32, S32Z (14 files). Dense files exist for S16Z, S32Z, S64Z, S32PZ.
Plant graphs and plant dense files live in `$S/data/plants/` and are named by sha256 in G8's rows (section 9.9). Their
engine key is `plant/<sha256>`; G8 hands them to `routesFor` as extra routes (section 6.2), and the page fetches them
as `/f/plant/<sha256>`.

### 2.5 Timing arms

| arm | adapter | host | regime | one pass |
|---|---|---|---|---|
| K-S | `arms/kernel.mjs` on `gw.wasm` | Node | `pass` | reset, 256 steps |
| R-W | `arms/rw.mjs` | Node | `pass` | reset, 256 steps |
| K-S/C | `arms/kernel.mjs` on `gw.wasm` | Chromium | `pass` | reset, 256 steps |
| R-W/C | `arms/rw.mjs` | Chromium | `pass` | reset, 256 steps |
| KS | `arms/ks.mjs` | Chromium | `window` | `setBytes` of 256 bytes, one `forward`, 256 logit rows read |
| ORT | `arms/ort.mjs` | Chromium | `score` / `step` | one batch-graph run on T = 256 / 256 with-past runs |
| RT | `arms/rt.mjs` | Chromium | `score` / `step` | as ORT |

Instances: `A`, `A2` (A'), `B`, `B2` (B'); in GATE cells `A`, `A2` (A'), `A3` (A''), `P2-doubled`, `P14`, `P10b`.

### 2.6 Cells, groups, parts

In every cell of rules 3 to 7 arm A is the kernel's arm (K-S or K-S/C); in rule 8, A is the arm on S32 and B the same
arm on the value core (stake §3, "Arm A"). Cell names hold no comma and no equals sign.

| cell | group | part | A (arm, core, regime) | B (arm, core, regime) | sealed |
|---|---|---|---|---|---|
| `TRACE/Node/<c>`, c in S16, S32, S64, S32P, COLD, ZEROS, V6Q32 | TRACE/Node | A | K-S, c, pass | R-W, c, pass | no |
| `VALUES/K-S/<c>`, c in COLD, ZEROS, V6Q32 | VALUES | A | K-S, S32, pass | K-S, c, pass | no |
| `VALUES/R-W/<c>`, c in COLD, ZEROS, V6Q32 | VALUES | A | R-W, S32, pass | R-W, c, pass | no |
| `TRACE/Chromium/<c>`, c as TRACE/Node | TRACE/Chromium | B | K-S/C, c, pass | R-W/C, c, pass | no |
| `KS/<c>`, c in S16Z, S32Z, S64Z, S32PZ | KS | B | K-S/C, c, pass | KS, dense c, window | **yes** |
| `COLDSTART/KS` | COLD | H | K-S/C, S32Z, cold | KS, dense S32Z, cold | **yes** |
| `COLDSTART/ORT` | COLD | H | K-S/C, S32Z, cold | ORT, S32Z batch T = 1, cold | no |
| `COLDSTART/RT` | COLD | H | K-S/C, S32Z, cold | RT, S32Z batch T = 1, cold | no |
| `COLDSTART/RW` | COLD | H | K-S/C, S32Z, cold | R-W/C, S32Z, cold | **yes** |
| `ORT/score/<c>`, c in S16, S32, S64, S32P, COLD, V6Q32 | ORT/score | C1 | K-S/C, c, pass | ORT, c, score | no |
| `ORT/step/<c>` | ORT/step | C2 | K-S/C, c, pass | ORT, c, step | no |
| `RT/score/<c>` | RT/score | D1 | K-S/C, c, pass | RT, c, score | no |
| `RT/step/<c>` | RT/step | D2 | K-S/C, c, pass | RT, c, step | no |
| `GATE/Node/<c>`, c in S16, S32, S64, S32P | GATE/Node | G | K-S instances A, A2, A3, P2-doubled, P14, P10b | | no |
| `GATE/Chromium/<c>` | GATE/Chromium | GC | K-S/C, the same six instances | | no |

60 cells. Groups and their rules: TRACE/Node and TRACE/Chromium (rule 3), KS (rule 4), ORT/score and ORT/step (rule 5),
RT/score and RT/step (rule 6), COLD (rule 7), VALUES (rule 8), GATE/Node and GATE/Chromium (G10).

**Parts, in run order** (stake §7 and §8; `pre`, `build` and `final` are added, section 14):

| part | session | process | holds | gates run in it | depends on (green in this session unless said) |
|---|---|---|---|---|---|
| `build` | once, before session 1 | shell | builds, fetches, cores, graphs, dense files, lists | | the instrument commit |
| `pre` | every | Node per gate | `regime.json` (`page/driver.mjs --regime`); COLD's and ZEROS's counts (`g7.mjs --counts`, after G3 in session 1, after G2 in sessions 2 and 3) | G0, G11 (before), G1 (files), G2, G3 (session 1 only), plants P0, P11, P1, P2, P3 | `build`; lists committed |
| `E` | every | one Node process per producer; one browser for the page producers | rule 1 and rule 2 runs; G7's 20 B-JS runs | G4, G7, G5, G6, G12, G1 (records) | `pre`; G3 green in session 1's record |
| `J1`, `J2`, `J3` | 3 | one Node process each | B-JS on cores 1-9, 10-18, 19-27 x T1 to T7 | G4(b), G5, G12 on B-JS, G1 (records) | `E` (G7 green) |
| `F1` | every | one browser | G8 for ORT (7 cores, two graphs) and KS (4 cores); KS is a sealed arm, so F1 keeps the seal's rules for clocks and logs (section 8) | G8 | `E`; G6 green (a red G6 skips F1, F2, GC, B, H, C1, C2, D1, D2, section 9.1) |
| `F2` | every | one browser | G8 for RT, the unoptimised RT run, the pairwise distances | G8 | `F1` |
| `G` | every | one Node process | GATE/Node | G10a | `E` |
| `GC` | every | one browser | GATE/Chromium; P10c probe | G10a | `E` |
| `A` | every | one Node process | TRACE/Node, VALUES | | G10a on GATE/Node |
| `B` | every | one browser | TRACE/Chromium, KS | | G10a on GATE/Chromium, `F1` |
| `H` | every | one browser per trial | COLD | G9 | G10a on GATE/Chromium, `F1`, `F2` |
| `C1` | every | one browser | ORT/score; then `timing/beside.mjs` | | G10a on GATE/Chromium, `F1` |
| `C2` | every | one browser | ORT/step | | G10a on GATE/Chromium, `F1` |
| `D1` | every | one browser | RT/score | | G10a on GATE/Chromium, `F2` |
| `D2` | every | one browser | RT/step | | G10a on GATE/Chromium, `F2` |
| `final` | after session 3 | Node | cross-session equality, G10b, the comparers' group outputs, the results; packs session 3 | G10b | sessions 1 to 3 complete |

G11 runs before and after every part (`gates/g11.mjs --part <p> --when before|after`). G1's record stage runs after every
part that writes producer or arm records.

### 2.7 The shared libraries' exports

Every shared file's exports, with argument and return types. Types: `str`, `int`, `num`, `bool`, `bytes` (`Uint8Array`),
`hex` (64 lowercase hex digits), `?` (the value or `null`). A name not listed here is private to its file.

**`lib/names.mjs`** (A1, **U**). Each table is a frozen array of frozen objects with exactly these fields:

| export | element fields |
|---|---|
| `CORES` | `{name, sheet, family, q, atoms, floats, bytes, gated: bool, pinned: bool, rule: str, row: int}` (`row` 1 to 27, section 2.1) |
| `SEQS` | `{name, sheet, steps, reset: int?, rule: str}` (section 2.2) |
| `PRODUCERS` | `{id, dir, klass: 'bit', host: 'node'|'chromium'|'native'|'blind', engineKey, hasReset: bool, refusalBy: 'why'|'nonfinite'|'record'}` (section 2.3) |
| `EQ_ORDER` | `{1: [ids], 2: [ids], 3: [ids]}` for Node and `EQ_ORDER_PAGE` the same for the page (section 2.3) |
| `ENGINE_KEYS` | `{key, file, where: 'repo'|'scratch'|'blind', sha256: hex?, bytes: int?}` (section 2.4; `sha256` null when taken at the build) |
| `ARMS` | `{id, adapter, host, regimes: [str], klass: 'bit'|'tol'}` (section 2.5) |
| `CELLS` | `{name, group, part, rule: int|'G10', a: {arm, core, regime}, b: {arm, core, regime}?, sealed: bool, kind: 'cell'|'gate'|'cold'}` (section 2.6; `b` null for GATE cells) |
| `GROUPS` | `{name, rule: int|'G10', host, cells: [names], sealed: bool}`; `sealed` true for KS and COLD |
| `PARTS` | `{name, sessions: [int]|'once'|'final', process: 'shell'|'node'|'browser'|'browser-per-trial', cells: [names], gates: [str], deps: [{part?, gate?, scope: 'session'|'s1'}]}` in run order (section 2.6) |
| `GATE_CORES_G7` | the ten core names of G7 |
| `GRAPH_CORES`, `DENSE_CORES` | the seven graph cores and the four dense cores |
| `SHEET_MAP` | `{<instrument name>: <sheet name>}` for cores and sequences |

Functions: `layout(q: int, atoms: int) -> [{k, name, block, rows, cols, offset, n}]` (offsets in floats); `nfloats(q, atoms)
-> int`; `cell(name: str) -> CELLS element` (throws on an unknown name); `core(name)`, `seq(name)`, `producer(id)`,
`part(name)` alike.

**`lib/sha.mjs`** (A1, **U**): `sha256hex(b: bytes | ArrayBuffer) -> Promise<hex>`.

**`lib/paths.mjs`** (E): `S() -> str` (throws when `GW_INFER1_SCRATCH` is unset); `run(session: int) -> str` (`$S/runs/s<n>`);
`sealed(session) -> str` (`$RUN/sealed`); `record(out: str) -> str` (the absolute `$R`); `repo() -> str` (the worktree
root, from `git rev-parse --show-toplevel`); `rel(p: str) -> str` (`$S/...` or a repository-relative path; throws on any
other absolute path); `eqFile(session, producerDir, core, seq, ext) -> str`; `g8File(session, arm, core, graph, name)
-> str`; `timingFile(session, part, attempt, kind: 'raw'|'side', sealed: bool) -> str`; `partFile(out, part, attempt,
who: 'program'|'run') -> str`; `gateFile(out, gate, part?, when?) -> str`.

A page imports, of the shared files, only `lib/sha.mjs`, `lib/names.mjs` and `timing/core.mjs`.

**`lib/guard.mjs`** (E): `assertAllowed(spec) -> void`, throws `Error('guard: <reason>')`; `state() -> {open: bool,
commit: str?, coresListed: bool, reason: str}`; `timedRecord() -> bool` (true only when open; producers write `seconds`
only then, section 3.3). `spec` in section 12.

**`lib/gate.mjs`** (E): `gate({name: str, session: int, part: str?, when: str?, out: str}) -> g` with `g.row(id: str, ok:
bool, what: str) -> void` (prints `G<n> row:` or `G<n> RED row:` and keeps the row); `g.sector(plant: str, what: str,
count: int) -> void`; `g.plant(plant: str, convicted: bool, extra?: object) -> void`; `g.entry(obj) -> void` (G8's
per-(arm, core, graph) entries, kept under `entries`); `g.set(key: str, value) -> void` (extra top-level keys, such as
G0's `commit`); `g.error(e: Error) -> never` (writes the JSON with `error`, exit 2); `g.finish() -> never` (writes the
JSON of section 9.0, prints the last line, exits 0 or 1). `g.quiet(true)` makes `row` keep but not print (G9 and G10b
over sealed lines print only the counts `finish` adds).

**`lib/plant.mjs`** (E): `copy({plant: str, session: int, files: [str] | 'tree', edits: [{file: str, find: str,
replace: str}]}) -> Promise<str>` (the absolute copy root `$RUN/plants/<plant>/`; `files` are paths relative to
`engine/kernel/gw_infer1/`, or `'tree'` for the whole directory; throws, and the caller exits 2, when a `find` matches no
place or more than one); `copyFile({plant, session, src: str, name: str}) -> Promise<str>` (a data file such as a core,
returned path); `flipBit(path: str, byte: int, bit: int) -> Promise<void>`.

**`lib/tie.mjs`** (D1, Node only: `digest_ok` is decided in Node): `expected({session: int, core, seq, variant: 'pass'|'P2-doubled'|'P14'|'P10b',
arm: str, regime: str, dev: {dir: str}?}) -> Promise<{kind, steps: int, sha256: hex?, trueFile: str?, t1: num?}>` (the
record of section 7.6; with `dev`, `E` is the pin file `<dir>/<core>/<seq>.logits` of section 12, never an equality
file); `check(expected, {written: int, sha256: hex, logits: bytes?}) -> {digest_ok: bool, tie: str, tie_distance:
num?}`; `cold({session, arm, dev?}) -> Promise<expected>`.

**`lib/procfs.mjs`** (D1): `steal() -> int`; `processor(pid: int | 'self') -> int`; `startTicks(pid) -> int`;
`key(pid) -> [int, int]`; `loadavg() -> {one: num, five: num, fifteen: num}`; `cpuModel() -> str`; `allowed(pid) ->
str` (`Cpus_allowed_list`); `descendants(pid) -> [{pid, comm, cmdline}]`; `pidMax() -> int`.

**`lib/readcells.mjs`** (E): `readCells({record: str, rule: int, withSealedCounts: bool = true}) -> {cells: [{cell,
sealed: bool, read: bool | null, reason: str?, sessions: [{session, part, attempt}]}], read: [str], unread: [{cell,
reason}], sealedGroups: [{group, open: int, void: int}], readCount: int}`. It reads `s<n>/parts/*.json` (`loaded`,
`status`), `s<n>/gates/g8.*.json` entries, the unsealed raw files' `digest_ok` and, with `withSealedCounts`,
`final/g10b.sealed.json`; it never opens `sealed/`. Reasons are the stake's words: "G8 red", "a pass's digest", "voided
twice by load", "stopped by the hour bound", "did not load the graph". A sealed cell is unread with its reason when an
open reason holds (its part, G8, the load, the hour bound, a graph or file not loaded); otherwise its `read` is `null`:
whether a digest voided it is known only as the group's count. `readCount` is the unsealed cells read plus, for each
sealed group of the rule, `open - void`; a rule has "no cell read" exactly when `readCount` is 0. `gates/g10.mjs b`
calls it with `withSealedCounts: false` to learn which sealed cells are open to a read, then writes the counts.

**`timing/seal.mjs`**: `openLines({session: int, part: str, attempt: int}) -> {write(raw: object, side: object) ->
void, close() -> Promise<void>}`. `raw` and `side` are plain objects (section 3.6), serialised by the writer as one JSON
line each; the writer routes by `cell(raw.cell).sealed`: a sealed cell's lines go to `$RUN/sealed/timing/`; an unsealed
cell's raw line goes to `$R/timing/` and its side line to `$R/timing/` with the fields section 8 strips in parts B and H,
the whole side line also to `$RUN/sealed/timing/`.

## 3. File formats

### 3.1 Core and sequence files

Core: f32 little-endian, the 76 tensors of sheet §3 in order, no header, `4 nfloats` bytes. Sequence: raw bytes, one
per step, the reset not marked in the file. Reset file: ASCII decimal step, one LF. `$S/data/cores.sha256`: `sha256sum`
format (64 lowercase hex, two spaces, bare file name, LF), sorted by name in byte order, every `.core`, `.seq`,
`.reset`. `$S/data/cores.counts.json`: `{"ZEROS": {"set_pos_zero": <n>, "set_neg_zero": <n>}}` (the sheet's two counts,
over every tensor and element whatever the entry was).

### 3.2 The logits file

`<prefix>.logits`: for every written step in step order, its 256 logits, f32 little-endian, 1,024 bytes a step. K-S,
K-J, H-R, B-JS and their page twins write nothing for a refused step. R-N and R-W write every step (lib.rs does not
refuse; non-finite values stay in the file).

### 3.3 The producer record `<prefix>.json`

One JSON object, keys in this order:

```
{"producer": "K-S", "core": "HOT", "seq": "T7", "session": 1,
 "steps": 256, "reset_step": 173 | null,
 "written": 214,
 "refused": [131, 132, ..., 172] | null,          // null for R-N, R-W, R-W/C (they do not refuse)
 "why": {"131": 5, "132": 4, ...} | null,         // the kernel's and gwrun's why codes; null for B-JS, R-N, R-W
 "first_refused": 131 | null,
 "logits_sha256": "<hex>", "logits_bytes": 219136,
 "inputs": [{"role": "module|binary|core|seq|reset|glue|graph|dense", "key": "<engine key>", "sha256": "<hex>", "bytes": <n>}],
 "host": "node|chromium|native", "page_sha256": "<hex>" | null,    // page producers: the page's own digest (G6)
 "seconds": <number> | null}                      // informational; never read by a rule
```

`seconds` is the producer's own wall time of the run, written only when the guard is open (`guard.timedRecord()`,
section 12); while it is closed every producer writes `"seconds": null`, so no development record logs a time of any
engine (stake §18 item 2). `gwrun` writes `null` always; H-R's time is the wall time `equality.mjs` measures around the
child process, kept only in the part record's `first_run` (section 7.5) and only when the guard is open. `refused[]` and
the keys of `why` are sequence steps (section 2.2), never record indices or segment-local steps.

`inputs` holds the digest of the bytes the producer actually opened (a page producer: the bytes it fetched, digested in
the page). B-JS's own `.json` (sheet §7) is kept as written beside the instrument's wrapper record
`<prefix>.bjs.json`, which `equality.mjs` writes in the form above (`why` null) from it and from its own sha256 of
`eval.mjs`, the core and the sequence.

### 3.4 The normalised file (stake §6) — `normalise.mjs`

`<prefix>.norm.logits` and `<prefix>.norm.json`:

```
{"producer", "core", "seq", "session",
 "segments": [{"start": 0, "end": 173, "refusal": 131 | null}, {"start": 173, "end": 256, "refusal": null}],
 "norm_steps": 214, "norm_sha256": "<hex>", "norm_bytes": 219136,
 "map": [[0, 0, 131], [131, 173, 83]],            // [record index, sequence step, count]: record r maps to step
 "anomalies": []}                                 // e.g. a K-S refusal whose why is not 5, a step with why 4 not after a 5
```

Segments split at the reset step. In a segment, the refusal step is read per producer as in section 2.3. The
normalised file holds, in step order, the logits of every step of each segment before its refusal step (all of the
segment when it has none). For producers that write nothing at a refused step this is the written file whenever the
record is consistent; for R-N and R-W it drops the steps from the refusal step to the segment's end. `cmp.mjs`'s record
numbers are mapped back to sequence steps through `map` (stake §5: "every index ... is a step index").

### 3.5 The equality tables (rules 1 and 2) — `equality.mjs`

Committed, under `$R/eq/`:

- `records.tsv`: `session producer core seq steps written first_refused refusals(seg:step,...) why_counts logits_sha256 norm_steps norm_sha256 anomalies`.
- `rule1.tsv` (every pair of the session's rule 1 producers, every core and sequence; 10 pairs a run, 15 in session 3)
  and `rule2.tsv` (pairs `K-S/C:K-S`, `K-J/C:K-J`, `R-W/C:R-W`):
  `session core seq a b refusal_a refusal_b norm_steps_a norm_steps_b sha_a sha_b inst_logits inst_bits blind_logits blind_bits comparers verdict`.
  `refusal_x` is `seg0:131,seg1:-`. `comparers` is `EXACT`, `BOTH-REFUSE` (unequal lengths, both errored), or `DIFFER`
  (G4 red). `verdict` is `EQUAL`, `DIFFERS` (bits) or `DIFFERS-REFUSAL` (unequal refusal steps).
- `differs.tsv`: every differing logit of rule 1's pairs and of rule 2's pairs: `rule session core seq a b step index
  a_hex b_hex`; `step` is the sequence step; a `DIFFERS-REFUSAL` pair has one row with `step` the first unequal refusal
  step and `index`, `a_hex`, `b_hex` as `-`.
- `counts.tsv`: `rule session core a b logits bits`, differing logits and bits per core and per producer pair, for rule 1
  and rule 2 alike. `score.mjs` prints both files' rows of a rule with that rule's DIFFERS (stake §6, rules 1 and 2).
- `rerun.tsv` (only after a DIFFERS, section 9.1): `rule session producer core seq norm_sha_first norm_sha_rerun
  bytes_equal repeats`.
- `sessions.tsv` (written by `final`): `producer core seq norm_sha_s1 norm_sha_s2 norm_sha_s3 bytes_equal`.

Comparer outputs per pair (`cmp.mjs logits` and the blind `cmp.mjs logits`, the sheet §8 schema) stay in
`$RUN/cmp/rule1/<core>/<seq>/<a>__<b>.{inst,blind}.json` and are banked with the logits.

### 3.6 The raw timing file and the side file

Raw: `<part>.a<k>.raw.jsonl`, one object per pass, exactly the sheet's nine keys in this order and nothing else:

```
{"session":1,"cell":"TRACE/Node/S32","pair":"real","arm":"A","block":3,"pass":2,"warmup":false,"ms":812.345,"digest_ok":true}
```

Side: `<part>.a<k>.side.jsonl`, keyed by the same `(session, cell, pair, arm, block, pass)`:

```
{"session","cell","pair","arm","block","pass",
 "inst": "A|A2|A3|B|B2|P2-doubled|P14|P10b", "arm_id": "K-S|R-W|K-S/C|R-W/C|KS|ORT|RT",
 "core", "regime": "pass|window|score|step|cold", "seq": "T2|T5", "round": 1..6,
 "steps": 256, "logits_sha256": "<hex>", "tie": "E|E-plant|TRUE-bits|TRUE-distance|E-step0|TRUE-onebyte",
 "tie_distance": <number|null>, "digest_ok": true,
 "host": "node|chromium", "processor": 2, "processor_source": "self-after-pass|renderer-at-block-start|renderer-at-trial-start",
 "steal_before": <int>, "steal_after": <int>,
 "threads": 1, "simd": false, "pages": 126, "info_source": {"threads": "...", "simd": "...", "pages": "..."},
 "cpu_user_us": <int|null>, "cpu_system_us": <int|null>,      // Node: process.cpuUsage() delta, outside the window
 "t_start": <performance.now() at the pass start>,
 "trial": "<id>|null", "keys": {"browser": [pid, start], "renderers": [[pid, start], ...]} | null,   // part H
 "placement_ok": true}
```

The `ms` of a pass is `t1 - t0` of section 7.4. `warmup` lines carry `block` 0 (section 7.2).

**Absolute clocks in the parts that hold a sealed arm (F1, B, H).** Parts B and H interleave sealed and unsealed lines,
so any absolute clock on an unsealed line gives sealed durations by subtraction (the gap between two unsealed passes
holds the sealed ones). In those two parts the side line of an unsealed cell is written whole only under
`$RUN/sealed/timing/`; its committed copy in `$R/timing/` carries `t_start: null`, `keys: null`, `steal_before: null`,
`steal_after: null` and one added field `steal_delta` (`steal_after - steal_before` of that pass). Every other part's
committed side lines carry every field. `ms` of an unsealed pass is a duration of that pass alone and stays in the
committed raw line. Part F1 writes no timing line, and it runs KS: each KS run of G8 on T2 or T5 is one `forward` over
a window of 256 bytes on a rule 4 core, the unit rule 4 times, so the gap between two log lines around it is a sealed
time in another form (stake §7, "in every form"; "except the sealed arms' times, which go only to the seal"). F1
therefore keeps its page logs, its start and end times and KS's first-run time under `$RUN/sealed/` only (sections
6.1, 7.5, 7.8).

### 3.7 Gate output

`$R/gates/<gate>[.<part>][.<when>].json` (section 9.0) and the gate's standard output saved as `.out` beside it. No gate
output of parts F1, B and H holds a clock reading or a duration.

### 3.8 The committed lists — `provenance.mjs`, under `conformance/omega/gw_infer1_runs/lists/`

| file | written by | committed | content |
|---|---|---|---|
| `cores.sha256` | `provenance.mjs --cores` | alone, after the freeze, before any engine reads a core outside the four pinned (stake §4) | `$S/data/cores.sha256` copied |
| `cores.tsv` | same | same commit | `name sheet family q atoms floats bytes sha256` and the ZEROS counts |
| `build.tsv` | `provenance.mjs --build` | after the build, before session 1 | `kind key file bytes sha256 note`; `kind` in `engine glue binary graph dense blind`; `file` relative to `$S` or the repository |
| `tools.tsv` | same | same | `tool version command`: node, chromium (from `browser.version()`), rustc `+1.95.0`, cargo, wasm-tools, wasm-bindgen, wasm-opt, npm `binaryen`, onnxruntime-web, onnxruntime-node, playwright, tar |
| `rten_build.txt` | `build_rten.sh` | same | both digests (the `wasm-bindgen` output and the optimised file), the optimiser's output whole, its command line as run |
| `sizes.tsv` | `provenance.mjs --build` | same | per arm and core: engine bytes, glue bytes, weights file bytes, the sum (stake §3, KBENCH-1's M1 count) |

## 4. The arm adapter interface (every `arms/*.mjs`, **U**)

An adapter is a pure ES module. It never fetches, never reads a file and never imports a URL. The host hands it bytes
(and, where a runtime imports a module of its own, a URL that the host built and the fetch log will show).

```js
export const meta = {
  id: 'K-S',                      // or 'K-J', 'R-W', 'KS', 'ORT', 'RT', 'NEUTRAL'
  klass: 'bit' | 'tol',
  regimes: ['pass'] | ['window'] | ['score', 'step'],
  refuses: true | false,          // K-S, K-J true; R-W false; tolerance arms false
};

export async function create(opts) -> inst
// opts = {
//   id:    'K-S' | 'K-J' | 'R-W' | 'KS' | 'ORT' | 'RT' | 'NEUTRAL',  // the arm this instance is; kernel_host.mjs serves
//                                             //  K-S and K-J and sets inst.id from it (meta.id is the module's default)
//   source_core: {name, sha256},              // every arm: the core the bytes come from (for ORT, RT, KS the core the
//                                             //  graph or dense file was written from); the guard reads it (section 12)
//   wasm:  Uint8Array | WebAssembly.Module,   // the arm's module bytes (K-S/K-J: gw.wasm or kernel.wasm; R-W; KS engine.wasm;
//                                             //  ORT ort-wasm-simd-threaded.wasm; RT rten_bg.wasm)
//   glue:  module namespace | null,           // KS: engine.js; ORT: ort.wasm.min.mjs; RT: rten.js -- imported by the host,
//                                             //  one import per instance under a distinct URL (section 6.5)
//   runtimeUrls: {mjs: url} | null,           // ORT only: ort-wasm-simd-threaded.mjs, which ORT imports itself
//   core:  {name, q, atoms, bytes: Uint8Array} | null,   // bit-class arms
//   graph: Uint8Array | null,                 // ORT, RT: the .onnx bytes of the regime's graph
//   dense: ArrayBuffer | null,                // KS: the safetensors bytes
//   regime: 'pass' | 'window' | 'score' | 'step',
//   threads: 1                                // ORT only; 2 only in timing/beside.mjs
// }
```

`inst` methods (each returns a value or a Promise; callers `await` only when the return is a thenable, section 7.4):

| method | returns | K-S, K-J | R-W | KS | ORT, RT `score` | ORT, RT `step` |
|---|---|---|---|---|---|---|
| `info()` | `{threads, simd, pages, info_source}` | 1; false (from the build table); `memory.buffer.byteLength / 65536` | 1; false; from memory | 1; true (build table); `exports.memory` | realised `env.wasm.numThreads` and `env.wasm.simd` after create (ORT); RT 1 and true from the build table; pages from the module memory where the glue exposes it, else `null` with the reason | as score |
| `reset()` | | `gw_reset()` | `reset()` export | no state (no-op) | no state | drops the held cache (past length 0) |
| `step(byte)` | `{ok: true, logits: Float32Array(256)}` or `{ok: false, why}` | `gw_step`; on 0 reads `gw_why` | `step` export, always ok | throws | throws | one with-past run; always ok |
| `pass(seq, {resetAt = null, out, offset = 0})` | `{steps, written, refused: [{step, why}]}` | reset, then every byte; `gw_reset` before step `resetAt`; each ok step's 1,024 bytes copied into `out` at `offset + written * 1024` | the same, never refusing | `resetAt` must be null; `setBytes(seq)`, `forward()`, rows `0 .. seq.length - 1` copied | one batch run on `seq` (with `resetAt`, two runs, one per segment) | reset, then one run per byte |
| `first(byte)` | `Float32Array(256)` | `gw_reset`, one `gw_step` | `reset`, one `step` | `setBytes([byte])`, `forward()`, row 0 | batch graph, T = 1 | not used |
| `states()` | `Float32Array(13 * 192)` | `gw_state(0 .. 12)` of the last step | throws | throws | throws | throws |
| `dispose()` | | drops the instance | drops | drops | releases the session | releases |

Rules for every adapter:

- `create` does all compiling, instantiating, core writing (`gw_core_base`, `gw_core(q, atoms)`; R-W `core_buf`, `init`),
  `createEngine`, session creation or `new Model`. A `create` that is refused (for example `gw_core` returning 0) throws
  `Error('refused: why <n>')`; a caller recovers `n` with `/^refused: why (\d+)$/` on `e.message`, and any other
  message is an error of the run.
- `pass` and `step` count steps in sequence order from 0 through a reset; `refused[].step` is that sequence step.
- `pass` writes only into `out` (a `Uint8Array` the caller sized: `steps * 1024`; 512, 358, 264 steps for the G10
  plants). It allocates nothing that outlives the call except what the runtime itself holds. The copy of each step's
  logits happens inside `pass` (inside the timed window).
- ORT and RT `step`: the adapter holds the present key and value tensors returned by run `t` and passes them as the past
  inputs of run `t + 1`; tensors of run `t` are released during run `t + 1`; the last run's after `pass` returns
  (outside the window, by `inst.release()`, called by the host after `t1`). RT frees every `Tensor` it creates.
- Graph optimisation, execution mode and every other runtime option stay at the runtime's default, except ORT's
  `numThreads = 1`, `proxy = false`, `simd = true`, `executionProviders = ['wasm']`, `wasmBinary = opts.wasm` and
  `wasmPaths = {mjs: opts.runtimeUrls.mjs}`.
- **The two ONNX graphs** (C1 writes both graphs and both adapters; the names are fixed here so that G8 and the
  timing hosts read them alike):
  - batch: input `tokens` int64 `[T]` (T from 1 to 256), output `logits` f32 `[T, 256]`; positions `0 .. T-1` inside
    the graph.
  - with-past: inputs `token` int64 `[1]`, `pos` int64 `[1]`, `past_k_<l>` and `past_v_<l>` f32 `[P, 192]` for
    `l = 0 .. 5` (P from 0 to 255; P = 0 at a reset); outputs `logits` f32 `[256]`, `present_k_<l>`, `present_v_<l>`
    `[P + 1, 192]`. RT passes int64 inputs as `Int32Array` (rten maps INT64 to Int32).
  - ORT: int64 inputs are `new ort.Tensor('int64', BigInt64Array.from(...), dims)`; f32 inputs `new ort.Tensor('float32',
    Float32Array, dims)`; outputs read by name from the result of `session.run(feeds)`.
  - RT, from the build's `rten.d.ts` (glue built `--target web`): before the first `new Model`, the adapter calls the
    glue's `initSync({module: opts.wasm})` (or awaits its default export `init`) with the module bytes; `new
    Model(graphBytes)`; node ids by `model.findNode(name)` for each input and output name above (an `undefined` id is a
    load failure: `create` throws); `model.run(Uint32Array inputIds, Tensor[] inputs, Uint32Array outputIds) ->
    Tensor[]`; inputs by `Tensor.intTensor(Uint32Array shape, Int32Array data)` and `Tensor.floatTensor(Uint32Array
    shape, Float32Array data)`; outputs read by `tensor.floatData()`; every `Tensor` freed (`free()`) once read.
  - opset 20; `Gelu` with `approximate = "tanh"`; every operator as stake §3 lists.
- KS: `create` calls `glue.createEngine(opts.wasm, opts.dense)` unchanged; the adapter never touches `engine.js`'s or
  `engine.wasm`'s bytes.
- `arms/neutral.mjs` exports the same shape: `meta.id = 'NEUTRAL'`; `pass(seq, {out})` calls `run(200000000)` once and
  writes its i32 result's 4 bytes into `out`; `info()` 1, false, pages of its memory (none: 0).

## 5. Node producers, `gwrun`, R-N

### 5.1 `node/produce.mjs` (K-S, K-J, R-W in Node)

```
node node/produce.mjs --arm K-S|K-J|R-W --session <n> --out <dir>
     [--cores <NAME,...>|all] [--seqs <T,...>|all] [--wasm <file>]      # --wasm only for plant P1's copy
     [--states <step> | --states-all]                                   # with exactly one core and one seq; K-S, K-J
     [--first-run-only]                                                 # part E's hour-bound sweep
```

Defaults: every core in table order, every sequence `T1 .. T7`, the engine file of section 2.4. One instance per core
(`create` with `opts.id` the arm); `gw_core` (or `init`) once; each sequence starts with a reset. Writes
`<dir>/<CORE>/<SEQ>.logits` and `.json` (section 3.3). With `--states s` the run goes step by step through `inst.step`,
calls `inst.states()` right after step `s`, and runs on to the sequence's end, so its `.logits` and `.json` equal a
run without the flag; it also writes `<dir>/<CORE>/<SEQ>.states.<s>` (13 x 192 f32 LE; nothing and
`"states_written": false` in the `.json` when step `s` was refused). With `--states-all` it does the same after every
step and writes `<dir>/<CORE>/<SEQ>.states` (13 x 192 f32 LE a step, written steps only; used by G2's sector, section
9.5). Prints one line per run: `K-S S32 T1 steps 256 written 256 refused - sha256 <hex>`. Exit 0, or 2 on an error. A
refused `gw_core` (`create` throws `refused: why <n>`) is a record with every step refused and `why` `n` for each, not
an error. `seconds` is null while the guard is closed (section 3.3). `--first-run-only` runs the first core and
sequence of its list only and is refused by the guard while it is closed (it exists to take a time).

### 5.2 `node/rn.mjs` (R-N)

```
node node/rn.mjs --session <n> --out <dir> [--cores ...|all] [--seqs ...|all] [--first-run-only]
```

Runs `$S/target/ratchet/release/trace <core> <q> <atoms> <seqfile> <n> <out.f32>` (RATCHET's own command line). A
sequence with a reset runs as two processes: the first on the sequence file with `n = reset`; the second on a tail file
`$RUN/rn_tail/<SEQ>.tail` holding the bytes from the reset on, with `n = steps - reset`; the two outputs concatenated
in that order. Record (section 3.3, `refused` null, `why` null) plus
`"processes": [{"argv": [...relative...], "steps": <n>, "stderr": "<trace's line>"}]` and
`"split": {"reset_step": 173, "tail_sha256": "<hex>", "tail_equals_seq_from_reset": true}` (G5's R-N rows). The time
`trace` prints on standard error is kept in `processes[].stderr` (R-N's time, reported beside, stake §3) only while the
guard is open; while it is closed `rn.mjs` discards that line, writes `"stderr": null` and `"seconds": null`, and prints
no time.

### 5.3 `gwrun` (H-R), `engine/crates/holon-kernel-ref/examples/gwrun.rs`

Built only by name: `cd engine && RUSTC_WRAPPER= CARGO_TARGET_DIR=$S/target CARGO_BUILD_JOBS=4 CARGO_INCREMENTAL=0 nice
-n 19 cargo +1.95.0 build --release -p holon-kernel-ref --example gwrun` (and the same with `--example pingw` for G2).

```
gwrun <core file> <q> <atoms> <sequence file> [<reset file>] <output prefix>
```

Five or six positional arguments, in the stake's order (stake §3); with six, the fifth is the reset file. It uses only
`holon_kernel_ref::goldworm::Gw` (`Gw::new`, `core`, `reset`, `step`, `why`) over the vendored `trace_engine`, which it
does not change. It reads the core and the sequence, calls `core(q, atoms, floats)`, then for every step `t`: `reset()`
before the reset step, `step(byte)`: `Ok(logits)` appends 1,024 bytes; `Err(why)` records `t` and `why`. Writes
`<prefix>.logits` and `<prefix>.json`: section 3.3's object with `"producer": "H-R"`, `"host": "native"`, and `inputs`
holding the sha256 of the core and sequence bytes it read and of its own binary (`std::env::current_exe()`, read
back), and `"seconds": null`. Prints one line like `produce.mjs`. Exit 0, or 2 on an argument or IO error. No timing is
taken. `gwrun` does not make directories: `equality.mjs` (and `gates/g2.mjs`) create `<dir>/<CORE>/` before the call.
It has no first-run mode; part E's estimate for H-R is the wall time `equality.mjs` takes around its first `gwrun` call
(section 7.8).

### 5.4 B-JS (the blind evaluator) as a producer

`equality.mjs` runs `node conformance/omega/gw_infer1_blind/eval.mjs --core <$S/blind/gen/<sheet>.core> --q <q> --atoms
<atoms> --seq <$S/blind/gen/<sheet>.seq> [--reset <...>.reset] --out <$RUN/eq/B-JS/<CORE>/<SEQ>>` (sheet §7), on the
blind author's own generator's files (`$S/blind/gen/`, written by `node gen.mjs --out $S/blind/gen --skeleton <file>`,
equal to the instrument's after G3), then writes the wrapper record (section 3.3).

### 5.5 Who launches the producers

`equality.mjs` (A2) launches every Node and native producer of parts E and J1 to J3, one child process per producer and
core list, in the session's order of section 2.3, with the argv of section 11.1: `produce.mjs` once per Node producer
(all cores, all sequences), `rn.mjs` once, `gwrun` once per core and sequence, B-JS's `eval.mjs` once per core and
sequence. It creates every `$RUN/eq/<PRODUCER_DIR>/<CORE>/` directory first. `equality_page.mjs` (B) drives the page
producers. `run.sh` launches `equality.mjs` and `equality_page.mjs`, never a producer itself.

## 6. The page

### 6.1 `page/server.mjs`

```
taskset -c 0,1 nice -n 19 node page/server.mjs --root engine/kernel/gw_infer1 --routes <routes.json>
     --store <dir> --log <fetch.jsonl> --putlog <put.jsonl> [--port 0]
```

`--store` is always `$RUN` (the session's run directory), so a PUT path names the file where every reader looks for it
(section 6.4). `--log` and `--putlog` are `$RUN/page/<part>.a<k>.fetch.jsonl` and `.put.jsonl`, except in parts F1, B
and H, where they are `$RUN/sealed/page/<part>.a<k>.fetch.jsonl` and `.put.jsonl`: the fetch log's `t_ms` and the
`/steal` requests that bracket every pass and trial hold the sealed times to within the overhead, and in F1 the gaps
between a KS run's fetch and its PUT hold KS's window time (stake §7, "The seal", point 1). A program that needs a
fact from a sealed log (G6 does not: it reads part E's; G9 reads part H's; G1 reads the digests of the files F1
opened) reads it there and prints no `t_ms`. `routes.json` is one JSON object `{"<engine key>": "<path>"}` whose paths are either `$S/...` (resolved against
`GW_INFER1_SCRATCH`) or repository-relative (resolved against the worktree root); the server refuses any other form.

First line on standard output: `{"port": <n>}`. Routes:

| method, path | answer |
|---|---|
| `GET /page/*`, `/arms/*`, `/lib/*`, `/timing/core.mjs`, `/kernel_host.mjs` | the instrument's **U** files from `--root`; any other path under the root is 404 |
| `GET /f/<key>` | the file `routes.json` maps `<key>` to (section 2.4's keys; e.g. `/f/gw.wasm`, `/f/core/S32Z`, `/f/graph/S32.batch`, `/f/dense/S32Z`, `/f/ort/ort-wasm-simd-threaded.mjs`) |
| `GET /steal` | `{"steal": <field 8 of /proc/stat's cpu line, integer>, "proc_stat_line": "<the line>"}` |
| `PUT /put?path=<relative path>` | writes the body to `--store/<path>` (refuses `..` and absolute paths); answers `{"sha256", "bytes"}` |

Every response carries `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`,
`Cross-Origin-Resource-Policy: same-origin`, `Cache-Control: no-store`, and the content type by extension
(`application/wasm`, `text/javascript` for `.js` and `.mjs`, `text/html`, `application/json`, else
`application/octet-stream`). The query string is ignored when resolving a path.

Fetch log, one JSON line per request: `{"n", "t_ms", "method", "path", "query", "trial", "inst", "status", "bytes"}`
(`trial` and `inst` from the query's `t=` and `i=`; `t_ms` is the server's `performance.now()`). Put log, one line per
PUT: `{"n", "path", "bytes", "page_sha256", "host_sha256"}`; `page_sha256` is the request header `X-Page-SHA256`,
`host_sha256` the server's digest of the bytes it received, taken before it writes them.

Plant markers (section 9.0; the committed server carries no plant code): `// PLANT-P10c` on the line that sets the
COEP header; `// PLANT-P9` on the line that sets `Cache-Control`. The marker `// PLANT-P6` is in `page/host.js`, on the
line that hands a buffer to the PUT after the page has taken its digest (section 9.11).

### 6.2 `page/driver.mjs` (Node, under `taskset -c 0,1 nice -n 19`)

```js
export async function startServer({routes, store, log, putlog, serverFile = 'page/server.mjs'}) -> {url, port, stop()}
export async function launch({mode = 'persistent' | 'contexts', profileDir, cacheDisabled = true, cpus = '2,3'})
       -> sess = {browser|context, page, cdp, profileDir}
export async function tree(sess) -> [{pid, start, comm, type: 'browser'|'renderer'|'gpu'|'utility'|'zygote'|'other', allowed}]
export async function place(sess, cpus = '2,3') -> {ok, rows}     // taskset -a -p -c 2,3 <pid> for every pid of the tree
export async function check(sess, cpus = '2,3') -> {ok, rows}     // reads Cpus_allowed_list of every pid; re-places any off 2,3 and reports it
export async function rendererProcessor(sess) -> {pid, start, processor}   // field 39 of /proc/<pid>/stat
export async function keys(sess) -> {browser: [pid, start], renderers: [[pid, start], ...]}
export async function call(sess, cmd) -> result                    // page.evaluate((c) => window.GW.run(c), cmd)
export async function close(sess)                                  // closes and deletes profileDir ("${dir:?}")
export function routesFor(names, lists, extra = {}) -> routes.json object
export async function writeRegime(out) -> void                      // the CLI mode below
```

`routesFor(names, lists, extra)`: `names` is the `lib/names.mjs` namespace; `lists` is `{cores: Map<file name, hex>,
build: [{kind, key, file, bytes, sha256}]}` as `provenance.mjs` reads `lists/cores.sha256` and `lists/build.tsv`;
`extra` is `{"<key>": "<path>"}` added as given (G8's plant files, keys `plant/<sha256>`, paths `$S/data/plants/...`).
It returns the object `routes.json` holds; a key in `extra` that is also in `lists` is an error.

CLI: `taskset -c 0,1 nice -n 19 node page/driver.mjs --regime --out $R/regime.json` launches one browser, reads
`browser.version()`, `crossOriginIsolated` and the tick through `config`, closes it, and writes `regime.json` (section
11) with Node's version, rustc's version line, the CPU model, the processor count, `/proc/stat`'s steal at that moment
and `pid_max`. `run.sh` runs it in `pre`, before G11.

- The tree is every descendant of the driver's own process whose command is the browser's; `type` from the command
  line's `--type=` (none: `browser`). A process key is `[pid, start]`, `start` = field 22 of `/proc/<pid>/stat`.
- `mode: 'persistent'`: `chromium.launchPersistentContext(profileDir, {headless: true})` on a new empty directory
  `$RUN/profiles/<id>`, one page. `mode: 'contexts'`: `chromium.launch()`, one context per call of `newTrialContext()`
  (plant P9b only).
- `cacheDisabled`: a CDP session on the page, `Network.enable`, then `Network.setCacheDisabled({cacheDisabled: true})`,
  before the first navigation.
- `place` runs once after launch; `check` runs at every block start (timed parts) and every trial start (part H).
- The driver never launches with arguments beyond Playwright's defaults.
- Playwright is the machine's own install, loaded from an ES module by `createRequire(import.meta.url)('playwright')`
  with `NODE_PATH` holding the global modules directory (`run.sh` exports `NODE_PATH=${NODE_PATH:-/usr/local/lib/
  node_modules_global}`; a bare `import 'playwright'` does not resolve there). Chromium is the one Playwright finds
  (`chromium.launch()` with no path); no browser is downloaded.

### 6.3 Page URL

`http://127.0.0.1:<port>/page/host.html?s=<session>&p=<part>[&t=<trial>]`. `host.js` refuses to run when
`crossOriginIsolated` is false, except in the P10c probe (`&probe=regime`), where it only measures.

### 6.4 The command protocol (driver to `window.GW.run(cmd)`)

Every command and result is JSON-serialisable; bulk logits never cross `page.evaluate`: the page PUTs them.

| op | command fields | result |
|---|---|---|
| `config` | | `{crossOriginIsolated, tick_ms, ua, hardwareConcurrency}`; `tick_ms` is the smallest positive difference of `performance.now()` over 100,000 consecutive reads |
| `load` | `inst`, `arm`, `adapter` (`/arms/kernel.mjs` ...), `files` (`{wasm, glue, mjs}` URLs, each with `?i=<inst>`), `core` (`{name, url, q, atoms}`), `graph` (URL), `dense` (URL), `regime`, `seqs` (`[{name, url, reset}]`) | `{ok, error, inputs: [{role, key, url, bytes, sha256}], info}`. The page fetches every URL, digests the bytes (`lib/sha.mjs`), imports glue under its own URL, calls `create`, keeps the instance under `inst` |
| `equality` | `inst`, `seq` (name), `put` (`eq/<PRODUCER_DIR>/<CORE>/<SEQ>`, relative to `--store` = `$RUN`, no extension) | `{steps, written, refused: [{step, why}], page_sha256, bytes}`; the page runs `pass`, digests `out.subarray(0, written * 1024)`, PUTs it to `<put>.logits` with `X-Page-SHA256`; the file lands at `$RUN/eq/K-S_C/<CORE>/<SEQ>.logits`, where `normalise.mjs` reads it; `equality_page.mjs` writes the `.json` beside it |
| `first` | `inst`, `byte`, `put` (for example `g8/ORT/S32Z/onebyte.1`) | `{steps: 1, page_sha256, bytes: 1024}`; the page runs `inst.first(byte)`, digests the 1,024 bytes and PUTs them to `<put>.logits` (G8's one-byte TRUE runs, stake §6 rule 7) |
| `run` | `inst`, `seq`, `put` | as `equality`, for G8's TRUE and plant runs of tolerance arms (`pass` on the window or the step regime), no time taken |
| `warmup` | `cell`, `insts` (in order), `seq`, `n` (3) | `{passes: [{inst, pass, ms, steps, written, sha256, steal_before, steal_after, t_start}]}` |
| `block` | `cell`, `pair`, `block`, `order` (instances, e.g. `["A","B","B","A"]`), `labels` (raw arms, e.g. `["A","B","B","A"]`), `variants` (per instance: `pass`, `P2-doubled`, `P14`, `P10b`), `seq` | `{passes: [...]}` as `warmup` |
| `cold` | `arm`, `adapter`, `files`, `core`/`graph`/`dense` URLs (each with `?t=<trial>`), `byte` | `{ms, steps: 1, sha256, inputs, info}`; the page PUTs the 1,024 bytes to `cold/<trial>.logits` (under `$RUN`) after `t1`; `timing/cold.mjs` ties the trial by reading that stored file through `lib/tie.mjs` (section 7.6) |
| `tick` | | `{tick_ms}` |
| `dispose` | `inst` | `{ok}` |

Inside `block` and `warmup` the page fetches `/steal` immediately before `t0` and after `t1` of each pass (outside the
window), digests each pass's `out` after `t1`, and returns. The driver reads the renderer's processor and
runs `check` before sending each `block`. `digest_ok` is decided in Node (`lib/tie.mjs`), never in the page.

### 6.5 Instances in a page

An instance is its own WebAssembly instance. K-S/C, R-W/C and KS make one per `create`. ORT's and RT's glue keep one
wasm instance per module record, so each ORT or RT instance imports its glue under its own URL
(`/f/ort/ort.wasm.min.mjs?i=B`, `?i=B2`) and, for ORT, its own `runtimeUrls.mjs` with the same `i=`. In part H every URL
also carries `t=<trial>`.

### 6.6 Where digests are taken (G6)

Page producers: the page digests the bytes it PUTs (`page_sha256` in the result and the header); the server digests
the bytes it received (`host_sha256` in the put log). `equality_page.mjs` writes the record's `logits_sha256` from the
stored file and `page_sha256` from the result. G6 reads the put log: one row per buffer, `page_sha256 == host_sha256`.

## 7. Timing

### 7.1 The unit and the clock

One pass (stake §7): for `pass` arms `reset` then 256 bytes of one sequence; for KS and the batch graphs one call over
the window of 256 bytes. Wall time by `performance.now()` in Node (`globalThis.performance`) and in the page. Node also
records `process.cpuUsage()` deltas taken immediately before `t0` and after `t1` (side file only, deciding nothing).

### 7.2 The block design (`timing/core.mjs`, **U**)

```js
export function schedule({kind: 'cell' | 'gate' | 'cold', session, seqs = null}) -> [{round, block, pair, order, labels, seq}]
// seqs: null in every staked run (T2 and T5 as below); a development run passes two names among T1 to T4
// (for example ['T2', 'T3']), which take T2's and T5's places, since the guard refuses T5 before the instrument commit
export function variantSteps(variant) -> 256 | 512 | 358 | 264
export async function timedPass(inst, variant, seqBytes, out) -> {ms, t_start, steps, written}
export async function warmup(insts, seqBytes, hooks) -> passes
export async function runBlock(spec, insts, seqs, hooks) -> passes   // hooks: {before(pass), after(pass)} outside the window
```

**Cells of rules 3 to 6 and 8** (`kind: 'cell'`). Instances A, A2, B, B2 in one process or page. Warm-up: 3 passes of
each instance, round robin `A, A2, B, B2` three times, on the first block's sequence, kept with `warmup: true`,
`block: 0`, `pass: 1 .. 3`, labelled pair `nullA` (arms `A`, `A2`) or `nullB` (arms `B`, `B2`). Then six rounds of three
blocks; blocks numbered 1 to 18 in order of running:

| block type | order (sessions 1, 3) | order (session 2) | pair | raw arms by position |
|---|---|---|---|---|
| R | A B B A | B A A B | `real` | A B B A / B A A B |
| NA | A A2 A2 A | same | `nullA` | A A2 A2 A |
| NB | B B2 B2 B | same | `nullB` | B B2 B2 B |

Round `r` runs the rotation `(r - 1) mod 3` of `[R, NA, NB]`: round 1 `R NA NB`, round 2 `NA NB R`, round 3 `NB R NA`,
then again. Block `b` runs on T2 when `b` is odd and T5 when even (session 3: T5 when odd, T2 when even). Each pair
gets 6 blocks, three on each sequence, and 12 timed passes of each of its instances. `pass` is the position in the
block, 1 to 4.

**GATE cells** (`kind: 'gate'`). Instances A, A2, A3, P2-doubled, P14, P10b; warm-up 3 passes each (pairs `nullA` for
A, A2; `nullB` arm `B2` for A3; `plant:<name>` arm `P` for each plant), round robin. Five block types, rotated
`(r - 1) mod 5` over six rounds (30 blocks), the sequence by block parity as above:

| block type | order | pair | raw arms by position |
|---|---|---|---|
| NA | A A2 A2 A | `nullA` | A A2 A2 A |
| NB | A A3 A3 A | `nullB` | B B2 B2 B (B = instance A's passes, B2 = A3's) |
| P2 | A P P A | `plant:P2-doubled` | A P P A |
| P14 | A P P A | `plant:P14` | A P P A |
| P10b | A P P A | `plant:P10b` | A P P A |

Session 2's reversal applies to real blocks only; GATE cells have none.

**Rule 7** (`kind: 'cold'`): the same three pairs and rotation over trials, 6 rounds x 3 blocks x 4 trials = 72
trials a cell, no warm-up, no trial discarded, every trial its own browser, every trial on T2's first byte (`0x41`).
In part H rounds run outermost and cells inside each round, in the order `COLDSTART/KS, /ORT, /RT, /RW` (session 2:
reversed).

**Cells within a part** (warm parts): one process or page per part. Phase W creates every instance of every cell in
table order and runs every warm-up; the hour bound is decided (7.8); phase R runs each cell's blocks, cell after cell
in table order. Instances are disposed at the end of the part.

### 7.3 The pass variants (plants of G10)

| variant | inside one timed window | steps written into `out` |
|---|---|---|
| `pass` | `inst.pass(seq, {out})` | 256 |
| `P2-doubled` | `inst.pass(seq, {out, offset: 0})`, then `inst.pass(seq, {out, offset: 256 * 1024})` (each resets) | 512 |
| `P14` | `inst.pass(seq, {out})`, then `inst.pass(seq.subarray(0, 102), {out, offset: 256 * 1024})` | 358 |
| `P10b` | as P14 with the first 8 bytes | 264 |

### 7.4 The timed window

```
hooks.before()        // outside: steal read (Node /proc/stat; page GET /steal), cpuUsage (Node)
t0 = performance.now()
r = inst.pass(...)    // reset, every step, the copy of every step's logits into out (or the window call and its copy)
if (r && typeof r.then === 'function') r = await r
t1 = performance.now()
inst.release?.()      // ORT/RT step: the last run's tensors
hooks.after()         // outside: steal read, cpuUsage, processor (Node: field 39 of /proc/self/stat), sha256 of out
```

Inside: the reset, the steps or the window call, the copy of each step's logits. Outside: digests, file writes, steal
and processor reads, `cpuUsage`, the tie check, every line written. For a cold trial (`timing/cold.mjs`): `t0` is taken
in the page immediately before the host's first `fetch` of the arm's first file; inside are every fetch of the arm's
files, every glue import, `create`, and `first(0x41)` with the copy of its 1,024 bytes; `t1` after the copy. The
browser launch, the page's own load and the import of every arm's adapter module (all five: `arms/kernel.mjs` with
`kernel_host.mjs`, `arms/rw.mjs`, `arms/ks.mjs`, `arms/ort.mjs`, `arms/rt.mjs`, in that order, whatever the trial's
arm) are before `t0`, so the part outside the window is the same bytes for every arm. `cold.mjs` sends the trial's
`cold` command only after the page reports the five adapters loaded.

### 7.5 What a part writes

For each pass one raw line and one side line (section 3.6), every line through `timing/seal.mjs`'s `openLines` (section
2.7), which writes an unsealed cell's lines to `$R/timing/<part>.a<k>.{raw,side}.jsonl` and a sealed cell's under
`$RUN/sealed/timing/` (section 8).

Each part attempt has two record files with one writer each:

- `$R/parts/<part>.a<k>.json`, written by the part's program only:

```
{"part", "session", "attempt", "program",
 "hour": {"estimate_s": <number|null>, "verdict": "within the bound" | "stopped by the hour bound"},  // estimate null when the part holds a sealed arm (F1, B, H)
 "first_run": [{"what": "<producer or arm and graph>", "seconds": <number>}] | null,   // E, J, F: the first-run sweep (F1: ORT's lines only, KS's go to sealed/hour/F1.json); H: the ORT and RT probes; null in B and the warm parts
 "warmup_medians": [{"cell", "inst", "ms": <number>}] | null,                          // warm parts, unsealed cells only; null in B's KS cells and in H
 "status": "complete" | "stopped-hour" | "error",
 "regime": {"node", "chromium", "crossOriginIsolated", "tick_ms", "placement": [...], "server_cpus": "0,1"},
 "cells": [{"cell", "loaded": true, "status": "read" | "unread", "reason": "..."}],      // timed parts
 "runs": [{"producer" | "arm", "core", "seq" | "graph", "ok": true, "record": "<rel path>"}],   // E, J, F: one per run
 "producers": [{"id", "built": true, "ran": true, "reason": "..."}],                    // E, J: rule 1's "could not be built or run"
 "arms": [{"cell", "inst", "arm_id", "info": {...}}]}
```

- `$R/parts/<part>.a<k>.run.json`, written by `run.sh` only, before the program starts and completed after it exits:

```
{"part", "session", "attempt", "argv", "exit": <int|null>,
 "start_iso", "end_iso",                       // null for parts F1, B and H; their values go to $RUN/sealed/run/<part>.a<k>.json
 "load_before", "load_after", "cpu_model",
 "disk": {"free_bytes", "need_bytes", "probe_bytes", "probe_ok"},
 "status": "complete" | "stopped-hour" | "void-load" | "red-dependency" | "error" | "differs"}
```

A part's status is the `.run.json`'s; `lib/readcells.mjs` and `score.mjs` read both files. No committed file of parts
F1, B and H holds an absolute clock: `start_iso`, `end_iso`, side lines' `t_start`, process keys and raw steal counters
go only under `$RUN/sealed/` (section 3.6). `run.sh` prints no clock reading and no duration for those three parts, on
standard output or in any log it keeps outside `sealed/`.

### 7.6 The tie of a pass to its work (`lib/tie.mjs`)

`E(core, seq)` is this session's K-S normalised equality file `$RUN/eq/K-S/<core>/<seq>.norm.logits` with its
`norm_sha256` and `norm_steps` (the timed cores and T2, T5 have no refusal).

| pass | `digest_ok` is true when |
|---|---|
| bit-class `pass` (K-S, R-W, K-S/C, R-W/C) | `written == norm_steps` and `sha256(out) == norm_sha256` of `E` |
| `P2-doubled` | 512 steps and the sha256 of `E || E` |
| `P14` | 358 steps and the sha256 of `E || E[steps 0 .. 101]` |
| `P10b` | 264 steps and the sha256 of `E || E[steps 0 .. 7]` |
| KS `window`, ORT and RT `score`/`step` | that arm's TRUE logits for that core, graph and sequence from G8 of this session (`$RUN/g8/<ARM>/<CORE>/<graph>/tie.json`): when its twice-run distance `t1` is 0, the sha256 equals the TRUE sha256; otherwise 256 steps and `d(pass, TRUE1) <= t1` (the distance written to `tie_distance`) |
| cold K-S/C, R-W/C | sha256 of the 1,024 bytes equals the sha256 of the first 1,024 bytes of `E(S32Z, T2)` |
| cold KS, ORT, RT | within that arm's one-byte twice-run distance of its one-byte TRUE run (`$RUN/g8/<ARM>/S32Z/onebyte.json`); at distance 0, equal sha256 |

The cold ties read the trial's stored `$RUN/cold/<trial>.logits` (section 6.4). The plant records are built from `E`
before the part runs, from `E` alone. In a development run (section 12) `lib/tie.mjs` takes `dev: {dir}` and `E` is the
pin file `<dir>/<core>/<seq>.logits` that A1's development test wrote and held to `pinsgw.json`; the cold tie in a
development run uses S32's pin file on T2. A pass with no digest or a wrong one is
`digest_ok: false`. The void of a pair and a cell is the comparers' (sheet §9, stake §7 "Void, and its scope").

### 7.7 Placement, load, disk

- Node timed parts: `taskset -c 2,3 nice -n 19 node timing/node.mjs ...`. Page parts: server and driver under
  `taskset -c 0,1 nice -n 19`; every process of the browser tree set to 2,3 after launch (`place`), checked at each
  block start (`check`). A process found off 2,3 is set again and reported (`placement_ok: false` on the block's side
  lines; a red regime row in G10a).
- `run.sh` reads `/proc/loadavg` before and after each part attempt and the CPU model once. An attempt whose one-minute
  load before exceeds 4.0 is void and not started; one whose load after exceeds 4.0 is void. A void attempt is kept as
  `a<k>` and the part is run once more in a fresh process; a second void leaves the part's cells unread ("voided twice
  by load").
- Before each attempt `run.sh` checks that free space on `$S` exceeds 30 GB plus the part's expected output, then
  writes and reads back by sha256 a probe file of that size (`$S/probe.bin`, removed after); a red probe stops the
  part. Expected outputs: E 900 MB (nine producers at 47.3 MB, normalised copies), J1 to J3 20 MB each, F1 and F2 200
  MB, every timed part 50 MB, `final` 100 MB.

### 7.8 The hour bound

Before phase R each part computes its estimate:

- warm parts: `sum over instances of n_timed(inst) x median(its 3 warm-up ms)`, with `n_timed` 24 for A and B, 12 for
  A2 and B2 (cells); GATE: A 60, A2 12, A3 12, each plant 12;
- E and J: after a first-run sweep (`--first-run-only`, the first run of each producer), `sum over producers of
  (runs left) x (its first run's seconds)`; F: the first TRUE run of each arm and graph times the run count G8 plans at
  most (9 tries of (a) and (b), (c), (d), the ladder, two TRUE runs, both sequences); in F1 KS's first-run time is
  taken in the page and written only to `$RUN/sealed/hour/F1.json`;
- H: one probe trial per arm before the reads (whole wall time, launch to close; its times are not raw lines; K-S/C,
  KS and R-W/C probe times go only to `sealed/hour/H.json`), times 72 trials per cell plus 8 plant trials.

Before the bound's line, every part prints its arms' measured pass times (stake §7, "Sessions and parts"), except the
sealed arms' times: a warm part prints one line per unsealed instance, `warm-up: <cell> <inst> median <ms> ms` (the
median of its 3 warm-up passes); E, F and J print one line per producer or per arm and graph, `first run: <what>
<seconds> s`; part H prints `probe: ORT <ms> ms` and `probe: RT <ms> ms`. Part F1 prints only ORT's lines; part B
prints only its TRACE/Chromium instances. KS's first-run times in F1, part B's KS cells' warm-up times, and part H's
K-S/C, KS and R-W/C probe times (K-S/C is arm A of the sealed cells COLDSTART/KS and COLDSTART/RW), go only to
`$RUN/sealed/hour/<P>.json`. The same numbers go to the part record (`warmup_medians`, `first_run`), the sealed ones
only under `sealed/`.

A part prints `hour bound: part <P> estimate <s> s: within the bound` (or `stopped by the hour bound`). A part that
holds a sealed arm (F1, B, H) prints for the bound only `hour bound: part <P>: within the bound` or `... stopped by the
hour bound` (its estimate with the unsealed lines would give the sealed ones by subtraction), and writes
its estimate and every sealed first-run time and warm-up median under `sealed/hour/<P>.json`. A stopped part exits 4; its cells are
unread with the reason "stopped by the hour bound"; `run.sh` returns to the research lead.

### 7.9 Reported beside (deciding nothing; `timing/beside.mjs`, part C1 after its read)

ORT with `threads: 2` on the isolated page, batch graph on S32, 12 passes on T2 and T5; onnxruntime-node 1.31.1
(`node/ortnode.mjs`, `--core S32 --graph batch --seq T2|T5 --passes 12`) in a Node child under `taskset -c 2,3`. Lines
go to `$R/timing/beside.jsonl` (`{"session", "what", "arm", "core", "seq", "threads", "pass", "ms", "distance_from_TRUE"}`),
never to a raw file a comparer reads.

## 8. The seal

**Sealed cells:** every cell of group KS (`KS/S16Z`, `KS/S32Z`, `KS/S64Z`, `KS/S32PZ`), `COLDSTART/KS`,
`COLDSTART/RW`. Every line of them, raw and side, warm-up and timed, real and null, both arms, and every derived number
(warm-up medians, hour estimates, settling ratios, either comparer's output for groups KS and COLD) is written only
under `$RUN/sealed/` and to nothing else. So is every absolute clock of parts F1, B and H (section 3.6, section 7.5),
since the gaps between unsealed readings hold the sealed times, and the page server's fetch and put logs of those
three parts (section 6.1), and KS's first-run times in F1 (section 7.8).

| path | written by |
|---|---|
| `$RUN/sealed/timing/<part>.a<k>.{raw,side}.jsonl` | `timing/seal.mjs`'s writer, called by `timing/page.mjs` (B) and `timing/cold.mjs` (H) |
| `$RUN/sealed/hour/<part>.json` | the same programs, and `gates/g8.mjs` (F1: KS's first-run times and the part's estimate) |
| `$RUN/sealed/page/<part>.a<k>.{fetch,put}.jsonl` | `page/server.mjs`, started by `gates/g8.mjs` (F1), `timing/page.mjs` (B) and `timing/cold.mjs` (H) with these log paths |
| `$RUN/sealed/run/<part>.a<k>.json` | `run.sh`: `start_iso` and `end_iso` of parts F1, B and H |
| `$RUN/sealed/cmp/<group>.{inst,blind}.json`, `$RUN/sealed/g10b/` | `gates/g10.mjs` (in `final`, under session 3's `sealed/final/`) |

`timing/seal.mjs`:

```js
export function openLines({session, part, attempt}) -> {write(raw, side), close()}   // section 2.7; routes by cell(name).sealed
```
```
node timing/seal.mjs pack --session <n> --out <$R>     # prints exactly one line: "<sha256>  <bytes>"
node timing/seal.mjs bank --session <n> --date <YYYY-MM-DD>   # prints the ref name and the commit id only
```

`pack` writes `$S/runs/seal-s<n>.tar` by `tar --sort=name --mtime=@0 --owner=0 --group=0 --numeric-owner --format=gnu
-C $RUN/sealed -cf ...` and `$R/seal.json` `{"file": "seal-s<n>.tar", "sha256", "bytes"}`. `bank` writes the bank ref
of stake §7 without touching a branch, the index or a working tree:

```
blob=$(git hash-object -w "$S/runs/seal-s<n>.tar")
tree=$(printf '100644 blob %s\tseal-s<n>.tar\n' "$blob" | git mktree)
commit=$(git commit-tree "$tree" -m "GW-INFER-1 seal, session <n>")
git update-ref refs/bank/<date>/kernel.gw.infer1/seal-s<n> "$commit"
```

`run.sh` calls `pack` at the end of sessions 1 and 2 and at the end of `final` for session 3; the session lead runs
`bank`. Nothing from a pack enters a committed file, a log or a message before the research lead's word.

**Every program that touches a sealed line, and what it prints:**

| program | touches | prints at most |
|---|---|---|
| `gates/g8.mjs` (part F1) | takes KS's first-run times; its page logs hold KS's run gaps | G8's rows (distances, digests, counts; no time of KS); ORT's first-run lines; the hour verdict only |
| `timing/page.mjs` (part B) | writes KS lines | per sealed cell: `written`, the count of lines; over the part's sealed lines `digest tie (sealed lines): EXACT` or the count of lines whose `digest_ok` is false; the hour verdict only |
| `timing/cold.mjs` (part H) | writes COLDSTART/KS and /RW lines, every trial's process keys (under `sealed/` only) | per cell the count of trials done; over the part's sealed lines `digest tie (sealed lines): EXACT` or the count; per part `keys distinct: EXACT` or the count of trials whose keys repeat; the hour verdict only |
| `gates/g9.mjs` | reads the sealed fetch log and every trial's keys under `sealed/` | per cell and plant: `fetch once: EXACT` or the count of trials that differ, `keys distinct: EXACT` or the count; never a key, a `t_ms` or a time |
| `gates/g10.mjs` (G10b) | reads sealed raw and side lines; runs both comparers on groups KS and COLD with `--out` under `sealed/` | per sealed group: `EXACT` or the count of differing rows (the digest ties; the two comparers' outputs), and two counts, the sealed cells open to a read and those of them void in some session; the same counts in `final/g10b.sealed.json` (committed); which cell is void stays under `sealed/` |
| `cmp.mjs timing`, the blind `cmp.mjs timing` | run by `g10.mjs` on sealed files | their output only to the file under `sealed/`; their standard output captured to a file under `sealed/` |
| `lib/readcells.mjs` | reads `final/g10b.sealed.json` only (two counts a sealed group) | nothing |
| `timing/seal.mjs pack` | the folder | the pack's sha256 and byte count |
| `score.mjs` | never opens `sealed/` | for rule 4 and rule 7 "read and sealed" or the NOT-READ answer with its reason (section 10.4) |
| `score_sealed.mjs` | the packs | everything, on the research lead's word only |
| `run.sh` | writes `start_iso`, `end_iso` of parts F1, B and H under `sealed/run/` | the hour verdict of parts F1, B and H; no clock and no duration of those parts |

## 9. Gates

### 9.0 Common form (`lib/gate.mjs`, `lib/plant.mjs`)

Each gate prints every row as `G<n> row: <what>` or `G<n> RED row: <what>`, each plant's sector first as
`G<n> plant <P> sector: <what>: <count>`, then `G<n> plant <P>: convicted` or `G<n> RED plant <P>: not convicted`,
and a last line `G<n>: GREEN` or `G<n>: RED (<k> red rows)`. It writes `$R/gates/<gate>[.<part>][.<when>].json`:

```
{"gate": "G5", "session": 1, "part": "E", "green": true, "error": null,
 "plants": [{"plant": "P5", "sector": {"what": "...", "count": 21248}, "convicted": true}],
 "rows": [{"id": "...", "ok": true, "what": "..."}], "red_rows": 0}
```

Exit 0 green, 1 red (any red row, any unconvicted plant, a plant whose sector count is 0 and has no replacement), 2 an
error of its own. A plant is a change to a copy: `lib/plant.mjs copy({plant, files, edits: [{file, find, replace}]})`
copies `engine/kernel/gw_infer1/` (or the named file) to `$RUN/plants/<plant>/` and applies each edit; it exits 2 when a
`find` text matches no place or more than one. Plant markers in committed files are comments only:
`kernel_host.mjs`: `// PLANT-P5` (the `gw_reset` call before a reset step), `// PLANT-P12` (the loop bound);
`page/server.mjs`: `// PLANT-P9`, `// PLANT-P10c`; `page/host.js`: `// PLANT-P6`. No plant ends on a timeout.

### 9.1 The order in a session, and what a red gate stops

`pre`: G0, G11 (before), `regime.json`, G1 (files), G2, G3 (session 1), `g7.mjs --counts`. `E`: producers, then G4,
G7, G5, G6, G12, G1 (records). `J1` to `J3` (session 3). `F1`, `F2` (G8). `G` (G10a GATE/Node), `GC` (G10a
GATE/Chromium). `A`, `B`, `H` (G9 inside), `C1`, `C2`, `D1`, `D2`. After session 3: `final` (G10b).

| red | consequence in `run.sh` |
|---|---|
| G0, G11, G1, G2, G3, G4, G5, G7, G12 | the session stops: each is a gate of rule 1, or of every rule, and every other rule's precondition needs rule 1 (stake §6) |
| G6 | rule 2 NOT-READ, and with it rules 3 to 7 (their precondition): `run.sh` skips F1, F2, GC, B, H, C1, C2, D1, D2 and still runs J1 to J3 (session 3), G and A, since G6 is in neither rule 1's nor rule 8's gate list |
| rule 1 or rule 2 DIFFERS (`equality.mjs` or `equality_page.mjs` exit 3) | `run.sh` runs `equality.mjs --rerun` for Node and native producers and `equality_page.mjs --rerun` for page producers (section 11.1): every producer of each differing pair is run again, in the session's order, on the same bytes (the same core, sequence and engine files by sha256), into `$RUN/eq-rerun/`; its normalised files are compared with the first ones by sha256 and byte for byte, and `$R/eq/rerun.tsv` (section 3.5) holds one row per rerun file. The session then stops and returns to the research lead with every repeating differing cell (stake §11) |
| G8 for an arm, core and graph | nothing stops; those cells unread |
| G10a GATE/Node | part A does not run |
| G10a GATE/Chromium | parts B, H, C1, C2, D1, D2 do not run |
| G9 | nothing stops; rule 7 NOT-READ |
| G10b | the answers say NOT-READ for the rules of that host |

### 9.2 G0 instrument — `gates/g0.mjs` (E)

`node gates/g0.mjs --session <n> --out $R [--substitute <path>=<file>]`. Input: `GW_INFER1_INSTRUMENT_COMMIT`. Rows:
one per instrument file (section 1): sha256 of the working-tree file, of the blob `git show <commit>:<path>`, and of
the `INSTRUMENT.sha256` line, all equal; one row for the file list (the working tree's instrument files, tracked and
untracked, equal to `git ls-tree -r --name-only <commit>` over the same paths, and to `INSTRUMENT.sha256`'s names).
Plant P0: a copy of `run.sh` with one byte appended, given as `--substitute engine/kernel/gw_infer1/run.sh=<copy>`;
sector "1 byte appended to run.sh"; G0 must refuse it. Serves every rule (stake §6). Its JSON carries `"commit": "<the
full 40-digit id>"` and `"tree_sha256"` (the sha256 of `INSTRUMENT.sha256`); the green JSON at
`conformance/omega/gw_infer1_runs/s<n>/gates/g0.json` is the stamp the guard reads (section 12), and no other path is.

### 9.3 G11 regime — `gates/g11.mjs` (E)

`node gates/g11.mjs --session <n> --part <p> --when before|after --out $R [--module <file>]`. Rows, from `wasm-tools
1.263.0 print` (`$S/dl/wasm-tools/wasm-tools-1.263.0-x86_64-linux/wasm-tools`): `gw.wasm` imports 0, memory `126 126`,
`memory.grow` 0; `kernel.wasm` imports 0, memory `1786 1786`, `memory.grow` 0; versions printed and checked: `rustc
+1.95.0 --version` is `rustc 1.95.0 ...`, `node --version` `v22.23.5`, Chromium `158.0.8127.88` (read once per session
by the driver, stored in `$R/regime.json`). The other modules' imports and memory lines are printed beside, deciding
nothing. Plant P11 (in `pre`): `gw.wasm` printed, one `(import "x" "y" (func))` added, parsed back to a copy; sector
"the import section: 1 import added"; G11 must refuse it. Serves every rule.

### 9.4 G1 provenance — `gates/g1.mjs` (E)

`node gates/g1.mjs --session <n> --stage files|records --part <p> --out $R`. Stage `files` (in `pre`): every entry of
`lists/cores.sha256` and `lists/build.tsv` re-hashed from disk, equal. Stage `records` (after E, J, F, and every timed
part): every `inputs` entry of every record the part wrote (producer records, the `load` and `cold` results stored in
side files and part records) equal to the list's digest for its key. Plant P1 (in `pre`): a copy of `gw.wasm` with bit
0 of byte 100 flipped, run as `node node/produce.mjs --arm K-S --wasm <copy> --cores S32 --seqs T1`; its record's
module digest must be refused; sector "1 bit of the module". Serves every rule.

### 9.5 G2 pins — `gates/g2.mjs` (A2)

The 16 `gw-logits` pins (S16, S32, S64, S32P x T1 to T4) on K-S, K-J (`produce.mjs`), H-R through `pingw` (`pingw
$RUN/g2/pingw $RUN/g2/pingw/pinsgw.json`, its 16 files) and through `gwrun`, R-N (`rn.mjs`) and R-W; every file's
sha256 equal to `engine/kernel/pinsgw.json`'s `gw-logits[].sha256` and its step count; 96 rows. Plant P2: a copy of
S32 with bit 30 of entry 0 of `wte` row 65 flipped (`lib/plant.mjs copyFile`, `flipBit`), run on K-S on T1. Its sector
is counted and printed before G2 runs any engine (stake §8, G2): `node node/produce.mjs --arm K-S --cores S32 --seqs T1
--states-all --out $RUN/g2/states` on the unplanted pin; from each step's state 12 `g2.mjs` computes entry 0 of the
final norm in f32 by the sheet's layer norm (`Math.fround` after each operation, the sheet's sum order, `ln_f`'s weight
and bias); `z` is the count of steps 0 .. 64 (T1 reads byte 65 at step 65) where that entry is `+0.0` or `-0.0`; it
prints `G2 plant P2 sector: logit 65 at steps 0 .. 64 whose final-norm entry 0 is not a signed zero, and every logit of
steps 65 .. 255: <65 - z> + 48,896 = <count>`. G2 FAILS when fewer than 1 logit differs from the pin. Serves rules 1
to 8.

### 9.6 G3 generators — `gates/g3.mjs` (A2)

`node gates/g3.mjs --session 1 --out $R`. It first runs the blind generator here, a generator and no engine: `node
conformance/omega/gw_infer1_blind/gen.mjs --out $S/blind/gen --skeleton <GW_INFER1_RATCHET's v6 model.safetensors>`
(sheet §0: with `--skeleton` it writes the six K cores too; sheet §4, "The skeleton file"), into an empty `$S/blind/gen/` (an existing one is moved
aside to `$S/blind/gen.prev.<k>`, never deleted). It never trusts a digest file for the bytes: it takes the sha256 of
every file under `$S/blind/gen/` and under `$S/data/` itself. Rows:

1. `blind scripts`: `gen.mjs`, `eval.mjs`, `cmp.mjs` in the blind directory equal `SCRIPTS.sha256` (EXACT);
2. `blind run here`: every line of the `gen.sha256` this run wrote equals the sha256 `g3.mjs` takes of that file (EXACT);
3. `blind returned`: each of the 30 lines of the returned `conformance/omega/gw_infer1_blind/gen.sha256` (the author's
   own run) equals this run's digest of the file of that name (EXACT; the author's machine and this one write the same
   bytes);
4. `cores`: the instrument's 27 cores against the blind run's 27 `.core` files through `SHEET_MAP` (EXACT by sha256);
5. `sequences`: the instrument's 7 sequences against the blind run's 7 `.seq` files (EXACT by sha256);
6. `resets`: the two reset files compared by their integer (the sheet does not fix their bytes: the blind files hold
   the decimal digits with no line feed), 100 and 173;
7. `lists`: `$S/data/cores.sha256` equals `conformance/omega/gw_infer1_runs/lists/cores.sha256` byte for byte and
   agrees with the digests taken in rows 4 and 5.

Printed beside, deciding nothing: the ZEROS counts of `cores.mjs` and of the blind run's `gen.counts.json`, side by
side. Plant P3: `node cores.mjs --out $RUN/plants/P3 --only GI_7_61 --seed-gi-plus-one`; sector "every drawn entry of
GI_7_61: 1,025,412", printed before row 4 is read; G3 FAILS when the planted core's digest still matches the blind
run's `B_7_61.core`. A red G3 stops the run (stake §8). B-JS reads only `$S/blind/gen/` (stake G7: "reading its own
generator's files, equal after G3"). Serves rule 1.

### 9.7 G4 comparers — `gates/g4.mjs` (A2)

(a) five planted pairs built from `$RUN/g2/K-S/S32/T1.logits` (256 steps): equal (0 logits, 0 bits); bit 0 of the
logit at step 0, index 0 flipped (1, 1); every bit inverted (65,536, 2,097,152); two empty files (error in both); the
first 131 steps against all 256 (error in both). Both comparers must give exactly these; an error is a non-zero exit
with a message. (b) every real pair of `rule1.tsv` and `rule2.tsv` (and the J parts' pairs): `comparers` is `EXACT` or
`BOTH-REFUSE`; a count from either comparer on an unequal pair is red. Sector print for (a): the five expected counts.
Serves rules 1 and 2.

### 9.8 G7 blind evaluator — `gates/g7.mjs` (A2)

Inputs: the blind directory and `g7.recipe.json`. The recipe is written by the session lead against the returned
`eval.mjs`; `g7.mjs` is a generic applier of it and holds no text of the blind evaluator. A2's author writes `g7.mjs`
against this format and tests it on a stand-in evaluator of their own (a small Node script with an `EXP` of its own, a
module-level constant and a rounding helper) with a recipe of their own in the same format.

```
{"format": "gw-infer1-g7-recipe/1",
 "eval_sha256": "<hex of the eval.mjs the recipe was written against>",
 "count_env": "GW_INFER1_G7_COUNT_OUT",
 "variants": {
   "P7":                {"ops": [<op>, ...]},     // the plant: C3 one unit up
   "P7_fallback":       {"ops": [...]},           // the plant's replacement: C2 one unit up
   "P7b":               {"ops": [...]},           // every subnormal result flushed to a zero of the same sign
   "count_P7":          {"ops": [...]},           // a counting copy: the true EXP and the P7 EXP on every call
   "count_P7_fallback": {"ops": [...]}}}          // the same for the fallback
```

An `<op>` is one of three, applied in order to the text of `eval.mjs` (read as UTF-8, written back as UTF-8):

| op | fields | what it does | error (exit 2) when |
|---|---|---|---|
| `replace` | `find`, `with` | replaces the one occurrence of `find` by `with` | `find` occurs no times or more than once |
| `clone` | `start`, `end`, `rename` (`[[from, to], ...]`), `before`, `prefix`, `suffix` | takes the text from the one occurrence of `start` through the first `end` after it (both included); in that copy replaces every whole-word occurrence of each `from` by its `to` (a word boundary on both sides, `\b`); inserts `prefix + copy + suffix` immediately before the one occurrence of `before` | `start` or `before` occurs no times or more than once; no `end` after `start`; a `from` matches nothing in the copy |
| `append` | `text` | appends `text` at the end of the file | never |

`g7.mjs` refuses the recipe (exit 2) when `format` is another string or when the sha256 of the blind `eval.mjs` is not
`eval_sha256`. It writes each variant as a copy under `$RUN/plants/<variant>/eval.mjs` (never beside the committed
file) and runs the copy with the same argv as B-JS (section 5.4). A counting copy is run with the environment variable
named by `count_env` set to a file path; on exit it writes there one JSON line `{"exp_calls": <int>, "exp_changed":
<int>}`: every EXP call of the run (softmax and TANH) and the calls whose output bits differ between the true EXP and
the planted one. The counting copy's own logits are the true ones (its EXP returns the true value); `g7.mjs` prints
beside the count, deciding nothing, how many of them differ from K-S's S32/T1 file (0 when B-JS is right there), and
with the plant's row how many logits of the planted run differ from the counting copy's, so that a conviction is seen to
be the plant's.

**The counts, in `pre`.** `node gates/g7.mjs --counts --session <n> --out $R` runs in `pre` right after G3 (session 1;
after G2 in sessions 2 and 3), before part E, so before every gate that reads COLD's logits (G4, G5, G7, G12): it
prints COLD's four subnormal counts (`eval.mjs --count-subnormal 0` on `C.core`, `S1.seq`) and ZEROS's two counts
(`gen.counts.json`), and writes them to `$R/gates/g7.counts.json`. Only G3's digest of COLD's bytes comes before them
(section 14, item 32).

**The gate, in part E**, in this order, each step printed: (1) the counts again, from `g7.counts.json`; (2) P7's
sector: a counting copy of `eval.mjs` in which EXP is wrapped to compute both the original and the planted output on
every call and count the calls whose output bits differ, run on S32/T1, the count printed; if it is 0, the same for the
C2 fallback, its count printed and the fallback chosen; both before any of the 20 runs starts (stake §8, G7); (3) 20
runs of B-JS: cores S16, S32P, GI_1_1, GI_7_61, GI_64_192, HOT, COLD, ZEROS, S32Z, V6Q16 on T1 and T7, each normalised
and compared with K-S's normalised file (refusal steps, then bytes); (4) plant P7 (or the fallback) on S32/T1 against
K-S's S32/T1 file: G7 FAILS when no logit differs; (5) plant P7b on COLD/T1: FAILS when no logit differs. A step (2)
whose both counts are 0 makes G7 red without running (3) to (5). A recipe text that matches no place or
more than one is an error (exit 2). On a differing run, `node gates/g7.mjs --exchange --core <c> --seq <s>` runs
`eval.mjs --states <step>` and `node/produce.mjs --arm K-S --states <step>` at the first differing step and prints only
`exchange: step <s>, state <w>`; the session lead logs each exchange in `$R/gates/g7.exchanges.jsonl` (`{round, core,
seq, step, state, author_change, eval_sha256_before, eval_sha256_after, diff_file}`); past the third, G7 is red; every
state matched only after an exchange is listed in `g7.json` under `"after_exchange"`. Serves rule 1.

### 9.9 G8 function — `gates/g8.mjs` (C2)

`node gates/g8.mjs --session <n> --part F1|F2 --out $R`. Arms and cores: F1 ORT (batch and past) on S16, S32, S64,
S32P, COLD, V6Q32, S32Z and KS on S16Z, S32Z, S64Z, S32PZ; F2 RT likewise. Logits of the kernel: `E(core, T2)` and
`E(core, T5)`. `d(X, Y)`: the largest absolute difference of a logit over every step of T2 and T5, printed with its
sequence, step and index and in hex. Per arm, core and graph, the rows: `t1` (TRUE run twice), `t2` (batch against
with-past, ORT and RT), `t3` (TRUE against the kernel), `floor = max(t1, t2, t3)`; plants (a) and (b) at block 0, side
0, unit `n` from 0, term 0, each VOID when `d(plant, TRUE) <= 10 floor`, a VOID one replaced by unit `n + 1` up to 8
times; (c) (batch: causal mask dropped; with-past: position 0's cache entry dropped from every later step; KS: `wpe`
rows 0 and 1 swapped) and (d) (gated cores: `s`, `s2` read as zero) printed with their VOID status; green when at least
one (a) and one (b) are non-void; condition (ii) printed as a check. Printed beside: the EXP bound `7.3e-9`; the ladder
of (a) over units `0 .. 2^k - 1`, `k = 1 .. 8`, with its smallest non-void rung; for RT the TRUE batch graph on S32 on
the unoptimised build and its largest distance from the optimised build (F2); the three pairwise distances among K-S,
ORT and RT on each core (F2, reading F1's TRUE files). For S32Z each arm's TRUE graph (ORT, RT: batch) twice on the
window of T2's first byte: `$RUN/g8/<ARM>/S32Z/onebyte.json` `{"sha256_run1", "sha256_run2", "distance", "logits1":
"<file>"}`. Every TRUE run's tie record: `$RUN/g8/<ARM>/<CORE>/<graph>/tie.json` `{"T2": {"sha256", "steps", "t1",
"file"}, "T5": {...}}`. Plant P8: ORT and RT with TRUE replaced by plant (d) on S32, KS with TRUE replaced by plant
(c)'s file on S32Z; G8 FAILS when that core stays green; sectors printed first: the count of `s` and `s2` entries
exactly 0 (`onnx_gen.mjs --count`) and the count of entries differing between `wpe` rows 0 and 1 (`ks_write.mjs
--count`). Plant files: `node onnx_gen.mjs --core <f> --q <q> --atoms <a> --graph batch|past --out <f.onnx> [--plant
a|b|c|d --block 0 --side 0 --unit <n> --term 0 | --units <n>] [--count]` and `node ks_write.mjs --core <f> --q <q>
--atoms <a> --out <f.safetensors> [--plant a|b|c ...] [--count]`, each printing one JSON line `{out, sha256, bytes,
roundtrip_equal, count}`. `$R/gates/g8.<part>.json` holds the common rows and, through `g.entry` (section 2.7), an
`entries` array with one object per (arm, core, graph): `{arm, core, graph, green, t1, t2, t3, floor, plants: [{plant,
unit, d_true, d_kernel, void, file_sha256}]}`. A red entry leaves that arm's cells on that core and regime unread.
`g8.mjs` writes every `tie.json` and `onebyte.json` twice: under `$RUN/g8/` (with the logits file paths, read by
`lib/tie.mjs`) and under `$R/g8/` (the same objects with digests, step counts and distances only, no logits). Tolerance
arms run in the page through the `load`, `run` and `first` commands (section 6.4); plant files are served as
`/f/plant/<sha256>` (section 2.4). Serves rules 4 to 7.

### 9.10 G5 reset — `gates/g5.mjs` (A2)

On every core outside the four pinned (23), on K-S, K-J, H-R, R-W, K-S/C, K-J/C, R-W/C (and B-JS in J and in G7's
runs): T4's steps 100 to 199 equal T1's 0 to 99 and T7's 173 to 255 equal T2's 0 to 82, bit for bit, from the written
files indexed by step through each record. R-N rows: the split check (`split.tail_equals_seq_from_reset`, the second
process's step count), stated in the row as "a check of the split; cannot fail by a skipped reset". Plant P5: a copy of
`kernel_host.mjs` without the `// PLANT-P5` reset, run on S32/T7 (`node $RUN/plants/P5/node/produce.mjs --arm K-S
--cores S32 --seqs T7`); sector "every logit of steps 173 .. 255: 21,248"; G5 FAILS when the tail still equals. Serves
rules 1 to 8.

### 9.11 G6 page transport — `gates/g6.mjs` (B)

Rows: every put-log line of part E, `page_sha256 == host_sha256`. Plant P6 (stake G6: "the page host changes one byte
of one returned buffer in transit"): a copy of the instrument tree whose `page/host.js` flips byte 0 of the first
buffer it PUTs, after its digest is taken and before the send (`// PLANT-P6`); the committed server serves that copy
(`--root $RUN/plants/P6`) for one equality run of K-S/C on S32/T1; sector "1 byte", printed first; G6 FAILS when the
two digests agree. Serves rules 2 to 7.

### 9.12 G12 work count — `gates/g12.mjs` (A2)

Per producer and core: the written steps (each record's `written`) summed over T1 to T7 (stake §6, "Work count":
expected *written* steps). 1,736 EXACT on the 26 cores other than HOT; on HOT at least 1 written step, and both the
written count and the normalised count (`norm_steps`) printed against 1,069 (R-N and R-W write every step on HOT, so
their written count is 1,736 and their normalised count is the one 1,069 describes). A non-finite logit written by R-N
or R-W on a core other than HOT leaves G12 green and reaches rule 1 as a difference of refusal steps (DIFFERS), as stake
G4(b) requires. Plant P12: a copy of `kernel_host.mjs` whose loop stops T3 after 255
steps (`// PLANT-P12`), run on T3 of every core; sector "step 255 of T3 on 27 cores: 27 steps"; G12 FAILS when it
stays green. Serves rules 1 to 8.

### 9.13 G9 cold start — `gates/g9.mjs` (D2, inside part H)

Rows per trial: (i) the fetch log shows every file of the arm (section 2.4: K-S/C `gw.wasm`, `core/S32Z`; R-W/C
`trace_engine.wasm`, `core/S32Z`; KS `ks/engine.js`, `ks/engine.wasm`, `dense/S32Z`; ORT `ort/ort.wasm.min.mjs`,
`ort/ort-wasm-simd-threaded.mjs`, `ort/ort-wasm-simd-threaded.wasm`, `graph/S32Z.batch`; RT `rt/rten.js`,
`rt/rten_bg.wasm`, `graph/S32Z.batch`) fetched exactly once with that trial's `t=`, and no other `/f/` file; (ii) the
trial's browser and renderer keys differ from every earlier trial's of part H in this session. G9 reads the fetch log
and the keys under `$RUN/sealed/` (sections 6.1 and 8) and prints, per cell and per plant, `fetch once: EXACT` or the
count of trials that differ and `keys distinct: EXACT` or the count; it prints no key, no `t_ms` and no time, and keeps
its per-trial rows in its JSON under `sealed/` (`g.quiet`), the committed `g9.json` holding the counts. Plants, each on
ORT and on K-S/C, each run by `g9.mjs` itself after the part's trials:

- **P9** (Amendment 1, item 1). One browser process (`mode: 'persistent'`, one context, kept open), the cache switch
  not set (`cacheDisabled: false`), served by a copy of the server whose `// PLANT-P9` line sends `Cache-Control:
  max-age=3600` in place of `no-store`; two trials one after the other, each a new page of that context, the first
  page closed before the second opens, both with the same URLs (the same `t=`). Sector, printed before the plant's log
  is read: `G9 plant P9 sector: <k> files of the arm, <2k> fetches expected in two trials` (K-S/C: 2 and 4; ORT: 4 and
  8). Its row (i) counts, over the plant's fetch log, the fetches of the arm's files: P9 is convicted when the log is
  short by at least one (`missing fetches: <m>`, `m >= 1`). Row (ii) is printed for P9 and is red by the plant's
  construction (one process); it is not what convicts P9.
- **P9b**. One `chromium.launch()`, two trials as two contexts with unique URLs and the committed server. Sector: `G9
  plant P9b sector: 1 browser process for 2 trials`. P9b is convicted when its row (ii) is red (the browser's key
  repeats); its row (i) is printed.

G9 FAILS when a plant is not convicted on either arm. The second trial's time of P9 (warm second load; deciding
nothing) is written beside, to `$R/timing/beside.jsonl` with `what: "P9 second load"`; G9 does not print it, since G9
reads sealed lines and prints no time (stake §7, "The seal", point 3). The plant trials' server copies log under
`$RUN/plants/<plant>/`.
Serves rule 7.

### 9.14 G10 timing — `gates/g10.mjs` (D1)

`node gates/g10.mjs a --session <n> --part G|GC --out $R`: from that part's raw and side lines: `L_G` = largest `|ln n|`
over the session's 8 null ratios (4 cores x `nullA`, `nullB`); per core `ln r_P2-doubled > L_G` and `ln r_P14 > L_G`
(plant slower); every timed pass `digest_ok`; regime rows EXACT: placement (every side line `placement_ok`, every Node
`processor` in {2, 3}); GC only: `crossOriginIsolated` true and `tick_ms <= 0.005`. Printed: `ln r_P10b`, every null.
Before it reads any plant pass, `g10.mjs a` prints each plant's sector, each checked against `variantSteps` (section
7.2): `G10 plant P2-doubled sector: extra steps a pass: 256`, `G10 plant P14 sector: extra steps a pass: 102`, `G10
plant P10b sector: extra steps a pass: 8` (stake §8, G10, "Nonzero in"). Plant P10c (GC): `timing/page.mjs --probe-regime --server <copy without COEP>`; sector "every page response: 1 header";
G10a FAILS when its regime row stays green.

`node gates/g10.mjs b --out conformance/omega/gw_infer1_runs` (in `final`), per GATE group over three sessions (M = 24):
every timed pass's digest of every group (sealed groups: `EXACT` or a count); P2-doubled and P14 separated on every core
(`|ln r| > L` in all three sessions, plant slower); the median over the 12 draws of `|ln r_P2-doubled - ln 2|` at or
below the group's `L`, printed per core and group with P10b's and P14's separations; both comparers' outputs (voids,
medians, `ln r`, `M`, `L`, own bands) equal on every group, run twice: once over all cells, once over the cells read
(section 10.3). For each sealed group (KS: its four cells; COLD: `COLDSTART/KS` and `COLDSTART/RW`) it prints and
writes two counts and nothing else of those cells: `open`, the sealed cells no open reason leaves unread
(`readCells` with `withSealedCounts: false`), and `void`, those of them void in some session by the comparers' void
scope over the sealed lines. They go to `conformance/omega/gw_infer1_runs/final/g10b.sealed.json` (`[{group, open,
void}]`) and to one printed line a group, `G10b sealed group <g>: open <m>, void <k>`; which cell is void is written
only under session 3's `sealed/final/` (stake §7, "The seal", point 3: EXACT or a count; section 14, item 22). Serves
rules 3 to 8 by host.

## 10. Scoring

### 10.1 `score.mjs`

`node score.mjs --record conformance/omega/gw_infer1_runs --out conformance/omega/GW_INFER1_RESULTS.md`. It reads only
committed files. It requires the three sessions' G0 to name one instrument commit; otherwise it prints the commits and
stops (exit 1), and the research lead decides (stake §18 item 4).

### 10.2 One answer per rule, the first that applies

| rule | NOT-READ when (any session) | then |
|---|---|---|
| 1 EQ-NEW | G0, G1, G2, G3, G4, G5, G7, G11 or G12 red; a producer not built or not run (`parts/E.a<k>.json`, `J*.a<k>.json`, their `producers`); part E (or J1 to J3 in session 3) stopped by the hour bound | DIFFERS: any `rule1.tsv` verdict not `EQUAL`, or any `sessions.tsv` row not equal; every differing cell printed from `differs.tsv` with counts per core and per pair. ALL-EQUAL: otherwise; the line names the producers (five, six in session 3), the feet (`lib.rs`: R-N, R-W, H-R; the WAT: K-S, K-J; the sheet: B-JS) and every state B-JS matched after an exchange |
| 2 EQ-PAGE | G0, G1, G5, G6, G11 or G12 red; a module did not instantiate in the page; rule 1 NOT-READ; part E stopped by the hour bound | DIFFERS: any `rule2.tsv` verdict not `EQUAL`; every differing cell printed from `differs.tsv` (rows with `rule` 2) with the counts per core and per pair from `counts.tsv`, as rule 1. ALL-EQUAL otherwise |
| 3 SPEED-TRACE | G0, G1, G2, G5, G11, G12, G10a or G10b on GATE/Node or GATE/Chromium red; rule 1 or rule 2 not ALL-EQUAL; no cell read | the speed form (10.3) over TRACE/Node and TRACE/Chromium |
| 4 SPEED-KS | as rule 3 with GATE/Chromium only; rule 2 not ALL-EQUAL; no cell read (`readCount` 0: from parts, G8, load, hour, and G10b's two counts for group KS) | "SPEED-KS: read and sealed", the packs' sha256, G10b's EXACT row for group KS |
| 5 SPEED-ORT | as rule 4 | the speed form over ORT/score and ORT/step |
| 6 SPEED-RT | as rule 4; RT built with digests equal or a "Skipping" line (`rten_build.txt`); rten loaded neither graph | the speed form over RT/score and RT/step; a graph rten did not load: its cells listed |
| 7 COLD | G0, G1, G2, G5, G9, G10a or G10b on GATE/Chromium, G11, G12 red; rule 2 not ALL-EQUAL; no cell read | "COLD: read and sealed", the packs' sha256, G10b's EXACT row for group COLD, and the ORT and RT cells whole (per session medians, `ln r`, own bands) from the group `COLD-OPEN` (section 10.3), never group COLD's `M`, `L`, `exp(L)` or bound |
| 8 VALUES | as rule 3 with GATE/Node only; rule 1 not ALL-EQUAL; no cell read | MOVE: at least one cell separated (printed with sign and ratio); FREE otherwise |

### 10.3 The speed form (rules 3, 5, 6, 8 by `score.mjs`; 4, 7 by `score_sealed.mjs`)

Cells read (`lib/readcells.mjs`): a cell is unread, with its reason, when its arm's G8 is red on that core and graph in
any session; it is void in any session (a void pair by digest, or no passes); its part was voided twice by load; its
part stopped by the hour bound; its arm did not load (`parts/*.json` `loaded: false`). Every unread cell is listed with
its reason. For a sealed cell the void by digest is not listed by cell: `score.mjs` prints the group's two counts from
`final/g10b.sealed.json` ("group KS: 4 cells open to a read, 0 void by a pass's digest") and decides "no cell read" from
`readCount` (section 2.7); `score_sealed.mjs` names the cells.

**Rule 7's open cells.** `score.mjs` runs both comparers on the committed raw files of the two unsealed cold cells alone,
`cmp.mjs timing <files> --group COLD-OPEN=COLDSTART/ORT,COLDSTART/RT`, requires them equal, and prints from that output
only each cell's per-session medians, `ln r` and `own_L`. It never prints that group's `M` or `L`, and never calls
them group COLD's; group COLD exists only in `score_sealed.mjs`. Outputs go to `final/cmp/COLD-OPEN.{inst,blind}.json`.

For each group, over its cells read: run both comparers (`cmp.mjs timing <raw files of the three sessions' read
attempts> --group <name>=<cells read> --out ...`) and require them equal (G10b). From the comparer output:
`ln r` per cell and session (`real` pair, A over B), `M`, `L`, `exp(L)`, each cell's `own_L`. A cell is **separated**
when its real pair is not void in any session and `|ln r_s| > L` for `s = 1, 2, 3` with one sign. Answers: NOT-READ
(10.2); KERNEL-SLOWER every cell read separated with `ln r > 0`; KERNEL-FASTER every one with `ln r < 0`; NOT-SEPARATED
none separated; MIXED otherwise, the table of every cell the result. Rule 8: MOVE when at least one cell is separated,
FREE otherwise.

Printed with every answer, per group: `M`, `L`, `exp(L)`, the bound `6 / ((M+1)(M+2)(M+3))` a cell and that times the
count of cells read, stated as conditional on exchangeability and independence; per cell its `own_L` beside `L`, its
own-null figure `6 / ((m+1)(m+2)(m+3))` with `m` its own count of nulls (`1.19e-2` at `m = 6`), and the cell named when
its `own_L` equals `L`; per cell and session the three ratios `r`, `n_A`, `n_B`; per arm the settling ratio (median of
rounds 1 to 3 over rounds 4 to 6, from the side lines' `round` and `inst`); each arm's threads, SIMD flag and pages; the
full set of the cell in the result line (arms, host, runtime, core, regime, sessions).

### 10.4 Sealed rules

`score.mjs` prints for rules 4 and 7 either the NOT-READ answer at once with its reason (when its condition holds
without any sealed time) or the one line of 10.2. `score_sealed.mjs --packs <seal-s1.tar> <seal-s2.tar> <seal-s3.tar>
--record conformance/omega/gw_infer1_runs --out <file>` unpacks to `$S/score_sealed/`, recomputes the KS and COLD groups
from the sealed raw lines and the unsealed ORT and RT cold lines, and prints exactly one of rule 4's and one of rule
7's answers with `M`, `L`, `exp(L)`, the bound and, for MIXED, the count of cells each way; rule 7 by its own form:
NOT-LEAST when some arm read is separated with `ln r > 0` (the kernel slower than that arm), LEAST when every arm read
is separated with `ln r < 0`, NOT-SEPARATED otherwise.

### 10.5 The results document (`conformance/omega/GW_INFER1_RESULTS.md`)

1. Head: registration, stake commit, instrument commit, list commits, session dates, the regime line (the clock
   frequency cannot be read in this guest).
2. The eight answers, one line each.
3. Rules 1 to 8, each: its answer, the conditions read, the tables, the unread cells with reasons, the group figures.
4. Gates: gate by session, green or red, every plant with its sector count and convicted or not.
5. The seal: each pack's sha256 and bytes, the bank ref names.
6. Reported beside: R-N's times, ORT at two threads, onnxruntime-node, `process.cpuUsage()`, sizes, pages, the
   pairwise distances, the G8 ladders, the EXP bound, settling ratios of unsealed cells.
7. Seen during development: every row of `conformance/omega/gw_infer1_runs/DEV_SEEN.tsv` (stake §18 item 5).
8. Surprises (stake §11): each condition, true or false.
9. Files: the committed record's paths.

## 11. Output layout and the rerun line

Scratch (`$S`), never committed:

```
$S/data/cores/ seq/ graphs/ dense/ plants/ cores.sha256 cores.counts.json
$S/blind/gen/                               the blind generator's output
$S/build/ks/ ort/ rten-dist/ rten-opt/      $S/target/ (gwrun, pingw, ratchet)   $S/dl/
$S/runs/s<n>/eq/<PRODUCER_DIR>/<CORE>/<SEQ>.{logits,json,norm.logits,norm.json,states.<s>,states}
             eq-rerun/ g2/ g8/ cmp/ cold/ plants/ profiles/ rn_tail/ guard/
             page/<part>.a<k>.{fetch,put}.jsonl                 (parts E, F1, F2, GC, C1, C2, D1, D2)
             sealed/{timing,hour,page,run,cmp,g10b,g9,final}/  (page/ and run/ for parts B and H)
$S/runs/seal-s<n>.tar
```

Committed, `conformance/omega/gw_infer1_runs/`:

```
lists/                      section 3.8
DEV_SEEN.tsv                date package program quantity cell value where-printed
s<n>/regime.json            node, chromium, rustc, CPU model, processors, steal at start, pid_max (page/driver.mjs --regime, in pre)
s<n>/parts/<part>.a<k>.json  <part>.a<k>.run.json      (section 7.5)
s<n>/gates/<gate>[.<part>][.<when>].{json,out}   g7.counts.json
s<n>/eq/records.tsv rule1.tsv rule2.tsv differs.tsv counts.tsv [rerun.tsv]
s<n>/g8/<ARM>/<CORE>/<graph>/tie.json  onebyte.json      (digests and distances; no logits; written by g8.mjs)
s<n>/timing/<part>.a<k>.{raw,side}.jsonl                 (unsealed cells only; B and H stripped, section 3.6)  beside.jsonl
s<n>/seal.json
final/sessions.tsv  final/cmp/<group>.{inst,blind}.json (unsealed groups and COLD-OPEN)  final/g10b.sealed.json  final/gates/g10b.{json,out}
```

`DEV_SEEN.tsv` is written by the session lead. Every development test prints each staked quantity it shows (and every
time, median, ratio or distance an engine run gives it) as one line
`DEV_SEEN<TAB>date<TAB>package<TAB>program<TAB>quantity<TAB>cell<TAB>value<TAB>where-printed`, and writes the same
lines (without the first field) to its own file `$S/dev/seen/<pkg>.tsv`, which it truncates at its start, so two
packages never write one file. The session lead builds the committed file from those files after the last development
run: `cat $S/dev/seen/*.tsv | sort -u > conformance/omega/gw_infer1_runs/DEV_SEEN.tsv`, with the rows the session
lead saw outside the tests added by hand (the blind author's own counts in its `LOG.md`).

The logits stay in scratch and in the bank ref `refs/bank/<date>/kernel.gw.infer1/logits-s<n>` (the session lead
writes it as section 8's `bank`, over a tar of `$RUN/eq` and `$RUN/g8` without `.norm.logits`, about 450 MB a session).

Rerun lines (stake block):

```
GW_INFER1_SCRATCH=<dir> GW_INFER1_INSTRUMENT_COMMIT=<commit> bash engine/kernel/gw_infer1/run.sh --session <1|2|3> --out conformance/omega/gw_infer1_runs/s<n>
GW_INFER1_SCRATCH=<dir> GW_INFER1_INSTRUMENT_COMMIT=<commit> bash engine/kernel/gw_infer1/run.sh --session <n> --part <name> --out conformance/omega/gw_infer1_runs/s<n>
GW_INFER1_SCRATCH=<dir> GW_INFER1_INSTRUMENT_COMMIT=<commit> GW_INFER1_RATCHET=<RATCHET checkout> bash engine/kernel/gw_infer1/run.sh --part build --out conformance/omega/gw_infer1_runs
GW_INFER1_SCRATCH=<dir> GW_INFER1_INSTRUMENT_COMMIT=<commit> bash engine/kernel/gw_infer1/run.sh --final --out conformance/omega/gw_infer1_runs
bash engine/kernel/gw_infer1/run.sh --dry-run --session <n>      # prints the plan (parts, programs, gates, dependencies); runs nothing
```

`--session <n>` alone runs `pre` and every part in the order of section 2.6. A part refuses to start when a dependency
is not green in `$R` (G3 from `s1`). A part is restartable only when its last attempt did not complete (`error`, killed
with no part record, or `void-load`): a new attempt `a<k+1>` starts; a completed attempt is never rerun. `run.sh` is
under `nice -n 19` throughout; it never runs two engine parts at once.

The session lead's order: the instrument commit (with `INSTRUMENT.sha256`); `--part build`; commit `lists/cores.*`
alone; commit the rest of `lists/`; the blind returns and `g7.recipe.json` committed under
`conformance/omega/gw_infer1_blind/`; sessions 1, 2, 3; `--final`; `bank` for every seal and logits ref.

### 11.1 Command lines

Every program below reads `GW_INFER1_SCRATCH` (required) and, when it runs an engine, `GW_INFER1_INSTRUMENT_COMMIT`
through the guard. `run.sh` passes `--session <n>`, `--part <name>`, `--attempt <k>` (the `a<k>` of its files) and
`--out $R` wherever a row names them. Exit codes as the conventions: 0 done and green, 1 red or stopped, 2 an error of
its own, 3 a DIFFERS found, 4 stopped by the hour bound. Optional flags in brackets.

| program | command line | called by | reads | writes |
|---|---|---|---|---|
| `cores.mjs` | `node cores.mjs --out $S/data [--only <CORE>] [--seed-gi-plus-one]` | `run.sh` (build), `g3.mjs` (P3) | RATCHET's `model.safetensors` (`GW_INFER1_RATCHET`) | section 3.1's files |
| `onnx_gen.mjs` | `node onnx_gen.mjs --all --out $S/data/graphs`; one graph as section 9.9 | `run.sh` (build), `g8.mjs` | cores | `.onnx` files, one JSON line each |
| `ks_write.mjs` | `node ks_write.mjs --all --out $S/data/dense`; one file as section 9.9 | `run.sh` (build), `g8.mjs` | cores | `.safetensors` files, one JSON line each |
| `build_ratchet.sh`, `fetch_ort.sh`, `fetch_ks.sh` | `bash <script>` | `run.sh` (build) | RATCHET's checkout, the npm tarballs | `$S/target/`, `$S/build/`, `$S/dl/` |
| `build_rten.sh` | `bash build_rten.sh <lists dir>` | `run.sh` (build) | `$S/dl/rten-src` | `$S/build/rten-dist/`, `$S/build/rten-opt/`, `<lists dir>/rten_build.txt` |
| `provenance.mjs` | `node provenance.mjs --cores --out <lists dir>`; `--build --out <lists dir>`; `--instrument` | `run.sh` (build); the session lead (`--instrument`, before the instrument commit) | section 3.8 | section 3.8; `INSTRUMENT.sha256` |
| `page/driver.mjs` | `node page/driver.mjs --regime --out $R/regime.json` | `run.sh` (pre) | the browser | `regime.json` |
| `gates/g0.mjs`, `g11.mjs`, `g1.mjs` | sections 9.2, 9.3, 9.4 | `run.sh` | as stated there | `$R/gates/` |
| `gates/g2.mjs` | `node gates/g2.mjs --session <n> --out $R` | `run.sh` (pre) | pins, `pinsgw.json` | `$RUN/g2/`, `$R/gates/g2.json` |
| `gates/g3.mjs` | `node gates/g3.mjs --session 1 --out $R` | `run.sh` (pre, session 1) | `cores.sha256`, the blind `gen.sha256` | `$R/gates/g3.json` |
| `gates/g7.mjs` | `node gates/g7.mjs --counts --session <n> --out $R` (pre); `node gates/g7.mjs --session <n> --out $R` (E); `node gates/g7.mjs --exchange --core <c> --seq <s> --session <n> --out $R` | `run.sh`; the session lead (`--exchange`) | the blind directory, `g7.recipe.json`, K-S's normalised files | `g7.counts.json`, `g7.json` |
| `equality.mjs` | `node equality.mjs --session <n> --part E\|J1\|J2\|J3 --attempt <k> --out $R [--first-run-only]`; `node equality.mjs --rerun --session <n> --out $R`; `node equality.mjs --sessions --out conformance/omega/gw_infer1_runs` (final) | `run.sh` | cores, sequences, engine files | `$RUN/eq/`, `$RUN/cmp/`, `$R/eq/`, the part record; `final/sessions.tsv` |
| `equality_page.mjs` | `node equality_page.mjs --session <n> --part E --attempt <k> --out $R [--first-run-only] [--rerun]` | `run.sh` | as the page producers | `$RUN/eq/<page dirs>/`, `$RUN/page/E.a<k>.*`, its part record lines |
| `gates/g4.mjs`, `g5.mjs`, `g12.mjs` | `node gates/g<N>.mjs --session <n> --part E\|J1\|J2\|J3 --out $R` | `run.sh` | `$R/eq/*.tsv`, the records and normalised files | `$R/gates/g<N>.<part>.json` |
| `gates/g6.mjs` | `node gates/g6.mjs --session <n> --attempt <k> --out $R` | `run.sh` (E) | `$RUN/page/E.a<k>.put.jsonl` | `$R/gates/g6.E.json` |
| `gates/g8.mjs` | `node gates/g8.mjs --session <n> --part F1\|F2 --attempt <k> --out $R [--first-run-only]` | `run.sh` | graphs, dense files, `E` | `$RUN/g8/`, `$R/g8/`, `$R/gates/g8.<part>.json`, the part record |
| `timing/node.mjs` | `taskset -c 2,3 nice -n 19 node timing/node.mjs --session <n> --part G\|A --attempt <k> --out $R` | `run.sh` | cores, `E` | raw and side files, the part record |
| `timing/page.mjs` | `node timing/page.mjs --session <n> --part GC\|B\|C1\|C2\|D1\|D2 --attempt <k> --out $R`; `node timing/page.mjs --probe-regime --server <file> --session <n> --out $R` (P10c) | `run.sh`; `g10.mjs` (P10c) | as `node.mjs`, graphs, dense files, `$RUN/g8/` | as `node.mjs`; sealed lines through `seal.mjs` |
| `timing/beside.mjs` | `node timing/beside.mjs --session <n> --out $R` | `run.sh` (C1, after its read) | S32's batch graph, `$RUN/g8/` | `$R/timing/beside.jsonl` |
| `timing/cold.mjs` | `node timing/cold.mjs --session <n> --part H --attempt <k> --out $R` | `run.sh` | as `page.mjs` | raw and side files (sealed through `seal.mjs`), `$RUN/cold/`, the part record |
| `gates/g9.mjs` | `node gates/g9.mjs --session <n> --attempt <k> --out $R` (it runs P9 and P9b itself) | `run.sh` (H, after `cold.mjs`) | `$RUN/sealed/page/H.a<k>.fetch.jsonl`, the sealed side lines' keys | `$R/gates/g9.json` (counts), `$RUN/sealed/g9/` (rows) |
| `gates/g10.mjs` | section 9.14 | `run.sh` (G, GC; final) | raw and side files | `$R/gates/g10a.<part>.json`; `final/` |
| `timing/seal.mjs` | section 8 | `run.sh` (`pack`); the session lead (`bank`) | `$RUN/sealed/` | the pack, `$R/seal.json` |
| `score.mjs`, `score_sealed.mjs` | sections 10.1, 10.4 | `run.sh --final` (`score.mjs` only); the research lead's word (`score_sealed.mjs`) | the committed record; the packs | the results document |
| `test/<pkg>.mjs` | `node test/<pkg>.mjs` | the package's author; the session lead | section 12 | scratch only; `DEV_SEEN` lines on standard output |

## 12. The development guard and the development tests

**The guard** (`lib/guard.mjs`, E). Every program that runs an engine calls, before it opens any core, graph or dense
file:

```js
assertAllowed({engines: ['K-S', ...],                  // arm ids, as create's opts.id
               modules: [{key, sha256}],               // every engine module and glue file it will load
               cores: [{name, sha256, file}],          // bit-class arms: the core files; tolerance arms: their source_core
               seqs: [{name, sha256}],
               timing: null | {a: {id, module_sha256, core_sha256}, b: {id, module_sha256, core_sha256}},
               cold: false | true,                     // part H's trials and every development cold trial
               recorded_time: false | true,            // the program will write or print a time (seconds, stderr, a sweep)
               pageEngine: false})
```

The ORT, RT and KS adapters' `create` takes `opts.source_core` (section 4), and the caller passes it here, so a graph
or dense file is held to the core it was written from.

**Open.** The guard is open when all of these hold, each checked at the call (`guard.state()` prints which fails):

1. `GW_INFER1_INSTRUMENT_COMMIT` is a full commit id that is an ancestor of `forward/gw-infer1`'s head (`git merge-base
   --is-ancestor <commit> forward/gw-infer1`), so a scratch or test commit cannot open it;
2. `INSTRUMENT.sha256` at that commit (`git show <commit>:engine/kernel/gw_infer1/INSTRUMENT.sha256`) lists every
   instrument file, and each file's sha256 in the working tree now equals its line;
3. the green `conformance/omega/gw_infer1_runs/s<n>/gates/g0.json` of the running session names that commit in its
   `commit` field (no other path is read, and no environment variable moves it);

and, for a core outside the four pinned (stake §4: the digests "committed alone after the freeze and before any engine
reads a core outside the four pinned"):

4. `conformance/omega/gw_infer1_runs/lists/cores.sha256` is committed on `forward/gw-infer1` in a commit that descends
   from the instrument commit, equals `$S/data/cores.sha256` byte for byte, and lists the core's sha256; or the core is a
   plant copy written by `lib/plant.mjs` under `$RUN/plants/` with its record `plant.json` naming the gate and plant.

When open, the guard allows every staked run, the KS arm (RATCHET's page engine, `pageEngine: true`) included.

**Closed** (every development run, stake §18 items 2 and 3). The guard allows only:

- cores whose sha256 is one of `pinsgw.json`'s four, and, for ORT, RT and KS, graph or dense bytes whose
  `source_core` is one of those four (a plant copy of a core, a plant graph or a plant dense file is refused);
- sequences T1, T2, T3 and T4 by sha256 (T4 with its reset at 100);
- no `KS` engine (it is never run before the instrument commit);
- timing (`timing` or `cold` set) only of the engine `NEUTRAL`, or of the K-S module (`gw.wasm`, sha256 `319939cf...`)
  with `a` and `b` equal in module and core bytes (A against A'). Every other module timed is refused, whatever the
  other instance of the call. So two separate calls (two cold trials, or two Node timing calls in one harness) cannot
  together time two different engines;
- `recorded_time: false` for every producer: while closed, `produce.mjs` and `rn.mjs` write `"seconds": null`, `rn.mjs`
  discards `trace`'s time line, and `--first-run-only` (of `produce.mjs`, `rn.mjs`, `equality.mjs`, `g8.mjs`) is
  refused (section 3.3).

It throws `Error('guard: <reason>')` and the program exits 2. In a page the driver applies the guard to every `load`,
`run`, `first` and `cold` command before sending it. Development test E runs `g0.mjs` against a scratch commit with
`--out` under `$S/dev/`, which the guard never reads, so that commit cannot open it.

Stake §18 item 2 lets an engine run "only the lane's four pinned cores on T1 to T4 for equality". A tolerance arm has
no equality in bits: its check on a pinned core is its distance from the pin file. C1's function checks below (ORT and
RT on the pinned cores' TRUE graphs, T1 and T3 only, distances only, no time) are read as inside that item, and they
are kept off G8's staked sequences (T2, T5; T4 opens with T2's first 100 bytes); every quantity they print goes into
`DEV_SEEN.tsv` under stake §18 item 5 (section 14, item 35).

**Development runs that need a staked input** use stand-ins named here: timing schedules take `seqs` from T1 to T4
(`schedule({..., seqs: ['T2', 'T3']})`, section 7.2); ties take `lib/tie.mjs`'s `dev: {dir}`, the pin logits files A1's
test writes under `$S/dev/pins/<core>/<seq>.logits` and holds to `pinsgw.json` (section 7.6); the cold tie uses S32's
pin file on T2. `gates/g8.mjs --dev --core S32` (C2's and the integrator's test of G8's page flow) runs ORT's and
RT's TRUE graphs of one pinned core on T1 and T3 in place of T2 and T5, with the pin files as the kernel's logits,
and runs no plant; its output goes under `$S/dev/g8/`. Every `--dev` flag and every `dev:` option is refused while the
guard is open, and a program run without it while the guard is closed stops at the guard: a staked session cannot
take a stand-in, and a development run cannot take a staked input.

**Development tests** (each package's `test/<pkg>.mjs`; run before the instrument commit; a staked quantity any of them
prints goes into `DEV_SEEN.tsv`, section 11):

| package | runs | limited to |
|---|---|---|
| A1 | `cores.mjs` writes all 27 cores and 7 sequences (a generator, no engine); the four pinned cores and T1 to T3 equal `pinsgw.json` and `gwcores.sha256`; `produce.mjs` K-S, K-J, R-W, `rn.mjs`, `gwrun` on the 16 pins, each equal to `pinsgw.json`, every record with `seconds: null`, written to `$S/dev/pins/`; `--states 0` on S32/T2 against `pinsgw.json`'s `gw-state` picks; `--states-all` on S32/T1 | S16, S32, S64, S32P; T1 to T4; no time recorded |
| A2 | `cmp.mjs logits` on pin files and planted copies of those files (a comparer reads them; no engine runs on them); `cmp.mjs timing` on hand-written raw files and on the neutral module's lines; `normalise.mjs` on pin files and on hand-made files with planted non-finite steps (no engine); `g2.mjs` without plant P2 (P2's planted core is not a pinned core; P2 runs first in session 1's `pre`), and P2's sector arithmetic on `--states-all` output; `g4.mjs` (a); `g5.mjs` and `g12.mjs` on the pins' T4; `g3.mjs` with P3 on `cores.mjs` output against itself; `g7.mjs`'s recipe machinery on a stand-in evaluator over pinned runs | pinned cores, T1 to T4 |
| B | the server's headers, logs, `/steal`, PUT; the driver's launch, placement, tree, keys, CDP switch, `--regime`; the page host's `load`, `equality` and `first` for K-S/C, K-J/C, R-W/C against Node; G6 with P6; `warmup` and `block` on the neutral module and on K-S/C A against A2 | pinned cores, T1 to T4; neutral module |
| C1 | `onnx_gen.mjs` on S32 (both graphs, round trip, plants a to d written and decoded, counts; a generator, no engine); ORT and RT `create` and `pass` on the TRUE graphs of S16 to S32P on T1 and T3 only, as a function check against the pin files (distances only, no time; T2 and T4 are left out, since G8's staked distances are read on T2 and T4 opens with T2's first 100 bytes); the reset of the step regime checked by running T1 twice in one instance; zero-length past tensors accepted by both (section 14, item 12); `first(byte)` on T1's first byte; `fetch_ort.sh`, `build_rten.sh` whole | pinned cores' TRUE graphs, T1 and T3; no planted graph is run; no time taken |
| C2 | `ks_write.mjs` on S16Z to S32PZ (a writer; the files read back with its own reader, header names and shapes against `model.safetensors`'s header, plants a to c written, counts); `fetch_ks.sh`; `arms/ks.mjs` against a mock glue the test writes (an object with the functions `engine.js` exports, by their names and argument order as read from RATCHET's `engine.js` source, returning fixed rows), so that `create`, `pass`, `first`, `info` and `dispose` are exercised with no engine; `engine.wasm` only compiled and its imports and exports listed (`WebAssembly.compile`, `Module.imports`, `Module.exports`), never instantiated; G8's arithmetic (distances, VOID, the ladder's bookkeeping) on hand-made logits arrays | the KS engine never runs (no `createEngine`, no instantiation); no planted graph or file is run; G8's plants run first in session 1's F1 and F2 |
| D1 | `timing/core.mjs`'s schedule (pure); `node.mjs` and `page.mjs` on the neutral module (cells and GATE design) and on K-S or K-S/C A against A2; `seal.mjs` writer, `pack`; `g10.mjs a` on neutral-module lines | neutral module; one module (`gw.wasm`) A against A2 on pinned cores, T1 to T4 |
| D2 | `cold.mjs` trials on the neutral module and on K-S/C A against A2 on S32; G9 with P9 and P9b on the neutral module and K-S/C | as D1 |
| E | `run.sh --dry-run`; `g0.mjs` against a scratch commit of a test branch tree (no push), `--out` under `$S/dev/`; `g11.mjs`; `provenance.mjs --instrument`; `score.mjs` on a hand-written fixture record (values written by hand, no engine) | no engine |

## 13. Read against the stake

| stake | requirement | file |
|---|---|---|
| §3 | K-S through `kernel_host.mjs` (`gw_core_base`, `gw_core`, `gw_reset`, `gw_step`, `gw_why`, `gw_pos`) | `kernel_host.mjs`, `arms/kernel.mjs` |
| §3 | K-J, K-S/C, K-J/C, R-W/C | `kernel_host.mjs`, `arms/rw.mjs`, `page/host.js`, `equality_page.mjs` |
| §3 | H-R `gwrun` arguments, logits, `.json` with refused steps and `why` | `examples/gwrun.rs` |
| §3 | R-N binary `91bb0658`, R-W module `8ef7581e`, rebuilt from `git archive` | `build_ratchet.sh`, `node/rn.mjs`, `arms/rw.mjs`, G1 |
| §3 | B-JS producer in session 3, evaluator of G7 | `equality.mjs` (J), `gates/g7.mjs` |
| §3 | KS: committed `engine.wasm` `84e8f955` through unchanged `engine.js` | `fetch_ks.sh`, `arms/ks.mjs` |
| §3 | ORT 1.31.1 wasm `4b884c20`, SIMD, `numThreads = 1`, `proxy = false`, own origin | `fetch_ort.sh`, `arms/ort.mjs`, `page/server.mjs` |
| §3 | RT build: Makefile target, `wasm-bindgen` 0.2.105, optimiser with `wasm-opt` 132, copy aside, `SKIP_WASM_OPT` unset, both digests, "Skipping" or equal digests → NOT-READ; G1 names both, versions, command line | `build_rten.sh`, `lists/rten_build.txt`, `score.mjs` (rule 6) |
| §3 | the unoptimised RT file not timed; one TRUE run on S32, its distance printed | `gates/g8.mjs` (F2) |
| §3 | dense form: `F`, `P` in f64 rounded once; codes hashed in Node; plants a, b, c and flags | `ks_write.mjs` |
| §3 | ONNX graphs: own encoder and decoder, round trip by sha256, the operators, eps, scale, mask, baked codes, `Gelu` tanh opset 20; plants a to d and flags | `onnx_gen.mjs` |
| §3 | runtime defaults; G8 on the timing settings | `arms/ort.mjs`, `arms/rt.mjs`, `gates/g8.mjs` |
| §3 | reported beside: onnxruntime-node, R-N's time, ORT on more threads, pages, bytes, pairwise distances, `cpuUsage` | `node/ortnode.mjs`, `timing/beside.mjs`, `node/rn.mjs`, adapters' `info`, `provenance.mjs` (`sizes.tsv`), `gates/g8.mjs`, `timing/node.mjs` |
| §3 | the history each arm is given; arm A | `lib/names.mjs` (cells), adapters |
| §4 | the draw rule, seeds, the 27 cores, HOT, COLD, ZEROS, ungated, skeleton mapping | `cores.mjs`, `lib/names.mjs` |
| §4 | digests committed alone before any engine reads a new core | `provenance.mjs --cores`, `lib/guard.mjs`, section 11 |
| §4 | ZEROS's counts printed | `cores.mjs`, `gates/g3.mjs`, `gates/g7.mjs` |
| §4 | COLD's four subnormal counts printed before any gate reads COLD's logits | `gates/g7.mjs --counts` in `pre` (from the blind `eval.mjs`), before G4; G3's digest read comes first (section 14, item 32) |
| §5 | T1 to T7, resets, step counting through a reset, R-N two processes | `cores.mjs`, `node/rn.mjs`, `normalise.mjs` |
| §6 | per-producer refusal reading; normalised files; unequal refusal steps are DIFFERS | `normalise.mjs`, `equality.mjs` |
| §6 | work count: 1,736 written steps a core, HOT against 1,069 | `gates/g12.mjs` (records' `written`) |
| §6 | rule 1: every pair, both comparers, three sessions, every differing cell with counts, producers and feet named | `equality.mjs`, `score.mjs` |
| §6 | rule 2: page against Node, digests in the page checked by the host; every differing cell printed as rule 1 | `equality_page.mjs`, `equality.mjs` (`compareRule2`), `gates/g6.mjs`, `differs.tsv`, `counts.tsv`, `score.mjs` |
| §6 | speed form: unread cells and reasons, NOT-READ conditions, separation, M, L, `exp(L)`, bound, own nulls, the full set of each cell | `lib/readcells.mjs`, `score.mjs`, `score_sealed.mjs` |
| §6 | rules 3, 5, 6, 8 answered | `score.mjs` |
| §6 | rules 4 and 7: "read and sealed", G10b's EXACT row, rule 7's ORT and RT cells whole (group `COLD-OPEN`), NOT-READ at once | `score.mjs`; answers by `score_sealed.mjs` |
| §6 | rule 6: rten graph not loaded → its cells unread and listed | `arms/rt.mjs` (`create` throws), `timing/page.mjs` (`loaded: false`), `score.mjs` |
| §6 | rule 7: tie of a one-step trial; G8's one-byte runs | `timing/cold.mjs`, `lib/tie.mjs`, `gates/g8.mjs` |
| §7 | the unit; `performance.now()`; `cpuUsage`; steal per pass; processor per pass (Node) and per block (page) | `timing/core.mjs`, `timing/node.mjs`, `timing/page.mjs`, `page/server.mjs` (`/steal`), `page/driver.mjs`, `lib/procfs.mjs` |
| §7 | A, A', B, B'; 3 warm-up passes kept; six rounds of three blocks, rotation, session 2 reversed, T2/T5 alternation, session 3 T5 first; 12 passes an instance a pair | `timing/core.mjs` |
| §7 | rule 7: 72 trials a cell, no warm-up, a new browser a trial; settling ratio printed | `timing/cold.mjs`, `score.mjs`, `score_sealed.mjs` |
| §7 | groups frozen; band, M, separated; each cell's own band | `lib/names.mjs`, `cmp.mjs`, `score.mjs` |
| §7 | void and its scope | `cmp.mjs` (sheet §9) |
| §7 | the labels in the raw files | `timing/core.mjs`, section 3.6 |
| §7 | the chance bound and own-null figure printed | `score.mjs` |
| §7 | tie of a pass; T2/T5 against memoising; plant ties from `E` alone | `lib/tie.mjs` |
| §7 | placement on 2,3 and 0,1; `taskset -a -p` after launch; checked each block start; `nice -n 19` | `run.sh`, `page/driver.mjs` |
| §7 | loadavg before and after, CPU model; void above 4.0, once more, second void unread | `run.sh`, `lib/procfs.mjs` |
| §7 | threads, SIMD, pages beside each time | adapters' `info`, side file, `score.mjs` |
| §7 | disk probe | `run.sh` |
| §7 | the seal: one folder, pack with sha256 and bytes, bank ref, gates print EXACT or a count, `score_sealed.mjs` not called by `run.sh` | `timing/seal.mjs`, `gates/g10.mjs`, `run.sh`, `score_sealed.mjs` |
| §7 | twelve parts, J1 to J3; each part prints its unsealed arms' measured pass times before its read; the hour bound printed and its stop | `run.sh`, `equality.mjs`, `gates/g8.mjs`, `timing/*.mjs` (section 7.8) |
| §7 | the seal over every form of a sealed time: raw and side lines, the hour bound, the fetch and put logs and every absolute clock of parts B and H | `timing/seal.mjs`, `page/server.mjs` log paths, `run.sh` (`.run.json`), sections 3.6, 7.5, 8 |
| §8 | gate order; every row printed; plants on copies; sector counts first; no timeout | `run.sh`, `lib/gate.mjs`, `lib/plant.mjs` |
| §8 | G0, P0 | `gates/g0.mjs`, `INSTRUMENT.sha256` |
| §8 | G1, P1 | `gates/g1.mjs`, `provenance.mjs` |
| §8 | G2 (K-S, K-J, H-R by `pingw` and `gwrun`, R-N, R-W), P2 with its count on S32/T1 printed before G2 runs | `gates/g2.mjs`, `node/produce.mjs --states-all` |
| §8 | G3, P3; red stops the run | `gates/g3.mjs`, `cores.mjs --seed-gi-plus-one`, `run.sh` |
| §8 | G4 (a) five pairs, (b) every real pair | `gates/g4.mjs`, `cmp.mjs`, `equality.mjs` |
| §8 | G5, R-N rows, P5 | `gates/g5.mjs`, `node/rn.mjs`, `kernel_host.mjs` marker |
| §8 | G6, P6 | `gates/g6.mjs`, `page/host.js` marker |
| §8 | G7: P7 count over S32/T1 and the C2 fallback chosen before the 20 runs; 20 runs; P7; P7b on COLD/T1; exchanges capped at three, states after exchange named | `gates/g7.mjs`, `g7.recipe.json` |
| §8 | G8: terms, floor, plants a to d, VOID and 8 replacements, (i), (ii) printed, EXP bound, ladder, one-byte runs, P8 with sectors, red per core | `gates/g8.mjs`, `onnx_gen.mjs`, `ks_write.mjs` |
| §8 | G9: new process and profile, one context and page, cache disabled, no-store, unique URLs, fetch once, process keys; P9, P9b; warm second load printed | `gates/g9.mjs`, `timing/cold.mjs`, `page/driver.mjs`, `page/server.mjs` |
| §8 | G10a: GATE groups, A A' A'' and three plants with their sectors printed first, `L_G`, P2-doubled and P14 separated, digests, regime rows, isolation and tick; P10c; red stops the host's parts | `timing/node.mjs`, `timing/page.mjs`, `gates/g10.mjs`, `run.sh` |
| §8 | G10b: M = 24, digests, separations, median rule, both comparers EXACT (sealed groups inside the seal) | `gates/g10.mjs` |
| §8 | G11, P11 | `gates/g11.mjs` |
| §8 | G12, P12 | `gates/g12.mjs`, `kernel_host.mjs` marker |
| §9 | the blind map of names; G3, G4, G7, G10b with the blind files | `lib/names.mjs`, the gates named |
| §10 | three sessions: session 2's order of arms and producers, session 3's T5 first and B-JS | `timing/core.mjs`, `equality.mjs`, `run.sh` |
| §10 | the hour bound in every part; N not lowered by hand | `run.sh`, part programs |
| §11 | a surprise: a DIFFERS is run again in order on the same bytes, the files compared, the repeating cells returned; the other conditions printed | `equality.mjs --rerun`, `equality_page.mjs --rerun`, `rerun.tsv`, `run.sh`, `score.mjs` |
| §18 | (1) to (3) development limits (no time of two engines in any record; only the pinned cores and T1 to T4; the guard opened only by the instrument commit on the branch and, for new cores, by the committed cores list); the instrument commit listed by sha256 | `lib/guard.mjs`, `INSTRUMENT.sha256`, section 12 |
| §18 | (4) a change after the commit voids timed sessions | `gates/g0.mjs`, `score.mjs` (one commit for all sessions) |
| §18 | (5) "seen during development" | `DEV_SEEN.tsv`, `score.mjs` |
| §18 | results document, committed record, logits and packs in scratch and bank refs | `score.mjs`, section 11, `timing/seal.mjs` |
| stake block | `rerun:` line | `run.sh`, section 11 |
| stake block | "the result line names the full set of each cell" | `score.mjs` |

## 14. Where the stake is silent or hard

**Choices where the stake is silent.**

1. `kernel_host.mjs` carries the stake's own name for the K-S host (stake §3) and `arms/kernel.mjs` re-exports it, so
   every caller imports an arm from `arms/`.
2. `INSTRUMENT.sha256` carries stake §18's "listed by sha256"; G0 checks it beside the instrument commit's blobs.
3. Parts `build`, `pre` and `final` are added. G10b is over three sessions, so it cannot sit inside one session's run;
   `final` holds it, the cross-session byte compare and the scoring, and session 3's pack is made after `final` so
   that the comparers' sealed group outputs fall inside `seal-s3` (no fourth ref name).
4. J1 to J3 run right after E; the stake names the parts, not their place.
5. Reset files hold the decimal digits and one LF. The sheet does not fix the bytes, so G3 compares the 27 cores and 7
   sequences by sha256 (what the stake names) and the reset files by their integer.
6. Warm-up lines carry `block` 0 and the null pairs' labels; the comparers ignore them (sheet §9).
7. The hour bound's estimate is taken from a phase W that warms every instance of every cell before any read, all
   instances kept alive for the part; part H takes one untimed probe trial per arm; E, J, F take a first-run sweep.
8. Rule 7's trials all read T2's first byte; the T2/T5 alternation is not applied to one-step trials (the stake ties
   them to step 0 of T2 only).
9. Rule 7's `t0` is the page's first fetch of an arm file; launch, the page's own load and the import of all five arm
   adapters (every trial imports every adapter, whatever its arm) are outside and the same bytes for every arm.
10. In part H rounds are outermost and cells inside; in warm parts cells run one after the other.
11. ORT and RT instances import their glue under distinct URLs, since each glue holds one wasm instance per module
    record; otherwise "two instances of the same bytes" is one runtime.
12. The with-past graph starts from zero-length past tensors; the input and output names are fixed in section 4. Whether
    ORT and rten accept a zero-length dimension is read in C1's development test on S32/T1. If a runtime refuses it,
    the generator also writes, for that runtime's use at a reset only, the same nodes without the past inputs
    (`<CORE>.past0.onnx`: inputs `token`, `pos`; outputs `logits`, `present_k_<l>`, `present_v_<l>` of one row), the
    adapter runs it at position 0 and the with-past graph from position 1, and G8 gates the pair as the with-past
    graph. The form is settled by the session lead before the instrument commit, which is where a graph's form
    belongs (stake §18 item 3); a graph a runtime still does not load leaves its cells unread, as stake rule 6 states.
13. P7 is run on S32/T1, where its sector is counted; S32 is not a G7 gate core. Its count, and the C2 fallback when
    the count is 0, come before G7's 20 runs.
14. P5 runs on S32/T7; P12 on T3 of every core; P1 flips bit 0 of byte 100 of `gw.wasm`; G4's planted pairs come from
    G2's K-S S32/T1 file, the one-bit pair at bit 0 of logit (0, 0).
15. P2's sector is counted on S32/T1 before G2 runs: `65 - z + 48,896`, with `z` the steps 0 to 64 whose final-norm
    entry 0 is a signed zero, computed from K-S's states of the unplanted pin by the sheet's layer norm.
16. The tie reference `E` is this session's K-S Node normalised file.
17. G1 runs in two stages: the files on disk in `pre`, every record's opened-bytes digests after each part. Plant
    graphs and plant dense files are named by sha256 in G8's rows, not in the committed list.
18. G11 decides on `gw.wasm` and `kernel.wasm` and prints the other modules beside; it reads modules with `wasm-tools
    1.263.0 print`, as GW4 does.
19. An attempt with load above 4.0 before it starts is void and not started.
20. Any red among G0 to G5, G7, G11, G12 stops the session, since each is a gate of rule 1 or of every rule and every
    other rule's precondition needs rule 1. A red G6 makes rules 2 to 7 NOT-READ but not rules 1 and 8, so `run.sh`
    skips the page parts and still runs J, G and A. A DIFFERS is run again in order on the same bytes and compared, then
    the session stops and returns (stake §11).
21. A G9 trial that fetches an `/f/` file outside the arm's list is red: such a file is not named in G1's list.
22. Rule 4's and rule 7's NOT-READ answers are "printed at once" when their condition "holds without any sealed time"
    (stake §6), and "no cell read" is one of the conditions; a sealed cell is unread when a pass's digest voids it.
    Stake §7's point 3 lets a gate over sealed lines print "EXACT or the count of rows that differ". So G10b gives two
    counts a sealed group, the cells open to a read and those of them void in some session, to
    `final/g10b.sealed.json` and to one printed line; `lib/readcells.mjs` decides "no cell read" from the counts. Which
    cell is void stays in the seal, and no per-cell flag is committed.
23. A completed part attempt is never rerun; only an incomplete or load-voided one is.
24. G12 counts written steps, as stake §6 states ("expected written steps"). On HOT it prints both the written and the
    normalised count against 1,069: R-N and R-W write every step there (1,736), and the normalised count is the one
    1,069 describes. A non-finite step written on another core reaches rule 1 as DIFFERS, not as a red G12.
25. `process.cpuUsage()` and the cold trials' process keys go in the side file (the sheet's nine keys of a raw line do not hold them;
    stake §7 and G9 require them). In parts B and H every absolute clock (side lines' `t_start`, process keys, raw steal
    counters, the part's start and end times, the page server's logs) goes only under `sealed/`: the gaps between
    unsealed readings would give the sealed times by subtraction. The committed side lines there carry `steal_delta`.
    Part H prints only ORT's and RT's probe times; K-S/C's probe goes to the seal with KS's and R-W/C's, since K-S/C
    is arm A of the two sealed cold cells. Rule 7's ORT and RT cells are printed whole from a comparer run on those two
    cells alone (group `COLD-OPEN`), so no figure of group COLD leaves the seal.
26. The logits bank ref is named `refs/bank/<date>/kernel.gw.infer1/logits-s<n>`; the stake names only the seal's.
27. Every page is cross-origin isolated and `host.js` refuses otherwise, except the P10c probe.
28. A placement check that finds a process off 2,3 re-places it and marks the block's side lines; only the GATE parts
    make it a red row (G10a's regime row), since the stake gives no consequence elsewhere.

**Points where the stake cannot be carried out as written.**

29. G9's plant P9 ("the HTTP cache on and the same URL") cannot show "a missing fetch" while the server sends
    `Cache-Control: no-store`, which G9 itself requires: a no-store response is never stored, so the second trial
    fetches again. P9 is built as Amendment 1 states (`conformance/omega/GW_INFER1_AMEND1.md`): the plant's
    server copy sends `Cache-Control: max-age=3600`, the cache switch is off, both trials use the same URLs in one
    browser process, and the plant's row is the fetch log's (row (i)).
30. "A cell whose own nulls exceed `L` is named" (stake §7): `L` is the largest `|ln n|` over every null of the group,
    the cell's own included, so `own_L <= L` always. `score.mjs` names the cells whose `own_L` equals `L` (the cells
    that set the band); the literal condition never fires (Amendment 1, item 3).
31. Every plant is a change to a copy (stake §8). P6 is a marker edit in a copy of `page/host.js`, the page host the
    stake names, served by the committed server from the plant tree; P10c and P9 are marker edits in a copy of
    `page/server.mjs`. No committed file carries plant code.
32. COLD's subnormal counts are "printed before any gate reads COLD" (stake §4); G3 reads COLD's bytes (its digest)
    before any evaluator is allowed to read a new core (stake G3: "before any engine reads a core outside the four pinned"), and
    the counts need an evaluator. Both orders cannot hold. The counts are printed in `pre` right after G3, before part
    E, so before every gate that reads COLD's logits (G4, G5, G7, G12): Amendment 1, item 2.
33. G2's "H-R through `pingw`": `pingw` writes its cores from the referee, not from the core files; G2 holds its 16
    files to `pinsgw.json` as staked, and G1 cannot name the cores `pingw` used by digest of opened files (it opens
    none).
34. `$S/target/release/examples` holds `gategw_ref`, `gwcore` and `pingw` (checked in the mend); `gwrun` is not there.
    `build_ratchet.sh` builds `gwrun` by name, and `pingw` by name again so that G1 names the binary as built for the
    run.
35. Stake §18 item 2 lets an engine run the four pinned cores on T1 to T4 "for equality". C1's development test runs
    ORT and RT on the pinned cores' TRUE graphs on T1 and T3 and prints their distance from the pin files, with no
    time taken: a tolerance arm's check of equality is a distance. It is kept off T2 and T4, so no distance G8 stakes
    (T2, T5) is seen before the gates. Every quantity it prints goes into `DEV_SEEN.tsv` (stake §18 item 5), and the
    reading is reported to the research lead with the results.

## 15. Review and mend

Two readers read this file against the frozen stake (reader 1 and reader 2, each with findings F1 onward). Each claim
was checked against the stake and against the code or scratch file it names. "Held" means the finding stands and the
file was changed where named; "not held" gives the reason.

| id | held | fixed where |
|---|---|---|
| R1-F1 | held | §6.1 (`--log`, `--putlog` under `$RUN/sealed/page/` in parts B and H), §8 (sealed paths and the table), §9.13 (G9 reads them there, prints EXACT or a count), §11 layout |
| R1-F2 | held | §3.6 ("Absolute clocks in parts B and H": `t_start`, keys and raw steal only under `sealed/`, `steal_delta` committed), §7.5 (`start_iso`, `end_iso` of B and H only in `sealed/run/`), §8 table (`timing/cold.mjs`, `gates/g9.mjs`, `run.sh`), §14 item 25 |
| R1-F3 | held | §3.3 (`seconds` null while the guard is closed; `gwrun` null always), §5.1, §5.2 (`trace`'s time line discarded while closed), §12 (`recorded_time`, `--first-run-only` refused while closed) |
| R1-F4 | held | §12 (open only for a commit that is an ancestor of `forward/gw-infer1`, with `INSTRUMENT.sha256` at that commit equal to the tree, `g0.json` read only from the session's committed record path; a new core also needs `lists/cores.sha256` committed after the instrument commit and equal to `$S/data/cores.sha256`; test E's `g0.json` under `$S/dev/`), §9.2 (`commit` in G0's JSON) |
| R1-F5 | held | §12 (closed state: timing and cold trials only of `NEUTRAL` or of `gw.wasm` A against A'; every other module timed is refused, so separate calls cannot time two engines) |
| R1-F6 | held | §9.12 (G12 counts `written`; HOT prints written and normalised against 1,069), §13 row §6, §14 item 24 |
| R1-F7 | held | §9.1 table (a red G6 skips the page parts and still runs J, G, A), §2.6 (`F1`'s dependency), §14 item 20 |
| R1-F8 | held | §9.8 (counts in `pre`; P7's count and the fallback before the 20 runs; then the runs, P7, P7b), §13 row §8 G7, §14 item 13 |
| R1-F9 | held | §7.8 (every part prints its unsealed arms' warm-up medians or first-run times before its read; sealed ones only to `sealed/hour/`), §7.5 (`warmup_medians`, `first_run`), §13 row §7 |
| R1-F10 | held | §9.1 table (`equality.mjs --rerun`, `equality_page.mjs --rerun`, then return), §3.5 (`rerun.tsv`), §11.1, §13 row §11 |
| R1-F11 | held | §3.5 (`differs.tsv`, `counts.tsv` hold rule 2's pairs with a `rule` column), §10.2 rule 2 row, §13 row §6 |
| R1-F12 | held | §9.14 (G10a prints the three plants' sectors, 256, 102, 8, checked against `variantSteps`), §13 row §8 G10a |
| R1-F13 | held | §9.5 (the count on S32/T1 from `--states-all` and the sheet's norm: `65 - z + 48,896`), §5.1 (`--states-all`), §14 item 15 |
| R1-F14 | held | §12 development tests A2 (`g2.mjs` without P2), C1 and C2 (no planted graph or file run; G8's plants first in session 1), closed guard refuses plant copies |
| R1-F15 | held | §7.4 and §14 item 9 (every trial imports all five adapters before `t0`; the window starts at the arm's first file) |
| R1-F16 | held | §9.14, §8 table, §2.7 `readcells`, §14 item 22; the mend's per-cell flags file was replaced in the session lead's read by two counts a sealed group (S6 below) |
| R1-F17 | held | §10.3 ("Rule 7's open cells", group `COLD-OPEN`), §10.2 rule 7 row, §11 layout, §14 item 25 |
| R2-F1 | held | §2.7 (every shared file's exports with argument and return types; `names.mjs`'s identifiers and fields) |
| R2-F2 | held | §11.1 (a command line for every program `run.sh`, a gate or another package calls, with caller, reads and writes) |
| R2-F3 | held | §5.5 (`equality.mjs` launches every Node and native producer and makes the directories; `run.sh` never does), §5.3 (`gwrun` has no first-run mode; its estimate is `equality.mjs`'s wall time around the first call), §1 |
| R2-F4 | held | §7.5 (two files with one writer each: `<part>.a<k>.json` by the program, `<part>.a<k>.run.json` by `run.sh`; the E, J and F fields `runs`, `producers`, `first_run`), §10.2 rule 1 row |
| R2-F5 | held | §6.1 (`routes.json` format), §6.2 (`routesFor(names, lists, extra)` types; plant files as extra routes), §2.4 (`/f/plant/<sha256>`), §6.4 (`first` and `run` commands) |
| R2-F6 | held | §6.1 (`--store` is `$RUN`), §6.4 (`put` is `eq/<PRODUCER_DIR>/<CORE>/<SEQ>`), §11 layout (`page/store/` removed) |
| R2-F7 | held | as R1-F3; §5.3 (`gwrun` writes `"seconds": null`) |
| R2-F8 | held | §7.2 (`schedule`'s `seqs` for development runs), §7.6 and §2.7 (`lib/tie.mjs`'s `dev: {dir}` over the pin files), §12 ("Development runs that need a staked input") |
| R2-F9 | held | §4 (`opts.source_core` for every arm), §12 (`assertAllowed`'s `cores` takes the tolerance arms' source core; plant graphs and files refused while closed) |
| R2-F10 | held | §4 (`opts.id`; `refused[].step` is the sequence step; the `refused: why <n>` pattern), §5.1 (`--states s` runs on to the end and writes the normal record), §3.3 |
| R2-F11 | held | §9.9 (`entries` in G8's JSON; `g8.mjs` writes `tie.json` and `onebyte.json` to `$RUN/g8/` and `$R/g8/`), §9.2 (`commit` in G0's JSON), §2.7 (`g.entry`, `g.set`) |
| R2-F12 | held | §6.2 (`page/driver.mjs --regime` writes `regime.json`, run by `run.sh` in `pre`), §11 (`DEV_SEEN` lines and the session lead's append command), §2.6 `pre` row |
| R2-F13 | held | §4 (RT: `initSync` or `init`, `findNode`, `run(Uint32Array, Tensor[], Uint32Array)`, `intTensor`, `floatTensor`, `floatData`, `free`; ORT: `BigInt64Array` int64 inputs); checked against `$S/build/rten-dist/rten.d.ts` |
| R2-F14 | held | §14 item 34 (`gwcore` and `pingw` are present beside `gategw_ref`; only `gwrun` is built new) |
| R2-F15 | held | §6.4 (`logits_head_hex` dropped; the tie reads `$RUN/cold/<trial>.logits`), §7.6 |

**The session lead's read of the mend** (against the stake's §6 to §8 and §18, before the build). Each row is a change
made to this file after the mend:

| id | what | where |
|---|---|---|
| S1 | part F1 runs KS, a sealed arm (stake §7, "Sessions and parts": "except the sealed arms' times, which go only to the seal"): KS's first-run times, F1's page logs and F1's start and end times go only under `sealed/`; F1 prints ORT's first-run lines and only the verdict of the hour bound | §2.6, §3.6, §3.7, §6.1, §7.5, §7.8, §8 |
| S2 | G3 compares the instrument's files with the blind generator's output made here with `--skeleton` (the returned `gen.sha256` has no K core), takes every digest itself, and holds the returned list to this run | §1, §9.6 |
| S3 | G7's recipe is a list of text operations (`replace`, `clone`, `append`) written by the session lead; the mend's form could not count a plant on a constant defined outside EXP | §9.8 |
| S4 | parts B and H print over their sealed lines only EXACT or a count for the digest tie (stake §7, "The seal", point 3), not a line a trial | §8 |
| S5 | the development function check of ORT and RT is on T1 and T3 only, off G8's staked sequences; `g8.mjs --dev` takes T1 and T3; the KS adapter is tested on a mock glue and `engine.wasm` is never instantiated before the instrument commit | §12, §14 item 35 |
| S6 | G10b gives two counts a sealed group in place of a per-cell void flag; "no cell read" is decided from the counts | §2.7, §8, §9.14, §10.2, §10.3, §14 item 22 |
| S7 | a runtime that refuses a zero-length past is answered by a position-0 graph from the same generator, settled before the instrument commit | §14 item 12 |
| S8 | plant P9 as Amendment 1 states | §9.13, §14 item 29 |
| S9 | Playwright loaded through `createRequire`; `DEV_SEEN` rows written per package | §6.2, §11 |

Kept from the mend after a second look: every cold trial imports all five adapters before `t0`, so the part outside
the window is the same bytes for every arm and the window opens at the arm's first file (stake rule 7: "from the start
of the first fetch to the first logits"; the files of an arm are its module, its glue and its core, graph or dense
file, section 9.13); part H keeps K-S/C's probe time in the seal with KS's and R-W/C's.
