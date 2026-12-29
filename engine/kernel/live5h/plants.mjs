// The planted faults of the check of the page's two waters (docs/water-cube/smoke-waters.mjs).
//   node plants.mjs [--page FILE] [--share I/N] [a word of the faults' names, to run those alone; W7 or rest for the
//                   two halves]
// It copies the page's folder, this folder and the kernel's files that the check reads into a fresh folder of the
// system's temporary directory, runs the check there clean, then plants one fault at a time and reads that the check
// fails. A fault is caught when any line is red, or the line that is named with the fault, where one is. Exit code 1
// when a fault passes the check. --share 0/4 to 3/4 are four parts of the same list, to run side by side.
// FILE is the page where it is not docs/water-cube/index.html.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), args = process.argv.slice(2), at = args.indexOf('--page'), PAGE = at >= 0 ? path.resolve(args.splice(at, 2)[1]) : null, sh = args.indexOf('--share'), [mine, parts] = sh >= 0 ? args.splice(sh, 2)[1].split('/').map(Number) : [0, 1], pick = args[0];
const K = 'engine/kernel', D = 'docs/water-cube', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'two-waters-'));
// the run's own sheet, which ended at 100 MPa
const SHORT = `${K}/water_runs/sheet/final/out/sheet5v.bin`;
const FILES = [...fs.readdirSync(path.join(ROOT, D)).map((f) => `${D}/${f}`), ...fs.readdirSync(path.join(ROOT, K)).filter((f) => f.endsWith('.mjs')).map((f) => `${K}/${f}`),
  `${K}/kernel_s5h.wasm`, `${K}/pins5h.sha256`, `${K}/sheet5.bin`, `${K}/live5h/waters.mjs`, `${K}/live5h/own/sheet5v.json`, `${K}/live5h/own/readings.json`,
  'engine/crates/holon-draw-fluid/tests/pictures.txt', SHORT,
  `${K}/kernel_s5g.wasm`, `${K}/water_runs/page/own_runs.mjs`, `${K}/water_runs/page/own_runs.txt`, `${K}/water_runs/page/air.mjs`];
const WIDE = `${K}/live5h/own/widen.json`; if (fs.existsSync(path.join(ROOT, WIDE))) FILES.push(WIDE);
const fresh = () => { fs.rmSync(path.join(tmp, WIDE), { force: true }); for (const f of FILES) { const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); } if (PAGE) fs.copyFileSync(PAGE, path.join(tmp, D, 'index.html')); };
// part: the check's W7 (the own water's molecules) alone, or all the rest
const run = (part = []) => { const r = spawnSync(process.execPath, [path.join(tmp, D, 'smoke-waters.mjs'), ...part], { encoding: 'utf8', timeout: 240000 }); if (r.status === null) throw new Error('the check did not end: a fault under which it gives no verdict'); return { code: r.status, fails: r.stdout.split('\n').filter((l) => l.startsWith('FAIL')).map((l) => l.slice(6).split(' ')[0]), err: r.stderr.trim().split('\n').pop() }; };
const edit = (f, from, to) => { const p = path.join(tmp, f), s = fs.readFileSync(p, 'utf8'), n = s.split(from).length - 1; if (n !== 1) throw new Error(`the fault's text stands ${n} times in ${f}: ${from}`); fs.writeFileSync(p, s.replace(from, () => to)); };
const flip = (f) => { const p = path.join(tmp, f), b = fs.readFileSync(p); b[b.length >> 1] ^= 1; fs.writeFileSync(p, b); };

