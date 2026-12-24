// How the check of the water cube page ran its engine until 2026-12-24, kept to show what that cost. The engine is
// asked for a quarter second of the cube at a time, with a wait on the clock on the wall between the askings, and the
// run stops at the first picture past 40 s. So the cells that are read move with the machine's speed. At each run the
// kernel's clock is begun at the edge of the ice and walked down every level to the finest, as the page does, and a
// line says where the run stopped and what the focus ends in: solid ice, or the edge's own cell (the view's last on
// its icy side, with the solid ice outside the view). The check (docs/water-cube/smoke.mjs) now asks for the exact
// seconds in one message and reads the same cells at every run.
//   node t_edge_hunt.mjs [runs]          (run it on one core, `taskset -c 0`, to spread the moments more)
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const D = fileURLToPath(new URL('../../../../../../docs/water-cube/', import.meta.url));
const Z = await import(new URL('../../../../../../docs/water-cube/cube-zoom.js', import.meta.url).href);
const kern = fs.readFileSync(D + 'kernel_s5t.wasm'), sheet = fs.readFileSync(D + 'sheet5.bin');
(0, eval)(fs.readFileSync(D + 'walk-engine.js', 'utf8'));
function engine(n) {
  const scope = {}, e = { s: null, err: null, frames: 0 };
  const post = (m) => { if (m.t === 'frame') { e.s = m.s; e.frames++; scope.onmessage({ data: { t: 'buf', a: m.a, b: m.b } }); } else if (m.t === 'error') e.err = m.msg; else if (m.t === 'cells') e.cells = m.c; };
  globalThis.walkEngine(post, scope);
  e.send = (m) => scope.onmessage({ data: m });
  e.cellsNow = () => { e.cells = null; e.send({ t: 'cells', id: 1 }); return e.cells; };
  e.runTo = async (t, gap) => { e.send({ t: 'pause', on: false }); while (!e.err && (!e.s || e.s.time < t)) { e.send({ t: 'add', dt: 0.25 }); await new Promise((r) => setTimeout(r, gap)); }
    e.send({ t: 'pause', on: true }); const f0 = e.frames; while (!e.err && e.frames === f0) await new Promise((r) => setTimeout(r, 4)); };
  e.send({ t: 'init', n, T: 300, sheet: sheet.buffer.slice(sheet.byteOffset, sheet.byteOffset + sheet.length) });
  return e;
}
const K = Number(process.argv[2] || 24), N = 27;
const str = (c) => c.map((g) => g >= Z.EDGE_HI ? '#' : g <= Z.EDGE_LO ? '.' : String(Math.min(9, Math.floor(g * 10)))).join('');
let solid = 0, edge = 0, none = 0, tLo = Infinity, tHi = -Infinity;
for (let i = 0; i < K; i++) {
  const gap = [4, 1, 8, 2, 16, 0][i % 6];                     // the check waited 4 ms; other waits spread the moments
  const B = engine(9); B.send({ t: 'set', tempK: 213, pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'top' }); await B.runTo(40, gap);
  const cells = B.cellsNow(), parts = B.s.parts, fo = Z.pickFocus(cells, 'ice', parts);
  if (!fo || !fo.edge) { console.log(i + 1, 'no edge'); continue; }
  const src = Z.focusSource(cells, fo), X = await Z.loadClock(kern), m = new Z.Mesh(X).begin(cells, fo.address, B.s.faces, src.tMelt, true);
  const col = () => { const fc = m.focusCell, fx = fc % N, fy = Math.floor(fc / N) % N, o = []; for (let z = 0; z < N; z++) o.push(m.ice[(z * N + fy) * N + fx]); return o; };
  const trail = [];
  for (let f = m.f - 1; f >= Z.F_MIN; f--) { m.tick(80); m.place(f); if (f <= 4) trail.push(`level ${f}: the focus is cell ${Math.floor(m.focusCell / 729)} of 0 to 26 up the view, ${(100 * m.ice[m.focusCell]).toFixed(1)}% ice; the column through it, floor to top: ${str(col())}`); }
  const g = m.ice[m.focusCell]; tLo = Math.min(tLo, B.s.time); tHi = Math.max(tHi, B.s.time);
  const last = m.edgeAtViewsEnd(); if (g >= Z.EDGE_HI) solid++; else if (g > Z.EDGE_LO && last) edge++; else none++;
  console.log(i + 1, 'wait', gap, 'ms; stopped at', B.s.time.toFixed(3), 's of the cube;', (100 * B.s.ice).toFixed(2) + '% of the water is ice; the focus ends in', g >= Z.EDGE_HI ? 'solid ice' : g > Z.EDGE_LO && last ? "the edge's own cell, the view's last on its icy side, " + (100 * g).toFixed(1) + '% ice' : 'ANOTHER CELL, ' + (100 * g).toFixed(1) + '% ice', '(molecules of ' + Z.molKind('ice', g) + ')');
  if (g < Z.EDGE_HI) for (const l of trail) console.log('    ' + l);
}
console.log('runs', K, '| stopped from', tLo.toFixed(3), 'to', tHi.toFixed(3), 's of the cube | the focus ends in solid ice', solid, "in the edge's own cell at the view's end", edge, 'elsewhere', none);
process.exit(0);
