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
// two older sheets of the own water: the run's own, which ends at 100 MPa, and the one before this one, which begins at
// 200 K and ends at 1 GPa. Two older modules: kernel_s5h.wasm refuses amounts where the own water stands at its triple
// point at 15 cells a side, and kernel_s6a.wasm, the one before this one, where real water is pressed between hot faces
const SHORT = `${K}/water_runs/sheet/final/out/sheet5v.bin`, LAST = `${K}/live5h/own/sheet5v.bin`, S5H = `${K}/kernel_s5h.wasm`, S6A = `${K}/kernel_s6a.wasm`, CRATE = 'engine/crates/holon-draw-fluid';
const FILES = [...fs.readdirSync(path.join(ROOT, D)).map((f) => `${D}/${f}`), ...fs.readdirSync(path.join(ROOT, K)).filter((f) => f.endsWith('.mjs')).map((f) => `${K}/${f}`),
  `${K}/kernel_s6c.wasm`, `${K}/pins6c.sha256`, `${K}/sheet5.bin`, `${K}/live5h/waters.mjs`, ...['sheet6b.json', 'readings.json', 'pressed.json'].map((f) => `${K}/live5h/own/${f}`),
  `${CRATE}/tests/pictures.txt`, `${CRATE}/src/picture.rs`, SHORT, LAST, S5H, S6A,
  `${K}/kernel_s5g.wasm`, `${K}/water_runs/page/own_runs.mjs`, `${K}/water_runs/page/own_runs.txt`, `${K}/water_runs/page/air.mjs`];
const WIDE = `${K}/live5h/own/widen.json`; if (fs.existsSync(path.join(ROOT, WIDE))) FILES.push(WIDE);
const fresh = () => { fs.rmSync(path.join(tmp, WIDE), { force: true }); for (const f of FILES) { const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); } if (PAGE) fs.copyFileSync(PAGE, path.join(tmp, D, 'index.html')); };
// of: the check's lines to run, by their names
const run = (of) => { const r = spawnSync(process.execPath, [path.join(tmp, D, 'smoke-waters.mjs'), '--only', of.join(',')], { encoding: 'utf8', timeout: 600000 }); if (r.status === null) throw new Error('the check did not end: a fault under which it gives no verdict'); return { code: r.status, fails: r.stdout.split('\n').filter((l) => l.startsWith('FAIL')).map((l) => l.slice(6).split(' ')[0]), err: r.stderr.trim().split('\n').pop() }; };
const edit = (f, from, to) => { const p = path.join(tmp, f), s = fs.readFileSync(p, 'utf8'), n = s.split(from).length - 1; if (n !== 1) throw new Error(`the fault's text stands ${n} times in ${f}: ${from}`); fs.writeFileSync(p, s.replace(from, () => to)); };
const digest = (b) => createHash('sha256').update(b).digest('hex');
const flip = (f) => { const p = path.join(tmp, f), b = fs.readFileSync(p); b[b.length >> 1] ^= 1; fs.writeFileSync(p, b); };
// an older module laid in the page and in the kernel's folder, with its size and its digest where the page's stand
const kernelOf = (f) => { const b = fs.readFileSync(path.join(tmp, f)), a = fs.readFileSync(path.join(tmp, K, 'kernel_s6c.wasm')); for (const d of [K, D]) fs.writeFileSync(path.join(tmp, d, 'kernel_s6c.wasm'), b); edit(`${D}/beat-side.js`, `size: ${a.length}`, `size: ${b.length}`); edit(`${D}/beat-side.js`, digest(a), digest(b)); edit(`${K}/pins6c.sha256`, digest(a), digest(b)); };
// the entry of one water in waters.js, changed: what is asked for has to stand in it
const entry = (name, change) => { const f = path.join(tmp, D, 'waters.js'), s = fs.readFileSync(f, 'utf8'), at = s.indexOf('"own"'), [a, b] = [s.slice(0, at), s.slice(at)], to = change(name === 'own' ? b : a); if (to === (name === 'own' ? b : a)) throw new Error(`the fault changes nothing in ${name}'s entry`); fs.writeFileSync(f, name === 'own' ? a + to : to + b); };
// an older sheet laid in the page as the own water's, with its size, its digest and its end, Pa
const sheetOf = (f, end) => { const from = path.join(tmp, f), b = fs.readFileSync(from); fs.copyFileSync(from, path.join(tmp, D, 'sheet6b.bin')); entry('own', (s) => s.replace(/"bytes": \d+/, `"bytes": ${b.length}`).replace(/"sha256": "[0-9a-f]+"/, `"sha256": "${digest(b)}"`).replace(/"end": \d+/, `"end": ${end}`)); };

