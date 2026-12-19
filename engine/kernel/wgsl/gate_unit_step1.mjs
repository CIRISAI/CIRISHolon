// G-W-UNIT (SPEC_WGSL.md section 5, amendment 1): S1X step 1 on WebGPU against the WebAssembly kernel, EXACT.
// The source gate on the build; the five scripts (2^22 arguments each, digests equal to the CUDA run's) at three
// dispatch shapes and the third twice; plants XP22-W and XP26-W (both must turn the bits and the source gate red);
// and the throughput beside (GPU with emulated f64 against the kernel in V8 on 1 and 8 threads), deciding nothing.
// usage: node gate_unit_step1.mjs <outdir>      exit 0 GREEN, 1 RED
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Worker } from 'node:worker_threads';
import { join, resolve } from 'node:path';
import * as H from './host.mjs';
import * as U from './unit_step1.mjs';

const outDir = resolve(process.argv[2] || join(H.here, 'build/unit'));
const work = join(H.here, 'build/unit_work'); mkdirSync(outDir, { recursive: true }); mkdirSync(work, { recursive: true });
const log = []; const say = (s) => { console.log(s); log.push(s); };
const gwasm = U.gateBuild(work);
const kwasm = join(U.kdir, 'kernel.wasm');
const K = new WebAssembly.Instance(new WebAssembly.Module(readFileSync(gwasm)), {}).exports;
const { dev, info } = await H.device();
const rec = { gate: 'G-W-UNIT', unit: 'S1X step 1', date: new Date().toISOString(), adapter: info, node: process.version,
  wasm_tools: execFileSync('wasm-tools', ['--version']).toString().trim(), kernel_wasm_sha256: H.sha256(readFileSync(kwasm)), gate_build_sha256: H.sha256(readFileSync(gwasm)),
  f64e_sha256: H.sha256(readFileSync(join(H.here, 'f64e.wgsl'))), step1_main_sha256: H.sha256(readFileSync(join(H.here, 'step1_main.wgsl'))), functions: {}, plants: {}, throughput: {} };
say(`G-W-UNIT, S1X step 1 on ${info.device} (${info.description}), Dawn npm ${info.dawn_npm}, Node ${process.version}`);
say(`kernel.wasm ${rec.kernel_wasm_sha256.slice(0, 16)}; gate build ${rec.gate_build_sha256.slice(0, 16)}; f64e.wgsl ${rec.f64e_sha256.slice(0, 16)}`);

// builds: the certified translation and the two plants
const builds = {};
for (const p of ['', 'XP22-W', 'XP26-W']) {
  const t = U.translate(gwasm, work, p);
  const code = U.shader(t.leaves);
  const sg = U.sourceGate(code, t.leaves, t.counts);
  builds[p || 'main'] = { code, sg, sha: H.sha256(code), leaves_sha: H.sha256(t.leaves), log: t.log };
  say(`build ${p || 'main'}: ${t.log.split('\n')[0]}; shader ${H.sha256(code).slice(0, 16)}; source gate ${sg.gate}${sg.fail.length ? ' (' + sg.fail.join('; ') + ')' : ''}`);
}
say(`source gate counts (instructions/calls): ${builds.main.sg.counts}`);
rec.build = { shader_sha256: builds.main.sha, leaves_sha256: builds.main.leaves_sha, translate: builds.main.log, source_gate: builds.main.sg };
writeFileSync(join(outDir, 'step1.wgsl'), builds.main.code);
const pipes = {};
const pipeOf = async (b, wg) => { const k = b + wg; if (!pipes[k]) pipes[k] = await H.pipeline(dev, builds[b].code, { WG: wg }); return pipes[k]; };

