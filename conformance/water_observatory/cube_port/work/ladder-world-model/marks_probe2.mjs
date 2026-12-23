import { readFileSync } from "node:fs";
const bytes = readFileSync(process.argv[2]);
const { instance } = await WebAssembly.instantiate(bytes, {});
const e = instance.exports;
console.log("arity:", Object.keys(e).filter((k) => typeof e[k] === "function").map((k) => `${k}/${e[k].length}`).join(" "));
const L = 12;
e.fd_init(L, 1, Math.PI / 24, -1 / 3, 0.28);
e.fd_set_twist(0.015, 0.015, 0.015);
const mid = L / 2;
e.fd_set_cell(mid, mid, mid, 0, 0, Math.SQRT1_2, 0);
e.fd_set_cell((mid + 1) % L, mid, mid, 1, 0, 0, Math.SQRT1_2);
e.fd_beat(1);
const count = e.fd_scene_marks(2048, 0.055), ptr = e.rs_marks_ptr();
const u8 = new Uint8Array(e.memory.buffer);
const colours = new Map(); let tagNonZero = 0, kindNonZero = 0, auxNonZero = 0;
const dv = new DataView(e.memory.buffer);
let rmin = Infinity, rmax = 0, pmin = Infinity, pmax = -Infinity;
for (let i = 0; i < count; i++) {
  const b = ptr + i * 52;
  const c = [40, 41, 42, 43].map((k) => u8[b + k]).join(",");
  colours.set(c, (colours.get(c) || 0) + 1);
  if (dv.getUint32(b + 44, true) !== 0) tagNonZero++;
  if (u8[b + 48] | u8[b + 49] | u8[b + 50] | u8[b + 51]) kindNonZero++;
  for (let k = 16; k < 40; k += 4) if (dv.getFloat32(b + k, true) !== 0) { auxNonZero++; break; }
  const r = dv.getFloat32(b + 12, true); rmin = Math.min(rmin, r); rmax = Math.max(rmax, r);
  for (const k of [0, 4, 8]) { const p = dv.getFloat32(b + k, true); pmin = Math.min(pmin, p); pmax = Math.max(pmax, p); }
}
console.log(`fd_scene_marks: ${count} records; rs_mark_count() ${e.rs_mark_count()}; colours at 40-43 ${JSON.stringify([...colours])}; records with nonzero bytes 44-47: ${tagNonZero}; with nonzero bytes 48-51: ${kindNonZero}; with nonzero f32 16..39: ${auxNonZero}; size[0] ${rmin.toExponential(3)}..${rmax.toExponential(3)}; pos ${pmin.toFixed(4)}..${pmax.toFixed(4)}`);