const PLANTS = [
  ["the page shows the one fluid's molecules for the own water", () => edit(`${D}/index.html`, 'if (waterOn === "own" && p && isFluid(part, p.T)) return', 'if (false) return')],
  ["the zoom's start asks the model's verdict past the own water's rule", () => edit(`${D}/index.html`, 'v = molSays(part, { [part]: src });', 'v = molVerdict(part, { [part]: src });')],
  ['the page no longer imports waters.js', () => edit(`${D}/index.html`, 'import WATERS from "./waters.js";', 'const WATERS = { real: {}, own: {} };')],
  ["one byte of the page's kernel is changed", () => flip(`${D}/kernel_s5h.wasm`)],
  ['beat-side.js names another digest for the kernel', () => edit(`${D}/beat-side.js`, 'sha256: "0', 'sha256: "1')],
  ['the engine calls the kernel by a name it does not have', () => edit(`${D}/beat-engine.js`, "this.call('f_guard',", "this.call('f_guards',")],
  ["the own water's melting is typed 2 K higher in waters.js", () => { const p = path.join(tmp, D, 'waters.js'), s = fs.readFileSync(p, 'utf8'), m = s.match(/"melt": ([\d.]+)/); fs.writeFileSync(p, s.replace(m[0], `"melt": ${Number(m[1]) + 2}`)); }],
  ["real water's conductivity is typed anew in waters.js", () => edit(`${D}/waters.js`, '"six": [\n   2.2,\n   0.6,', '"six": [\n   2.2,\n   0.7,')],
  ["one byte of the own water's sheet is changed", () => flip(`${D}/sheet5v.bin`)],
  ["the builder's critical temperature is changed after waters.js was written", () => { const p = path.join(tmp, K, 'live5h/own/sheet5v.json'), s = fs.readFileSync(p, 'utf8'), m = s.match(/"critical temperature": \{"value": ([\d.]+)/); fs.writeFileSync(p, s.replace(m[0], `"critical temperature": {"value": ${Number(m[1]) + 5}`)); }],
  ['words on the own water are typed into the page', () => edit(`${D}/index.html`, '<span id="whose-own"></span>', '<span id="whose-own">It boils at about 400 K.</span>')],
  ["the model's molecules are no longer named as a model where they stand in for the own water", () => edit(`${D}/index.html`, 'else if (waterOn === "own" && kind !== "air") $("m-what").textContent += ', 'else if (false) $("m-what").textContent += ')],
  ["the page does not say that the kernel moves the own water's molecules", () => edit(`${D}/index.html`, 'if (own) $("m-what").textContent += ', 'if (false) $("m-what").textContent += ')],
  ["the switch's button for real water is taken out", () => edit(`${D}/index.html`, '<button data-water="real">Real water</button>', '')],
  ["the own water's ice VI scene asks for real water's pressure", () => edit(`${D}/own-scenes.js`, '{ faces: "all", T: T("ice6", 0), p: top,', '{ faces: "all", T: T("ice6", 0), p: P("ice6", 0),')],
  ["the boil scene's words read a number the water does not have", () => edit(`${D}/own-scenes.js`, 'boils at ${K(W.boil)}.', 'boils at ${K(W.boils)}.')],
  ['the own water has no ice VI scene', () => edit(`${D}/own-scenes.js`, '    ice6: { steps: [', '    ice6x: { steps: [')],
  ["a step that is not a scene's last has no end", () => edit(`${D}/own-scenes.js`, 'p: scP, until: "pressed", say:', 'p: scP, say:')],
  ['the engine hands the kernel the six numbers in another order', () => edit(`${D}/beat-engine.js`, "this.call('f_law', ...WATER.six);", "this.call('f_law', ...[...WATER.six].reverse());")],
  ['the engine reports the melting 1 K higher than the sheet has it', () => edit(`${D}/beat-engine.js`, 'meltSet: A.tm,', 'meltSet: A.tm + 1,')],
  ['the freeze scene says the own water stays liquid', () => edit(`${D}/own-scenes.js`, 'freezes = melts && cold < W.melt;', 'freezes = false;')],
  ['the engine lays the own water with no guards', () => edit(`${D}/beat-engine.js`, "this.call('f_guard', GUARD_HOT, GUARD_COLD);", "this.call('f_guard', 1e4, 0);")],
  ["the side by side has the difference the wrong way round", () => edit(`${D}/own-scenes.js`, 'O[key] / R[key] - 1', 'R[key] / O[key] - 1')],
  ["the swelling is shown for half a kelvin", () => edit(`${D}/own-scenes.js`, '"swell", "in 10,000", 1, 1, true', '"swell", "in 10,000", 1, 2, true')],
  ["the weight at 300 K is said to be good to 1", () => edit(`${D}/index.html`, 'good to about 4 kg/m³', 'good to about 1 kg/m³')],
  ["a real number of the side by side is typed", () => edit(`${D}/own-scenes.js`, 'R = S(real), O', 'R = { ...S(real), ice: 920 }, O')],
  ["a law of a digest alone is called law 0", () => edit(`${D}/own-scenes.js`, '(\\d+)\\b/.exec', '(\\d+)/.exec')],
  ["the errors are printed without their factor", () => { fs.writeFileSync(path.join(tmp, K, 'live5h/own/widen.json'), JSON.stringify({ widen: 1.5, of: ['the liquid boils at 1 atm'], why: 'a plant' })); }],
  // the own water's sheet as the run first built it, laid in the page with its size, digest and end
  ["the own water's sheet ends at 100 MPa", () => { const from = path.join(tmp, SHORT), b = fs.readFileSync(from), f = path.join(tmp, D, 'waters.js'), s = fs.readFileSync(f, 'utf8'), at = s.indexOf('"own"'), own = s.slice(at).replace(/"bytes": \d+/, `"bytes": ${b.length}`).replace(/"sha256": "[0-9a-f]+"/, `"sha256": "${createHash('sha256').update(b).digest('hex')}"`).replace(/1000000000\n/, '100000000\n'); fs.copyFileSync(from, path.join(tmp, D, 'sheet5v.bin')); fs.writeFileSync(f, s.slice(0, at) + own); }, 0, 'W6e'],
  // Holon-draw's smoother (W9)
  ["one byte of the smoother's module is changed", () => flip(`${D}/holon_draw_fluid.wasm`), 0, 'W9a'],
  ['the drawer looks for the surface at another share than the smoother lays', () => edit(`${D}/cube-draw.js`, 'if (condensed > 0.22) {', 'if (condensed > 0.30) {'), 0, 'W9a'],
  ['the page does not tell the engine how far to run', () => edit(`${D}/index.html`, 'walk.play(player.goal(), player.step());', ''), 0, 'W9a'],
  ['the page draws at the engine\'s time and not at the clock\'s', () => edit(`${D}/index.html`, 'player.tick(state.paused ? 0 : dt, state.pace === "max" ? Infinity : state.pace);', 'player.tick(1, Infinity);'), 0, 'W9a'],
  ["the smoother is told the engine's work for the water's time", () => edit(`${D}/smooth.js`, 'X.fd_put(m.time, m.work)', 'X.fd_put(m.work, m.time)'), 0, 'W9b'],
  ['the smoother draws two fluids as one', () => edit(`${D}/smooth.js`, 'X.fd_draw(isOne ? 1 : 0)', 'X.fd_draw(1)'), 0, 'W9b'],
  ['the smoother gives a picture anew where nothing changed', () => edit(`${D}/smooth.js`, 'fresh = false; one = isOne;', 'one = isOne;'), 0, 'W9c'],
  ["the engine does not hear the page's clock", () => edit(`${D}/beat-engine.js`, "case 'play':", "case 'plays':"), 0, 'W9d'],
  ['the engine sends its states by the clock alone', () => edit(`${D}/beat-engine.js`, '(play && cube.time >= sent + play.step)', 'false'), 0, 'W9d'],
  // the own water's molecules (W7)
  ["one byte of the molecules' kernel is changed", () => flip(`${D}/kernel_s5g.wasm`), 7],
  ["one byte of the molecules' law is changed", () => flip(`${D}/own-law.bin`), 7],
  ["the law's record goes with another sheet than the page's", () => edit(`${D}/cube-own.js`, 'of: "', 'of: "another '), 7],
  ['a state that the page shows was not run', () => { const p = path.join(tmp, K, 'water_runs/page/own_runs.txt'); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/^ok.*water 523.*\n/m, '')); }, 7],
  ["the box's bath is marked 5% over the cell's heat", () => edit(`${D}/cube-own.js`, 'X.m_set_bath(1, this.T * this.said, BATH_TAU)', 'X.m_set_bath(1, 1.05 * this.T * this.said, BATH_TAU)'), 7],
  ["the walls stand 6 angstroms too close", () => edit(`${D}/cube-own.js`, 'tall: room / (side * side) + gapOf(d.T, d.rho)', 'tall: room / (side * side) + gapOf(d.T, d.rho) - 6'), 7, 'weight'],
  ["the box takes in heat while its bath is off", () => edit(`${D}/cube-own.js`, 'this.K.X.m_set_bath(0, this.T, BATH_TAU);', 'this.K.X.m_set_bath(1, 1.3 * this.T, 1);'), 7],
  ["steam too thin for the module's box is called the kernel's", () => edit(`${D}/index.html`, 'if (r && r.ok) return { ok: true, own: true };', 'if (r) return { ok: true, own: true };'), 7],
  ["a number of the air's law is changed", () => edit(`${D}/air-law.js`, '"damping":2.2', '"damping":2.25'), 7],
  ["the page does not hand the air's molecules their law", () => edit(`${D}/cube-molecules.js`, 'air: AIR }', 'air: null }'), 7],
  ["the boxes are laid by another sheet's weight of the liquid", () => { const p = path.join(tmp, D, 'cube-own.js'), s = fs.readFileSync(p, 'utf8'); fs.writeFileSync(p, s.replace(/("water":\[\[\d+,)[\d.]+/, '$1985.5')); }, 7],
  ["the box's energy takes the motion half a step late", () => edit(`${D}/cube-own.js`, 'return this.K.X.o_level();', 'return this.K.X.m_energy();'), 7],
  ["the page does not say whose the air is", () => edit(`${D}/index.html`, 'under it. ${airSays}`;', 'under it.`;'), 7],
  ["the page shows states wider than the module's box", () => edit(`${D}/cube-own.js`, 'rhoLo: 13.1,', 'rhoLo: 8,'), 7],
];
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
fresh(); { const r = run(); line(r.code === 0 && r.fails.length === 0, `clean copy: the check passes${r.code ? ` (${r.err})` : ''}`); }
let caught = 0, n = 0;
for (const [i, [name, plant, w, by]] of PLANTS.filter(([name, , w]) => !pick || (pick === 'W7' ? w === 7 : pick === 'rest' ? w !== 7 : name.includes(pick))).entries()) {
  if (i % parts !== mine) continue;
  if (by === 'weight' && process.env.REHEARSAL) { console.log(`--    ${name}: not planted: the weight catches it, and a rehearsal beside another law's sheet does not judge the weight`); continue; }
  fresh(); plant(); const r = run([w === 7 ? '--only' : '--without', 'W7']), must = /^W\d/.test(by ?? '') ? by : null, got = r.code !== 0 && (!must || r.fails.includes(must)); n++; if (got) caught++;
  line(got, `${name}: ${got ? `caught${r.fails.length ? ` (${[...new Set(r.fails)].join(', ')})` : ' (the check stopped)'}` : `NOT CAUGHT${must && r.code !== 0 ? ` by ${must} (red: ${[...new Set(r.fails)].join(', ')})` : ''}`}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${caught} of ${n} planted faults caught`); process.exit(bad ? 1 : 0);
