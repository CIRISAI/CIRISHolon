// A scene in stages by the page's controls on the kernel (../cube_k.mjs).
//   node t_scene.mjs n=27 name=sc stages='[{"set":{"faces":"all","tempK":300,"pressAtm":260},"until":"p"},{"set":{"tempK":665},"t":[30,60,90,150]}]'
// a stage ends when its condition holds ("p": the medium within 1% of the slider; "ice:0.1": that share of the water is ice) or at its last time
import fs from 'node:fs';
import { Cube, ATM } from '../cube_k.mjs';
const K = new URL('../../../../../../../engine/kernel/', import.meta.url).pathname;
const wasm = fs.readFileSync(K + 'kernel_s5f.wasm'), sheet = fs.readFileSync(K + 'sheet5.bin');
const X = new WebAssembly.Instance(new WebAssembly.Module(wasm), {}).exports; new Uint8Array(X.memory.buffer).set(sheet, X.p_base()); X.p_boot(sheet.length);
const a = Object.fromEntries(process.argv.slice(2).map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const n = Number(a.n || 9), c = new Cube(X, n, {}), stages = JSON.parse(a.stages);
c.set({ pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'all', tempK: 300 });
let w0 = process.cpuUsage(), tPrev = 0, worst = 0, hostAll = 0;
const row = (tag) => { const u = process.cpuUsage(w0), host = (u.user + u.system) / 1e6; w0 = process.cpuUsage(); hostAll += host; const s = c.stats(), F = c.F, ratio = s.time > tPrev ? host / (s.time - tPrev) : 0; tPrev = s.time; if (ratio > worst) worst = ratio;
  let one = 0, three = 0, neg = 0, kinds = {}; const m = c.m32;
  for (let q = 0; q < F.M.length; q++) { if (m[2 * q + 1] >= 0x80000000) neg++; if (F.ST[q] === 0) continue; if (F.FL[q] > 0.999999 || F.FV[q] > 0.999999 || F.FI[q] > 0.999999) one++; const i = F.XI[q] > 1e-9; if (i) kinds[F.ICE[q]] = (kinds[F.ICE[q]] || 0) + 1; if (i && (1 - F.XI[q] - F.XV[q]) > 1e-9 && F.XV[q] > 1e-12) three++; }
  console.log(`${(a.name || '').padEnd(7)} n ${n} ${tag.padEnd(9)} t ${s.time.toFixed(1).padStart(6)}  p ${(s.p / ATM).toPrecision(4)} atm  ice ${(100 * s.ice).toFixed(2)}% ${JSON.stringify(kinds)} steam ${(100 * s.vapour).toFixed(3)}%  T ${s.tMin.toFixed(2)}..${s.tMax.toFixed(2)}  one phase ${one}/${s.cells[1] + s.cells[2]} three ${three}  left ${s.left.toFixed(8)} out ${s.out.toExponential(2)}  off ${s.off} iso ${s.isoFail} bad ${s.bad} guards ${s.guards} neg ${neg}  led ${s.ledgers.join(',')}  host/water ${ratio.toFixed(3)}`); return s; };
let t = 0;
for (let i = 0; i < stages.length; i++) {
  const st = stages[i]; c.set(st.set);
  if (st.until) { const [kind, val] = st.until.split(':'); let guard = 0;
    for (;;) { t += 1; c.advanceTo(t); const s = c.stats(); if (kind === 'p' ? Math.abs(Math.log10(s.p / s.pSet)) < 0.0044 : kind === 'ice' ? s.ice >= Number(val) : true) break; if (++guard > 400) break; }
    row(`stage ${i + 1}`); }
  for (const dt of (st.t || [])) { c.advanceTo(t + dt); row(`+${dt}`); }
  if (st.t) t += st.t[st.t.length - 1];
}
console.log(`${(a.name || '').padEnd(7)} n ${n}: ${c.ticks} ticks, host ${hostAll.toFixed(1)} s for ${c.F.time.toFixed(1)} s of the water, worst span ${worst.toFixed(3)}`);
process.exit(0);
