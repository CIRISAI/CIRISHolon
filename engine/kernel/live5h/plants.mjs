// The planted faults of the check of the page's two waters (docs/water-cube/smoke-waters.mjs).
//   node plants.mjs [--page FILE] [--share I/N] [WHICH]
// WHICH runs a part of the faults: W7 (those of W7 and W8) or rest for the two halves, a line of the check like W11
// or W6c for its own, or a word of their names.
// It copies the page's folder, this folder and the kernel's files that the check reads into a fresh folder of the
// system's temporary directory, runs the check there clean, then plants one fault at a time and reads that the check
// fails. Each fault names the line of the check that has to catch it, and the check is asked for that line alone. A
// fault is caught when that line is red, or when the check cannot start. Exit code 1 when a fault passes the check.
// --share 0/4 to 3/4 are four parts of the same list, to run side by side.
// FILE is the page where it is not docs/water-cube/index.html.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), args = process.argv.slice(2), at = args.indexOf('--page'), PAGE = at >= 0 ? path.resolve(args.splice(at, 2)[1]) : null, sh = args.indexOf('--share'), [mine, parts] = sh >= 0 ? args.splice(sh, 2)[1].split('/').map(Number) : [0, 1], pick = args[0];
const K = 'engine/kernel', D = 'docs/water-cube', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'two-waters-'));
// the run's own sheet, which ends at 100 MPa, and the kernel's module before this one, which refuses amounts where
// the own water stands at its triple point at 15 cells a side
const SHORT = `${K}/water_runs/sheet/final/out/sheet5v.bin`, BEFORE = `${K}/kernel_s5h.wasm`, CRATE = 'engine/crates/holon-draw-fluid';
const FILES = [...fs.readdirSync(path.join(ROOT, D)).map((f) => `${D}/${f}`), ...fs.readdirSync(path.join(ROOT, K)).filter((f) => f.endsWith('.mjs')).map((f) => `${K}/${f}`),
  `${K}/kernel_s6a.wasm`, `${K}/pins6a.sha256`, `${K}/sheet5.bin`, `${K}/live5h/waters.mjs`, `${K}/live5h/own/sheet5v.json`, `${K}/live5h/own/readings.json`,
  `${CRATE}/tests/pictures.txt`, `${CRATE}/src/picture.rs`, SHORT, BEFORE,
  `${K}/kernel_s5g.wasm`, `${K}/water_runs/page/own_runs.mjs`, `${K}/water_runs/page/own_runs.txt`, `${K}/water_runs/page/air.mjs`];
const WIDE = `${K}/live5h/own/widen.json`; if (fs.existsSync(path.join(ROOT, WIDE))) FILES.push(WIDE);
const fresh = () => { fs.rmSync(path.join(tmp, WIDE), { force: true }); for (const f of FILES) { const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); } if (PAGE) fs.copyFileSync(PAGE, path.join(tmp, D, 'index.html')); };
// of: the check's lines to run, by their names
const run = (of) => { const r = spawnSync(process.execPath, [path.join(tmp, D, 'smoke-waters.mjs'), '--only', of.join(',')], { encoding: 'utf8', timeout: 240000 }); if (r.status === null) throw new Error('the check did not end: a fault under which it gives no verdict'); return { code: r.status, fails: r.stdout.split('\n').filter((l) => l.startsWith('FAIL')).map((l) => l.slice(6).split(' ')[0]), err: r.stderr.trim().split('\n').pop() }; };
const edit = (f, from, to) => { const p = path.join(tmp, f), s = fs.readFileSync(p, 'utf8'), n = s.split(from).length - 1; if (n !== 1) throw new Error(`the fault's text stands ${n} times in ${f}: ${from}`); fs.writeFileSync(p, s.replace(from, () => to)); };
const digest = (b) => createHash('sha256').update(b).digest('hex');
const flip = (f) => { const p = path.join(tmp, f), b = fs.readFileSync(p); b[b.length >> 1] ^= 1; fs.writeFileSync(p, b); };

