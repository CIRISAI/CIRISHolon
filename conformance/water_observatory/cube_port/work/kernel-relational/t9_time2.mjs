import { readFileSync } from 'node:fs';
const bytes = readFileSync('/home/user/cirisai/cirisholon/engine/kernel/kernel_relational_simd.wasm');
const e = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
const now = () => Number(process.hrtime.bigint()) / 1e6;
const med = a => a.slice().sort((x,y)=>x-y)[a.length>>1];
function hostInit(L, sched) { e.fd_init(L, sched, Math.PI/24, -1/3, 0.28); e.fd_set_twist(0.015,0.015,0.015); const m = L>>1; e.fd_set_cell(m,m,m,0,0,Math.SQRT1_2,0); e.fd_set_cell((m+1)%L,m,m,1,0,0,Math.SQRT1_2); }
for (const sched of [1, 0, 2]) {
  hostInit(24, sched); e.fd_beat(20);
  const a = []; for (let i = 0; i < 200; i++) { const t = now(); e.fd_beat(1); a.push(now()-t); }
  const b = []; for (let i = 0; i < 200; i++) { const t = now(); e.fd_beat_inv(1); b.push(now()-t); }
  const t0 = now(); e.fd_beat(200); const batch = (now()-t0)/200;
  console.log(`L=24 sched=${sched}: fd_beat(1) median ${med(a).toFixed(3)} ms, min ${Math.min(...a).toFixed(3)}, p90 ${a.slice().sort((x,y)=>x-y)[180].toFixed(3)}; fd_beat_inv(1) median ${med(b).toFixed(3)}; fd_beat(200)/200 = ${batch.toFixed(3)} ms; beats/s at median = ${(1000/med(a)).toFixed(0)}`);
}
// first-call (cold) cost
const e2 = new WebAssembly.Instance(new WebAssembly.Module(bytes), {}).exports;
e2.fd_init(24, 1, Math.PI/24, -1/3, 0.28); e2.fd_set_cell(12,12,12,0,0,1,0);
let t = now(); e2.fd_beat(1); console.log('cold first fd_beat(1) at L=24:', (now()-t).toFixed(3), 'ms'); t = now(); e2.fd_beat(1); console.log('second:', (now()-t).toFixed(3), 'ms');
t = now(); const m = new WebAssembly.Module(bytes); const i3 = new WebAssembly.Instance(m, {}); console.log('compile+instantiate:', (now()-t).toFixed(3), 'ms');
