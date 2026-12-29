// What a fall does to the kernel's own ice in the page's cube: how hard it is pressed, how much a cell packs, and
// which reads leave the water's table.
//   node falls.mjs [SECONDS]      SECONDS of the water in the hardest falls, 200 if left out: about a minute in all
// 1. The fall of the page's check (docs/water-cube/smoke-waters.mjs, W6e), on the page's table and, beside it, on the
//    sheet that the run built, which ends at 100 MPa (../water_runs/sheet/final/out/sheet5v.bin).
// 2. The hardest falls that the page's controls were found to make: 15 cells a side, every wall at the slider's cold
//    end, its most air, three gravities. After 40 s the cube is tilted to the slider's end and back every 12 s, and
//    the Slosh button is pressed with each.
// The engine is the page's own text with one line laid in: when the module counts a read that left the table, it
// tells how much the cell holds. The water is not touched. Each second of the water runs in one piece (WHOLE, a slice
// of the clock that no second fills), so the same call gives the same lines on any machine.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), SITE = join(here, '../../../docs/water-cube'), SHORT = join(here, '../water_runs/sheet/final/out/sheet5v.bin');
const own = (await import(new URL('../../../docs/water-cube/waters.js', import.meta.url))).default.own, seconds = Number(process.argv[2] ?? 200), ATM = 101325, WHOLE = 1e6;
const AT = "F.lastOff = this.words.getInt32(W_OFFC, true);", text = readFileSync(join(SITE, 'beat-engine.js'), 'utf8');
if (text.split(AT).length !== 2) throw new Error('the engine has no such line to lay the probe after');
const probed = text.replace(AT, `${AT} if (F.off > (this.offWas || 0)) { const c = F.lastOff, k = this.n * this.n; self.off({ time: F.time, reads: F.off - (this.offWas || 0), kg: F.M[c] / this.V, mpa: F.PT[c] / 1e6, lies: [c % this.n, ((c / this.n) | 0) % this.n, (c / k) | 0] }); this.offWas = F.off; }`);
const kernel = readFileSync(join(SITE, 'kernel_s6a.wasm')), TABLES = [["the page's table", readFileSync(join(SITE, own.sheet.file))], ["the run's sheet", readFileSync(SHORT)]];
// a sheet's end: the greatest pressure of its nodes, Pa
const endOf = (b) => { let p = 0; for (let i = 0, n = b.readUInt32LE(8); i < n; i++) p = Math.max(p, b.readDoubleLE(40 + 32 * i)); return p; };

// one cube: `step(set, shove)` runs a second of the water and gives the page's numbers
function cube(sheet, n, T) {
  const offs = [], root = { off: (o) => offs.push(o) }, scope = {}, asks = new Map(); let id = 0, goal = 0, stopped = null, press = 0, pressAt = 0;
  new Function('self', probed)(root);
  const tell = (m) => scope.onmessage({ data: m }), ask = (t) => new Promise((d) => { asks.set(++id, d); tell({ t, id }); });
  root.walkEngine((m) => { if (m.t === 'frame') { if (m.s.pMax > press) { press = m.s.pMax; pressAt = m.s.time; } tell({ t: 'buf', cells: m.cells }); } else if (m.t === 'error') stopped = m.msg; else if (asks.has(m.id)) { asks.get(m.id)(m); asks.delete(m.id); } }, scope);
  tell({ t: 'init', kernel, sheet, water: own, n, T, slice: WHOLE }); tell({ t: 'pause', on: false }); tell({ t: 'draw', every: 0, slice: WHOLE });
  return {
    offs, set: (o) => tell({ t: 'set', faces: 'all', tempK: own.tlo, pressAtm: own.ptop / ATM, gravG: 3, tiltXDeg: 0, tiltYDeg: 0, ...o }), slosh: (way) => tell({ t: 'shove', ax: 7.2 * way, ay: 4.8, az: 1.8 }),
    async step() { goal++; tell({ t: 'add', dt: 1 }); let s; do { await new Promise((d) => setTimeout(d, 2)); s = await ask('state'); if (stopped) throw new Error(stopped); } while (s.time < goal - 1e-9); return { ...s, press, pressAt }; },
    async heaviest() { const { c } = await ask('cells'); let most = 0; for (let i = 0; i < c.T.length; i++) if (c.ST[i] && c.D[i] > 0.5) most = Math.max(most, c.D[i] * ((1 - c.IV[i]) * c.RL[i] + c.IV[i] * c.RI[i])); return most; },
  };
}
console.log(`the kernel's own ice at ${own.tlo} K under ${(own.ptop / ATM).toFixed(0)} atm; at rest it weighs ${own.states.heavy} kg/m3 there; the walks behind its table read up to ${(own.walked / 1e6).toFixed(0)} MPa`);
for (const [name, sheet] of TABLES) for (const g of [1, 3]) {
  const w = cube(sheet, 9, own.tlo); w.set({ gravG: g, tiltXDeg: 60, tiltYDeg: -17 }); let s, most = 0; for (let k = 1; k <= 24; k++) { s = await w.step(); if (k % 3 === 0) most = Math.max(most, await w.heaviest()); }
  console.log(`the check's fall, ${name} (to ${(endOf(sheet) / 1e6).toFixed(0)} MPa), ${g} g, 9 a side, 24 s: ${(100 * s.s.ice).toFixed(1)}% ice, the heaviest cell ${most.toFixed(0)} kg/m3, ${(s.press / 1e6).toFixed(0)} MPa at most, ${s.counts.off} reads off the table`);
}
if (seconds > 0) {
  const w = cube(TABLES[0][1], 15, 300); w.set({}); let s, way = 1, most = 0;
  for (let k = 1; k <= seconds; k++) { s = await w.step(); if (k >= 40 && (k - 40) % 12 === 0) { if (k > 40) { way = -way; w.slosh(way); } w.set({ tiltXDeg: 60 * way, tiltYDeg: -17 }); } if (k > 40) most = Math.max(most, await w.heaviest()); }
  const held = w.offs.map((o) => o.kg).sort((a, b) => a - b), n = w.offs.reduce((a, o) => a + o.reads, 0), crumbs = w.offs.filter((o) => o.kg < 1).reduce((a, o) => a + o.reads, 0);
  console.log(`the hardest falls, the page's table, 3 g, 15 a side, ${s.time.toFixed(0)} s: ${(100 * s.s.ice).toFixed(1)}% ice, the heaviest cell ${most.toFixed(0)} kg/m3, ${(s.press / 1e6).toFixed(0)} MPa at most (at ${s.pressAt.toFixed(0)} s), ${s.counts.off} reads off the table (${n} traced), ${crumbs} of them in cells that hold under 1 kg/m3, the fullest ${(held[held.length - 1] ?? 0).toFixed(2)}, none of them pressed past ${Math.max(0, ...w.offs.map((o) => o.mpa)).toFixed(0)} MPa; ledgers ${s.ledgers.join(' ')}, refused ${s.counts.bad}`);
}
process.exit(0);
