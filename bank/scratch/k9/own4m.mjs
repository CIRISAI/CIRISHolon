// on trial: S4m's record with other numbers of the own pull: node own4m.mjs NUMBERS.f64 OUT.bin
import { readFileSync, writeFileSync } from 'node:fs';
import * as W from './scripts4m.mjs';
const [from, to] = process.argv.slice(2), b = readFileSync(from), v = new Float64Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); let at = 0; const got = [];
for (let t = 0; t < 6; t++) { const n = t < 4 ? W.EVEN : W.ODD; got.push({ t, numbers: Array.from(v.slice(at, at + n)) }); at += n; }
if (at !== v.length) throw new Error('other count');
const rec = W.withOwn(W.readRecord(), got); writeFileSync(to, rec); console.log(to, rec.length, 'bytes');
