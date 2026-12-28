// law 8 on trial, of gated tiers alone: the arms' words by S4s (words5s.json), the inner electrons' by S4i's rule, the lag by S4g's form, on law 7's rows, formed by S5a's module; its record goes into the spread walk's module
// usage: node lay3.mjs NAME WORDS.json INNER.json|- LAG.json|-
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const K = '/tmp/claude-0/s/584917408965/scratchpad/tmp/l8/engine/kernel/', D = '/tmp/claude-0/s/584917408965/scratchpad/tmp/crowd/map/';
const M = await import(K + 'map5a.mjs'), S = await import(K + 'scripts5s.mjs'), [name, wordsFile, innerFile, lagFile] = process.argv.slice(2), sha = (b) => createHash('sha256').update(b).digest('hex');
const file = M.readRows(K + 'map5a.json'), w = JSON.parse(readFileSync(wordsFile)), rows = M.boundOf(file);
if (w.pairs.length !== file.counts.pairs || w.thirds.length !== file.counts.thirds) throw new Error('other rows');
M.armed(file, { rows, by: w.by, head: w.head, pairs: w.pairs, thirds: w.thirds });
if (innerFile && innerFile !== '-') { const t = JSON.parse(readFileSync(innerFile)); M.innered(file, { rows, by: t.by, pairs: t.pairs }); }
if (lagFile && lagFile !== '-') { const t = JSON.parse(readFileSync(lagFile)); let off = 0; const L = t.pairs.map((q, k) => { const r = M.rowOf(file, 'pairs', k); if (r.solve + r.limit + r.step > 25 || Math.hypot(r.c[9] - r.c[0], r.c[10] - r.c[1], r.c[11] - r.c[2]) * 0.529177210903 > 7.5) { off++; return [0, 0]; } return q; }); M.lagged(file, { rows, by: t.by, pairs: L }); console.log(off, 'pairs of the wall or past 7.5 A have no lag'); }
const m = S.fresh(new WebAssembly.Module(readFileSync(K + 'kernel_s5a.wasm'))); m.X.m_boot(); m.X.k_reset(); const own = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376));
const cost = M.formed(m, file), record = Buffer.from(m.u8.slice(S.SNUM5, S.SNUM5 + 25376)); console.log('formed', JSON.stringify(cost), 'digest', S.recordOf(m).digest.toString(16));
for (const q of ['pairs', 'thirds', 'wide']) console.log(q, 'left a shell', M.leftOf(m, q).shells.map((x) => x.toFixed(3)).join(' '));
const walk = readFileSync(D + 'kernel_s5g_4.wasm'), at = walk.indexOf(own); if (at < 0 || walk.indexOf(own, at + 1) >= 0) throw new Error('the record has no one place in the walk\'s module'); const out = Buffer.from(walk); record.copy(out, at);
writeFileSync(`${D}${name}.wasm`, out); writeFileSync(`${D}${name}.record.bin`, record); console.log(name, out.length, 'bytes sha256', sha(out));
