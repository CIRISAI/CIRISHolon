// The planted faults of the water cube page's check (docs/water-cube/smoke.mjs).
//   node t_smoke_plants.mjs [a word of the plants' names, to run those alone] [i/n: the plants whose place in the
//                            list leaves i when divided by n, so that n runs side by side cover the list]
// It copies the page, the sheet, the engine's sources and the logs of the molecules' runs into a fresh folder of the
// system's temporary directory, runs the check there clean, then plants one fault at a time and reads that the check fails on the
// line the fault belongs to. Exit code 1 when a fault passes the check or fails it on another line.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../../../../', import.meta.url));
const ENG = 'conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine';
const FILES = ['docs/water-cube/index.html', 'docs/water-cube/cube-draw.js', 'docs/water-cube/cube-engine.js', 'docs/water-cube/cube-scenes.js', 'docs/water-cube/cube-molecules.js', 'docs/water-cube/walk-engine.js',
  'docs/water-cube/cube-zoom.js', 'docs/water-cube/kernel_s5t.wasm', 'engine/kernel/kernel_s5t.wasm',
  'docs/water-cube/kernel_s5f.wasm', 'engine/kernel/kernel_s5f.wasm', 'engine/kernel/pins5f.json',
  'docs/water-cube/cube-atoms.js', 'docs/water-cube/water300.bin',
  'docs/water-cube/sheet5.bin', 'docs/water-cube/smoke.mjs', 'engine/kernel/sheet5.bin', `${ENG}/page/build_engine.mjs`, `${ENG}/page/walk_worker_tail.js`,
  `${ENG}/cube_k.mjs`, `${ENG}/cube_fields.mjs`,
  `${ENG}/atoms/check_runs.mjs`, `${ENG}/atoms/runs.list`, `${ENG}/atoms/runs_long.list`,
  ...fs.readdirSync(path.join(ROOT, ENG, 'atoms/runs')).filter((f) => f.endsWith('.txt')).map((f) => `${ENG}/atoms/runs/${f}`)];
// the two waters' files, which the check's item 10 (smoke-waters.mjs) reads
for (const f of [...fs.readdirSync(path.join(ROOT, 'docs/water-cube')).map((x) => `docs/water-cube/${x}`),
  'engine/kernel/kernel_s5g.wasm', 'engine/kernel/water_runs/page/own_runs.mjs', 'engine/kernel/water_runs/page/own_runs.txt', 'engine/kernel/water_runs/page/air.mjs',
  ...fs.readdirSync(path.join(ROOT, 'engine/kernel')).filter((x) => x.endsWith('.mjs')).map((x) => `engine/kernel/${x}`),
  'engine/kernel/kernel_s6c.wasm', 'engine/kernel/pins6c.sha256', 'engine/crates/holon-draw-fluid/src/picture.rs', 'engine/kernel/live5h/waters.mjs', 'engine/kernel/live5h/own/sheet6b.json', 'engine/kernel/live5h/own/readings.json', 'engine/kernel/live5h/own/pressed.json', 'engine/kernel/live5h/own/widen.json', 'engine/crates/holon-draw-fluid/tests/pictures.txt']) if (!FILES.includes(f) && (!f.endsWith('widen.json') || fs.existsSync(path.join(ROOT, f)))) FILES.push(f);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cube-smoke-'));
const fresh = () => { for (const f of FILES) { const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); } };
// no fault of this list belongs to item 10, the two waters, so that item is read on the clean copy alone
const run = (...how) => { const r = spawnSync(process.execPath, [path.join(tmp, 'docs/water-cube/smoke.mjs'), ...how], { encoding: 'utf8' }); return { code: r.status, fails: r.stdout.split('\n').filter((l) => l.startsWith('FAIL')) }; };
const edit = (f, from, to) => { const p = path.join(tmp, f), s = fs.readFileSync(p, 'utf8'); if (!s.includes(from)) throw new Error(`the plant's text is not in ${f}: ${from}`); fs.writeFileSync(p, s.replace(from, to)); };
const rebuild = () => { const r = spawnSync(process.execPath, [path.join(tmp, ENG, 'page/build_engine.mjs'), path.join(tmp, 'docs/water-cube/walk-engine.js')], { encoding: 'utf8' }); if (r.status !== 0) throw new Error('the planted engine did not build: ' + r.stderr); };
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };

