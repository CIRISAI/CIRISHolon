// The zoom's walk down every level of the kernel's mesh, at many moments of the cube freezing from its top face
// (held at 213 K): the page's own engine and the kernel's clock, in Node. At each moment the clock is begun at the
// edge of the ice, ticked at every level and placed one level finer down to level 2. A line a moment: 'kept' where
// the edge of the ice is in the view at the focus at every level; 'ON A FACE' where it lies on a face of the view
// (a line of the mesh, which no finer view reaches across); 'LOST' otherwise, with the levels; then how much of the
// cell the focus ends in is ice (solid ice; or the edge's own cell where that is the view's last on its icy side,
// with the solid ice outside the view; the page starts ice in both, cube-zoom.js molKind; any other end counts as
// bad), and the ledger and the kernel's refusals where they are not 0. Each moment is the
// engine's first tick at or past the second asked: the engine is asked in one message for exactly what is left to
// it, so the cells of a moment are the same at every run.
//   node t_zoom_sweep.mjs [cells a side: 9, 15 or 27] [first second] [last second] [step] [ticks a level]
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
const D = fileURLToPath(new URL('../../../../../../docs/water-cube/', import.meta.url));
const Z = await import(new URL('../../../../../../docs/water-cube/cube-zoom.js', import.meta.url).href);
const kern = fs.readFileSync(D + 'kernel_s5t.wasm');
const sheet = fs.readFileSync(D + 'sheet5.bin');
(0, eval)(fs.readFileSync(D + 'walk-engine.js', 'utf8'));
function engine(n) {
  const scope = {}, e = { s: null, err: null, cells: null, frames: 0, asked: 0 };
  const post = (m) => { if (m.t === 'frame') { e.s = m.s; e.frames++; scope.onmessage({ data: { t: 'buf', a: m.a, b: m.b } }); } else if (m.t === 'error') e.err = m.msg; else if (m.t === 'cells') e.cells = m.c; };
  globalThis.walkEngine(post, scope);
  e.send = (m) => scope.onmessage({ data: m });
  e.runTo = async (t) => { e.send({ t: 'pause', on: false }); e.send({ t: 'add', dt: t - e.asked }); e.asked = t;
    while (!e.err && (!e.s || e.s.time < t)) await new Promise((r) => setTimeout(r, 4));
    e.send({ t: 'pause', on: true }); const f0 = e.frames; while (!e.err && e.frames === f0) await new Promise((r) => setTimeout(r, 4)); };
  e.send({ t: 'init', n, T: 300, sheet: sheet.buffer.slice(sheet.byteOffset, sheet.byteOffset + sheet.length) });
  return e;
}
const n = Number(process.argv[2] || 9), t0 = Number(process.argv[3] || 6), t1 = Number(process.argv[4] || 46), dt = Number(process.argv[5] || 1), ticks = Number(process.argv[6] || 80), N = 27;
const B = engine(n); B.send({ t: 'set', tempK: 213, pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'top' });
let runs = 0, badRuns = 0, faceRuns = 0; const ends = [0, 0, 0, 0];
for (let t = t0; t <= t1 + 1e-9; t += dt) {
  await B.runTo(t); B.send({ t: 'cells', id: 1 }); const cells = B.cells, parts = B.s.parts; if (!parts.ice) continue;
  const fo = Z.pickFocus(cells, 'ice', parts); if (!fo.edge) { console.log(t.toFixed(1), 'no edge', JSON.stringify(fo.cell)); continue; }
  const src = Z.focusSource(cells, fo), X = await Z.loadClock(kern), m = new Z.Mesh(X).begin(cells, fo.address, B.s.faces, src.tMelt, true);
  const col = () => { const fc = m.focusCell, fx = fc % N, fy = Math.floor(fc / N) % N, out = []; for (let z = 0; z < N; z++) out.push(m.ice[(z * N + fy) * N + fx]); return out; };
  const str = (c) => c.map((g) => g >= Z.EDGE_HI ? '#' : g <= Z.EDGE_LO ? '.' : String(Math.min(9, Math.floor(g * 10)))).join('');
  const edgeIn = () => { const c = col(), fz = Math.floor(m.focusCell / (N * N)); for (let z = Math.max(0, fz - 1); z <= Math.min(N - 1, fz + 1); z++) {
    if (c[z] > Z.EDGE_LO && c[z] < Z.EDGE_HI) return true; if (z + 1 < N && z + 1 <= fz + 1 && ((c[z] <= Z.EDGE_LO && c[z + 1] >= Z.EDGE_HI) || (c[z] >= Z.EDGE_HI && c[z + 1] <= Z.EDGE_LO))) return true; } return false; };
  const lost = []; let led = 0, face = 0;
  const see = (f, before) => { const w = m.edgeWhere(); if (w === 'in' && edgeIn()) return; if (typeof w === 'number' && w !== 0) { face++; return; } lost.push([f, w, before, str(col()), Math.floor(m.focusCell / 729)]); };
  see(m.f, '');
  for (let f = m.f - 1; f >= 2; f--) { m.tick(ticks); const before = str((m.read(), col())); m.place(f); if (m.ledger() !== 0n) led++; see(f, before); }
  const g = m.ice[m.focusCell], last = m.edgeAtViewsEnd(), end = g >= Z.EDGE_HI ? 0 : g <= Z.EDGE_LO ? 3 : last ? 1 : 2; ends[end]++;
  runs++; if (lost.length || led || X.c_refusals() || end > 1 || Z.molKind('ice', g) !== 'ice') badRuns++; if (face) faceRuns++;
  console.log(t.toFixed(1), 'time', B.s.time.toFixed(2), 'ice', (100 * B.s.ice).toFixed(1) + '%', 'share', src.share.toFixed(3), 'cell', fo.cell.join(), lost.length ? 'LOST ' + JSON.stringify(lost.slice(0, 3)) : face ? 'ON A FACE at ' + face + ' levels' : 'kept', 'ends in', ['solid ice', "the edge's own cell, the view's last on its icy side, " + (100 * g).toFixed(0) + '% ice', 'A PARTLY FROZEN CELL INSIDE THE VIEW, ' + (100 * g).toFixed(0) + '% ice', 'NO ICE'][end], '(molecules of ' + Z.molKind('ice', g) + ')', led ? 'LEDGER ' + led : '', X.c_refusals() ? 'REFUSALS ' + X.c_refusals() : '');
}
console.log('runs', runs, 'bad', badRuns, 'with the edge on a face of the view', faceRuns, '| the focus ends in solid ice', ends[0], "in the edge's own cell at the view's end", ends[1], 'in another partly frozen cell', ends[2], 'in no ice', ends[3]);
process.exit(0);