// each fault: its name, how it is laid, and the line of the check that has to catch it
const PLANTS = [
  ["the page shows the one fluid's molecules for the own water", () => edit(`${D}/index.html`, 'if (waterOn === "own" && p && isFluid(part, p.T)) return', 'if (false) return'), 'W4'],
  ["the zoom's start asks the model's verdict past the own water's rule", () => edit(`${D}/index.html`, 'v = molSays(part, { [part]: src });', 'v = molVerdict(part, { [part]: src });'), 'W4'],
  ['the page no longer imports waters.js', () => edit(`${D}/index.html`, 'import WATERS from "./waters.js";', 'const WATERS = { real: {}, own: {} };'), 'W1'],
  ["one byte of the page's kernel is changed", () => flip(`${D}/kernel_s6a.wasm`), 'W2'],
  ['beat-side.js names another digest for the kernel', () => edit(`${D}/beat-side.js`, 'sha256: "c', 'sha256: "d'), 'W2'],
  ['the engine calls the kernel by a name it does not have', () => edit(`${D}/beat-engine.js`, "this.call('f_guard',", "this.call('f_guards',"), 'W2'],
  ["the own water's melting is typed 2 K higher in waters.js", () => { const p = path.join(tmp, D, 'waters.js'), s = fs.readFileSync(p, 'utf8'), m = s.match(/"melt": ([\d.]+)/); fs.writeFileSync(p, s.replace(m[0], `"melt": ${Number(m[1]) + 2}`)); }, 'W3'],
  ["real water's conductivity is typed anew in waters.js", () => edit(`${D}/waters.js`, '"six": [\n   2.2,\n   0.6,', '"six": [\n   2.2,\n   0.7,'), 'W3'],
  ["one byte of the own water's sheet is changed", () => flip(`${D}/sheet5v.bin`), 'W3'],
  ["the builder's critical temperature is changed after waters.js was written", () => { const p = path.join(tmp, K, 'live5h/own/sheet5v.json'), s = fs.readFileSync(p, 'utf8'), m = s.match(/"critical temperature": \{"value": ([\d.]+)/); fs.writeFileSync(p, s.replace(m[0], `"critical temperature": {"value": ${Number(m[1]) + 5}`)); }, 'W3'],
  ['words on the own water are typed into the page', () => edit(`${D}/index.html`, '<span id="whose-own"></span>', '<span id="whose-own">It boils at about 400 K.</span>'), 'W4'],
  ["the model's molecules are no longer named as a model where they stand in for the own water", () => edit(`${D}/index.html`, 'else if (waterOn === "own" && kind !== "air") $("m-what").textContent += ', 'else if (false) $("m-what").textContent += '), 'W4'],
  ["the page does not say that the kernel moves the own water's molecules", () => edit(`${D}/index.html`, 'if (own) $("m-what").textContent += ', 'if (false) $("m-what").textContent += '), 'W4'],
  ["the switch's button for real water is taken out", () => edit(`${D}/index.html`, '<button data-water="real">Real water</button>', ''), 'W4'],
  ["the own water's ice VI scene asks for real water's pressure", () => edit(`${D}/own-scenes.js`, '{ faces: "all", T: T("ice6", 0), p: top,', '{ faces: "all", T: T("ice6", 0), p: P("ice6", 0),'), 'W5'],
  ["the boil scene's words read a number the water does not have", () => edit(`${D}/own-scenes.js`, 'boils at ${K(W.boil)}.', 'boils at ${K(W.boils)}.'), 'W5'],
  ['the own water has no ice VI scene', () => edit(`${D}/own-scenes.js`, '    ice6: { steps: [', '    ice6x: { steps: ['), 'W5'],
  ["a step that is not a scene's last has no end", () => edit(`${D}/own-scenes.js`, 'p: scP, until: "pressed", say:', 'p: scP, say:'), 'W5'],
  ['the engine hands the kernel the six numbers in another order', () => edit(`${D}/beat-engine.js`, "this.call('f_law', ...WATER.six);", "this.call('f_law', ...[...WATER.six].reverse());"), 'W6a'],
  ['the engine reports the melting 1 K higher than the sheet has it', () => edit(`${D}/beat-engine.js`, 'meltSet: A.tm,', 'meltSet: A.tm + 1,'), 'W6b'],
  ['the freeze scene says the own water stays liquid', () => edit(`${D}/own-scenes.js`, 'freezes = melts && cold < W.melt;', 'freezes = false;'), 'W6c'],
  ['the engine lays the own water with no guards', () => edit(`${D}/beat-engine.js`, "this.call('f_guard', GUARD_HOT, GUARD_COLD);", "this.call('f_guard', 1e4, 0);"), 'W6d'],
  ['the engine makes a beat for any time that is left, however short', () => edit(`${D}/beat-engine.js`, 'const SLIVER = 1 / 64;', 'const SLIVER = 1e-30;'), 'W6f'],
  ["the side by side has the difference the wrong way round", () => edit(`${D}/own-scenes.js`, 'O[key] / R[key] - 1', 'R[key] / O[key] - 1'), 'W4'],
  ["the swelling is shown for half a kelvin", () => edit(`${D}/own-scenes.js`, '"swell", "in 10,000", 1, 1, true', '"swell", "in 10,000", 1, 2, true'), 'W4'],
  ["the weight at 300 K is said to be good to 1", () => edit(`${D}/index.html`, 'good to about 4 kg/m³', 'good to about 1 kg/m³'), 'W4'],
  ["a real number of the side by side is typed", () => edit(`${D}/own-scenes.js`, 'R = S(real), O', 'R = { ...S(real), ice: 920 }, O'), 'W4'],
  ["a law of a digest alone is called law 0", () => edit(`${D}/own-scenes.js`, '(\\d+)\\b/.exec', '(\\d+)/.exec'), 'W4'],
  ["the errors are printed without their factor", () => { fs.writeFileSync(path.join(tmp, K, 'live5h/own/widen.json'), JSON.stringify({ widen: 1.5, of: ['the liquid boils at 1 atm'], why: 'a plant' })); }, 'W3'],
  // the own water's sheet as the run first built it, laid in the page with its size, digest and end
  ["the own water's sheet ends at 100 MPa", () => { const from = path.join(tmp, SHORT), b = fs.readFileSync(from), f = path.join(tmp, D, 'waters.js'), s = fs.readFileSync(f, 'utf8'), at = s.indexOf('"own"'), own = s.slice(at).replace(/"bytes": \d+/, `"bytes": ${b.length}`).replace(/"sha256": "[0-9a-f]+"/, `"sha256": "${digest(b)}"`).replace(/1000000000\n/, '100000000\n'); fs.copyFileSync(from, path.join(tmp, D, 'sheet5v.bin')); fs.writeFileSync(f, s.slice(0, at) + own); }, 'W6e'],
  // Holon-draw's smoother (W9)
  ["one byte of the smoother's module is changed", () => flip(`${D}/holon_draw_fluid.wasm`), 'W9a'],
  ['the drawer looks for the surface at another share than the smoother lays', () => edit(`${D}/cube-draw.js`, '(condensed > 0.22) != inWater', '(condensed > 0.30) != inWater'), 'W9a'],
  ['the page does not tell the engine how far to run', () => edit(`${D}/index.html`, 'walk.play(player.goal(), player.step());', ''), 'W9a'],
  ['the page draws at the engine\'s time and not at the clock\'s', () => edit(`${D}/index.html`, 'player.tick(state.paused ? 0 : dt, state.pace === "max" ? Infinity : state.pace);', 'player.tick(1, Infinity);'), 'W9a'],
  ["the smoother is told the engine's work for the water's time", () => edit(`${D}/smooth.js`, 'X.fd_put(m.time, m.work)', 'X.fd_put(m.work, m.time)'), 'W9b'],
  ['the smoother draws two fluids as one', () => edit(`${D}/smooth.js`, 'X.fd_draw(isOne ? 1 : 0)', 'X.fd_draw(1)'), 'W9b'],
  ['the smoother gives a picture anew where nothing changed', () => edit(`${D}/smooth.js`, 'fresh = false; one = isOne;', 'one = isOne;'), 'W9c'],
  ["the engine does not hear the page's clock", () => edit(`${D}/beat-engine.js`, "case 'play':", "case 'plays':"), 'W9d'],
  ['the engine sends its states by the clock alone', () => edit(`${D}/beat-engine.js`, '(play && cube.reached(sent + play.step))', 'false'), 'W9d'],
  // the scenes, played through (W6c)
  ["the kernel is the tier before, which refuses amounts at the own water's triple point", () => { const b = fs.readFileSync(path.join(tmp, BEFORE)), a = fs.readFileSync(path.join(tmp, K, 'kernel_s6a.wasm')); for (const d of [K, D]) fs.writeFileSync(path.join(tmp, d, 'kernel_s6a.wasm'), b); edit(`${D}/beat-side.js`, `size: ${a.length}`, `size: ${b.length}`); edit(`${D}/beat-side.js`, digest(a), digest(b)); edit(`${K}/pins6a.sha256`, digest(a), digest(b)); }, 'W6c'],
  ['a step waits for an end that never comes', () => edit(`${D}/cube-scenes.js`, 'return pressed && num.tMax < COOL_UNDER;', 'return pressed && num.tMax < COOL_UNDER - 20;'), 'W6c'],
  // the drawer's and the smoother's white (W9)
  ['the white changes sides at another share than the surface', () => edit(`${D}/cube-draw.js`, 'clamp((dense - 0.22) * 10.9', 'clamp((dense - 0.50) * 10.9'), 'W9a'],
  ['the halving that finds the surface looks for another share', () => edit(`${D}/cube-draw.js`, 'if (denseAt(worldToVoxel(mid)) > 0.22)', 'if (denseAt(worldToVoxel(mid)) > 0.30)'), 'W9a'],
  ['the white in front of the surface is counted by the share of the place', () => edit(`${D}/cube-draw.js`, 'phiW + phiI : inWater ? 1.0 : 0.0', 'phiW + phiI : phiW + phiI'), 'W9a'],
  ['the white changes sides over half a place', () => edit(`${D}/cube-draw.js`, '- 0.22) * 10.9', '- 0.22) * 21.8'), 'W9a'],
  ["the picture's froth holds another share of air than the engine's", () => edit(`${CRATE}/src/picture.rs`, 'pub const HOLDS: f32 = 0.05;', 'pub const HOLDS: f32 = 0.06;'), 'W9a'],
  ['the smoother is not given the froth and the bubbles', () => edit(`${D}/smooth.js`, '.set(m.cells);', '.set(m.cells.subarray(0, 5 * m.cells.length / 8));'), 'W9b'],
  // the scenes' buttons (W10)
  ['Boil lays fresh pools always', () => edit(`${D}/own-scenes.js`, '(scene === "freeze" || scene === "boil")', '(scene === "freeze")'), 'W10a'],
  ['Freeze and Boil go on whatever the pressure', () => edit(`${D}/own-scenes.js`, '[c.p, c.pSet].every((p) => p > 0.5 * ATM && p < 2 * ATM)', 'true'), 'W10a'],
  ['the pressure that a cube goes to is not asked', () => edit(`${D}/own-scenes.js`, '[c.p, c.pSet].every(', '[c.p].every('), 'W10a'],
  ['a scene goes on in a cube that has stopped', () => edit(`${D}/own-scenes.js`, '!!c && !c.failed && ', '!!c && '), 'W10a'],
  ['a scene goes on in a cube that has boiled away', () => edit(`${D}/own-scenes.js`, ' && c.left > 0.5));', '));'), 'W10a'],
  ['every button lays a fresh pool', () => edit(`${D}/index.html`, 'if (!goesOn(name, KINDS.map((k) => errors[k] ? null : walks[k].num))) freshPool(0);', 'freshPool(0);'), 'W10b'],
  ['no button lays a fresh pool', () => edit(`${D}/index.html`, 'if (!goesOn(name, KINDS.map((k) => errors[k] ? null : walks[k].num))) freshPool(0);', ''), 'W10b'],
  ['a pool gets its push before it is laid', () => edit(`${D}/index.html`, 'if (n) w.setGrid(n, 300); else w.reset(300); w.shove(...PUSH);', 'w.shove(...PUSH); if (n) w.setGrid(n, 300); else w.reset(300);'), 'W10b'],
  ["the page's first pools get no push", () => edit(`${D}/index.html`, 'w.drawn(k === waterOn); w.shove(...PUSH);', 'w.drawn(k === waterOn);'), 'W10b'],
  ['a fresh pool gets no push', () => edit(`${D}/index.html`, 'else w.reset(300); w.shove(...PUSH);', 'else w.reset(300);'), 'W10c'],
  ['the push of a fresh pool is nothing', () => edit(`${D}/own-scenes.js`, 'PUSH = [8, 5, 0]', 'PUSH = [0, 0, 0]'), 'W10c'],
  ['the ice is dropped when Boil begins', () => edit(`${D}/own-scenes.js`, '(scene === "freeze" || scene === "boil")', '(scene === "freeze")'), 'W10d'],
  ["the own water's hot plate is no hotter than its pool", () => edit(`${D}/own-scenes.js`, 'const hot = Math.min(T("boil", 0), W.thi)', 'const hot = 300'), 'W10d'],
  // the white water (W11)
  ['the froth takes a hundredth of the weight off the water', () => edit(`${D}/beat-engine.js`, 'let gz = c.g * Math.cos(c.tx)', 'let gz = (this.froth.some ? 0.99 : 1) * c.g * Math.cos(c.tx)'), 'W11a'],
  ['nothing holds the surface against the stirring', () => edit(`${D}/beat-engine.js`, 'const starts = Math.pow(g ** 5 * PULL / RHO, 0.25)', 'const starts = 0'), 'W11b'],
  ["the water's crashes are not read", () => edit(`${D}/beat-engine.js`, 'if (fast) this.jumps(u);', ''), 'W11b'],
  ['the froth fades at a tenth of its rate', () => edit(`${D}/beat-engine.js`, 'out = HOLDS * RISE *', 'out = 0.1 * HOLDS * RISE *'), 'W11c'],
  ['a tenth of the froth is lost from column to column', () => edit(`${D}/beat-engine.js`, 'next[r] += f;', 'next[r] += 0.9 * f;'), 'W11c'],
  ["the froth goes at half the water's speed", () => edit(`${D}/beat-engine.js`, 'const v = 0.5 * (u[a][top[q]] + u[a][top[r]])', 'const v = 0.25 * (u[a][top[q]] + u[a][top[r]])'), 'W11c'],
  ['froth stands on ice', () => edit(`${D}/beat-engine.js`, 'if (a < 0 || FI[a] > FL[a]) h = 0;', 'if (a < 0) h = 0;'), 'W11d'],
  ['a folded box keeps its froth', () => edit(`${D}/beat-engine.js`, 'if (this.some) { this.air.fill(0); this.some = false; } this.way.fill(0);', 'this.way.fill(0);'), 'W11d'],
  ['thrown water is shown wherever the flow hands on a little', () => edit(`${D}/beat-engine.js`, 'thrown[c] = S.seen[c] * white(', 'thrown[c] = white('), 'W11e'],
  ['thrown water is shown four times as far as it flies', () => edit(`${D}/beat-engine.js`, 'Math.min(1, head[q] + goes)', 'Math.min(1, head[q] + 4 * goes)'), 'W11e'],
  ['a white is told by the way of the light and not by its share', () => edit(`${D}/beat-engine.js`, 'const w = deep * x; return w / (1 + w);', 'const w = deep * x; return w;'), 'W11f'],
  // the own water's molecules (W7)
  ["one byte of the molecules' kernel is changed", () => flip(`${D}/kernel_s5g.wasm`), 'W7a'],
  ["one byte of the molecules' law is changed", () => flip(`${D}/own-law.bin`), 'W7b'],
  ["the law's record goes with another sheet than the page's", () => edit(`${D}/cube-own.js`, 'of: "', 'of: "another '), 'W7a'],
  ['a state that the page shows was not run', () => { const p = path.join(tmp, K, 'water_runs/page/own_runs.txt'); fs.writeFileSync(p, fs.readFileSync(p, 'utf8').replace(/^ok.*water 523.*\n/m, '')); }, 'W7a'],
  ["the box's bath is marked 5% over the cell's heat", () => edit(`${D}/cube-own.js`, 'X.m_set_bath(1, this.T * this.said, BATH_TAU)', 'X.m_set_bath(1, 1.05 * this.T * this.said, BATH_TAU)'), 'W7b'],
  ["the walls stand 6 angstroms too close", () => edit(`${D}/cube-own.js`, 'tall: room / (side * side) + gapOf(d.T, d.rho)', 'tall: room / (side * side) + gapOf(d.T, d.rho) - 6'), 'W7b', 'weight'],
  ["the box takes in heat while its bath is off", () => edit(`${D}/cube-own.js`, 'this.K.X.m_set_bath(0, this.T, BATH_TAU);', 'this.K.X.m_set_bath(1, 1.3 * this.T, 1);'), 'W7b'],
  ["steam too thin for the module's box is called the kernel's", () => edit(`${D}/index.html`, 'if (r && r.ok) return { ok: true, own: true };', 'if (r) return { ok: true, own: true };'), 'W7c'],
  ["a number of the air's law is changed", () => edit(`${D}/air-law.js`, '"damping":2.2', '"damping":2.25'), 'W8'],
  ["the page does not hand the air's molecules their law", () => edit(`${D}/cube-molecules.js`, 'air: AIR }', 'air: null }'), 'W8'],
  ["the boxes are laid by another sheet's weight of the liquid", () => { const p = path.join(tmp, D, 'cube-own.js'), s = fs.readFileSync(p, 'utf8'); fs.writeFileSync(p, s.replace(/("water":\[\[\d+,)[\d.]+/, '$1985.5')); }, 'W7a'],
  ["the box's energy takes the motion half a step late", () => edit(`${D}/cube-own.js`, 'return this.K.X.o_level();', 'return this.K.X.m_energy();'), 'W7b'],
  ["the page does not say whose the air is", () => edit(`${D}/index.html`, 'under it. ${airSays}`;', 'under it.`;'), 'W8'],
  ["the page shows states wider than the module's box", () => edit(`${D}/cube-own.js`, 'rhoLo: 13.1,', 'rhoLo: 8,'), 'W7c'],
];
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
const seven = (by) => /^W[78]/.test(by), asked = ([name, , by]) => !pick || (pick === 'W7' ? seven(by) : pick === 'rest' ? !seven(by) : /^W\d+[a-z]?$/.test(pick) ? by === pick || by.replace(/[a-z]$/, '') === pick : name.includes(pick));
const these = PLANTS.filter(asked).filter((_, i) => i % parts === mine);
if (these.length) { fresh(); const of = [...new Set(these.map(([, , by]) => by))], r = run(of); line(r.code === 0 && r.fails.length === 0, `clean copy: the check passes on ${of.join(', ')}${r.code ? ` (${r.err})` : ''}`); }
let caught = 0, n = 0;
for (const [name, plant, by, judges] of these) {
  if (judges === 'weight' && process.env.REHEARSAL) { console.log(`--    ${name}: not planted: the weight catches it, and a rehearsal beside another law's sheet does not judge the weight`); continue; }
  fresh(); plant(); const r = run([by]), got = r.code !== 0 && (r.fails.includes(by) || !r.fails.length); n++; if (got) caught++;
  line(got, `${name}: ${got ? `caught by ${r.fails.length ? by : 'the check, which stopped'}` : `NOT CAUGHT by ${by}${r.code !== 0 ? ` (red: ${[...new Set(r.fails)].join(', ')})` : ''}`}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${caught} of ${n} planted faults caught`); process.exit(bad ? 1 : 0);
