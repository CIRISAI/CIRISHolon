# GW-INFER-1: the second stage, as it stood when it stopped

The second stage was stopped on 2026-12-21, when the research lead's question moved to Plato's Key's period
(KEY-BEAT-1). This branch holds its files as the stopped workflow left them, on top of the first stage
(`forward/gw-infer1`, `STAGE1.md`). Every script parses (`node --check`); none of them has a test result on
record.

**On this branch** (23 files under `engine/kernel/gw_infer1/`): C1w (`test/c1w.mjs`, `test/onnx_walk.mjs`); D2
(`timing/cold.mjs`, `test/d2.mjs`); the timing harnesses (`timing/node.mjs`, `timing/page.mjs`, `timing/beside.mjs`);
`equality.mjs` and `equality_page.mjs`; gates G1 to G10 and G12 (`gates/g1.mjs` to `gates/g10.mjs`, `gates/g12.mjs`);
`score.mjs`; and new sections of `test/b.mjs` and `test/c2.mjs`.

**Owed:** `run.sh`; the integrator's `test/chain.mjs`; the tests the first stage left to later authors (the sections
of `test/a2.mjs` for `equality.mjs`, G4, G5 and G12, and `test/a2g.mjs` for G2, G3 and G7); a rerun of every test;
then the instrument commit and the three sessions. The blind author's `blind/` files come from their own
session.

## The session lead's decisions on the first stage's returns

These bind every package of the second stage and the integrator.

N1. The trace engine's digest. The stake (section 3, line 194) and README 2.4 abbreviate trace_engine.wasm's sha256 as 8ef7581e...0e4f; the lane's step-2 record (engine/kernel/gate_gw/logs/step2.out) and the file rebuilt here are 8ef7581efb34448c6cc2b79368cabb5ed4e2253876ea5108e2954a88c7a55e4f, and the stake's own line 1366 writes ...e4f. The stake names the file as "equal to the lane's step-2 record", so the full digest of that record is the one: lib/names.mjs and lib/guard.mjs hold it, and every program takes it from there. No file of yours spells a digest of its own for it.

N2. Part pre's order. README 9.1 lists regime.json after G11 (before), while README 6.2 says run.sh runs page/driver.mjs --regime "in pre, before G11", and G11's Chromium row reads $R/regime.json. run.sh runs pre as: G0 (with P0 inside its own run), page/driver.mjs --regime, G11 (before, with P11), G1 (files, with P1), G2 (with P2), G3 (session 1, with P3), g7.mjs --counts. The gates keep the stake's order; only the step that writes regime.json comes before the gate that reads it. The integrator reports README 9.1's line with the exact text to put there.

N3. ONNX operators. onnx_gen.mjs uses Shape, Slice and Concat besides the operators stake section 3 lists, only to carry shapes and the cache (README 4: positions 0 .. T-1 and the T x T corner of the mask cut inside the batch graph; the with-past graph keeps its cache through its inputs and outputs). The stake lists the operators that compute the function and does not say "only these"; these three compute no value of the function. C1w's walker implements them as opset 20 defines them (Shape gives int64 dims; Slice takes starts, ends, axes and steps as inputs; Concat on its axis attribute).

N4. gwrun is a Rust binary and cannot call the guard. Every caller of gwrun (equality.mjs, gates/g2.mjs, the chain test) calls lib/guard.mjs's assertAllowed before each gwrun process, with engines ['H-R'], the module {key: 'gwrun', sha256: <the binary's sha256>}, the core and the sequence, as test/a1.mjs does. pingw is G2's (session 1, pre) and runs cores outside the four pinned: nothing runs it before the instrument commit.

N5. onnxruntime-node's files. ENGINE_KEYS ortnode/onnxruntime_binding.node and ortnode/libonnxruntime.so.1 are $S/dl/ortnode/<file>, as README 2.4 says: fetch_ort.sh copies them there from the unpacked package and hard-links them into $S/build/ortnode/node_modules; when test/c1.mjs ran it whole they were written, so they exist now. $S/build/ks/ is written by fetch_ks.sh in part build; its absence before that is expected, and provenance.mjs --build stops at exit 2 until then.

N6. info_source is the object {threads, simd, pages} of README 3.6 in every adapter. arms/ks.mjs, arms/ort.mjs and arms/rt.mjs give that object; kernel_host.mjs, arms/rw.mjs and arms/neutral.mjs give a string. The integrator changes those three to the object form (the same words, one per field), and every reader reads the object.

N7. Engine bytes. ORT's create and KS's create refuse a WebAssembly.Module (env.wasm.wasmBinary and engine.js's createEngine take bytes); RT accepts either. Every host that creates an instance (page/host.js, timing/cold.mjs, g8.mjs's page flow, timing/node.mjs) passes opts.wasm as a Uint8Array, and KS's opts.dense as an ArrayBuffer.

N8. lib/plant.mjs writes plant.json's gate from the first P<n> of the label. That names the right gate for every plant it copies (P0, P1, P2, P3, P5, P6, P7, P7b, P8, P9, P9b, P10c, P11, P12). P2-doubled, P14 and P10b are timing variants made by timing/core.mjs and are never copied by it. A package that copies a file for a label the rule would misname reports it; the integrator then adds an optional gate argument to copy() and says so.

N9. Plant markers already in the tree, each found exactly once by lib/plant.mjs: kernel_host.mjs pass(): `if (t === resetAt) x.gw_reset(); // PLANT-P5` and `for (let t = 0; t < n; t++) { // PLANT-P12` (a P5 or P12 run never passes --states, since produce.mjs uses pass() only without a state flag); page/host.js put(): `  const body = bytes; // PLANT-P6`; page/server.mjs: `res.setHeader('Cache-Control', 'no-store'); // PLANT-P9` and `res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp'); // PLANT-P10c`. A plant copy of page/server.mjs runs as it stands: driver.startServer keeps --root at the committed instrument directory when serverFile is a plant path.

N10. Lettered gates. lib/gate.mjs prints a lettered gate's lines with the number alone (G10a prints "G10 ...") and writes g10a.<part>.json, as README 9.14 prints them. gate(..., {exit: false}) makes finish() and error() return the exit code instead of calling process.exit, so a main(opts) returns it.

N11. Where the first stage left an interface the README does not fix, the seams above are the interface: lib/tie.mjs reads KS's tie from $RUN/g8/KS/<CORE>/window/tie.json (g8Graph in lib/tie.mjs; G8 writes that path); lib/tie.mjs refuses arm NEUTRAL (neutral passes are tied by digest only); cmp.mjs timing refuses a group holding a sealed cell unless --out has a directory component named sealed; paths.at(runDir, out) is needed for unsealed timing lines; node/produce.mjs and node/rn.mjs take --data (default $S/data; development passes $S/dev/a1/data); H-R records carry "session": null and normalise's session argument overrides it; B-JS's own sheet-form record is <prefix>.json and the wrapper record <prefix>.bjs.json, side by side; node/ortnode.mjs takes --kernel <the kernel's logits file> from timing/beside.mjs; G0 runs P0 inside its own run (run.sh calls node gates/g0.mjs --session <n> --out $R once); build.tsv rows of blind/* hold '-' until the blind files are committed; readcells takes the attempt whose .run.json has status complete, and withSealedCounts false gives void null.

N12. The first stage's tests, rerun by the session lead after it returned, all pass: lib 215, a1 109, a2 126, b 260, c1 165, c2 137, d1 194, e 110 checks, 0 FAIL. Keep them so: add sections, weaken none.
