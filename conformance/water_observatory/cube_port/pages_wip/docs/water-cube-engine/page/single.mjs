// The water cube page as one file, for a preview on a phone: the page (index.html), its picture (cube-draw.js), its
// side of the engine (cube-engine.js), of the zoom (cube-zoom.js) and of the molecules (cube-molecules.js), the engine
// (walk-engine.js), the sheet of water's phases (sheet5.bin), the kernel's clock that the middle of the zoom runs
// (kernel_s5t.wasm) and the molecule engine its far end runs (docs/workbench/holon_render.wasm), all inside one HTML
// file that opens with no server.
//   node single.mjs <the folder docs/water-cube> <out.html>
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
const [dir, out] = process.argv.slice(2);
if (!dir || !out) { console.error('node single.mjs <docs/water-cube> <out.html>'); process.exit(2); }
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const once = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${a}`); return s.replace(a, () => b); };
const strip = (s) => s.replace(/^export /mg, '');
const engine = read('walk-engine.js'), sheet = fs.readFileSync(path.join(dir, 'sheet5.bin')).toString('base64');
const mw = fs.readFileSync(path.join(dir, '..', 'workbench', 'holon_render.wasm')).toString('base64');
// the zoom's module is used by the page as one object, Z: its names are read from the module itself
const zoomNames = Object.keys(await import(pathToFileURL(path.resolve(dir, 'cube-zoom.js')).href));
const clock = fs.readFileSync(path.join(dir, 'kernel_s5t.wasm')).toString('base64');
if (/<\/script|<!--/i.test(engine)) throw new Error('the engine text would end its script element');
let pg = read('index.html');
const a = pg.indexOf('    /*MODULES*/'), b = pg.indexOf('    /*END MODULES*/');
if (a < 0 || b < a) throw new Error('the modules span was not found');
pg = pg.slice(0, a) + `    const { createCubeDrawer, createMoleculeDrawer } = (() => {\n${strip(read('cube-draw.js'))}\nreturn { createCubeDrawer, createMoleculeDrawer }; })();\n    const { FS_STEP, BOHR_A, molVerdict, loadMolecules, seedCell } = (() => {\n${strip(read('cube-molecules.js'))}\nreturn { FS_STEP, BOHR_A, molVerdict, loadMolecules, seedCell }; })();\n    const { startEngine } = (() => {\n${strip(read('cube-engine.js'))}\nreturn { startEngine }; })();\n    const Z = (() => {\n${strip(read('cube-zoom.js'))}\nreturn { ${zoomNames.join(', ')} }; })();\n` + pg.slice(b + '    /*END MODULES*/\n'.length);
pg = once(pg, '  <script type="module">', `  <script type="text/plain" id="walk-engine-src">${engine}</script>\n  <script type="text/plain" id="walk-sheet-b64">${sheet}</script>\n  <script type="text/plain" id="mw-wasm-b64">${mw}</script>\n  <script type="text/plain" id="clock-wasm-b64">${clock}</script>\n  <script type="module">`);
pg = once(pg, ' <a href="../">← CIRISHolon</a>', '');
if (/^\s*import\s*(\{[^}]*\}|\*\s*as\s+\w+)\s*from/m.test(pg.replace(engine, ''))) throw new Error('an import is left in the single file');
if (!/holon_mw_enable_cell/.test(Buffer.from(mw, 'base64').toString('latin1'))) throw new Error('the molecule engine here has no holon_mw_enable_cell: rebuild docs/workbench/holon_render.wasm');
fs.writeFileSync(out, pg); console.log(`${path.basename(out)}: ${Buffer.byteLength(pg)} bytes`);
