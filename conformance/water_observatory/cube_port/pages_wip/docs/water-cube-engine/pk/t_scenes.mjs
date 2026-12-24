// The page's scenes on the kernel, each from a fresh pool by its own steps (the brief's B9), read at fixed times.
//   node t_scenes.mjs n=9 [scenes=freeze,triple]
import fs from 'node:fs';
import { Cube, ATM } from '../cube_k.mjs';
const K = new URL('../../../../../../../engine/kernel/', import.meta.url).pathname;
const mod = new WebAssembly.Module(fs.readFileSync(K + 'kernel_s5f.wasm')), sheet = fs.readFileSync(K + 'sheet5.bin');
const a = Object.fromEntries(process.argv.slice(2).map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const n = Number(a.n || 9);
// a scene: its steps, then the seconds after the last step's start at which it is read
const SCENES = {
  none213: { steps: [{ faces: 'none', tempK: 213 }], at: [40] },
  freeze: { steps: [{ faces: 'top', tempK: 213 }], at: [20, 40, 80, 120] },
  boil: { steps: [{ faces: 'floor', tempK: 640, pressAtm: 1 }], at: [60, 80, 120, 150] },
  tripleBare: { steps: [{ faces: 'all', tempK: 273.16, pressAtm: 0.006 }], at: [150, 300, 600] },
  triple: { steps: [{ faces: 'all', tempK: 300, pressAtm: 1, until: 'cool:305' }, { faces: 'top', tempK: 213, until: 'ice:0.15' }, { faces: 'all', tempK: 273.16, pressAtm: 0.006 }], at: [30, 60, 120, 300] },
  ice6: { steps: [{ faces: 'all', tempK: 305, pressAtm: 12000 }], at: [40, 80, 120, 200] },
  ice7once: { steps: [{ faces: 'all', tempK: 440, pressAtm: 50000 }], at: [40, 80, 150] },
  ice7: { steps: [{ faces: 'all', tempK: 300, pressAtm: 50000, until: 'p' }, { faces: 'all', tempK: 440 }], at: [10, 40, 80, 150] },
  sconce: { steps: [{ faces: 'all', tempK: 665, pressAtm: 260 }], at: [30, 60, 90, 150] },
  sc: { steps: [{ faces: 'all', tempK: 300, pressAtm: 260, until: 'p' }, { faces: 'all', tempK: 665 }], at: [30, 60, 90, 150] },
};
for (const name of (a.scenes || Object.keys(SCENES).join(',')).split(',')) {
  const X = new WebAssembly.Instance(mod, {}).exports; new Uint8Array(X.memory.buffer).set(sheet, X.p_base()); X.p_boot(sheet.length);
  const c = new Cube(X, n, {}); c.set({ pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'all', tempK: 300 });
  const row = (tag) => { const s = c.stats(), F = c.F, m = c.m32; let one = 0, three = 0, neg = 0, kinds = {};
    for (let q = 0; q < F.M.length; q++) { if (m[2 * q + 1] >= 0x80000000) neg++; if (F.ST[q] === 0) continue; if (F.FL[q] > 0.999999 || F.FV[q] > 0.999999 || F.FI[q] > 0.999999) one++; const i = F.XI[q] > 1e-9; if (i) kinds[F.ICE[q]] = (kinds[F.ICE[q]] || 0) + 1; if (i && (1 - F.XI[q] - F.XV[q]) > 1e-9 && F.XV[q] > 1e-12) three++; }
    console.log(`${name.padEnd(10)} n ${n} ${tag.padEnd(8)} t ${s.time.toFixed(2).padStart(7)}  p ${(s.p / ATM).toPrecision(4)} atm  ice ${(100 * s.ice).toFixed(2)}% ${JSON.stringify(kinds)}  steam ${(100 * s.vapour).toFixed(3)}%  T ${s.tMin.toFixed(2)}..${s.tMax.toFixed(2)}  one phase ${one}/${s.cells[1] + s.cells[2]}  three ${three}  left ${s.left.toFixed(8)}  out ${s.out.toExponential(2)}  off ${s.off} iso ${s.isoFail} bad ${s.bad} guards ${s.guards} neg ${neg}  ledgers ${s.ledgers.join(',')}  face heat ${s.faces.map((f) => f.heat.toExponential(2)).join(' ')}`); };
  let t = 0; const sc = SCENES[name];
  for (let i = 0; i < sc.steps.length; i++) { const { until, ...set } = sc.steps[i]; c.set(set);
    if (until) { const [kind, val] = until.split(':'); let k = 0; for (;;) { t += 1; c.advanceTo(t); const s = c.stats(); const atP = Math.abs(Math.log10(s.p / s.pSet)) < 0.0044; if (kind === 'p' ? atP : kind === 'cool' ? (atP && s.tMax < Number(val)) : s.ice >= Number(val)) break; if (++k > 600) break; } row(`step ${i + 1}`); } }
  for (const dt of sc.at) { c.advanceTo(t + dt); row(`+${dt}`); }
  console.log(`${name.padEnd(10)} n ${n}: ${c.ticks} ticks to ${c.F.time.toFixed(2)} s, digest ${c.digest()}`);
}
process.exit(0);
