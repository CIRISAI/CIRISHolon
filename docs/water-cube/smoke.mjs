// docs/water-cube/smoke.mjs: the water cube page's check.
//   node docs/water-cube/smoke.mjs [--no-waters]
// It stops with exit code 1 when a line fails. --no-waters leaves item 10 out.
//   1. The page's files are here, and every element its script asks for by id is in the page.
//   2. sheet5.bin is engine/kernel/sheet5.bin, byte for byte.
//   3. The kernel under the page (the page's brief, engine/kernel/briefs/PAGE.md; its tests K1 to K3):
//      a. kernel_s5f.wasm is engine/kernel/kernel_s5f.wasm, byte for byte, with the size and digest cube-engine.js
//         names, and every call the engine makes of it is one of its exports (K1);
//      b. walk-engine.js is what its sources build today, and those are the cube on the kernel, the picture's fields
//         and the loop (conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/page/build_engine.mjs;
//         K2);
//      c. a fresh pool at 9 and at 15 cells a side is the state the kernel's referee pins, by the kernel's own
//         digest (engine/kernel/pins5f.json; K3).
//   4. The engine, run here through the messages the page sends it, at 9 cells a side (K6):
//      a. set to 213 K with no face held, it freezes nothing in 40 s of the cube: the cold has no way in;
//      b. set to 213 K with the top face held, ice forms, heat leaves through the top face and through no other,
//         and the water at the top face is colder than the water at the floor;
//      c. in both runs the kernel's five ledgers read 0, all the water is kept and no read leaves the sheet;
//      d. with the top face at 205 K, under the cold guard's 208 K, the guard acts and no cell is colder than it holds.
//   5. The picture has no clock and no pattern of its own: cube-draw.js holds no time, no wave and no chance, and the
//      page hands its drawer none.
//   6. The engine names the cells the page's zoom goes into: with no ice it names none for ice; with the top face held
//      it names a cell of ordinary ice that is below freezing and lighter than the water it names; under 12,000 atm
//      with every face held at 305 K it names a cell of ice VI, heavier than its water; with the floor held at 640 K
//      it names air over the water (a cell with no water in it, with a share of vapour between none and all), and
//      later steam.
//   7. The molecules (cube-molecules.js and its engine cube-atoms.js, run here as the page runs them):
//      a. every name the page takes from cube-molecules.js is there, the molecule engine's numbers are the published
//         models', and the saved liquid (water300.bin) holds that model's molecules at the density it says;
//      b. for ordinary ice (4b), ice VI and its water (6), ice VII as the Ice VII scene holds it, water (4a), the
//         fluid of the hot, pressed scene (9c), steam and air (6): the page shows molecules; their box holds the
//         density of the cube's cell (for air, as many molecules as an ideal gas has there, with the vapour's share
//         the engine gives); a crystal starts with every molecule giving two hydrogen bonds and taking two; and
//         after 100 steps every held distance is the model's, every oxygen of a crystal is on its site, the water is
//         in one piece, the steam and the air are not, and the fluid over the critical point, begun from the saved
//         liquid, is in more than one piece with over a twentieth of its molecules in the largest;
//      c. the forces on all the atoms of a box add up to nothing, and the charges' pair force is the slope of their
//         pair energy;
//      d. the page shows no molecules outside what was checked (each side of each range is tried alone; ices II, III
//         and V; air over 100 atm), and shows them at each end of each range;
//      e. the molecules' gate: the picture's window there is at least 3 boxes of the molecules wide, and one step
//         closer it is not (boxes from 18 to 3,000 angstroms);
//      f. the runs behind those ranges (the logs of atoms/runs.sh in the cube port's folder, read by its
//         check_runs.mjs, where each line is described): every start listed has a finished log; each corner of each
//         ice's range is a run that kept every oxygen on its site; the lighter ice VII the page refuses lost its
//         crystal, as the page's note says; each point of the water's line is a run that stayed one piece; each
//         point of the steam's line and each corner of the air's range is a run in which no clump ever held half
//         the molecules; each corner of the range of the fluid over the critical point is a run, the weight that
//         parts its two starts was begun from the liquid and from the gas, and each state begun from both comes to
//         one pressure; and the page's words on the hydrogens of ice VII are the runs' numbers.
//   8. The zoom (cube-zoom.js, run here as the page runs it, on the page's kernel_s5t.wasm):
//      a. kernel_s5t.wasm is engine/kernel/kernel_s5t.wasm, byte for byte, with the size and digest cube-zoom.js names;
//      b. every call the zoom makes of the kernel's clock is in that module;
//      c. one second shows as many seconds of heat at the cube's size as the cube's engine runs, and 9 times fewer
//         at each level down;
//      d. the picture's window is 3^-lam of the cube's width at every lam, each window lies inside the one before
//         it, and the zoom's place stays inside it;
//      e. started from the cells of 4b at the edge of the ice, the clock is told what the cube's cells hold, and in
//         its first view the edge is where the cube's cell puts it;
//      f. down every level to the finest, with 80 ticks at each, and back up: the kernel's ledger of energy reads 0
//         by the page's own sum, the kernel refuses nothing, and it keeps the cells its brief says;
//      g. after each hand-down every group of 27 new cells adds up to 27 times the cell it came from;
//      h. the edge of the ice is in the view at every level, and at the finest the focus is in the ice: in solid
//         ice, or in the edge's own cell where that is the view's last on its icy side; the molecules a dive ends in
//         are read from that cell by one rule (molKind), which the page calls: a cell that holds the edge gives the
//         dive's own part;
//      i. on the way back out the address stays;
//      j. started from the cells of 4a in the water, every cell of every view is liquid;
//      k. at the surface of the pool of 4a the clock's cells above the water are marked dry, and none below;
//      l. started at the edge of the ice VI of 6, the clock is given that ice's own row (read from the sheet at that
//         pressure), takes it, and at every level down to the finest its ledger reads 0 and its tick is the row's;
//      m. started in the steam of 6 the clock goes down to the level the steam's box of molecules sets and no finer;
//         started in the air of 6 its cell at the place is marked dry at every level.
//   9. The kernel under the page, run through the page's messages (K4, K5, K7 to K10):
//      a. the top face at 213 K, then the floor at 640 K: the kernel's digest at each of seven times is the
//         referee's pin of its script freeze9; the floor at 640 K: boil9's at each of three (K4);
//      b. over a run that moves every control, the calls the engine makes of the module that change the water, made
//         again on a fresh module, give the same digest: the engine changes the water by those calls alone (K5);
//      c. each scene of cube-scenes.js that has steps, from a fresh pool, by the page's own rule for a step's end:
//         the triple point keeps its ice with ice, water and steam in one cell; ice VI and ice VII fill the pool;
//         the hot, pressed water is one fluid (K7);
//      d. a walk through all the scene buttons, each scene from the water the one before left: nothing is refused,
//         no mass reads under 0, no read leaves the sheet and the ledgers read 0 (K8);
//      e. the stop: when the kernel counts an amount it refused, the engine says so and the cube's time stands
//         until a fresh pool; a read that left the sheet stops nothing and is shown (K9);
//      f. the boiling and the melting temperature the engine reports are the kernel's reader's, to the bit (K10).
//  10. The two waters of the page (smoke-waters.mjs, run from here; its lines W1 to W12 are described there): the
//      page runs both waters on the kernel's beats (beat-engine.js, kernel_s6c.wasm) with the numbers of waters.js.
// Items 3, 4, 6 and 9 read the engine on single ticks (walk-engine.js, cube-engine.js, kernel_s5f.wasm). The page
// does not load it. It stays here byte for byte as what the engine on beats is read against (W6a).
// 4a is the plant of 4b: an engine that held a face the page did not ask for would freeze in 4a too.
import fs from 'node:fs';
import crypto from 'node:crypto';
const HERE = new URL('./', import.meta.url), ROOT = new URL('../../', import.meta.url);
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
const read = (f) => fs.readFileSync(new URL(f, HERE));

// 1
const files = ['index.html', 'cube-draw.js', 'cube-engine.js', 'cube-scenes.js', 'cube-molecules.js', 'cube-atoms.js', 'water300.bin', 'cube-zoom.js', 'walk-engine.js', 'sheet5.bin', 'kernel_s5t.wasm', 'kernel_s5f.wasm'];
const missing = files.filter((f) => !fs.existsSync(new URL(f, HERE)));
line(missing.length === 0, `the page's files are here` + (missing.length ? ` (missing: ${missing.join(', ')})` : ` (${files.join(', ')})`));
if (missing.length) process.exit(1);
const page = read('index.html').toString('utf8');
const asked = [...new Set([...page.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]))];
const optional = new Set(['walk-engine-src', 'walk-sheet-b64', 'flow-wasm-b64', 'atoms-src', 'liquid-b64', 'clock-wasm-b64']);   // only in the one-file preview
const absent = asked.filter((id) => !optional.has(id) && !page.includes(`id="${id}"`));
line(absent.length === 0, `every element the page's script asks for is in the page (${asked.length} ids)` + (absent.length ? `; not found: ${absent.join(', ')}` : ''));
for (const f of ['./cube-draw.js', './beat-side.js', './own-scenes.js', './waters.js', './cube-molecules.js', './cube-zoom.js']) line(page.includes(`from "${f}"`), `the page imports ${f}`);

// 2
const sheet = read('sheet5.bin'), kernelSheet = new URL('engine/kernel/sheet5.bin', ROOT);
const sha = crypto.createHash('sha256').update(sheet).digest('hex');
line(fs.existsSync(kernelSheet) && Buffer.compare(sheet, fs.readFileSync(kernelSheet)) === 0, `sheet5.bin is engine/kernel/sheet5.bin (${sheet.length} bytes, sha256 ${sha})`);

