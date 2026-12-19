// micro.mjs: Node-only timing, kernel vs Rust, of scene 1 (KBENCH-1): no browser, no drawing.
//   (a) one walk step as the page takes it: the frame that takes an engine step (Rust: hl_advance(dt) with the cost of a step;
//       kernel: d1_frame(dt) returning 1), which is the step, the density pass, the selection and the sections. Mean and median over
//       whole restart cycles (the walk restarts every 15 steps, so a cycle is 15 steps, 450 frames at rate 2, dt = 1/60).
//   (b) one non-step frame's build: Rust hl_view_world; kernel d1_draw_build(1.0) + acuity_apply (camera block from hl_acucam,
//       as the harness writes it once).
// env: CYCLES (default 4), REP (default 40, repeats for (b)), KBEFORE=path/to/older.wasm (timed interleaved with kernel.wasm),
//      KERNEL=path (default ../kernel.wasm).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url));
const CYCLES = +(process.env.CYCLES || 4), REP = +(process.env.REP || 40), W = 1280, H = 800, DPR = 1, DT = 1 / 60;
const med = (a) => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
const ms = (f) => { const t = process.hrtime.bigint(); f(); return Number(process.hrtime.bigint() - t) / 1e6; };
const f3 = (x) => x.toFixed(3);

// ---- Rust, driven as engine_rust.js drives it
const rmod = await WebAssembly.compile(fs.readFileSync(path.join(here, "rust/holon_draw_ladder.wasm")));
const env = {};
let rw = null;
for (const im of WebAssembly.Module.imports(rmod)) env[im.name] = im.name === "host_text" ? (p, l, s, out) => { const o = new Float32Array(rw.memory.buffer, out, 8); o.fill(0); o[4] = 1; o[5] = 1; return 0; } : () => 0;
rw = (await WebAssembly.instantiate(rmod, { env })).exports;
rw.hl_band(0, 0, 0);
let at = -1; for (let i = 0; i < rw.hl_story_len(); i++) if (rw.hl_story_scene(i) === 1) { at = i; break; }
if (at < 0) throw new Error("scene 1 is not in the story");
const home = { z: rw.hl_story_home(at, 0), yaw: rw.hl_story_home(at, 1), pitch: rw.hl_story_home(at, 2) };
rw.hl_overlay(0, 0); rw.hl_story_begin(at);
const rbuild = () => rw.hl_view_world(home.z, home.yaw, home.pitch, W, H, DPR, 0);
rbuild();
const cptr = rw.hl_scratch(0x180), cn = rw.hl_acucam(cptr);
const acam = Uint8Array.from(new Uint8Array(rw.memory.buffer, cptr, cn));
// a step frame is one far above the typical advance (the typical one is microseconds): cut at 1 ms
const radv = [];
for (let i = 0; i < 40; i++) rw.hl_advance(DT);
for (let i = 0; i < 450 * CYCLES; i++) radv.push(ms(() => rw.hl_advance(DT)));
const rstep = radv.filter((x) => x > 1.0);

// ---- Kernel(s)
async function load(p) {
  const k = (await WebAssembly.instantiate(fs.readFileSync(p), {})).instance.exports;
  k.d1_new();
  const b = new Uint8Array(k.memory.buffer, k.acu_cam(), 0x180);
  b.set(acam.subarray(4), 4); new DataView(k.memory.buffer).setInt32(k.acu_cam() + 0xC8, 0, true); b.set(acam.subarray(0, 4));
  k.d1_frame(DT); k.d1_draw_build(1.0); k.acuity_apply();
  return k;
}
const paths = [process.env.KERNEL || path.join(here, "../kernel.wasm")];
if (process.env.KBEFORE) paths.push(process.env.KBEFORE);
const ks = []; for (const p of paths) ks.push(await load(p));
const steps = ks.map(() => []);
for (let i = 0; i < 450 * CYCLES + 40; i++) ks.forEach((k, j) => { let took = 0; const t = ms(() => { took = k.d1_frame(DT); }); if (took && i >= 40) steps[j].push(t); });
const builds = ks.map(() => []);
for (let i = 0; i < REP * 8; i++) ks.forEach((k, j) => builds[j].push(ms(() => { k.d1_draw_build(1.0); k.acuity_apply(); })));
const rbuilds = []; for (let i = 0; i < REP * 8; i++) rbuilds.push(ms(rbuild));

console.log(`(a) step frame (ms)      rust mean ${f3(mean(rstep))} median ${f3(med(rstep))} (n=${rstep.length})   kernel mean ${f3(mean(steps[0]))} median ${f3(med(steps[0]))} (n=${steps[0].length})   kernel/rust mean ${f3(mean(steps[0]) / mean(rstep))} median ${f3(med(steps[0]) / med(rstep))}`);
console.log(`(b) build+acuity (ms)    rust median ${f3(med(rbuilds))}   kernel median ${f3(med(builds[0]))}   kernel/rust ${f3(med(builds[0]) / med(rbuilds))}`);
if (ks.length > 1) console.log(`    vs the older kernel, interleaved:  step frame mean ${f3(mean(steps[1]))} -> ${f3(mean(steps[0]))} (x${f3(mean(steps[1]) / mean(steps[0]))});  build+acuity median ${f3(med(builds[1]))} -> ${f3(med(builds[0]))} (x${f3(med(builds[1]) / med(builds[0]))})`);
const amort = (st, b) => (mean(st) / 30 + b);
console.log(`    mean frame, step amortised over 30 frames + build+acuity:  rust ${f3(rstep.length ? mean(rstep) / 30 + med(rbuilds) : 0)}  kernel ${f3(amort(steps[0], med(builds[0])))}  kernel/rust ${f3(amort(steps[0], med(builds[0])) / (mean(rstep) / 30 + med(rbuilds)))}`);
