// The page's controls on the kernel (../cube_k.mjs). The pinned scripts through the page's controls, then the
// page's scenes at 9 a side.
import fs from 'node:fs';
import { Cube, ATM } from '../cube_k.mjs';
const K = new URL('../../../../../../../engine/kernel/', import.meta.url).pathname;
const wasm = fs.readFileSync(K + 'kernel_s5f.wasm'), sheet = fs.readFileSync(K + 'sheet5.bin');
const pins = JSON.parse(fs.readFileSync(K + 'pins5f.json', 'utf8'));
const pinOf = (name) => Object.fromEntries(pins.scripts.find((s) => s.name === name).records.map((r) => [r[0], r[1].slice(2)]));
const mod = new WebAssembly.Module(wasm);
function kernel() {
  const X = new WebAssembly.Instance(mod, {}).exports;
  new Uint8Array(X.memory.buffer).set(sheet, X.p_base());
  const n = X.p_boot(sheet.length); if (n !== 31098) throw new Error('boot gave ' + n);
  return X;
}
const row = (c, label) => { const s = c.stats(); return `${label.padEnd(22)} t ${s.time.toFixed(2).padStart(7)} s  ice ${(100 * s.ice).toFixed(2).padStart(6)}%  steam ${(100 * s.vapour).toFixed(3).padStart(7)}%  T ${s.tMin.toFixed(2)}..${s.tMax.toFixed(2)} (mean ${s.tMean.toFixed(2)})  p ${(s.p / ATM).toPrecision(4)} atm  left ${s.left.toFixed(9)}  off ${s.off} iso ${s.isoFail} bad ${s.bad} guards ${s.guards}  ledgers ${s.ledgers.join(',')}  cells ${s.cells.join('/')}`; };
let bad = 0; const line = (ok, t) => { console.log((ok ? 'ok    ' : 'FAIL  ') + t); if (!ok) bad++; };

const which = process.argv[2] || 'all';
if (which === 'all' || which === 'pins') {
  { const c = new Cube(kernel(), 9), p = pinOf('rest9'); line(c.digest() === p.settle, `9 a side, the start: digest ${c.digest()} (the pin of rest9 after settle: ${p.settle})`); }
  { const c = new Cube(kernel(), 15), p = pinOf('wave15'); line(c.digest() === p.settle, `15 a side, the start: digest ${c.digest()} (the pin of wave15 after settle: ${p.settle})`); }
  { const c = new Cube(kernel(), 9), p = pinOf('freeze9'); c.set({ tempK: 213, pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'top' });
    for (const t of [30, 60, 90, 120]) { c.advanceTo(t); c.stats(); c.lines(); line(c.digest() === p['until ' + t], `freeze9 by the page's controls at ${t} s: ${c.digest()} (pin ${p['until ' + t]})`); }
    c.set({ tempK: 640, faces: 'floor' });
    for (const t of [150, 180, 210]) { c.advanceTo(t); c.stats(); line(c.digest() === p['until ' + t], `freeze9 by the page's controls at ${t} s: ${c.digest()} (pin ${p['until ' + t]})`); } }
  { const c = new Cube(kernel(), 9), p = pinOf('boil9'); c.set({ tempK: 640, pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'floor' });
    for (const t of [90, 120, 150]) { c.advanceTo(t); c.vapour(300); line(c.digest() === p['until ' + t], `boil9 by the page's controls at ${t} s: ${c.digest()} (pin ${p['until ' + t]})`); } }
  { const c = new Cube(kernel(), 9, { faces: 'none' }), p = pinOf('rest9'); let n = 0; while (n < 2000) { c.tick(); n++; } line(c.digest() === p['ticks 2000'], `rest9 by the page's ticks, no face held: ${c.digest()} (pin ${p['ticks 2000']})`); }
}
if (which === 'all' || which === 'scenes') {
  const n = Number(process.argv[3] || 9);
  const SC = { none213: [{ faces: 'none', tempK: 213 }, [40]], freeze: [{ faces: 'top', tempK: 213 }, [20, 40, 80, 120]], boil: [{ faces: 'floor', tempK: 640, pressAtm: 1 }, [60, 80, 120, 150]],
    triple: [{ faces: 'all', tempK: 273.16, pressAtm: 0.006 }, [30, 60, 90, 150]], ice6: [{ faces: 'all', tempK: 305, pressAtm: 12000 }, [40, 80, 120, 200]],
    ice7: [{ faces: 'all', tempK: 440, pressAtm: 50000 }, [40, 80, 150]], sc: [{ faces: 'all', tempK: 665, pressAtm: 260 }, [60, 90, 150]] };
  for (const [name, [ctl, times]] of Object.entries(SC)) {
    const c = new Cube(kernel(), n), w0 = process.cpuUsage(); c.set({ pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, ...ctl });
    try { for (const t of times) { c.advanceTo(t); console.log(row(c, `${name} ${n}`)); } } catch (e) { console.log(`${name}: ${e.message}`); }
    const u = process.cpuUsage(w0); console.log(`    host ${((u.user + u.system) / 1e6).toFixed(2)} s for ${c.F.time.toFixed(1)} s of the cube, ${c.ticks} ticks; boil ${c.lines().tBoil.toFixed(2)} K, melt ${c.lines().tMelt.toFixed(2)} K`);
  }
}
console.log(bad ? `${bad} line(s) failed` : 'all lines hold');
process.exit(0);
