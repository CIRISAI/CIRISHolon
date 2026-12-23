import { readFileSync } from "node:fs";
const bytes = readFileSync(process.argv[2]);
const { instance } = await WebAssembly.instantiate(bytes, {});
const e = instance.exports;
const L = 12, mid = L / 2;
const style = e.rs_style_ptr();
const i32 = new Int32Array(e.memory.buffer, style, 16);
console.log("STYLE at 0x" + style.toString(16), "before fd_init:", Array.from(i32).join(","));
e.fd_init(L, 1, Math.PI / 24, -1 / 3, 0.28);
console.log("STYLE after fd_init:", Array.from(i32).join(","));
e.fd_set_twist(0.015, 0.015, 0.015);
e.fd_set_cell(mid, mid, mid, 0, 0, Math.SQRT1_2, 0);
e.fd_set_cell((mid + 1) % L, mid, mid, 1, 0, 0, Math.SQRT1_2);
e.fd_beat(1);
i32[3] = 7; // STYLE + 12: the kind $sphere stamps; 7 is holon-draw's Kind::Sphere
const count = e.fd_scene_marks(2048, 0.055), ptr = e.rs_marks_ptr();
const dv = new DataView(e.memory.buffer);
let ok = 0;
for (let i = 0; i < count; i++) {
  const b = ptr + i * 52;
  const kind = dv.getUint8(b + 48), flags = dv.getUint8(b + 50);
  let fin = true;
  for (let k = 0; k < 40; k += 4) if (!Number.isFinite(dv.getFloat32(b + k, true))) fin = false;
  if (kind >= 1 && kind <= 12 && (flags & ~3) === 0 && fin) ok++;
}
console.log(`with STYLE+12 = 7: ${count} records, kind byte of record 0 = ${dv.getUint8(ptr + 48)}, ${ok} of ${count} pass holon-draw's decode rules (kind 1..12, flags <= 3, ten finite f32)`);
// time one beat and one marks call at L = 24
e.fd_init(24, 1, Math.PI / 24, -1 / 3, 0.28);
e.fd_set_cell(12, 12, 12, 0, 0, Math.SQRT1_2, 0);
e.fd_set_cell(13, 12, 12, 1, 0, 0, Math.SQRT1_2);
let t0 = performance.now(); for (let k = 0; k < 20; k++) e.fd_beat(1); const beat = (performance.now() - t0) / 20;
t0 = performance.now(); let n = 0; for (let k = 0; k < 20; k++) n = e.fd_scene_marks(2048, 0.055); const marks = (performance.now() - t0) / 20;
console.log(`L = 24: fd_beat(1) ${beat.toFixed(2)} ms, fd_scene_marks ${marks.toFixed(3)} ms returning ${n} (cap 2048 of ${24 ** 3} cells), |norm2 - 1| ${Math.abs(e.fd_norm2() - 1).toExponential(2)} after 20 beats`);
