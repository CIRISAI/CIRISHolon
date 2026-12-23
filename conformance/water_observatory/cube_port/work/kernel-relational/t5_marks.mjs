import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const mem = e.memory;
function hostInit(L, sched) {
  e.fd_init(L, sched, Math.PI/24, -1/3, 0.28); e.fd_set_twist(0.015, 0.015, 0.015);
  const mid = L >> 1; e.fd_set_cell(mid, mid, mid, 0, 0, Math.SQRT1_2, 0); e.fd_set_cell((mid+1)%L, mid, mid, 1, 0, 0, Math.SQRT1_2);
}
function active(L, thr = 1e-8) { const f = new Float64Array(mem.buffer, e.fd_field_ptr(), 12*L**3); let n = 0, mx = 0; for (let i = 0; i < L**3; i++) { let r = 0; for (let k = 0; k < 12; k++) r += f[12*i+k]**2; if (r > thr) n++; if (r > mx) mx = r; } return [n, mx]; }
for (const L of [6, 12, 24]) {
  hostInit(L, 1);
  const rows = [];
  for (let b = 0; b <= 6; b++) {
    const cnt = e.fd_scene_marks(2048, 0.055);
    const [na, mx] = active(L);
    rows.push(`beat ${b}: marks=${cnt} cells(rho>1e-8)=${na}/${L**3} max rho=${mx.toExponential(2)} copy norms=${[0,1,2].map(c=>e.fd_copy_norm2(c).toFixed(4)).join('/')} sigma=(${[0,1,2].map(a=>e.fd_charge_current(a).toFixed(4)).join(',')}) |n2-1|=${Math.abs(e.fd_norm2()-1).toExponential(1)}`);
    e.fd_beat(1);
  }
  console.log(`L=${L} PAIR_B host state:\n  ` + rows.join('\n  '));
}
// record bytes
hostInit(12, 1);
const cnt = e.fd_scene_marks(2048, 0.055), ptr = e.rs_marks_ptr(), dv = new DataView(mem.buffer);
console.log('marks', cnt, 'rs_mark_count', e.rs_mark_count(), 'ptr 0x'+ptr.toString(16));
for (let i = 0; i < cnt; i++) {
  const b = ptr + 52*i; const f = o => dv.getFloat32(b+o, true);
  console.log(` rec ${i}: pos=(${f(0)},${f(4)},${f(8)}) size=(${f(12)},${f(16)},${f(20)}) aux=(${f(24)},${f(28)},${f(32)}) angle=${f(36)} u32@40(rgba)=0x${dv.getUint32(b+40,true).toString(16)} bytes@40..43=[${[0,1,2,3].map(k=>dv.getUint8(b+40+k).toString(16)).join(' ')}] u32@44(tag)=0x${dv.getUint32(b+44,true).toString(16)} @48 kind=${dv.getUint8(b+48)} detail=${dv.getUint8(b+49)} flags=${dv.getUint8(b+50)} variant=${dv.getUint8(b+51)}`);
}
console.log('expected radius sqrt(0.5)*0.055 =', Math.fround(Math.SQRT1_2*0.055), ' pos (6+0.5)/12-0.5 =', Math.fround(6.5/12-0.5));
// cap behaviour
hostInit(24, 1); e.fd_beat(4);
console.log('L=24 after 4 beats: fd_scene_marks(2048)=', e.fd_scene_marks(2048, 0.055), ' (5000)=', e.fd_scene_marks(5000, 0.055), ' (100)=', e.fd_scene_marks(100, 0.055), ' (0)=', e.fd_scene_marks(0, 0.055), ' (-1 as u32)=', e.fd_scene_marks(-1, 0.055));
const c = e.fd_scene_marks(2048, 0.055); let zmax = -9, zmin = 9; for (let i = 0; i < c; i++) { const z = dv.getFloat32(ptr+52*i+8, true); zmax = Math.max(zmax, z); zmin = Math.min(zmin, z); }
console.log('z range covered by the 2048 emitted marks:', zmin, '..', zmax, ' (cube spans -0.479..0.479) => raster-order truncation');
// style kind
new DataView(mem.buffer).setInt32(e.rs_style_ptr()+12, 7, true); e.fd_scene_marks(4, 0.055); console.log('after STYLE+12 := 7, kind byte =', dv.getUint8(ptr+48));
// rs_put52 direct
e.rs_marks_begin(8); console.log('put52 ->', e.rs_put52(3, 1,2,3, 4,5,6, 7,8,9, 0.5, 0x11223344, 0xdeadbeef|0, 9, 2, 1), 'end ->', e.rs_marks_end());
console.log(' bytes:', Array.from(new Uint8Array(mem.buffer, ptr, 52)).map(x=>x.toString(16).padStart(2,'0')).join(' '));
