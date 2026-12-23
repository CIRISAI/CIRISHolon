// The water cube page as one file, for a preview on a phone: the page (index.html), its picture (cube-draw.js), its
// side of the engine (cube-engine.js), the engine (walk-engine.js) and the sheet of water's phases (sheet5.bin), all
// inside one HTML file that opens with no server.
//   node single.mjs <the folder docs/water-cube> <out.html>
import fs from 'node:fs';
import path from 'node:path';
const [dir, out] = process.argv.slice(2);
if (!dir || !out) { console.error('node single.mjs <docs/water-cube> <out.html>'); process.exit(2); }
const read = (f) => fs.readFileSync(path.join(dir, f), 'utf8');
const once = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${a}`); return s.replace(a, () => b); };
const strip = (s) => s.replace(/^export /mg, '');
const engine = read('walk-engine.js'), sheet = fs.readFileSync(path.join(dir, 'sheet5.bin')).toString('base64');
if (/<\/script|<!--/i.test(engine)) throw new Error('the engine text would end its script element');
let pg = read('index.html');
const a = pg.indexOf('    /*MODULES*/'), b = pg.indexOf('    /*END MODULES*/');
if (a < 0 || b < a) throw new Error('the modules span was not found');
pg = pg.slice(0, a) + `    const { createCubeDrawer } = (() => {\n${strip(read('cube-draw.js'))}\nreturn { createCubeDrawer }; })();\n    const { startEngine } = (() => {\n${strip(read('cube-engine.js'))}\nreturn { startEngine }; })();\n` + pg.slice(b + '    /*END MODULES*/\n'.length);
pg = once(pg, '  <script type="module">', `  <script type="text/plain" id="walk-engine-src">${engine}</script>\n  <script type="text/plain" id="walk-sheet-b64">${sheet}</script>\n  <script type="module">`);
pg = once(pg, ' <a href="../">← CIRISHolon</a>', '');
if (/^\s*import\s*\{[^}]*\}\s*from/m.test(pg.replace(engine, ''))) throw new Error('an import is left in the single file');
fs.writeFileSync(out, pg); console.log(`${path.basename(out)}: ${Buffer.byteLength(pg)} bytes`);
