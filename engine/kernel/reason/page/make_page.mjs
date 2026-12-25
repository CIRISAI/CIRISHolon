#!/usr/bin/env node
// make_page.mjs: writes kernel_speed.html, one self-contained page that runs kernel_rsn.wasm on a phone
// (engine/kernel/briefs/REASON.md part 6.3, row KS, the phone's part). Node 22, built-in modules only.
//
//   node make_page.mjs --wasm <kernel_rsn.wasm> --text <file> --text-bytes <count> --out <html>
//        --tables <n=1 file> --tables <n=5 file> --tables <n=15 file>
//
// The module, the three tables files and the first --text-bytes of the text (cut back to the last newline) are
// inlined in base64. The page checks the module's sha256 against WASM_SHA256 below before it compiles it, and makes
// no request of any kind: its Content-Security-Policy refuses every load that is not inline.
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const WASM_SHA256 = 'e791058e986a1e0c1572e1c62f56e01abccba113240c402b84f004d1780317ec';
const a = process.argv.slice(2);
const one = (f) => { const i = a.indexOf(f); if (i < 0 || i + 1 >= a.length) throw new Error(`${f} is missing`); return a[i + 1]; };
const all = (f) => a.flatMap((x, i) => (x === f ? [a[i + 1]] : []));
const sha = (b) => createHash('sha256').update(b).digest('hex');

const wasm = readFileSync(one('--wasm'));
if (sha(wasm) !== WASM_SHA256) throw new Error(`the module's sha256 is ${sha(wasm)}, not ${WASM_SHA256}`);
const tfiles = all('--tables');
if (tfiles.length !== 3) throw new Error('three --tables files: n = 1, 5, 15');
const tables = tfiles.map((p) => {
  const b = readFileSync(p);
  const n = b.readInt32LE(12);
  return { name: p.split('/').pop(), n, sha256: sha(b), b64: b.toString('base64') };
});
if (tables.map((t) => t.n).join() !== '1,5,15') throw new Error('the tables are n = 1, 5, 15 in that order');
let text = readFileSync(one('--text')).subarray(0, Number(one('--text-bytes')));
text = text.subarray(0, text.lastIndexOf(10) + 1);

const tpl = readFileSync(new URL('./kernel_speed.tpl.html', import.meta.url), 'utf8');
const fill = {
  WASM_B64: wasm.toString('base64'),
  WASM_SHA256,
  TABLES_JSON: JSON.stringify(tables.map(({ name, n, sha256, b64 }) => ({ name, n, sha256, b64 }))),
  TEXT_B64: text.toString('base64'),
  TEXT_BYTES: String(text.length),
};
let html = tpl;
for (const [k, v] of Object.entries(fill)) {
  const key = `@@${k}@@`;
  if (!html.includes(key)) throw new Error(`the template has no ${key}`);
  html = html.split(key).join(v);
}
if (/@@[A-Z_0-9]+@@/.test(html)) throw new Error('a key of the template is left unfilled');
writeFileSync(one('--out'), html);
process.stdout.write(JSON.stringify({ out: one('--out'), bytes: Buffer.byteLength(html), sha256: sha(html),
  text_bytes: text.length, text_sha256: sha(text), tables: tables.map(({ name, n, sha256 }) => ({ name, n, sha256 })) }) + '\n');
