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
//   5. The picture has no clock and no pattern of its own: cube-draw.js holds no time, no wave and no chance, and the
//      page hands its drawer none.
//   6. The engine names the cells the page's zoom goes into: with no ice it names none for ice; with the top face held
//      it names a cell of ordinary ice that is below freezing and lighter than the water it names.
//   7. The molecules (cube-molecules.js, run here as the page runs it, on docs/workbench/holon_render.wasm):
//      a. every call the page makes of the molecule engine is in that engine, and the page's step is the engine's;
//      b. started from the ice cell of 4b they are at that cell's ice's density, and the engine's own reading calls
//         them a crystal at most of 100 looks after the page's settling steps (a look every 4 steps);
//      c. started from the water cell of 4a: the same, and the reading is liquid;
//      d. the page shows no molecules for ice VI or for water outside the range the model was checked in (each side
//         of the range is tried alone), and shows them for ordinary ice and for water inside it.
// 4a is the plant of 4b: an engine that cooled every cell wherever it is would freeze in 4a too.
import fs from 'node:fs';
import crypto from 'node:crypto';
const HERE = new URL('./', import.meta.url), ROOT = new URL('../../', import.meta.url);
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
const read = (f) => fs.readFileSync(new URL(f, HERE));

// 1
const files = ['index.html', 'cube-draw.js', 'cube-engine.js', 'cube-molecules.js', 'walk-engine.js', 'sheet5.bin'];
const missing = files.filter((f) => !fs.existsSync(new URL(f, HERE)));
line(missing.length === 0, `the page's files are here` + (missing.length ? ` (missing: ${missing.join(', ')})` : ` (${files.join(', ')})`));
if (missing.length) process.exit(1);
const page = read('index.html').toString('utf8');
const asked = [...new Set([...page.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]))];
const optional = new Set(['walk-engine-src', 'walk-sheet-b64', 'mw-wasm-b64']);   // only in the one-file preview
const absent = asked.filter((id) => !optional.has(id) && !page.includes(`id="${id}"`));
line(absent.length === 0, `every element the page's script asks for is in the page (${asked.length} ids)` + (absent.length ? `; not found: ${absent.join(', ')}` : ''));
for (const f of ['./cube-draw.js', './cube-engine.js', './cube-molecules.js']) line(page.includes(`from "${f}"`), `the page imports ${f}`);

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

