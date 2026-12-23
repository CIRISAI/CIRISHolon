// Scratch: one HTML file with the sheet and the engine inside it.  node build_preview.mjs [out.html]
import fs from 'node:fs';
const out = process.argv[2] || 'water_cube_engine_preview.html';
let ui = fs.readFileSync('preview_ui.html', 'utf8');
let sh = fs.readFileSync('sheet2.mjs', 'utf8');
let fl = fs.readFileSync('flow2.mjs', 'utf8');
const once = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${a}`); return s.replace(a, () => b); };
sh = once(sh, "import fs from 'node:fs';\n", '');
sh = once(sh, 'export function makeSheet(S) {', 'function makeSheet(S) {');
sh = sh.replace(/^export function loadSheet.*\n/m, (m) => '');
if (/^(import|export) /m.test(sh)) throw new Error('sheet: an import or export is left');
fl = once(fl, "import fs from 'node:fs';\n", '');
fl = once(fl, "import zlib from 'node:zlib';\n", '');
fl = once(fl, "import { loadSheet } from './sheet2.mjs';\n", '');
fl = fl.replace(/^export const sheet = loadSheet\(.*\n/m, () => 'const sheet = makeSheet(SHEET);\n');
{ const a = fl.indexOf('const crcT ='), b = fl.indexOf('const ICECOL ='); if (a < 0 || b < a) throw new Error('png block not found'); fl = fl.slice(0, a) + fl.slice(b); }
{ const a = fl.indexOf('export function picture('); if (a < 0) throw new Error('picture not found'); fl = fl.slice(0, a); }
fl = fl.replace(/^export /mg, '');
if (/^(import|export) /m.test(fl) || /\bfs\.|\bzlib\.|process\.|Buffer\./.test(fl)) throw new Error('flow: a Node name is left');
const sheet = fs.readFileSync(process.env.SHEET || 'sheet4.json', 'utf8').trim();
JSON.parse(sheet);
ui = once(ui, '/*SHEET*/null', sheet);
ui = once(ui, '/*ENGINE*/', `const makeSheet = (() => {\n${sh}\nreturn makeSheet; })();\n${fl}`);
fs.writeFileSync(out, ui);
console.log(`${out}: ${fs.statSync(out).size} bytes`);
