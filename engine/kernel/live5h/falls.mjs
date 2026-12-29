// How hard the page's water is pressed when it is thrown about under the slider's most air, how much a cell packs, and
// which reads leave the water's table. The slider ends 1 GPa or more under the table's end (waters.mjs, ptop), for
// water that closes on a wall is pressed far harder than the air presses it. This measures how much of that room is
// taken.
//   node falls.mjs [SECONDS] [--water own|real]     SECONDS of the hardest falls, 200 if left out: some 4 minutes in all
//   node falls.mjs SECONDS --water own|real --cold K [--no-push]     the hardest falls alone (2), as they would go with
//                                the slider's cold end at K and the guard 3 K over it, with the Push button or without
// For each water, from a fresh pool with the page's start push:
// 1. The falls of the page's check (docs/water-cube/smoke-waters.mjs, W6e), 9 cells a side: a pool at the slider's cold
//    end is pressed first, and then the cube is tilted to the slider's end for 24 s, under one gravity and under three.
// 2. The hardest falls that the page's controls were found to make: 15 cells a side, every face at the slider's cold
//    end, its most air, three gravities. After 40 s the cube is tilted to the slider's end and back every 12 s, and
//    the Push button is pressed with each.
// 3. The hardest slosh: the check's (W12c), at 9 and at 15 cells a side. Water at 300 K is tilted and pushed, and then
//    water between faces at 640 K.
// A state is sent at every twentieth of a second of the water, and "at most" is the greatest pressure that one of them
// shows. The engine is the page's own text with one line laid in: when the module counts a read that left the table,
// it tells how much the cell holds. The water is not touched. The water's time is cut the same way on any machine
// (WHOLE, a slice of the clock that no piece fills), so the same call gives the same lines. Exit code 1 where the
// kernel refuses an amount, or a cell is pressed past the table's end. Real water stopped so in 2 while its faces went
// down to 205 K, with the guard at 208, 8 K over the table's cold end (../PAGE_RESULTS.md). --cold plays that and other
// ends again, and tells what a lost read can do besides: at every state it weighs each cell, and counts those that hold
// over twice what the heaviest one held at rest, after the 40 s and before the first fall. Its runs are kept in
// ../water_runs/page/shots/falls_cold.txt.
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), SITE = join(here, '../../../docs/water-cube'), args = process.argv.slice(2), take = (name, n) => { const i = args.indexOf(name); return i < 0 ? null : args.splice(i, n)[n - 1]; };
const only = take('--water', 2), end = Number(take('--cold', 2)), bare = !!take('--no-push', 1);
const WATERS = (await import(new URL('../../../docs/water-cube/waters.js', import.meta.url))).default, seconds = Number(args[0] ?? 200), ATM = 101325, WHOLE = 1e6, STEP = 0.05;
const AT = "F.lastOff = this.words.getInt32(W_OFFC, true);", text = readFileSync(join(SITE, 'beat-engine.js'), 'utf8');
if (text.split(AT).length !== 2) throw new Error('the engine has no such line to lay the probe after');
const LINK = 'function link() {'; if (text.split(LINK).length !== 2) throw new Error('the engine has no such function to read the cells by');
const probed = text.replace(LINK, `${LINK} self.cube = cube;`).replace(AT, `${AT} if (F.off > (this.offWas || 0)) { const c = F.lastOff; self.off({ reads: F.off - (this.offWas || 0), kg: F.M[c] / this.V }); this.offWas = F.off; }`);
const kernel = readFileSync(join(SITE, 'kernel_s6c.wasm')), G = (x) => `${(x / 1e9).toFixed(2)} GPa`;

