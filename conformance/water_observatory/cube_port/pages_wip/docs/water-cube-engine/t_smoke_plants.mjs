// The planted faults of the water cube page's check (docs/water-cube/smoke.mjs).
//   node t_smoke_plants.mjs [a word of the plants' names, to run those alone]
// It copies the page, the sheet and the engine's sources into a fresh folder of the system's temporary
// directory, runs the check there clean, then plants one fault at a time and reads that the check fails on the
// line the fault belongs to. Exit code 1 when a fault passes the check or fails it on another line.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../../../../', import.meta.url));
const ENG = 'conformance/water_observatory/cube_port/pages_wip/docs/water-cube-engine';
const FILES = ['docs/water-cube/index.html', 'docs/water-cube/cube-draw.js', 'docs/water-cube/cube-engine.js', 'docs/water-cube/cube-molecules.js', 'docs/water-cube/walk-engine.js',
  'docs/water-cube/cube-zoom.js', 'docs/water-cube/kernel_s5t.wasm', 'engine/kernel/kernel_s5t.wasm',
  'docs/workbench/holon_render.wasm', 'engine/crates/holon-render/src/mw_water.rs',
  'docs/water-cube/sheet5.bin', 'docs/water-cube/smoke.mjs', 'engine/kernel/sheet5.bin', `${ENG}/page/build_engine.mjs`, `${ENG}/page/walk_worker_tail.js`,
  `${ENG}/flow3.mjs`, `${ENG}/cube_ctl.mjs`, `${ENG}/cube_fields.mjs`, `${ENG}/k5/phases_model.mjs`];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cube-smoke-'));
const fresh = () => { for (const f of FILES) { const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); } };
const run = () => { const r = spawnSync(process.execPath, [path.join(tmp, 'docs/water-cube/smoke.mjs')], { encoding: 'utf8' }); return { code: r.status, fails: r.stdout.split('\n').filter((l) => l.startsWith('FAIL')) }; };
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
  ['the engine\'s source is changed and the page\'s engine is not rebuilt', /walk-engine\.js is what its sources build/,
    () => edit(`${ENG}/cube_ctl.mjs`, 'const RHEAT = 2.0e10', 'const RHEAT = 2.5e10')],
  // the old rule in the new engine: with no face held, every cell is still pulled to the set temperature
  ['with no face held the engine cools every cell wherever it is (the old bath)', /no face held, set to 213 K/,
    () => { edit(`${ENG}/cube_ctl.mjs`, "if (c.faces === 'bath') {", "if (c.faces === 'bath' || c.faces === 'none') {"); rebuild(); }],
  // the held top face is taken for the floor
  ['the held top face acts at the floor', /the water at the top face is colder/,
    () => { edit(`${ENG}/cube_ctl.mjs`, 'top: [0, 0, 0, 0, 0, 1]', 'top: [0, 0, 0, 0, 1, 0]'); rebuild(); }],
  // the drawer is given a clock again, as the patterns it once drew by itself had
  ['a clock is put back into the picture', /the picture has no clock and no pattern of its own/,
    () => edit('docs/water-cube/cube-draw.js', 'uniform vec3 uTiltEuler;', 'uniform vec3 uTiltEuler;\nuniform float uTime;')],
  ['the page hands its drawer a time', /the picture has no clock and no pattern of its own/,
    () => edit('docs/water-cube/index.html', 'drawer.render(W, H, invVP, camPos, { rhoIce:', 'drawer.render(W, H, invVP, camPos, { time: now / 1000, rhoIce:')],
  // the zoom's ice cell is taken to be the cell with the most liquid
  ['the engine names the cell with the most liquid for the ice', /the engine names a cell of ordinary ice/,
    () => { edit(`${ENG}/page/walk_worker_tail.js`, 'if (si > bi) { bi = si; ci = c; }', 'if (sl > bi) { bi = sl; ci = c; }'); rebuild(); }],
  ['the page calls a name the molecule engine does not have', /every call the page makes of the molecule engine/,
    () => edit('docs/water-cube/index.html', 'w.holon_mw_x(i)', 'w.holon_mw_px(i)')],
  ['the page counts a step as 2.5 fs', /the page's step of 2\.5 fs is the engine's/,
    () => edit('docs/water-cube/cube-molecules.js', 'FS_STEP = 5,', 'FS_STEP = 2.5,')],
  // kilograms a cubic metre handed where the molecule engine takes grams a cubic centimetre
  ['the molecules are started at a thousand times the density', /molecules started from the ice cell/,
    () => edit('docs/water-cube/cube-molecules.js', 'src.rho / 1000', 'src.rho / 1')],
  ['the ice cell is started as a liquid', /molecules started from the ice cell/,
    () => edit('docs/water-cube/cube-molecules.js', 'part === "ice" ? 1 : 0, src.rho', 'part === "ice" ? 0 : 0, src.rho')],
  ['the page shows molecules for water up to 700 K', /the page shows no molecules for ice VI or for water that is hotter/,
    () => edit('docs/water-cube/cube-molecules.js', 'tHi: 500', 'tHi: 700')],
  ['the page shows molecules for water as dense as 1,300 kg/m3', /the page shows no molecules for ice VI or for water that is hotter/,
    () => edit('docs/water-cube/cube-molecules.js', 'rhoHi: 1050', 'rhoHi: 1300')],
  ['the page shows molecules for any ice', /the page shows no molecules for ice VI or for water that is hotter/,
    () => edit('docs/water-cube/cube-molecules.js', 'if (p.kind !== ICE_IH) {', 'if (false) {')],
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
    () => edit('docs/water-cube/cube-zoom.js', 'else u = energyOf(cells.T[c], x >= MUSH_HI ? 1 : 0, 0, cells.tMeltZ[k]);', 'else u = energyOf(cells.T[c], x >= MUSH_HI ? 0 : 1, 0, cells.tMeltZ[k]);')],
  ['no cell of the view is marked dry', /at the surface of the still pool the clock's cells above the water are marked dry/,
    () => edit('docs/water-cube/cube-zoom.js', 'const d = waterAt(cells, cellOf(cells, at), at) ? 0 : 1;', 'const d = 0;')],
  // the engine no longer says where the ice lies inside a partly frozen cell
  ['the engine gives no side for the ice of a partly frozen cell', /the zoom's place for the ice is not the lower edge|the clock is told what the cube's cells hold/,
    () => { edit(`${ENG}/cube_fields.mjs`, 'cdir[c] = dir;', 'cdir[c] = 0;'); rebuild(); }],
];
const only = process.argv[2];
for (const [name, want, plant] of PLANTS) {
  if (only && !name.includes(only)) continue;
  fresh(); plant(); const r = run();
  const hit = r.fails.some((l) => want.test(l));
  line(r.code === 1 && hit, `${name}: the check fails on its line (${r.fails.length} line(s) failed` + (r.fails.length ? `: ${r.fails.map((l) => l.slice(6, 66)).join(' | ')}` : '') + ')');
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(bad ? `${bad} plant(s) not caught as meant` : 'every planted fault is caught on its own line');
process.exit(bad ? 1 : 0);