// 5
{
  const draw = read('cube-draw.js').toString('utf8');
  const found = ['uTime', 'sin(', 'cos(', 'Math.random', 'performance.now', 'Date.now', 'requestAnimationFrame'].filter((w) => draw.includes(w));
  const call = (page.match(/drawer\.render\(([^;]*);/) || [, ''])[1];
  line(found.length === 0 && call !== '' && !/\btime\b/.test(call), `the picture has no clock and no pattern of its own` + (found.length ? ` (cube-draw.js holds: ${found.join(', ')})` : '') + (/\btime\b/.test(call) ? ' (the page hands its drawer a time)' : ''));
}

// 6
const pa = A.s.parts, pb = B.s.parts, inGrid = (p) => p.cell.every((q) => Number.isInteger(q) && q >= 0 && q < 9);
line(!!pa && pa.ice === null && !!pa.water && pa.water.kind === 1 && inGrid(pa.water), `no ice in the cube: the engine names no cell for ice, and names one for water` + (pa && pa.water ? ` (${pa.water.T.toFixed(1)} K, ${pa.water.rho.toFixed(0)} kg/m3)` : ''));
line(!!pb && !!pb.ice && !!pb.water && pb.ice.kind === 2 && inGrid(pb.ice) && pb.ice.T < B.s.tMelt && pb.ice.rho < pb.water.rho && pb.ice.share > 0.02 && pb.ice.share <= 1 + 1e-9,
  `the top face held: the engine names a cell of ordinary ice` + (pb && pb.ice && pb.water ? ` (${pb.ice.T.toFixed(1)} K, below freezing at ${B.s.tMelt.toFixed(2)} K; ${pb.ice.rho.toFixed(1)} kg/m3, lighter than the water's ${pb.water.rho.toFixed(1)})` : ''));

// 7
{
  const M = await import(new URL('cube-molecules.js', HERE));
  const wasmFile = new URL('../workbench/holon_render.wasm', HERE), rust = new URL('engine/crates/holon-render/src/mw_water.rs', ROOT);
  const names = [...new Set([...page.matchAll(/\bholon_[a-z0-9_]+(?=\()/g)].map((m) => m[0]))];
  let w = null, why = '';
  try { w = await M.loadMolecules(fs.readFileSync(wasmFile)); } catch (e) { why = String((e && e.message) || e); }
  const lacking = w ? names.filter((n) => typeof w[n] !== 'function') : names, undeclared = names.filter((n) => !M.CALLS.includes(n));
  const step = fs.existsSync(rust) ? (fs.readFileSync(rust, 'utf8').match(/const DT_FS: f64 = ([0-9.]+);/) || [])[1] : null;
  line(!!w && names.length > 0 && lacking.length === 0 && undeclared.length === 0 && Number(step) === M.FS_STEP,
    `every call the page makes of the molecule engine is in docs/workbench/holon_render.wasm (${names.length} names), and the page's step of ${M.FS_STEP} fs is the engine's` +
    (why ? `; ${why}` : '') + (lacking.length && w ? `; not in the engine: ${lacking.join(', ')}` : '') + (undeclared.length ? `; not in cube-molecules.js's list: ${undeclared.join(', ')}` : '') + (Number(step) === M.FS_STEP ? '' : `; the engine's step is ${step} fs`));
  const AMU_G = 1.6605390666e-24, MASS = 18.01528;   // one molecule's mass in the engine: 18.01528 atomic units
  const started = (part, src, wantCall, wantName) => {
    if (!w || !src) { line(false, `the molecules of ${part}: not started`); return; }
    const v = M.molVerdict(part, { [part]: src }), sd = v.ok ? M.seedCell(w, part, src) : null;
    if (!sd) { line(false, `the molecules of ${part}: the page shows none for ${src.T.toFixed(1)} K and ${src.rho.toFixed(1)} kg/m3 (${v.title})`); return; }
    const rho = sd.n * MASS * AMU_G / Math.pow(sd.L * 1e-8, 3) * 1000;   // kg/m3
    w.holon_mw_step(sd.settle);
    let other = 0; for (let i = 0; i < 100; i++) { w.holon_mw_step(4); if (w.holon_phase_call() !== wantCall) other++; }
    line(sd.n === M.N_MOL && Math.abs(rho / src.rho - 1) < 1e-9 && 2 * other < 100,
      `${sd.n} molecules started from the ${part} cell (${src.T.toFixed(1)} K, ${src.rho.toFixed(1)} kg/m3): their box holds ${rho.toFixed(1)} kg/m3, and ${100 - other} of 100 looks read ${wantName} (${w.holon_hbond_mean().toFixed(2)} near neighbours each at the last)`);
    w.holon_mw_disable();
  };
  started('ice', pb && pb.ice, 4, 'a crystal');
  started('water', pa && pa.water, 2, 'liquid');
  // each of these is outside the checked range on one side only
  const no = [['ice VI', 'ice', { kind: 4, T: 305, rho: 1320 }], ['no ice', 'ice', null], ['water at 600 K', 'water', { kind: 1, T: 600, rho: 900 }], ['water at 250 K', 'water', { kind: 1, T: 250, rho: 1000 }],
    ['water at 1,260 kg/m3', 'water', { kind: 1, T: 305, rho: 1260 }], ['water at 700 kg/m3', 'water', { kind: 1, T: 400, rho: 700 }]].filter(([, part, src]) => M.molVerdict(part, { [part]: src }).ok).map((x) => x[0]);
  const W = M.WATER_OK, yes = [['ordinary ice', 'ice', { kind: 2, T: 250, rho: 920 }], ['water at 300 K', 'water', { kind: 1, T: 300, rho: 997 }], ['the coldest, densest water checked', 'water', { kind: 1, T: W.tLo, rho: W.rhoHi }],
    ['the hottest, thinnest water checked', 'water', { kind: 1, T: W.tHi, rho: W.rhoLo }]].filter(([, part, src]) => !M.molVerdict(part, { [part]: src }).ok).map((x) => x[0]);
  line(no.length === 0 && yes.length === 0, `the page shows no molecules for ice VI or for water that is hotter, colder, denser or thinner than was checked (${W.tLo} K to ${W.tHi} K, ${W.rhoLo} to ${W.rhoHi} kg/m3), and shows them for ordinary ice and for water inside that` +
    (no.length ? ` (shown: ${no.join(', ')})` : '') + (yes.length ? ` (not shown: ${yes.join(', ')})` : ''));
}

console.log(bad ? `water cube page: ${bad} line(s) failed` : 'water cube page: all lines hold');
process.exit(bad ? 1 : 0);
