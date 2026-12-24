// The water cube page as one file, for a preview on a phone: the page (index.html), its picture (cube-draw.js), its
// side of the engine (cube-engine.js), its scenes (cube-scenes.js), its side of the zoom (cube-zoom.js) and of the
// molecules (cube-molecules.js), the engine (walk-engine.js), the kernel's flow module that the engine runs
// (kernel_s5f.wasm), the sheet of water's phases (sheet5.bin), the kernel's clock that the middle of the zoom runs
// (kernel_s5t.wasm), the molecule engine its far end runs (cube-atoms.js, once for the page and once as text for its
// worker) and the saved liquid that engine starts water from (water300.bin), all inside one HTML file that opens with
// no server.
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
const atoms = read('cube-atoms.js'), liquid = fs.readFileSync(path.join(dir, 'water300.bin')).toString('base64');
// the page's side of the molecules imports names from the molecule engine: in the one file both are plain scripts
const atomNames = Object.keys(await import(pathToFileURL(path.resolve(dir, 'cube-atoms.js')).href));
const molSrc = (() => { const t = read('cube-molecules.js'), m = t.match(/^import \{([^}]*)\} from "\.\/cube-atoms\.js";\n/m); if (!m) throw new Error('the molecules\' import of the engine was not found');
  for (const n of m[1].split(',').map((x) => x.trim())) if (!atomNames.includes(n)) throw new Error('the molecule engine exports no ' + n);
  return t.replace(m[0], `const { ${m[1].trim()} } = ATOMS;\n`).replace(/^export \{[^}]*\};\n/m, '').replace('new Worker(new URL("./cube-atoms.js", import.meta.url), { type: "module" })', 'null'); })();
// the zoom's module is used by the page as one object, Z: its names are read from the module itself
const zoomNames = Object.keys(await import(pathToFileURL(path.resolve(dir, 'cube-zoom.js')).href));
const clock = fs.readFileSync(path.join(dir, 'kernel_s5t.wasm')).toString('base64'), flow = fs.readFileSync(path.join(dir, 'kernel_s5f.wasm')).toString('base64');
if (/<\/script|<!--/i.test(engine)) throw new Error('the engine text would end its script element');
if (/<\/script|<!--/i.test(atoms)) throw new Error('the molecule engine\'s text would end its script element');
let pg = read('index.html');
const a = pg.indexOf('    /*MODULES*/'), b = pg.indexOf('    /*END MODULES*/');
if (a < 0 || b < a) throw new Error('the modules span was not found');
pg = pg.slice(0, a) + `    const { createCubeDrawer, createMoleculeDrawer } = (() => {\n${strip(read('cube-draw.js'))}\nreturn { createCubeDrawer, createMoleculeDrawer }; })();\n    const ATOMS = (() => {\n${strip(atoms)}\nreturn { ${atomNames.join(', ')} }; })();\n    const { molVerdict, startOf, boxWidth, iceName, createMolecules } = (() => {\n${strip(molSrc)}\nreturn { molVerdict, startOf, boxWidth, iceName, createMolecules }; })();\n    const { startEngine, KERNEL, GRIDS } = (() => {\n${strip(read('cube-engine.js'))}\nreturn { startEngine, KERNEL, GRIDS }; })();\n    const { SCENES, FRESH_ABOVE, stepDone } = (() => {\n${strip(read('cube-scenes.js'))}\nreturn { SCENES, FRESH_ABOVE, stepDone }; })();\n    const Z = (() => {\n${strip(read('cube-zoom.js'))}\nreturn { ${zoomNames.join(', ')} }; })();\n` + pg.slice(b + '    /*END MODULES*/'.length);
pg = once(pg, '  <script type="module">', `  <script type="text/plain" id="walk-engine-src">${engine}</script>\n  <script type="text/plain" id="walk-sheet-b64">${sheet}</script>\n  <script type="text/plain" id="flow-wasm-b64">${flow}</script>\n  <script type="text/plain" id="atoms-src">${atoms}</script>\n  <script type="text/plain" id="liquid-b64">${liquid}</script>\n  <script type="text/plain" id="clock-wasm-b64">${clock}</script>\n  <script type="module">`);
pg = once(pg, ' <a href="../">← CIRISHolon</a>', '');
if (/^\s*import\s*(\{[^}]*\}|\*\s*as\s+\w+)\s*from/m.test(pg.replace(engine, ''))) throw new Error('an import is left in the single file');
fs.writeFileSync(out, pg); console.log(`${path.basename(out)}: ${Buffer.byteLength(pg)} bytes`);
