// Read-only probe: instantiate the relational SIMD kernel the way live_simd.html does and
// print the first mark records, to see which bytes hold colour, tag and kind.
import { readFileSync } from "node:fs";
const path = process.argv[2];
const bytes = readFileSync(path);
const mod = await WebAssembly.compile(bytes);
console.log("imports", WebAssembly.Module.imports(mod).length, "exports", WebAssembly.Module.exports(mod).map((x) => x.name + ":" + x.kind).join(" "));
const { exports: e } = await WebAssembly.instantiate(mod, {});
const mem = e.memory;
console.log("memory pages", mem.buffer.byteLength / 65536);
const L = 12, sched = 1;
e.fd_init(L, sched, Math.PI / 24, -1 / 3, 0.28);
e.fd_set_twist(0.015, 0.015, 0.015);
const mid = Math.floor(L / 2);
e.fd_set_cell(mid, mid, mid, 0, 0, Math.SQRT1_2, 0);
e.fd_set_cell((mid + 1) % L, mid, mid, 1, 0, 0, Math.SQRT1_2);
for (const beats of [0, 1, 3]) {
  if (beats) e.fd_beat(beats === 1 ? 1 : 2);
  const count = e.fd_scene_marks(2048, 0.055);
  const ptr = e.rs_marks_ptr();
  const dv = new DataView(mem.buffer);
  console.log(`after ${beats} beat(s): marks ${count} at 0x${ptr.toString(16)}; norm2 ${e.fd_norm2()}; copies ${[0, 1, 2].map((k) => e.fd_copy_norm2(k).toFixed(6)).join(" ")}`);
  const kinds = new Map();
  let bad = 0;
  for (let i = 0; i < count; i++) {
    const b = ptr + i * 52;
    const kind = dv.getUint8(b + 48), flags = dv.getUint8(b + 50);
    kinds.set(kind, (kinds.get(kind) || 0) + 1);
    if (kind < 1 || kind > 12 || flags > 3) bad++;
    for (let k = 0; k < 40; k += 4) if (!Number.isFinite(dv.getFloat32(b + k, true))) { bad++; break; }
  }
  console.log("  kinds", JSON.stringify([...kinds]), "records failing holon-draw's decode rules", bad);
  for (let i = 0; i < Math.min(3, count); i++) {
    const b = ptr + i * 52;
    const f = [];
    for (let k = 0; k < 40; k += 4) f.push(+dv.getFloat32(b + k, true).toPrecision(5));
    console.log(`  rec ${i}: f32[0..9] ${JSON.stringify(f)} | bytes40-43 ${[40, 41, 42, 43].map((k) => dv.getUint8(b + k)).join(",")} | bytes44-47 ${[44, 45, 46, 47].map((k) => dv.getUint8(b + k)).join(",")} | kind ${dv.getUint8(b + 48)} detail ${dv.getUint8(b + 49)} flags ${dv.getUint8(b + 50)} variant ${dv.getUint8(b + 51)}`);
  }
}