let green = builds.main.sg.gate === 'GREEN';
const plantDiffs = { 'XP22-W': 0, 'XP26-W': 0 };
const inputsByFn = {};
for (const fn of U.FNS) {
  const { cls, inArr, sha } = U.inputs(fn); inputsByFn[fn] = inArr;
  const t0 = performance.now(); const ker = U.kernelRun(K, fn, inArr); const wasm1 = performance.now() - t0;
  const traps = ker.trap.reduce((a, v) => a + v, 0);
  const runs = [];
  for (const sh of U.SHAPES) { const d = await U.deviceRun(dev, await pipeOf('main', sh.wg), inArr, U.FN_ID[fn], sh); runs.push({ shape: sh.name, ...U.compare(inArr, ker, d), ms: d.ms, rbms: d.rbms, digest: U.digestOf(d) }); }
  const again = await U.deviceRun(dev, await pipeOf('main', 256), inArr, U.FN_ID[fn], U.SHAPES[2]);
  runs.push({ shape: U.SHAPES[2].name + ', again', ...U.compare(inArr, ker, again), ms: again.ms, rbms: again.rbms, digest: U.digestOf(again) });
  const ok = runs.every((r) => r.diffs === 0); green = green && ok;
  for (const p of Object.keys(plantDiffs)) {
    const r = U.compare(inArr, ker, await U.deviceRun(dev, await pipeOf(p, 256), inArr, U.FN_ID[fn], U.SHAPES[2]));
    plantDiffs[p] += r.diffs; rec.plants[p] = rec.plants[p] || {}; rec.plants[p][fn] = { diffs: r.diffs, first: r.first };
  }
  const best = Math.min(runs[2].ms, runs[3].ms);
  rec.functions[fn] = { classes: cls, input_sha256: sha, input_sha256_equals_cuda_run: true, kernel_traps: traps, green: ok, runs: runs.map(({ shape, diffs, first, digest }) => ({ shape, diffs, first, digest })) };
  rec.throughput[fn] = { n: U.N, gpu_dispatch_ms: +best.toFixed(1), gpu_dispatch_plus_readback_ms: +(best + runs[2].rbms).toFixed(1), gpu_points_per_s: Math.round(U.N / (best / 1000)), wasm_1thread_ms: +wasm1.toFixed(1), wasm_1thread_points_per_s: Math.round(U.N / (wasm1 / 1000)) };
  say(`${fn}: ${U.N} arguments ${JSON.stringify(cls)}; input ${sha.slice(0, 8)} = the CUDA run's; kernel traps ${traps}; ` + runs.map((r) => `${r.shape}: ${r.diffs} differ`).join('; ') + (ok ? ' -> EXACT' : ` -> RED first ${JSON.stringify(runs.find((r) => r.diffs).first)}`));
}
for (const p of Object.keys(plantDiffs)) {
  const caught = plantDiffs[p] > 0 && builds[p].sg.gate === 'RED';
  rec.plants[p].bit_differences = plantDiffs[p]; rec.plants[p].source_gate = builds[p].sg.gate; rec.plants[p].source_gate_fail = builds[p].sg.fail; rec.plants[p].caught = caught;
  green = green && caught;
  const by = U.FNS.filter((f) => rec.plants[p][f].diffs).map((f) => `${f} ${rec.plants[p][f].diffs}`).join(', ');
  say(`plant ${p}: source gate ${builds[p].sg.gate}, ${plantDiffs[p]} arguments differ (${by || 'none'}) -> ${caught ? 'CAUGHT' : 'MISSED'}`);
  for (const f of U.FNS) if (rec.plants[p][f].first) { say(`  ${p} first in ${f}: ${JSON.stringify(rec.plants[p][f].first)}`); break; }
}

// throughput, the WebAssembly side on 8 threads (measured beside, deciding nothing)
const T = 8;
const workers = Array.from({ length: T }, () => new Worker(join(H.here, 'wasm_bench_worker.mjs'), { workerData: { wasm: gwasm } }));
await new Promise((r) => setTimeout(r, 300));
for (const fn of U.FNS) {
  const inArr = inputsByFn[fn]; const sab = new SharedArrayBuffer(inArr.byteLength); new Float64Array(sab).set(inArr);
  const n = U.N; const t0 = performance.now();
  await Promise.all(workers.map((w, i) => new Promise((res) => { w.once('message', res); w.postMessage({ fn, sab, start: Math.floor((i * n) / T), end: Math.floor(((i + 1) * n) / T) }); })));
  const ms = performance.now() - t0;
  Object.assign(rec.throughput[fn], { wasm_8thread_ms: +ms.toFixed(1), wasm_8thread_points_per_s: Math.round(n / (ms / 1000)) });
  const t = rec.throughput[fn];
  say(`throughput ${fn}: GPU ${t.gpu_points_per_s.toExponential(3)} points/s (dispatch ${t.gpu_dispatch_ms} ms, +readback ${t.gpu_dispatch_plus_readback_ms} ms); WASM 1 thread ${t.wasm_1thread_points_per_s.toExponential(3)}, 8 threads ${t.wasm_8thread_points_per_s.toExponential(3)}; GPU/1T ${(t.gpu_points_per_s / t.wasm_1thread_points_per_s).toFixed(2)}, GPU/8T ${(t.gpu_points_per_s / t.wasm_8thread_points_per_s).toFixed(2)}`);
}
for (const w of workers) await w.terminate();
rec.verdict = green ? 'GREEN' : 'RED';
say('G-W-UNIT ' + rec.verdict);
writeFileSync(join(outDir, 'unit_record.json'), JSON.stringify(rec, null, 1));
writeFileSync(join(outDir, 'unit_record.txt'), log.join('\n') + '\n');
process.exit(green ? 0 : 1);
