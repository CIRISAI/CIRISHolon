// cost of one kernel instance: compile, instantiate, RSS per instance in one thread, and per worker thread
// usage: node mem.mjs <wasm> <instances> <workers>
import { readFileSync } from 'node:fs';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
const rss = () => process.memoryUsage().rss / 1048576;
if (!isMainThread) {
  const t0 = performance.now();
  const inst = new WebAssembly.Instance(workerData.mod, {});
  const t1 = performance.now();
  parentPort.postMessage({ ms: t1 - t0, pages: inst.exports.memory.buffer.byteLength / 65536 });
  setTimeout(() => {}, 1500);
} else {
  const [path, nI, nW] = [process.argv[2], +process.argv[3], +process.argv[4]];
  const bytes = readFileSync(path);
  global.gc?.();
  const r0 = rss();
  let t0 = performance.now(); const mod = new WebAssembly.Module(bytes); const tc = performance.now() - t0;
  const r1 = rss();
  const keep = []; const ti = [];
  for (let i = 0; i < nI; i++) { t0 = performance.now(); keep.push(new WebAssembly.Instance(mod, {})); ti.push(performance.now() - t0); }
  const r2 = rss();
  const pages = keep[0].exports.memory.buffer.byteLength / 65536;
  // touch every page of one instance: the committed cost if a tier writes its whole region
  const u8 = new Uint8Array(keep[0].exports.memory.buffer); const t2 = performance.now();
  for (let p = 0; p < u8.length; p += 4096) u8[p] = 0;
  const tt = performance.now() - t2; const r3 = rss();
  const rw0 = rss(); const ws = [];
  const msgs = await Promise.all(Array.from({ length: nW }, () => new Promise((res) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { mod } }); ws.push(w); w.on('message', res); })));
  const rw1 = rss();
  console.log(JSON.stringify({ file: path.split('/').slice(-3).join('/'), bytes: bytes.length, pages, declared_MiB: pages / 16,
    compile_ms: +tc.toFixed(1), rss_compile_MiB: +(r1 - r0).toFixed(1),
    inst_ms_first: +ti[0].toFixed(2), inst_ms_median: +ti.sort((a, b) => a - b)[ti.length >> 1].toFixed(2),
    rss_per_instance_MiB: +((r2 - r1) / nI).toFixed(2), touch_all_ms: +tt.toFixed(1), rss_touch_all_MiB: +(r3 - r2).toFixed(1),
    workers: nW, rss_per_worker_MiB: +((rw1 - rw0) / nW).toFixed(1), worker_inst_ms_median: +msgs.map((m) => m.ms).sort((a, b) => a - b)[nW >> 1].toFixed(2) }));
  ws.forEach((w) => w.terminate());
}
