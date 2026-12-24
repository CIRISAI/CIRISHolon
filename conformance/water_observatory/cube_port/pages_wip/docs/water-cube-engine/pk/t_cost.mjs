// The page's scenes on the kernel (../cube_k.mjs), timed alone: host seconds a second of the water, whole run and worst window of 10 s.
//   node t_cost.mjs n=15 [scenes=freeze,boil] [span=150]
import fs from 'node:fs';
import { Cube, ATM } from '../cube_k.mjs';
const K = new URL('../../../../../../../engine/kernel/', import.meta.url).pathname;
const mod = new WebAssembly.Module(fs.readFileSync(K + 'kernel_s5f.wasm')), sheet = fs.readFileSync(K + 'sheet5.bin');
const a = Object.fromEntries(process.argv.slice(2).map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const n = Number(a.n || 15), span = Number(a.span || 150);
const SCENES = {
  water: [{ faces: 'all', tempK: 300, pressAtm: 1 }],
  freeze: [{ faces: 'top', tempK: 213 }],
  boil: [{ faces: 'floor', tempK: 640, pressAtm: 1 }],
  triple: [{ faces: 'all', tempK: 300, pressAtm: 1, until: 'cool:305' }, { faces: 'top', tempK: 213, until: 'ice:0.15' }, { faces: 'all', tempK: 273.16, pressAtm: 0.006 }],
  ice6: [{ faces: 'all', tempK: 305, pressAtm: 12000 }],
  ice7: [{ faces: 'all', tempK: 300, pressAtm: 50000, until: 'p' }, { tempK: 440 }],
  sc: [{ faces: 'all', tempK: 300, pressAtm: 260, until: 'p' }, { tempK: 665 }],
};
const cpu = () => { const u = process.cpuUsage(); return (u.user + u.system) / 1e6; };
for (const name of (a.scenes || 'water,freeze,boil,triple,ice6,ice7,sc').split(',')) {
  const X = new WebAssembly.Instance(mod, {}).exports; new Uint8Array(X.memory.buffer).set(sheet, X.p_base()); X.p_boot(sheet.length);
  const c = new Cube(X, n, {}); c.set({ pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'all', tempK: 300 }); if (name === 'water') c.shove(8, 5, 0);
  let t = 0; const h0 = cpu(), wins = []; let hPrev = h0, tPrev = 0;
  const win = () => { const h = cpu(), tt = c.F.time; if (tt > tPrev) wins.push((h - hPrev) / (tt - tPrev)); hPrev = h; tPrev = tt; };
  const st = SCENES[name];
  for (let i = 0; i < st.length; i++) { const { until, ...set } = st[i]; c.set(set);
    if (until) { const [kind, val] = until.split(':'); let k = 0; for (;;) { t += 1; c.advanceTo(t); const s = c.stats(); const atP = Math.abs(Math.log10(s.p / s.pSet)) < 0.0044; if (kind === 'p' ? atP : kind === 'cool' ? (atP && s.tMax < Number(val)) : s.ice >= Number(val)) break; if (++k > 600) break; } } }
  const tStage = t; win(); wins.length = 0; hPrev = cpu(); tPrev = c.F.time; const hRun = hPrev, tRun = tPrev;
  for (let w = 10; w <= span; w += 10) { c.advanceTo(tStage + w); win(); }
  const s = c.stats(), whole = (cpu() - hRun) / (c.F.time - tRun), worst = Math.max(...wins);
  console.log(`cost n=${n} ${name.padEnd(6)} stages to ${tStage} s; then ${span} s: ${whole.toFixed(3)} of the water's time, worst window ${worst.toFixed(3)}; ${c.ticks} ticks; ice ${(100 * s.ice).toFixed(1)}% steam ${(100 * s.vapour).toFixed(2)}% T ${s.tMin.toFixed(1)}..${s.tMax.toFixed(1)} left ${s.left.toFixed(6)}; off ${s.off} iso ${s.isoFail} bad ${s.bad} guards ${s.guards}; ledgers ${s.ledgers.join(',')}`);
}
process.exit(0);