// 3: the kernel under the page
const engineText = read('walk-engine.js').toString('utf8');
const CE = await import(new URL('cube-engine.js', HERE)), SC = await import(new URL('cube-scenes.js', HERE));
const kernelBytes = read(CE.KERNEL.file), kernelRepo = new URL('engine/kernel/' + CE.KERNEL.file, ROOT), kernelSha = crypto.createHash('sha256').update(kernelBytes).digest('hex');
const ab = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
{
  // K1
  line(fs.existsSync(kernelRepo) && Buffer.compare(kernelBytes, fs.readFileSync(kernelRepo)) === 0 && kernelBytes.length === CE.KERNEL.size && kernelSha === CE.KERNEL.sha256,
    `${CE.KERNEL.file} is engine/kernel/${CE.KERNEL.file} (${kernelBytes.length} bytes, sha256 ${kernelSha}), and cube-engine.js names that size and digest`);
  const has = new Set(WebAssembly.Module.exports(new WebAssembly.Module(kernelBytes)).map((x) => x.name));
  const made = [...new Set([...engineText.matchAll(/\bX\.([a-z]+_?[a-z0-9_]*)\b/g)].map((m) => m[1]).concat([...engineText.matchAll(/this\.call\('([a-z0-9_]+)'/g)].map((m) => m[1])))];
  const lacking = made.filter((nm) => !has.has(nm));
  line(made.length >= 20 && lacking.length === 0, `every call the engine makes of the kernel is one of that module's exports (${made.length} names of its ${has.size})` + (lacking.length ? `; not in the module: ${lacking.join(', ')}` : ''));
  // K2
  const B5 = await import(new URL('conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/page/build_engine.mjs', ROOT));
  const want = ['cube_k.mjs', 'cube_fields.mjs', 'page/walk_worker_tail.js'];
  line(B5.build() === engineText && JSON.stringify(B5.SOURCES) === JSON.stringify(want), `walk-engine.js is what its sources build (${engineText.length} characters), and they are ${B5.SOURCES.join(', ')}`);
}
const pins = JSON.parse(fs.readFileSync(new URL('engine/kernel/pins5f.json', ROOT), 'utf8'));
const pinOf = (name) => Object.fromEntries(pins.scripts.find((x) => x.name === name).records.map((r) => [r[0], r[1].slice(2)]));
// a module of the kernel with the sheet booted, as the engine starts one: for the check's own readings
const freshKernel = () => { const X = new WebAssembly.Instance(new WebAssembly.Module(kernelBytes), {}).exports; new Uint8Array(X.memory.buffer).set(sheet, X.p_base()); X.p_boot(sheet.length); return X; };

// 4
(0, eval)(engineText);
const nap = (ms = 4) => new Promise((r) => setTimeout(r, ms));
// wrap, where given, stands between the engine and the module it instantiates: it is handed the module's exports and
// gives back what the engine is to call. The engine's text is the page's own either way.
function engine(n, wrap) {
  // fs: the numbers of the last picture of the pool in hand (what the page reads). s: the numbers the lines read.
  const scope = {}, e = { s: null, fs: null, err: null, frames: 0, ready: false, states: new Map(), ids: 0, pools: 1 };
  const post = (m) => { if (m.t === 'frame') { if (m.s.pools === e.pools) { e.fs = m.s; e.frames++; } scope.onmessage({ data: { t: 'buf', a: m.a, b: m.b } }); } else if (m.t === 'error') e.err = m.msg; else if (m.t === 'cells') e.cells = m.c; else if (m.t === 'ready') e.ready = true; else if (m.t === 'state') e.states.set(m.id, m); };
  globalThis.walkEngine(post, scope);
  e.send = (m) => scope.onmessage({ data: m });
  e.cellsNow = () => { e.cells = null; e.send({ t: 'cells', id: 1 }); return e.cells; };   // the page's zoom asks for the cells as they stand
  // the kernel's digest of the water as it stands, with the cube's time, its counts and its numbers
  e.state = async () => { const id = ++e.ids, w0 = Date.now(); e.send({ t: 'state', id }); while (!e.states.has(id) && !e.err && Date.now() - w0 < 60000) await nap(1); const st = e.states.get(id); e.states.delete(id); return st || { digest: 'none', time: NaN, ticks: 0, counts: {}, ledgers: [], s: null }; };
  // The engine's ticks are its own: their sizes come from the cube's state, not from the clock on the wall, and it
  // runs until the cube's time is at the goal its asks have set, then stands. runTo asks in one message for exactly
  // what is left to t, so the run ends at the engine's first tick at or past t on any machine, however fast, and the
  // check reads the same cells at every run. It ends with the numbers of a picture taken at that tick (what the page
  // reads): the parts of that picture and cellsNow() are of one instant. With quick it does not wait for a picture
  // and takes the same numbers from the engine's answer to `state`.
  e.asked = 0;
  e.runTo = async (t, quick) => { e.send({ t: 'pause', on: false }); e.send({ t: 'add', dt: t - e.asked }); e.asked = t; const w0 = Date.now(), late = () => { if (Date.now() - w0 > 300000) e.err = `the engine did not reach ${t} s of the cube`; };
    if (quick) { for (;;) { const st = await e.state(); if (st.s) e.s = st.s; if (e.err || st.time >= t) break; late(); await nap(1); } return; }
    while (!e.err && (!e.fs || e.fs.time < t)) { late(); await nap(); }
    if (e.fs) e.s = e.fs; };
  // a fresh pool, as the page's Start again asks for one: numbers of the pool before are not read again
  e.fresh = () => { if (!e.ready) return; e.pools++; e.send({ t: 'reset', T: 300 }); e.asked = 0; e.err = null; e.fs = null; e.s = null; };
  const real = WebAssembly.instantiate;
  if (wrap) WebAssembly.instantiate = (bytes, imports) => real.call(WebAssembly, bytes, imports).then((made) => ({ module: made.module, instance: { exports: wrap(made.instance.exports) } }));
  try { e.send({ t: 'init', n, T: 300, sheet: ab(sheet), kernel: ab(kernelBytes) }); } finally { WebAssembly.instantiate = real; }
  return e;
}
const LEVEL = { pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0 };
const zeros = (s) => !!s && Array.isArray(s.ledgers) && s.ledgers.length === 5 && s.ledgers.every((x) => x === 0);
const clean = (s) => !!s && s.off === 0 && s.bad === 0 && s.neg === 0;
const s_ok = (s) => clean(s) && Math.abs(s.left - 1) < 1e-6;
const closed = (e, name) => { const s = e.s || {}; line(!e.err && zeros(e.s) && s_ok(e.s), `${name}: the kernel's five ledgers read ${s.ledgers ? s.ledgers.join(', ') : 'nothing'}, ${(100 * s.left).toFixed(2)}% of the water is kept, ${s.off} reads left the sheet and ${s.bad} amounts were refused` + (e.err ? `; the engine stopped: ${String(e.err).split('\n')[0]}` : '')); };
const F32 = 2 ** -23;   // one unit in the last place of a 32-bit float: the engine's cells are kept in those, its parts in 64 bits

// K3
for (const [n, script] of [[9, 'rest9'], [15, 'wave15']]) { const e = engine(n), st = await e.state(), pin = pinOf(script).settle;
  line(!e.err && st.digest === pin && st.time === 0, `a fresh pool at ${n} cells a side is the state the kernel's referee pins: the kernel's digest is ${st.digest} (${script} after its settle: ${pin})` + (e.err ? `; the engine stopped: ${e.err}` : '')); }

const A = engine(9); A.send({ t: 'set', ...LEVEL, tempK: 213, faces: 'none' }); await A.runTo(40);
line(!A.err && A.s.ice === 0 && A.s.faces.every((f) => f.kind === 0 && f.heat === 0), `no face held, set to 213 K, 40 s: no ice (${(100 * A.s.ice).toFixed(2)}%), no heat through any face, the water at ${A.s.tMean.toFixed(2)} K`);
closed(A, 'no face held');

const B = engine(9); B.send({ t: 'set', ...LEVEL, tempK: 213, faces: 'top' }); await B.runTo(40);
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

// 6, the heavy ice, the air and the steam
// the guards the engine sets (780 K and 208 K, the ones the flow's scenes ran under). The page's slider stops where
// waters.js says; the engine takes a face down to 205 K, under the cold guard, and there the guard has to act.
{ const e = engine(9); e.send({ t: 'set', ...LEVEL, tempK: 200, faces: 'top' }); await e.runTo(180); const s = e.s || {};
  line(!e.err && s.tSet === 205 && s.guards > 0 && s.guardHeat > 0 && s.tMin > 206.5 && s.tMin < 208.5 && s.ice > 0.999 && zeros(e.s) && clean(e.s),
    `the cold guard holds: with the top face at ${s.tSet} K, the lowest the engine takes, 180 s: the coldest cell reads ${s.tMin && s.tMin.toFixed(2)} K, nearer the guard's 208 K than the face's 205 K; the guard acted ${(s.guards || 0).toLocaleString('en-US')} times and its heat, ${(s.guardHeat || 0).toExponential(3)} J, is counted apart from the faces; the ledgers read 0`); }

const C6 = engine(9); C6.send({ t: 'set', tempK: 305, pressAtm: 12000, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'all' }); await C6.runTo(40);
const pc = C6.s ? C6.s.parts : {};
line(!C6.err && !!pc.ice && !!pc.water && pc.ice.kind === 4 && inGrid(pc.ice) && pc.ice.rho > pc.water.rho && pc.ice.T < pc.water.T,
  `every face held at 305 K under 12,000 atm, 40 s: the engine names a cell of ice VI` + (pc.ice && pc.water ? ` (${pc.ice.T.toFixed(1)} K, ${pc.ice.rho.toFixed(0)} kg/m3, heavier and colder than the water it names: ${pc.water.T.toFixed(1)} K, ${pc.water.rho.toFixed(0)} kg/m3)` : ''));
closed(C6, 'under 12,000 atm');
const D = engine(9); D.send({ t: 'set', tempK: 640, pressAtm: 1, gravG: 1, tiltXDeg: 0, tiltYDeg: 0, faces: 'floor' }); await D.runTo(60);
const pAir = D.s ? D.s.parts.air : null, cellsAir = D.cellsNow(), facesAir = D.s ? D.s.faces : [];
await D.runTo(80);
const pSteam = D.s ? D.s.parts.steam : null, cellsSteam = D.cellsNow();
{
  const at = (cells, p) => (p.cell[2] * 9 + p.cell[1]) * 9 + p.cell[0];
  line(!D.err && !!pAir && pAir.kind === -1 && inGrid(pAir) && cellsAir.ST[at(cellsAir, pAir)] === 0 && pAir.xw > 0 && pAir.xw < 1 && Math.abs(pAir.p / 101325 - 1) < 1e-9,
    `the floor held at 640 K, 60 s: the engine names a cell of air over the water` + (pAir ? ` (a cell with no water in it; the water under it is at ${pAir.T.toFixed(1)} K, and ${(100 * pAir.xw).toFixed(0)} of every 100 molecules of that air are water vapour)` : ''));
  line(!D.err && !!pSteam && pSteam.kind === 0 && inGrid(pSteam) && pSteam.rho > 0 && pSteam.share > 0.5 && cellsSteam.FV[at(cellsSteam, pSteam)] > 0.5 && Math.abs(cellsSteam.RV[at(cellsSteam, pSteam)] / pSteam.rho - 1) < F32,
    `at 80 s it names a cell of steam` + (pSteam ? ` (${pSteam.T.toFixed(1)} K, ${(pSteam.p / 101325).toFixed(2)} atm, ${pSteam.rho.toFixed(3)} kg/m3, ${(100 * pSteam.share).toFixed(0)}% of the cell's room)` : ''));
}

let pFluid = null;   // the cell of the hot, pressed scene that the zoom goes to
// 9: the kernel under the page, through the page's messages
{
  const cellsOf = (e) => { const c = e.cellsNow(); let water = 0, one = 0, three = 0; const kinds = {};
    for (let q = 0; q < c.ST.length; q++) { if (c.ST[q] === 0) continue; water++; if (c.FV[q] > 0.999999 || c.D[q] > 0.999999) one++;
      if (c.XI[q] > 1e-9) { kinds[c.ICE[q]] = (kinds[c.ICE[q]] || 0) + 1; if (c.XV[q] > 1e-12 && 1 - c.XI[q] - c.XV[q] > 1e-9) three++; } }
    return { water, one, three, kinds }; };
  // a scene by its own steps, as the page plays it: a step's controls are set, and where the step has an end, the
  // page's own rule (stepDone) is asked with the cube's numbers under those controls, then after each second of the
  // cube, until it says the step is over
  const play = async (e, name) => { const steps = SC.SCENES[name].steps, ends = [];
    for (const st of steps) { e.send({ t: 'set', tempK: st.T, faces: st.faces, ...(st.p !== undefined ? { pressAtm: st.p } : {}) });
      if (!st.until) break;
      let num = (await e.state()).s, k = 0; while (!e.err && !SC.stepDone(st, num) && k < 600) { await e.runTo(e.asked + 1, true); num = e.s; k++; }
      ends.push({ until: st.until, t: e.asked, ice: num ? num.ice : 0, met: SC.stepDone(st, num) }); }
    return ends; };
  const stopText = (e) => e.err ? `; the engine stopped: ${String(e.err).split('\n')[0]}` : '';

  // K4
  { const e = engine(9), pin = pinOf('freeze9'), got = []; e.send({ t: 'set', ...LEVEL, tempK: 213, faces: 'top' });
    for (const t of [30, 60, 90, 120]) { await e.runTo(t); got.push([t, (await e.state()).digest]); }
    e.send({ t: 'set', ...LEVEL, tempK: 640, faces: 'floor' });
    for (const t of [150, 180, 210]) { await e.runTo(t); got.push([t, (await e.state()).digest]); }
    const off = got.filter(([t, d]) => d !== pin['until ' + t]);
    line(!e.err && got.length === 7 && off.length === 0 && zeros(e.s) && clean(e.s) && e.frames >= 7, `the top face at 213 K, then from 120 s the floor at 640 K: the kernel's digest at 30, 60, 90, 120, 150, 180 and 210 s is the referee's pin of freeze9 at each (the last is ${got.length ? got[got.length - 1][1] : 'none'}; ${e.frames} pictures went out on the way)` + (off.length ? `; not at ${off.map(([t, d]) => `${t} s (${d}, pin ${pin['until ' + t]})`).join(', ')}` : '') + stopText(e)); }
  { const e = engine(9), pin = pinOf('boil9'), got = []; e.send({ t: 'set', ...LEVEL, tempK: 640, faces: 'floor' });
    for (const t of [90, 120, 150]) { await e.runTo(t); got.push([t, (await e.state()).digest]); }
    const off = got.filter(([t, d]) => d !== pin['until ' + t]);
    line(!e.err && got.length === 3 && off.length === 0 && zeros(e.s) && clean(e.s), `the floor at 640 K: the kernel's digest at 90, 120 and 150 s is the referee's pin of boil9 at each (the last is ${got.length ? got[got.length - 1][1] : 'none'})` + (off.length ? `; not at ${off.map(([t, d]) => `${t} s (${d}, pin ${pin['until ' + t]})`).join(', ')}` : '') + stopText(e)); }

  // K5: every call that changes the water, written down as the engine makes it
  { const CHANGE = ['f_begin', 'f_guard', 'f_lid', 'f_heat', 'f_face', 'f_push', 'f_pull', 'f_medium', 'f_pool', 'f_settle', 'f_tick', 'f_ticks'], log = [];
    const e = engine(9, (X) => { const o = { ...X }; for (const nm of CHANGE) o[nm] = (...a) => { log.push([nm, a]); return X[nm](...a); }; return o; });
    const moves = [{ ...LEVEL, tempK: 280, faces: 'all', pressAtm: 0.3 }, { tiltXDeg: 12, tiltYDeg: -7 }, { gravG: 1.6 }, { faces: 'top', tempK: 230 }, { faces: 'floor', tempK: 500, pressAtm: 40 }, { faces: 'wall', tempK: 320, tiltXDeg: 0, tiltYDeg: 0 }, { faces: 'none', gravG: 1 }];
    let t = 0; for (const mv of moves) { e.send({ t: 'set', ...mv }); if (mv.gravG === 1.6) e.send({ t: 'shove', ax: 2.4, ay: 1.5, az: 0.6 }); t += 3; await e.runTo(t); }
    e.fresh(); e.send({ t: 'set', ...LEVEL, tempK: 250, faces: 'all' }); e.send({ t: 'shove', ax: -1.2, ay: 0.9, az: 0 }); await e.runTo(4);
    const st = await e.state(), X = freshKernel(); for (const [nm, a] of log) X[nm](...a);
    const again = BigInt.asUintN(64, X.f_digest()).toString(16).padStart(16, '0'), names = new Set(log.map((c) => c[0]));
    const moved = ['f_begin', 'f_guard', 'f_pool', 'f_settle', 'f_heat', 'f_face', 'f_medium', 'f_pull', 'f_push', 'f_ticks'].filter((nm) => !names.has(nm));
    line(!e.err && st.digest === again && moved.length === 0 && log.filter((c) => c[0] === 'f_begin').length === 2, `over a run that moves the pressure, the tilt, the gravity, the faces and the cube, with a fresh pool on the way, the engine made ${log.length.toLocaleString('en-US')} calls that change the water; the same calls on a fresh module give the same digest (${st.digest}, and ${again}): the engine changes the water by those calls alone` + (moved.length ? `; never called: ${moved.join(', ')}` : '') + stopText(e)); }

  // K7: the scenes that have steps, each from a fresh pool at 9 cells a side
  { const e = engine(9), ends = await play(e, 'triple'), iceStep = ends.find((x) => x.until === 'ice'); await e.runTo(e.asked + 60); const c = cellsOf(e);
    line(!e.err && !!iceStep && ends.every((x) => x.met) && iceStep.ice >= SC.ICE_SHARE && e.s.ice > 0.5 * iceStep.ice && c.three >= 1 && e.s.p === 0.006 * SC.ATM && zeros(e.s) && clean(e.s),
      `the triple point's scene by its steps: the top face made ${iceStep ? (100 * iceStep.ice).toFixed(1) : 'no'}% of the water ice by ${iceStep ? iceStep.t : 0} s (the step waits for ${100 * SC.ICE_SHARE}%); 60 s after every face went to 273.16 K under 0.006 atm, ${(100 * e.s.ice).toFixed(1)}% is ice (over half of what was made), and ice, water and steam are together in ${c.three} cells, at ${e.s.tMin.toFixed(2)} K to ${e.s.tMax.toFixed(2)} K` + stopText(e)); }
  { const e = engine(9); await play(e, 'ice6'); await e.runTo(200); const c = cellsOf(e), k = Object.keys(c.kinds);
    line(!e.err && e.s.ice > 0.999 && k.length === 1 && k[0] === '4' && zeros(e.s) && clean(e.s), `the ice VI scene, 200 s: ${(100 * e.s.ice).toFixed(2)}% of the water is ice, and every cell's ice is ice VI (${c.kinds[4] || 0} cells)` + stopText(e)); }
  { const e = engine(9), ends = await play(e, 'ice7'), t0 = e.asked; await e.runTo(t0 + 40); const c = cellsOf(e), k = Object.keys(c.kinds);
    line(!e.err && ends.length === 1 && ends[0].met && t0 === 24 && e.s.ice > 0.999 && k.length === 1 && k[0] === '5' && Math.abs(e.s.tMin - 440) < 0.1 && Math.abs(e.s.tMax - 440) < 0.1 && zeros(e.s) && clean(e.s) && e.s.guards === 0,
      `the ice VII scene by its steps: the air stands at 50,000 atm at ${t0} s (it moves a fifth of a power of ten a second); 40 s after the faces went to 440 K, ${(100 * e.s.ice).toFixed(2)}% of the water is ice VII at ${e.s.tMin.toFixed(2)} K to ${e.s.tMax.toFixed(2)} K, and the guards never acted` + stopText(e)); }
  { const e = engine(9), ends = await play(e, 'sc'), t0 = e.asked; await e.runTo(t0 + 150); const c = cellsOf(e); pFluid = e.s ? e.s.parts.water : null;
    line(!e.err && ends.length === 1 && ends[0].met && c.one === c.water && c.water > 0 && e.s.supercrit === true && zeros(e.s) && clean(e.s) && e.s.guards === 0,
      `the hot, pressed scene by its steps: pressed to 260 atm by ${t0} s, then heated; 150 s after, every one of the ${c.water} cells that hold water holds one phase (${c.one} do), at ${e.s.tMin.toFixed(1)} K to ${e.s.tMax.toFixed(1)} K: one fluid, and the guards never acted` + stopText(e)); }

  // the page's rule reads a step's end only from numbers taken with the step's controls in place: a picture that was
  // on its way when a scene's button was pressed carries the controls before
  { const e = engine(9), rest = (await e.state()).s, press = SC.SCENES.ice7.steps[0], cool = SC.SCENES.triple.steps[0];
    line(!!rest && rest.p === rest.pSet && SC.stepDone(cool, rest) === true && SC.stepArrived(press, rest) === false && SC.stepDone(press, rest) === false,
      `a step is not over by numbers taken under other controls: a fresh pool's numbers, under 1 atm with the air at rest, end the triple point's first step (to 300 K under 1 atm) and do not end ice VII's first (to 50,000 atm)`); }

  // K8: the walk, as the page starts (one small push) and as its buttons go
  { const e = engine(9), order = ['water', 'freeze', 'boil', 'triple', 'ice6', 'ice7', 'sc', 'water'], dirty = []; let unmet = 0;
    e.send({ t: 'shove', ax: 8 * 0.3, ay: 5 * 0.3, az: 0 });
    for (const name of order) { const ends = await play(e, name); unmet += ends.filter((x) => !x.met).length; await e.runTo(e.asked + 90); if (e.err || !zeros(e.s) || !clean(e.s)) dirty.push(name); }
    const st = await e.state();
    line(!e.err && dirty.length === 0 && unmet === 0, `a walk through the scene buttons (${order.join(', ')}; 90 s each after its steps, each from the water the one before left): ${st.ticks.toLocaleString('en-US')} ticks to ${e.asked} s of the cube; at every scene's end no amount was refused, no mass read under 0, no read had left the sheet and the five ledgers read 0` + (dirty.length ? `; not after ${dirty.join(', ')} (off ${e.s.off}, refused ${e.s.bad}, under 0 ${e.s.neg}, ledgers ${e.s.ledgers})` : '') + stopText(e)); }

  // K9: the stop. The module's count of refused amounts is made to read 1 from its 50th tick until the next fresh
  // pool; and, on another engine, its count of reads off the sheet is made to read 3.
  { let ticks = 0, armed = true;
    const e = engine(9, (X) => ({ ...X, f_ticks: (k) => { ticks += k; return X.f_ticks(k); }, f_begin: (...a) => { if (ticks >= 50) armed = false; return X.f_begin(...a); }, f_count: (i) => (i === 4 && armed && ticks >= 50 ? 1n : X.f_count(i)) }));
    await e.state(); e.send({ t: 'pause', on: false }); e.send({ t: 'add', dt: 30 }); const w0 = Date.now(); while (!e.err && Date.now() - w0 < 20000) await nap();
    const said = e.err, at = await e.state(); e.send({ t: 'add', dt: 5 }); await nap(300); const later = await e.state();
    e.fresh(); await e.runTo(2); const after = await e.state();
    line(!!said && /refused 1 amounts/.test(said) && at.time > 0 && at.time < 30 && later.time === at.time && later.ticks === at.ticks && !e.err && after.time >= 2 && after.counts.bad === 0,
      `the stop: with the kernel's count of refused amounts reading 1 from its 50th tick, the engine says so (${said ? '"' + String(said).slice(0, 60) + '…"' : 'it said nothing'}), the cube's time stands at ${at.time.toFixed(2)} s however much more is asked (${later.time.toFixed(2)} s after 5 s more were asked), and a fresh pool runs again (to ${after.time.toFixed(2)} s)`); }
  { const e = engine(9, (X) => ({ ...X, f_count: (i) => (i === 1 ? 3n : X.f_count(i)) })); await e.runTo(3);
    line(!e.err && e.s.off === 3 && e.s.time >= 3 && e.s.failed === false, `a read that left the sheet stops nothing: with the kernel's count of them reading 3 the engine ran to ${e.s.time.toFixed(2)} s, and its numbers show ${e.s.off}` + stopText(e)); }

  // K10: the lines the page shows are the kernel's reader's
  { const X = freshKernel(), lens = (p, mode) => (X.p_lens(p, mode) >= 0 ? X.p_out(0) : NaN), same = (a, b) => a === b || (a !== a && b !== b);
    const p1 = A.s.p, p6 = C6.s.p, rows = [[A.s.tBoil, lens(p1, 0)], [A.s.tMelt, lens(p1, 1)], [C6.s.tBoil, lens(p6, 0)], [C6.s.tMelt, lens(p6, 1)]];
    line(p1 === SC.ATM && p6 === 12000 * SC.ATM && rows.every(([a, b]) => same(a, b)) && rows[0][0] > 373 && rows[0][0] < 373.3 && rows[1][0] > 273.1 && rows[1][0] < 273.2 && rows[3][0] > 300,
      `the lines the engine reports are the kernel's reader's, to the bit: under 1 atm water boils at ${A.s.tBoil} K and ice melts at ${A.s.tMelt} K; under 12,000 atm no steam stands beside the water (${C6.s.tBoil}) and ice VI melts at ${C6.s.tMelt} K`); }
}

// 7
const M = await import(new URL('cube-molecules.js', HERE)), AT = await import(new URL('cube-atoms.js', HERE));
const liquidBytes = read('water300.bin');
{
  // a
  const takes = (from) => ((page.match(new RegExp(`import \\{([^}]*)\\} from "\\./${from}"`)) || [, ''])[1]).split(',').map((x) => x.trim()).filter(Boolean);
  const lacking = takes('cube-molecules\\.js').filter((nm) => !(nm in M));
  // the published numbers: TIP4P/2005 (Abascal and Vega 2005), and the air's (Martin-Calvo and co-workers 2011)
  const W = AT.SPECIES[0], KC = 4.184, KBK = 0.0083144626, near = (x, y) => Math.abs(x / y - 1) < 1e-9;
  const model = AT.DT === 0.002 && near(AT.LJ[0].sig, 3.1589) && near(AT.LJ[0].eps, 0.1852 * KC) && near(AT.LJ[1].sig, 3.306) && near(AT.LJ[1].eps, 38.298 * KBK) && near(AT.LJ[2].sig, 3.045) && near(AT.LJ[2].eps, 53.023 * KBK)
    && near(AT.LJ[3].sig, 3.38) && near(AT.LJ[3].eps, 124.070 * KBK) && near(W.bonds[0][2], 0.9572) && near(W.bonds[1][2], 0.9572) && near(AT.WATER_HH, 2 * 0.9572 * Math.sin(104.52 * Math.PI / 360))
    && W.sites.length === 4 && near(W.sites.reduce((t, q) => t + Math.abs(q.q), 0), 4 * 0.5564) && Math.abs(W.sites.reduce((t, q) => t + q.q, 0)) < 1e-12 && near(AT.SPECIES[1].bonds[0][2], 1.10) && near(AT.SPECIES[2].bonds[0][2], 1.20);
  const f = new Float32Array(liquidBytes.buffer.slice(liquidBytes.byteOffset, liquidBytes.byteOffset + liquidBytes.length)), nL = f[0], rhoL = nL * 18.0154 / (AT.NA * f[1] * f[2] * f[3]) * 1000;
  let off = 0; for (let i = 0; i < nL; i++) { const o = 4 + 9 * i, d = (a, b) => Math.hypot(f[o + 3 * a] - f[o + 3 * b], f[o + 3 * a + 1] - f[o + 3 * b + 1], f[o + 3 * a + 2] - f[o + 3 * b + 2]);
    off = Math.max(off, Math.abs(d(0, 1) - 0.9572), Math.abs(d(0, 2) - 0.9572), Math.abs(d(1, 2) - AT.WATER_HH)); }
  line(lacking.length === 0 && model && nL === AT.LIQUID_N && f.length === 4 + 9 * nL && Math.abs(rhoL / AT.LIQUID_RHO - 1) < 1e-4 && off < 1e-4,
    `every name the page takes from cube-molecules.js is there; the molecule engine's numbers are the published models' (TIP4P/2005 for water; nitrogen, oxygen and argon; a step of 2 fs); and water300.bin holds ${nL} of the model's molecules at ${rhoL.toFixed(1)} kg/m3 (their held distances are off by at most ${off.toExponential(1)} angstroms)`
    + (lacking.length ? `; not in cube-molecules.js: ${lacking.join(', ')}` : '') + (model ? '' : '; a number of the model is not the published one'));
  // b
  const dist = (A, a, b) => Math.hypot(A.x[3 * a] - A.x[3 * b], A.x[3 * a + 1] - A.x[3 * b + 1], A.x[3 * a + 2] - A.x[3 * b + 2]);
  const heldOff = (A) => { let w = 0; for (let i = 0; i < A.nm; i++) for (const [p, q, r] of AT.SPECIES[A.sp[i]].bonds) w = Math.max(w, Math.abs(dist(A, A.a0[i] + p, A.a0[i] + q) - r)); return w; };
  const started = (name, part, src, molecules) => {
    if (!src) { line(false, `the molecules of ${name}: the engine named no cell`); return; }
    const v = M.molVerdict(part, { [part]: src });
    if (!v.ok) { line(false, `the molecules of ${name}: the page shows none (${v.title}. ${v.why})`); return; }
    const d = M.startOf(part, src), R = new AT.Runner(), info = R.start(d, liquidBytes), A = R.A, C = R.C, N = info.molecules, box = AT.boxFor(d);
    const tol = part === 'water' ? F32 : 1e-12;   // the saved liquid's box is kept in 32-bit floats
    const boxOk = box.every((x, k) => Math.abs(x / info.box[k] - 1) < tol) && Math.abs(M.boxWidth(d) / Math.max(...info.box) - 1) < tol;
    let fill, fillText;
    if (part === 'air') { const V = info.box[0] * info.box[1] * info.box[2], ideal = N * AT.KB * src.T / V * AT.BAR * 1e5, wantW = AT.airCounts(src.xw)[0];
      fill = Math.abs(ideal / src.p - 1) < 1e-9 && info.counts[0] === wantW && Math.abs(info.counts[0] / N - src.xw) <= 0.5 / N + 1e-12 && info.counts.reduce((t, x) => t + x, 0) === N && info.counts[1] > info.counts[2] && info.counts[2] > info.counts[3];
      fillText = `an ideal gas of them presses ${(ideal / 101325).toFixed(3)} atm (the air's ${(src.p / 101325).toFixed(3)}); ${info.counts[1]} nitrogen, ${info.counts[2]} oxygen, ${info.counts[3]} argon and ${info.counts[0]} water (the engine gives the vapour ${(100 * src.xw).toFixed(1)}% of the molecules)`; }
    else { fill = Math.abs(info.density / src.rho - 1) < 1e-9; fillText = `their box holds ${info.density.toPrecision(5)} kg/m3 (the cell's ${src.rho.toPrecision(5)})`; }
    const bonds0 = info.counts[0] ? AT.hbonds(A).length / info.counts[0] : 0, rules = !C || (AT.hbonds(A).length === 2 * N && Math.abs(C.lean) < 1e-9);
    const watch = C ? new AT.CrystalWatch(A, C) : null;
    for (let k = 0; k < 10; k++) { A.step(10); if (watch) watch.add(); }
    const held = heldOff(A), r = watch ? watch.read() : null, g = AT.groups(A, 3.5);
    const fluid = M.isFluid(part, src.T), shape = part === 'ice' ? r.left === 0 : fluid ? g.count > 1 && g.largest > 0.05 : part === 'water' ? g.largest === 1 : g.largest < 0.05;
    line(N === molecules && boxOk && fill && rules && held < 1e-6 && shape,
      `${name} (${src.T.toFixed(1)} K): ${N} molecules; ${fillText}` + (C ? `; at the start every molecule gives two hydrogen bonds and takes two (${bonds0.toFixed(2)} given a molecule), and after 100 steps ${N - r.left} of ${N} oxygens are on their sites` : fluid ? `; after 100 steps they are neither one piece nor a gas: ${g.count} pieces, the largest with ${(100 * g.largest).toFixed(0)}% of them` : part === 'water' ? `; after 100 steps they hang together in one piece (the largest holds ${(100 * g.largest).toFixed(0)}%)` : `; after 100 steps the largest clump holds ${Math.round(g.largest * N)} of them`)
      + `; every held distance is the model's to ${held.toExponential(1)} angstroms` + (boxOk ? '' : '; the box is not the one the page counted on'));
  };
  started('ordinary ice, from the cell of the held top face', 'ice', pb && pb.ice, 360);
  started('water, from the still pool', 'water', pa && pa.water, 360);
  started('ice VI, from the cell under 12,000 atm', 'ice', pc.ice, 360);
  started('the water beside the ice VI', 'water', pc.water, 360);
  started('ice VII, as the Ice VII scene holds it', 'ice', { kind: 5, T: 440, rho: 1595 }, 432);
  started('supercritical water, from the hot, pressed scene', 'water', pFluid, 360);
  started('steam, from the cell over the held floor', 'steam', pSteam, 512);
  started('air, from the cell over the water', 'air', pAir, 512);
  // c: Newton's third law for the whole box (the bar is far above what 64-bit sums lose and far below any force), and
  // the charges' pair law: the force is minus the slope of the energy, read by a difference over 2e-4 angstroms (what
  // that difference leaves out is of the order of (1e-4 / r) squared, under 1e-7 from 1.5 angstroms out)
  { const R = new AT.Runner(); R.start({ phase: 'water', T: 300, rho: 997, seed: 1, energies: true }, liquidBytes); const A = R.A; A.step(20);
    let sum = [0, 0, 0], size = 0; for (let a = 0; a < A.na; a++) { for (let k = 0; k < 3; k++) sum[k] += A.f[3 * a + k]; size += Math.hypot(A.f[3 * a], A.f[3 * a + 1], A.f[3 * a + 2]); }
    const third = Math.hypot(...sum) / size; let slope = 0;
    for (let r = 1.5; r <= 8.5; r += 0.25) { const h = 1e-4, num = -(A.pairE(r + h) - A.pairE(r - h)) / (2 * h); slope = Math.max(slope, Math.abs(num / A.pairF(r) - 1)); }
    line(third < 1e-9 && slope < 1e-6 && A.pairE(A.rc) === 0 && Math.abs(A.pairF(A.rc)) < 1e-12,
      `the forces on the ${A.na} atoms of a box of water add up to ${third.toExponential(1)} of their sizes' sum; the charges' pair force is the slope of their pair energy to ${slope.toExponential(1)} from 1.5 to 8.5 angstroms, and both are nothing at the cut (${A.rc} angstroms)`); }
  // d: each of these is outside what was checked on one side only, or is a crystal the engine does not build
  const R = M.RANGES, mid = (r) => 0.5 * (r.rhoLo + r.rhoHi), ATM = 101325;
  const ice = (c, kind) => [[`${c} too cold`, 'ice', { kind, T: R[c].tLo - 1, rho: mid(R[c]) }], [`${c} too hot`, 'ice', { kind, T: R[c].tHi + 1, rho: mid(R[c]) }], [`${c} too light`, 'ice', { kind, T: R[c].tLo + 5, rho: R[c].rhoLo - 2 }], [`${c} too heavy`, 'ice', { kind, T: R[c].tLo + 5, rho: R[c].rhoHi + 2 }]];
  const no = [...ice('Ih', 2), ...ice('VI', 4), ...ice('VII', 5), ['ice II', 'ice', { kind: 6, T: 230, rho: 1180 }], ['ice III', 'ice', { kind: 7, T: 250, rho: 1160 }], ['ice V', 'ice', { kind: 3, T: 250, rho: 1240 }], ['no ice', 'ice', null],
    ['water too cold', 'water', { kind: 1, T: R.water.tLo - 1, rho: 1000 }], ['water too hot', 'water', { kind: 1, T: R.water.tHi + 1, rho: 900 }], ['water too light', 'water', { kind: 1, T: 400, rho: M.waterLeast(400) - 2 }], ['water too heavy', 'water', { kind: 1, T: 305, rho: R.water.rhoHi + 2 }],
    ['steam too cold', 'steam', { kind: 0, T: R.steam.tLo - 1, rho: 1e-6 }], ['steam too hot', 'steam', { kind: 0, T: R.steam.tHi + 1, rho: 1 }], ['steam too heavy', 'steam', { kind: 0, T: 400, rho: M.steamMost(400) * 1.01 }], ['steam with no weight', 'steam', { kind: 0, T: 400, rho: 0 }],
    ['the fluid too hot', 'water', { kind: 1, T: R.fluid.tHi + 1, rho: 450 }], ['the fluid too heavy', 'water', { kind: 1, T: R.fluid.tLo, rho: R.fluid.rhoHi + 2 }], ['the fluid too thin', 'steam', { kind: 0, T: R.fluid.tLo, rho: 0.9 * R.fluid.rhoLo }], ['water between its range and the fluid\'s', 'water', { kind: 1, T: R.fluid.tLo - 1, rho: 600 }],
    ['air too cold', 'air', { kind: -1, T: R.air.tLo - 1, p: ATM }], ['air too hot', 'air', { kind: -1, T: R.air.tHi + 1, p: ATM }], ['air over 100 atm', 'air', { kind: -1, T: 300, p: (R.air.pHi + 1) * ATM }], ['air too thin', 'air', { kind: -1, T: 300, p: 0.5 * R.air.pLo * ATM }]]
    .filter(([, part, src]) => M.molVerdict(part, { [part]: src }).ok).map((x) => x[0]);
  const ends = (c, kind) => [[`${c}, cold and light`, 'ice', { kind, T: R[c].tLo, rho: R[c].rhoLo }], [`${c}, hot and heavy`, 'ice', { kind, T: R[c].tHi, rho: R[c].rhoHi }]];
  const yes = [...ends('Ih', 2), ...ends('VI', 4), ...ends('VII', 5), ['the coldest, heaviest water', 'water', { kind: 1, T: R.water.tLo, rho: R.water.rhoHi }], ['the hottest, lightest water', 'water', { kind: 1, T: R.water.tHi, rho: M.waterLeast(R.water.tHi) }],
    ['the hottest, heaviest steam', 'steam', { kind: 0, T: R.steam.tHi, rho: M.steamMost(R.steam.tHi) }], ['the coldest steam', 'steam', { kind: 0, T: R.steam.tLo, rho: M.steamMost(R.steam.tLo) }],
    ['the coolest, heaviest fluid', 'water', { kind: 1, T: R.fluid.tLo, rho: R.fluid.rhoHi }], ['the hottest, thinnest fluid', 'steam', { kind: 0, T: R.fluid.tHi, rho: R.fluid.rhoLo }],
    ['the hottest air at 100 atm', 'air', { kind: -1, T: R.air.tHi, p: R.air.pHi * ATM }], ['the coldest, thinnest air', 'air', { kind: -1, T: R.air.tLo, p: R.air.pLo * ATM }]]
    .filter(([, part, src]) => !M.molVerdict(part, { [part]: src }).ok).map((x) => x[0]);
  line(no.length === 0 && yes.length === 0, `the page shows no molecules for an ice, water, steam, fluid or air that is hotter, colder, heavier or lighter than was checked, for ices II, III and V, or where the cube has none of that part; and shows them at each end of what was checked`
    + (no.length ? ` (shown: ${no.join(', ')})` : '') + (yes.length ? ` (not shown: ${yes.join(', ')})` : ''));
}

// 7f
{
  const at = new URL('conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine/atoms/', ROOT), logs = {};
  const { checkRuns } = await import(new URL('check_runs.mjs', at));
  for (const f of fs.readdirSync(new URL('runs/', at))) if (f.endsWith('.txt')) logs[f.slice(0, -4)] = fs.readFileSync(new URL('runs/' + f, at), 'utf8');
  for (const [ok, text] of checkRuns({ R: M, logs, lists: ['runs.list', 'runs_long.list'].map((f) => fs.readFileSync(new URL(f, at), 'utf8')), page: read('index.html').toString('utf8') })) line(ok, 'the runs behind the molecules: ' + text);
}

// 8
{
  const Z = await import(new URL('cube-zoom.js', HERE));
  const kern = read(Z.KERNEL.file), kernRepo = new URL('engine/kernel/' + Z.KERNEL.file, ROOT), ksha = crypto.createHash('sha256').update(kern).digest('hex');
  line(fs.existsSync(kernRepo) && Buffer.compare(kern, fs.readFileSync(kernRepo)) === 0 && kern.length === Z.KERNEL.size && ksha === Z.KERNEL.sha256,
    `${Z.KERNEL.file} is engine/kernel/${Z.KERNEL.file} (${kern.length} bytes, sha256 ${ksha}), and cube-zoom.js names that size and digest`);
  const zoomText = read('cube-zoom.js').toString('utf8'), made = [...new Set([...zoomText.matchAll(/\bX\.(c_[a-z0-9_]+)\(/g)].map((m) => m[1]))];
  const unlisted = made.filter((c) => !Z.CALLS.includes(c));
  let why = ''; const clock = async () => { try { return await Z.loadClock(kern); } catch (e) { why = String((e && e.message) || e); return null; } };
  const X = await clock();
  line(!!X && made.length > 0 && unlisted.length === 0, `every call the zoom makes of the kernel's clock is in that module (${made.length} names)` + (why ? `; ${why}` : '') + (unlisted.length ? `; not in cube-zoom.js's list: ${unlisted.join(', ')}` : ''));
  let nine = 0; for (let f = Z.F_TOP; f > Z.F_MIN; f--) nine = Math.max(nine, Math.abs(Z.secondsASecond(f) / Z.secondsASecond(f - 1) / 9 - 1));
  line(B.s.heatRate === Z.HEAT_RATE && Math.abs(Z.secondsASecond(Z.F_TOP) / Z.HEAT_RATE - 1) < 1e-12 && nine < 1e-12,
    `one second shows ${Z.HEAT_RATE.toExponential(1)} seconds of heat at the cube's size, as the cube's engine runs it (${B.s.heatRate.toExponential(1)}), and 9 times fewer at each level down (${Z.timeText(Z.secondsASecond(21))} at level 21, ${Z.timeText(Z.secondsASecond(Z.F_MIN))} at level ${Z.F_MIN})`);
  if (!X) { line(false, 'the zoom was not run: the kernel\'s clock did not load'); }
  else {
    const N = Z.N, n = 9, cells = B.cellsNow(), fo = cells && pb ? Z.pickFocus(cells, 'ice', pb) : null;
    // the edge of the ice in the named column, found here again: down from the named cell through cells that are all ice
    let ke = -1, zEdge = 0;
    if (fo) { const [i, j, k0] = pb.ice.cell; let k = k0; while (k >= 0 && Z.iceShare(cells, (k * n + j) * n + i) >= Z.MUSH_HI) k--; ke = k; if (k >= 0) zEdge = (k + Z.denseTop(cells, (k * n + j) * n + i) * (1 - Z.iceShare(cells, (k * n + j) * n + i))) / n; }
    const ce = fo && ke >= 0 ? (ke * n + fo.cell[1]) * n + fo.cell[0] : -1, share = ce >= 0 ? Z.iceShare(cells, ce) : 0;
    const edgeOk = !!fo && fo.edge && ce >= 0 && share > Z.MUSH_LO && share < Z.MUSH_HI && cells.DIR[ce] === 3 && Math.abs((fo.address[2] - 1) / Z.NZ - zEdge) < 2 / Z.NZ;
    // d: the window (around the ice's place, or the cube's middle if there is none)
    {
      const a = fo ? fo.address : Z.addressOf([0.5, 0.5, 0.25]), at = [a[0] / Z.NX, a[1] / Z.NX, a[2] / Z.NZ]; let off = 0, nest = true, holds = true, prev = null, count = 0;
      for (let lam = 0; lam <= Z.LAM_MAX; lam += 0.01) {
        const w = Z.windowAt(a, lam), c = Z.windowInCube(a, w); count++;
        off = Math.max(off, Math.abs(Z.windowMetres(w)[0] / (Z.CUBE_W * Math.pow(3, -lam)) - 1));
        for (let x = 0; x < 3; x++) {
          const tol = 1e-3 * c.size[x];
          if (prev && (c.lo[x] < prev.lo[x] - tol || c.lo[x] + c.size[x] > prev.lo[x] + prev.size[x] + tol)) nest = false;
          if (at[x] < c.lo[x] - tol || at[x] > c.lo[x] + c.size[x] + tol) holds = false;
        }
        prev = c;
      }
      line(off < 1e-9 && nest && holds, `the picture's window is 3^-lam of the cube's width at every lam from 0 to ${Z.LAM_MAX.toFixed(2)} (${count} of them tried; off by at most ${off.toExponential(1)} of the width), each window lies inside the one before it, and the zoom's place stays inside it` + (nest ? '' : '; a window leaves the one before it') + (holds ? '' : '; the place leaves the window'));
    }
    if (!edgeOk) line(false, `the zoom's place for the ice is not the lower edge of the ice in the named column` + (fo ? ` (cell ${fo.cell.join(', ')}, edge ${fo.edge})` : ' (none given)'));
    else {
      const src = Z.focusSource(cells, fo), m = new Z.Mesh(X).begin(cells, fo.address, B.s.faces, src.tMelt, true);
      // e: the whole cube as the clock is told it, read on a second clock before it goes finer (after that the
      // kernel keeps the cube away from the focus in coarser cells). Every cell whose middle lies in a cube cell that
      // is all ice or all liquid is read against that cell.
      let pure = 0, wrong = 0;
      { const X2 = await clock(), m2 = new Z.Mesh(X2).start(cells, fo.address, B.s.faces, src.tMelt, true);
        for (let jz = 0; jz < N; jz++) for (let jy = 0; jy < N; jy++) for (let jx = 0; jx < N; jx++) {
          const c = Z.cellOf(cells, [(jx + 0.5) / N, (jy + 0.5) / N, (jz + 0.5) / N]), k = Math.floor(c / (n * n)), x = Z.iceShare(cells, c), j = (jz * N + jy) * N + jx;
          if (cells.ST[c] === 0 || (x > Z.MUSH_LO && x < Z.MUSH_HI)) continue;
          const ice = x >= Z.MUSH_HI, from = cells.T[c] - cells.tMeltZ[k], want = src.tMelt + (ice ? Math.min(0, from) : Math.max(0, from)); pure++;
          if (!((ice ? m2.ice[j] >= Z.EDGE_HI : m2.ice[j] <= Z.EDGE_LO) && Math.abs(m2.temp[j] - want) < 0.02)) wrong++;
        } }
      const q = 3 ** (27 - m.f - Z.P), b = Z.blockIndex(m.kernelA, m.f + Z.P);
      const col = (mm) => { const fc = mm.focusCell, fx = fc % N, fy = Math.floor(fc / N) % N, out = []; for (let z = 0; z < N; z++) out.push(mm.ice[(z * N + fy) * N + fx]); return out; };
      const fz0 = Math.floor(m.focusCell / (N * N));
      const c0 = col(m), water = c0.reduce((t, g) => t + 1 - g, 0), want = (zEdge - b[2] / q) * N * q, rises = c0.every((g, z) => z === 0 || g >= c0[z - 1] - 1e-6);
      line(pure > 0 && wrong === 0 && rises && Math.abs(water - want) < 0.01,
        `the clock is told what the cube's cells hold: of its ${(N ** 3).toLocaleString('en-US')} cells of the whole cube, the ${pure.toLocaleString('en-US')} that lie in a cube cell that is all ice or all liquid read so, each at its cube cell's kelvins from melting (${wrong} do not); and in the first view (27 cells of ${Z.lengthText(Z.edge(m.f))}) water lies under the ice, with the edge ${water.toFixed(3)} cells up the view, where the cube's cell puts it (${want.toFixed(3)}; ${(100 * share).toFixed(1)}% of that cell is ice)`);
      // f, g, h: down every level, 80 ticks at each (the page ticks about that many in the second it spends at a level)
      let ledgers = 0, ledgerBad = 0, leavesBad = 0, sumsBad = 0, groups = 0; const lost = [];
      const books = () => { ledgers++; if (m.ledger() !== 0n) ledgerBad++; if (X.c_leaves() !== Z.leavesAt(m.f)) leavesBad++; };
      const edgeIn = (mm) => { const c = col(mm), fz = Math.floor(mm.focusCell / (N * N)); for (let z = Math.max(0, fz - 1); z <= Math.min(N - 1, fz + 1); z++) {
        if (c[z] > Z.EDGE_LO && c[z] < Z.EDGE_HI) return true; if (z + 1 < N && z + 1 <= fz + 1 && ((c[z] <= Z.EDGE_LO && c[z + 1] >= Z.EDGE_HI) || (c[z] >= Z.EDGE_HI && c[z + 1] <= Z.EDGE_LO))) return true; } return false; };
      books(); if (!edgeIn(m)) lost.push(m.f);
      for (let f = m.f - 1; f >= Z.F_MIN; f--) {
        m.tick(80); m.read(); m.track();                     // place() reads and tracks the same way before it plans
        const fc = m.focusCell, s = [fc % N, Math.floor(fc / N) % N, Math.floor(fc / (N * N))].map((v) => Math.floor(v / 9) * 9), up = m.f, parents = [];
        for (let z = 0; z < 9; z++) for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) parents.push(X.c_h(up, ((s[2] + z) * N + s[1] + y) * N + s[0] + x));
        const before = m.sharpened; m.place(f); groups += m.sharpened - before;
        for (let z = 0; z < 9; z++) for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) {
          let sum = 0n; for (let c = 0; c < 3; c++) for (let bb = 0; bb < 3; bb++) for (let a = 0; a < 3; a++) sum += X.c_h(f, ((3 * z + c) * N + 3 * y + bb) * N + 3 * x + a);
          if (sum !== 27n * parents[(z * 9 + y) * 9 + x]) sumsBad++;
        }
        books(); if (!edgeIn(m)) lost.push(f);
      }
      // the zoom's end: solid ice, or the edge's own cell where that is the view's last on its icy side; ice by the page's rule
      const endOk = (mm) => (mm.ice[mm.focusCell] >= Z.EDGE_HI || mm.edgeAtViewsEnd()) && Z.molKind('ice', mm.ice[mm.focusCell]) === 'ice';
      const endShare = m.ice[m.focusCell], endLast = m.edgeAtViewsEnd(), inIce = endOk(m), aDown = m.a.join(), leavesFine = X.c_leaves();
      // h, again: a walk on its own clock that starts 5 cells of the first view away from the edge (under it, or over
      // it where the edge is low in the view). The focus has to find the edge at once and keep it at every level.
      const lost3 = []; let inIce3 = false, endShare3 = 0, endLast3 = false;
      { const X3 = await clock(), a3 = fo.address.slice(); a3[2] += (fz0 >= 14 ? -5 : 5) * 3 ** 19;      // a cell of level 21 is 3^19 layers tall
        const m3 = new Z.Mesh(X3).begin(cells, a3, B.s.faces, src.tMelt, true);
        if (!edgeIn(m3) || m3.edgeWhere() !== 'in') lost3.push(21);
        for (let f = 20; f >= Z.F_MIN; f--) { m3.place(f); if (!edgeIn(m3) || m3.edgeWhere() !== 'in') lost3.push(f); }
        endShare3 = m3.ice[m3.focusCell]; endLast3 = m3.edgeAtViewsEnd(); inIce3 = endOk(m3); }
      let moved = 0; for (let f = Z.F_MIN + 1; f <= Z.F_TOP - Z.K_MESH; f++) { m.place(f); books(); if (m.a.join() !== aDown) moved++; }
      line(ledgerBad === 0 && leavesBad === 0 && X.c_refusals() === 0,
        `down every level from 21 to ${Z.F_MIN} with 80 ticks at each, and back up: the kernel's ledger of energy reads 0 by the page's own sum at each of ${ledgers} readings (${ledgerBad} do not), the kernel refused ${X.c_refusals()} calls, and it keeps the cells its brief says (${Z.leavesAt(21).toLocaleString('en-US')} at level 21, ${leavesFine.toLocaleString('en-US')} at level ${Z.F_MIN}; ${leavesBad} readings differ)`);
      line(sumsBad === 0 && groups > 0, `after each hand-down every one of the 729 groups of 27 new cells adds up to 27 times the cell it came from, to the kernel's last unit (${sumsBad} of ${729 * (21 - Z.F_MIN)} do not; ${groups} groups were given a sharp edge)`);
      const endText = (g, last) => g >= Z.EDGE_HI ? 'solid ice' : g <= Z.EDGE_LO ? 'no ice' : last ? `the edge's own cell (${(100 * g).toFixed(0)}% of it ice), the view's last on its icy side` : `a partly frozen cell (${(100 * g).toFixed(0)}% ice) that is not the view's last on an icy side`;
      line(lost.length === 0 && inIce && lost3.length === 0 && inIce3, `the edge of the ice is in the view at the focus at every level from 21 (${Z.lengthText(27 * Z.edge(21))} wide) to ${Z.F_MIN} (${Z.lengthText(27 * Z.edge(Z.F_MIN))} wide)` + (lost.length ? `; not at level ${lost.join(', ')}` : '') + `, and at level ${Z.F_MIN} the focus is in ${endText(endShare, endLast)}; a zoom started 5 cells of the first view away from the edge finds it at once and keeps it at every level` + (lost3.length ? ` (not at level ${lost3.join(', ')})` : '') + `, and ends in ${endText(endShare3, endLast3)}`);
      { const K = Z.molKind, both = [0.02, 0.5, 0.98];
        const rule = K('ice', 1) === 'ice' && K('water', 1) === 'ice' && K('ice', 0) === 'water' && K('water', 0) === 'water' && both.every((g) => K('ice', g) === 'ice' && K('water', g) === 'water') && [0, 0.5, 1].every((g) => K('steam', g) === 'steam' && K('air', g) === 'air');
        const used = page.includes('const kind = Z.molKind(zoom.part, m.ice[fc])');
        line(rule && used, `the molecules a dive ends in are read from the clock's finest cell at the focus by one rule, and the page calls it: a cell that is all ice gives ice and a cell that is all liquid gives water, whatever the dive; a cell that holds the edge of the ice gives the dive's own part (ice at 2%, 50% and 98% ice on a dive to the ice, water on a dive to the water); a dive to steam or air gives that gas` + (rule ? '' : '; the rule gives another part') + (used ? '' : '; the page does not call the rule')); }
      line(moved === 0, `on the way back out the address stays at every one of the ${21 - Z.F_MIN} levels (the way out is the way in)` + (moved ? `; it moved at ${moved}` : ''));
    }
    // j: the water of 4a
    {
      const Xw = await clock(), ca = A.cellsNow(), fw = ca && pa ? Z.pickFocus(ca, 'water', pa) : null;
      if (!Xw || !fw) line(false, 'the zoom into the water of the still pool was not run');
      else {
        const sw = Z.focusSource(ca, fw), m = new Z.Mesh(Xw).begin(ca, fw.address, A.s.faces, sw.tMelt, false); let notLiquid = 0, ledgerBad = 0, tLo = 1e9, tHi = 0;
        const look = () => { m.read(); for (let j = 0; j < N ** 3; j++) { if (m.ice[j] > Z.EDGE_LO) notLiquid++; if (m.temp[j] < tLo) tLo = m.temp[j]; if (m.temp[j] > tHi) tHi = m.temp[j]; } if (m.ledger() !== 0n) ledgerBad++; };
        look(); for (let f = m.f - 1; f >= Z.F_MIN; f--) { m.tick(80); m.place(f); look(); }
        const mid = fw.cell.every((v, x) => Math.abs(fw.address[x] / (x === 2 ? Z.NZ : Z.NX) - (v + 0.5) / 9) < 1e-9);
        line(!fw.edge && mid && notLiquid === 0 && ledgerBad === 0 && Xw.c_refusals() === 0 && Math.abs(tLo - sw.T) < 0.05 && Math.abs(tHi - sw.T) < 0.05,
          `started in the water of the still pool (the middle of the cell the engine names, ${sw.T.toFixed(1)} K): every cell of every view from level 21 to ${Z.F_MIN} is liquid (${notLiquid} are not) and at ${tLo.toFixed(2)} K to ${tHi.toFixed(2)} K, and the ledger reads 0 at each`);
      }
      // k: the surface of the still pool, in the middle column
      const Xs = await clock();
      if (!Xs || !ca) line(false, 'the zoom at the pool\'s surface was not run');
      else {
        const i = 4, j = 4; let k = n - 1; while (k >= 0 && ca.ST[(k * n + j) * n + i] === 0) k--;
        const c = (k * n + j) * n + i, top = (k + Z.denseTop(ca, c)) / n, m = new Z.Mesh(Xs).begin(ca, Z.addressOf([(i + 0.5) / n, (j + 0.5) / n, top]), A.s.faces, ca.tMeltZ[k], false);
        // The page holds a place for water when it lies under the surface (waterAt). The kernel's still pool stands
        // at exactly half of its surface cell, and a half is the middle of a cell at every level of thirds, so one
        // layer of the view has its middle on the surface itself: not under it, so dry. The reading here is the
        // same rule: a cell is dry when its middle is not under the surface.
        const q = 3 ** (27 - m.f - Z.P), b = Z.blockIndex(m.kernelA, m.f + Z.P); let wrong = 0, onIt = 0;
        for (let jz = 0; jz < N; jz++) { const mid = (b[2] + (jz + 0.5) / N) / q, notUnder = mid >= top; if (mid === top) onIt += N * N; for (let jy = 0; jy < N; jy++) for (let jx = 0; jx < N; jx++) if ((m.dry[(jz * N + jy) * N + jx] === 1) !== notUnder) wrong++; }
        line(k >= 0 && ca.LAY[c] === 1 && m.dryCells > 0 && m.dryCells < N ** 3 && wrong === 0,
          `at the surface of the still pool the clock's cells that are not under the water are marked dry and drawn as nothing: ${m.dryCells.toLocaleString('en-US')} of the view's ${(N ** 3).toLocaleString('en-US')} cells, each of them at or above the surface (${onIt.toLocaleString('en-US')} have their middle on it) and none below (${wrong} are marked wrongly)`);
      }
    }
    // 7e: the molecules' gate
    {
      const a = Z.addressOf([0.5, 0.5, 0.25]); let wrong = 0, tried = 0; const seen = new Set();
      for (let box = 18; box <= 3000; box *= 1.07) { const g = Z.molGate(box), wide = (k) => Z.windowMetres(Z.windowAt(a, k, box, g))[0] * 1e10; tried++; seen.add(g);
        if (!(wide(g) >= 3 * box * (1 - 1e-9)) || (g < Z.K_MOL && wide(g + 1) >= 3 * box) || Z.fMinFor(g) !== Z.F_TOP + 1 - g || Math.abs(wide(Z.lamEnd(box)) / box - 1) > 1e-9) wrong++; }
      line(wrong === 0 && Z.molGate(22) === Z.K_MOL && Z.fMinFor(Z.K_MOL) === Z.F_MIN && seen.size >= 4,
        `the molecules' gate: for ${tried} boxes from 18 to 3,000 angstroms the picture's window at the gate is at least 3 boxes wide and one step closer it is not, the clock's finest level on the dive is the one whose cells are a ninth of that window, and the zoom ends where the window is the box (${wrong} boxes fail; the gates are ${[...seen].sort((x, y) => y - x).join(', ')})`);
    }
    // l: the ice VI of 6
    {
      const X6 = await clock(), c6 = C6.cellsNow(), f6 = c6 && pc.ice ? Z.pickFocus(c6, 'ice', pc) : null;
      if (!X6 || !f6) line(false, 'the zoom into the ice VI was not run');
      else {
        const k = f6.cell[2], law = Z.lawFor(c6, k), s6 = Z.focusSource(c6, f6), row = Array.from(c6.lawZ.subarray(6 * k, 6 * k + 6));
        const m = new Z.Mesh(X6).begin(c6, f6.address, C6.s.faces, s6.tMelt, true, law); let ledgerBad = m.ledger() === 0n ? 0 : 1;
        for (let f = m.f - 1; f >= Z.F_MIN; f--) { m.tick(80); m.place(f); if (m.ledger() !== 0n) ledgerBad++; }
        const al = Math.max(law[0], law[1]), tick = Z.tickSeconds(Z.F_MIN, law), want = Z.FO * Z.edge(Z.F_MIN) ** 2 / (al * 1e-8), unit = law[2] * 1024;
        line(law !== Z.WATER && c6.iceZ[k] === 4 && Math.abs(law[5] / s6.tMelt - 1) < F32 && law.every((x, i) => i === 2 || x === row[i]) && Math.abs(law[2] - row[2]) <= 1 / 2048 && unit === Math.round(unit) && law[0] < Z.WATER[0]
          && X6.c_refusals() === 0 && ledgerBad === 0 && m.f === Z.F_MIN && Math.abs(tick / want - 1) < 1e-12 && Math.abs(Z.secondsASecond(21, law) / Z.secondsASecond(21) - 1) < 1e-12,
          `started in the ice VI (${f6.edge ? 'at its edge' : 'the middle of the cell the engine names'}): the clock is given ice VI's own row from the sheet (it melts at ${law[5].toFixed(2)} K there; heat spreads ${law[0].toFixed(1)} and ${law[1].toFixed(1)} against ordinary ice's ${Z.WATER[0]} and water's ${Z.WATER[1]}; melting takes ${law[2].toFixed(4)} kJ/mol, a whole number of 1024ths), takes it (${X6.c_refusals()} calls refused), its ledger reads 0 at every level from 21 to ${Z.F_MIN} (${ledgerBad} do not), and a tick at level ${Z.F_MIN} is ${Z.timeText(tick)}, the row's`);
      }
    }
    // m: the steam and the air of 6
    {
      const Xv = await clock(), fv = cellsSteam && pSteam ? Z.pickFocus(cellsSteam, 'steam', { steam: pSteam }) : null;
      if (!Xv || !fv) line(false, 'the zoom into the steam was not run');
      else {
        const sv = Z.focusSource(cellsSteam, fv), box = M.boxWidth(M.startOf('steam', sv)), gate = Z.molGate(box), fMin = Z.fMinFor(gate);
        const m = new Z.Mesh(Xv).begin(cellsSteam, fv.address, D.s.faces, sv.tMelt, false, Z.lawFor(cellsSteam, fv.cell[2]), fMin); let ledgerBad = m.ledger() === 0n ? 0 : 1;
        for (let lam = Z.K_MESH + 1; lam <= gate + 0.5; lam += 0.5) { const f = Z.fineLevel(lam, fMin); if (f < m.f) { m.tick(40); m.place(f); if (m.ledger() !== 0n) ledgerBad++; } }
        line(sv.kind === 0 && Math.abs(sv.rho / pSteam.rho - 1) < F32 && sv.vapour > 0.5 && M.molVerdict('steam', { steam: sv }).ok && gate < Z.K_MOL && fMin > Z.F_MIN && m.f === fMin && ledgerBad === 0 && Xv.c_refusals() === 0,
          `started in the steam: its ${AT.N_GAS} molecules need a box ${(box / 10).toFixed(1)} nm wide, so the molecules' gate is at ${gate} and the clock goes down to level ${fMin} (cells ${Z.lengthText(Z.edge(fMin))} wide) and no finer (it is at level ${m.f}); its ledger reads 0 at each level (${ledgerBad} do not)`);
      }
      const Xa = await clock(), fa = cellsAir && pAir ? Z.pickFocus(cellsAir, 'air', { air: pAir }) : null;
      if (!Xa || !fa) line(false, 'the zoom into the air was not run');
      else {
        const sa = Z.focusSource(cellsAir, fa); sa.xw = pAir.xw; const box = M.boxWidth(M.startOf('air', sa)), gate = Z.molGate(box), fMin = Z.fMinFor(gate);
        const m = new Z.Mesh(Xa).begin(cellsAir, fa.address, facesAir, sa.tMelt, false, Z.lawFor(cellsAir, fa.cell[2]), fMin); let wet = m.dry[m.focusCell] === 1 ? 0 : 1, ledgerBad = m.ledger() === 0n ? 0 : 1;
        for (let f = m.f - 1; f >= fMin; f--) { m.place(f); if (m.dry[m.focusCell] !== 1) wet++; if (m.ledger() !== 0n) ledgerBad++; }
        line(sa.kind === -1 && sa.p === cellsAir.pamb && Math.abs(sa.T / pAir.T - 1) < F32 && Math.abs(sa.p / pAir.p - 1) < 1e-12 && M.molVerdict('air', { air: sa }).ok && m.f === fMin && fMin > Z.F_MIN && wet === 0 && ledgerBad === 0 && Xa.c_refusals() === 0,
          `started in the air: the page takes the air's pressure from the engine (${(sa.p / 101325).toFixed(3)} atm) and the temperature of the water under it (${sa.T.toFixed(1)} K); the box of ${AT.N_GAS} molecules is ${(box / 10).toFixed(1)} nm wide, the gate is at ${gate}, and at every level down to ${fMin} the clock's cell at the place is marked dry (${wet} are not)`);
      }
    }
  }
}

// 10, which --no-waters leaves out
if (!process.argv.includes('--no-waters')) {
  const { spawnSync } = await import('node:child_process');
  const r = spawnSync(process.execPath, [new URL('smoke-waters.mjs', HERE).pathname], { encoding: 'utf8', timeout: 1800000 });
  process.stdout.write(r.stdout || '');
  const lines = (r.stdout || '').split('\n').filter((x) => /^(ok|FAIL|RED)/.test(x)), okN = lines.filter((x) => x.startsWith('ok')).length;
  line(r.status === 0 && okN > 0 && okN === lines.length, `the two waters of the page: smoke-waters.mjs holds on ${okN} of ${lines.length} lines`);
}

console.log(bad ? `water cube page: ${bad} line(s) failed` : 'water cube page: all lines hold');
process.exit(bad ? 1 : 0);
