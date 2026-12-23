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
//      h. the edge of the ice is in the view at every level, and at the finest the focus is in the ice;
//      i. on the way back out the address stays;
//      j. started from the cells of 4a in the water, every cell of every view is liquid;
//      k. at the surface of the pool of 4a the clock's cells above the water are marked dry, and none below.
// 4a is the plant of 4b: an engine that cooled every cell wherever it is would freeze in 4a too.
import fs from 'node:fs';
import crypto from 'node:crypto';
const HERE = new URL('./', import.meta.url), ROOT = new URL('../../', import.meta.url);
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
const read = (f) => fs.readFileSync(new URL(f, HERE));

// 1
const files = ['index.html', 'cube-draw.js', 'cube-engine.js', 'cube-molecules.js', 'cube-zoom.js', 'walk-engine.js', 'sheet5.bin', 'kernel_s5t.wasm'];
const missing = files.filter((f) => !fs.existsSync(new URL(f, HERE)));
line(missing.length === 0, `the page's files are here` + (missing.length ? ` (missing: ${missing.join(', ')})` : ` (${files.join(', ')})`));
if (missing.length) process.exit(1);
const page = read('index.html').toString('utf8');
const asked = [...new Set([...page.matchAll(/\$\("([^"]+)"\)/g)].map((m) => m[1]))];
const optional = new Set(['walk-engine-src', 'walk-sheet-b64', 'mw-wasm-b64', 'clock-wasm-b64']);   // only in the one-file preview
const absent = asked.filter((id) => !optional.has(id) && !page.includes(`id="${id}"`));
line(absent.length === 0, `every element the page's script asks for is in the page (${asked.length} ids)` + (absent.length ? `; not found: ${absent.join(', ')}` : ''));
for (const f of ['./cube-draw.js', './cube-engine.js', './cube-molecules.js', './cube-zoom.js']) line(page.includes(`from "${f}"`), `the page imports ${f}`);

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
  const post = (m) => { if (m.t === 'frame') { e.s = m.s; scope.onmessage({ data: { t: 'buf', a: m.a, b: m.b } }); } else if (m.t === 'error') e.err = m.msg; else if (m.t === 'cells') e.cells = m.c; };
  globalThis.walkEngine(post, scope);
  e.send = (m) => scope.onmessage({ data: m });
  e.cellsNow = () => { e.cells = null; e.send({ t: 'cells', id: 1 }); return e.cells; };   // the page's zoom asks for the cells as they stand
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
      const inIce = m.ice[m.focusCell] >= Z.EDGE_HI, aDown = m.a.join(), leavesFine = X.c_leaves();
      // h, again: a walk on its own clock that starts 5 cells of the first view away from the edge (under it, or over
      // it where the edge is low in the view). The focus has to find the edge at once and keep it at every level.
      const lost3 = []; let inIce3 = false;
      { const X3 = await clock(), a3 = fo.address.slice(); a3[2] += (fz0 >= 14 ? -5 : 5) * 3 ** 19;      // a cell of level 21 is 3^19 layers tall
        const m3 = new Z.Mesh(X3).begin(cells, a3, B.s.faces, src.tMelt, true);
        if (!edgeIn(m3) || m3.edgeWhere() !== 'in') lost3.push(21);
        for (let f = 20; f >= Z.F_MIN; f--) { m3.place(f); if (!edgeIn(m3) || m3.edgeWhere() !== 'in') lost3.push(f); }
        inIce3 = m3.ice[m3.focusCell] >= Z.EDGE_HI; }
      let moved = 0; for (let f = Z.F_MIN + 1; f <= Z.F_TOP - Z.K_MESH; f++) { m.place(f); books(); if (m.a.join() !== aDown) moved++; }
      line(ledgerBad === 0 && leavesBad === 0 && X.c_refusals() === 0,
        `down every level from 21 to ${Z.F_MIN} with 80 ticks at each, and back up: the kernel's ledger of energy reads 0 by the page's own sum at each of ${ledgers} readings (${ledgerBad} do not), the kernel refused ${X.c_refusals()} calls, and it keeps the cells its brief says (${Z.leavesAt(21).toLocaleString('en-US')} at level 21, ${leavesFine.toLocaleString('en-US')} at level ${Z.F_MIN}; ${leavesBad} readings differ)`);
      line(sumsBad === 0 && groups > 0, `after each hand-down every one of the 729 groups of 27 new cells adds up to 27 times the cell it came from, to the kernel's last unit (${sumsBad} of ${729 * (21 - Z.F_MIN)} do not; ${groups} groups were given a sharp edge)`);
      line(lost.length === 0 && inIce && lost3.length === 0 && inIce3, `the edge of the ice is in the view at the focus at every level from 21 (${Z.lengthText(27 * Z.edge(21))} wide) to ${Z.F_MIN} (${Z.lengthText(27 * Z.edge(Z.F_MIN))} wide)` + (lost.length ? `; not at level ${lost.join(', ')}` : '') + `, and at level ${Z.F_MIN} the focus is in ${inIce ? 'the ice' : 'no ice'}; a zoom started 5 cells of the first view away from the edge finds it at once and keeps it at every level` + (lost3.length ? ` (not at level ${lost3.join(', ')})` : '') + (inIce3 ? '' : ' (and ends in no ice)'));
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
        const q = 3 ** (27 - m.f - Z.P), b = Z.blockIndex(m.kernelA, m.f + Z.P); let wrong = 0;
        for (let jz = 0; jz < N; jz++) { const above = (b[2] + (jz + 0.5) / N) / q > top; for (let jy = 0; jy < N; jy++) for (let jx = 0; jx < N; jx++) if ((m.dry[(jz * N + jy) * N + jx] === 1) !== above) wrong++; }
        line(k >= 0 && ca.LAY[c] === 1 && m.dryCells > 0 && m.dryCells < N ** 3 && wrong === 0,
          `at the surface of the still pool the clock's cells above the water are marked dry and drawn as nothing: ${m.dryCells.toLocaleString('en-US')} of the view's ${(N ** 3).toLocaleString('en-US')} cells, each of them above the surface and none below (${wrong} are marked wrongly)`);
      }
    }
  }
}

console.log(bad ? `water cube page: ${bad} line(s) failed` : 'water cube page: all lines hold');
process.exit(bad ? 1 : 0);
