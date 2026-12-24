// A walk through the page's scene buttons on the kernel (../cube_k.mjs), each scene as a list of stages.
//   node t_walk.mjs n=15 hold=90 order=water,freeze,boil,triple,ice6,ice7,sc,water
import fs from 'node:fs';
import { Cube, ATM } from '../cube_k.mjs';
const K = new URL('../../../../../../../engine/kernel/', import.meta.url).pathname;
const wasm = fs.readFileSync(K + 'kernel_s5f.wasm'), sheet = fs.readFileSync(K + 'sheet5.bin');
const X = new WebAssembly.Instance(new WebAssembly.Module(wasm), {}).exports; new Uint8Array(X.memory.buffer).set(sheet, X.p_base()); X.p_boot(sheet.length);
const a = Object.fromEntries(process.argv.slice(2).map((x) => { const i = x.indexOf('='); return [x.slice(0, i), x.slice(i + 1)]; }));
const n = Number(a.n || 9), hold = Number(a.hold || 90), staged = a.staged !== '0';
const SCENES = {
  water: [{ faces: 'all', tempK: 300, pressAtm: 1 }],
  freeze: [{ faces: 'top', tempK: 213 }],
  boil: [{ faces: 'floor', tempK: 640, pressAtm: 1 }],
  triple: staged ? [{ faces: 'all', tempK: 300, pressAtm: 1, until: 'cool:305' }, { faces: 'top', tempK: 213, until: 'ice:0.15' }, { faces: 'all', tempK: 273.16, pressAtm: 0.006 }] : [{ faces: 'all', tempK: 273.16, pressAtm: 0.006 }],
  ice6: [{ faces: 'all', tempK: 305, pressAtm: 12000 }],
  ice7: staged ? [{ faces: 'all', tempK: 300, pressAtm: 50000, until: 'p' }, { tempK: 440 }] : [{ faces: 'all', tempK: 440, pressAtm: 50000 }],
  sc: staged ? [{ faces: 'all', tempK: 300, pressAtm: 260, until: 'p' }, { tempK: 665 }] : [{ faces: 'all', tempK: 665, pressAtm: 260 }],
};
const c = new Cube(X, n, {}); c.set({ pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'all', tempK: 300 }); c.shove(8, 5, 0);
let last = { off: 0, iso: 0, bad: 0, guards: 0 }, t = 0, w0 = process.cpuUsage(), tPrev = 0, negEver = 0;
const row = (tag) => { const u = process.cpuUsage(w0), host = (u.user + u.system) / 1e6; w0 = process.cpuUsage(); const s = c.stats(), F = c.F, ratio = s.time > tPrev ? host / (s.time - tPrev) : 0; tPrev = s.time;
  let one = 0, three = 0, neg = 0, kinds = {}; const m = c.m32;
  for (let q = 0; q < F.M.length; q++) { if (m[2 * q + 1] >= 0x80000000) neg++; if (F.ST[q] === 0) continue; if (F.FL[q] > 0.999999 || F.FV[q] > 0.999999 || F.FI[q] > 0.999999) one++; const i = F.XI[q] > 1e-9; if (i) kinds[F.ICE[q]] = (kinds[F.ICE[q]] || 0) + 1; if (i && (1 - F.XI[q] - F.XV[q]) > 1e-9 && F.XV[q] > 1e-12) three++; }
  negEver += neg;
  console.log(`${tag.padEnd(16)} t ${s.time.toFixed(0).padStart(5)}  p ${(s.p / ATM).toPrecision(4).padStart(9)} atm  ice ${(100 * s.ice).toFixed(1).padStart(5)}% ${JSON.stringify(kinds)} steam ${(100 * s.vapour).toFixed(2)}%  T ${s.tMin.toFixed(1)}..${s.tMax.toFixed(1)}  one ${one}/${s.cells[1] + s.cells[2]} three ${three}  left ${s.left.toFixed(6)}  +off ${s.off - last.off} +iso ${s.isoFail - last.iso} +bad ${s.bad - last.bad} +guards ${s.guards - last.guards} neg ${neg}  led ${s.ledgers.join(',')}  h/w ${ratio.toFixed(2)}`);
  last = { off: s.off, iso: s.isoFail, bad: s.bad, guards: s.guards }; return s; };
for (const name of (a.order || 'water,freeze,boil,triple,ice6,ice7,sc,water').split(',')) {
  const st = SCENES[name];
  for (let i = 0; i < st.length; i++) { const { until, ...set } = st[i]; c.set(set);
    if (until) { const [kind, val] = until.split(':'); let k = 0; for (;;) { t += 1; c.advanceTo(t); const s = c.stats(); const atP = Math.abs(Math.log10(s.p / s.pSet)) < 0.0044; if (kind === 'p' ? atP : kind === 'cool' ? (atP && s.tMax < Number(val)) : s.ice >= Number(val)) break; if (++k > 600) break; } row(`${name} stage ${i + 1}`); } }
  for (const part of [hold / 3, hold / 3, hold / 3]) { t += part; c.advanceTo(t); row(name); }
}
const s = c.stats(); console.log(`walk n ${n}: ${c.ticks} ticks to ${s.time.toFixed(0)} s; off ${s.off}, iso ${s.isoFail}, bad ${s.bad}, guards ${s.guards}, negative masses seen ${negEver}, out ${s.out.toExponential(2)}, ledgers ${s.ledgers.join(',')}`);
process.exit(0);
