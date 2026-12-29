// The site's water cube page as one HTML file that asks no server for anything. Every part is read from the page's
// folder, docs/water-cube, as it stands: the page (PAGE, below), its modules, both waters' numbers (waters.js) and
// sheets, the engine (beat-engine.js), the kernel (kernel_s6c.wasm), Holon-draw's smoother (holon_draw_fluid.wasm),
// the zoom's clock and the saved liquid. The binaries go in as gzip in base64.
//   node build_live.mjs OUT.html [--page FILE]
// FILE is the page's HTML where it is not the site's index.html.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const out = process.argv[2], at = process.argv.indexOf('--page');
if (!out || out.startsWith('--')) { console.log('usage: node build_live.mjs OUT.html [--page FILE]'); process.exit(2); }
const here = dirname(fileURLToPath(import.meta.url)), site = join(here, '../../../docs/water-cube'), PAGE = at > 0 ? resolve(process.argv[at + 1]) : join(site, 'index.html');
const theirs = (f) => readFileSync(join(site, f), 'utf8'), sha = (b) => createHash('sha256').update(b).digest('hex');
const once = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${a}`); return s.replace(a, () => b); };
// a module as a function that gives its names back
const names = async (dir, f) => Object.keys(await import(pathToFileURL(join(dir, f)).href));
const wrap = (what, text, list) => `    const ${what} = (() => {\n${text.replace(/^export \{[^}]*\};\n/mg, '').replace(/^export /mg, '')}\nreturn { ${list.join(', ')} }; })();\n`;

// the binaries, each checked against what the tree says of it
const waters = (await import(pathToFileURL(join(site, 'waters.js')).href)).default, side = theirs('beat-side.js'), kernel = readFileSync(join(site, 'kernel_s6c.wasm'));
if (!side.includes(`size: ${kernel.length}, sha256: "${sha(kernel)}"`)) throw new Error('beat-side.js names another kernel_s6c.wasm');
const smooth = await import(pathToFileURL(join(site, 'smooth.js')).href), smoother = readFileSync(join(site, smooth.SMOOTHER.file));
if (smoother.length !== smooth.SMOOTHER.size || sha(smoother) !== smooth.SMOOTHER.sha256) throw new Error(`smooth.js names another ${smooth.SMOOTHER.file}`);
const sheet = Object.fromEntries(['real', 'own'].map((k) => { const b = readFileSync(join(site, waters[k].sheet.file)); if (sha(b) !== waters[k].sheet.sha256) throw new Error(`${waters[k].sheet.file} is not the one waters.js was read from`); return [k, b]; }));
const packs = { 'kernel-gz': kernel, 'smoother-gz': smoother, 'sheet-own-gz': sheet.own, 'sheet-real-gz': sheet.real, 'clock-gz': readFileSync(join(site, 'kernel_s5t.wasm')), 'liquid-gz': readFileSync(join(site, 'water300.bin')) };
// the own water's molecules: the kernel's module, its law and the liquid it begins from
const own = await import(pathToFileURL(join(site, 'cube-own.js')).href), mover = readFileSync(join(site, own.OWN_KERNEL.file));
if (mover.length !== own.OWN_KERNEL.size || sha(mover) !== own.OWN_KERNEL.sha256) throw new Error(`cube-own.js names another ${own.OWN_KERNEL.file}`);
Object.assign(packs, { 'molecules-gz': mover, 'own-law-gz': readFileSync(join(site, own.LAW.file)), 'own-liquid-gz': readFileSync(join(site, own.OWN_LIQUID)) });

// the page's modules in place of its imports
const atoms = theirs('cube-atoms.js'), atomNames = await names(site, 'cube-atoms.js');
let mol = theirs('cube-molecules.js');
const asks = mol.match(/^import \{([^}]*)\} from "\.\/cube-atoms\.js";\n/m);
if (!asks) throw new Error("the molecules' import of their engine was not found");
let ownText = theirs('cube-own.js');
const asksOwn = ownText.match(/^import \{([^}]*)\} from "\.\/cube-atoms\.js";\n/m);
if (!asksOwn) throw new Error("the own molecules' import was not found");
ownText = once(ownText, asksOwn[0], `const { ${asksOwn[1].trim()} } = ATOMS;\n`);
mol = once(mol, 'import AIR from "./air-law.js";\n', `const AIR = ${JSON.stringify((await import(pathToFileURL(join(site, 'air-law.js')).href)).default)};\n`);
mol = once(once(mol, asks[0], `const { ${asks[1].trim()} } = ATOMS;\n`), 'new Worker(new URL(opts.own ? opts.own.file : "./cube-atoms.js", import.meta.url), { type: "module" })', 'null');
const plays = once(once(theirs('own-scenes.js'), 'import { SCENES, stepDone } from "./cube-scenes.js";\n', ''), 'export { stepDone };\n', '');
const html = readFileSync(PAGE, 'utf8');
// the names the page takes from cube-molecules.js, read from the page's own import
const molAsk = html.match(/import \{([^}]*)\} from "\.\/cube-molecules\.js";/);
if (!molAsk) throw new Error("the page's import of cube-molecules.js was not found");
const molNames = molAsk[1].split(',').map((x) => x.trim()).filter(Boolean);
const ownAsk = html.match(/import \{([^}]*)\} from "\.\/cube-own\.js";/);
if (!ownAsk) throw new Error("the page's import of cube-own.js was not found");
const ownNames = ownAsk[1].split(',').map((x) => x.trim()).filter(Boolean);
const playAsk = html.match(/import \{([^}]*)\} from "\.\/own-scenes\.js";/);
if (!playAsk) throw new Error("the page's import of own-scenes.js was not found");
const taken = playAsk[1].split(',').map((x) => x.trim()).filter((x) => x && x !== 'stepDone');   // stepDone comes with cube-scenes.js
const modules = wrap('{ createCubeDrawer, createMoleculeDrawer }', theirs('cube-draw.js'), ['createCubeDrawer', 'createMoleculeDrawer'])
  + wrap('ATOMS', atoms, atomNames) + wrap(`{ ${molNames.join(', ')} }`, mol, molNames) + wrap(`{ ${ownNames.join(', ')} }`, ownText, ownNames)
  + wrap('{ startEngine, KERNEL, GRIDS }', side, ['startEngine', 'KERNEL', 'GRIDS']) + wrap('{ createSmoother, SMOOTHER }', theirs('smooth.js'), ['createSmoother', 'SMOOTHER']) + wrap('{ SCENES, stepDone }', theirs('cube-scenes.js'), ['SCENES', 'stepDone'])
  + wrap(`{ ${taken.join(', ')} }`, plays, taken) + `    const WATERS = ${JSON.stringify(waters)};\n` + wrap('Z', theirs('cube-zoom.js'), await names(site, 'cube-zoom.js'));
let page = html;
const a = page.indexOf('    /*MODULES*/'), b = page.indexOf('    /*END MODULES*/');
if (a < 0 || b < a) throw new Error("the page's imports were not found");
page = page.slice(0, a) + modules + page.slice(b + '    /*END MODULES*/\n'.length);

// The engine stands as a script of the page, so that self.walkEngine is there where a frame gives no worker. Its text
// is what the worker is made from.
const engine = theirs('beat-engine.js');
// the own molecules' worker is one module: their engine's file as ATOMS, and theirs
const ownWorker = wrap('ATOMS', atoms, atomNames) + ownText;
for (const [what, text] of Object.entries({ engine, atoms, modules, ownWorker })) if (/<\/script|<!--/i.test(text)) throw new Error(`the ${what} would end the script element`);
const data = Object.entries(packs).map(([id, bytes]) => `  <script type="text/plain" id="${id}">${gzipSync(bytes, { level: 9 }).toString('base64')}</script>\n`).join('');
page = once(page, '  <script type="module">', `  <script id="engine-src">${engine}</script>\n  <script type="text/plain" id="atoms-src">${atoms}</script>\n  <script type="text/plain" id="own-src">${ownWorker}</script>\n${data}  <script type="module">`);
if (/^\s*import\s[^(]*from\s*"/m.test(page)) throw new Error('an import is left in the file');
if (/(src|href)="|url\(|@import/.test(html)) throw new Error('the page asks for a file of its own');
writeFileSync(out, page);
console.log(`${basename(out)}: ${Buffer.byteLength(page)} bytes (${(Buffer.byteLength(page) / 1e6).toFixed(2)} MB), of them ${data.length} bytes of packed binaries; no request to a server`);
