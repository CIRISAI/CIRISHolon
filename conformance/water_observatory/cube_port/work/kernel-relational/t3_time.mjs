import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const now = () => Number(process.hrtime.bigint()) / 1e6;
function hostInit(L, sched, mix = 0.28) {
  if (e.fd_init(L, sched, Math.PI/24, -1/3, mix)) throw new Error('init');
  e.fd_set_twist(0.015, 0.015, 0.015);
  const mid = Math.floor(L/2);
  e.fd_set_cell(mid, mid, mid, 0, 0, Math.SQRT1_2, 0);
  e.fd_set_cell((mid+1)%L, mid, mid, 1, 0, 0, Math.SQRT1_2);
}
const med = a => a.slice().sort((x,y)=>x-y)[a.length>>1];
for (const L of [6, 12, 18, 24]) {
  for (const sched of [0, 1, 2]) {
    hostInit(L, sched);
    for (let i = 0; i < 5; i++) e.fd_beat(1); // warm (tier-up)
    hostInit(L, sched);
    const tb = [], ti = [];
    for (let i = 0; i < 40; i++) { const t = now(); e.fd_beat(1); tb.push(now()-t); }
    for (let i = 0; i < 40; i++) { const t = now(); e.fd_beat_inv(1); ti.push(now()-t); }
    console.log(`L=${L} V=${L**3} sched=${sched}: fd_beat(1) median ${med(tb).toFixed(3)} ms (min ${Math.min(...tb).toFixed(3)}), fd_beat_inv(1) median ${med(ti).toFixed(3)} ms; per hop ${(med(tb)/15).toFixed(4)} ms; per frame ${(med(tb)/3).toFixed(3)} ms; ${(med(tb)*1e6/(15*L**3)).toFixed(1)} ns/site/hop`);
  }
}
// other calls at L=24
hostInit(24, 1); e.fd_beat(3);
const T = (name, f, n = 200) => { for (let i = 0; i < 20; i++) f(); const a = []; for (let i = 0; i < n; i++) { const t = now(); f(); a.push(now()-t); } console.log(`L=24 ${name}: median ${med(a).toFixed(4)} ms`); };
T('fd_norm2()', () => e.fd_norm2());
T('fd_copy_norm2(0)', () => e.fd_copy_norm2(0));
T('fd_charge_current(2)', () => e.fd_charge_current(2));
T('fd_scene_marks(2048,0.055)', () => e.fd_scene_marks(2048, 0.055));
T('fd_init(24,...) [zeroes 2 fields]', () => e.fd_init(24, 1, Math.PI/24, -1/3, 0.28), 50);
hostInit(24, 1);
T('fd_set_cell x1', () => e.fd_set_cell(1,2,3,0,0,0.1,0.2));
T('fd_get_re x1', () => e.fd_get_re(1,2,3,0,0));
// reading whole field via typed array
hostInit(24, 1); e.fd_beat(3);
T('JS per-cell density loop over Float64Array view (13824 cells)', () => { const f = new Float64Array(e.memory.buffer, e.fd_field_ptr(), 12*13824); let s = 0; for (let i = 0; i < 13824; i++) { let r = 0; for (let k = 0; k < 12; k++) r += f[12*i+k]**2; s += r; } return s; });
