// a quick look: the folds' counts, and the energy of a kept frame under the module's own record beside the walk's
import * as L from './lib.mjs';
const D = await import('./doubt.mjs'), M = await import(`${L.K}map5s.mjs`), S = await import(`${L.K}scripts5s.mjs`), { readFileSync } = await import('node:fs');
const file = M.readRows(), fp = D.foldsOf(file, 'pairs'), ft = D.foldsOf(file, 'thirds');
console.log(`pairs ${file.counts.pairs}: ${fp.units} units, ${fp.twins} twins; triples ${file.counts.thirds}: ${ft.units} units, ${ft.twins} twins; flags of the first rows ${Array.from({ length: 12 }, (_, i) => M.rowOf(file, 'thirds', i).flag).join('')} ${Array.from({ length: 12 }, (_, i) => M.rowOf(file, 'pairs', i).flag).join('')}`);
console.log(`rows of each fold, triples: ${Array.from({ length: 10 }, (_, k) => ft.fold.filter((x) => x === k).length).join(' ')}`);
const b = L.boxes()[0], f = L.framesOf(b)[3], mod = new WebAssembly.Module(readFileSync(`${L.K}kernel_s5s.wasm`)), G = await import(`${L.K}grow5s.mjs`);
const m = G.start(mod, 7); G.column(m, 5, 22.9, 0.33 * 22.9); const t0 = L.cpu(), e = D.energyOf(m, f);
console.log(`${b.name} frame 3: ${e} kJ/mol by a pass at its places, ${f.e} by the walk; ${(L.cpu() - t0).toFixed(3)} s`);
