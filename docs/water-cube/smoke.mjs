// docs/water-cube/smoke.mjs: the water cube page's check.
//   node docs/water-cube/smoke.mjs
// It stops with exit code 1 when a line fails.
//   1. The page's files are here, and every element its script asks for by id is in the page.
//   2. sheet5.bin is engine/kernel/sheet5.bin, byte for byte.
//   3. walk-engine.js is what its sources build today
//      (conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/page/build_engine.mjs).
//   4. The engine, run here through the messages the page sends it, at 9 cells a side:
//      a. set to 213 K with no face held, it freezes nothing in 40 s of the cube: the cold has no way in;
//      b. set to 213 K with the top face held, ice forms, heat leaves through the top face and through no other,
//         and the water at the top face is colder than the water at the floor;
//      c. in both runs the books close, all the water is kept and no cell leaves the sheet.
// 4a is the plant of 4b: an engine that cooled every cell wherever it is would freeze in 4a too.
import fs from 'node:fs';
import crypto from 'node:crypto';
const HERE = new URL('./', import.meta.url), ROOT = new URL('../../', import.meta.url);
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
const read = (f) => fs.readFileSync(new URL(f, HERE));

// 1
const files = ['index.html', 'cube-draw.js', 'cube-engine.js', 'walk-engine.js', 'sheet5.bin'];
const missing = files.filter((f) => !fs.existsSync(new URL(f, HERE)));
line(missing.length === 0, `the page's files are here` + (missing.length ? ` (missing: ${missing.join(', ')})` : ` (${files.join(', ')})`));
if (missing.length) process.exit(1);
const page = read('index.html').toString('utf8');
const asked = [...new Set([...page.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]))];
const optional = new Set(['walk-engine-src', 'walk-sheet-b64']);   // only in the one-file preview
const absent = asked.filter((id) => !optional.has(id) && !page.includes(`id="${id}"`));
line(absent.length === 0, `every element the page's script asks for is in the page (${asked.length} ids)` + (absent.length ? `; not found: ${absent.join(', ')}` : ''));
for (const f of ['./cube-draw.js', './cube-engine.js']) line(page.includes(`from "${f}"`), `the page imports ${f}`);

// 2
const sheet = read('sheet5.bin'), kernelSheet = new URL('engine/kernel/sheet5.bin', ROOT);
const sha = crypto.createHash('sha256').update(sheet).digest('hex');
line(fs.existsSync(kernelSheet) && Buffer.compare(sheet, fs.readFileSync(kernelSheet)) === 0, `sheet5.bin is engine/kernel/sheet5.bin (${sheet.length} bytes, sha256 ${sha})`);

// 3
const engineText = read('walk-engine.js').toString('utf8');
const { build } = await import(new URL('conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/page/build_engine.mjs', ROOT));
line(build() === engineText, `walk-engine.js is what its sources build (${engineText.length} characters)`);

// 4
(0, eval)(engineText);
function engine(n) {
  const scope = {}, e = { s: null, err: null };
  const post = (m) => { if (m.t === 'frame') { e.s = m.s; scope.onmessage({ data: { t: 'buf', a: m.a, b: m.b } }); } else if (m.t === 'error') e.err = m.msg; };
  globalThis.walkEngine(post, scope);
  e.send = (m) => scope.onmessage({ data: m });
  e.runTo = async (t) => { while (!e.err && (!e.s || e.s.time < t)) { e.send({ t: 'add', dt: 0.25 }); await new Promise((r) => setTimeout(r, 4)); } };
  e.send({ t: 'init', n, T: 300, sheet: sheet.buffer.slice(sheet.byteOffset, sheet.byteOffset + sheet.length) });
  return e;
}
const books = (s) => Math.abs(s.gap) / (s.most || 1);
const closed = (e, name) => line(!e.err && books(e.s) < 1e-9 && s_ok(e.s), `${name}: the books close (the energy is off by ${books(e.s).toExponential(1)} of what is held), ${(100 * e.s.left).toFixed(2)}% of the water is kept, ${e.s.off} cells are off the sheet` + (e.err ? `; the engine stopped: ${e.err}` : ''));
const s_ok = (s) => s.off === 0 && Math.abs(s.left - 1) < 1e-6;

const A = engine(9); A.send({ t: 'set', tempK: 213, pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'none' }); await A.runTo(40);
line(!A.err && A.s.ice === 0 && A.s.faces.every((f) => f.kind === 0 && f.heat === 0), `no face held, set to 213 K, 40 s: no ice (${(100 * A.s.ice).toFixed(2)}%), no heat through any face, the water at ${A.s.tMean.toFixed(2)} K`);
closed(A, 'no face held');

const B = engine(9); B.send({ t: 'set', tempK: 213, pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'top' }); await B.runTo(40);
const f = B.s ? B.s.faces : [];
line(!B.err && B.s.ice > 0.2, `the top face held at 213 K, 40 s: ${(100 * B.s.ice).toFixed(1)}% of the water is ice`);
line(f[5].kind === 1 && f[5].T === 213 && f[5].heat < -1e17, `the heat left through the top face (${f[5].heat.toExponential(3)} J into the water)`);
line([0, 1, 2, 3, 4].every((s) => f[s].kind === 0 && f[s].heat === 0), `no heat moved through the floor or a wall`);
line(f[5].water < f[4].water - 20, `the water at the top face is colder (${f[5].water.toFixed(1)} K) than the water at the floor (${f[4].water.toFixed(1)} K)`);
closed(B, 'the top face held');

console.log(bad ? `water cube page: ${bad} line(s) failed` : 'water cube page: all lines hold');
process.exit(bad ? 1 : 0);