// each fault: its name, how it is laid, and the line of the check that has to catch it
const PLANTS = [
  ["the model's molecules stand in for the own water's one fluid", () => edit(`${D}/index.html`, 'if (waterOn === "own" && p && isFluid(part, p.T)) return', 'if (false) return'), 'W4'],
  ["the zoom's start asks the model's verdict past the own water's rule", () => edit(`${D}/index.html`, 'v = molSays(part, { [part]: src });', 'v = molVerdict(part, { [part]: src });'), 'W4'],
  ['the page no longer imports waters.js', () => edit(`${D}/index.html`, 'import WATERS from "./waters.js";', 'const WATERS = { real: {}, own: {} };'), 'W1'],
  ["one byte of the page's kernel is changed", () => flip(`${D}/kernel_s6c.wasm`), 'W2'],
  ['beat-side.js names another digest for the kernel', () => edit(`${D}/beat-side.js`, 'sha256: "', 'sha256: "0'), 'W2'],
  ['the engine calls the kernel by a name it does not have', () => edit(`${D}/beat-engine.js`, "this.call('f_guard',", "this.call('f_guards',"), 'W2'],
  ["the own water's melting is typed 2 K higher in waters.js", () => { const p = path.join(tmp, D, 'waters.js'), s = fs.readFileSync(p, 'utf8'), m = s.match(/"melt": ([\d.]+)/); fs.writeFileSync(p, s.replace(m[0], `"melt": ${Number(m[1]) + 2}`)); }, 'W3'],
  ["real water's conductivity is typed anew in waters.js", () => edit(`${D}/waters.js`, '"six": [\n   2.2,\n   0.6,', '"six": [\n   2.2,\n   0.7,'), 'W3'],
  ["one byte of the own water's sheet is changed", () => flip(`${D}/sheet6b.bin`), 'W3'],
  ["the builder's critical temperature is changed after waters.js was written", () => { const p = path.join(tmp, K, 'live5h/own/sheet6b.json'), s = fs.readFileSync(p, 'utf8'), m = s.match(/"critical temperature": \{"value": ([\d.]+)/); fs.writeFileSync(p, s.replace(m[0], `"critical temperature": {"value": ${Number(m[1]) + 5}`)); }, 'W3'],
  ["a reading of the pressed walks is changed after waters.js was written", () => { const p = path.join(tmp, K, 'live5h/own/pressed.json'), j = JSON.parse(fs.readFileSync(p, 'utf8')); for (const r of [...j.liquid, ...j.vi, ...j.vii]) r.p *= 0.95; fs.writeFileSync(p, JSON.stringify(j)); }, 'W3'],
  ['words on the own water are typed into the page', () => edit(`${D}/index.html`, '<span id="whose-own"></span>', '<span id="whose-own">It boils at about 400 K.</span>'), 'W4'],
  ["the model's molecules are no longer named as a model where they stand in for the own water", () => edit(`${D}/index.html`, 'else if (waterOn === "own" && kind !== "air") $("m-what").textContent += ', 'else if (false) $("m-what").textContent += '), 'W4'],
  ["the page does not say that the kernel moves the own water's molecules", () => edit(`${D}/index.html`, 'if (own) $("m-what").textContent += ', 'if (false) $("m-what").textContent += '), 'W4'],
  ["the switch's button for real water is taken out", () => edit(`${D}/index.html`, '<button data-water="real">Real water</button>', ''), 'W4'],
  ["the words on the room over real water's slider are typed into the page", () => edit(`${D}/index.html`, '<span id="room-real"></span>', '<span id="room-real">The air stops at 60,000 atm.</span>'), 'W4'],
  ["the page says that the walks read as far as the sheet goes", () => edit(`${D}/own-scenes.js`, 'read up to ${atm(pressed[2])}', 'read up to ${atm(W.end)}'), 'W4'],
  ["the page takes the whole sheet for the room over the slider", () => edit(`${D}/own-scenes.js`, 'goes on for ${atm(w.end - w.ptop)}', 'goes on for ${atm(w.end)}'), 'W4'],
  ["the page has the two misses of ice VII the wrong way round", () => edit(`${D}/own-scenes.js`, 'it is ${pc(r.ice7)} and the kernel\'s own is ${pc(o.ice7)}', 'it is ${pc(o.ice7)} and the kernel\'s own is ${pc(r.ice7)}'), 'W4'],
  ["the own water's ice VI scene asks for real water's pressure", () => edit(`${D}/own-scenes.js`, 'T: six.T, p: six.p, say:', 'T: six.T, p: P("ice6", 0), say:'), 'W5'],
  ["the words name the own water's place for ice VI as real water's", () => edit(`${D}/own-scenes.js`, 'and real water at ${atm(real6[1])}`', 'and real water at ${atm(six.from)}`'), 'W5'],
  ["the own water's ice VII is heated past its melting", () => edit(`${D}/own-scenes.js`, 'hot7 = Math.min(T("ice7", 1), melt7 !== undefined ? 10 * Math.floor((melt7 - 20) / 10)', 'hot7 = Math.min(W.thi, melt7 !== undefined ? 10 * Math.floor((melt7 + 20) / 10)'), 'W5'],
  ["the words name the place where the own water's ice VII begins as its ice VI's", () => edit(`${D}/own-scenes.js`, 'and to ice VII at ${own7[1]}. Real', 'and to ice VII at ${own7[0]}. Real'), 'W5'],
  ["the boil scene's words read a number the water does not have", () => edit(`${D}/own-scenes.js`, 'boils at ${K(W.boil)}.', 'boils at ${K(W.boils)}.'), 'W5'],
  ['the own water has no ice VI scene', () => edit(`${D}/own-scenes.js`, '    ice6: { steps: [', '    ice6x: { steps: ['), 'W5'],
  ["a step that is not a scene's last has no end", () => edit(`${D}/own-scenes.js`, 'p: scP, until: "pressed", say:', 'p: scP, say:'), 'W5'],
  ['the engine hands the kernel the six numbers in another order', () => edit(`${D}/beat-engine.js`, "this.call('f_law', ...WATER.six);", "this.call('f_law', ...[...WATER.six].reverse());"), 'W6a'],
  ['the engine reports the melting 1 K higher than the sheet has it', () => edit(`${D}/beat-engine.js`, 'meltSet: A.tm,', 'meltSet: A.tm + 1,'), 'W6b'],
  ['the freeze scene says the own water stays liquid', () => edit(`${D}/own-scenes.js`, 'freezes = melts && cold < W.melt;', 'freezes = false;'), 'W6c'],
  ['the engine lays the own water with no guards', () => edit(`${D}/beat-engine.js`, "this.call('f_guard', GUARD_HOT, GUARD_COLD);", "this.call('f_guard', 1e4, 0);"), 'W6d'],
  ['the engine makes a beat for any time that is left, however short', () => edit(`${D}/beat-engine.js`, 'const SLIVER = 1 / 64;', 'const SLIVER = 1e-30;'), 'W6f'],
  ["the side by side has the difference the wrong way round", () => edit(`${D}/own-scenes.js`, 'O[key] / R[key] - 1', 'R[key] / O[key] - 1'), 'W4'],
  // the own water's one fluid
  ["the own water's slider ends under its critical point", () => edit(`${D}/own-scenes.js`, 'one = W.thi > tc + 5', 'one = W.thi > tc + 50'), 'W5'],
  ["the one fluid's molecules are shown at weights that were not run", () => edit(`${D}/cube-own.js`, 'rhoLo: Math.floor(0.88 * F.rho)', 'rhoLo: Math.floor(0.5 * F.rho)'), 'W4'],
  ["the one fluid's cells are taken for lighter than they are", () => edit(`${D}/cube-own.js`, 'rhoHi: Math.ceil(1.32 * F.rho)', 'rhoHi: Math.ceil(1.05 * F.rho)'), 'W6g'],
  ["the scene of the one fluid stays under the critical pressure", () => edit(`${D}/own-scenes.js`, 'one ? 1.18 * pc / ATM', 'one ? 0.9 * pc / ATM'), 'W6g'],
  ["the swelling is shown for half a kelvin", () => edit(`${D}/own-scenes.js`, '"swell", "in 10,000", 1, 1, true', '"swell", "in 10,000", 1, 2, true'), 'W4'],
  ["the weight at 300 K is said to be good to 1", () => edit(`${D}/index.html`, 'good to about 4 kg/m³', 'good to about 1 kg/m³'), 'W4'],
  ["a real number of the side by side is typed", () => edit(`${D}/own-scenes.js`, 'R = S(real), O', 'R = { ...S(real), ice: 920 }, O'), 'W4'],
  ["a law of a digest alone is called law 0", () => edit(`${D}/own-scenes.js`, '(\\d+)\\b/.exec', '(\\d+)/.exec'), 'W4'],
  ["the errors are printed without their factor", () => { fs.writeFileSync(path.join(tmp, K, 'live5h/own/widen.json'), JSON.stringify({ widen: 1.5, of: ['the liquid boils at 1 atm'], why: 'a plant' })); }, 'W3'],
  // the own water's sheet as the run first built it, laid in the page with its size, digest and end
  ["the own water's sheet ends at 100 MPa", () => sheetOf(SHORT, 1e8), 'W6e'],
  ["the own water's sheet is the one before, which ends at 1 GPa", () => sheetOf(LAST, 1e9), 'W6e'],
  // the two scenes of pressed ice, played through (W6h)
  ["ice VII's molecules are taken for run at colder heats alone", () => edit(`${D}/cube-own.js`, 'const tHi = S.tHi - under;', 'const tHi = 0.8 * S.tHi - under;'), 'W6h'],
  ["the engine names an ice by the least of its cells", () => edit(`${D}/beat-engine.js`, 'if (ph[q] > tm) { tm = ph[q]; top = q; }', 'if (!top || ph[q] < tm) { tm = ph[q]; top = q; }'), 'W6h'],
  // the controls worked hard (W12)
  ["the kernel is the tier before, which refuses amounts in a hot press", () => kernelOf(S6A), 'W12a'],
  ["the own water's cold guard stands 8 K over its sheet's cold end", () => entry('own', (s) => s.replace(/"guards": \[\n   730,\n   208\n/, '"guards": [\n   730,\n   190\n')), 'W12b'],
  ["the engine ends each beat after a fifth of a tick", () => edit(`${D}/beat-engine.js`, 'm === pick ? 0 : m, end);', '1, Math.min(end, t0 + 0.2 * dt));'), 'W12b'],
  ["real water's slider goes to 60,000 atm", () => entry('real', (s) => s.replace(/"ptop": \d+/, `"ptop": ${6e4 * 101325}`)), 'W12c'],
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
  ["the kernel is an older one, which refuses amounts at the own water's triple point", () => kernelOf(S5H), 'W6c'],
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
  ["the air's molecules take no room of their own", () => edit(`${D}/beat-engine.js`, '(AIR * T[c] + ROOM * S.p)', '(AIR * T[c])'), 'W11g'],
  ['a drop at rest is torn as if it fell at 9 m/s through any air', () => edit(`${D}/beat-engine.js`, '(RAIN + S.p / (AIR * T[c] + ROOM * S.p) * (', '(S.p / (AIR * T[c] + ROOM * S.p) * (81 + '), 'W11g'],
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
  ["the one fluid's walls stand where a hot liquid's would", () => edit(`${D}/cube-own.js`, 'isOne(T) ? Math.max(0.3, 9.2', 'false ? Math.max(0.3, 9.2'), 'W7b', 'weight'],
  // the own water's ice VI and ice VII
  ["the pressed ices' molecules are shown lighter than they were run", () => edit(`${D}/cube-own.js`, 'Math.floor(0.99 * r)]), rhoHi', 'Math.floor(0.95 * r)]), rhoHi'), 'W7a'],
  ["the pressed liquid's molecules are shown heavier than they were run", () => edit(`${D}/cube-own.js`, 'heavy: push.map(([t, r]) => [t, Math.ceil(r + 10)])', 'heavy: push.map(([t, r]) => [t, Math.ceil(r + 100)])'), 'W7a'],
  ["the walls do not close on a pressed liquid", () => edit(`${D}/cube-own.js`, 'if (past > 0) { this.closing = CLOSING;', 'if (false) { this.closing = CLOSING;'), 'W7b', 'weight'],
  ["one hydrogen of each of a crystal's molecules is laid the wrong way round", () => edit(`${D}/cube-own.js`, '.map((q) => q.x.map((s) => [s[0], s[1], s[2] + up]))', '.map(({ x: [o, a, b] }) => [o, o.map((t, c) => 2 * t - a[c]), b].map((s) => [s[0], s[1], s[2] + up]))'), 'W7d'],
  ["a crystal's walls stand as far apart as it is high", () => edit(`${D}/cube-own.js`, 'tall: high - squeezeOf(kind, T, rho)', 'tall: high'), 'W7d', 'weight'],
  ["the crystals' walls stay for the box after them", () => edit(`${D}/cube-own.js`, 'K.d.setFloat64(K_WALL, WALL, true);', ''), 'W7d'],
  ["the module still counts whole layers of 120 in a crystal's box", () => edit(`${D}/cube-own.js`, 'K.d.setInt32(K_COUNT, N, true);', ''), 'W7d'],
  ["a crystal's molecules are handed over cell by cell and not by their heights", () => edit(`${D}/cube-own.js`, '.sort((a, b) => z[a] - z[b] || a - b)', ''), 'W7d'],
  ["the watch passes over the molecules that left a crystal's inside", () => edit(`${D}/cube-own.js`, 'I.left++;', ';'), 'W7d'],
  ['ice V is laid as ice VI', () => edit(`${D}/cube-own.js`, '[ICE_OF[kind]]];', '[ICE_OF[kind] || "VI"]];'), 'W7d'],
  ["ice VII's box is narrower than the module takes", () => edit(`${D}/cube-own.js`, 'VII: { reps: [6, 6, 6],', 'VII: { reps: [5, 5, 6],'), 'W7d'],
  ["a refusal of the own water's ice names the published model alone", () => edit(`${D}/index.html`, ': { ...v, why: `${r.why} The published model was not checked for it either.` };', ': v;'), 'W7d'],
  ["the page names other numbers of molecules than its boxes of ice hold", () => edit(`${D}/index.html`, 'too, 480 and 432 molecules', 'too, 360 and 432 molecules'), 'W7d'],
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