fresh(); { const r = run(); line(r.code === 0 && r.fails.length === 0, 'clean copy: the check passes'); }

const PLANTS = [
  ['an element the script asks for is taken out of the page', /every element the page's script asks for/,
    () => edit('docs/water-cube/index.html', 'id="faces-rows"', 'id="faces-rows-gone"')],
  ['one byte of the page\'s sheet is changed', /sheet5\.bin is engine\/kernel\/sheet5\.bin/,
    () => { const p = path.join(tmp, 'docs/water-cube/sheet5.bin'), b = fs.readFileSync(p); b[b.length >> 1] ^= 1; fs.writeFileSync(p, b); }],
  // ---- the kernel under the page (the page's brief, engine/kernel/briefs/PAGE.md, section 5) ----
  ['one byte of the page\'s flow module is changed', /kernel_s5f\.wasm is engine\/kernel\/kernel_s5f\.wasm/,
    () => { const p = path.join(tmp, 'docs/water-cube/kernel_s5f.wasm'), b = fs.readFileSync(p); b[b.length - 1] ^= 1; fs.writeFileSync(p, b); }],
  ['the page names another digest for the flow module', /kernel_s5f\.wasm is engine\/kernel\/kernel_s5f\.wasm/,
    () => edit('docs/water-cube/cube-engine.js', 'sha256: "22e7', 'sha256: "02e7')],
  ['the engine calls a name the flow module does not have', /every call the engine makes of the kernel is one of that module's exports/,
    () => { edit(`${ENG}/cube_k.mjs`, "this.call('f_pull', gz)", "this.call('f_pul', gz)"); rebuild(); }],
  ['the engine\'s source is changed and the page\'s engine is not rebuilt', /walk-engine\.js is what its sources build/,
    () => edit(`${ENG}/cube_k.mjs`, 'export const PUSH_END = 1e-4;', 'export const PUSH_END = 2e-4;')],
  ['the pool is laid 0.45 of the box deep', /a fresh pool at 9 cells a side is the state the kernel's referee pins/,
    () => { edit(`${ENG}/cube_k.mjs`, 'reset(T = 300, fill = 0.5) {', 'reset(T = 300, fill = 0.45) {'); rebuild(); }],
  ['the pool is settled for 299 steps', /a fresh pool at 9 cells a side is the state the kernel's referee pins/,
    () => { edit(`${ENG}/cube_k.mjs`, "this.call('f_settle', 300, 1700.0);", "this.call('f_settle', 299, 1700.0);"); rebuild(); }],
  ['the guards are not set', /the cold guard holds/,
    () => { edit(`${ENG}/cube_k.mjs`, "    this.call('f_guard', GUARD_HOT, GUARD_COLD);\n", ''); rebuild(); }],
  // the push along the floor is told once as minus zero: no force, and another state by the kernel's digest
  ['the level push is told as minus zero', /a fresh pool at 9 cells a side is the state the kernel's referee pins/,
    () => { edit(`${ENG}/cube_k.mjs`, "this.call('f_heat', this.heatRate); this.heatSent = this.heatRate;\n    this.pamb = ATM;", "this.call('f_heat', this.heatRate); this.heatSent = this.heatRate; this.call('f_push', 0, -0);\n    this.pamb = ATM;"); rebuild(); }],
  ['heat\'s clock runs a quarter faster', /the referee's pin of freeze9/,
    () => { edit(`${ENG}/cube_k.mjs`, 'export const RHEAT = 2.0e10;', 'export const RHEAT = 2.5e10;'); rebuild(); }],
  ['a tick is told a step a ten-thousandth longer than the kernel\'s own', /the referee's pin of freeze9/,
    () => { edit(`${ENG}/cube_k.mjs`, "this.call('f_ticks', 1); this.ticks++;", "this.call('f_tick', dt * 1.0001); this.ticks++;"); rebuild(); }],
  // the held top face is taken for the floor
  ['the held top face is told to the kernel as the floor', /the water at the top face is colder/,
    () => { edit(`${ENG}/cube_k.mjs`, 'top: [0, 0, 0, 0, 0, 1]', 'top: [0, 0, 0, 0, 1, 0]'); rebuild(); }],
  // the prototype's old rule: with no face chosen, the slider's temperature still reaches the water
  ['with no face chosen the engine holds every face at the slider\'s temperature', /no face held, set to 213 K/,
    () => { edit(`${ENG}/cube_k.mjs`, 'none: [0, 0, 0, 0, 0, 0] };', 'none: [1, 1, 1, 1, 1, 1] };'); rebuild(); }],
  ['a cell\'s mass is read from its low word alone', /the kernel's five ledgers read/,
    () => { edit(`${ENG}/cube_k.mjs`, 'M[c] = (m[q] + m[q + 1] * W32) * k;', 'M[c] = m[q] * k;'); rebuild(); }],
  ['the engine adds to a cell\'s energy by writing the module\'s memory', /the engine changes the water by those calls alone/,
    () => { edit(`${ENG}/cube_k.mjs`, "this.call('f_ticks', 1); this.ticks++;", "new BigInt64Array(X.memory.buffer, X.f_base() + A_FIRST + A_STEP, 1)[0] += 1n; this.call('f_ticks', 1); this.ticks++;"); rebuild(); }],
  ['the air\'s pressure moves twice as fast', /the ice VII scene by its steps/,
    () => { edit(`${ENG}/cube_k.mjs`, 'PRATE = 0.2,', 'PRATE = 0.4,'); rebuild(); }],
  ['the air\'s pressure is set at once', /a walk through the scene buttons/,
    () => { edit(`${ENG}/cube_k.mjs`, 'PRATE = 0.2,', 'PRATE = 1e9,'); rebuild(); }],
  ['the triple point\'s scene has no step that makes ice', /the triple point's scene by its steps/,
    () => edit('docs/water-cube/cube-scenes.js', '    { faces: "top", T: 213, until: "ice", say: "Step 2 of 3. The top face is held at 213 K (−60 °C) until some of the water is ice. The engine has no other way to start ice." },\n', '')],
  ['a step that waits for ice is over at once', /the triple point's scene by its steps/,
    () => edit('docs/water-cube/cube-scenes.js', 'if (step.until === "ice") return num.ice >= ICE_SHARE;', 'if (step.until === "ice") return true;')],
  ['a step\'s end is read from numbers taken under other controls', /a step is not over by numbers taken under other controls/,
    () => edit('docs/water-cube/cube-scenes.js', 'if (!step.until || !stepArrived(step, num)) return false;', 'if (!step.until) return false;')],
  ['the engine does not stop when the kernel refuses an amount', /the stop: with the kernel's count/,
    () => { edit(`${ENG}/page/walk_worker_tail.js`, 'if (cube.F.bad > 0 || cube.F.neg > 0) { failed = true;', 'if (cube.F.bad > 1e9 || cube.F.neg > 0) { failed = true;'); rebuild(); }],
  ['a read that left the sheet stops the engine', /a read that left the sheet stops nothing/,
    () => { edit(`${ENG}/page/walk_worker_tail.js`, 'if (cube.F.bad > 0 || cube.F.neg > 0) { failed = true;', 'if (cube.F.bad > 0 || cube.F.neg > 0 || cube.F.off > 0) { failed = true;'); rebuild(); }],
  ['the boiling line is read in the melting line\'s mode, and the melting line in the boiling line\'s', /the lines the engine reports are the kernel's reader's/,
    () => { edit(`${ENG}/cube_k.mjs`, 'if (X.p_lens(p, 0) >= 0) tb = X.p_out(0);', 'if (X.p_lens(p, 1) >= 0) tb = X.p_out(0);'); edit(`${ENG}/cube_k.mjs`, 'if (X.p_lens(p, 1) >= 0) { tm = X.p_out(0);', 'if (X.p_lens(p, 0) >= 0) { tm = X.p_out(0);'); rebuild(); }],
  // the drawer is given a clock again, as the patterns it once drew by itself had
  ['a clock is put back into the picture', /the picture has no clock and no pattern of its own/,
    () => edit('docs/water-cube/cube-draw.js', 'uniform vec3 uTiltEuler;', 'uniform vec3 uTiltEuler;\nuniform float uTime;')],
  ['the page hands its drawer a time', /the picture has no clock and no pattern of its own/,
    () => edit('docs/water-cube/index.html', 'drawer.render(W, H, invVP, camPos, { rhoIce:', 'drawer.render(W, H, invVP, camPos, { time: now / 1000, rhoIce:')],
  // the zoom's ice cell is taken to be the cell with the most liquid
  ['the engine names the cell with the most liquid for the ice', /the engine names a cell of ordinary ice/,
    () => { edit(`${ENG}/page/walk_worker_tail.js`, 'if (si > bi) { bi = si; ci = c; }', 'if (sl > bi) { bi = sl; ci = c; }'); rebuild(); }],
  // the air's cell is taken to be the top cell that holds water
  ['the engine names a cell with water in it for the air', /the engine names a cell of air over the water/,
    () => { edit(`${ENG}/page/walk_worker_tail.js`, 'if (k < n - 1) return [k + 1, k];', 'if (k < n - 1) return [k, k];'); rebuild(); }],
  ['the engine names no cell for steam', /it names a cell of steam/,
    () => { edit(`${ENG}/page/walk_worker_tail.js`, 'if (cv >= 0 && F.FV[cv] > 0.02 && F.XV[cv] > 0) out.steam', 'if (cv >= 0 && F.FV[cv] > 2 && F.XV[cv] > 0) out.steam'); rebuild(); }],
  ['the engine calls every ice ordinary ice', /the engine names a cell of ice VI/,
    () => { edit(`${ENG}/page/walk_worker_tail.js`, 'F.M[ci] * F.XI[ci], F.ICE[ci]);', 'F.M[ci] * F.XI[ci], 2);'); rebuild(); }],
  // ---- the molecules ----
  ['the page takes a name cube-molecules.js does not have', /every name the page takes from cube-molecules\.js is there/,
    () => edit('docs/water-cube/index.html', 'import { molVerdict, startOf, boxWidth, iceName,', 'import { molVerdict, startOf, boxWide, iceName,')],
  ['the water model\'s oxygen is a tenth of an angstrom wider', /the molecule engine's numbers are the published models'/,
    () => edit('docs/water-cube/cube-atoms.js', "{ name: 'water O', sig: 3.1589,", "{ name: 'water O', sig: 3.2589,")],
  ['the engine steps 4 fs at a time', /the molecule engine's numbers are the published models'/,
    () => edit('docs/water-cube/cube-atoms.js', 'RC = 9.0, ALPHA = 0.2, DT = 0.002,', 'RC = 9.0, ALPHA = 0.2, DT = 0.004,')],
  ['one hydrogen of the saved liquid is moved a hundredth of an angstrom', /water300\.bin holds 360 of the model's molecules/,
    () => { const p = path.join(tmp, 'docs/water-cube/water300.bin'), b = fs.readFileSync(p), f = new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); f[4 + 9 * 17 + 3] += 0.01; fs.writeFileSync(p, Buffer.from(f.buffer)); }],
  ['the page starts ice VI as the crystal of ice VII', /ice VI, from the cell under 12,000 atm/,
    () => edit('docs/water-cube/cube-atoms.js', "ICE_OF = { 2: 'Ih', 4: 'VI', 5: 'VII' }", "ICE_OF = { 2: 'Ih', 4: 'VII', 5: 'VII' }")],
  ['a crystal is built a hundredth too roomy', /ordinary ice, from the cell of the held top face/,
    () => edit('docs/water-cube/cube-atoms.js', 'const vol = N * 18.0154 / (NA * rho / 1000), k = Math.cbrt(vol / (C.cell[0] * C.cell[1] * C.cell[2] * n[0] * n[1] * n[2])), cell = C.cell.map((c) => c * k), box',
      'const vol = 1.01 * N * 18.0154 / (NA * rho / 1000), k = Math.cbrt(vol / (C.cell[0] * C.cell[1] * C.cell[2] * n[0] * n[1] * n[2])), cell = C.cell.map((c) => c * k), box')],
  ['the steam is started at a thousandth of its density', /steam, from the cell over the held floor/,
    () => edit('docs/water-cube/cube-molecules.js', 'if (part === "steam") return { phase: "steam", T: src.T, rho: src.rho, seed };', 'if (part === "steam") return { phase: "steam", T: src.T, rho: src.rho / 1000, seed };')],
  ['the air is started with no water vapour in it', /air, from the cell over the water/,
    () => edit('docs/water-cube/cube-molecules.js', 'xw: Math.max(0, Math.min(1, src.xw || 0)), seed,', 'xw: 0, seed,')],
  ['the air\'s box is sized by the pressure in bar for pascals', /air, from the cell over the water/,
    () => edit('docs/water-cube/cube-atoms.js', 'Math.cbrt(N * KB * T * BAR / (p / 1e5))', 'Math.cbrt(N * KB * T * BAR / (p / 1e4))')],
  // the held distances are no longer put back after a move
  ['the molecules\' held distances are not kept', /water, from the still pool/,
    () => edit('docs/water-cube/cube-atoms.js', 'this.shake(); this.forces();', 'this.forces();')],
  // every molecule of a crystal is turned end for end about its oxygen: its shape is kept, its hydrogens point at no one
  ['the hydrogens of a crystal point away from their neighbours', /ordinary ice, from the cell of the held top face/,
    () => edit('docs/water-cube/cube-atoms.js', "if (d.phase === 'ice') { C = crystal(d.crystal, d.rho, seed); S = C; counts[0] = C.mols.length; }",
      "if (d.phase === 'ice') { C = crystal(d.crystal, d.rho, seed); S = C; counts[0] = C.mols.length; for (const m of C.mols) { const O = m.x[0]; for (const h of [1, 2]) m.x[h] = [2 * O[0] - m.x[h][0], 2 * O[1] - m.x[h][1], 2 * O[2] - m.x[h][2]]; } }")],
  ['the charges\' pair force leaves out its shift', /the charges' pair force is the slope of their pair energy/,
    () => edit('docs/water-cube/cube-atoms.js', 'Math.exp(-al * al * r * r) / r - this.fsh; }', 'Math.exp(-al * al * r * r) / r; }')],
  ['the page shows molecules for an ice however light it is', /the page shows no molecules for an ice, water, steam, fluid or air that is hotter/,
    () => edit('docs/water-cube/cube-molecules.js', 'p.T <= R.tHi && p.rho >= R.rhoLo && p.rho <= R.rhoHi)) return no(`No molecules are shown for this ${name}`', 'p.T <= R.tHi && p.rho <= R.rhoHi)) return no(`No molecules are shown for this ${name}`')],
  ['the page shows molecules for steam however heavy it is', /the page shows no molecules for an ice, water, steam, fluid or air that is hotter/,
    () => edit('docs/water-cube/cube-molecules.js', 'p.T <= R.tHi && p.rho > 0 && p.rho <= hi)) return no("No molecules are shown for this steam"', 'p.T <= R.tHi && p.rho > 0)) return no("No molecules are shown for this steam"')],
  ['the page shows molecules for air at any pressure', /the page shows no molecules for an ice, water, steam, fluid or air that is hotter/,
    () => edit('docs/water-cube/cube-molecules.js', 'if (!(atm >= R.pLo && atm <= R.pHi)) return no(', 'if (false) return no(')],
  ['the page shows molecules for the fluid over the critical point however hot it is', /the page shows no molecules for an ice, water, steam, fluid or air that is hotter/,
    () => edit('docs/water-cube/cube-molecules.js', 'if (!(p.T <= R.tHi && p.rho >= R.rhoLo && p.rho <= R.rhoHi)) return no("No molecules are shown for this fluid"', 'if (!(p.rho >= R.rhoLo && p.rho <= R.rhoHi)) return no("No molecules are shown for this fluid"')],
  ['the fluid over the critical point is started at half its weight', /supercritical water, from the hot, pressed scene/,
    () => edit('docs/water-cube/cube-molecules.js', 'if (isFluid(part, src.T)) return { phase: src.rho >= RANGES.fluid.split ? "water" : "steam", T: src.T, rho: src.rho, seed };', 'if (isFluid(part, src.T)) return { phase: src.rho >= RANGES.fluid.split ? "water" : "steam", T: src.T, rho: src.rho / 2, seed };')],
  // the scene's fluid, heavier than water at its critical point, is begun from a gas of 512 molecules
  ['the fluid over the critical point is begun from a gas however heavy it is', /supercritical water, from the hot, pressed scene/,
    () => edit('docs/water-cube/cube-molecules.js', 'if (isFluid(part, src.T)) return { phase: src.rho >= RANGES.fluid.split ? "water" : "steam", T: src.T, rho: src.rho, seed };', 'if (isFluid(part, src.T)) return { phase: "steam", T: src.T, rho: src.rho, seed };')],
  // ---- the zoom ----
  ['one byte of the page\'s kernel module is changed', /kernel_s5t\.wasm is engine\/kernel\/kernel_s5t\.wasm/,
    () => { const p = path.join(tmp, 'docs/water-cube/kernel_s5t.wasm'), b = fs.readFileSync(p); b[b.length - 1] ^= 1; fs.writeFileSync(p, b); }],
  ['the zoom names another digest for the kernel module', /kernel_s5t\.wasm is engine\/kernel\/kernel_s5t\.wasm/,
    () => edit('docs/water-cube/cube-zoom.js', "sha256: 'f7b3", "sha256: '07b3")],
  ['the zoom calls a name the kernel\'s clock does not have', /every call the zoom makes of the kernel's clock/,
    () => edit('docs/water-cube/cube-zoom.js', 'this.X.c_tick(BigInt(n))', 'this.X.c_run(BigInt(n))')],
  ['the zoom counts heat at another rate than the cube\'s engine', /one second shows 2\.5e\+10 seconds of heat/,
    () => edit('docs/water-cube/cube-zoom.js', 'HEAT_RATE = 2.0e10', 'HEAT_RATE = 2.5e10')],
  ['the window shrinks by 2 for each 1 of lam', /the picture's window is 3\^-lam of the cube's width/,
    () => edit('docs/water-cube/cube-zoom.js', '(1 - Math.pow(3, -t)) / (1 - r)', '(1 - Math.pow(2, -t)) / (1 - r)')],
  ['the window is placed around another part of the cube than the zoom\'s place', /the picture's window is 3\^-lam of the cube's width/,
    () => edit('docs/water-cube/cube-zoom.js', 'const d = digits(a, 26 - k); inOff = [d[0] / 3, d[1] / 3, d[2] / 3];', 'const d = digits(a, 26 - k); inOff = [d[1] / 3, d[0] / 3, (2 - d[2]) / 3];')],
  // water handed to the clock without the heat that melting takes: the clock reads it as ice
  ['liquid water is handed to the clock without its heat of melting', /the clock is told what the cube's cells hold/,
    () => edit('docs/water-cube/cube-zoom.js', 'if (xl > 1e-6) return ell + cl * Math.max(0, T - tm);', 'if (xl > 1e-6) return cl * Math.max(0, T - tm);')],
  ['the ice of the edge\'s cell is put at the wrong side', /the clock is told what the cube's cells hold/,
    () => edit('docs/water-cube/cube-zoom.js', 'const mid = fr.up ? 1 - t : t;', 'const mid = fr.up ? t : 1 - t;')],
  // the page's own sum of the kernel's ledger counts the cell that has been made finer, too
  ['the page\'s sum of the ledger counts a refined cell', /the kernel's ledger of energy reads 0 by the page's own sum/,
    () => edit('docs/water-cube/cube-zoom.js', 'for (let j = 0; j < 27; j++) if (j !== skip) v += X.c_h(L, j);', 'for (let j = 0; j < 27; j++) v += X.c_h(L, j);')],
  ['a sharpened group is given more heat than it held', /every one of the 729 groups of 27 new cells adds up/,
    () => edit('docs/water-cube/cube-zoom.js', 'slabH[r] = take; left -= take;', 'slabH[r] = take + 9n; left -= take;')],
  ['the focus does not follow the edge of the ice', /the edge of the ice is in the view at the focus at every level/,
    () => edit('docs/water-cube/cube-zoom.js', 'if (!this.follow) return false;', 'if (this.follow || !this.follow) return false;')],
  ['the ice of a partly frozen group is not put to a side', /the edge of the ice is in the view at the focus at every level/,
    () => edit('docs/water-cube/cube-zoom.js', 'for (const [x, y, z, code] of plan || []) {', 'for (const [x, y, z, code] of []) {')],
  // (tracking the edge on the way out moves the address only where the edge has left the focus's cell, so the plant
  // moves it outright)
  ['a hand-up moves the address one cell along', /on the way back out the address stays/,
    () => edit('docs/water-cube/cube-zoom.js', 'else { this.read(); for (const [j, code] of plan)', 'else { this.read(); this.a = this.a.map((v, x) => v + 3 ** (f - (x === 2 ? 2 : 1))); this.A = this.a.map((v) => BigInt(v)); for (const [j, code] of plan)')],
  ['water handed to the clock as ice where the water is hot', /started in the water of the still pool/,
    () => edit('docs/water-cube/cube-zoom.js', 'else u = energyOf(cells.T[c], x >= MUSH_HI ? 1 : 0, 0, cells.tMeltZ[k], law);', 'else u = energyOf(cells.T[c], x >= MUSH_HI ? 0 : 1, 0, cells.tMeltZ[k], law);')],
  ['no cell of the view is marked dry', /at the surface of the still pool the clock's cells that are not under the water are marked dry/,
    () => edit('docs/water-cube/cube-zoom.js', 'const d = waterAt(cells, cellOf(cells, at), at) ? 0 : 1;', 'const d = 0;')],
  // the engine no longer says where the ice lies inside a partly frozen cell
  ['the engine gives no side for the ice of a partly frozen cell', /the zoom's place for the ice is not the lower edge|the clock is told what the cube's cells hold/,
    () => { edit(`${ENG}/cube_fields.mjs`, 'cdir[c] = dir;', 'cdir[c] = 0;'); rebuild(); }],
  // ---- the runs behind the molecules' ranges (the logs of atoms/runs.sh, read by atoms/check_runs.mjs) ----
  ['the runs: a log is missing', /every start of the lists has a finished log/,
    () => fs.unlinkSync(path.join(tmp, ENG, 'atoms/runs/w_450_880.txt'))],
  ['the runs: a corner run of ice VII has three oxygens off their sites in one window', /ice VII: the four corners of its range/,
    () => edit(`${ENG}/atoms/runs/vii_450_1590.txt`, 'oxygens off their sites 0 of 432', 'oxygens off their sites 3 of 432')],
  ['the runs: the page takes ice VII lighter than any run that held', /ice VII: the four corners of its range/,
    () => edit('docs/water-cube/cube-molecules.js', 'VII: { tLo: 208, tHi: 450, rhoLo: 1590,', 'VII: { tLo: 208, tHi: 450, rhoLo: 1500,')],
  ['the runs: the page\'s note on lighter ice VII gives another count', /the lighter ice VII the page refuses/,
    () => edit('docs/water-cube/cube-molecules.js', '72 of 432 oxygens left their sites', '12 of 432 oxygens left their sites')],
  ['the runs: the water\'s line is put under its run at 620 K', /water: the 7 points of its line/,
    () => edit('docs/water-cube/cube-molecules.js', '[585, 680], [620, 580]] },', '[585, 680], [620, 480]] },')],
  ['the runs: the steam\'s line is put over its run at 600 K', /steam: the 9 points of its line/,
    () => edit('docs/water-cube/cube-molecules.js', '[600, 76], [620, 112]', '[600, 96], [620, 112]')],
  ['the runs: a long run of steam ends in one clump that stays', /steam, the long runs: no clump stays and grows/,
    () => { const p = path.join(tmp, ENG, 'atoms/runs/s_600_long.txt'), L = fs.readFileSync(p, 'utf8').split('\n'); let w = 0;
      fs.writeFileSync(p, L.map((l) => (l.startsWith('t ') && ++w > 25 ? l.replace(/largest group [0-9.]+% in the stretch/, 'largest group 41.0% in the stretch') : l)).join('\n')); }],
  ['the runs: the air\'s range reaches a pressure no run had', /air: the four corners of its range/,
    () => edit('docs/water-cube/cube-molecules.js', 'air: { tLo: 208, tHi: 640, pLo: 0.001, pHi: 100 }', 'air: { tLo: 208, tHi: 640, pLo: 0.001, pHi: 300 }')],
  ['the runs: a run of air has its nitrogen a fifth too slow', /air: the four corners of its range/,
    () => edit(`${ENG}/atoms/runs/a_300_100.txt`, 'nitrogen 476 (476)', 'nitrogen 376 (476)')],
  ['the runs: the page gives another count for ice VII\'s hydrogens at 330 K', /the page's words on the hydrogens of ice VII/,
    () => edit('docs/water-cube/index.html', '81 did at 330 K', '18 did at 330 K')],
  ['the runs: the fluid\'s range reaches a weight no run had', /the one fluid over the critical point/,
    () => edit('docs/water-cube/cube-molecules.js', 'fluid: { tLo: 650, tHi: 690, rhoLo: 1, rhoHi: 1300, split: 322 }', 'fluid: { tLo: 650, tHi: 690, rhoLo: 1, rhoHi: 1400, split: 322 }')],
  ['the runs: the weight that parts the fluid\'s two starts is the state of no run', /the one fluid over the critical point/,
    () => edit('docs/water-cube/cube-molecules.js', 'fluid: { tLo: 650, tHi: 690, rhoLo: 1, rhoHi: 1300, split: 322 }', 'fluid: { tLo: 650, tHi: 690, rhoLo: 1, rhoHi: 1300, split: 300 }')],
  ['the runs: a fluid begun from the gas ends at another pressure than from the liquid', /the one fluid over the critical point/,
    () => { const p = path.join(tmp, ENG, 'atoms/runs/f_650_322_s.txt'), L = fs.readFileSync(p, 'utf8').split('\n'); let w = 0;
      fs.writeFileSync(p, L.map((l) => (l.startsWith('t ') && ++w > 25 ? l.replace(/P [0-9.]+ atm/, 'P 300.00 atm') : l)).join('\n')); }],
  ['the molecules\' gate is one step too close', /the molecules' gate: for/,
    () => edit('docs/water-cube/cube-zoom.js', 'Math.min(K_MOL, Math.floor(25 - Math.log(boxA / STACK_A) / Math.log(3) + 1e-9))', 'Math.min(K_MOL, Math.floor(26 - Math.log(boxA / STACK_A) / Math.log(3) + 1e-9))')],
  ['the heavy ice is handed to the clock with ordinary ice\'s row', /started in the ice VI/,
    () => edit('docs/water-cube/cube-zoom.js', 'const ice = cells.iceZ ? cells.iceZ[k] : 2; if (!(ice > 2)) return WATER;', 'const ice = cells.iceZ ? cells.iceZ[k] : 2; if (ice > 0) return WATER;')],
  ['the heavy ice\'s heat of melting is not brought to a whole number of the clock\'s units', /started in the ice VI/,
    () => edit('docs/water-cube/cube-zoom.js', 'r[2] = Math.round(r[2] * 1024) / 1024; return r;', 'return r;')],
  ['the engine hands the page ordinary ice\'s row at every pressure', /started in the ice VI/,
    () => { edit(`${ENG}/page/walk_worker_tail.js`, 'if (r) { o.iceZ[k] = r.ice; o.lawZ.set(r.law, 6 * k); }', 'if (r) { o.iceZ[k] = 2; o.lawZ.set(r.law, 6 * k); }'); rebuild(); }],
  ['the steam\'s dive goes as fine as a dive into water', /started in the steam/,
    () => edit('docs/water-cube/cube-zoom.js', 'export const fMinFor = (kGate) => F_TOP + 1 - kGate;', 'export const fMinFor = (kGate) => F_MIN;')],
  ['the air is given the temperature its own empty cell holds', /started in the air/,
    () => edit('docs/water-cube/cube-zoom.js', "if (part === 'air') return { ...base, T: cellTemp(cells, c), p: cells.pamb, rho: 0, kind: -1 };", "if (part === 'air') return { ...base, T: cells.T[c] + 1, p: cells.pamb, rho: 0, kind: -1 };")],
  // the rule before: a cell that holds the ice's edge was started as water where under half of it was ice
  ['a dive to the ice ends in water where under half of the edge\'s own cell is ice', /the molecules a dive ends in/,
    () => edit('docs/water-cube/cube-zoom.js', "return part === 'ice' ? 'ice' : 'water';", "return share >= 0.5 ? 'ice' : 'water';")],
  ['the page picks the molecules a dive ends in by a rule of its own', /the molecules a dive ends in/,
    () => edit('docs/water-cube/index.html', 'const kind = Z.molKind(zoom.part, m.ice[fc]),', 'const kind = gas ? zoom.part : m.ice[fc] >= 0.5 ? "ice" : "water",')],
];
const only = process.argv[2], share = /^(\d+)\/(\d+)$/.exec(process.argv[3] || '');
let at = -1;
for (const [name, want, plant] of PLANTS) {
  at++;
  if (only && !name.includes(only)) continue;
  if (share && at % Number(share[2]) !== Number(share[1])) continue;
  try { fresh(); plant(); } catch (e) { line(false, `${name}: the fault was not planted (${e.message})`); continue; }
  const r = run('--no-waters');
  const hit = r.fails.some((l) => want.test(l));
  line(r.code === 1 && hit, `${name}: the check fails on its line (${r.fails.length} line(s) failed` + (r.fails.length ? `: ${r.fails.map((l) => l.slice(6, 66)).join(' | ')}` : '') + ')');
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `${bad} plant(s) not caught as meant` : 'every planted fault is caught on its own line');
process.exit(bad ? 1 : 0);
