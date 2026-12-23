// Scratch: one worker script with the sheet, its reader, the cube engine, the page's controls and the field adapter.
//   node build_worker.mjs <out.js>
import fs from 'node:fs';
const D = new URL('../', import.meta.url).pathname, out = process.argv[2];
const once = (s, a, b) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`expected once, found ${n}: ${a}`); return s.replace(a, () => b); };
let sh = fs.readFileSync(D + 'sheet2.mjs', 'utf8'), fl = fs.readFileSync(D + 'flow3.mjs', 'utf8'), ct = fs.readFileSync(D + 'cube_ctl.mjs', 'utf8'), cf = fs.readFileSync(D + 'cube_fields.mjs', 'utf8');
sh = once(sh, "import fs from 'node:fs';\n", ''); sh = once(sh, 'export function makeSheet(S) {', 'function makeSheet(S) {'); sh = sh.replace(/^export function loadSheet.*\n/m, () => '');
fl = once(fl, "import { loadSheet } from './sheet2.mjs';\n", ''); fl = fl.replace(/^export const sheet = loadSheet\(.*\n/m, () => 'const sheet = makeSheet(SHEET);\n'); fl = fl.replace(/^export /mg, '');
ct = ct.replace(/^import \{[^}]*\} from '\.\/flow3\.mjs';\n/m, () => ''); ct = ct.replace(/^export /mg, '');
cf = once(cf, 'const EMPTY = 0, UNDER = 1, FULL = 2;\n', ''); cf = cf.replace(/^export /mg, '');
for (const [n, s] of [['sheet', sh], ['flow', fl], ['controls', ct], ['fields', cf]]) if (/^(import|export) /m.test(s) || /\bprocess\.|import\.meta|\bfs\./.test(s)) throw new Error(n + ': a Node name, an import or an export is left');
const sheet = fs.readFileSync(D + (process.env.SHEET || 'sheet4.json'), 'utf8').trim(); JSON.parse(sheet);
const tail = fs.readFileSync(new URL('./walk_worker_tail.js', import.meta.url), 'utf8');
const text = `// Work in progress, generated: the water cube's engine as one worker script (the sheet of water's phases, its reader,\n// the flow engine, the page's controls and the adapter to the page's two fields).\n'use strict';\nconst SHEET = ${sheet};\nconst makeSheet = (() => {\n${sh}\nreturn makeSheet; })();\n${fl}\n${ct}\n${cf}\n${tail}`;
fs.writeFileSync(out, text); console.log(`${out}: ${text.length} bytes`);
