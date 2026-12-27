// The live cube as one HTML file that asks no server for anything: the page (live.html), its side of an engine
// (live-side.js), its scenes (live-scenes.js), both waters' numbers (waters.json) and sheets, the engine
// (live-engine.js), the kernel (kernel_s5h.wasm), and from the site's page as they stand its picture, its zoom, its
// molecules and their engine, the zoom's clock and the saved liquid. The binaries go in as gzip in base64.
//   node build_live.mjs OUT.html [--sheets DIR]
// DIR holds sheet_real.bin and sheet_own.bin, as waters.mjs writes them. Without it they are read beside OUT.html.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const out = process.argv[2], at = process.argv.indexOf('--sheets');
if (!out || out.startsWith('--')) { console.log('usage: node build_live.mjs OUT.html [--sheets DIR]'); process.exit(2); }
const here = dirname(fileURLToPath(import.meta.url)), site = join(here, '../../../docs/water-cube'), sheets = at > 0 ? process.argv[at + 1] : dirname(resolve(out));
const mine = (f) => readFileSync(join(here, f), 'utf8'), theirs = (f) => readFileSync(join(site, f), 'utf8'), sha = (b) => createHash('sha256').update(b).digest('hex');
const once = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${a}`); return s.replace(a, () => b); };
// a module as a function that gives its names back
const names = async (dir, f) => Object.keys(await import(pathToFileURL(join(dir, f)).href));
const wrap = (what, text, list) => `    const ${what} = (() => {\n${text.replace(/^export \{[^}]*\};\n/mg, '').replace(/^export /mg, '')}\nreturn { ${list.join(', ')} }; })();\n`;

// the binaries, each checked against what the tree says of it
const waters = JSON.parse(mine('waters.json')), side = mine('live-side.js'), kernel = readFileSync(join(here, '../kernel_s5h.wasm'));
if (!side.includes(`size: ${kernel.length}, sha256: "${sha(kernel)}"`)) throw new Error('live-side.js names another kernel_s5h.wasm');
const sheet = Object.fromEntries(['real', 'own'].map((k) => { const b = readFileSync(join(sheets, `sheet_${k}.bin`)); if (sha(b) !== waters[k].sheet.sha256) throw new Error(`sheet_${k}.bin is not the one waters.json was read from`); return [k, b]; }));
const packs = { 'kernel-gz': kernel, 'sheet-own-gz': sheet.own, 'sheet-real-gz': sheet.real, 'clock-gz': readFileSync(join(site, 'kernel_s5t.wasm')), 'liquid-gz': readFileSync(join(site, 'water300.bin')) };

// the page's modules in place of its imports
const atoms = theirs('cube-atoms.js'), atomNames = await names(site, 'cube-atoms.js');
let mol = theirs('cube-molecules.js');
const asks = mol.match(/^import \{([^}]*)\} from "\.\/cube-atoms\.js";\n/m);
if (!asks) throw new Error("the molecules' import of their engine was not found");
mol = once(once(mol, asks[0], `const { ${asks[1].trim()} } = ATOMS;\n`), 'new Worker(new URL("./cube-atoms.js", import.meta.url), { type: "module" })', 'null');
const plays = once(once(mine('live-scenes.js'), 'import { SCENES, stepDone } from "./cube-scenes.js";\n', ''), 'export { stepDone };\n', '');
const modules = wrap('{ createCubeDrawer, createMoleculeDrawer }', theirs('cube-draw.js'), ['createCubeDrawer', 'createMoleculeDrawer'])
  + wrap('ATOMS', atoms, atomNames) + wrap('{ molVerdict, startOf, boxWidth, iceName, createMolecules }', mol, ['molVerdict', 'startOf', 'boxWidth', 'iceName', 'createMolecules'])
  + wrap('{ startEngine, GRIDS }', side, ['startEngine', 'GRIDS']) + wrap('{ SCENES, stepDone }', theirs('cube-scenes.js'), ['SCENES', 'stepDone'])
  + wrap('{ SCENES_OF, GOES_ON }', plays, ['SCENES_OF', 'GOES_ON']) + `    const WATERS = ${JSON.stringify(waters)};\n` + wrap('Z', theirs('cube-zoom.js'), await names(site, 'cube-zoom.js'));
let page = mine('live.html');
const a = page.indexOf('    /*MODULES*/'), b = page.indexOf('    /*END MODULES*/');
if (a < 0 || b < a) throw new Error("the page's imports were not found");
page = page.slice(0, a) + modules + page.slice(b + '    /*END MODULES*/\n'.length);

// The engine stands as a script of the page, so that self.walkEngine is there where a frame gives no worker. Its text
// is what the worker is made from.
const engine = mine('live-engine.js');
for (const [what, text] of Object.entries({ engine, atoms, modules })) if (/<\/script|<!--/i.test(text)) throw new Error(`the ${what} would end the script element`);
const data = Object.entries(packs).map(([id, bytes]) => `  <script type="text/plain" id="${id}">${gzipSync(bytes, { level: 9 }).toString('base64')}</script>\n`).join('');
page = once(page, '  <script type="module">', `  <script id="engine-src">${engine}</script>\n  <script type="text/plain" id="atoms-src">${atoms}</script>\n${data}  <script type="module">`);
if (/^\s*import\s[^(]*from\s*"/m.test(page)) throw new Error('an import is left in the file');
if (/(src|href)="|url\(|@import/.test(mine('live.html'))) throw new Error('the page asks for a file of its own');
writeFileSync(out, page);
console.log(`${basename(out)}: ${Buffer.byteLength(page)} bytes (${(Buffer.byteLength(page) / 1e6).toFixed(2)} MB), of them ${data.length} bytes of packed binaries; no request to a server`);