// one cube of a water: run(set, seconds, shove) gives the page's numbers at the end of it. pack: the heaviest cell of
// every state, and the most cells at once that hold over twice pack.rest, from when that is set
function cube(water, n, T = 300, W = WATERS[water]) {
  const pack = { rest: 0, most: 0, at: 0, cells: 0 }, weigh = (t) => { const { F, V } = root.cube; let k = 0; for (const m of F.M) { const r = m / V; if (r > pack.most) { pack.most = r; pack.at = t; } if (r > 2 * pack.rest) k++; } pack.cells = Math.max(pack.cells, k); };
  const offs = [], root = { off: (o) => offs.push(o) }, scope = {}, asks = new Map(), top = { p: 0, at: 0 }; let id = 0, goal = 0, stopped = null, time = 0;
  new Function('self', probed)(root);
  const tell = (m) => scope.onmessage({ data: m }), ask = (t) => new Promise((d) => { asks.set(++id, d); tell({ t, id }); });
  root.walkEngine((m) => { if (m.t === 'frame') { time = m.time; if (m.s.pMax > top.p) { top.p = m.s.pMax; top.at = m.time; } if (pack.rest) weigh(m.time); tell({ t: 'buf', cells: m.cells }); } else if (m.t === 'error') stopped = m.msg; else if (asks.has(m.id)) { asks.get(m.id)(m); asks.delete(m.id); } }, scope);
  tell({ t: 'init', kernel, sheet: readFileSync(join(SITE, W.sheet.file)), water: W, n, T, slice: WHOLE }); tell({ t: 'shove', ax: 2.4, ay: 1.5, az: 0 });
  return {
    offs, top, pack, why: null,
    async run(set, secs, shove) {
      if (shove) tell({ t: 'shove', ax: shove[0], ay: shove[1], az: shove[2] });
      tell({ t: 'set', faces: 'all', pressAtm: W.ptop / ATM, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, ...set }); goal += secs; tell({ t: 'pace', x: 'max' }); tell({ t: 'play', goal, step: STEP });
      while (time < goal - 1e-9 && !stopped) await new Promise((d) => setTimeout(d, 1)); if (stopped) this.why = stopped.split('\n')[0]; return ask('state');
    },
    async heaviest() { const { c } = await ask('cells'); let most = 0; for (let i = 0; i < c.T.length; i++) if (c.ST[i] && c.D[i] > 0.5) most = Math.max(most, c.D[i] * ((1 - c.IV[i]) * c.RL[i] + c.IV[i] * c.RI[i])); return most; },
    end() { tell({ t: 'pause', on: true }); scope.onmessage = () => {}; },
  };
}
let bad = 0;
const tell = (water, w, s, name, most, packs = '') => {
  const W = WATERS[water], off = w.offs.reduce((a, o) => a + o.reads, 0), crumbs = w.offs.filter((o) => o.kg < 1).reduce((a, o) => a + o.reads, 0), ok = !w.why && s.counts.bad === 0 && s.counts.neg === 0 && s.ledgers.every((q) => q === 0) && w.top.p < W.end; if (!ok) bad++;
  console.log(`${ok ? 'ok  ' : 'FAIL'}  ${water}, ${name}, ${s.time.toFixed(0)} s: ${(100 * s.s.ice).toFixed(1)}% ice, ${s.s.tMin.toFixed(0)} to ${s.s.tMax.toFixed(0)} K${most ? `, the heaviest cell ${most.toFixed(0)} kg/m3` : ''}${packs}, ${G(w.top.p)} at most (at ${w.top.at.toFixed(1)} s): ${G(w.top.p - W.ptop)} of the room's ${G(W.end - W.ptop)}; ${s.counts.off} reads off the table${off ? `, ${crumbs} of them in cells that hold under 1 kg/m3` : ''}; refused ${s.counts.bad}, ledgers ${s.ledgers.join(' ')}${w.why ? `; IT STOPPED: ${w.why}` : ''}`); w.end();
};
// 2.: the falls themselves, for so many seconds; after each, what the page's cells say of the heaviest one
async function falls(w, cold, secs, push = true) {
  let s = null, way = 1, most = 0;
  for (let k = 40; k < secs && !w.why; k += 12) { s = await w.run({ ...cold, gravG: 3, tiltXDeg: 60 * way, tiltYDeg: -17 }, Math.min(12, secs - k), k > 40 && push ? [7.2 * way, 4.8, 1.8] : null); most = Math.max(most, await w.heaviest()); way = -way; }
  return [s, most];
}
if (end) {
  if (!WATERS[only]) { console.log('--cold asks for one water: --water own or --water real'); process.exit(2); }
  const W = { ...WATERS[only], tlo: end, guards: [WATERS[only].guards[0], end + 3] }, w = cube(only, 15, 300, W), cold = { tempK: end }; await w.run({ ...cold, gravG: 3 }, 40); w.pack.rest = await w.heaviest();
  const [s] = await falls(w, cold, seconds, !bare), { rest, most, at, cells } = w.pack;
  tell(only, w, s, `the hardest falls, 3 g, 15 a side, faces at ${end} K, the guard at ${end + 3} K, ${bare ? 'without' : 'with'} the Push`, 0, `, the heaviest cell ${most.toFixed(0)} kg/m3 (at ${at.toFixed(1)} s) and ${rest.toFixed(0)} at rest, ${cells} cells at once over twice that`);
  process.exit(bad ? 1 : 0);
}
for (const water of only ? [only] : ['own', 'real']) {
  const W = WATERS[water], cold = { tempK: W.tlo };
  console.log(`${water}: the slider's most air ${(W.ptop / ATM).toLocaleString('en-US')} atm, ${G(W.ptop)}; the table's end ${G(W.end)}`);
  for (const gravG of [1, 3]) {
    const w = cube(water, 9, W.tlo); let s = await w.run(cold, 30), most = 0; for (let k = 0; k < 8 && !w.why; k++) { s = await w.run({ ...cold, gravG, tiltXDeg: 60, tiltYDeg: -17 }, 3); most = Math.max(most, await w.heaviest()); }
    tell(water, w, s, `the check's fall, ${gravG} g, 9 a side`, most);
  }
  if (seconds > 0) {
    const w = cube(water, 15), rest = await w.run({ ...cold, gravG: 3 }, 40), [s, most] = await falls(w, cold, seconds);
    tell(water, w, s || rest, 'the hardest falls, 3 g, 15 a side', most);
  }
  for (const n of [9, 15]) {
    const w = cube(water, n), three = (x) => ({ gravG: 3, tiltXDeg: x, tiltYDeg: x / 2 }), push = (x) => [2.4 * x, 1.5 * x, 0]; let s = await w.run({ tempK: 300 }, 24);
    for (const [set, secs, shove] of [[{ tempK: 300, ...three(60) }, 12], [{ tempK: 300, ...three(-60) }, 12, push(6)], [{ tempK: 640, ...three(45) }, 25], [{ tempK: 640, ...three(-60) }, 15, push(10)]]) if (!w.why) s = await w.run(set, secs, shove);
    tell(water, w, s, `the hardest slosh, 3 g, ${n} a side`, 0);
  }
}
process.exit(bad ? 1 : 0);
