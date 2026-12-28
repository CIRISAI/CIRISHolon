// The planted faults of the check of the page's two waters (docs/water-cube/smoke-waters.mjs).
//   node plants.mjs [--page FILE] [a word of the faults' names, to run those alone]
// It copies the page's folder, this folder and the kernel's files that the check reads into a fresh folder of the
// system's temporary directory, runs the check there clean, then plants one fault at a time and reads that the check
// fails. A fault is caught when any line is red. Exit code 1 when a fault passes the check.
// FILE is the page where it is not docs/water-cube/index.html.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const ROOT = fileURLToPath(new URL('../../../', import.meta.url)), args = process.argv.slice(2), at = args.indexOf('--page'), PAGE = at >= 0 ? path.resolve(args.splice(at, 2)[1]) : null, pick = args[0];
const K = 'engine/kernel', D = 'docs/water-cube', tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'two-waters-'));
const FILES = [...fs.readdirSync(path.join(ROOT, D)).map((f) => `${D}/${f}`), ...fs.readdirSync(path.join(ROOT, K)).filter((f) => f.endsWith('.mjs')).map((f) => `${K}/${f}`),
  `${K}/kernel_s5h.wasm`, `${K}/pins5h.sha256`, `${K}/sheet5.bin`, `${K}/live5h/waters.mjs`, `${K}/live5h/own/sheet5v.json`];
const fresh = () => { for (const f of FILES) { const to = path.join(tmp, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(path.join(ROOT, f), to); } if (PAGE) fs.copyFileSync(PAGE, path.join(tmp, D, 'index.html')); };
const run = () => { const r = spawnSync(process.execPath, [path.join(tmp, D, 'smoke-waters.mjs')], { encoding: 'utf8', timeout: 240000 }); if (r.status === null) throw new Error('the check did not end: a fault under which it gives no verdict'); return { code: r.status, fails: r.stdout.split('\n').filter((l) => l.startsWith('FAIL')).map((l) => l.slice(6, 8)), err: r.stderr.trim().split('\n').pop() }; };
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
  ["the own water's molecules are no longer named as a model of real water", () => edit(`${D}/index.html`, 'if (waterOn === "own" && kind !== "air") $("m-what").textContent += ', 'if (false) $("m-what").textContent += ')],
  ["the switch's button for real water is taken out", () => edit(`${D}/index.html`, '<button data-water="real">Real water</button>', '')],
  ["the own water's ice VI scene asks for real water's pressure", () => edit(`${D}/own-scenes.js`, '{ faces: "all", T: T("ice6", 0), p: top,', '{ faces: "all", T: T("ice6", 0), p: P("ice6", 0),')],
  ["the boil scene's words read a number the water does not have", () => edit(`${D}/own-scenes.js`, 'boils at ${K(W.boil)}.', 'boils at ${K(W.boils)}.')],
  ['the own water has no ice VI scene', () => edit(`${D}/own-scenes.js`, '    ice6: { steps: [', '    ice6x: { steps: [')],
  ["a step that is not a scene's last has no end", () => edit(`${D}/own-scenes.js`, 'p: scP, until: "pressed", say:', 'p: scP, say:')],
  ['the engine hands the kernel the six numbers in another order', () => edit(`${D}/beat-engine.js`, "this.call('f_law', ...WATER.six);", "this.call('f_law', ...[...WATER.six].reverse());")],
  ['the engine reports the melting 1 K higher than the sheet has it', () => edit(`${D}/beat-engine.js`, 'meltSet: A.tm,', 'meltSet: A.tm + 1,')],
  ['the freeze scene says the own water stays liquid', () => edit(`${D}/own-scenes.js`, 'freezes = melts && cold < W.melt;', 'freezes = false;')],
  ['the engine lays the own water with no guards', () => edit(`${D}/beat-engine.js`, "this.call('f_guard', GUARD_HOT, GUARD_COLD);", "this.call('f_guard', 1e4, 0);")],
];
let bad = 0;
const line = (ok, text) => { console.log(`${ok ? 'ok  ' : 'FAIL'}  ${text}`); if (!ok) bad++; };
fresh(); { const r = run(); line(r.code === 0 && r.fails.length === 0, `clean copy: the check passes${r.code ? ` (${r.err})` : ''}`); }
let caught = 0, n = 0;
for (const [name, plant] of PLANTS) {
  if (pick && !name.includes(pick)) continue;
  fresh(); plant(); const r = run(); n++; if (r.code !== 0) caught++;
  line(r.code !== 0, `${name}: ${r.code !== 0 ? `caught${r.fails.length ? ` (${[...new Set(r.fails)].join(', ')})` : ' (the check stopped)'}` : 'NOT CAUGHT'}`);
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${caught} of ${n} planted faults caught`); process.exit(bad ? 1 : 0);
